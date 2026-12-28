// Layer 2, client state. Pure formatting, tone and word choices for the Live HPC view and the
// status bar's HPC item keep display policy out of their components: a running job's used fraction
// of its limit, a finished job's outcome words and colour, the reading of each cluster of the `hpc`
// channel's message, and what a Live HPC pane holds of its own, the fold of each heading of each
// cluster and the folders Go to folder opened under each cluster's Files.
import {
    queueIsCurrent,
    type HpcJob,
    type HpcMessage,
    type HpcPayload
} from '../../../../data/model/index.ts';
import { slurmSeconds } from '../../../../data/helpers/run/slurm-time.ts';
import { z } from 'zod';
import { anyNumberShape, readAs, unchangedAs } from '../../../../data/shapes/shapes.ts';
import { clock } from '../../../shared/words/format.ts';
import { t } from '../../../shared/words/text.ts';
import { resolutionShape } from './setup.ts';
export { queueIsCurrent } from '../../../../data/model/index.ts';
export type {
    HpcJob,
    HpcLogin,
    HpcMessage,
    HpcPartition,
    HpcPayload,
    HpcQuotaItem,
    HpcRecent
} from '../../../../data/model/index.ts';

/** A list; its rows are read where a view draws them. */
const listShape = z.instanceof(Array);

/**
 * One cluster of the message, its fields checked at their top level as the channel's schemas check
 * a payload (state/client/shapes/payloads.ts).
 */
const clusterShape = unchangedAs<HpcPayload>(
    z.object({
        resource: z.string(),
        name: z.string(),
        status: z.string(),
        hint: z.string().optional(),
        failure: z.object({ kind: z.string(), fix: z.string() }).optional(),
        jobs: listShape,
        running: anyNumberShape,
        pending: anyNumberShape,
        total: anyNumberShape,
        recent: listShape,
        sinfo: listShape,
        quota: listShape,
        updated: z.string(),
        lastOk: z.string().optional(),
        stale: z
            .object({
                recent: z.string().nullable().optional(),
                sinfo: z.string().nullable().optional()
            })
            .optional(),
        pollMin: anyNumberShape,
        retryMin: anyNumberShape,
        host: z.string(),
        resolution: resolutionShape.optional()
    })
);

/** The clusters of a message, in `slurm.resource`'s order; one that does not read is left out. */
export function clustersOf(message: HpcMessage | null): HpcPayload[] {
    return (message?.clusters ?? []).flatMap((one) => readAs(clusterShape, one) ?? []);
}

/** The running and pending jobs of every cluster whose queue is current, summed. */
export function summedCounts(clusters: readonly HpcPayload[]): {
    running: number;
    pending: number;
    total: number;
} {
    return clusters
        .filter((one) => queueIsCurrent(one))
        .reduce(
            (sum, one) => ({
                running: sum.running + one.running,
                pending: sum.pending + one.pending,
                total: sum.total + one.total
            }),
            { running: 0, pending: 0, total: 0 }
        );
}

/**
 * Whether a cluster's last poll failed, which puts the status bar's HPC item in the warning tone:
 * true for `unreachable`, `slurm_down` and `error`, false for every other status.
 */
export function failed(payload: Pick<HpcPayload, 'status'>): boolean {
    return (
        payload.status === 'unreachable' ||
        payload.status === 'slurm_down' ||
        payload.status === 'error'
    );
}

/**
 * The fraction of its time limit a running job has used, at most 1; null for a job that is not
 * running and for a limit that is no time (`UNLIMITED`, `NOT_SET`) or is none, so such a job
 * draws its time alone. A limit in day form is read as its hours (`2-00:00:00`, 48 hours).
 */
export function walltimeFraction(job: HpcJob): number | null {
    if (job.state !== 'RUNNING') return null;
    const used = slurmSeconds(job.time);
    const limit = slurmSeconds(job.limit);
    return used === null || limit === null || limit === 0 ? null : Math.min(1, used / limit);
}

