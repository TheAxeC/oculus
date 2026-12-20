// Layer 2, server. The writes that move a record between a row of its collection file and a folder
// of its own: a new entry made in a folder (the `new-entry` write with a `folder`), Make Folder for
// Entry (`make-folder`), Attach Folder to Entry... (`attach-folder`) and Detach Folder
// (`detach-folder`), each a write of the route server/edit/writes.ts.
//
// A record in a folder is described by the folder's `project.yml`: `collection:` naming its
// collection by the hub's key (none for a project), `id:` its id, `hub:` its hub when the reader's
// rule (data/sources/records/manifests.ts, `ownerOf`) would give the folder another hub, and every
// other field of the entry as the row holds it, the primary key's field left out since `id:`
// holds it. A move writes the `project.yml` first and the row second, and changes nothing else in
// the entry. Each write is one act of the change log: a record of the `project.yml` (its text in
// `replaced`, the folders the write made in `created`) and a record of the row (the one
// writes/entries.ts makes), filed under one kind and one key, which record-undo.ts takes back
// together.
//
// A folder is refused when it is already there (`exists`), when it lies inside the folder of a
// record, where a record is never read (`in_record`), when it passes a symbolic link on the way
// (`link`), lies in oculus's own state folder `~/.oculus` (`own_folder`), lies under a dot folder
// (`dot_folder`) or under `node_modules` (`packages`), and when an attach names a hub's folder
// (`hub_folder`); a place outside the workspace's folders is refused as `outside`. An entry whose
// key holds `/` or `:`, which a row may hold and the `id:` of a `project.yml` never does, is given
// no folder (`id_unusable`). Detach is refused when the `project.yml` holds a field the
// collection's schema has no place for, naming the fields, and when the file holds a row of the key
// already; a collection file that is not there is made from its template in oculus's
// docs/templates.md first.

import {
    existsSync,
    lstatSync,
    mkdirSync,
    readFileSync,
    readdirSync,
    rmSync,
    rmdirSync,
    writeFileSync,
    type Dirent
} from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';
import trashLibrary from 'trash';
import { parse, stringify } from 'yaml';
import { isMap } from '../../../data/helpers/guards.ts';
import {
    MANIFEST,
    PACKAGES,
    ROOT_FOLDER,
    entersFolder,
    projectsKeyIn
} from '../../../data/helpers/hub-names.ts';
import {
    entryIdOf,
    entryTitleOf,
    newEntryFolder,
    recordIdOf,
    type EntryPlace,
    type PortfolioConfig
} from '../../../data/model/index.ts';
import { collectionSchema } from '../../../data/snapshot/normalise.ts';
import { placeDir } from '../../../data/sources/config/settings/folders.ts';
import { COLLECTION_KEY, HUB_KEY } from '../../../data/sources/records/manifests.ts';
import { hubRecordIn, isHubFolder, projectFileIn } from '../../../data/sources/records/hub-list.ts';
import { hubProjects, walkedRecords } from '../../../data/sources/records/hub.ts';
import { TEMPLATES_PAGE, collectionTemplates } from '../../../data/sources/documents/templates.ts';
import type { ChangeRecord } from '../../core/changes.ts';
import { realPath } from '../../core/paths.ts';
import { words } from '../../core/words.ts';
import { shippedSchema } from '../../../data/shapes/vocab-keys.ts';
import { BOOKMARKS } from '../../files/fs/bookmarks.ts';
import {
    entryOf,
    identityText,
    readCollection,
    type Collection
} from '../../files/fs/collections.ts';
import { createEntry, removeEntry } from '../writes/entries.ts';
import { projectReadme, projectStart } from '../writes/manifest.ts';
import type { PrimaryTarget, WriteOutcome } from '../writes.ts';
import type { FolderMoveWrite } from '../writes/bodies.ts';

/** The Trash a detach sends a `project.yml` to; a test hands in its own. */
export type Trash = (path: string, options: { glob: false }) => Promise<void>;

