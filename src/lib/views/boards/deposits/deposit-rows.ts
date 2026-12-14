// Layer 3, view partial of Deposits.svelte. The rows the keyboard moves over in the chosen
// deposit's tree: the sections of the Repositories view's chosen repository, keyed as
// state/sources/repositories/change-tree.ts `repositoryKeyRows` keys them over the deposit's state
// as the change groups show it, then the Zenodo section's head and, while it is open, its three
// rows.

import type { KeyRow } from '$lib/ui/tree/tree-keys';
import type { GitState } from '$lib/state/client/selectors.svelte';
import { repositoryKeyRows } from '$lib/state/sources/repositories/change-tree';

/** The id of the Zenodo section, the last of the deposit's tree. */
export const ZENODO_ID = 'deposit-zenodo';

/** The tree row ids of the Zenodo section's rows: its state, its DOI and its review link. */
export const ZENODO_ROWS = {
    state: 'dzenodo:state',
    doi: 'dzenodo:doi',
    link: 'dzenodo:link'
} as const;

/**
 * The rows the keyboard moves over: the Repositories view's sections over `git`, the deposit's
 * state as its change groups show it, with the graph's rows the view drew and the change groups'
 * folders in the tree mode, then the Zenodo section.
 */
export function depositKeyRows(
    git: GitState,
    collapsed: string[],
    graph: readonly KeyRow[],
    tree: { root: string; mode: 'list' | 'tree' }
): KeyRow[] {
    const zenodoOpen = !collapsed.includes(ZENODO_ID);
    const zenodo: KeyRow[] = [{ id: ZENODO_ID, parent: null, open: zenodoOpen }];
    if (zenodoOpen) {
        for (const id of Object.values(ZENODO_ROWS)) zenodo.push({ id, parent: ZENODO_ID });
    }
    return [...repositoryKeyRows(git, collapsed, graph, tree), ...zenodo];
}
