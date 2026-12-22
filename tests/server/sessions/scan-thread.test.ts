// Layer 2, server tests. One scan thread over the session stores (sessions/stores/changes.ts
// `createScanner`, with its background pass, sessions/stores/transcripts.ts `createFolds`). The
// thread keeps the transcript cache in its own memory: it reads the cache file once, at its first
// scan, and a scan writes it only when an entry or the reach changed, and a new thread reads the
// file again; a write joins in what another thread wrote to the file since, and it keeps an entry
// for every transcript on disk. What the thread read of each subagent's transcript is kept in the
// same file, so a new thread does not read it again. No session holds up the answer: one of the
// window whose part not yet folded is longer than one read is answered from its cache entry, or
// with none from a read of its start, its record marked as being read; one outside the window is
// not read by the answer at all, and is answered from its cache entry or has no record yet. The
// background pass folds each of those whole, the window's files first, newest first, then the
// others, after which a scan answers its whole record, and writes the cache file once, when it ends
// or is ended. The stores and the state files are made under the system temporary directory, with
// their times set from the moment the case runs.
//
// @module-tag slow: most cases write and read transcripts of 10 MiB and more.

import {
    appendFileSync,
    closeSync,
    mkdirSync,
    openSync,
    readFileSync,
    rmSync,
    statSync,
    utimesSync,
    writeFileSync,
    writeSync
} from 'node:fs';
import { dirname, join } from 'node:path';
import { setImmediate as nextMacrotask } from 'node:timers/promises';
import { describe, expect, vi } from 'vitest';
import type { SessionRecord, SizedAgent } from '../../../src/lib/data/model/index.ts';
import {
    createScanner,
    type ScanAnswer,
    type ScanAsk
} from '../../../src/lib/server/sessions/stores/changes.ts';
import { it, plantScratch, scratchDir } from '../../fixtures/scratch.ts';
import { promptAndAnswer } from './transcript-fixture.ts';

/**
 * The path of every file the scan opens and of every file it writes whole, in order: `openSync` and
 * `writeJsonAtomic` are the real ones, wrapped to note their path first.
 */
const touched = vi.hoisted(() => ({ opened: [] as string[], written: [] as string[] }));

vi.mock('node:fs', async (importOriginal) => {
    const real = await importOriginal<typeof import('node:fs')>();
    const openSync = (...args: Parameters<typeof real.openSync>): number => {
        touched.opened.push(String(args[0]));
        return real.openSync(...args);
    };
    return { ...real, openSync, default: { ...real, openSync } };
});

vi.mock('../../../src/lib/server/core/json.ts', async (importOriginal) => {
    const real = await importOriginal<typeof import('../../../src/lib/server/core/json.ts')>();
    return {
        ...real,
        writeJsonAtomic: (path: string, payload: unknown): void => {
            touched.written.push(path);
            real.writeJsonAtomic(path, payload);
        }
    };
});

const HOUR = 3600e3;
const DAY = 24 * HOUR;
/** The bytes of one answer's text in a long transcript. */
const LINE = 1024 * 1024;
/** The answers of a transcript longer than one read of the scan, which reads 8 MiB at a time. */
const LONG = 10;
/** The answers of a transcript of over 256 MiB. */
const HUGE = 257;

/** The text one answer of a long transcript says. */
const PADDING = 'x'.repeat(LINE);

/** One record of a transcript, stamped at `at`. */
function line(at: number, record: Record<string, unknown>): string {
    return `${JSON.stringify({ timestamp: new Date(at).toISOString(), ...record })}\n`;
}

/** A human prompt of session `id` saying `text`. */
const prompt = (id: string, text: string, at: number): string =>
    line(at, {
        type: 'user',
        sessionId: id,
        cwd: '/ws/project',
        origin: { kind: 'human' },
        message: { role: 'user', content: text }
    });

/** An answer saying `text`. */
const answer = (text: string, at: number): string =>
    line(at, {
        type: 'assistant',
        message: { role: 'assistant', content: [{ type: 'text', text }] }
    });

/** Set the last write of `path` to `at`. */
function written(path: string, at: number): void {
    utimesSync(path, at / 1000, at / 1000);
}

/**
 * Write the transcript of session `id` at `path`: its first prompt, `answers` answers of LINE bytes
 * each, and its last prompt, last written at `at`.
 */
