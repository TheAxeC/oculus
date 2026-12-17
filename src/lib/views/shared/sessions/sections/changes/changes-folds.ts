// Layer 3, view helper of ChangesSection.svelte beside it. The rows of a session's Changes section
// as its tree walks them, the ids its group rows fold under in the tab's folds
// (views/shared/card/pane-fold.ts, under `folded`), and which of a repository's changes are the
// session's own.
//
// The section's tree holds two group rows under its head: `repository`, the repository's own row,
// over the repository's change groups, whose rows are the ones the Repositories view walks
// (state/sources/repositories/change-tree.ts `changeGroupRows`, or with Group by Owner on
// changes/owner-rows.ts `ownerChangeRows`): `group:<group>`, `change:<group>:<path>`, in tree mode
// the folder rows `dir:<root>:<group>:<path>`, and with Group by Owner the kind and record rows
// `owner:<root>:...`; then the heads of the five sections of the repository's body, `graph`,
// `stashes`, `tags`, `branches` and `worktrees`, with their rows (change-tree.ts `sectionKeyRows`);
// then `unchanged`, over the files the session edited that hold no change now (`file:<path>`),
// drawn while there is one or a file the section lists nowhere. A group row folds under an id of
// its own, which starts with `changes:` so it meets no fold of the session list (a workspace's
// absolute path, `list`, `terminals`, `tasks:open` or the empty key) and no row id of the tree:
// `changes:repository`, `changes:group:<group>` and `changes:folder:<group>:<path>`; a kind or a
// record row folds under its own id, as in the Repositories view. The `unchanged` row and the five
// sections start closed, so the folds hold `changes:unchanged:open` and
// `changes:section:<section>:open` while they are open rather than an id while they are folded, and
// a folder of the files of the Graph's open commit, which starts open, folds under `changes:`
// before its own id (`dir:<root>:commit-<place>-<hash>:<path>`). The ids name no session, so a fold
// holds for every session the tab shows.
//
// A change is the session's when its path, or the path a rename came from, is the path of a file
// the session or one of its agents edited (`SessionFile.edited`: Claude's edit tools, Codex's
// `FileChange`, never a read alone), written relative to the repository's top. Both sides are real
// paths: git's top is, and the server reads the file's (`SessionFile.real`), so `/tmp` and
// `/private/tmp` are one folder, and a file the session and an agent reach by two paths is one. A
// Claude agent's files are those its record's agent lists (`SessionAgent.files`, the server's read
// of its transcript), a Codex agent's those of its own session record (../session-sections.ts
// `codexAgentRecord`); an agent's file counts only inside the repository's top and outside every
// linked worktree of it, so a builder's worktree is none of the session's, and an agent's file the
// server found gone from the disk (`SessionFile.gone`) counts only while it has a change.

import type { KeyRow } from '$lib/ui/tree/tree-keys';
import {
    changeGroupRows,
    sectionKeyRows,
    withoutClosedCommits,
    type GroupFolds
} from '$lib/state/sources/repositories/change-tree';
import { ownerChangeRows } from '$lib/state/sources/repositories/changes/owner-rows';
import { wantsUncut } from '$lib/state/sources/repositories/changes/limited';
import type { OwnerIndex } from '$lib/state/sources/repositories/changes/owners';
import { pathUnder } from '$lib/state/sources/fs';
import {
    newestFiles,
    type GitState,
    type GroupedSession,
    type SessionFile
} from '$lib/state/client/selectors.svelte';
import { t } from '$lib/state/shared/words/text';
import { codexAgentRecord, rowKey } from '../session-sections';

/** The tree row of the repository the session works in, and the id it folds under. */
export const REPOSITORY_ROW = 'repository';
const REPOSITORY_FOLD = 'changes:repository';

/** The tree row of the files the session edited that hold no change now, and its open id. */
export const UNCHANGED_ROW = 'unchanged';
const UNCHANGED_OPEN = 'changes:unchanged:open';

const GROUP_ROW = 'group:';
const FOLDER_ROW = 'dir:';
const OWNER_ROW = 'owner:';

/** The sections of the repository's body under the repository row, each closed at first. */
const SECTIONS = ['graph', 'stashes', 'tags', 'branches', 'worktrees'];
/** What the fold of a folder of the Graph's open commit carries before the folder's own id. */
const COMMIT_FOLDER_FOLD = 'changes:';

