// Layer 3, view helper of views/boards/focus/CommandCenter.svelte. The lines each view hands the
// Focus board's Needs attention through its registration's `attention` hook
// (state/workbench/navigation/registry.ts `AttentionLine`), gathered in the board's fixed order and
// drawn as ticker rows, with what a press on each opens; and the words of the buttons the command
// center's heading row draws for the usage accounts.
//
// The order is fixed, not the view catalogue's: the Inbox's, LinkedIn's and Venues' lines come
// before the board's own rows of manifests behind their docs and of projects no lane shows
// (`BEFORE`), and the Repositories', Deposits', Sessions' and Calendar's lines after them
// (`AFTER`). A view not registered, or one whose hook hands nothing, draws no line. A line that
// covers several items folds open to them, the items drawn set in under it while its fold is open,
// and whether it is open is kept in the tab's state under `attention:<view>:<line>`
// (state/boards/focus/tab.ts `FoldKey`), closed until the reader opens it.

import type { TickerRow } from '$lib/ui/display/ticker/ticker-rows';
import type { FoldKey } from '$lib/state/boards/focus';
import type {
    AttentionLine,
    AttentionPress,
    AttentionScope,
    BadgeClient,
    RegistryStore
} from '$lib/state/workbench/navigation/registry';
import {
    orderedWindows,
    type UsageAccount,
    type UsageWindow
} from '$lib/state/system/machine/usage/usage';
import { t } from '$lib/state/shared/words/text';

/** The views whose lines come before the board's own two rows, in their order. */
export const BEFORE = ['inbox', 'linkedin', 'venues'] as const;

/** The views whose lines come after the board's own two rows, in their order. */
export const AFTER = ['repositories', 'deposits', 'session-list', 'calendar'] as const;

/**
 * The rows of a run of Needs attention, what a press on each opens by the row's id, and the fold
 * key of each row that folds, by the row's id.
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

/** The words of one window on a usage button: "5h 34%", "week 82%". */
function windowWords(window: UsageWindow): string {
    const used = Math.round(window.usedPercent);
    if (window.name === 'five_hour') return t('usage.button_five_hour', used);
    if (window.name === 'seven_day') return t('usage.button_seven_day', used);
    if (window.name === 'primary') return t('usage.button_primary', used);
    return t('usage.button_secondary', used);
}

/**
 * Whether a window is read and is of the kinds a usage button names: the five-hour and seven-day
 * windows of a Claude account and the primary and secondary of a Codex account. The five-hour row
 * the server sends while no five-hour window is open (no observation, no reset) is not read.
 */
function named(account: UsageAccount, window: UsageWindow): boolean {
    if (window.name === 'five_hour' && window.observedAt === '' && window.resetsAt === 0) {
        return false;
    }
    const kinds = account.tool === 'claude' ? ['five_hour', 'seven_day'] : ['primary', 'secondary'];
    return kinds.includes(window.name);
}

/**
 * One button per usage account that has a window read, by the account's tool and label, with its
 * words: the label, then each window it names with its use rounded ("University: 5h 34%, week
 * 82%").
 */
export function usageButtons(accounts: readonly UsageAccount[]): { id: string; label: string }[] {
    return accounts.flatMap((account) => {
        const windows = orderedWindows(account.windows).filter((window) => named(account, window));
        if (windows.length === 0) return [];
        const words = windows.map(windowWords).join(t('usage.button_join'));
        return [
            {
                id: `${account.tool}:${account.label}`,
                label: t('usage.button', account.label, words)
            }
        ];
    });
}
