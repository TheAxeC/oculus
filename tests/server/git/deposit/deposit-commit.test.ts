// Layer 4, server test. The deposit route's ways to make, amend and send a commit and to carry a
// rebase on, which the Deposits view's commit box, Commit list, `...` menu and sequence line press
// as the Repositories view's do: a commit of every file of Changes once each is staged, holding
// exactly those files (G157); Commit (Amend), which replaces the mirror's one commit with the files
// staged, keeps its message when the field is empty, and is refused in the Repositories words on a
// mirror with no commit and on a commit the upstream already holds (G30); Push Tags, refused with
// no remote and without the page's confirm before any git runs, and with a remote `git push
// --tags` to it, which writes nothing into the project's file (G6, G161); and Continue of a rebase
// the mirror is in the middle of, refused without the page's confirm and while a path is unmerged,
// and carrying the rebase on once it is resolved, as the Repositories view's Continue does (G30).
//
// Every repository is made under the system temporary directory with the real git: a hub, a
// mirrors folder and a bare repository standing in for the remote. `gh` is never reached, and the
// machine's and the user's git configuration are replaced by an empty file (`isolateDepositGit`).
// Nothing reaches the hub's own checkout, ~/.oculus or the network.
// @module-tag slow: its cases run real git against a bare remote, so npm test leaves it out.

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect } from 'vitest';
import { adopt, type DepositOptions } from '../../../../src/lib/server/git/deposit/deposit.ts';
import type { GhRun } from '../../../../src/lib/server/git/deposit/deposit-git.ts';
import { handleDeposit } from '../../../../src/lib/server/git/deposit/deposit-routes.ts';
import { mintToken } from '../../../../src/lib/server/core/auth.ts';
import { words } from '../../../../src/lib/server/core/words.ts';
import type { WriteTarget } from '../../../../src/lib/server/edit/writes.ts';
import { it, scratchDir, test } from '../../../fixtures/scratch.ts';
import {
    depositPost,
    depositTarget,
    gitIn,
    isolateDepositGit,
    listedChanges,
    writeAlpha,
    writeInside,
    writingOptions
} from '../../../fixtures/hubs/deposit-world.ts';
import { TEXT } from '../../text.ts';

isolateDepositGit();

const ID = 'hub:alpha';
const TOKEN = mintToken();

let dir = '';
let hub = '';
let mirrors = '';
let mirror = '';
let bare = '';
let into: WriteTarget;

function code(): string {
    return join(hub, 'projects', 'manuscripts', 'alpha', 'code');
}

function manifest(): string {
    return readFileSync(join(hub, 'projects', 'manuscripts', 'alpha', 'project.yml'), 'utf8');
}

function write(root: string, name: string, body: string): void {
    writeInside(dir, root, name, body);
}

/** A `gh` that knows no repository, so Create Deposit makes an empty mirror with no remote. */
const gh: GhRun = () =>
    Promise.resolve({ ok: false, output: '', error: 'could not resolve to a Repository' });

function options(): DepositOptions {
    return writingOptions({ mirrors, into, gh, hub, history: join(dir, 'history') });
}

function listed(): Promise<string[]> {
    return listedChanges(ID, options());
}

/** The files the commit at HEAD changed, in path order. */
function headFiles(): string[] {
    return gitIn(mirror, 'show', '--name-only', '--format=', 'HEAD').trim().split('\n').sort();
}

/** How many commits HEAD's history holds. */
function commits(): number {
    return Number(gitIn(mirror, 'rev-list', '--count', 'HEAD').trim());
}

/** Whether the mirror has a commit at all. */
function hasHead(): boolean {
    try {
        execFileSync('git', ['-C', mirror, 'rev-parse', '--verify', '--quiet', 'HEAD']);
        return true;
    } catch {
        return false;
    }
}

/** The entries the mirror's index stages, which a refusal leaves as they were. */
function indexed(): string {
    return gitIn(mirror, 'ls-files', '-s');
}

/**
 * POST /api/deposit of `action` with the token and the fields `extra`, which carry the page's
 * confirm when it set one.
 */
async function posted(
    action: string,
    extra: Record<string, unknown> = {}
): Promise<{ status: number; body: { ok?: boolean; output?: string; error?: string } }> {
    const response = await handleDeposit(depositPost(TOKEN, { action, id: ID, ...extra }), TOKEN, {
        idsFor: () => [ID],
        deposit: options()
    });
    return { status: response.status, body: (await response.json()) as Record<string, string> };
}

test.beforeAll(async () => {
    dir = scratchDir('oculus-deposit-commit-');
    hub = join(dir, 'hub');
    mirrors = join(dir, 'mirrors');
    mirror = join(mirrors, 'alpha-code');
    bare = join(dir, 'remote', 'alpha-code.git');
    mkdirSync(mirrors, { recursive: true });
    writeAlpha(dir, hub);
    into = depositTarget(dir, hub, { scan: [{ dir: 'projects/manuscripts' }] });
    expect((await adopt(ID, TEXT, options())).ok).toBe(true);
});

test.afterAll(() => {
    if (dir !== '') rmSync(dir, { recursive: true, force: true });
});

