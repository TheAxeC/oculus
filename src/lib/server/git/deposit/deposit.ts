// Layer 2, server. The deposit over one project, as the decision on git writes and the deposit
// describes it: a project's code folder (its `paths.code_dir`, else the hub's `code_dir`,
// data/sources/documents/places.ts) is ordinary tracked content of the hub and never carries a
// `.git` of its own, and the deposit is a mirror clone per deposit repo under the machine-local
// state folder. The Deposits view stages chosen files of the code folder into the mirror's index,
// commits the index as staged and takes files of the index back into the code folder (index/); its
// remote actions are deposit-remote.ts's. This module lists the deposits and the rows of the view,
// makes a mirror, fetches it, and answers a mirror's state.
//
// `adopt` makes the mirror: a clone when the repository already exists, which is how a project that
// is also a public repository keeps its history, else an empty repository on `main`; a mirror
// folder that holds files and no `.git` is refused, so nothing is cloned over them. It writes
// nothing into the manifest.
//
// What ships is the code folder minus `__pycache__`, `*.pyc` and `.git`, with the mirror's
// `.gitignore` written from the patterns of the code folder's `.gitignore` and `.depositignore`;
// the hub's `deposit.default_ignore` is added when there is no `.depositignore` (deposit-tree.ts).
// The hub keeps tracking in full what those patterns leave out, which is why the exclusion is a
// file of its own rather than the hub's `.gitignore`.
//
// Every command runs through deposit-git.ts, which refuses any directory outside the mirrors
// folder. Every operation that writes is reached only from deposit-routes.ts, itself reached only
// from POST /api/deposit with the write token; the Zenodo actions (zenodo/zenodo.ts) read a
// project's deposit through `depositFor`, and the deposit checks (compare/checks.ts), which a timer
// and the server's start run too, read every project's deposit through `everyDeposit` and call no
// operation of this module that writes.

import { existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { copied, shown } from '../../../data/places/git-address.ts';
import { manifestDir } from '../../../data/sources/records/manifests.ts';
import {
    holdsCodeFolder,
    hubPlaces,
    projectPlaces
} from '../../../data/sources/documents/places.ts';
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
    cloneInto,
    defaultMirrorsDir,
    gh,
    initMirror,
    isAncestor,
    onGithub,
    remoteCmd,
    revParse,
    setHeadMain,
    slugOf,
    symbolicRef,
    urlOf,
    viewArgs,
    webAddress,
    type GhRun,
    type GitRunner,
    type Outcome,
    type Where
} from './deposit-git.ts';
import type { GitCredentials } from '../../core/git/credentials.ts';
import { fetchOrigin } from './compare/deposit-compare.ts';
import { target, type Carried, type WriteTarget } from '../../edit/writes.ts';
import { routed, type Routed } from '../../edit/writes/hubs.ts';
import type { Account } from '../../core/reader/request.ts';
import { addressOfId, hubId } from '../../../data/helpers/hub-names.ts';
import { hasDeposit } from '../../../data/shapes/project-facts.ts';
import { words } from '../../core/words.ts';

/**
 * GitHub refuses a repository description over this, so it is cut rather than sent and rejected.
 */
const DESCRIPTION_MAX = 350;

