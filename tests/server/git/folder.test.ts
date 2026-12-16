// What the /api/git route does over one folder of a repository: the uncut read of the changes
// under the folder, Stage All, Unstage All, Discard All and Discard All Untracked over the paths
// the page lists, and the commit limited to the folder. A commit with nothing staged stages what
// the client's `commitStage` (state/sources/repositories/changes/limited.ts) takes from the uncut
// read before the first write, so every path of the folder past the channel's 200 is committed.
// The commit of the listed paths, which a Session tab sends under the `session` scope, is the same
// commit over the paths its body lists in place of a folder.
//
// Every repository here is made under the system temporary directory with the real git, and each
// request goes through the route's own handler with its real operations, so what a press sends is
// what git runs. The Trash is a double that records what it was handed.
//
// The machine's and the user's git configuration are replaced by an empty file (`isolateGit`), so
// no hook of the machine runs; the one hook a case runs is its own, set as `core.hooksPath` of its
// repository.
// @module-tag slow: its cases start real git processes, so npm test leaves it out.

import { chmodSync, existsSync, mkdirSync, readFileSync, renameSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect } from 'vitest';
import {
    handleGit,
    handleGitGet,
    type GitOptions
} from '../../../src/lib/server/git/git-routes.ts';
import { mintToken } from '../../../src/lib/server/core/auth.ts';
import {
    commitStage,
    limitedGit,
    listedGit,
    readUncut
} from '../../../src/lib/state/sources/repositories/changes/limited.ts';
import { git as fixtureGit } from '../../fixtures/sessions-fixture.ts';
import { engineDir, loadConfig } from '../../../src/lib/data/sources/config.ts';
import { noCredentials } from '../../fixtures/doubles.ts';
import { it } from '../../fixtures/scratch.ts';
import { gitPost } from '../../routes/git/request.ts';
import { git, isolateGit, put, scratchRepo } from './refs/repo.ts';

isolateGit();

const TOKEN = mintToken();
const CONFIG = loadConfig(engineDir()).config;

/** The folder every case limits its work to. */
const FOLDER = 'projects/alpha';

/** What the Trash was handed, in order. */
let trashed: string[] = [];

function options(repo: string): GitOptions {
    trashed = [];
    return {
        config: CONFIG,
        claudeBin: 'claude',
        rootsFor: () => [repo],
        credentials: noCredentials(),
        trash: (path) => {
            trashed.push(path);
            return Promise.resolve();
        }
    };
}

/** One write through the route, as a tab limited to the folder sends it confirmed. */
async function write(repo: string, body: Record<string, unknown>): Promise<Response> {
    const sent = { root: repo, confirm: true, folder: FOLDER, ...body };
    return handleGit(gitPost(TOKEN, sent), TOKEN, options(repo));
}

/** The porcelain of a repository, one line per path. */
function porcelain(repo: string): string[] {
    return git(repo, 'status', '--porcelain', '--untracked-files=all')
        .split('\n')
        .filter((line) => line !== '');
}

/** The paths the last commit changed, a rename as both of its paths, sorted. */
function committed(repo: string): string[] {
    return git(repo, 'show', '--format=', '--name-only', '--no-renames', 'HEAD')
        .split('\n')
        .filter((line) => line !== '')
        .sort();
}

/** A repository holding the folder and a file outside it, both committed. */
function repository(): string {
    const repo = scratchRepo('oculus-folder-');
    put(repo, `${FOLDER}/kept.txt`, 'one\n');
    put(repo, 'outside.txt', 'one\n');
    git(repo, 'add', '-A');
    git(repo, 'commit', '-q', '-m', 'Second');
    return repo;
}

