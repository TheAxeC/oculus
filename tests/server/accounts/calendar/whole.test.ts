// Layer 2, server tests. The calendar readers read every event of the window: a provider listing is
// followed to its last page however many pages it has, a listing that names a page it already gave
// ends there, and a published file's repeating event gives its occurrences in the window however
// long before the window the series began. The providers are fetchers that answer each address
// with what the case writes, so no case reaches the network.

import { describe, expect, it } from 'vitest';
import { readGoogle } from '../../../../src/lib/server/accounts/calendar/google.ts';
import { readIcsText } from '../../../../src/lib/server/accounts/calendar/ics.ts';
import { readMicrosoft } from '../../../../src/lib/server/accounts/calendar/microsoft.ts';
import type { Fetcher } from '../../../../src/lib/server/accounts/connect/oauth.ts';

/** The window every case reads: one day. */
const WINDOW = { start: new Date('2026-12-21T00:00:00Z'), end: new Date('2026-12-22T00:00:00Z') };

/** How many pages a long listing has. */
const PAGES = 25;

/** A fetcher that answers each address with `answer` of it. */
function fetcherOf(answer: (url: URL) => unknown): Fetcher {
    return (url: string | URL | Request) => {
        const address = new URL(url instanceof Request ? url.url : url.toString());
        return Promise.resolve(Response.json(answer(address)));
    };
}

/** The arguments of one read with `fetcher`. */
function argsOf(fetcher: Fetcher) {
    return {
        token: 't',
        base: 'https://cal.test',
        key: 'k',
        label: 'work',
        window: WINDOW,
        fetcher
    };
}

/** One Google event of the window, by its id. */
function googleEvent(id: string) {
    return {
        id,
        summary: id,
        start: { dateTime: '2026-12-21T10:00:00+01:00' },
        end: { dateTime: '2026-12-21T11:00:00+01:00' }
    };
}

/** A Google calendar whose events page `token` holds one event and names the page `next` gives. */
function google(next: (page: number) => number | null) {
    return fetcherOf((url) => {
        if (url.pathname.endsWith('/calendarList')) {
            return { items: [{ selected: true, id: 'c', summary: 'C' }] };
        }
        const page = Number(url.searchParams.get('pageToken') ?? '0');
        const after = next(page);
        return {
            items: [googleEvent(`e${String(page)}`)],
            ...(after === null ? {} : { nextPageToken: String(after) })
        };
    });
}

describe('a provider listing', () => {
    it('is followed to its last page, however many pages it has', async () => {
        const fetcher = google((page) => (page + 1 < PAGES ? page + 1 : null));
        const read = await readGoogle(argsOf(fetcher));
        expect(read.events).toHaveLength(PAGES);
        const graph = fetcherOf((url) => {
            if (url.pathname.endsWith('/me/calendars')) return { value: [{ id: 'c', name: 'C' }] };
            const page = Number(url.searchParams.get('page') ?? '0');
            const event = {
                id: `e${String(page)}`,
                start: { dateTime: '2026-12-21T10:00:00.0000000' },
                end: { dateTime: '2026-12-21T11:00:00.0000000' }
            };
            const link = `https://cal.test/me/calendars/c/calendarView?page=${String(page + 1)}`;
            return { value: [event], ...(page + 1 < PAGES ? { '@odata.nextLink': link } : {}) };
        });
        expect((await readMicrosoft(argsOf(graph))).events).toHaveLength(PAGES);
    });

    it('ends on a page it already gave', async () => {
        const fetcher = google((page) => (page === 2 ? 1 : page + 1));
        const read = await readGoogle(argsOf(fetcher));
        expect(read.events.map((one) => one.title)).toEqual(['e0', 'e1', 'e2']);
    });
});

/** A published calendar of one event that repeats by `rule` from `start`, an hour long. */
function published(start: string, rule: string): string {
    return [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'BEGIN:VEVENT',
        'UID:series',
        `DTSTART:${start}`,
        'DURATION:PT1H',
        `RRULE:${rule}`,
        'SUMMARY:Series',
        'END:VEVENT',
        'END:VCALENDAR'
    ].join('\r\n');
}

describe('a repeating event of a published calendar', () => {
    it('gives its occurrences in the window however long before it the series began', () => {
        const args = { key: 'k', label: 'work', window: WINDOW };
        const hourly = readIcsText(published('20200101T003000Z', 'FREQ=HOURLY'), args);
        expect(hourly.events.map((one) => one.start)).toEqual([
            '2026-12-20T23:30:00+00:00',
            ...Array.from({ length: 24 }, (_, hour) => `2026-12-21T${pad(hour)}:30:00+00:00`)
        ]);
        const daily = readIcsText(published('19000101T090000Z', 'FREQ=DAILY'), args);
        expect(daily.events.map((one) => one.start)).toEqual(['2026-12-21T09:00:00+00:00']);
    });
});

/** A number written with two digits. */
function pad(value: number): string {
    return String(value).padStart(2, '0');
}
