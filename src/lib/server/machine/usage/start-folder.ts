// Layer 2, server. The folder a usage check starts Claude in: the primary hub's or, in a workspace
// without one, a folder of the workspace the account trusts, since Claude asks a question first in
// a folder it does not trust. Trust is read by Claude's own rule, from the records of the account's
// file (transcripts/account-file.ts): inside a repository the record of the repository's top folder
// counts, and a record above the repository never does; elsewhere a record of any folder above
// counts. A folder counts as it is written and with its links resolved.

import { homedir } from 'node:os';
import { basename, dirname, isAbsolute, resolve } from 'node:path';
import { gitFolderOf } from '../../../data/sources/origin.ts';
import { isFolder, realPath } from '../../core/paths.ts';
import { repositoryTopOf } from '../../files/roots.ts';
import { trustedFolders } from '../../transcripts/account-file.ts';

/** What is read of the open workspace: the primary hub's folder and the workspace's folders. */
export type StartWorkspace = {
    primaryDir: string | null;
    folders: readonly { dir: string }[];
};

/** Where a check starts, and whether the account trusts the folder. */
export type StartPlace = { folder: string; trusted: boolean };

/** A path with its links resolved, or as it is when it is not there. */
function resolved(path: string): string {
    return realPath(path, true) ?? path;
}

/**
 * The folder whose record a repository is trusted by, from its top folder: the main checkout's for
 * a linked worktree, whose git folder is the main checkout's `.git`, else the top itself.
 */
function recordedTop(top: string): string {
    const git = gitFolderOf(top);
    const linked = git !== null && !git.main && basename(git.real) === '.git';
    return linked ? resolved(dirname(git.real)) : top;
}

/** The folders above one, the nearest first. */
function above(folder: string): string[] {
    const parent = dirname(folder);
    return parent === folder ? [] : [parent, ...above(parent)];
}

/** Whether an account that recorded `trusted` trusts a folder. */
function trusts(folder: string, trusted: ReadonlySet<string>): boolean {
    const written = resolve(folder);
    const real = resolved(written);
    if (trusted.has(written) || trusted.has(real)) return true;
    const top = repositoryTopOf(real);
    if (top !== null) return trusted.has(recordedTop(top));
    return [...above(written), ...above(real)].some((one) => trusted.has(one));
}

/**
 * The folder a check of an account starts in: the primary hub's while one is open, else the first
 * folder of the workspace that is there and that the account trusts, else the first that is there,
 * else the home folder.
 */
export function startPlace(account: string, workspace: StartWorkspace): StartPlace {
    const recorded = trustedFolders(account).filter(isAbsolute);
    const trusted = new Set([...recorded, ...recorded.map(resolved)]);
    const { primaryDir, folders } = workspace;
    const there =
        primaryDir === null ? folders.map((one) => one.dir).filter(isFolder) : [primaryDir];
    const first = there.find((one) => trusts(one, trusted));
    return { folder: first ?? there.at(0) ?? homedir(), trusted: first !== undefined };
}
