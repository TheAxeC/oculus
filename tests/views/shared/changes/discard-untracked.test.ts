// Layer 3, view tests. Discard All Untracked Changes, and Discard All Changes under
// `git.untracked_changes` mixed, in a Repositories tab limited to a folder: the paths
// GroupList.svelte hands to the Trash through the group head's Discard All
// (views/shared/changes/groups/change-menu.ts `discardHead`) are those of the folder's untracked
// list as the tab lists it (state/sources/repositories/changes/limited.ts `limitedGit`), or, where
// the channel cut that list, as the uncut read of that folder answers it, behind the Trash
// question naming their count.
//
// A path of another folder handed to the Trash would throw away a file the reader never saw listed
// in the tab. The server half, which trashes the paths it is handed and nothing else, is
// tests/server/git/folder.test.ts.

import { describe, expect, it } from 'vitest';
import type { GitEntry, GitState } from '../../../../src/lib/data/model/index.ts';
import {
    limitedGit,
    type ChangeLists
} from '../../../../src/lib/state/sources/repositories/changes/limited.ts';
import { discardHead } from '../../../../src/lib/views/shared/changes/groups/change-menu.ts';
import { git } from '../../../fixtures/sessions-fixture.ts';

const FOLDER = 'projects/alpha';

/** One untracked entry at `path`. */
function untracked(path: string): GitEntry {
    return { path, status: '?', added: null, deleted: null };
}

/** The channel's lists: two new files under the folder, one under a folder sharing its prefix. */
const LISTED = [
    untracked('projects/alpha/new.txt'),
    untracked('projects/alpha/deep/more.txt'),
    untracked('projects/alphabet/near.txt'),
    untracked('loose.txt')
];

/** What the uncut read of the folder answers where the channel cut the untracked list. */
const UNCUT: ChangeLists = {
    staged: [],
    unstaged: [],
    untracked: [...LISTED.slice(0, 2), untracked('projects/alpha/past-cut.txt')],
    conflicted: [],
    held: { staged: 0, changes: 0, untracked: 3, merge: 0 }
};

describe('Discard All Untracked Changes in a tab limited to a folder', () => {
    const rows: {
        row: string;
        value: 'mixed' | 'separate';
        group: 'changed' | 'untracked';
        state: GitState;
        read: string[];
        asked: string;
        trashed: string[];
    }[] = [
        {
            row: 'separate, the list as the channel sent it',
            value: 'separate',
            group: 'untracked',
            state: limitedGit(git({ untracked: LISTED }), FOLDER, null),
            read: [],
            asked: 'git.trash_confirm_many(2)',
            trashed: ['projects/alpha/new.txt', 'projects/alpha/deep/more.txt']
        },
        {
            row: 'separate, the list the channel cut, read uncut under the folder',
            value: 'separate',
            group: 'untracked',
            state: limitedGit(
                git({
                    untracked: LISTED,
                    held: { staged: 0, changes: 0, untracked: 250, merge: 0 }
                }),
                FOLDER,
                null
            ),
            read: [FOLDER],
            asked: 'git.trash_confirm_many(3)',
            trashed: [
                'projects/alpha/new.txt',
                'projects/alpha/deep/more.txt',
                'projects/alpha/past-cut.txt'
            ]
        },
        {
            row: 'mixed, Discard All Changes of a folder holding new files alone',
            value: 'mixed',
            group: 'changed',
            state: limitedGit(git({ untracked: LISTED }), FOLDER, null),
            read: [],
            asked: 'git.trash_confirm_many(2)',
            trashed: ['projects/alpha/new.txt', 'projects/alpha/deep/more.txt']
        }
    ];

    it.each(rows)(
        "hands the Trash the folder's untracked paths and no other, $row",
        async ({ value, group, state, read, asked, trashed }) => {
            const reads: string[] = [];
            const questions: string[] = [];
            const handed: string[][] = [];
            const writes: Promise<boolean>[] = [];
            const answered = (): Promise<boolean> => Promise.resolve(true);
            await discardHead(
                { root: '/w/hub', folder: FOLDER, git: state, group, untracked: value },
                {
                    ask: (message, _detail, act) => {
                        questions.push(message);
                        act();
                    },
                    discardAll: answered,
                    discardListed: answered,
                    discardPaths: answered,
                    trash: (_root, paths) => {
                        handed.push([...paths]);
                        const write = answered();
                        writes.push(write);
                        return write;
                    },
                    uncut: (_root, folder) => {
                        reads.push(folder);
                        return Promise.resolve(UNCUT);
                    },
                    fail: (sentence) => questions.push(`fail ${sentence}`)
                },
                (key, ...args) => `${key}(${args.join(',')})`
            );
            await Promise.all(writes);
            expect({ reads, questions, handed }).toEqual({
                reads: read,
                questions: [asked],
                handed: [trashed]
            });
        }
    );
});
