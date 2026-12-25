// Layer 2, server. The writing half of git, kept apart from server/core/git/ on purpose.
//
// The read-only module runs only its enumerated read-only commands. Every write
// therefore lives here.
//
//     git -C <root> add [-u] -- <paths | .>
//     git -C <root> add --pathspec-from-file=- --pathspec-file-nul    (the paths on standard input)
//     git -C <root> apply --cached [--reverse] --recount -    (the patch on standard input)
//     git -C <root> apply --reverse --recount -
//     git -C <root> restore [--staged] -- <paths | .>
//     git -C <root> restore [--staged] --pathspec-from-file=- --pathspec-file-nul
//     git -C <root> read-tree HEAD | read-tree --empty    (into a temporary index)
//     git -C <root> ls-files -s -z -- <:(literal)paths>
//     git -C <root> update-index -z --index-info | --force-remove --stdin    (a temporary index)
//     git -C <root> rm --quiet -- <path>
//     git -C <root> rm --cached --quiet --pathspec-from-file=- --pathspec-file-nul
//     git -C <root> commit [--amend] -F <file> | commit --amend --no-edit
//     git -C <root> cherry-pick <hash> | cherry-pick --abort
//     git -C <root> merge-base --is-ancestor HEAD @{upstream}
//     git -C <root> push [--set-upstream <remote> <branch> | --tags [-- <remote>]]
//     git -C <root> pull
//     git -C <root> fetch --prune
//     git -C <root> remote [add -- <name> <address> | remove -- <name>]
//     git -C <root> config --local --no-includes --list --name-only -z
//     git -C <root> branch [--format=... | -d <name> | -D <name>]
//     git -C <root> switch [-c <name> [<hash>] | --detach <ref> | <name>]
//     git -C <root> check-ref-format [--branch <name> | refs/tags/<name> |
//         refs/remotes/<name>/test]
//     git -C <root> status --porcelain=v1 -z --untracked-files=<all | normal> [--renames]
//     git -C <root> diff [--cached | --ours] [-U0] [--name-only --diff-filter=U | <range>]
//         [-- <path>]
//     git -C <root> diff --name-only -z [--no-renames --diff-filter=A]
//     git -C <root> rev-parse [--abbrev-ref] <rev> | rev-parse --verify --quiet MERGE_HEAD |
//         rev-parse --git-path <rebase-merge | rebase-apply>
//     git -C <root> worktree [add -b <name> <path> HEAD | remove <path>]
//     git -C <root> merge [<branch> | --abort]
//     git -C <root> rebase [--abort | --continue]
//     git -C <root> stash [push [--include-untracked | --staged] [--message=<text>] | apply |
//         pop | drop] [stash@{<n>}]
//     git -C <root> tag [-a <name> -F <file> [<hash>] | <name> [<hash>] | -d <name>]
//
// A command that runs the repository's hooks (commit, merge, cherry-pick, rebase --continue, push,
// pull, switch and worktree add), and an add or a restore of paths handed on standard input, whose
// time grows with the files it takes, has no time limit, as `NO_TIME_LIMIT` of
// server/core/git/parse.ts says, and takes the signal of the run it belongs to: Cancel
// (server/core/git/running.ts) aborts it and the write answers `cancelled`. Every other command
// keeps its limit. A commit of one folder (server/git/commit/folder-commit.ts) is made from a
// temporary index, named to `read-tree`, `update-index` and `commit` by `GIT_INDEX_FILE`. The
// paths a page names to `add`, `restore`, `rm --cached` and `ls-files` are read as literal names,
// never as globs, so a name holding `[` or `*` takes that one path.
//
// A commit is made with `user.useConfigOnly` set through the environment (`GIT_CONFIG_COUNT`,
// `GIT_CONFIG_KEY_0`, `GIT_CONFIG_VALUE_0`), so a repository with no configured name and email is
// refused with git's own message instead of committing as a name guessed from the machine; the
// argument vector is the one written above.
//
// The operations over the remote, over the index, over stashes, tags and worktrees, and the commit
// of one folder are in the modules beside this one (git-remote.ts, git-index.ts, git-refs.ts,
// commit/folder-commit.ts), each reaching git through the call sites exported below, so every
// subcommand has exactly one place it is run from and that place is in this file.
//
// Two callers reach this module. server/git-routes.ts answers POST /api/git only for a request
// carrying the write token, coming from this application's own page, and (for the actions that can
// lose work) carrying the confirm the page sets from a dialog. The decision on git writes
// is that shape: commit, push, pull, branches, stashes, tags and worktrees on the repositories
// Oculus knows, every write behind the token and those behind a confirm. server/root/watch/
// autofetch.ts runs only `remoteNames` and `fetchIn`, from a timer, while `git.autofetch_minutes`
// is above 0, on the repositories the last published `git` payload names. Nothing else here is
// reachable from a watcher, a timer or the socket.
//
// `run` of server/core/git/run.ts is not imported: putting a writing subcommand through the
// read-only module's one call site would run it past that module's recorder and break the gate that
// says what it ran.
//
// A root is refused unless the last published `git` payload names it or it is the hub itself or
// under it. That payload is every root the file browser serves as well as every workspace a session
// names, so these writes reach a configured repository nobody has a session in. The timer reads the
// roots from that payload itself and does not go through `permitted`. A path is refused
// unless it is relative and stays inside the repository. Every operation answers
// `{ ok, output, error }` and never throws.
//
// Whether a root is one the payload names and where a path really is are read from
// server/core/paths.ts (`permitted`, `realPath`); a path handed to git is checked by
// core/git/run.ts's `pathInside`. The `status` is read record by record as git writes it
// (`statusIn`, through core/git/records.ts), with no limit on the output, and each check keeps only
// what it asks: whether a record of a kind is there, which ends git at the first, or the paths it
// names, so no number of untracked files makes a check fail. Every operation takes a `GitAt`, the
// root and the `GitCredentials` of the server context (core/git/credentials.ts), and every git here
// is given their `-c` arguments before its own, so a fetch, a pull or a push to a git host the
// reader signed in to in Account setup is answered with its token.

