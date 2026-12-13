// Layer 2, client state. What the Deposits view knows of the deposits beside what the `mirrors`
// channel carries: the rows of its list, the mirror state and the Zenodo readiness of one project,
// the Code Folder group of one deposit, and the two texts of one file for the diff editor; and what
// one tab of the view keeps in its state (`depositsViewOf`), with the state a project card's
// Deposit row gives a tab (`chooseDeposit`).
//
// The mirrors live outside the hub tree, under ~/.oculus/deposits, so nothing about them is in the
// snapshot. Each answer is asked of GET /api/deposit the first time the view reads it (`?list` for
// the rows, `?changes` for the Code Folder group, the bare GET for the state) and asked again after
// every write the view makes. The answers' shapes are data/model's, the one declaration the
// server's side (server/git/deposit/) sends by. The git state of each mirror (its branch, its
// staged and changed files, its graph) is the `mirrors` channel's, read through the selectors'
// `mirrorFor`, never here.
//
// The Code Folder group follows the code folder and the mirror's index without a press: a `files`
// message naming a folder at or under a held deposit's code folder, and every `mirrors` message,
// mark the held groups stale after a pause of FOLLOW_MS, so a burst of saves asks once. Only a
// group a view has asked for is held, and a stale group is asked again only while a view reads it,
// so the tree is computed again for the chosen deposit alone. Computing it writes blobs into the
// mirror's objects and nothing the mirror's state is read from, so the `mirrors` channel publishes
// nothing for it and the follow never loops.
//
// What the deposit check and the reproduction check last found for each project is no answer of
// the GET: the server pushes it on the `deposits` channel whenever a run of the checks ends, and
// the view and a project card read it from there (`checked`, `checking`).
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
    DepositFinding,
    DepositRow,
    MainComparison,
    MirrorState
} from '../../data/model/index.ts';
import { isMap } from '../../data/helpers/guards.ts';
import { fieldItemsShape, readAs, readJson } from '../../data/shapes/shapes.ts';
import { failedAnswer } from '../shared/answers/answers.ts';
import { foldersNamedUnder } from '../shared/answers/files-named.ts';
import type { EntitiesStore, Queries } from '../shared/stores/shapes.ts';
import { inBrowser } from '../shared/stores/in-browser.ts';

/** The answers' shapes (data/model), under the names the Deposits view reads them by. */
export type Finding = DepositFinding;
export type { CheckedPath, CodeAvailability, DepositChanges, DepositRow, MainComparison };
export type { DepositCheck, ReproductionFreshness, Unchecked } from '../../data/model/index.ts';

/**
 * The branch the mirror is compared against, the one server/git/deposit/compare/deposit-compare.ts
 * reads.
 */
export const REMOTE_MAIN = 'origin/main';

/**
 * The comparison a diff of the view is one of, as the deposit route's GET names it: `code` (the
 * index against the code folder's file), `deposit` (the index against the checkout's file),
 * `staged` (HEAD against the index) and `main` (`origin/main` against HEAD).
 */
export type DepositSide = 'code' | 'deposit' | 'staged' | 'main';

/** The row of the Changes section whose diff the view shows, and when it was pressed. */
export type DepositOpened = { side: DepositSide; path: string; letter: string; pressed: number };

/**
 * What one tab of the Deposits view keeps: the project whose deposit is chosen, the project a
 * workbench page limits the tab to (the empty text for none), the sections closed, and the commit
 * of the graph whose files are open.
 */
export type DepositsView = {
    chosen: string;
    project: string;
    collapsed: string[];
    commit: string;
};

const depositsViewShape = z.object({
    chosen: z.string().catch(''),
    project: z.string().catch(''),
    collapsed: fieldItemsShape,
    commit: z.string().catch('')
}) satisfies z.ZodType<DepositsView>;

/** A tab's state as the Deposits view reads it, every field defaulted. */
export function depositsViewOf(state: unknown): DepositsView {
    return (
        readAs(depositsViewShape, state) ?? { chosen: '', project: '', collapsed: [], commit: '' }
    );
}

