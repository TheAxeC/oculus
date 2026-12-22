// Layer 2, server. What the server looks at to know that an activation event of a host has
// happened without a page saying so: whether a root holds a file that a `workspaceContains` glob
// matches.
//
// The look at a root is a walk of its folders that reads every entry until a file matches: a
// dot-led folder and the folders `files.hidden_folders` names are never entered, a link is neither
// followed nor taken for a file, and the glob is matched on the path relative to the root, so a
// match can only name a file inside it. The walk runs while the host waits to start and holds up
// nothing else. The listing of a folder is an argument, so a test lists folders in an order it
// chooses.

import { opendir } from 'node:fs/promises';
import { join } from 'node:path';
import { globTest } from '../../../../data/helpers/search/glob.ts';

/** What a folder lists of one entry. */
type Listed = { name: string; kind: 'file' | 'folder' | 'other' };

/** Every entry of a folder, in the order the disk gives them. */
export type List = (folder: string) => Promise<Listed[]>;

/** The listing of the disk. */
export const diskList: List = async (folder) => {
    const handle = await opendir(folder);
    const entries: Listed[] = [];
    try {
        for (let entry = await handle.read(); entry !== null; entry = await handle.read()) {
            const kind = entry.isFile() ? 'file' : entry.isDirectory() ? 'folder' : 'other';
            entries.push({ name: entry.name, kind });
        }
    } finally {
        await handle.close().catch(() => undefined);
    }
    return entries;
};

/**
 * Whether a file under `dir` matches the glob, reading every entry until one does and entering no
 * folder `hidden` names. A folder that cannot be read is left out.
 */
export async function rootHolds(
    dir: string,
    glob: string,
    hidden: readonly string[],
    list: List = diskList
): Promise<boolean> {
    const matches = globTest(glob);
    const pending = [''];
    while (pending.length > 0) {
        const below = pending.shift() ?? '';
        let entries: Listed[];
        try {
            entries = await list(below === '' ? dir : join(dir, below));
        } catch {
            continue;
        }
        for (const entry of entries) {
            const path = below === '' ? entry.name : `${below}/${entry.name}`;
            if (entry.kind === 'file' && matches(path)) return true;
            const entered =
                entry.kind === 'folder' &&
                !entry.name.startsWith('.') &&
                !hidden.includes(entry.name);
            if (entered) pending.push(path);
        }
    }
    return false;
}
