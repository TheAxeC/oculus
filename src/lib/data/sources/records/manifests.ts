// Layer 1, data. Walks a hub's folder and every folder of the workspace, and reads the folder file
// of every record of the hub into a raw record with provenance. Server side only: it reads the
// filesystem and no client module may import it. It validates nothing and resolves nothing. Every
// failure is a Finding; nothing here throws, so one unparseable file costs its own record and no
// more.
//
// A record's folder is a folder holding `project.yml` at its top or `.oculus/project.yml`. A folder
// holding both is read from its top file and the other is a finding naming both. The file's
// `collection:` key names the collection the record belongs to, a key of the hub's `collections:`
// list or `hubs`, the collection oculus registers in every hub; no key, or the key of the projects
// collection, makes the record a project. Its id is its `id:` key, never the folder's name: a file
// with no `id:`, or one whose `id:` is no text or holds `/` or `:` (`recordIdOf`), is a finding and
// no record. A record of the hubs collection makes its folder a hub (records/hub-list.ts).
//
// The walk starts at the hub's own folder and at every folder of the workspace, a start folder that
// is a record's folder being that record, and goes down every folder to any depth, stopping at a
// record's folder, so nothing inside one is a record of its own, except a hub's folder, which is a
// record's folder and is walked through. It skips dot folders, `node_modules` and symbolic links.
// A folder two walks reach is read once, by its real path, by the first walk: the hub's own walk
// comes before the workspace folders'.
//
// The same walk finds the hubs of a workspace (`workspaceHubs`), since a hubs record is a record:
// the hubs records it meets, in its order, each a hub unless its key is empty or holds `/` or `:`
// (`recordIdOf`) or an earlier hub holds the key, each of which is a finding and no hub; and a
// folder it walks through that holds `.oculus/config.yml` and no record, which is no hub, its
// settings file the finding. A finding there is a finding id of findings.yml's `workspace` group,
// which the workspace words with the rest of its findings.
//
// Each record found belongs to one hub, and a hub reads only its own: a hubs record belongs to the
// hub it makes; any other record to the hub its file's `hub:` key names by the hub's key; else the
// nearest hub whose folder holds the record's folder, so a hub inside another hub's folder owns the
// records inside its own folder; else the workspace's primary hub; with no primary, no hub. A
// `hub:` naming no hub of the workspace is a finding, and the record belongs to no hub. A hubs
// record the workspace's walk for hubs took as no hub (its key held by an earlier hub) is no record
// either; that walk's finding says why.
//
// A folder that is a clone of another project is not a record of its own: when the `origin` of the
// folder's repository is the `repository.url` of another record read in the same pass, the folder
// is that record's clone. It is left out with no finding, whichever of the two the walk met first.
// A hubs record is never a clone: its folder is the hub, and a project that names the hub's
// repository (a software project of the hub's own repository) is another record beside it.

import { lstatSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { findingText, type TextCatalog } from '../../helpers/findings/finding-text.ts';
import { isMap } from '../../helpers/guards.ts';
import {
    HUBS_REGISTRY,
    recordIdOf,
    type Finding,
    type HubFolder,
    type RawManifest,
    type RepositoryRoot,
    type WorkspaceRoot
} from '../../model/index.ts';
import { HUB_FILE, MANIFEST, PROJECTS_TARGET, entersFolder } from '../../helpers/hub-names.ts';
import { gitFolderOf, originOf, repositoryStandIns, sameAddress } from '../origin.ts';
import { errorCode, readYamlMap, rowLine } from '../yaml-file.ts';
import { hubRecordIn, isFile, nearestHub, placeOf, projectFileIn } from './hub-list.ts';

/**
 * The most a record's folder file may hold. Its keys are a few lines each, so a larger file is not
 * one; the bound keeps a mistaken path (a log, a dump) from being read whole on every rebuild.
 */
const MANIFEST_MAX_BYTES = 64 * 1024;

/** The key of a folder file that names the collection its record belongs to. */
export const COLLECTION_KEY = 'collection';

/** A path against `base` with forward slashes, whatever the platform's separator is. */
function slashed(base: string, dir: string): string {
    return relative(base, dir).split(sep).join('/');
}

/** When the file was last written, in milliseconds, or nothing when it cannot be stat'ed. */
function mtimeOf(file: string): number | undefined {
    try {
        return statSync(file).mtimeMs;
    } catch {
        return undefined;
    }
}

/**
 * Subfolders in name order that a walk enters: the ones that are folders themselves, so a symbolic
 * link to a folder is not entered, and that are neither dot folders nor a package tree.
 */
function subdirs(dir: string): string[] {
    let entries;
    try {
        entries = readdirSync(dir, { withFileTypes: true });
    } catch {
        return [];
    }
    return entries
        .filter((e) => e.isDirectory() && entersFolder(e.name))
        .map((e) => e.name)
        .sort();
}

/**
 * The record folders under `top`, at any depth, in the order the walk meets them: a folder that is
 * a record's is taken and not walked further, except a hub's folder, which is taken and walked
 * through, and any other folder is walked through, added to `loose` when it holds a hub's settings
 * file. A folder whose real path `seen` holds was reached by an earlier walk and is not entered
 * again; every folder taken or entered is added to it.
 */
function walk(top: string, seen: Set<string>, loose: string[] = []): string[] {
    const found: string[] = [];
    seen.add(placeOf(top));
    for (const name of subdirs(top)) {
        const dir = join(top, name);
        const place = placeOf(dir);
        if (seen.has(place)) continue;
        if (projectFileIn(dir) === null) {
            if (isFile(join(dir, HUB_FILE))) loose.push(dir);
            found.push(...walk(dir, seen, loose));
            continue;
        }
        seen.add(place);
        found.push(dir);
        if (hubRecordIn(dir) !== null) found.push(...walk(dir, seen, loose));
    }
    return found;
}

/** A record's folder the walk reached, and the start folder whose walk reached it. */
type Reached = { dir: string; start: string };

/**
 * Every record's folder the walks from `starts` reach, in their order: a start folder that is a
 * record's folder first, then what lies below it when it is no record or a hub's, a folder two
 * walks reach read once by the first. The folders walked through that hold a hub's settings file
 * and no record are added to `loose`, a start folder among them.
 */
function reach(starts: readonly string[], loose: string[] = []): Reached[] {
    const seen = new Set<string>();
    const found: Reached[] = [];
    for (const start of starts) {
        const place = placeOf(start);
        if (seen.has(place)) continue;
        const own = projectFileIn(start) !== null;
        if (own) {
            seen.add(place);
            found.push({ dir: start, start });
        } else if (isFile(join(start, HUB_FILE))) {
            loose.push(start);
        }
        if (own && hubRecordIn(start) === null) continue;
        for (const dir of walk(start, seen, loose)) found.push({ dir, start });
    }
    return found;
}

/** A problem of the walk for hubs: the file, the key, the finding id and its values. */
type HubProblem = { file: string; key: string; id: string; args: string[] };

/** What the walk for hubs finds: the hubs in the order found and what is wrong. */
export type HubsRead = { hubs: HubFolder[]; problems: HubProblem[] };

/**
 * Every hub of the workspace whose folders are `folders`, in the order the walk for records meets
 * their hubs records, and the problems it meets (see the head comment): each hub by its key, its
 * folder, the workspace folder whose walk reached it and its path inside that folder.
 */
export function workspaceHubs(folders: readonly RepositoryRoot[]): HubsRead {
    const hubs: HubFolder[] = [];
    const problems: HubProblem[] = [];
    const loose: string[] = [];
    const reached = reach(
        folders.map((one) => one.dir),
        loose
    );
    for (const { dir, start } of reached) {
        const held = hubRecordIn(dir);
        if (held === null) continue;
        const key = recordIdOf(held.id);
        const twin = key === null ? undefined : hubs.find((one) => one.key === key);
        if (key === null) {
            const shown = typeof held.id === 'string' ? held.id : JSON.stringify(held.id ?? '');
            problems.push({
                file: held.file,
                key: 'id',
                id: 'findings.workspace.hub_key_unusable',
                args: [shown]
            });
        } else if (twin !== undefined) {
            problems.push({
                file: held.file,
                key: 'id',
                id: 'findings.workspace.hub_key_twice',
                args: [key, twin.dir]
            });
        } else {
            const root = folders.find((one) => one.dir === start)?.key ?? '';
            hubs.push({ key, dir, root, path: slashed(start, dir) });
        }
    }
    for (const dir of loose) {
        problems.push({
            file: join(dir, HUB_FILE),
            key: '',
            id: 'findings.workspace.hub_no_record',
            args: []
        });
    }
    return { hubs, problems };
}

/**
 * Whether the folder `dir` is a record's folder, or holds one at any depth below it as the walk
 * goes, so a filing folder of records counts and a dot folder does not.
 */
export function holdsProject(dir: string): boolean {
    return projectFileIn(dir) !== null || walk(dir, new Set()).length > 0;
}

/** What reading one folder file found. */
type ManifestFile =
    { kind: 'absent' } | { kind: 'unusable' } | { kind: 'map'; data: Record<string, unknown> };

/**
 * One record's folder file. Only a regular file within the size bound is opened: a directory, a
 * symbolic link, a named pipe or a device is a finding and is never read, so a path that points
 * somewhere else, or at something that blocks, costs the record and nothing more. A file that is
 * not there is `absent`, and the caller decides whether that is a finding.
 */
function readManifestFile(file: string, catalog: TextCatalog, findings: Finding[]): ManifestFile {
    let stat;
    try {
        stat = lstatSync(file);
    } catch (error) {
        const code = (error as NodeJS.ErrnoException).code;
        if (code === 'ENOENT' || code === 'ENOTDIR') return { kind: 'absent' };
        findings.push({
            file,
            key: '',
            message: findingText(catalog, 'findings.file.unreadable', errorCode(error))
        });
        return { kind: 'unusable' };
    }
    if (!stat.isFile()) {
        findings.push({
            file,
            key: '',
            message: findingText(catalog, 'findings.manifests.not_file')
        });
        return { kind: 'unusable' };
    }
    if (stat.size > MANIFEST_MAX_BYTES) {
        findings.push({
            file,
            key: '',
            message: findingText(catalog, 'findings.manifests.too_large', MANIFEST_MAX_BYTES)
        });
        return { kind: 'unusable' };
    }
    const data = readYamlMap(file, catalog, findings, (error) =>
        findingText(catalog, 'findings.file.unreadable', errorCode(error))
    );
    return data === null ? { kind: 'unusable' } : { kind: 'map', data };
}

/**
 * One record's folder as the walk read it. `folder` is the folder against the hub, or the absolute
 * folder for a record of a workspace folder, which `workspaceFolder` then names: the workspace
 * folder's key, the record's own folder and its path inside the workspace folder ('' at its top).
 * `collection` is the key the file's `collection:` names, the empty text for a project.
 */
export type FolderRecord = {
    collection: string;
    id: string;
    file: string;
    folder: string;
    dir: string;
    data: Record<string, unknown>;
    fileMtime?: number;
    workspaceFolder?: { root: string; dir: string; path: string };
    /**
     * For a record inside its hub's folder: the nearest workspace folder that holds the record's
     * folder, by name, and the folder's path inside it, which is where the page names its files.
     */
    inFolder?: { root: string; path: string };
};

/**
 * A folder found by a walk and read, before its hub is decided and its id claimed. `findings` are
 * what reading it raised, which are kept only when the folder is a record of the hub read.
 */
type Found = {
    file: string;
    dir: string;
    data: Record<string, unknown> | null;
    findings: Finding[];
};

/** The folder at `dir` read as a record: its file, and the findings that reading raised. */
function foundAt(dir: string, catalog: TextCatalog): Found {
    const placed = projectFileIn(dir) ?? { file: join(dir, MANIFEST), shadowed: null };
    const findings: Finding[] = [];
    if (placed.shadowed !== null) {
        findings.push({
            file: placed.shadowed,
            key: '',
            message: findingText(catalog, 'findings.manifests.both_files')
        });
    }
    const read = readManifestFile(placed.file, catalog, findings);
    return {
        dir,
        file: placed.file,
        data: read.kind === 'map' ? read.data : null,
        findings
    };
}

/** The `repository.url` a folder file holds, or null. */
function urlOf(data: Record<string, unknown> | null): string | null {
    const block = data?.repository;
    const url = isMap(block) ? block.url : undefined;
    return typeof url === 'string' && url.trim() !== '' ? url : null;
}

/**
 * The folders found that are records of their own, in the order found. Folders that share one git
 * folder, a main checkout and its linked worktrees, are one repository and one record, read from
 * the main checkout when it was found and otherwise from the first of them; the others are left
 * out, with their findings (`repositoryStandIns` of origin.ts). A folder whose repository's
 * `origin` is the `repository.url` of a folder of another repository is that record's clone and is
 * left out, with its findings. Two folders that are clones of each other's address are two clones
 * of one repository, and the one found first stays. A hubs record always stays and stands for no
 * other folder: its folder is the hub, whatever repository it lies in.
 */
function standing(found: Found[]): Found[] {
    const hub = found.map((one) => one.data?.[COLLECTION_KEY] === HUBS_REGISTRY);
    const urls = found.map((one) => urlOf(one.data));
    const origins = found.map((one) => originOf(one.dir));
    const standIns = repositoryStandIns(
        found.map((one, at) => (hub[at] ? null : gitFolderOf(one.dir)))
    );
    const cloneOf = (at: number): boolean => {
        const origin = origins[at];
        if (hub[at] || origin === null) return false;
        return urls.some((url, other) => {
            if (standIns[other] === standIns[at]) return false;
            if (url === null || !sameAddress(url, origin)) return false;
            const own = urls[at];
            const mutual =
                own !== null && origins[other] !== null && sameAddress(own, origins[other]);
            return !mutual || other < at;
        });
    };
    return found.filter((_, at) => standIns[at] === at && !cloneOf(at));
}

/** How a record names a file in its findings: against the hub when it lies inside, else whole. */
function shownFile(hub: string, file: string): string {
    if (hub === '') return file;
    const path = slashed(hub, file);
    return path.startsWith('..') ? file : path;
}

/**
 * What the records of the hub's collections are checked against: the keys the hub lists (its
 * feeds left out) and the key of its projects collection, which a `collection:` may name as well as
 * `projects`.
 */
export type RecordCollections = { keys: readonly string[]; projects: string };

/**
 * Claims an id for the record of `file` in `collection`, `at` being the key of its row when it is a
 * row of a collection file (`entries[3]`): true when no record read before holds the id in that
 * collection, and false with a finding otherwise.
 */
export type IdClaim = (collection: string, id: string, file: string, at?: string) => boolean;

/**
 * The ids the records read so far hold, by collection, each with the place it came from. The first
 * record of an id in its collection is read; a second record of that id in the same collection is
 * one finding, filed on its own file at its row, with the row's line, or at its `id:`, naming both
 * places, and is not read. A row is named by its file and its row's key, so two rows of one file
 * are told apart. The collection files' rows are claimed before the walk, so a row wins over a
 * folder of its id.
 */
export function idClaims(hub: string, catalog: TextCatalog, findings: Finding[]): IdClaim {
    const claimed = new Map<string, Map<string, string>>();
    return (collection, id, file, at) => {
        const held = claimed.get(collection) ?? new Map<string, string>();
        claimed.set(collection, held);
        const place = at === undefined ? shownFile(hub, file) : `${shownFile(hub, file)} ${at}`;
        const first = held.get(id);
        if (first === undefined) {
            held.set(id, place);
            return true;
        }
        const line = at === undefined ? undefined : rowLine(file, at);
        findings.push({
            file,
            key: at ?? 'id',
            message: findingText(catalog, 'findings.manifests.id_twice', first, place, id),
            ...(line === undefined ? {} : { line })
        });
        return false;
    };
}

/**
 * The record a found folder is, or null with a finding when its file holds no usable id or names a
 * collection the hub does not list. The collection is the empty text for a project.
 */
function recordOf(
    hub: string,
    one: Found & { data: Record<string, unknown> } & Pick<
            FolderRecord,
            'folder' | 'workspaceFolder' | 'inFolder'
        >,
    collections: RecordCollections,
    catalog: TextCatalog,
    findings: Finding[]
): FolderRecord | null {
    const { data, file } = one;
    const shown = shownFile(hub, file);
    if (data.id === undefined || data.id === null || data.id === '') {
        findings.push({
            file,
            key: 'id',
            message: findingText(catalog, 'findings.manifests.no_id')
        });
        return null;
    }
    const id = recordIdOf(data.id);
    if (id === null) {
        findings.push({
            file,
            key: 'id',
            message: findingText(
                catalog,
                'findings.manifests.id_unusable',
                shown,
                JSON.stringify(data.id)
            )
        });
        return null;
    }
    const named = data[COLLECTION_KEY];
    let collection = '';
    if (named !== undefined && named !== PROJECTS_TARGET && named !== collections.projects) {
        const listed = named === HUBS_REGISTRY || collections.keys.includes(named as string);
        if (typeof named !== 'string' || !listed) {
            findings.push({
                file,
                key: COLLECTION_KEY,
                message: findingText(
                    catalog,
                    'findings.manifests.collection_unlisted',
                    shown,
                    typeof named === 'string' ? named : JSON.stringify(named)
                )
            });
            return null;
        }
        collection = named;
    }
    const built: FolderRecord = {
        collection,
        id,
        file,
        folder: one.folder,
        dir: one.dir,
        data
    };
    const changed = mtimeOf(file);
    if (changed !== undefined) built.fileMtime = changed;
    if (one.workspaceFolder !== undefined) built.workspaceFolder = one.workspaceFolder;
    if (one.inFolder !== undefined) built.inFolder = one.inFolder;
    return built;
}

/**
 * The workspace a hub's records are read in: its folders by name, its hubs (`hubs`, each by its key
 * and folder, in the order the walk for hubs found them), the key of the hub read (`own`, null for
 * the records of no hub) and the key of the primary hub, null for none. A hub read outside a
 * workspace has no folders, is the one hub, and reads every record its own folder holds.
 */
export type HubScope = {
    folders: readonly WorkspaceRoot[];
    hubs: readonly Pick<HubFolder, 'key' | 'dir'>[];
    own: string | null;
    primary: string | null;
};

/** The key of a folder file that names the hub its record belongs to. */
export const HUB_KEY = 'hub';

/**
 * Every folder the walks reach, read: the folder `hub` first ('' for none), then each folder of the
 * workspace in its order, a workspace folder that is a record's folder being that record and any
 * other walked through, hubs inside it included; a hub's folder is its hubs record and is walked
 * through too. A folder two walks reach is read once.
 */
function walked(hub: string, folders: readonly WorkspaceRoot[], catalog: TextCatalog): Found[] {
    const starts = [...(hub === '' ? [] : [hub]), ...folders.map((one) => one.dir)];
    return reach(starts).map((one) => foundAt(one.dir, catalog));
}

/** Whether the folder `dir` lies inside the folder `outer`, both as real paths. */
function within(dir: string, outer: string): boolean {
    return dir === outer || dir.startsWith(outer.endsWith(sep) ? outer : `${outer}${sep}`);
}

/**
 * The hub a record's folder `dir` belongs to when its file names no `hub:`: the nearest hub whose
 * folder holds it (records/hub-list.ts `nearestHub`), else the primary hub; null for no hub.
 */
export function folderOwner(
    dir: string,
    hubs: readonly Pick<HubFolder, 'key' | 'dir'>[],
    primary: string | null
): string | null {
    return nearestHub(dir, hubs)?.key ?? primary;
}

/**
 * The hub a record belongs to: a hubs record to the hub its folder is, and to no hub when the
 * workspace took it as none; any other record to the one its file's `hub:` names by the hub's key,
 * else the one its folder gives (`folderOwner`); null for no hub. A `hub:` that names no hub of the
 * workspace is returned as `unknown`, and the record belongs to no hub.
 */
function ownerOf(
    one: Found,
    hubs: readonly Pick<HubFolder, 'key' | 'dir'>[],
    primary: string | null
): { owner: string | null; unknown?: string } {
    if (one.data?.[COLLECTION_KEY] === HUBS_REGISTRY) {
        const place = placeOf(one.dir);
        return { owner: hubs.find((hub) => placeOf(hub.dir) === place)?.key ?? null };
    }
    const named = one.data?.[HUB_KEY];
    if (named !== undefined && named !== null) {
        if (typeof named === 'string' && hubs.some((hub) => hub.key === named)) {
            return { owner: named };
        }
        return { owner: null, unknown: typeof named === 'string' ? named : JSON.stringify(named) };
    }
    return { owner: folderOwner(one.dir, hubs, primary) };
}

/**
 * Where an owned record lies, as its record names it: inside the folder `hub` of its hub, by its
 * path there, with the nearest workspace folder that holds it and its path inside that folder
 * (`inFolder`); else inside the nearest workspace folder that holds it, by that folder's name, the
 * record's own folder and its path inside the workspace folder.
 */
function placeIn(
    one: Found,
    hub: string,
    folders: readonly WorkspaceRoot[]
): Pick<FolderRecord, 'folder' | 'workspaceFolder' | 'inFolder'> {
    const place = placeOf(one.dir);
    let nearest: WorkspaceRoot | null = null;
    for (const folder of folders) {
        if (!within(place, placeOf(folder.dir))) continue;
        if (nearest === null || placeOf(folder.dir).length > placeOf(nearest.dir).length) {
            nearest = folder;
        }
    }
    const path = nearest === null ? '' : slashed(placeOf(nearest.dir), place);
    if (hub !== '' && within(place, placeOf(hub))) {
        const folder = slashed(hub, one.dir);
        return nearest === null ? { folder } : { folder, inFolder: { root: nearest.key, path } };
    }
    if (nearest === null) return { folder: one.dir };
    return { folder: one.dir, workspaceFolder: { root: nearest.key, dir: one.dir, path } };
}

/**
 * Every record of the hub `hub` in the workspace `scope`, in the order the walks meet them
 * (`walked`), the projects among them as manifests and the others as records of their collection.
 * A record belongs to the hub `ownerOf` names, and only the records of `scope.own` are read, with
 * the findings of their files: a `hub:` naming no hub of the workspace is a finding of the
 * primary hub's read, or of the read of no hub when there is no primary. A file that does not
 * parse, or parses to something other than a map, is a finding and no record; so is one with no
 * usable id and one naming a collection the hub does not list (`recordOf`). A record whose id an
 * earlier record of its collection holds is a finding and is not read: `claim` decides, so a
 * caller that read the collection files' rows first has those rows win. A folder that is a clone
 * of another record is no record (`standing`). The records inside the hub's own folder come back
 * sorted by `folder` and the others after them in the order walked, so two runs on one tree agree
 * byte for byte.
 */
export function readHubRecords(
    hub: string,
    scope: HubScope,
    catalog: TextCatalog,
    options: {
        collections?: RecordCollections;
        claim?: IdClaim;
    } = {}
): { manifests: RawManifest[]; records: FolderRecord[]; findings: Finding[] } {
    const findings: Finding[] = [];
    const collections = options.collections ?? { keys: [], projects: PROJECTS_TARGET };
    const claim = options.claim ?? idClaims(hub, catalog, findings);
    const outside = scope.folders.length === 0;
    const own = outside ? (scope.own ?? '') : scope.own;
    const hubs = outside ? (hub === '' ? [] : [{ key: own ?? '', dir: hub }]) : scope.hubs;
    const primary = outside ? own : scope.primary;
    const manifests: RawManifest[] = [];
    const records: FolderRecord[] = [];
    for (const one of standing(walked(hub, scope.folders, catalog))) {
        const { owner, unknown } = ownerOf(one, hubs, primary);
        if (unknown !== undefined && own === primary) {
            findings.push({
                file: one.file,
                key: HUB_KEY,
                message: findingText(
                    catalog,
                    'findings.manifests.hub_unknown',
                    shownFile(hub, one.file),
                    unknown
                )
            });
        }
        if (owner !== own) continue;
        findings.push(...one.findings);
        if (one.data === null) continue;
        const at = { ...one, ...placeIn(one, hub, scope.folders), data: one.data };
        const read = recordOf(hub, at, collections, catalog, findings);
        if (read === null || !claim(read.collection, read.id, read.file)) continue;
        if (read.collection === '') manifests.push(manifestOf(read));
        else records.push(read);
    }
    const inHub = manifests.filter((one) => one.workspaceFolder === undefined);
    inHub.sort((a, b) => (a.folder < b.folder ? -1 : a.folder > b.folder ? 1 : 0));
    const inWorkspace = manifests.filter((one) => one.workspaceFolder !== undefined);
    findings.sort((a, b) => `${a.file}\0${a.key}`.localeCompare(`${b.file}\0${b.key}`));
    return { manifests: [...inHub, ...inWorkspace], records, findings };
}

/** A project's record as the manifest the build reads: every key of its file, with provenance. */
function manifestOf(read: FolderRecord): RawManifest {
    const built: RawManifest = { ...read.data, file: read.file, folder: read.folder, id: read.id };
    if (read.fileMtime !== undefined) built.fileMtime = read.fileMtime;
    if (read.workspaceFolder !== undefined) built.workspaceFolder = read.workspaceFolder;
    if (read.inFolder !== undefined) built.inFolder = read.inFolder;
    return built;
}

/**
 * The absolute folder of a manifest's project: the workspace folder the project is read from, or
 * the hub-relative `folder` under the hub; null for a project that is a row of the projects file
 * and has no folder.
 */
export function manifestDir(
    hub: string,
    manifest: Pick<RawManifest, 'folder' | 'workspaceFolder' | 'row'>
): string | null {
    if (manifest.row !== undefined) return null;
    return manifest.workspaceFolder?.dir ?? join(hub, manifest.folder);
}
