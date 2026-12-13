// Layer 3, view tests. Discard All Untracked Changes in a Repositories tab limited to a folder: the
// paths GroupList.svelte hands to the Trash are those of its untracked group as the tab lists it
// (state/sources/repositories/changes/limited.ts `limitedGit`, then `entryPaths`), through the
// question views/shared/changes/groups/change-menu.ts asks (`askTrash`).
//
// A path of another folder handed to the Trash would throw away a file the reader never saw listed
// in the tab. The server half, which trashes the paths it is handed and nothing else, is
// tests/server/git/folder.test.ts.

import { describe, expect, it } from 'vitest';
import type { GitEntry } from '../../../../src/lib/data/model/index.ts';
import {
    entryPaths,
    limitedGit
} from '../../../../src/lib/state/sources/repositories/changes/limited.ts';
import { askTrash } from '../../../../src/lib/views/shared/changes/groups/change-menu.ts';
import { git } from '../../../fixtures/sessions-fixture.ts';

/** One untracked entry at `path`. */
function untracked(path: string): GitEntry {
    return { path, status: '?', added: null, deleted: null };
}

describe('Discard All Untracked Changes in a tab limited to a folder', () => {
    it("hands the Trash the folder's untracked paths and no other", () => {
        const channel = git({
            untracked: [
                untracked('projects/alpha/new.txt'),
                untracked('projects/alpha/deep/more.txt'),
                untracked('projects/alphabet/near.txt'),
                untracked('loose.txt')
            ]
        });
        const listed = limitedGit(channel, 'projects/alpha', null);
        const handed: { root: string; paths: readonly string[] }[] = [];
        let asked = '';
        askTrash(
            '/w/hub',
            entryPaths(listed.untracked),
            {
                ask: (message, _detail, act) => {
                    asked = message;
                    act();
                },
                trash: (root, paths) => handed.push({ root, paths })
            },
            (key, ...args) => `${key}(${args.join(',')})`
        );
        expect(asked).toBe('git.trash_confirm_many(2)');
        expect(handed).toEqual([
            { root: '/w/hub', paths: ['projects/alpha/new.txt', 'projects/alpha/deep/more.txt'] }
        ]);
    });
});
