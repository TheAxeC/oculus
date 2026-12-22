// Layer 2, client state. The Search view's end of GET /api/search and of the replace: what one tab
// is asking for, what the last run answered, whether a run or a replace is in flight, and what the
// last replace said.
//
// The query, the root, the toggles and the replace row are the instance's own state, so two Search
// tabs side by side are two searches. What is not saved is what a run found and what is in flight:
// a page restored from storage has no request out, whatever it held when it was written.
//
// The request carries the write token, since the auth rule puts a read of every file of every
// served root behind it, and the query is checked here before it is sent through the same rule the
// server checks it with (data/helpers/search/query.ts), so a refusal is a sentence rather than a
// round trip. The server answers a refusal as a word and every sentence is worded here. The answer
// is streamed a file at a time (state/sources/search/search.ts `streamedLines`), and the files that
// arrived are added to those the run has found at most once a drawn frame, so the results grow
// while the search runs and a file is read once however many come after it. What a run has found is
// the page's own, while the run goes on and after it, and a Dismiss or a Replace changes it there;
// the end brings the time and the roots that failed. None of it is in the tab's saved state, which
// holds the query that ran, so a page opened again runs that query again when the tab is drawn
// (`runAgain`).
//
// `names` is the same endpoint asked for the names of every file under the served roots
// (`list=names`), which the palette's file mode matches on the page. It hands each part of the list
// on as it arrives, then answers the roots whose list failed, or the sentence for the refusal or
// failure, and is not tied to a tab: the palette that asked ends it. `fileMatcher` makes a matcher
// whose web worker takes the parts as they come and matches the palette's queries against them
// (file-matcher.svelte.ts), and the palette that made it ends it.
//
// A replace is posted as POST /api/ops `replace` over the hits of the answer, named by the query
// the answer was found by. One replace is out at a time. A file a source tab holds unsaved text of
// is left out of it. The answer carries the hits of every file the replace wrote as they are after
// the write, and they take the place of that file's hits in the tab's answer (hits.ts,
// `applyRereads`), so the hits left in a written file are named by the lines and places they have
// now. An answer of a tab that closed, or of an answer the tab has since replaced by a new run,
// writes nothing into the tab.

import { z } from 'zod';
import { readAs, readJson } from '../../../data/shapes/shapes.ts';
import {
    failedRootsOf,
    namesOf,
    parseSearchState,
    queryOf,
    dueAgain,
    ranOf,
    sameRun,
    remembered,
    rereadsOf,
    streamedEnd,
    streamedFile,
    streamedLines,
    type Dismissed,
    type ReplaceQuery,
    type SearchAnswer,
    type SearchFile,
    type SearchMode,
    type SearchRecord,
    type SearchState
} from './search.ts';
import type { NamesRoot, SearchEnd } from '../../../data/model/index.ts';
import {
    refusalFrom,
    namesUrl,
    refusalOf,
    searchUrl,
    type SearchQuery,
    type SearchRefusal
} from '../../../data/helpers/search/query.ts';
import type { InstanceStates, WritesStore } from '../../shared/stores/shapes.ts';
import { t } from '../../shared/words/text.ts';
import { refusedAnswer } from '../../shared/answers/answers.ts';
import type { ExplorerStore } from '../explorer/ops.svelte.ts';
import { nameOf } from '../explorer/file-type.ts';
import type { DiffSubject } from '../repositories/diff/subject.ts';
import { previewSubject } from '../repositories/diff/replace-preview.ts';
import {
    applyRereads,
    dismissedOf,
    focusAfter,
    pickedFiles,
    replaceRequest,
    replaceScope,
    rowAfter,
    rowFor,
    totals,
    without,
    type Chosen,
    type ReplaceScope
} from './hits.ts';
import { replaceDone, replaceQuestion, replaceStopped } from './words.ts';
import { createFileMatcher, type FileMatcher } from './file-matcher.svelte.ts';

/** A refusal's body: the word it answers, and the reason a pattern was refused. */
const refusalBodyShape = z.object({
    error: z.string().optional().catch(undefined),
    reason: z.string().optional().catch(undefined)
});

/**
 * One value of a streamed answer: a file of a search, a part of a list of names, the end, or the
 * word of a refusal the run came to.
 */
const streamValueShape = refusalBodyShape.extend({
    file: z.unknown().optional(),
    names: z.unknown().optional(),
    done: z.unknown().optional()
});

