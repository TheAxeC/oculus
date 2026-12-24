// Layer 2, client state, pure. What a Focus tab keeps in its instance state, beside the records it
// is drawn from: its folds, the picks of its filter line and the five windows of that line, each
// read field by field, a missing or unreadable field read as a new tab's start, so a reload and a
// move of the tab keep them and an older tab's state reads as a new tab's where its fields are not
// of this shape.
//
// The folds are kept in two lists: what starts open and is closed (`closed`), and what starts
// closed and is open (`opened`). The picks are kept under `picks`: Mine only (`mine`) and, as a
// project board keeps its bar's, the included (`filters`) and the excluded (`excluded`) values of
// the line's Role, Tier, Pillar and Hub groups by facet; the rule that applies them is filter.ts.
// The windows are kept under `windows`, apart from the picks, so the board a name of the Awaiting
// box opens carries the picks alone: how far back an overdue task and how far ahead a dated line of
// each kind is listed, each a count of its choices or `null` for any, which lists every line. Clear
// all sets the picks and the windows back to a new tab's (`clearedTab`), and is drawn while one of
// them differs (`tabSet`).

import { z } from 'zod';
import { byKey } from '../../../data/helpers/guards.ts';
import {
    fieldItemsShape,
    mapShape,
    readAs,
    stringItemsShape
} from '../../../data/shapes/shapes.ts';
import { plural, t } from '../../shared/words/text.ts';
import type { FilterGroup } from '../board/filter-menu.ts';
import { withoutExcluded } from '../board/state.ts';

/**
 * What of the Focus board folds, by the key its fold is kept under: the command center, the tasks
 * and the findings by their names, a line of Needs attention or At a glance that folds open to the
 * items it covers as `attention:<view>:<line>`, the line of At a glance that lists the hidden tasks
 * as `HIDDEN_TASKS`, each group of cards by the key `groupFold` makes for it, and each group of the
 * findings section as `findings:<group>`.
 */
export type FoldKey =
    | 'command'
    | 'tasks'
    | 'band'
    | 'findings'
    | `attention:${string}`
    | `cluster:${string}`
    | `lane:${string}`
    | `findings:${string}`;

/**
 * The fold key of the line that says every task is hidden. It starts closed as every `attention:`
 * key does, and holds one colon where a view's line holds two, so it is no view's line.
 */
export const HIDDEN_TASKS = 'attention:hidden_tasks' satisfies FoldKey;

/**
 * The key of a Focus tab's state that holds `true` while its findings section is to be scrolled
 * into view, which the section clears once it is or while it has nothing to draw.
 */
const FINDINGS_REVEAL = 'findingsReveal';

/**
 * The fold key of a group of cards on the Focus board: a `columns` cluster's is `cluster:<key>`, a
 * lane's section of a `full_width` cluster `lane:<lane key>`, and the band's `band`. The prefixes
 * keep a hub's cluster or lane key from naming the command center, the tasks or a line of the
 * command center.
 */
export function groupFold(kind: 'cluster' | 'lane' | 'band', key = ''): FoldKey {
    return kind === 'band' ? 'band' : `${kind}:${key}`;
}

/**
 * The two lists a Focus tab's saved state keeps its folds in: what starts open and is closed, and
 * what starts closed and is open. A wrong value names none.
 */
const foldsShape = z.object({ closed: fieldItemsShape, opened: fieldItemsShape });

/**
 * The list one fold is kept in: `opened` for a line of Needs attention or At a glance and a group
 * of the findings section, which start closed.
 */
function foldList(key: FoldKey): 'closed' | 'opened' {
    return key.startsWith('attention:') || key.startsWith('findings:') ? 'opened' : 'closed';
}

/**
 * Whether a fold is open in a Focus tab's state: a line of Needs attention or At a glance or a
 * group of the findings section while `opened` names it, anything else until `closed` names it.
 */
export function foldOpen(state: unknown, key: FoldKey): boolean {
    const list = foldList(key);
    const named = (readAs(foldsShape, state)?.[list] ?? []).includes(key);
    return list === 'opened' ? named : !named;
}

/** The tab's state with one fold turned over, and every other key of it kept. */
export function foldToggled(state: unknown, key: FoldKey): Record<string, unknown> {
    const list = foldList(key);
    const named = readAs(foldsShape, state)?.[list] ?? [];
    return {
        ...(readAs(mapShape, state) ?? {}),
        [list]: named.includes(key) ? named.filter((one) => one !== key) : [...named, key]
    };
}

