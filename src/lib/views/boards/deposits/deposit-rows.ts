// Layer 3, view partial of Deposits.svelte. The groups of the chosen deposit's Changes section and
// the rows its keyboard moves over: Staged (the mirror's index against its HEAD, from the `mirrors`
// channel) and Changes (the code folder's tree against the index, from the deposit route's
// `?changes`), each drawn as one list or, in the tree mode, as a tree of its folders
// (state/sources/repositories/change-tree.ts `changeTree`). The sections under Changes are the
// Repositories view's, keyed as change-tree.ts keys them.

import type { KeyRow } from '$lib/ui/tree/tree-keys';
import type { GitEntry, GitState } from '$lib/state/client/selectors.svelte';
import {
    changeTree,
    repositoryKeyRows,
    visibleRows,
    type TreeRow
} from '$lib/state/sources/repositories/change-tree';
import type { CheckedPath, DepositChanges, DepositMode } from '$lib/state/system/deposit.svelte';

/** A group of the Changes section. */
export type DepositGroup = 'staged' | 'code';

/**
 * What a control of a file's row asks the section to do: an index action, a press that opens the
 * file's diff (`open`), Open File (`file`), or Stage All or Take All (`all`).
 */
export type ChangeAct = 'stage' | 'unstage' | 'take' | 'open' | 'file' | 'all';

/** The action the Changes group's `all` runs over every file it lists: Stage All or Take All. */
export type AllAct = 'stage' | 'take';

/** One group of the Changes section with the files it lists, each with git's letter. */
export type GroupRows = { id: DepositGroup; rows: CheckedPath[] };

/** The id of the Changes section, kept apart from the Repositories view's `changes`. */
export const CHANGES_ID = 'deposit-changes';

/** The id of the Zenodo section, the last of the deposit's tree. */
export const ZENODO_ID = 'deposit-zenodo';

/** The tree row ids of the Zenodo section's rows: its state, its DOI and its review link. */
export const ZENODO_ROWS = {
    state: 'dzenodo:state',
    doi: 'dzenodo:doi',
    link: 'dzenodo:link'
} as const;

/** The root `.gitignore`, the text the deposit generates, which Take never writes back. */
export const ROOT_IGNORE = '.gitignore';

/** The tree row id of a group head. */
export function groupId(group: DepositGroup): string {
    return `dgroup:${group}`;
}

/** The tree row id of one file of a group. */
export function changeId(group: DepositGroup, path: string): string {
    return `dchange:${group}:${path}`;
}

/** The tree row id of one folder of a group in the tree mode, also its id in the closed list. */
function folderRowId(group: DepositGroup, path: string): string {
    return `dfolder:${group}:${path}`;
}

function lettered(entries: readonly GitEntry[]): CheckedPath[] {
    return entries.map((entry) => ({ path: entry.path, letter: entry.status }));
}

/**
 * The two groups in their order. A group is drawn even when it lists nothing, so the place of
 * each stays where the reader learned it; the Changes group is absent while the code folder is
 * not on disk.
 */
export function depositGroups(git: GitState, changes: DepositChanges | null): GroupRows[] {
    const groups: GroupRows[] = [{ id: 'staged', rows: lettered(git.staged) }];
    if (changes === null || changes.folder) groups.push({ id: 'code', rows: changes?.code ?? [] });
    return groups;
}

/**
 * The rows a group draws under its head: every file in the list mode, and in the tree mode the
 * folder and file rows of its tree that no closed folder hides.
 */
export function groupRows(
    group: GroupRows,
    mode: DepositMode,
    collapsed: readonly string[]
): TreeRow<CheckedPath>[] {
    if (mode === 'list') {
        return group.rows.map((entry) => ({
            kind: 'file',
            name: entry.path,
            path: entry.path,
            depth: 0,
            entry
        }));
    }
    const closed = (path: string): boolean => collapsed.includes(folderRowId(group.id, path));
    return visibleRows(changeTree(group.rows), closed);
}

/** The tree row id of a row a group draws. */
export function rowId(group: DepositGroup, row: TreeRow<CheckedPath>): string {
    return row.kind === 'folder' ? folderRowId(group, row.path) : changeId(group, row.path);
}

/**
 * The rows the keyboard moves over: the Changes head, each group's head and rows while open, a
 * row's parent the folder above it or its group's head, then the Graph, Stashes, Tags, Branches
 * and Worktrees sections as the Repositories view lists them, then the Zenodo section's head and,
 * while it is open, its three rows.
 */
export function depositKeyRows(
    git: GitState,
    groups: readonly GroupRows[],
    collapsed: readonly string[],
    graph: readonly KeyRow[],
    mode: DepositMode
): KeyRow[] {
    const open = !collapsed.includes(CHANGES_ID);
    const rows: KeyRow[] = [{ id: CHANGES_ID, parent: null, open }];
    if (open) {
        for (const group of groups) {
            const id = groupId(group.id);
            const shown = !collapsed.includes(id);
            rows.push({ id, parent: CHANGES_ID, open: shown });
            if (!shown) continue;
            const above: string[] = [];
            for (const row of groupRows(group, mode, collapsed)) {
                above.length = row.depth;
                const parent = above.at(-1) ?? id;
                const own = rowId(group.id, row);
                if (row.kind === 'folder') {
                    rows.push({ id: own, parent, open: !collapsed.includes(own) });
                    above.push(own);
                } else {
                    rows.push({ id: own, parent });
                }
            }
        }
    }
    const rest = repositoryKeyRows(git, ['changes', ...collapsed], graph);
    const zenodoOpen = !collapsed.includes(ZENODO_ID);
    const zenodo: KeyRow[] = [{ id: ZENODO_ID, parent: null, open: zenodoOpen }];
    if (zenodoOpen) {
        for (const id of Object.values(ZENODO_ROWS)) zenodo.push({ id, parent: ZENODO_ID });
    }
    return [...rows, ...rest.filter((row) => row.id !== 'changes'), ...zenodo];
}
