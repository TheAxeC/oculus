// Layer 3, shell, partial of Palette.svelte. The second list of `:task-add`: the collections a task
// can be added to, asked after the title when there is more than one, the primary's first and
// selected, as `:language`'s second list asks the language of an association. Each is a tasks
// collection of a hub (`taskTargets` of state/forms/new-entry.ts): a hub holding one offers it
// by the hub's name, and a hub holding two offers each, by the collection's name as the rail shows
// it, so the second is picked as the first is. The collections are read live, so a hub that leaves
// the workspace leaves the list. The list belongs to the title it was asked for, with whether Shift
// was held at that press, and is left once the query is another, so a palette opened again starts
// at the command.

import type { ClientState } from '$lib/state/client/context';
import { taskTargets as targetsOf, type WritingTarget } from '$lib/state/forms/new-entry';
import type { ParsedCommand } from '$lib/state/workbench/palette';

/** The command whose second list this is. */
const COMMAND = 'task-add';

/** What the list is made over: the query, and the collections a task can be added to. */
export type TaskHubListInput = {
    parsed: () => ParsedCommand | null;
    targets: () => readonly WritingTarget[];
};

/** One row of the list: a collection a task can be added to. */
type TaskHubRow = { value: string; target: WritingTarget };

/** The second list of `:task-add`. */
export type TaskHubList = {
    /** Whether the collections are asked: a title was pressed and the query is that title. */
    readonly active: boolean;
    /** The collections a task can be added to, the primary's first, asked or not. */
    readonly targets: readonly WritingTarget[];
    /** One row per collection while they are asked, else none. */
    readonly rows: TaskHubRow[];
    /** The title the collections are asked for, and whether Shift was held at its press. */
    readonly asked: { title: string; open: boolean } | null;
    /** Ask the collections for a title. */
    ask: (title: string, open: boolean) => void;
};

/** The collections flagged `tasks` a task can be added to, the primary's first. */
export function taskTargets(client: Pick<ClientState, 'selectors' | 'fs'>): WritingTarget[] {
    return targetsOf(client.selectors.flaggedCollections('tasks'), client.fs.primary());
}

export function createTaskHubList(input: TaskHubListInput): TaskHubList {
    let asked = $state<{ title: string; open: boolean } | null>(null);
    const active = $derived.by(() => {
        const parsed = input.parsed();
        return asked !== null && parsed?.name === COMMAND && parsed.argument === asked.title;
    });
    const rows = $derived(
        active
            ? input.targets().map((target) => ({
                  value: `task-hub:${target.hub}:${target.collection}`,
                  target
              }))
            : []
    );

    // A query other than the title the collections were asked for leaves the list.
    $effect(() => {
        if (!active) asked = null;
    });

    return {
        get active() {
            return active;
        },
        get targets() {
            return input.targets();
        },
        get rows() {
            return rows;
        },
        get asked() {
            return asked;
        },
        ask: (title, open) => {
            asked = { title, open };
        }
    };
}
