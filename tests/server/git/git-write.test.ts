// What server/git/git-write.ts runs, and what it refuses to run.
//
// Every repository here is made under the system temporary directory with the real git, and the
// allowed root comes from local.yml inside that directory, so nothing reaches the hub's own
// checkout.
//
// The machine's and the user's git configuration are replaced by an empty file (`isolateGit`),
// so no hook, identity or signing key of the machine runs or is read.
//
// What this does NOT cover: `claude` is never run.
// @module-tag slow: its cases start real git processes, so npm test leaves it out.

import { execFileSync } from 'node:child_process';
import {
    chmodSync,
    existsSync,
    lstatSync,
    mkdirSync,
    readFileSync,
    rmSync,
    symlinkSync,
    unlinkSync,
    writeFileSync
} from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { describe, expect, vi } from 'vitest';
import {
    allowedRoots,
    applyPatch,
    commit,
    createBranch,
    push,
    stage,
    statusHolds,
    statusIn,
    switchBranch,
    trackedChange,
    unstage,
    untrackedAmong
} from '../../../src/lib/server/git/git-write.ts';
import type { StatusRecord } from '../../../src/lib/server/core/git/parse.ts';
import { worktreePath } from '../../../src/lib/data/helpers/worktrees.ts';
import {
    abortMerge,
    discard,
    merge,
    stageAll,
    stoppedOn
} from '../../../src/lib/server/git/git-index.ts';
import { createWorktree, removeWorktree, stash } from '../../../src/lib/server/git/git-refs.ts';
import { pull } from '../../../src/lib/server/git/git-remote.ts';
import { it, scratchDir, test } from '../../fixtures/scratch.ts';
import { TEXT } from '../text.ts';
import { gitAt, isolateGit, put, scratchRepo } from './refs/repo.ts';

isolateGit();

let dir = '';
let repo = '';
let remote = '';
/**
 * The roots every operation of this suite runs under. In production the route names them from the
 * published workspaces and the machine's hub it holds; here the hub is the repository below.
 */
let ROOTS: string[] = [];

/** The worktrees folder of every repository here, as `git.worktrees_dir` would name it. */
const TREES = 'kept/trees';

/** A git command inside the throwaway directory, and nowhere else, for setting a case up. */
function git(root: string, ...args: string[]): string {
    return execFileSync('git', ['-C', root, ...args], { encoding: 'utf8' });
}

function write(root: string, name: string, body: string): void {
    const full = join(root, name);
    expect(resolve(full).startsWith(resolve(root) + sep)).toBe(true);
    writeFileSync(full, body);
}

test.beforeAll(() => {
    dir = scratchDir('oculus-git-write-');
    repo = join(dir, 'repo');
    remote = join(dir, 'remote.git');
    execFileSync('git', ['init', '-q', '-b', 'main', repo]);
    execFileSync('git', ['init', '-q', '--bare', remote]);
    for (const root of [repo]) {
        git(root, 'config', 'user.email', 'nobody@example.invalid');
        git(root, 'config', 'user.name', 'Nobody');
        git(root, 'config', 'commit.gpgsign', 'false');
    }
    write(repo, 'kept.txt', 'one\n');
    git(repo, 'add', 'kept.txt');
    git(repo, 'commit', '-q', '-m', 'First');

    ROOTS = allowedRoots([], repo);
});

test.afterAll(() => {
    if (dir !== '') rmSync(dir, { recursive: true, force: true });
});

/** The porcelain of the repository, as the setup reads it back. */
function status(): string {
    return git(repo, 'status', '--porcelain');
}

