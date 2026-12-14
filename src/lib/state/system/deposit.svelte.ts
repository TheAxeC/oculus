// Layer 2, client state. What the Deposits view knows of the deposits beside what the `mirrors`
// channel carries: the rows of its list, the mirror state and the Zenodo readiness of one project,
// the Changes group of one deposit, and the reproduction check run for Publish's confirm; what one
// tab of the view keeps in its state (`depositsViewOf`); and the tab a project card's Deposit item
// shows (`limitedTab`, `limitState`).
//
// The mirrors live outside the hub tree, under ~/.oculus/deposits, so nothing about them is in the
// snapshot. Each answer is asked of GET /api/deposit the first time the view reads it (`?list` for
// the rows, `?changes` for the Changes group, the bare GET for the state) and asked again after
// every write the view makes; `?reproduction` is asked at a press of Publish alone. The answers'
// shapes are data/model's, the one declaration the server's side (server/git/deposit/) sends by.
// The git state of each mirror (its branch, its staged files, its graph) is the `mirrors`
// channel's, read through the selectors' `mirrorFor`, never here.
//
// The Changes group follows the code folder and the mirror's index without a press: a `files`
// message naming a folder at or under a held deposit's code folder, and every `mirrors` message,
// mark the held groups stale after a pause of FOLLOW_MS, so a burst of saves asks once. Only a
// group a view has asked for is held, and a stale group is asked again only while a view reads it,
// so the tree is computed again for the chosen deposit alone. Computing it writes blobs into the
// mirror's objects and nothing the mirror's state is read from, so the `mirrors` channel publishes
// nothing for it and the follow never loops.
//
// The tag and the change count of each row, whether a run of the deposit checks is in flight,
// and what the deposit checks last found for each project, are no answer of the GET: the server
// pushes them on the `deposits` channel whenever a run of the checks ends, and the view and a
// project card read them from there (`mark`, `checked`, `checking`).
//
// The answers are held in the client state's query client, and a fetch is scheduled on a microtask
// by state/client/queries/queries.svelte.ts rather than run inside the call, so reading this from a
// $derived never writes state while a derived is running. They are only ever asked in the
// browser: a server-rendered page holds nothing and asks for nothing.

import { z } from 'zod';
import type {
    CheckedPath,
    CodeAvailability,
    DepositChanges,
    DepositCheck,
    DepositMark,
    DepositRow,
    MirrorState,
    ReproductionFreshness
} from '../../data/model/index.ts';
import { isMap } from '../../data/helpers/guards.ts';
import { fieldItemsShape, readAs, readJson } from '../../data/shapes/shapes.ts';
import { failedAnswer } from '../shared/answers/answers.ts';
import { foldersNamedUnder } from '../shared/answers/files-named.ts';
import type { EntitiesStore, Queries } from '../shared/stores/shapes.ts';
import { inBrowser } from '../shared/stores/in-browser.ts';

/** The answers' shapes (data/model), under the names the Deposits view reads them by. */
export type { CheckedPath, CodeAvailability, DepositChanges, DepositRow };

/**
 * Whether a project has a deposit, its folder holding its code folder: the one definition of
 * data/shapes/project-facts.ts, which a project card reads to draw its Deposit item.
 */
export { hasDeposit } from '../../data/shapes/project-facts.ts';

/** How a tab draws the files of Changes: one list, or a tree of their folders. */
export type DepositMode = 'list' | 'tree';

/**
 * What one tab of the Deposits view keeps: the project whose deposit is chosen, the project a
 * workbench page or a project card limits the tab to (the empty text for none), the sections and
 * folders closed, the commit of the graph whose files are open, how Changes is drawn, the words
 * of Show the tab ticks (null until the reader changes a tick, when the primary hub's
 * `deposit.shown_statuses` is read), whether Show's Needs attention is ticked, and the slices,
 * the facet values and Mine only Show ticks, saved as a project board saves its bar's controls
 * (state/boards/board/state.ts `parseBoardState` reads it; an empty map ticks none of them).
 */
export type DepositsView = {
    chosen: string;
    project: string;
    collapsed: string[];
    commit: string;
    mode: DepositMode;
    shown: string[] | null;
    attention: boolean;
    filter: Record<string, unknown>;
};

const depositsViewShape = z.object({
    chosen: z.string().catch(''),
    project: z.string().catch(''),
    collapsed: fieldItemsShape,
    commit: z.string().catch(''),
    mode: z.enum(['list', 'tree']).catch('list'),
    shown: z.array(z.string()).nullable().catch(null),
    attention: z.boolean().catch(false),
    filter: z.record(z.string(), z.unknown()).catch({})
}) satisfies z.ZodType<DepositsView>;

