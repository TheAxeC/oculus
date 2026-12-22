// Layer 1, data. The folders of this machine that hold its own state or secrets: the machine's
// `~/.oculus` and the folder of secrets of every hub, its `secrets_dir`. No library file lies in
// them (server/machine/lsp/library/rules.ts), no file of them is given to the YAML language server,
// and no language server's edit changes one (server/files/fs/lsp-edit.ts and the page's plan). The
// library rules also withhold Oculus's own config folder, which the caller names, since a workspace
// folder can hold it. It is one definition for the server and the page, which each compare a file
// with it: the server marks each served root with the folders of secrets of the hubs that lie in
// it, each by its path inside the root (`withSecrets`), and the page reads the marks the
// workspaces answer gives each root. A hub lies at any depth inside a workspace folder, and a
// setting's place may name another workspace folder than the hub's own, so a root carries the
// folders of every hub that lie in it, and none when none does. A root is marked the same way with
// the notes folders, the hubs' `notes_dir` (`withNotes`), for the readers of the notes that are
// handed the served roots.

import { joinPath, pathUnder } from './paths.ts';

/** The machine's state folder inside the home folder, Oculus's own place for its state. */
const STATE_FOLDER = '.oculus';

/**
 * A served root as far as the hubs' folders in it are concerned: where it is, the folders of
 * secrets of the hubs that lie in it and their notes folders, each by its path inside the root,
 * absent until a reader marks the root.
 */
export type HubMarked = { dir: string; secrets?: string[]; notes?: string[] };

/**
 * The paths inside the root at `dir` of the folders `folders` (absolute, '' for none) that lie in
 * it, each once, in their order; the root's own folder is the empty path.
 */
function pathsIn(dir: string, folders: readonly string[]): string[] {
    const paths: string[] = [];
    for (const folder of folders) {
        const path = folder === '' ? null : pathUnder(dir, folder);
        if (path !== null && !paths.includes(path)) paths.push(path);
    }
    return paths;
}

/**
 * Each root marked with the folders of secrets of the hubs `hubs` that lie in it, `secretsOf`
 * giving a hub's folder of secrets by the hub's folder, as an absolute folder or '' for none.
 */
export function withSecrets<T extends HubMarked>(
    roots: readonly T[],
    hubs: readonly { dir: string }[],
    secretsOf: (dir: string) => string
): T[] {
    const folders = hubs.map((one) => secretsOf(one.dir));
    return roots.map((one) => ({ ...one, secrets: pathsIn(one.dir, folders) }));
}

/**
 * Each root marked with the notes folders of the hubs `hubs` that lie in it, `notesOf` giving a
 * hub's notes folder by the hub's folder, as an absolute folder or '' for none.
 */
export function withNotes<T extends HubMarked>(
    roots: readonly T[],
    hubs: readonly { dir: string }[],
    notesOf: (dir: string) => string
): T[] {
    const folders = hubs.map((one) => notesOf(one.dir));
    return roots.map((one) => ({ ...one, notes: pathsIn(one.dir, folders) }));
}

/** The notes folders a root is marked with, by their paths inside it: none for an unmarked root. */
export function notesMarks(root: HubMarked | undefined): string[] {
    return root?.notes ?? [];
}

/**
 * The state folder and the folder of secrets of each hub, written as the page writes paths: with
 * `/` and without a trailing slash. A machine with no hub served has the state folder alone, a
 * root marked with no folder of secrets adds none, and a page that has not yet been told the home
 * folder (an empty text) has the folders of secrets alone.
 */
export function privateFolders(roots: readonly HubMarked[], home: string): string[] {
    const state = home === '' ? [] : [joinPath(home, STATE_FOLDER)];
    const secrets = roots.flatMap((one) =>
        (one.secrets ?? []).map((path) => joinPath(one.dir, path))
    );
    return [...state, ...secrets];
}
