// Layer 2, client state. The usage figures as the status bar's usage item says them: the words
// after its glyph and the lines of its hover, one per account. Chosen here so the bar only draws
// them.
//
// The words hold each account in the order the Usage view lists them, its label and then its
// figures. An account whose limits are a five-hour window and a week is a pair, "gmail 12 / 33%",
// and "5h / week" stands in front of the accounts once while a pair is drawn, since the pair does
// not say which share is which. Any other account says each window by its share and its length,
// "codex 13% month". Which of the two an account is, is told by the length of its windows and not
// by its tool, since a Codex plan may have the limits a Claude plan has. A model's own week is in
// the hover alone.

import type { UsageAccount, UsagePayload, UsageWindow } from '../../../../data/model/index.ts';
import { t } from '../../../shared/words/text.ts';
import { orderedWindows } from './usage.ts';
import {
    FIVE_HOURS,
    WEEK,
    lengthWords,
    resetTime,
    unopened,
    windowLabel,
    windowTone
} from './usage-words.ts';

/**
 * One part of the item's words: a text in the item's own colour, a text in a tone of the theme or
 * in the muted colour, or the room that sets what follows apart from what stands before it.
 */
export type UsageWord = string | { text: string; tone?: string; muted?: boolean } | { gap: true };

/** An account's windows the item says, the shortest first: every one but a model's own week. */
function saidWindows(account: UsageAccount): UsageWindow[] {
    return orderedWindows(account.windows).filter((one) => one.name !== 'weekly_model');
}

/** Whether an account's windows are one of five hours, open or not, and otherwise only weeks. */
function isPair(windows: readonly UsageWindow[]): boolean {
    const others = windows.filter((one) => one.windowMinutes !== FIVE_HOURS);
    return (
        windows.length - others.length === 1 && others.every((one) => one.windowMinutes === WEEK)
    );
}

/**
 * A window's share in the colour the Usage view gives its bar, worded by `words`; a dash in the
 * item's own colour for a window that is not open or was not read.
 */
function share(window: UsageWindow | undefined, words: (used: number) => string): UsageWord {
    if (window === undefined || unopened(window)) return t('usage.no_share');
    return { text: words(Math.round(window.usedPercent)), tone: windowTone(window) };
}

/** An account's figures as the item says them: the pair, or each window with its length. */
function figures(windows: readonly UsageWindow[]): UsageWord[] {
    const percent = (used: number): string => t('usage.share', used);
    if (isPair(windows)) {
        const five = windows.find((one) => one.windowMinutes === FIVE_HOURS);
        const week = windows.find((one) => one.windowMinutes === WEEK);
        return [share(five, String), t('usage.bar_pair_join'), share(week, percent)];
    }
    return windows.flatMap((one, at) => {
        const length = lengthWords(one.windowMinutes);
        const last = at === windows.length - 1;
        return [share(one, percent), last ? length : t('usage.bar_more', length)];
    });
}

/**
 * The words of the usage item: `lead`, which says what the refreshers need the reader for and is
 * empty for nothing, then "5h / week" while an account is drawn as a pair, then each account that
 * has a figure, each set apart from what stands before it. Empty when there is nothing to say.
 */
export function usageFigures(usage: UsagePayload | null, lead: string): UsageWord[] {
    const drawn = (usage?.accounts ?? [])
        .map((account) => ({ label: account.label, windows: saidWindows(account) }))
        .filter((one) => one.windows.some((window) => !unopened(window)));
    const runs: UsageWord[][] = [
        ...(lead === '' ? [] : [[lead]]),
        ...(drawn.some((one) => isPair(one.windows))
            ? [[{ text: t('usage.bar_pair'), muted: true }]]
            : []),
        ...drawn.map((one) => [one.label, ...figures(one.windows)])
    ];
    return runs.flatMap((run, at): UsageWord[] => (at === 0 ? run : [{ gap: true }, ...run]));
}

/** One window in the hover: its length or its model, its share and, when known, its reset. */
function windowLine(window: UsageWindow, builtAt: string): string {
    const name =
        window.name === 'weekly_model' ? windowLabel(window) : lengthWords(window.windowMinutes);
    if (unopened(window)) return t('usage.hover_unopened', name, t('usage.no_share'));
    const used = t('usage.share', Math.round(window.usedPercent));
    const time = resetTime(window, builtAt);
    return time === ''
        ? t('usage.hover_window', name, used)
        : t('usage.hover_window_resets', name, used, time);
}

/**
 * The hover's lines over the figures: one per account that has any window, with every window the
 * Usage view lists for it; the sentence that none is configured for an empty list of accounts; and
 * none before the payload has arrived.
 */
export function usageLines(usage: UsagePayload | null): string[] {
    if (usage === null) return [];
    if (usage.accounts.length === 0) return [t('usage.no_accounts')];
    return usage.accounts
        .filter((account) => account.windows.length > 0)
        .map((account) =>
            t(
                'usage.hover_account',
                account.label,
                orderedWindows(account.windows)
                    .map((window) => windowLine(window, usage.builtAt))
                    .join(t('usage.hover_join'))
            )
        );
}
