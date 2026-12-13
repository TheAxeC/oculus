// Layer 4, server test. The rows of the Deposits view, the one tag each row draws and the line
// Publish's confirm adds from the reproduction check (G160), and the mirrors Fetch All fetches:
// every made mirror with a remote, whatever its status, tier or hub, while the deposit check and
// the reproduction check keep their coverage (G156).
//
// A row is a project whose folder holds its code folder, whatever its status, tier or mirror. The
// tag of a row with a made mirror is the first that applies of never fetched, changes not
// committed, commits not pushed and reproduction behind, read for every row by the run of the
// deposit checks (`watchDepositChecks`), the reproduction verdict only for the projects the checks
// cover. Publish's line is the reproduction check run on the mirror at the press, whatever the
// project's coverage, put in words by `publishLine`.
//
// Each deposit's remote is a bare repository under the test's folder, and each mirror is made with
// the real git; `gh` is never run. The machine's and the user's git configuration are replaced by
// an empty file (`isolateDepositGit`).
// @module-tag slow: its cases run real git over fixture mirrors, so npm test leaves it out.

import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect } from 'vitest';
import type { ReproductionFreshness } from '../../../../src/lib/data/model/index.ts';
import { Hub } from '../../../../src/lib/server/core/channels.ts';
import { watchDepositChecks } from '../../../../src/lib/server/git/deposit/compare/checks.ts';
import {
    depositRows,
    type DepositOptions
} from '../../../../src/lib/server/git/deposit/deposit.ts';
import { ignoreText } from '../../../../src/lib/server/git/deposit/deposit-tree.ts';
import { publishReproduction } from '../../../../src/lib/server/git/deposit/zenodo/zenodo.ts';
import type { WriteTarget } from '../../../../src/lib/server/edit/writes.ts';
import { publishLine } from '../../../../src/lib/state/system/deposit-words.ts';
import { plural, setCatalog, t } from '../../../../src/lib/state/shared/words/text.ts';
import { it, scratchDir, test } from '../../../fixtures/scratch.ts';
import {
    collidingCommits,
    depositTarget,
    gitIn,
    isolateDepositGit,
    offlineOptions,
    writeInside
} from '../../../fixtures/hubs/deposit-world.ts';
import { TEXT } from '../../text.ts';

isolateDepositGit();
setCatalog(TEXT);

let dir = '';
let mirrors = '';
let into: WriteTarget;
const hubs = { hub: '', off: '' };

/** The code folder every project with one holds. */
const CODE = { 'README.md': '# dep\n', 'a.py': 'print(2)\n' };

/** One project of the fixture: its hub, its manifest's fields and its code folder. */
type Spec = {
    hub?: keyof typeof hubs;
    tier?: string;
    /** `code_availability.status`, none for a manifest with no block. */
    status?: string;
    repo?: string;
    /** `reproduced.commit`, none for a manifest with no `reproduced` block. */
    commit?: string;
    /** Whether the folder holds its code folder; true when absent. */
    code?: boolean;
};

function folderOf(name: string, spec: Spec): string {
    return join(hubs[spec.hub ?? 'hub'], 'projects', name);
}

/** Write the project `name`'s manifest and, unless it has none, its code folder. */
function plant(name: string, spec: Spec): void {
    const lines = [
        `id: ${name}`,
        `tier: ${spec.tier ?? 'research'}`,
        'stage: exploring',
        `title: "The title of ${name}"`,
        'status:',
        '  line: "the line"'
    ];
    if (spec.status !== undefined) {
        lines.push(
            'code_availability:',
            `  status: ${spec.status}`,
            `  repo: ${spec.repo ?? name}`
        );
    }
    if (spec.commit !== undefined) {
        lines.push('reproduced:', '  status: reproduced', '  date: 2026-01-01');
        lines.push(`  commit: "${spec.commit}"`);
    }
    writeInside(dir, folderOf(name, spec), 'project.yml', `${lines.join('\n')}\n`);
    if (spec.code === false) return;
    for (const [path, body] of Object.entries(CODE)) {
        writeInside(dir, folderOf(name, spec), join('code', path), body);
    }
}

