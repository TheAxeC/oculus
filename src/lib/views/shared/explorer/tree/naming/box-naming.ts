// Layer 3, view helper of naming/NameInput.svelte and tree/Tree.svelte. Whether the pending name a
// name box was opened for is still the view's (`sameNaming`), so the box's accept and cancel clear
// only that name and never a later one a press started, two names being told apart by when each
// was started; and whether the box's row is among the tree's rows (`namingListed`). A renamed row
// is among them while a row of its path is, or a folder run drawn as one line holds its path. A
// new item's row is drawn only while its own name is pending, so it counts as among them while its
// folder is drawn, as a row or inside a folder run, and is open, where the row would be drawn: a
// press that starts another name leaves it there, and a closed folder or a re-read without the
// folder takes it away.

import type { Naming } from '$lib/state/sources/explorer/naming';
import type { TreeRow } from '$lib/state/sources/fs';
import { treeKey } from '$lib/state/sources/explorer/view/place';

/** Whether a pending name is the one named, started by the same press. */
export function sameNaming(held: Naming | null, naming: Naming): boolean {
    return (
        held !== null &&
        held.opened === naming.opened &&
        held.mode === naming.mode &&
        held.root === naming.root &&
        held.path === naming.path
    );
}

/**
 * Whether a name box's row is among the tree's rows: `expanded` is the view's open folders, which
 * say whether a folder drawn inside a run is open.
 */
export function namingListed(
    naming: Naming,
    rows: readonly TreeRow[],
    expanded: readonly string[]
): boolean {
    const own = (row: TreeRow): boolean => row.root === naming.root && row.path === naming.path;
    const inRun = (row: TreeRow): boolean =>
        row.root === naming.root && (row.chain?.some((step) => step.path === naming.path) ?? false);
    if (naming.mode === 'rename') return rows.some((row) => own(row) || inRun(row));
    const open = expanded.includes(treeKey(naming.root, naming.path));
    return rows.some((row) => (own(row) && row.kind === 'dir' && row.open) || (inRun(row) && open));
}
