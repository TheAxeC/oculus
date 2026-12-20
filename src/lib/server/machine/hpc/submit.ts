// Layer 2, server. Submit on a job script: the clusters the Submit box offers with the one its
// project's `compute:` picks, the plan of what will be copied and run, and the run of a plan the
// reader confirmed. The plan names the cluster of `slurm.resource` the reader picked, the code
// folder of the script's project (its `paths.code_dir`, else its hub's `code_dir`), the folder on
// the cluster it is copied to (one folder per project, whichever cluster), the files sent (git's
// list without the hub's `slurm.unsent`), the rsync arguments and the one remote command, and
// warns when the script never names the cluster's per-job scratch folder of `slurm.scratch_roots`
// (scratch.ts), a cluster with none having no such rule. A plan naming a key `slurm.resource` does
// not list is refused. The run computes the plan again at the press and runs it only when it
// equals the plan the reader confirmed, so what runs is what the confirm showed, on the connection
// of the cluster it names.
//
// The only processes started are rsync (transfer.ts) and one ssh that runs
// `cd <folder> && sbatch --parsable <script>` (ssh.ts), both injected so a test starts neither. One
// run per `<host>:<folder>` at a time: its key is held, with the run's AbortController, until the
// run ends whatever the end, and the state's `close()` aborts every run in flight, which ends the
// child being waited on and starts no sbatch after a copy it ended. Nothing in the module is
// global; the state is made once per server (server/root/context.ts).

import { createHash } from 'node:crypto';
import { lstatSync } from 'node:fs';
import { resolve } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { clusterFolder } from '../../../data/shapes/shapes.ts';
import type { Finding, HubLayout, Id, Project, SubmitPlan } from '../../../data/model/index.ts';
import { errorLine, readYamlMap } from '../../../data/sources/yaml-file.ts';
import type { TextCatalog } from '../../../data/helpers/findings/finding-text.ts';
import { deepestHolding } from '../../../data/helpers/files/paths.ts';
import { bareId, rootOf } from '../../../data/helpers/hub-names.ts';
import { globTest } from '../../../data/helpers/search/glob.ts';
import { inside, realPath } from '../../core/paths.ts';
import type { Read } from '../../core/git/run.ts';
import { projectDirectory, resolveRootPath, type Root } from '../../files/files.ts';
import { shellWord } from '../pty/shell-word.ts';
import { validId } from './actions.ts';
import type { ClusterConnection, ConnectionFound } from './clusters/connections.ts';
import { scratchRule } from './scratch.ts';
import type { Runner } from './ssh.ts';
import { copyTarget, copyVector, type Copier } from './transfer.ts';
import type { WorkspaceHub } from '../../files/workspace/open.ts';

/** Milliseconds the remote `sbatch` is given: one command that queues the job or does not. */
const SUBMIT_TIMEOUT_MS = 30000;

/**
 * The words a refusal comes in. `outside`: the path is no file under a served root;
 * `unknown-cluster`: the plan names a key `slurm.resource` does not list.
 */
type SubmitReason =
    | 'outside'
    | 'not-slurm'
    | 'no-project'
    | 'outside-code'
    | 'bad-cluster'
    | 'no-cluster-folder'
    | 'unknown-cluster'
    | 'no-host'
    | 'no-files'
    | 'not-sent'
    | 'unconfirmed'
    | 'changed'
    | 'busy'
    | 'closed'
    | 'copy-failed'
    | 'submit-failed'
    | 'no-job-id';

/** A refusal: its word, and the line it carries when it has one (a sentence, a value, a stderr). */
type SubmitRefused = { status: 'refused'; reason: SubmitReason; detail?: string };

/** What a plan answers, and what a run answers. */
export type PlanAnswer = { status: 'ok'; plan: SubmitPlan } | SubmitRefused;
export type RunAnswer = { status: 'ok'; job: string } | SubmitRefused;

/** One cluster of `slurm.resource`: its key, its name and the id of its registry entry, if any. */
type ClusterChoice = { resource: string; name: string; id: Id | null };

/** What the Submit box offers: the clusters by key and name, and the one picked at the start. */
export type SubmitChoices = {
    status: 'ok';
    clusters: { resource: string; name: string }[];
    picked: string | null;
};

/**
 * The runs in flight: the `<host>:<folder>` of each with the controller that ends its children,
 * and whether the state is closed, after which no run starts.
 */
export type SubmitState = {
    running: Map<string, AbortController>;
    readonly closed: boolean;
    close: () => void;
};

/** A state with no run in flight, for a ServerContext being built. */
export function submitState(): SubmitState {
    const running = new Map<string, AbortController>();
    let closed = false;
    return {
        running,
        get closed() {
            return closed;
        },
        close() {
            closed = true;
            for (const controller of running.values()) controller.abort();
        }
    };
}