/** A commit of the repository `root` holding `files` laid over its tree, answering its hash. */
function commitIn(root: string, message: string, files: Record<string, string>): string {
    for (const [path, body] of Object.entries(files)) writeInside(dir, root, path, body);
    gitIn(root, 'add', '-A');
    gitIn(root, 'commit', '-q', '--allow-empty', '-m', message);
    return gitIn(root, 'rev-parse', 'HEAD').trim();
}

/** The files the deposit of a code folder holding CODE ships: CODE and the generated .gitignore. */
function shipped(code: string): Record<string, string> {
    const header = TEXT['server.deposit.ignore_header'];
    return { ...CODE, '.gitignore': ignoreText(code, into.config.layout.depositIgnored, header) };
}

/**
 * A bare remote named `name` whose `main` holds, in order, a commit of each of `trees`, each laid
 * over the one before; answers the commits' hashes.
 */
function remote(name: string, trees: Record<string, string>[]): string[] {
    const bare = join(dir, 'remote', `${name}.git`);
    const work = join(dir, 'work', name);
    execFileSync('git', ['init', '-q', '--bare', '-b', 'main', bare]);
    execFileSync('git', ['init', '-q', '-b', 'main', work]);
    const made = trees.map((files, at) => commitIn(work, `Commit ${at}`, files));
    gitIn(work, 'remote', 'add', 'origin', bare);
    gitIn(work, 'push', '-q', 'origin', 'main');
    return made;
}

function bareOf(name: string): string {
    return join(dir, 'remote', `${name}.git`);
}

/** The mirror of `name`, cloned from its remote and fetched once. */
function cloned(name: string, fetch = true): string {
    const mirror = join(mirrors, name);
    execFileSync('git', ['clone', '-q', bareOf(name), mirror]);
    if (fetch) gitIn(mirror, 'fetch', '-q', 'origin');
    return mirror;
}

function options(): DepositOptions {
    return offlineOptions(mirrors, into);
}

const commits = { older: '', reached: '', sameTree: '', head: '', side: '', ambiguous: '' };

test.beforeAll(() => {
    dir = scratchDir('oculus-deposit-rows-');
    mirrors = join(dir, 'mirrors');
    hubs.hub = join(dir, 'hub');
    hubs.off = join(dir, 'off');
    mkdirSync(mirrors, { recursive: true });
    writeInside(dir, hubs.off, '.oculus/config.yml', 'audit:\n  deposit_freshness: false\n');
    into = depositTarget(dir, hubs.hub, { scan: [{ dir: 'projects' }] });
    into.hubs = [{ key: 'off', hub: hubs.off, config: into.config }];

    // The rows.
    plant('legacy-code', { status: 'legacy' });
    plant('no-status', {});
    plant('no-mirror', { status: 'deposited' });
    plant('repo-only', { status: 'deposited', code: false });
    plant('mirror-only', { status: 'deposited', code: false });
    execFileSync('git', ['init', '-q', '-b', 'main', join(mirrors, 'mirror-only')]);
});

test.afterAll(() => {
    if (dir !== '') rmSync(dir, { recursive: true, force: true });
});

describe('the rows (G160)', () => {
    it('lists each project whose folder holds its code folder, with its status', async () => {
        const rows = await depositRows(options());
        const read = rows.map((row) => [row.id, row.status, row.made]);
        expect(read).toEqual([
            ['hub:legacy-code', 'legacy', false],
            ['hub:no-mirror', 'deposited', false],
            ['hub:no-status', '', false]
        ]);
    });
});

