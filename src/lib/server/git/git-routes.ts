// Layer 2, server. The /api/git endpoint. A route module may export only its verbs, so everything
// the request does is here and src/routes/api/(git)/git/+server.ts is the few lines that join them,
// the pattern lib/server/edit/writes.ts and lib/server/machine/pty/routes.ts already hold.
//
// A GET reads, reaching this module only past the origin guard in src/hooks.server.ts's `handle`;
// server/git/git-reads.ts answers it. A POST writes, and carries the write token and, for the
// actions that can lose work or move a branch (CONFIRMED below), a `confirm: true` the page sets
// only from the confirm dialog. On a deposit's mirror an action that makes or sends a commit or
// changes the remotes is refused, and every other runs inside the deposit checks' hold
// (deposit/mirror-root.ts).
//
// A write is registered with server/core/git/running.ts under its root while it runs, and the
// action `cancel` (behind the token, with no confirm) aborts the write in flight on the root it
// names. The action `refresh` (behind the token, with no confirm) runs no git: it reads the root's
// state again and publishes it, as the end of every write does, so a count the page draws catches
// up with a change made outside Oculus before the watcher sees it. A write that ended without a
// reason of git's own is worded from the `server.git` group of the catalog (`failureLine` of
// server/core/git/failure.ts).
//
// The roots a write may name come from the last published `git` payload, which is every root the
// file browser serves and every workspace a session names, plus the hub itself;
// server/git/git-write.ts checks the same thing again for itself, since a refusal that lives only
// in a route is a refusal that disappears with the next caller.
//
// Every operation is an option with a real default, so tests/routes/git/git.test.ts drives the
// whole endpoint without running git at all.

import { permitted } from '../core/paths.ts';
import { json } from '@sveltejs/kit';
import trashLibrary from 'trash';
import { z } from 'zod';
import {
    failureRows,
    textCatalog,
    worktreesDir,
    type FailureRow
} from '../../data/sources/config.ts';
import { byKey, isMap } from '../../data/helpers/guards.ts';
import { tokenedBody } from '../core/auth.ts';
import { failureLine } from '../core/git/failure.ts';
import { createRunningGit, type RunningGit } from '../core/git/running.ts';
import { fetchFailureOf, type FetchFailures } from '../core/git/state.ts';
import { words } from '../core/words.ts';
import { chained, type FsWrites } from '../core/json.ts';
import {
    allowedRoots,
    commit,
    createBranch,
    failed,
    push,
    stage,
    switchBranch,
    switchDetached,
    unstage,
    type GitAt,
    type Outcome
} from './git-write.ts';
import { addRemote, fetchAll, publish, pull, pushTags, removeRemote, sync } from './git-remote.ts';
import {
    abortMerge,
    acceptDeletion,
    addToGitignore,
    applyHunk,
    cherryPick,
    continueRebase,
    discard,
    discardAll,
    markResolved,
    merge,
    resolveMerge,
    stageAll,
    trashUntracked,
    unstageAll
} from './git-index.ts';
import {
    createTag,
    createWorktree,
    deleteBranch,
    deleteBranchAnyway,
    deleteTag,
    removeWorktree,
    stash,
    stashAct,
    type StashMode
} from './git-refs.ts';
import { messageModel, suggestMessage, type MessageOptions } from './commit/git-message.ts';
import { commitDiff } from './git-diffs.ts';
import { commitFolder, commitListed } from './commit/folder-commit.ts';
import type { AgentAccount } from '../../data/model/index.ts';
import { handleGitBranches, handleGitGet, type ReadOptions } from './git-reads.ts';
import {
    excludeWorktrees,
    heldOnMirror,
    mirrorPull,
    mirrorRefusal,
    onMirror,
    type MirrorRoutes
} from './deposit/mirror-root.ts';

export { handleGitBranches, handleGitGet };