describe('the changes under a folder', () => {
    it("reads every change under the folder past 200 a group, and none of another folder's", async () => {
        const repo = repository();
        for (let at = 0; at < 230; at += 1) put(repo, `${FOLDER}/tracked-${at}.txt`, 'one\n');
        put(repo, 'beside/one.txt', 'one\n');
        git(repo, 'add', '-A');
        git(repo, 'commit', '-q', '-m', 'Many');
        for (let at = 0; at < 230; at += 1) put(repo, `${FOLDER}/tracked-${at}.txt`, 'two\n');
        for (let at = 0; at < 210; at += 1) put(repo, `${FOLDER}/new-${at}.txt`, 'new\n');
        put(repo, 'outside.txt', 'two\n');
        put(repo, 'beside/one.txt', 'two\n');
        put(repo, 'beside/new.txt', 'new\n');
        const url = `http://127.0.0.1/api/git?status=${encodeURIComponent(repo)}&folder=${FOLDER}`;
        const response = await handleGitGet(new Request(url), options(repo));
        expect(response.status).toBe(200);
        const body = (await response.json()) as {
            lists: { unstaged: { path: string }[]; untracked: { path: string }[] };
        };
        const changed = body.lists.unstaged.map((one) => one.path);
        const untracked = body.lists.untracked.map((one) => one.path);
        expect(changed).toHaveLength(230);
        expect(untracked).toHaveLength(210);
        expect([...changed, ...untracked].every((path) => path.startsWith(`${FOLDER}/`))).toBe(
            true
        );
    });
});

describe('the writes of a group over the paths a folder lists', () => {
    it('stages the listed paths as literal names and nothing outside them', async () => {
        const repo = repository();
        put(repo, `${FOLDER}/kept.txt`, 'two\n');
        put(repo, `${FOLDER}/with space.txt`, 'new\n');
        put(repo, `${FOLDER}/x[1].txt`, 'new\n');
        put(repo, `${FOLDER}/x1.txt`, 'new\n');
        put(repo, 'outside.txt', 'two\n');
        const before = porcelain(repo);
        expect(before).toEqual([
            ' M outside.txt',
            ` M ${FOLDER}/kept.txt`,
            `?? "${FOLDER}/with space.txt"`,
            `?? ${FOLDER}/x1.txt`,
            `?? ${FOLDER}/x[1].txt`
        ]);
        const changed = await write(repo, {
            action: 'stageAll',
            group: 'changed',
            paths: [`${FOLDER}/kept.txt`]
        });
        expect(changed.status).toBe(200);
        const untracked = await write(repo, {
            action: 'stageAll',
            group: 'untracked',
            paths: [`${FOLDER}/with space.txt`, `${FOLDER}/x[1].txt`]
        });
        expect(untracked.status).toBe(200);
        expect(porcelain(repo)).toEqual([
            ' M outside.txt',
            `M  ${FOLDER}/kept.txt`,
            `A  "${FOLDER}/with space.txt"`,
            `A  ${FOLDER}/x[1].txt`,
            `?? ${FOLDER}/x1.txt`
        ]);
    });

    it('unstages and discards the listed paths and sends the listed untracked ones to the Trash', async () => {
        const repo = repository();
        put(repo, `${FOLDER}/kept.txt`, 'two\n');
        put(repo, 'outside.txt', 'two\n');
        git(repo, 'add', '-A');
        expect(
            (await write(repo, { action: 'unstageAll', paths: [`${FOLDER}/kept.txt`] })).status
        ).toBe(200);
        expect(porcelain(repo)).toEqual(['M  outside.txt', ` M ${FOLDER}/kept.txt`]);
        git(repo, 'reset', '-q');
        expect(
            (await write(repo, { action: 'discardAll', paths: [`${FOLDER}/kept.txt`] })).status
        ).toBe(200);
        expect(readFileSync(join(repo, FOLDER, 'kept.txt'), 'utf8')).toBe('one\n');
        expect(readFileSync(join(repo, 'outside.txt'), 'utf8')).toBe('two\n');
        put(repo, `${FOLDER}/new.txt`, 'new\n');
        put(repo, 'loose.txt', 'new\n');
        const trash = await write(repo, { action: 'trashUntracked', paths: [`${FOLDER}/new.txt`] });
        expect(trash.status).toBe(200);
        expect(trashed.map((path) => path.slice(path.lastIndexOf('/') + 1))).toEqual(['new.txt']);
    });
});