describe('staging', () => {
    it('stages a path, takes it back out, and leaves the worktree alone', async () => {
        write(repo, 'kept.txt', 'two\n');
        expect(status()).toContain(' M kept.txt');

        const staged = await stage(gitAt(repo), ['kept.txt'], TEXT, ROOTS);
        expect(staged.ok).toBe(true);
        expect(status()).toContain('M  kept.txt');

        const back = await unstage(gitAt(repo), ['kept.txt'], TEXT, ROOTS);
        expect(back.ok).toBe(true);
        expect(status()).toContain(' M kept.txt');
        expect(readFileSync(join(repo, 'kept.txt'), 'utf8')).toBe('two\n');
    });

    it('stages, unstages and discards a path whose name holds brackets, and not the path they match', async () => {
        const root = scratchRepo('oculus-literal-');
        const roots = allowedRoots([], root);
        put(root, 'x[1].txt', 'one\n');
        put(root, 'x1.txt', 'one\n');
        git(root, 'add', '-A');
        git(root, 'commit', '-q', '-m', 'Both');
        put(root, 'x[1].txt', 'two\n');
        put(root, 'x1.txt', 'two\n');
        const lines = (): string[] =>
            git(root, 'status', '--porcelain')
                .split('\n')
                .filter((line) => line !== '');

        expect((await stage(gitAt(root), ['x[1].txt'], TEXT, roots)).ok).toBe(true);
        expect(lines()).toEqual([' M x1.txt', 'M  x[1].txt']);

        git(root, 'add', 'x1.txt');
        expect((await unstage(gitAt(root), ['x[1].txt'], TEXT, roots)).ok).toBe(true);
        expect(lines()).toEqual(['M  x1.txt', ' M x[1].txt']);

        git(root, 'reset', '-q');
        expect((await discard(gitAt(root), ['x[1].txt'], TEXT, roots)).ok).toBe(true);
        expect(readFileSync(join(root, 'x[1].txt'), 'utf8')).toBe('one\n');
        expect(readFileSync(join(root, 'x1.txt'), 'utf8')).toBe('two\n');
    });

    it('discards a tracked change', async () => {
        const answer = await discard(gitAt(repo), ['kept.txt'], TEXT, ROOTS);
        expect(answer.ok).toBe(true);
        expect(readFileSync(join(repo, 'kept.txt'), 'utf8')).toBe('one\n');
    });

    it('stages a path whose type changed and discards it, the whole path each time', async () => {
        write(repo, 'typed.txt', 'typed\n');
        git(repo, 'add', 'typed.txt');
        git(repo, 'commit', '-q', '-m', 'Add typed');
        unlinkSync(join(repo, 'typed.txt'));
        symlinkSync('kept.txt', join(repo, 'typed.txt'));
        const codes = async (): Promise<string[]> => {
            const found: string[] = [];
            await statusIn(gitAt(repo), (record: StatusRecord) => {
                if (record.path === 'typed.txt') found.push(record.code);
                return true;
            });
            return found;
        };
        expect(await codes()).toEqual([' T']);

        expect((await stage(gitAt(repo), ['typed.txt'], TEXT, ROOTS)).ok).toBe(true);
        expect(await codes()).toEqual(['T ']);
        expect(git(repo, 'ls-files', '-s', 'typed.txt')).toMatch(/^120000 /);

        expect((await unstage(gitAt(repo), ['typed.txt'], TEXT, ROOTS)).ok).toBe(true);
        expect(await codes()).toEqual([' T']);

        expect((await discard(gitAt(repo), ['typed.txt'], TEXT, ROOTS)).ok).toBe(true);
        expect(await codes()).toEqual([]);
        expect(lstatSync(join(repo, 'typed.txt')).isSymbolicLink()).toBe(false);
        expect(readFileSync(join(repo, 'typed.txt'), 'utf8')).toBe('typed\n');
    });
});

describe('committing', () => {
    it('commits a multi-line message holding quotes and backticks', async () => {
        write(repo, 'kept.txt', 'three\n');
        await stage(gitAt(repo), ['kept.txt'], TEXT, ROOTS);
        const message = 'Add the "thing"\n\n- Keep `one` and $two\n- Do not break \'quoting\'\n';
        const answer = await commit(gitAt(repo), message, TEXT, ROOTS);
        expect(answer.ok).toBe(true);
        expect(git(repo, 'log', '-1', '--pretty=%B')).toContain('Add the "thing"');
        expect(git(repo, 'log', '-1', '--pretty=%B')).toContain("- Do not break 'quoting'");
    });
});

describe('pushing', () => {
    it('pushes to the upstream once there is one', async () => {
        git(repo, 'remote', 'add', 'origin', remote);
        git(repo, 'push', '-q', '-u', 'origin', 'main');
        write(repo, 'kept.txt', 'five\n');
        await stage(gitAt(repo), ['kept.txt'], TEXT, ROOTS);
        await commit(gitAt(repo), 'Set it to five\n', TEXT, ROOTS);
        const answer = await push(gitAt(repo), TEXT, ROOTS);
        expect(answer.ok).toBe(true);
        // The bare repository's own HEAD is whatever git init made it; the branch that was pushed
        // is the one to read.
        const there = execFileSync('git', ['-C', remote, 'log', '-1', '--pretty=%s', 'main'], {
            encoding: 'utf8'
        });
        expect(there.trim()).toBe('Set it to five');
    });
});

