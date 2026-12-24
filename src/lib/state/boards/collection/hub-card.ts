// Layer 2, client state, pure. What the card and the page of a hub show beside its fields, a hub
// being a record of the hubs collection: the count of the records it holds in each of its
// collections, the repositories its `repository:` names, and which findings are its own. A
// collection with no record is left out of the counts, and so is the hubs collection, which holds
// the hub's own record alone. A finding is the hub's when its file is the hub's settings file
// `.oculus/config.yml`, its `.oculus/local.yml`, a file its `collections:` list reads, wherever its
// place puts it, or, for the primary hub, which alone builds the website, one of the website's
// files its `website.files` names in the folder its `website.folder` names (`hubOwnRows`); another
// file of that folder is the website's own.

import { foldedPath, joinPath, type RootFolder } from '../../../data/helpers/files/paths.ts';
import {
    HUB_FILE,
    HUBS_REGISTRY,
    LOCAL_FILE,
    PROJECTS_TARGET,
    bareId,
    rootOf
} from '../../../data/helpers/hub-names.ts';
import { placeName, type SettingPlace } from '../../../data/helpers/keys/setting-place.ts';
import { isMap, scalar } from '../../../data/helpers/guards.ts';
import type { Collection, ListedCollection, Project } from '../../../data/model/index.ts';
import { websiteSettings } from '../../../data/sources/config/settings/files.ts';
import { listWords } from './index.ts';

/**
 * One collection of a hub on its card: its key, the number of records the hub holds in it, and
 * whether it is a collection view the count opens; the projects are opened by the card's strip.
 */
export type HubCount = { key: string; count: number; opens: boolean };

/** One repository a hub is kept in on its remote, each part empty where the record has none. */
export type HubRepository = {
    url: string;
    visibility: string;
    description: string;
    homepage: string;
    date: string;
    topics: string[];
};

/**
 * The repositories a hub's `repository:` holds, one record or a list of them, in their order; a
 * value that is no record is left out.
 */
export function hubRepositories(value: unknown): HubRepository[] {
    return [value].flat().flatMap((one: unknown) => {
        if (!isMap(one)) return [];
        const words = (name: string): string => scalar(one[name]).trim();
        return [
            {
                url: words('url'),
                visibility: words('visibility'),
                description: words('description'),
                homepage: words('homepage'),
                date: words('date'),
                topics: listWords(one.topics)
            }
        ];
    });
}

/** A hub as the workspace serves it: its key and its place in a workspace folder. */
export type HubAt = { key: string; root: string; path: string };

/**
 * The records the hub `hub` holds in each collection of its list `listed`, in the list's order:
 * the projects of the hub for the entry of the projects, and the entries of the hub's collection
 * of the key for any other. The hubs collection and a collection with no record are left out.
 */
export function hubCounts(
    hub: string,
    listed: readonly ListedCollection[],
    collections: readonly Collection[],
    projects: readonly Project[]
): HubCount[] {
    return listed.flatMap((entry) => {
        if (entry.registry === HUBS_REGISTRY) return [];
        const count =
            entry.registry === PROJECTS_TARGET
                ? projects.filter((one) => rootOf(one) === hub).length
                : (collections.find((one) => rootOf(one) === hub && bareId(one) === entry.key)
                      ?.entries.length ?? 0);
        return count === 0
            ? []
            : [{ key: entry.key, count, opens: entry.registry !== PROJECTS_TARGET }];
    });
}

/**
 * The state a collection view is opened in from a hub's count: its entries of the hub `hub` alone,
 * by the view's Hub group while the workspace has more than one hub (`hubs`, empty with one), and
 * no other pick.
 */
export function hubCountState(
    hub: string,
    hubs: readonly string[]
): { filters: Record<string, string[]>; excluded: Record<string, string[]> } {
    return { filters: hubs.length > 0 ? { hub: [hub] } : {}, excluded: {} };
}

/**
 * The website of the primary hub as its card reads it: its folder and the files it writes there.
 */
export type HubWebsite = { folder: SettingPlace; files: string[] };

/**
 * The files of the hub `hub` whose findings are the hub's, as absolute paths: its settings file,
 * its `local.yml`, each file of its list and, for the primary hub, each file of its website;
 * `dirOf` gives the folder of a workspace folder by its name.
 */
function hubFiles(
    hub: HubAt,
    listed: readonly ListedCollection[],
    website: HubWebsite | null,
    dirOf: (root: string) => string | null
): Set<string> {
    const absolute = (place: SettingPlace): string | null => {
        const named = placeName(place, hub);
        const dir = dirOf(named.root);
        return dir === null ? null : foldedPath(joinPath(dir, named.path));
    };
    const places: SettingPlace[] = [
        { path: HUB_FILE },
        { path: LOCAL_FILE },
        ...listed
            .filter((entry) => entry.file !== '')
            .map((entry) =>
                entry.root === undefined
                    ? { path: entry.file }
                    : { root: entry.root, path: entry.file }
            ),
        ...(website === null
            ? []
            : website.files.map((file) => ({
                  ...website.folder,
                  path: website.folder.path === '' ? file : `${website.folder.path}/${file}`
              })))
    ];
    return new Set(places.flatMap((one) => absolute(one) ?? []));
}

/**
 * The website the primary hub's merged settings name: its folder and the files of `website.files`
 * that name one; null for no folder, and for a configuration the page does not hold yet, whose
 * catalog gives the reader no rule and so throws.
 */
export function hubWebsite(config: Record<string, unknown> | null): HubWebsite | null {
    if (config === null) return null;
    try {
        const { folder, files } = websiteSettings(config);
        if (folder === null) return null;
        return { folder, files: Object.values(files).filter((file) => file !== '') };
    } catch {
        return null;
    }
}

/**
 * The rows of `found` that are the hub `hub`'s (`hubFiles`), in their order; `website` is the
 * primary's website, null for any other hub, and `roots` the served folders a place is read under.
 */
export function hubOwnRows<T extends { file: string }>(
    hub: HubAt,
    listed: readonly ListedCollection[],
    website: HubWebsite | null,
    roots: readonly RootFolder[],
    found: readonly T[]
): T[] {
    const dirOf = (root: string): string | null =>
        roots.find((one) => one.key === root)?.dir ?? null;
    const files = hubFiles(hub, listed, website, dirOf);
    return found.filter((one) => one.file !== '' && files.has(foldedPath(one.file)));
}
