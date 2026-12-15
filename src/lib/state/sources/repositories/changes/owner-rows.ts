// Layer 2, client state, pure. The rows one change group draws, in the order drawn, and the same
// rows as the keyboard walks them. Without Group by Owner they are the group's files in list mode,
// or its folders and files in tree mode (change-tree.ts beside this folder), as `changeGroupRows`
// of change-tree.ts lists them. With it, a staged, changed or untracked group draws a row per kind
// of record (owners.ts), under it a row per project or entry that owns a change, and under each
// such row its files in the current List or Tree mode; then, directly under the kind with no record
// row, the kind's loose files: under the repository's own kind the paths no record holds, and under
// a collection's kind its data file or a feed's file. Merge Changes stays a plain list.
//
// A row's id in the tree is what the keyboard and the selection know it by, and its fold is the id
// it opens and closes under in the caller's folds. A file row is `change:<group>:<path>` and a
// folder row of a group `folderId` of change-tree.ts, folding under `folds.folder`. A kind row is
// `owner:<root>:<group>:<kind>` and a record row `owner:<root>:<group>:<kind>:<record>`, both as
// the tree id and in the closed list, so neither ever equals a group's or a folder's id and the
// rows of two repositories fold apart; a folder of the tree mode under a kind or a record is that
// row's id, `:dir:` and its path, so the same folder under two records folds apart. A kind and a
// record row carry the paths under them, which their controls act on, as a folder row's do. The
// ids of the kind, record and folder rows a repository's changes make (`ownerFoldIds`) are what
// change-tree.ts's `prunedCollapsed` keeps of that repository's `owner:` ids in the closed list.

import type { GitEntry, GitState } from '../../../../data/model/index.ts';
import {
    changeGroups,
    changeTree,
    folderId,
    folderPathsOf,
    leafOf,
    TREE_GROUPS,
    visibleRows,
    type GroupFolds,
    type KeyRow,
    type TreeRow
} from '../change-tree.ts';
import { entryPaths, wantsUncut } from './limited.ts';
import { groupByOwner, type OwnerIndex } from './owners.ts';

/**
 * One row a group draws: the row of change-tree.ts it is (a folder row stands for a kind, a record
 * and a folder), its id in the tree, the id it folds under, whether it is open, and for a kind or
 * a record its count, the hub name a record of another hub carries and the full title a project
 * row shows on hover where its name is its short handle (owners.ts `full`).
 */
type GroupRow = {
    id: string;
    fold: string;
    row: TreeRow<GitEntry>;
    open: boolean;
    owner?: { count: number; detail: string; full: string };
};

/** How a group's rows are laid out: the repository, the mode, the folds and the owners, if on. */
type GroupLayout = {
    root: string;
    mode: 'list' | 'tree';
    folds: GroupFolds;
    /** The repository's owners while Group by Owner is on; null draws no owner row. */
    owners: OwnerIndex | null;
};

/** The id of a kind row of a group of the repository `root`, in the tree and in the closed list. */
function ownerKindId(root: string, group: string, kind: string): string {
    return `owner:${root}:${group}:${kind}`;
}

/** The id of a record row of a group of the repository `root`, in the tree and the closed list. */
function ownerRecordId(root: string, group: string, kind: string, record: string): string {
    return `${ownerKindId(root, group, kind)}:${record}`;
}

/** The ids of the folders of the tree mode under the owner row `id`, over its entries. */
function foldersUnder(id: string, entries: readonly GitEntry[]): string[] {
    return folderPathsOf(changeTree(entries)).map((path) => underOwner(id).id(path));
}

/**
 * The ids of every kind, record and folder row the staged, changed and untracked groups of the
 * repository `root` draw under the owners `owners`, every row open and in tree mode: what the
 * closed list keeps of the repository's `owner:` ids. Undefined, which keeps every such id, while
 * the records are not read (`owners` null) or a list of `git` is cut and not yet read uncut, since
 * a record whose paths lie past the cut owns changes the lists do not show.
 */
export function ownerFoldIds(
    root: string,
    git: GitState,
    owners: OwnerIndex | null
): Set<string> | undefined {
    if (owners === null || wantsUncut(git)) return undefined;
    const ids = new Set<string>();
    const groups = { staged: git.staged, changed: git.unstaged, untracked: git.untracked };
    for (const group of TREE_GROUPS) {
        for (const owned of groupByOwner(owners, groups[group])) {
            const kindId = ownerKindId(root, group, owned.kind.id);
            ids.add(kindId);
            for (const id of foldersUnder(kindId, owned.loose)) ids.add(id);
            for (const one of owned.records) {
                const id = ownerRecordId(root, group, owned.kind.id, one.record.id);
                ids.add(id);
                for (const under of foldersUnder(id, one.entries)) ids.add(under);
            }
        }
    }
    return ids;
}

/** The tree id and the fold id of a folder of the tree mode, by its path. */
type FolderIds = { id: (path: string) => string; fold: (path: string) => string };