describe('the tag of each row (G160)', () => {
    it('reads the first tag that applies, for every row whatever the checks cover', async () => {
        const changed = { ...CODE, 'b.py': 'print(3)\n' };
        // Never fetched: a remote and no fetch of it, the code folder differing.
        plant('never', { status: 'deposited' });
        remote('never', [shipped(join(folderOf('never', {}), 'code'))]);
        const never = join(mirrors, 'never');
        execFileSync('git', ['init', '-q', '-b', 'main', never]);
        gitIn(never, 'remote', 'add', 'origin', bareOf('never'));
        writeInside(dir, join(folderOf('never', {}), 'code'), 'b.py', changed['b.py']);

        // Changes not committed: fetched, the code folder differing from HEAD.
        plant('dirty', { status: 'deposited' });
        remote('dirty', [shipped(join(folderOf('dirty', {}), 'code'))]);
        cloned('dirty');
        writeInside(dir, join(folderOf('dirty', {}), 'code'), 'b.py', changed['b.py']);

        // Commits not pushed: the code folder equal to HEAD, one commit ahead of origin/main.
        plant('ahead', { status: 'deposited' });
        const old = { ...shipped(join(folderOf('ahead', {}), 'code')), 'a.py': 'print(1)\n' };
        remote('ahead', [old]);
        const ahead = cloned('ahead');
        commitIn(ahead, 'Ahead', { 'a.py': CODE['a.py'] });

        // Reproduction behind: all equal, the reproduced commit one older with other files.
        plant('behind-run', { status: 'deposited' });
        const ship = shipped(join(folderOf('behind-run', {}), 'code'));
        const [first] = remote('behind-run', [{ ...ship, 'a.py': 'print(1)\n' }, ship]);
        plant('behind-run', { status: 'deposited', commit: first });
        cloned('behind-run');

        // No tag: all equal, the reproduction current.
        plant('current-run', { status: 'deposited' });
        const [made] = remote('current-run', [shipped(join(folderOf('current-run', {}), 'code'))]);
        plant('current-run', { status: 'deposited', commit: made });
        cloned('current-run');

        // Commits not pushed: commits and no remote.
        plant('local', { status: 'deposited' });
        const local = join(mirrors, 'local');
        execFileSync('git', ['init', '-q', '-b', 'main', local]);
        commitIn(local, 'Local', shipped(join(folderOf('local', {}), 'code')));

        // Beyond the checks' coverage, each with the code folder differing from HEAD.
        plant('pending-dirty', { status: 'pending' });
        plant('personal-dirty', { status: 'deposited', tier: 'personal' });
        plant('off-dirty', { status: 'deposited', hub: 'off' });
        for (const [name, hub] of [
            ['pending-dirty', 'hub'],
            ['personal-dirty', 'hub'],
            ['off-dirty', 'off']
        ] as const) {
            remote(name, [shipped(join(folderOf(name, { hub }), 'code'))]);
            cloned(name);
            writeInside(dir, join(folderOf(name, { hub }), 'code'), 'b.py', changed['b.py']);
        }

        // A clone never fetched since, all equal: no tag.
        plant('fresh', { status: 'deposited' });
        remote('fresh', [shipped(join(folderOf('fresh', {}), 'code'))]);
        cloned('fresh', false);

        const checks = watchDepositChecks({
            hub: new Hub(),
            deposit: options,
            file: join(dir, 'deposit-checks.json'),
            reaudit: () => undefined,
            log: () => undefined
        });
        try {
            await checks.checkAll(false);
            const marks = checks.marks();
            const table = Object.fromEntries(
                Object.entries(marks).map(([id, mark]) => [id, mark.tag])
            );
            expect(table).toEqual({
                'hub:never': 'never_fetched',
                'hub:dirty': 'uncommitted',
                'hub:ahead': 'unpushed',
                'hub:behind-run': 'reproduction',
                'hub:current-run': null,
                'hub:local': 'unpushed',
                'hub:pending-dirty': 'uncommitted',
                'hub:personal-dirty': 'uncommitted',
                'off:off-dirty': 'uncommitted',
                'hub:fresh': null
            });
            expect(marks['hub:dirty'].changes).toBe(1);
            expect(marks['hub:fresh'].changes).toBe(0);
        } finally {
            checks.close();
        }
    });
});

