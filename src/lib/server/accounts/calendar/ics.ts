// Layer 2, server. One published calendar link read over the window: the file fetched from the
// address its link names, parsed with ical.js, and every event inside the window given in the
// payload's own shape.
//
// The file is RFC 5545 as Outlook, Google and every other calendar publishes it. ical.js reads it
// whole: a TZID is looked up in the file's own VTIMEZONE blocks through the parsed tree, so a
// Windows zone name such as `W. Europe Standard Time` is read by the rules the file itself gives,
// and nothing is registered in ical.js's process-wide zone service; a repeating event is expanded
// by ical.js's own iterator, which honours EXDATE, and an occurrence moved by a RECURRENCE-ID is
// read from its exception. Written here are the fetch, the mapping to CalendarEvent, and where the
// expansion of a series begins: a start computed just ahead of the window (`expansionStart`), so a
// series begun long before the window reaches it without stepping through every past occurrence,
// and taken once a start further back gives the same occurrences (`seriesOccurrences`).
//
// A time keeps the zone it was written in: an all-day event is its date alone, a timed one the wall
// clock of its zone with that zone's offset at that moment, and a floating time, which names no
// zone, the wall clock alone, which the page reads in its own zone as it reads Microsoft's.
//
// The link is the reader's key to the calendar. Nothing here logs it, and no error thrown here
// carries it or any byte of the file, so a caller may drop the message and lose nothing.

import ICAL from 'ical.js';
import type { CalendarEvent, CalendarEventStatus } from '../../../data/model/index.ts';
import { httpsLink, type Reading, type Window } from './api.ts';
import type { Fetcher } from '../connect/oauth.ts';

/** What one read is given: the account's key and label, and the window. */
export type IcsArgs = {
    /** The account's key, which prefixes every event id so two accounts cannot collide. */
    key: string;
    /** The account's label, which names the calendar when the file names none. */
    label: string;
    window: Window;
};

/** The id the one calendar of a published link carries, since the file names no id of its own. */
const CALENDAR_ID = 'ics';

/** The wall-clock span of one step of a frequency whose steps are all as long, in seconds. */
const STEP_SECONDS: Record<string, number | undefined> = {
    SECONDLY: 1,
    MINUTELY: 60,
    HOURLY: 3600,
    DAILY: 86400,
    WEEKLY: 7 * 86400
};

/** The span of one step of a frequency counted in months. */
const STEP_MONTHS: Record<string, number | undefined> = { MONTHLY: 1, YEARLY: 12 };

/** The address a published link is fetched at: `webcal://` is the same address over https. */
export function icsAddress(link: string): string {
    return link.replace(/^webcal:/i, 'https:');
}

const pad = (value: number, width = 2): string => String(value).padStart(width, '0');

/**
 * One end of an event as the payload writes it: the date of an all-day event, the wall clock with
 * its zone's offset for a timed one, and the wall clock alone for a floating one.
 */