import { execFile, spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Readable } from 'node:stream';
import { scalar } from '../../data/helpers/guards.ts';
import type { GitBranch } from '../../data/model/index.ts';
import { withoutSecrets } from '../../data/places/git-address.ts';
import { defaultMirrorsDir } from './deposit/deposit-git.ts';
import {
    NO_TIME_LIMIT,
    REFS_FORMAT,
    classifyFailure,
    parseBranches,
    type CommandFailure,
    type StatusRecord
} from '../core/git/parse.ts';
import type { GitCredentials } from '../core/git/credentials.ts';
import { readRecords, type RecordError, type RecordVisit } from '../core/git/records.ts';
import { endWith } from '../core/git/running.ts';
import { GIT, pathInside } from '../core/git/run.ts';
import { permitted } from '../core/paths.ts';
import { words } from '../core/words.ts';

export { parseBranches };

/** Milliseconds one git command is given, for everything that stays on this machine. */
export const TIMEOUT_MS = 10000;

/** A fetch crosses the network, so it is given a minute, not ten seconds. */
export const PUSH_TIMEOUT_MS = 60000;

/**
 * What every operation answers. `ok` false always carries a reason in `error`, and a refusal the
 * page acts on carries a `code` that names it. A command that ended with no reason of git's own
 * (cancelled, out of time, out of room, ended by a signal, an exit status with nothing written)
 * carries it as `failure`, which the route words from the catalog in place of `error`.
 */
export type Outcome = {
    ok: boolean;
    output: string;
    error: string;
    code?: string;
    failure?: CommandFailure;
    /**
     * The whole error stream of a command that failed and wrote one, every line of it, which a
     * failed fetch is told apart by (core/git/state.ts, `fetchFailureOf`); `error` holds one line.
     */
    stderr?: string;
};

/** One row of `git branch --format`, as the branch menu draws it. */
export type Branch = GitBranch;

export function failed(error: string): Outcome {
    return { ok: false, output: '', error };
}

/** The repository a write runs in, and the credentials every git it starts is given. */
export type GitAt = { root: string; credentials: GitCredentials };

/**
 * What one command may carry beside its arguments: its standard input, as one text or as a stream
 * written while git runs, variables, the codes of refusals the page acts on, each named by a phrase
 * of git's whole error stream, or by the exit status git's documentation gives that refusal, the
 * signal that ends the run when Cancel aborts it, whether a failure keeps that whole stream as
 * `stderr`, and whether the command crosses to a remote, whose address its output may name.
 */
type Extra = {
    input?: string | Readable;
    env?: Record<string, string>;
    codes?: Record<string, string>;
    exits?: Partial<Record<number, string>>;
    signal?: AbortSignal;
    stream?: boolean;
    crosses?: true;
};

/**
 * One git command, as a list, with a timeout (`NO_TIME_LIMIT` for none). This is the module's one
 * subprocess call site besides the status read (`statusIn`), which streams its output, and every
 * refusal above it has run when it is reached. A failure says git's own reason as `classifyFailure`
 * (server/core/git/parse.ts) reads it: the last `fatal: ` line of the error stream, else its first
 * line, and where that stream is empty the last non-empty line of the output stream (a merge that
 * stopped on conflicts, a commit with nothing to commit); a command that gave none is answered with
 * its code. No reason, no kept error stream and no output of a command that crosses to a remote
 * holds a secret of an address (data/places/git-address.ts `withoutSecrets`).
 */