/** A tab's state as the Deposits view reads it, every field defaulted. */
export function depositsViewOf(state: unknown): DepositsView {
    return (
        readAs(depositsViewShape, state) ?? {
            chosen: '',
            project: '',
            collapsed: [],
            commit: '',
            mode: 'list',
            shown: null,
            attention: false,
            filter: {}
        }
    );
}

/** The view id of the Deposits view. */
export const DEPOSITS_VIEW = 'deposits';

/** A tab, by the id of its instance and of the page or float that holds it. */
type HeldTab = { id: string; host: string };

/**
 * The Deposits tab limited to the project `id` among `tabs` (each with its view and the page or
 * float holding it), read through `stateOf`, or null when no tab is: the tab a project card's
 * Deposit item focuses.
 */
export function limitedTab(
    tabs: readonly (HeldTab & { view: string })[],
    stateOf: (instance: string) => unknown,
    id: string
): HeldTab | null {
    const found = tabs.find(
        (tab) => tab.view === DEPOSITS_VIEW && depositsViewOf(stateOf(tab.id)).project === id
    );
    return found === undefined ? null : { id: found.id, host: found.host };
}

/** A tab's state limited to the project `id`, its deposit chosen and the graph's commit closed. */
export function limitState(state: unknown, id: string): Record<string, unknown> {
    const held = isMap(state) ? state : {};
    return { ...held, project: id, chosen: id, commit: '' };
}

/** How long the Changes group waits after the last message that moves it before it asks. */
const FOLLOW_MS = 400;

const pathShape = z.object({
    path: z.string(),
    letter: z.string()
}) satisfies z.ZodType<CheckedPath>;

const changesShape = z.object({
    folder: z.boolean(),
    code: z.array(pathShape)
}) satisfies z.ZodType<DepositChanges>;

const rowShape = z.object({
    id: z.string(),
    hub: z.string(),
    title: z.string(),
    short: z.string(),
    repo: z.string(),
    status: z.string(),
    mirror: z.string(),
    made: z.boolean(),
    remote: z.boolean(),
    github: z.boolean(),
    code: z.string()
}) satisfies z.ZodType<DepositRow>;

/** A state whose every field is of its type; one that is not whole reads as no state. */
const mirrorStateShape = z.object({
    id: z.string(),
    repo: z.string(),
    mirror: z.string(),
    exists: z.boolean(),
    branch: z.string(),
    remote: z.string(),
    reproduced: z.boolean()
}) satisfies z.ZodType<MirrorState>;

/**
 * What the bare GET answers: the state, and whether the `downloads` row the Zenodo token is read
 * from is held (never the token), which an answer without it reads as not held.
 */
const bodyShape = z.object({
    state: mirrorStateShape.nullable().catch(null),
    zenodo: z.object({ ready: z.boolean() }).catch({ ready: false })
});

/** One answer as the view reads it: what came back, or the sentence saying why nothing did. */
type Asked<T> = { value: T; error: string; loading: boolean };

/** What the view reads for one project's mirror. */
type Held = Asked<MirrorState | null> & {
    /** Whether the Zenodo token's `downloads` row is held, so For review and Publish can send. */
    zenodo: boolean;
};

/** What an answer reads as before it arrives. */
function pending<T>(value: T): Asked<T> {
    return { value, error: '', loading: true };
}

/** The deposits, held for one client. */
export type DepositStore = {
    /** The rows of the Deposits view's list, null while the first answer is to come. */
    rows: () => Asked<DepositRow[] | null>;
    /** The mirror of one project, and whether its Zenodo token is held. */
    mirror: (id: string) => Held;
    /** The Changes group of one deposit, null while its first answer is to come. */
    changes: (id: string) => Asked<DepositChanges | null>;
    /**
     * The reproduction check run on one project's mirror now, or the sentence saying why it was
     * not answered: what Publish's confirm puts in words.
     */
    reproduction: (id: string) => Promise<Asked<ReproductionFreshness | null>>;
    /** Ask the list, and the mirror and the group of `id` when one is named, again. */
    reload: (id: string) => void;
    /** The tag and the change count the last run of the checks read for one row, or undefined. */
    mark: (id: string) => DepositMark | undefined;
    /** What the last run of the deposit checks found for one project, or undefined. */
    checked: (id: string) => DepositCheck | undefined;
    /** Whether a run of the deposit checks is in flight on the server. */
    checking: () => boolean;
};

/** The key the list is held under, and the prefixes of a project's mirror and Changes group. */
const LIST = ['deposits'];
const STATE = 'deposit';
const CHANGES = 'deposit-changes';

