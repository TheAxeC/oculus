<script lang="ts">
    // Layer 3, partial of views/sources/repositories/Repositories.svelte. The one repository the
    // view shows, under a header row with a 1 px line in the theme's line colour above it and a
    // style of its own, its name in its own case at the large text size, so the list above reads as
    // the picker and everything under the line as this one repository: the repositories glyph, the
    // name the list's row draws for it and, whenever a branch is known, the branch as the row's
    // Branch control draws it (views/shared/changes/branch-words.ts), with the path as the header's
    // hover words, the row a session's Changes section draws for its repository too
    // (views/shared/changes/pane/RepoHead.svelte). Under the header: its commit box, a line saying
    // the last fetch failed while it has (the kind and the fix the hub's `connections.failures`
    // tell it apart by, else the line ssh or git wrote, which is the line's hover words), a line
    // saying a merge, a rebase or a cherry pick is in progress with Abort and, for a rebase,
    // Continue (a cherry pick is finished by committing, so it has none), then Changes, Graph,
    // Stashes, Tags, Branches, Remotes and Worktrees as collapsible sections of explorer rows, each
    // with its count as a badge at the right edge of its head. Everything under the header and the
    // message line are the parts of views/shared/changes/pane/ the Deposits view draws too, and a
    // session's Changes section under its repository's row (RepoBody.svelte, which draws
    // RepoTop.svelte, Changes.svelte and RepoSections.svelte, and RepoMessage.svelte, which the
    // session does not draw). How far the branch is from its upstream is on the repository's row in
    // the list above. The sections are one tree and one stop of the focus order through
    // ui/tree/TreeView.svelte, moved along with the arrow keys over the rows
    // state/sources/repositories/change-tree.ts's repositoryKeyRows() lists, Right and Left opening
    // and closing a head or a group. In the view's tree mode the change groups and the files of the
    // open commit draw folders, and the key rows list them. A write in flight (with its Cancel) and
    // what the last write answered are said on one message line laid over the foot of the pane. The
    // moving line of an action that says words of its own is drawn under the repository's name in
    // the Repositories section (../RepoList.svelte), so the header draws none.
    //
    // A state with no repository to draw says so as one row in the explorer's row style in place of
    // the sections, which such a state has nothing true to fill: git's reason in the error hue for
    // a repository whose read failed, and the muted sentence for a folder that is not there and for
    // one that is no repository. Every sentence is the one the Changes panel draws, from the one
    // catalog key, so the two views say one thing about one state. The header keeps the branch
    // whenever the state names one, since the branch was read before whatever failed.
    //
    // The sections press through the Source Control store themselves; what asks first is asked in
    // the view's dialog, handed in as `ask`, and Add Remote's name and address in its form, handed
    // in as `prompt`. The graph's menus check a branch out through the view's switch and delete a
    // tag through the Tags section's question. Which sections and folders are closed and which
    // commit of the graph is open are the view's instance state, handed in, so both survive a tab
    // switch. The repository's project commands are a row of buttons above the commit box
    // (views/shared/sessions/CommandBar.svelte), drawn by the one rule RepoBody.svelte draws it by
    // in both panes: as soon as the repository's list of commands answered, with its commands, its
    // findings, or Add Command... alone for a repository with none, and "Server not reachable" when
    // the read got no answer; a command is also added through Add Command... of the repository
    // row's menu (views/shared/changes/refs/repo-menu.ts). The Branch control of a repository's row
    // asks for the Branches section to open with the focus on its head, through `reveal`.
    //
    // In a tab limited to a folder, `git` holds the changes under the folder alone and `folder`
    // names it to the commit box and the Changes section, whose writes act on those paths. Group by
    // Owner is the view's instance state (`owner`): while it is on and the repository holds a
    // record (`records`, which the view reads through shared/changes/groups/owner-index.svelte.ts),
    // the Changes section draws its kinds and records and the key rows list them
    // (state/sources/repositories/changes/owner-rows.ts); a limited tab offers no such toggle. The
    // key rows and Cmd+Enter read the changes as `git.untracked_changes` shows them, so a new
    // file's row in Changes opens the file beside the pane.

    import type { PromptRequest } from '$lib/ui/forms/prompt';
    import type { KeyRow } from '$lib/ui/tree/tree-keys';
    import RepoBody from '$lib/views/shared/changes/pane/RepoBody.svelte';
    import RepoHead from '$lib/views/shared/changes/pane/RepoHead.svelte';
    import RepoMessage from '$lib/views/shared/changes/pane/RepoMessage.svelte';
    import type { AgentId } from '$lib/state/sessions/agents.svelte';
    import { collapsedFolds, repositoryKeyRows } from '$lib/state/sources/repositories/change-tree';
    import { ownerChangeRows } from '$lib/state/sources/repositories/changes/owner-rows';
    import {
        shownChanges,
        untrackedChanges
    } from '$lib/state/sources/repositories/changes/untracked';
    import type { OwnerIndex } from '$lib/state/sources/repositories/changes/owners';
    import type { WorktreeStart } from '$lib/state/sources/repositories/repositories.svelte';
    import type { GitState } from '$lib/state/client/selectors.svelte';
    import { t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';

    type Props = {
        root: string;
        /** The name the list's row draws for the repository. */
        name: string;
        git: GitState;
        /** The section ids the reader closed. */
        collapsed: string[];
        /** The commit of the graph whose files are open. */
        commit: string;
        ontoggle: (id: string) => void;
        oncommit: (hash: string) => void;
        /** Whether the change groups and the open commit's files are lists or folders. */
        mode: 'list' | 'tree';
        /** `branches` while the Branch control of the row asked for that section to open. */
        reveal: '' | 'branches';
        /** The request in `reveal` was answered. */
        onrevealed: () => void;
        ask: (message: string, detail: string, act: () => void, confirm?: string) => void;
        /** Open the view's form; null closes it. */
        prompt: (request: PromptRequest | null) => void;
        onswitch: (name: string) => void;
        onbranch: (name: string) => void;
        onworktree: (name: string, start: WorktreeStart) => void;
        onremove: (path: string, label: string) => void;
        onmerge: (branch: string, onto: string) => void;
        onterminal: (path: string, label: string) => void;
        onagent: (path: string, agent: AgentId) => void;
        /** The ids of the change rows the reader selected, kept in the view's instance state. */
        picked: string[];
        /** The selection changed to these rows. */
        onpicked: (ids: string[]) => void;
        /** The folder of the repository a limited tab lists; empty for the whole repository. */
        folder: string;
        /** Whether the tab is limited to a folder, which offers no Group by Owner. */
        limited: boolean;
        /** Whether Group by Owner is on, and its toggle was pressed. */
        owner: boolean;
        onowner: () => void;
        /**
         * The repository's records (shared/changes/groups/owner-index.svelte.ts), null when it
         * holds none.
         */
        records: OwnerIndex | null;
    };

    let {
        root,
        name,
        git,
        collapsed,
        commit,
        ontoggle,
        oncommit,
        mode,
        reveal,
        onrevealed,
        ask,
        prompt,
        onswitch,
        onbranch,
        onworktree,
        onremove,
        onmerge,
        onterminal,
        onagent,
        picked,
        onpicked,
        folder,
        limited,
        owner,
        onowner,
        records
    }: Props = $props();

    const { selectors } = useState();

    /** The changes as the groups show them, the new files placed by `git.untracked_changes`. */
    const shownGit = $derived(shownChanges(git, untrackedChanges(selectors.configMap())));

    /** Whether the Changes head offers Group by Owner: unlimited, and a record is held. */
    const ownable = $derived(!limited && records !== null);
    const owners = $derived(ownable && owner ? records : null);

    /**
     * The state the body is drawn from, as one item. The body is drawn in a keyed `{#each}` over
     * it, whose item keeps the value it was last drawn with, so a read the body's teardown makes
     * (the tree's machine reads its rows as it exits) never derives the state again from a `git`
     * the view's list may have let go, as DepositRepo.svelte draws its body for the same reason.
     */
    const drawn = $derived([{ root, git, shown: shownGit }]);

    /** The key rows of the tree over `shown`, the changes as the groups show them. */
    function keyRows(shown: GitState, graph: KeyRow[]): KeyRow[] {
        return repositoryKeyRows(
            shown,
            collapsed,
            graph,
            { root, mode },
            owners === null
                ? undefined
                : ownerChangeRows(shown, 'changes', {
                      root,
                      mode,
                      folds: collapsedFolds(collapsed, root),
                      owners
                  })
        );
    }
</script>

<section class="repo" data-root={root}>
    <div class="head" title={root}>
        <RepoHead {name} {git} />
    </div>
    {#each drawn as one (one.root)}
        <RepoBody
            {root}
            git={one.git}
            shown={one.shown}
            label={t('views.repositories')}
            rows={(graph: KeyRow[]) => keyRows(one.shown, graph)}
            {collapsed}
            {ontoggle}
            {mode}
            {ask}
            {picked}
            {onpicked}
            commands={root}
            top={{ folder }}
            changes={{ folder, ownable, owner: owners !== null, onowner, owners }}
            sections={{
                commit,
                oncommit,
                onswitch,
                onbranch,
                reveal,
                onrevealed,
                onremove,
                onmerge,
                onterminal,
                onagent,
                oncreate: onworktree,
                remoteEdits: { name, prompt }
            }}
        />
    {/each}
    <RepoMessage {root} />
</section>

<style>
    /* The section fills the pane, so the message line at its end sits at the pane's foot. */
    .repo {
        display: flex;
        flex: 1 0 auto;
        flex-direction: column;
        gap: 6px;
        min-width: 0;
    }

    /* The header of the one repository: a 1 px line in the theme's line colour above it, which
       parts it from the list of repositories, and its name at the large text size in its own case
       at weight 600, where a section head of the list (ui/tree/TreeItem.svelte's heading row) is
       drawn smaller in capitals. The branch words after it keep the case git and the catalog
       write them in. */
    .head {
        padding-top: 6px;
        border-top: 1px solid var(--line);
        --tree-heading-size: var(--fs-lg);
        --tree-heading-weight: 600;
        --tree-heading-case: none;
    }
</style>