function run(at: GitAt, args: string[], timeout: number, extra: Extra = {}): Promise<Outcome> {
    const argv = [...at.credentials.args(), '-C', at.root, ...args];
    return new Promise((settle) => {
        // A list, never a shell. A path or a branch name from the page is an argument and can
        // therefore never be read as syntax.
        const child = execFile(
            GIT,
            argv,
            {
                encoding: 'utf8',
                timeout,
                maxBuffer: Number.POSITIVE_INFINITY,
                env: extra.env === undefined ? process.env : { ...process.env, ...extra.env }
            },
            (error, stdout, stderr) => {
                if (error === null) {
                    const written = typeof stdout === 'string' ? stdout : '';
                    const output = extra.crosses === true ? withoutSecrets(written) : written;
                    settle({ ok: true, output, error: '' });
                    return;
                }
                const said = refusalOf(ended(error) ?? error, stdout, stderr, timeout, extra);
                settle(extra.stream === true ? keptStream(said, stderr) : said);
            }
        );
        const ended = endWith(child, extra.signal);
        // A git that ends before it has read the whole input answers through the callback above;
        // the broken pipe that leaves behind on its stdin says nothing more, and an error of a
        // stream with no listener would be raised as an uncaught exception and end the server.
        child.stdin?.on('error', () => undefined);
        if (extra.input === undefined || typeof extra.input === 'string') {
            child.stdin?.end(extra.input ?? '');
        } else if (child.stdin !== null) {
            extra.input.pipe(child.stdin);
        }
    });
}

/**
 * What a command that failed answers: a code `classifyFailure` names when it ended with no reason
 * of git's own, else git's reason, with the code of a refusal the page acts on when a phrase of
 * `codes` is in its error stream or its exit status is one of `exits`.
 */
function refusalOf(
    error: RecordError,
    stdout: unknown,
    stderr: unknown,
    timeout: number,
    { codes = {}, exits = {} }: Extra = {}
): Outcome {
    const said = classifyFailure(error, stdout, stderr, { timeoutMs: timeout }, 'git');
    if (said.failure !== undefined) return { ...failed(said.reason), failure: said.failure };
    const whole = typeof stderr === 'string' ? stderr : '';
    const phrase = Object.keys(codes).find((one) => whole.includes(one));
    const code = phrase === undefined ? exits[Number(error.code)] : codes[phrase];
    return code === undefined ? failed(said.reason) : { ...failed(said.reason), code };
}

/** A command's failure with the whole of its error stream kept, as a fetch's is. */
function keptStream(said: Outcome, stderr: unknown): Outcome {
    if (said.ok || typeof stderr !== 'string' || stderr.trim() === '') return said;
    return { ...said, stderr: withoutSecrets(stderr) };
}

// ---------------------------------------------------------------- what may be written where

/**
 * The roots a write may name: the folders on the `git` channel, a hub folder, and the deposit
 * mirrors folder. A mirror is a root of the Deposits view's Graph, Stashes, Tags, Branches,
 * Worktrees and Pull, and of the suggested commit message over its staged diff; the git route
 * refuses on a mirror every action that makes a commit or sends one (deposit/mirror-root.ts), which
 * go through server/git/deposit/ and its enumerated subcommands of deposit-git.ts. The folders and
 * the hub folder are named by the caller, the route, which holds the open workspace on the
 * request's server context, so nothing here reads a file to find them.
 */
export function allowedRoots(workspaces: string[] = [], hub?: string): string[] {
    const roots = new Set(workspaces);
    if (hub !== undefined) roots.add(hub);
    roots.add(defaultMirrorsDir());
    return [...roots].filter((root) => root !== '');
}

export function checkPaths(
    root: string,
    paths: unknown[],
    text: Record<string, string>,
    roots: string[]
): string {
    if (!permitted(root, roots)) return words(text, 'server.git.unknown_directory');
    if (!Array.isArray(paths) || paths.length === 0) return words(text, 'server.git.no_path');
    for (const path of paths) {
        const one = scalar(path);
        if (one === '' || !pathInside(root, one)) {
            return words(text, 'server.git.path_outside_workspace', one);
        }
    }
    return '';
}

// ---------------------------------------------------------------- the operations