describe('the commit limited to a folder', () => {
    it("commits the folder's staged paths and leaves a path staged outside it staged", async () => {
        const repo = repository();
        put(repo, `${FOLDER}/kept.txt`, 'two\n');
        put(repo, 'outside.txt', 'two\n');
        git(repo, 'add', '-A');
        const answer = await write(repo, { action: 'commit', message: 'Limited', folder: FOLDER });
        expect(answer.status).toBe(200);
        expect(committed(repo)).toEqual([`${FOLDER}/kept.txt`]);
        expect(porcelain(repo)).toEqual(['M  outside.txt']);
    });

    it('holds with a post-commit hook that amends the commit', async () => {
        const repo = repository();
        const hooks = join(repo, '.git', 'own-hooks');
        mkdirSync(hooks);
        // Each run writes a line to the marker; the amend runs this hook again, and the variable
        // AMENDED it sets ends that second run.
        const marker = join(repo, '.git', 'hook-runs');
        put(
            hooks,
            'post-commit',
            `#!/bin/sh\necho "\${AMENDED:-first}" >> '${marker}'\n[ -n "$AMENDED" ] && exit 0\nAMENDED=1 git commit --amend --no-verify -C HEAD -q\n`
        );
        chmodSync(join(hooks, 'post-commit'), 0o755);
        git(repo, 'config', 'core.hooksPath', hooks);
        put(repo, `${FOLDER}/kept.txt`, 'two\n');
        put(repo, 'outside.txt', 'two\n');
        git(repo, 'add', '-A');
        const answer = await write(repo, { action: 'commit', message: 'Hooked', folder: FOLDER });
        expect(answer.status).toBe(200);
        expect(readFileSync(marker, 'utf8')).toBe('first\n1\n');
        expect(git(repo, 'reflog', '-2', '--format=%gs').split('\n').slice(0, 2)).toEqual([
            'commit (amend): Hooked',
            'commit: Hooked'
        ]);
        expect(committed(repo)).toEqual([`${FOLDER}/kept.txt`]);
        expect(porcelain(repo)).toEqual(['M  outside.txt']);
    });

    it('commits the version a partially staged file holds in the index', async () => {
        const repo = repository();
        put(repo, `${FOLDER}/kept.txt`, 'staged\n');
        put(repo, 'outside.txt', 'two\n');
        git(repo, 'add', '-A');
        put(repo, `${FOLDER}/kept.txt`, 'worktree\n');
        const answer = await write(repo, { action: 'commit', message: 'Part', folder: FOLDER });
        expect(answer.status).toBe(200);
        expect(committed(repo)).toEqual([`${FOLDER}/kept.txt`]);
        expect(git(repo, 'show', `HEAD:${FOLDER}/kept.txt`)).toBe('staged\n');
        expect(porcelain(repo)).toEqual(['M  outside.txt', ` M ${FOLDER}/kept.txt`]);
    });

    it('commits a staged rename from inside the folder to outside it whole', async () => {
        const repo = repository();
        put(repo, 'outside.txt', 'two\n');
        git(repo, 'add', '-A');
        renameSync(join(repo, FOLDER, 'kept.txt'), join(repo, 'moved.txt'));
        git(repo, 'add', '-A', FOLDER, 'moved.txt');
        const answer = await write(repo, { action: 'commit', message: 'Moved', folder: FOLDER });
        expect(answer.status).toBe(200);
        expect(committed(repo)).toEqual(['moved.txt', `${FOLDER}/kept.txt`]);
        expect(existsSync(join(repo, 'moved.txt'))).toBe(true);
        expect(porcelain(repo)).toEqual(['M  outside.txt']);
    });

    it('commits a rename from inside the folder to outside it whole with renames off in the configuration', async () => {
        const repo = repository();
        git(repo, 'config', 'status.renames', 'false');
        git(repo, 'config', 'diff.renames', 'false');
        put(repo, 'outside.txt', 'two\n');
        git(repo, 'add', '-A');
        renameSync(join(repo, FOLDER, 'kept.txt'), join(repo, 'moved.txt'));
        git(repo, 'add', '-A', FOLDER, 'moved.txt');
        const answer = await write(repo, { action: 'commit', message: 'Moved', folder: FOLDER });
        expect(answer.status).toBe(200);
        expect(committed(repo)).toEqual(['moved.txt', `${FOLDER}/kept.txt`]);
        expect(porcelain(repo)).toEqual(['M  outside.txt']);
    });

    it('commits every changed and untracked path of the folder past 200 a commit with nothing staged takes', async () => {
        const repo = repository();
        for (let at = 0; at < 230; at += 1) put(repo, `${FOLDER}/new-${at}.txt`, 'new\n');
        put(repo, `${FOLDER}/kept.txt`, 'two\n');
        put(repo, 'outside.txt', 'two\n');
        put(repo, 'loose.txt', 'new\n');
        const get = (url: string) =>
            handleGitGet(new Request(`http://127.0.0.1${url}`), options(repo));
        const { lists } = await readUncut(get, repo, FOLDER);
        const channel = fixtureGit({
            unstaged: lists?.unstaged.slice(0, 1) ?? [],
            untracked: lists?.untracked.slice(0, 199) ?? [],
            held: { staged: 0, changes: 2, untracked: 231, merge: 0 }
        });
        const stage = commitStage(limitedGit(channel, FOLDER, lists), true, 'mixed');
        expect([stage.changed, stage.untracked]).toEqual([1, 230]);
        const paths = stage.paths ?? { changed: [], untracked: [] };
        const sent = [
            { action: 'stageAll', group: 'changed', folder: FOLDER, paths: paths.changed },
            { action: 'stageAll', group: 'untracked', folder: FOLDER, paths: paths.untracked },
            { action: 'commit', message: 'All of it', folder: FOLDER }
        ];
        for (const body of sent) expect((await write(repo, body)).status).toBe(200);
        const taken = committed(repo);
        expect(taken).toHaveLength(231);
        expect(taken.every((path) => path.startsWith(`${FOLDER}/`))).toBe(true);
        expect(porcelain(repo)).toEqual([' M outside.txt', '?? loose.txt']);
    });

    it('refuses a commit limited to a folder while a merge is in progress', async () => {
        const repo = repository();
        git(repo, 'switch', '-q', '-c', 'other');
        put(repo, 'outside.txt', 'theirs\n');
        git(repo, 'commit', '-q', '-am', 'Theirs');
        git(repo, 'switch', '-q', 'main');
        put(repo, 'outside.txt', 'ours\n');
        git(repo, 'commit', '-q', '-am', 'Ours');
        expect(() => git(repo, 'merge', 'other')).toThrow();
        const head = git(repo, 'rev-parse', 'HEAD');
        const answer = await write(repo, { action: 'commit', message: 'Mid', folder: FOLDER });
        expect(answer.status).toBe(400);
        expect(await answer.json()).toEqual({
            error: 'A commit of one folder waits until the merge or cherry pick in progress is finished'
        });
        expect(git(repo, 'rev-parse', 'HEAD')).toBe(head);
    });
});

