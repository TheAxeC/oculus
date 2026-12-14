<script lang="ts">
    // Layer 3, partial of views/sources/repositories/Repositories.svelte. The one repository the
    // view shows, under a header row with a 1 px line in the theme's line colour above it and a
    // style of its own, its name in its own case at the large text size, so the list above reads as
    // the picker and everything under the line as this one repository: the repositories glyph, the
    // name the list's row draws for it and, whenever a branch is known, the branch as the row's
    // Branch control draws it (views/shared/changes/branch-words.ts), with the path as the header's
    // hover words. Under the header: its commit box, a line saying the last fetch failed while it
    // has (the kind and the fix the hub's `connections.failures` tell it apart by, else the line
    // ssh or git wrote, which is the line's hover words), a line saying a merge, a rebase or a
    // cherry pick is in progress with Abort and, for a rebase, Continue (a cherry pick is finished
    // by committing, so it has none), then Changes, Graph, Stashes, Tags, Branches and Worktrees as
    // collapsible sections of explorer rows, each with its count as a badge at the right edge of
    // its head. Graph, Stashes, Tags, Branches and Worktrees are the parts of views/shared/changes/
    // the Deposits view draws too. How far the branch is from its upstream is on the repository's
    // row in the list above. The sections are one tree and one stop of the focus order through
    // ui/tree/TreeView.svelte, moved along with the arrow keys over the rows
    // state/sources/repositories/change-tree.ts's repositoryKeyRows() lists, Right and Left opening
    // and closing a head or a group. In the view's tree mode the change groups and the files of the
    // open commit draw folders, and the key rows list them. A write in flight (with its Cancel) and
    // what the last write answered are said on one message line laid over the foot of the pane
    // (views/shared/changes/RepoMessage.svelte). The moving line of an action that says words of
    // its own is drawn under the repository's name in the Repositories section
    // (../RepoList.svelte), so the header draws none.
    //
    // A state with no repository to draw says so as one row in the explorer's row style in place of
    // the sections, which such a state has nothing true to fill: git's reason in the error hue for
    // a repository whose read failed, and the muted sentence for a folder that is not there and for
    // one that is no repository. Every sentence is the one the Changes panel draws, from the one
    // catalog key, so the two views say one thing about one state. The header keeps the branch
    // whenever the state names one, since the branch was read before whatever failed.
    //
    // The sections press through the Source Control store themselves; what asks first is asked in
    // the view's dialog, handed in as `ask`. The graph's menus check a branch out through the
    // view's switch and delete a tag through the Tags section's question. Which sections and
    // folders are closed and which commit of the graph is open are the view's instance state,
    // handed in, so both survive a tab switch. The repository's project commands are a row of
    // buttons above the commit box (views/shared/sessions/CommandBar.svelte), drawn only for a
    // repository with a command or a commands file that could not be read; a command is added
    // through Add Command... of the repository row's menu (views/shared/changes/refs/repo-menu.ts).
    // The Branch control of a repository's row asks for the Branches section to open with the focus
    // on its head, through `reveal`.
    //
    // In a tab limited to a folder, `git` holds the changes under the folder alone and `folder`
    // names it to the commit box and the Changes section, whose writes act on those paths. Group by
    // Owner is the view's instance state (`owner`): while it is on and the repository holds a
    // record (`records`, which the view reads through changes/owner-index.svelte.ts), the Changes
    // section draws its kinds and records and the key rows list them
    // (state/sources/repositories/changes/owner-rows.ts); a limited tab offers no such toggle. The
    // key rows and Cmd+Enter read the changes as `git.untracked_changes` shows them, so a new
    // file's row in Changes opens the file beside the pane.

    import TreeItem from '$lib/ui/tree/TreeItem.svelte';
    import TreeView from '$lib/ui/tree/TreeView.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import type { KeyRow, TreeNav } from '$lib/ui/tree/tree-keys';
    import Branches from '$lib/views/shared/changes/refs/Branches.svelte';
    import Changes from '../changes/Changes.svelte';
    import Graph from '$lib/views/shared/changes/graph/Graph.svelte';
    import Stashes from '$lib/views/shared/changes/refs/Stashes.svelte';
    import Tags from '$lib/views/shared/changes/refs/Tags.svelte';
    import Worktrees from '$lib/views/shared/changes/refs/Worktrees.svelte';
    import { sectionOf } from '$lib/views/shared/changes/refs/section';
    import CommandBar from '$lib/views/shared/sessions/CommandBar.svelte';
    import CommitBox from '$lib/views/shared/changes/CommitBox.svelte';
    import RepoMessage from '$lib/views/shared/changes/RepoMessage.svelte';
    import { createChangePicks } from '$lib/views/shared/changes/groups/change-picks.svelte';
    import { repoShape, type RepoShape } from '$lib/state/sources/repositories/repositories';
    import type { AgentId } from '$lib/state/sessions/agents.svelte';
    import { collapsedFolds, repositoryKeyRows } from '$lib/state/sources/repositories/change-tree';
    import { ownerChangeRows } from '$lib/state/sources/repositories/changes/owner-rows';
    import {
        pathGroup,
        shownChanges,
        untrackedChanges
    } from '$lib/state/sources/repositories/changes/untracked';
    import type { OwnerIndex } from '$lib/state/sources/repositories/changes/owners';
    import type { WorktreeStart } from '$lib/state/sources/repositories/repositories.svelte';
    import type { GitState } from '$lib/state/client/selectors.svelte';
    import { plural, t } from '$lib/state/shared/words/text';
    import { fetchFailureWords } from '$lib/state/workbench/navigation/status';
    import { branchOf } from '$lib/views/shared/changes/branch-words';
    import { useState } from '$lib/state/client/use';
    import { askBranchDelete, askTagDelete } from '$lib/views/shared/changes/graph/graph-menu';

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
        /** The repository's records (changes/owner-index.svelte.ts), null when it holds none. */
        records: OwnerIndex | null;
        /** Why the uncut change lists could not be read, or the empty string. */
        failure: string;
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
        records,
        failure
    }: Props = $props();

    const { commands, repositories, selectors } = useState();

    /** The changes as the groups show them, the new files placed by `git.untracked_changes`. */
    const shownGit = $derived(shownChanges(git, untrackedChanges(selectors.configMap())));

    /** Whether the Changes head offers Group by Owner: unlimited, and a record is held. */
    const ownable = $derived(!limited && records !== null);
    const owners = $derived(ownable && owner ? records : null);

    // The repository's commands are held while it is drawn, so the bar is drawn only for a
    // repository that has some.
    $effect(() => commands.watch(root));

    /** The repository's commands, null before the first answer. */
    const listed = $derived(commands.commands(root));

    let graphRows: KeyRow[] = $state([]);

    const keyRows = $derived(
        repositoryKeyRows(
            shownGit,
            collapsed,
            graphRows,
            { root, mode },
            owners === null
                ? undefined
                : ownerChangeRows(shownGit, 'changes', {
                      root,
                      mode,
                      folds: collapsedFolds(collapsed, root),
                      owners
                  })
        )
    );
    const shape = $derived(repoShape(root, git));
    const busy = $derived(repositories.busy(root));

    /** The selection of the change rows, kept in the view's instance state. */
    const picks = createChangePicks({
        rows: () => keyRows,
        picked: () => picked,
        onpicked: (ids: string[]) => onpicked(ids),
        openSide: (group: string, path: string) =>
            repositories.openChangeBeside(root, pathGroup(shownGit, group, path), path)
    });

    /** A key's toggle names a group by its row id; the view keeps it by the group's own id. */
    function toggled(id: string): void {
        ontoggle(id.startsWith('group:') ? id.slice('group:'.length) : id);
    }

    /** The one row a state with no repository to draw says in place of the sections. */
    function rowLabel(drawn: RepoShape, held: GitState): string {
        if (drawn === 'missing') return t('sessions.ch_nofolder');
        if (drawn === 'none') return t('sessions.ch_norepo');
        return t('sessions.ch_failed', held.error ?? '');
    }

    function abort(): void {
        const picking = git.sequence === 'cherry-picking';
        ask(
            picking ? t('repositories.abort_cherry_confirm') : t('repositories.abort_confirm'),
            picking ? t('repositories.abort_cherry_detail') : t('repositories.abort_detail'),
            () => {
                void repositories.abortMerge(root);
            }
        );
    }

    /** The line that says which operation is in progress, with how many files are in conflict. */
    function sequenceWords(held: GitState): string {
        const count = held.conflicted.length;
        if (held.sequence === 'merging') return plural('repositories.merging', count, count);
        if (held.sequence === 'cherry-picking') {
            return plural('repositories.cherry_picking', count, count);
        }
        return plural('repositories.rebasing', count, count);
    }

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

    function carryOn(): void {
        ask(t('repositories.continue_confirm'), t('repositories.continue_detail'), () => {
            void repositories.continueRebase(root);
        });
    }