/** What each refusal is said with. The keys are literals, as every catalog read in the tree is. */
function refusalWords(refused: SearchRefusal, reason: string): string {
    if (refused === 'empty') return t('search.refused_empty');
    if (refused === 'outside') return t('search.refused_outside');
    if (refused === 'missing') return t('search.refused_missing');
    if (refused === 'token') return t('search.refused_token');
    if (refused === 'pattern') return t('search.refused_pattern', reason);
    return t('search.refused_unknown_root');
}

/** What the last replace of a tab said, and whether it was a refusal. */
type ReplaceSaid = { text: string; refused: boolean };

/** What a replace came to for the view: the row to focus once it landed, and what it said. */
type ReplaceResult = { focus: string };

/**
 * What the store needs of the diff panes: to open one beside the Search tab that asks for it, and
 * whether a Replace Preview is open, which is when a replace goes on to the next hit's preview.
 */
type Previews = {
    open: (subject: DiffSubject, label: string, asker: string) => void;
    shown: () => boolean;
};

/** The hits of a tag's search that the tag index holds, from the files a run answered. */
type Tagged = (tag: string, files: SearchFile[]) => SearchFile[];

/** What a run has found so far: its answer, the query it was made with, and the hits left out. */
type Found = { answer: SearchAnswer; ran: ReplaceQuery; dismissed: Dismissed[] };

/** A box of the Search view that a key asks the focus for. */
type FocusTarget = 'query' | 'replace';

/** The box a tab was asked to focus, with a number that changes at every ask. */
type FocusRequest = { target: FocusTarget; seq: number };

/** One client's searches, one state per Search tab. */
export type SearchStore = {
    /** What this tab holds: its query, its toggles, its last answer. */
    searchState: (id: string) => SearchState;
    /** Change part of what this tab holds, leaving the rest. */
    setSearchState: (id: string, changes: Partial<SearchRecord>) => void;
    /** Whether a run is in flight for this tab. */
    searchRunning: (id: string) => boolean;
    /** Run this tab's query and keep the answer. */
    runSearch: (id: string, roots: string[]) => Promise<void>;
    /**
     * Run the query a tab last ran when the page holds no answer to it and the tab still shows it,
     * as after the page was opened again, whose closing ended a run in flight as failed. A run that
     * failed on this page is left failed. Before the folders are known it does nothing.
     */
    runAgain: (id: string, roots: string[]) => Promise<void>;
    /**
     * Turn a toggle of the query over. While results are shown, or while a run is in flight, the
     * search runs again, so the preview and Replace read the answer under the toggles on screen.
     */
    toggleMode: (id: string, mode: SearchMode, roots: string[]) => Promise<void>;
    /**
     * Change what the tab searches, its root or the folder it is scoped to. As a toggle does, the
     * search runs again while results are shown or a run is in flight, so no hit of the last search
     * stands under the new scope.
     */
    rescope: (
        id: string,
        changes: Partial<Pick<SearchState, 'root' | 'under'>>,
        roots: string[]
    ) => Promise<void>;
    /** Whether a replace is in flight for this tab. */
    replaceRunning: (id: string) => boolean;
    /** What the tab's last replace said, or null. */
    replaceSaid: (id: string) => ReplaceSaid | null;
    /**
     * Replace the hits a pick names, leaving out a file with unsaved text in a source tab. The
     * answer is the row to focus once the hits are out of the answer, the empty string for none.
     */
    replaceHits: (id: string, pick: Chosen) => Promise<ReplaceResult>;
    /** Take the hits a pick names out of the tab's answer without writing; the row to focus. */
    dismissHits: (id: string, pick: Chosen) => string;
    /**
     * The question asked before Replace All over a pick, or null when the pick has nothing to
     * send, which a replace then says on its own.
     */
    replaceQuestion: (id: string, pick: Chosen) => string | null;
    /**
     * Open the Replace Preview of the file a hit is in, at the hit's line, while the replace row
     * is shown. False when it is not shown, which is when the hit opens the file itself.
     */
    previewHit: (id: string, row: string) => boolean;
    /** Ask the tab to focus one of its boxes; the replace box asks the replace row open. */
    wantFocus: (id: string, target: FocusTarget) => void;
    /** The last ask to focus a box, or null for none. */
    focusWanted: (id: string) => FocusRequest | null;
    /** The ask was carried out, so a view drawn again later does not carry it out a second time. */
    focusTaken: (id: string) => void;
    /** Forget a tab's in-flight work and what it said, for a tab that closed. */
    forgetSearch: (id: string) => void;
    /**
     * The names of every file under the served roots, for the palette's file mode, each part to
     * `onPart` as it arrives: when the list ends, the roots whose list failed, or the sentence that
     * says why there is no list. Aborting the signal ends the request.
     */
    names: (signal: AbortSignal, onPart: (part: NamesRoot) => void) => Promise<NamesRead>;
    /** A matcher in a web worker for a list of names; ending it stops the worker. */
    fileMatcher: () => FileMatcher;
};

