// Layer 3, view part, pure. What Group by Owner (state/sources/repositories/changes/owners.ts)
// reads out of the client: the snapshot's projects and collections, the feeds' data files each
// hub's `collections:` list names, by the hub's feed words, that no collection holds (from the
// config payload's `hubs`), the hubs of the workspace and the real paths of their folders, the
// words a project's card is named by (`labelOf` of state/boards/focus.ts), and the collection
// views in the order the view catalogue lists them (state/workbench/navigation/catalogue.ts
// `arrange`, the order the Views view draws), each named as the catalogue names it
// (`registrationLabel`). It is in the view layer because the catalogue and the collection boards
// stand above the sources folder of the state layer, which the owners module is in. A record is
// placed by the real path of its folder, the path git names a repository by, through the
// workspace folder that holds it.

import type { Collection, Project } from '$lib/state/boards/collection';
import { labelOf } from '$lib/state/boards/focus';
import { bareId, collectionFiles, hubId } from '$lib/state/shared/page/hubs';
import { arrange, listedViews, readGroups } from '$lib/state/workbench/navigation/catalogue';
import { registrationLabel, type Registration } from '$lib/state/workbench/navigation/registry';
import { realRoot } from '$lib/state/sources/repositories/repositories';
import type { OwnerInput } from '$lib/state/sources/repositories/changes/owners';

/** A folder of the workspace: its name, its folder and its real path. */
type Folder = { key: string; dir: string; real?: string };

/** A hub of the workspace: its key, the workspace folder holding it and its path there. */
type Hub = { key: string; root: string; path: string };

/** What the input is read from. */
type OwnerSources = {
    projects: readonly Project[];
    collections: readonly Collection[];
    /** The absolute folder of a project (selectors' `folderOf`). */
    folderOf: (project: Project) => string;
    folders: readonly Folder[];
    hubs: readonly Hub[];
    /** Every view registration, and the merged configuration the catalogue's groups come from. */
    views: Registration[];
    config: Record<string, unknown> | undefined;
    /**
     * The `collections:` list as written and the feed words of each hub by the hub's key (the
     * config payload's `hubs`), null before the config payload.
     */
    vocabs: {
        lists: Record<string, { list: { value: unknown }; feeds: readonly string[] }>;
    } | null;
};

/**
 * The feeds' data files of each hub: the entries of its `collections:` list as written, read as
 * every list is read (`collectionFiles`, so an entry that does not read is left out), whose
 * registry is one of the hub's feed words, leaving out any a collection of the snapshot holds.
 */
function feedFiles(sources: OwnerSources): OwnerInput['files'] {
    const held = new Set(sources.collections.map((collection) => collection.id));
    const lists = Object.entries(sources.vocabs?.lists ?? {});
    return lists.flatMap(([hub, vocab]) =>
        collectionFiles(vocab.list.value)
            .filter((entry) => vocab.feeds.some((feed) => feed === entry.registry))
            .filter((entry) => !held.has(hubId(hub, entry.key)))
            .map((entry) => ({ hub, key: entry.key, file: entry.file }))
    );
}

/** The owners' input from the client's records, hubs and view catalogue. */
export function ownerInput(sources: OwnerSources): OwnerInput {
    const files = feedFiles(sources);
    const keys = new Set([
        ...sources.collections.map((collection) => bareId(collection)),
        ...files.map((one) => one.key)
    ]);
    const catalogue = arrange(listedViews(sources.views), readGroups(sources.config))
        .flatMap((section) => section.items)
        .filter((view) => keys.has(view.id))
        .map((view) => ({ key: view.id, label: registrationLabel(view) }));
    return {
        projects: sources.projects,
        collections: sources.collections,
        folderOf: sources.folderOf,
        labelOf,
        hubs: hubFolders(sources.folders, sources.hubs, false),
        real: (path) => realRoot(path, sources.folders),
        catalogue,
        files
    };
}

/**
 * The hubs of the workspace by their folders: the folder of the workspace folder holding each, its
 * real path when `real` and that path is known, joined with the hub's path there. A hub whose
 * workspace folder is not listed is left out.
 */
function hubFolders(
    folders: readonly Folder[],
    hubs: readonly Hub[],
    real: boolean
): { key: string; dir: string }[] {
    return hubs.flatMap((hub) => {
        const folder = folders.find((one) => one.key === hub.root);
        if (folder === undefined) return [];
        const top = real ? (folder.real ?? folder.dir) : folder.dir;
        return [{ key: hub.key, dir: hub.path === '' ? top : `${top}/${hub.path}` }];
    });
}

/** The hubs of the workspace by the real paths of their folders, which the index compares. */
export function realHubs(
    folders: readonly Folder[],
    hubs: readonly Hub[]
): { key: string; dir: string }[] {
    return hubFolders(folders, hubs, true);
}
