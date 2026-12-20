// Layer 2, server. The machine's own files in an open workspace: the `.oculus/local.yml` of every
// hub among its folders. A path is one of them when the device and inode of what it leads to are
// those of one of the files, so any spelling of the path, a link included, names it, and a hub's
// `.oculus` folder listed as a workspace folder of its own does not make the file another one. The
// modules that ask here are the source tab's key check on a save or create (`source.ts`), the
// bytes a save writes (`source-bytes.ts`), the `lsp-edit` operation's check of a `local.yml` it
// would write (`fs/lsp-edit.ts`), an app's reach (`apps/reach/private.ts`), an app's language
// server (`lsp/relay/relay-apps.ts`) and the place of a Settings write
// (`edit/writes/config/config-place.ts`), which leaves the file to one Settings write: the user's
// key `self` of the primary's, which `writeSelf` (`edit/writes/config/config-key.ts`) writes.

import { statSync } from 'node:fs';
import { join } from 'node:path';
import { LOCAL_NAME } from '../../../data/sources/config.ts';
import { ROOT_FOLDER } from '../../../data/helpers/hub-names.ts';

/**
 * The folders of a workspace as the machine's files need them: where they are and the folders of
 * the hubs that lie in each, by their paths inside it (workspace/open.ts marks them).
 */
export type MachineRoots = readonly { dir: string; hubs?: readonly string[] }[];

/** The device and inode of what is at a path, a link followed, or null when nothing is there. */
function identityOf(path: string): string | null {
    try {
        const info = statSync(path, { bigint: true });
        return `${info.dev}:${info.ino}`;
    } catch {
        return null;
    }
}

/**
 * The paths of the machine's files: the `.oculus/local.yml` of each hub in the folders, in the
 * folders' order, each once. This is the one list the checks of this module and its callers read.
 */
export function machineFilesOf(roots: MachineRoots): string[] {
    const files = roots.flatMap((one) =>
        (one.hubs ?? []).map((path) => join(one.dir, ...splitPath(path), ROOT_FOLDER, LOCAL_NAME))
    );
    return [...new Set(files)];
}

/** The segments of a path inside a folder, none for the folder itself. */
function splitPath(path: string): string[] {
    return path.split('/').filter((one) => one !== '');
}

/** The identities of the machine's files that are there. */
function machineIdentities(roots: MachineRoots): Set<string> {
    const found = new Set<string>();
    for (const path of machineFilesOf(roots)) {
        const id = identityOf(path);
        if (id !== null) found.add(id);
    }
    return found;
}

/** Whether a path leads to one of the machine's files. */
export function isMachineFile(path: string, roots: MachineRoots): boolean {
    const id = identityOf(path);
    return id !== null && machineIdentities(roots).has(id);
}

/**
 * Whether a path is where one of the machine's files is or would be: the file itself, or a path
 * with nothing at it that is spelled as one of them, which a write would create.
 */
export function namesMachineFile(path: string, roots: MachineRoots): boolean {
    return isMachineFile(path, roots) || machineFilesOf(roots).includes(path);
}
