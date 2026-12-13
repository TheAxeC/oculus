// Layer 4, server test. The index of a deposit's mirror as the Deposits view works it: the files
// where the tree the code folder would ship differs from the mirror's index, Stage and Unstage of
// chosen paths, the commit of the index as staged with the secret scan over exactly the changes it
// stages, never a flagged file HEAD already holds (G157, G30), and Take into code folder, which
// writes the index's version through the file write chain and moves a file the deposit lacks to
// the Trash (G158), Take All taking only the files its confirm named. A path that resolves outside
// the code folder or the mirror is refused by Stage, Unstage and Take before any file is touched,
// and the route refuses Take and Discard that the page did not confirm before any git runs (G6).
//
// Every repository is made under the system temporary directory with the real git: a hub, a
// mirrors folder and a bare repository standing in for GitHub. `gh` is the stub below, the Trash a
// spy, and the machine's and the user's git configuration are replaced by an empty file
// (`isolateDepositGit`). Nothing reaches the hub's own checkout, ~/.oculus or the network.
// @module-tag slow: its cases run real git against a bare remote, so npm test leaves it out.

import { execFileSync } from 'node:child_process';
import {
    existsSync,
    mkdirSync,
    readFileSync,
    readdirSync,
    realpathSync,
    rmSync,
    statSync,
    symlinkSync,
    writeFileSync
} from 'node:fs';
import { join } from 'node:path';
import { describe, expect } from 'vitest';
import {
    adopt,
    push,
    type DepositOptions
} from '../../../../src/lib/server/git/deposit/deposit.ts';
import type { GhRun, Outcome } from '../../../../src/lib/server/git/deposit/deposit-git.ts';
import { depositFreshness } from '../../../../src/lib/server/git/deposit/compare/code-tree.ts';
import { codeChanges, stage, unstage } from '../../../../src/lib/server/git/deposit/index/stage.ts';
import { commitIndex } from '../../../../src/lib/server/git/deposit/index/commit.ts';
import { take } from '../../../../src/lib/server/git/deposit/index/take.ts';
import { handleDeposit } from '../../../../src/lib/server/git/deposit/deposit-routes.ts';
import { takeWords } from '../../../../src/lib/state/system/deposit-words.ts';
import { setCatalog } from '../../../../src/lib/state/shared/words/text.ts';
import { fsWrites } from '../../../../src/lib/server/core/json.ts';
import { mintToken } from '../../../../src/lib/server/core/auth.ts';
import { words } from '../../../../src/lib/server/core/words.ts';
import type { WriteTarget } from '../../../../src/lib/server/edit/writes.ts';
import { noCredentials } from '../../../fixtures/doubles.ts';
import { it, scratchDir, test } from '../../../fixtures/scratch.ts';
import {
    depositTarget,
    gitIn,
    isolateDepositGit,
    writeInside
} from '../../../fixtures/hubs/deposit-world.ts';
import { TEXT } from '../../text.ts';

isolateDepositGit();

const ID = 'hub:alpha';
const TOKEN = mintToken();

let dir = '';
let hub = '';
let mirrors = '';
let mirror = '';
let into: WriteTarget;
/** The paths the Trash spy was handed, in order. */
let trashed: string[] = [];
const known = new Map<string, string>();

function code(): string {
    return join(hub, 'projects', 'manuscripts', 'alpha', 'code');
}

function write(root: string, name: string, body: string): void {
    writeInside(dir, root, name, body);
}

function read(root: string, name: string): string {
    return readFileSync(join(root, name), 'utf8');
}

function answer(ok: boolean, output: string, error: string): Promise<Outcome> {
    return Promise.resolve({ ok, output, error });
}

/** `gh` over the bare repositories of the throwaway tree, as deposit.test.ts stubs it. */
const gh: GhRun = (args) => {
    const name = args[2];
    if (args[1] === 'view') {
        const url = known.get(name);
        if (url === undefined) return answer(false, '', 'could not resolve to a Repository');
        return answer(true, JSON.stringify({ url, defaultBranchRef: { name: 'main' } }), '');
    }
    if (args[1] === 'create') {
        const source = args[args.indexOf('--source') + 1];
        const bare = join(dir, 'remote', `${name}.git`);
        execFileSync('git', ['init', '-q', '--bare', '-b', 'main', bare]);
        gitIn(source, 'remote', 'add', 'origin', bare);
        gitIn(source, 'push', '-q', '-u', 'origin', 'HEAD:main');
        known.set(name, bare);
        return answer(true, '', '');
    }
    return answer(true, '', '');
};

function options(): DepositOptions {
    return {
        mirrors,
        into,
        gh,
        credentials: noCredentials(),
        ops: () => ({
            roots: [{ key: 'hub', dir: hub, label: 'hub' }],
            writes: fsWrites(),
            history: join(dir, 'history')
        }),
        trash: (path) => {
            trashed.push(path);
            rmSync(path, { force: true });
            return Promise.resolve();
        }
    };
}

