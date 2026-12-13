// Layer 2, server. The /api/deposit endpoint. A route module may export only its verbs, so
// everything the request does is here and src/routes/api/(git)/deposit/+server.ts is the few lines
// that join them, the pattern lib/server/git/git-routes.ts already holds.
//
// A GET answers, reaching this module only past the origin guard in src/hooks.server.ts's
// `handle`, as the POST does too: with `list` the rows of the Deposits view; with `changes` and an
// id the Code folder group of that deposit and the scan's findings over what its index stages;
// with `against` and `path` the two texts of one file for the diff editor; else the mirror's state
// and whether the Zenodo token's `downloads` row is held (`zenodo: { ready }`, never the token).
//
// A POST writes, and carries two things: the write token and, for the actions that write outside
// this machine, over the code folder or over a change of the mirror's checkout (commit, push,
// snapshot, take, discard, and the Zenodo actions zenodoReview and zenodoPublish of
// zenodo/zenodo.ts), a `confirm: true` the page sets only from the confirm dialog. The decision on
// git writes and the deposit is that shape: every write behind the token, and a confirm on every
// write that leaves the machine or can lose work.
//
// The action `cancel` (behind the token, with no confirm) aborts the write in flight on the
// project it names, through the registry of server/core/git/running.ts, and the write answers in
// the words of `failureLine` of server/core/git/failure.ts. A Zenodo action is refused while a run
// of its project is registered, so a second press never makes a second draft.
//
// The action `check`, Check Deposits (behind the token, with no confirm and no project), fetches
// every mirror with a remote and runs the deposit checks of compare/checks.ts over every project.
// Every other action holds its project's mirror against those checks while it runs, and a Commit,
// Push, Snapshot or Take that went through runs them again for its project; so does a Fetch that
// went through, after the failed or held-off fetch kept for the mirror is dropped.
//
// The ids a deposit may name are the hub's own project manifests and the projects the last
// published `portfolio` payload holds; anything else is a 404, before any command is run.
//
// The real operations run with the `deposit` options the route builds from the server context,
// its git credentials among them, and every operation is an option with a real default, so
// tests/routes/git/deposit.test.ts drives the whole endpoint without running git or `gh` at all.

import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { createRunningGit, type RunningGit } from '../../core/git/running.ts';
import { failureLine } from '../../core/git/failure.ts';
import { shapedBody, unconfirmed } from '../git-routes.ts';
import { byKey } from '../../../data/helpers/guards.ts';
import { textCatalog } from '../../../data/sources/config.ts';
import type { DepositChanges, DepositFinding, DepositRow } from '../../../data/model/index.ts';
import { words } from '../../core/words.ts';
import {
    adopt,
    depositFor,
    depositRows,
    fetchMirror,
    projectIds,
    push,
    snapshot,
    state,
    type MirrorState,
    type DepositOptions as ServerDepositOptions
} from './deposit.ts';
import type { Outcome } from './deposit-git.ts';
import type { TextsOutcome } from './compare/deposit-compare.ts';
import type { DepositChecks } from './compare/checks.ts';
import type { Carried } from '../../edit/writes.ts';
import { codeChanges, discard, stage, unstage } from './index/stage.ts';
import { commitIndex } from './index/commit.ts';
import { take } from './index/take.ts';
import { fileTexts } from './index/texts.ts';
import { zenodoReady } from './zenodo/zenodo-api.ts';
import { zenodoPublish, zenodoReview } from './zenodo/zenodo.ts';

/** Every action POST /api/deposit knows. */
export const ACTIONS = [
    'adopt',
    'fetch',
    'stage',
    'unstage',
    'discard',
    'commit',
    'push',
    'snapshot',
    'take',
    'zenodoReview',
    'zenodoPublish',
    'cancel',
    'check'
] as const;

/**
 * The actions after which the deposit checks run again for their project. A Fetch that went
 * through runs them again too, after dropping the failed fetch kept for the mirror (`fetched`).
 */