function long(path: string, id: string, answers: number, at: number): void {
    mkdirSync(dirname(path), { recursive: true });
    const handle = openSync(path, 'w');
    try {
        writeSync(handle, prompt(id, `first prompt of ${id}`, at));
        for (let at_ = 0; at_ < answers; at_ += 1) writeSync(handle, answer(PADDING, at));
        writeSync(handle, prompt(id, `last prompt of ${id}`, at));
    } finally {
        closeSync(handle);
    }
    written(path, at);
}

/** A case's Claude store, the path of each transcript in it, and the ask of a scan of it. */
type Held = { ask: ScanAsk; path: (id: string) => string };

/** An empty Claude store and state folder, read back to its oldest file. */
function store(): Held {
    const dir = scratchDir('oculus-scan-thread-');
    const state = plantScratch('oculus-scan-thread-state-', {
        'sessions.json': JSON.stringify({ sessions: {} })
    });
    return {
        ask: {
            stores: [join(dir, 'projects')],
            codexStores: [],
            registries: [],
            cachePath: join(state, 'transcript-cache.json'),
            overridesPath: join(state, 'sessions.json'),
            windowDays: 2,
            maxSessions: 40,
            reach: { claude: 0, codex: null, archived: false },
            projectFolders: [],
            roots: []
        },
        path: (id) => join(dir, 'projects', 'ws', `${id}.jsonl`)
    };
}

/** Each record the answers of one thread hold, by session id, as the server's half keeps them. */
function records() {
    const held = new Map<string, SessionRecord>();
    return {
        take(answer: ScanAnswer): ScanAnswer {
            for (const record of answer.records) held.set(record.id, record);
            return answer;
        },
        /** Each session's id, whether it is being read, its turns and its title. */
        shown: (): [string, boolean, number, string][] =>
            [...held.values()]
                .map((one): [string, boolean, number, string] => [
                    one.id,
                    one.truncated,
                    one.turns.length,
                    one.title
                ])
                .sort((a, b) => (a[0] < b[0] ? -1 : 1))
    };
}

/**
 * Scan between the pieces the background pass reads until it has nothing left to fold, and answer
 * the ids in the order their records came whole.
 */
async function folded(
    scan: ReturnType<typeof createScanner>,
    ask: ScanAsk,
    ended: AbortSignal,
    held: ReturnType<typeof records>
): Promise<string[]> {
    const whole: string[] = [];
    for (;;) {
        await nextMacrotask();
        const answered = held.take(scan(ask, ended));
        for (const [id, reading] of held.shown()) {
            if (!reading && !whole.includes(id)) whole.push(id);
        }
        if (!answered.folding) return whole;
    }
}

describe('the transcript cache of a scan thread', () => {
    it('is read once when the thread starts, and again by a new thread', () => {
        const { ask, path } = store();
        mkdirSync(dirname(path('kept')), { recursive: true });
        writeFileSync(path('kept'), promptAndAnswer('kept', Date.now() - HOUR));
        const ended = new AbortController();
        const scan = createScanner();
        const held = records();
        held.take(scan(ask, ended.signal));
        const cachePath = ask.cachePath ?? '';
        const cache = JSON.parse(readFileSync(cachePath, 'utf8')) as {
            entries: Record<string, { acc: Record<string, unknown> }>;
        };
        for (const entry of Object.values(cache.entries)) entry.acc.firstPrompt = 'from the file';
        writeFileSync(cachePath, JSON.stringify(cache));
        held.take(scan(ask, ended.signal));
        expect(held.shown()).toEqual([['kept', false, 1, 'prompt of kept']]);
        const again = records();
        again.take(createScanner()(ask, ended.signal));
        expect(again.shown()).toEqual([['kept', false, 1, 'from the file']]);
        ended.abort();
    });

    it('is written only when an entry or the reach changed', () => {
        const { ask, path } = store();
        mkdirSync(dirname(path('kept')), { recursive: true });
        writeFileSync(path('kept'), promptAndAnswer('kept', Date.now() - HOUR));
        const ended = new AbortController();
        const scan = createScanner();
        scan(ask, ended.signal);
        const cachePath = ask.cachePath ?? '';
        /** The file's inode and last write, which a write, made by a rename, changes. */
        const stamp = (): [number, number] => {
            const { ino, mtimeMs } = statSync(cachePath);
            return [ino, mtimeMs];
        };
        const first = stamp();
        scan(ask, ended.signal);
        expect(stamp()).toEqual(first);
        appendFileSync(path('kept'), answer('more', Date.now()));
        scan(ask, ended.signal);
        const cache = JSON.parse(readFileSync(cachePath, 'utf8')) as {
            entries: Record<string, { size: number }>;
        };
        expect(cache.entries[path('kept')].size).toBe(readFileSync(path('kept')).length);
        ended.abort();
    });

    it('keeps the entries and the reach another thread wrote to the file since', async () => {
        const { ask, path } = store();
        const windowed: ScanAsk = { ...ask, reach: { claude: null, codex: null, archived: false } };
        mkdirSync(dirname(path('new')), { recursive: true });
        writeFileSync(path('new'), promptAndAnswer('new', Date.now() - HOUR));
        writeFileSync(path('old'), promptAndAnswer('old', Date.now() - 5 * DAY));
        written(path('old'), Date.now() - 5 * DAY);
        const ended = new AbortController();
        const mine = createScanner();
        mine(windowed, ended.signal);
        // The other thread's first answer reads the window alone; its pass reads the older file.
        const other = createScanner();
        const first = records();
        first.take(other(ask, ended.signal));
        expect(first.shown().map(([id]) => id)).toEqual(['new']);
        expect(await folded(other, ask, ended.signal, first)).toEqual(['new', 'old']);
        appendFileSync(path('new'), answer('more', Date.now()));
        mine(windowed, ended.signal);
        const after = records();
        after.take(createScanner()(windowed, ended.signal));
        expect(after.shown().map(([id]) => id)).toEqual(['new', 'old']);
        ended.abort();
    });
});

