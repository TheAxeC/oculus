// Layer 2, client state. The words of one job of Live HPC. In a narrow pane a job is one line
// drawn as a session row and its details open under it: the colour of its dot, its array task,
// what its line says at the right (the time over the limit in the cluster's own form, a finished
// job's run time, or the end word of a job that did not complete, in its colour), and its details
// as label and value lines with what the wide table shows for its state, and a GPU line for a job
// that holds or held a GPU. In a wide pane the GPU column of the Pending and Running table and of
// the Finished table says the same GPU words (`queueGpu`, `finishedGpu`). Chosen here so the view
// only draws them.
import type { HpcJob, HpcRecent } from '../../../../data/model/index.ts';
import { plural, t } from '../../../shared/words/text.ts';
import { efficiencyTone, outcomeTone, outcomeWords, startLabel, stateTone } from './hpc.ts';

/** One line of a job's details: its label, its value and the colour of the value, if any. */
export type JobDetail = { key: string; label: string; value: string; tone?: string };

/** What a job's line says at its right, and its colour where it has one. */
export type JobEnd = { words: string; tone?: string };

/** A value as the cluster gave it, or the word for none where it gave none. */
const filled = (value: string): string => (value === '' ? t('hpc.none') : value);

/** The colour of a job's dot: its queue state's, or a finished job's outcome's. */
export function dotTone(state: string, finished: boolean): string {
    return finished ? outcomeTone(state) : stateTone(state);
}

/**
 * The array task of a job id, shown muted after the name: `_0` for `123_0`, the bracket of tasks
 * for `123_[30,36,40]`, empty for a job that is no array task.
 */
export function arrayTask(id: string): string {
    const found = /^\d+_(.+)$/.exec(id);
    if (found === null) return '';
    return found[1].startsWith('[') ? found[1] : `_${found[1]}`;
}

/** A queued job's line end: its time over its limit as the cluster writes them, else its time. */
export function queueEnd(job: Pick<HpcJob, 'time' | 'limit'>): JobEnd {
    return { words: job.limit === '' ? job.time : t('hpc.line_time', job.time, job.limit) };
}

/**
 * A finished job's line end: its run time when it completed, else its end word in its colour
 * (Cancelled grey, every other end state red).
 */
export function finishedEnd(row: Pick<HpcRecent, 'state' | 'elapsed'>): JobEnd {
    if (row.state === 'COMPLETED') return { words: row.elapsed };
    return { words: outcomeWords(row.state, '0:0'), tone: outcomeTone(row.state) };
}

/**
 * A finished job's start or end as the accounting gives it, in the form `startLabel` gives, or
 * none where the job never reached it (`Unknown`, `None`).
 */
export function finishedTime(value: string): string {
    return value === 'Unknown' || value === 'None' ? t('hpc.none') : filled(startLabel(value));
}

/** A pending job's start: the scheduler's estimate marked as one, else its own word, or none. */
function startWords(value: string): string {
    const shown = startLabel(value);
    return shown !== value ? t('hpc.start_estimate', shown) : filled(value);
}

/** What a queued job asks for: its nodes, CPUs, GPUs and memory. */
function asksWords(job: HpcJob): string {
    const nodes = Number(job.nodes) || 0;
    return t(
        'hpc.asks',
        plural('hpc.nodes', nodes, filled(job.nodes)),
        filled(job.cpus),
        job.gpus === '' ? '0' : job.gpus,
        filled(job.mem)
    );
}

/** A GiB figure of a MiB count, to one place. */
const gib = (mib: number): string => (mib / 1024).toFixed(1);

/**
 * A running job's GPU line: each GPU's use and memory as the last read on its node answered,
 * else the count it asks for while no read has answered; null for a job that asks for none.
 */
function liveGpuWords(job: Pick<HpcJob, 'gpus' | 'gpuRead'>): string | null {
    const count = Number(job.gpus) || 0;
    if (count === 0) return null;
    const read = job.gpuRead ?? [];
    if (read.length === 0) return plural('hpc.gpu_count', count, count);
    return read
        .map((one) => t('hpc.gpu_live', one.util, gib(one.used), gib(one.total)))
        .join(t('hpc.gpu_join'));
}

/** A finished job's GPUs: their count and type, null for a job that held none. */
function heldGpuWords(row: Pick<HpcRecent, 'gpuHeld'>): string | null {
    const held = row.gpuHeld;
    if (held === null) return null;
    return held.type === ''
        ? plural('hpc.gpu_count', held.count, held.count)
        : t('hpc.gpu_typed', held.type, held.count);
}