/** Stage the given paths. */
export async function stage(
    at: GitAt,
    paths: string[],
    text: Record<string, string>,
    roots: string[] = allowedRoots()
): Promise<Outcome> {
    const wrong = checkPaths(at.root, paths, text, roots);
    if (wrong !== '') return failed(wrong);
    return addTo(at, ['--', ...paths]);
}

/** Take the given paths back out of the index, leaving the worktree as it is. */
export async function unstage(
    at: GitAt,
    paths: string[],
    text: Record<string, string>,
    roots: string[] = allowedRoots()
): Promise<Outcome> {
    const wrong = checkPaths(at.root, paths, text, roots);
    if (wrong !== '') return failed(wrong);
    return restore(at, paths, true);
}

/**
 * Commit what is staged. The message goes through a file rather than an argument: it is several
 * lines with quotes and backticks in it, and `-F` is the one form no quoting can break.
 *
 * With `amend`, the commit replaces the one at HEAD, keeping its message when the box is empty.
 * An amend of a commit the upstream already holds is refused before anything runs: the only way
 * on from there is a forced push, which nothing here runs. `index` names a temporary index the
 * commit is made from in place of the repository's own (`GIT_INDEX_FILE`), which the hooks it runs
 * are handed too.
 */
export async function commit(
    at: GitAt,
    message: string,
    text: Record<string, string>,
    roots: string[] = allowedRoots(),
    amend = false,
    signal?: AbortSignal,
    index?: string
): Promise<Outcome> {
    if (!permitted(at.root, roots)) return failed(words(text, 'server.git.unknown_directory'));
    const body = typeof message === 'string' ? message : '';
    if (!amend && body.trim() === '') return failed(words(text, 'server.git.commit_needs_message'));
    const made = { signal, index };
    if (amend) {
        const pushed = await pushedAlready(at);
        if (pushed) return failed(words(text, 'server.git.amend_pushed'));
        if (body.trim() === '') return commitWith(at, ['--amend', '--no-edit'], made);
    }
    return withFile('oculus-commit-', body, (file) =>
        commitWith(at, [...(amend ? ['--amend'] : []), '-F', file], made)
    );
}

/**
 * Hand git a text through a file of its own in a folder made for it and taken away after, for the
 * two writes whose text is a message a person wrote: a commit and an annotated tag.
 */
export async function withFile(
    prefix: string,
    text: string,
    act: (file: string) => Promise<Outcome>
): Promise<Outcome> {
    const dir = mkdtempSync(join(tmpdir(), prefix));
    const file = join(dir, 'message.txt');
    try {
        writeFileSync(file, text.endsWith('\n') ? text : `${text}\n`, 'utf8');
        return await act(file);
    } finally {
        rmSync(dir, { recursive: true, force: true });
    }
}

/**
 * Whether the upstream already holds HEAD. A branch with no upstream holds nothing anywhere, so
 * its HEAD is not pushed; git answering that HEAD is an ancestor of the upstream is the one yes.
 */
async function pushedAlready(at: GitAt): Promise<boolean> {
    const up = await upstream(at);
    if (!up.ok) return false;
    const held = await run(at, ['merge-base', '--is-ancestor', 'HEAD', '@{upstream}'], TIMEOUT_MS);
    return held.ok;
}

/**
 * Push the current branch to its upstream. A branch with no upstream is refused with that as the
 * reason, before anything is sent: `--set-upstream` decides where a branch lives, and that decision
 * is the user's at a terminal rather than a side effect of a button. The push is given no option
 * that forces it, and what the configuration of its remote forces is git's to apply.
 */
export async function push(
    at: GitAt,
    text: Record<string, string>,
    roots: string[] = allowedRoots(),
    signal?: AbortSignal
): Promise<Outcome> {
    if (!permitted(at.root, roots)) return failed(words(text, 'server.git.unknown_directory'));
    const up = await upstream(at);
    if (!up.ok) return failed(words(text, 'server.git.push_no_upstream'));
    return pushTo(at, [], { signal });
}

/** Every branch, with its upstream and which one is checked out. A read, and the only one here. */
export async function branches(
    at: GitAt,
    text: Record<string, string>,
    roots: string[] = allowedRoots()
): Promise<Outcome> {
    if (!permitted(at.root, roots)) return failed(words(text, 'server.git.unknown_directory'));
    return branch(at, [REFS_FORMAT]);
}

/**
 * A commit named as a start point: a whole or abbreviated hash and nothing a revision or an option
 * could be read as.
 */
const START = /^[0-9a-f]{4,64}$/;

/** Why a start point is refused, or the empty string when it is a hash. Checked before git runs. */
export function checkStart(start: string, text: Record<string, string>): string {
    return typeof start === 'string' && START.test(start)
        ? ''
        : words(text, 'server.git.not_a_hash', typeof start === 'string' ? start : '');
}