function sectionOpenFold(section: string): string {
    return `changes:section:${section}:open`;
}

/** Whether a row id is a folder of the files of a Graph commit (change-tree.ts `folderId`). */
function commitFolder(id: string, root: string): boolean {
    return id.startsWith(`${FOLDER_ROW}${root}:commit-`);
}

function groupFold(group: string): string {
    return `changes:group:${group}`;
}

function folderFold(group: string, path: string): string {
    return `changes:folder:${group}:${path}`;
}

/** The folds of the section's change groups, by their own ids in the tab's folds. */
export function changesFolds(folded: (id: string) => boolean): GroupFolds {
    return { group: groupFold, folder: folderFold, folded };
}

/** Whether the group row over the repository is open. */
export function repositoryOpen(folded: (id: string) => boolean): boolean {
    return !folded(REPOSITORY_FOLD);
}

/** Whether the group row over the files with no change now is open; it starts closed. */
export function unchangedOpen(folded: (id: string) => boolean): boolean {
    return folded(UNCHANGED_OPEN);
}

/**
 * The ids the five sections of the repository's body read as closed, the list the Repositories
 * view keeps (views/shared/changes/pane/RepoSections.svelte `collapsed`): each section the tab's
 * `folded` holds no open id for, and each folder of the Graph's open commit it holds folded.
 */
export function sectionsCollapsed(folded: readonly string[]): string[] {
    const closed = SECTIONS.filter((section) => !folded.includes(sectionOpenFold(section)));
    return [...closed, ...folderIds(folded)];
}

/** Whether a fold of the tab is that of a folder of the Graph's open commit. */
function isFolderFold(id: string): boolean {
    return id.startsWith(`${COMMIT_FOLDER_FOLD}${FOLDER_ROW}`);
}

/** The folder ids the tab's folds hold folded for the Graph's commits. */
function folderIds(folded: readonly string[]): string[] {
    return folded.filter(isFolderFold).map((id) => id.slice(COMMIT_FOLDER_FOLD.length));
}

/**
 * The fold a toggle of the body's sections flips in the tab's folds, for the id it names: a
 * section's head, or a folder of the Graph's open commit.
 */
export function sectionFold(id: string): string {
    return SECTIONS.includes(id) ? sectionOpenFold(id) : `${COMMIT_FOLDER_FOLD}${id}`;
}

/**
 * The tab's folds once the Graph opens the commit `hash` of the repository at `root`: without the
 * folds of the folders of every other commit of it, as the Repositories view drops them
 * (state/sources/repositories/change-tree.ts `withoutClosedCommits`), since no other commit's
 * files are drawn.
 */
export function foldsForCommit(folded: readonly string[], root: string, hash: string): string[] {
    const kept = new Set(withoutClosedCommits(folderIds(folded), root, hash));
    return folded.filter(
        (id) => !isFolderFold(id) || kept.has(id.slice(COMMIT_FOLDER_FOLD.length))
    );
}

/**
 * The fold id of a row of the section's tree that opens, for the repository at `root`; null for a
 * row that does not fold. A folder row's id carries the repository and the group before the path,
 * and a group's name holds no colon, so the path is the rest. A kind or a record row folds under
 * its own id, and a section's head and a folder of the Graph's open commit under `sectionFold`'s.
 */
export function foldOfRow(id: string, root: string): string | null {
    if (id === REPOSITORY_ROW) return REPOSITORY_FOLD;
    if (id === UNCHANGED_ROW) return UNCHANGED_OPEN;
    if (id.startsWith(OWNER_ROW)) return id;
    if (id.startsWith(GROUP_ROW)) return groupFold(id.slice(GROUP_ROW.length));
    if (SECTIONS.includes(id) || commitFolder(id, root)) return sectionFold(id);
    const prefix = `${FOLDER_ROW}${root}:`;
    if (!id.startsWith(prefix)) return null;
    const rest = id.slice(prefix.length);
    const at = rest.indexOf(':');
    if (at < 0) return null;
    return folderFold(rest.slice(0, at), rest.slice(at + 1));
}

/** The files an edit tool wrote, in the order the record gives them. */
function editedFiles(files: readonly SessionFile[]): SessionFile[] {
    return files.filter((file) => file.edited);
}