/** Every action POST /api/git knows. */
export const ACTIONS = [
    'stage',
    'unstage',
    'discard',
    'stagePatch',
    'unstagePatch',
    'revertPatch',
    'stageAll',
    'unstageAll',
    'discardAll',
    'commit',
    'push',
    'pull',
    'fetch',
    'sync',
    'publish',
    'createBranch',
    'switchBranch',
    'createWorktree',
    'removeWorktree',
    'merge',
    'abortMerge',
    'continueRebase',
    'resolve',
    'markResolved',
    'acceptDeletion',
    'stash',
    'stashApply',
    'stashPop',
    'stashDrop',
    'createTag',
    'deleteTag',
    'pushTags',
    'trashUntracked',
    'ignore',
    'cherryPick',
    'checkoutDetached',
    'deleteBranch',
    'deleteBranchAnyway',
    'addRemote',
    'removeRemote',
    'suggest',
    'cancel',
    'refresh'
] as const;

/**
 * The refusal of an action that can lose work or move a branch and came without the `confirm: true`
 * the page sets only from its confirm dialog, or null when the action needs none or carries it. The
 * answer is never stored, like every answer of this route and of
 * server/git/deposit/deposit-routes.ts, the two routes that ask for a confirm.
 */
export function unconfirmed(
    confirmed: readonly string[],
    action: string,
    fields: Record<string, unknown>,
    text: Record<string, string>
): Response | null {
    if (!confirmed.includes(action) || fields.confirm === true) return null;
    return json(
        { error: words(text, 'server.git.confirm_needed') },
        { status: 400, headers: { 'cache-control': 'no-store' } }
    );
}

/**
 * The actions that may lose work, move a branch or reach a remote's branches, and therefore need
 * the page's confirm. A stage, an unstage, a fetch, a stash made, applied or popped, a tag made, a
 * remote added and a resolved path are taken back by the reader in one press, as in VS Code, and
 * ask nothing; a deletion taken removes the file from the worktree and a remote removed takes its
 * tracking branches, so both ask.
 */
const CONFIRMED = [
    'commit',
    'push',
    'pull',
    'sync',
    'publish',
    'discard',
    'revertPatch',
    'discardAll',
    'createBranch',
    'switchBranch',
    'createWorktree',
    'removeWorktree',
    'merge',
    'abortMerge',
    'continueRebase',
    'acceptDeletion',
    'stashDrop',
    'deleteTag',
    'pushTags',
    'trashUntracked',
    'cherryPick',
    'checkoutDetached',
    'deleteBranch',
    'deleteBranchAnyway',
    'removeRemote'
];

/**
 * One action, its root and whatever fields it takes. The last argument is the signal Cancel aborts
 * to end the run.
 */
export type GitRun = (
    action: string,
    root: string,
    fields: Record<string, unknown>,
    roots: string[],
    signal?: AbortSignal
) => Promise<Outcome>;

export type GitOptions = {
    /**
     * The request's merged configuration, which holds the commit-message instruction and model and
     * the text catalog every sentence of a write is worded from.
     */
    config: Record<string, unknown>;
    /** The `claude_bin` of local.yml: the program that suggests a commit message. */
    claudeBin: string;
    /**
     * The Claude account `commit_message_account` of local.yml names, which the suggestion runs
     * under; the default folder when absent or null.
     */
    account?: AgentAccount | null;
    /** What an action does; the real git-write.ts operations when absent. */
    run?: GitRun;
    /** Which roots a request may name; the published workspaces and the hub when absent. */
    rootsFor?: () => string[];
    /**
     * How a message is suggested, for the commit limited to `folder` when it is not empty or to
     * the `listed` paths when they are given, its untracked paths left out when `untracked` is
     * false; the real `claude -p` when absent.
     */
    suggest?: (
        root: string,
        roots: string[],
        folder: string,
        untracked: boolean,
        listed?: readonly string[]
    ) => Promise<Outcome>;
    /** Overrides for the default diff reader and message subprocess. */
    message?: MessageOptions;
    /** Re-read a root after a write, whatever git answered; settles when the read has landed. */
    refresh?: (root: string) => Promise<void>;
    /** The Trash; the real one, called with `{ glob: false }`, when absent. */
    trash?: (path: string, options: { glob: false }) => Promise<void>;
    /** The chain the Files view's writes wait on, so a discard and a Files write are ordered. */
    writes?: FsWrites;
    /**
     * The writes in flight, so Cancel ends the one a root is running; one of its own when absent.
     */
    running?: RunningGit;
    /**
     * Where the reader's Fetch keeps a failure for the root's state, told apart by the hub's
     * `connections.failures`; a fetch, a pull or a sync that succeeds clears it. None kept when
     * absent.
     */
    fetchFailures?: FetchFailures;
    /**
     * The deposit mirrors, whose roots refuse a commit and a change of the remotes and run every
     * other action inside the deposit checks' hold (deposit/mirror-root.ts); a mirror root is an
     * ordinary root when absent.
     */
    mirrors?: MirrorRoutes;
} & ReadOptions;