describe('a session outside the window', () => {
    it('is read by the background pass alone, and has its row once its fold lands', async () => {
        const { ask, path } = store();
        long(path('old'), 'old', LONG, Date.now() - 5 * DAY);
        const ended = new AbortController();
        const scan = createScanner();
        const held = records();
        expect(held.take(scan(ask, ended.signal)).folding).toBe(true);
        expect(held.shown()).toEqual([]);
        expect(await folded(scan, ask, ended.signal, held)).toEqual(['old']);
        expect(held.shown()).toEqual([['old', false, 2, 'first prompt of old']]);
        ended.abort();
    });

    it('is answered from its cache entry when it grew, and the pass folds what it grew by', async () => {
        const { ask, path } = store();
        const at = Date.now() - 5 * DAY;
        mkdirSync(dirname(path('old')), { recursive: true });
        writeFileSync(path('old'), prompt('old', 'first prompt of old', at));
        written(path('old'), at);
        const ended = new AbortController();
        const scan = createScanner();
        const held = records();
        held.take(scan(ask, ended.signal));
        expect(held.shown()).toEqual([]);
        await folded(scan, ask, ended.signal, held);
        expect(held.shown()).toEqual([['old', false, 1, 'first prompt of old']]);
        for (let at_ = 0; at_ < LONG; at_ += 1) appendFileSync(path('old'), answer(PADDING, at));
        appendFileSync(path('old'), prompt('old', 'last prompt of old', at));
        written(path('old'), at);
        expect(held.take(scan(ask, ended.signal)).folding).toBe(true);
        expect(held.shown()).toEqual([['old', true, 1, 'first prompt of old']]);
        await folded(scan, ask, ended.signal, held);
        expect(held.shown()).toEqual([['old', false, 2, 'first prompt of old']]);
        ended.abort();
    });

    it('is folded one file at a time, the newest first', async () => {
        const { ask, path } = store();
        long(path('older'), 'older', LONG, Date.now() - 6 * DAY);
        const ended = new AbortController();
        const scan = createScanner();
        const held = records();
        held.take(scan(ask, ended.signal));
        long(path('newer'), 'newer', LONG, Date.now() - 5 * DAY);
        expect(held.take(scan(ask, ended.signal)).folding).toBe(true);
        expect(await folded(scan, ask, ended.signal, held)).toEqual(['newer', 'older']);
        ended.abort();
    });
});

