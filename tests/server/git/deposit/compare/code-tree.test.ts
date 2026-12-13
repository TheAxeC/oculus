// Layer 4, server test. The tree the deposit check computes for a project's code folder
// (`codeTree`) is the tree of the mirror's index after Stage All of the Deposits view
// (index/stage.ts's `stage`) and the tree a Snapshot stages (`stageTree`), each read with `git
// write-tree` over the mirror's index, one row per input: the ignore files of the code folder, the
// hub's default ignore, the user's global ignore file, a negation, a nested `.git`, links, a root
// `.gitignore` that excludes a folder and a path the mirror already tracks inside an excluded
// folder (G155). A file the ignore rules exclude is never read into the mirror's objects.
//
// Every repository is made under the system temporary directory with the real git, and the
// machine's and the user's git configuration are replaced by an empty file (`isolateDepositGit`).
// `codeTree` runs first in each row, since Stage All and `stageTree` change the mirror's index the
// computation reads.
// @module-tag slow: its cases run real git over a mirror per row, so npm test leaves it out.

import { execFileSync } from 'node:child_process';
import { mkdirSync, symlinkSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect } from 'vitest';
import { codeTree } from '../../../../../src/lib/server/git/deposit/compare/code-tree.ts';
import type { Where } from '../../../../../src/lib/server/git/deposit/deposit-git.ts';
import { ignoreText, stageTree } from '../../../../../src/lib/server/git/deposit/deposit-tree.ts';
import { stage } from '../../../../../src/lib/server/git/deposit/index/stage.ts';
import { noCredentials } from '../../../../fixtures/doubles.ts';
import { it, scratchDir, test } from '../../../../fixtures/scratch.ts';
import {
    depositTarget,
    gitIn,
    isolateDepositGit,
    offlineOptions,
    writeInside
} from '../../../../fixtures/hubs/deposit-world.ts';
import { TEXT } from '../../../text.ts';

isolateDepositGit();

let dir = '';

test.beforeAll(() => {
    dir = scratchDir('oculus-code-tree-');
});

/**
 * One row: a hub of its own holding one project, the project's code folder, the mirror it ships
 * into, and the project's id, which Stage All names.
 */
type Row = { hub: string; code: string; at: Where; id: string };

/**
 * A row named `name`: a hub whose one project `name` names the deposit repository `mirror`, its
 * empty code folder, and the mirror made with `git init`, holding the files `tracked` in a first
 * commit when given.
 */
function rowOf(name: string, tracked: Record<string, string> = {}): Row {
    const hub = join(dir, name, 'hub');
    const mirrors = join(dir, name, 'mirrors');
    const mirror = join(mirrors, 'mirror');
    const folder = join('projects', 'manuscripts', name);
    const code = join(hub, folder, 'code');
    writeInside(dir, hub, join(folder, 'project.yml'), manifestOf(name));
    mkdirSync(code, { recursive: true });
    mkdirSync(mirrors, { recursive: true });
    execFileSync('git', ['init', '-q', '-b', 'main', mirror]);
    if (Object.keys(tracked).length > 0) {
        for (const [path, body] of Object.entries(tracked)) writeInside(dir, mirror, path, body);
        gitIn(mirror, 'add', '-f', '-A');
        gitIn(mirror, 'commit', '-q', '-m', 'First');
    }
    const at = { dir: mirror, mirrors, text: TEXT, credentials: noCredentials() };
    return { hub, code, at, id: `hub:${name}` };
}

/** The manifest of a row's project, naming the deposit repository `mirror`. */
function manifestOf(name: string): string {
    return [
        `id: ${name}`,
        'tier: research',
        'stage: exploring',
        'title: "Row"',
        'status:',
        '  line: "the line"',
        'code_availability:',
        '  status: pending',
        '  repo: mirror',
        ''
    ].join('\n');
}

/** Stage All of the Deposits view on a row's mirror, with the hub's default ignore `defaults`. */
async function stageAll(row: Row, defaults: readonly string[]): Promise<boolean> {
    const into = depositTarget(dir, row.hub, { scan: [{ dir: 'projects/manuscripts' }] });
    into.config.layout = { ...into.config.layout, depositIgnored: [...defaults] };
    const ask = { paths: [], all: true, group: 'code' as const };
    return (await stage(row.id, ask, TEXT, offlineOptions(row.at.mirrors, into))).ok;
}