/**
 * Make a branch and check it out, at HEAD or at the commit `start` names. The name is git's own to
 * judge, so git judges it first.
 */
export async function createBranch(
    at: GitAt,
    name: string,
    text: Record<string, string>,
    roots: string[] = allowedRoots(),
    start?: string,
    signal?: AbortSignal
): Promise<Outcome> {
    const wrong = await checkName(at, name, text, roots);
    if (wrong !== '') return failed(wrong);
    if (start === undefined) return switchTo(at, ['-c', name], signal);
    const refusal = checkStart(start, text);
    if (refusal !== '') return failed(refusal);
    return switchTo(at, ['-c', name, start], signal);
}

/**
 * Whether a status record is a change of the repository's own content. An untracked file is not
 * one: git carries it across a switch or a merge and never overwrites it, so refusing over one
 * would refuse every repository with a build folder in it. A switch that would overwrite an
 * untracked file is git's own refusal, which `switched` words.
 */
export function trackedChange(record: StatusRecord): boolean {
    return record.code !== '??';
}

/**
 * A switch's answer: a refusal of git's own is worded from the catalog with git's line after it,
 * and a command that ended with no reason of git's own keeps its failure code.
 */
async function switched(run: Promise<Outcome>, text: Record<string, string>): Promise<Outcome> {
    const done = await run;
    if (done.ok || done.failure !== undefined) return done;
    return failed(
        words(text, 'server.git.git_said', words(text, 'server.git.switch_refused'), done.error)
    );
}

/**
 * Check a branch out. A tree with a change to a tracked path is refused: git carries uncommitted
 * changes across a switch, and a change carried onto another branch by a click is the way this
 * panel would lose work. An untracked file does not stop the switch; git refuses it itself when it
 * would be overwritten.
 */
export async function switchBranch(
    at: GitAt,
    name: string,
    text: Record<string, string>,
    roots: string[] = allowedRoots(),
    signal?: AbortSignal
): Promise<Outcome> {
    const wrong = await checkName(at, name, text, roots);
    if (wrong !== '') return failed(wrong);
    const dirty = await statusHolds(at, trackedChange);
    if (dirty !== false)
        return dirty === true ? failed(words(text, 'server.git.dirty_switch')) : dirty;
    return switched(switchTo(at, [name], signal), text);
}

/**
 * Detach HEAD at a commit or a remote branch. Refused over a change to a tracked path like
 * `switchBranch`, for the same reason: git carries uncommitted changes across a switch.
 */
export async function switchDetached(
    at: GitAt,
    ref: string,
    text: Record<string, string>,
    roots: string[] = allowedRoots(),
    signal?: AbortSignal
): Promise<Outcome> {
    const wrong = await checkName(at, ref, text, roots);
    if (wrong !== '') return failed(wrong);
    const dirty = await statusHolds(at, trackedChange);
    if (dirty !== false)
        return dirty === true ? failed(words(text, 'server.git.dirty_switch')) : dirty;
    return switched(switchTo(at, ['--detach', ref], signal), text);
}

// ---------------------------------------------------------------- the shared call sites

/**
 * The paths of a list handed to git on standard input, NUL separated and each read as a literal
 * name (`GIT_LITERAL_PATHSPECS`), so no count of them is too long for the argument vector and no
 * name is read as a glob.
 */
export const LISTED = ['--pathspec-from-file=-', '--pathspec-file-nul'];

/** The variable that has git read every pathspec as a literal name. */
export const LITERAL = { GIT_LITERAL_PATHSPECS: '1' };

/** A list of paths as `LISTED` hands it to git: each followed by a NUL. */
export function nulList(paths: readonly string[]): string {
    return paths.map((path) => `${path}\0`).join('');
}

/**
 * The one `restore` call site: staged is the unstage, unstaged is the discard. The paths go in the
 * argument vector under the write's time limit, or, with `listed`, on standard input as `LISTED`
 * says, with no time limit and ended by Cancel's signal, as Stage All's add is.
 */
export function restore(
    at: GitAt,
    paths: string[],
    staged: boolean,
    listed?: { signal?: AbortSignal }
): Promise<Outcome> {
    const flags = staged ? ['--staged'] : [];
    if (listed === undefined) {
        return run(at, ['restore', ...flags, '--', ...paths], TIMEOUT_MS, { env: LITERAL });
    }
    const extra = { input: nulList(paths), env: LITERAL, signal: listed.signal };
    return run(at, ['restore', ...flags, ...LISTED], NO_TIME_LIMIT, extra);
}