/** What a plan reads of the machine and the hub, all of it injected. */
export type PlanDeps = {
    /** The roots the request may name. */
    roots: () => Root[];
    /** The hubs of the open workspace, each by its key and its folder. */
    hubs: () => readonly Pick<WorkspaceHub, 'name' | 'dir'>[];
    /** The projects of the latest portfolio snapshot. */
    projects: () => Project[];
    /** The text catalog the manifest reader words its findings from. */
    catalog: () => TextCatalog;
    /**
     * The layout of the served root whose folder is given, the project's hub or repository, read
     * from its settings (server/root/process/config-cache.ts): its `clusterFolder` and `unsent`.
     * The code folder is the project's own (`Project.places`).
     */
    layout: (dir: string) => HubLayout;
    /**
     * The connection of the cluster of `slurm.resource` a plan names, or the sentence for why there
     * is none (clusters/connections.ts).
     */
    connection: (resource: string) => ConnectionFound;
    /**
     * The per-job scratch folder of the cluster of that key, its member of `slurm.scratch_roots`,
     * or '' when it has none and the scratch rule is not run.
     */
    scratchRoot: (resource: string) => string;
    /** The clusters of `slurm.resource`, in order, each with the id of its registry entry. */
    clusters: () => readonly ClusterChoice[];
    /** The paths git keeps under a folder (`keptFiles`), its refusals worded from the catalog. */
    kept: (code: string, text: TextCatalog) => Promise<Read<string[]>>;
};

/**
 * What a run adds: the two runners, the state, the poll of a cluster to follow with and the
 * console line.
 */
export type SubmitDeps = PlanDeps & {
    copy: Copier;
    ssh: Runner;
    submits: SubmitState;
    refresh: (resource: string) => Promise<void>;
    say: (line: string) => void;
};

/** The plan with what the run needs and the plan does not carry: the files and the connection. */
type Planned = { plan: SubmitPlan; files: string[]; connection: ClusterConnection };
type Computed = Planned | SubmitRefused;

const refuse = (reason: SubmitReason, detail?: string): SubmitRefused => ({
    status: 'refused',
    reason,
    ...(detail === undefined ? {} : { detail })
});

/**
 * The cluster folder of a project: the manifest's `paths.cluster`, else the hub's
 * `slurm.cluster_folder` with `{id}` standing for the project's id, and refused when that is empty.
 */
function clusterOf(
    project: Project,
    catalog: TextCatalog,
    layout: HubLayout
): { folder: string } | SubmitRefused {
    const findings: Finding[] = [];
    const manifest = readYamlMap(project.file, catalog, findings, errorLine);
    if (manifest === null) return refuse('bad-cluster', findings[0]?.message);
    const paths = manifest.paths;
    const named = typeof paths === 'object' && paths !== null && Object.hasOwn(paths, 'cluster');
    const pattern = layout.clusterFolder;
    if (!named && pattern === '') return refuse('no-cluster-folder');
    const written = named
        ? (paths as Record<string, unknown>).cluster
        : pattern.replaceAll('{id}', bareId(project));
    const folder = clusterFolder(written);
    return folder === null
        ? refuse('bad-cluster', typeof written === 'string' ? written : JSON.stringify(written))
        : { folder };
}

/** The remote command: the cluster folder, so `$SLURM_SUBMIT_DIR` is it, then sbatch. */
function remoteOf(folder: string, script: string): string {
    const where = folder.startsWith('~/') ? `~/${shellWord(folder.slice(2))}` : shellWord(folder);
    // A name that opens with a dash is made a path, so sbatch does not read it as an option.
    return `cd ${where} && sbatch --parsable ${shellWord(script.startsWith('-') ? `./${script}` : script)}`;
}

/** The folder of the hub a project is of, found by the hub's key, or null when no hub has it. */
function rootDirOf(project: Project, deps: PlanDeps): string | null {
    const key = rootOf(project);
    return deps.hubs().find((one) => one.name === key)?.dir ?? null;
}

/**
 * The folder of a project: the repository it is read from, else its folder under the hub it is of.
 * Null when that hub is served nowhere.
 */
function folderOf(project: Project, deps: PlanDeps): string | null {
    const hub = rootDirOf(project, deps);
    return hub === null ? null : projectDirectory(hub, project);
}

/** The project whose folder holds the path as it was asked, most closely, or null. */
function projectOf(asked: string, deps: PlanDeps): Project | null {
    const held = new Map<string, Project>();
    for (const project of deps.projects()) {
        try {
            const folder = folderOf(project, deps);
            const real = folder === null ? null : realPath(folder, true);
            if (real !== null) held.set(real, project);
        } catch {
            // A folder outside the hub is no project folder.
        }
    }
    const deepest = deepestHolding([...held.keys()], (one) => one, asked);
    return deepest === null ? null : (held.get(deepest.item) ?? null);
}