/** Files written into a row's code folder, by their paths. */
function plant(row: Row, files: Record<string, string>): void {
    for (const [path, body] of Object.entries(files)) writeInside(dir, row.code, path, body);
}

/**
 * The computed tree of a row, the tree of the mirror's index after Stage All of the Deposits view,
 * and the tree a Snapshot stages, in that order.
 */
async function bothTrees(
    row: Row,
    defaults: readonly string[] = [],
    between: () => void = () => undefined
): Promise<{ computed: string; all: string; staged: string }> {
    const computed = await codeTree(row.code, defaults, row.at);
    expect(computed).toMatchObject({ ok: true });
    expect(await stageAll(row, defaults)).toBe(true);
    const all = gitIn(row.at.dir, 'write-tree').trim();
    between();
    const staged = await stageTree(row.code, defaults, row.at);
    expect(staged.staged.ok).toBe(true);
    return {
        computed: computed.ok ? computed.tree : '',
        all,
        staged: gitIn(row.at.dir, 'write-tree').trim()
    };
}

/** Every path of a tree with its mode, as `ls-tree -r` lists them. */
function entriesOf(row: Row, tree: string): string[] {
    return gitIn(row.at.dir, 'ls-tree', '-r', tree)
        .split('\n')
        .filter((line) => line !== '')
        .map((line) => {
            const [meta, path] = line.split('\t');
            return `${meta.split(' ')[0]} ${path}`;
        });
}

/** The paths of a tree. */
function pathsOf(row: Row, tree: string): string[] {
    return entriesOf(row, tree).map((one) => one.slice(one.indexOf(' ') + 1));
}

/** Whether the mirror's object store holds the blob `sha`. */
function holds(row: Row, sha: string): boolean {
    try {
        gitIn(row.at.dir, 'cat-file', '-e', sha);
        return true;
    } catch {
        return false;
    }
}

