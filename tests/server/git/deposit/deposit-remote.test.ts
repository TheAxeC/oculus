// Layer 4, server test. The remote actions of a deposit's row
// (server/git/deposit/deposit-remote.ts), one row per input that gives a different outcome (G161):
// Push is plain git to the mirror's remote on any host, with `-u` while the branch has no
// upstream, refused on a detached HEAD and on a branch with no commit, and writes
// `code_availability.url`, `date` and `status` into the manifest with no `gh` command run, and
// `repo` when the remote's last segment names another repository than the mirror, so the row
// reads the same mirror after the push; the url is the remote's address as a web address; Publish
// to GitHub is refused on a branch with no commit before `gh` runs;
// Update GitHub Details runs `gh repo edit` for a remote on github.com alone; Add Remote... sets
// `origin` on a mirror with none and pushes nothing. Through the deposit route, Publish to GitHub
// and Update GitHub Details are refused without their confirm and run nothing, and Add Remote...
// needs none (G6).
//
// Each remote is a bare repository under the test's folder; `gh` is a stub that counts its calls.
// The machine's and the user's git configuration are replaced by an empty file
// (`isolateDepositGit`).
// @module-tag slow: its cases run real git against bare remotes, so npm test leaves it out.

import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect } from 'vitest';
import { parse } from 'yaml';
import { mintToken } from '../../../../src/lib/server/core/auth.ts';
import {
    addRemote,
    createGithub,
    push,
    updateGithub
} from '../../../../src/lib/server/git/deposit/deposit-remote.ts';
import {
    onGithub,
    webAddress,
    type GhRun
} from '../../../../src/lib/server/git/deposit/deposit-git.ts';
import {
    depositRows,
    today,
    type DepositOptions
} from '../../../../src/lib/server/git/deposit/deposit.ts';
import { handleDeposit } from '../../../../src/lib/server/git/deposit/deposit-routes.ts';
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

/** The write token the deposit route is called with. */
const TOKEN = mintToken();

let dir = '';
let hub = '';
let mirrors = '';
let into: WriteTarget;

/** Every `gh` call of the case, by its arguments. */
const calls: string[][] = [];

const gh: GhRun = (args) => {
    calls.push(args);
    return Promise.resolve({ ok: true, output: '', error: '' });
};

function options(): DepositOptions {
    return { mirrors, into, gh, credentials: noCredentials() };
}

function manifestFile(name: string): string {
    return join(hub, 'projects', name, 'project.yml');
}

/**
 * A project `name` whose code folder holds one file, its manifest at the status `status`, naming
 * its repository `name` unless `named` is false.
 */
function plant(name: string, status: string, named = true): void {
    const lines = [
        `id: ${name}`,
        'tier: research',
        'stage: exploring',
        `title: "The title of ${name}"`,
        'status:',
        '  line: "the line"',
        'code_availability:',
        `  status: ${status}`,
        ...(named ? [`  repo: ${name}`] : []),
        '  description: "One line about the repository."',
        '  homepage: "https://example.org/home"',
        '  topics: [tensors, eeg]',
        ''
    ];
    writeInside(dir, join(hub, 'projects', name), 'project.yml', lines.join('\n'));
    writeInside(dir, join(hub, 'projects', name, 'code'), 'run.py', 'print(1)\n');
}

/** The `code_availability` block of the manifest of `name`. */
function block(name: string): Record<string, unknown> {
    const read = parse(readFileSync(manifestFile(name), 'utf8')) as {
        code_availability: Record<string, unknown>;
    };
    return read.code_availability;
}

/** A bare repository named `name`, empty. */
function bare(name: string): string {
    const made = join(dir, 'remote', `${name}.git`);
    execFileSync('git', ['init', '-q', '--bare', '-b', 'main', made]);
    return made;
}

/** A mirror of `name` with one commit, or none when `commit` is false, and no remote. */
function mirrorOf(name: string, commit = true): string {
    const mirror = join(mirrors, name);
    execFileSync('git', ['init', '-q', '-b', 'main', mirror]);
    if (!commit) return mirror;
    writeInside(dir, mirror, 'run.py', 'print(1)\n');
    gitIn(mirror, 'add', '-A');
    gitIn(mirror, 'commit', '-q', '-m', 'First');
    return mirror;
}

/**
 * A mirror of `name` with one commit whose `origin` reads as `address`, its pushes sent to a bare
 * repository of its own through the mirror's `url.<bare>.pushInsteadOf`; answers the bare one.
 */