/** The repository path of an edited file: its real path under the repository's top, else null. */
function repositoryPath(file: SessionFile, top: string): string | null {
    const path = top === '' ? null : pathUnder(top, file.real);
    return path === '' ? null : path;
}

/**
 * An agent as the section counts its edits: the name a row says it by, the files it edited and
 * how many more the server's cap left out of them (`left`).
 */
type AgentEdits = { name: string; files: readonly SessionFile[]; left: number };

/**
 * The agents of a session in the order they started, each named by its description, else its
 * type, else the generic word, with the files it edited and the count the cap left out: a Claude
 * agent's from its record, a Codex agent's from its own session record, none where `recordOf`
 * holds no such record.
 */
export function agentEdits(
    record: GroupedSession,
    recordOf: (id: string) => GroupedSession | null
): AgentEdits[] {
    // A record lists its agents the newest first, each entered where its call was made, so the
    // list reversed is the order they started in.
    return [...record.agents].reverse().map((agent) => {
        const name = agent.description || agent.subagentType || t('sessions.ag_type');
        if (record.tool !== 'codex') {
            return { name, files: agent.files ?? [], left: agent.filesLeftOut ?? 0 };
        }
        const own = codexAgentRecord(record, agent, recordOf);
        return { name, files: own?.files ?? [], left: own?.filesLeftOut ?? 0 };
    });
}

/**
 * The files the session and its agents edited, each once by its real path, the newest first and
 * at most MAX_SESSION_FILES of them (selectors `newestFiles`, the cap the server holds a session's
 * files to), the older ones the cap leaves out (`past`), how many more the server's caps left
 * out of the records (`left`, the session's own and its agents'), and the names of the agents that
 * edited each, by the file's real path, in the order the agents started.
 */
type SessionEdits = {
    files: SessionFile[];
    past: SessionFile[];
    left: number;
    agents: ReadonlyMap<string, readonly string[]>;
};

/** The path a file is one file by: its real path, else the path the record names. */
function realOf(file: SessionFile): string {
    return file.real === '' ? file.path : file.real;
}

/**
 * Whether an agent's file is the repository's: under its top, under no linked worktree of it and
 * not in the folder that holds the worktrees oculus makes (`worktreesDir`), where a removed
 * worktree's files were.
 */
function inRepository(file: SessionFile, git: GitState): boolean {
    const real = realOf(file);
    const path = pathUnder(git.top, real);
    if (path === null || path === '') return false;
    if (git.worktreesDir !== '' && pathUnder(git.worktreesDir, path) !== null) return false;
    return git.worktrees.every((tree) => tree.main || pathUnder(tree.path, real) === null);
}

/**
 * The files the session edited and those its agents edited in the repository `git` is the state
 * of, one entry per real path: the first path met, the counts added and the tool and the time of
 * the latest touch. An agent's file counts only once git has read the repository, since until then
 * no file can be told to be in it, and so does the count of an agent's files the cap left out.
 * `own` is the session's record, its files and the count of its edited files the cap left out.
 */
export function sessionEdits(
    own: Pick<GroupedSession, 'files' | 'filesLeftOut'>,
    agents: readonly AgentEdits[],
    git: GitState | null
): SessionEdits {
    const files = new Map<string, SessionFile>();
    const names = new Map<string, string[]>();
    let left = own.filesLeftOut;
    const take = (file: SessionFile): string => {
        const key = realOf(file);
        const held = files.get(key);
        if (held === undefined) files.set(key, { ...file });
        else {
            held.count += file.count;
            if ((file.last ?? '') > (held.last ?? '')) {
                held.last = file.last;
                held.tool = file.tool;
            }
        }
        return key;
    };
    // The session's own files are listed as they always were, whether or not they are on the disk.
    for (const file of editedFiles(own.files)) take({ ...file, gone: false });
    if (git !== null) {
        for (const agent of agents) {
            left += agent.left;
            const counted = new Set<string>();
            for (const file of editedFiles(agent.files)) {
                if (!inRepository(file, git)) continue;
                const key = take(file);
                if (counted.has(key)) continue;
                counted.add(key);
                names.set(key, [...(names.get(key) ?? []), agent.name]);
            }
        }
    }
    const all = [...files.values()];
    const kept = newestFiles(all);
    const held = new Set(kept);
    return { files: kept, past: all.filter((file) => !held.has(file)), left, agents: names };
}