/**
 * The tab's state with its findings section open and asked to be scrolled into view, which the
 * status bar's findings item asks of Focus; every other key of it kept.
 */
export function findingsRevealed(state: unknown): Record<string, unknown> {
    const open = foldOpen(state, 'findings') ? state : foldToggled(state, 'findings');
    return { ...(readAs(mapShape, open) ?? {}), [FINDINGS_REVEAL]: true };
}

/** Whether the tab's state asks for its findings section to be scrolled into view. */
export function findingsReveal(state: unknown): boolean {
    return readAs(mapShape, state)?.[FINDINGS_REVEAL] === true;
}

/** The tab's state once its findings section is in view, every other key of it kept. */
export function findingsInView(state: unknown): Record<string, unknown> {
    const held = readAs(mapShape, state) ?? {};
    return Object.fromEntries(Object.entries(held).filter(([key]) => key !== FINDINGS_REVEAL));
}

/** The facets of the filter line's groups, in the order the line draws them. */
export const FOCUS_FACETS = ['role', 'tier', 'pillar', 'hub'] as const;

/**
 * The picks of the filter line: whether Mine only is on, and the values each of its groups includes
 * and excludes, by facet; a value is in at most one of the two lists of its facet.
 */
export type FocusFilter = {
    mine: boolean;
    filters: Record<string, string[]>;
    excluded: Record<string, string[]>;
};

/** The picks of a new tab, made anew at each call: Mine only on, nothing included or excluded. */
function startFilter(): FocusFilter {
    return { mine: true, filters: {}, excluded: {} };
}

/** The key of a Focus tab's instance state the picks are kept under. */
const PICKS = 'picks';

/** One saved map of values by facet; a key that is no facet and an empty list are dropped. */
function readFacets(saved: unknown): Record<string, string[]> {
    const held = readAs(mapShape, saved) ?? {};
    return Object.fromEntries(
        FOCUS_FACETS.flatMap((facet) => {
            const values = stringItemsShape.parse(held[facet]);
            return values.length > 0 ? [[facet, values]] : [];
        })
    );
}

/**
 * The picks a tab's instance state holds, each field read apart: Mine only on unless it is saved
 * off, and a value saved both included and excluded read as excluded.
 */
export function focusFilter(state: unknown): FocusFilter {
    const held = readAs(mapShape, readAs(mapShape, state)?.[PICKS]) ?? {};
    const excluded = readFacets(held.excluded);
    return {
        mine: held.mine !== false,
        filters: withoutExcluded(readFacets(held.filters), excluded),
        excluded
    };
}

/** The tab's state with the picks set to `filter`, and every other key of it kept. */
export function withFocusFilter(state: unknown, filter: FocusFilter): Record<string, unknown> {
    return { ...(readAs(mapShape, state) ?? {}), [PICKS]: filter };
}

/**
 * The five windows of the filter line, each a count of days (of months for `calls`) or null for
 * any: how far ahead the command center lists a record's date (`deadlines`), a lead's closing day
 * (`leads`) and a call with only a usual month (`calls`), and how far back (`overdue`) and ahead
 * (`ahead`) the tasks section lists a dated line.
 */
export type FocusWindows = {
    deadlines: number | null;
    leads: number | null;
    calls: number | null;
    overdue: number | null;
    ahead: number | null;
};

/** The names of the windows, in the order the line draws them. */
const WINDOWS = ['deadlines', 'leads', 'calls', 'overdue', 'ahead'] as const;

type WindowName = (typeof WINDOWS)[number];

/**
 * The windows of a new tab: 90 days, 21 days, 1 month, any and any. Frozen, and read only to
 * compare with; a tab's state and a page are handed a copy, `startWindows()`.
 */
const START_WINDOWS: Readonly<FocusWindows> = Object.freeze({
    deadlines: 90,
    leads: 21,
    calls: 1,
    overdue: null,
    ahead: null
});

/** The windows of a new tab, made anew at each call. */
export function startWindows(): FocusWindows {
    return { ...START_WINDOWS };
}

/** The choices of each window, in the order its list draws them, any last. */
const CHOICES: Record<WindowName, readonly (number | null)[]> = {
    deadlines: [30, 60, 90, 180, 365, null],
    leads: [7, 14, 21, 30, 60, null],
    calls: [1, 2, 3, 6, 12, null],
    overdue: [7, 14, 30, 90, null],
    ahead: [7, 14, 30, 90, null]
};

