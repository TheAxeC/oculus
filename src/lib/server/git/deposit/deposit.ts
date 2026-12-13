// Layer 2, server. The deposit over one project, as the decision on git writes and the deposit
// describes it: a project's code folder (the hub's `code_dir`) is ordinary tracked content of the
// hub and never carries a `.git` of its own, and the deposit is a mirror clone per deposit repo
// under the machine-local state folder. The Deposits view stages chosen files of the code folder
// into the mirror's index, commits the index as staged and takes files of the index back into the
// code folder (index/); this module lists the deposits, makes a mirror, pushes it, takes the
// Snapshot, fetches it, and answers a mirror's state.
//
// `adopt` makes the mirror: a clone when the repository already exists, which is how a project that
// is also a public repository keeps its history, else an empty repository on `main`; a mirror
// folder that holds files and no `.git` is refused, so nothing is cloned over them. `push` sends it
// and writes the manifest back. `snapshot` is one orphan commit of the tree the code folder ships,
// replacing the remote's `main`, after which the history that was there is gone.
//
// What ships is the code folder minus `__pycache__`, `*.pyc` and `.git`, with the mirror's
// `.gitignore` written from the patterns of the code folder's `.gitignore` and `.depositignore`;
// the hub's `deposit.default_ignore` is added when there is no `.depositignore` (deposit-tree.ts,
// which the Zenodo review copy is staged by too). The hub keeps tracking in full what those
// patterns leave out, which is why the exclusion is a file of its own rather than the hub's
// `.gitignore`.
//
// Every command runs through deposit-git.ts, which refuses any directory outside the mirrors
// folder. Every operation that writes is reached only from deposit-routes.ts, itself reached only
// from POST /api/deposit with the write token; the Zenodo actions (zenodo/zenodo.ts) read a
// project's deposit through `depositFor`, and the deposit check and the reproduction check
// (compare/checks.ts), which a timer and the server's start run too, read every project's deposit
// through `everyDeposit` and call no operation of this module. `push` writes the GitHub keys of
// `code_availability` (`status`, `url`, `date`) field by field and no other, so the Zenodo keys
// stand as the Zenodo actions wrote them; `status` is the one word of the hub's `deposit_statuses`
// whose `push` names the repository's visibility, and with no such word, or two, Push writes `url`
// and `date` alone.

import { existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { manifestDir } from '../../../data/sources/manifests.ts';
import { projectDocList } from '../../../data/sources/config/settings/hub-rows.ts';
import type {
    DepositRow,
    MirrorState,
    PortfolioConfig,
    RawManifest
} from '../../../data/model/index.ts';
import { hubManifests } from '../../files/roots.ts';
import { isMap } from '../../../data/helpers/guards.ts';
import type { OpsDeps, OpsTarget } from '../../files/fs/ops.ts';
import { z } from 'zod';
import {
    NETWORK_TIMEOUT_MS,
    branchCmd,
    cloneInto,
    commitMessage,
    createArgs,
    defaultBranchArgs,
    defaultMirrorsDir,
    editArgs,
    forcePushSnapshot,
    gh,
    initMirror,
    isAncestor,
    lsTree,
    push as pushCurrent,
    remoteCmd,
    revParse,
    setHeadMain,
    slugOf,
    switchCmd,
    symbolicRef,
    viewArgs,
    type GhRun,
    type GitRunner,
    type Outcome,
    type Where,
    defaultBranchOf,
    urlOf
} from './deposit-git.ts';
import type { GitCredentials } from '../../core/git/credentials.ts';
import { scan } from './deposit-scan.ts';
import { stageTree } from './deposit-tree.ts';
import { codeTree } from './compare/code-tree.ts';
import { UNCOMPARED, upstreamOf, compareWithMain, fetchOrigin } from './compare/deposit-compare.ts';
import { target, writeManifest, type Carried, type WriteTarget } from '../../edit/writes.ts';
import { routed, type Routed } from '../../edit/writes/hubs.ts';
import type { Account } from '../../core/reader/request.ts';
import { addressOfId, hubId } from '../../../data/helpers/hub-names.ts';
import { DEPOSIT_STATUSES, hasDeposit } from '../../../data/shapes/project-facts.ts';
import { oneWordValued } from '../../../data/shapes/vocab-keys.ts';
import { words } from '../../core/words.ts';

/**
 * GitHub refuses a repository description over this, so it is cut rather than sent and rejected.
 */
const DESCRIPTION_MAX = 350;

/** The branch the snapshot's orphan commit is made on, deleted again as soon as it is pushed. */
const ORPHAN = 'oculus-snapshot';

/** The branch a deposit publishes on, and what the repository's default branch is made to be. */
const MAIN = 'main';

/** The answer's shape, declared once for the server and the page (data/model). */
export type { MirrorState };

export type DepositOptions = {
    /**
     * The mirrors folder; `~/.oculus/deposits` when absent. Every test passes one under mkdtemp.
     */
    mirrors?: string;
    /**
     * Where the project is read and written; made from `engine`, `config` and `carried` when
     * absent.
     */
    into?: WriteTarget;
    /** The engine directory the target is made from when the caller names none of its own. */
    engine?: string;
    /** The request's merged configuration, read beside `engine` when the caller names no target. */
    config?: Record<string, unknown>;
    /** The open workspace and the machine's values, read beside `engine` and `config`. */
    carried?: Carried;
    /** How `gh` is run; the real one when absent. */
    gh?: GhRun;
    /** How git is run; the real one when absent. A test fails one command through it. */
    git?: GitRunner;
    /** The server context's git credentials, which the real git is given. */
    credentials: GitCredentials;
    /** The signal that ends the commands of this run when Cancel aborts it. */
    signal?: AbortSignal;
    /** How the Zenodo actions send their requests; the real fetch when absent. A test fakes it. */
    fetch?: typeof fetch;
    /**
     * The machine's `downloads` rows, the primary hub's `.oculus/local.yml`, which the Zenodo
     * actions read their token from; none when absent.
     */
    downloads?: () => readonly Account[];
    /**
     * The Files view's writer over the served roots, which Take into code folder writes the code
     * folder through (index/take.ts); Take is refused when absent.
     */
    ops?: () => OpsTarget;
    /** The Trash Take and Discard move a file to; the real one when absent. A test spies on it. */
    trash?: OpsDeps['trash'];
};

/** What names the hubs a deposit reads, which is all the list of project ids needs. */
type DepositHubs = Pick<DepositOptions, 'into' | 'engine' | 'config' | 'carried'>;

/** The repository's GitHub About, as the manifest configures it. */
type About = { description?: string; homepage?: string; topics?: string[] };

/**
 * One project's deposit: where its code is, what its repo is called, where its mirror is, the
 * manifest as read, the hub it is written in, and how a command is pointed at another folder.
 */
export type Deposit = {
    id: string;
    repo: string;
    /** The manifest's `code_availability.url`, or the empty string: where a made deposit lives. */
    url: string;
    /** The project's code folder, the hub's `code_dir` under the project folder. */
    code: string;
    /** The hub's `deposit.default_ignore`, added when the code folder has no `.depositignore`. */
    ignored: readonly string[];
    /**
     * The README the deposit must ship, against the code folder: the first `.md` document of the
     * hub's `project_docs` inside the code folder, or null when it names none.
     */
    readme: string | null;
    at: Where;
    about: About;
    visibility: string;
    manifest: RawManifest;
    /** The target of the project's own hub and its key inside that hub. */
    home: Routed;
    /** Where a command runs in `dir` under the folder `mirrors`, with this run's git and signal. */
    where: (dir: string, mirrors: string) => Where;
};

/**
 * The README a deposit of the code folder `folder` must ship, against that folder: the first
 * Markdown document of `docs` (the hub's `project_docs`) inside it, or null for none.
 */
function readmeIn(docs: readonly { name: string }[], folder: string): string | null {
    const under = `${folder}/`;
    const found = docs.find(
        (doc) => doc.name.startsWith(under) && doc.name.toLowerCase().endsWith('.md')
    );
    return found === undefined ? null : found.name.slice(under.length);
}

/** A refused or failed action, said by `error`; the Zenodo actions answer through it too. */
export function failed(error: string): Outcome {
    return { ok: false, output: '', error };
}

/** An action that went through, said by `output`. */
export function done(output: string): Outcome {
    return { ok: true, output, error: '' };
}

/**
 * Where the deposit reads and writes: the target the caller named, or the one the engine directory
 * it named says. A caller that gives neither is the endpoint without its server settings, which is
 * a fault in the wiring rather than in a request, so it is said as one.
 */
function hubTarget(options: DepositHubs): WriteTarget {
    if (options.into !== undefined) return options.into;
    if (
        options.engine === undefined ||
        options.config === undefined ||
        options.carried === undefined
    ) {
        throw new Error(
            'a deposit needs either a write target or the engine directory, its configuration and the open workspace'
        );
    }
    return target(options.engine, options.config, options.carried);
}

function settings(
    options: DepositOptions,
    text?: Record<string, string>
): {
    mirrors: string;
    into: WriteTarget;
    run: GhRun;
    where: (dir: string, mirrors: string) => Where;
} {
    const { git: runner, signal } = options;
    const ghRun = options.gh ?? gh;
    const into = hubTarget(options);
    return {
        mirrors: options.mirrors ?? defaultMirrorsDir(),
        into,
        run: (args, timeout) => ghRun(args, timeout, signal),
        where: (dir, mirrors) => ({
            dir,
            mirrors,
            text: text ?? into.config.text,
            credentials: options.credentials,
            ...(runner === undefined ? {} : { git: runner }),
            ...(signal === undefined ? {} : { signal })
        })
    };
}

/** A manifest or `gh` text field; anything that is not a string reads as the empty string. */
const textFieldShape = z.string().catch('');

/**
 * The manifest's `code_availability` block as the deposit reads it: each text field as text, the
 * topics as the strings their items print as, and a block that is no map as a block with none of
 * them.
 */
const codeFieldsShape = z.object({
    url: textFieldShape,
    repo: textFieldShape,
    description: textFieldShape,
    homepage: textFieldShape,
    visibility: textFieldShape,
    topics: z
        .array(z.unknown())
        .transform((items) => items.map((one) => String(one)))
        .catch(() => [])
});

/** The deposit of one project, or null when the hub holds no project with that id. */
export function depositFor(
    id: string,
    options: DepositOptions,
    text?: Record<string, string>
): Deposit | null {
    const held = settings(options, text);
    const home = routed(held.into, id, null);
    if (home === null) return null;
    const manifest = hubManifests(home.into.hub, home.into.config).find(
        (one) => one.id === home.id
    );
    return manifest === undefined ? null : depositOf(id, home, manifest, held);
}

/**
 * The deposit of every project the hubs hold, each hub's manifests read once, in the order
 * `projectIds` lists them.
 */
export function everyDeposit(options: DepositOptions, text?: Record<string, string>): Deposit[] {
    const held = settings(options, text);
    return hubsOf(held.into).flatMap(({ key, hub, config }) =>
        hubManifests(hub, config).flatMap((manifest) => {
            const id = hubId(key, manifest.id);
            const home = routed(held.into, id, null);
            return home === null ? [] : [depositOf(id, home, manifest, held)];
        })
    );
}

/**
 * The rows of the Deposits view: every project that has a deposit (a mirror made, or what
 * `hasDeposit` reads), the primary hub's first, then the other hubs' in the workspace's order.
 */
export function depositRows(options: DepositOptions): DepositRow[] {
    return everyDeposit(options).flatMap((deposit) => {
        const folder = existsSync(deposit.code);
        const mirror = made(deposit.at);
        if (!mirror && !hasDeposit(folder, deposit.manifest.code_availability)) return [];
        const { hub } = addressOfId(deposit.id);
        const { id, repo, code } = deposit;
        return [{ id, hub, repo, mirror: deposit.at.dir, made: mirror, folder, code }];
    });
}

/** The deposit of the project `id`, read from its manifest in the hub `home` names. */
function depositOf(
    id: string,
    home: Routed,
    manifest: RawManifest,
    { mirrors, where }: Pick<ReturnType<typeof settings>, 'mirrors' | 'where'>
): Deposit {
    const { into: at, id: inner } = home;
    const block = codeFieldsShape.safeParse(manifest.code_availability);
    const code = block.success ? block.data : codeFieldsShape.parse({});
    // The repository's name: `repo` when the manifest sets it, else the last segment of the url of
    // a deposit already made (the thirteen deposited manuscripts name theirs that way alone), else
    // the project id. Without the url fallback, adopt would start an empty mirror beside a
    // repository that exists and push would create a second one.
    const url = code.url;
    const named = code.repo;
    const repo = named !== '' ? named : url !== '' ? nameOf(url) : inner;
    const description = code.description;
    const folder = at.config.layout.codeDir;
    return {
        id,
        repo,
        url,
        code: join(manifestDir(at.hub, manifest), folder),
        ignored: at.config.layout.depositIgnored,
        readme: readmeIn(projectDocList(at.config.merged), folder),
        at: where(join(mirrors, repo), mirrors),
        about: {
            description:
                description.length > DESCRIPTION_MAX
                    ? `${description.slice(0, DESCRIPTION_MAX - 3).trimEnd()}...`
                    : description,
            homepage: code.homepage,
            topics: code.topics
        },
        visibility: code.visibility === 'private' ? 'private' : 'public',
        manifest,
        home,
        where
    };
}

/** The hubs a target holds, the primary first, each with its name, its folder and its settings. */
function hubsOf(into: WriteTarget): { key: string; hub: string; config: PortfolioConfig }[] {
    return [
        ...(into.primary === null || into.hub === null
            ? []
            : [{ key: into.primary, hub: into.hub, config: into.config }]),
        ...(into.hubs ?? [])
    ];
}

/**
 * The name, the folder and the merged configuration of every hub the deposits read, the primary
 * first.
 */
export function depositHubs(
    options: DepositHubs
): { key: string; hub: string; merged: Record<string, unknown> }[] {
    return hubsOf(hubTarget(options)).map(({ key, hub, config }) => ({
        key,
        hub,
        merged: config.merged
    }));
}

/** Every project id the hubs hold, each `<hub>:<key>`. */
export function projectIds(options: DepositHubs): string[] {
    return hubsOf(hubTarget(options)).flatMap(({ key, hub, config }) =>
        hubManifests(hub, config).map((one) => hubId(key, one.id))
    );
}

/** Where the mirror of one project is, or the empty string when the hub holds no such project. */
export function mirrorOf(id: string, options: DepositOptions): string {
    return depositFor(id, options)?.at.dir ?? '';
}

/** Whether a mirror has been made yet. A folder without a `.git` is not one. */
export function made(at: Where): boolean {
    return existsSync(join(at.dir, '.git'));
}

/** Whether a folder is there and holds anything. */
function holdsFiles(dir: string): boolean {
    try {
        return readdirSync(dir).length > 0;
    } catch {
        return false;
    }
}

/**
 * Make the mirror. A repository `gh` already knows is cloned, so its history is kept; anything else
 * is an empty repository on `main` with no remote, which `push` turns into a GitHub repository. A
 * mirror folder that holds files and no `.git` is refused before anything runs.
 */
export async function adopt(
    id: string,
    text: Record<string, string>,
    options: DepositOptions
): Promise<Outcome> {
    const { mirrors, run, where } = settings(options, text);
    const deposit = depositFor(id, options, text);
    if (deposit === null) return failed(words(text, 'server.deposit.no_project', id));
    if (made(deposit.at)) return done(words(text, 'server.deposit.mirror_present'));
    if (holdsFiles(deposit.at.dir)) {
        return failed(words(text, 'server.deposit.folder_not_mirror', deposit.at.dir));
    }
    mkdirSync(mirrors, { recursive: true });

    // A manifest that already names where its deposit lives is cloned from there; only a project
    // with no url yet asks `gh` whether a repository of its name exists.
    let url = deposit.url;
    if (url === '') {
        const view = await run(viewArgs(deposit.repo), NETWORK_TIMEOUT_MS);
        url = view.ok ? urlOf(view.output) : '';
    }
    if (url !== '') {
        // The folder is empty or absent here, so the clone makes it afresh.
        rmSync(deposit.at.dir, { recursive: true, force: true });
        const cloned = await cloneInto(where(mirrors, mirrors), url, deposit.repo);
        return cloned.ok ? done(words(text, 'server.deposit.cloned', url)) : cloned;
    }

    mkdirSync(deposit.at.dir, { recursive: true });
    const started = await initMirror(deposit.at);
    if (!started.ok) return started;
    const head = await setHeadMain(deposit.at);
    return head.ok ? done(words(text, 'server.deposit.mirror_made', MAIN)) : head;
}

/**
 * Send the mirror. A mirror with no remote becomes a GitHub repository through `gh repo create`;
 * one with a remote is pushed. Then the About is set from the manifest, and the manifest's
 * `code_availability` is written back through the one manifest writer.
 */
export async function push(
    id: string,
    text: Record<string, string>,
    options: DepositOptions
): Promise<Outcome> {
    const { into, run } = settings(options, text);
    const deposit = depositFor(id, options, text);
    if (deposit === null) return failed(words(text, 'server.deposit.no_project', id));
    if (!made(deposit.at)) return failed(words(text, 'server.deposit.no_mirror'));

    const remote = await remoteUrl(deposit.at);
    const sent =
        remote === ''
            ? await run(
                  createArgs(deposit.repo, deposit.visibility, deposit.at.dir),
                  NETWORK_TIMEOUT_MS
              )
            : await pushCurrent(deposit.at);
    if (!sent.ok) return sent;

    const view = await run(viewArgs(deposit.repo), NETWORK_TIMEOUT_MS);
    const url = (view.ok ? urlOf(view.output) : '') || remote;
    const about = editArgs(slugOf(url), deposit.about);
    if (about.length > 0) {
        const edited = await run(about, NETWORK_TIMEOUT_MS);
        if (!edited.ok) return edited;
    }

    const home = routed(into, id, null);
    if (home === null) return failed(words(text, 'server.deposit.no_project', id));
    const { into: at, id: inner } = home;
    // The status is the one word of the hub's `deposit_statuses` whose `push` is the repository's
    // visibility; with none, or two (a finding of the vocabulary), no status is written.
    const status = oneWordValued(at.config.merged, DEPOSIT_STATUSES, 'push', deposit.visibility);
    const outcome = writeManifest(at.hub, at.config, inner, {
        ...(status === undefined ? {} : { 'code_availability.status': status }),
        'code_availability.url': url,
        'code_availability.date': today()
    });
    if (!outcome.found) return failed(words(text, 'server.deposit.no_project', id));
    if (outcome.refused.length > 0) {
        return failed(words(text, 'server.deposit.manifest_refused', outcome.refused[0].field));
    }
    return done(url);
}

/**
 * The scan's findings over the tree the code folder ships, read before the snapshot touches the
 * mirror, with each file's size in that tree; or the failure that kept the tree from being read.
 */
async function treeFindings(deposit: Deposit): Promise<Outcome & { found: number }> {
    const computed = await codeTree(deposit.code, deposit.ignored, deposit.at);
    if (!computed.ok) return { ...failed(computed.error), found: 0 };
    const listed = await lsTree(deposit.at, computed.tree);
    if (!listed.ok) return { ...listed, found: 0 };
    const files = listed.output
        .split('\0')
        .filter((one) => one.includes('\t'))
        .map((one) => {
            const tab = one.indexOf('\t');
            const size = one.slice(0, tab).split(/\s+/)[3];
            return { path: one.slice(tab + 1), bytes: Number(size) || 0 };
        });
    const paths = files.map((one) => one.path);
    return { ...done(''), found: scan(files, paths, deposit.readme).length };
}

/**
 * The snapshot: one orphan commit of the tree the code folder ships, replacing the remote's
 * `main`. The history the remote had is gone afterwards, which is what the page's confirm says
 * before it is pressed. The scan reads that tree first, and a finding refuses the snapshot before
 * the mirror is touched.
 */
export async function snapshot(
    id: string,
    message: string,
    text: Record<string, string>,
    options: DepositOptions
): Promise<Outcome> {
    if (typeof message !== 'string' || message.trim() === '') {
        return failed(words(text, 'server.deposit.snapshot_needs_message'));
    }
    const deposit = depositFor(id, options, text);
    if (deposit === null) return failed(words(text, 'server.deposit.no_project', id));
    if (!made(deposit.at)) return failed(words(text, 'server.deposit.no_mirror'));
    if (!existsSync(deposit.code)) return failed(words(text, 'server.deposit.no_code'));
    if ((await remoteUrl(deposit.at)) === '') {
        return failed(words(text, 'server.deposit.no_remote'));
    }
    const scanned = await treeFindings(deposit);
    if (!scanned.ok) return scanned;
    if (scanned.found > 0) return failed(words(text, 'server.deposit.scan_found_push'));

    // A branch left behind by an interrupted snapshot would make the orphan switch fail, so it goes
    // first. It is the tool's own branch name and holds nothing that is not staged again below.
    await branchCmd(deposit.at, ['-D', ORPHAN]);
    const orphan = await switchCmd(deposit.at, ['--orphan', ORPHAN]);
    if (!orphan.ok) return orphan;
    // `switch --orphan` removes the tracked files, so the tree is written on the new branch.
    const staged = (await stageTree(deposit.code, deposit.ignored, deposit.at)).staged;
    if (!staged.ok) return staged;

    const written = await commitMessage(deposit.at, message);
    if (!written.ok) return written;
    const sent = await forcePushSnapshot(deposit.at);
    if (!sent.ok) return sent;

    const moved = await branchCmd(deposit.at, ['-f', MAIN, 'HEAD']);
    if (!moved.ok) return moved;
    const back = await switchCmd(deposit.at, [MAIN]);
    if (!back.ok) return back;
    await branchCmd(deposit.at, ['-D', ORPHAN]);
    const pointed = await pointDefaultAtMain(deposit, settings(options, text).run);
    return done(
        pointed
            ? words(text, 'server.deposit.one_commit')
            : words(text, 'server.deposit.one_commit_other_default', MAIN)
    );
}

/** Fetch `origin` into the mirror; the checkout and the current branch stay where they are. */
export async function fetchMirror(
    id: string,
    text: Record<string, string>,
    options: DepositOptions
): Promise<Outcome> {
    const deposit = depositFor(id, options, text);
    if (deposit === null) return failed(words(text, 'server.deposit.no_project', id));
    if (!made(deposit.at)) return failed(words(text, 'server.deposit.no_mirror'));
    if ((await remoteUrl(deposit.at)) === '')
        return failed(words(text, 'server.deposit.no_remote'));
    return fetchOrigin(deposit.at, text);
}

/** Where the mirror is and what state it is in, for the GET. */
export async function state(id: string, options: DepositOptions): Promise<MirrorState | null> {
    const deposit = depositFor(id, options);
    if (deposit === null) return null;
    if (!made(deposit.at)) {
        return {
            id,
            repo: deposit.repo,
            mirror: deposit.at.dir,
            exists: false,
            branch: '',
            remote: '',
            upstream: '',
            ahead: 0,
            main: UNCOMPARED,
            reproduced: false
        };
    }
    const upstream = await upstreamOf(deposit.at);
    return {
        id,
        repo: deposit.repo,
        mirror: deposit.at.dir,
        exists: true,
        branch: await currentBranch(deposit.at),
        remote: await remoteUrl(deposit.at),
        upstream: upstream.name,
        ahead: upstream.ahead,
        main: await compareWithMain(deposit.at),
        reproduced: await reachesReproduced(deposit.at, deposit.manifest)
    };
}

/** A commit hash as the manifest's `reproduced.commit` may write one, whole or abbreviated. */
const HASH = /^[0-9a-f]{4,40}$/i;

/** Whether `HEAD` of the mirror reaches the commit the manifest's `reproduced.commit` names. */
async function reachesReproduced(at: Where, manifest: RawManifest): Promise<boolean> {
    const block = manifest.reproduced;
    const commit = isMap(block) && typeof block.commit === 'string' ? block.commit.trim() : '';
    if (!HASH.test(commit)) return false;
    const reached = await isAncestor(at, commit, 'HEAD');
    return reached.ok && reached.exit !== 1;
}

// ---------------------------------------------------------------- small reads

async function currentBranch(at: Where): Promise<string> {
    const named = await revParse(at, ['--abbrev-ref', 'HEAD']);
    if (named.ok) return named.output.trim();
    // A mirror that has no commit yet has no HEAD for rev-parse to resolve; the ref it points at is
    // still the branch the first commit will be on, which is what the panel shows.
    const pointed = await symbolicRef(at, ['--short', 'HEAD']);
    return pointed.ok ? pointed.output.trim() : '';
}

async function remoteUrl(at: Where): Promise<string> {
    const named = await remoteCmd(at, ['get-url', 'origin']);
    return named.ok ? named.output.trim() : '';
}

/** The repository's name out of its url: the last segment, without a trailing `.git`. */
function nameOf(url: string): string {
    const slug = slugOf(url);
    const at = slug.lastIndexOf('/');
    return at === -1 ? slug : slug.slice(at + 1);
}

/**
 * Make `main` the repository's default branch when the snapshot has just replaced it and the
 * repository still publishes the branch it was cloned with. False when `gh` could not say what the
 * default is or could not change it, which leaves the push itself standing.
 */
async function pointDefaultAtMain(deposit: Deposit, run: GhRun): Promise<boolean> {
    const view = await run(viewArgs(deposit.repo), NETWORK_TIMEOUT_MS);
    if (!view.ok) return false;
    const now = defaultBranchOf(view.output);
    if (now === '' || now === MAIN) return true;
    const url = urlOf(view.output);
    if (url === '') return false;
    return (await run(defaultBranchArgs(slugOf(url), MAIN), NETWORK_TIMEOUT_MS)).ok;
}

/** Today's date as the manifest's dates are written, `YYYY-MM-DD` in UTC. */
export function today(): string {
    return new Date().toISOString().slice(0, 10);
}