describe('branches', () => {
    it('creates one and checks it out', async () => {
        const answer = await createBranch(gitAt(repo), 'work/one', TEXT, ROOTS);
        expect(answer.ok).toBe(true);
        expect(git(repo, 'rev-parse', '--abbrev-ref', 'HEAD').trim()).toBe('work/one');
    });

    /**
     * The tree a switch starts from and the branch it goes to: a clean tree, an untracked file
     * only, which git carries across, and a change to a tracked file, which the switch refuses with
     * the catalog's sentence. Each row starts from the branch it names.
     */
    const SWITCHES: [string, string | null, string, string, string | null][] = [
        ['a clean tree', null, 'work/one', 'main', null],
        ['an untracked file only', 'untracked.txt', 'work/one', 'main', null],
        [
            'a modified tracked file',
            'kept.txt',
            'main',
            'work/one',
            'The working tree is dirty, so switching would carry the changes across'
        ]
    ];

    it('switches to another branch', async () => {
        for (const [row, file, from, to, refusal] of SWITCHES) {
            git(repo, 'switch', '-q', from);
            if (file !== null) write(repo, file, 'carried\n');
            const answer = await switchBranch(gitAt(repo), to, TEXT, ROOTS);
            expect(answer.ok, row).toBe(refusal === null);
            expect(answer.error, row).toBe(refusal ?? '');
            expect(git(repo, 'rev-parse', '--abbrev-ref', 'HEAD').trim(), row).toBe(
                refusal === null ? to : from
            );
            if (file === null) continue;
            expect(readFileSync(join(repo, file), 'utf8'), row).toBe('carried\n');
            if (refusal === null) rmSync(join(repo, file));
            else git(repo, 'checkout', '--', file);
        }
    });
});

describe('worktrees', () => {
    const name = 'package-one';
    /** The worktree's path. It is read in each case, since the repository is made in beforeAll. */
    const where = (): string => worktreePath(repo, name, TREES);

    it('makes one under the worktrees folder the setting names, on a branch of its name (G13)', async () => {
        const path = where();
        const answer = await createWorktree(gitAt(repo), name, TREES, TEXT, ROOTS);
        expect(answer.ok).toBe(true);
        expect(git(path, 'rev-parse', '--abbrev-ref', 'HEAD').trim()).toBe(name);
        expect(path).toBe(`${repo}/kept/trees/${name}`);
    });
});

