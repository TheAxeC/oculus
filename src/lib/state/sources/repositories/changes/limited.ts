// Layer 2, client state. The changes of a repository as one Repositories tab lists them. The
// `git` channel cuts each change list at its first 200 paths; when a list of the repository is
// cut, the tab reads the repository's change lists uncut (GET /api/git?status=, the server's
// server/git/commit/folder-changes.ts) and lists those, so its Changes, its counts and the paths
// its group actions send cover every change. That read is `readUncut`, the one the tab, a group's
// diff pane and a group head's Discard All each make, through the GET their caller hands it. The
// commit a commit box makes with nothing staged runs here too (`stageAndCommit`), through the
// Source Control store its caller hands it, so a test runs the order of its writes with no box
// drawn. Every other function here is pure.
//
// A tab a workbench limits to a folder (explorer/view/limit.ts) lists, for each repository, only
// the changes under that folder, written relative to the repository's top as git writes its
// paths: a rename or a copy is listed when either of its paths is under it (`changeUnder` of
// data/helpers/files/paths.ts, which the server's commit of a folder reads too). A folder that is
// the repository's top, or a repository that lies inside the folder, is no limit, and the tab
// lists every change of it. The rest of the git state (branches, history, stashes) is the
// channel's, unchanged. A Session tab under the `session` scope lists the changes of the paths the
// session edited alone (`listedGit`), and its commit with nothing staged stages those paths alone.
//
// While a read runs, the tab keeps what the last read of the same folder answered (`uncutStarted`,
// `uncutLanded`), so its lists, its counts and its group writes stay on those lists at each new
// state of the channel. Before a read of the folder has landed, and after one failed with none
// landed before it, a tab limited to the folder draws no count for a list the channel cut
// (`listedCount`), since the only count it holds is the whole repository's.

import { z } from 'zod';
import type { GitEntry, GitState } from '../../../../data/model/index.ts';
import { changeUnder, pathUnder } from '../../../../data/helpers/files/paths.ts';
import { anyNumberShape, readAs, readJson } from '../../../../data/shapes/shapes.ts';
import type { UntrackedChanges } from '../../../../data/sources/config/settings/files.ts';
import { changesUrl, cutGroups } from '../repositories.ts';
import type { ChangeGroup, CommitHow, RepositoriesStore } from '../repositories.svelte.ts';
import { t } from '../../../shared/words/text.ts';

/** The four change lists of a repository, with how many each holds. */
export type ChangeLists = Pick<
    GitState,
    'staged' | 'unstaged' | 'untracked' | 'conflicted' | 'held'
>;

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

/** Whether a repository's change lists are to be read uncut: the channel cut one of them. */
export function wantsUncut(git: GitState): boolean {
    return cutGroups(git).length > 0;
}

/**
 * The repository's git state as a tab lists it, under `folder` (the whole repository when empty),
 * from the uncut lists `uncut` when they have been read and from the channel's own until then. A
 * list the channel cut keeps the channel's count until the uncut lists come, so the warning that
 * the list is cut stays drawn; every other count is that of the list as the tab lists it.
 */
export function limitedGit(git: GitState, folder: string, uncut: ChangeLists | null): GitState {
    if (folder === '' && uncut === null) return git;
    const from = uncut ?? git;
    const under = (list: GitEntry[]): GitEntry[] =>
        folder === '' ? list : list.filter((entry) => changeUnder(folder, entry));
    const staged = under(from.staged);
    const unstaged = under(from.unstaged);
    const untracked = under(from.untracked);
    const conflicted = under(from.conflicted);
    const cut = uncut === null ? cutGroups(git) : [];
    const count = (group: string, list: GitEntry[], held: number): number =>
        cut.includes(group) ? held : list.length;
    return {
        ...git,
        staged,
        unstaged,
        untracked,
        conflicted,
        held: {
            staged: count('staged', staged, git.held.staged),
            changes: count('changed', unstaged, git.held.changes),
            untracked: count('untracked', untracked, git.held.untracked),
            merge: count('merge', conflicted, git.held.merge)
        }
    };
}

/**
 * The repository's git state as a Session tab lists it under the `session` scope: each change list
 * held to the entries whose path, or the path a rename came from, is among `paths` (the session's
 * paths, written relative to the repository's top as git writes them). Each count is that of the
 * list as it is held, but a list `git` holds cut keeps its own count, so the warning that the list
 * is cut stays drawn and the commit waits until the list is read uncut, as `limitedGit` keeps it.
 */