/** The kinds of write that move a record between its row and its folder. */
export const FOLDER_MOVES = ['make-folder', 'attach-folder', 'detach-folder'] as const;

/**
 * The field of the record of a file of a record's folder that a write made or took away, its text
 * before and after in `replaced`; a row of a collection file is recorded under `entries`.
 */
export const FOLDER_FILE = 'file';

/** The refusal of a collection whose schema names no primary key. */
function noKey(into: PrimaryTarget, collection: string): string {
    return words(into.config.text, 'server.record_folders.no_key', collection);
}

/** The refusal of a place no workspace folder holds. */
function outside(into: PrimaryTarget, path: string): string {
    return words(into.config.text, 'server.record_folders.outside', path);
}

/** The refusal of a collection file that is missing and has no template to be made from. */
function noTemplate(into: PrimaryTarget, collection: string): string {
    return words(into.config.text, 'server.record_folders.no_template', collection);
}

/** The refusal of a file that could not be written, with the reason the disk gave. */
function unwritable(into: PrimaryTarget, file: string, reason: string): string {
    return words(
        into.config.text,
        'server.record_folders.unwritable',
        shownPath(into, file),
        reason
    );
}

/** A write that wrote nothing, with the one sentence that says why. */
function refused(field: string, reason: string): WriteOutcome {
    return { found: true, changed: [], refused: [{ field, reason }] };
}

/** The key of the hub's projects collection (`projectsKeyIn`). */
function projectsKey(config: PortfolioConfig): string {
    return projectsKeyIn(config.collections);
}

/**
 * Where a folder is on disk, links followed: the real path of the deepest folder on the way that
 * is there, with the folders that are not there yet added under it.
 */
function realOf(dir: string): string {
    const missing: string[] = [];
    for (let at = resolve(dir); ; at = dirname(at)) {
        const real = realPath(at);
        if (real !== null) return join(real, ...missing.reverse());
        if (dirname(at) === at) return resolve(dir);
        missing.push(basename(at));
    }
}

/** The workspace's own folders, the primary hub first, each by its key. */
function ownFolders(into: PrimaryTarget): { key: string; dir: string }[] {
    return [
        { key: into.primary, dir: into.hub },
        ...into.config.workspaceFolders.map((one) => ({ key: one.key, dir: one.dir }))
    ];
}

/**
 * A path as the reader is shown it: under its workspace folder by that folder's name, as written
 * first and else with links followed.
 */
function shownPath(into: PrimaryTarget, dir: string): string {
    for (const place of [resolve(dir), realOf(dir)]) {
        for (const one of ownFolders(into)) {
            const root = place === resolve(dir) ? resolve(one.dir) : realOf(one.dir);
            if (place === root) return one.key;
            if (place.startsWith(root + sep)) return `${one.key}/${relative(root, place)}`;
        }
    }
    return dir;
}

/**
 * Whether the path `dir`, as written, passes a link below the workspace folder that holds it:
 * the walk never follows one, so no record's folder lies past it.
 */
function passesLink(into: PrimaryTarget, dir: string): boolean {
    const place = resolve(dir);
    for (const one of ownFolders(into)) {
        const root = resolve(one.dir);
        if (!place.startsWith(root + sep)) continue;
        let at = root;
        for (const step of relative(root, place).split(sep)) {
            at = join(at, step);
            if (lstatSync(at, { throwIfNoEntry: false })?.isSymbolicLink() === true) return true;
        }
    }
    return false;
}

/**
 * The title a record's folder file gives it, as an entry of its collection is shown
 * (`entryTitleOf`): the field of the lowest `display:` rank of the schema of the collection the
 * file names (`collection:`, the hub's projects collection when it names none), as the hub's file
 * of that collection reads it and else as oculus ships it, else its `id:`. A file that does not
 * read, or holds neither, is named by its path.
 */
