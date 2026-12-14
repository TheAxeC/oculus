// Layer 2, client state, pure. Where the change groups list the files git does not track, by the
// setting `git.untracked_changes` (`untrackedChanges`, the reader of
// data/sources/config/settings/files.ts, re-exported here for the views): the state the groups
// show (`shownChanges`) from a repository's state as the `git` channel or a tab's uncut read lists
// it, which keeps git's split of changed and untracked paths.
//
// Under `mixed` the untracked entries join the changed ones in `unstaged`, ordered by path, each
// keeping git's status `?`, so a row knows its file is new; `untracked` is empty and the count of
// Changes is both counts. Under `hidden` the untracked entries are in no list and no count. Under
// `separate`, and while the page holds no configuration yet (null), the state is as sent.
//
// The state shown is read by everything that draws a group, a count or a fold: the group rows, the
// counts of a repository's row and of the rail, the folds kept and the paths a group's diff pane
// reads. The writes that stage, revert or trash a whole kind, and the plan of a commit with nothing
// staged, read the split as sent, since git takes a changed and a new path by different writes.

import type { GitEntry, GitState } from '../../../../data/model/index.ts';
import type { UntrackedChanges } from '../../../../data/sources/config/settings/files.ts';

export {
    type UntrackedChanges,
    untrackedChanges
} from '../../../../data/sources/config/settings/files.ts';

/** The order of two entries by path, a code unit at a time, as git orders its own lists. */
function byPath(one: GitEntry, other: GitEntry): number {
    if (one.path === other.path) return 0;
    return one.path < other.path ? -1 : 1;
}

/** The state the change groups show under `how`, from the state as git split it. */
export function shownChanges(git: GitState, how: UntrackedChanges | null): GitState {
    if (how === null || how === 'separate') return git;
    const held = { ...git.held, untracked: 0 };
    if (how === 'hidden') return { ...git, untracked: [], held };
    return {
        ...git,
        unstaged: [...git.unstaged, ...git.untracked].sort(byPath),
        untracked: [],
        held: { ...held, changes: git.held.changes + git.held.untracked }
    };
}

/**
 * The group a row of `group` whose file has git's status `status` acts as for its opens and its
 * menu: a new file's row in Changes acts as an Untracked row, so a press opens the file and its
 * menu offers no version of it.
 */
export function rowGroup(group: string, status: string): string {
    return group === 'changed' && status === '?' ? 'untracked' : group;
}

/** The group the row of `path` in `group` acts as, read from the state the groups show. */
export function pathGroup(shown: GitState, group: string, path: string): string {
    if (group !== 'changed') return group;
    const entry = shown.unstaged.find((one) => one.path === path);
    return entry === undefined ? group : rowGroup(group, entry.status);
}