function mirrorPushingAs(name: string, address: string): string {
    const remote = bare(name);
    const mirror = mirrorOf(name);
    gitIn(mirror, 'remote', 'add', 'origin', address);
    gitIn(mirror, 'config', `url.${remote}.pushInsteadOf`, address);
    return remote;
}

/** A POST of the deposit route with the body `body`, whose project the portfolio holds. */
async function post(body: { action: string; id: string } & Record<string, unknown>) {
    return handleDeposit(
        new Request('http://localhost/api/deposit', {
            method: 'POST',
            headers: { 'content-type': 'application/json', 'x-oculus-token': TOKEN },
            body: JSON.stringify(body)
        }),
        TOKEN,
        { idsFor: () => [body.id], deposit: options() }
    );
}

test.beforeAll(() => {
    dir = scratchDir('oculus-deposit-remote-');
    hub = join(dir, 'hub');
    mirrors = join(dir, 'mirrors');
    mkdirSync(mirrors, { recursive: true });
    into = depositTarget(dir, hub, { scan: [{ dir: 'projects' }] });
});

test.afterAll(() => {
    if (dir !== '') rmSync(dir, { recursive: true, force: true });
});

test.beforeEach(() => {
    calls.length = 0;
});

describe('Push (G161)', () => {
    it('sends the commit to a remote that is not GitHub with no gh, and writes url, date and status', async () => {
        plant('local-push', 'pending');
        const remote = bare('local-push');
        const mirror = mirrorOf('local-push');
        gitIn(mirror, 'remote', 'add', 'origin', remote);
        gitIn(mirror, 'push', '-q', '-u', 'origin', 'main');
        writeInside(dir, mirror, 'more.py', 'print(2)\n');
        gitIn(mirror, 'add', '-A');
        gitIn(mirror, 'commit', '-q', '-m', 'Second');
        const head = gitIn(mirror, 'rev-parse', 'HEAD').trim();
        const sent = await push('hub:local-push', TEXT, options());
        expect(sent.error).toBe('');
        expect(gitIn(remote, 'rev-parse', 'main').trim()).toBe(head);
        expect(calls).toEqual([]);
        expect(block('local-push')).toMatchObject({
            url: remote,
            date: today(),
            status: 'deposited'
        });
    });

    it('pushes with -u after Add Remote..., and writes url, date and status', async () => {
        plant('added', 'pending');
        const remote = bare('added');
        const mirror = mirrorOf('added');
        expect((await addRemote('hub:added', remote, TEXT, options())).error).toBe('');
        expect(gitIn(remote, 'for-each-ref').trim()).toBe('');
        const sent = await push('hub:added', TEXT, options());
        expect(sent.error).toBe('');
        expect(gitIn(mirror, 'rev-parse', '--abbrev-ref', 'main@{upstream}').trim()).toBe(
            'origin/main'
        );
        expect(gitIn(remote, 'rev-parse', 'main').trim()).toBe(
            gitIn(mirror, 'rev-parse', 'HEAD').trim()
        );
        expect(block('added')).toMatchObject({ url: remote, status: 'deposited' });
        expect(calls).toEqual([]);
    });

    it('is refused in plain words on a detached HEAD', async () => {
        plant('detached', 'pending');
        const remote = bare('detached');
        const mirror = mirrorOf('detached');
        gitIn(mirror, 'remote', 'add', 'origin', remote);
        gitIn(mirror, 'checkout', '-q', '--detach');
        const sent = await push('hub:detached', TEXT, options());
        expect(sent.ok).toBe(false);
        expect(sent.error).toBe(TEXT['server.deposit.push_detached']);
        expect(gitIn(remote, 'for-each-ref').trim()).toBe('');
        expect(block('detached').status).toBe('pending');
    });

    it('writes deposited over legacy for a public remote', async () => {
        plant('was-legacy', 'legacy');
        const remote = bare('was-legacy');
        const mirror = mirrorOf('was-legacy');
        gitIn(mirror, 'remote', 'add', 'origin', remote);
        expect((await push('hub:was-legacy', TEXT, options())).error).toBe('');
        expect(block('was-legacy').status).toBe('deposited');
    });

    it.each([
        { input: 'an https remote', address: 'https://github.com/u/other.git' },
        { input: 'an SSH remote', address: 'git@github.com:u/other.git' }
    ])(
        'writes repo when $input names another repository, and the rows read the mirror as made',
        async ({ address }) => {
            const name = `renamed-${address.startsWith('git@') ? 'ssh' : 'https'}`;
            plant(name, 'pending', false);
            const remote = mirrorPushingAs(name, address);
            const sent = await push(`hub:${name}`, TEXT, options());
            expect(sent.error).toBe('');
            expect(gitIn(remote, 'rev-parse', 'main').trim()).toBe(
                gitIn(join(mirrors, name), 'rev-parse', 'HEAD').trim()
            );
            expect(block(name)).toMatchObject({
                repo: name,
                url: 'https://github.com/u/other',
                date: today(),
                status: 'deposited'
            });
            const row = (await depositRows(options())).find((one) => one.id === `hub:${name}`);
            expect(row).toMatchObject({ repo: name, made: true });
        }
    );

    it.each([
        { input: 'with .git', address: 'https://github.com/u/same-git.git', name: 'same-git' },
        {
            input: 'with a trailing slash',
            address: 'https://github.com/u/same-slash/',
            name: 'same-slash'
        }
    ])('writes no repo when the remote $input names the mirror', async ({ address, name }) => {
        plant(name, 'pending', false);
        mirrorPushingAs(name, address);
        expect((await push(`hub:${name}`, TEXT, options())).error).toBe('');
        const written = block(name);
        expect(written).toMatchObject({ status: 'deposited', date: today() });
        expect(Object.hasOwn(written, 'repo')).toBe(false);
    });

    it('is refused in plain words on a branch with no commit, and pushes nothing', async () => {
        plant('no-commit', 'pending');
        const remote = bare('no-commit');
        gitIn(mirrorOf('no-commit', false), 'remote', 'add', 'origin', remote);
        const sent = await push('hub:no-commit', TEXT, options());
        expect(sent.ok).toBe(false);
        expect(sent.error).toBe(TEXT['server.deposit.push_no_commit']);
        expect(gitIn(remote, 'for-each-ref').trim()).toBe('');
        expect(block('no-commit').url).toBeUndefined();
    });

    it('refuses Publish to GitHub in plain words on a branch with no commit before gh runs', async () => {
        plant('no-commit-gh', 'pending');
        mirrorOf('no-commit-gh', false);
        const sent = await createGithub('hub:no-commit-gh', TEXT, options());
        expect(sent.ok).toBe(false);
        expect(sent.error).toBe(TEXT['server.deposit.push_no_commit']);
        expect(calls).toEqual([]);
        expect(block('no-commit-gh').status).toBe('pending');
    });
});