/** Whether an action's success clears a root's failed fetch: it reached the remote and answered. */
function reachedRemote(action: string): boolean {
    return action === 'fetch' || action === 'pull' || action === 'sync';
}

/**
 * Keep a fetch's outcome for the root's state, and give the line the write is answered with: a
 * failed fetch is set with the line `fetchFailureOf` says it by, ssh's cause before git's when no
 * row of `connections.failures` matches, and is answered with that same line, so the toast and the
 * status line say what Changes says; a fetch, a pull or a sync that succeeded is cleared. Every
 * other outcome is answered with `said`. A catalog with no rule for the failures key tells nothing
 * apart.
 */
function keepFetchOutcome(
    options: GitOptions,
    action: string,
    root: string,
    outcome: Outcome,
    said: string
): string {
    const failures = options.fetchFailures;
    if (outcome.ok) {
        if (reachedRemote(action)) failures?.clear(root);
        return said;
    }
    if (action !== 'fetch') return said;
    let rows: FailureRow[];
    try {
        rows = failureRows(options.config);
    } catch {
        rows = [];
    }
    const failure = fetchFailureOf(outcome.stderr ?? '', said, rows, new Date());
    failures?.set(root, failure);
    return failure.line;
}

/** What every answer of this route carries besides its type: nothing of it is cached. */
const NO_STORE = { 'cache-control': 'no-store' };

/** A text field the page sends as a string; anything else reads as the empty text. */
const textFieldShape = z.string().catch('');

/**
 * The body of POST /api/git: the action among ACTIONS and every field an action reads, each with
 * the fallback the action gives it. The page sends `mode` as a word, and an empty one reads as
 * `tracked`; a word that is no stash mode reaches `stash`, which refuses it in its own sentence.
 * `folder` is the folder of the repository a tab limited to it acts in: with it, Stage All,
 * Unstage All and Discard All take the `paths` the tab lists, and Commit and Suggest take what is
 * under the folder alone; the empty folder is the whole repository. `untracked` false, which a
 * commit box under `git.untracked_changes` hidden sends, has Suggest read no untracked path; any
 * other value, or none, reads them. `listed`, the paths a Session tab lists under "Only this
 * session", has Commit and Suggest take those paths alone, the strings of a list read and anything
 * else read as no list; with `folder` it is refused.
 */
export const gitBodyShape = z.looseObject({
    action: z.enum(ACTIONS),
    root: textFieldShape,
    paths: z
        .array(z.unknown())
        .transform((items) => items.filter((item) => typeof item === 'string'))
        .catch(() => []),
    patch: textFieldShape,
    group: textFieldShape,
    message: textFieldShape,
    amend: z
        .unknown()
        .optional()
        .transform((held) => held === true),
    remote: textFieldShape,
    name: textFieldShape,
    address: textFieldShape,
    path: textFieldShape,
    branch: textFieldShape,
    content: textFieldShape,
    ref: textFieldShape,
    start: z
        .unknown()
        .optional()
        .transform((held) =>
            held === undefined ? undefined : typeof held === 'string' ? held : ''
        ),
    mode: z.custom<StashMode>((held) => typeof held === 'string' && held !== '').catch('tracked'),
    folder: textFieldShape,
    untracked: z
        .unknown()
        .optional()
        .transform((held) => held !== false),
    listed: z
        .unknown()
        .optional()
        .transform((held) =>
            Array.isArray(held)
                ? held.filter((item): item is string => typeof item === 'string')
                : undefined
        )
});

type GitBody = z.output<typeof gitBodyShape>;