/** A finished job's catalog word by the scheduler's state, for the states that have one. */
const OUTCOMES: Readonly<Record<string, () => string>> = {
    COMPLETED: () => t('hpc.outcome_completed'),
    CANCELLED: () => t('hpc.outcome_cancelled'),
    FAILED: () => t('hpc.outcome_failed'),
    OUT_OF_MEMORY: () => t('hpc.outcome_out_of_memory'),
    TIMEOUT: () => t('hpc.outcome_timeout'),
    NODE_FAIL: () => t('hpc.outcome_node_fail'),
    PREEMPTED: () => t('hpc.outcome_preempted'),
    BOOT_FAIL: () => t('hpc.outcome_boot_fail'),
    DEADLINE: () => t('hpc.outcome_deadline'),
    REVOKED: () => t('hpc.outcome_revoked'),
    SPECIAL_EXIT: () => t('hpc.outcome_special_exit')
};

/** A finished job's colour: green for completed, grey for cancelled, red for every other state. */
export function outcomeTone(state: string): string {
    return state === 'COMPLETED' ? 'green' : state === 'CANCELLED' ? 'slate' : 'red';
}

/**
 * A finished job's outcome as one line: its catalog word, the scheduler's own word for a state
 * with none, then the exit code and the signal of its `code:signal` exit, each when it is not 0
 * ("Failed, exit code 1, signal 9", "Cancelled, signal 15", "Completed").
 */
export function outcomeWords(state: string, exit: string): string {
    const [code = '0', signal = '0'] = exit.split(':');
    const parts = [
        Object.hasOwn(OUTCOMES, state) ? OUTCOMES[state]() : state,
        ...(/^0*$/.test(code) ? [] : [t('hpc.exit_code', code)]),
        ...(/^0*$/.test(signal) ? [] : [t('hpc.exit_signal', signal)])
    ];
    return parts.join(t('hpc.outcome_join'));
}
/**
 * The words of a failed poll: the short word of the head's pill and the status bar, and the
 * sentence of the error box, the Login node section and the status bar's tooltip. A failed poll
 * whose queue is this poll's (`queueIsCurrent`) is Slurm not answering for some of its tables, with
 * the sentence that says the queue answered; every other failure has the pair of its status. Null
 * for a status that is not a failure.
 */
export function failureWords(
    payload: Pick<HpcPayload, 'status' | 'lastOk' | 'updated'>
): { word: string; sentence: string } | null {
    const { status } = payload;
    if (status === 'starting' || status === 'ok') return null;
    if (queueIsCurrent(payload)) {
        return { word: t('hpc.slurm_down'), sentence: t('hpc.slurm_partial_msg') };
    }
    if (status === 'unreachable') {
        return { word: t('hpc.unreachable'), sentence: t('hpc.unreachable_msg') };
    }
    if (status === 'slurm_down') {
        return { word: t('hpc.slurm_down'), sentence: t('hpc.slurm_down_msg') };
    }
    return { word: t('hpc.error'), sentence: t('hpc.error_msg') };
}

/**
 * The mark of a table older than its queue, or of a disk usage whose last read failed: the time its
 * rows came from, or that nothing has read it since the server started (`null`).
 */
export function staleWords(time: string | null): string {
    return time === null ? t('hpc.stale_never') : t('hpc.stale_from', clock(time));
}

export function stateTone(state: string): string {
    return state === 'RUNNING' ? 'green' : state === 'PENDING' ? 'amber' : 'slate';
}
export function efficiencyTone(pct: number | null): string | undefined {
    return pct === null ? undefined : pct >= 90 ? 'green' : pct < 25 ? 'red' : 'amber';
}
/** A time (ISO) in the form `startLabel` gives, read in the reader's own time zone. */
export function localLabel(iso: string): string {
    const at = new Date(iso);
    if (Number.isNaN(at.getTime())) return iso;
    const two = (value: number): string => String(value).padStart(2, '0');
    return `${two(at.getMonth() + 1)}-${two(at.getDate())} ${two(at.getHours())}:${two(at.getMinutes())}`;
}
export function startLabel(value: string): string {
    const found = /^\d{4}-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(value);
    return found ? `${found[1]}-${found[2]} ${found[3]}:${found[4]}` : value;
}

/**
 * The headings of one cluster's part of Live HPC that fold: the cluster's own, then its sections
 * in drawing order.
 */
export type HpcSection =
    | 'cluster'
    | 'jobs'
    | 'pending'
    | 'running'
    | 'finished'
    | 'capacity'
    | 'disk'
    | 'login'
    | 'login_recover'
    | 'login_programs'
    | 'login_sessions'
    | 'log'
    | 'files';

