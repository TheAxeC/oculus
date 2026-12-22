// Layer 3, view tests. Discard All Untracked Changes, and Discard All Changes under
// `git.untracked_changes` mixed, in a Repositories tab limited to a folder: the paths
// GroupList.svelte hands to the Trash through the group head's Discard All
// (views/shared/changes/groups/change-menu.ts `discardHead`) are those of the folder's untracked
// list as the tab lists it (state/sources/repositories/changes/limited.ts `limitedGit`), behind
// the Trash question naming their count.
//
// A path of another folder handed to the Trash would throw away a file the reader never saw listed
// in the tab. The server half, which trashes the paths it is handed and nothing else, is
// tests/server/git/folder.test.ts.

import { describe, expect, it } from 'vitest';
import type { GitEntry, GitState } from '../../../../src/lib/data/model/index.ts';
import { limitedGit } from '../../../../src/lib/state/sources/repositories/changes/limited.ts';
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

/** 250 new files under the folder and 30 beside it. */
const MANY = [
    ...Array.from({ length: 250 }, (_, at) => untracked(`${FOLDER}/n-${String(at)}.txt`)),
    ...Array.from({ length: 30 }, (_, at) => untracked(`beside/n-${String(at)}.txt`))
];

describe('Discard All Untracked Changes in a tab limited to a folder', () => {
    const rows: {
        row: string;
        value: 'mixed' | 'separate';
        group: 'changed' | 'untracked';
        state: GitState;
        asked: string;
        trashed: number;
    }[] = [
        {
            row: 'separate, two new files under the folder',
            value: 'separate',
            group: 'untracked',
            state: limitedGit(git({ untracked: LISTED }), FOLDER),
            asked: 'git.trash_confirm_many(2)',
            trashed: 2
        },
        {
            row: 'separate, 250 new files under the folder',
            value: 'separate',
            group: 'untracked',
            state: limitedGit(git({ untracked: MANY }), FOLDER),
            asked: 'git.trash_confirm_many(250)',
            trashed: 250
        },
        {
            row: 'mixed, Discard All Changes of a folder holding new files alone',
            value: 'mixed',
            group: 'changed',
            state: limitedGit(git({ untracked: LISTED }), FOLDER),
            asked: 'git.trash_confirm_many(2)',
            trashed: 2
        }
    ];

    it.each(rows)(
        "hands the Trash the folder's untracked paths and no other, $row",
        async ({ value, group, state, asked, trashed }) => {
            const questions: string[] = [];
            const handed: string[][] = [];
            const writes: Promise<boolean>[] = [];
            const answered = (): Promise<boolean> => Promise.resolve(true);
            discardHead(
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
                    }
                },
                (key, ...args) => `${key}(${args.join(',')})`
            );
            await Promise.all(writes);
            expect(questions).toEqual([asked]);
            expect(handed).toHaveLength(1);
            expect(handed[0]).toHaveLength(trashed);
            expect(handed[0].every((path) => path.startsWith(`${FOLDER}/`))).toBe(true);
        }
    );
});
