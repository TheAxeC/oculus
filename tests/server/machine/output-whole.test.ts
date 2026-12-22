// Layer 2, server tests, and layer 2 client state for the page's console. What the output panels
// and the logs keep whole: a host's output, a debug session's console on the server and on the
// page, a file's breakpoints, a Recover log on this Mac and on a cluster, and the sources a job
// script's scratch rule reads.

import { mkdirSync, realpathSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect } from 'vitest';
import { it, scratchDir } from '../../fixtures/scratch.ts';
import { Hub } from '../../../src/lib/server/core/channels.ts';
import { createOutput } from '../../../src/lib/server/machine/apps/host/output.ts';
import { ConsoleStore } from '../../../src/lib/server/machine/debug/console.ts';
import { fileRefusal } from '../../../src/lib/server/machine/debug/session/start.ts';
import { scratchRule } from '../../../src/lib/server/machine/hpc/scratch.ts';
import { shellWord } from '../../../src/lib/server/machine/pty/shell-word.ts';
import { clusterLogCommand } from '../../../src/lib/server/machine/runs/recover/cluster.ts';
import { readLog } from '../../../src/lib/server/machine/runs/recover/live/log.ts';
import { consoleAfter } from '../../../src/lib/state/system/machine/debug/debug.ts';

/** A line of a kilobyte. */
const KB_LINE = 'k'.repeat(1023);

describe('an output and a log', () => {
    it('keeps every line a host writes, however many and however long', () => {
        const output = createOutput();
        for (let at = 0; at < 1500; at += 1) output.write(`${String(at)} ${KB_LINE}\n`);
        output.write('x'.repeat(300 * 1024));
        const lines = output.lines();
        expect(lines).toHaveLength(1501);
        expect(lines[0]).toBe(`0 ${KB_LINE}`);
        expect(lines[1500]).toHaveLength(300 * 1024);
    });

    it("keeps every line of a debug session's console, on the server and on the page", () => {
        const store = new ConsoleStore(new Hub());
        store.reset(1);
        const many = Array.from({ length: 12_000 }, (_, at) => ({
            kind: 'console' as const,
            text: String(at)
        }));
        store.add(many);
        expect(store.snapshot().lines).toHaveLength(12_000);
        store.close();
        const held = { session: 1, lines: many.slice(0, 9_000) };
        const after = consoleAfter(held, { session: 1, start: 9_000, lines: many.slice(9_000) });
        expect(after?.lines).toHaveLength(12_000);
    });

    it('takes the breakpoints of a file of any number of lines', () => {
        const root = scratchDir('oculus-breakpoints-');
        const lines = Array.from({ length: 12_000 }, (_, at) => ({ line: at + 1 }));
        expect(fileRefusal({ path: join(root, 'a.py'), lines }, [root], {})).toBeNull();
    });

    it('gives the whole Recover log', () => {
        const file = join(scratchDir('oculus-recover-log-'), 'k.log');
        writeFileSync(
            file,
            Array.from({ length: 300 }, (_, at) => `line ${String(at)}\n`).join('')
        );
        expect(readLog(file)).toHaveLength(300);
        const home = scratchDir('oculus-recover-home-');
        const place = { hub: 'main', key: 'eeg', folder: '~/data/eeg' };
        expect(clusterLogCommand(place, home, 'cluster')).toBe(
            `cat "$HOME"/${shellWord('data/eeg/recover.log')} 2>/dev/null`
        );
    });

    it('reads every file a job script sources, however many', async () => {
        const code = realpathSync(scratchDir('oculus-scratch-chain-'));
        mkdirSync(join(code, 'lib'));
        for (let at = 0; at < 25; at += 1) {
            const body =
                at === 24 ? 'cd /scratch/$SLURM_JOB_ID\n' : `source lib/f${String(at + 1)}.sh\n`;
            writeFileSync(join(code, 'lib', `f${String(at)}.sh`), body);
        }
        const script = join(code, 'job.sh');
        writeFileSync(script, '#!/bin/bash\nsource lib/f0.sh\n');
        const read = await scratchRule(script, code, '~/code', '/scratch');
        expect(read).toEqual({ root: '/scratch', named: true, unread: [] });
    });
});