describe('the merge back', () => {
    const name = 'package-one';

    it('leaves a conflicted merge in progress and names what conflicted', async () => {
        git(repo, 'branch', 'other');
        git(repo, 'switch', '-q', 'other');
        write(repo, 'kept.txt', 'from the other branch\n');
        git(repo, 'add', 'kept.txt');
        git(repo, 'commit', '-q', '-m', 'Other');
        git(repo, 'switch', '-q', 'main');
        write(repo, 'kept.txt', 'from main\n');
        git(repo, 'add', 'kept.txt');
        git(repo, 'commit', '-q', '-m', 'Main');

        const answer = await merge(gitAt(repo), 'other', TEXT, ROOTS);
        expect(answer.ok).toBe(false);
        expect(answer.error).toContain('kept.txt');
        expect(answer.error).toContain('Merge Changes');
        // The merge is left in progress for the merge editor: the path is unmerged, MERGE_HEAD is
        // there, and the file holds git's conflict markers. The worktrees folder is untracked
        // here, which is what the repository's .gitignore is for.
        expect(
            status()
                .split('\n')
                .filter((line) => line.trim() !== '' && !line.startsWith('??'))
        ).toEqual(['UU kept.txt']);
        expect(existsSync(join(repo, '.git', 'MERGE_HEAD'))).toBe(true);
        expect(readFileSync(join(repo, 'kept.txt'), 'utf8')).toContain('<<<<<<<');

        // Abort Merge takes it back to main's side, which the cases after this one start from.
        expect((await abortMerge(gitAt(repo), TEXT, ROOTS)).ok).toBe(true);
        expect(existsSync(join(repo, '.git', 'MERGE_HEAD'))).toBe(false);
        expect(readFileSync(join(repo, 'kept.txt'), 'utf8')).toBe('from main\n');
    });

    // A Cancel while the merge's pre-merge-commit hook runs: git has the merge's result in the
    // index by then and writes MERGE_HEAD only once the hook has failed, so the answer must come
    // from a git that ran that path to its end. One row merges directly, one through a pull,
    // whose own git starts the merging git.
    it.each(['merge', 'pull'] as const)(
        'names the merge a cancelled %s left in progress, and Abort Merge takes it back',
        async (how) => {
            const at = scratchDir('oculus-git-cancel-');
            const up = join(at, 'up');
            const here = join(at, 'here');
            execFileSync('git', ['init', '-q', '-b', 'main', up]);
            git(up, 'config', 'user.email', 'nobody@example.invalid');
            git(up, 'config', 'user.name', 'Nobody');
            write(up, 'kept.txt', 'one\n');
            git(up, 'add', 'kept.txt');
            git(up, 'commit', '-q', '-m', 'First');
            execFileSync('git', ['clone', '-q', up, here]);
            git(here, 'config', 'user.email', 'nobody@example.invalid');
            git(here, 'config', 'user.name', 'Nobody');
            git(here, 'config', 'commit.gpgsign', 'false');
            git(here, 'config', 'pull.rebase', 'false');
            write(up, 'theirs.txt', 'theirs\n');
            git(up, 'add', 'theirs.txt');
            git(up, 'commit', '-q', '-m', 'Theirs');
            git(here, 'fetch', '-q');
            git(here, 'branch', 'other', 'origin/main');
            write(here, 'ours.txt', 'ours\n');
            git(here, 'add', 'ours.txt');
            git(here, 'commit', '-q', '-m', 'Ours');
            const before = git(here, 'rev-parse', 'HEAD');
            const started = join(at, 'hook-started');
            const hook = join(here, '.git', 'hooks', 'pre-merge-commit');
            writeFileSync(hook, `#!/bin/sh\ntouch '${started}'\nexec sleep 600\n`);
            chmodSync(hook, 0o755);
            const roots = allowedRoots([], here);

            const run = new AbortController();
            const answer =
                how === 'merge'
                    ? merge(gitAt(here), 'other', TEXT, roots, run.signal)
                    : pull(gitAt(here), TEXT, roots, run.signal);
            await vi.waitUntil(() => existsSync(started), { timeout: 10000, interval: 20 });
            run.abort();
            const done = await answer;

            expect(done.failure?.code).toBe('cancelled');
            expect(done.failure?.left).toBe('merge');
            expect(git(here, 'rev-parse', '--verify', '--quiet', 'MERGE_HEAD').trim()).toBe(
                git(here, 'rev-parse', 'other').trim()
            );
            expect((await abortMerge(gitAt(here), TEXT, roots)).ok).toBe(true);
            const stopped = {
                ...done,
                failure: { code: 'cancelled' as const, detail: '', program: 'git' }
            };
            const after = await stoppedOn(gitAt(here), stopped, TEXT, 'merge');
            expect(after.failure?.left).toBeUndefined();
            expect(git(here, 'rev-parse', 'HEAD')).toBe(before);
            expect(git(here, 'status', '--porcelain', '--untracked-files=no')).toBe('');
        }
    );

    it('removes a worktree that is clean, and its branch with it', async () => {
        const path = worktreePath(repo, name, TREES);
        const answer = await removeWorktree(gitAt(repo), path, TREES, TEXT, ROOTS);
        expect(answer.ok).toBe(true);
        expect(existsSync(path)).toBe(false);
        expect(git(repo, 'branch', '--list', name).trim()).toBe('');
    });
});