const RECHECKED = ['commit', 'push', 'snapshot', 'take'];

/**
 * The actions that write outside this machine, over the code folder or over a change of the
 * mirror's checkout, so need the confirm.
 */
export const CONFIRMED = [
    'commit',
    'push',
    'snapshot',
    'take',
    'discard',
    'zenodoReview',
    'zenodoPublish'
];

/** The actions that send to Zenodo, refused while a run of their project is registered. */
const ZENODO = ['zenodoReview', 'zenodoPublish'];

/** What one action answers: the outcome, and what the scan found on a Stage or a Commit. */
export type DepositAnswer = Outcome & { findings?: DepositFinding[] };

/** One action, the project it is for, and whatever fields it takes. */
export type DepositRun = (
    action: string,
    id: string,
    fields: Record<string, unknown>,
    signal?: AbortSignal
) => Promise<DepositAnswer>;

export type DepositOptions = {
    /** What an action does; the real server/git/deposit/ operations when absent. */
    run?: DepositRun;
    /** Which project ids a request may name. */
    idsFor?: () => string[];
    /** What a GET answers; the real mirror state when absent. */
    stateFor?: (id: string) => Promise<MirrorState | null>;
    /** The rows of the Deposits view; the real ones when absent. */
    rowsFor?: () => DepositRow[];
    /** The Code folder group of a deposit; the real one when absent. */
    changesFor?: (id: string) => Promise<Outcome & { changes: DepositChanges | null }>;
    /** The two texts of a file a GET asks for; the real ones when absent. */
    textsFor?: (id: string, against: string, path: string) => Promise<TextsOutcome>;
    /**
     * What the real operations run with: the mirrors folder, the hub, the context's git credentials
     * and the Files view's writer Take writes through.
     */
    deposit: ServerDepositOptions;
    /** The writes in flight, so Cancel ends the one a deposit runs; one of its own when absent. */
    running?: RunningGit;
    /** Read the project's mirror again after an action; nothing is read again when absent. */
    refresh?: (id: string) => Promise<void>;
    /**
     * The deposit checks (compare/checks.ts): Check Deposits runs them over every project, an
     * action holds its project's mirror against them, and Fetch, Commit, Push, Snapshot and Take
     * run them again for their project. None when absent, and Check Deposits is then refused.
     */
    checks?: Pick<DepositChecks, 'checkAll' | 'checkProjects' | 'exclusive' | 'fetched'>;
};

/** What every answer of this route carries besides its type: nothing of it is cached. */
const NO_STORE = { 'cache-control': 'no-store' };

/** A text field the page sends as a string; anything else reads as the empty text. */
const textFieldShape = z.string().catch('');

/**
 * The body of POST /api/deposit: the action among ACTIONS and the fields an action reads: the
 * message of a commit or a snapshot, the paths of an index action, whether a Stage or an Unstage
 * covers every path of its group, and the group a Stage is of. Take reads the paths alone.
 */
const depositBodyShape = z.looseObject({
    action: z.enum(ACTIONS),
    id: textFieldShape,
    message: textFieldShape,
    paths: z
        .array(z.unknown())
        .transform((items) => items.filter((item) => typeof item === 'string'))
        .catch(() => []),
    all: z
        .unknown()
        .optional()
        .transform((held) => held === true),
    group: z.enum(['code', 'deposit']).catch('code')
});

type DepositBody = z.output<typeof depositBodyShape>;

/** The catalog the request's sentences are worded from, read at the call. */
function textOf(options: DepositOptions): Record<string, string> {
    const held = options.deposit;
    if (held.config !== undefined) return textCatalog(held.config);
    return held.into?.config.text ?? {};
}

/** The refusal of a body that is no deposit action, answered before anything else is read. */
function notAnAction(text: Record<string, string>): Response {
    return json(
        { error: words(text, 'server.deposit.not_an_action') },
        { status: 400, headers: NO_STORE }
    );
}