/** The branch an empty mirror starts on. */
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
     * The Files view's writer over the served roots, which Take into Code Folder writes the code
     * folder through (index/take.ts); Take is refused when absent.
     */
    ops?: () => OpsTarget;
    /** The Trash Take moves a file to; the real one when absent. A test spies on it. */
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
    /** The manifest's `title`, the empty text for none. */
    title: string;
    /** The manifest's `short`, the project's short name, the empty text for none. */
    short: string;
    /** The manifest's `code_availability.status` as written, the empty text for none. */
    status: string;
    /** The manifest's `code_availability.url`, or the empty string: where a made deposit lives. */
    url: string;
    /** The project's code folder: its `paths.code_dir`, else the hub's `code_dir`. */
    code: string;
    /** Whether the project folder holds its code folder, a link to a folder counting. */
    codeFolder: boolean;
    /** The hub's `deposit.default_ignore`, added when the code folder has no `.depositignore`. */
    ignored: readonly string[];
    at: Where;
    about: About;
    visibility: string;
    manifest: RawManifest;
    /** The target of the project's own hub and its key inside that hub. */
    home: Routed;
    /** Where a command runs in `dir` under the folder `mirrors`, with this run's git and signal. */
    where: (dir: string, mirrors: string) => Where;
};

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
    const into = hubTarget(options);
    return {
        mirrors: options.mirrors ?? defaultMirrorsDir(),
        into,
        run: ghRunner(options),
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

/** How `gh` runs for these options: their own `gh`, else the real one, with their signal. */
export function ghRunner(options: Pick<DepositOptions, 'gh' | 'signal'>): GhRun {
    const ghRun = options.gh ?? gh;
    return (args, timeout) => ghRun(args, timeout, options.signal);
}

/** A manifest or `gh` text field; anything that is not a string reads as the empty string. */
const textFieldShape = z.string().catch('');

/**
 * The manifest's `code_availability` block as the deposit reads it: each text field as text, the
 * topics as the strings their items print as, and a block that is no map as a block with none of
 * them.
 */
const codeFieldsShape = z.object({
    status: textFieldShape,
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
    const folder = manifest === undefined ? null : manifestDir(home.into.hub, manifest);
    return manifest === undefined || folder === null
        ? null
        : depositOf(id, home, { manifest, folder }, held);
}

/**
 * The deposit of every project the hubs hold that has a folder, each hub's manifests read once, in
 * the order `projectIds` lists them; a project with no folder holds no code to deposit.
 */
export function everyDeposit(options: DepositOptions, text?: Record<string, string>): Deposit[] {
    const held = settings(options, text);
    return hubsOf(held.into).flatMap(({ key, hub, config }) =>
        hubManifests(hub, config).flatMap((manifest) => {
            const id = hubId(key, manifest.id);
            const home = routed(held.into, id, null);
            const folder = manifestDir(hub, manifest);
            if (home === null || folder === null) return [];
            return [depositOf(id, home, { manifest, folder }, held)];
        })
    );
}

/**
 * The rows of the Deposits view: every project, of any tier and status, whose folder holds its
 * code folder (`hasDeposit`), a mirror made or not, the primary hub's first, then the other hubs'
 * in the workspace's order. A row says whether its mirror has a remote and whether that remote is
 * on github.com, which the row's menu offers its actions by.
 */
export async function depositRows(options: DepositOptions): Promise<DepositRow[]> {
    const rows: DepositRow[] = [];
    for (const deposit of everyDeposit(options)) {
        if (!hasDeposit(deposit)) continue;
        const mirror = made(deposit.at);
        const remote = mirror ? await remoteUrl(deposit.at) : '';
        const { hub } = addressOfId(deposit.id);
        const { id, title, short, repo, status, code } = deposit;
        rows.push({
            id,
            hub,
            title,
            short,
            repo,
            status,
            mirror: deposit.at.dir,
            made: mirror,
            remote: remote !== '',
            github: remote !== '' && onGithub(webAddress(remote)),
            code
        });
    }
    return rows;
}

/**
 * The deposit of the project `id`, read from its manifest in the hub `home` names, its project's
 * folder `folder`.
 */
function depositOf(
    id: string,
    home: Routed,
    { manifest, folder }: { manifest: RawManifest; folder: string },
    { mirrors, where }: Pick<ReturnType<typeof settings>, 'mirrors' | 'where'>
): Deposit {
    const { into: at, id: inner } = home;
    const block = codeFieldsShape.safeParse(manifest.code_availability);
    const code = block.success ? block.data : codeFieldsShape.parse({});
    // The repository's name: `repo` when the manifest sets it, else the last segment of the url of
    // a deposit already made (the thirteen deposited manuscripts name theirs that way alone), else
    // the project id. Without the url fallback, adopt would start an empty mirror beside a
    // repository that exists.
    const url = code.url;
    const named = code.repo;
    const repo = named !== '' ? named : url !== '' ? repoNameOf(url) : inner;
    const description = code.description;
    const hub = hubPlaces(at.config.layout, at.config.merged);
    const { places } = projectPlaces(folder, manifest.paths, hub);
    return {
        id,
        repo,
        title: textFieldShape.parse(manifest.title),
        short: textFieldShape.parse(manifest.short),
        status: code.status,
        url,
        code: join(folder, places.codeDir),
        codeFolder: holdsCodeFolder(folder, places),
        ignored: at.config.layout.depositIgnored,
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
 * is an empty repository on `main` with no remote, which Publish to GitHub or Add Remote... gives
 * one (deposit-remote.ts). A mirror folder that holds files and no `.git` is refused before
 * anything runs.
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
        return failed(words(text, 'server.deposit.folder_not_mirror'));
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
        return cloned.ok ? done(words(text, 'server.deposit.cloned', copied(url))) : cloned;
    }

    mkdirSync(deposit.at.dir, { recursive: true });
    const started = await initMirror(deposit.at);
    if (!started.ok) return started;
    const head = await setHeadMain(deposit.at);
    return head.ok ? done(words(text, 'server.deposit.mirror_made', MAIN)) : head;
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
    if ((await remoteUrl(deposit.at)) === '') {
        return failed(words(text, 'server.deposit.no_remote'));
    }
    return fetchOrigin(deposit.at, text);
}

/** Where the mirror is and what state it is in, for the GET. */
export async function state(id: string, options: DepositOptions): Promise<MirrorState | null> {
    const deposit = depositFor(id, options);
    if (deposit === null) return null;
    const { repo } = deposit;
    const mirror = deposit.at.dir;
    if (!made(deposit.at)) {
        return { id, repo, mirror, exists: false, branch: '', remote: '', reproduced: false };
    }
    return {
        id,
        repo,
        mirror,
        exists: true,
        branch: await currentBranch(deposit.at),
        remote: shown(await remoteUrl(deposit.at)),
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

/**
 * The branch the mirror's HEAD is on, the branch an unborn HEAD points at, or `HEAD` for a detached
 * one; the empty text when git could not say.
 */
export async function currentBranch(at: Where): Promise<string> {
    const named = await revParse(at, ['--abbrev-ref', 'HEAD']);
    if (named.ok) return named.output.trim();
    // A mirror that has no commit yet has no HEAD for rev-parse to resolve; the ref it points at is
    // the branch the first commit will be on.
    const pointed = await symbolicRef(at, ['--short', 'HEAD']);
    return pointed.ok ? pointed.output.trim() : '';
}

/**
 * Whether the mirror's checked-out branch holds a commit: false for a branch no commit was made on
 * yet, an orphan branch among them, where a push would send nothing.
 */
export async function holdsCommit(at: Where): Promise<boolean> {
    return (await revParse(at, ['--verify', '--quiet', 'HEAD'])).ok;
}

/**
 * The address of the mirror's `origin` as git holds it, or the empty text for a mirror with no
 * remote. It may hold a password or a token, so what leaves the server is a form of it.
 */
export async function remoteUrl(at: Where): Promise<string> {
    const named = await remoteCmd(at, ['get-url', 'origin']);
    return named.ok ? named.output.trim() : '';
}

/** The upstream of the mirror's current branch as git names it, or the empty text for none. */
export async function upstreamName(at: Where): Promise<string> {
    const up = await revParse(at, ['--abbrev-ref', '@{upstream}']);
    return up.ok ? up.output.trim() : '';
}

/**
 * The repository's name out of its url: the last segment, without a trailing slash or `.git`. A
 * deposit whose manifest names no `repo` keeps the mirror of this name.
 */
export function repoNameOf(url: string): string {
    const slug = slugOf(url);
    const at = slug.lastIndexOf('/');
    return at === -1 ? slug : slug.slice(at + 1);
}

/** Today's date as the manifest's dates are written, `YYYY-MM-DD` in UTC. */
export function today(): string {
    return new Date().toISOString().slice(0, 10);
}
