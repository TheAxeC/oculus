// Layer 1, data. The values of a hub's sources settings that place its folders:
// `new_entry_folders:`, where a new entry of each collection goes and whether the Add form's box
// "Give it a folder" starts ticked, and `wallpaper_dir:` and `memories_dir:`, the picture folders.
// Each is read here and checked, every finding filed on the sources file the value was read from;
// the build (data/index.ts) reads the values and gathers the findings.

import { join } from 'node:path';
import { z } from 'zod';
import { isMap } from '../../../helpers/guards.ts';
import { hubFolderIn } from '../../../helpers/files/paths.ts';
import { findingText, type TextCatalog } from '../../../helpers/finding-text.ts';
import { entersFolder } from '../../../helpers/hub-names.ts';
import { readAs } from '../../../shapes/shapes.ts';
import type {
    EntryPlace,
    Finding,
    NewEntryFolder,
    NewEntryFolders,
    RepositoryRoot
} from '../../../model/index.ts';
import { projectFileIn } from '../../records/manifests.ts';
import { noRule, settingEntry } from './reader.ts';

/** The options file the picture folder keys are described in. */
const SOURCES = 'sources.yml';

/** The key of the setting of new entries. */
export const NEW_ENTRY_FOLDERS = 'new_entry_folders';

/** One collection's setting as the file writes it: a place and the box's start. */
const settingShape = z.strictObject({
    place: z.strictObject({
        root: z.string().trim().min(1).optional(),
        path: z.string()
    }),
    folder_by_default: z.boolean().optional()
});