</script>

{#snippet branchWords()}
    <span class="branch" data-repo-branch>{branchOf(git)}</span>
{/snippet}

<section class="repo" data-root={root}>
    <div class="head" title={root}>
        <TreeItem
            label={name}
            glyph="repositories"
            heading
            detail={git.detached || git.branch !== '' ? branchWords : undefined}
        />
    </div>
    {#if shape !== 'readable'}
        <!-- git's reason as the row's hover words, the attribute the Changes panel carries it on:
             ui/tree/TreeItem.svelte draws its own tooltip for a row that is pressed, and this row
             is text. -->
        <div data-repo={shape} title={git.error ?? undefined}>
            <TreeItem label={rowLabel(shape, git)} tone={shape === 'failed' ? 'error' : 'muted'} />
        </div>
    {:else}
        {#if listed !== null && (listed.commands.length > 0 || listed.findings.length > 0)}
            <div class="commands">
                <CommandBar repo={root} />
            </div>
        {/if}
        <div class="commit">
            <CommitBox {root} {git} {folder} />
        </div>
        {#if git.fetchFailure !== undefined}
            <!-- The line ssh or git wrote as the hover words, the attribute the failed read's row
                 carries git's reason on. -->
            <p class="fetch-failed" data-fetch-failure title={git.fetchFailure.line}>
                {fetchFailureWords(git.fetchFailure)}
            </p>
        {/if}
        {#if git.sequence !== ''}
            <div class="sequence" data-sequence={git.sequence}>
                <span class="said">
                    {sequenceWords(git)}
                </span>
                {#if git.sequence === 'rebasing' && git.conflicted.length === 0}
                    <ToolButton
                        label={t('repositories.continue')}
                        glyph="goto"
                        disabled={busy}
                        onclick={carryOn}
                    />
                {/if}
                <ToolButton
                    label={t('repositories.abort')}
                    glyph="cross"
                    disabled={busy}
                    onclick={abort}
                />
            </div>
        {/if}
        <TreeView
            label={t('views.repositories')}
            rows={keyRows}
            ontoggle={toggled}
            keymap={picks.keymap}
            onkey={picks.keyed}
        >
            {#snippet children(tree: TreeNav)}
                {@const nav = picks.keep(tree)}
                <Changes
                    {root}
                    {git}
                    shown={shownGit}
                    {nav}
                    {collapsed}
                    {ontoggle}
                    {ask}
                    {mode}
                    picked={picks.live}
                    onpress={picks.pressed}
                    {folder}
                    {ownable}
                    owner={owners !== null}
                    {onowner}
                    {owners}
                    {failure}
                />

                <Graph
                    {root}
                    {git}
                    {nav}
                    {...sectionOf(collapsed, ontoggle, 'graph')}
                    {commit}
                    onpick={oncommit}
                    onrows={(rows: KeyRow[]) => (graphRows = rows)}
                    {busy}
                    {onswitch}
                    ondeletetag={deleteTag}
                    {ask}
                    {mode}
                    {collapsed}
                    onfolder={ontoggle}
                />

                <Stashes {root} {git} {nav} {...sectionOf(collapsed, ontoggle, 'stashes')} {ask} />

                <Tags {root} {git} {nav} {...sectionOf(collapsed, ontoggle, 'tags')} {ask} />

                <Branches
                    {git}
                    {nav}
                    {busy}
                    {...sectionOf(collapsed, ontoggle, 'branches')}
                    {onswitch}
                    ondelete={deleteBranch}
                    {onbranch}
                    reveal={reveal === 'branches'}
                    {onrevealed}
                />

                <Worktrees
                    {root}
                    {git}
                    {nav}
                    {busy}
                    {...sectionOf(collapsed, ontoggle, 'worktrees')}
                    ondiff={repositories.openDiff}
                    {onremove}
                    {onmerge}
                    {onterminal}
                    {onagent}
                    oncreate={onworktree}
                />
            {/snippet}
        </TreeView>
    {/if}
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

    /* The message box and its button, 11px in from the left of the row and 12px from its right. */
    .commit {
        padding: 0 12px 0 11px;
    }

    /* The row of project commands, in line with the message box beneath it. */
    .commands {
        padding: 0 12px 0 11px;
        margin-bottom: 4px;
    }

    .sequence {
        display: flex;
        align-items: center;
        gap: 6px;
        color: var(--c-scm-conflict-txt);
        font-size: var(--fs-md);
    }

    .sequence .said {
        margin-right: auto;
    }

    /* The last failed fetch, in line with the message box above it, in the warning hue. */
    .fetch-failed {
        margin: 0;
        padding: 0 12px 0 11px;
        color: var(--c-amber-txt, var(--muted));
        font-size: var(--fs-md);
        overflow-wrap: anywhere;
    }
</style>