function titleIn(into: PrimaryTarget, file: string): string {
    let data: unknown;
    try {
        data = parse(readFileSync(file, 'utf8'));
    } catch {
        return file;
    }
    if (!isMap(data)) return file;
    const named = data[COLLECTION_KEY];
    const collection = typeof named === 'string' ? named : projectsKey(into.config);
    const entry = into.config.collections.find((one) => one.key === collection);
    const rows =
        readCollection(into.hub, into.config, collection)?.schema ??
        shippedSchema(into.config.merged, entry?.registry)?.schema;
    const title = entryTitleOf(data, collectionSchema(rows), 'id');
    return title === '' ? file : title;
}

/** The workspace folder that holds the folder `dir`, the nearest, or null for none. */
function holdingFolder(into: PrimaryTarget, dir: string): string | null {
    const place = realOf(dir);
    let found: string | null = null;
    for (const one of [into.hub, ...into.config.workspaceFolders.map((each) => each.dir)]) {
        const root = realOf(one);
        if (place !== root && !place.startsWith(root + sep)) continue;
        if (found === null || root.length > found.length) found = root;
    }
    return found;
}

/**
 * The folder file of the first record found in a folder below `dir`, as the walk finds records:
 * past dot folders, `node_modules` and links. A hub is a record of the hubs collection, so a hub
 * below `dir` is the record found.
 */
function recordBelow(dir: string): string | null {
    const waiting = [dir];
    for (let at = waiting.shift(); at !== undefined; at = waiting.shift()) {
        let names: Dirent[];
        try {
            names = readdirSync(at, { withFileTypes: true });
        } catch {
            continue;
        }
        for (const one of names) {
            if (!one.isDirectory() || !entersFolder(one.name)) continue;
            const inner = join(at, one.name);
            const held = projectFileIn(inner);
            if (held !== null) return held.file;
            waiting.push(inner);
        }
    }
    return null;
}

/**
 * Why a folder cannot be a record's folder, or null when it can: `fresh` when the write makes it,
 * so a folder already there is refused, and not when it attaches it, so a folder not there is.
 */
function folderRefusal(into: PrimaryTarget, dir: string, fresh: boolean): string | null {
    const text = into.config.text;
    const shown = shownPath(into, dir);
    const notFolder = words(text, 'server.record_folders.not_folder', shown);
    if (passesLink(into, dir)) return words(text, 'server.record_folders.link', shown);
    const root = holdingFolder(into, dir);
    if (root === null) return words(text, 'server.record_folders.outside', shown);
    const state = realOf(join(homedir(), ROOT_FOLDER));
    const place = realOf(dir);
    if (place === state || place.startsWith(state + sep)) {
        return words(text, 'server.record_folders.own_folder', shown, join('~', ROOT_FOLDER));
    }
    const skipped = relative(root, place)
        .split(sep)
        .find((one) => one !== '' && !entersFolder(one));
    if (skipped === PACKAGES) return words(text, 'server.record_folders.packages', shown);
    if (skipped !== undefined) return words(text, 'server.record_folders.dot_folder', shown);
    for (let up = dirname(place); up === root || up.startsWith(root + sep); up = dirname(up)) {
        // A hub's folder holds its hubs record and is walked into, so it holds records of its own.
        const held = hubRecordIn(up) === null ? projectFileIn(up) : null;
        if (held !== null) {
            return words(text, 'server.record_folders.in_record', shown, titleIn(into, held.file));
        }
        if (up === root) break;
    }
    if (existsSync(dir)) {
        if (fresh) return words(text, 'server.record_folders.exists', shown);
        if (isHubFolder(dir)) return words(text, 'server.record_folders.hub_folder', shown);
        const held = projectFileIn(dir);
        if (held !== null) {
            return words(text, 'server.record_folders.owned', shown, titleIn(into, held.file));
        }
        if (!lstatSync(dir).isDirectory()) return notFolder;
        const below = recordBelow(dir);
        if (below === null) return null;
        return words(text, 'server.record_folders.holds_record', shown, titleIn(into, below));
    }
    return fresh ? null : notFolder;
}

