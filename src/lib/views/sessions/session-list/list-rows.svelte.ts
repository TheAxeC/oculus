// Layer 3, view state of SessionList.svelte beside it. The rows the Sessions list draws: its
// sessions grouped by workspace (state/sessions/folds.ts `listGroups`), each group named as the
// workspace picker names its folder (views/shared/sessions/place-names.ts), the sessions an update
// task started taken out into the group "Update tasks", which is drawn after the workspaces' groups
// and only while it holds a row, the terminals, which are a fold of their own, and the rows the
// list's tree walks, the Show older row last of the sessions while older ones wait, with the count
// of the sessions drawn on their fold's head.
//
// A session is an update task's when its first prompt is the sentence the server starts a task's
// session with (folds.ts `updateTaskOf`), read from the catalog key the server fills,
// `server.task.update_task`. Its row is named by its task as the update tray names the task's row
// (the schedule state's `taskLabel`), of the hub the session ran in (folds.ts `taskHubOf`); a task
// no hub of the open workspace offers there is named by the task's own word.

import {
    listGroups,
    splitTasks,
    taskHubOf,
    updateTaskOf,
    type ListFilter,
    type ListGroup
} from '$lib/state/sessions/folds';
import type { GroupedSession, Workspace } from '$lib/state/client/selectors.svelte';
import type { Terminal } from '$lib/state/sessions/terminals.svelte';
import { t } from '$lib/state/shared/words/text';
import { useState } from '$lib/state/client/use';
import { hubPlaces, placeNames } from '$lib/views/shared/sessions/place-names';
import {
    TASKS_FOLD,
    listRows,
    sessionRowId,
    terminalRowId,
    terminalRows,
    terminalsInFolder
} from './session-list';

/** What the rows are read from: the list's tree, its filter and marks, its folder and its folds. */
type ListInput = {
    tree: () => Workspace[];
    filter: () => ListFilter;
    archived: (row: GroupedSession) => boolean;
    top: (row: GroupedSession) => boolean;
    /** The folder a workbench limits the list to, or null for the whole list. */
    dir: () => string | null;
    limited: () => boolean;
    open: (key: string) => boolean;
    /** The minute the page is in, which the filter's Last active choice is judged at. */
    now: () => number;
    /** Whether the Show older row is drawn, at the end of the sessions. */
    older: () => boolean;
    /** Whether the list says it is reading the sessions, and so draws none of them. */
    reading: () => boolean;
};

/** The update task a session runs, by the sentence the server starts a task's session with. */
function taskOf(row: GroupedSession): string | null {
    return updateTaskOf(row, (file) => t('server.task.update_task', file));
}

/** The rows the Sessions list draws, read again whenever what they are read from changes. */
export function useListRows(input: ListInput) {
    const {
        fs: { workspaces },
        schedule,
        terminals: { terminals }
    } = useState();

    const listed = $derived(
        listGroups(
            input.tree(),
            input.filter(),
            input.archived,
            input.top,
            workspaces().folders,
            input.now()
        )
    );
    const split = $derived(splitTasks(listed, taskOf, input.top));
    const names = $derived(
        placeNames(
            split.groups.map((group) => group.key).filter((key) => key !== ''),
            hubPlaces(workspaces().folders, workspaces().hubs)
        )
    );
    const groups = $derived(
        split.groups.map((group) => ({ ...group, name: names.get(group.key) ?? group.name }))
    );
    /** The group of the update tasks' sessions, or null while no session is one. */
    const tasks = $derived<ListGroup | null>(
        split.tasks.length === 0
            ? null
            : { key: TASKS_FOLD, name: t('sessions.task_group'), rows: split.tasks }
    );
    const panes = $derived(
        terminalRows(input.limited() ? terminalsInFolder(terminals(), input.dir()) : terminals())
    );
    /** Every group of sessions in the order drawn: the workspaces', then the update tasks'. */
    const sessionGroups = $derived(tasks === null ? groups : [...groups, tasks]);
    /** The rows the list's tree walks: the sessions' groups, then the terminals. */
    const keyRows = $derived(
        listRows(
            (input.reading() ? [] : sessionGroups).map((group) => ({
                key: group.key,
                rows: group.rows.map((row) => sessionRowId(row.id))
            })),
            panes.map((one) => terminalRowId(one.id)),
            input.open,
            input.older() && !input.reading()
        )
    );
    /** How many sessions the list holds, drawn on the head of Sessions. */
    const held = $derived(sessionGroups.reduce((sum, group) => sum + group.rows.length, 0));

    /** The words a row of the update tasks' group is named by: its task's label. */
    function taskName(row: GroupedSession): string {
        const task = taskOf(row);
        if (task === null) return row.title;
        return schedule.taskLabel({ task, hub: taskHubOf(row, task, schedule.offered()) });
    }

    /** How a row of `group` is named: by its task in the update tasks' group, else by default. */
    function nameOf(group: ListGroup): ((row: GroupedSession) => string) | undefined {
        return group.key === TASKS_FOLD ? taskName : undefined;
    }

    return {
        /** Every group of sessions in the order drawn, the update tasks' group last. */
        get groups(): ListGroup[] {
            return sessionGroups;
        },
        get panes(): Terminal[] {
            return panes;
        },
        get keyRows() {
            return keyRows;
        },
        get held(): number {
            return held;
        },
        nameOf
    };
}
