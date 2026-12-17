// Layer 3, view state of ChangesSection.svelte beside it. The repository a session works in as its
// Changes section lists it: the change groups under the `session` scope (the paths the session and
// its agents edited, changes-folds.ts `sessionEdits` and `sessionPaths`, through
// state/sources/repositories/changes/limited.ts `listedGit`) or under "All changes" (every change,
// as the channel carries it), the count of the changes the filter hides, the staged ones among
// them, the files the session and its agents edited that hold no change now with the count of
// those the cap of the edited files leaves out and of those the server's caps left out of the
// records, the names of the agents that edited each file, and the repository's records for Group
// by Owner
// (views/shared/changes/groups/owner-index.svelte.ts, as the Repositories view reads them).
//
// It is a module of its own because the filter needs the repository's change lists whole: the
// `git` channel cuts each list at its first 200 paths, so a file the session edited past the cut
// would be missing from the groups and counted as unchanged. When the channel cut a list, the
// lists are read uncut (limited.ts `readUncut`, the read the Repositories view makes), again at
// each new state of the channel. Each read takes the next number and only the newest may write
// what it read, so an answer a later read superseded, or one that lands after the section is
// gone, is dropped; while a read runs, the lists the last read answered are kept
// (`uncutStarted`). Until one has landed the filtered lists keep the channel's counts of the cut
// lists, so the groups draw their cut warning, the commit waits, and neither the line of hidden
// files nor the files with no change now are drawn, as a file past the cut would be counted wrong.

import { untrack } from 'svelte';
import { useOwnerIndex } from '$lib/views/shared/changes/groups/owner-index.svelte';
import { repoShape } from '$lib/state/sources/repositories/repositories';
import {
    entryPaths,
    limitedGit,
    listedGit,
    readUncut,
    uncutLanded,
    uncutStarted,
    wantsUncut,
    type UncutHeld
} from '$lib/state/sources/repositories/changes/limited';
import { shownChanges, untrackedChanges } from '$lib/state/sources/repositories/changes/untracked';
import type { OwnerIndex } from '$lib/state/sources/repositories/changes/owners';
import type { GitState, GroupedSession, SessionFile } from '$lib/state/client/selectors.svelte';
import { useState } from '$lib/state/client/use';
import { t } from '$lib/state/shared/words/text';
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

/** The rows the groups of a state shown under `git.untracked_changes` count, cut ones included. */
function heldRows(shown: GitState): number {
    const { staged, changes, untracked, merge } = shown.held;
    return staged + changes + untracked + merge;
}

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

    let held = $state<UncutHeld | null>(null);
    let asked = 0;

    // A cut state of the channel is read uncut, once per state; a state that cuts nothing, a
    // workspace that is not readable and the section's end each drop what was asked, so an answer
    // still on its way writes nothing.
    $effect(() => {
        const root = workspace;
        const state = readable;
        if (state === null || !wantsUncut(state)) {
            asked += 1;
            held = null;
            return;
        }
        untrack(() => {
            asked += 1;
            const mine = asked;
            held = uncutStarted(held ?? undefined, '');
            void readUncut((url) => fetch(url), root, '').then((answer) => {
                if (mine === asked) held = uncutLanded(held ?? undefined, '', answer);
            });
        });
        return () => {
            asked += 1;
        };
    });

    /** Every change of the repository, uncut once read, while git has read it. */
    const whole = $derived(
        readable === null ? null : limitedGit(readable, '', held?.lists ?? null)
    );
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
    /** Whether a list the channel cut has not been read uncut yet. */
    const reading = $derived(whole !== null && wantsUncut(whole));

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
        /** The rows the groups list, none while a cut list is being read or git has not read. */
        get count(): number | undefined {
            return shownListed === null || reading ? undefined : heldRows(shownListed);
        },
        /** How many changes the `session` scope hides, zero under "All changes" and while read. */
        get hidden(): number {
            if (deps.scope() !== 'session' || shownWhole === null || shownListed === null) return 0;
            return reading ? 0 : heldRows(shownWhole) - heldRows(shownListed);
        },
        /** How many staged changes the `session` scope hides, which the commit leaves staged. */
        get hiddenStaged(): number {
            if (deps.scope() !== 'session' || whole === null || listed === null) return 0;
            return whole.held.staged - listed.held.staged;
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
        /** Why the commit waits: the uncut read failed or still runs, else the empty string. */
        get held(): string {
            if (deps.scope() !== 'session' || !reading) return '';
            const failure = held?.failure ?? '';
            return failure === '' ? t('settings.list_loading') : failure;
        },
        /**
         * The files the session edited that hold no change in the repository now, none while a
         * cut list is being read (`reading`), as `count` and `hidden` give none.
         */
        get unchanged(): SessionFile[] {
            return unchangedFiles(edited, whole);
        },
        /**
         * How many files the session and its agents edited that the section lists nowhere: those
         * the cap of the edited files leaves out (`sessionEdits` `past`) that hold no change now,
         * counted as `unchanged` is read, the changed ones being in `hidden`; and those the
         * server's caps left out of the records (`sessionEdits` `left`), whose state is not known.
         */
        get notListed(): number {
            return unchangedFiles(edits.past, whole).length + edits.left;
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
