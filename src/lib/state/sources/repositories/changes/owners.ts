// Layer 2, client state, pure. Which record owns each changed path of a repository, for Group by
// Owner of the Repositories view's Changes section: the projects, the entries of the collections
// and the collections' own data files of every hub of the workspace, each placed at the absolute
// folders or files it names, and the deepest of them that holds a path owns it.
//
// The places of a record (`ownerRecords`): a project's folder; a collection entry's hub paths (the
// caller's `pathsOf`, which is `hubPathsOf` of state/boards/collection over its `link`, `url` and
// `folder` and drops a web address, a path that leaves the hub and an absolute path), each against
// the folder of the entry's hub, a path that names a file holding that file alone, since nothing
// lies below a file; and a collection's data file, which is that collection's own record (`own`),
// as is the file of a feed a hub's `collections:` list names (the leads and the radar). Every place
// is read as the real path the `git` channel names repositories by.
//
// A repository's index (`ownerIndex`) holds the records whose places lie in it and in no repository
// nested deeper in it, so a record's changes show under the one repository that holds them, each
// place by its path relative to the repository's top; where two records name one place the project
// wins, then the record of the kind first in the catalogue's order, then the lower id. A path is
// owned by walking up from it to the first place the index holds (`ownerOf`), so the work is the
// depth of the path, not the count of the records. A path no record holds falls to the repository's
// own kind (`LEFTOVER`), named Hub in a hub's repository and by the repository's folder otherwise.
// A kind's loose paths are drawn under it with no record row: under the repository's own kind the
// paths no record holds, and under a collection's kind the paths its own record holds, the
// collection's data file or a feed's file.
//
// The kinds are drawn in this order: Projects; then each collection that owns a change, named and
// ordered as the view catalogue names and orders the collection views (the caller gives that
// order), and keyed `collection:` and its key, so a collection keyed `projects` is a kind of its
// own; then the repository's own kind. A project record is titled as its card is (the caller's
// `labelOf`: the short handle where the manifest has one, else the title), and carries the full
// title for the row's hover where the two differ. The records under a kind are ordered by their
// title, the case and the accents ignored, then by id, and the kind's loose paths keep the group's
// order. A record drawn as a row, a project or an entry, of a hub other than the repository's own
// carries that hub's name as the workspace names it; a collection's own file is drawn as a file
// row, which carries no hub name, and its folder tells it apart.

import type { Collection, GitEntry, Project } from '../../../../data/model/index.ts';
import { deepestHolding, pathUnder, trimSlash } from '../../../../data/helpers/files/paths.ts';
import { bareId, rootOf } from '../../../../data/helpers/hub-names.ts';
import { t } from '../../../shared/words/text.ts';

/** The kind of every project record; a collection's kind is `collection:` and its key. */
const PROJECTS = 'projects';

/** The kind of a path no record holds. */
const LEFTOVER = '';

/**
 * One record that can own changes: where it is and what it is named. A record marked `own` draws no
 * row of its own; its file is drawn as a file row under its kind.
 */
type OwnerRecord = {
    /** `project:<id>`, `collection:<id>` or `entry:<collection id>:<entry id>`. */
    id: string;
    /** PROJECTS, or `collectionKind` of the collection's key. */
    kind: string;
    title: string;
    /**
     * A project's full title where its row is named by another (its short handle), drawn on the
     * row's hover; the empty text for every other record.
     */
    full: string;
    /** The name of the hub the record is of. */
    hub: string;
    /** The absolute real folders and files the record owns. */
    places: string[];
    /**
     * Whether the record is a collection's own data file or the file of a feed a hub's
     * `collections:` list names, whose changes are drawn as file rows under the collection's kind
     * with no record row; absent on a project and an entry.
     */
    own?: true;
};

/** One kind of record, as its row names it, and where it is drawn among the kinds. */
type OwnerKind = { id: string; label: string; rank: number };

/** Every record of the workspace that can own a change, with the kinds they fall into. */
export type Owners = { records: OwnerRecord[]; kinds: Map<string, OwnerKind> };

/** What the records are read from: the snapshot's records and where the workspace keeps them. */
export type OwnerInput = {
    projects: readonly Project[];
    collections: readonly Collection[];
    /** The absolute folder of a project (selectors' `folderOf`). */
    folderOf: (project: Project) => string;
    /** The words a project's card is named by (state/boards/focus.ts `labelOf`). */
    labelOf: (project: Project) => string;
    /** The hubs of the workspace, each its name and its absolute folder. */
    hubs: readonly { key: string; dir: string }[];
    /** A configured absolute path as the real path git names it by. */
    real: (path: string) => string;
    /** The hub paths an entry's fields name, relative to its hub (`hubPathsOf`). */
    pathsOf: (fields: Record<string, unknown>) => string[];
    /** The collection views in the order the view catalogue lists them, each its key and name. */
    catalogue: readonly { key: string; label: string }[];
    /**
     * The data files each hub's `collections:` list names that no collection of `collections`
     * holds (the feeds, which are read by their own views), each its hub, key and hub path.
     */
    files: readonly { hub: string; key: string; file: string }[];
};

