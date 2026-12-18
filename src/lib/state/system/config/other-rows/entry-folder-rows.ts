// Layer 2, client state, pure. The rows of the Settings section New entries: one per collection a
// hub lists (its feeds, leads and Lit Watch, are not in that list), and for the projects one per
// tier, labelled "Projects, research" and so on, each with the place a new entry's folder is made
// in (a workspace folder and a path inside it, no folder meaning the hub's own) and whether the Add
// form's box "Give it a folder" starts ticked. A row reads the value of `new_entry_folders:` in
// force, and a row not set there shows oculus's default, the hub's own folder with the box ticked
// for a tier of projects and clear for any other collection. A change of one row gives the whole
// value back with that row set, which the row writer holds as the row's change; the Save's write
// checks it by the setting's own reader (server/edit/writes/config/config-value.ts).

import { isMap } from '../../../../data/helpers/guards.ts';
import type { EntryPlace } from '../../../../data/model/index.ts';

/** The id of the Settings row of `new_entry_folders:`. */
export const NEW_ENTRIES_ROW = 'sources.yml:new_entry_folders';

/** One row of New entries: the collection and the tier it is for, its words, place and box. */
export type EntryFolderRow = {
    collection: string;
    tier?: string;
    label: string;
    place: EntryPlace;
    ticked: boolean;
};

/** What the rows are made over: the hub's collections with their rail names, and its tiers. */
export type EntryFolderInput = {
    collections: readonly { key: string; label: string }[];
    projects: string;
    tiers: readonly string[];
    /** The words of a row of one tier of projects, "Projects, research". */
    tierLabel: (projects: string, tier: string) => string;
};

/** One setting as the value holds it, or null for one not written there. */
function settingIn(held: unknown): { place: EntryPlace; ticked: boolean } | null {
    if (!isMap(held)) return null;
    const place = isMap(held.place) ? held.place : {};
    const path = typeof place.path === 'string' ? place.path : '';
    const root = typeof place.root === 'string' && place.root !== '' ? place.root : undefined;
    return {
        place: root === undefined ? { path } : { root, path },
        ticked: held.folder_by_default === true
    };
}

/** The rows of the value `value`, in the order of the hub's collections, a tier's in tier order. */
export function entryFolderRows(value: unknown, input: EntryFolderInput): EntryFolderRow[] {
    const held = isMap(value) ? value : {};
    return input.collections.flatMap(({ key, label }): EntryFolderRow[] => {
        if (key !== input.projects) {
            const own = settingIn(held[key]);
            return [
                {
                    collection: key,
                    label,
                    place: own?.place ?? { path: '' },
                    ticked: own?.ticked ?? false
                }
            ];
        }
        const byTier = held[key];
        const tiers = isMap(byTier) ? byTier : {};
        return input.tiers.map((tier) => {
            const own = settingIn(tiers[tier]);
            return {
                collection: key,
                tier,
                label: input.tierLabel(label, tier),
                place: own?.place ?? { path: '' },
                ticked: own?.ticked ?? true
            };
        });
    });
}

/** The setting a row writes: its place, no root for the hub's own folder, and its box. */
function settingOf(row: EntryFolderRow): Record<string, unknown> {
    const place: Record<string, string> = { path: row.place.path.trim() };
    if (row.place.root !== undefined && row.place.root !== '') place.root = row.place.root;
    return { place, folder_by_default: row.ticked };
}

/** The value `value` with the row `row` written in, every other collection and tier as it was. */
export function withEntryFolderRow(value: unknown, row: EntryFolderRow): Record<string, unknown> {
    const held: Record<string, unknown> = isMap(value) ? { ...value } : {};
    if (row.tier === undefined) {
        held[row.collection] = settingOf(row);
        return held;
    }
    const before = held[row.collection];
    const tiers: Record<string, unknown> = isMap(before) ? { ...before } : {};
    tiers[row.tier] = settingOf(row);
    held[row.collection] = tiers;
    return held;
}
