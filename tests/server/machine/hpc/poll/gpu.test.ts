// Layer 2, server tests. The GPUs of Live HPC's jobs (poll/gpu.ts): an `nvidia-smi` line, the
// GPUs a finished job held from its `AllocTRES` with and without a GPU, and their use and memory
// from `TRESUsageInAve` and `TRESUsageInMax` with and without `gres/gpuutil`, each read from text
// in the form the cluster prints it. A poll whose queue holds a running job asking for a GPU reads
// that job's GPUs in one more run of the watcher's runner, on the cluster's own connection, where
// the command, run by a local `sh` with stand-ins for `timeout`, `scontrol`, `srun` and
// `nvidia-smi`, starts `nvidia-smi` only as a step of the job (`srun --jobid=<id> --overlap`), the
// id one word, and never on the login node, and keeps of the node's GPUs only those whose index
// `scontrol` gave the job; a job id of another shape reaches no command.
//
// It does not run ssh, `srun` or `nvidia-smi` on a cluster, which only a cluster has.

import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, vi } from 'vitest';
import type { HpcPayload } from '../../../../../src/lib/data/model/index.ts';
import { watchHpc } from '../../../../../src/lib/server/machine/hpc/poll.ts';
import {
    gpuCommand,
    heldGpus,
    parseGpuAnswer
} from '../../../../../src/lib/server/machine/hpc/poll/gpu.ts';
import {
    parseSacct,
    SEC_CONNECTED,
    SEC_RC,
    SEC_SACCT,
    SEC_SACCT_RC,
    SEC_SINFO,
    SEC_SINFO_RC
} from '../../../../../src/lib/server/machine/hpc/poll/parse.ts';
import type { Connection, Runner } from '../../../../../src/lib/server/machine/hpc/ssh.ts';
import { it, scratchDir } from '../../../../fixtures/scratch.ts';
import { clusterOptions } from '../watch-options.ts';

/** A finished job's line of `sacct -P`, its fields in the order the poll asks for them. */
function sacctLine(id: string, allocTres: string, ave: string, max: string): string {
    return [
        id,
        id.includes('.') ? 'batch' : 'train',
        'COMPLETED',
        '0:0',
        '01:00:00',
        '2026-12-19T10:00:00',
        '16G',
        id.includes('.') ? '8G' : '',
        '00:30:00',
        '8',
        '1',
        '3600',
        'gpu',
        allocTres,
        ave,
        max,
        '2026-12-19T09:00:00'
    ].join('|');
}

const WITH_GPU = 'billing=8,cpu=8,gres/gpu:a40=2,gres/gpu=2,mem=16G,node=1';
const NO_GPU = 'billing=8,cpu=8,mem=16G,node=1';
const AVE_UTIL =
    'cpu=00:30:00,energy=0,fs/disk=52428800,gres/gpumem=2048M,gres/gpuutil=63,mem=8G,pages=0,vmem=9G';
const MAX_UTIL =
    'cpu=00:30:00,energy=0,fs/disk=52428800,gres/gpumem=3072M,gres/gpuutil=97,mem=8G,pages=0,vmem=9G';
const AVE_PLAIN = 'cpu=00:30:00,energy=0,fs/disk=52428800,mem=8G,pages=0,vmem=9G';

