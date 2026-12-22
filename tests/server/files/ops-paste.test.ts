// Layer 2, server test. Paste (copy and move) and upload under the served roots, over the worlds of
// tests/server/files/ops-fixture.ts.
//
// Every root here is a directory under the system temporary directory, and the trash call is
// always a spy: the library is replaced by a mock for the whole file, so no case can move anything
// to the real Trash.
//
// What this does NOT cover: the menu that posts these requests and the questions that precede
// them, which are tests/views/sources/files/ and tests/state/sources/explorer/; a Trash that really
// takes a file, which is the library's and is seen at the look; a volume with no Trash.
//
// A case that takes 100 ms or more in a run of its own, starts a process or waits on a timer is
// tagged slow.

import { existsSync, readFileSync, type PathLike } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, vi } from 'vitest';
import { listDir } from '../../../src/lib/server/files/fs.ts';
import { it } from '../../fixtures/scratch.ts';
import { spy, world, type World } from './ops-fixture.ts';

// The library is replaced for the whole file, so a case that hands in no spy of its own reaches
// this one, which moves nothing.
vi.mock('trash', () => ({ default: vi.fn() }));

/**
 * What a case sees of the renames of `node:fs`: before each, `look` is asked what a view lists
 * then, and each answer is kept in `seen`; a rename out of the folder `crossing` names fails as a
 * rename from one file system to another does. The rename itself is the real one.
 */
const renames = vi.hoisted(() => ({
    look: null as (() => string[]) | null,
    seen: [] as string[][],
    crossing: null as string | null
}));

vi.mock('node:fs', async (importOriginal) => {
    const real = await importOriginal<typeof import('node:fs')>();
    const renameSync = (from: PathLike, to: PathLike): void => {
        if (renames.crossing !== null && String(from).startsWith(renames.crossing)) {
            throw Object.assign(new Error('cross-device link'), { code: 'EXDEV' });
        }
        if (renames.look !== null) renames.seen.push(renames.look());
        real.renameSync(from, to);
    };
    return { ...real, renameSync, default: { ...real, renameSync } };
});

/** The names the Files view lists of a world's root, hidden ones too. */
function listed(w: World): string[] {
    const answer = listDir(w.roots, 'hub', '', { hidden: true, folders: [] });
    return 'entries' in answer ? answer.entries.map((one) => one.name) : [];
}

describe('paste', () => {
    const paste = (
        mode: 'copy' | 'move',
        items: { root: string; path: string }[],
        path: string,
        replace = false,
        root = 'hub'
    ) => ({ op: 'paste', mode, items, root, path, replace });
    const at = (path: string, root = 'hub') => ({ root, path });

    it('refuses a move onto a taken name, and with replace sends the old item to the trash first (case 16)', async () => {
        const w = world({ 'a.md': 'new', 'sub/a.md': 'old' });
        const trashed = spy();
        expect((await w.post(paste('move', [at('a.md')], 'sub'), { trash: trashed })).body).toEqual(
            { ok: false, error: 'exists', done: [], failed: 'a.md' }
        );
        expect(readFileSync(join(w.hub, 'sub/a.md'), 'utf8')).toBe('old');
        const replaced = await w.post(paste('move', [at('a.md')], 'sub', true), {
            trash: trashed
        });
        expect(replaced.body.ok).toBe(true);
        expect(trashed.mock.calls).toEqual([[join(w.hub, 'sub/a.md'), { glob: false }]]);
        expect(readFileSync(join(w.hub, 'sub/a.md'), 'utf8')).toBe('new');
        expect(existsSync(join(w.hub, 'a.md'))).toBe(false);
    });

    it('moves nothing when the trash fails on a replace (case 16)', async () => {
        const w = world({ 'a.md': 'new', 'sub/a.md': 'old' });
        const trashed = spy().mockRejectedValue(new Error('no Trash'));
        const answer = await w.post(paste('move', [at('a.md')], 'sub', true), { trash: trashed });
        expect(answer.body).toEqual({
            ok: false,
            error: 'trash_failed',
            done: [],
            failed: 'a.md'
        });
        expect(readFileSync(join(w.hub, 'a.md'), 'utf8')).toBe('new');
        expect(readFileSync(join(w.hub, 'sub/a.md'), 'utf8')).toBe('old');
    });
});

