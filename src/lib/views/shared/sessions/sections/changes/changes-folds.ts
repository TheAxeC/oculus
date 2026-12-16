// Layer 3, view helper of ChangesSection.svelte beside it. The rows of a session's Changes section
// as its tree walks them, the ids its group rows fold under in the tab's folds
// (views/shared/card/pane-fold.ts, under `folded`), and which of a repository's changes are the
// session's own.
//
// The section's tree holds two group rows under its head: `repository`, over the repository's
// change groups, whose rows are the ones the Repositories view walks
// (state/sources/repositories/change-tree.ts `changeGroupRows`, or with Group by Owner on
// changes/owner-rows.ts `ownerChangeRows`): `group:<group>`, `change:<group>:<path>`, in tree mode
// the folder rows `dir:<root>:<group>:<path>`, and with Group by Owner the kind and record rows
// `owner:<root>:...`; then `unchanged`, over the files the session edited that hold no change now
// (`file:<path>`), drawn only when there is one. A group row folds under an id of its own, which
// starts with `changes:` so it meets no fold of the session list (a workspace's absolute path,
// `list`, `terminals` or the empty key) and no row id of the tree: `changes:repository`,
// `changes:group:<group>` and `changes:folder:<group>:<path>`; a kind or a record row folds under
// its own id, as in the Repositories view. The `unchanged` row starts closed, so the folds hold
// `changes:unchanged:open` while it is open rather than an id while it is folded. The ids name no
// session, so a fold holds for every session the tab shows.
//
// A change is the session's when its path, or the path a rename came from, is the path of a file
// the session edited (`SessionFile.edited`: Claude's edit tools, Codex's `FileChange`, never a read
// alone), written relative to the repository's top. Both sides are real paths: git's top is, and
// the server reads the file's (`SessionFile.real`), so `/tmp` and `/private/tmp` are one folder.

import type { KeyRow } from '$lib/ui/tree/tree-keys';
import { changeGroupRows, type GroupFolds } from '$lib/state/sources/repositories/change-tree';
import { ownerChangeRows } from '$lib/state/sources/repositories/changes/owner-rows';
import { wantsUncut } from '$lib/state/sources/repositories/changes/limited';
import type { OwnerIndex } from '$lib/state/sources/repositories/changes/owners';
import { pathUnder } from '$lib/state/sources/fs';
import type { GitState, SessionFile } from '$lib/state/client/selectors.svelte';
import { rowKey } from '../session-sections';

/** The tree row of the repository the session works in, and the id it folds under. */
export const REPOSITORY_ROW = 'repository';
const REPOSITORY_FOLD = 'changes:repository';

/** The tree row of the files the session edited that hold no change now, and its open id. */
export const UNCHANGED_ROW = 'unchanged';
const UNCHANGED_OPEN = 'changes:unchanged:open';

const GROUP_ROW = 'group:';
const FOLDER_ROW = 'dir:';
const OWNER_ROW = 'owner:';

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
 * The fold id of a row of the section's tree that opens, for the repository at `root`; null for a
 * row that does not fold. A folder row's id carries the repository and the group before the path,
 * and a group's name holds no colon, so the path is the rest. A kind or a record row folds under
 * its own id.
 */
export function foldOfRow(id: string, root: string): string | null {
    if (id === REPOSITORY_ROW) return REPOSITORY_FOLD;
    if (id === UNCHANGED_ROW) return UNCHANGED_OPEN;
    if (id.startsWith(OWNER_ROW)) return id;
    if (id.startsWith(GROUP_ROW)) return groupFold(id.slice(GROUP_ROW.length));
    const prefix = `${FOLDER_ROW}${root}:`;
    if (!id.startsWith(prefix)) return null;
    const rest = id.slice(prefix.length);
    const at = rest.indexOf(':');
    if (at < 0) return null;
    return folderFold(rest.slice(0, at), rest.slice(at + 1));
}

/** The files an edit tool wrote, in the order the record gives them. */
export function editedFiles(files: readonly SessionFile[]): SessionFile[] {
    return files.filter((file) => file.edited);
}

/** The repository path of an edited file: its real path under the repository's top, else null. */
function repositoryPath(file: SessionFile, top: string): string | null {
    const path = top === '' ? null : pathUnder(top, file.real);
    return path === '' ? null : path;
}

/** The paths of the session's edited files inside the repository whose real top is `top`. */
export function sessionPaths(files: readonly SessionFile[], top: string): Set<string> {
    return new Set(files.flatMap((file) => repositoryPath(file, top) ?? []));
}

/**
 * The edited files whose path is among none of the repository's changes, in the order given: every
 * one while git has not read the repository (`git` null), and none while a list of `git` is the one
 * the channel cut and its uncut read has not landed (limited.ts `wantsUncut`), since a file whose
 * change is past the cut is missing from it.
 */
export function unchangedFiles(files: readonly SessionFile[], git: GitState | null): SessionFile[] {
    if (git === null) return [...files];
    if (wantsUncut(git)) return [];
    const changed = new Set<string>();
    for (const entry of [...git.staged, ...git.unstaged, ...git.untracked, ...git.conflicted]) {
        changed.add(entry.path);
        if (entry.from !== undefined) changed.add(entry.from);
    }
    return files.filter((file) => {
        const path = repositoryPath(file, git.top);
        return path === null || !changed.has(path);
    });
}

/** What the section's rows are made of. */
type ChangesInput = {
    /** The paths of the files with no change now, in the order they are drawn. */
    unchanged: readonly string[];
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
};

/**
 * The section's rows under its head as the keyboard reads them: the repository's group row and,
 * while it is open and readable, its change groups; then, when there is a file with no change now,
 * its group row and, while it is open, those files. The branch line, the new-branch field, the
 * commit box and the line of the files not shown are not rows, so the arrows pass them by and Tab
 * reaches the controls among them.
 */
export function changesRows(input: ChangesInput): KeyRow[] {
    const { unchanged, git, root, mode, folded, owners } = input;
    const repository = repositoryOpen(folded);
    const rows: KeyRow[] = [{ id: REPOSITORY_ROW, parent: 'head', open: repository }];
    if (repository && git !== null) {
        const folds = changesFolds(folded);
        rows.push(
            ...(owners === null
                ? changeGroupRows(git, REPOSITORY_ROW, folds, { root, mode })
                : ownerChangeRows(git, REPOSITORY_ROW, { root, mode, folds, owners }))
        );
    }
    if (unchanged.length === 0) return rows;
    const open = unchangedOpen(folded);
    rows.push({ id: UNCHANGED_ROW, parent: 'head', open });
    if (open) {
        rows.push(
            ...unchanged.map((path) => ({ id: rowKey('file', path), parent: UNCHANGED_ROW }))
        );
    }
    return rows;
}