/** The answer to an id the portfolio holds no project for. */
function noProject(text: Record<string, string>): Response {
    return json(
        { error: words(text, 'server.deposit.portfolio_no_project') },
        { status: 404, headers: NO_STORE }
    );
}

/** The real operations, one per action. */
const OPERATIONS: Record<
    string,
    (
        id: string,
        fields: DepositBody,
        text: Record<string, string>,
        with_: ServerDepositOptions
    ) => Promise<DepositAnswer>
> = {
    adopt: (id, _fields, text, with_) => adopt(id, text, with_),
    fetch: (id, _fields, text, with_) => fetchMirror(id, text, with_),
    stage: (id, fields, text, with_) => stage(id, fields, text, with_),
    unstage: (id, fields, text, with_) => unstage(id, fields, text, with_),
    discard: (id, fields, text, with_) => discard(id, fields, text, with_),
    commit: (id, fields, text, with_) => commitIndex(id, fields.message, text, with_),
    push: (id, _fields, text, with_) => push(id, text, with_),
    snapshot: (id, fields, text, with_) => snapshot(id, fields.message, text, with_),
    take: (id, fields, text, with_) => take(id, { paths: fields.paths }, text, with_),
    zenodoReview: (id, _fields, text, with_) => zenodoReview(id, text, with_),
    zenodoPublish: (id, _fields, text, with_) => zenodoPublish(id, text, with_)
};

function operate(
    with_: ServerDepositOptions,
    parsed: DepositBody,
    text: Record<string, string>
): DepositRun {
    return (action, id, _fields, signal) => {
        const operation = byKey(OPERATIONS, action);
        if (operation === undefined) {
            return Promise.resolve({
                ok: false,
                output: '',
                error: words(text, 'server.deposit.no_action_named', action)
            });
        }
        return operation(id, parsed, text, signal === undefined ? with_ : { ...with_, signal });
    };
}

/**
 * The hub's own project ids, and the ones the last published portfolio payload named. The hub is
 * the one the engine directory says, so a project the payload does not carry, and every project
 * before the first publish, is still a project this endpoint answers for.
 */
export function knownIds(
    published: string[] = [],
    engine?: string,
    config?: Record<string, unknown>,
    carried?: Carried
): string[] {
    const ids = new Set<string>(published);
    try {
        for (const id of projectIds({ engine, config, carried })) ids.add(id);
    } catch {
        // A caller that names no engine, or one whose configuration does not read, still answers
        // for the ids it supplied.
    }
    return [...ids];
}

/**
 * GET /api/deposit: with `list`, the rows of the Deposits view; with `id` and `changes`, the Code
 * folder group of that deposit; with `id`, `against` (one of compare/deposit-compare.ts's
 * `TEXT_SIDES`) and `path`, the two texts of that file; with `id` alone, the mirror's state. A
 * read, so it carries no token; an id the portfolio does not hold is refused.
 */
export async function handleDepositState(
    request: Request,
    options: DepositOptions
): Promise<Response> {
    const params = new URL(request.url).searchParams;
    const text = textOf(options);
    if (params.has('list')) {
        const rows = (options.rowsFor ?? (() => depositRows(options.deposit)))();
        return json({ ok: true, rows }, { headers: NO_STORE });
    }
    const id = params.get('id') ?? '';
    if (!(options.idsFor ?? knownIds)().includes(id)) return noProject(text);
    if (params.has('changes')) {
        const asked = options.changesFor ?? ((held) => codeChanges(held, text, options.deposit));
        const read = await asked(id);
        if (!read.ok || read.changes === null) {
            return json({ error: read.error }, { status: 400, headers: NO_STORE });
        }
        return json({ ok: true, changes: read.changes }, { headers: NO_STORE });
    }
    const against = params.get('against');
    if (against !== null) {
        const asked = options.textsFor ?? ((...args) => fileTexts(...args, text, options.deposit));
        const texts = await asked(id, against, params.get('path') ?? '');
        if (!texts.ok || texts.texts === null) {
            return json({ error: texts.error }, { status: 400, headers: NO_STORE });
        }
        return json({ ok: true, ...texts.texts }, { headers: NO_STORE });
    }
    const answer = await (options.stateFor ?? ((held) => state(held, options.deposit)))(id);
    if (answer === null) return noProject(text);
    const held = options.deposit.downloads?.() ?? [];
    const home = depositFor(id, options.deposit)?.home;
    const zenodo = { ready: home !== undefined && zenodoReady(home.into.config.merged, held) };
    return json({ ok: true, state: answer, zenodo }, { headers: NO_STORE });
}

