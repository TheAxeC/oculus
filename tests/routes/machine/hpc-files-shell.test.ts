// Layer 2, route tests. The remote commands of the Live HPC Files route (G169), run as the cluster
// would run them, in a local `sh` over a temporary folder and with no ssh. A save writes only a
// file unchanged since it was read, keeps the file's mode and writes through a symlink to its
// target; a file changed since it was read exits with `CHANGED_CODE` and is left as it was; a name
// holding a backslash or a newline saves; a write that fails part way leaves no `.oculus-save`
// file. An upload replaces a file whole, and one that fails part way leaves a file it replaces as
// it was and no partial file. A folder that can be entered and not read lists as the words of
// `find`, not as an empty folder.
//
// The machine's own programs stand in for the cluster's GNU coreutils and findutils, and differ
// from them in three ways the rows go around. macOS's `sha256sum` does not escape a name holding a
// backslash or a newline as GNU's does, which the command never meets, since it hashes the file's
// input stream; the rows check that the hash read that way matches. macOS's `find` has no
// `-printf`, so the listing row runs a stand-in `find` that drops `-printf` and its format and
// runs the machine's own, which fails on an unreadable folder as GNU's does. macOS's `readlink -f`
// prints the target of a symlink whose target is missing and exits 1, where GNU's exits 0, so no
// row saves through such a link; the symlink row's target exists, which both read alike.
//
// It does not run ssh or a cluster's shell, which only a cluster has.
//
// @module-tag slow: every case runs the command in a local sh.

import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
    chmodSync,
    lstatSync,
    mkdirSync,
    mkdtempSync,
    readdirSync,
    readFileSync,
    rmSync,
    statSync,
    symlinkSync,
    writeFileSync
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
    CHANGED_CODE,
    listCommand,
    parseList,
    uploadCommand,
    writeCommand
} from '../../../src/lib/server/machine/hpc/files/remote.ts';

/** The folders the rows made, removed after each row. */
const made: string[] = [];

afterEach(() => {
    for (const folder of made.splice(0)) {
        for (const name of readdirSync(folder)) chmodSync(join(folder, name), 0o700);
        rmSync(folder, { recursive: true, force: true });
    }
});

/** A new empty folder for one row. */
function folder(): string {
    const dir = mkdtempSync(join(tmpdir(), 'oculus-hpc-files-'));
    made.push(dir);
    return dir;
}

/** The hash of a text as the route sends it as `base`. */
const hashOf = (text: string): string => createHash('sha256').update(text).digest('hex');

/** Run a command in a local `sh` in a folder, with `input` on its input stream. */
function sh(dir: string, command: string, input = '', env: NodeJS.ProcessEnv = process.env) {
    const ran = spawnSync('sh', ['-c', command], { cwd: dir, input, encoding: 'utf8', env });
    return { code: ran.status, stdout: ran.stdout, stderr: ran.stderr };
}

/** The mode bits of a file. */
const modeOf = (path: string): number => statSync(path).mode & 0o777;

describe('the save command of a cluster file', () => {
    it('saves a file unchanged since it was read and keeps its mode (G169)', () => {
        const dir = folder();
        writeFileSync(join(dir, 'run.sh'), 'old\n');
        chmodSync(join(dir, 'run.sh'), 0o755);
        const ran = sh(dir, writeCommand('run.sh', hashOf('old\n'), false), 'new\n');
        expect({
            code: ran.code,
            text: readFileSync(join(dir, 'run.sh'), 'utf8'),
            mode: modeOf(join(dir, 'run.sh')),
            left: readdirSync(dir)
        }).toEqual({ code: 0, text: 'new\n', mode: 0o755, left: ['run.sh'] });
    });

    it('writes through a symlink to its target and leaves the link (G169)', () => {
        const dir = folder();
        mkdirSync(join(dir, 'real'));
        writeFileSync(join(dir, 'real', 'notes.txt'), 'old\n');
        symlinkSync(join('real', 'notes.txt'), join(dir, 'notes.txt'));
        const ran = sh(dir, writeCommand('notes.txt', hashOf('old\n'), false), 'new\n');
        expect({
            code: ran.code,
            link: lstatSync(join(dir, 'notes.txt')).isSymbolicLink(),
            target: readFileSync(join(dir, 'real', 'notes.txt'), 'utf8'),
            left: readdirSync(join(dir, 'real'))
        }).toEqual({ code: 0, link: true, target: 'new\n', left: ['notes.txt'] });
    });

    it('exits with the changed code and leaves a file changed since it was read as it was (G169)', () => {
        const dir = folder();
        writeFileSync(join(dir, 'a.txt'), 'changed on the cluster\n');
        const ran = sh(dir, writeCommand('a.txt', hashOf('old\n'), false), 'new\n');
        expect({
            code: ran.code,
            text: readFileSync(join(dir, 'a.txt'), 'utf8'),
            left: readdirSync(dir)
        }).toEqual({ code: CHANGED_CODE, text: 'changed on the cluster\n', left: ['a.txt'] });
    });

    it.each(['a\\b.txt', 'a\nb.txt'])('saves the file named %j (G169)', (name) => {
        const dir = folder();
        writeFileSync(join(dir, name), 'old\n');
        const ran = sh(dir, writeCommand(name, hashOf('old\n'), false), 'new\n');
        expect({
            code: ran.code,
            text: readFileSync(join(dir, name), 'utf8'),
            left: readdirSync(dir)
        }).toEqual({ code: 0, text: 'new\n', left: [name] });
    });

    it('makes a new file with the default mode, and refuses a new file over one there (G169)', () => {
        const dir = folder();
        const fresh = sh(dir, writeCommand('new.txt', undefined, true), 'new\n');
        sh(dir, 'touch -- plain.txt');
        const taken = sh(dir, writeCommand('new.txt', undefined, true), 'other\n');
        expect({
            made: fresh.code,
            mode: modeOf(join(dir, 'new.txt')),
            taken: taken.code,
            text: readFileSync(join(dir, 'new.txt'), 'utf8')
        }).toEqual({
            made: 0,
            mode: modeOf(join(dir, 'plain.txt')),
            taken: CHANGED_CODE,
            text: 'new\n'
        });
    });

    it('leaves no .oculus-save file when the write fails part way (G169)', () => {
        const dir = folder();
        writeFileSync(join(dir, 'a.txt'), 'old\n');
        // A file size limit of one block lets the copy of the four bytes through and stops the
        // write of the text part way, as a full quota does.
        const command = `ulimit -f 1; ${writeCommand('a.txt', hashOf('old\n'), false)}`;
        const ran = sh(dir, command, 'x'.repeat(8192));
        expect({
            failed: ran.code !== 0 && ran.code !== CHANGED_CODE,
            text: readFileSync(join(dir, 'a.txt'), 'utf8'),
            left: readdirSync(dir)
        }).toEqual({ failed: true, text: 'old\n', left: ['a.txt'] });
    });
});

