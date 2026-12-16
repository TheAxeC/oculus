// Layer 2, client-state tests. The changes of a repository as a Repositories tab limited to a
// folder lists them (state/sources/repositories/changes/limited.ts), while the `git` channel cut a
// change list at 200: what the tab holds of its uncut reads while a read runs, once it landed and
// once it failed, the count it draws in each of those, and what a commit with nothing staged
// stages.
//
// A tab that drew the whole repository's count over a folder's rows would tell the reader the
// folder holds hundreds of changes it does not, and a commit that read its untracked paths after
// its first write would leave every path past the channel's 200 out of the commit its confirm
// counted.

import { describe, expect, it } from 'vitest';
import type { GitEntry } from '../../../../../src/lib/data/model/index.ts';
import {
    commitStage,
    limitedGit,
    listedCount,
    uncutLanded,
    uncutStarted,
    type ChangeLists
} from '../../../../../src/lib/state/sources/repositories/changes/limited.ts';
import { cutGroups } from '../../../../../src/lib/state/sources/repositories/repositories.ts';
import { git } from '../../../../fixtures/sessions-fixture.ts';

/** The folder the tab is limited to. */
const FOLDER = 'projects/alpha';

/** `count` changed or untracked entries named `<prefix>-<n>.txt`. */
function entries(prefix: string, count: number, status: string): GitEntry[] {
    return Array.from({ length: count }, (_, at) => ({
        path: `${prefix}-${at}.txt`,
        status,
        added: null,
        deleted: null
    }));
}

/**
 * The channel's state: its changed list cut at 200 of 409, the first 100 under the folder, and 50
 * untracked paths, 20 of them under the folder.
 */
const CHANNEL = git({
    unstaged: [...entries(`${FOLDER}/m`, 100, 'M'), ...entries('beside/m', 100, 'M')],
    untracked: [...entries(`${FOLDER}/n`, 20, '?'), ...entries('beside/n', 30, '?')],
    held: { staged: 0, changes: 409, untracked: 50, merge: 0 }
});

/** The uncut read of the folder: 250 changed and 230 untracked paths under it. */
const READ: ChangeLists = {
    staged: [],
    unstaged: entries(`${FOLDER}/m`, 250, 'M'),
    untracked: entries(`${FOLDER}/n`, 230, '?'),
    conflicted: [],
    held: { staged: 0, changes: 250, untracked: 230, merge: 0 }
};

describe('a tab limited to a folder while the channel cut a list', () => {
    it('draws no count while the first read of the folder runs', () => {
        const held = uncutStarted(undefined, FOLDER);
        expect(held).toEqual({ folder: FOLDER, lists: null, failure: '' });
        const listed = limitedGit(CHANNEL, FOLDER, held.lists);
        expect(listed.unstaged).toHaveLength(100);
        expect(listedCount(listed, FOLDER)).toBeNull();
        expect(cutGroups(listed)).toEqual(['changed']);
    });

    it("draws the folder's count from the read once it landed, and keeps it while the next runs", () => {
        const landed = uncutLanded(uncutStarted(undefined, FOLDER), FOLDER, {
            lists: READ,
            failure: ''
        });
        const listed = limitedGit(CHANNEL, FOLDER, landed.lists);
        expect(listedCount(listed, FOLDER)).toBe(480);
        expect(cutGroups(listed)).toEqual([]);
        const again = uncutStarted(landed, FOLDER);
        expect(again.lists).toBe(READ);
        expect(listedCount(limitedGit(CHANNEL, FOLDER, again.lists), FOLDER)).toBe(480);
    });

    it('keeps the last lists with the failure when a later read fails', () => {
        const landed = uncutLanded(undefined, FOLDER, { lists: READ, failure: '' });
        const failed = uncutLanded(uncutStarted(landed, FOLDER), FOLDER, {
            lists: null,
            failure: 'The read failed'
        });
        expect(failed).toEqual({ folder: FOLDER, lists: READ, failure: 'The read failed' });
        expect(listedCount(limitedGit(CHANNEL, FOLDER, failed.lists), FOLDER)).toBe(480);
        expect(uncutStarted(failed, FOLDER).failure).toBe('The read failed');
    });

    it('draws no count, never the whole repository one, when the first read fails', () => {
        const failed = uncutLanded(uncutStarted(undefined, FOLDER), FOLDER, {
            lists: null,
            failure: 'The read failed'
        });
        expect(failed).toEqual({ folder: FOLDER, lists: null, failure: 'The read failed' });
        expect(listedCount(limitedGit(CHANNEL, FOLDER, failed.lists), FOLDER)).toBeNull();
    });

    it('holds nothing of another folder once the tab lists that one', () => {
        const landed = uncutLanded(undefined, FOLDER, { lists: READ, failure: 'x' });
        expect(uncutStarted(landed, 'projects/beta')).toEqual({
            folder: 'projects/beta',
            lists: null,
            failure: ''
        });
    });

    it('draws the count of a tab limited to none from what the channel held, past its cut', () => {
        expect(listedCount(CHANNEL, '')).toBe(459);
    });
});

describe('the plan of a commit with nothing staged under each value of git.untracked_changes', () => {
    const LIMITED = limitedGit(CHANNEL, FOLDER, READ);
    const rows: {
        row: string;
        value: 'mixed' | 'separate' | 'hidden' | null;
        folder: string;
        plan: { changed: number; untracked: number; paths: number[] | null };
    }[] = [
        {
            row: 'mixed stages the changed and the new files of the whole repository',
            value: 'mixed',
            folder: '',
            plan: { changed: 409, untracked: 50, paths: null }
        },
        {
            row: 'separate stages the changed and the new files of the whole repository',
            value: 'separate',
            folder: '',
            plan: { changed: 409, untracked: 50, paths: null }
        },
        {
            row: 'hidden stages the changed files of the whole repository alone',
            value: 'hidden',
            folder: '',
            plan: { changed: 409, untracked: 0, paths: null }
        },
        {
            row: 'no value yet stages both, as the state was sent',
            value: null,
            folder: '',
            plan: { changed: 409, untracked: 50, paths: null }
        },
        {
            row: 'mixed in a tab limited to a folder stages both kinds of its paths',
            value: 'mixed',
            folder: FOLDER,
            plan: { changed: 250, untracked: 230, paths: [250, 230] }
        },
        {
            row: 'separate in a tab limited to a folder stages both kinds of its paths, past 200',
            value: 'separate',
            folder: FOLDER,
            plan: { changed: 250, untracked: 230, paths: [250, 230] }
        },
        {
            row: 'hidden in a tab limited to a folder stages its changed paths alone',
            value: 'hidden',
            folder: FOLDER,
            plan: { changed: 250, untracked: 0, paths: [250, 0] }
        }
    ];
    it.each(rows)('$row', ({ value, folder, plan }) => {
        const stage = commitStage(folder === '' ? CHANNEL : LIMITED, folder !== '', value);
        const staged =
            stage.paths === null ? [] : [...stage.paths.changed, ...stage.paths.untracked];
        expect({
            changed: stage.changed,
            untracked: stage.untracked,
            paths:
                stage.paths === null
                    ? null
                    : [stage.paths.changed.length, stage.paths.untracked.length],
            outside: staged.filter((path) => !path.startsWith(`${FOLDER}/`)).length
        }).toEqual({ ...plan, outside: 0 });
    });
});
