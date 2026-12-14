// Layer 2, server. The /api/deposit endpoint. A route module may export only its verbs, so
// everything the request does is here and src/routes/api/(git)/deposit/+server.ts is the few lines
// that join them, the pattern lib/server/git/git-routes.ts already holds.
//
// A GET answers, reaching this module only past the origin guard in src/hooks.server.ts's
// `handle`, as the POST does too: with `list` the rows of the Deposits view; with `changes` and an
// id the Changes group of that deposit; with `reproduction` and an id the reproduction check run on
// its mirror now, which Publish's confirm puts in words; with `against` and `path` the two texts of
// one file for the diff pane; else the mirror's state and whether the Zenodo token's `downloads`
// row is held (`zenodo: { ready }`, never the token).
//
// A POST writes, and carries two things: the write token and, for the actions that write outside
// this machine or over the code folder or that the git route confirms (commit, its amend among
// them, push, pushTags, continueRebase, githubCreate, githubDetails, take, and the Zenodo actions
// zenodoReview and zenodoPublish of zenodo/zenodo.ts), a `confirm: true` the page sets only from
// the confirm dialog. The decision on git writes and the deposit is that shape: every write behind
// the token, and a confirm on every write that leaves the machine or can lose work. Add Remote...
// (`addRemote`) sets the remote and sends nothing, so it needs no confirm, and Set as Reproduced
// Commit (`setReproduced`, deposit-reproduced.ts) writes only the project's manifest from a dialog
// the reader filled, so it needs none either. The action `suggest` (behind the token, with no
// confirm) answers a commit message for what a commit made now would take (index/message.ts), and
// writes nothing.
//
// The action `cancel` (behind the token, with no confirm) aborts the write in flight on the
// project it names, through the registry of server/core/git/running.ts, and the write answers in
// the words of `failureLine` of server/core/git/failure.ts. A Zenodo action is refused while a run
// of its project is registered, so a second press never makes a second draft.
//
// The action `fetchAll`, Fetch All (behind the token, with no confirm and no project), fetches
// every made mirror with a remote and runs the deposit checks of compare/checks.ts, with every
// row's mark. Every other action holds its project's mirror against those checks while it runs,
// and one of `RECHECKED` that went through runs them again for its project; so does a Fetch that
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
import { shapedBody, suggestAnswer, unconfirmed } from '../git-routes.ts';
import { byKey } from '../../../data/helpers/guards.ts';
import { textCatalog } from '../../../data/sources/config.ts';
import type {
    DepositChanges,
    DepositRow,
    ReproductionFreshness
} from '../../../data/model/index.ts';
import { words } from '../../core/words.ts';
import {
    adopt,
    depositFor,
    depositRows,
    fetchMirror,
    projectIds,
    state,
    type MirrorState,
    type DepositOptions as ServerDepositOptions
} from './deposit.ts';
import { addRemote, createGithub, push, pushTags, updateGithub } from './deposit-remote.ts';
import { setReproduced } from './deposit-reproduced.ts';
import type { Outcome } from './deposit-git.ts';
import type { TextsOutcome } from './compare/deposit-compare.ts';
import type { DepositChecks } from './compare/checks.ts';
import type { Carried } from '../../edit/writes.ts';
import { codeChanges, stage, unstage } from './index/stage.ts';
import { commitIndex, continueMirrorRebase } from './index/commit.ts';
import { suggestDeposit } from './index/message.ts';
import { messageModel, type MessageOptions } from '../commit/git-message.ts';
import type { AgentAccount } from '../../../data/model/index.ts';
import { take } from './index/take.ts';
import { fileTexts } from './index/texts.ts';
import { zenodoReady } from './zenodo/zenodo-api.ts';
import { publishReproduction, zenodoPublish, zenodoReview } from './zenodo/zenodo.ts';

/** Every action POST /api/deposit knows. */
export const ACTIONS = [
    'adopt',
    'fetch',
    'stage',
    'unstage',
    'commit',
    'push',
    'pushTags',
    'continueRebase',
    'suggest',
    'githubCreate',
    'githubDetails',
    'addRemote',
    'take',
    'setReproduced',
    'zenodoReview',
    'zenodoPublish',
    'cancel',
    'fetchAll'
] as const;

/**
 * The actions after which the deposit checks run again for their project, since each changes what
 * a row's tag or count reads. Stage and Unstage are among them: they change the index against
 * `HEAD`, which the changes not committed tag reads, and a path in both groups counts once in each,
 * so moving it changes the count. Set as Reproduced Commit is among them: it changes the commit the
 * reproduction check reads. Push Tags is among them as Push is, so every send to the remote is
 * followed by the checks, and so is Continue of a rebase, which makes commits as Commit does. A
 * Fetch that went through runs them again too, after dropping the failed fetch kept for the mirror
 * (`fetched`).
 */
