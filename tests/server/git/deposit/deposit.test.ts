// What the deposit does to a mirror: the root `.gitignore` Stage writes from the catalog's header
// line and the ignore rules, the code folder a project's own `paths.code_dir` names read by Stage,
// the Changes list, Take and the tree the checks compute (G79), and the manifest a Publish to
// GitHub of a project of the second hub writes.
//
// Every repository here is made under the system temporary directory with the real git: a hub, a
// mirrors folder, and a bare repository standing in for GitHub. `gh` is never run:
// server/git/deposit/deposit.ts takes it as an option, and the stub below answers the three shapes
// and does with the bare repository what the real one would do with GitHub. Nothing reaches the
// hub's own checkout, ~/.oculus, or the network.
//
// The machine's and the user's git configuration are replaced by an empty file
// (`isolateDepositGit`), so no hook, identity or signing key of the machine runs or is read; the
// committer is the fixture's own.
// @module-tag slow: its cases run real git against a bare remote, so npm test leaves it out.

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect } from 'vitest';
import { parse } from 'yaml';
import { adopt, type DepositOptions } from '../../../../src/lib/server/git/deposit/deposit.ts';
import { createGithub } from '../../../../src/lib/server/git/deposit/deposit-remote.ts';
import { codeTree } from '../../../../src/lib/server/git/deposit/compare/code-tree.ts';
import { codeChanges, stage } from '../../../../src/lib/server/git/deposit/index/stage.ts';
import { take } from '../../../../src/lib/server/git/deposit/index/take.ts';
import { type GhRun, type Outcome } from '../../../../src/lib/server/git/deposit/deposit-git.ts';
import type { WriteTarget } from '../../../../src/lib/server/edit/writes.ts';
import { noCredentials } from '../../../fixtures/doubles.ts';
import { it, scratchDir, test } from '../../../fixtures/scratch.ts';
import {
    depositTarget,
    gitIn,
    isolateDepositGit,
    writeInside,
    writingOptions
} from '../../../fixtures/hubs/deposit-world.ts';
import { TEXT } from '../../text.ts';

isolateDepositGit();

/** The repositories the stub knows, by name. A name it does not know does not exist on GitHub. */
const known = new Map<string, string>();

let dir = '';
let hub = '';
let lab = '';
let mirrors = '';
let into: WriteTarget;

/** A file under a directory inside the throwaway tree, and nowhere else. */
function write(root: string, name: string, body: string): void {
    writeInside(dir, root, name, body);
}

function codeOf(id: string): string {
    return join(hub, 'projects', 'manuscripts', id, 'code');
}

/** A manifest naming its repository by `repo`, by `url`, or by neither. */
function manifest(id: string, repo: string, url = ''): string {
    return [
        `id: ${id}`,
        'tier: research',
        'stage: exploring',
        `title: "The title of ${id}"`,
        'status:',
        '  line: "the line"',
        'code_availability:',
        `  status: ${url === '' ? 'pending' : 'deposited'}`,
        `  url: "${url}"`,
        '  date: ""',
        ...(repo === '' ? [] : [`  repo: ${repo}`]),
        '  description: "One line about the repository."',
        '  topics: [tensors]',
        ''
    ].join('\n');
}

/** The three `gh` shapes, answered from the bare repositories under the throwaway tree. */
const gh: GhRun = (args) => {
    const action = args[1];
    const name = args[2];
    if (action === 'view') {
        const url = known.get(name);
        if (url === undefined) return answer(false, '', 'could not resolve to a Repository');
        return answer(true, JSON.stringify({ url }), '');
    }
    if (action === 'create') {
        const source = args[args.indexOf('--source') + 1];
        const bare = join(dir, 'remote', `${name}.git`);
        execFileSync('git', ['init', '--bare', '-b', 'main', bare]);
        gitIn(source, 'remote', 'add', 'origin', bare);
        gitIn(source, 'push', '-u', 'origin', 'HEAD:main');
        known.set(name, bare);
        return answer(true, '', '');
    }
    if (action === 'edit') return answer(true, '', '');
    return answer(false, '', `no gh shape named ${action}`);
};

function answer(ok: boolean, output: string, error: string): Promise<Outcome> {
    return Promise.resolve({ ok, output, error });
}

function options(): DepositOptions {
    return writingOptions({ mirrors, into, gh, hub, history: join(dir, 'history') });
}