/** The refusal of a body that is no git action, answered before anything else is read. */
function notAnAction(text: Record<string, string>): Response {
    return json(
        { error: words(text, 'server.git.not_an_action') },
        { status: 400, headers: NO_STORE }
    );
}

/**
 * The body of a write request whose token held and whose body is a map of `shape`: the map, as it
 * came, with what the shape read of it, or the response that refuses it (the token's, or the
 * `refusal` the route words for a body that is no action of its own).
 */
export async function shapedBody<Read>(
    request: Request,
    token: string,
    shape: z.ZodType<Read>,
    text: Record<string, string>,
    refusal: () => Response
): Promise<{ body: Record<string, unknown>; read: Read } | Response> {
    const tokened = await tokenedBody(request, token, { headers: NO_STORE, text: () => text });
    if (tokened instanceof Response) return tokened;
    const parsed = shape.safeParse(tokened.body);
    if (!isMap(tokened.body) || !parsed.success) return refusal();
    return { body: tokened.body, read: parsed.data };
}

/**
 * The answer to a Suggest, of this route and of the deposit route alike: the message written, or
 * the refusal said with status 400.
 */
export function suggestAnswer(answer: { ok: boolean; output: string; error?: string }): Response {
    if (!answer.ok) return json({ error: answer.error }, { status: 400, headers: NO_STORE });
    return json({ ok: true, output: answer.output }, { headers: NO_STORE });
}

/** The required catalog instruction used to suggest a commit message. */
export function messagePrompt(config: Record<string, unknown>): string {
    const prompt = byKey(textCatalog(config), 'git.message_prompt');
    if (prompt === undefined) {
        throw new Error('text key not in the text catalog (config/text/): git.message_prompt');
    }
    return prompt;
}

/**
 * The real suggestion: the instruction from the catalog, the model from the merged config, under
 * the account the route read, for the commit limited to `folder` when it is not empty or to the
 * `listed` paths when they are given, from a diff that reads no untracked path when `untracked` is
 * false.
 */
async function suggestFor(
    at: GitAt,
    roots: string[],
    scope: { folder: string; untracked: boolean; listed?: readonly string[] },
    config: Record<string, unknown>,
    text: Record<string, string>,
    claudeBin: string,
    options: MessageOptions = {}
): Promise<Outcome> {
    const diff: MessageOptions['diff'] =
        options.diff ??
        ((target, catalog, allowed, under, paths) =>
            commitDiff(target, catalog, allowed, under, scope.untracked, paths));
    return suggestMessage(
        at,
        messagePrompt(config),
        text,
        claudeBin,
        { ...options, diff, model: messageModel(config) },
        roots,
        scope.folder,
        scope.listed
    );
}

/**
 * One real operation: the root with the credentials its git runs with, the parsed body, the text
 * catalog its sentences are worded from, the roots a request may name and the signal that ends the
 * run when Cancel aborts it.
 */
type GitOperation = (
    at: GitAt,
    fields: GitBody,
    text: Record<string, string>,
    roots: string[],
    options: GitOptions,
    signal: AbortSignal
) => Promise<Outcome>;

/**
 * The paths a group write of a tab limited to a folder acts on: the body's `paths` when it names a
 * folder, and none, which is the whole group, when it does not.
 */
function listedOf(fields: GitBody): string[] | undefined {
    return fields.folder === '' ? undefined : fields.paths;
}

/** Run a write that changes files the Files view also writes behind that view's write chain. */
function ordered(options: GitOptions, work: () => Promise<Outcome>): Promise<Outcome> {
    return options.writes === undefined ? work() : chained(options.writes, work);
}