describe('the tree the deposit check computes for a code folder (G155)', () => {
    it('equals the staged tree under a .depositignore, a nested .gitignore and the names a deposit never copies, and never reads the excluded file', async () => {
        const row = rowOf('ignores');
        plant(row, {
            '.depositignore': 'big.bin\n',
            '.gitignore': '*.log\n',
            'a.py': 'print(1)\n',
            'run.log': 'a log\n',
            'sub/.gitignore': 'local.txt\n',
            'sub/local.txt': 'local\n',
            'sub/b.py': 'print(2)\n',
            'sub/y.pyc': 'compiled\n',
            '__pycache__/x.pyc': 'compiled\n',
            'sub/__pycache__/z.pyc': 'compiled\n',
            'big.bin': 'x'.repeat(1024 * 1024)
        });
        const big = execFileSync('git', ['hash-object', join(row.code, 'big.bin')], {
            cwd: dir,
            encoding: 'utf8'
        }).trim();
        const trees = await bothTrees(row, [], () => expect(holds(row, big)).toBe(false));
        expect([trees.all, trees.staged]).toEqual([trees.computed, trees.computed]);
        expect(pathsOf(row, trees.computed)).toEqual([
            '.gitignore',
            'a.py',
            'sub/.gitignore',
            'sub/b.py'
        ]);
        expect(holds(row, big)).toBe(false);
    });

    it('equals the staged tree with no .depositignore and the hub default ignore naming a folder', async () => {
        const row = rowOf('defaults');
        plant(row, { 'a.py': 'print(1)\n', 'results/out.csv': '1,2\n', 'keep/k.py': 'k = 1\n' });
        const trees = await bothTrees(row, ['results/']);
        expect([trees.all, trees.staged]).toEqual([trees.computed, trees.computed]);
        expect(pathsOf(row, trees.computed)).toEqual(['.gitignore', 'a.py', 'keep/k.py']);
    });

    it("equals the staged tree under the user's global ignore file", async () => {
        const row = rowOf('global');
        const home = join(dir, 'global', 'home');
        writeInside(dir, home, '.config/git/ignore', '*.tmp\n');
        plant(row, { 'a.py': 'print(1)\n', 'scratch.tmp': 'scratch\n' });
        const held = { HOME: process.env.HOME, XDG_CONFIG_HOME: process.env.XDG_CONFIG_HOME };
        process.env.HOME = home;
        process.env.XDG_CONFIG_HOME = join(home, '.config');
        try {
            const trees = await bothTrees(row);
            expect([trees.all, trees.staged]).toEqual([trees.computed, trees.computed]);
            expect(pathsOf(row, trees.computed)).toEqual(['.gitignore', 'a.py']);
        } finally {
            for (const [key, value] of Object.entries(held)) {
                if (value === undefined) Reflect.deleteProperty(process.env, key);
                else process.env[key] = value;
            }
        }
    });

    it('equals the staged tree with a negation in .depositignore taking a path back from the root .gitignore', async () => {
        const row = rowOf('negation');
        plant(row, {
            '.gitignore': '*.csv\n',
            '.depositignore': '!keep.csv\n',
            'keep.csv': '1\n',
            'drop.csv': '2\n'
        });
        const trees = await bothTrees(row);
        expect([trees.all, trees.staged]).toEqual([trees.computed, trees.computed]);
        expect(pathsOf(row, trees.computed)).toEqual(['.gitignore', 'keep.csv']);
    });

    it('equals the staged tree with a nested .git folder and a nested .git file, their folders shipped as plain files', async () => {
        const row = rowOf('nested');
        plant(row, {
            'vendor/.git/HEAD': 'ref: refs/heads/main\n',
            'vendor/v.py': 'v = 1\n',
            'lib/.git': 'gitdir: ../elsewhere\n',
            'lib/l.py': 'l = 1\n'
        });
        const trees = await bothTrees(row);
        expect([trees.all, trees.staged]).toEqual([trees.computed, trees.computed]);
        expect(pathsOf(row, trees.computed)).toEqual(['.gitignore', 'lib/l.py', 'vendor/v.py']);
    });

    it('equals the staged tree with relative links, each kept with its target as written', async () => {
        const row = rowOf('links');
        plant(row, { 'a.py': 'print(1)\n', 'deep/b.py': 'print(2)\n' });
        symlinkSync('a.py', join(row.code, 'link.py'));
        symlinkSync('../a.py', join(row.code, 'deep', 'up.py'));
        const trees = await bothTrees(row);
        expect([trees.all, trees.staged]).toEqual([trees.computed, trees.computed]);
        expect(entriesOf(row, trees.computed)).toEqual([
            '100644 .gitignore',
            '100644 a.py',
            '100644 deep/b.py',
            '120000 deep/up.py',
            '120000 link.py'
        ]);
        expect(gitIn(row.at.dir, 'cat-file', 'blob', `${trees.computed}:deep/up.py`)).toBe(
            '../a.py'
        );
    });

    it("equals the staged tree with a root .gitignore excluding data/, the generated .gitignore in place of the code folder's own", async () => {
        const row = rowOf('data');
        plant(row, {
            '.gitignore': '# hub data\ndata/\n',
            'a.py': 'print(1)\n',
            'data/x.csv': '1\n'
        });
        const trees = await bothTrees(row);
        expect([trees.all, trees.staged]).toEqual([trees.computed, trees.computed]);
        expect(pathsOf(row, trees.computed)).toEqual(['.gitignore', 'a.py']);
        const generated = ignoreText(row.code, [], TEXT['server.deposit.ignore_header']);
        expect(gitIn(row.at.dir, 'cat-file', 'blob', `${trees.computed}:.gitignore`)).toBe(
            generated
        );
    });

    it('equals the staged tree with a path the mirror tracks inside a folder the ignore rules exclude', async () => {
        const row = rowOf('tracked', { 'data/keep.csv': 'old\n' });
        plant(row, {
            '.gitignore': 'data/\n',
            'a.py': 'print(1)\n',
            'data/keep.csv': 'new\n',
            'data/other.csv': '2\n'
        });
        const trees = await bothTrees(row);
        expect([trees.all, trees.staged]).toEqual([trees.computed, trees.computed]);
        expect(pathsOf(row, trees.computed)).toEqual(['.gitignore', 'a.py', 'data/keep.csv']);
    });
});