describe('the upload command of a cluster file', () => {
    /** The base64 of a text, as the route sends an upload's bytes. */
    const base64Of = (text: string): string => Buffer.from(text).toString('base64');

    it('replaces a file whole and leaves no neighbour (G169)', () => {
        const dir = folder();
        writeFileSync(join(dir, 'data.csv'), 'old\n');
        const ran = sh(dir, uploadCommand('data.csv', true), base64Of('new\n'));
        expect({
            code: ran.code,
            text: readFileSync(join(dir, 'data.csv'), 'utf8'),
            left: readdirSync(dir)
        }).toEqual({ code: 0, text: 'new\n', left: ['data.csv'] });
    });

    it('leaves a file it replaces as it was and no partial file when it fails part way (G169)', () => {
        const dir = folder();
        writeFileSync(join(dir, 'data.csv'), 'old\n');
        // A file size limit of one block lets the copy of the four bytes through and stops the
        // write of the upload part way, as a full quota does.
        const command = `ulimit -f 1; ${uploadCommand('data.csv', true)}`;
        const ran = sh(dir, command, base64Of('x'.repeat(8192)));
        expect({
            failed: ran.code !== 0,
            text: readFileSync(join(dir, 'data.csv'), 'utf8'),
            left: readdirSync(dir)
        }).toEqual({ failed: true, text: 'old\n', left: ['data.csv'] });
    });

    it('leaves no file when the upload of a new file fails part way (G169)', () => {
        const dir = folder();
        const command = `ulimit -f 1; ${uploadCommand('new.bin', false)}`;
        const ran = sh(dir, command, base64Of('x'.repeat(8192)));
        expect({ failed: ran.code !== 0, left: readdirSync(dir) }).toEqual({
            failed: true,
            left: []
        });
    });
});

describe('the listing command of a cluster folder', () => {
    const root = process.getuid?.() === 0;

    it.skipIf(root)(
        'says the words of find for a folder that can be entered and not read (G169)',
        () => {
            const dir = folder();
            mkdirSync(join(dir, 'locked'));
            chmodSync(join(dir, 'locked'), 0o100);
            const printf = sh(dir, "find . -maxdepth 0 -printf ''").code === 0;
            const bin = join(dir, 'bin');
            mkdirSync(bin);
            const real = sh(dir, 'command -v find').stdout.trim();
            writeFileSync(
                join(bin, 'find'),
                '#!/bin/sh\nfor a; do shift; if [ "$skip" = 1 ]; then skip=0; continue; fi; ' +
                    'if [ "$a" = -printf ]; then skip=1; continue; fi; set -- "$@" "$a"; done; ' +
                    `exec ${real} "$@"\n`
            );
            chmodSync(join(bin, 'find'), 0o755);
            const env = printf
                ? process.env
                : { ...process.env, PATH: `${bin}:${process.env.PATH ?? ''}` };
            const ran = sh(dir, listCommand(['locked']), '', env);
            const read = parseList(ran.stdout, ['locked']).at(0);
            expect({
                failed: read !== undefined && 'error' in read,
                words: read !== undefined && 'error' in read ? read.error : ''
            }).toEqual({
                failed: true,
                words: expect.stringContaining('Permission denied') as string
            });
        }
    );
});