/** The real operations, one per action. `suggest` is answered before this is reached. */
export const OPERATIONS: Record<string, GitOperation> = {
    stage: (at, fields, text, roots) => stage(at, fields.paths, text, roots),
    unstage: (at, fields, text, roots) => unstage(at, fields.paths, text, roots),
    discard: (at, fields, text, roots) => discard(at, fields.paths, text, roots),
    stagePatch: (at, fields, text, roots) => applyHunk(at, fields.patch, 'stage', text, roots),
    unstagePatch: (at, fields, text, roots) => applyHunk(at, fields.patch, 'unstage', text, roots),
    revertPatch: (at, fields, text, roots) => applyHunk(at, fields.patch, 'revert', text, roots),
    stageAll: (at, fields, text, roots, _options, signal) =>
        stageAll(at, fields.group, text, roots, signal, listedOf(fields)),
    unstageAll: (at, fields, text, roots, _options, signal) =>
        unstageAll(at, text, roots, listedOf(fields), signal),
    discardAll: (at, fields, text, roots, _options, signal) =>
        discardAll(at, text, roots, listedOf(fields), signal),
    commit: (at, fields, text, roots, _options, signal) => {
        const { folder, listed, message, amend } = fields;
        if (listed !== undefined)
            return commitListed(at, listed, message, text, roots, amend, signal);
        return folder === ''
            ? commit(at, message, text, roots, amend, signal)
            : commitFolder(at, folder, message, text, roots, amend, signal);
    },
    push: (at, _fields, text, roots, _options, signal) => push(at, text, roots, signal),
    pull: (at, _fields, text, roots, _options, signal) => pull(at, text, roots, signal),
    fetch: (at, _fields, text, roots) => fetchAll(at, text, roots),
    sync: (at, _fields, text, roots, _options, signal) => sync(at, text, roots, signal),
    publish: (at, fields, text, roots, _options, signal) =>
        publish(at, fields.remote, text, roots, signal),
    createBranch: (at, fields, text, roots, _options, signal) =>
        createBranch(at, fields.name, text, roots, fields.start, signal),
    switchBranch: (at, fields, text, roots, _options, signal) =>
        switchBranch(at, fields.name, text, roots, signal),
    createWorktree: (at, fields, text, roots, options, signal) =>
        createWorktree(at, fields.name, worktreesDir(options.config), text, roots, signal),
    removeWorktree: (at, fields, text, roots, options) =>
        removeWorktree(at, fields.path, worktreesDir(options.config), text, roots),
    merge: (at, fields, text, roots, _options, signal) =>
        merge(at, fields.branch, text, roots, signal),
    abortMerge: (at, _fields, text, roots) => abortMerge(at, text, roots),
    continueRebase: (at, _fields, text, roots, _options, signal) =>
        continueRebase(at, text, roots, signal),
    resolve: (at, fields, text, roots) =>
        resolveMerge(at, fields.path, fields.content, text, roots),
    markResolved: (at, fields, text, roots) => markResolved(at, fields.path, text, roots),
    acceptDeletion: (at, fields, text, roots) => acceptDeletion(at, fields.path, text, roots),
    stash: (at, fields, text, roots) => stash(at, fields.mode, fields.message, text, roots),
    stashApply: (at, fields, text, roots) => stashAct(at, 'apply', fields.ref, text, roots),
    stashPop: (at, fields, text, roots) => stashAct(at, 'pop', fields.ref, text, roots),
    stashDrop: (at, fields, text, roots) => stashAct(at, 'drop', fields.ref, text, roots),
    createTag: (at, fields, text, roots) =>
        createTag(at, fields.name, fields.message, text, roots, fields.start),
    deleteTag: (at, fields, text, roots) => deleteTag(at, fields.name, text, roots),
    pushTags: (at, _fields, text, roots, _options, signal) => pushTags(at, text, roots, signal),
    cherryPick: (at, fields, text, roots, _options, signal) =>
        cherryPick(at, fields.ref, text, roots, signal),
    checkoutDetached: (at, fields, text, roots, _options, signal) =>
        switchDetached(at, fields.ref, text, roots, signal),
    deleteBranch: (at, fields, text, roots) => deleteBranch(at, fields.name, text, roots),
    deleteBranchAnyway: (at, fields, text, roots) =>
        deleteBranchAnyway(at, fields.name, text, roots),
    addRemote: (at, fields, text, roots) => addRemote(at, fields.name, fields.address, text, roots),
    removeRemote: (at, fields, text, roots) => removeRemote(at, fields.name, text, roots),
    ignore: (at, fields, text, roots, options) =>
        ordered(options, () => addToGitignore(at.root, fields.paths, text, roots)),
    trashUntracked: (at, fields, text, roots, options) => {
        const trash = options.trash ?? ((path, flags) => trashLibrary(path, flags));
        return ordered(options, () => trashUntracked(at, fields.paths, { trash }, text, roots));
    }
};

