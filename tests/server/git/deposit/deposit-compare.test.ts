// Layer 4, server test. What the Deposits view shows of a mirror: the two texts of a changed file
// of the Code folder group, Fetch, how far the mirror's branch is ahead of and behind `origin/main`
// with the files that differ and the two texts of each, the projects that have a deposit (a hub
// project of either placement, a workspace folder project of either placement), the code folder a
// Stage and the Zenodo review copy read, and the Code folder group's files with git's letters.
//
// The Zenodo case sends its calls to the fake of tests/fixtures/hubs/zenodo-answers.ts through the
// deposit's `fetch` option, so no request leaves the process.
//
// Every repository is made under the system temporary directory with the real git: a hub, a mirrors
// folder, a bare repository standing in for GitHub and a second clone that pushes to it. `gh` is
// never run; the stub answers `view` with failure so a mirror is made from the manifest's url or
// empty.
//
// The machine's and the user's git configuration are replaced by an empty file
// (`isolateDepositGit`), so no hook, identity or signing key of the machine runs or is read; the
// committer is the fixture's own.
// @module-tag slow: its cases run real git against a bare remote, so npm test leaves it out.

import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect } from 'vitest';
import {
    adopt,
    fetchMirror,
    mirrorOf,
    projectIds,
    state
} from '../../../../src/lib/server/git/deposit/deposit.ts';
import type { DepositOptions } from '../../../../src/lib/server/git/deposit/deposit.ts';
import { codeChanges, stage } from '../../../../src/lib/server/git/deposit/index/stage.ts';
import { commitIndex } from '../../../../src/lib/server/git/deposit/index/commit.ts';
import { fileTexts } from '../../../../src/lib/server/git/deposit/index/texts.ts';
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
let hub = '';
let mirrors = '';
let bare = '';
let other = '';
let folderTop = '';
let folderNested = '';
let into: WriteTarget;

/** A file under a directory inside the throwaway tree, and nowhere else. */
function write(root: string, name: string, body: string): void {
    writeInside(dir, root, name, body);
}

function manifest(id: string, url = ''): string {
    return [
        `id: ${id}`,
        'tier: research',
        'stage: exploring',
        `title: "The title of ${id}"`,
        'status:',
        '  line: "the line"',
        'code_availability:',
        `  url: "${url}"`,
        ''
    ].join('\n');
}

function options(): DepositOptions {
    return offlineOptions(mirrors, into);
}

/** Stage every file of the Code folder group of `id`, then commit the index with `message`. */
async function stageAndCommit(id: string, message: string): Promise<boolean> {
    const staged = await stage(id, { paths: [], all: true, group: 'code' }, TEXT, options());
    if (!staged.ok) return false;
    return (await commitIndex(id, message, TEXT, options())).ok;
}

const codeOf = (): string => join(hub, 'projects', 'alpha', 'code');

test.beforeAll(() => {
    dir = scratchDir('oculus-deposit-compare-');
    hub = join(dir, 'hub');
    mirrors = join(dir, 'mirrors');
    bare = join(dir, 'remote', 'alpha.git');
    other = join(dir, 'other');
    folderTop = join(dir, 'folders', 'top');
    folderNested = join(dir, 'folders', 'nested');
    mkdirSync(mirrors, { recursive: true });

    execFileSync('git', ['init', '--bare', '-b', 'main', bare]);
    execFileSync('git', ['init', '-b', 'main', other]);
    write(other, 'README.md', '# alpha\n');
    write(other, 'a.py', 'print(1)\n');
    gitIn(other, 'add', '-A');
    gitIn(other, 'commit', '-m', 'First');
    gitIn(other, 'remote', 'add', 'origin', bare);
    gitIn(other, 'push', '-u', 'origin', 'main');

    write(hub, join('projects', 'alpha', 'project.yml'), manifest('alpha', bare));
    write(codeOf(), 'README.md', '# alpha\n');
    write(codeOf(), 'a.py', 'print(1)\n');
    write(hub, join('projects', 'beta', '.oculus', 'project.yml'), manifest('beta'));
    write(hub, join('projects', 'beta', 'code', 'README.md'), '# beta\n');
    write(folderTop, 'project.yml', manifest('top'));
    write(folderTop, join('code', 'README.md'), '# top\n');
    write(folderTop, join('code', 'top.py'), 'print("top")\n');
    write(folderNested, join('.oculus', 'project.yml'), manifest('nested'));
    write(folderNested, join('code', 'README.md'), '# nested\n');
    write(folderNested, join('code', 'nested.py'), 'print("nested")\n');
    write(folderNested, join('.oculus', 'code', 'wrong.py'), 'print("wrong")\n');

    into = depositTarget(dir, hub, {
        scan: [{ dir: 'projects' }],
        repositories: [
            { key: 'top', dir: folderTop },
            { key: 'nested', dir: folderNested }
        ]
    });
});

