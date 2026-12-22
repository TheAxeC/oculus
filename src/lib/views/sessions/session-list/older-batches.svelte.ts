// Layer 3, view state of SessionList.svelte beside it. The older sessions the list loads. The
// sessions payload says the last write of the newest session file it leaves unread whose session is
// not archived (`older`) and whether it holds every archived session (`archivedRead`). A filter
// that needs sessions the page has not loaded (state/sessions/folds.ts `olderAsk`: the Archived
// state, the Older choice, and a span reaching past what is loaded) sends one request that reads
// all of them (POST /api/older-sessions), and the list draws the words it draws before the first
// scan has answered until the payload that holds them has come, so a choice never shows a partial
// list; a request answered while the payload stayed what it was ends those words, as the server
// publishes before it answers. A request is sent again once it was refused, when the filter is
// asked again, and when the choice is changed away and back. Under Any time the Show older row is
// drawn while older sessions wait and the filter would show them (folds.ts `olderShown`), and its
// press asks for the next batch. A read is published on the `sessions` channel to every page, so
// what this holds is whether a request is out, what it asked, and why the last one failed.

import { untrack } from 'svelte';
import { olderAsk, olderShown, type ListFilter, type OlderAsk } from '$lib/state/sessions/folds';
import { postForRefusal } from '$lib/state/shared/answers/posted';
import { useState } from '$lib/state/client/use';

/** The route that reads the sessions a page asks for besides what is read. */
const OLDER_PATH = '/api/older-sessions';

/** What the batches are judged from: the list's filter and the minute the page is in. */
type OlderInput = { filter: () => ListFilter; now: () => number };

/**
 * Where the batches read the payload and send a request: the sessions payload, null before the
 * first, and the post of an ask, answered with the sentence of a refusal or null.
 */
type OlderSource = {
    payload: () => { older?: number; archivedRead?: true } | null;
    post: (ask: OlderAsk) => Promise<string | null>;
};

/** The page's sessions payload and its server, which the list's batches read and ask. */
function pageSource(): OlderSource {
    const {
        entities: { sessions },
        writes
    } = useState();
    return {
        payload: () => sessions(),
        post: (ask) => postForRefusal(OLDER_PATH, ask, writes)
    };
}

/**
 * The older sessions of the Sessions list over `source`, the page's unless one is given: the
 * request its filter needs, sent once for what the payload says and the filter asks, and the Show
 * older row's batch.
 */
export function useOlderBatches(input: OlderInput, source: OlderSource = pageSource()) {
    let asking = $state(false);
    let failure = $state('');
    /**
     * What the last request the filter sent was sent for, so it is not sent again for it; cleared
     * when the filter asks nothing and when a request fails, so it is then sent again.
     */
    let sentFor = '';
    /** What the last request answered was sent for, which ends the reading words while it holds. */
    let answeredFor = $state('');
    const older = $derived(source.payload()?.older ?? null);
    const archivedRead = $derived(source.payload()?.archivedRead === true);
    const ask = $derived(olderAsk(input.filter(), older, archivedRead, input.now()));
    /**
     * What a request answers: the payload's unread files, the Last active choice and whether the
     * archived sessions are asked for. The moment a span starts moves with the minute and is left
     * out, so a span's request is not sent again each minute while its payload is on its way.
     */
    const key = $derived(
        `${older}:${archivedRead}:${input.filter().active}:${ask?.archived === true}`
    );

    /**
     * Send one ask, the filter's made for `at` or the Show older row's (`at` null), and keep the
     * sentence of a refusal. Answered, the filter's ask is weighed again, since the choice may have
     * changed while the request was out.
     */
    async function send(asked: OlderAsk, at: string | null): Promise<void> {
        asking = true;
        failure = '';
        const refused = await source.post(asked);
        asking = false;
        if (refused !== null) {
            failure = refused;
            sentFor = '';
            return;
        }
        if (at !== null) answeredFor = at;
        consider();
    }

    /** Send the filter's ask, unless a request is out or the last one was sent for it. */
    function consider(): void {
        if (ask === null || asking || key === sentFor) return;
        const asked = ask;
        sentFor = key;
        void send(asked, key);
    }

    // The ask is weighed whenever it changes. A request answered weighs it again (`send`) and a
    // refused one does not, so a refused request is sent again at the next ask and not at once.
    $effect(() => {
        if (ask === null) {
            sentFor = '';
            return;
        }
        untrack(consider);
    });

    return {
        /** Whether the Show older row is drawn (folds.ts `olderShown`). */
        get shown(): boolean {
            return olderShown(input.filter(), older, archivedRead, input.now());
        },
        /**
         * Whether the list draws its reading words: before the first payload, and while the filter
         * asks for sessions the payload does not hold yet, no request of them failed, and no
         * request of them was answered with the payload left as it was.
         */
        get reading(): boolean {
            if (source.payload() === null) return true;
            return ask !== null && failure === '' && (asking || key !== answeredFor);
        },
        /** Why the last request failed, or the empty text. */
        get failure(): string {
            return failure;
        },
        /** The Show older row's press: the next batch, unless a request is out. */
        more: (): void => {
            if (!asking) void send({}, null);
        }
    };
}
