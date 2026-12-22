// Layer 3, view-state tests. The older sessions the Sessions list loads
// (views/sessions/session-list/older-batches.svelte.ts): a filter that needs sessions the page has
// not loaded sends one request that reads all it needs (the Archived state every archived session,
// the Older choice every file), the list draws its reading words until the payload that answers it
// has come, or until the request is answered with the payload unchanged, and the request is not
// sent again while it is on its way or once it is answered. A refused request is sent again when
// the filter is asked again, and so is a request when the choice is changed away and back. Any
// time sends nothing; the Show older row asks for the next batch. And when the list draws its
// empty words (session-list.ts `saysEmpty`): while it reads, and when it holds no row and no older
// session waits; a list with no row whose older sessions wait draws the Show older row alone.
//
// The server is a stub the case answers by hand, and the sessions payload a cell the case sets.

import { flushSync } from 'svelte';
import { describe, expect, it } from 'vitest';
import type { ListFilter, OlderAsk } from '../../../../src/lib/state/sessions/folds.ts';
import { useOlderBatches } from '../../../../src/lib/views/sessions/session-list/older-batches.svelte.ts';
import { saysEmpty } from '../../../../src/lib/views/sessions/session-list/session-list.ts';
import { cell, rooted } from '../../../ui/frame/rooted.svelte.ts';

const DAY = 24 * 3600e3;
const NOW = Date.parse('2026-12-13T12:00:00.000Z');

/** The filter of a case: its states and its Last active choice. */
const filter = (states: ListFilter['states'], active: ListFilter['active']): ListFilter => ({
    states,
    agents: [],
    query: '',
    active
});

/** What the payload says of the files left unread. */
type Unread = { older?: number; archivedRead?: true };

/**
 * The batches over a filter cell, a payload cell and a server stub whose answers the case gives by
 * hand.
 */
function batches(chosen: ListFilter, payload: Unread) {
    const held = cell<Unread | null>(payload);
    const picked = cell(chosen);
    const asks: OlderAsk[] = [];
    const answers: ((refused: string | null) => void)[] = [];
    const made = rooted(() =>
        useOlderBatches(
            { filter: picked.get, now: () => NOW },
            {
                payload: held.get,
                post: (ask) => {
                    asks.push(ask);
                    return new Promise((done) => answers.push(done));
                }
            }
        )
    );
    flushSync();
    return { held, picked, asks, answers, made };
}

/** Give the request `at` its answer, and let the batches take it. */
async function answer(
    answers: ((refused: string | null) => void)[],
    at: number,
    refused: string | null
): Promise<void> {
    answers[at](refused);
    await Promise.resolve();
    await Promise.resolve();
    flushSync();
}

describe('the older sessions a filter needs', () => {
    it('reads every archived session in one request, and reads until its payload comes', async () => {
        const { held, asks, answers, made } = batches(filter(['archived'], 'any'), {
            older: NOW - 3 * DAY
        });
        expect(asks).toEqual([{ archived: true }]);
        expect(made.value.reading).toBe(true);
        held.set({ older: NOW - 3 * DAY, archivedRead: true });
        flushSync();
        await answer(answers, 0, null);
        expect([asks.length, made.value.reading, made.value.shown]).toEqual([1, false, false]);
        made.stop();
    });

    it('ends its reading words when the request is answered and the payload did not change', async () => {
        const { asks, answers, made } = batches(filter(['archived'], 'any'), {
            older: NOW - 3 * DAY
        });
        await answer(answers, 0, null);
        expect([asks.length, made.value.reading, made.value.failure]).toEqual([1, false, '']);
        made.stop();
    });

    it('sends a refused request again when the filter asks again', async () => {
        const { picked, asks, answers, made } = batches(filter(['archived'], 'any'), {
            older: NOW - 3 * DAY
        });
        await answer(answers, 0, 'The sessions could not be read.');
        expect([asks.length, made.value.reading, made.value.failure]).toEqual([
            1,
            false,
            'The sessions could not be read.'
        ]);
        picked.set(filter(['archived', 'working'], 'any'));
        flushSync();
        expect([asks.length, made.value.reading]).toEqual([2, true]);
        made.stop();
    });

    it('sends the request again when the choice is changed away and back', async () => {
        const { picked, asks, answers, made } = batches(filter([], 'older'), {
            older: NOW - 3 * DAY
        });
        await answer(answers, 0, null);
        picked.set(filter([], 'any'));
        flushSync();
        picked.set(filter([], 'older'));
        flushSync();
        expect(asks).toEqual([{ since: 0 }, { since: 0 }]);
        made.stop();
    });

    it('reads every file in one request for the Older choice', async () => {
        const { held, asks, answers, made } = batches(filter([], 'older'), {
            older: NOW - 3 * DAY
        });
        expect(asks).toEqual([{ since: 0 }]);
        answers[0](null);
        await Promise.resolve();
        held.set({});
        flushSync();
        expect([asks.length, made.value.reading, made.value.shown]).toEqual([1, false, false]);
        made.stop();
    });

    it('sends nothing under Any time, and the Show older row asks for the next batch', () => {
        const { asks, made } = batches(filter([], 'any'), { older: NOW - 3 * DAY });
        expect([asks.length, made.value.reading, made.value.shown]).toEqual([0, false, true]);
        made.value.more();
        expect(asks).toEqual([{}]);
        made.stop();
    });
});

describe('the empty words of the Sessions list', () => {
    it.each([
        { reading: true, empty: false, older: false, says: true },
        { reading: true, empty: true, older: true, says: true },
        { reading: false, empty: true, older: false, says: true },
        { reading: false, empty: true, older: true, says: false },
        { reading: false, empty: false, older: true, says: false }
    ])(
        'reading $reading, no row $empty, older waiting $older: says them $says',
        ({ reading, empty, older, says }) => {
            expect(saysEmpty(reading, empty, older)).toBe(says);
        }
    );
});
