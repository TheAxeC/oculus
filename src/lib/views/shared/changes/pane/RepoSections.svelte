<script lang="ts">
    // Layer 3, shared view part of views/sources/repositories/repo/Repo.svelte,
    // views/boards/deposits/DepositRepo.svelte and the Session view's Changes section
    // (views/shared/sessions/sections/changes/ChangesRepository.svelte, which hands the section ids
    // it has not opened as closed, so each starts closed there, and the heads' tree level, 3 under
    // its repository row at 2, `level`), drawn by RepoBody.svelte beside it. The sections of a
    // repository pane under Changes, in one tree with it: Graph
    // (views/shared/changes/graph/Graph.svelte), Stashes, Tags, Branches, Remotes and Worktrees
    // (views/shared/changes/refs/), each opened and closed by its id in the instance's list of
    // closed rows (refs/section.ts `sectionOf`). A tag of a graph commit and a local branch are
    // deleted through the questions the Tags section and the graph's Delete Branch ask
    // (graph/graph-menu.ts), and a worktree's diff opens through the Source Control store. Every
    // control that acts on the repository waits while a write runs on the root.
    //
    // A view that takes no commit made on the repository by the git route hands the reason
    // (`refused`), which draws Cherry Pick and the merge back of a worktree disabled with it as
    // their hover words; a view that may change the remotes hands its form (`remoteEdits`), without
    // which the Remotes section draws neither Add Remote nor Remove Remote; a view that marks a
    // commit of the graph hands the mark (`marked`), and Set as Reproduced Commit (`onreproduce`)
    // is offered while no write runs.

    import type { KeyRow, TreeNav } from '$lib/ui/tree/tree-keys';
    import Branches from '$lib/views/shared/changes/refs/Branches.svelte';
    import Graph from '$lib/views/shared/changes/graph/Graph.svelte';
    import Remotes from '$lib/views/shared/changes/refs/Remotes.svelte';
    import Stashes from '$lib/views/shared/changes/refs/Stashes.svelte';
    import Tags from '$lib/views/shared/changes/refs/Tags.svelte';
    import Worktrees from '$lib/views/shared/changes/refs/Worktrees.svelte';
    import { sectionOf, type RemoteEdits } from '$lib/views/shared/changes/refs/section';
    import { askBranchDelete, askTagDelete } from '$lib/views/shared/changes/graph/graph-menu';
    import type { CommitMark } from '$lib/views/shared/changes/graph/pills';
    import type { GitGraphCommit } from '$lib/state/sources/repositories/repositories';
    import type { WorktreeStart } from '$lib/state/sources/repositories/repositories.svelte';
    import type { AgentId } from '$lib/state/sessions/agents.svelte';
    import type { GitState } from '$lib/state/client/selectors.svelte';
    import { t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';

    type Props = {
        root: string;
        git: GitState;
        nav: TreeNav;
        /** The section and folder ids the reader closed. */
        collapsed: string[];
        ontoggle: (id: string) => void;
        /** The commit of the graph whose files are open. */
        commit: string;
        oncommit: (hash: string) => void;
        /** Handed the rows the graph draws, in order, for the keyboard. */
        onrows: (rows: KeyRow[]) => void;
        /** Whether the open commit's files are a list or folders. */
        mode: 'list' | 'tree';
        ask: (message: string, detail: string, act: () => void, confirm?: string) => void;
        onswitch: (name: string) => void;
        onbranch: (name: string) => void;
        /**
         * `branches` while the Branch control of the row asked for that section to open; absent
         * for a pane with no such control, a session's.
         */
        reveal?: '' | 'branches';
        /** The request in `reveal` was answered. */
        onrevealed?: () => void;
        onremove: (path: string, label: string) => void;
        onmerge: (branch: string, onto: string) => void;
        onterminal: (path: string, label: string) => void;
        onagent: (path: string, agent: AgentId) => void;
        oncreate: (name: string, start: WorktreeStart) => void;
        /** Why the repository takes no commit the git route makes; empty or absent for none. */
        refused?: string;
        /** What Add Remote takes from a view that may change the remotes; absent for another. */
        remoteEdits?: RemoteEdits;
        /** A commit of the graph marked with a pill of the caller's words. */
        marked?: CommitMark;
        /** Set as Reproduced Commit on a commit of the graph. */
        onreproduce?: (commit: GitGraphCommit) => void;
        /** Scroll a row of the graph into view and focus it, through the tree's reveal. */
        onreveal?: (id: string) => void;
        /**
         * The tree level of the six heads, 1 when not given: a session's Changes section draws
         * them under its repository row, a level below it.
         */
        level?: number;
    };

    let {
        root,
        git,
        nav,
        collapsed,
        ontoggle,
        commit,
        oncommit,
        onrows,
        mode,
        ask,
        onswitch,
        onbranch,
        reveal = '',
        onrevealed,
        onremove,
        onmerge,
        onterminal,
        onagent,
        oncreate,
        refused,
        remoteEdits,
        marked,
        onreproduce,
        onreveal,
        level = 1
    }: Props = $props();

    const { repositories } = useState();

    const busy = $derived(repositories.busy(root));

    /** Delete a tag named on a graph commit, through the Tags section's question. */
    function deleteTag(name: string): void {
        askTagDelete(
            name,
            { ask, deleteTag: (tag: string) => void repositories.deleteTag(root, tag) },
            t
        );
    }

    /** Delete a local branch, through the question the graph's Delete Branch asks. */
    function deleteBranch(name: string): void {
        askBranchDelete(
            name,
            {
                ask,
                deleteBranch: (branch: string) => repositories.deleteBranch(root, branch),
                deleteAnyway: (branch: string) => void repositories.deleteBranchAnyway(root, branch)
            },
            t
        );
    }
</script>

<Graph
    {root}
    {git}
    {nav}
    {level}
    {...sectionOf(collapsed, ontoggle, 'graph')}
    {commit}
    onpick={oncommit}
    {onrows}
    {busy}
    {onswitch}
    ondeletetag={deleteTag}
    {ask}
    {mode}
    {collapsed}
    onfolder={ontoggle}
    commitRefused={refused}
    onreproduce={busy ? undefined : onreproduce}
    {onreveal}
    {marked}
/>

<Stashes {root} {git} {nav} {level} {...sectionOf(collapsed, ontoggle, 'stashes')} {ask} />

<Tags {root} {git} {nav} {level} {...sectionOf(collapsed, ontoggle, 'tags')} {ask} />

<Branches
    {git}
    {nav}
    {level}
    {busy}
    {...sectionOf(collapsed, ontoggle, 'branches')}
    {onswitch}
    ondelete={deleteBranch}
    {onbranch}
    reveal={reveal === 'branches'}
    onrevealed={() => onrevealed?.()}
/>

<Remotes
    {root}
    {git}
    {nav}
    {level}
    {...sectionOf(collapsed, ontoggle, 'remotes')}
    {ask}
    edits={remoteEdits}
/>

<Worktrees
    {root}
    {git}
    {nav}
    {level}
    {busy}
    {...sectionOf(collapsed, ontoggle, 'worktrees')}
    ondiff={repositories.openDiff}
    {onremove}
    {onmerge}
    {onterminal}
    {onagent}
    {oncreate}
    commitRefused={refused}
/>