/** The hubs of the workspace, by key and folder, the hub written to among them. */
function hubsOf(into: PrimaryTarget): { key: string; dir: string }[] {
    const others = into.config.hubs;
    return [
        { key: into.primary, dir: into.hub },
        ...others.filter((one) => one.key !== into.primary)
    ];
}

/**
 * Whether a folder file at `dir` needs `hub:` to belong to the hub written to: it does when the
 * nearest hub whose folder holds it is another hub, or no hub holds it and that hub is not the
 * workspace's primary.
 */
function needsHub(into: PrimaryTarget, dir: string): boolean {
    const place = realOf(dir);
    let nearest: { key: string; length: number } | null = null;
    for (const hub of hubsOf(into)) {
        const root = realOf(hub.dir);
        if (place !== root && !place.startsWith(root + sep)) continue;
        if (nearest === null || root.length > nearest.length) {
            nearest = { key: hub.key, length: root.length };
        }
    }
    const owner = nearest?.key ?? into.config.primaryHub ?? into.primary;
    return owner !== into.primary;
}

/**
 * The text of the folder file of the entry `fields` of the collection `collection`, its id `id`
 * and its primary key `ident`: `collection:` (none for a project), `id:`, `hub:` when `hub` is
 * given, then every other field in the entry's order.
 */
function folderText(
    into: PrimaryTarget,
    collection: string,
    id: string,
    ident: string,
    fields: Record<string, unknown>,
    hub: boolean
): string {
    const data: Record<string, unknown> = {};
    if (collection !== projectsKey(into.config)) data[COLLECTION_KEY] = collection;
    data.id = id;
    if (hub) data[HUB_KEY] = into.primary;
    for (const [field, value] of Object.entries(fields)) {
        if (field === ident || field === 'id' || field === COLLECTION_KEY || field === HUB_KEY) {
            continue;
        }
        data[field] = value;
    }
    return stringify(data, { lineWidth: 0 });
}

/** The folders on the way to `dir` that are not there yet, outermost first, `dir` included. */
export function missingFolders(dir: string): string[] {
    const missing: string[] = [];
    for (let at = dir; !existsSync(at); at = dirname(at)) {
        missing.unshift(at);
        if (dirname(at) === at) break;
    }
    return missing;
}

/** The record of a folder file written: its text as written and the folders the write made. */
function writtenRecord(
    file: string,
    key: string,
    text: string,
    created: readonly string[]
): ChangeRecord {
    const data: unknown = file.endsWith(MANIFEST) ? parse(text) : null;
    return {
        file,
        key,
        field: FOLDER_FILE,
        before: null,
        after: data,
        undo: 'create',
        replaced: { offset: 0, before: '', after: text },
        ...(created.length === 0 ? {} : { created: [...created] })
    };
}

/**
 * Write the folder file of a record at `dir`, the folders on the way made: its record, or the
 * sentence of the failure, the folders made taken away again.
 */
function writeFolderFile(
    into: PrimaryTarget,
    dir: string,
    key: string,
    text: string
): ChangeRecord | string {
    const created = missingFolders(dir);
    const file = join(dir, MANIFEST);
    try {
        mkdirSync(dir, { recursive: true });
        writeFileSync(file, text, { flag: 'wx' });
    } catch (error) {
        removeFolders(created);
        const reason = error instanceof Error ? error.message : String(error);
        return unwritable(into, file, reason);
    }
    return writtenRecord(file, key, text, created);
}

/**
 * Take the folders a write made away again, innermost first, each only while it is empty, so a
 * file something else put there meanwhile stays with its folder.
 */
function removeFolders(created: readonly string[]): void {
    for (const made of [...created].reverse()) {
        try {
            rmdirSync(made);
        } catch {
            // A folder that is gone already or holds something is left as it is.
        }
    }
}

/** The folder a place and a name under it give, or null for a place no workspace folder holds. */
function placedDir(into: PrimaryTarget, place: EntryPlace): string | null {
    return placeDir(place, into.hub, into.config.workspaceFolders);
}

/**
 * The folder a record is given when the write names none: the place of its collection's new
 * entries (`new_entry_folders`, of its tier for a project), followed by its key.
 */