/**
 * The path as the request wrote it under its root's real folder, with no link followed. The project
 * is chosen from it, so a code folder that links into another project or out of the hub is judged
 * against the project the script was asked under.
 */
function asked(roots: Root[], input: { root: string; path: string }): string {
    const dir = roots.find((one) => one.key === input.root)?.dir ?? '';
    return resolve(realPath(dir, true) ?? dir, input.path);
}

/**
 * Whether a path of the code folder is one of the globs `unsent` (the hub's `slurm.unsent`): a glob
 * is held against the path and against each folder on it, each from the code folder, and a glob
 * with no slash against each of their names (data/helpers/search/glob.ts), so `__pycache__` holds
 * every file under such a folder at any depth and `results/**` the files of the top `results`.
 */
function unsentBy(unsent: readonly string[]): (path: string) => boolean {
    const tests = unsent.map(globTest);
    return (path) => {
        const parts = path.split('/');
        const held = parts.map((_, at) => parts.slice(0, at + 1).join('/'));
        return tests.some((test) => held.some((one) => test(one)));
    };
}

/**
 * The files to send, from git's list: the code, without the files of the globs `unsent` or missing
 * paths.
 */
function sentFiles(
    code: string,
    listed: string[],
    unsent: readonly string[]
): { files: string[]; bytes: number } {
    let bytes = 0;
    const left = unsentBy(unsent);
    const files = listed
        .filter((path) => !left(path))
        .filter((path) => {
            try {
                bytes += lstatSync(`${code}/${path}`).size;
                return true;
            } catch {
                return false;
            }
        })
        .sort();
    return { files, bytes };
}

/**
 * The plan for the script `path` under the root `root` on the cluster `resource`, or the one
 * refusal, running nothing.
 */
async function compute(
    input: { root: string; path: string; resource: string },
    deps: PlanDeps
): Promise<Computed> {
    const found = resolveRootPath(deps.roots(), input.root, input.path);
    if ('error' in found) return refuse('outside');
    const file = realPath(found.path, true);
    if (file === null || !file.toLowerCase().endsWith('.slurm') || !isFile(file)) {
        return refuse('not-slurm');
    }
    const project = projectOf(asked(deps.roots(), input), deps);
    if (project === null) return refuse('no-project');
    const root = rootDirOf(project, deps);
    const folder = root === null ? null : projectDirectory(root, project);
    const layout = deps.layout(root ?? '');
    const home = folder === null ? null : realPath(folder, true);
    const codeDir = project.places?.codeDir;
    const code =
        home === null || codeDir === undefined ? null : realPath(`${home}/${codeDir}`, true);
    if (home === null || code === null || !inside(code, home) || !inside(file, code)) {
        return refuse('outside-code');
    }
    const cluster = clusterOf(project, deps.catalog(), layout);
    if ('status' in cluster) return cluster;
    const reached = deps.connection(input.resource);
    if ('missing' in reached) {
        return refuse(reached.unlisted === true ? 'unknown-cluster' : 'no-host', reached.missing);
    }
    const { connection } = reached;
    const listed = await deps.kept(code, deps.catalog());
    if (!listed.ok) return refuse('no-files', listed.error);
    const { files, bytes } = sentFiles(code, listed.value, layout.unsent);
    const script = file.slice(code.length + 1);
    if (!files.includes(script)) return refuse('not-sent');
    const plan: SubmitPlan = {
        root: input.root,
        path: input.path,
        project: project.id,
        resource: input.resource,
        host: connection.host,
        source: `${code}/`,
        target: copyTarget(connection, cluster.folder),
        files: files.length,
        bytes,
        digest: createHash('sha256').update(files.join('\0')).digest('hex'),
        rsync: copyVector(connection, cluster.folder),
        remote: remoteOf(cluster.folder, script),
        scratch: await scratchRule(file, code, cluster.folder, deps.scratchRoot(input.resource))
    };
    return { plan, files, connection };
}

/** Whether the path is a file. */
function isFile(path: string): boolean {
    try {
        return lstatSync(path).isFile();
    } catch {
        return false;
    }
}

/** What Submit will do with the script `path` under `root` on `resource`, or why it will not. */
export async function planSubmit(
    input: { root: string; path: string; resource: string },
    deps: PlanDeps
): Promise<PlanAnswer> {
    const computed = await compute(input, deps);
    return 'plan' in computed ? { status: 'ok', plan: computed.plan } : computed;
}

/**
 * The clusters the Submit box offers for the script `path` under `root`, in `slurm.resource`'s
 * order, and the one picked at the start: the one cluster of them the project's `compute:` names,
 * or none when it names none or several, or the script is in no project.
 */
