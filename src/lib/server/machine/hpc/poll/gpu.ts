// Layer 2, server, pure. The GPUs of a cluster's jobs for Live HPC's job details: the command that
// reads a running job's GPUs on the job's own node, and the reading of what the cluster says of a
// job's GPUs, so each is exercised without ssh.
//
// A running job's GPUs are read with `nvidia-smi` started by `srun --jobid=<id> --overlap`, which
// runs it as a step of that job, on the node the job holds, beside the steps it runs; the login
// node the ssh reaches runs `srun` and `scontrol` alone and never `nvidia-smi`. `nvidia-smi`
// answers for every GPU of the node, each line opening with the GPU's index, so the same run asks
// `scontrol show job -d <id>` for the indexes the scheduler gave the job (`GRES=...(IDX:2)`, a list
// or a range such as `IDX:0-1,3`), and only those GPUs are the job's; a job whose answer names no
// index gets no reading. The job id is checked as digits with an optional array task (`_<n>`)
// before it reaches the command, and reaches it through the Files section's one quoting function,
// in single quotes. Each job's `scontrol` and `srun` run under the cluster's `timeout` in a
// subshell of the job's own, all jobs at once, and the subshell prints both answers after a mark
// holding the job's place in the list in one `printf`, so a node that does not answer costs its
// own time limit and no other job's.
//
// A finished job's GPUs are sacct's: `AllocTRES` names the GPUs it held (`gres/gpu:<type>=<n>`,
// and `gres/gpu=<n>` beside it), and `TRESUsageInAve` and `TRESUsageInMax` their use and memory
// (`gres/gpuutil`, `gres/gpumem`) where the cluster's accounting records them.
import { quoted } from '../files/remote.ts';
import type { HpcGpuReading } from '../../../../data/model/index.ts';

/** A job id the GPU read takes: digits, with an optional array task. */
const GPU_JOB = /^\d+(_\d+)?$/;

/** Seconds one job's `srun` is given on the cluster. */
const SRUN_SECS = 8;

/** The mark before one job's answer, closed by `@@` after the job's place in the list. */
const SEC_GPU = '@@oculus:gpu=';

/** The query `nvidia-smi` answers, one line per GPU: its index, use, and memory used and in all. */
const QUERY =
    'nvidia-smi --query-gpu=index,utilization.gpu,memory.used,memory.total --format=csv,noheader';

/** Whether a job id is one the GPU read takes. */
function gpuJobId(id: string): boolean {
    return GPU_JOB.test(id);
}

/**
 * The command that reads the GPUs of the jobs, each on its own node, in one run; a job id of
 * another shape is left out. Empty when no id is left.
 */
export function gpuCommand(ids: readonly string[]): string {
    const lines = ids.flatMap((id, at) =>
        gpuJobId(id)
            ? [
                  `( oculus_idx=$(timeout ${SRUN_SECS} scontrol show job -d ${quoted(id)} 2>/dev/null); oculus_gpu=$(timeout ${SRUN_SECS} srun --jobid=${quoted(id)} --overlap ${QUERY} 2>/dev/null); printf '%s\\n%s\\n%s\\n' '${SEC_GPU}${at}@@' "$oculus_idx" "$oculus_gpu" ) &`
              ]
            : []
    );
    return lines.length === 0 ? '' : [...lines, 'wait'].join('\n');
}

/**
 * One line of `nvidia-smi`'s answer, `2, 45 %, 1234 MiB, 40960 MiB`: the GPU's index and its
 * reading, or null for another line.
 */
function parseGpuLine(line: string): { index: number; reading: HpcGpuReading } | null {
    const found =
        /^\s*(\d+)\s*,\s*(\d+)\s*%?\s*,\s*(\d+)\s*(?:MiB)?\s*,\s*(\d+)\s*(?:MiB)?\s*$/.exec(line);
    if (found === null) return null;
    return {
        index: Number(found[1]),
        reading: { util: Number(found[2]), used: Number(found[3]), total: Number(found[4]) }
    };
}

/**
 * The GPU indexes a line of `scontrol show job -d` gives the job on a node,
 * `GRES=gpu:a40:2(IDX:0-1,3)`; empty for a line that names none.
 */
function jobIndexes(line: string): number[] {
    const found = /(?:^|\s)GRES=\S*\(IDX:([\d,-]+)\)/.exec(line);
    if (found === null) return [];
    return found[1].split(',').flatMap((part) => {
        const [from, to] = part.split('-').map(Number);
        if (!Number.isInteger(from)) return [];
        const last = Number.isInteger(to) ? to : from;
        return Array.from({ length: Math.max(0, last - from + 1) }, (_, step) => from + step);
    });
}

/**
 * The readings of the answer to `gpuCommand`, by job id: each GPU line its `nvidia-smi` printed
 * whose index is one `scontrol` gave the job, and no entry for a job left with none.
 */
export function parseGpuAnswer(
    output: string,
    ids: readonly string[]
): Map<string, HpcGpuReading[]> {
    const sections = new Map<number, string[]>();
    let at = -1;
    for (const line of output.split('\n')) {
        if (line.startsWith(SEC_GPU)) {
            at = Number(line.slice(SEC_GPU.length).replace(/@+$/, ''));
            continue;
        }
        sections.set(at, [...(sections.get(at) ?? []), line]);
    }
    const found = new Map<string, HpcGpuReading[]>();
    for (const [place, lines] of sections) {
        const id = ids[place] as string | undefined;
        if (id === undefined) continue;
        const given = new Set(lines.flatMap(jobIndexes));
        const readings = lines.flatMap((line) => {
            const gpu = parseGpuLine(line);
            return gpu !== null && given.has(gpu.index) ? [gpu.reading] : [];
        });
        if (readings.length > 0) found.set(id, readings);
    }
    return found;
}

/** The value of one key of a TRES list (`cpu=4,gres/gpu=1,mem=16G`), or empty when it is absent. */
export function tresValue(tres: string, key: string): string {
    for (const part of tres.split(',')) {
        const sign = part.indexOf('=');
        if (sign > 0 && part.slice(0, sign) === key) return part.slice(sign + 1);
    }
    return '';
}

/**
 * The GPUs a job held, read from its `AllocTRES`: their count, and their type where a
 * `gres/gpu:<type>` names one; null for a job that held none.
 */
export function heldGpus(tres: string): { count: number; type: string } | null {
    let type = '';
    let typed = 0;
    for (const part of tres.split(',')) {
        const found = /^gres\/gpu:([^=]+)=(\d+)$/.exec(part);
        if (found !== null && Number(found[2]) > 0) {
            type = type === '' ? found[1] : type;
            typed += Number(found[2]);
        }
    }
    const count = Number(tresValue(tres, 'gres/gpu')) || typed;
    return count > 0 ? { count, type } : null;
}
