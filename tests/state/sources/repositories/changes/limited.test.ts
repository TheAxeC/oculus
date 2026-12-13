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

describe('the stage of a commit with nothing staged in a tab limited to a folder', () => {
    it('stages every changed and untracked path of the folder the read gave, past 200', () => {
        const listed = limitedGit(CHANNEL, FOLDER, READ);
        const stage = commitStage(listed, FOLDER);
        expect(stage.changed).toBe(250);
        expect(stage.untracked).toBe(230);
        expect(stage.paths?.changed).toHaveLength(250);
        expect(stage.paths?.untracked).toHaveLength(230);
        expect(stage.paths?.untracked.every((path) => path.startsWith(`${FOLDER}/`))).toBe(true);
    });

    it('stages each whole group in a tab limited to none, counting what the channel held', () => {
        expect(commitStage(CHANNEL, '')).toEqual({ changed: 409, untracked: 50, paths: null });
    });
});
