// Layer 2, state tests. The writes of a deposit's mirror as the Source Control store the Deposits
// view holds sends them, the view having routed the mirror's root through the deposit route
// (state/system/deposit.svelte.ts `depositRoute`) in that store alone: every control of the shared
// commit box, change groups, Graph and menus presses the store as it does for a repository, and the
// store sends each write the deposit route makes or sends a commit with, or stages, unstages or
// takes a file with, to /api/deposit, Continue of a rebase among them, and every other write, Pull,
// a stash and Abort among them, to /api/git over the mirror. The client's own store, which every
// other view presses, sends a write on the same root to the git route and offers no Take there.
//
// A commit with nothing staged stages each group as the files of Changes that group draws, so the
// commit holds exactly the files its confirm counted (G157), and a stage the deposit route refuses
// commits nothing. Commit and Push keeps the commit and says the push's refusal when the push
// fails, as in Repositories. The line says Done. after a write the Repositories view has, and a
// deposit action's own sentence after one it has not (Take into Code Folder). A file of Changes is
// added to .gitignore in the code folder (G155).
//
// No component is mounted and nothing is posted: the writes are recorders, as are the layout and
// the file tabs.

import { beforeAll, describe, expect, it } from 'vitest';
import { engineDir, loadConfig, textCatalog } from '../../../src/lib/data/sources/config.ts';
import { setCatalog, t } from '../../../src/lib/state/shared/words/text.ts';
import { createRepositories } from '../../../src/lib/state/sources/repositories/repositories.svelte.ts';
import { stageAndCommit } from '../../../src/lib/state/sources/repositories/changes/limited.ts';
import { depositRoute, type DepositRow } from '../../../src/lib/state/system/deposit.svelte.ts';
import type { CheckedPath } from '../../../src/lib/data/model/index.ts';
import type { WritesStore } from '../../../src/lib/state/shared/stores/shapes.ts';
import type { WorktreeStarter } from '../../../src/lib/state/shared/stores/shell.ts';

beforeAll(() => {
    setCatalog(textCatalog(loadConfig(engineDir()).config));
});

const CODE = '/hub/projects/manuscripts/alpha/code';
const MIRROR = '/state/deposits/alpha-code';

const ROW: DepositRow = {
    id: 'hub:alpha',
    hub: 'hub',
    title: 'Alpha',
    short: 'alpha',
    repo: 'alpha-code',
    status: 'pending',
    mirror: MIRROR,
    made: true,
    remote: true,
    github: false,
    code: CODE
};

/** Changes of the deposit: an added, a changed and a removed file. */
const CHANGES: CheckedPath[] = [
    { path: 'a.py', letter: 'A' },
    { path: 'm.py', letter: 'M' },
    { path: 'd.py', letter: 'D' }
];

type Sent = { to: 'git' | 'deposit'; action: string; at: string; fields: Record<string, unknown> };

/**
 * The client's store over recording writes (`app`), the store the Deposits view holds with the
 * deposit routed in it (`repositories`), what each write sent and the file tabs opened. A write
 * answers ok unless `fails` names its action, whose answer is the refusal `refused`; a deposit
 * write answers `<action> said` as its own words.
 */
function world(fails: string[] = [], refused = 'refused') {
    const sent: Sent[] = [];
    const tabs: { root: string; path: string }[] = [];
    const answer = (action: string, output: string) =>
        Promise.resolve(
            fails.includes(action)
                ? { ok: false, changed: [], refused: [], error: refused }
                : { ok: true, changed: [], refused: [], output }
        );
    const writes = {
        writeGit: (action: string, root: string, fields: Record<string, unknown> = {}) => {
            sent.push({ to: 'git', action, at: root, fields });
            return answer(action, 'git said');
        },
        writeDeposit: (action: string, id: string, fields: Record<string, unknown> = {}) => {
            sent.push({ to: 'deposit', action, at: id, fields });
            return answer(action, `${action} said`);
        }
    };
    const app = createRepositories(
        writes as unknown as WritesStore,
        {} as WorktreeStarter,
        {
            openView: () => 'tab',
            openBeside: () => 'tab',
            showInFiles: (path, root) => {
                tabs.push({ root, path });
                return 'files';
            }
        },
        {
            served: () => [{ key: 'hub', dir: '/hub' }],
            tabFor: (file) => {
                tabs.push({ root: file.root, path: file.path });
                return Promise.resolve({ view: 'source', state: file });
            },
            instanceState: () => ({}),
            setInstanceState: () => undefined
        }
    );
    let after = 0;
    const routed = app.routed();
    routed.route(
        MIRROR,
        depositRoute(ROW, { writes, changes: () => CHANGES, after: () => (after += 1) })
    );
    return { app, repositories: routed, sent, tabs, afters: () => after };
}

/** What a commit with nothing staged stages of the three files of Changes: both groups whole. */
const STAGE = { changed: 2, untracked: 1, paths: null };

/** The mirror's root as the commit box hands it, a tab limited to no folder. */
const AT = { root: MIRROR, folder: '' };

