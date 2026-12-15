// Layer 2, client state, pure. The pending name of the Files view: the row where a reader types the
// name of a new file or folder, or a new name for a row. It is part of the view's own state, so a
// tree left with a name half typed is the same tree after a switch of tab, and the virtualised tree
// draws it as a row of treeRows() like any other.
//
// A new presentation is asked for the same way: its row is the first of the folder it is made in,
// holding the folder's name as the title typed there.
//
// The record is parsed by fs.ts's filesViewOf, with the rest of the view's state. A new item is a
// row under its folder, the first of that folder's rows, whose path is the folder's path with a
// trailing `/` so it can be the key of no real entry. A rename is the row it renames, drawn with
// its name replaced by the input. Starting either opens the folders the row sits under, so the row
// is drawn, and clears the filter, since the rows a filter draws are not the tree's.
//
// A rename ends when its name is accepted or Escape cancels it, and also when its row leaves the
// tree: a press that closes a folder above the row ends it (`namingOnToggle`), as does a Collapse
// All that hides the row (`renameCollapsed`), and a saved rename is dropped once the folder that
// holds its row answers without the row (`renameGone`). The record is saved with the view, so a
// rename whose row is gone would otherwise stay in it with no input to end it. A pending new item
// is ended only by its own input.

import {
    ancestorsOf,
    parentOf,
    setExpanded,
    treeKey,
    type FsRoot,
    type RowRef,
    type TreeRow
} from './view/place.ts';

/**
 * What the reader is naming: a new file, a new folder, the title of a new presentation in a folder,
 * or a row that is being renamed. `opened` is when the name was started, in milliseconds, which
 * tells two pending names of one kind in one folder apart.
 */
export type Naming = {
    mode: 'file' | 'folder' | 'deck' | 'rename';
    root: string;
    path: string;
    opened: number;
};

/** The path the row of a new item is drawn at: the folder's, with a `/` after it. */
export function pendingPath(folder: string): string {
    return `${folder}/`;
}

/**
 * The part of the view's state that starting a name changes: the pending name itself, the filter
 * cleared, and every folder above the row open. A new item is made in `row`, a rename is of `row`,
 * and `opened` is the time of the press that started it.
 */
export function namingStarted(
    expanded: string[],
    mode: Naming['mode'],
    row: RowRef,
    opened: number
): { naming: Naming; filter: string; expanded: string[] } {
    const above = mode === 'rename' ? ancestorsOf(row) : [...ancestorsOf(row), row];
    const open = above.reduce(
        (kept, one) => setExpanded(kept, treeKey(one.root, one.path), true),
        expanded
    );
    return {
        naming: { mode, root: row.root, path: row.path, opened },
        filter: '',
        expanded: open
    };
}

/**
 * The folder that holds the row a rename renames, and null when nothing is renamed: no name, a
 * pending new item, or a root's own row, which sits in no folder.
 */
export function renamedFolder(naming: Naming | null): RowRef | null {
    return naming?.mode === 'rename' ? parentOf(naming) : null;
}

/**
 * Whether a rename's row lies strictly under a folder of the same root, segment by segment: under
 * `a/b` lie `a/b/here` and `a/b/c/here`, and neither `a/b` itself nor `a/bc/x`. Every row of a root
 * lies under the root's own row.
 */
function renameUnder(naming: Naming | null, folder: RowRef): boolean {
    if (naming?.mode !== 'rename' || naming.root !== folder.root) return false;
    return folder.path === '' ? naming.path !== '' : naming.path.startsWith(`${folder.path}/`);
}

/**
 * Whether a rename's row is one of a folder's entries: the folder is the one that holds the renamed
 * path, and its entries, asked for only then, hold an entry of the row's name.
 */
export function renameListed(
    naming: Naming | null,
    folder: RowRef,
    entriesOf: () => readonly { name: string }[]
): boolean {
    const holder = renamedFolder(naming);
    if (naming === null || holder === null) return false;
    if (holder.root !== folder.root || holder.path !== folder.path) return false;
    const name = naming.path.slice(naming.path.lastIndexOf('/') + 1);
    return entriesOf().some((entry) => entry.name === name);
}

/**
 * What a read of a folder answered, as a saved rename is judged by it: the entries it holds,
 * `missing` for a folder that is not there, and null while no settled answer is held or after a
 * read that failed for another reason.
 */
export type FolderRead = readonly { name: string }[] | 'missing' | null;

/**
 * One listing as a saved rename is judged by it. `settled` is what the tree's own toggles last read
 * of the folder, null while nothing is read or the folder is being read again, and the empty list
 * after a read that failed. `answer` is that read as the store holds it: `refused` holds the
 * server's refusal word, `missing` for a folder that is not there, `error` the sentence a failed
 * read is shown with, empty for a listing, and `loading` is true while the read is to come.
 */
export function folderRead(
    answer: { error: string; refused?: string; loading?: boolean },
    settled: readonly { name: string }[] | null
): FolderRead {
    if (settled === null || answer.loading === true) return null;
    if (answer.refused === 'missing') return 'missing';
    return answer.error === '' ? settled : null;
}

/**
 * Whether a saved rename is gone on the read of the folder that holds its row: the folder is not
 * there, or it holds no entry of the row's name. A read with no answer yet, or one that failed for
 * another reason, keeps the rename.
 */
export function renameGone(naming: Naming | null, read: FolderRead): boolean {
    const holder = renamedFolder(naming);
    if (holder === null || read === null) return false;
    return read === 'missing' || !renameListed(naming, holder, () => read);
}

/**
 * What a press on a folder row writes beside its open folders: `naming: null` when the press closes
 * the folder and the renamed row lies under it, so the closed folder hides no rename, and nothing
 * otherwise. Opening a folder leaves the name as it is.
 */
export function namingOnToggle(
    naming: Naming | null,
    row: RowRef & { open: boolean }
): { naming?: null } {
    return row.open && renameUnder(naming, row) ? { naming: null } : {};
}

/**
 * Whether Collapse All hides a rename's row, given the heads it closed folders under (each root's
 * own row, or the folder a rooted tab is drawn from) and the open folders it left: every folder
 * below a head closes, so a row deeper than a head's own entries is hidden, and a head's own entry
 * is hidden when the head is left closed. A rename under no head of the tree is not touched.
 */
export function renameCollapsed(
    naming: Naming | null,
    heads: readonly RowRef[],
    expanded: readonly string[]
): boolean {
    const holder = renamedFolder(naming);
    const head = heads.find((one) => renameUnder(naming, one));
    if (holder === null || head === undefined) return false;
    return holder.path !== head.path || !expanded.includes(treeKey(head.root, head.path));
}

/**
 * The folder a New File or New Folder of the workspace header makes its item in: the selected row
 * when it is a folder, the folder the selected file sits in, and the first root when nothing is
 * selected. A selected row the list does not hold is a folder of a compact chain.
 */
export function newItemFolder(
    rows: readonly TreeRow[],
    selected: RowRef | null,
    roots: readonly FsRoot[]
): RowRef | null {
    if (selected !== null) {
        const row = rows.find(
            (one) =>
                one.root === selected.root && one.path === selected.path && one.up === undefined
        );
        if (row === undefined || row.kind === 'dir')
            return { root: selected.root, path: selected.path };
        return parentOf(selected) ?? { root: selected.root, path: '' };
    }
    const first = roots.at(0);
    return first === undefined ? null : { root: first.key, path: '' };
}