/** A place's path as the setting keeps it: no leading `./`, no leading or trailing slash. */
function cleanPath(path: string): string {
    return path
        .trim()
        .replace(/^\.\//, '')
        .replace(/^\/+|\/+$/g, '');
}

/** One setting read, or null for a value of the wrong shape. */
function settingOf(value: unknown): NewEntryFolder | null {
    const read = readAs(settingShape, value);
    if (read === null) return null;
    const place: EntryPlace = { path: cleanPath(read.place.path) };
    if (read.place.root !== undefined) place.root = read.place.root;
    return { place, folderByDefault: read.folder_by_default ?? false };
}

/** What the setting of new entries is checked against. */
export type FolderWords = {
    /** The keys of the collections the hub lists, its feeds left out. */
    collections: readonly string[];
    /** The key of the hub's projects collection. */
    projects: string;
    /** The words of `tiers`. */
    tiers: readonly string[];
};

/**
 * Where a place lies on disk, given the hub folder and the workspace's folders by name, or null
 * for a place whose `root` names no workspace folder or whose path is absolute or climbs out with
 * `..`.
 */
export function placeDir(
    place: EntryPlace,
    hub: string,
    folders: readonly RepositoryRoot[]
): string | null {
    const base =
        place.root === undefined ? hub : folders.find((one) => one.key === place.root)?.dir;
    if (base === undefined || base === '') return null;
    const steps = place.path === '' ? [] : place.path.split('/');
    if (place.path.startsWith('/') || steps.some((one) => one === '..')) return null;
    return join(base, ...steps);
}

/** What is wrong with a place: none, outside the workspace, under a dot folder, inside a record. */
type PlaceProblem = 'outside' | 'dot' | 'record' | null;

/**
 * What is wrong with a place as a folder new records are made in: one that lies outside the
 * workspace's folders (`placeDir`), one under a dot folder or `node_modules`, which no walk enters,
 * and one inside a record's folder, where a record is never read, the place itself being one
 * included.
 */
function placeProblem(
    place: EntryPlace,
    hub: string,
    folders: readonly RepositoryRoot[]
): PlaceProblem {
    const base = placeDir({ ...place, path: '' }, hub, folders);
    if (base === null || placeDir(place, hub, folders) === null) return 'outside';
    const steps = place.path === '' ? [] : place.path.split('/');
    if (!steps.every(entersFolder)) return 'dot';
    let dir = base;
    if (projectFileIn(dir) !== null) return 'record';
    for (const step of steps) {
        dir = join(dir, step);
        if (projectFileIn(dir) !== null) return 'record';
    }
    return null;
}

/** The finding of a place with a problem, for the setting `name`. */
function placeText(text: TextCatalog, problem: NonNullable<PlaceProblem>, name: string): string {
    if (problem === 'outside') {
        return findingText(text, 'findings.manifests.new_entry_folders_outside', name);
    }
    if (problem === 'dot') {
        return findingText(text, 'findings.manifests.new_entry_folders_dot', name);
    }
    return findingText(text, 'findings.manifests.new_entry_folders_record', name);
}

/**
 * The `new_entry_folders:` value read: the setting of each collection the hub lists by its key,
 * and of each tier of the projects under the projects collection's key, with a finding naming the
 * key of every part that is not used: a value that is no map, a key that names no collection the
 * hub lists (a feed is none), a tier that is no word of `tiers`, a setting of the wrong shape, and,
 * when `hub` and `folders` are handed, a place that lies outside the workspace's folders, under a
 * dot folder or inside a record's folder (`placeProblem`). A part with a finding is left out, so
 * its default holds.
 */
export function newEntryFolders(
    value: unknown,
    words: FolderWords,
    file: string,
    text: TextCatalog,
    where?: { hub: string; folders: readonly RepositoryRoot[] }
): { folders: NewEntryFolders; findings: Finding[] } {
    const folders: NewEntryFolders = { collections: {}, projects: {} };
    const findings: Finding[] = [];
    const raise = (message: string): void => {
        findings.push({ file, key: NEW_ENTRY_FOLDERS, message });
    };
    if (value === undefined || value === null) return { folders, findings };
    if (!isMap(value)) {
        raise(findingText(text, 'findings.manifests.new_entry_folders_not_a_map'));
        return { folders, findings };
    }
    const take = (name: string, held: unknown): NewEntryFolder | null => {
        const setting = settingOf(held);
        if (setting === null) {
            raise(findingText(text, 'findings.manifests.new_entry_folders_value', name));
            return null;
        }
        const problem =
            where === undefined ? null : placeProblem(setting.place, where.hub, where.folders);
        if (problem !== null) {
            raise(placeText(text, problem, name));
            return null;
        }
        return setting;
    };
    for (const [key, held] of Object.entries(value)) {
        if (key === words.projects) {
            if (!isMap(held)) {
                raise(findingText(text, 'findings.manifests.new_entry_folders_value', key));
                continue;
            }
            for (const [tier, one] of Object.entries(held)) {
                if (!words.tiers.includes(tier)) {
                    const tiers = words.tiers.join(', ');
                    raise(
                        findingText(text, 'findings.manifests.new_entry_folders_tier', tier, tiers)
                    );
                    continue;
                }
                const setting = take(`${key}.${tier}`, one);
                if (setting !== null) folders.projects[tier] = setting;
            }
        } else if (!words.collections.includes(key)) {
            raise(findingText(text, 'findings.manifests.new_entry_folders_collection', key));
        } else {
            const setting = take(key, held);
            if (setting !== null) folders.collections[key] = setting;
        }
    }
    return { folders, findings };
}

/**
 * The folder a picture folder key (`wallpaper_dir`, `memories_dir`) names where a hub's value is
 * absent or wrong: the key's default in the options catalog, the value config/defaults/sources.yml
 * ships. It throws when the catalog holds no text default for the key, as every setting reader
 * does.
 */
export function pictureDefault(merged: Record<string, unknown>, key: string): string {
    const shipped = settingEntry(merged, key, SOURCES).default;
    if (typeof shipped !== 'string') throw noRule(key, SOURCES);
    return shipped;
}

/** What is wrong with a picture folder key of a hub: no text, or a folder outside the hub. */
export function pictureFolderFindings(
    merged: Record<string, unknown>,
    hub: string,
    key: string,
    file: string,
    text: TextCatalog
): Finding[] {
    const fallback = pictureDefault(merged, key);
    const { problem } = hubFolderIn(hub, merged[key], fallback);
    if (problem === null) return [];
    const message =
        problem === 'text'
            ? findingText(text, 'findings.manifests.picture_folder_text', key, fallback)
            : findingText(
                  text,
                  'findings.manifests.picture_folder_outside',
                  key,
                  String(merged[key]),
                  fallback
              );
    return [{ file, key, message }];
}
