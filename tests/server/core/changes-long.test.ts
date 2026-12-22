// Layer 2, server tests. The change log of a machine that has written for a long time: every change
// and every value kept for an undo stays, and a write, a page of History, the look-up of one change
// and the records of its act read the log from its end, no further back than they need.
//
// The logs are under the system temporary directory. `openSync`, `readSync` and `readFileSync` are
// the real ones, wrapped to add up the bytes they read of a file of the name `changes.jsonl`, so a
// case states how much of a log was read and nothing about time.

import { appendFileSync, existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, vi } from 'vitest';
import {
    actWith,
    changeAt,
    keptValues,
    logChanges,
    readChanges,
    writtenWith,
    type Change,
    type ChangeLog,
    type ChangeRecord
} from '../../../src/lib/server/core/changes.ts';
import { fsWrites } from '../../../src/lib/server/core/json.ts';
import { it, scratchDir } from '../../fixtures/scratch.ts';
import { GOOD, made, manifestOf, target, undone } from '../../routes/edit/write-fixture.ts';

/** The bytes read of the logs since the count was last put to zero, and the logs open now. */
const log = vi.hoisted(() => ({ read: 0, open: new Set<number>() }));

vi.mock('node:fs', async (importOriginal) => {
    const real = await importOriginal<typeof import('node:fs')>();
    const isLog = (path: unknown): boolean => String(path).endsWith('changes.jsonl');
    const openSync = (...args: Parameters<typeof real.openSync>): number => {
        const handle = real.openSync(...args);
        if (isLog(args[0])) log.open.add(handle);
        else log.open.delete(handle);
        return handle;
    };
    const readSync = (...args: Parameters<typeof real.readSync>): number => {
        const got = real.readSync(...args);
        if (log.open.has(args[0])) log.read += got;
        return got;
    };
    const readFile = (...args: Parameters<typeof real.readFileSync>): string | Buffer => {
        const got = real.readFileSync(...args);
        if (isLog(args[0])) log.read += Buffer.byteLength(got);
        return got;
    };
    const wrapped = { openSync, readSync, readFileSync: readFile };
    return { ...real, ...wrapped, default: { ...real, ...wrapped } };
});

/** One record of a file `name`, whose value after the write is `after`. */
function record(name: string, after: unknown = name, key = 'k'): ChangeRecord {
    return { file: `/x/${name}`, key, field: 'text', before: '', after, undo: 'none' };
}

/** A log in a folder of its own, holding `count` writes of one record each, in a file. */
function longLog(count: number): ChangeLog {
    const file = join(scratchDir('oculus-changes-long-'), 'changes.jsonl');
    const start = Date.parse('2026-01-01T00:00:00.000Z');
    const lines = Array.from({ length: count }, (_, n) =>
        JSON.stringify({
            at: new Date(start + n * 1000).toISOString(),
            kind: 'manifest',
            ...record(`${n}.yml`, 'a value of some length '.repeat(8))
        })
    );
    writeFileSync(file, lines.map((line) => `${line}\n`).join(''));
    return { file, writes: fsWrites() };
}

/** What `act` answers, and the bytes of the log it read. */
async function counted<T>(act: () => T | Promise<T>): Promise<{ answer: T; bytes: number }> {
    log.read = 0;
    const answer = await act();
    return { answer, bytes: log.read };
}

/** Every change of a log, newest first, as Load older walks to it page by page. */
function walked(into: ChangeLog): Change[] {
    const rows: Change[] = [];
    for (;;) {
        const page = readChanges(into, rows.at(-1)?.at);
        if (page.length === 0) return rows;
        rows.push(...page);
    }
}

describe('every change stays in the log', () => {
    it(
        'lists 1201 writes by Load older and undoes the first of them',
        { tags: ['slow'] },
        async () => {
            const into = target();
            const before = manifestOf(into);
            const first = await made(into, GOOD);
            const held = into.changes;
            if (held === undefined) throw new Error('the target carries no change log');
            for (let batch = 0; batch < 1200; batch += 1) {
                await logChanges(held, 'manifest', [record(`${batch}.yml`)]);
            }
            const rows = walked(held);
            expect(rows).toHaveLength(1201);
            expect(rows.at(-1)).toEqual(first);
            expect((await undone(into, first)).status).toBe(200);
            expect(manifestOf(into)).toBe(before);
        }
    );
});