/**
 * The rows of a group's entries at `depth`: the files in list mode, or the folders and files that
 * stay drawn in tree mode.
 */
function filesUnder(
    group: string,
    entries: readonly GitEntry[],
    depth: number,
    tree: boolean,
    folder: FolderIds,
    folded: (id: string) => boolean
): GroupRow[] {
    const file = (row: TreeRow<GitEntry>): GroupRow => ({
        id: `change:${group}:${row.path}`,
        fold: '',
        row,
        open: false
    });
    if (!tree) {
        return entries.map((entry) =>
            file({ kind: 'file', name: leafOf(entry.path), path: entry.path, depth, entry })
        );
    }
    const closed = (path: string): boolean => folded(folder.fold(path));
    return visibleRows(changeTree(entries), closed).map((row) => {
        const at = { ...row, depth: row.depth + depth };
        if (row.kind === 'file') return file(at);
        return {
            id: folder.id(row.path),
            fold: folder.fold(row.path),
            row: at,
            open: !closed(row.path)
        };
    });
}

/** A row standing for a kind or a record: a folder row named `name` over the entries' paths. */
function headRow(
    id: string,
    name: string,
    entries: readonly GitEntry[],
    at: { depth: number; open: boolean; detail: string; full: string }
): GroupRow {
    return {
        id,
        fold: id,
        row: { kind: 'folder', name, path: name, depth: at.depth, paths: entryPaths(entries) },
        open: at.open,
        owner: { count: entries.length, detail: at.detail, full: at.full }
    };
}

/** The tree id and the fold id of the folders under an owner row: the row's id and the path. */
function underOwner(id: string): FolderIds {
    const named = (path: string): string => `${id}:dir:${path}`;
    return { id: named, fold: named };
}

/**
 * The rows a group draws under its own row, in the order drawn. A closed kind, record or folder
 * draws none of its rows.
 */
export function groupRows(
    group: string,
    entries: readonly GitEntry[],
    how: GroupLayout
): GroupRow[] {
    const tree = how.mode === 'tree' && group !== 'merge';
    const { folded } = how.folds;
    if (how.owners === null || group === 'merge') {
        const folder = {
            id: (path: string) => folderId(how.root, group, path),
            fold: (path: string) => how.folds.folder(group, path)
        };
        return filesUnder(group, entries, 0, tree, folder, folded);
    }
    const rows: GroupRow[] = [];
    for (const owned of groupByOwner(how.owners, entries)) {
        const kindId = ownerKindId(how.root, group, owned.kind.id);
        const all = [...owned.records.flatMap((one) => one.entries), ...owned.loose];
        const kindOpen = !folded(kindId);
        const kindAt = { depth: 0, open: kindOpen, detail: '', full: '' };
        rows.push(headRow(kindId, owned.kind.label, all, kindAt));
        if (!kindOpen) continue;
        for (const one of owned.records) {
            const id = ownerRecordId(how.root, group, owned.kind.id, one.record.id);
            const open = !folded(id);
            const at = { depth: 1, open, detail: one.detail, full: one.record.full };
            rows.push(headRow(id, one.record.title, one.entries, at));
            if (open) rows.push(...filesUnder(group, one.entries, 2, tree, underOwner(id), folded));
        }
        rows.push(...filesUnder(group, owned.loose, 1, tree, underOwner(kindId), folded));
    }
    return rows;
}

/**
 * The rows of `groupRows` as the keyboard reads them, each under the row one depth above it and a
 * row at depth 0 under the group's own row, `group:<group>`.
 */
function groupKeyRows(group: string, rows: readonly GroupRow[]): KeyRow[] {
    const above: string[] = [];
    return rows.map((one) => {
        const parent = one.row.depth === 0 ? `group:${group}` : above[one.row.depth - 1];
        if (one.row.kind === 'file') return { id: one.id, parent };
        above[one.row.depth] = one.id;
        return { id: one.id, parent, open: one.open };
    });
}

/**
 * The rows of a repository's change groups as the keyboard reads them, in the order they are
 * drawn: each group's row under `parent`, and under an open group the rows `groupRows` draws. With
 * no owners they are the rows `changeGroupRows` of change-tree.ts gives.
 */
export function ownerChangeRows(git: GitState, parent: string, how: GroupLayout): KeyRow[] {
    const rows: KeyRow[] = [];
    for (const group of changeGroups(git)) {
        const id = `group:${group.id}`;
        const open = !how.folds.folded(how.folds.group(group.id));
        rows.push({ id, parent, open });
        if (open) rows.push(...groupKeyRows(group.id, groupRows(group.id, group.entries, how)));
    }
    return rows;
}

/**
 * The ids of the rows a row's closing hides: those after it in `rows` that stand deeper than it,
 * up to the next row that does not.
 */
export function rowsUnder(rows: readonly GroupRow[], at: number): string[] {
    const depth = rows[at].row.depth;
    const hidden: string[] = [];
    for (const one of rows.slice(at + 1)) {
        if (one.row.depth <= depth) break;
        hidden.push(one.id);
    }
    return hidden;
}