/**
 * Whether each heading of a cluster is open in a new pane: the cluster, Your jobs with its Pending,
 * Running and Finished, and its capacity open, since they are what the view is opened for; disk,
 * the Login node, the Log and the Files closed; the three groups under the Login node (Recover,
 * Your programs, tmux and screen) open, so opening the Login node shows them.
 */
const SECTION_DEFAULTS: Readonly<Record<HpcSection, boolean>> = {
    cluster: true,
    jobs: true,
    pending: true,
    running: true,
    finished: true,
    capacity: true,
    disk: false,
    login: false,
    login_recover: true,
    login_programs: true,
    login_sessions: true,
    log: false,
    files: false
};

/**
 * What a Live HPC pane keeps of its own: each heading's fold the reader set, by
 * `<cluster>/<heading>`, and each partition's of Cluster capacity, by
 * `<cluster>/partition:<partition>` (`folds`), and the folders Go to folder opened as trees of
 * their own under each cluster's Files, by cluster (`places`). Each is the reader's, per pane, and
 * goes when the tab closes.
 */
export type HpcViewState = {
    folds: Record<string, boolean>;
    places: Record<string, string[]>;
};

/** What a new pane holds: every heading and partition at its default, no folder. */
const HPC_DEFAULTS: HpcViewState = { folds: {}, places: {} };

/**
 * The held state of a Live HPC pane: each missing or unreadable key is read as its default, and a
 * fold or a folder that is not of its kind is passed over, so a state held in another shape reads
 * every heading at its default.
 */
const hpcStateShape = z.object({
    folds: z
        .record(z.string(), z.unknown())
        .transform((held) =>
            Object.fromEntries(
                Object.entries(held).filter(
                    (entry): entry is [string, boolean] => typeof entry[1] === 'boolean'
                )
            )
        )
        .catch({}),
    places: z
        .record(z.string(), z.unknown())
        .transform((held) =>
            Object.fromEntries(
                Object.entries(held).map(([cluster, paths]) => [
                    cluster,
                    Array.isArray(paths) ? paths.filter((one) => typeof one === 'string') : []
                ])
            )
        )
        .catch({})
}) satisfies z.ZodType<HpcViewState>;

/** The held state of a Live HPC pane, each missing or unreadable key read as its default. */
export function parseHpcState(raw: unknown): HpcViewState {
    return readAs(hpcStateShape, raw) ?? { ...HPC_DEFAULTS };
}

/** Whether one heading of one cluster is open: as the reader set it, else its default. */
export function sectionOpen(held: HpcViewState, cluster: string, section: HpcSection): boolean {
    return held.folds[`${cluster}/${section}`] ?? SECTION_DEFAULTS[section];
}

/** The state with one heading of one cluster folded the other way. */
export function toggledSection(
    held: HpcViewState,
    cluster: string,
    section: HpcSection
): HpcViewState {
    const key = `${cluster}/${section}`;
    return { ...held, folds: { ...held.folds, [key]: !sectionOpen(held, cluster, section) } };
}

/** The key of one partition's fold under one cluster's Cluster capacity. */
const partitionKey = (cluster: string, partition: string): string =>
    `${cluster}/partition:${partition}`;

/** Whether one partition of one cluster shows its node groups: as the reader set it, else not. */
export function partitionOpen(held: HpcViewState, cluster: string, partition: string): boolean {
    return held.folds[partitionKey(cluster, partition)] ?? false;
}

/** The state with one partition of one cluster folded the other way. */
export function toggledPartition(
    held: HpcViewState,
    cluster: string,
    partition: string
): HpcViewState {
    const key = partitionKey(cluster, partition);
    return { ...held, folds: { ...held.folds, [key]: !partitionOpen(held, cluster, partition) } };
}

/** The folders Go to folder opened under one cluster's Files, in the order they were opened. */
export function placesOf(held: HpcViewState, cluster: string): string[] {
    return held.places[cluster] ?? [];
}

/** The state with a folder opened under one cluster's Files, or taken out; once each. */
export function withPlace(
    held: HpcViewState,
    cluster: string,
    path: string,
    kept: boolean
): HpcViewState {
    const others = placesOf(held, cluster).filter((one) => one !== path);
    const places = { ...held.places, [cluster]: kept ? [...others, path] : others };
    return { ...held, places };
}