describe('what Fetch All fetches (G156)', () => {
    it('fetches every made mirror with a remote, the checks keeping their coverage', async () => {
        // Beyond the checks' coverage, each cloned, then a commit pushed to its remote.
        const later: Record<string, string> = {};
        for (const [name, spec] of [
            ['fetch-pending', { status: 'pending' }],
            ['fetch-personal', { status: 'deposited', tier: 'personal' }],
            ['fetch-off', { status: 'deposited', hub: 'off' }]
        ] as const) {
            plant(name, spec);
            remote(name, [shipped(join(folderOf(name, spec), 'code'))]);
            cloned(name);
            const work = join(dir, 'work', name);
            later[name] = commitIn(work, 'Later', { 'c.py': 'print(4)\n' });
            gitIn(work, 'push', '-q', 'origin', 'main');
        }
        // A mirror with commits and no remote, which Fetch All passes over.
        plant('fetch-local', { status: 'deposited' });
        const local = join(mirrors, 'fetch-local');
        execFileSync('git', ['init', '-q', '-b', 'main', local]);
        commitIn(local, 'Local', shipped(join(folderOf('fetch-local', {}), 'code')));

        const checks = watchDepositChecks({
            hub: new Hub(),
            deposit: options,
            file: join(dir, 'deposit-checks-fetch.json'),
            reaudit: () => undefined,
            log: () => undefined
        });
        try {
            await checks.checkAll(true);
            for (const name of Object.keys(later)) {
                const tip = gitIn(join(mirrors, name), 'rev-parse', 'origin/main').trim();
                expect(tip, name).toBe(later[name]);
            }
            const results = checks.results();
            expect(Object.keys(results).filter((id) => id.includes(':fetch-'))).toEqual([
                'hub:fetch-local'
            ]);
            expect(results['hub:fetch-local'].deposit).not.toHaveProperty('reason', 'fetch_failed');
            expect(checks.marks()['hub:fetch-local'].tag).toBe('unpushed');
        } finally {
            checks.close();
        }
    });
});

describe("the line of Publish's confirm (G160)", () => {
    test.beforeAll(() => {
        plant('pub', { status: 'deposited' });
        const ship = shipped(join(folderOf('pub', {}), 'code'));
        const made = remote('pub', [
            { ...ship, 'a.py': 'print(0)\n' },
            { ...ship, 'a.py': 'print(1)\n' },
            ship,
            {}
        ]);
        [commits.older, , commits.sameTree, commits.head] = made;
        const mirror = cloned('pub');
        const tree = gitIn(mirror, 'rev-parse', `${commits.head}^{tree}`).trim();
        commits.side = gitIn(mirror, 'commit-tree', tree, '-m', 'Side').trim();
        const [one, two] = collidingCommits(tree).map((body) =>
            execFileSync('git', ['-C', mirror, 'hash-object', '-t', 'commit', '-w', '--stdin'], {
                input: body,
                encoding: 'utf8'
            }).trim()
        );
        expect(one.slice(0, 7)).toBe(two.slice(0, 7));
        commits.ambiguous = one.slice(0, 7);
    });

    /** Publish's line for the project `pub` with `reproduced.commit` written as `commit`. */
    async function lineFor(commit: string | undefined): Promise<string> {
        plant('pub', { status: 'deposited', commit });
        const verdict: ReproductionFreshness = await publishReproduction(
            'hub:pub',
            TEXT,
            options()
        );
        return publishLine(verdict);
    }

    it.each<{ input: string; commit: () => string | undefined; line: () => string }>([
        { input: 'the commit of origin/main', commit: () => commits.head, line: () => '' },
        {
            input: 'a commit three older with other files',
            commit: () => commits.older,
            line: () => plural('deposits.publish_older', 3, commits.older.slice(0, 7), 3)
        },
        {
            input: 'an older commit with the same tree',
            commit: () => commits.sameTree,
            line: () => ''
        },
        {
            input: 'a commit origin/main does not reach',
            commit: () => commits.side,
            line: () => t('deposits.publish_not_found')
        },
        {
            input: 'a short hash two commits begin with',
            commit: () => commits.ambiguous,
            line: () => t('deposits.publish_not_found')
        },
        {
            input: 'a value that is no hash',
            commit: () => 'main',
            line: () => t('deposits.publish_not_found')
        },
        { input: 'no reproduced.commit', commit: () => undefined, line: () => '' }
    ])('$input', async ({ commit, line }) => {
        const said = await lineFor(commit());
        expect(said).toBe(line());
        if (said !== '') expect(said).not.toMatch(/\{\d\}/);
    });
});
