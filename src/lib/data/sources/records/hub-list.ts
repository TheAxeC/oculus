// Layer 1, data. What makes a folder a hub, read from the folder alone. A hub is a record of the
// hubs collection: a folder is a hub when its folder file (`project.yml` at its top, else
// `.oculus/project.yml`, as every record's) says `collection: hubs`. The hub's key is that record's
// `id:`, its folder the record's folder, and its settings the `.oculus/config.yml` in that folder;
// a hubs record with no such file beside it is a hub on oculus's defaults. Server side only: it
// reads the filesystem.
//
// The hubs of a workspace are found by the walk for records (records/manifests.ts
// `workspaceHubs`), since a hubs record is a record: that walk tells which key is the workspace's
// only one of its name and which folder holds a settings file and no hubs record. This file reads
// one folder's record and finds the hub whose folder holds another folder.

import { readFileSync, realpathSync, statSync } from 'node:fs';
import { join, sep } from 'node:path';
import { parse } from 'yaml';
import { isMap } from '../../helpers/guards.ts';
import { HUBS_REGISTRY, MANIFEST, ROOT_FOLDER } from '../../helpers/hub-names.ts';
import { recordIdOf, type HubFolder } from '../../model/index.ts';

/** The folder file of a record's folder, and the file it shadows when the folder holds both. */
export type ProjectFile = { file: string; shadowed: string | null };

/** Whether a path is a file, a link to one included. */
export function isFile(path: string): boolean {
    try {
        return statSync(path).isFile();
    } catch {
        return false;
    }
}

/** A folder's place on disk, links followed, or the folder as it is when that cannot be read. */
export function placeOf(dir: string): string {
    try {
        return realpathSync(dir);
    } catch {
        return dir;
    }
}

/**
 * The folder file of the record a folder is: its top `project.yml`, else `.oculus/project.yml`,
 * with the second named as `shadowed` when the folder holds both. Null for a folder that holds
 * neither. A hub's folder is a record's folder too, the hubs record's.
 */
export function projectFileIn(dir: string): ProjectFile | null {
    const top = join(dir, MANIFEST);
    const nested = join(dir, ROOT_FOLDER, MANIFEST);
    const hasTop = isFile(top);
    const hasNested = isFile(nested);
    if (hasTop) return { file: top, shadowed: hasNested ? nested : null };
    return hasNested ? { file: nested, shadowed: null } : null;
}

/** The most a folder file is read to: a few lines of keys, so a larger file is not one. */
const FILE_MAX_BYTES = 64 * 1024;

/** The map a folder file holds, or null for one that is not there, too large or no map. */
function fileMap(file: string): Record<string, unknown> | null {
    try {
        if (statSync(file).size > FILE_MAX_BYTES) return null;
        const parsed: unknown = parse(readFileSync(file, 'utf8'));
        return isMap(parsed) ? parsed : null;
    } catch {
        return null;
    }
}

/**
 * The hubs record a folder holds: its folder file and the `id:` it writes, as written; null for a
 * folder whose folder file is not there, does not read, or names another collection.
 */
export function hubRecordIn(dir: string): { file: string; id: unknown } | null {
    const placed = projectFileIn(dir);
    if (placed === null) return null;
    const data = fileMap(placed.file);
    if (data?.collection !== HUBS_REGISTRY) return null;
    return { file: placed.file, id: data.id };
}

/** The key of the hub a folder is: its hubs record's usable `id:`, or null for no hub. */
export function hubKeyIn(dir: string): string | null {
    const held = hubRecordIn(dir);
    return held === null ? null : recordIdOf(held.id);
}

/**
 * Whether a folder is a hub's folder: it holds a hubs record with a usable key. Whether the key is
 * the workspace's only one of its name is the workspace's walk to tell
 * (records/manifests.ts `workspaceHubs`).
 */
export function isHubFolder(dir: string): boolean {
    return hubKeyIn(dir) !== null;
}

/** The hub of `hubs` whose folder holds `dir` most closely, both as real paths, or undefined. */
export function nearestHub<T extends Pick<HubFolder, 'dir'>>(
    dir: string,
    hubs: readonly T[]
): T | undefined {
    const place = placeOf(dir);
    let nearest: { hub: T; length: number } | undefined;
    for (const hub of hubs) {
        const at = placeOf(hub.dir);
        const inside = place === at || place.startsWith(at.endsWith(sep) ? at : `${at}${sep}`);
        if (inside && (nearest === undefined || at.length > nearest.length)) {
            nearest = { hub, length: at.length };
        }
    }
    return nearest?.hub;
}
