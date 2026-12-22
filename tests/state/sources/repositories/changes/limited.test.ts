// Layer 2, client-state tests. The changes of a repository as a Repositories tab limited to a
// folder lists them (state/sources/repositories/changes/limited.ts), from the `git` channel's
// change lists, which carry every change: the lists and the count the tab draws, and what a commit
// with nothing staged stages.
//
// A tab that drew the whole repository's count over a folder's rows would tell the reader the
// folder holds hundreds of changes it does not, and a commit that staged a path outside the folder
// would take more than its confirm counted.

import { describe, expect, it } from 'vitest';
import type { GitEntry } from '../../../../../src/lib/data/model/index.ts';
import {
    commitStage,
    limitedGit,
    listedCount
} from '../../../../../src/lib/state/sources/repositories/changes/limited.ts';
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
 * The channel's state: 409 changed paths, 250 of them under the folder, and 260 untracked paths,
 * 230 of them under the folder.
 */
const CHANNEL = git({
    unstaged: [...entries(`${FOLDER}/m`, 250, 'M'), ...entries('beside/m', 159, 'M')],
    untracked: [...entries(`${FOLDER}/n`, 230, '?'), ...entries('beside/n', 30, '?')]
});

describe('a tab limited to a folder', () => {
    it("lists every change under the folder and draws the folder's count", () => {
        const listed = limitedGit(CHANNEL, FOLDER);
        expect(listed.unstaged).toHaveLength(250);
        expect(listed.untracked).toHaveLength(230);
        expect(listedCount(listed)).toBe(480);
    });

    it('lists every change of the repository when it is limited to none', () => {
        expect(limitedGit(CHANNEL, '')).toBe(CHANNEL);
        expect(listedCount(CHANNEL)).toBe(669);
    });
});

describe('the plan of a commit with nothing staged under each value of git.untracked_changes', () => {
    const LIMITED = limitedGit(CHANNEL, FOLDER);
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
            plan: { changed: 409, untracked: 260, paths: null }
        },
        {
            row: 'separate stages the changed and the new files of the whole repository',
            value: 'separate',
            folder: '',
            plan: { changed: 409, untracked: 260, paths: null }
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
            plan: { changed: 409, untracked: 260, paths: null }
        },
        {
            row: 'mixed in a tab limited to a folder stages both kinds of its paths',
            value: 'mixed',
            folder: FOLDER,
            plan: { changed: 250, untracked: 230, paths: [250, 230] }
        },
        {
            row: 'separate in a tab limited to a folder stages both kinds of its paths',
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
