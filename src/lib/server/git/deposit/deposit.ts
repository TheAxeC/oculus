// Layer 2, server. The deposit over one project, as the decision on git writes and the deposit
// describes it: a project's code folder (the hub's `code_dir`) is ordinary tracked content of the
// hub and never carries a `.git` of its own, and the deposit is a mirror clone per deposit repo
// under the machine-local state folder, into which each deposit syncs the code folder minus the
// deposit-exclude rules and commits with a message, and from which the tool pushes, lists, creates
// and switches branches.
//
// The order of one deposit is the order of the functions below: `adopt` makes the mirror (a clone
// when the repository already exists, which is how a project that is also a public repository keeps
// its history), `sync` answers the plan, `commit` writes the message, `push` sends it and writes
// the manifest back. `snapshot` is the mode of today kept as a second button: one orphan commit
// replacing the remote's `main`, after which the history that was there is gone.
//
// What ships is the code folder minus `__pycache__`, `*.pyc` and `.git`, with the mirror's
// `.gitignore` written from the patterns of the code folder's `.gitignore` and `.depositignore`;
// the hub's `deposit.default_ignore` is added when there is no `.depositignore` (deposit-tree.ts,
// which the Zenodo review copy is staged by too). The hub keeps tracking in full what those
// patterns leave out, which is why the exclusion is a file of its own rather than the hub's
// `.gitignore`.
//
// Every command runs through deposit-git.ts, which refuses any directory outside the
// mirrors folder. Every operation that writes is reached only from deposit-routes.ts, itself
// reached only from POST /api/deposit with the write token; the Zenodo actions (zenodo.ts) read a
// project's deposit through `depositFor`, and the deposit check and the reproduction check
// (compare/checks.ts), which a timer and the server's start run too, read every project's
// deposit through `everyDeposit` and call no operation of this module. `push` writes
// the GitHub keys of `code_availability` (`status`, `url`, `date`) field by field and no other,
// so the Zenodo keys stand as the Zenodo actions wrote them; `status` is the one word of the hub's
// `deposit_statuses` whose `push` names the repository's visibility, and with no such word, or
// two, Push writes `url` and `date` alone.
//
// Whether a path lies in a folder is read from server/core/paths.ts (`below`); the records of
// `status --porcelain=v1 -z` are taken one by one as git writes them, through deposit-git.ts's
// `statusIn`: the plan keeps every change, and the switch's check of a dirty mirror ends git at the
// first record.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { manifestDir } from '../../../data/sources/manifests.ts';
import { projectDocList } from '../../../data/sources/config/settings/hub-rows.ts';
import type {
    DepositChange as Change,
    DepositPlan as Plan,
    MirrorState,
    PortfolioConfig,
    RawManifest
} from '../../../data/model/index.ts';
import { hubManifests } from '../../files/roots.ts';
import { z } from 'zod';
import {
    NETWORK_TIMEOUT_MS,
    branchCmd,
    checkRefFormat,
    cloneInto,
    commitMessage,
    createArgs,
    defaultBranchArgs,
    defaultMirrorsDir,
    editArgs,
    forcePushSnapshot,
    gh,
    initMirror,
    lsFiles,
    parseBranches,
    statusIn,
    push as pushCurrent,
    remoteCmd,
    revParse,
    setHeadMain,
    slugOf,
    switchCmd,
    symbolicRef,
    viewArgs,
    type Branch,
    type GhRun,
    type GitRunner,
    type Outcome,
    type Where,
    defaultBranchOf,
    urlOf
} from './deposit-git.ts';
import { REFS_FORMAT } from '../../core/git/parse.ts';
import type { GitCredentials } from '../../core/git/credentials.ts';
import { scan } from './deposit-scan.ts';
import { pathsOf, stageTree } from './deposit-tree.ts';
import {
    UNCOMPARED,
    upstreamOf,
    compareWithMain,
    fetchOrigin,
    textsOf,
    type TextsOutcome
} from './compare/deposit-compare.ts';
import { target, writeManifest, type Carried, type WriteTarget } from '../../edit/writes.ts';
import { routed, type Routed } from '../../edit/writes/hubs.ts';
import type { Account } from '../../core/reader/request.ts';
import { hubId } from '../../../data/helpers/hub-names.ts';
import { DEPOSIT_STATUSES } from '../../../data/shapes/project-facts.ts';
import { oneWordValued } from '../../../data/shapes/vocab-keys.ts';
import { below } from '../../core/paths.ts';
import { words } from '../../core/words.ts';

/**
 * GitHub refuses a repository description over this, so it is cut rather than sent and rejected.
 */