export function listedGit(git: GitState, paths: ReadonlySet<string>): GitState {
    const mine = (list: GitEntry[]): GitEntry[] =>
        list.filter(
            (entry) => paths.has(entry.path) || (entry.from !== undefined && paths.has(entry.from))
        );
    const staged = mine(git.staged);
    const unstaged = mine(git.unstaged);
    const untracked = mine(git.untracked);
    const conflicted = mine(git.conflicted);
    const cut = cutGroups(git);
    const count = (group: string, list: GitEntry[], held: number): number =>
        cut.includes(group) ? held : list.length;
    return {
        ...git,
        staged,
        unstaged,
        untracked,
        conflicted,
        held: {
            staged: count('staged', staged, git.held.staged),
            changes: count('changed', unstaged, git.held.changes),
            untracked: count('untracked', untracked, git.held.untracked),
            merge: count('merge', conflicted, git.held.merge)
        }
    };
}

/**
 * The count of a repository's changes a tab draws, from its state as limitedGit lists it under
 * `folder`: what its four lists held, the paths past the channel's cut included, or null while a
 * list of the folder is cut and not yet read uncut, since no list the tab holds then gives the
 * folder's count.
 */
export function listedCount(listed: GitState, folder: string): number | null {
    if (folder !== '' && wantsUncut(listed)) return null;
    const { staged, changes, untracked, merge } = listed.held;
    return staged + changes + untracked + merge;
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
        const held = how === 'hidden' ? 0 : listed.held.untracked;
        return { changed: listed.held.changes, untracked: held, paths: null };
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

/**
 * What a tab holds of one repository's uncut reads: the folder they are of, the lists the last read
 * of that folder that landed answered (null before one landed), and why the newest read failed
 * (empty when it did not).
 */
export type UncutHeld = { folder: string; lists: ChangeLists | null; failure: string };

/**
 * What a tab holds while a read of `folder` runs: what it held of the same folder, kept until the
 * read lands, so the lists and the failure drawn do not drop at each new state of the channel;
 * nothing of another folder.
 */
export function uncutStarted(held: UncutHeld | undefined, folder: string): UncutHeld {
    return held?.folder === folder ? held : { folder, lists: null, failure: '' };
}

/**
 * What a tab holds once a read of `folder` landed with `answer`: the lists it read, or for a read
 * that failed the last lists of the folder with the sentence it failed with.
 */
export function uncutLanded(
    held: UncutHeld | undefined,
    folder: string,
    answer: { lists: ChangeLists | null; failure: string }
): UncutHeld {
    if (answer.lists !== null) return { folder, lists: answer.lists, failure: '' };
    return { folder, lists: uncutStarted(held, folder).lists, failure: answer.failure };
}

/** One entry of a change list as the uncut read answers it. */
const entryShape = z.object({
    path: z.string(),
    status: z.string(),
    added: anyNumberShape.nullable(),
    deleted: anyNumberShape.nullable(),
    from: z.string().optional()
});

/** The answer of the uncut read: the four lists and their counts. */
const changesShape = z.object({
    lists: z.object({
        staged: z.array(entryShape),
        unstaged: z.array(entryShape),
        untracked: z.array(entryShape),
        conflicted: z.array(entryShape),
        held: z.object({
            staged: anyNumberShape,
            changes: anyNumberShape,
            untracked: anyNumberShape,
            merge: anyNumberShape
        })
    })
});

/** The sentence a refused read answered with. */
const errorShape = z.object({ error: z.string() });

/**
 * The change lists the uncut read answered with, or null with the sentence it failed with: the
 * server's own, or the view's when the server gave none or the answer has another shape.
 */
function changesAnswerOf(
    ok: boolean,
    body: unknown
): { lists: ChangeLists | null; failure: string } {
    const lists = ok ? (readAs(changesShape, body)?.lists ?? null) : null;
    if (lists !== null) return { lists, failure: '' };
    const said = readAs(errorShape, body)?.error;
    return { lists: null, failure: said ?? t('repositories.changes_failed') };
}

/**
 * Read the change lists of `root` under `folder` uncut, through `get`: the lists, or null with the
 * sentence the read failed with, the server's or, for a read that never answered (a fetch that
 * rejects), the view's. It never rejects.
 */
export async function readUncut(
    get: (url: string) => Promise<Response>,
    root: string,
    folder: string
): Promise<{ lists: ChangeLists | null; failure: string }> {
    try {
        const response = await get(changesUrl(root, folder));
        return changesAnswerOf(response.ok, await readJson(response));
    } catch {
        return changesAnswerOf(false, undefined);
    }
}