/**
 * A tab's state with the deposit of the project `id` chosen and the graph's open commit closed;
 * a tab a workbench page limits to another project lists every deposit again, so the row shows.
 */
export function chooseDeposit(state: unknown, id: string): Record<string, unknown> {
    const held = isMap(state) ? state : {};
    const view = depositsViewOf(state);
    return { ...held, chosen: id, commit: '', project: view.project === id ? id : '' };
}

/** How long the Code Folder group waits after the last message that moves it before it asks. */
const FOLLOW_MS = 400;

const findingShape = z.object({
    kind: z.enum(['secret', 'large', 'readme']),
    path: z.string(),
    mb: z.number()
}) satisfies z.ZodType<Finding>;

const pathShape = z.object({
    path: z.string(),
    letter: z.string()
}) satisfies z.ZodType<CheckedPath>;

const changesShape = z.object({
    folder: z.boolean(),
    code: z.array(pathShape),
    findings: z.array(findingShape)
}) satisfies z.ZodType<DepositChanges>;

const rowShape = z.object({
    id: z.string(),
    hub: z.string(),
    repo: z.string(),
    mirror: z.string(),
    made: z.boolean(),
    folder: z.boolean(),
    code: z.string()
}) satisfies z.ZodType<DepositRow>;

const mainShape = z.object({
    known: z.boolean(),
    ahead: z.number(),
    behind: z.number(),
    differ: z.array(z.string())
}) satisfies z.ZodType<MainComparison>;

/** A state whose every field is of its type; one that is not whole reads as no state. */
const mirrorStateShape = z.object({
    id: z.string(),
    repo: z.string(),
    mirror: z.string(),
    exists: z.boolean(),
    branch: z.string(),
    remote: z.string(),
    upstream: z.string(),
    ahead: z.number(),
    main: mainShape,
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

/** The two texts of one file, or the sentence that says why they were not given. */
export type FileTexts =
    { ok: true; original: string; modified: string } | { ok: false; error: string };

const textsShape = z.object({ original: z.string(), modified: z.string() });

/** The deposits, held for one client. */
export type DepositStore = {
    /** The rows of the Deposits view's list, null while the first answer is to come. */
    rows: () => Asked<DepositRow[] | null>;
    /** The mirror of one project, and whether its Zenodo token is held. */
    mirror: (id: string) => Held;
    /** The Code Folder group of one deposit, null while its first answer is to come. */
    changes: (id: string) => Asked<DepositChanges | null>;
    /** The two texts of one file of a comparison, for the diff editor. */
    texts: (id: string, against: DepositSide, path: string) => Promise<FileTexts>;
    /** Ask the list, and the mirror and the group of `id` when one is named, again. */
    reload: (id: string) => void;
    /** What the deposit checks last found for one project, or undefined for none. */
    checked: (id: string) => DepositCheck | undefined;
    /** Whether a run of the deposit checks is in flight on the server. */
    checking: () => boolean;
};

/** The key the list is held under, and the prefixes of a project's mirror and Code Folder group. */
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

export function createDeposit(queries: Queries, entities: EntitiesStore): DepositStore {
    /** The pause before each held Code Folder group is asked again, by project id. */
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

    /** Ask one held Code Folder group again once nothing has moved it for FOLLOW_MS. */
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

    async function texts(id: string, against: DepositSide, path: string): Promise<FileTexts> {
        const query = new URLSearchParams({ id, against, path });
        try {
            const response = await fetch(`/api/deposit?${query.toString()}`);
            const raw = await readJson(response);
            if (raw === undefined || !response.ok) {
                return { ok: false, error: failedAnswer(response, raw) };
            }
            const body = textsShape.safeParse(raw);
            return body.success
                ? { ok: true, ...body.data }
                : { ok: false, error: failedAnswer(response, raw) };
        } catch (error) {
            return { ok: false, error: error instanceof Error ? error.message : String(error) };
        }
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
        texts,
        reload,
        checked: (id) => (id === '' ? undefined : entities.deposits()?.checks[id]),
        checking: () => entities.deposits()?.running ?? false
    };
}