describe('the GPU readers of Live HPC', () => {
    it('reads an nvidia-smi line as its use and its memory used and in all, and no other line (G171)', () => {
        const answer = parseGpuAnswer(
            [
                '@@oculus:gpu=0@@',
                '   Nodes=node7 CPU_IDs=0-7 Mem=16384 GRES=gpu:a40:2(IDX:0-1)',
                '0, 45 %, 1234 MiB, 40960 MiB',
                '1, 0 %, 0 MiB, 81920 MiB',
                '@@oculus:gpu=1@@',
                '   Nodes=node8 CPU_IDs=0-7 Mem=16384 GRES=gpu:1(IDX:0)',
                'No devices were found',
                ''
            ].join('\n'),
            ['7', '8']
        );
        expect(Object.fromEntries(answer)).toEqual({
            '7': [
                { util: 45, used: 1234, total: 40960 },
                { util: 0, used: 0, total: 81920 }
            ]
        });
    });

    it.each([
        {
            row: "a node of four GPUs, one of them the job's",
            idx: '   JOB_GRES=gpu:turing:1\n     Nodes=ctit084 CPU_IDs=32-35 Mem=0 GRES=gpu:turing:1(IDX:2)',
            read: [{ util: 30, used: 900, total: 23040 }]
        },
        {
            row: "the job's GPUs as a list and a range",
            idx: '     Nodes=node7 CPU_IDs=0-7 Mem=0 GRES=gpu:a40:3(IDX:0,2-3)',
            read: [
                { util: 10, used: 100, total: 23040 },
                { util: 30, used: 900, total: 23040 },
                { util: 40, used: 1200, total: 23040 }
            ]
        },
        { row: 'no index named for the job', idx: '   JOB_GRES=gpu:turing:1', read: undefined }
    ])(
        "keeps of the node's GPUs only those scontrol gives the job: $row (G171)",
        ({ idx, read }) => {
            const answer = parseGpuAnswer(
                [
                    '@@oculus:gpu=0@@',
                    idx,
                    '0, 10 %, 100 MiB, 23040 MiB',
                    '1, 20 %, 500 MiB, 23040 MiB',
                    '2, 30 %, 900 MiB, 23040 MiB',
                    '3, 40 %, 1200 MiB, 23040 MiB'
                ].join('\n'),
                ['904132_2']
            );
            expect(answer.get('904132_2')).toEqual(read);
        }
    );

    it('reads the GPUs an AllocTRES holds, with their type, and none from one without a GPU (G171)', () => {
        expect([
            heldGpus(WITH_GPU),
            heldGpus('billing=4,cpu=4,gres/gpu=1,mem=16G,node=1'),
            heldGpus(NO_GPU)
        ]).toEqual([{ count: 2, type: 'a40' }, { count: 1, type: '' }, null]);
    });

    it('reads the use and memory of a job with gpuutil, none of one without, and no use line for a job with no GPU (G171)', () => {
        const recent = parseSacct(
            [
                sacctLine('100', WITH_GPU, '', ''),
                sacctLine('100.batch', '', AVE_UTIL, MAX_UTIL),
                sacctLine('200', WITH_GPU, '', ''),
                sacctLine('200.batch', '', AVE_PLAIN, AVE_PLAIN),
                sacctLine('300', NO_GPU, '', ''),
                sacctLine('300.batch', '', AVE_PLAIN, AVE_PLAIN)
            ].join('\n')
        );
        expect(recent.map((row) => ({ id: row.id, held: row.gpuHeld, use: row.gpuUse }))).toEqual([
            { id: '100', held: { count: 2, type: 'a40' }, use: { util: 63, mem: '3.0G' } },
            { id: '200', held: { count: 2, type: 'a40' }, use: null },
            { id: '300', held: null, use: null }
        ]);
    });

    it("reads each job's answer after its mark, and leaves out an id of another shape (G7, G171)", () => {
        const ids = ['123_4', '123.batch', '456'];
        const command = gpuCommand(ids);
        const answer = parseGpuAnswer(
            [
                '@@oculus:gpu=2@@',
                '   Nodes=node9 GRES=gpu:1(IDX:0)',
                '0, 10 %, 100 MiB, 40960 MiB',
                '@@oculus:gpu=0@@',
                '   Nodes=node7 GRES=gpu:a40:2(IDX:0-1)',
                '0, 45 %, 1234 MiB, 40960 MiB',
                '1, 50 %, 2000 MiB, 40960 MiB'
            ].join('\n'),
            ids
        );
        expect({
            marks: command.match(/@@oculus:gpu=\d+@@/g),
            refused: command.includes('123.batch'),
            answer: Object.fromEntries(answer)
        }).toEqual({
            marks: ['@@oculus:gpu=0@@', '@@oculus:gpu=2@@'],
            refused: false,
            answer: {
                '123_4': [
                    { util: 45, used: 1234, total: 40960 },
                    { util: 50, used: 2000, total: 40960 }
                ],
                '456': [{ util: 10, used: 100, total: 40960 }]
            }
        });
    });
});

