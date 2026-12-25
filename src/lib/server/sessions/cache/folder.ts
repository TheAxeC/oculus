// Layer 2, server. The transcript cache's folder on disk: what its files are named, and their
// reads, writes and removals. What an entry holds, and which of two reads of one transcript
// stands, is cache.ts's beside it.
//
// The folder holds one JSON file per transcript, a session's or a subagent's, and one that says how
// far back the scans read. An entry's file is named by the SHA-256 of its transcript's whole path,
// so two transcripts never share a file, and one transcript has the same file whatever characters
// its path holds and however long it is. `sessions_cache` may name a folder that holds other
// things too, so nothing there is read, written or removed but a file of one of these names, and
// the temporary file of a write of one.

import { createHash } from 'node:crypto';
import {
    accessSync,
    closeSync,
    constants,
    fstatSync,
    mkdirSync,
    openSync,
    readFileSync,
    readdirSync,
    statSync,
    unlinkSync
} from 'node:fs';
import { join } from 'node:path';

/** The file that says how far back the scans read, by a name no other tool gives a file. */
const REACH_NAME = 'oculus-scan-reach.json';

/** The name of an entry's file. */
const ENTRY_NAME = /^[0-9a-f]{64}\.json$/;

/**
 * The name of the temporary file of a write (core/json.ts), which is the target's with a number
 * after it. A process killed inside a write leaves it behind.
 */
const LEFT_NAME = /^(?:[0-9a-f]{64}|oculus-scan-reach)\.json\.\d+$/;

/** The name of the file of the entry of the transcript at `path`. */
export function entryName(path: string): string {
    return `${createHash('sha256').update(path).digest('hex')}.json`;
}

/** The file of the entry of the transcript at `path` in the cache's `folder`. */
export function entryFile(folder: string, path: string): string {
    return join(folder, entryName(path));
}

/** The file of the cache's `folder` that says how far back the scans read. */
export function reachFile(folder: string): string {
    return join(folder, REACH_NAME);
}

/** A file's inode and last write, by which a write of another server is told. */
function stamp({ ino, mtimeMs }: { ino: number; mtimeMs: number }): string {
    return `${String(ino)}:${String(mtimeMs)}`;
}

/** The stamp of the file at `path`, or null when there is none. */
export function stampOf(path: string): string | null {
    try {
        return stamp(statSync(path));
    } catch {
        return null;
    }
}

/**
 * What one read of a file of the folder found: its JSON, text that is no JSON, no file, or a file
 * that could not be read, whose content is not known. The stamp is of the very file that was read.
 */
export type FileRead =
    | { state: 'json'; value: unknown; stamp: string }
    | { state: 'broken'; stamp: string }
    | { state: 'absent' }
    | { state: 'unreadable' };

/** Read one file of the folder. */
export function readCacheFile(file: string): FileRead {
    let handle: number;
    try {
        handle = openSync(file, 'r');
    } catch (error) {
        const absent = (error as NodeJS.ErrnoException).code === 'ENOENT';
        return { state: absent ? 'absent' : 'unreadable' };
    }
    let text: string;
    let read: string;
    try {
        read = stamp(fstatSync(handle));
        text = readFileSync(handle, 'utf8');
    } catch {
        return { state: 'unreadable' };
    } finally {
        closeSync(handle);
    }
    try {
        return { state: 'json', value: JSON.parse(text) as unknown, stamp: read };
    } catch {
        return { state: 'broken', stamp: read };
    }
}

/**
 * Every entry's file in `folder`, none for a folder that is not there or cannot be listed. The
 * temporary files killed processes left are removed on the way; a write another server has under
 * way loses its temporary file with them, and that server tries it again at its next save.
 */
export function entryFiles(folder: string): string[] {
    let names: string[];
    try {
        names = readdirSync(folder);
    } catch {
        return [];
    }
    for (const name of names) if (LEFT_NAME.test(name)) removeFile(join(folder, name));
    return names.filter((name) => ENTRY_NAME.test(name)).map((name) => join(folder, name));
}

/** Remove one file of the folder; true when it is not there afterwards. */
export function removeFile(file: string): boolean {
    try {
        unlinkSync(file);
        return true;
    } catch (error) {
        return (error as NodeJS.ErrnoException).code === 'ENOENT';
    }
}

/** Remove a file that was read, unless another server has replaced it since the read `read`. */
export function removeRead(file: string, read: string): void {
    if (stampOf(file) === read) removeFile(file);
}

/** Whether files can be made in `folder`, which is made when it is not there. */
export function takesWrites(folder: string): boolean {
    try {
        mkdirSync(folder, { recursive: true });
        accessSync(folder, constants.W_OK | constants.X_OK);
        return true;
    } catch {
        return false;
    }
}