describe('the writes of a routed deposit mirror', () => {
    it('stages each group of a commit with nothing staged as the deposit Stage of the files the group draws, then commits (G157)', async () => {
        const { repositories, sent } = world();
        repositories.setMessage(MIRROR, 'Three');
        expect(await stageAndCommit(repositories, AT, 'commit', STAGE)).toBe(true);
        await repositories.stagePaths(MIRROR, ['m.py']);
        expect(sent).toEqual([
            { to: 'deposit', action: 'stage', at: ROW.id, fields: { paths: ['m.py', 'd.py'] } },
            { to: 'deposit', action: 'stage', at: ROW.id, fields: { paths: ['a.py'] } },
            {
                to: 'deposit',
                action: 'commit',
                at: ROW.id,
                fields: { message: 'Three', confirm: true }
            },
            { to: 'deposit', action: 'stage', at: ROW.id, fields: { paths: ['m.py'] } }
        ]);
        expect(repositories.outcome(MIRROR)).toBe(t('git.done'));
    });

    it('sends a write on the mirror from a store the Deposits view did not route to the git route, where nothing is Take', async () => {
        const { app, repositories, sent } = world();
        await app.push(MIRROR);
        await app.discardPaths(MIRROR, ['m.py']);
        expect(sent.map((one) => [one.to, one.action, one.at])).toEqual([
            ['git', 'push', MIRROR],
            ['git', 'discard', MIRROR]
        ]);
        expect(app.takes(MIRROR)).toBe(false);
        expect(app.routedSubject(MIRROR, 'changed', ['m.py'])).toBeNull();
        expect(repositories.takes(MIRROR)).toBe(true);
    });

    it('sends Commit, Commit (Amend) and Commit and Sync through the deposit route, the pull through the git route', async () => {
        const { repositories, sent, afters } = world();
        await repositories.commit(MIRROR, 'commit', 'First');
        await repositories.commit(MIRROR, 'amend', '');
        await repositories.commit(MIRROR, 'sync', 'Third');
        expect(sent.map((one) => [one.to, one.action, one.fields])).toEqual([
            ['deposit', 'commit', { message: 'First', confirm: true }],
            ['deposit', 'commit', { message: '', amend: true, confirm: true }],
            ['deposit', 'commit', { message: 'Third', confirm: true }],
            ['git', 'pull', { confirm: true }],
            ['deposit', 'push', { confirm: true }]
        ]);
        expect(sent[3].at).toBe(MIRROR);
        expect(afters()).toBeGreaterThan(0);
        expect(repositories.outcome(MIRROR)).toBe(t('git.done'));
    });

    it('commits nothing and says the refusal when the stage of a commit with nothing staged is refused', async () => {
        const { repositories, sent } = world(['stage'], 'd.py is not a change of the deposit');
        repositories.setMessage(MIRROR, 'Never');
        expect(await stageAndCommit(repositories, AT, 'commit', STAGE)).toBe(false);
        expect(sent.map((one) => one.action)).toEqual(['stage']);
        expect(repositories.message(MIRROR)).toBe('Never');
        expect(repositories.outcome(MIRROR)).toBe('d.py is not a change of the deposit');
    });

    it('keeps the commit and says the push refusal when Commit and Push cannot push', async () => {
        const { repositories, sent } = world(['push'], 'The remote refused the push');
        repositories.setMessage(MIRROR, 'Kept');
        expect(await repositories.commit(MIRROR, 'push', 'Kept')).toBe(false);
        expect(sent.map((one) => one.action)).toEqual(['commit', 'push']);
        expect(repositories.message(MIRROR)).toBe('');
        expect(repositories.outcome(MIRROR)).toBe('The remote refused the push');
    });

    it('sends Publish Branch, Push and Push Tags as the deposit Push and Push Tags, and Pull and a stash over the mirror', async () => {
        const { repositories, sent } = world();
        await repositories.publish(MIRROR, 'origin');
        await repositories.push(MIRROR);
        await repositories.pushTags(MIRROR);
        await repositories.pull(MIRROR);
        await repositories.stash(MIRROR, 'tracked', 'wip');
        expect(sent.map((one) => [one.to, one.action, one.at])).toEqual([
            ['deposit', 'push', ROW.id],
            ['deposit', 'push', ROW.id],
            ['deposit', 'pushTags', ROW.id],
            ['git', 'pull', MIRROR],
            ['git', 'stash', MIRROR]
        ]);
    });

    it('sends Continue of a rebase through the deposit route confirmed, and Abort over the mirror', async () => {
        const { repositories, sent } = world();
        await repositories.continueRebase(MIRROR);
        await repositories.abortMerge(MIRROR);
        expect(sent.map((one) => [one.to, one.action, one.at, one.fields])).toEqual([
            ['deposit', 'continueRebase', ROW.id, { confirm: true }],
            ['git', 'abortMerge', MIRROR, { confirm: true }]
        ]);
        expect(repositories.outcome(MIRROR)).toBe(t('git.done'));
    });

    it('takes a file into the code folder where Discard stands, saying Take own sentence', async () => {
        const { repositories, sent } = world();
        expect(await repositories.discardPaths(MIRROR, ['m.py'])).toBe(true);
        expect(sent).toEqual([
            {
                to: 'deposit',
                action: 'take',
                at: ROW.id,
                fields: { paths: ['m.py'], confirm: true }
            }
        ]);
        expect(repositories.outcome(MIRROR)).toBe('take said');
    });

    it('adds a file of Changes to the code folder .gitignore and opens that file', async () => {
        const { repositories, sent, tabs } = world();
        await repositories.ignore(MIRROR, ['m.py']);
        expect(sent).toEqual([
            { to: 'git', action: 'ignore', at: CODE, fields: { paths: ['m.py'] } }
        ]);
        expect(tabs).toEqual([{ root: 'hub', path: 'projects/manuscripts/alpha/code/.gitignore' }]);
    });

    it('cancels the write in flight on the deposit route and the git route', async () => {
        const { repositories, sent } = world();
        const pending = repositories.push(MIRROR);
        await repositories.cancel(MIRROR);
        await pending;
        expect(
            sent.filter((one) => one.action === 'cancel').map((one) => [one.to, one.at])
        ).toEqual([
            ['deposit', ROW.id],
            ['git', MIRROR]
        ]);
    });
});
