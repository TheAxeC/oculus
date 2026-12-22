// Layer 2, server tests. The output of an outside program (server/core/program.ts `run`), of a git
// command (server/core/git/run.ts `run`) and of tmux (server/machine/pty/tmux.ts `run`) is answered
// whole, however long: a program that writes 40 MiB answers its 40 MiB, and so do git showing a
// file of 40 MiB and tmux giving a history of 40 MiB, which is waited for as long as it takes. The
// repository, and the script that stands in for tmux, are made under the system temporary
// directory, with the machine's git configuration replaced.

import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect } from 'vitest';
import { run } from '../../../src/lib/server/core/program.ts';
import { run as runGit, TIMEOUT_MS } from '../../../src/lib/server/core/git/run.ts';
import { captureArgs } from '../../../src/lib/server/machine/pty/panes/capture.ts';
import { run as runTmux } from '../../../src/lib/server/machine/pty/tmux.ts';
import { noCredentials } from '../../fixtures/doubles.ts';
import { it, scratchDir } from '../../fixtures/scratch.ts';
import { git, isolateGit, put, scratchRepo } from '../git/refs/repo.ts';

/** The bytes written, more than any output bound the runners held. */
const WRITTEN = 40 * 1024 * 1024;

isolateGit();

describe('the output of a command', () => {
    it("is a program's whole output, however long", async () => {
        const program = `process.stdout.write('x'.repeat(${String(WRITTEN)}))`;
        const ran = await run(process.execPath, ['-e', program], {});
        expect(ran.kind).toBe('done');
        expect(ran.kind === 'done' ? ran.stdout.length : 0).toBe(WRITTEN);
    });

    it("is git's whole output, however long", { tags: ['slow'] }, async () => {
        const root = scratchRepo();
        put(root, 'big.txt', 'x'.repeat(WRITTEN));
        git(root, 'add', 'big.txt');
        git(root, 'commit', '-q', '-m', 'Big');
        const done = await runGit(noCredentials(), root, ['show', 'HEAD:big.txt'], 4 * TIMEOUT_MS);
        expect([done.ok, done.text.length]).toEqual([true, WRITTEN]);
    });
});

describe('the history of a terminal', { tags: ['slow'] }, () => {
    /** The path of a program that stands in for tmux and runs these lines of shell. */
    function standIn(lines: string): string {
        const path = join(scratchDir('oculus-tmux-stand-in-'), 'tmux');
        writeFileSync(path, `#!/bin/sh\n${lines}\n`, { mode: 0o755 });
        return path;
    }

    it("is tmux's whole answer, however long", async () => {
        const binary = standIn(`head -c ${String(WRITTEN)} /dev/zero | tr '\\0' 'x'`);
        const text = await runTmux(captureArgs('s'), { binary });
        expect(text.length).toBe(WRITTEN);
    });

    it('is waited for past the time another tmux command is given', async () => {
        const binary = standIn('sleep 0.4\necho the first line');
        expect(await runTmux(captureArgs('s'), { binary }, 100)).toBe('the first line\n');
        await expect(runTmux(['list-sessions'], { binary }, 100)).rejects.toMatchObject({
            kind: 'timeout'
        });
    });
});
