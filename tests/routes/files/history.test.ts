// Layer 2, route tests. The local history of a file: the copy POST /api/source keeps before a save
// and GET /api/history lists and reads, over one synthetic root and one history folder under the
// system temporary directory. Both folders are asserted inside it before anything is written, so
// no case writes ~/.oculus/history.

import { mkdirSync, realpathSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { describe, expect } from 'vitest';
import { mintToken, TOKEN_HEADER } from '../../../src/lib/server/core/auth.ts';
import type { Root } from '../../../src/lib/server/files/workspace/folders.ts';
import { stampOf } from '../../../src/lib/server/files/fs/file-changes.ts';
import {
    handleHistory,
    keepCopy,
    readCopy,
    savesOf
} from '../../../src/lib/server/files/fs/history.ts';
import { handleSource } from '../../../src/lib/server/files/source/source.ts';
import { it, scratchDir } from '../../fixtures/scratch.ts';
import { TEXT } from '../../server/text.ts';

const HOST = '127.0.0.1:8790';

type Fixture = { dir: string; root: Root; history: string; file: string };

/** A root holding notes.md, and a history folder of its own beside it. */
function fixture(): Fixture {
    const dir = scratchDir('oculus-history-');
    expect(resolve(dir).startsWith(resolve(tmpdir()) + sep)).toBe(true);
    const rootDir = join(dir, 'root');
    mkdirSync(rootDir);
    const file = join(rootDir, 'notes.md');
    writeFileSync(file, 'one\n');
    return { dir, root: { key: 'fixture', dir: rootDir }, history: join(dir, 'history'), file };
}

function request(token: string, body: unknown): Request {
    return new Request(`http://${HOST}/api/source`, {
        method: 'POST',
        headers: {
            'content-type': 'application/json',
            host: HOST,
            'sec-fetch-site': 'same-origin',
            [TOKEN_HEADER]: token
        },
        body: JSON.stringify(body)
    });
}

async function save(one: Fixture, content: string, list: Root[] = [one.root], key = 'fixture') {
    const token = mintToken();
    return handleSource(
        request(token, { root: key, path: 'notes.md', content }),
        token,
        () => TEXT,
        list,
        one.history
    );
}

function ask(one: Fixture, query: string) {
    return handleHistory(new URL(`http://${HOST}/api/history?${query}`), [one.root], one.history);
}

const realOf = (one: Fixture) => realpathSync(one.file);

describe('the copy a save keeps', () => {
    it('keeps a copy before the write, so the copy is the text the save replaced', async () => {
        const one = fixture();
        await save(one, 'two\n');
        await save(one, 'three\n');
        const real = realOf(one);
        const saves = savesOf(one.history, real).saves;
        expect(saves.map((s) => readCopy(one.history, real, s.id)?.toString())).toEqual([
            'one\n',
            'two\n'
        ]);
    });

    // This case and the next write megabytes or thousands of files, which takes more than a
    // second, so each is tagged slow.
    it('keeps every copy of every size, of saves and of deletes', { tags: ['slow'] }, () => {
        const one = fixture();
        const real = realOf(one);
        writeFileSync(one.file, 'x'.repeat(300 * 1024));
        for (let at = 0; at < 60; at += 1) keepCopy(one.history, one.file, 'save', 1_000 + at);
        const others = Array.from({ length: 60 }, (_, at) => {
            const other = join(one.root.dir, `gone-${String(at)}.md`);
            writeFileSync(other, `gone ${String(at)}\n`);
            keepCopy(one.history, other, 'delete', 2_000 + at);
            return realpathSync(other);
        });
        const saves = savesOf(one.history, real).saves;
        expect([saves.length, saves.every((s) => s.size === 300 * 1024)]).toEqual([60, true]);
        expect(others.filter((path) => savesOf(one.history, path).saves.length === 1)).toHaveLength(
            60
        );
    });

    it('stamps a folder by every entry it holds, past five thousand', { tags: ['slow'] }, () => {
        const one = fixture();
        const folder = join(one.root.dir, 'many');
        mkdirSync(folder);
        for (let at = 0; at < 5100; at += 1) writeFileSync(join(folder, `f${String(at)}`), 'a');
        const before = stampOf(folder);
        writeFileSync(join(folder, 'f999'), 'a much longer text');
        expect(stampOf(folder)?.size).toBe((before?.size ?? 0) + 'a much longer text'.length - 1);
    });
});

describe('GET /api/history', () => {
    it('refuses a path outside the root and a request without its two parameters', () => {
        const one = fixture();
        expect(ask(one, 'root=fixture&path=../x').status).toBe(400);
        expect(ask(one, 'root=nowhere&path=notes.md').status).toBe(400);
        // The `:local` root of the editor's file routes is no root the history serves.
        const local = `root=${encodeURIComponent(':local')}&path=${encodeURIComponent(one.file)}`;
        expect(ask(one, local).status).toBe(400);
        expect(ask(one, 'root=fixture').status).toBe(400);
    });
});