/**
 * The one `read-tree` call site: a temporary index (`index`, the file `GIT_INDEX_FILE` names)
 * filled from HEAD, or emptied for a repository with no commit yet.
 */
export function readTree(at: GitAt, args: string[], index: string): Promise<Outcome> {
    return run(at, ['read-tree', ...args], TIMEOUT_MS, { env: { GIT_INDEX_FILE: index } });
}

/**
 * The one `ls-files` call site: the entries of the repository's own index under literal paths,
 * with their mode, object and stage (`-s`), NUL separated.
 */
export function stagedEntries(at: GitAt, paths: readonly string[]): Promise<Outcome> {
    const named = paths.map((path) => `:(literal)${path}`);
    return run(at, ['ls-files', '-s', '-z', '--', ...named], TIMEOUT_MS);
}

/**
 * The one `update-index` call site, over a temporary index: entries written from `--index-info`
 * lines, or paths taken out with `--force-remove --stdin`, both read NUL separated from `input`.
 */
export function updateIndex(
    at: GitAt,
    args: string[],
    input: string,
    index: string
): Promise<Outcome> {
    const env = { GIT_INDEX_FILE: index };
    return run(at, ['update-index', '-z', ...args], TIMEOUT_MS, { input, env });
}

/**
 * The one `rm` call site: Accept Deletion over a conflicted path a side deleted, which takes the
 * path from the index and the worktree, and a Discard's un-add of an intent-to-add path, which
 * takes it from the index alone (git-index.ts `keptIntended`), its paths on standard input.
 */
export function removeIn(at: GitAt, args: string[], extra: Extra = {}): Promise<Outcome> {
    return run(at, ['rm', ...args], TIMEOUT_MS, extra);
}

/**
 * The one `add` call site: named paths, every tracked change under the root with `-u`, and a list
 * of paths too long for the argument vector read from standard input (`extra.input`), under the
 * write's time limit or `NO_TIME_LIMIT` where Cancel ends it. Every path is a literal name.
 */
export function addTo(
    at: GitAt,
    args: string[],
    extra: Extra = {},
    timeout: number = TIMEOUT_MS
): Promise<Outcome> {
    return run(at, ['add', ...args], timeout, { ...extra, env: { ...extra.env, ...LITERAL } });
}

/**
 * The one `apply` call site: a patch the page made from a hunk or from chosen lines, handed on
 * standard input. `--recount` has git count the lines itself, since a patch cut down to some of
 * a hunk's lines no longer matches the counts in its head.
 */
export function applyPatch(at: GitAt, flags: string[], patch: string): Promise<Outcome> {
    return run(at, ['apply', ...flags, '--recount', '-'], TIMEOUT_MS, { input: patch });
}

/**
 * The one `commit` call site: a message from a file, an amend, and a merge's commit, made from the
 * repository's index or from the temporary one `made.index` names. It runs the repository's commit
 * hooks, so it has no time limit.
 */
function commitWith(
    at: GitAt,
    args: string[],
    made: { signal?: AbortSignal; index?: string }
): Promise<Outcome> {
    const env =
        made.index === undefined ? CONFIG_ONLY : { ...CONFIG_ONLY, GIT_INDEX_FILE: made.index };
    return run(at, ['commit', ...args], NO_TIME_LIMIT, { env, signal: made.signal });
}

/**
 * `user.useConfigOnly=true` for one command, through the environment: git refuses a commit made
 * without a name and an address in its configuration instead of guessing them from the machine.
 */
const CONFIG_ONLY = {
    GIT_CONFIG_COUNT: '1',
    GIT_CONFIG_KEY_0: 'user.useConfigOnly',
    GIT_CONFIG_VALUE_0: 'true'
};

/**
 * The one `cherry-pick` call site: a commit picked onto the checked-out branch, which runs the
 * repository's hooks and has no time limit, and the abort, which runs none and keeps the limit.
 */
export function cherryPickIn(at: GitAt, args: string[], signal?: AbortSignal): Promise<Outcome> {
    return run(at, ['cherry-pick', ...args], limitOf(args), { signal });
}

/** The time limit of a command whose `--abort` form runs no hook: it keeps the local limit. */
function limitOf(args: string[]): number {
    return args.includes('--abort') ? TIMEOUT_MS : NO_TIME_LIMIT;
}

/**
 * The one `push` call site: the branch to its upstream, a branch published, and the tags. It runs
 * the pre-push hook, so it has no time limit.
 */
export function pushTo(at: GitAt, args: string[], extra: Extra = {}): Promise<Outcome> {
    return run(at, ['push', ...args], NO_TIME_LIMIT, { ...extra, crosses: true });
}