describe("the GPU read of a poll's running jobs", { tags: ['slow'] }, () => {
    /** A queue line of `squeue -o`, its thirteen fields. */
    const queueLine = (id: string, state: string, gres: string): string =>
        `${id}|train|gpu|${state}|0:10|1:00:00|1|8|${gres}|16G|100|N/A|node7`;

    it("runs nvidia-smi as a step of each running GPU job on the cluster's own connection, the id one word, and never on the login node (G7, G171)", async () => {
        const dir = scratchDir('oculus-hpc-gpu-');
        const log = join(dir, 'srun.log');
        const login = join(dir, 'login.log');
        // `timeout` runs what follows its seconds; `scontrol` answers that the scheduler gave the
        // job GPU 1 of its node; `srun` writes the words it was handed, one a line, and answers as
        // nvidia-smi on a node of two GPUs would; `nvidia-smi` on the login node writes that it
        // ran there.
        writeFileSync(join(dir, 'timeout'), '#!/bin/sh\nshift\nexec "$@"\n');
        writeFileSync(
            join(dir, 'scontrol'),
            "#!/bin/sh\necho '   Nodes=node7 CPU_IDs=0-7 Mem=16384 GRES=gpu:a40:1(IDX:1)'\n"
        );
        writeFileSync(
            join(dir, 'srun'),
            `#!/bin/sh\nprintf '%s\\n' "$@" '--' >> '${log}'\nprintf '0, 99 %%, 30000 MiB, 40960 MiB\\n1, 45 %%, 1234 MiB, 40960 MiB\\n'\n`
        );
        writeFileSync(join(dir, 'nvidia-smi'), `#!/bin/sh\necho ran >> '${login}'\n`);
        for (const name of ['timeout', 'scontrol', 'srun', 'nvidia-smi']) {
            chmodSync(join(dir, name), 0o755);
        }
        const queue = [
            queueLine('123_4', 'RUNNING', 'gres/gpu:a40:1'),
            queueLine('456', 'RUNNING', 'N/A'),
            queueLine('789', 'PENDING', 'gres/gpu:1')
        ].join('\n');
        const batch = `${SEC_CONNECTED}\n${queue}\n${SEC_RC}0\n${SEC_SACCT}\n${SEC_SACCT_RC}0\n${SEC_SINFO}\n${SEC_SINFO_RC}0\n`;
        const asked: { connection: Connection; command: string }[] = [];
        const runner: Runner = (connection, command) => {
            if (command.includes('srun')) {
                asked.push({ connection, command });
                const ran = spawnSync('sh', ['-c', command], {
                    encoding: 'utf8',
                    env: { ...process.env, PATH: `${dir}:${process.env.PATH ?? ''}` }
                });
                return Promise.resolve({
                    stdout: ran.stdout,
                    stderr: ran.stderr,
                    code: ran.status ?? 1
                });
            }
            if (command.startsWith('quota')) {
                return Promise.resolve({ stdout: '', stderr: '', code: 1 });
            }
            return Promise.resolve({ stdout: batch, stderr: '', code: 0 });
        };
        let latest: HpcPayload | undefined;
        let read: (payload: HpcPayload) => void = () => undefined;
        const answered = new Promise<HpcPayload>((done) => (read = done));
        const out = {
            publish: (payload: HpcPayload) => {
                latest = payload;
                if (payload.jobs.some((job) => job.gpuRead !== undefined)) read(payload);
            },
            latest: () => latest
        };
        vi.useFakeTimers({ toFake: ['Date'] });
        const watcher = watchHpc(out, { ...clusterOptions(), runner });
        try {
            await watcher.refresh();
            const payload = await answered;
            // Each poll reads once, so the watcher's first poll and the refresh may each have read.
            const steps = readFileSync(log, 'utf8')
                .split('--\n')
                .filter((block) => block !== '')
                .map((block) => block.split('\n').filter((word) => word !== ''));
            expect({
                hosts: asked.map((one) => one.connection.host),
                steps,
                login: existsSync(login),
                read: payload.jobs.map((job) => [job.id, job.gpuRead])
            }).toEqual({
                hosts: asked.map(() => 'cluster'),
                steps: asked.map(() => [
                    '--jobid=123_4',
                    '--overlap',
                    'nvidia-smi',
                    '--query-gpu=index,utilization.gpu,memory.used,memory.total',
                    '--format=csv,noheader'
                ]),
                login: false,
                read: [
                    ['123_4', [{ util: 45, used: 1234, total: 40960 }]],
                    ['456', undefined],
                    ['789', undefined]
                ]
            });
        } finally {
            watcher.close();
            vi.useRealTimers();
        }
    });
});
