// Layer 2, client state, pure. The groups of Focus's findings section, in the order the section
// draws them: one group per record a finding is about, named as Focus's lanes name a record and in
// the order of those names; one group per hub, by the hub's key; "Workspace"; "Oculus"; one group
// per folder of the workspace that is no hub, in the workspace file's order; then the muted group,
// which holds every muted finding whatever it is about. A group with no row is not drawn.
//
// The host says of each record whether it is drawn (`RecordShown`): a record the Focus filter
// line hides draws no group, and its findings are drawn in no other group, as its card is drawn
// in no lane; how many findings that leaves out is `hiddenFindings`. A record the portfolio does
// not hold, deleted after the build that raised its finding, gives its finding to the group of its
// hub until the next build drops the finding. The hub, workspace, Oculus and folder groups are
// never narrowed by the filter.

import {
    PROJECTS_TARGET,
    bareId,
    collectionsOf,
    hubId,
    rootOf
} from '../../../data/helpers/hub-names.ts';
import type { Entry, FindingRecord, Project, Snapshot } from '../../../data/model/index.ts';
import type { FindingRow } from './findings.svelte.ts';
import { recordKey } from './owner.ts';

/**
 * What the section reads a record's group from: the whole portfolio, the portfolio the Focus
 * filter line keeps, the title of a feed entry by its feed and its internal id (null for none),
 * and the name Focus's lanes give a project (state/boards/focus.ts `labelOf`).
 */
export type RecordReader = {
    whole: Snapshot;
    kept: Snapshot;
    feedTitle: (feed: string, id: string) => string | null;
    projectLabel: (project: Project) => string;
};

/** The entry of a collection a record names, in one portfolio; null for none. */
function entryOf(snapshot: Snapshot, about: FindingRecord): Entry | null {
    const home = collectionsOf(snapshot.entities.collections, about.collection).find(
        (one) => rootOf(one) === about.hub
    );
    return home?.entries.find((held) => bareId(held) === about.id) ?? null;
}

/**
 * Whether a record's group is drawn and its name, as Focus's lanes name a record: a project by its
 * short title, else its title; an entry of a collection or a feed by its title, else its key. A
 * feed's entry is kept whatever the filter, which picks projects and the entries of collections.
 */
export function recordShown(about: FindingRecord, read: RecordReader): RecordShown {
    const id = hubId(about.hub, about.id);
    if (about.collection === PROJECTS_TARGET) {
        if (!Object.hasOwn(read.whole.entities.projects, id)) return null;
        const project = read.whole.entities.projects[id];
        const kept = Object.hasOwn(read.kept.entities.projects, id);
        return { label: read.projectLabel(project), kept };
    }
    const title = read.feedTitle(about.collection, id);
    if (title !== null) return { label: title === '' ? about.id : title, kept: true };
    const entry = entryOf(read.whole, about);
    if (entry === null) return null;
    const label = entry.title === '' ? about.id : entry.title;
    return { label, kept: entryOf(read.kept, about) !== null };
}

/**
 * What the section draws for one record: its name and whether the filter line keeps it, or null
 * for a record the portfolio does not hold.
 */
export type RecordShown = { label: string; kept: boolean } | null;

/** The kinds of group, in the order the section draws them. */
type GroupKind = 'record' | 'hub' | 'workspace' | 'oculus' | 'folder' | 'muted';

/** One group of the section: its fold key, its kind, its name and its rows in the list's order. */
export type FindingGroup = {
    /** The key the group folds under, the section's fold key `findings:<key>`. */
    key: string;
    kind: GroupKind;
    /** The record's name, the hub's or the folder's; empty for the groups the section names. */
    label: string;
    /** The record a record group is about. */
    record?: FindingRecord;
    rows: FindingRow[];
};

/** The order of the kinds, the section's order. */
const KIND_ORDER: readonly GroupKind[] = [
    'record',
    'hub',
    'workspace',
    'oculus',
    'folder',
    'muted'
];

/**
 * The groups the section draws, every row in exactly one group but the rows of a record the
 * filter hides, which are in none. `folders` names the workspace's folders in the workspace
 * file's order; a folder the list does not name sorts after them by name.
 */
export function findingGroups(
    rows: readonly FindingRow[],
    record: (about: FindingRecord) => RecordShown,
    folders: readonly string[]
): FindingGroup[] {
    const groups = new Map<string, FindingGroup>();
    const add = (key: string, made: () => Omit<FindingGroup, 'key' | 'rows'>, row: FindingRow) => {
        const held = groups.get(key) ?? { key, ...made(), rows: [] };
        held.rows.push(row);
        groups.set(key, held);
    };
    for (const row of rows) {
        const owner = row.owner;
        if (row.muted) {
            add('muted', () => ({ kind: 'muted', label: '' }), row);
        } else if (owner.kind === 'record') {
            const shown = record(owner.record);
            if (shown === null) {
                const hub = owner.record.hub;
                add(`hub:${hub}`, () => ({ kind: 'hub', label: hub }), row);
            } else if (shown.kept) {
                const about = owner.record;
                const label = shown.label;
                add(
                    `record:${recordKey(about)}`,
                    () => ({ kind: 'record', label, record: about }),
                    row
                );
            }
        } else if (owner.kind === 'hub') {
            add(`hub:${owner.hub}`, () => ({ kind: 'hub', label: owner.hub }), row);
        } else if (owner.kind === 'folder') {
            add(`folder:${owner.folder}`, () => ({ kind: 'folder', label: owner.folder }), row);
        } else {
            add(owner.kind, () => ({ kind: owner.kind, label: '' }), row);
        }
    }
    const place = (group: FindingGroup): number => {
        if (group.kind !== 'folder') return 0;
        const at = folders.indexOf(group.label);
        return at < 0 ? folders.length : at;
    };
    return [...groups.values()].sort(
        (a, b) =>
            KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind) ||
            place(a) - place(b) ||
            a.label.localeCompare(b.label)
    );
}

/**
 * How many of `rows` the Focus filter hides: the findings, none of them muted, of a record the
 * portfolio holds and the filter line does not keep, which `findingGroups` draws in no group.
 */
export function hiddenFindings(
    rows: readonly FindingRow[],
    record: (about: FindingRecord) => RecordShown
): number {
    return rows.filter((row) => {
        if (row.muted || row.owner.kind !== 'record') return false;
        return record(row.owner.record)?.kept === false;
    }).length;
}
