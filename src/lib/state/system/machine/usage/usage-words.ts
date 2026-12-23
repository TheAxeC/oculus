// Layer 2, client state. The words and colours of one account of the Usage view: a rate window's
// name, length, colour, share and reset, the colour of the refresher's dot and how long it has been
// down, what the refresher last said, and the account's facts as label and value lines. Chosen here
// so the view only draws them, and so the status bar's usage item (usage-bar.ts beside this file)
// says a window by the same rules.

import type { UsageAccount, UsageRefresher, UsageWindow } from '../../../../data/model/index.ts';
import { clock } from '../../../shared/words/format.ts';
import { t } from '../../../shared/words/text.ts';
import { nextRefresh } from './usage.ts';

/** The colour of a window's bar: the severity the tool reports, else its share's band. */
export function windowTone(window: UsageWindow): string {
    if (window.severity === 'critical') return 'red';
    if (window.severity === 'warning') return 'amber';
    if (window.severity === 'normal') return 'green';
    return window.usedPercent >= 90 ? 'red' : window.usedPercent >= 75 ? 'amber' : 'green';
}

/** A window's name. */
export function windowLabel(window: UsageWindow): string {
    if (window.name === 'five_hour') return t('usage.five_hour');
    if (window.name === 'seven_day') return t('usage.seven_day');
    if (window.name === 'weekly_model') return t('usage.weekly_model', window.model ?? '');
    if (window.name === 'primary') return t('usage.primary');
    return t('usage.secondary');
}

/** A span of minutes in words: days and hours, hours and minutes, or minutes. */
function durationWords(minutes: number): string {
    const days = Math.floor(minutes / 1440);
    const hours = Math.floor((minutes % 1440) / 60);
    if (days > 0) return t('usage.duration_days_hours', days, hours);
    if (hours > 0) return t('usage.duration_hours_minutes', hours, minutes % 60);
    return t('usage.duration_minutes', minutes);
}

/** The minutes of a five-hour window, of a week and of a 30-day month, a window's length. */
export const FIVE_HOURS = 300;
export const WEEK = 10080;
const MONTH = 43200;

/** A window's length in one short word, or its span for a length that has none. */
export function lengthWords(minutes: number): string {
    if (minutes === FIVE_HOURS) return t('usage.length_five_hours');
    if (minutes === WEEK) return t('usage.length_week');
    if (minutes === MONTH) return t('usage.length_month');
    return durationWords(minutes);
}

/** Whether a window is a five-hour one that no session has opened, which has no share yet. */
export function unopened(window: UsageWindow): boolean {
    return window.name === 'five_hour' && window.observedAt === '' && window.resetsAt === 0;
}

/**
 * The time until a window resets, counted from when the payload was built; the empty text for a
 * reset that is not known or already past.
 */
export function resetTime(window: UsageWindow, builtAt: string): string {
    const minutes = Math.ceil((window.resetsAt * 1000 - Date.parse(builtAt)) / 60000);
    return window.resetsAt === 0 || !(minutes > 0) ? '' : durationWords(minutes);
}

/**
 * A window's share used and the time until it resets, in brackets, with the hover words that say
 * what the time is. A window whose reset is not known, or already past, shows no time. A five-hour
 * window that no session has opened shows a dash for its share and no time, and its hover words say
 * no window is open.
 */
export function windowReset(
    window: UsageWindow,
    builtAt: string
): { share: string; reset: string; title: string } {
    if (unopened(window)) {
        return { share: t('usage.no_share'), reset: '', title: t('usage.no_window') };
    }
    const share = t('usage.share', Math.round(window.usedPercent));
    const time = resetTime(window, builtAt);
    if (time === '') return { share, reset: '', title: '' };
    return { share, reset: t('usage.reset_time', time), title: t('usage.resets_in', time) };
}

/**
 * The colour of the refresher's dot: green after a good refresh, amber during one and while Claude
 * asks a question in it, red down or logged out, when it sends no `/usage`.
 */
export function refresherTone(refresher: UsageRefresher | undefined): string | null {
    if (refresher === undefined) return null;
    if (refresher.state === 'down' || refresher.state === 'logged_out') return 'red';
    return refresher.state === 'running' ? 'green' : 'amber';
}

/** How long the refresher has been down, from when it went down to when the payload was built. */
export function downWords(since: string, builtAt: string): string {
    const minutes = Math.max(0, Math.floor((Date.parse(builtAt) - Date.parse(since)) / 60000));
    return t('usage.down_for', durationWords(Number.isNaN(minutes) ? 0 : minutes));
}

/** Why the refresher went down, in words. */
function reasonWords(reason: string): string {
    if (reason === 'login_required') return t('usage.refresher_login_required');
    if (reason === 'usage_limit') return t('usage.refresher_usage_limit');
    if (reason === 'offline') return t('usage.refresher_offline');
    if (reason === 'prompt_missing') return t('usage.refresher_prompt_missing');
    if (reason === 'question_refused') return t('usage.refresher_question_refused');
    if (reason === 'start_failed') return t('usage.refresher_start_failed');
    return t('usage.refresher_refresh_failed');
}

/**
 * A healthy refresher's words: the last refresh and the next one, `cadence` minutes after it, the
 * last alone while the cadence is not known yet, and the bare word before the first refresh has a
 * time.
 */
function healthyWords(lastRefresh: string, cadence: number): string {
    const last = clock(lastRefresh);
    if (last === '') return t('usage.refresher_ok_bare');
    const next = nextRefresh(lastRefresh, cadence);
    if (next === '') return t('usage.refresher_ok_last', last);
    return t('usage.refresher_ok', last, clock(next));
}

/**
 * What the refresher of an account last said: the refusal of the reader's last press where there
 * is one, else its state in words, or empty for an account with no refresher. A refresh inside
 * Claude Code's five-minute window changes no figure, and the words say so.
 */
export function refresherWords(account: UsageAccount, refusal: string, cadence: number): string {
    if (refusal !== '') return refusal;
    const refresher = account.refresher;
    if (refresher === undefined) return '';
    if (refresher.state === 'down') {
        return t('usage.refresher_down', clock(refresher.since), reasonWords(refresher.reason));
    }
    if (refresher.state === 'logged_out') {
        return t('usage.refresher_logged_out', clock(refresher.since));
    }
    if (refresher.state === 'refreshing') return t('usage.refresher_refreshing');
    if (refresher.state === 'asking') return t('usage.asking');
    const stale = !refresher.renewed && account.fetchedAt !== undefined;
    return stale
        ? t('usage.refresher_stale', clock(account.fetchedAt ?? ''))
        : healthyWords(refresher.lastRefresh, cadence);
}

/** One fact of an account: its key, its label and its value. */
export type AccountFact = { key: string; label: string; value: string };

/**
 * The facts of an account as label and value lines: its tool, its hub, its e-mail, its
 * organisation, its plan, its billing and what its refresher last said, each where it has one.
 */
export function accountFacts(account: UsageAccount, refresher: string): AccountFact[] {
    const facts: [string, string, string][] = [
        ['tool', t('usage.fact_tool'), account.tool],
        ['hub', t('usage.fact_hub'), account.hub ?? ''],
        ['email', t('usage.fact_email'), account.email],
        ['organisation', t('usage.fact_organisation'), account.organisation],
        ['plan', t('usage.fact_plan'), account.tierLabel],
        ['billing', t('usage.fact_billing'), account.billing],
        ['refresher', t('usage.fact_refresher'), refresher]
    ];
    return facts.flatMap(([key, label, value]) => (value === '' ? [] : [{ key, label, value }]));
}
