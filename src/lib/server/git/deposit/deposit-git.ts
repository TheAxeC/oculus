// Layer 2, server. The git and `gh` calls of the deposit, kept apart from server/git/git-write.ts.
//
// The decision on git writes and the deposit: a project's code folder (its `paths.code_dir`, else
// the hub's `code_dir`) is ordinary tracked content of the hub and never carries a `.git` of its
// own, and the deposit lives outside the hub tree as one mirror clone per deposit repo under the
// machine-local state folder. Every command here therefore works on the repository of the mirror
// its `Where` names and no other, a directory under the mirrors folder, which is the first refusal
// of `run` and is checked again by every operation's caller. The
// three commands that read the files of another folder run in that folder with the mirror as their
// repository and that folder as their work tree (`overWorkTree`): the code folder, whose files
// `hashCodeFiles` reads into the mirror's objects, and the folder of names, which `ignoredNames`
// and `stagedNames` read git's ignore rules over, so a path they are handed is relative to that
// folder; the mirror is gated there as `run` gates it. Every other command runs with `-C <mirror>`.
//
//     git -C <mirror> clone|init|symbolic-ref|remote|ls-files|status|commit|push
//     git -C <mirror> rev-parse|diff|show|fetch|rm|restore
//     git -C <mirror> hash-object|merge-base|rev-list|cat-file|config|update-index|write-tree
//     git -C <mirror> ls-tree|checkout-index|read-tree
//     git -C <folder> --git-dir <mirror>/.git --work-tree <folder> check-ignore|ls-files
//     git -C <folder> --git-dir <mirror>/.git --work-tree <folder> update-index
//     gh repo view <name> --json url
//     gh repo create <name> --public|--private --source <mirror> --remote origin --push
//     gh repo edit <owner/repo> --description ... --homepage ... --add-topic ...
//
// `urlOf` reads the one field of the answer of `gh repo view`; `webAddress` reads a remote's
// address as the web address the manifest's `url` holds, and `onGithub` whether that address is on
// github.com.
//
// A command that runs the mirror's hooks (the commit and the push) has no time limit, and every
// command takes the signal `Where` carries, which ends it when Cancel aborts the run.
//
// Every operation answers `{ ok, output, error }` and never throws. Its operations are called by
// deposit.ts and deposit-remote.ts (Create Deposit, Fetch, Push, Push Tags, Publish to GitHub,
// Update GitHub Details and Add Remote...), by the index actions of index/ (Stage, Unstage, Commit
// and its amend, and Take, which write the mirror's own index and checkout through `indexInfo`,
// `checkoutIndex`, `restoreCmd` and `rmCmd`, and Suggest, which reads the diff a commit would
// take through `diffCmd`), all reached only from POST /api/deposit with the write token, by
// compare/deposit-compare.ts, which runs `fetchCmd` and `showCmd` for Fetch and the two texts of a
// file, by zenodo/zenodo-copy.ts, which writes the tree of `origin/main` out through an index file
// of its own (`treeOut`), and by the deposit checks of compare/, which the server's start, a timer
// (the automatic fetch), Fetch All and a pause after a file of a project's code folder changes run,
// the last with no fetch: they fetch a mirror (`fetchCmd`, `remoteCmd`, `configValue`), which
// writes its remote-tracking refs and `FETCH_HEAD` as any fetch does, and read it. Besides the
// fetch, their writes are of objects into the mirror's store (`hashText`, `hashCodeFiles`,
// `writeTree`) and of a temporary index outside the mirror that `GIT_INDEX_FILE` names
// (`hashCodeFiles`, `indexBlob`, `writeTree`), never of its checkout, its own index, a branch or a
// tag. Set as Reproduced Commit (deposit-reproduced.ts) reads the mirror through the reproduction
// check's `heldCommit` (compare/reproduction.ts) and writes nothing in it. The clone of
// server/git/clone/ takes this module's `Outcome`, `GitRunner` and `GhRun` types and runs its own
// commands (clone-git.ts).
//
// Whether a path lies in a folder is read from server/core/paths.ts (`inside`). The status read
// (`statusIn`) is the one command whose output grows with the mirror rather than with a request, so
// it starts git itself and takes the records as git writes them; it refuses a directory outside the
// mirrors folder exactly as `run` does. Every git here is given, before its own arguments, the `-c`
// arguments of the server context's credentials that `Where` carries
// (server/core/git/credentials.ts).