/**
 * The names of the agents that edited each file of the repository whose real top is `top`, by the
 * file's path relative to it, whichever scope the groups list.
 */
export function agentsByPath(edits: SessionEdits, top: string): Map<string, readonly string[]> {
    const byPath = new Map<string, readonly string[]>();
    for (const [real, names] of edits.agents) {
        const path = top === '' ? null : pathUnder(top, real);
        if (path !== null && path !== '') byPath.set(path, names);
    }
    return byPath;
}

/** The paths of the session's edited files inside the repository whose real top is `top`. */
export function sessionPaths(files: readonly SessionFile[], top: string): Set<string> {
    return new Set(files.flatMap((file) => repositoryPath(file, top) ?? []));
}

/**
 * The edited files whose path is among none of the repository's changes, in the order given: every
 * one while git has not read the repository (`git` null), and none while a list of `git` is the one
 * the channel cut and its uncut read has not landed (limited.ts `wantsUncut`), since a file whose
 * change is past the cut is missing from it. An agent's file that was not on the disk (`gone`) is
 * never one of them: it is the session's only while git holds a change of it.
 */
export function unchangedFiles(files: readonly SessionFile[], git: GitState | null): SessionFile[] {
    const there = files.filter((file) => file.gone !== true);
    if (git === null) return there;
    if (wantsUncut(git)) return [];
    const changed = new Set<string>();
    for (const entry of [...git.staged, ...git.unstaged, ...git.untracked, ...git.conflicted]) {
        changed.add(entry.path);
        if (entry.from !== undefined) changed.add(entry.from);
    }
    return there.filter((file) => {
        const path = repositoryPath(file, git.top);
        return path === null || !changed.has(path);
    });
}

/** What the section's rows are made of. */
type ChangesInput = {
    /** The paths of the files with no change now, in the order they are drawn. */
    unchanged: readonly string[];
    /** How many edited files the section lists nowhere, counted on a line of that group. */
    notListed: number;
    /**
     * The repository's state while git has read it, as the change groups show it under
     * `git.untracked_changes` (state/sources/repositories/changes/untracked.ts) and the scope, else
     * null.
     */
    git: GitState | null;
    root: string;
    mode: 'list' | 'tree';
    folded: (id: string) => boolean;
    /** The repository's records while Group by Owner is on, else null. */
    owners: OwnerIndex | null;
    /** The ids the five sections of the body read as closed (`sectionsCollapsed`). */
    collapsed: readonly string[];
    /** The rows the Graph draws, each under the section or under the commit whose file it is. */
    graph: readonly KeyRow[];
};

/**
 * The section's rows under its head as the keyboard reads them: the repository's row and, while it
 * is open and readable, its change groups and the heads of the five sections of its body with the
 * rows of each one open; then, when there is a file with no change now or a file listed nowhere,
 * its group row and, while it is open, those files. The row of commands, the commit box, the lines
 * of a failed fetch, of a rebase or a merge, of the files not shown and of the files not listed are
 * not rows, so the arrows pass them by and Tab reaches the controls among them.
 */
export function changesRows(input: ChangesInput): KeyRow[] {
    const { unchanged, notListed, git, root, mode, folded, owners, collapsed, graph } = input;
    const repository = repositoryOpen(folded);
    const rows: KeyRow[] = [{ id: REPOSITORY_ROW, parent: 'head', open: repository }];
    if (repository && git !== null) {
        const folds = changesFolds(folded);
        rows.push(
            ...(owners === null
                ? changeGroupRows(git, REPOSITORY_ROW, folds, { root, mode })
                : ownerChangeRows(git, REPOSITORY_ROW, { root, mode, folds, owners })),
            ...sectionKeyRows(git, collapsed, graph, REPOSITORY_ROW)
        );
    }
    if (unchanged.length === 0 && notListed === 0) return rows;
    const open = unchangedOpen(folded);
    rows.push({ id: UNCHANGED_ROW, parent: 'head', open });
    if (open) {
        rows.push(
            ...unchanged.map((path) => ({ id: rowKey('file', path), parent: UNCHANGED_ROW }))
        );
    }
    return rows;
}
