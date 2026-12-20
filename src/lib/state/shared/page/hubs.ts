// Layer 2, client state. The views' way in to the hub names and the file a path names under a
// root, which live in the data layer (data/helpers/hub-names.ts, data/helpers/files/paths.ts)
// because the server, the snapshot merge and the write routes read the same ones. The state row of
// the layer table lets state import those data modules, and a view imports state, so a view that
// names the hub a record is of, or the file under a root a path is in, or where a project's folder
// is, or reads the entries of a hub's `collections:` list (`collectionFiles`), imports it from
// here.
//
// It also holds the one rule for which hubs could take a new record, which every path that makes
// one reads (a collection's Add, Literature's Add, Save to Literature, Add Task, the apply control
// of a lead and New Project), so the hub is asked the same way everywhere: with more than one, the
// path asks which, the primary first and chosen when it is among them, and none chosen otherwise
// (`chosenHub`); with one, it writes there, primary or not. A hub holding two collections of the
// kind a task or a lead's application goes to is asked the same way, each collection named by its
// rail name (`writingTargets`, `targetWords`). The hubs a Hub list offers to filter by come in the
// same order (`hubList`). The hub a record's mark names, its own unless it is the primary, is
// `otherRoot`.

import type { HubPlaceRef } from '../../../data/helpers/files/paths.ts';
import { bareId, rootOf } from '../../../data/helpers/hub-names.ts';

export {
    addressOfId,
    bareId,
    collectionFiles,
    holdersOf,
    HUBS_REGISTRY,
    hubId,
    keyOf,
    PROJECTS_TARGET,
    REGISTRY_VIEWS,
    resolvedId,
    rootOf,
    type RegistryWord
} from '../../../data/helpers/hub-names.ts';
export { fileUnder, hubFileName } from '../../../data/helpers/files/paths.ts';
export type { HubPlaceRef } from '../../../data/helpers/files/paths.ts';
export { deckRefOf, placeOf } from '../../../data/snapshot/place.ts';

/**
 * The hubs that could take a new record, by name: the hubs of `holders`, each once, the primary
 * first and the others in the order given, which is the workspace's. A new entry of a collection is
 * taken by the hubs whose file of that collection the portfolio holds, given as the collections of
 * that key, each carrying its hub's key in `root`; a new project by every hub of the workspace,
 * given as their names. A holder of no hub is no hub a write can name and is left out.
 */
export function hubsTaking(
    holders: readonly (string | { root?: string })[],
    primary: string | null
): string[] {
    const names = holders.map((one) => (typeof one === 'string' ? one : rootOf(one)));
    const unique = [...new Set(names.filter((name) => name !== ''))];
    const own = unique.filter((name) => name === primary);
    return [...own, ...unique.filter((name) => name !== primary)];
}

/**
 * The hub a new record goes to before the reader picks one, among the hubs `offered` that could
 * take it: the one hub when one is offered, the primary when several are and it is among them, and
 * none otherwise, so the form's Add stays off until a hub is picked and no order of the hubs
 * decides where a record goes. The server picks a write that names no hub by the same rule
 * (`homeOf` of server/edit/writes/hubs.ts).
 */
export function chosenHub(offered: readonly string[], primary: string | null): string | undefined {
    if (offered.length === 1) return offered[0];
    return primary !== null && offered.includes(primary) ? primary : undefined;
}

/**
 * One collection a new record of one kind can be written into: its hub, its key in that hub, and
 * whether that hub holds another collection of the kind, when the choice names the collection.
 */
export type WritingTarget = { hub: string; collection: string; shared: boolean };

/**
 * The collections a new record of one kind can be written into, from the collections of the hubs
 * carrying the kind's flag (`holders`, each carrying its hub's key in `root`): in the order of
 * their hubs (`hubsTaking`, the primary first), each hub's in the order given. A hub holding two
 * collections of the kind, two flagged `tasks` or two flagged `lead_applications`, offers each, so
 * a path that writes one asks which as it asks the hub, and the second receives an entry when it is
 * picked; a hub holding one offers it alone, named by its hub.
 */
export function writingTargets(
    holders: readonly { root?: string; id: string }[],
    primary: string | null
): WritingTarget[] {
    const targets: WritingTarget[] = [];
    for (const hub of hubsTaking(holders, primary)) {
        const own = holders.filter((one) => rootOf(one) === hub);
        for (const one of own) {
            targets.push({ hub, collection: bareId(one), shared: own.length > 1 });
        }
    }
    return targets;
}

/**
 * The words a writing target is offered by: its hub's key for a hub holding one collection of the
 * kind; for a hub holding several, the collection's name as the rail shows it (`rail`), with its
 * hub's key before it when more than one hub is offered.
 */
export function targetWords(
    target: WritingTarget,
    targets: readonly WritingTarget[],
    rail: (collection: string) => string
): string {
    if (!target.shared) return target.hub;
    const hubs = new Set(targets.map((one) => one.hub));
    return hubs.size > 1 ? `${target.hub} | ${rail(target.collection)}` : rail(target.collection);
}

/**
 * The hubs a Hub list names, the Focus filter's, a project board's group and a collection view's
 * chips: the keys of the workspace's hubs (`hubs`, as the workspaces answer lists them), the
 * primary first and the others in the walk's order, while there is more than one, and none while
 * there is one or none, since a list of one hub could hide nothing worth asking for. A record's
 * hub is its `root`.
 */
export function hubList(hubs: readonly HubPlaceRef[], primary: string | null): string[] {
    const keys = hubsTaking(
        hubs.map((one) => one.key),
        primary
    );
    return keys.length > 1 ? keys : [];
}

/**
 * The hub a record's mark names (views/shared/card/RootChip.svelte): the record's own `root`, or
 * the empty name when it has none or it is the one in view, the primary (`primary`, null for a
 * workspace with none), so in a workspace with no primary every record of a hub names it. A page
 * reads it to know whether the mark draws anything before it gives the mark a place.
 */
export function otherRoot(record: { root?: string }, primary: string | null): string {
    const own = rootOf(record);
    return own === (primary ?? '') ? '' : own;
}