describe('the status read', () => {
    /** A repository of its own under the scratch folder, with one commit holding `kept.txt`. */
    function fresh(name: string): string {
        const root = join(dir, name);
        execFileSync('git', ['init', '-q', '-b', 'main', root]);
        git(root, 'config', 'user.email', 'nobody@example.invalid');
        git(root, 'config', 'user.name', 'Nobody');
        git(root, 'config', 'commit.gpgsign', 'false');
        write(root, 'kept.txt', 'one\n');
        write(root, 'moved.txt', 'two\n');
        git(root, 'add', 'kept.txt', 'moved.txt');
        git(root, 'commit', '-q', '-m', 'First');
        ROOTS = [...ROOTS, root];
        return root;
    }

    it("hands each record to the reader as git writes it, and ends git at the reader's answer", async () => {
        const root = fresh('reads');
        write(root, 'kept.txt', 'changed\n');
        git(root, 'mv', 'moved.txt', 'renamed.txt');
        write(root, 'loose one.txt', '');
        write(root, 'loose\u00e9.txt', '');
        const seen: StatusRecord[] = [];
        const whole = await statusIn(gitAt(root), (record) => {
            seen.push(record);
        });
        expect(whole).toEqual({ ok: true, output: '', error: '' });
        expect(seen).toEqual([
            { code: ' M', path: 'kept.txt', from: null },
            { code: 'R ', path: 'renamed.txt', from: 'moved.txt' },
            { code: '??', path: 'loose one.txt', from: null },
            { code: '??', path: 'loose\u00e9.txt', from: null }
        ]);
        const first: StatusRecord[] = [];
        const at = gitAt(root);
        expect((await statusIn(at, (record) => first.push(record) === 0)).ok).toBe(true);
        expect(first).toEqual([seen[0]]);
        expect(await statusHolds(at, trackedChange)).toBe(true);
        expect(await statusHolds(at, (record) => record.path === 'gone.txt')).toBe(false);
        const loose = await untrackedAmong(at, ['loose\u00e9.txt', 'kept.txt'], TEXT, ROOTS);
        expect(loose).toEqual(new Set(['loose\u00e9.txt']));
    });

    it('stages every untracked path the read lists, as a literal name, and nothing else', async () => {
        const root = fresh('stage-all');
        write(root, 'kept.txt', 'changed\n');
        mkdirSync(join(root, 'deep', 'er'), { recursive: true });
        for (const name of ['a*b.txt', ':(top)c.txt', 'deep/er/d.txt']) write(root, name, '');
        write(root, 'ab.txt', '');
        write(root, '.gitignore', '*.log\n');
        write(root, 'deep/er/skip.log', '');
        const answer = await stageAll(gitAt(root), 'untracked', TEXT, ROOTS);
        expect(answer.ok).toBe(true);
        expect(git(root, 'diff', '--cached', '--name-only').split('\n').sort()).toEqual([
            '',
            '.gitignore',
            ':(top)c.txt',
            'a*b.txt',
            'ab.txt',
            'deep/er/d.txt'
        ]);
        expect(git(root, 'diff', '--name-only')).toBe('kept.txt\n');
        const again = await stageAll(gitAt(root), 'untracked', TEXT, ROOTS);
        expect(again.error).toBe(TEXT['server.git.nothing_untracked']);
    });

    it('stashes only when the read finds a change the way to stash takes', async () => {
        const root = fresh('stash');
        write(root, 'loose.txt', '');
        const tracked = await stash(gitAt(root), 'tracked', '', TEXT, ROOTS);
        expect(tracked.error).toBe(TEXT['server.git.nothing_to_stash']);
        const staged = await stash(gitAt(root), 'staged', '', TEXT, ROOTS);
        expect(staged.error).toBe(TEXT['server.git.nothing_to_stash']);
        const untracked = await stash(gitAt(root), 'untracked', '', TEXT, ROOTS);
        expect(untracked.ok).toBe(true);
        expect(existsSync(join(root, 'loose.txt'))).toBe(false);
        expect(git(root, 'stash', 'list').split('\n').filter(Boolean)).toHaveLength(1);
    });
});

describe('a git run handed more input than it reads', () => {
    it('answers from the exit of a git that ends before reading its input, and leaves no broken pipe unhandled', async () => {
        const unhandled: string[] = [];
        const keep = (error: Error): void => {
            unhandled.push(error.message);
        };
        process.on('uncaughtException', keep);
        try {
            const input = 'x'.repeat(4 * 1024 * 1024);
            const answer = await applyPatch(gitAt(repo), ['--no-such-flag'], input);
            // The broken pipe is raised on the turn of the event loop after the stream closes.
            await new Promise((done) => setImmediate(done));
            expect(answer.ok).toBe(false);
            expect(answer.error).toContain('no-such-flag');
            expect(unhandled).toEqual([]);
        } finally {
            process.off('uncaughtException', keep);
        }
    });
});