/** One commit through the route, as a Session tab sends it under the `session` scope, confirmed. */
async function listedWrite(repo: string, body: Record<string, unknown>): Promise<Response> {
    const sent = { root: repo, confirm: true, action: 'commit', message: 'Listed', ...body };
    return handleGit(gitPost(TOKEN, sent), TOKEN, options(repo));
}

/** The repository with `a.txt` and `d.txt` staged, and `b.txt` and `c.txt` changed. */
function sessionRepository(): string {
    const repo = repository();
    for (const name of ['a.txt', 'b.txt', 'c.txt', 'd.txt', 'e f.txt']) put(repo, name, 'one\n');
    git(repo, 'add', '-A');
    git(repo, 'commit', '-q', '-m', 'Third');
    for (const name of ['a.txt', 'b.txt', 'c.txt', 'd.txt', 'e f.txt']) put(repo, name, 'two\n');
    git(repo, 'add', 'a.txt', 'd.txt');
    return repo;
}

describe('the commit of the listed paths', () => {
    it('commits the listed staged paths alone and leaves a path staged by another staged', async () => {
        const repo = sessionRepository();
        const answer = await listedWrite(repo, { listed: ['a.txt', 'b.txt'] });
        expect(answer.status).toBe(200);
        expect(committed(repo)).toEqual(['a.txt']);
        expect(porcelain(repo)).toEqual([' M b.txt', ' M c.txt', 'M  d.txt', ' M "e f.txt"']);
    });

    it.each([
        {
            name: 'with a folder',
            listed: ['a.txt'],
            folder: FOLDER,
            error: 'A commit names a folder or a list of paths, not both'
        },
        {
            name: 'naming a path outside the root',
            listed: ['a.txt', '../out.txt'],
            folder: '',
            error: 'The path ../out.txt is not inside the workspace'
        }
    ])('refuses a list $name and commits nothing', async ({ listed, folder, error }) => {
        const repo = sessionRepository();
        const head = git(repo, 'rev-parse', 'HEAD');
        const answer = await listedWrite(repo, { listed, folder });
        expect(answer.status).toBe(400);
        expect(await answer.json()).toEqual({ error });
        expect(git(repo, 'rev-parse', 'HEAD')).toBe(head);
        expect(porcelain(repo)).toEqual([
            'M  a.txt',
            ' M b.txt',
            ' M c.txt',
            'M  d.txt',
            ' M "e f.txt"'
        ]);
    });

    it('answers an empty list with the words of a commit with nothing staged', async () => {
        const repo = sessionRepository();
        const head = git(repo, 'rev-parse', 'HEAD');
        const answer = await listedWrite(repo, { listed: [] });
        expect(answer.status).toBe(400);
        const { error } = (await answer.json()) as { error: string };
        git(repo, 'reset', '-q');
        const plain = await listedWrite(repo, {});
        expect(await plain.json()).toEqual({ error });
        expect(git(repo, 'rev-parse', 'HEAD')).toBe(head);
    });

    it('takes a path listed twice once, a path holding a space as one path, and leaves out a path not staged', async () => {
        const repo = sessionRepository();
        git(repo, 'add', 'e f.txt');
        const listed = ['e f.txt', 'a.txt', 'e f.txt', 'c.txt'];
        const answer = await listedWrite(repo, { listed });
        expect(answer.status).toBe(200);
        expect(committed(repo)).toEqual(['a.txt', 'e f.txt']);
        expect(porcelain(repo)).toEqual([' M b.txt', ' M c.txt', 'M  d.txt']);
    });

    it('amends HEAD with the listed staged paths alone', async () => {
        const repo = sessionRepository();
        const answer = await listedWrite(repo, { listed: ['a.txt'], amend: true, message: '' });
        expect(answer.status).toBe(200);
        expect(git(repo, 'log', '-1', '--format=%s').trim()).toBe('Third');
        expect(committed(repo)).toEqual(['a.txt', 'b.txt', 'c.txt', 'd.txt', 'e f.txt']);
        expect(git(repo, 'show', 'HEAD:a.txt')).toBe('two\n');
        expect(git(repo, 'show', 'HEAD:d.txt')).toBe('one\n');
        expect(porcelain(repo)).toEqual([' M b.txt', ' M c.txt', 'M  d.txt', ' M "e f.txt"']);
    });

    it('stages only the listed changed paths of a commit with nothing staged, then commits them', async () => {
        const repo = sessionRepository();
        git(repo, 'reset', '-q');
        put(repo, 'new.txt', 'new\n');
        const get = (url: string) =>
            handleGitGet(new Request(`http://127.0.0.1${url}`), options(repo));
        const { lists } = await readUncut(get, repo, '');
        const channel = fixtureGit({
            unstaged: lists?.unstaged ?? [],
            untracked: lists?.untracked ?? [],
            held: { staged: 0, changes: 5, untracked: 1, merge: 0 }
        });
        const listed = ['b.txt', 'new.txt', 'loose.txt'];
        const stage = commitStage(listedGit(channel, new Set(listed)), true, 'mixed');
        expect(stage.paths).toEqual({ changed: ['b.txt'], untracked: ['new.txt'] });
        const paths = stage.paths ?? { changed: [], untracked: [] };
        const sent = [
            { action: 'stage', paths: [...paths.changed, ...paths.untracked] },
            { action: 'commit', message: 'Listed', listed }
        ];
        for (const body of sent) expect((await listedWrite(repo, body)).status).toBe(200);
        expect(committed(repo)).toEqual(['b.txt', 'new.txt']);
        expect(porcelain(repo)).toEqual([' M a.txt', ' M c.txt', ' M d.txt', ' M "e f.txt"']);
    });

    it('refuses a commit of listed paths while a merge is in progress', async () => {
        const repo = sessionRepository();
        git(repo, 'commit', '-q', '-m', 'Staged');
        git(repo, 'switch', '-q', '-c', 'other');
        put(repo, 'outside.txt', 'theirs\n');
        git(repo, 'commit', '-q', '-am', 'Theirs');
        git(repo, 'switch', '-q', 'main');
        put(repo, 'outside.txt', 'ours\n');
        git(repo, 'commit', '-q', '-am', 'Ours');
        expect(() => git(repo, 'merge', 'other')).toThrow();
        put(repo, 'b.txt', 'three\n');
        git(repo, 'add', 'b.txt');
        const head = git(repo, 'rev-parse', 'HEAD');
        const answer = await listedWrite(repo, { listed: ['b.txt'] });
        expect(answer.status).toBe(400);
        expect(await answer.json()).toEqual({
            error: 'A commit of the listed files waits until the merge, cherry pick or rebase in progress is finished'
        });
        expect(git(repo, 'rev-parse', 'HEAD')).toBe(head);
    });
});