const RECHECKED = [
    'adopt',
    'stage',
    'unstage',
    'commit',
    'push',
    'pushTags',
    'continueRebase',
    'githubCreate',
    'addRemote',
    'take',
    'setReproduced'
];

/**
 * The actions that write outside this machine or over the code folder, so need the confirm, and
 * Continue of a rebase, which the git route confirms too.
 */
export const CONFIRMED = [
    'commit',
    'push',
    'pushTags',
    'continueRebase',
    'githubCreate',
    'githubDetails',
    'take',
    'zenodoReview',
    'zenodoPublish'
];

/** The actions that send to Zenodo, refused while a run of their project is registered. */
const ZENODO = ['zenodoReview', 'zenodoPublish'];

/** One action, the project it is for, and whatever fields it takes. */
export type DepositRun = (
    action: string,
    id: string,
    fields: Record<string, unknown>,
    signal?: AbortSignal
) => Promise<Outcome>;

export type DepositOptions = {
    /** What an action does; the real server/git/deposit/ operations when absent. */
    run?: DepositRun;
    /** Which project ids a request may name. */
    idsFor?: () => string[];
    /** What a GET answers; the real mirror state when absent. */
    stateFor?: (id: string) => Promise<MirrorState | null>;
    /** The rows of the Deposits view; the real ones when absent. */
    rowsFor?: () => Promise<DepositRow[]>;
    /** The Changes group of a deposit; the real one when absent. */
    changesFor?: (id: string) => Promise<Outcome & { changes: DepositChanges | null }>;
    /** The reproduction check run on a deposit's mirror now; the real one when absent. */
    reproductionFor?: (id: string) => Promise<ReproductionFreshness>;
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
     * The deposit checks (compare/checks.ts): Fetch All runs them over every project, an action
     * holds its project's mirror against them, and Fetch and the actions of `RECHECKED` run them
     * again for their project. None when absent, and Fetch All is then refused.
     */
    checks?: Pick<DepositChecks, 'checkAll' | 'checkProjects' | 'exclusive' | 'fetched'>;
    /** The Claude CLI Suggest runs, local.yml's `claude_bin`; with none, Suggest fails. */
    claudeBin?: string;
    /** The Claude account Suggest runs under (git-message.ts `messageAccount`). */
    account?: AgentAccount | null;
    /** The subprocess of Suggest, which a test replaces; the real one when absent. */
    message?: MessageOptions;
};

/** What every answer of this route carries besides its type: nothing of it is cached. */
const NO_STORE = { 'cache-control': 'no-store' };

/** A text field the page sends as a string; anything else reads as the empty text. */
const textFieldShape = z.string().catch('');

/**
 * The body of POST /api/deposit: the action among ACTIONS and the fields an action reads: the
 * message of a commit and whether it amends HEAD, the paths of an index action, whether a Stage or
 * an Unstage covers every path of its group, whether Suggest reads the new files (`untracked`,
 * false only when sent false, as the git route reads it), the address Add Remote... sets, and the
 * commit, the date and the note Set as Reproduced Commit writes. Take reads the paths alone.
 */