function stamp(time: ICAL.Time): string {
    const date = `${pad(time.year, 4)}-${pad(time.month)}-${pad(time.day)}`;
    if (time.isDate) return date;
    const clock = `${date}T${pad(time.hour)}:${pad(time.minute)}:${pad(time.second)}`;
    if (time.zone === ICAL.Timezone.localTimezone) return clock;
    const offset = time.utcOffset();
    const minutes = Math.abs(offset) / 60;
    const sign = offset < 0 ? '-' : '+';
    return `${clock}${sign}${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
}

/** The three event states the file may name, and nothing when it named something else. */
function statusOf(value: unknown): CalendarEventStatus | undefined {
    const status = typeof value === 'string' ? value.toLowerCase() : '';
    return status === 'confirmed' || status === 'tentative' || status === 'cancelled'
        ? status
        : undefined;
}

/** A text property of a component, or undefined when it has none or it is empty. */
function text(component: ICAL.Component, name: string): string | undefined {
    const value = component.getFirstPropertyValue(name);
    return typeof value === 'string' && value !== '' ? value : undefined;
}

/**
 * Whether an occurrence from `start` to `end` falls inside the window at all: it starts before the
 * window ends and ends after it starts, or, taking no time, starts inside it.
 */
function inside(start: ICAL.Time, end: ICAL.Time, window: Window): boolean {
    const from = start.toJSDate().getTime();
    const to = Math.max(from, end.toJSDate().getTime());
    if (from >= window.end.getTime()) return false;
    return to === from ? from >= window.start.getTime() : to > window.start.getTime();
}

/**
 * Where the expansion of a repeating event may begin: its own start moved forward by whole periods
 * of its rule (the frequency times the interval) to a start whose occurrence ends before the window
 * opens, `back` periods and one more short of the last such start, so a shift of the clock cannot
 * carry it past. The rule repeats period by period from such a start, so the first occurrence in
 * the window is reached by computing the move rather than by stepping every occurrence before it.
 * A rule with a COUNT is counted from the event's own start and an event of more than one rule has
 * no one period, so both begin at the event's own start: the count ends the first, the window the
 * second.
 */
function expansionStart(event: ICAL.Event, window: Window, back: number): ICAL.Time {
    const start = event.startDate;
    const rules = event.component.getAllProperties('rrule');
    const rule: unknown = rules.length === 1 ? rules[0].getFirstValue() : undefined;
    if (!(rule instanceof ICAL.Recur) || rule.count) return start;
    const every = Math.max(1, rule.interval);
    const latest = window.start.getTime() - event.duration.toSeconds() * 1000;
    const seconds = STEP_SECONDS[rule.freq];
    if (seconds !== undefined) {
        const step = seconds * every * 1000;
        const before = latest - step * (1 + back);
        // The move is in wall-clock time, which a change of the zone's offset puts past the time
        // it was counted for; it is counted again by the excess until it lands before.
        let periods = Math.floor((before - start.toJSDate().getTime()) / step);
        while (periods > 0) {
            const span = periods * every * seconds;
            const moved = start.clone();
            moved.adjust(Math.floor(span / 86400), 0, 0, span % 86400);
            const excess = moved.toJSDate().getTime() - before;
            if (excess <= 0) return moved;
            periods -= Math.ceil(excess / step);
        }
        return start;
    }
    const months = STEP_MONTHS[rule.freq];
    if (months === undefined) return start;
    const end = new Date(latest);
    const apart = (end.getUTCFullYear() - start.year) * 12 + end.getUTCMonth() + 1 - start.month;
    // A start on a day the moved month does not have is no start, so the move is one period less.
    const first = Math.floor(apart / (months * every)) - 1 - back;
    for (let periods = first; periods > 0; periods -= 1) {
        const total = start.month - 1 + periods * months * every;
        const year = start.year + Math.floor(total / 12);
        const month = (total % 12) + 1;
        if (start.day > ICAL.Time.daysInMonth(month, year)) continue;
        const moved = start.clone();
        moved.year = year;
        moved.month = month;
        return moved;
    }
    return start;
}

/** The occurrences an iterator of the series from `from` gives before the window's end. */
function occurrencesFrom(event: ICAL.Event, from: ICAL.Time, window: Window): ICAL.Time[] {
    const steps = event.iterator(from);
    const found: ICAL.Time[] = [];
    for (;;) {
        // Once the series has ended, `next` gives nothing and the expansion says it is complete.
        const next = steps.next();
        if (steps.complete) return found;
        if (next.toJSDate().getTime() >= window.end.getTime()) return found;
        found.push(next);
    }
}

/** Whether two lists of occurrences name the same times in the same order. */
function sameTimes(one: ICAL.Time[], other: ICAL.Time[]): boolean {
    return one.length === other.length && one.every((time, at) => time.compare(other[at]) === 0);
}

/**
 * The occurrences of a series before the window's end, expanded from a moved start
 * (`expansionStart`). From a start that is not one of its own occurrences, ical.js's iterator can
 * give a first stretch the series does not have: it can leave out the first hour a BYHOUR names,
 * or give the first of March in the years after it for a BYMONTHDAY February lacks. So an
 * expansion is taken only when one from a start further back gives the same occurrences from the
 * later start on; until the two agree the start goes back twice as far, at the most to the event's
 * own start, which is the series itself.
 */
function seriesOccurrences(event: ICAL.Event, window: Window): ICAL.Time[] {
    let from = expansionStart(event, window, 0);
    let found = occurrencesFrom(event, from, window);
    for (let back = 1; from.compare(event.startDate) !== 0; back *= 2) {
        const earlier = expansionStart(event, window, back);
        const again = occurrencesFrom(event, earlier, window);
        const later = from;
        const fromLater = again.filter((time) => time.compare(later) >= 0);
        if (sameTimes(fromLater, found)) return found;
        from = earlier;
        found = again;
    }
    return found;
}

/** The name of the file's one calendar: the name the file gives it, or the account's label. */
function calendarName(root: ICAL.Component, label: string): string {
    return text(root, 'x-wr-calname') ?? label;
}

/** One occurrence in the payload's shape, read from the component that describes it. */
function eventOf(
    args: IcsArgs,
    calendar: string,
    id: string,
    item: ICAL.Event,
    start: ICAL.Time,
    end: ICAL.Time
): CalendarEvent {
    const component = item.component;
    const location = text(component, 'location');
    const link = httpsLink(text(component, 'url'));
    const status = statusOf(component.getFirstPropertyValue('status'));
    return {
        id,
        account: args.label,
        calendar,
        title: text(component, 'summary') ?? '',
        start: stamp(start),
        end: stamp(end),
        allDay: start.isDate,
        ...(location === undefined ? {} : { location }),
        ...(link === undefined ? {} : { link }),
        ...(status === undefined ? {} : { status })
    };
}

/**
 * The calendar of one published file and every event of it inside the window, in the file's order.
 * A text that is not a calendar throws, with a message that carries none of the text.
 */
export function readIcsText(body: string, args: IcsArgs): Reading {
    let root: ICAL.Component;
    try {
        root = new ICAL.Component(ICAL.parse(body) as unknown[]);
    } catch {
        throw new Error('ics: the answer is not a calendar');
    }
    if (root.name !== 'vcalendar') throw new Error('ics: the answer is not a calendar');
    const calendar = calendarName(root, args.label);
    const components = root.getAllSubcomponents('vevent');
    const moved = components.filter((one) => one.hasProperty('recurrence-id'));
    const masters = new Set(
        components.filter((one) => !one.hasProperty('recurrence-id')).map((one) => text(one, 'uid'))
    );
    const events: CalendarEvent[] = [];
    components.forEach((component, index) => {
        const uid = text(component, 'uid') ?? String(index);
        const exception = component.hasProperty('recurrence-id');
        // An occurrence moved from a series is read from the series; one whose series is not in
        // the file is an event of its own.
        if (exception && masters.has(text(component, 'uid'))) return;
        const event = new ICAL.Event(component, {
            strictExceptions: true,
            exceptions: exception
                ? []
                : moved.filter((one) => text(one, 'uid') === text(component, 'uid'))
        });
        const base = `${args.key}-${CALENDAR_ID}-${uid}`;
        if (!event.isRecurring()) {
            const id = exception ? `${base}-${event.recurrenceId.toString()}` : base;
            if (inside(event.startDate, event.endDate, args.window)) {
                events.push(eventOf(args, calendar, id, event, event.startDate, event.endDate));
            }
            return;
        }
        for (const next of seriesOccurrences(event, args.window)) {
            const details = event.getOccurrenceDetails(next);
            if (!inside(details.startDate, details.endDate, args.window)) continue;
            events.push(
                eventOf(
                    args,
                    calendar,
                    `${base}-${next.toString()}`,
                    details.item,
                    details.startDate,
                    details.endDate
                )
            );
        }
    });
    return { calendars: [{ id: CALENDAR_ID, name: calendar }], events };
}

/**
 * One published link read over the window. A refused answer, a failed fetch or a text that is not a
 * calendar throws; the message of what this module throws names neither the link nor the file.
 */
export async function readIcs(
    link: string,
    args: IcsArgs & { fetcher: Fetcher }
): Promise<Reading> {
    const response = await args.fetcher(icsAddress(link), {
        headers: { accept: 'text/calendar' }
    });
    if (!response.ok) throw new Error(`ics: ${response.status}`);
    return readIcsText(await response.text(), args);
}