describe('what is read of a long log', () => {
    const COUNT = 5000;

    it('reads a part of the log for a write and for the newest page', async () => {
        const held = longLog(COUNT);
        const size = statSync(held.file).size;
        const write = await counted(() => logChanges(held, 'manifest', [record('new.yml')]));
        expect(write.bytes).toBeGreaterThan(0);
        expect(write.bytes).toBeLessThan(size / 10);
        const page = await counted(() => readChanges(held));
        expect(page.answer.map((one) => one.file).slice(0, 2)).toEqual([
            '/x/new.yml',
            `/x/${COUNT - 1}.yml`
        ]);
        expect(page.bytes).toBeGreaterThan(0);
        expect(page.bytes).toBeLessThan(size / 10);
    });

    it('reads a part of the log for one recent change and for the records of its act', async () => {
        const held = longLog(COUNT);
        const size = statSync(held.file).size;
        const act = ['a.md', 'b.md', 'c.md'].map((name) => record(name, name, 'act'));
        await logChanges(held, 'deck-edit', act);
        await logChanges(held, 'manifest', [record('after.yml')]);
        const middle = readChanges(held)[2];
        const found = await counted(() => changeAt(held, middle.at));
        expect(found.answer).toEqual(middle);
        expect(found.bytes).toBeGreaterThan(0);
        expect(found.bytes).toBeLessThan(size / 10);
        const whole = await counted(() => actWith(held, middle));
        expect(whole.answer.map((one) => one.after)).toEqual(['a.md', 'b.md', 'c.md']);
        expect(whole.bytes).toBeGreaterThan(0);
        expect(whole.bytes).toBeLessThan(size / 10);
        expect(writtenWith(held, middle).map((one) => one.after)).toEqual(['a.md', 'b.md', 'c.md']);
    });
});

describe('what a reader of the log makes of its lines', () => {
    /** A text of 300000 characters of three bytes each, so the edges of some pieces cut one. */
    const LONG = '\u20ac'.repeat(300_000);

    it('reads a record longer than a piece whole, its characters of several bytes whole', async () => {
        const held = longLog(3);
        const act = [record('1', LONG, 'act'), record('2', LONG, 'act'), record('3', LONG, 'act')];
        await logChanges(held, 'deck-edit', act);
        await logChanges(held, 'manifest', [record('last.yml', 'na\u00efve \u20ac')]);
        const rows = readChanges(held);
        expect(rows.map((one) => one.file)).toEqual([
            '/x/last.yml',
            '/x/3',
            '/x/2',
            '/x/1',
            '/x/2.yml',
            '/x/1.yml',
            '/x/0.yml'
        ]);
        expect(rows[0].after).toBe('na\u00efve \u20ac');
        for (const row of rows.slice(1, 4)) expect(row.after === LONG).toBe(true);
        expect(actWith(held, rows[3]).map((one) => one.file)).toEqual(['/x/1', '/x/2', '/x/3']);
    });

    it('drops a last line cut off, and closes it for the next record', async () => {
        const held = longLog(2);
        appendFileSync(held.file, '{"at":"2026-01-02T00:00:00.000Z","kind":"mani');
        expect(readChanges(held).map((one) => one.file)).toEqual(['/x/1.yml', '/x/0.yml']);
        await logChanges(held, 'manifest', [record('next.yml')]);
        expect(readChanges(held).map((one) => one.file)).toEqual([
            '/x/next.yml',
            '/x/1.yml',
            '/x/0.yml'
        ]);
        expect(readFileSync(held.file, 'utf8')).toContain('"kind":"mani\n{"at":');
    });

    it('stamps a record past the last moment of the log, though a line cut off follows it', async () => {
        const file = join(scratchDir('oculus-changes-stamp-'), 'changes.jsonl');
        const held: ChangeLog = { file, writes: fsWrites() };
        const ahead = new Date(Date.now() + 3_600_000).toISOString();
        writeFileSync(file, `${JSON.stringify({ at: ahead, kind: 'k', ...record('a') })}\n{"cut`);
        await logChanges(held, 'manifest', [record('b')]);
        expect(Date.parse(readChanges(held)[0].at)).toBe(Date.parse(ahead) + 1);
    });

    it('answers no page, no change and no act for a log that is not there', () => {
        const file = join(scratchDir('oculus-changes-none-'), 'changes.jsonl');
        const held: ChangeLog = { file, writes: fsWrites() };
        const gone: Change = { at: '2026-01-01T00:00:00.000Z', kind: 'k', ...record('a') };
        expect(readChanges(held)).toEqual([]);
        expect(changeAt(held, gone.at)).toBeUndefined();
        expect(actWith(held, gone)).toEqual([gone]);
        expect(keptValues(held, gone.at)).toBe(null);
        expect(existsSync(file)).toBe(false);
    });
});