describe('a session inside the window', () => {
    it('is answered from a read of its start, and is whole once its fold lands', async () => {
        const { ask, path } = store();
        long(path('large'), 'large', HUGE, Date.now() - HOUR);
        const ended = new AbortController();
        const scan = createScanner();
        const held = records();
        expect(held.take(scan(ask, ended.signal)).folding).toBe(true);
        expect(held.shown()).toEqual([['large', true, 1, 'first prompt of large']]);
        expect(await folded(scan, ask, ended.signal, held)).toEqual(['large']);
        expect(held.shown()).toEqual([['large', false, 2, 'first prompt of large']]);
        ended.abort();
    });

    it('is folded before the files outside it, the newest first', async () => {
        const { ask, path } = store();
        long(path('older'), 'older', LONG, Date.now() - 6 * DAY);
        long(path('old'), 'old', LONG, Date.now() - 5 * DAY);
        const ended = new AbortController();
        const scan = createScanner();
        const held = records();
        held.take(scan(ask, ended.signal));
        appendFileSync(path('older'), prompt('older', 'a prompt of today', Date.now() - HOUR));
        written(path('older'), Date.now() - HOUR);
        long(path('new'), 'new', LONG, Date.now() - 2 * HOUR);
        expect(held.take(scan(ask, ended.signal)).folding).toBe(true);
        expect(held.shown().map(([id, reading]) => [id, reading])).toEqual([
            ['new', true],
            ['older', true]
        ]);
        expect(await folded(scan, ask, ended.signal, held)).toEqual(['older', 'new', 'old']);
        ended.abort();
    });
});

/**
 * Write session `id` at `path`, last written at `at`, whose background Agent call started subagent
 * `a1`, and that subagent's own transcript: one answer of model `claude-sonnet-4-5` that spent 300
 * tokens, stamped half an hour before `at`. Answer the subagent transcript's path.
 */
function withAgent(path: string, id: string, at: number): string {
    mkdirSync(join(dirname(path), id, 'subagents'), { recursive: true });
    const call = {
        type: 'assistant',
        message: {
            role: 'assistant',
            content: [
                {
                    type: 'tool_use',
                    id: 'toolu_bg',
                    name: 'Agent',
                    input: { description: 'probe', run_in_background: true }
                }
            ]
        }
    };
    const result = {
        type: 'user',
        message: {
            role: 'user',
            content: [{ type: 'tool_result', tool_use_id: 'toolu_bg', content: 'launched' }]
        },
        toolUseResult: { isAsync: true, status: 'async_launched', agentId: 'a1' }
    };
    writeFileSync(path, [prompt(id, 'start', at), line(at, call), line(at, result)].join(''));
    written(path, at);
    const own = join(dirname(path), id, 'subagents', 'agent-a1.jsonl');
    const usage = { input_tokens: 100, output_tokens: 200 };
    const spent = {
        type: 'assistant',
        message: { id: 'm1', role: 'assistant', model: 'claude-sonnet-4-5', usage, content: [] }
    };
    writeFileSync(own, line(at - HOUR / 2, spent));
    written(own, at - HOUR / 2);
    return own;
}

describe('the sessions outside the first batch', () => {
    it('are read by none of the first answer on a cold cache, and each has its row after the pass', async () => {
        const { ask, path } = store();
        const at = Date.now() - 5 * DAY;
        const older = Array.from({ length: 60 }, (_, at_) => `old-${String(at_).padStart(2, '0')}`);
        mkdirSync(dirname(path('new')), { recursive: true });
        writeFileSync(path('new'), promptAndAnswer('new', Date.now() - HOUR));
        older.forEach((id, at_) => {
            writeFileSync(path(id), promptAndAnswer(id, at - at_ * HOUR));
            written(path(id), at - at_ * HOUR);
        });
        const outside = new Set(older.map(path));
        const ended = new AbortController();
        const scan = createScanner();
        const held = records();
        const from = touched.opened.length;
        const first = held.take(scan(ask, ended.signal));
        const read = touched.opened.slice(from).filter((one) => outside.has(one));
        expect([read.length, first.folding, held.shown().map(([id]) => id)]).toEqual([
            0,
            true,
            ['new']
        ]);
        expect(await folded(scan, ask, ended.signal, held)).toEqual(['new', ...older]);
        expect(held.shown()).toEqual(
            ['new', ...older].map((id) => [id, false, 1, `prompt of ${id}`])
        );
        ended.abort();
    });
});