import { execFile, spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { isAbsolute, join } from 'node:path';
import { z } from 'zod';
import { copied, parsed, withoutGit, withoutSecrets } from '../../../data/places/git-address.ts';
import type { GitCredentials } from '../../core/git/credentials.ts';
import { endWith } from '../../core/git/running.ts';
import { noMirrors } from '../../core/git/remotes/pushes.ts';
import { readRecords, visitText, type RecordVisit } from '../../core/git/records.ts';
import { GIT } from '../../core/git/run.ts';
import { inside } from '../../core/paths.ts';
import { words } from '../../core/words.ts';
import { NO_TIME_LIMIT, classifyFailure, type CommandFailure } from '../../core/git/parse.ts';

/** Milliseconds one command that stays on this machine is given. */
export const TIMEOUT_MS = 10000;

/** A clone and every `gh` call cross the network, so they are given two minutes. */
export const NETWORK_TIMEOUT_MS = 120000;

/**
 * How long reading the kept files of a code folder into the mirror's objects, or writing a tree's
 * files out of them, may take.
 */
const HASH_TIMEOUT_MS = 120000;

/** The `gh` executable, named once so a test can see what would be run. */
export const GH = 'gh';

/**
 * What every operation answers. `ok` false always carries a reason in `error`; a command that gave
 * none of git's own (cancelled, out of time, out of room, ended by a signal, an exit status with
 * nothing written) carries it as `failure`, which the route words from the catalog.
 */
export type Outcome = {
    ok: boolean;
    output: string;
    error: string;
    failure?: CommandFailure;
    /** The exit status of a command that ended with one `Run.okExit` names. */
    exit?: number;
};

/**
 * What one command takes besides its arguments: variables added to the environment, the text its
 * standard input reads, the exit statuses besides 0 that answer, rather than fail (the 1 of
 * `check-ignore` that ignored nothing, of `merge-base --is-ancestor` for a commit not reached), and
 * whether the command crosses to a remote, whose address its output may name.
 */
type Run = {
    env?: Record<string, string>;
    input?: string;
    okExit?: readonly number[];
    crosses?: true;
};

/**
 * Where a command runs: the directory git is pointed at, the mirrors root it must stay under, the
 * text catalog its refusal is worded from, how git itself is run, and the signal that ends a run
 * when Cancel aborts it. deposit.ts puts its own runner here so a test can fail one
 * command without a repository in that state; without one the real git below is used.
 */
export type Where = {
    dir: string;
    mirrors: string;
    /**
     * The text catalog the refusal of a directory outside the mirrors folder and the first line of
     * a staged `.gitignore` are worded from.
     */
    text: Record<string, string>;
    git?: MirrorRunner;
    /** The server context's git credentials, whose `-c` arguments every real git here is given. */
    credentials: GitCredentials;
    signal?: AbortSignal;
};

/**
 * How `gh` is run. deposit.ts takes it as an option so a test never runs the real one.
 */
export type GhRun = (args: string[], timeout: number, signal?: AbortSignal) => Promise<Outcome>;

/** How git is run: one argument vector, the `-C` of the mirror already at its head. */
export type GitRunner = (args: string[], timeout: number, signal?: AbortSignal) => Promise<Outcome>;

/**
 * How `Where` runs git: as `GitRunner`, and for the few commands that need it with the
 * environment, the input and the exit statuses `Run` names. A `GitRunner` a caller passes is one,
 * which leaves `Run` aside.
 */
type MirrorRunner = (
    args: string[],
    timeout: number,
    signal?: AbortSignal,
    extra?: Run
) => Promise<Outcome>;

/**
 * Every git subcommand this module may run.
 */
export const SUBCOMMANDS = [
    'cat-file',
    'check-ignore',
    'checkout-index',
    'clone',
    'commit',
    'config',
    'diff',
    'fetch',
    'hash-object',
    'init',
    'ls-files',
    'ls-tree',
    'merge-base',
    'push',
    'read-tree',
    'remote',
    'restore',
    'rev-list',
    'rev-parse',
    'rm',
    'show',
    'status',
    'symbolic-ref',
    'update-index',
    'write-tree'
];

function failed(error: string): Outcome {
    return { ok: false, output: '', error };
}

/**
 * ~/.oculus/deposits, resolved at the call rather than at import, as sessions/names/overrides.ts
 * does.
 */
export function defaultMirrorsDir(): string {
    return join(homedir(), '.oculus', 'deposits');
}

/**
 * ~/.oculus/deposit-checks.json, the results of the deposit check and the reproduction check,
 * beside the mirrors and resolved at the call as `defaultMirrorsDir` is.
 */
export function defaultChecksFile(): string {
    return join(homedir(), '.oculus', 'deposit-checks.json');
}

/** Whether a directory is the mirrors folder itself or one under it. Nothing else may be run in. */
export function underMirrors(dir: string, mirrors: string): boolean {
    if (typeof dir !== 'string' || dir === '' || !isAbsolute(dir)) return false;
    if (typeof mirrors !== 'string' || mirrors === '' || !isAbsolute(mirrors)) return false;
    return inside(dir, mirrors);
}

/** The real git, private to this module so the refusal below is the only way to it. */
function git(
    credentials: GitCredentials,
    args: string[],
    timeout: number,
    signal?: AbortSignal,
    extra?: Run
): Promise<Outcome> {
    return execute(GIT, [...credentials.args(), ...args], timeout, signal, extra);
}

/**
 * One git command, as a list, with a timeout. The refusal is the module's one gate, and it has
 * already run by the time a runner is reached, so no runner is ever given a directory outside the
 * mirrors folder. `Where` carries the runner: the real git, or the one a caller passed instead.
 */
function run(
    at: Where,
    args: string[],
    timeout: number = TIMEOUT_MS,
    extra?: Run
): Promise<Outcome> {
    if (!underMirrors(at.dir, at.mirrors)) {
        return Promise.resolve(failed(words(at.text, 'server.deposit.not_a_mirror')));
    }
    return started(at, ['-C', at.dir, ...args], timeout, extra);
}

/** A command past the gate, on the runner `Where` carries or the real git. */
function started(at: Where, argv: string[], timeout: number, extra?: Run): Promise<Outcome> {
    if (at.git !== undefined) return at.git(argv, timeout, at.signal, extra);
    return git(at.credentials, argv, timeout, at.signal, extra);
}

/**
 * A command over the mirror's repository with another folder as its work tree: the code folder,
 * whose files `hashCodeFiles` reads into the mirror's objects, or the folder of names that
 * `ignoredNames` and `stagedNames` read git's ignore rules over (compare/code-tree.ts). The mirror
 * is gated as `run` gates it; the work tree must be an absolute path, and git runs in it, so a path
 * the command reads is relative to it. Nothing here writes into the work tree, and the index a
 * command writes is the one `GIT_INDEX_FILE` names, never the mirror's.
 */
function overWorkTree(
    at: Where,
    workTree: string,
    args: string[],
    timeout: number,
    extra?: Run
): Promise<Outcome> {
    if (!underMirrors(at.dir, at.mirrors) || !isAbsolute(workTree)) {
        return Promise.resolve(failed(words(at.text, 'server.deposit.not_a_mirror')));
    }
    const gitDir = join(at.dir, '.git');
    const argv = ['-C', workTree, '--git-dir', gitDir, '--work-tree', workTree, ...args];
    return started(at, argv, timeout, extra);
}

/**
 * The real `gh`. deposit.ts reaches it through its `gh` option, which a test replaces,
 * so nothing in the suite ever talks to GitHub. The create shape names the mirror in `--source`, so
 * no call here needs a working directory of its own.
 */
export function gh(
    args: string[],
    timeout: number = NETWORK_TIMEOUT_MS,
    signal?: AbortSignal
): Promise<Outcome> {
    return execute(GH, args, timeout, signal);
}

/**
 * One command, as a list. A failure says the program's own reason, as `classifyFailure`
 * (server/core/git/parse.ts) reads it from the error stream or the output stream; a command that
 * gave none is answered with its code and the program that ran. What a command that crosses to a
 * remote answers holds no secret of an address, as no reason does.
 */
function execute(
    command: string,
    argv: string[],
    timeout: number,
    signal?: AbortSignal,
    extra: Run = {}
): Promise<Outcome> {
    return new Promise((settle) => {
        // A list, never a shell. A path, a branch name or a topic from the page is an argument and
        // can therefore never be read as syntax.
        const child = execFile(
            command,
            argv,
            {
                encoding: 'utf8',
                timeout,
                maxBuffer: Number.POSITIVE_INFINITY,
                ...(extra.env === undefined ? {} : { env: { ...process.env, ...extra.env } })
            },
            (error, stdout, stderr) => {
                const output = typeof stdout === 'string' ? stdout : '';
                const exit = error === null ? 0 : error.code;
                if (error !== null && typeof exit === 'number' && extra.okExit?.includes(exit)) {
                    settle({ ok: true, output, error: '', exit });
                    return;
                }
                if (error !== null) {
                    const said = classifyFailure(
                        ended(error),
                        stdout,
                        stderr,
                        { timeoutMs: timeout },
                        command
                    );
                    settle(
                        said.failure === undefined
                            ? failed(said.reason)
                            : { ...failed(said.reason), failure: said.failure }
                    );
                    return;
                }
                const said = extra.crosses === true ? withoutSecrets(output) : output;
                settle({ ok: true, output: said, error: '' });
            }
        );
        const ended = endWith(child, signal);
        if (extra.input !== undefined) {
            // A command that exits before it has read its input closes the pipe; what it said is
            // in its answer, so the closed pipe is not a second error.
            child.stdin?.on('error', () => undefined);
            child.stdin?.end(extra.input);
        }
    });
}

// ---------------------------------------------------------------- the git operations

/** Clone a deposit repo into the mirrors folder under `name`. `at.dir` is the mirrors folder. */
export function cloneInto(at: Where, url: string, name: string): Promise<Outcome> {
    return run(at, ['clone', '--', url, name], NETWORK_TIMEOUT_MS);
}

/** Make an empty mirror. `setHeadMain` follows it, so both paths publish `main`. */
export function initMirror(at: Where): Promise<Outcome> {
    return run(at, ['init', '-q']);
}

/**
 * The one `symbolic-ref` call site: pointing HEAD at `main` in a new mirror, and reading the branch
 * name back in a mirror that has no commit yet, which `rev-parse` cannot answer.
 */
export function symbolicRef(at: Where, args: string[]): Promise<Outcome> {
    return run(at, ['symbolic-ref', ...args]);
}

/** Point HEAD at `main` in a mirror with no commits yet. */
export function setHeadMain(at: Where): Promise<Outcome> {
    return symbolicRef(at, ['HEAD', 'refs/heads/main']);
}

/**
 * The paths the mirror's index tracks, each ended by a NUL as git holds it, so a path with a
 * character git would otherwise quote is read as it is (deposit-tree.ts's `pathsOf`).
 */
export function lsFiles(at: Where): Promise<Outcome> {
    return run(at, ['ls-files', '-z']);
}

/**
 * What changed against the mirror's last commit, in git's own letters, every untracked file on its
 * own line as the other status readers list them and a rename as a removal and an addition, so
 * each path an index action names is one record, each record handed to `visit` as git writes it
 * (core/git/records.ts), with no limit on the output; `visit` answers false to end git once it has
 * its answer. The outcome carries no output, since what the read found is what `visit` kept. A
 * runner `Where` carries in place of git answers the whole output, which is read the same way.
 */
export async function statusIn(at: Where, visit: RecordVisit): Promise<Outcome> {
    const args = ['status', '--porcelain=v1', '-z', '--untracked-files=all', '--no-renames'];
    if (!underMirrors(at.dir, at.mirrors)) {
        return failed(words(at.text, 'server.deposit.not_a_mirror'));
    }
    // Without optional locks, since a status read otherwise rewrites the mirror's own index
    // whenever a file's time changed and its content did not.
    const read = ['-C', at.dir, '--no-optional-locks', ...args];
    if (at.git !== undefined) {
        const done = await at.git(read, TIMEOUT_MS, at.signal);
        if (done.ok) visitText(done.output, visit);
        return { ...done, output: '' };
    }
    const child = spawn(GIT, [...at.credentials.args(), ...read], {
        stdio: ['ignore', 'pipe', 'pipe']
    });
    const { error, stderr } = await readRecords(
        child,
        { timeout: TIMEOUT_MS, signal: at.signal },
        visit
    );
    if (error === null) return { ok: true, output: '', error: '' };
    const said = classifyFailure(error, '', stderr, { timeoutMs: TIMEOUT_MS }, GIT);
    return said.failure === undefined
        ? failed(said.reason)
        : { ...failed(said.reason), failure: said.failure };
}

/**
 * Commit what is staged with `message`, which goes through a file rather than an argument, as
 * git-write.ts's commit does. With `amend` the commit replaces the one at HEAD, keeping its
 * message when `message` is empty (`--amend --no-edit`). The mirror's commit hooks run, so it has
 * no time limit.
 */
export async function commitMessage(at: Where, message: string, amend = false): Promise<Outcome> {
    if (amend && message.trim() === '') {
        return run(at, ['commit', '--amend', '--no-edit'], NO_TIME_LIMIT);
    }
    const dir = mkdtempSync(join(tmpdir(), 'oculus-deposit-'));
    const file = join(dir, 'message.txt');
    try {
        writeFileSync(file, message.endsWith('\n') ? message : `${message}\n`, 'utf8');
        const again = amend ? ['--amend'] : [];
        return await run(at, ['commit', ...again, '-F', file], NO_TIME_LIMIT);
    } finally {
        rmSync(dir, { recursive: true, force: true });
    }
}

/** The one `remote` call site: reading origin's URL and adding it. */
export function remoteCmd(at: Where, args: string[]): Promise<Outcome> {
    return run(at, ['remote', ...args]);
}

/** The one `rev-parse` call site: refs, hashes, the current branch and its upstream. */
export function revParse(at: Where, args: string[]): Promise<Outcome> {
    return run(at, ['rev-parse', ...args]);
}

/**
 * The one `fetch` call site: the remote's branches into the mirror's remote-tracking refs. Nothing
 * of the checkout or the current branch moves. `env` is the environment an unattended fetch adds.
 */
export function fetchCmd(
    at: Where,
    args: string[],
    env?: Record<string, string>
): Promise<Outcome> {
    return run(at, ['fetch', ...args], NETWORK_TIMEOUT_MS, { env, crosses: true });
}

/**
 * The one `diff` call site: the paths two commits or two trees differ in, and the text of what the
 * index holds against HEAD or against a tree, which Suggest describes.
 */
export function diffCmd(at: Where, args: string[]): Promise<Outcome> {
    return run(at, ['diff', ...args]);
}

/** The one `show` call site: the text of a file in a commit. */
export function showCmd(at: Where, args: string[]): Promise<Outcome> {
    return run(at, ['show', ...args]);
}

/**
 * The remote of a mirror a branch is published to and its tags go to, whatever other remotes the
 * mirror has. The `mirrors` channel names it to the page (root/watch/repos/mirrors.ts).
 */
export const MIRROR_REMOTE = 'origin';

/**
 * The one `push` call site: the mirror's current branch to its upstream, or, for a branch named in
 * `branch` that has none yet, to `origin` with the upstream set (`-u`). It is given no
 * option that forces it, and what the configuration of its remote forces is git's to apply. The
 * mirror's pre-push hook runs, so it has no time limit.
 */
export function push(at: Where, branch: string | null): Promise<Outcome> {
    const args = branch === null ? [] : ['-u', MIRROR_REMOTE, branch];
    return run(at, ['push', ...args], NO_TIME_LIMIT, { crosses: true });
}

/**
 * Every tag of the mirror to `origin`, git's own `push --tags`. Nothing is forced and nothing but
 * the tags goes, whatever `mirror` says of the remote (core/git/remotes/pushes.ts
 * `noMirrors`).
 */
export function pushTagsCmd(at: Where): Promise<Outcome> {
    return run(at, ['push', '--tags', MIRROR_REMOTE], NO_TIME_LIMIT, {
        crosses: true,
        env: noMirrors([MIRROR_REMOTE])
    });
}

// ---------------------------------------------------------------- the index actions

/** Every path an index action names is a literal path, never a pattern. */
const LITERAL = { GIT_LITERAL_PATHSPECS: '1' };

/** Every entry of the tree `tree`, `<mode> <type> <object> <size>\t<path>`, each ended by a NUL. */
export function lsTree(at: Where, tree: string): Promise<Outcome> {
    return run(at, ['ls-tree', '-r', '-l', '-z', '--full-tree', tree]);
}

/** Every entry of the mirror's index, `<mode> <object> <stage>\t<path>`, each ended by a NUL. */
export function lsStaged(at: Where): Promise<Outcome> {
    return run(at, ['ls-files', '-s', '-z']);
}

/**
 * Entries put into the mirror's index as `update-index --index-info` reads them, each ended by a
 * NUL: `<mode> <object>\t<path>`, a mode of 0 taking the path out.
 */
export function indexInfo(at: Where, entries: string): Promise<Outcome> {
    return run(at, ['update-index', '-z', '--index-info'], TIMEOUT_MS, { input: entries });
}

/**
 * The index's version of `paths` written into the mirror's checkout, or under the folder `prefix`
 * (ending in a separator) when one is given, folders made as they are needed.
 */
export function checkoutIndex(
    at: Where,
    paths: readonly string[],
    prefix?: string
): Promise<Outcome> {
    const args = ['checkout-index', '-f', '-z', '--stdin'];
    if (prefix !== undefined) args.push(`--prefix=${prefix}`);
    return run(at, args, TIMEOUT_MS, { input: nulInput(paths), env: LITERAL });
}

/**
 * Every file of the tree `tree` written under the folder `prefix` (ending in a separator), through
 * the index file `index` outside the mirror (`read-tree`, then `checkout-index -a`), so the
 * mirror's own index and checkout are never touched: the copy of the deposit's last pushed commit
 * the Zenodo actions upload (zenodo/zenodo-copy.ts).
 */
export async function treeOut(
    at: Where,
    tree: string,
    index: string,
    prefix: string
): Promise<Outcome> {
    const env = { GIT_INDEX_FILE: index };
    const read = await run(at, ['read-tree', tree], TIMEOUT_MS, { env });
    if (!read.ok) return read;
    return run(at, ['checkout-index', '-a', '-f', `--prefix=${prefix}`], HASH_TIMEOUT_MS, { env });
}

/** The one `restore` call site: Unstage, `args` ending before the paths. */
export function restoreCmd(at: Where, args: string[], paths: readonly string[]): Promise<Outcome> {
    return run(at, ['restore', ...args, '--', ...paths], TIMEOUT_MS, { env: LITERAL });
}

/** The one `rm` call site: Unstage on a mirror with no commit, which takes paths from the index. */
export function rmCmd(at: Where, paths: readonly string[]): Promise<Outcome> {
    return run(at, ['rm', '-q', '--cached', '--', ...paths], TIMEOUT_MS, { env: LITERAL });
}

// ---------------------------------------------------------------- the freshness reads

/** Paths as one `-z --stdin` input reads them, each ended by a NUL. */
function nulInput(paths: readonly string[]): string {
    return paths.map((one) => `${one}\0`).join('');
}

/**
 * The one `check-ignore` call site: which of `paths`, relative to the folder of names `names`,
 * git's ignore rules exclude, with the folder as the mirror's work tree, so the rules are the
 * folder's own `.gitignore` files, the mirror's `info/exclude` and the configured excludes file,
 * as `add -A` in the mirror reads them. The answer lists the excluded paths, each ended by a NUL;
 * git's status 1, nothing excluded, answers an empty list.
 */
export function ignoredNames(at: Where, names: string, paths: readonly string[]): Promise<Outcome> {
    const args = ['check-ignore', '--no-index', '-z', '--stdin'];
    return overWorkTree(at, names, args, TIMEOUT_MS, { input: nulInput(paths), okExit: [1] });
}

/**
 * The files of the folder of names `names` `add -A` in the mirror would leave staged: every path
 * the mirror's index tracks, whether or not the folder holds it, and every other file of the folder
 * the ignore rules leave in, each ended by a NUL.
 */
export function stagedNames(at: Where, names: string): Promise<Outcome> {
    const args = ['ls-files', '-z', '--cached', '--others', '--exclude-standard'];
    return overWorkTree(at, names, args, TIMEOUT_MS);
}

/**
 * The one place a project's code folder is a work tree: the files `paths` of `code` read into the
 * mirror's objects and listed in the index file `index`, with their modes and links, as `add`
 * stages them. The code folder and the mirror's own index and checkout are only read.
 */
export function hashCodeFiles(
    at: Where,
    code: string,
    index: string,
    paths: readonly string[]
): Promise<Outcome> {
    const args = ['update-index', '--add', '-z', '--stdin'];
    const extra = { env: { GIT_INDEX_FILE: index }, input: nulInput(paths) };
    return overWorkTree(at, code, args, HASH_TIMEOUT_MS, extra);
}

/** The one `hash-object` call site: `text` written into the mirror's objects as a blob. */
export function hashText(at: Where, text: string): Promise<Outcome> {
    return run(at, ['hash-object', '-w', '--stdin'], TIMEOUT_MS, { input: text });
}

/** The blob `sha` listed in the index file `index` at `path`, as a plain file. */
export function indexBlob(at: Where, index: string, sha: string, path: string): Promise<Outcome> {
    const args = ['update-index', '--add', '--cacheinfo', `100644,${sha},${path}`];
    return run(at, args, TIMEOUT_MS, { env: { GIT_INDEX_FILE: index } });
}

/** The one `write-tree` call site: the tree of the index file `index`, in the mirror's objects. */
export function writeTree(at: Where, index: string): Promise<Outcome> {
    return run(at, ['write-tree'], TIMEOUT_MS, { env: { GIT_INDEX_FILE: index } });
}

/**
 * The one `merge-base` call site: whether `of` reaches `commit`, git's status 0 for yes and 1 for
 * no, which the answer carries as `exit`.
 */
export function isAncestor(at: Where, commit: string, of: string): Promise<Outcome> {
    return run(at, ['merge-base', '--is-ancestor', commit, of], TIMEOUT_MS, { okExit: [1] });
}

/** The one `rev-list` call site: how many commits a range holds. */
export function countCommits(at: Where, range: string): Promise<Outcome> {
    return run(at, ['rev-list', '--count', range]);
}

/**
 * The one `cat-file` call site: the type of each object of `hashes`, one `<hash> <type> <size>`
 * line each.
 */
export function objectTypes(at: Where, hashes: readonly string[]): Promise<Outcome> {
    const input = hashes.map((one) => `${one}\n`).join('');
    return run(at, ['cat-file', '--batch-check'], TIMEOUT_MS, { input });
}

/** The one `config` call site: a key of the mirror's configuration, the empty text for none. */
export function configValue(at: Where, key: string): Promise<Outcome> {
    return run(at, ['config', '--get', '--default=', key]);
}

// ---------------------------------------------------------------- the `gh` shapes

/** `gh repo view <name> --json url`: whether the repo exists, and where it is. */
export function viewArgs(name: string): string[] {
    return ['repo', 'view', name, '--json', 'url'];
}

/** `gh repo create <name> --public|--private --source <mirror> --remote origin --push`. */
export function createArgs(name: string, visibility: string, mirror: string): string[] {
    return [
        'repo',
        'create',
        name,
        visibility === 'private' ? '--private' : '--public',
        '--source',
        mirror,
        '--remote',
        'origin',
        '--push'
    ];
}

/** `gh repo edit <owner/repo> --description ... --homepage ... --add-topic ...`, topics added. */
export function editArgs(
    slug: string,
    about: { description?: string; homepage?: string; topics?: string[] }
): string[] {
    const args: string[] = [];
    if (about.description !== undefined && about.description !== '') {
        args.push('--description', about.description);
    }
    if (about.homepage !== undefined && about.homepage !== '') {
        args.push('--homepage', about.homepage);
    }
    for (const topic of about.topics ?? []) {
        if (topic !== '') args.push('--add-topic', topic);
    }
    return args.length === 0 ? [] : ['repo', 'edit', slug, ...args];
}

/** The host a remote is on GitHub at. */
const GITHUB = 'github.com';

/**
 * A remote's address as a web address: an `https://` or `http://` address without its user part,
 * its query and a trailing `.git`, `git@<host>:<path>.git` and
 * `ssh://git@<host>[:<port>]/<path>.git` as `https://<host>/<path>`, the port dropped, and any
 * other form (a folder, a `file://` address) as it is copied. The parts are read by
 * data/places/git-address.ts, so no password or token is in the answer.
 */
export function webAddress(address: string): string {
    const trimmed = address.trim();
    const parts = parsed(trimmed);
    if (parts.helper === '' && parts.form === 'web') return withoutGit(copied(trimmed));
    const ssh = parts.form === 'scp' || parts.form === 'ssh';
    if (parts.helper !== '' || !ssh || parts.user !== 'git') return copied(trimmed);
    const path = parts.form === 'ssh' ? parts.path.slice(1) : parts.path;
    return path === '' ? copied(trimmed) : `https://${parts.host}/${withoutGit(path)}`;
}

/** Whether a web address (`webAddress`) has the host github.com. */
export function onGithub(web: string): boolean {
    try {
        return new URL(web).hostname.toLowerCase() === GITHUB;
    } catch {
        return false;
    }
}

/**
 * OWNER/REPO out of a repo URL. `gh repo edit` rejects a bare name, so the URL is reduced to one.
 */
export function slugOf(url: string): string {
    const bare = url.replace(/\/+$/, '').replace(/\.git$/, '');
    const at = bare.indexOf('github.com/');
    return at === -1 ? bare : bare.slice(at + 'github.com/'.length);
}

/** What `gh repo view --json url` says, as text. */
const repoViewShape = z.object({ url: z.string().catch('') });

/** The `url` of `gh repo view --json url`, or the empty string. */
export function urlOf(output: string): string {
    try {
        const view = repoViewShape.safeParse(JSON.parse(output));
        if (view.success) return view.data.url;
    } catch {
        // Output that is not JSON has no view in it.
    }
    return '';
}
