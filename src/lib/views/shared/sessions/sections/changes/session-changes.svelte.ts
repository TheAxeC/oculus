// Layer 3, view state of ChangesSection.svelte beside it. The repository a session works in as its
// Changes section lists it: the change groups under the `session` scope (the paths the session and
// its agents edited, changes-folds.ts `sessionEdits` and `sessionPaths`, through
// state/sources/repositories/changes/limited.ts `listedGit`) or under "All changes" (every change,
// as the channel carries it), the count of the changes the filter hides, the staged ones among
// them, the files the session and its agents edited that hold no change now with the count of
// those the cap of the edited files leaves out and of those the server's caps left out of the
// records, the names of the agents that edited each file, and the repository's records for Group
// by Owner (views/shared/changes/groups/owner-index.svelte.ts, as the Repositories view reads
// them). The filter reads the repository's change lists as the `git` channel carries them, every
// change of the repository.

import { useOwnerIndex } from '$lib/views/shared/changes/groups/owner-index.svelte';
import { repoShape } from '$lib/state/sources/repositories/repositories';
import {
    entryPaths,
    listedCount,
    listedGit
} from '$lib/state/sources/repositories/changes/limited';
import { shownChanges, untrackedChanges } from '$lib/state/sources/repositories/changes/untracked';
import type { OwnerIndex } from '$lib/state/sources/repositories/changes/owners';
import type { GitState, GroupedSession, SessionFile } from '$lib/state/client/selectors.svelte';
import { useState } from '$lib/state/client/use';
import {
    agentEdits,
    agentsByPath,
    sessionEdits,
    sessionPaths,
    unchangedFiles
} from './changes-folds';

/** What the section reads its repository by: the session, the scope and Group by Owner. */
type SessionChangesDeps = {
    record: () => GroupedSession;
    scope: () => 'session' | 'all';
    owner: () => boolean;
};

/** The repository of a session's Changes section as it lists it. */
export type SessionChanges = ReturnType<typeof useSessionChanges>;

/** The repository of a session's Changes section as it lists it, read during initialisation. */
export function useSessionChanges(deps: SessionChangesDeps) {
    const {
        selectors: { configMap, gitFor, sessionById }
    } = useState();

    const workspace = $derived(deps.record().workspace);
    const repo = $derived(workspace === '' ? null : gitFor(workspace));
    /** The repository's state on the channel while git has read it, else null. */
    const readable = $derived(repoShape(workspace, repo) === 'readable' ? repo : null);
    const how = $derived(untrackedChanges(configMap()));

    /** Every change of the repository, while git has read it. */
    const whole = $derived(readable);
    const edits = $derived(
        sessionEdits(deps.record(), agentEdits(deps.record(), sessionById), readable)
    );
    const edited = $derived(edits.files);
    const paths = $derived(sessionPaths(edited, readable?.top ?? ''));
    const agents = $derived(agentsByPath(edits, readable?.top ?? ''));
    /** The state the groups and the commit box list: the session's changes, or every one. */
    const listed = $derived(
        whole === null ? null : deps.scope() === 'session' ? listedGit(whole, paths) : whole
    );
    const shownWhole = $derived(whole === null ? null : shownChanges(whole, how));
    const shownListed = $derived(listed === null ? null : shownChanges(listed, how));

    const records = useOwnerIndex(() => readable?.top ?? '');
    const ownable = $derived(records.index !== null);

    return {
        get workspace(): string {
            return workspace;
        },
        /** The state the groups and the commit box list, while git has read the repository. */
        get listed(): GitState | null {
            return listed;
        },
        /** That state as `git.untracked_changes` shows it, which the rows the arrows walk read. */
        get shown(): GitState | null {
            return shownListed;
        },
        /** The rows the groups list, none while git has not read the repository. */
        get count(): number | undefined {
            return shownListed === null ? undefined : listedCount(shownListed);
        },
        /** How many changes the `session` scope hides, zero under "All changes". */
        get hidden(): number {
            if (deps.scope() !== 'session' || shownWhole === null || shownListed === null) return 0;
            return listedCount(shownWhole) - listedCount(shownListed);
        },
        /** How many staged changes the `session` scope hides, which the commit leaves staged. */
        get hiddenStaged(): number {
            if (deps.scope() !== 'session' || whole === null || listed === null) return 0;
            return whole.staged.length - listed.staged.length;
        },
        /**
         * The paths a commit under the `session` scope names, each change's path and the path a
         * rename came from; undefined under "All changes", which commits as the repository does.
         */
        get commitPaths(): string[] | undefined {
            if (deps.scope() !== 'session' || listed === null) return undefined;
            const all = [...listed.staged, ...listed.unstaged, ...listed.untracked];
            return [...new Set(entryPaths([...all, ...listed.conflicted]))];
        },
        /** The files the session edited that hold no change in the repository now. */
        get unchanged(): SessionFile[] {
            return unchangedFiles(edited, whole);
        },
        /**
         * The names of the agents that edited the file at `path`, relative to the repository's
         * top, in the order they started; none for a file only the session edited.
         */
        changedBy(path: string): readonly string[] {
            return agents.get(path) ?? [];
        },
        /** Whether the repository holds a record, so the head offers Group by Owner. */
        get ownable(): boolean {
            return ownable;
        },
        /** The repository's records while Group by Owner is on and it holds one, else null. */
        get owners(): OwnerIndex | null {
            return ownable && deps.owner() ? records.index : null;
        }
    };
}