describe('upload', () => {
    const upload = (name: string, data: string, replace = false, path = '', root = 'hub') => ({
        op: 'upload',
        root,
        path,
        name,
        data,
        replace
    });
    const base64 = (bytes: number[]): string => Buffer.from(bytes).toString('base64');

    it('refuses a replace over a folder, and sends a replaced file to the trash first (case 22)', async () => {
        const w = world({ 'f.png': 'old' }, ['folder']);
        const trashed = spy();
        expect(
            (await w.post(upload('folder', base64([1]), true), { trash: trashed })).body
        ).toEqual({
            ok: false,
            error: 'not_a_folder'
        });
        const answer = await w.post(upload('f.png', base64([7, 7]), true), { trash: trashed });
        expect(answer.body.ok).toBe(true);
        expect(trashed.mock.calls).toEqual([[join(w.hub, 'f.png'), { glob: false }]]);
        expect([...readFileSync(join(w.hub, 'f.png'))]).toEqual([7, 7]);
    });

    it(
        'lands a file of 40 megabytes sent in pieces whole, and keeps no piece',
        { tags: ['slow'] },
        async () => {
            const w = world();
            const bytes = Buffer.alloc(40 * 1024 * 1024);
            for (let at = 0; at < bytes.length; at += 4096) bytes[at] = at % 251;
            const id = '0b4d6a52-61f4-4d6c-9a43-5a1e6c2f7d10';
            const piece = 8 * 1024 * 1024;
            for (let at = 0; at < bytes.length; at += piece) {
                const data = bytes.subarray(at, at + piece).toString('base64');
                const sent = await w.post({ op: 'upload-part', id, at, data });
                expect(sent.body).toEqual({ ok: true });
            }
            const landed = await w.post({ ...upload('big.bin', ''), staged: id });
            expect(landed.body).toEqual({ ok: true, path: 'big.bin' });
            expect(readFileSync(join(w.hub, 'big.bin')).equals(bytes)).toBe(true);
            expect(existsSync(join(w.target.staging ?? '', id))).toBe(false);
        }
    );

    it.each([
        { name: 'on the file system of the pieces', crossing: false },
        { name: 'on another file system', crossing: true }
    ])(
        'lands a file sent in pieces with no part of it in the listing of its folder, $name',
        async ({ crossing }) => {
            const w = world({ 'kept.txt': 'kept' });
            const bytes = Buffer.alloc(12 * 1024 * 1024, 5);
            const id = '0b4d6a52-61f4-4d6c-9a43-5a1e6c2f7d14';
            const piece = 8 * 1024 * 1024;
            for (let at = 0; at < bytes.length; at += piece) {
                const data = bytes.subarray(at, at + piece).toString('base64');
                await w.post({ op: 'upload-part', id, at, data });
            }
            renames.seen = [];
            renames.look = () => listed(w);
            renames.crossing = crossing ? (w.target.staging ?? null) : null;
            try {
                const landed = await w.post({ ...upload('big.bin', ''), staged: id });
                expect(landed.body).toEqual({ ok: true, path: 'big.bin' });
            } finally {
                renames.look = null;
                renames.crossing = null;
            }
            expect(renames.seen.flat().filter((one) => one !== 'kept.txt')).toEqual([]);
            expect(readFileSync(join(w.hub, 'big.bin')).equals(bytes)).toBe(true);
            expect(listed(w)).toEqual(['big.bin', 'kept.txt']);
        }
    );

    it('refuses a piece that does not start where the pieces before it end, and an id that is no UUID', async () => {
        const w = world();
        const id = '0b4d6a52-61f4-4d6c-9a43-5a1e6c2f7d11';
        const part = (at: number, bytes: number[], of = id) => ({
            op: 'upload-part',
            id: of,
            at,
            data: base64(bytes)
        });
        expect((await w.post(part(0, [1, 2]))).body).toEqual({ ok: true });
        expect((await w.post(part(1, [3]))).body).toEqual({ ok: false, error: 'changed' });
        expect((await w.post(part(0, [1], '../escape'))).body).toEqual({ error: 'not-an-action' });
        expect((await w.post(part(2, [3]))).body).toEqual({ ok: true });
        expect((await w.post({ ...upload('a.bin', ''), staged: id })).body.ok).toBe(true);
        expect([...readFileSync(join(w.hub, 'a.bin'))]).toEqual([1, 2, 3]);
    });

    it('drops the pieces of an upload whose name is taken, and its replace lands pieces sent again', async () => {
        const w = world({ 'a.bin': 'old' });
        const id = '0b4d6a52-61f4-4d6c-9a43-5a1e6c2f7d12';
        await w.post({ op: 'upload-part', id, at: 0, data: base64([9, 9]) });
        expect((await w.post({ ...upload('a.bin', ''), staged: id })).body).toEqual({
            ok: false,
            error: 'exists'
        });
        expect(existsSync(join(w.target.staging ?? '', id))).toBe(false);
        const again = '0b4d6a52-61f4-4d6c-9a43-5a1e6c2f7d13';
        await w.post({ op: 'upload-part', id: again, at: 0, data: base64([9, 9]) });
        const replaced = await w.post(
            { ...upload('a.bin', '', true), staged: again },
            { trash: spy() }
        );
        expect(replaced.body.ok).toBe(true);
        expect([...readFileSync(join(w.hub, 'a.bin'))]).toEqual([9, 9]);
    });

    it('answers trash_failed for a replace the trash could not take, and writes nothing', async () => {
        const w = world({ 'f.png': 'old' });
        const trashed = spy().mockRejectedValue(new Error('no Trash'));
        const answer = await w.post(upload('f.png', base64([7]), true), { trash: trashed });
        expect(answer.body).toEqual({ ok: false, error: 'trash_failed' });
        expect(readFileSync(join(w.hub, 'f.png'), 'utf8')).toBe('old');
    });
});