function settingPlace(
    into: PrimaryTarget,
    collection: string,
    key: string,
    tier: unknown
): EntryPlace {
    const projects = projectsKey(into.config);
    const named = typeof tier === 'string' ? tier : undefined;
    const { place } = newEntryFolder(into.config.newEntryFolders, collection, projects, named);
    return { ...place, path: place.path === '' ? key : `${place.path}/${key}` };
}

/**
 * The primary key of a collection whose file is not there: the field the schema oculus ships for
 * it flags, else the one its `collections:` entry names, else null.
 */
function identOf(into: PrimaryTarget, collection: string): string | null {
    const entry = into.config.collections.find((one) => one.key === collection);
    const shipped = shippedSchema(into.config.merged, entry?.registry)?.schema;
    const rows = (shipped ?? []).filter(isMap);
    const flagged = rows.find((row) => row.primary_key === true)?.field;
    if (typeof flagged === 'string') return flagged;
    return entry?.primary_key ?? null;
}

/** Whether a record of `collection` holds the key `key`, in a row of its file or in a folder. */
function takenKey(into: PrimaryTarget, collection: string, key: string): boolean {
    const held = readCollection(into.hub, into.config, collection);
    if (held !== null && entryOf(held, key) !== undefined) return true;
    return folderRecordOf(into, collection, key) !== null;
}

/**
 * The README a new project's folder gets beside its `project.yml` (`projectReadme` of
 * server/edit/writes/manifest.ts), written when no file of its name is there: its record, null when
 * none is written because the settings give none or a file of its name is there (`EEXIST`), or the
 * sentence of any other failure (`unwritable`).
 */
function readmeRecord(
    into: PrimaryTarget,
    dir: string,
    key: string,
    fields: Record<string, unknown>
): ChangeRecord | string | null {
    const readme = projectReadme(into.config, fields);
    if (readme === null) return null;
    const file = join(dir, readme.name);
    try {
        writeFileSync(file, readme.text, { flag: 'wx' });
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'EEXIST') return null;
        const reason = error instanceof Error ? error.message : String(error);
        return unwritable(into, file, reason);
    }
    return writtenRecord(file, key, readme.text, []);
}

/** Take a folder file a write made away again, with the folders it made, innermost first. */
function unmade(record: ChangeRecord): void {
    rmSync(record.file, { force: true });
    removeFolders(record.created ?? []);
}

/**
 * A new row of `collection` holding `fields`, in its file, which is made from its template when a
 * collection of the hub's list has none yet, the record of the row then naming the file as made.
 * A key that a record of the collection holds, in a row or in a folder, is refused. The reader's
 * own bookmarks are written as any other new entry is.
 */
function newRow(
    into: PrimaryTarget,
    collection: string,
    fields: Record<string, unknown>
): WriteOutcome {
    if (into.bookmarks !== undefined && collection === BOOKMARKS) {
        return createEntry(into.hub, into.config, collection, fields, into.bookmarks);
    }
    if (!into.config.collections.some((one) => one.key === collection)) {
        return { found: false, changed: [], refused: [] };
    }
    const file = rowFile(into, collection);
    if (typeof file === 'string') return refused('', file);
    const { held, made } = file;
    const raw = held.ident === null ? undefined : fields[held.ident];
    if (held.ident !== null && typeof raw === 'string' && takenKey(into, collection, raw.trim())) {
        if (made !== null) rmSync(made, { force: true });
        return refused(held.ident, words(into.config.text, 'server.entries.key_taken', held.ident));
    }
    const row = createEntry(into.hub, into.config, collection, fields);
    if (made === null) return row;
    if (row.changed.length === 0) {
        rmSync(made, { force: true });
        return row;
    }
    return { ...row, records: (row.records ?? []).map((one) => ({ ...one, created: [made] })) };
}

