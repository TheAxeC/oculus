// Layer 1, data. Where any project's folder is, and its deck folder. The project card, the project
// page, the manifest form, the chat, the document route and the Present view are written for a
// `Project`, and each of them finds the project's folder here, so a hub folder and a repository are
// one piece of code. Pure: the place is made from the project alone.

import type { Project } from '../model/index.ts';
import { rootOf } from '../helpers/hub-names.ts';
import { joinPath } from '../helpers/files/paths.ts';

/**
 * Where a project's folder is: the Files root that holds it, its path in that root and its absolute
 * path. A project of a hub's folder is in the nearest workspace folder that holds it, at the path
 * the read gave it (`inFolder`), and under the hub's key at its manifest's folder when the read
 * gave none; a project outside its hub's folder is in the nearest workspace folder that holds it,
 * at its path inside that folder.
 */
export function placeOf(project: Project): { root: string; path: string; dir: string } {
    const own = project.workspaceFolder;
    if (own !== undefined) return { root: own.root, path: own.path ?? '', dir: own.dir };
    const cut = project.file.lastIndexOf('/');
    const dir = cut < 0 ? '' : project.file.slice(0, cut);
    if (project.inFolder !== undefined) {
        return { root: project.inFolder.root, path: project.inFolder.path, dir };
    }
    return { root: rootOf(project), path: project.folder, dir };
}

/**
 * The deck a project's presentation control and the Present view open: the Files root that holds
 * the project (`placeOf`) and the path there of its deck folder, `places.deckDir` under the
 * project's folder; null for a project that holds no deck. A project made from a manifest alone
 * carries no places, and its deck is read as the build wrote it, against its root.
 */
export function deckRefOf(project: Project): { root: string; path: string } | null {
    if (project.deck === undefined) return null;
    const place = placeOf(project);
    const deckDir = project.places?.deckDir;
    if (deckDir === undefined) return { root: place.root, path: project.deck };
    return { root: place.root, path: joinPath(place.path, deckDir) };
}
