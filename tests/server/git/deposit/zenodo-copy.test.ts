// Layer 4, server test. The files For review and Publish upload: the tree of the mirror's
// `origin/main`, the deposit's last pushed commit, never the code folder (G141). Each press is
// refused in plain words before any request while the mirror is not made or has no `origin/main`,
// while its HEAD holds commits `origin/main` lacks, and while the code folder's tree differs from
// `origin/main`'s; with all three equal, the upload holds exactly `origin/main`'s files, anonymised
// for For review as the copy's terms say.
//
// The Zenodo calls go to the fake of tests/fixtures/hubs/zenodo-answers.ts through the deposit's
// `fetch` option, so no request leaves the process. Every repository is made under the system
// temporary directory with the real git, and the machine's and the user's git configuration are
// replaced by an empty file (`isolateDepositGit`).
// @module-tag slow: its cases run real git over fixture mirrors, so npm test leaves it out.

import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect } from 'vitest';
import type { DepositOptions } from '../../../../src/lib/server/git/deposit/deposit.ts';
import { ignoreText } from '../../../../src/lib/server/git/deposit/deposit-tree.ts';
import {
    zenodoPublish,
    zenodoReview
} from '../../../../src/lib/server/git/deposit/zenodo/zenodo.ts';
import type { WriteTarget } from '../../../../src/lib/server/edit/writes.ts';
import { it, scratchDir, test } from '../../../fixtures/scratch.ts';
import {
    depositTarget,
    gitIn,
    isolateDepositGit,
    offlineOptions,
    writeInside
} from '../../../fixtures/hubs/deposit-world.ts';
import { ZENODO_ADDRESS, fakeZenodo } from '../../../fixtures/hubs/zenodo-answers.ts';
import { TEXT } from '../../text.ts';

isolateDepositGit();

let dir = '';
let mirrors = '';
let into: WriteTarget;

/** The code folder of every project: two files shipped and one its .depositignore keeps out. */
const CODE = {
    'README.md': '# The alpha tools\n',
    'a.py': 'print("alpha")\n',
    '.depositignore': 'scratch/\n',
    'scratch/notes.txt': 'kept here alone\n'
};

function folderOf(name: string): string {
    return join(dir, 'hub', 'projects', name);
}

/**
 * A project `name` whose anonymised copy replaces `alpha` by `project`, with no team, so Publish
 * credits no creator and reaches the copy.
 */
function plant(name: string): void {
    const lines = [
        `id: ${name}`,
        'tier: research',
        'stage: exploring',
        `title: "The ${name} tools"`,
        'status:',
        '  line: "the line"',
        'code_availability:',
        '  status: deposited',
        `  repo: ${name}`,
        '  anonymize:',
        '    - { term: alpha, as: project }',
        ''
    ];
    writeInside(dir, folderOf(name), 'project.yml', lines.join('\n'));
    for (const [path, body] of Object.entries(CODE)) {
        writeInside(dir, join(folderOf(name), 'code'), path, body);
    }
}

/**
 * The files the deposit of a code folder holding CODE ships: the two files and the generated
 * .gitignore, the .depositignore and the folder it keeps out left behind.
 */
function shipped(name: string): Record<string, string> {
    const code = join(folderOf(name), 'code');
    const header = TEXT['server.deposit.ignore_header'];
    return {
        'README.md': CODE['README.md'],
        'a.py': CODE['a.py'],
        '.gitignore': ignoreText(code, into.config.layout.depositIgnored, header)
    };
}

/** A mirror of `name` cloned from a bare remote whose `main` holds the shipped files. */
function pushedMirror(name: string): string {
    const bare = join(dir, 'remote', `${name}.git`);
    const work = join(dir, 'work', name);
    execFileSync('git', ['init', '-q', '--bare', '-b', 'main', bare]);
    execFileSync('git', ['init', '-q', '-b', 'main', work]);
    for (const [path, body] of Object.entries(shipped(name))) writeInside(dir, work, path, body);
    gitIn(work, 'add', '-A');
    gitIn(work, 'commit', '-q', '-m', 'First');
    gitIn(work, 'remote', 'add', 'origin', bare);
    gitIn(work, 'push', '-q', 'origin', 'main');
    const mirror = join(mirrors, name);
    execFileSync('git', ['clone', '-q', bare, mirror]);
    return mirror;
}

/** The options of a press against the fake Zenodo `zenodo`. */
function pressOptions(zenodo: ReturnType<typeof fakeZenodo>): DepositOptions {
    const shippedRow = into.config.merged.deposit as { zenodo: Record<string, unknown> };
    const row = { ...shippedRow.zenodo, address: ZENODO_ADDRESS };
    const merged = { ...into.config.merged, deposit: { ...shippedRow, zenodo: row } };
    return {
        ...offlineOptions(mirrors, { ...into, config: { ...into.config, merged } }),
        downloads: () => [{ service: 'zenodo', secret: 'fixture-token' }],
        fetch: zenodo.fetch
    };
}

test.beforeAll(() => {
    dir = scratchDir('oculus-zenodo-copy-');
    mirrors = join(dir, 'mirrors');
    mkdirSync(mirrors, { recursive: true });
    into = depositTarget(dir, join(dir, 'hub'), { scan: [{ dir: 'projects' }] });

    plant('no-mirror');
    plant('no-main');
    execFileSync('git', ['init', '-q', '-b', 'main', join(mirrors, 'no-main')]);
    plant('ahead');
    const ahead = pushedMirror('ahead');
    gitIn(ahead, 'commit', '-q', '--allow-empty', '-m', 'Not pushed');
    plant('differs');
    pushedMirror('differs');
    writeInside(dir, join(folderOf('differs'), 'code'), 'b.py', 'print(2)\n');
    plant('alpha');
    pushedMirror('alpha');
});

test.afterAll(() => {
    if (dir !== '') rmSync(dir, { recursive: true, force: true });
});

describe('the copy For review and Publish upload (G141)', () => {
    it.each([
        { input: 'a mirror not made', name: 'no-mirror', words: 'server.zenodo.no_pushed' },
        {
            input: 'a mirror with no origin/main',
            name: 'no-main',
            words: 'server.zenodo.no_pushed'
        },
        { input: 'commits not pushed', name: 'ahead', words: 'server.zenodo.not_pushed' },
        {
            input: 'a code folder differing from origin/main',
            name: 'differs',
            words: 'server.zenodo.not_committed'
        }
    ])('refuses $input before any request', async ({ name, words }) => {
        for (const press of [zenodoReview, zenodoPublish]) {
            const zenodo = fakeZenodo();
            const answer = await press(`hub:${name}`, TEXT, pressOptions(zenodo));
            expect(answer.ok).toBe(false);
            expect(answer.error).toBe(TEXT[words]);
            expect(zenodo.calls).toEqual([]);
        }
    });

    it("uploads exactly origin/main's tree, anonymised for For review", async () => {
        const zenodo = fakeZenodo();
        const answer = await zenodoReview('hub:alpha', TEXT, pressOptions(zenodo));
        expect(answer.error).toBe('');
        const zips = Object.values(zenodo.uploads());
        expect(zips).toHaveLength(1);
        const entries = zips[0];
        expect(Object.keys(entries).sort()).toEqual(['.gitignore', 'README.md', 'a.py']);
        expect(entries['README.md']).toBe('# The project tools\n');
        expect(entries['a.py']).toBe('print("project")\n');
    });
});
