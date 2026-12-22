// Layer 2, server. Local history: a copy of a file as it was, kept before the save or the delete
// that changes it, so the Timeline section can show the saves and a restore can write one back.
//
// The history folder (local.yml's `history` key, ~/.oculus/history by default) holds one folder per
// file, named by the first 16 hex digits of the SHA-256 of the file's real path. In it
// `entries.json` is `{ path, saves: [{ id, at, size, kind }] }`, newest last, and every save has
// one copy named by its id. An id is the time of the copy as `YYYYMMDDTHHMMSSmmm` in UTC, with
// `-2`, `-3` and so on for a second copy in the same millisecond.
//
// A copy is made of a file of any size, and every copy is kept. Its kind says what it was made
// before: `save`, a save of the file; `replace`, a replace in the Search view, and again the undo
// of a replace that writes the file back; `lsp-edit`, an edit a language server asked for;
// `writing-fix`, the writing rules' folder Fix All; `delete`, a delete, whose undo reads the copy.
// A copy that cannot be written is an error the caller says, and the save or the delete goes on.
//
// A copy is read back only by an id taken from the file's own `entries.json`, so an id that names a
// path (`../x`) or a copy the folder does not list reads as nothing.
//
// GET /api/history?root=<key>&path=<rel> lists the copies of that file, newest first, and with
// `&id=<id>` answers that copy's text. A file that is no longer there is listed all the same, by
// the real path of its folder and its name, since a delete's copy is made for a file that goes.
//
// Nothing here holds state between calls; the folder comes in from the caller. The read and the
// write of `entries.json` of one call run with no await between them, so two copies of one file
// never interleave in this process.

import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { basename, dirname } from 'node:path';
import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { writeBytesAtomic, writeTextAtomic } from '../../core/json.ts';
import { realPath } from '../../core/paths.ts';
import { resolveRootPath, type Root } from '../files.ts';

/**
 * What a copy was made before: a save of the file, a replace in it, an edit a language server asked
 * for in it, a fix of the writing rules' folder Fix All in it, or the delete of it.
 */
export type HistoryKind = 'save' | 'replace' | 'lsp-edit' | 'writing-fix' | 'delete';

/** One copy of a file: its id, the time it was made (ms), the file's size and why it was made. */
export type HistorySave = { id: string; at: number; size: number; kind: HistoryKind };

/** The content of one file's `entries.json`. */
export type HistoryEntries = { path: string; saves: HistorySave[] };

const entriesShape = z.object({
    path: z.string(),
    saves: z.array(
        z.object({
            id: z.string().regex(/^\d{8}T\d{9}(-\d+)?$/),
            at: z.number(),
            size: z.number(),
            kind: z.enum(['save', 'replace', 'lsp-edit', 'writing-fix', 'delete'])
        })
    )
});

/** ~/.oculus/history, resolved at the call rather than at import. */
export function defaultHistoryDir(): string {
    return join(homedir(), '.oculus', 'history');
}

/** The folder one file's copies are kept in: 16 hex digits of the SHA-256 of its real path. */
export function historyFolder(history: string, real: string): string {
    return join(history, createHash('sha256').update(real).digest('hex').slice(0, 16));
}

/**
 * The copies of one file by its real path, newest last; none when it has no folder or a bad one.
 */
export function savesOf(history: string, real: string): HistoryEntries {
    try {
        const text = readFileSync(join(historyFolder(history, real), 'entries.json'), 'utf8');
        const held = entriesShape.safeParse(JSON.parse(text));
        if (held.success && held.data.path === real) return held.data;
    } catch {
        // No folder, or one that is not ours: the file has no copies.
    }
    return { path: real, saves: [] };
}

/** The id a copy made at this time takes: UTC `YYYYMMDDTHHMMSSmmm`. */
function idAt(at: number): string {
    return new Date(at).toISOString().replace(/[-:]/g, '').replace('.', '').replace('Z', '');
}

/** The first id of this time that no copy of the file has. */
function freeId(taken: HistorySave[], at: number): string {
    const base = idAt(at);
    const used = new Set(taken.map((one) => one.id));
    if (!used.has(base)) return base;
    for (let n = 2; ; n += 1) if (!used.has(`${base}-${n}`)) return `${base}-${n}`;
}

/** What keeping a copy came to: its id, nothing because there is no file, or a reason. */
export type KeepResult = { ok: true; kept: HistorySave | null } | { ok: false; reason: string };

/**
 * Copy the file at `file` into the history before it is changed. The file is not there or is not
 * a file: nothing is copied and that is `kept: null`. The copy is written before `entries.json`
 * names it, so a failure never leaves an entry without its copy.
 */
