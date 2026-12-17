// Layer 3, view partial. The folds of one list of Live HPC's jobs in a narrow pane (Jobs.svelte,
// Recent.svelte): which rows have their fold open, held by the list for as long as it is drawn and
// written nowhere else. A row (JobRow.svelte) is drawn only while the pane is narrow, so the list
// holds its fold, which stays open while the pane swaps the rows for the table and back and while a
// failed read keeps the rows; nothing is written to the pane's saved state, so every fold is closed
// when the tab is opened again. A job that leaves the list drops its fold, so a fold stays open
// only while its job stays in the list it was opened in.

import { untrack } from 'svelte';
import { SvelteSet } from 'svelte/reactivity';

/** Which rows of one list have their fold open, and the press of a row's fold control. */
export type RowFolds = { open: (id: string) => boolean; toggle: (id: string) => void };

/**
 * The folds of one list, by job id, given the ids the list holds now. It is called while the list
 * is set up, since it starts the effect that drops the fold of a job that left.
 */
export function rowFolds(ids: () => readonly string[]): RowFolds {
    const opened = new SvelteSet<string>();
    $effect(() => {
        const kept = new Set(ids());
        untrack(() => {
            for (const id of opened) if (!kept.has(id)) opened.delete(id);
        });
    });
    return {
        open: (id) => opened.has(id),
        toggle: (id) => {
            if (!opened.delete(id)) opened.add(id);
        }
    };
}