/**
 * Check Deposits: fetch every mirror with a remote and run both checks over every project, joining
 * a run of every project already in flight or waiting. The answer comes when the run has ended;
 * what it found reaches the page on the `deposits` channel.
 */
async function checkDeposits(
    options: DepositOptions,
    text: Record<string, string>
): Promise<Response> {
    if (options.checks === undefined) {
        return json(
            { error: words(text, 'server.deposit.no_checks') },
            { status: 400, headers: NO_STORE }
        );
    }
    await options.checks.checkAll(true);
    return json(
        { ok: true, output: words(text, 'server.deposit.checked'), findings: [] },
        { headers: NO_STORE }
    );
}

/**
 * POST /api/deposit: one action on one project, or Check Deposits over every project. The order is
 * the order of the refusals: the token, the body, the action, the project, the confirm, and only
 * then git. Check Deposits names no project and needs no confirm: it reads and fetches.
 */
export async function handleDeposit(
    request: Request,
    token: string,
    options: DepositOptions
): Promise<Response> {
    const text = textOf(options);
    const shaped = await shapedBody(request, token, depositBodyShape, text, () =>
        notAnAction(text)
    );
    if (shaped instanceof Response) return shaped;
    const { body } = shaped;
    const { action, id } = shaped.read;
    if (action === 'check') return checkDeposits(options, text);
    if (!(options.idsFor ?? knownIds)().includes(id)) return noProject(text);
    const refused = unconfirmed(CONFIRMED, action, body, text);
    if (refused !== null) return refused;

    // A deposit is keyed apart from a root, so one registry holds both.
    const key = `deposit:${id}`;
    const running = options.running ?? createRunningGit();
    if (action === 'cancel') {
        running.cancel(key);
        return json({ ok: true, output: '', findings: [] }, { headers: NO_STORE });
    }
    if (ZENODO.includes(action) && running.busy(key)) {
        return json(
            { error: words(text, 'server.zenodo.busy', id), findings: [] },
            { status: 409, headers: NO_STORE }
        );
    }
    const signal = running.begin(key);
    const act = options.run ?? operate(options.deposit, shaped.read, text);
    const { checks } = options;
    let outcome: DepositAnswer;
    try {
        const acted = () => act(action, id, body, signal);
        outcome = await (checks === undefined ? acted() : checks.exclusive(id, acted));
    } finally {
        running.end(key, signal);
    }
    if (outcome.ok && action === 'fetch') void checks?.fetched(id);
    else if (outcome.ok && RECHECKED.includes(action)) void checks?.checkProjects([id]);
    // As the git route does: a refused write may still have moved the mirror, so it is read again
    // either way, and the answer comes once the `mirrors` channel has the state the write left.
    await options.refresh?.(id);
    const findings = outcome.findings ?? [];
    if (!outcome.ok) {
        const error =
            outcome.failure === undefined ? outcome.error : failureLine(outcome.failure, text);
        return json({ error, findings }, { status: 400, headers: NO_STORE });
    }
    return json({ ok: true, output: outcome.output, findings }, { headers: NO_STORE });
}