/**
 * The `new-entry` write in the hub of `into`: a project's fields started as `projectStart` of
 * server/edit/writes/manifest.ts starts them, then a row of the collection file, or with `folder`
 * a folder of its own at that place holding its `project.yml` and, for a project, its README. A
 * key that a record of the collection holds, in a row or in a folder, is refused; a README that
 * cannot be written for a reason other than a file of its name being there refuses the write, the
 * `project.yml` and the folders it made taken away again.
 */
export function writeNewEntry(
    into: PrimaryTarget,
    collection: string,
    fields: Record<string, unknown>,
    folder?: EntryPlace
): WriteOutcome {
    const project = collection === projectsKey(into.config);
    let start = fields;
    if (project) {
        const begun = projectStart(into.config, fields);
        if ('refusal' in begun) return begun.refusal;
        start = begun.fields;
    }
    if (folder === undefined) return newRow(into, collection, start);
    const made = newEntryInFolder(into, collection, start, folder);
    const first = made.records?.at(0);
    if (!project || first === undefined || made.id === undefined) return made;
    const readme = readmeRecord(into, dirname(first.file), made.id, start);
    if (readme === null) return made;
    if (typeof readme === 'string') {
        unmade(first);
        return refused('folder', readme);
    }
    return {
        ...made,
        changed: [...made.changed, readme.file],
        records: [...(made.records ?? []), readme]
    };
}

/**
 * Make a new entry of `collection` in a folder of its own at `place`, or at its collection's
 * place followed by its key when `place` is absent: the folder and its `project.yml` holding the
 * fields, no row written. The entry needs its primary key, `id` for a project, holding no `/` and
 * no `:` (`recordIdOf`). The outcome's `id` is the entry's key.
 */
function newEntryInFolder(
    into: PrimaryTarget,
    collection: string,
    fields: Record<string, unknown>,
    place?: EntryPlace
): WriteOutcome {
    const entry = into.config.collections.find((one) => one.key === collection);
    if (entry === undefined) return { found: false, changed: [], refused: [] };
    const held = readCollection(into.hub, into.config, collection);
    const ident = held === null ? identOf(into, collection) : held.ident;
    if (ident === null) return refused('', noKey(into, collection));
    const raw = fields[ident];
    const key = typeof raw === 'string' ? raw.trim() : '';
    if (key === '') {
        return refused(ident, words(into.config.text, 'server.entries.new_ident_missing', ident));
    }
    if (recordIdOf(key) === null) {
        return refused(ident, words(into.config.text, 'server.record_folders.id_unusable', key));
    }
    if (takenKey(into, collection, key)) {
        return refused(ident, words(into.config.text, 'server.entries.key_taken', ident));
    }
    const dir = placedDir(into, place ?? settingPlace(into, collection, key, fields.tier));
    if (dir === null) return refused('folder', outside(into, place?.path ?? key));
    const problem = folderRefusal(into, dir, true);
    if (problem !== null) return refused('folder', problem);
    const text = folderText(into, collection, key, ident, fields, needsHub(into, dir));
    const record = writeFolderFile(into, dir, key, text);
    if (typeof record === 'string') return refused('folder', record);
    return { found: true, changed: [record.file], refused: [], id: key, records: [record] };
}

/** A record found in its own folder: its folder, its folder file and the file's fields. */
type FolderHeld = { dir: string; file: string; data: Record<string, unknown> };

/** The record of `collection` whose folder holds the id `id`, or null for none. */
function folderRecordOf(into: PrimaryTarget, collection: string, id: string): FolderHeld | null {
    if (collection === projectsKey(into.config)) {
        const found = hubProjects(into.hub, into.config).find(
            (one) => one.id === id && one.file.endsWith(MANIFEST) && one.folder !== ''
        );
        if (found === undefined) return null;
        return { dir: dirname(found.file), file: found.file, data: readData(found.file) };
    }
    const keys = into.config.collections.map((one) => one.key);
    const found = walkedRecords(into.hub, into.config, keys).records.find(
        (one) => one.collection === collection && one.id === id
    );
    return found === undefined ? null : { dir: found.dir, file: found.file, data: found.data };
}