const depositBodyShape = z.looseObject({
    action: z.enum(ACTIONS),
    id: textFieldShape,
    message: textFieldShape,
    address: textFieldShape,
    commit: textFieldShape,
    date: textFieldShape,
    note: textFieldShape,
    paths: z
        .array(z.unknown())
        .transform((items) => items.filter((item) => typeof item === 'string'))
        .catch(() => []),
    all: z
        .unknown()
        .optional()
        .transform((held) => held === true),
    amend: z
        .unknown()
        .optional()
        .transform((held) => held === true),
    untracked: z
        .unknown()
        .optional()
        .transform((held) => held !== false)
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
    ) => Promise<Outcome>
> = {
    adopt: (id, _fields, text, with_) => adopt(id, text, with_),
    fetch: (id, _fields, text, with_) => fetchMirror(id, text, with_),
    stage: (id, fields, text, with_) => stage(id, fields, text, with_),
    unstage: (id, fields, text, with_) => unstage(id, fields, text, with_),
    commit: (id, fields, text, with_) => commitIndex(id, fields.message, text, with_, fields.amend),
    push: (id, _fields, text, with_) => push(id, text, with_),
    pushTags: (id, _fields, text, with_) => pushTags(id, text, with_),
    continueRebase: (id, _fields, text, with_) => continueMirrorRebase(id, text, with_),
    githubCreate: (id, _fields, text, with_) => createGithub(id, text, with_),
    githubDetails: (id, _fields, text, with_) => updateGithub(id, text, with_),
    addRemote: (id, fields, text, with_) => addRemote(id, fields.address, text, with_),
    take: (id, fields, text, with_) => take(id, { paths: fields.paths }, text, with_),
    setReproduced: (id, fields, text, with_) => setReproduced(id, fields, text, with_),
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
 * GET /api/deposit: with `list`, the rows of the Deposits view; with `id` and `changes`, the
 * Changes group of that deposit; with `id` and `reproduction`, the reproduction check run on its
 * mirror now; with `id`, `against` (`code` or `staged`, compare/deposit-compare.ts) and `path`, the
 * two texts of that file; with `id` alone, the mirror's state. A read, so it carries no token; an
 * id the portfolio does not hold is refused.
 */
export async function handleDepositState(
    request: Request,
    options: DepositOptions
): Promise<Response> {
    const params = new URL(request.url).searchParams;
    const text = textOf(options);
    if (params.has('list')) {
        const rows = await (options.rowsFor ?? (() => depositRows(options.deposit)))();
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
    if (params.has('reproduction')) {
        const asked =
            options.reproductionFor ?? ((held) => publishReproduction(held, text, options.deposit));
        return json({ ok: true, reproduction: await asked(id) }, { headers: NO_STORE });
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
 * Fetch All: fetch every made mirror with a remote and run the checks and every row's mark,
 * joining a run of every project already in flight or waiting. The answer comes when the run has
 * ended; what it found reaches the page on the `deposits` channel.
 */
async function fetchAll(options: DepositOptions, text: Record<string, string>): Promise<Response> {
    if (options.checks === undefined) {
        return json(
            { error: words(text, 'server.deposit.no_checks') },
            { status: 400, headers: NO_STORE }
        );
    }
    await options.checks.checkAll(true);
    return json({ ok: true, output: words(text, 'server.deposit.checked') }, { headers: NO_STORE });
}

/**
 * Suggest: a commit message for what a commit of the deposit made now would take, written as the
 * git route's Suggest writes one, with the catalog's instruction and the merged config's model,
 * and answered as it answers (git-routes.ts `suggestAnswer`). With `untracked` false it leaves the
 * files only the code folder holds out. It reads and writes nothing of the mirror, so it holds
 * neither the mirror nor a Cancel.
 */
async function suggested(
    id: string,
    options: DepositOptions,
    text: Record<string, string>,
    untracked: boolean
): Promise<Response> {
    const using = {
        prompt: byKey(text, 'git.message_prompt') ?? '',
        claudeBin: options.claudeBin ?? '',
        model: messageModel(options.deposit.config ?? {}),
        account: options.account ?? null,
        message: options.message
    };
    return suggestAnswer(await suggestDeposit(id, text, options.deposit, using, untracked));
}

/**
 * POST /api/deposit: one action on one project, or Fetch All over every deposit. The order is the
 * order of the refusals: the token, the body, the action, the project, the confirm, and only then
 * git. Fetch All names no project and needs no confirm: it reads and fetches.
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
    if (action === 'fetchAll') return fetchAll(options, text);
    if (!(options.idsFor ?? knownIds)().includes(id)) return noProject(text);
    const refused = unconfirmed(CONFIRMED, action, body, text);
    if (refused !== null) return refused;
    if (action === 'suggest') return suggested(id, options, text, shaped.read.untracked);

    // A deposit is keyed apart from a root, so one registry holds both.
    const key = `deposit:${id}`;
    const running = options.running ?? createRunningGit();
    if (action === 'cancel') {
        running.cancel(key);
        return json({ ok: true, output: '' }, { headers: NO_STORE });
    }
    if (ZENODO.includes(action) && running.busy(key)) {
        return json(
            { error: words(text, 'server.zenodo.busy', id) },
            { status: 409, headers: NO_STORE }
        );
    }
    const signal = running.begin(key);
    const act = options.run ?? operate(options.deposit, shaped.read, text);
    const { checks } = options;
    let outcome: Outcome;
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
    if (!outcome.ok) {
        const error =
            outcome.failure === undefined ? outcome.error : failureLine(outcome.failure, text);
        return json({ error }, { status: 400, headers: NO_STORE });
    }
    return json({ ok: true, output: outcome.output }, { headers: NO_STORE });
}