/** The paths of the Code folder group, each with its letter. */
async function listed(): Promise<string[]> {
    const changes = await codeChanges(ID, TEXT, options());
    expect(changes.ok).toBe(true);
    return (changes.changes?.code ?? []).map((one) => `${one.letter} ${one.path}`);
}

/** What the mirror's index and the code folder hold, to show a refusal touched nothing. */
function untouched(): string {
    const files = (root: string): string[] =>
        readdirSync(root, { recursive: true, withFileTypes: true })
            .filter((one) => one.isFile() && !one.parentPath.includes('.git'))
            .map(
                (one) =>
                    `${one.parentPath}/${one.name}:${readFileSync(join(one.parentPath, one.name), 'utf8')}`
            )
            .sort();
    const index = statSync(join(mirror, '.git', 'index'));
    return JSON.stringify([index.mtimeMs, index.size, files(code()), files(mirror)]);
}

/**
 * POST /api/deposit of `action` on `paths` with the token and the fields `extra`, which carry the
 * page's confirm when it set one.
 */
function posted(
    action: string,
    paths: string[],
    extra: Record<string, unknown> = {}
): Promise<Response> {
    return handleDeposit(
        new Request('http://127.0.0.1:8791/api/deposit', {
            method: 'POST',
            headers: {
                host: '127.0.0.1:8791',
                origin: 'http://127.0.0.1:8791',
                'sec-fetch-site': 'same-origin',
                'content-type': 'application/json',
                'x-oculus-token': TOKEN
            },
            body: JSON.stringify({ action, id: ID, paths, ...extra })
        }),
        TOKEN,
        { idsFor: () => [ID], deposit: options() }
    );
}

test.beforeAll(async () => {
    dir = scratchDir('oculus-deposit-index-');
    hub = join(dir, 'hub');
    mirrors = join(dir, 'mirrors');
    mirror = join(mirrors, 'alpha-code');
    mkdirSync(mirrors, { recursive: true });
    write(
        hub,
        join('projects', 'manuscripts', 'alpha', 'project.yml'),
        [
            'id: alpha',
            'tier: research',
            'stage: exploring',
            'title: "Alpha"',
            'status:',
            '  line: "the line"',
            'code_availability:',
            '  status: pending',
            '  url: ""',
            '  date: ""',
            '  repo: alpha-code',
            ''
        ].join('\n')
    );
    write(code(), 'README.md', '# alpha\n');
    write(code(), 'm.py', 'print("head")\n');
    write(code(), 'd.py', 'print("gone")\n');
    write(code(), 'f.py', 'print("head")\n');
    into = depositTarget(dir, hub, { scan: [{ dir: 'projects/manuscripts' }] });
    expect((await adopt(ID, TEXT, options())).ok).toBe(true);
    // The first commit, made by Stage All and Commit, and pushed so `origin/main` holds it.
    expect((await stage(ID, { paths: [], all: true, group: 'code' }, TEXT, options())).ok).toBe(
        true
    );
    expect((await commitIndex(ID, 'First', TEXT, options())).ok).toBe(true);
    expect((await push(ID, TEXT, options())).ok).toBe(true);
});

test.afterAll(() => {
    if (dir !== '') rmSync(dir, { recursive: true, force: true });
});

