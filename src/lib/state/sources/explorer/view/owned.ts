// Layer 2, client state, pure. The records of the workspace by their own folders, which the Files
// view reads twice. Show What Points Here draws the folders the records are read from, each by its
// workspace folder and its path there, with the words drawn muted beside it, the name of the
// record's collection, or "Project" for a project; a folder only another record's field names (a
// `link:`, a `paths:` entry) is none of them, since a record points at the folder it is read from
// and no other. Attach Folder to Entry... offers the entries that have no folder of their own, and
// Detach Folder moves the record whose own folder a folder is (`folderOwnerAt`).

import type { Collection, Project } from '../../../../data/model/index.ts';
import { HUBS_REGISTRY, bareId, rootOf } from '../../../../data/helpers/hub-names.ts';
import { placeOf } from '../../../../data/snapshot/place.ts';
import { treeKey } from './place.ts';

/** How the owned folders are named: a collection by its key, and the words of a project. */
export type OwnedWords = { collection: (key: string) => string; project: string };

/**
 * The words of each folder a record is read from, by the folder's tree key: the collections' own
 * folders first, then the projects' that are read from a folder of their own (a project that is a
 * row of the projects file has none).
 */
export function ownedFolders(
    collections: readonly Collection[],
    projects: readonly Project[],
    words: OwnedWords
): Map<string, string> {
    const owned = new Map<string, string>();
    for (const collection of collections) {
        const named = words.collection(bareId(collection));
        for (const entry of collection.entries) {
            const folder = entry.folder;
            if (folder === undefined) continue;
            owned.set(treeKey(folder.root ?? rootOf(entry), folder.path), named);
        }
    }
    for (const project of projects) {
        if (project.folder === '' && project.workspaceFolder === undefined) continue;
        const { root, path } = placeOf(project);
        owned.set(treeKey(root, path), words.project);
    }
    return owned;
}

/** One entry Attach Folder to Entry... offers, under the name of its collection. */
export type Attachable = { collection: string; id: string; title: string; group: string };

/**
 * The entries Attach Folder to Entry... offers, each collection's after the one before in the
 * order given: every entry with no folder of its own of a collection that has a primary key and
 * that `kept` keeps (a feed's file is written by its feed and is left out), then every project
 * that is a row of the projects file, under the key its hub lists that file by (`projectsKey`).
 */
export function attachables(
    collections: readonly Collection[],
    projects: readonly Project[],
    kept: (collection: Collection) => boolean,
    words: OwnedWords & { projects: string; projectsKey: (hub: string) => string }
): Attachable[] {
    const offered: Attachable[] = [];
    for (const collection of collections) {
        if (collection.primary_key === undefined || !kept(collection)) continue;
        const key = bareId(collection);
        const group = words.collection(key);
        for (const entry of collection.entries) {
            if (entry.folder !== undefined) continue;
            offered.push({ collection: key, id: entry.id, title: entry.title || entry.id, group });
        }
    }
    for (const project of projects) {
        if (project.folder !== '' || project.workspaceFolder !== undefined) continue;
        offered.push({
            collection: words.projectsKey(rootOf(project)),
            id: project.id,
            title: project.title || project.id,
            group: words.projects
        });
    }
    return offered;
}

/** The record whose own folder a folder is: what Detach Folder moves, and the folder's words. */
export type FolderOwner = {
    collection: string;
    id: string;
    title: string;
    hub: string;
    folder: string;
};

/**
 * The record whose own folder is the folder `path` of the workspace folder `root`, or null for a
 * folder that is no record's: an entry of a collection read from that folder, or a project whose
 * folder it is, under the key its hub lists the projects file by (`projectsKey`). A hub's record is
 * always its folder and is moved by no Detach Folder, so its folder is no record's here.
 */
export function folderOwnerAt(
    collections: readonly Collection[],
    projects: readonly Project[],
    root: string,
    path: string,
    projectsKey: (hub: string) => string
): FolderOwner | null {
    const here = treeKey(root, path);
    for (const collection of collections) {
        if (collection.registry === HUBS_REGISTRY) continue;
        for (const entry of collection.entries) {
            const folder = entry.folder;
            if (
                folder === undefined ||
                treeKey(folder.root ?? rootOf(entry), folder.path) !== here
            ) {
                continue;
            }
            const hub = rootOf(entry);
            const title = entry.title || entry.id;
            return {
                collection: bareId(collection),
                id: entry.id,
                title,
                hub,
                folder: folder.path
            };
        }
    }
    for (const project of projects) {
        if (project.folder === '' && project.workspaceFolder === undefined) continue;
        const place = placeOf(project);
        if (treeKey(place.root, place.path) !== here) continue;
        const hub = rootOf(project);
        const title = project.title || project.id;
        return { collection: projectsKey(hub), id: project.id, title, hub, folder: project.folder };
    }
    return null;
}