/** Titles compared by their letters alone, the case and the accents ignored. */
const TITLES = new Intl.Collator('en', { sensitivity: 'base', numeric: true });

/** The kind of the records of the collection keyed `key`, which no collection key can equal. */
function collectionKind(key: string): string {
    return `collection:${key}`;
}

/** The title a collection entry's card shows: its title, else its key. */
function entryTitle(entry: Collection['entries'][number]): string {
    return entry.title === '' ? bareId(entry) : entry.title;
}

/** The kinds the collections fall into: each by the catalogue's name and place, then the rest. */
function kindsOf(input: OwnerInput): Map<string, OwnerKind> {
    const kinds = new Map<string, OwnerKind>();
    kinds.set(PROJECTS, { id: PROJECTS, label: t('repositories.owner_projects'), rank: 0 });
    input.catalogue.forEach((view, at) => {
        const id = collectionKind(view.key);
        kinds.set(id, { id, label: view.label, rank: at + 1 });
    });
    const unlisted = [
        ...input.collections.map((collection) => ({
            key: bareId(collection),
            title: collection.title
        })),
        ...input.files.map((one) => ({ key: one.key, title: '' }))
    ]
        .filter(
            (one, at, all) =>
                !kinds.has(collectionKind(one.key)) &&
                all.findIndex((two) => two.key === one.key) === at
        )
        .sort((a, b) => TITLES.compare(a.title || a.key, b.title || b.key));
    for (const one of unlisted) {
        const label = one.title === '' ? one.key : one.title;
        const id = collectionKind(one.key);
        kinds.set(id, { id, label, rank: kinds.size });
    }
    return kinds;
}

/** The last name of a path, which names a collection's own record, drawn as its file row. */
function fileName(path: string): string {
    return path.slice(path.lastIndexOf('/') + 1);
}

/**
 * Every record of the input that can own a change, with its absolute real places: a project at its
 * folder, a collection at its data file and a feed at its file, each marked `own`, and an entry at
 * each hub path it names, an entry whose hub the workspace does not name owning nothing.
 */
export function ownerRecords(input: OwnerInput): Owners {
    const records: OwnerRecord[] = [];
    const hubDir = new Map(input.hubs.map((hub) => [hub.key, hub.dir]));
    for (const project of input.projects) {
        const dir = input.folderOf(project);
        if (dir === '') continue;
        const title = input.labelOf(project) || bareId(project);
        records.push({
            id: `project:${project.id}`,
            kind: PROJECTS,
            title,
            full: project.title === title ? '' : project.title,
            hub: rootOf(project),
            places: [input.real(dir)]
        });
    }
    for (const collection of input.collections) {
        const kind = collectionKind(bareId(collection));
        const hub = rootOf(collection);
        records.push({
            id: `collection:${collection.id}`,
            kind,
            title: fileName(collection.file),
            full: '',
            hub,
            places: [input.real(collection.file)],
            own: true
        });
        const base = hubDir.get(hub);
        if (base === undefined) continue;
        for (const entry of collection.entries) {
            const places = input.pathsOf(entry.fields).map((path) => input.real(`${base}/${path}`));
            if (places.length === 0) continue;
            const id = `entry:${collection.id}:${entry.id}`;
            records.push({ id, kind, title: entryTitle(entry), full: '', hub, places });
        }
    }
    for (const one of input.files) {
        const base = hubDir.get(one.hub);
        if (base === undefined) continue;
        records.push({
            id: `collection:${one.hub}:${one.key}`,
            kind: collectionKind(one.key),
            title: fileName(one.file),
            full: '',
            hub: one.hub,
            places: [input.real(`${base}/${one.file}`)],
            own: true
        });
    }
    return { records, kinds: kindsOf(input) };
}

/** One repository's owners: its records by the place each holds, and how its rows are named. */
export type OwnerIndex = {
    /** The records by the path, relative to the repository's top, of each place they own. */
    byPlace: Map<string, OwnerRecord>;
    kinds: Map<string, OwnerKind>;
    /** The name of the repository's own kind: Hub, or the repository's folder name. */
    leftover: string;
    /** The hub the repository is of, whose records carry no hub name. */
    hub: string;
};