/**
 * The GPU cell of the wide Pending and Running table: a running job's GPU line where the poll has
 * read its GPUs, else the count the job asks for, or the word for none.
 */
export function queueGpu(job: Pick<HpcJob, 'state' | 'gpus' | 'gpuRead'>): string {
    if (job.state === 'RUNNING' && (job.gpuRead ?? []).length > 0) {
        return liveGpuWords(job) ?? filled(job.gpus);
    }
    return filled(job.gpus);
}

/**
 * The GPU cell of the wide Finished table: the count and type a job held, with their use and
 * memory where the cluster records them, or the word for none for a job that held no GPU.
 */
export function finishedGpu(row: Pick<HpcRecent, 'gpuHeld' | 'gpuUse'>): string {
    const held = heldGpuWords(row);
    if (held === null) return t('hpc.none');
    const use = gpuUseWords(row);
    return use === null ? held : t('hpc.gpu_held_use', held, use);
}

/** A finished job's GPU use and memory where the cluster records them, else null. */
function gpuUseWords(row: Pick<HpcRecent, 'gpuUse'>): string | null {
    const use = row.gpuUse;
    if (use === null) return null;
    if (use.util !== null && use.mem !== null) return t('hpc.gpu_use_both', use.util, use.mem);
    if (use.util !== null) return t('hpc.percent', use.util);
    return use.mem === null ? null : t('hpc.gpu_use_memory', use.mem);
}

/** The memory a finished job used of what it asked, with its percentage, or none. */
function memoryWords(row: HpcRecent): string {
    return row.memPct === null
        ? t('hpc.none')
        : t('hpc.memory_efficiency', row.memUsed, row.memReq, row.memPct);
}

/** A detail line with no colour of its own. */
const line = (key: string, label: string, value: string): JobDetail => ({ key, label, value });

/** The GPU line of a detail list, or none. */
const gpuLine = (words: string | null): JobDetail[] =>
    words === null ? [] : [line('gpu', t('hpc.detail_gpu'), words)];

/**
 * A queued job's details: a pending job's Job, Start, Reason, Partition and Asks; a running job's
 * Job, Started, Partition and Asks, then its GPU line.
 */
export function queueDetails(job: HpcJob, pending: boolean): JobDetail[] {
    const job_ = line('job', t('hpc.detail_job'), job.id);
    const partition = line('partition', t('hpc.detail_partition'), filled(job.partition));
    const asks = line('asks', t('hpc.detail_asks'), asksWords(job));
    if (pending) {
        return [
            job_,
            line('start', t('hpc.detail_start'), startWords(job.start)),
            line('reason', t('hpc.detail_reason'), filled(job.reason)),
            partition,
            asks
        ];
    }
    return [
        job_,
        line('started', t('hpc.detail_started'), filled(startLabel(job.start))),
        partition,
        asks,
        ...gpuLine(liveGpuWords(job))
    ];
}

/**
 * A finished job's details: Job, State (its outcome with a non-zero exit, in its colour), Ran,
 * Memory (used of asked with its percentage) and CPU use, each efficiency in its colour, and
 * Partition, then its GPU line and the GPUs' use where the cluster records it.
 */
export function finishedDetails(row: HpcRecent): JobDetail[] {
    const use = gpuUseWords(row);
    return [
        line('job', t('hpc.detail_job'), row.id),
        {
            key: 'state',
            label: t('hpc.detail_state'),
            value: outcomeWords(row.state, row.exit),
            tone: outcomeTone(row.state)
        },
        line('ran', t('hpc.detail_ran'), filled(row.elapsed)),
        line('started', t('hpc.detail_started'), finishedTime(row.start)),
        line('ended', t('hpc.detail_ended'), finishedTime(row.end)),
        {
            key: 'memory',
            label: t('hpc.detail_memory'),
            value: memoryWords(row),
            tone: efficiencyTone(row.memPct)
        },
        {
            key: 'cpu',
            label: t('hpc.detail_cpu'),
            value: row.cpuPct === null ? t('hpc.none') : t('hpc.percent', row.cpuPct),
            tone: efficiencyTone(row.cpuPct)
        },
        line('partition', t('hpc.detail_partition'), filled(row.partition)),
        ...gpuLine(heldGpuWords(row)),
        ...(use === null ? [] : [line('gpu_use', t('hpc.detail_gpu_use'), use)])
    ];
}