/**
 * The one `pull` call site, with the repository's own configuration unless `flags` names a way
 * (deposit/mirror-root.ts). A pull merges and runs the post-merge hook, so it has no time limit.
 */
export function pullIn(at: GitAt, signal?: AbortSignal, flags: string[] = []): Promise<Outcome> {
    return run(at, ['pull', ...flags], NO_TIME_LIMIT, { signal, crosses: true });
}

/** How a fetch nobody pressed is told never to wait for a person. */
export type FetchOptions = {
    /** Sets `GIT_TERMINAL_PROMPT=0`, so git asks for no user name or password. */
    unattended?: boolean;
    /**
     * The ssh command to run with, already carrying `-o BatchMode=yes`, so ssh asks for no password
     * or passphrase. Only used when `unattended` is set; the caller resolves it, since reading the
     * repository's own command is a read and not a write.
     */
    sshCommand?: string;
};

/** The environment of an unattended fetch, beside the process environment. */
function unattendedEnv(options: FetchOptions): Record<string, string> | undefined {
    if (options.unattended !== true) return undefined;
    const env: Record<string, string> = { GIT_TERMINAL_PROMPT: '0' };
    if (options.sshCommand !== undefined) env.GIT_SSH_COMMAND = options.sshCommand;
    return env;
}

/**
 * The one `fetch` call site: every remote branch, and the ones gone from the remote taken away. A
 * failure keeps its whole error stream, which ssh's own line is in.
 */
export function fetchIn(at: GitAt, options: FetchOptions = {}): Promise<Outcome> {
    return run(at, ['fetch', '--prune'], PUSH_TIMEOUT_MS, {
        env: unattendedEnv(options),
        stream: true,
        crosses: true
    });
}

/** The code of a `remote add` of a name the repository has already, which git ends with 3. */
export const REMOTE_EXISTS = 'remote_exists';

/** The one `remote` call site: the remotes by name, one added and one removed. */
export function remoteIn(at: GitAt, args: string[]): Promise<Outcome> {
    const exits = { 3: REMOTE_EXISTS };
    return run(at, ['remote', ...args], TIMEOUT_MS, { exits });
}

/** The one `config` call site: the keys of the repository's own file, no included file's. */
export function ownKeys(at: GitAt): Promise<Outcome> {
    const args = ['config', '--local', '--no-includes', '--list', '--name-only', '-z'];
    return run(at, args, TIMEOUT_MS);
}

/** The remotes by name, which a branch may be published to. */
export function remoteNames(at: GitAt): Promise<Outcome> {
    return remoteIn(at, []);
}

/**
 * The one `rebase` call site: the abort, which keeps the local time limit, and the continue once
 * every conflict is resolved, which runs the hooks and has none. Its editor is told to take the
 * message as it stands, since no one is at a terminal to write it.
 */
export function rebaseIn(
    at: GitAt,
    step: '--abort' | '--continue',
    signal?: AbortSignal
): Promise<Outcome> {
    return run(at, ['rebase', step], limitOf([step]), {
        env: { GIT_EDITOR: 'true' },
        signal
    });
}

/** The one `stash` call site: every form of it, the push, the apply, the pop and the drop. */
export function stashIn(at: GitAt, args: string[]): Promise<Outcome> {
    return run(at, ['stash', ...args], TIMEOUT_MS);
}

/** The one `tag` call site: a tag made at HEAD, plain or annotated, and a tag deleted. */
export function tagIn(at: GitAt, args: string[]): Promise<Outcome> {
    return run(at, ['tag', ...args], TIMEOUT_MS);
}

/**
 * The one `switch` call site, for both the branch that exists and the one being made. A switch
 * runs the post-checkout hook, so it has no time limit.
 */
function switchTo(at: GitAt, args: string[], signal?: AbortSignal): Promise<Outcome> {
    return run(at, ['switch', ...args], NO_TIME_LIMIT, { signal });
}

/**
 * The one `status` call site, read record by record as git writes it, each record handed to
 * `visit`, which answers false to end git once it has its answer; the outcome carries no output,
 * since what the read found is what `visit` kept. By default every untracked file is listed on its
 * own line, as server/core/git/state.ts lists them for the view, so a write over the paths the view
 * drew finds each of them here; `untracked: 'normal'` lists a folder git tracks nothing in as one
 * entry, which Stage All hands to the add. `renames` reads a staged rename as one record of its two
 * paths whatever `status.renames` and `diff.renames` the reader's configuration sets, as the state
 * read does. A read that fails, runs out of time or cannot start answers as `run` answers.
 */