test.afterAll(() => {
    if (dir !== '') rmSync(dir, { recursive: true, force: true });
});

describe('the diff of a changed file of the Code folder group', () => {
    it("carries the index text and the code folder's text, and refuses a path the group does not list", async () => {
        expect((await adopt('hub:alpha', TEXT, options())).ok).toBe(true);
        write(codeOf(), 'a.py', 'print(2)\n');
        const listed = await codeChanges('hub:alpha', TEXT, options());
        // The deposit's own .gitignore is the tree's, which the clone's index does not hold yet.
        expect(listed.changes?.code.map((one) => one.path).sort()).toEqual(['.gitignore', 'a.py']);
        const texts = await fileTexts('hub:alpha', 'code', 'a.py', TEXT, options());
        expect(texts.texts).toEqual({ original: 'print(1)\n', modified: 'print(2)\n' });
        const unlisted = await fileTexts('hub:alpha', 'code', 'README.md', TEXT, options());
        expect(unlisted.ok).toBe(false);
        const outside = await fileTexts(
            'hub:alpha',
            'code',
            '../../../hub/projects/alpha/project.yml',
            TEXT,
            options()
        );
        expect(outside.ok).toBe(false);
        for (const side of ['elsewhere', 'plan']) {
            expect((await fileTexts('hub:alpha', side, 'a.py', TEXT, options())).ok).toBe(false);
        }
    });
});

describe('the comparison with origin/main', () => {
    it('counts a commit of the remote as behind after Fetch and leaves the checkout and branch alone', async () => {
        const mirror = mirrorOf('hub:alpha', options());
        write(other, 'b.py', 'print("b")\n');
        gitIn(other, 'add', '-A');
        gitIn(other, 'commit', '-m', 'Second');
        gitIn(other, 'push', 'origin', 'main');

        const before = {
            head: gitIn(mirror, 'rev-parse', 'HEAD'),
            branch: gitIn(mirror, 'rev-parse', '--abbrev-ref', 'HEAD'),
            status: gitIn(mirror, 'status', '--porcelain=v1')
        };
        expect((await state('hub:alpha', options()))?.main).toMatchObject({ behind: 0, ahead: 0 });
        const fetched = await fetchMirror('hub:alpha', TEXT, options());
        expect(fetched.ok).toBe(true);
        expect((await state('hub:alpha', options()))?.main).toEqual({
            known: true,
            ahead: 0,
            behind: 1,
            differ: ['b.py']
        });
        expect({
            head: gitIn(mirror, 'rev-parse', 'HEAD'),
            branch: gitIn(mirror, 'rev-parse', '--abbrev-ref', 'HEAD'),
            status: gitIn(mirror, 'status', '--porcelain=v1')
        }).toEqual(before);
    });

    it('counts a local commit as ahead beside the remote one, lists each differing file and gives both texts of each', async () => {
        expect(await stageAndCommit('hub:alpha', 'Change a.py')).toBe(true);
        expect((await state('hub:alpha', options()))?.ahead).toBe(1);
        expect((await state('hub:alpha', options()))?.upstream).toBe('origin/main');
        expect((await state('hub:alpha', options()))?.main).toEqual({
            known: true,
            ahead: 1,
            behind: 1,
            differ: ['.gitignore', 'a.py', 'b.py']
        });
        expect((await fileTexts('hub:alpha', 'main', 'a.py', TEXT, options())).texts).toEqual({
            original: 'print(1)\n',
            modified: 'print(2)\n'
        });
        expect((await fileTexts('hub:alpha', 'main', 'b.py', TEXT, options())).texts).toEqual({
            original: 'print("b")\n',
            modified: ''
        });
        expect((await fileTexts('hub:alpha', 'main', 'README.md', TEXT, options())).ok).toBe(false);
    });

    it('says nothing is known for a mirror that has not been made', async () => {
        expect((await state('hub:beta', options()))?.ahead).toBe(0);
        expect((await state('hub:beta', options()))?.upstream).toBe('');
        expect((await state('hub:beta', options()))?.main).toEqual({
            known: false,
            ahead: 0,
            behind: 0,
            differ: []
        });
    });

    it('refuses to fetch a mirror with no remote', async () => {
        expect((await adopt('hub:beta', TEXT, options())).ok).toBe(true);
        const fetched = await fetchMirror('hub:beta', TEXT, options());
        expect(fetched.ok).toBe(false);
        expect(fetched.error).toBe(TEXT['server.deposit.no_remote']);
    });
});

