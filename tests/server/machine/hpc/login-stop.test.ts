// Layer 2, server tests. The Stop of a row of Live HPC's Login node (poll/login.ts): what a request
// may name as the row, and the command that stops it. A tmux and a screen command are run by a
// local `sh` with stand-ins for `timeout`, `tmux` and `screen` that print the words they were
// given, so a session name holding a quote, a space, a semicolon or a command substitution is seen
// to reach the program as one word and to run nothing; a program is sent `kill` by its id alone.
//
// It does not run ssh, tmux or screen on a cluster, which only a cluster has.

import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
    loginStopCommand,
    loginStopOf
} from '../../../../src/lib/server/machine/hpc/poll/login.ts';

/**
 * A folder of stand-ins for `timeout`, `tmux` and `screen`, each printing its words, one a line.
 */
function standIns(): string {
    const folder = mkdtempSync(join(tmpdir(), 'oculus-login-stop-'));
    writeFileSync(join(folder, 'timeout'), '#!/bin/sh\nshift\nexec "$@"\n');
    for (const name of ['tmux', 'screen']) {
        writeFileSync(
            join(folder, name),
            `#!/bin/sh\necho ${name}\nfor a in "$@"; do echo "$a"; done\n`
        );
    }
    for (const name of ['timeout', 'tmux', 'screen']) chmodSync(join(folder, name), 0o755);
    return folder;
}

/** The words the stand-in program printed for one command, run in the folder of the stand-ins. */
function words(command: string, folder: string): string[] {
    const ran = spawnSync('sh', ['-c', command], {
        cwd: folder,
        env: { PATH: `${folder}:/usr/bin:/bin`, TMUX_TMPDIR: folder },
        encoding: 'utf8'
    });
    return ran.stdout.trimEnd().split('\n');
}

const HOSTILE = `it's; touch made $(touch made2) \`touch made3\``;

describe('the Stop of a row of the Login node (G172)', () => {
    it.each([
        ['a program id of letters', { kind: 'program', pid: '12a' }],
        ['a program id of 0', { kind: 'program', pid: '0' }],
        ['a program id with a command after it', { kind: 'program', pid: '12;reboot' }],
        ['a tmux socket that is a path', { kind: 'tmux', socket: '../x', name: 'main' }],
        ['the Recover socket', { kind: 'tmux', socket: 'oculus-recover', name: 'run' }],
        ['a tmux session with no name', { kind: 'tmux', socket: 'default', name: '' }],
        ['a tmux name holding a line break', { kind: 'tmux', socket: 'default', name: 'a\nb' }],
        ['a screen session not of the pid.name shape', { kind: 'screen', socket: 'main' }],
        ['another kind', { kind: 'shell', pid: '12' }],
        ['no row at all', 'kill 12']
    ])('names nothing for %s, so no command is made (G172)', (_case, value) => {
        expect(loginStopOf(value)).toBeNull();
    });

    it('sends kill to the program by its id alone (G172)', () => {
        const row = loginStopOf({ kind: 'program', pid: '4242' });
        expect(row).not.toBeNull();
        if (row !== null) expect(loginStopCommand(row)).toBe('kill 4242');
    });

    it('ends a tmux session on its socket in the tmux folder, its name one word that runs nothing (G172)', () => {
        const folder = standIns();
        const row = loginStopOf({ kind: 'tmux', socket: 'default', name: HOSTILE });
        expect(row).not.toBeNull();
        if (row === null) return;
        const said = words(loginStopCommand(row), folder);
        const uid = spawnSync('id', ['-u'], { encoding: 'utf8' }).stdout.trim();
        expect(said).toEqual([
            'tmux',
            '-S',
            join(folder, `tmux-${uid}`, 'default'),
            'kill-session',
            '-t',
            `=${HOSTILE}`
        ]);
        for (const made of ['made', 'made2', 'made3']) {
            expect(existsSync(join(folder, made))).toBe(false);
        }
    });

    it('tells a screen session to quit by its pid and name, one word (G172)', () => {
        const folder = standIns();
        const row = loginStopOf({ kind: 'screen', socket: "4242.it's" });
        expect(row).not.toBeNull();
        if (row === null) return;
        expect(words(loginStopCommand(row), folder)).toEqual([
            'screen',
            '-S',
            "4242.it's",
            '-X',
            'quit'
        ]);
    });
});