describe('the url Push writes and whether the remote is on github.com (G161)', () => {
    it.each([
        {
            address: 'git@github.com:owner/repo.git',
            url: 'https://github.com/owner/repo',
            github: true
        },
        {
            address: 'ssh://git@github.com/owner/repo.git',
            url: 'https://github.com/owner/repo',
            github: true
        },
        {
            address: 'https://github.com/owner/repo.git',
            url: 'https://github.com/owner/repo',
            github: true
        },
        {
            address: 'ssh://git@host:2222/owner/repo.git',
            url: 'https://host/owner/repo',
            github: false
        },
        {
            address: 'https://gitlab.com/owner/repo.git',
            url: 'https://gitlab.com/owner/repo',
            github: false
        },
        { address: 'http://example.org/repo', url: 'http://example.org/repo', github: false },
        { address: '/srv/git/repo.git', url: '/srv/git/repo.git', github: false }
    ])('$address', ({ address, url, github }) => {
        expect(webAddress(address)).toBe(url);
        expect(onGithub(webAddress(address))).toBe(github);
    });

    it('offers Update GitHub Details on the rows whose remote is on github.com', async () => {
        for (const [name, address] of [
            ['gh-ssh', 'git@github.com:owner/gh-ssh.git'],
            ['gh-https', 'https://github.com/owner/gh-https.git'],
            ['lab', 'https://gitlab.com/owner/lab.git']
        ]) {
            plant(name, 'deposited');
            gitIn(mirrorOf(name), 'remote', 'add', 'origin', address);
        }
        const rows = await depositRows(options());
        const github = Object.fromEntries(rows.map((row) => [row.id, row.github]));
        expect(github['hub:gh-ssh']).toBe(true);
        expect(github['hub:gh-https']).toBe(true);
        expect(github['hub:lab']).toBe(false);
    });
});