describe('the Code folder group and a commit of the index as staged (G157)', () => {
    it('lists an added, a changed and a removed file, and a staged file against the index, not HEAD', async () => {
        write(code(), 'a.py', 'print("new")\n');
        write(code(), 'm.py', 'print("changed")\n');
        rmSync(join(code(), 'd.py'));
        // The index holds f.py at a version neither HEAD nor the code folder holds; the code
        // folder's f.py is HEAD's, so only a comparison with the index lists it.
        write(mirror, 'f.py', 'print("staged")\n');
        gitIn(mirror, 'add', 'f.py');
        expect(await listed()).toEqual(['A a.py', 'D d.py', 'M f.py', 'M m.py']);
    });

    it('commits exactly the two files staged, leaves the third listed, and the check counts origin/main until Push', async () => {
        // The index's f.py is a version only the deposit holds, so Unstage leaves it in the
        // checkout, where it is a Deposit only change, and puts the index back to HEAD's.
        expect((await unstage(ID, { paths: ['f.py'] }, TEXT, options())).ok).toBe(true);
        expect(read(mirror, 'f.py')).toBe('print("staged")\n');
        expect(gitIn(mirror, 'diff', '--name-only').trim()).toBe('f.py');
        const staged = await stage(ID, { paths: ['a.py', 'm.py'], group: 'code' }, TEXT, options());
        expect(staged).toMatchObject({ ok: true, findings: [] });
        expect((await commitIndex(ID, 'Two of three', TEXT, options())).ok).toBe(true);
        const held = gitIn(mirror, 'show', '--name-only', '--format=', 'HEAD').trim().split('\n');
        expect(held.sort()).toEqual(['a.py', 'm.py']);
        expect(await listed()).toEqual(['D d.py']);
        const at = { dir: mirror, mirrors, text: TEXT, credentials: noCredentials() };
        const before = await depositFreshness(code(), [], at);
        expect(before.state === 'behind' ? before.paths.length : -1).toBe(3);
        expect((await push(ID, TEXT, options())).ok).toBe(true);
        const after = await depositFreshness(code(), [], at);
        expect(after.state === 'behind' ? after.paths : []).toEqual([
            { letter: 'D', path: 'd.py' }
        ]);
    });

    it('lists a pulled commit the code folder lacks, and Take writes the index version over HEAD', async () => {
        const other = join(dir, 'other');
        execFileSync('git', ['clone', '-q', known.get('alpha-code') ?? '', other]);
        write(other, 'p.py', 'print("pulled")\n');
        gitIn(other, 'add', 'p.py');
        gitIn(other, 'commit', '-q', '-m', 'From elsewhere');
        gitIn(other, 'push', '-q', 'origin', 'HEAD:main');
        gitIn(mirror, 'pull', '-q', '--no-rebase', 'origin', 'main');
        expect(await listed()).toContain('D p.py');
        write(mirror, 'm.py', 'print("index")\n');
        gitIn(mirror, 'add', 'm.py');
        expect(gitIn(mirror, 'show', 'HEAD:m.py')).toBe('print("changed")\n');
        const taken = await take(ID, { paths: ['m.py'] }, TEXT, options());
        expect(taken.ok).toBe(true);
        expect(read(code(), 'm.py')).toBe('print("index")\n');
    });
});

describe('Take into code folder and the paths every index action refuses (G158)', () => {
    it('moves a file the deposit lacks to the Trash, after a confirm naming it as such', async () => {
        write(code(), 'n.py', 'print("only here")\n');
        setCatalog(TEXT);
        const asked = takeWords([{ path: 'n.py', letter: 'A' }]);
        expect(asked.detail).toContain(TEXT['deposits.take_trash'].replace('{0}', 'n.py'));
        trashed = [];
        expect((await take(ID, { paths: ['n.py'] }, TEXT, options())).ok).toBe(true);
        // The file operation hands the Trash the path its root resolves to, links followed.
        expect(trashed).toEqual([join(realpathSync(code()), 'n.py')]);
        expect(existsSync(join(code(), 'n.py'))).toBe(false);
    });

    it('refuses Take without the confirm the page sets, and runs nothing', async () => {
        write(code(), 'n.py', 'print("only here")\n');
        trashed = [];
        const response = await posted('take', ['n.py']);
        expect(response.status).toBe(400);
        expect(trashed).toEqual([]);
        expect(existsSync(join(code(), 'n.py'))).toBe(true);
    });

    it('refuses Discard without the confirm the page sets, and runs nothing (G6)', async () => {
        write(mirror, 'stray.py', 'print("deposit only")\n');
        trashed = [];
        const before = untouched();
        const response = await posted('discard', ['stray.py']);
        expect(response.status).toBe(400);
        expect(await response.json()).toEqual({
            error: words(TEXT, 'server.git.confirm_needed')
        });
        expect(trashed).toEqual([]);
        expect(untouched()).toBe(before);
        rmSync(join(mirror, 'stray.py'));
    });

    it('takes with Take All the files its confirm named and leaves one the group listed after', async () => {
        write(code(), 'named.py', 'print("named")\n');
        // The page's list, read before the confirm; the root .gitignore is never taken.
        const named = (await listed())
            .map((one) => one.slice(2))
            .filter((path) => path !== '.gitignore');
        expect(named).toContain('named.py');
        write(code(), 'late.py', 'print("late")\n');
        trashed = [];
        // A body that also sends `all` takes only the paths it names.
        const response = await posted('take', named, { all: true, confirm: true });
        expect(response.status).toBe(200);
        expect(trashed).not.toContain(join(realpathSync(code()), 'late.py'));
        expect(trashed).toContain(join(realpathSync(code()), 'named.py'));
        expect(read(code(), 'late.py')).toBe('print("late")\n');
        rmSync(join(code(), 'late.py'));
    });

    it('refuses Take All, taking nothing, when a file its confirm named is no longer listed', async () => {
        write(code(), 'kept.py', 'print("kept")\n');
        write(code(), 'gone.py', 'print("gone")\n');
        expect(await listed()).toEqual(expect.arrayContaining(['A kept.py', 'A gone.py']));
        rmSync(join(code(), 'gone.py'));
        trashed = [];
        const before = untouched();
        const response = await posted('take', ['kept.py', 'gone.py'], { confirm: true });
        expect(await response.json()).toMatchObject({
            error: words(TEXT, 'server.deposit.take_unlisted', 'gone.py')
        });
        expect(trashed).toEqual([]);
        expect(untouched()).toBe(before);
        rmSync(join(code(), 'kept.py'));
    });

    it.each([
        ['a path that climbs out', '../x'],
        ['an absolute path', '/etc/hosts'],
        ['a path through a link that leaves the folder', 'out/x']
    ])('refuses %s in stage, unstage and take before any file is touched', async (_name, path) => {
        const outside = join(dir, 'outside');
        write(outside, 'x', 'outside\n');
        if (!existsSync(join(code(), 'out'))) symlinkSync(outside, join(code(), 'out'));
        if (!existsSync(join(mirror, 'out'))) symlinkSync(outside, join(mirror, 'out'));
        writeFileSync(join(dir, 'x'), 'beside\n');
        trashed = [];
        const before = untouched();
        const refusal = words(TEXT, 'server.deposit.outside_folder', path);
        const staged = await stage(ID, { paths: [path], group: 'code' }, TEXT, options());
        const unstaged = await unstage(ID, { paths: [path] }, TEXT, options());
        const taken = await take(ID, { paths: [path] }, TEXT, options());
        expect([staged.error, unstaged.error, taken.error]).toEqual([refusal, refusal, refusal]);
        expect(untouched()).toBe(before);
        expect(trashed).toEqual([]);
        expect(read(outside, 'x')).toBe('outside\n');
    });
});