const DESCRIPTION_MAX = 350;

/** The branch the snapshot's orphan commit is made on, deleted again as soon as it is pushed. */
const ORPHAN = 'oculus-snapshot';

/** The branch a deposit publishes on, and what the repository's default branch is made to be. */
const MAIN = 'main';

/** The answers' shapes, declared once for the server and the page (data/model). */
export type { Change, Plan, MirrorState };

/** An operation's answer, with the plan on the two that make one. */
export type PlanOutcome = Outcome & { plan: Plan | null };

/** An operation's answer, with the branch rows on the one that reads them. */
export type BranchOutcome = Outcome & { branches: Branch[] };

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
    /** The last plan per project, kept by the owning server context for the GET. */
    plans?: Map<string, Plan>;
    /** How the Zenodo actions send their requests; the real fetch when absent. A test fakes it. */
    fetch?: typeof fetch;
    /**
     * The machine's `downloads` rows, the primary hub's `.oculus/local.yml`, which the Zenodo
     * actions read their token from; none when absent.
     */
    downloads?: () => readonly Account[];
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
function made(at: Where): boolean {
    return existsSync(join(at.dir, '.git'));
}

/**
 * Make the mirror. A repository `gh` already knows is cloned, so its history is kept; anything else
 * is an empty repository on `main` with no remote, which `push` turns into a GitHub repository.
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
    mkdirSync(mirrors, { recursive: true });

    // A manifest that already names where its deposit lives is cloned from there; only a project
    // with no url yet asks `gh` whether a repository of its name exists.
    let url = deposit.url;
    if (url === '') {
        const view = await run(viewArgs(deposit.repo), NETWORK_TIMEOUT_MS);
        url = view.ok ? urlOf(view.output) : '';
    }
    if (url !== '') {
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
 * Put the code folder into the mirror as it stands and answer the plan. This is the dry run of the
 * deposit: it stages, so the plan is git's own answer about what would ship, and it writes nothing
 * outside the mirrors folder.
 */
export async function sync(
    id: string,
    text: Record<string, string>,
    options: DepositOptions
): Promise<PlanOutcome> {
    const deposit = depositFor(id, options, text);
    if (deposit === null) {
        return { ...failed(words(text, 'server.deposit.no_project', id)), plan: null };
    }
    if (!made(deposit.at))
        return { ...failed(words(text, 'server.deposit.no_mirror')), plan: null };
    if (!existsSync(deposit.code)) {
        return { ...failed(words(text, 'server.deposit.no_code')), plan: null };
    }

    const staged = await restage(deposit);
    if (!staged.ok) return { ...staged, plan: null };

    const listed = await lsFiles(deposit.at);
    if (!listed.ok) return { ...listed, plan: null };
    const files = pathsOf(listed.output);

    const changes: Change[] = [];
    const state = await statusIn(deposit.at, (record) => {
        changes.push({ letters: record.code, path: record.path });
    });
    if (!state.ok) return { ...state, plan: null };

    const plan: Plan = {
        repo: deposit.repo,
        mirror: deposit.at.dir,
        branch: await currentBranch(deposit.at),
        remote: await remoteUrl(deposit.at),
        files,
        changes,
        findings: scan(deposit.at.dir, files, deposit.readme)
    };
    options.plans?.set(id, plan);
    return { ok: true, output: '', error: '', plan };
}