/** One GET of the deposit route, read through `shape`, or the sentence of its failure. */
async function asked<T>(query: string, shape: z.ZodType<T>): Promise<Asked<T | null>> {
    try {
        const response = await fetch(`/api/deposit?${query}`);
        const raw = await readJson(response);
        if (raw === undefined || !response.ok) {
            return { value: null, error: failedAnswer(response, raw), loading: false };
        }
        const read = shape.safeParse(raw);
        return read.success
            ? { value: read.data, error: '', loading: false }
            : { value: null, error: failedAnswer(response, raw), loading: false };
    } catch (error) {
        const said = error instanceof Error ? error.message : String(error);
        return { value: null, error: said, loading: false };
    }
}

/** The reproduction verdict as the route answers it; its every state is data/model's. */
const reproductionShape = z.object({
    reproduction: z.custom<ReproductionFreshness>(
        (value) => isMap(value) && typeof value.state === 'string'
    )
});

export function createDeposit(queries: Queries, entities: EntitiesStore): DepositStore {
    /** The pause before each held Changes group is asked again, by project id. */
    const follows = new Map<string, ReturnType<typeof setTimeout>>();

    const listFetch = async (): Promise<Asked<DepositRow[] | null>> => {
        const read = await asked('list=1', z.object({ rows: z.array(rowShape) }));
        return { ...read, value: read.value?.rows ?? null };
    };

    const stateFetch = (id: string) => async (): Promise<Held> => {
        const read = await asked(new URLSearchParams({ id }).toString(), bodyShape);
        const zenodo = read.value?.zenodo.ready ?? false;
        return { ...read, value: read.value?.state ?? null, zenodo };
    };

    const changesFetch = (id: string) => async (): Promise<Asked<DepositChanges | null>> => {
        const query = new URLSearchParams({ id, changes: '1' }).toString();
        const read = await asked(query, z.object({ changes: changesShape }));
        return { ...read, value: read.value?.changes ?? null };
    };

    /** Ask one held Changes group again once nothing has moved it for FOLLOW_MS. */
    function follow(id: string): void {
        const waiting = follows.get(id);
        if (waiting !== undefined) clearTimeout(waiting);
        follows.set(
            id,
            setTimeout(() => {
                follows.delete(id);
                queries.mark([CHANGES, id], 'again');
            }, FOLLOW_MS)
        );
    }

    /** The code folder of each listed deposit, by project id, as the last list answered. */
    function codeFolders(): Map<string, string> {
        const held = queries.peek<Asked<DepositRow[] | null>>(LIST).data?.value ?? [];
        return new Map(held.map((row) => [row.id, row.code]));
    }

    entities.afterReceive((message) => {
        if (message.channel !== 'files' && message.channel !== 'mirrors') return;
        const files = message.channel === 'files' ? entities.payloadOf(message, 'files') : null;
        const folders = files === null ? null : codeFolders();
        for (const one of queries.entries([CHANGES])) {
            const held = one.key[1];
            const id = typeof held === 'string' ? held : '';
            if (files === null) {
                follow(id);
                continue;
            }
            const code = folders?.get(id) ?? '';
            if (code !== '' && foldersNamedUnder(files.root, files.folders, code)) follow(id);
        }
    });

    async function reproduction(id: string): Promise<Asked<ReproductionFreshness | null>> {
        const query = new URLSearchParams({ id, reproduction: '1' }).toString();
        const read = await asked(query, reproductionShape);
        return { ...read, value: read.value?.reproduction ?? null };
    }

    function rows(): Asked<DepositRow[] | null> {
        const enabled = inBrowser();
        return queries.read(LIST, listFetch, { enabled }).data ?? pending(null);
    }

    function mirror(id: string): Held {
        if (id === '') return { value: null, error: '', loading: false, zenodo: false };
        const read = queries.read([STATE, id], stateFetch(id), { enabled: inBrowser() }).data;
        return read ?? { ...pending(null), zenodo: false };
    }

    function changes(id: string): Asked<DepositChanges | null> {
        if (id === '') return { value: null, error: '', loading: false };
        const read = queries.read([CHANGES, id], changesFetch(id), { enabled: inBrowser() });
        return read.data ?? pending(null);
    }

    function reload(id: string): void {
        if (!inBrowser()) return;
        queries.refetch(LIST, listFetch, 'again');
        if (id === '') return;
        queries.refetch([STATE, id], stateFetch(id), 'again');
        queries.refetch([CHANGES, id], changesFetch(id), 'again');
    }

    return {
        rows,
        mirror,
        changes,
        reproduction,
        reload,
        mark: (id) => (id === '' ? undefined : entities.deposits()?.marks[id]),
        checked: (id) => (id === '' ? undefined : entities.deposits()?.checks[id]),
        checking: () => entities.deposits()?.running ?? false
    };
}