export function statusIn(
    at: GitAt,
    visit: RecordVisit,
    how: { untracked?: 'normal'; renames?: true } = {}
): Promise<Outcome> {
    const child = spawn(
        GIT,
        [
            ...at.credentials.args(),
            '-C',
            at.root,
            'status',
            '--porcelain=v1',
            '-z',
            `--untracked-files=${how.untracked ?? 'all'}`,
            ...(how.renames === true ? ['--renames'] : [])
        ],
        { stdio: ['ignore', 'pipe', 'pipe'] }
    );
    return readRecords(child, { timeout: TIMEOUT_MS }, visit).then(({ error, stderr }) =>
        error === null
            ? { ok: true, output: '', error: '' }
            : refusalOf(error, '', stderr, TIMEOUT_MS)
    );
}

/**
 * Whether git lists a record `wanted` takes, the status read only up to the first such record, or
 * the outcome of a read that failed.
 */
export async function statusHolds(
    at: GitAt,
    wanted: (record: StatusRecord) => boolean
): Promise<boolean | Outcome> {
    let found = false;
    const done = await statusIn(at, (record) => {
        found = wanted(record);
        return !found;
    });
    return done.ok ? found : done;
}

/**
 * The one `rev-parse` call site: the upstream of the current branch, what HEAD is, whether a merge
 * is in progress, and where git keeps a rebase's state.
 */
export function revParse(at: GitAt, args: string[]): Promise<Outcome> {
    return run(at, ['rev-parse', ...args], TIMEOUT_MS);
}

/** Whether the current branch has somewhere to push to. */
export function upstream(at: GitAt): Promise<Outcome> {
    return revParse(at, ['--abbrev-ref', '@{upstream}']);
}

/** The one `diff` call site: staged, against HEAD, one file's, a worktree's range, conflicts. */
export function diff(at: GitAt, args: string[]): Promise<Outcome> {
    return run(at, ['diff', ...args], TIMEOUT_MS);
}

/**
 * The one `branch` call site: the listing the menu draws, the `-d` a worktree removal and Delete
 * Branch make, and the `-D` Delete Anyway makes after its question.
 */
export function branch(at: GitAt, args: string[], extra: Extra = {}): Promise<Outcome> {
    return run(at, ['branch', ...args], TIMEOUT_MS, extra);
}

/**
 * The one `worktree` call site: the add, which runs the post-checkout hook and has no time limit,
 * and the remove, which keeps the local limit. The list is server/core/git/state.ts's read.
 */
export function worktreeIn(at: GitAt, args: string[], signal?: AbortSignal): Promise<Outcome> {
    const limit = args[0] === 'add' ? NO_TIME_LIMIT : TIMEOUT_MS;
    return run(at, ['worktree', ...args], limit, { signal });
}

/**
 * The one `merge` call site: the merge itself, which runs the hooks and has no time limit, and the
 * abort that takes a conflicted one back, which keeps the local limit.
 */
export function mergeIn(at: GitAt, args: string[], signal?: AbortSignal): Promise<Outcome> {
    return run(at, ['merge', ...args], limitOf(args), { signal });
}

/** Whether a name is a branch name git accepts, judged by git, or the empty string when it is. */
export async function checkName(
    at: GitAt,
    name: string,
    text: Record<string, string>,
    roots: string[]
): Promise<string> {
    if (!permitted(at.root, roots)) return words(text, 'server.git.unknown_directory');
    if (typeof name !== 'string' || name.trim() === '') {
        return words(text, 'server.git.branch_needs_name');
    }
    if (name.startsWith('-')) return words(text, 'server.git.not_branch_name', name);
    const judged = await refFormat(at, ['--branch', name]);
    return judged.ok ? '' : words(text, 'server.git.not_branch_name', name);
}

/** The one `check-ref-format` call site: git's own answer on a branch name or a whole ref. */
export function refFormat(at: GitAt, args: string[]): Promise<Outcome> {
    return run(at, ['check-ref-format', ...args], TIMEOUT_MS);
}

// ---------------------------------------------------------------- small stuff

/**
 * The paths of `paths` git lists as untracked in a repository, or the refusal when `paths` holds
 * one the write may not touch or the status could not be read. Only the paths asked about are
 * kept, however many untracked files git lists.
 */
export async function untrackedAmong(
    at: GitAt,
    paths: string[],
    text: Record<string, string>,
    roots: string[]
): Promise<Set<string> | Outcome> {
    const wrong = checkPaths(at.root, paths, text, roots);
    if (wrong !== '') return failed(wrong);
    const asked = new Set(paths);
    const loose = new Set<string>();
    const state = await statusIn(at, (record) => {
        if (record.code === '??' && asked.has(record.path)) loose.add(record.path);
        return loose.size < asked.size;
    });
    return state.ok ? loose : state;
}