describe('a commit of the files of Changes and Commit (Amend) through the deposit route (G157, G30)', () => {
    it('refuses Commit (Amend) on a mirror with no commit in the Repositories words, and runs nothing', async () => {
        const before = indexed();
        const answer = await posted('commit', { message: 'Again', amend: true, confirm: true });
        expect(answer.status).toBe(400);
        expect(answer.body.error).toBe(words(TEXT, 'git.amend_none'));
        expect(hasHead()).toBe(false);
        expect(indexed()).toBe(before);
    });

    it('commits every file Changes lists once each is staged, holding exactly those files', async () => {
        const paths = (await listed()).map((one) => one.slice(2));
        expect(paths).toEqual(expect.arrayContaining(['README.md', 'd.py', 'm.py']));
        expect((await posted('stage', { paths })).body.ok).toBe(true);
        expect((await posted('commit', { message: 'First', confirm: true })).body.ok).toBe(true);
        expect(headFiles()).toEqual([...paths].sort());
        expect(await listed()).toEqual([]);
    });

    it('replaces the one commit with Commit (Amend), holding the files staged, and keeps its message for an empty field', async () => {
        write(code(), 'n.py', 'print("n")\n');
        expect((await posted('stage', { paths: ['n.py'] })).body.ok).toBe(true);
        const amended = await posted('commit', {
            message: 'First, with n.py',
            amend: true,
            confirm: true
        });
        expect(amended.body.ok).toBe(true);
        expect(commits()).toBe(1);
        expect(gitIn(mirror, 'log', '-1', '--format=%s').trim()).toBe('First, with n.py');
        expect(headFiles()).toContain('n.py');
        write(code(), 'o.py', 'print("o")\n');
        expect((await posted('stage', { paths: ['o.py'] })).body.ok).toBe(true);
        const kept = await posted('commit', { message: '', amend: true, confirm: true });
        expect(kept.body.ok).toBe(true);
        expect(commits()).toBe(1);
        expect(gitIn(mirror, 'log', '-1', '--format=%s').trim()).toBe('First, with n.py');
        expect(headFiles()).toEqual(expect.arrayContaining(['n.py', 'o.py']));
    });

    it('commits the three files of Changes, an added, a changed and a removed one, once each is staged', async () => {
        write(code(), 'a.py', 'print("added")\n');
        write(code(), 'm.py', 'print("changed")\n');
        rmSync(join(code(), 'd.py'));
        expect(await listed()).toEqual(['A a.py', 'D d.py', 'M m.py']);
        const paths = ['a.py', 'd.py', 'm.py'];
        expect((await posted('stage', { paths })).body.ok).toBe(true);
        expect((await posted('commit', { message: 'Three', confirm: true })).body.ok).toBe(true);
        expect(headFiles()).toEqual(paths);
        expect(commits()).toBe(2);
    });
});

describe('Push Tags of a deposit (G6, G161)', () => {
    it('refuses Push Tags on a deposit with no remote in plain words', async () => {
        gitIn(mirror, 'tag', 'v1');
        const answer = await posted('pushTags', { confirm: true });
        expect(answer.status).toBe(400);
        expect(answer.body.error).toBe(words(TEXT, 'server.deposit.no_remote'));
    });

    it('refuses Push Tags the page did not confirm before any git runs', async () => {
        execFileSync('git', ['init', '-q', '--bare', '-b', 'main', bare]);
        expect((await posted('addRemote', { address: bare })).body.ok).toBe(true);
        expect((await posted('push', { confirm: true })).body.ok).toBe(true);
        const answer = await posted('pushTags');
        expect(answer.status).toBe(400);
        expect(gitIn(bare, 'tag', '--list').trim()).toBe('');
    });

    it('sends every tag to the remote with a confirm, and writes nothing into the project', async () => {
        const before = manifest();
        const answer = await posted('pushTags', { confirm: true });
        expect(answer.body.ok).toBe(true);
        expect(gitIn(bare, 'tag', '--list').trim()).toBe('v1');
        expect(manifest()).toBe(before);
    });

    it('refuses Commit (Amend) of a commit the remote already holds, and runs nothing', async () => {
        const head = gitIn(mirror, 'rev-parse', 'HEAD').trim();
        const answer = await posted('commit', { message: 'Late', amend: true, confirm: true });
        expect(answer.body.error).toBe(words(TEXT, 'server.git.amend_pushed'));
        expect(gitIn(mirror, 'rev-parse', 'HEAD').trim()).toBe(head);
    });
});

describe('Continue of a rebase the mirror is in the middle of (G30)', () => {
    /** Whether the mirror is in the middle of a rebase, read as git itself does. */
    function rebasing(): boolean {
        return existsSync(
            resolve(mirror, gitIn(mirror, 'rev-parse', '--git-path', 'rebase-merge').trim())
        );
    }

    it('refuses Continue unconfirmed and while a path is unmerged, and carries the rebase on once it is resolved', async () => {
        gitIn(mirror, 'reset', '-q', '--hard');
        write(mirror, 'c.txt', 'main\n');
        gitIn(mirror, 'add', 'c.txt');
        gitIn(mirror, 'commit', '-q', '-m', 'Main side');
        gitIn(mirror, 'checkout', '-q', '-b', 'side', 'HEAD~1');
        write(mirror, 'c.txt', 'side\n');
        gitIn(mirror, 'add', 'c.txt');
        gitIn(mirror, 'commit', '-q', '-m', 'Other side');
        expect(() => gitIn(mirror, 'rebase', 'main')).toThrow();
        expect(rebasing()).toBe(true);

        expect((await posted('continueRebase')).status).toBe(400);
        const conflicted = await posted('continueRebase', { confirm: true });
        expect(conflicted.body.error).toBe(words(TEXT, 'server.git.still_conflicted', 'c.txt'));
        expect(rebasing()).toBe(true);

        write(mirror, 'c.txt', 'both\n');
        gitIn(mirror, 'add', 'c.txt');
        const carried = await posted('continueRebase', { confirm: true });
        expect(carried.body.ok).toBe(true);
        expect(rebasing()).toBe(false);
        expect(gitIn(mirror, 'log', '-2', '--format=%s').trim().split('\n')).toEqual([
            'Other side',
            'Main side'
        ]);
    });
});