test.beforeAll(() => {
    dir = scratchDir('oculus-deposit-test-');
    hub = join(dir, 'hub');
    lab = join(dir, 'lab');
    mirrors = join(dir, 'mirrors');
    mkdirSync(mirrors, { recursive: true });

    write(
        hub,
        join('projects', 'manuscripts', 'alpha', 'project.yml'),
        manifest('alpha', 'alpha-code')
    );
    write(codeOf('alpha'), 'README.md', '# alpha\n');
    write(codeOf('alpha'), 'run.py', 'print(1)\n');
    write(codeOf('alpha'), join('results', 'out.csv'), 'a,b\n');
    write(codeOf('alpha'), join('figures', 'one.png'), 'not really a png\n');
    write(codeOf('alpha'), join('attic', 'old.py'), 'print(0)\n');
    write(codeOf('alpha'), join('__pycache__', 'run.pyc'), 'bytes\n');
    write(codeOf('alpha'), '.depositignore', '# the hub keeps these\nresults/\nfigures/\nattic/\n');

    // A project whose code folder is `src`, named by its own `paths.code_dir`.
    write(
        hub,
        join('projects', 'manuscripts', 'gamma', 'project.yml'),
        `${manifest('gamma', 'gamma')}paths:\n  code_dir: src\n`
    );
    write(join(hub, 'projects', 'manuscripts', 'gamma', 'src'), 'README.md', '# gamma\n');
    write(join(hub, 'projects', 'manuscripts', 'gamma', 'src'), 'run.py', 'print(2)\n');

    write(
        lab,
        join('projects', 'manuscripts', 'alpha', 'project.yml'),
        manifest('alpha', 'alpha-lab-code')
    );
    write(join(lab, 'projects', 'manuscripts', 'alpha', 'code'), 'README.md', '# alpha of lab\n');

    into = depositTarget(dir, hub, { scan: [{ dir: 'projects/manuscripts' }] });
});

test.afterAll(() => {
    if (dir !== '') rmSync(dir, { recursive: true, force: true });
});

describe('the generated .gitignore', () => {
    it("writes the mirror's .gitignore under the catalog's header line, then the patterns (G79)", async () => {
        expect((await adopt('hub:alpha', TEXT, options())).ok).toBe(true);
        const staged = await stage('hub:alpha', { paths: ['.gitignore'] }, TEXT, options());
        expect(staged.error).toBe('');
        const written = readFileSync(join(mirrors, 'alpha-code', '.gitignore'), 'utf8');
        expect(written).toBe(
            `${TEXT['server.deposit.ignore_header']}\nresults/\nfigures/\nattic/\n`
        );
    });

    it('stages, lists, takes and computes the tree of the code folder paths.code_dir names (G79)', async () => {
        const src = join(hub, 'projects', 'manuscripts', 'gamma', 'src');
        const mirror = join(mirrors, 'gamma');
        expect((await adopt('hub:gamma', TEXT, options())).ok).toBe(true);
        const changes = await codeChanges('hub:gamma', TEXT, options());
        expect((changes.changes?.code ?? []).map((one) => one.path).sort()).toEqual([
            '.gitignore',
            'README.md',
            'run.py'
        ]);
        expect((await stage('hub:gamma', { paths: [], all: true }, TEXT, options())).ok).toBe(true);
        const at = { dir: mirror, mirrors, text: TEXT, credentials: noCredentials() };
        const computed = await codeTree(src, into.config.layout.depositIgnored, at);
        expect(computed.ok ? computed.tree : '').toBe(gitIn(mirror, 'write-tree').trim());
        write(src, 'run.py', 'print("changed")\n');
        expect((await take('hub:gamma', { paths: ['run.py'] }, TEXT, options())).ok).toBe(true);
        expect(readFileSync(join(src, 'run.py'), 'utf8')).toBe('print(2)\n');
        expect(existsSync(join(hub, 'projects', 'manuscripts', 'gamma', 'code'))).toBe(false);
    });
});

describe('a deposit of a project of the second hub', () => {
    it('writes code_availability into the manifest of the second hub and no byte of the first', async () => {
        const manifestOf = (root: string): string =>
            join(root, 'projects', 'manuscripts', 'alpha', 'project.yml');
        const published = 'https://github.com/someone/alpha-lab-code';
        // `gh repo create` as GitHub runs it: origin set, the branch pushed; the bare repository
        // stands in for GitHub, and origin then reads as GitHub's address.
        const sent: GhRun = (args) => {
            if (args[1] === 'view') return answer(false, '', 'could not resolve to a Repository');
            if (args[1] !== 'create') return answer(true, '', '');
            const source = args[args.indexOf('--source') + 1];
            const bare = join(dir, 'remote', 'alpha-lab-code.git');
            execFileSync('git', ['init', '-q', '--bare', '-b', 'main', bare]);
            gitIn(source, 'remote', 'add', 'origin', bare);
            gitIn(source, 'push', '-q', '-u', 'origin', 'HEAD:main');
            gitIn(source, 'remote', 'set-url', 'origin', `${published}.git`);
            return answer(true, '', '');
        };
        const hubs = [{ key: 'lab', hub: lab, config: into.config }];
        const both = { mirrors, into: { ...into, hubs }, gh: sent, credentials: noCredentials() };
        const firstBefore = readFileSync(manifestOf(hub), 'utf8');
        expect((await adopt('lab:alpha', TEXT, both)).ok).toBe(true);
        gitIn(join(mirrors, 'alpha-lab-code'), 'commit', '-q', '--allow-empty', '-m', 'First');
        const pushed = await createGithub('lab:alpha', TEXT, both);
        expect(pushed.error).toBe('');
        const block = (
            parse(readFileSync(manifestOf(lab), 'utf8')) as {
                code_availability: { status: string; url: string };
            }
        ).code_availability;
        expect(block.status).toBe('deposited');
        expect(block.url).toBe(published);
        expect(readFileSync(manifestOf(hub), 'utf8')).toBe(firstBefore);
    });
});
