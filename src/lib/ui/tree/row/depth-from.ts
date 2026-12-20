// Layer 3, primitive helper. The depth a tree's rows are drawn from, read by every row of the
// tree (TreeItem.svelte): a tree drawn under headings of another tree, such as the cluster files
// under a section of Live HPC, sets it to the depth of its rows' place there, so each row draws
// the indent and the guides of the headings above it as well as its own.

import { getContext, setContext } from 'svelte';

const DEPTH_FROM = Symbol('tree-depth-from');

/** Draw the rows of the tree below this component `levels` deeper than their own depth. */
export function setDepthFrom(levels: number): void {
    setContext(DEPTH_FROM, levels);
}

/** The levels the rows below are drawn deeper by, 0 outside a tree that sets it. */
export function depthFrom(): number {
    return getContext<number | undefined>(DEPTH_FROM) ?? 0;
}