export function createSearch(
    writes: WritesStore,
    ui: InstanceStates,
    explorer: Pick<ExplorerStore, 'replace' | 'unsaved'>,
    previews: Previews,
    tagged: Tagged,
    /** Run something at the page's next drawn frame. */
    frame: (run: () => void) => void
): SearchStore {
    const state: {
        running: string[];
        replacing: string[];
        said: Record<string, ReplaceSaid>;
        wanted: Record<string, FocusRequest | undefined>;
    } = $state({ running: [], replacing: [], said: {}, wanted: {} });
    // Counts the runs a tab has started, so a replace that lands after a new run finds the answer
    // is not the one it was made over, and the answer of a run a later one replaced writes nothing.
    const runs = new Map<string, number>();
    // The request of each tab's run in flight, aborted when a toggle starts a run in its place.
    const inFlight = new Map<string, AbortController>();
    // What the last run of each tab has found, held beside the tab's record, which is read whole at
    // every read of it. A drawn frame hands over a new answer around the same list of files, so a
    // reader follows the answer and not the list.
    let live = $state.raw<Record<string, Found | undefined>>({});

    /**
     * The tab's record with what the page has found for it. A record another page of the workspace
     * ran another query in is not shown with this page's answer to the query before it. While this
     * page runs the query, a failure in the record is another page's, as one that closed over the
     * same run leaves, and is not shown.
     */
    function searchState(id: string): SearchState {
        const record = parseSearchState(ui.instanceState(id));
        const mine = live[id];
        const running = searchRunning(id);
        const shown = mine !== undefined && (running || sameRun(mine.ran, record.ran));
        const error = running ? '' : record.error;
        return { ...record, error, ...(shown ? mine : { answer: null, dismissed: [] }) };
    }

    /** Whether the tab is still open: a closed tab has no instance state left. */
    function open(id: string): boolean {
        return ui.instanceState(id) !== undefined;
    }

    /**
     * A search is over the folder it was scoped to only while it is over that root, so a change
     * that names a root and no folder leaves the whole root. What a replace said stays until the
     * results next change: the query edited or run again, a Replace or a Dismiss. A change to the
     * query, a toggle, the root or the scope that names no tag drops the tag the tab was opened
     * for.
     */
    function setSearchState(id: string, changes: Partial<SearchRecord>): void {
        const scoped = 'root' in changes && !('under' in changes) ? { under: '' } : {};
        const held = parseSearchState(ui.instanceState(id));
        const edited = (['q', 'word', 'case', 'regex'] as const).some(
            (key) => key in changes && changes[key] !== held[key]
        );
        if (edited) unsay(id);
        const moved = (['q', 'word', 'case', 'regex', 'root', 'under'] as const).some(
            (key) => key in changes && changes[key] !== held[key]
        );
        const untagged = moved && !('tag' in changes) ? { tag: '' } : {};
        ui.setInstanceState(id, { ...held, ...scoped, ...untagged, ...changes });
    }

    /**
     * Give the tab the files a Replace or a Dismiss left of its answer. While a run is in flight
     * they are what the run has found so far, and the files that arrive later are added to them.
     */
    function setFiles(id: string, files: SearchFile[], dismissed: Dismissed[]): void {
        const { answer, ran } = searchState(id);
        if (answer === null || ran === null) return;
        const total = searchRunning(id) ? totals(files).hits : answer.total;
        live = { ...live, [id]: { answer: { ...answer, files, total }, ran, dismissed } };
    }

    /** Make a change that alters the answer, and run again when an answer is shown or due. */
    async function changeAndRun(
        id: string,
        changes: Partial<SearchRecord>,
        roots: string[]
    ): Promise<void> {
        const held = searchState(id);
        setSearchState(id, changes);
        if (held.answer !== null || searchRunning(id)) await runSearch(id, roots, true);
    }

    async function toggleMode(id: string, mode: SearchMode, roots: string[]): Promise<void> {
        await changeAndRun(id, { [mode]: !searchState(id)[mode] }, roots);
    }

    function searchRunning(id: string): boolean {
        return state.running.includes(id);
    }

    function replaceRunning(id: string): boolean {
        return state.replacing.includes(id);
    }

    function replaceSaid(id: string): ReplaceSaid | null {
        return state.said[id] ?? null;
    }

    function say(id: string, text: string, refused: boolean): void {
        state.said = { ...state.said, [id]: { text, refused } };
    }

    function unsay(id: string): void {
        const { [id]: _gone, ...rest } = state.said;
        state.said = rest;
    }

    function forgetSearch(id: string): void {
        state.running = state.running.filter((one) => one !== id);
        state.replacing = state.replacing.filter((one) => one !== id);
        unsay(id);
        runs.delete(id);
        inFlight.get(id)?.abort();
        inFlight.delete(id);
        settle(id);
        focusTaken(id);
    }

    /** Let go of what a tab's last run has found. */
    function settle(id: string): void {
        if (live[id] === undefined) return;
        const { [id]: _over, ...rest } = live;
        live = rest;
    }

    /**
     * One run of one tab's query. A second press while one is in flight is left alone; with
     * `replacing`, the run in flight is aborted and this one takes its place, so no answer lands
     * under toggles the tab no longer shows.
     */
    async function runSearch(id: string, roots: string[], replacing = false): Promise<void> {
        if (searchRunning(id)) {
            if (!replacing) return;
            inFlight.get(id)?.abort();
            runs.set(id, (runs.get(id) ?? 0) + 1);
            state.running = state.running.filter((one) => one !== id);
        }
        const held = searchState(id);
        const query: SearchQuery = queryOf(held);
        const refused = refusalOf(query, roots);
        settle(id);
        if (refused !== null) {
            setSearchState(id, { error: refusalWords(refused, ''), ran: null });
            return;
        }
        runs.set(id, (runs.get(id) ?? 0) + 1);
        const run = runs.get(id);
        const gate = new AbortController();
        inFlight.set(id, gate);
        unsay(id);
        state.running = [...state.running, id];
        setSearchState(id, { error: '', ran: ranOf(query) });
        const current = (): boolean => open(id) && runs.get(id) === run;
        // What arrived since the tab was last drawn: the files kept, the hits a tag's index leaves
        // out, and how the stream ended.
        let kept: SearchFile[] = [];
        let dropped: Dismissed[] = [];
        const came: { end: SearchEnd | null; refusal: string | null } = {
            end: null,
            refusal: null
        };
        /** Add what arrived to what the run has found, and answer all of it. */
        const found = (): Found => {
            const now = live[id] ?? {
                answer: { files: [], total: 0, ms: 0, failed: [] },
                ran: ranOf(query),
                dismissed: []
            };
            for (const file of kept) now.answer.files.push(file);
            for (const hit of dropped) now.dismissed.push(hit);
            const total = now.answer.total + totals(kept).hits;
            kept = [];
            dropped = [];
            return { ...now, answer: { ...now.answer, total } };
        };
        let drawing = false;
        const draw = (): void => {
            drawing = false;
            if (!current() || came.end !== null || came.refusal !== null) return;
            live = { ...live, [id]: found() };
        };
        try {
            const read = await streamed(
                searchUrl(query),
                writes.writeToken(),
                gate.signal,
                (one) => {
                    if (one.file !== undefined) {
                        const file = streamedFile(one.file);
                        if (file === null) return;
                        const keep = held.tag === '' ? [file] : tagged(held.tag, [file]);
                        kept.push(...keep);
                        if (held.tag !== '') {
                            for (const hit of dismissedOf(without([file], keep))) dropped.push(hit);
                        }
                        if (!drawing) {
                            drawing = true;
                            frame(draw);
                        }
                    } else if (one.done !== undefined) {
                        came.end = streamedEnd(one.done);
                    } else if (one.error !== undefined) {
                        const word = refusalFrom(one.error) ?? 'pattern';
                        came.refusal = refusalWords(word, one.reason ?? '');
                    }
                }
            );
            if (!current()) return;
            const remember = {
                queries: remembered(held.queries, query.q),
                replaces: held.replacing ? remembered(held.replaces, held.replace) : held.replaces
            };
            const { end, refusal } = came;
            if (read.ok && refusal === null && end !== null) {
                const whole = found();
                const answer = { ...whole.answer, ms: end.ms, failed: end.failed };
                live = { ...live, [id]: { ...whole, answer } };
                setSearchState(id, { error: '', ran: ranOf(query), ...remember });
                return;
            }
            settle(id);
            setSearchState(id, {
                error: read.ok ? (refusal ?? t('search.failed')) : read.error,
                ran: read.ok ? null : ranOf(query),
                ...remember
            });
        } finally {
            if (runs.get(id) === run) {
                state.running = state.running.filter((one) => one !== id);
                inFlight.delete(id);
            }
        }
    }

    async function runAgain(id: string, roots: string[]): Promise<void> {
        const held = searchState(id);
        const failedHere = held.error !== '' && runs.has(id);
        if (searchRunning(id) || roots.length === 0 || failedHere || !dueAgain(held)) return;
        await runSearch(id, roots);
    }

    /** A pick split into the files a replace sends and those a source tab holds unsaved text of. */
    function scopeOf(files: SearchFile[], pick: Chosen): ReplaceScope {
        return replaceScope(files, pick, (file) =>
            explorer.unsaved({ root: file.root, path: file.path }, false)
        );
    }

    function replaceAsk(id: string, pick: Chosen): string | null {
        const held = searchState(id);
        if (held.answer === null) return null;
        const { sendable } = scopeOf(held.answer.files, pick);
        if (sendable.length === 0) return null;
        const count = totals(sendable);
        return replaceQuestion({ hits: count.hits, files: count.files, text: held.replace });
    }

    function previewHit(id: string, row: string): boolean {
        const held = searchState(id);
        if (!held.replacing || held.answer === null || held.ran === null) return false;
        const found = rowFor(held.answer.files, row);
        if (!found?.hit) return false;
        const name = nameOf(found.file.path);
        previews.open(
            previewSubject(
                found.file,
                { query: held.ran, replace: held.replace, preserve: held.preserve },
                found.hit.line
            ),
            t('search.preview_title', name, name),
            id
        );
        return true;
    }

    function wantFocus(id: string, target: FocusTarget): void {
        if (target === 'replace' && !searchState(id).replacing) {
            setSearchState(id, { replacing: true });
        }
        state.wanted = {
            ...state.wanted,
            [id]: { target, seq: (state.wanted[id]?.seq ?? 0) + 1 }
        };
    }

    function focusWanted(id: string): FocusRequest | null {
        return state.wanted[id] ?? null;
    }

    function focusTaken(id: string): void {
        const { [id]: _asked, ...rest } = state.wanted;
        state.wanted = rest;
    }

    /**
     * Replace the hits a pick names. The files a source tab holds unsaved text of are left out and
     * named; a replace that leaves nothing to write says so and sends nothing.
     */
    async function replaceHits(id: string, pick: Chosen): Promise<ReplaceResult> {
        const none: ReplaceResult = { focus: '' };
        if (replaceRunning(id)) return none;
        const held = searchState(id);
        if (held.answer === null || held.ran === null) return none;
        const { sendable, left: unsaved } = scopeOf(held.answer.files, pick);
        const names = unsaved.map((file) => file.path).join(', ');
        if (sendable.length === 0) {
            say(
                id,
                unsaved.length > 0
                    ? t('search.replace_unsaved_all', names)
                    : t('search.replace_none'),
                true
            );
            return none;
        }
        const generation = runs.get(id) ?? 0;
        state.replacing = [...state.replacing, id];
        unsay(id);
        try {
            const outcome = await explorer.replace(replaceRequest(held.ran, held, sendable));
            if (!open(id)) return none;
            const done = outcome.ok ? outcome.paths : (outcome.done ?? []);
            const written = sendable.filter((file) => done.includes(`${file.root}/${file.path}`));
            // A new run since the request was sent made another answer, which this one is not
            // about.
            const current = (runs.get(id) ?? 0) === generation;
            const mine = searchState(id);
            let focus = '';
            if (current && mine.answer !== null) {
                const rereads = rereadsOf(outcome.rereads);
                const applied = applyRereads(mine.answer.files, rereads, mine.dismissed);
                // A file the answer did not read again loses the hits it was sent, as it would if
                // it had been written and read.
                const unread = written.filter(
                    (file) =>
                        !rereads.some((one) => one.root === file.root && one.path === file.path)
                );
                const files = without(applied.files, unread);
                focus =
                    unread.length === 0
                        ? focusAfter(mine.answer.files, written, applied)
                        : rowAfter(mine.answer.files, written);
                setFiles(id, files, applied.dismissed);
                setSearchState(id, { replaces: remembered(mine.replaces, mine.replace) });
                // A Replace Preview that is open goes on to the hit the focus moved to.
                if (previews.shown()) previewHit(id, focus);
            }
            // As VS Code's, only a Replace All over the whole answer is said in the count line's
            // place; a Replace of a hit or of a file that went through leaves the count line.
            if (outcome.ok && pick.kind !== 'all') return { focus };
            const count = totals(written);
            const lead = outcome.ok
                ? replaceDone({ hits: count.hits, files: count.files, text: held.replace })
                : replaceStopped(outcome.failed ?? '', done.length, outcome.error);
            say(
                id,
                unsaved.length > 0 ? `${lead} ${t('search.replace_unsaved', names)}` : lead,
                !outcome.ok
            );
            return { focus };
        } finally {
            state.replacing = state.replacing.filter((one) => one !== id);
        }
    }

    function dismissHits(id: string, pick: Chosen): string {
        const held = searchState(id);
        if (held.answer === null) return '';
        const taken = pickedFiles(held.answer.files, pick);
        const focus = rowAfter(held.answer.files, taken);
        unsay(id);
        setFiles(id, without(held.answer.files, taken), [...held.dismissed, ...dismissedOf(taken)]);
        return focus;
    }

    return {
        searchState,
        setSearchState,
        searchRunning,
        runSearch,
        runAgain,
        toggleMode,
        rescope: changeAndRun,
        replaceRunning,
        replaceSaid,
        replaceHits,
        dismissHits,
        replaceQuestion: replaceAsk,
        previewHit,
        wantFocus,
        focusWanted,
        focusTaken,
        forgetSearch,
        names: (signal, onPart) => listNames(writes.writeToken(), signal, onPart),
        fileMatcher: () => createFileMatcher()
    };
}