/** The map a folder file holds, the empty map for one that does not read. */
function readData(file: string): Record<string, unknown> {
    try {
        const data: unknown = parse(readFileSync(file, 'utf8'));
        return isMap(data) ? data : {};
    } catch {
        return {};
    }
}

/**
 * Give the row `id` of `collection` a folder: the folder at `dir` holds its `project.yml`, then
 * the row is taken out of its file. A row that is not taken out leaves the folder as it was. A row
 * whose id holds `/` or `:` is refused, since the id of a folder file never holds them
 * (`recordIdOf`).
 */
function rowIntoFolder(
    into: PrimaryTarget,
    held: Collection,
    collection: string,
    id: string,
    dir: string,
    fresh: boolean
): WriteOutcome {
    const ident = held.ident;
    if (ident === null) return refused('', noKey(into, collection));
    const row = held.items.find((one) => entryIdOf(one, ident) === id);
    if (row === undefined) return { found: false, changed: [], refused: [] };
    if (recordIdOf(id) === null) {
        return refused(ident, words(into.config.text, 'server.record_folders.id_unusable', id));
    }
    const problem = folderRefusal(into, dir, fresh);
    if (problem !== null) return refused('folder', problem);
    const text = folderText(into, collection, id, ident, row, needsHub(into, dir));
    // Filed under the row's value of the primary key, the key its row record names, so the undo
    // finds the two records of the act together.
    const record = writeFolderFile(into, dir, identityText(row, ident) ?? id, text);
    if (typeof record === 'string') return refused('folder', record);
    const removed = removeEntry(into.hub, into.config, collection, id);
    if (removed.changed.length === 0) {
        unmade(record);
        return { ...removed, found: true };
    }
    return {
        found: true,
        changed: [record.file, ...removed.changed],
        refused: removed.refused,
        id,
        records: [record, ...(removed.records ?? [])]
    };
}

/**
 * Make Folder for Entry: the row `id` of `collection` moved into a new folder at `place`, or at
 * its collection's place followed by its key when `place` is absent.
 */
function makeFolder(
    into: PrimaryTarget,
    collection: string,
    id: string,
    place?: EntryPlace
): WriteOutcome {
    const held = readCollection(into.hub, into.config, collection);
    if (held === null) return { found: false, changed: [], refused: [] };
    const row = held.ident === null ? undefined : entryOf(held, id);
    const dir = placedDir(into, place ?? settingPlace(into, collection, id, row?.tier));
    if (dir === null) return refused('folder', outside(into, place?.path ?? id));
    return rowIntoFolder(into, held, collection, id, dir, true);
}

/** Attach Folder to Entry...: the row `id` of `collection` moved into the folder at `place`. */
function attachFolder(
    into: PrimaryTarget,
    collection: string,
    id: string,
    place: EntryPlace
): WriteOutcome {
    const held = readCollection(into.hub, into.config, collection);
    if (held === null) return { found: false, changed: [], refused: [] };
    const dir = placedDir(into, place);
    if (dir === null) return refused('folder', outside(into, place.path));
    return rowIntoFolder(into, held, collection, id, dir, false);
}

/** The top-level fields a collection's schema has a place for, its primary key among them. */
function placedFields(held: Collection): Set<string> {
    const rows = Array.isArray(held.schema) ? (held.schema as unknown[]) : [];
    const names = new Set<string>();
    for (const row of rows) {
        if (!isMap(row) || typeof row.field !== 'string') continue;
        names.add(row.field.split('.')[0]);
    }
    if (held.ident !== null) names.add(held.ident);
    return names;
}

/**
 * The collection file of `collection` a row is written into, made from its template in oculus's
 * docs/templates.md when it is not there: the file read, the path made (none when it was there),
 * or the sentence that says why there is none.
 */
