// Layer 2, server. Whether a path an index action names (Stage, Unstage, Discard, Take) stays
// inside the folders it is read or written in: the project's code folder and the deposit's mirror.
// A path is a relative path of plain segments, as git lists one: an absolute path, an empty
// segment, `.` and `..` are refused as written. Its folders are then read on the disk: the nearest
// folder of the path that exists must resolve, links followed, inside the folder's own real path,
// so a link to a folder elsewhere cannot carry a write out. The last segment is not followed: a
// link that is itself the entry is an entry of the deposit, written and read as a link.
//
// Every action checks every path it is given before it touches anything, so one refused path
// refuses the whole press.

import { lstatSync } from 'node:fs';
import { dirname, isAbsolute, join } from 'node:path';
import { inside, realPath } from '../../../core/paths.ts';

/** Whether a path is relative and made of plain segments only. */
function plain(path: string): boolean {
    if (path === '' || isAbsolute(path) || path.includes('\\')) return false;
    return path.split('/').every((one) => one !== '' && one !== '.' && one !== '..');
}

/** The nearest folder of `full` at or above `stop` that is on the disk. */
function nearest(full: string, stop: string): string {
    let at = dirname(full);
    while (at.length > stop.length) {
        try {
            lstatSync(at);
            return at;
        } catch {
            at = dirname(at);
        }
    }
    return stop;
}

/** Whether the path stays inside the folder `folder` when its folders are followed on the disk. */
function staysIn(path: string, folder: string): boolean {
    const root = realPath(folder);
    if (root === null) return true;
    const held = realPath(nearest(join(folder, path), folder));
    return held !== null && inside(held, root);
}

/**
 * The first path of `paths` that leaves one of `folders`, or null when every path stays inside
 * every folder. A folder that is not on the disk holds every plain path.
 */
export function outsideOf(paths: readonly string[], folders: readonly string[]): string | null {
    for (const path of paths) {
        if (!plain(path)) return path;
        if (folders.some((folder) => !staysIn(path, folder))) return path;
    }
    return null;
}
