// Layer 1, data. The values of a hub's sources settings that place its folders:
// `new_entry_folders:`, where a new entry of each collection goes and whether the Add form's box
// "Give it a folder" starts ticked, and the default of `wallpaper_dir:` and `memories_dir:`, the
// picture folders, which server/content/images.ts reads where a hub's place is refused. The folders
// of new entries are read here and checked, every finding filed on the sources file the value was
// read from, and so is the `root` of every place a setting names (`sourcesFindings`); the build
// (data/index.ts) reads the values and gathers the findings.

import { join } from 'node:path';
import { z } from 'zod';
import { isMap } from '../../../helpers/guards.ts';
import { findingText, type TextCatalog } from '../../../helpers/findings/finding-text.ts';
import { entersFolder, projectsKeyIn } from '../../../helpers/hub-names.ts';
import { placeRootFindings } from '../../../helpers/keys/place-keys.ts';
import { readAs } from '../../../shapes/shapes.ts';
import { vocabKeys } from '../../../shapes/vocab-keys.ts';
import type {
    CollectionEntry,
    EntryPlace,
    Finding,
    NewEntryFolder,
    NewEntryFolders,
    PortfolioConfig,
    RepositoryRoot
} from '../../../model/index.ts';
import { hubRecordIn, projectFileIn } from '../../records/hub-list.ts';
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
    if (holdsRecord(dir)) return 'record';
    for (const step of steps) {
        dir = join(dir, step);
        if (holdsRecord(dir)) return 'record';
    }
    return null;
}

/**
 * Whether a folder is a record's folder the walk does not enter: it holds a folder file that is
 * not a hubs record, since the walk goes on into a hub's folder (records/manifests.ts).
 */
function holdsRecord(dir: string): boolean {
    return projectFileIn(dir) !== null && hubRecordIn(dir) === null;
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
                    raise(findingText(text, 'findings.manifests.new_entry_folders_tier', tier));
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

/**
 * The sources file the value of `new_entry_folders:` came from, and the file any key's value came
 * from (`of`).
 */
export type SourcesFiles = {
    newEntryFolders: string;
    of: (key: string) => string;
};

/** What `new_entry_folders:` is checked against in a merged config, from its collections. */
export function folderWords(
    merged: Record<string, unknown>,
    collections: readonly CollectionEntry[]
): FolderWords {
    return {
        collections: collections.map((one) => one.key),
        projects: projectsKeyIn(collections),
        tiers: vocabKeys(merged.tiers)
    };
}

/**
 * What is wrong with the value `new_entry_folders:` holds in the config `config` of the hub folder
 * `hub`, and with the `root` of every place a setting names (`placeRootFindings`), each finding
 * filed on the file its value was read from. A place is checked against the workspace's folders
 * the config holds (`workspaceFolders`); a place that is no place or leaves its folder is a
 * finding of the merge (data/sources/config/merge/), which reads the default in its place.
 */
export function sourcesFindings(
    config: PortfolioConfig,
    files: SourcesFiles,
    hub: string
): Finding[] {
    const { merged, text } = config;
    return [
        ...newEntryFolders(
            merged[NEW_ENTRY_FOLDERS],
            folderWords(merged, config.collections),
            files.newEntryFolders,
            text,
            { hub, folders: config.workspaceFolders }
        ).findings,
        ...placeRootFindings(
            merged,
            config.workspaceFolders.map((one) => one.key),
            files.of,
            text
        )
    ];
}