describe('the secret scan of a deposit commit (G30)', () => {
    it('refuses a commit holding a staged secret, naming the file, and commits past an unstaged one', async () => {
        rmSync(join(code(), 'out'), { force: true });
        rmSync(join(mirror, 'out'), { force: true });
        // The m.py the case above staged and took is committed first, so the index holds nothing.
        expect((await commitIndex(ID, 'Taken', TEXT, options())).ok).toBe(true);
        write(code(), '.env', 'TOKEN=shhh\n');
        write(code(), 'b.py', 'print("b")\n');
        const staged = await stage(ID, { paths: ['.env'], group: 'code' }, TEXT, options());
        expect(staged.findings).toEqual([{ kind: 'secret', path: '.env', mb: 0 }]);
        const refused = await commitIndex(ID, 'With a secret', TEXT, options());
        expect(refused.ok).toBe(false);
        expect(refused.error).toContain('.env');
        expect(gitIn(mirror, 'log', '-1', '--format=%s').trim()).not.toBe('With a secret');
        expect((await unstage(ID, { paths: ['.env'] }, TEXT, options())).ok).toBe(true);
        expect((await stage(ID, { paths: ['b.py'], group: 'code' }, TEXT, options())).ok).toBe(
            true
        );
        const written = await commitIndex(ID, 'Past the secret', TEXT, options());
        expect(written.ok).toBe(true);
        expect(gitIn(mirror, 'show', '--name-only', '--format=', 'HEAD').trim()).toBe('b.py');
        expect(await listed()).toContain('A .env');
    });

    it('commits a clean staged file past flagged files HEAD holds and the index leaves as they are', async () => {
        // Two flagged files committed into the mirror past the deposit's commit: `held.env`
        // changed in the mirror's checkout and not staged, `server.key` held as HEAD holds it.
        write(mirror, 'held.env', 'TOKEN=one\n');
        write(mirror, 'server.key', 'KEY\n');
        gitIn(mirror, 'add', '--', 'held.env', 'server.key');
        gitIn(mirror, 'commit', '-q', '-m', 'Flagged at HEAD');
        write(mirror, 'held.env', 'TOKEN=two\n');
        write(code(), 'clean.py', 'print("clean")\n');
        const staged = await stage(ID, { paths: ['clean.py'], group: 'code' }, TEXT, options());
        expect(staged).toMatchObject({ error: '', findings: [] });
        const written = await commitIndex(ID, 'Clean past the flagged', TEXT, options());
        expect(written.ok).toBe(true);
        expect(gitIn(mirror, 'show', '--name-only', '--format=', 'HEAD').trim()).toBe('clean.py');
    });

    it('refuses the commit once a flagged file is staged, naming it', async () => {
        const staged = await stage(ID, { paths: ['held.env'], group: 'deposit' }, TEXT, options());
        expect(staged.findings).toEqual([{ kind: 'secret', path: 'held.env', mb: 0 }]);
        const refused = await commitIndex(ID, 'With the flagged file', TEXT, options());
        expect(refused.ok).toBe(false);
        expect(refused.error).toContain('held.env');
        expect(gitIn(mirror, 'log', '-1', '--format=%s').trim()).toBe('Clean past the flagged');
    });
});
