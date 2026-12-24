// Layer 3, view helper of views/boards/focus/CommandCenter.svelte. The lines of the command
// center's groups Needs attention and At a glance as ticker rows, with what a press on each opens.
//
// Both groups draw the lines each view of their list hands the board through its registration's
// `attention` hook (state/workbench/navigation/registry.ts `AttentionLine`), in the list's order
// (`attentionRun`). The lists are the layout's `command_center:`
// (data/sources/config/sections/command-center.ts), so nothing here orders the lines. A view not
// registered, or one whose hook hands nothing, draws no line. A line that covers several items
// folds open to them, the items drawn set in under it while its fold is open, and whether it is
// open is kept in the tab's state under `attention:<view>:<line>` (state/boards/focus/tab.ts
// `FoldKey`), closed until the reader opens it.
//
// At a glance ends with one line that is no view's: while the Focus filter hides every task, the
// line that says how many, which folds open to them (`hiddenTasksRun`). It is drawn after the lines
// of the list, since the layout's list orders those alone.

import type { TickerRow } from '$lib/ui/display/ticker/ticker-rows';
import type { FoldKey } from '$lib/state/boards/focus';
import { HIDDEN_TASKS } from '$lib/state/boards/focus/tab';
import { taskGroups, type TickerItem } from '$lib/state/boards/ticker';
import { t } from '$lib/state/shared/words/text';
import type {
    AttentionLine,
    AttentionPress,
    AttentionScope,
    BadgeClient,
    RegistryStore
} from '$lib/state/workbench/navigation/registry';
import { dateTail, rowMaker, type RowIndex } from './rows';

/**
 * The rows of a run of lines, what a press on each opens by the row's id, and the fold key of each
 * row that folds, by the row's id.
 */
export type AttentionRun = {
    rows: TickerRow[];
    presses: Map<string, AttentionPress>;
    folds: Map<string, FoldKey>;
};

/**
 * The lines of the views `ids` as one run, in that order: each line a row, and, under a line that
 * covers several items, the items set in under it while `isOpen` says its fold is open.
 */
export function attentionRun(
    ids: readonly string[],
    registry: Pick<RegistryStore, 'viewFor'>,
    client: BadgeClient,
    scope: AttentionScope,
    isOpen: (key: FoldKey) => boolean
): AttentionRun {
    const presses = new Map<string, AttentionPress>();
    const folds = new Map<string, FoldKey>();
    const rows = ids.flatMap((view) =>
        (registry.viewFor(view)?.attention?.(client, scope) ?? []).flatMap((line) => {
            const fold: FoldKey = `attention:${view}:${line.key}`;
            const row = lineRow(fold, line);
            if (line.press !== null) presses.set(row.id, line.press);
            if (line.items === undefined || line.items.length === 0) return [row];
            folds.set(row.id, fold);
            const open = isOpen(fold);
            const items = open
                ? line.items.map((item) => {
                      const under = { ...lineRow(`${fold}:${item.key}`, item), glyph: '' };
                      if (item.press !== null) presses.set(under.id, item.press);
                      return { ...under, under: true };
                  })
                : [];
            return [{ ...row, fold: open }, ...items];
        })
    );
    return { rows, presses, folds };
}

/**
 * The line that says every task is hidden, with the hidden lines set in under it while its fold is
 * open, and the ticker line each of those rows came from, by the row's id. The lines stand in the
 * order the tasks section draws its own: the follow-ups, the subtasks, then the tasks, each with
 * its subtasks after it. A subtask is named by its whole label, which names its record, since no
 * heading row stands over it. No row has a button. With no line hidden there is no row.
 */
export function hiddenTasksRun(
    hidden: readonly TickerItem[],
    isOpen: (key: FoldKey) => boolean
): { rows: TickerRow[]; index: RowIndex } {
    const { index, row } = rowMaker(`${HIDDEN_TASKS}:`);
    if (hidden.length === 0) return { rows: [], index };
    const open = isOpen(HIDDEN_TASKS);
    const head: TickerRow = {
        id: HIDDEN_TASKS,
        glyph: t('focus.tasks.heading_glyph'),
        label: t('focus.tasks.all_hidden', hidden.length),
        fold: open
    };
    if (!open) return { rows: [head], index };
    const { followups, subtasks, tasks } = taskGroups(hidden);
    const lines = [
        ...followups,
        ...subtasks,
        ...tasks.flatMap((one) => [one.line, ...one.subtasks])
    ];
    const items = lines.map((line): TickerRow => {
        const { actions: _actions, ...words } = row(line, dateTail(line));
        return { ...words, glyph: '', under: true };
    });
    return { rows: [head, ...items], index };
}

/** One line as a ticker row, by its id. */
function lineRow(id: string, line: AttentionLine): TickerRow {
    return {
        id,
        glyph: line.glyph,
        label: line.label,
        ...(line.detail === undefined ? {} : { detail: line.detail }),
        ...(line.tail === undefined ? {} : { tail: line.tail }),
        ...(line.tone === undefined ? {} : { tone: line.tone }),
        ...(line.whole === undefined ? {} : { whole: line.whole })
    };
}
