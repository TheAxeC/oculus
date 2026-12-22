// Layer 2, client-state tests. The state the change groups show under each value of
// `git.untracked_changes` (state/sources/repositories/changes/untracked.ts `shownChanges`), from a
// repository's state as the server sent it: under mixed the new files join the changed ones in
// Changes, ordered by path, each keeping its status; under hidden they are in no list and no count;
// under separate the state is as sent.
//
// A count that left out the new files under mixed, or kept them under hidden, would tell the reader
// a number of changes the groups do not draw, and a commit button that reads that count would be
// pressable over nothing or disabled over new files.

import { describe, expect, it } from 'vitest';
import type { GitEntry, GitState } from '../../../../../src/lib/data/model/index.ts';
import { shownChanges } from '../../../../../src/lib/state/sources/repositories/changes/untracked.ts';
import { git } from '../../../../fixtures/sessions-fixture.ts';

/** One entry of a change list. */
function entry(path: string, status: string): GitEntry {
    return { path, status, added: null, deleted: null };
}

/** `count` entries named `<prefix>-<n>.ts`, the number written with three digits. */
function entries(prefix: string, count: number, status: string): GitEntry[] {
    return Array.from({ length: count }, (_, at) =>
        entry(`${prefix}-${String(at).padStart(3, '0')}.ts`, status)
    );
}

/** One changed file `b/a.ts`, one new file `a.ts` and one new file `b/c.ts`, one staged file. */
const SMALL = git({
    staged: [entry('s.ts', 'A')],
    unstaged: [entry('b/a.ts', 'M')],
    untracked: [entry('a.ts', '?'), entry('b/c.ts', '?')]
});

/** Long lists: 250 changed files and 300 new ones, every one listed. */
const LONG = git({
    unstaged: entries('m', 250, 'M'),
    untracked: entries('n', 300, '?')
});

/** The lists of a state, the part the change groups read. */
function lists(state: GitState): unknown {
    const paths = (list: GitEntry[]): string[] => list.map((one) => `${one.path} ${one.status}`);
    return {
        staged: paths(state.staged),
        unstaged: paths(state.unstaged),
        untracked: paths(state.untracked)
    };
}

describe('the state the change groups show under each value of git.untracked_changes', () => {
    const rows: {
        row: string;
        state: GitState;
        value: 'mixed' | 'separate' | 'hidden' | null;
        shown: unknown;
    }[] = [
        {
            row: 'separate keeps the state as the server sent it',
            state: SMALL,
            value: 'separate',
            shown: lists(SMALL)
        },
        {
            row: 'no value, the config not read yet, keeps the state as sent',
            state: SMALL,
            value: null,
            shown: lists(SMALL)
        },
        {
            row: 'mixed joins the new files to Changes by path, each keeping its status',
            state: SMALL,
            value: 'mixed',
            shown: {
                staged: ['s.ts A'],
                unstaged: ['a.ts ?', 'b/a.ts M', 'b/c.ts ?'],
                untracked: []
            }
        },
        {
            row: 'hidden takes the new files out of every list and count',
            state: SMALL,
            value: 'hidden',
            shown: {
                staged: ['s.ts A'],
                unstaged: ['b/a.ts M'],
                untracked: []
            }
        },
        {
            row: 'mixed over an empty state shows an empty state',
            state: git(),
            value: 'mixed',
            shown: lists(git())
        },
        {
            row: 'hidden over an empty state shows an empty state',
            state: git(),
            value: 'hidden',
            shown: lists(git())
        },
        {
            row: 'mixed over 250 changed and 300 new files joins all 550',
            state: LONG,
            value: 'mixed',
            shown: {
                staged: [],
                unstaged: [
                    ...entries('m', 250, 'M').map((one) => `${one.path} M`),
                    ...entries('n', 300, '?').map((one) => `${one.path} ?`)
                ],
                untracked: []
            }
        },
        {
            row: 'hidden over 250 changed and 300 new files keeps the 250 changed',
            state: LONG,
            value: 'hidden',
            shown: {
                staged: [],
                unstaged: entries('m', 250, 'M').map((one) => `${one.path} M`),
                untracked: []
            }
        }
    ];
    it.each(rows)('$row', ({ state, value, shown }) => {
        expect(lists(shownChanges(state, value))).toEqual(shown);
    });
});