/** Commit what `sync` staged. A scan finding refuses it, as does an empty message. */
export async function commit(
    id: string,
    message: string,
    text: Record<string, string>,
    options: DepositOptions
): Promise<PlanOutcome> {
    if (typeof message !== 'string' || message.trim() === '') {
        return { ...failed(words(text, 'server.deposit.commit_needs_message')), plan: null };
    }
    const planned = await sync(id, text, options);
    if (!planned.ok || planned.plan === null) return planned;
    if (planned.plan.findings.length > 0) {
        return {
            ...failed(words(text, 'server.deposit.scan_found_commit')),
            plan: planned.plan
        };
    }
    const deposit = depositFor(id, options, text);
    if (deposit === null) {
        return { ...failed(words(text, 'server.deposit.no_project', id)), plan: null };
    }
    const written = await commitMessage(deposit.at, message);
    if (!written.ok) return { ...written, plan: planned.plan };
    return { ...written, plan: await replanned(id, text, options) };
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
 * The snapshot: one orphan commit of the synced tree, replacing the remote's `main`. The history
 * the remote had is gone afterwards, which is what the page's confirm says before it is pressed.
 */
export async function snapshot(
    id: string,
    message: string,
    text: Record<string, string>,
    options: DepositOptions
): Promise<PlanOutcome> {
    if (typeof message !== 'string' || message.trim() === '') {
        return { ...failed(words(text, 'server.deposit.snapshot_needs_message')), plan: null };
    }
    const planned = await sync(id, text, options);
    if (!planned.ok || planned.plan === null) return planned;
    if (planned.plan.findings.length > 0) {
        return {
            ...failed(words(text, 'server.deposit.scan_found_push')),
            plan: planned.plan
        };
    }
    if (planned.plan.remote === '') {
        return {
            ...failed(words(text, 'server.deposit.no_remote')),
            plan: planned.plan
        };
    }
    const deposit = depositFor(id, options, text);
    if (deposit === null) {
        return { ...failed(words(text, 'server.deposit.no_project', id)), plan: null };
    }

    // A branch left behind by an interrupted snapshot would make the orphan switch fail, so it goes
    // first. It is the tool's own branch name and holds nothing that was not just re-staged.
    await branchCmd(deposit.at, ['-D', ORPHAN]);
    const orphan = await switchCmd(deposit.at, ['--orphan', ORPHAN]);
    if (!orphan.ok) return { ...orphan, plan: planned.plan };
    // `switch --orphan` removes the tracked files, so the tree is written again on the new branch.
    const staged = await restage(deposit);
    if (!staged.ok) return { ...staged, plan: planned.plan };

    const written = await commitMessage(deposit.at, message);
    if (!written.ok) return { ...written, plan: planned.plan };
    const sent = await forcePushSnapshot(deposit.at);
    if (!sent.ok) return { ...sent, plan: planned.plan };

    const moved = await branchCmd(deposit.at, ['-f', MAIN, 'HEAD']);
    if (!moved.ok) return { ...moved, plan: planned.plan };
    const back = await switchCmd(deposit.at, [MAIN]);
    if (!back.ok) return { ...back, plan: planned.plan };
    await branchCmd(deposit.at, ['-D', ORPHAN]);
    const pointed = await pointDefaultAtMain(deposit, settings(options, text).run);
    return {
        ...done(
            pointed
                ? words(text, 'server.deposit.one_commit')
                : words(text, 'server.deposit.one_commit_other_default', MAIN)
        ),
        plan: await replanned(id, text, options)
    };
}

/**
 * The plan made again after a commit, so the answer and the plan the GET keeps list what is still
 * changed rather than what the commit holds; null, with no plan kept, when it cannot be made.
 */
async function replanned(
    id: string,
    text: Record<string, string>,
    options: DepositOptions
): Promise<Plan | null> {
    const again = await sync(id, text, options);
    if (!again.ok) options.plans?.delete(id);
    return again.plan;
}

/** Every branch of the mirror, with its upstream and which one is checked out. */
export async function branches(
    id: string,
    text: Record<string, string>,
    options: DepositOptions
): Promise<BranchOutcome> {
    const deposit = depositFor(id, options, text);
    if (deposit === null) {
        return { ...failed(words(text, 'server.deposit.no_project', id)), branches: [] };
    }
    if (!made(deposit.at)) {
        return { ...failed(words(text, 'server.deposit.no_mirror')), branches: [] };
    }
    const listed = await branchCmd(deposit.at, [REFS_FORMAT]);
    if (!listed.ok) return { ...listed, branches: [] };
    return { ...listed, branches: parseBranches(listed.output) };
}

/** Make a branch in the mirror and check it out. The name is git's own to judge. */
export async function createBranch(
    id: string,
    name: string,
    text: Record<string, string>,
    options: DepositOptions
): Promise<Outcome> {
    const deposit = depositFor(id, options, text);
    if (deposit === null) return failed(words(text, 'server.deposit.no_project', id));
    const wrong = await checkName(deposit.at, name, text);
    if (wrong !== '') return failed(wrong);
    return switchCmd(deposit.at, ['-c', name]);
}

/**
 * Check a branch out in the mirror and copy its files back into the code folder. A dirty mirror is
 * refused, as it is on a workspace: git carries uncommitted changes across a switch. A file the old
 * branch tracked and the new one does not is deleted from the code folder, so the switch leaves the
 * branch rather than the union of the two. What the ignore patterns leave out of the code folder is
 * left as it is, since the mirror never held it; the hub then shows the tracked files of the code
 * folder as modified, which is the record of the switch.
 */
export async function switchBranch(
    id: string,
    name: string,
    text: Record<string, string>,
    options: DepositOptions
): Promise<Outcome> {
    const deposit = depositFor(id, options, text);
    if (deposit === null) return failed(words(text, 'server.deposit.no_project', id));
    const wrong = await checkName(deposit.at, name, text);
    if (wrong !== '') return failed(wrong);
    let records = 0;
    const state = await statusIn(deposit.at, () => {
        records += 1;
        return false;
    });
    if (!state.ok) return state;
    if (records > 0) return failed(words(text, 'server.deposit.mirror_dirty'));
    // Both listings are what the deletion is computed from. Without them there is no difference to
    // delete, and copying the new branch on top of what the old one left would leave the code
    // folder holding the union of the two, which is the state the switch is there to avoid: a
    // listing that failed is a switch that failed, answered with git's own words.
    const before = await lsFiles(deposit.at);
    if (!before.ok) return before;
    const switched = await switchCmd(deposit.at, [name]);
    if (!switched.ok) return switched;
    const after = await lsFiles(deposit.at);
    if (!after.ok) return after;
    dropGone(deposit, pathsOf(before.output), pathsOf(after.output));
    copyBack(deposit);
    return done(words(text, 'server.deposit.code_switched', name));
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

/**
 * The two texts of one file for the diff editor: the sync plan's changed file (`plan`, the
 * mirror's `HEAD` against the file the last sync left) or a file that `origin/main` and the
 * mirror's commits differ in (`main`).
 */
export async function fileTexts(
    id: string,
    against: string,
    path: string,
    text: Record<string, string>,
    options: DepositOptions
): Promise<TextsOutcome> {
    const deposit = depositFor(id, options, text);
    if (deposit === null) {
        return { ...failed(words(text, 'server.deposit.no_project', id)), texts: null };
    }
    if (!made(deposit.at)) {
        return { ...failed(words(text, 'server.deposit.no_mirror')), texts: null };
    }
    return textsOf(deposit.at, against, path, options.plans?.get(id)?.changes ?? [], text);
}

/** Where the mirror is and what state it is in, for the GET. */
export async function state(id: string, options: DepositOptions): Promise<MirrorState | null> {
    const deposit = depositFor(id, options);
    if (deposit === null) return null;
    const plan = options.plans?.get(id) ?? null;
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
            plan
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
        plan
    };
}

// ---------------------------------------------------------------- what the mirror is made of

/**
 * Put the code folder into the mirror's checkout as git stages it (deposit-tree.ts), so the mirror
 * is what ships and what the ignore patterns leave out is not kept a second time in the mirrors
 * folder.
 */
async function restage(deposit: Deposit): Promise<Outcome> {
    return (await stageTree(deposit.code, deposit.ignored, deposit.at)).staged;
}

/**
 * The mirror's checkout back into the code folder, everything but `.git` and the generated
 * `.gitignore`.
 */
function copyBack(deposit: Deposit): void {
    for (const entry of readdirSync(deposit.at.dir)) {
        if (entry === '.git' || entry === '.gitignore') continue;
        cpSync(join(deposit.at.dir, entry), join(deposit.code, entry), {
            recursive: true,
            force: true
        });
    }
}

/**
 * Delete from the code folder what the branch just left behind: a path the old branch tracked and
 * the new one does not. Only those paths are touched, each one checked to resolve inside the code
 * folder, and a directory the deletion emptied goes with them.
 */
function dropGone(deposit: Deposit, before: string[], after: string[]): void {
    const kept = new Set(after);
    const root = resolve(deposit.code);
    for (const rel of before) {
        if (kept.has(rel)) continue;
        const full = resolve(join(deposit.code, rel));
        if (!below(full, root)) continue;
        rmSync(full, { force: true });
        dropEmpty(dirname(full), root);
    }
}

/** Remove the directories a deletion emptied, up to but never including `root`. */
function dropEmpty(from: string, root: string): void {
    let at = resolve(from);
    while (at.startsWith(root + sep)) {
        try {
            if (readdirSync(at).length > 0) return;
            rmSync(at, { recursive: true, force: true });
        } catch {
            return;
        }
        at = dirname(at);
    }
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

async function checkName(at: Where, name: string, text: Record<string, string>): Promise<string> {
    if (!made(at)) return words(text, 'server.deposit.no_mirror');
    if (typeof name !== 'string' || name.trim() === '') {
        return words(text, 'server.deposit.branch_needs_name');
    }
    if (name.startsWith('-')) return words(text, 'server.deposit.not_branch_name', name);
    const judged = await checkRefFormat(at, name);
    return judged.ok ? '' : words(text, 'server.deposit.not_branch_name', name);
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