/** The key of a Focus tab's instance state the windows are kept under. */
const KEPT_WINDOWS = 'windows';

/**
 * The windows a tab's instance state holds, each read apart: a saved value among its choices, and
 * the start for a missing one or one that is not.
 */
export function focusWindows(state: unknown): FocusWindows {
    const held = readAs(mapShape, readAs(mapShape, state)?.[KEPT_WINDOWS]) ?? {};
    const read = (name: WindowName): number | null => {
        const saved = held[name];
        const known = CHOICES[name].find((one) => one === saved);
        return known === undefined ? START_WINDOWS[name] : known;
    };
    return {
        deadlines: read('deadlines'),
        leads: read('leads'),
        calls: read('calls'),
        overdue: read('overdue'),
        ahead: read('ahead')
    };
}

/** The tab's state with the windows set to `windows`, and every other key of it kept. */
export function withWindows(state: unknown, windows: FocusWindows): Record<string, unknown> {
    return { ...(readAs(mapShape, state) ?? {}), [KEPT_WINDOWS]: windows };
}

/** The id a choice of a window is picked by: its count, or `any`. */
function choiceId(value: number | null): string {
    return value === null ? 'any' : String(value);
}

/** The words of one choice of a window: its count of days or months, or any. */
function choiceWords(name: WindowName, value: number | null): string {
    if (value === null) return t('focus.window_any');
    if (name === 'calls') return plural('focus.window_months', value, value);
    return plural('focus.window_days', value, value);
}

/** The heading of a window's button and list. */
function windowHeading(name: WindowName): string {
    if (name === 'deadlines') return t('focus.window_deadlines');
    if (name === 'leads') return t('focus.window_leads');
    if (name === 'calls') return t('focus.window_calls');
    if (name === 'overdue') return t('focus.window_overdue');
    return t('focus.window_ahead');
}

/**
 * The windows as groups of single choices, in the line's order: each headed by its name, its
 * choices with the one in force ticked, so its button reads "Deadlines: 90 days".
 */
export function windowGroups(windows: FocusWindows): FilterGroup[] {
    return WINDOWS.map((name) => ({
        id: name,
        heading: windowHeading(name),
        tone: '',
        items: CHOICES[name].map((value) => ({
            id: choiceId(value),
            label: choiceWords(name, value),
            count: 0,
            active: windows[name] === value,
            excluded: false,
            tone: ''
        }))
    }));
}

/**
 * The windows with the window `group` set to the choice of id `id`; an id that names no window or
 * no choice of it changes nothing.
 */
export function withWindow(windows: FocusWindows, group: string, id: string): FocusWindows {
    const name = WINDOWS.find((one) => one === group);
    if (name === undefined) return windows;
    const value = CHOICES[name].find((one) => choiceId(one) === id);
    return value === undefined ? windows : { ...windows, [name]: value };
}

/**
 * The windows a row is counted hidden against: each window at its start where it is there, so a row
 * its start leaves out is not counted, and any where it differs, so a row the window in force
 * leaves out is.
 */
export function countedWindows(windows: FocusWindows): FocusWindows {
    const at = (name: WindowName): number | null =>
        windows[name] === START_WINDOWS[name] ? START_WINDOWS[name] : null;
    return {
        deadlines: at('deadlines'),
        leads: at('leads'),
        calls: at('calls'),
        overdue: at('overdue'),
        ahead: at('ahead')
    };
}

/**
 * Whether a pick of the line differs from a new tab's start, which draws Clear all: a window not at
 * its start, Mine only off while it is drawn (`named`), or a value included or excluded in a group
 * the line draws (`drawn`, the facets of its groups).
 */
export function tabSet(
    filter: FocusFilter,
    windows: FocusWindows,
    named: boolean,
    drawn: readonly string[]
): boolean {
    if (WINDOWS.some((name) => windows[name] !== START_WINDOWS[name])) return true;
    if (named && !filter.mine) return true;
    const picked = (map: Record<string, string[]>): boolean =>
        drawn.some((facet) => (byKey(map, facet) ?? []).length > 0);
    return picked(filter.filters) || picked(filter.excluded);
}

/** The tab's state with the picks and the windows of a new tab, its folds and the rest kept. */
export function clearedTab(state: unknown): Record<string, unknown> {
    return withWindows(withFocusFilter(state, startFilter()), startWindows());
}
