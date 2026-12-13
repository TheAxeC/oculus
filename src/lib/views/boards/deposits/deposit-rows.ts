// Layer 3, view partial of Deposits.svelte. The groups of the chosen deposit's Changes section and
// the rows its keyboard moves over: Staged (the mirror's index against its HEAD, from the `mirrors`
// channel), Code Folder (the code folder's tree against the index, from the deposit route's
// `?changes`) and Deposit Only (the mirror's checkout against its index, from the `mirrors`
// channel, its untracked files after its changed ones). The sections under Changes are the
// Repositories view's, keyed as state/sources/repositories/change-tree.ts keys them.

import type { KeyRow } from '$lib/ui/tree/tree-keys';
import type { GitEntry, GitState } from '$lib/state/client/selectors.svelte';
import { repositoryKeyRows } from '$lib/state/sources/repositories/change-tree';
import type { CheckedPath, DepositChanges, Finding } from '$lib/state/system/deposit.svelte';

/** A group of the Changes section. */
export type DepositGroup = 'staged' | 'code' | 'deposit';

/**
 * What a control of a file's row asks the section to do: an index action, a press that opens the
 * file's diff (`open`), Open File (`file`), or Stage All or Take All (`all`).
 */
export type ChangeAct = 'stage' | 'unstage' | 'take' | 'discard' | 'open' | 'file' | 'all';

/** The action a Code Folder group's `all` runs over every file it lists: Stage All or Take All. */
export type AllAct = 'stage' | 'take';

/** One group of the Changes section with the files it lists, each with git's letter. */
export type GroupRows = { id: DepositGroup; rows: CheckedPath[] };

/** The id of the Changes section, kept apart from the Repositories view's `changes`. */
export const CHANGES_ID = 'deposit-changes';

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

function lettered(entries: readonly GitEntry[]): CheckedPath[] {
    return entries.map((entry) => ({ path: entry.path, letter: entry.status }));
}

/**
 * The three groups in their order. A group is drawn even when it lists nothing, so the place of
 * each stays where the reader learned it; the Code Folder group is absent while the code folder is
 * not on disk.
 */
export function depositGroups(git: GitState, changes: DepositChanges | null): GroupRows[] {
    const groups: GroupRows[] = [{ id: 'staged', rows: lettered(git.staged) }];
    if (changes === null || changes.folder) groups.push({ id: 'code', rows: changes?.code ?? [] });
    groups.push({ id: 'deposit', rows: lettered([...git.unstaged, ...git.untracked]) });
    return groups;
}

/** The findings of the scan over what the index stages, by the path each names. */
export function findingsByPath(findings: readonly Finding[]): Map<string, Finding[]> {
    const held = new Map<string, Finding[]>();
    for (const one of findings) held.set(one.path, [...(held.get(one.path) ?? []), one]);
    return held;
}

/**
 * The rows the keyboard moves over: the Changes head, each group's head and files while open, then
 * the Graph, Stashes, Tags, Branches and Worktrees sections as the Repositories view lists them.
 */
export function depositKeyRows(
    git: GitState,
    groups: readonly GroupRows[],
    collapsed: readonly string[],
    graph: readonly KeyRow[]
): KeyRow[] {
    const open = !collapsed.includes(CHANGES_ID);
    const rows: KeyRow[] = [{ id: CHANGES_ID, parent: null, open }];
    if (open) {
        for (const group of groups) {
            const id = groupId(group.id);
            const shown = !collapsed.includes(id);
            rows.push({ id, parent: CHANGES_ID, open: shown });
            if (!shown) continue;
            for (const row of group.rows) {
                rows.push({ id: changeId(group.id, row.path), parent: id });
            }
        }
    }
    const rest = repositoryKeyRows(git, ['changes', ...collapsed], graph);
    return [...rows, ...rest.filter((row) => row.id !== 'changes')];
}
