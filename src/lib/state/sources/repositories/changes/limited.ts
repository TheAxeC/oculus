// Layer 2, client state. The changes of a repository as one Repositories tab lists them, from the
// `git` channel's change lists, which carry every change of the repository, so a tab's Changes,
// its counts and the paths its group actions send cover every change. The commit a commit box
// makes with nothing staged runs here too (`stageAndCommit`), through the Source Control store its
// caller hands it, so a test runs the order of its writes with no box drawn. Every other function
// here is pure.
//
// A tab a workbench limits to a folder (explorer/view/limit.ts) lists, for each repository, only
// the changes under that folder, written relative to the repository's top as git writes its
// paths: a rename or a copy is listed when either of its paths is under it (`changeUnder` of
// data/helpers/files/paths.ts, which the server's commit of a folder reads too). A folder that is
// the repository's top, or a repository that lies inside the folder, is no limit, and the tab
// lists every change of it. The rest of the git state (branches, history, stashes) is the
// channel's, unchanged. A Session tab under the `session` scope lists the changes of the paths the
// session edited alone (`listedGit`), and its commit with nothing staged stages those paths alone.

import type { GitEntry, GitState } from '../../../../data/model/index.ts';
import { changeUnder, pathUnder } from '../../../../data/helpers/files/paths.ts';
import type { UntrackedChanges } from '../../../../data/sources/config/settings/files.ts';
import type { ChangeGroup, CommitHow, RepositoriesStore } from '../repositories.svelte.ts';

/** The four change lists of a repository. */
export type ChangeLists = Pick<GitState, 'staged' | 'unstaged' | 'untracked' | 'conflicted'>;

/**
 * The folder of a repository a tab limited to the folder `dir` (an absolute real path, or null for
 * a tab limited to none) lists the changes of: the folder relative to the repository's top `top`,
 * as git writes its paths, or the empty folder, which is the whole repository, when the folder is
 * the top, lies outside it, or the tab is limited to none.
 */
export function repositoryFolder(top: string, dir: string | null): string {
    if (dir === null || top === '') return '';
    return pathUnder(top, dir) ?? '';
}

/** The state `git` with each change list held to the entries `keep` answers true for. */
function keptGit(git: GitState, keep: (entry: GitEntry) => boolean): GitState {
    return {
        ...git,
        staged: git.staged.filter(keep),
        unstaged: git.unstaged.filter(keep),
        untracked: git.untracked.filter(keep),
        conflicted: git.conflicted.filter(keep)
    };
}

/**
 * The repository's git state as a tab lists it, under `folder` (the whole repository when empty):
 * each change list held to the entries under the folder, a rename or a copy when either of its
 * paths is.
 */
export function limitedGit(git: GitState, folder: string): GitState {
    if (folder === '') return git;
    return keptGit(git, (entry) => changeUnder(folder, entry));
}

/**
 * The repository's git state as a Session tab lists it under the `session` scope: each change list
 * held to the entries whose path, or the path a rename came from, is among `paths` (the session's
 * paths, written relative to the repository's top as git writes them).
 */
export function listedGit(git: GitState, paths: ReadonlySet<string>): GitState {
    return keptGit(
        git,
        (entry) => paths.has(entry.path) || (entry.from !== undefined && paths.has(entry.from))
    );
}

/** The count of a repository's changes a tab draws: what its four lists hold, summed. */
export function listedCount(listed: ChangeLists): number {
    const { staged, unstaged, untracked, conflicted } = listed;
    return staged.length + unstaged.length + untracked.length + conflicted.length;
}

/**
 * Every path a list's entries name: each entry's path and, for a rename or a copy, the path it
 * came from, so a group write over a renamed file takes both of its sides.
 */
export function entryPaths(entries: readonly GitEntry[]): string[] {
    return entries.flatMap((entry) =>
        entry.from === undefined ? [entry.path] : [entry.path, entry.from]
    );
}

/**
 * What a commit with nothing staged stages: how many changed and untracked entries, and in a tab
 * limited to a folder or to a session's paths the paths of each, null in a tab limited to none.
 */
export type CommitStage = {
    changed: number;
    untracked: number;
    paths: { changed: string[]; untracked: string[] } | null;
};

/**
 * What a commit with nothing staged stages, read once from the state the tab lists before its
 * first write: how many changed and untracked entries the confirm counts, and in a tab limited to
 * a folder or to a session's paths (`limited`) the paths of those same entries, which the stage
 * sends. A tab limited to none stages each whole group, and carries no paths. Under
 * `git.untracked_changes` hidden (`how`) the commit stages and counts the changed entries alone,
 * as the groups list no untracked one.
 */
export function commitStage(
    listed: GitState,
    limited: boolean,
    how: UntrackedChanges | null
): CommitStage {
    const untracked = how === 'hidden' ? [] : listed.untracked;
    if (!limited) {
        return { changed: listed.unstaged.length, untracked: untracked.length, paths: null };
    }
    return {
        changed: listed.unstaged.length,
        untracked: untracked.length,
        paths: { changed: entryPaths(listed.unstaged), untracked: entryPaths(untracked) }
    };
}

/**
 * The commit a commit box makes with nothing staged, of the stage `stage` its confirm counted: the
 * changed entries and then the untracked ones staged, each group whole through the store's Stage
 * All or, in a tab limited to `folder`, its listed paths, or in a Session tab under "Only this
 * session" (`listed`, the session's paths) the paths of the group the stage counted, and once
 * every stage took the commit with the root's message as it is then, of the folder or of the
 * session's paths in such a tab. A stage that fails commits nothing, and what an earlier stage
 * took stays staged. Answers whether the commit went.
 */
export async function stageAndCommit(
    repositories: Pick<
        RepositoriesStore,
        'stageAll' | 'stageListed' | 'stagePaths' | 'commit' | 'commitFolder' | 'commitListed'
    > &
        Pick<RepositoriesStore, 'message'>,
    at: { root: string; folder: string; listed?: readonly string[] },
    how: CommitHow,
    stage: CommitStage
): Promise<boolean> {
    const { root, folder, listed } = at;
    const group = (name: ChangeGroup, paths: string[] | undefined): Promise<boolean> => {
        if (paths === undefined) return repositories.stageAll(root, name);
        if (listed !== undefined) return repositories.stagePaths(root, paths);
        return repositories.stageListed(root, name, folder, paths);
    };
    if (stage.changed > 0 && !(await group('changed', stage.paths?.changed))) return false;
    if (stage.untracked > 0 && !(await group('untracked', stage.paths?.untracked))) return false;
    const message = repositories.message(root);
    if (listed !== undefined) return repositories.commitListed(root, listed, how, message);
    if (folder === '') return repositories.commit(root, how, message);
    return repositories.commitFolder(root, folder, how, message);
}