async function operate(
    root: string,
    fields: GitBody,
    text: Record<string, string>,
    roots: string[],
    options: GitOptions,
    signal: AbortSignal
): Promise<Outcome> {
    const operation = byKey(OPERATIONS, fields.action);
    if (operation === undefined) {
        return failed(words(text, 'server.git.no_action_named', fields.action));
    }
    const at: GitAt = { root, credentials: options.credentials };
    if (onMirror(options.mirrors, root)) {
        if (fields.action === 'pull') return mirrorPull(at, text, roots, signal);
        if (fields.action === 'createWorktree') {
            excludeWorktrees(root, worktreesDir(options.config));
        }
    }
    return operation(at, fields, text, roots, options, signal);
}

/**
 * POST /api/git: one action on one root. The order is the order of the refusals: the token, the
 * body, the action, the root, the confirm, and only then git.
 */
export async function handleGit(
    request: Request,
    token: string,
    options: GitOptions
): Promise<Response> {
    const text = textCatalog(options.config);
    const shaped = await shapedBody(request, token, gitBodyShape, text, () => notAnAction(text));
    if (shaped instanceof Response) return shaped;
    const { body } = shaped;
    const { action, root } = shaped.read;
    const roots = (options.rootsFor ?? allowedRoots)();
    const running = options.running ?? createRunningGit();
    if (!permitted(root, roots)) {
        return json(
            { error: words(text, 'server.git.unknown_directory') },
            { status: 400, headers: NO_STORE }
        );
    }
    const refused = unconfirmed(CONFIRMED, action, body, text);
    if (refused !== null) return refused;
    const barred = mirrorRefusal(options.mirrors, root, action, text);
    if (barred !== null) return json({ error: barred }, { status: 400, headers: NO_STORE });
    const { folder, untracked, listed } = shaped.read;
    if (listed !== undefined && folder !== '' && (action === 'commit' || action === 'suggest')) {
        return json(
            { error: words(text, 'server.git.listed_with_folder') },
            { status: 400, headers: NO_STORE }
        );
    }

    if (action === 'suggest') {
        const answer = await (
            options.suggest ??
            ((selected, allowed, under, unread, paths) => {
                const at: GitAt = { root: selected, credentials: options.credentials };
                const scope = { folder: under, untracked: unread, listed: paths };
                return suggestFor(at, allowed, scope, options.config, text, options.claudeBin, {
                    ...options.message,
                    account: options.account ?? null
                });
            })
        )(root, roots, folder, untracked, listed);
        return suggestAnswer(answer);
    }

    if (action === 'cancel') {
        running.cancel(root);
        return json({ ok: true, output: '' }, { headers: NO_STORE });
    }

    if (action === 'refresh') {
        await options.refresh?.(root);
        return json({ ok: true, output: '' }, { headers: NO_STORE });
    }

    const signal = running.begin(root);
    let outcome: Outcome;
    try {
        const work = () =>
            (
                options.run ??
                ((_action, selected, _body, allowed, held) =>
                    operate(selected, shaped.read, text, allowed, options, held ?? signal))
            )(action, root, body, roots, signal);
        const { mirrors } = options;
        outcome = await (mirrors !== undefined && onMirror(mirrors, root)
            ? heldOnMirror(mirrors, root, action, work)
            : work());
    } finally {
        running.end(root, signal);
    }
    const said = outcome.failure === undefined ? outcome.error : failureLine(outcome.failure, text);
    const error = keepFetchOutcome(options, action, root, outcome, said);
    // The watcher would find this at its next event, up to two seconds later and only if the write
    // touched a path it watches; re-reading here, and answering once the read has landed, is what
    // makes the panel answer the click with the state the write left. A write git refused may still
    // have moved the repository (a merge that stopped on conflicts leaves them in the index), so it
    // is read again either way.
    await options.refresh?.(root);
    if (!outcome.ok) {
        const refusal = outcome.code === undefined ? {} : { code: outcome.code };
        return json({ error, ...refusal }, { status: 400, headers: NO_STORE });
    }
    return json({ ok: true, output: outcome.output }, { headers: NO_STORE });
}