/** What a streamed request came to: its end read, or the sentence that says why it did not run. */
type Streamed = { ok: true } | { ok: false; error: string };

/** What a names request answered: the roots whose list failed, or why there is no list. */
type NamesRead = { ok: true; failed: string[] } | { ok: false; error: string };

/**
 * One streamed request to the endpoint, with the token the page was given, each value of the
 * answer handed to `onValue` as its line arrives. A refusal before the run, a failed request and
 * a request that could not be made are worded here for a search and for a names request alike.
 */
async function streamed(
    url: string,
    token: string,
    signal: AbortSignal,
    onValue: (value: z.infer<typeof streamValueShape>) => void
): Promise<Streamed> {
    try {
        const response = await fetch(url, { headers: { 'x-oculus-token': token }, signal });
        if (!response.ok) {
            const held = readAs(refusalBodyShape, await readJson(response));
            const word = refusalFrom(held?.error);
            if (word !== null) {
                return { ok: false, error: refusalWords(word, held?.reason ?? '') };
            }
            return { ok: false, error: refusedAnswer(response.status, held?.error) };
        }
        await streamedLines(response, (value) => {
            const held = readAs(streamValueShape, value);
            if (held !== null) onValue(held);
        });
        return { ok: true };
    } catch (error) {
        return { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
}

/** The names of every file under the served roots, each part to `onPart` as it arrives. */
async function listNames(
    token: string,
    signal: AbortSignal,
    onPart: (part: NamesRoot) => void
): Promise<NamesRead> {
    const came: { failed: string[] | null } = { failed: null };
    const read = await streamed(namesUrl(), token, signal, (one) => {
        if (one.names !== undefined) {
            const part = namesOf(one.names);
            if (part !== null) onPart(part);
        } else if (one.done !== undefined) {
            came.failed = failedRootsOf(one.done);
        }
    });
    if (!read.ok) return read;
    const { failed } = came;
    return failed === null ? { ok: false, error: t('search.failed') } : { ok: true, failed };
}