describe('the projects that have a deposit', () => {
    it('names a project of a scan folder in either placement and a workspace folder project in either', () => {
        expect(projectIds(options()).sort()).toEqual([
            'hub:alpha',
            'hub:beta',
            'hub:nested',
            'hub:top'
        ]);
    });

    it('stages the code folder of the project folder, never the one under .oculus', async () => {
        for (const [id, file] of [
            ['hub:top', 'top.py'],
            ['hub:nested', 'nested.py'],
            ['hub:beta', 'README.md']
        ] as const) {
            expect((await adopt(id, TEXT, options())).ok).toBe(true);
            const ask = { paths: [], all: true, group: 'code' as const };
            expect((await stage(id, ask, TEXT, options())).ok).toBe(true);
            const indexed = gitIn(mirrorOf(id, options()), 'ls-files').split('\n');
            expect(indexed).toContain(file);
            expect(indexed).not.toContain('wrong.py');
        }
        expect(readFileSync(join(mirrorOf('hub:nested', options()), 'nested.py'), 'utf8')).toBe(
            'print("nested")\n'
        );
    });

    it('makes the Zenodo review copy from the code folder of the project folder, never the one under .oculus', async () => {
        const { zenodoReview } =
            await import('../../../../src/lib/server/git/deposit/zenodo/zenodo.ts');
        // The fake Zenodo's address laid over oculus's row, as a hub's settings file lays it.
        const shipped = into.config.merged.deposit as { zenodo: Record<string, unknown> };
        const row = { ...shipped.zenodo, address: ZENODO_ADDRESS };
        const merged = { ...into.config.merged, deposit: { zenodo: row } };
        const sandbox = { ...into, config: { ...into.config, merged } };
        for (const [id, file] of [
            ['hub:top', 'top.py'],
            ['hub:nested', 'nested.py']
        ] as const) {
            const zenodo = fakeZenodo();
            const answer = await zenodoReview(id, TEXT, {
                ...options(),
                into: sandbox,
                downloads: () => [{ service: 'zenodo', secret: 'fixture-token' }],
                fetch: zenodo.fetch
            });
            expect(answer.error).toBe('');
            const zips = Object.values(zenodo.uploads());
            expect(zips.map((entries) => Object.keys(entries).sort())).toEqual([
                ['.gitignore', 'README.md', file]
            ]);
        }
    });
});

describe('the files of the Code folder group', () => {
    it("lists each file the code folder changed with git's letter, and leaves the mirror's branch", async () => {
        expect(await stageAndCommit('hub:top', 'Add top')).toBe(true);
        write(join(folderTop, 'code'), 'top.py', 'print("changed")\n');
        write(join(folderTop, 'code'), 'new.py', 'print("new")\n');
        const listed = await codeChanges('hub:top', TEXT, options());
        expect(listed.changes?.code).toEqual([
            { path: 'new.py', letter: 'A' },
            { path: 'top.py', letter: 'M' }
        ]);
        expect(
            gitIn(mirrorOf('hub:top', options()), 'rev-parse', '--abbrev-ref', 'HEAD').trim()
        ).toBe('main');
    });
});