describe('the background pass', () => {
    it('writes the cache file once for a pass over many files', async () => {
        const { ask, path } = store();
        const ids = ['a', 'b', 'c', 'd'];
        ids.forEach((id, at_) => long(path(id), id, LONG, Date.now() - (5 + at_) * DAY));
        const ended = new AbortController();
        const scan = createScanner();
        const held = records();
        held.take(scan(ask, ended.signal));
        const cachePath = ask.cachePath ?? '';
        const from = touched.written.length;
        expect(await folded(scan, ask, ended.signal, held)).toEqual(ids);
        expect(touched.written.slice(from).filter((one) => one === cachePath)).toHaveLength(1);
        ended.abort();
    });

    it('writes the cache file once when it is ended, with the files it folded', async () => {
        const { ask, path } = store();
        const ids = ['a', 'b', 'c', 'd'];
        ids.forEach((id, at_) => long(path(id), id, LONG, Date.now() - (5 + at_) * DAY));
        const ended = new AbortController();
        const scan = createScanner();
        const held = records();
        held.take(scan(ask, ended.signal));
        const cachePath = ask.cachePath ?? '';
        const from = touched.written.length;
        const writes = (): number =>
            touched.written.slice(from).filter((one) => one === cachePath).length;
        // Scan between the pieces the pass reads until two records are whole, then end the pass.
        const whole = (): string[] =>
            held
                .shown()
                .filter(([, reading]) => !reading)
                .map(([id]) => id);
        while (whole().length < 2) {
            await nextMacrotask();
            held.take(scan(ask, ended.signal));
        }
        const landed = whole();
        ended.abort();
        while (writes() === 0) await nextMacrotask();
        const file = JSON.parse(readFileSync(cachePath, 'utf8')) as {
            entries: Record<string, unknown>;
        };
        const kept = ids.filter((id) => path(id) in file.entries);
        expect([writes(), landed.every((id) => kept.includes(id))]).toEqual([1, true]);
        await nextMacrotask();
        expect(writes()).toBe(1);
    });
});

describe('the subagent transcripts of a scan thread', () => {
    it('are read once over one cache file, by a new thread as well', () => {
        const { ask, path } = store();
        const at = Date.now() - HOUR;
        const own = withAgent(path('lead'), 'lead', at);
        const ended = new AbortController();
        createScanner()(ask, ended.signal);
        const cachePath = ask.cachePath ?? '';
        const cache = JSON.parse(readFileSync(cachePath, 'utf8')) as {
            agents?: Record<string, { stamp?: { at: number }; usage?: { tokens: number } }>;
        };
        const kept = cache.agents?.[own];
        if (kept?.usage !== undefined) kept.usage.tokens = 4242;
        if (kept?.stamp !== undefined) kept.stamp.at = at - HOUR;
        writeFileSync(cachePath, JSON.stringify(cache));
        const again = createScanner()(ask, ended.signal).records[0];
        // The record's agents carry what their own transcripts spent (record.ts `SizedAgent`).
        const agent: SizedAgent | undefined = again.agents.find((one) => one.id === 'toolu_bg');
        expect([agent?.tokens, agent?.ended]).toEqual([4242, new Date(at - HOUR).toISOString()]);
        ended.abort();
    });
});

describe('the entries of the transcript cache', () => {
    it('are kept for every transcript on disk, and dropped for a file gone', async () => {
        const { ask, path } = store();
        const other = store();
        const at = Date.now() - 5 * DAY;
        const many = Array.from({ length: 201 }, (_, at_) => `old-${String(at_)}`);
        mkdirSync(dirname(path('old-0')), { recursive: true });
        for (const id of many) {
            writeFileSync(path(id), prompt(id, `prompt of ${id}`, at));
            written(path(id), at);
        }
        mkdirSync(dirname(other.path('new')), { recursive: true });
        writeFileSync(other.path('new'), promptAndAnswer('new', Date.now() - HOUR));
        const ended = new AbortController();
        const scan = createScanner();
        const cachePath = ask.cachePath ?? '';
        const entries = (): string[] => {
            const file = JSON.parse(readFileSync(cachePath, 'utf8')) as {
                entries: Record<string, unknown>;
            };
            return Object.keys(file.entries).filter((one) => one.includes('old-'));
        };
        scan(ask, ended.signal);
        // The first answer reads none of them; the pass reads each and writes its entry.
        expect(entries()).toEqual([]);
        await folded(scan, ask, ended.signal, records());
        const elsewhere: ScanAsk = { ...ask, stores: other.ask.stores };
        scan(elsewhere, ended.signal);
        expect(entries()).toHaveLength(201);
        rmSync(path('old-7'));
        scan(elsewhere, ended.signal);
        expect(entries()).toHaveLength(200);
        expect(entries()).not.toContain(path('old-7'));
        ended.abort();
    });
});
