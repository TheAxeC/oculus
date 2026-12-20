// Layer 2, client state, pure. The rows of the Settings section New entries: one per collection a
// hub lists (its feeds, leads and Lit Watch, are not in that list), and for the projects one per
// tier, labelled "Projects, research" and so on, each with the place a new entry's folder is made
// in (a workspace folder and a path inside it) and whether the Add form's box "Give it a folder"
// starts ticked. A row reads the value of `new_entry_folders:` in force, and a row not set there
// shows oculus's default, the hub's own folder with the box ticked for a tier of projects and
// clear for any other collection. A place oculus's defaults write with no folder, the hub's own,
// is shown as the hub's place: the workspace folder that holds the hub (`own`) and the path inside
// it. A change of one row gives the whole value back with that row set, every place naming its
// workspace folder, which the row writer holds as the row's change; the Save's write checks it by
// the setting's own reader (server/edit/writes/config/config-value.ts).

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
    /** The hub's own folder: the workspace folder that holds it and the path inside that folder. */
    own: { root: string; path: string };
};

/** A path inside the hub's own folder as the path inside the workspace folder that holds it. */
function underOwn(own: { path: string }, path: string): string {
    if (own.path === '') return path;
    return path === '' ? own.path : `${own.path}/${path}`;
}

/** One setting as the value holds it, or null for one not written there. */
function settingIn(
    held: unknown,
    own: EntryFolderInput['own']
): { place: EntryPlace; ticked: boolean } | null {
    if (!isMap(held)) return null;
    const place = isMap(held.place) ? held.place : {};
    const path = typeof place.path === 'string' ? place.path : '';
    const root = typeof place.root === 'string' && place.root !== '' ? place.root : undefined;
    return {
        place: root === undefined ? { root: own.root, path: underOwn(own, path) } : { root, path },
        ticked: held.folder_by_default === true
    };
}

/** The rows of the value `value`, in the order of the hub's collections, a tier's in tier order. */
export function entryFolderRows(value: unknown, input: EntryFolderInput): EntryFolderRow[] {
    const held = isMap(value) ? value : {};
    const hubOwn: EntryPlace = { root: input.own.root, path: input.own.path };
    return input.collections.flatMap(({ key, label }): EntryFolderRow[] => {
        if (key !== input.projects) {
            const set = settingIn(held[key], input.own);
            return [
                {
                    collection: key,
                    label,
                    place: set?.place ?? hubOwn,
                    ticked: set?.ticked ?? false
                }
            ];
        }
        const byTier = held[key];
        const tiers = isMap(byTier) ? byTier : {};
        return input.tiers.map((tier) => {
            const set = settingIn(tiers[tier], input.own);
            return {
                collection: key,
                tier,
                label: input.tierLabel(label, tier),
                place: set?.place ?? hubOwn,
                ticked: set?.ticked ?? true
            };
        });
    });
}

/** The setting a row writes: its place, the workspace folder named, and its box. */
function settingOf(row: EntryFolderRow): Record<string, unknown> {
    const place = { root: row.place.root ?? '', path: row.place.path.trim() };
    return { place, folder_by_default: row.ticked };
}

/** A setting of the value with a place of no folder, oculus's form, named under the hub's own. */
function placedSetting(held: unknown, own: EntryFolderInput['own']): unknown {
    if (!isMap(held) || !isMap(held.place)) return held;
    const { root, path } = held.place;
    if (typeof root === 'string' && root !== '') return held;
    const inside = typeof path === 'string' ? path : '';
    return { ...held, place: { root: own.root, path: underOwn(own, inside) } };
}

/**
 * The value `value` with the row `row` written in, every other collection and tier as it was, and
 * every place oculus's defaults wrote with no folder named under the hub's own (`own`), so the
 * value the Save writes holds no place a hub's settings may not write.
 */
export function withEntryFolderRow(
    value: unknown,
    row: EntryFolderRow,
    own: EntryFolderInput['own']
): Record<string, unknown> {
    const held: Record<string, unknown> = {};
    for (const [key, one] of Object.entries(isMap(value) ? value : {})) {
        held[key] =
            isMap(one) && !isMap(one.place)
                ? Object.fromEntries(
                      Object.entries(one).map(([tier, set]) => [tier, placedSetting(set, own)])
                  )
                : placedSetting(one, own);
    }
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