describe('Update GitHub Details (G161)', () => {
    it('is refused before gh runs for a remote not on github.com', async () => {
        plant('on-lab', 'deposited');
        gitIn(mirrorOf('on-lab'), 'remote', 'add', 'origin', 'https://gitlab.com/owner/on-lab.git');
        const sent = await updateGithub('hub:on-lab', TEXT, options());
        expect(sent.ok).toBe(false);
        expect(sent.error).toBe(TEXT['server.deposit.not_github']);
        expect(calls).toEqual([]);
    });

    it("runs gh repo edit with the manifest's description, homepage and topics on github.com", async () => {
        plant('on-gh', 'deposited');
        gitIn(mirrorOf('on-gh'), 'remote', 'add', 'origin', 'git@github.com:owner/on-gh.git');
        expect((await updateGithub('hub:on-gh', TEXT, options())).error).toBe('');
        expect(calls).toEqual([
            [
                'repo',
                'edit',
                'owner/on-gh',
                '--description',
                'One line about the repository.',
                '--homepage',
                'https://example.org/home',
                '--add-topic',
                'tensors',
                '--add-topic',
                'eeg'
            ]
        ]);
    });
});

describe('Add Remote... (G161)', () => {
    it.each([
        {
            input: 'a mirror that has a remote',
            has: true,
            address: 'x',
            words: 'server.deposit.remote_present'
        },
        {
            input: 'the empty address',
            has: false,
            address: '',
            words: 'server.deposit.remote_empty'
        },
        {
            input: 'an address starting with -',
            has: false,
            address: '--upload-pack=x',
            words: 'server.deposit.remote_option'
        }
    ])('is refused on $input before git runs', async ({ has, address, words }) => {
        const name = `refused-${words.split('.').at(-1) ?? ''}`;
        plant(name, 'pending');
        const mirror = mirrorOf(name);
        if (has) gitIn(mirror, 'remote', 'add', 'origin', bare(name));
        const before = readFileSync(join(mirror, '.git', 'config'), 'utf8');
        const sent = await addRemote(`hub:${name}`, address, TEXT, options());
        expect(sent.ok).toBe(false);
        expect(sent.error).toBe(TEXT[words]);
        expect(readFileSync(join(mirror, '.git', 'config'), 'utf8')).toBe(before);
    });

    it('is refused with what git said when git refuses the address', async () => {
        plant('locked', 'pending');
        const mirror = mirrorOf('locked');
        writeFileSync(join(mirror, '.git', 'config.lock'), '');
        const sent = await addRemote('hub:locked', bare('locked'), TEXT, options());
        expect(sent.ok).toBe(false);
        expect(sent.error).not.toBe('');
        rmSync(join(mirror, '.git', 'config.lock'));
        expect(gitIn(mirror, 'remote').trim()).toBe('');
    });

    it('sets origin to the address on a mirror with none and pushes nothing', async () => {
        plant('fresh-remote', 'pending');
        const remote = bare('fresh-remote');
        const mirror = mirrorOf('fresh-remote');
        expect((await addRemote('hub:fresh-remote', remote, TEXT, options())).error).toBe('');
        expect(gitIn(mirror, 'remote', 'get-url', 'origin').trim()).toBe(remote);
        expect(gitIn(remote, 'for-each-ref').trim()).toBe('');
        expect(calls).toEqual([]);
    });
});

describe('the confirm of the remote actions (G6)', () => {
    it.each(['githubCreate', 'githubDetails'])(
        'refuses %s without confirm: true and runs nothing',
        async (action) => {
            const name = `unconfirmed-${action.toLowerCase()}`;
            plant(name, 'pending');
            const mirror = mirrorOf(name);
            const answer = await post({ action, id: `hub:${name}` });
            expect(answer.status).toBe(400);
            expect(calls).toEqual([]);
            expect(gitIn(mirror, 'remote').trim()).toBe('');
        }
    );

    it('runs Add Remote... with no confirm', async () => {
        plant('no-confirm', 'pending');
        const remote = bare('no-confirm');
        const mirror = mirrorOf('no-confirm');
        const answer = await post({ action: 'addRemote', id: 'hub:no-confirm', address: remote });
        expect(answer.status).toBe(200);
        expect(gitIn(mirror, 'remote', 'get-url', 'origin').trim()).toBe(remote);
    });
});