/** The order of two records naming one place: the project first, then the kind, then the id. */
function before(a: OwnerRecord, b: OwnerRecord, kinds: Map<string, OwnerKind>): boolean {
    const rank = (one: OwnerRecord): number => kinds.get(one.kind)?.rank ?? kinds.size;
    if (rank(a) !== rank(b)) return rank(a) < rank(b);
    return a.id < b.id;
}

/**
 * The index of the repository at the real folder `top`, among the repositories at `tops`, or null
 * when no record has a place in it. `hubs` are the workspace's hubs by their real folders and
 * `primary` the hub a repository inside no hub counts as its own.
 */
export function ownerIndex(
    owners: Owners,
    top: string,
    tops: readonly string[],
    hubs: readonly { key: string; dir: string }[],
    primary: string
): OwnerIndex | null {
    const byPlace = new Map<string, OwnerRecord>();
    for (const record of owners.records) {
        for (const place of record.places) {
            if (deepestHolding(tops, (one) => one, place)?.item !== top) continue;
            const at = pathUnder(top, place);
            if (at === null) continue;
            const held = byPlace.get(at);
            if (held === undefined || before(record, held, owners.kinds)) byPlace.set(at, record);
        }
    }
    if (byPlace.size === 0) return null;
    const own = deepestHolding(hubs, (hub) => hub.dir, top)?.item;
    const isHub = own !== undefined && trimSlash(own.dir) === trimSlash(top);
    return {
        byPlace,
        kinds: owners.kinds,
        leftover: isHub ? t('repositories.owner_hub') : fileName(trimSlash(top)),
        hub: own?.key ?? primary
    };
}

/** The record that owns a repository path: the deepest place of the index that holds it. */
function ownerOf(index: OwnerIndex, path: string): OwnerRecord | null {
    let at = trimSlash(path);
    for (;;) {
        const held = index.byPlace.get(at);
        if (held !== undefined) return held;
        if (at === '') return null;
        const cut = at.lastIndexOf('/');
        at = cut < 0 ? '' : at.slice(0, cut);
    }
}

/** One record's row under its kind: the record, the hub name it carries, and its entries. */
type OwnedRecord = { record: OwnerRecord; detail: string; entries: GitEntry[] };

/**
 * One kind's row and what it holds: its records, each with its entries, and its loose entries,
 * drawn under the kind with no record row: for the repository's own kind the entries no record
 * holds, and for a collection's kind the entries its own record holds, its data file or a feed's
 * file.
 */
type OwnedKind = { kind: OwnerKind; records: OwnedRecord[]; loose: GitEntry[] };

/** The kind of a record as the index names it, or one named by the record's kind id. */
function kindOfRecord(index: OwnerIndex, record: OwnerRecord): OwnerKind {
    return (
        index.kinds.get(record.kind) ?? {
            id: record.kind,
            label: record.kind,
            rank: index.kinds.size
        }
    );
}

/**
 * A group's entries under the kinds and records that own them, each in the order drawn: an entry no
 * record holds is loose under the repository's own kind, an entry a record marked `own` holds is
 * loose under that record's kind, and every other entry is under its record.
 */
export function groupByOwner(index: OwnerIndex, entries: readonly GitEntry[]): OwnedKind[] {
    const kinds = new Map<string, OwnedKind>();
    const records = new Map<string, OwnedRecord>();
    const kindOf = (id: string, kind: OwnerKind): OwnedKind => {
        let held = kinds.get(id);
        if (held === undefined) {
            held = { kind, records: [], loose: [] };
            kinds.set(id, held);
        }
        return held;
    };
    const leftover = { id: LEFTOVER, label: index.leftover, rank: Number.MAX_SAFE_INTEGER };
    for (const entry of entries) {
        const record = ownerOf(index, entry.path);
        if (record === null) {
            kindOf(LEFTOVER, leftover).loose.push(entry);
            continue;
        }
        if (record.own === true) {
            kindOf(record.kind, kindOfRecord(index, record)).loose.push(entry);
            continue;
        }
        let owned = records.get(record.id);
        if (owned === undefined) {
            const detail = record.hub === index.hub ? '' : record.hub;
            owned = { record, detail, entries: [] };
            records.set(record.id, owned);
            kindOf(record.kind, kindOfRecord(index, record)).records.push(owned);
        }
        owned.entries.push(entry);
    }
    for (const kind of kinds.values()) {
        kind.records.sort(
            (a, b) =>
                TITLES.compare(a.record.title, b.record.title) ||
                (a.record.id < b.record.id ? -1 : a.record.id > b.record.id ? 1 : 0)
        );
    }
    return [...kinds.values()].sort((a, b) => a.kind.rank - b.kind.rank);
}