function rowFile(
    into: PrimaryTarget,
    collection: string
): { held: Collection; made: string | null } | string {
    const held = readCollection(into.hub, into.config, collection);
    if (held !== null) return { held, made: null };
    const entry = into.config.collections.find((one) => one.key === collection);
    if (entry === undefined) return noTemplate(into, collection);
    const file = join(into.hub, entry.file);
    if (existsSync(file)) {
        return words(into.config.text, 'server.record_folders.unreadable', shownPath(into, file));
    }
    let page: string;
    try {
        page = readFileSync(join(into.engine, TEMPLATES_PAGE), 'utf8');
    } catch {
        return noTemplate(into, collection);
    }
    const template = collectionTemplates(page).find(
        (one) => one.file === entry.file || one.key === collection
    );
    if (template === undefined) return noTemplate(into, collection);
    try {
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, template.body, { flag: 'wx' });
    } catch (error) {
        const reason = error instanceof Error ? error.message : String(error);
        return unwritable(into, file, reason);
    }
    const made = readCollection(into.hub, into.config, collection);
    if (made === null) {
        rmSync(file, { force: true });
        return noTemplate(into, collection);
    }
    return { held: made, made: file };
}

/**
 * Detach Folder: the record `id` of `collection` read from its folder goes back into a row of its
 * collection file, and its `project.yml` goes to the Trash; the folder and its other files stay.
 * The `project.yml` goes first and the row second: a row that cannot be written puts the
 * `project.yml` back as it was.
 */
async function detachFolder(
    into: PrimaryTarget,
    collection: string,
    id: string,
    trash: Trash = trashLibrary
): Promise<WriteOutcome> {
    const record = folderRecordOf(into, collection, id);
    if (record === null) return { found: false, changed: [], refused: [] };
    const file = rowFile(into, collection);
    if (typeof file === 'string') return refused('', file);
    const { held, made } = file;
    const ident = held.ident;
    if (ident === null) return refused('', noKey(into, collection));
    const placed = placedFields(held);
    const fields: Record<string, unknown> = {};
    for (const [field, value] of Object.entries(record.data)) {
        if (field === COLLECTION_KEY || field === HUB_KEY || field === 'id') continue;
        fields[field] = value;
    }
    const unfit = Object.keys(fields).filter((field) => !placed.has(field));
    const shown = shownPath(into, record.file);
    if (unfit.length > 0) {
        if (made !== null) rmSync(made, { force: true });
        const list = unfit.join(', ');
        const text = into.config.text;
        return refused('', words(text, 'server.record_folders.unfit', shown, list, collection));
    }
    if (entryOf(held, id) !== undefined) {
        if (made !== null) rmSync(made, { force: true });
        const text = into.config.text;
        return refused(ident, words(text, 'server.record_folders.key_taken', collection, id));
    }
    const text = readFileSync(record.file, 'utf8');
    await trash(record.file, { glob: false });
    const row = createEntry(into.hub, into.config, collection, { ...fields, [ident]: id });
    if (row.changed.length === 0) {
        writeFileSync(record.file, text, { flag: 'wx' });
        if (made !== null) rmSync(made, { force: true });
        return { ...row, found: true };
    }
    const gone: ChangeRecord = {
        file: record.file,
        key: id,
        field: FOLDER_FILE,
        before: record.data,
        after: null,
        undo: 'delete',
        replaced: { offset: 0, before: text, after: '' }
    };
    const rows = (row.records ?? []).map((one) =>
        made === null ? one : { ...one, created: [made] }
    );
    return {
        found: true,
        changed: [record.file, ...row.changed],
        refused: row.refused,
        id,
        records: [gone, ...rows]
    };
}

/**
 * One move of a record between its row and a folder in the hub of `into`, `id` the record's key
 * inside that hub: Make Folder for Entry, Attach Folder to Entry... or Detach Folder.
 */
export async function folderMove(
    into: PrimaryTarget,
    move: FolderMoveWrite,
    id: string,
    deps: { trash?: Trash } = {}
): Promise<WriteOutcome> {
    if (move.kind === 'make-folder') return makeFolder(into, move.collection, id, move.folder);
    if (move.kind === 'attach-folder') {
        return attachFolder(into, move.collection, id, move.folder);
    }
    return detachFolder(into, move.collection, id, deps.trash);
}
