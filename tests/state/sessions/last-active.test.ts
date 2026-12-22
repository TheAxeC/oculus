// Layer 2, client state test. The Last active choice of the Sessions list's filter
// (state/sessions/folds.ts `keptByFilter`): Any time keeps every row, Today the rows last active
// since the local midnight of now, Last 7 days and Last 30 days the rows last active within that
// many days of now, and Older the rows last active more than 30 days before now. What a filter
// asks the server to read of the sessions the page has not loaded (`olderAsk`), in one request: a
// span reaching past what is loaded asks for every file back to its start, Older for every file,
// and the Archived state for every archived session while they are not all read; Any time asks for
// nothing, since the Show older row loads the rest. And whether the Show older row is drawn
// (`olderShown`): only where the filter would show what the row loads.

import { describe, expect, it } from 'vitest';
import {
    keptByFilter,
    olderAsk,
    olderShown,
    type ListActiveKey,
    type ListFilter
} from '../../../src/lib/state/sessions/folds.ts';
import { record } from '../../fixtures/sessions-fixture.ts';

const HOUR = 3600e3;
const DAY = 24 * HOUR;
/** Local noon, so a row of twenty hours ago was last active on the day before. */
const NOW = new Date(2026, 11, 13, 12, 0, 0).getTime();
const ago = (ms: number): string => new Date(NOW - ms).toISOString();

const ROWS = [
    record('hour', { lastActivity: ago(HOUR) }),
    record('yesterday', { lastActivity: ago(20 * HOUR) }),
    record('five-days', { lastActivity: ago(5 * DAY) }),
    record('twenty-days', { lastActivity: ago(20 * DAY) }),
    record('forty-days', { lastActivity: ago(40 * DAY) })
];

/** The filter with only its Last active choice and its states set. */
const filter = (active: ListActiveKey, states: ListFilter['states'] = []): ListFilter => ({
    states,
    agents: [],
    query: '',
    active
});

describe('the Last active choice of the Sessions filter', () => {
    it.each([
        { active: 'any', kept: ['hour', 'yesterday', 'five-days', 'twenty-days', 'forty-days'] },
        { active: 'today', kept: ['hour'] },
        { active: 'week', kept: ['hour', 'yesterday', 'five-days'] },
        { active: 'month', kept: ['hour', 'yesterday', 'five-days', 'twenty-days'] },
        { active: 'older', kept: ['forty-days'] }
    ] as const)('$active keeps the rows last active in its span', ({ active, kept }) => {
        const found = ROWS.filter((row) => keptByFilter(row, false, filter(active), NOW));
        expect(found.map((row) => row.id)).toEqual(kept);
    });
});

/** When the newest file left unread was written, by the words a row names it with. */
const UNREAD = {
    'three days ago': NOW - 3 * DAY,
    'forty days ago': NOW - 40 * DAY,
    none: null
};

/** The filter a row of the tables names: a Last active choice, or the Archived state alone. */
const chosen = (choice: ListActiveKey | 'archived'): ListFilter =>
    choice === 'archived' ? filter('any', ['archived']) : filter(choice);

describe('what a filter asks the server to read', () => {
    it.each([
        { choice: 'any', unread: 'three days ago', read: false, asked: null },
        { choice: 'today', unread: 'three days ago', read: false, asked: null },
        { choice: 'week', unread: 'three days ago', read: false, asked: { since: NOW - 7 * DAY } },
        {
            choice: 'month',
            unread: 'three days ago',
            read: false,
            asked: { since: NOW - 30 * DAY }
        },
        { choice: 'month', unread: 'forty days ago', read: false, asked: null },
        { choice: 'older', unread: 'three days ago', read: false, asked: { since: 0 } },
        { choice: 'older', unread: 'none', read: false, asked: null },
        { choice: 'archived', unread: 'three days ago', read: false, asked: { archived: true } },
        { choice: 'archived', unread: 'three days ago', read: true, asked: null },
        { choice: 'archived', unread: 'none', read: false, asked: { archived: true } }
    ] as const)(
        '$choice, the newest unread file written $unread, archived read: $read, asks $asked',
        ({ choice, unread, read, asked }) => {
            expect(olderAsk(chosen(choice), UNREAD[unread], read, NOW)).toEqual(asked);
        }
    );
});

describe('the Show older row', () => {
    it.each([
        { choice: 'any', unread: 'three days ago', read: false, shown: true },
        { choice: 'any', unread: 'none', read: false, shown: false },
        { choice: 'today', unread: 'three days ago', read: false, shown: false },
        { choice: 'week', unread: 'forty days ago', read: false, shown: false },
        { choice: 'month', unread: 'forty days ago', read: false, shown: false },
        { choice: 'older', unread: 'none', read: false, shown: false },
        { choice: 'archived', unread: 'three days ago', read: true, shown: false }
    ] as const)(
        'under $choice, the newest unread file written $unread, archived read: $read: $shown',
        ({ choice, unread, read, shown }) => {
            expect(olderShown(chosen(choice), UNREAD[unread], read, NOW)).toBe(shown);
        }
    );
});