export function keepCopy(
    history: string,
    file: string,
    kind: HistoryKind,
    now: number = Date.now()
): KeepResult {
    const real = realPath(file);
    if (real === null) return { ok: true, kept: null };
    let bytes: Buffer;
    try {
        if (!statSync(real).isFile()) return { ok: true, kept: null };
        bytes = readFileSync(real);
    } catch (error) {
        return { ok: false, reason: error instanceof Error ? error.message : String(error) };
    }
    return keepBytes(history, real, bytes, kind, now);
}

/**
 * Copy bytes the caller already read from the file at `real` (its real path) into the history, as
 * `keepCopy` does. A save keeps the text its compare saw this way, so the copy is the text the save
 * replaced and not whatever the file holds by the time a second read runs.
 */
export function keepBytes(
    history: string,
    real: string,
    bytes: Uint8Array,
    kind: HistoryKind,
    now: number = Date.now()
): KeepResult {
    try {
        const folder = historyFolder(history, real);
        mkdirSync(folder, { recursive: true });
        const entries = savesOf(history, real);
        const save: HistorySave = {
            id: freeId(entries.saves, now),
            at: now,
            size: bytes.length,
            kind
        };
        writeBytesAtomic(join(folder, save.id), bytes);
        writeTextAtomic(
            join(folder, 'entries.json'),
            `${JSON.stringify({ path: real, saves: [...entries.saves, save] })}\n`
        );
        return { ok: true, kept: save };
    } catch (error) {
        return { ok: false, reason: error instanceof Error ? error.message : String(error) };
    }
}

/** The bytes of one copy by the id its file's `entries.json` lists, or null for any other id. */
export function readCopy(history: string, real: string, id: string): Buffer | null {
    if (!savesOf(history, real).saves.some((one) => one.id === id)) return null;
    const path = join(historyFolder(history, real), id);
    if (!existsSync(path)) return null;
    try {
        return readFileSync(path);
    } catch {
        return null;
    }
}

/**
 * Write a copy back as the file at `path`, making the folder it is in first. False when the copy
 * is not in the history, and then nothing is written.
 */
export function restoreCopy(history: string, real: string, id: string, path: string): boolean {
    const copy = readCopy(history, real, id);
    if (copy === null) return false;
    mkdirSync(dirname(path), { recursive: true });
    writeBytesAtomic(path, copy);
    return true;
}

/**
 * The real path a root's key and a relative path name for the history, whether the file is there or
 * not: the path itself when it is there, and the real folder it was in with its name when it is
 * gone. Null for a path outside the root or in a folder that is gone too.
 */
export function historyPath(list: Root[], key: string, path: string): string | null {
    const here = resolveRootPath(list, key, path);
    if ('path' in here) return here.path;
    if (here.error === 'outside' || path === '') return null;
    const folder = resolveRootPath(list, key, dirname(path) === '.' ? '' : dirname(path));
    return 'path' in folder ? join(folder.path, basename(path)) : null;
}

/** What every answer of GET /api/history carries besides its type: nothing of it is cached. */
const NO_STORE = { 'cache-control': 'no-store' };

/** GET /api/history: the copies of one file, or one copy's text. */
export function handleHistory(url: URL, list: Root[], history: string): Response {
    const key = url.searchParams.get('root') ?? '';
    const path = url.searchParams.get('path') ?? '';
    if (key === '' || path === '') {
        return json(
            { ok: false, error: 'root and path are required' },
            { status: 400, headers: NO_STORE }
        );
    }
    const real = historyPath(list, key, path);
    if (real === null) {
        return json({ ok: false, error: 'outside' }, { status: 400, headers: NO_STORE });
    }
    const id = url.searchParams.get('id');
    if (id === null) {
        const saves = [...savesOf(history, real).saves].reverse();
        return json({ ok: true, saves }, { headers: NO_STORE });
    }
    const copy = readCopy(history, real, id);
    if (copy === null) {
        return json({ ok: false, error: 'no-such-save' }, { status: 400, headers: NO_STORE });
    }
    return json({ ok: true, id, content: copy.toString('utf8') }, { headers: NO_STORE });
}

/** Take a copy out of the history again: the delete it was made for did not happen. */
export function forgetCopy(history: string, real: string, id: string): void {
    const entries = savesOf(history, real);
    if (!entries.saves.some((one) => one.id === id)) return;
    const folder = historyFolder(history, real);
    try {
        writeTextAtomic(
            join(folder, 'entries.json'),
            `${JSON.stringify({ path: real, saves: entries.saves.filter((one) => one.id !== id) })}\n`
        );
        rmSync(join(folder, id), { force: true });
    } catch {
        // A copy that stays is an unused file of the history and harms nothing.
    }
}