export function submitChoices(
    input: { root: string; path: string },
    deps: PlanDeps
): SubmitChoices {
    const clusters = deps.clusters();
    const shown = clusters.map(({ resource, name }) => ({ resource, name }));
    const found = resolveRootPath(deps.roots(), input.root, input.path);
    const project = 'error' in found ? null : projectOf(asked(deps.roots(), input), deps);
    const ids = project?.resourceIds ?? [];
    const named = clusters.filter((one) => one.id !== null && ids.includes(one.id));
    return {
        status: 'ok',
        clusters: shown,
        picked: named.length === 1 ? named[0].resource : null
    };
}

/** The last line a program wrote, or the word for why it wrote none. */
function lastLine(stderr: string, fallback: string): string {
    const lines = stderr.split('\n').filter((line) => line.trim() !== '');
    return lines.length === 0 ? fallback : lines[lines.length - 1].trim();
}

/**
 * The one line that says why a copy failed: the first line ssh wrote (`ssh: connect to host ...`),
 * which names an unreachable host whatever rsync wrote after it, else the last line rsync wrote.
 */
function copyFailureLine(stderr: string, fallback: string): string {
    const ssh = stderr.split('\n').find((line) => line.startsWith('ssh:'));
    return ssh === undefined ? lastLine(stderr, fallback) : ssh.trim();
}

/**
 * Run the plan the reader confirmed: the copy, then `sbatch`, then the poll. `request.confirm` must
 * be the boolean `true`, and the plan computed again from the plan's own root and path must equal
 * the plan sent, or nothing runs. The job id is the first field of the first line `--parsable`
 * printed. One line goes to the server's console for each run.
 */
export async function runSubmit(
    request: {
        plan: { root: string; path: string; resource: string; project?: unknown };
        confirm: unknown;
    },
    deps: SubmitDeps
): Promise<RunAnswer> {
    const answer = await attempt(request, deps);
    const project = typeof request.plan.project === 'string' ? request.plan.project : '-';
    const where = `${project} ${request.plan.path}`;
    deps.say(
        answer.status === 'ok'
            ? `hpc submit: ${where} job ${answer.job}`
            : `hpc submit: ${where} ${answer.reason}`
    );
    return answer;
}

/** Whether the state is closed now; read through a call, since it changes while a plan computes. */
function closedOf(deps: SubmitDeps): boolean {
    return deps.submits.closed;
}

/** The checks before the copy, the key held while it runs, and the run itself. */
async function attempt(
    request: { plan: { root: string; path: string; resource: string }; confirm: unknown },
    deps: SubmitDeps
): Promise<RunAnswer> {
    if (request.confirm !== true) return refuse('unconfirmed');
    if (closedOf(deps)) return refuse('closed');
    const computed = await compute(request.plan, deps);
    if (!('plan' in computed)) return computed;
    if (!isDeepStrictEqual(computed.plan, request.plan)) return refuse('changed');
    // The plan took time; a state closed meanwhile starts nothing.
    if (closedOf(deps)) return refuse('closed');
    const key = computed.plan.target.slice(0, -1);
    if (deps.submits.running.has(key)) return refuse('busy');
    const controller = new AbortController();
    deps.submits.running.set(key, controller);
    try {
        return await execute(computed, controller.signal, deps);
    } finally {
        if (deps.submits.running.get(key) === controller) deps.submits.running.delete(key);
    }
}

/** The copy and the sbatch of one confirmed plan on its cluster, under the signal of its run. */
async function execute(
    { plan, files, connection }: Planned,
    signal: AbortSignal,
    deps: SubmitDeps
): Promise<RunAnswer> {
    const copied = await deps.copy({ cwd: plan.source, vector: plan.rsync, files, signal });
    if (copied.code !== 0)
        return refuse('copy-failed', copyFailureLine(copied.stderr, `exit ${copied.code}`));
    if (signal.aborted) return refuse('submit-failed', 'aborted');
    let printed: string;
    try {
        const queued = await deps.ssh(connection, plan.remote, SUBMIT_TIMEOUT_MS, signal);
        if (queued.code !== 0) {
            return refuse('submit-failed', lastLine(queued.stderr, `exit ${queued.code}`));
        }
        printed = queued.stdout;
    } catch (error) {
        return refuse('submit-failed', error instanceof Error ? error.message : 'failed');
    }
    const first = printed.split('\n')[0] ?? '';
    const job = first.split(';')[0].trim();
    if (!validId(job)) return refuse('no-job-id', first);
    // The job is queued whatever the poll does; the next poll of its cluster lists it.
    await deps.refresh(plan.resource).catch(() => undefined);
    return { status: 'ok', job };
}
