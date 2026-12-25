<script lang="ts">
    // Layer 3, partial of Deposits.svelte. The one deposit the view shows, laid out as the
    // Repositories view lays out its chosen repository
    // (views/sources/repositories/repo/Repo.svelte), over the deposit's state
    // (state/system/deposit.svelte.ts `depositGit`): the mirror's state on the `mirrors` channel
    // with the files of its Changes, where the code folder's tree differs from the mirror's index.
    // Under a header row with a 1 px line above it, the repositories glyph, the project's name, its
    // short name else its title, the full title as the header's hover words where the name is
    // another, and, whenever a branch is known, the branch as the row's Branch control draws it, or
    // HEAD's first 8 characters on a detached HEAD (views/shared/changes/branch-words.ts), the
    // parts the Repositories pane draws (views/shared/changes/pane/RepoBody.svelte): the rows over
    // the sections (RepoTop.svelte there), the row of the project's commands
    // (views/shared/sessions/CommandBar.svelte) over the project folder, the folder that holds the
    // manifest, so its commands file is never one of the files a deposit ships: the commands of
    // that folder's own `.oculus/commands.yml`, also for a project inside the hub's repository,
    // drawn, by the one rule RepoBody.svelte draws it by in both panes, once the folder's list
    // answered, with its commands, its findings or Add Command... alone for a folder with none, and
    // "Server not reachable" in place of the mark of files not read when the read got no answer;
    // then the commit box, the line saying the last fetch failed and the line of a merge, a rebase
    // or a cherry pick in progress with Abort and, for a rebase, Continue; then Changes
    // (Changes.svelte), Graph, Stashes, Tags, Branches, Remotes and Worktrees (RepoSections.svelte)
    // and Zenodo (DepositZenodo.svelte, the part this pane adds) as one tree, moved over with the
    // keys of the Repositories tree, the change rows selected with Cmd and Shift as there. Remotes
    // offers neither Add Remote nor Remove Remote (no `remoteEdits`), since the remote of a
    // deposit is set by Add Remote... of its row's menu. A write in flight with its Cancel and what
    // the last write answered are said on the message line over the foot of the pane
    // (RepoMessage.svelte).
    //
    // Changes lists the deposit's groups: Staged is the mirror's index against its HEAD, Changed
    // and Untracked the files where the code folder's tree differs from the index, a file only the
    // code folder holds being untracked. A failed read of those files is said on one row under its
    // head in the error hue, and a code folder that is not on disk on one row in the muted hue;
    // while the read runs the head draws no such row, as the Repositories Changes draws none.
    //
    // Every write of these parts goes through the Source Control store the view hands its subtree,
    // in which it routes the mirror's root as the deposit (`depositRoute`): the commit box's
    // Commit, its list, Sync Changes and Publish Branch, the Graph head's Push and Publish Branch,
    // and the change groups' writes go through the deposit route, Take into Code Folder standing
    // where Discard stands. Every button of the commit box is held with the reason as its hover
    // words while the files of Changes are not read yet, their read failed or the code folder is
    // not on disk (`held`). Cherry Pick and the merge back of a worktree stay drawn disabled with
    // `deposits.mirror_commit` as their hover words, since the git route makes those commits on no
    // mirror (server/git/deposit/mirror-root.ts). The Graph marks the commit the project's
    // `reproduced.commit` names, and its commit menu offers Set as Reproduced Commit
    // (`onreproduce`) while no write runs on the deposit.
    //
    // A state with no repository to draw says so as one row in place of the sections, in the words
    // the Repositories pane says it in (RepoBody.svelte). A deposit with no mirror says so under
    // its header; its row of the list carries Create Deposit.
    import TreeItem from '$lib/ui/tree/TreeItem.svelte';
    import Empty from '$lib/ui/frame/Empty.svelte';
    import type { KeyRow, TreeNav } from '$lib/ui/tree/tree-keys';
    import { askNewBranch, askSwitch } from '$lib/views/shared/changes/refs/branch-asks';
    import RepoBody from '$lib/views/shared/changes/pane/RepoBody.svelte';
    import RepoMessage from '$lib/views/shared/changes/pane/RepoMessage.svelte';
    import { branchOf } from '$lib/views/shared/changes/branch-words';
    import DepositZenodo from './DepositZenodo.svelte';
    import { depositHover, depositName } from './deposit-names';
    import { ZENODO_ID, depositKeyRows } from './deposit-rows';
    import { plannedPath } from '$lib/state/sources/repositories/worktrees';
    import type { GitGraphCommit } from '$lib/state/sources/repositories/repositories';
    import {
        shownChanges,
        untrackedChanges
    } from '$lib/state/sources/repositories/changes/untracked';
    import type { WorktreeStart } from '$lib/state/sources/repositories/repositories.svelte';
    import type { AgentId } from '$lib/state/sessions/agents.svelte';
    import type { GitState } from '$lib/state/client/selectors.svelte';
    import {
        depositGit,
        type DepositMode,
        type DepositRow
    } from '$lib/state/system/deposit.svelte';
    import { t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';

    type Props = {
        row: DepositRow;
        /** The project folder, holding the manifest and the commands file; empty when unknown. */
        folder: string;
        /** The section and folder ids the reader closed. */
        collapsed: string[];
        /** The commit of the graph whose files are open. */
        commit: string;
        /** How Changes draws its files. */
        mode: DepositMode;
        ontoggle: (id: string) => void;
        oncommit: (hash: string) => void;
        /** `branches` while the Branch control of the row asked for that section to open. */
        reveal: '' | 'branches';
        /** The request in `reveal` was answered. */
        onrevealed: () => void;
        ask: (message: string, detail: string, act: () => void, confirm?: string) => void;
        /** The ids of the change rows the reader selected, kept in the view's instance state. */
        picked: string[];
        /** The selection changed to these rows. */
        onpicked: (ids: string[]) => void;
        /** Set as Reproduced Commit on a commit of the Graph. */
        onreproduce: (commit: GitGraphCommit) => void;
    };

    let {
        row,
        folder,
        collapsed,
        commit,
        mode,
        ontoggle,
        oncommit,
        reveal,
        onrevealed,
        ask,
        picked,
        onpicked,
        onreproduce
    }: Props = $props();

    const {
        deposit: { mirror, changes },
        repositories,
        selectors: { configMap, mirrorFor, projectOf }
    } = useState();

    const root = $derived(row.mirror);
    const held = $derived(mirror(row.id));
    const asked = $derived(changes(row.id));
    const read = $derived(row.made ? mirrorFor(root) : null);
    /** The deposit's state: the mirror's, its Changes the files of the code folder's. */
    const git = $derived(read === null ? null : depositGit(read, asked.value?.code ?? null));
    const shownGit = $derived(
        git === null ? null : shownChanges(git, untrackedChanges(configMap()))
    );
    /**
     * The state the body is drawn from, as one item: none while the mirror is not made or its
     * state is not read. The body is drawn in a keyed `{#each}` over it, whose item keeps the value
     * it was last drawn with: the tree's machine reads its rows as it exits (zag's `onDestroy`), a
     * read in a teardown runs a changed derived again (svelte/src/internal/client/runtime.js
     * `get`), and only a value Svelte itself wrote in that update reads as it was, so a `{@const}`
     * over a state derived from `row`, which comes from the query cache, would hand the rows
     * function the state gone null; the item's value never goes null while the body is mounted.
     */
    const drawn = $derived(
        !row.made || git === null || shownGit === null ? [] : [{ root, git, shown: shownGit }]
    );
    const project = $derived(projectOf(row.id));
    const name = $derived(depositName(row));
    const reproduced = $derived(project?.reproduced?.commit ?? '');
    /** Whether the mirror's `HEAD`, the history the Graph reads, reaches the reproduced commit. */
    const reproducedHeld = $derived(held.value?.reproduced === true);
    const busy = $derived(repositories.busy(root));

    /** That the code folder is not on disk, once its read said so; else the empty string. */
    const missing = $derived(asked.value?.folder === false ? t('deposits.no_code') : '');
    /** Why the files of Changes are not listed now, which holds the commit box; else empty. */
    const waiting = $derived.by((): string => {
        if (asked.error !== '') return asked.error;
        if (asked.value === null) return t('deposits.changes_loading');
        return missing;
    });

    /** The row the tree is asked to scroll to and focus once it is among the rows (TreeView). */
    let revealing: { id: string; seq: number } | null = $state(null);

    /** The commit of the graph the deposit marks, while the project names one. */
    const marked = $derived(
        reproduced === ''
            ? undefined
            : {
                  commit: reproduced,
                  word: t('deposits.reproduced'),
                  title: t('deposits.reproduced_title'),
                  glyph: 'reproduced',
                  held: reproducedHeld
              }
    );

    function createWorktree(state: GitState, branch: string, start: WorktreeStart): void {
        const agent = start === 'claude' ? t('sessions.kind_claude') : t('sessions.kind_codex');
        const path = plannedPath(root, branch, state.worktreesDir);
        ask(
            t('repositories.worktree_new_confirm', branch),
            start === 'shell'
                ? t('repositories.worktree_new_detail', path)
                : t('repositories.worktree_new_agent_detail', path, agent),
            () => {
                void repositories.createWorktree(root, branch, state.worktreesDir, start);
            }
        );
    }

    function removeWorktree(path: string, label: string): void {
        ask(t('repositories.remove_confirm', label), t('repositories.remove_detail'), () => {
            void repositories.removeWorktree(root, path);
        });
    }
</script>

{#snippet branchWords()}
    {#if git !== null}
        <span class="branch" data-repo-branch>{branchOf(git)}</span>
    {/if}
{/snippet}

<section class="repo" data-deposit={row.id} data-root={root}>
    <div class="head" title={depositHover(row) || undefined}>
        <TreeItem
            label={name}
            glyph="repositories"
            heading
            detail={git !== null && (git.detached || git.branch !== '') ? branchWords : undefined}
        />
    </div>
    {#each drawn as one (one.root)}
        <RepoBody
            {root}
            git={one.git}
            shown={one.shown}
            label={t('views.deposits')}
            rows={(graph: KeyRow[]) => depositKeyRows(one.shown, collapsed, graph, { root, mode })}
            {collapsed}
            {ontoggle}
            {mode}
            {ask}
            {picked}
            {onpicked}
            commands={folder}
            top={{ held: waiting }}
            changes={{ failure: asked.error, missing }}
            sections={{
                commit,
                oncommit,
                onswitch: (branch: string) => askSwitch(root, branch, { ask, repositories }),
                onbranch: (branch: string) => askNewBranch(root, branch, { ask, repositories }),
                reveal,
                onrevealed,
                onremove: removeWorktree,
                onmerge: () => undefined,
                onterminal: (path: string, label: string) =>
                    void repositories.shellIn(root, path, label),
                onagent: (path: string, agent: AgentId) =>
                    void repositories.agentIn(root, path, agent),
                oncreate: (branch: string, start: WorktreeStart) =>
                    createWorktree(one.git, branch, start),
                refused: t('deposits.mirror_commit'),
                marked,
                onreproduce,
                onreveal: (id: string) => (revealing = { id, seq: (revealing?.seq ?? 0) + 1 })
            }}
            focus={revealing}
        >
            {#snippet tail(nav: TreeNav)}
                <DepositZenodo
                    id={row.id}
                    {name}
                    code={project?.codeAvailability}
                    ready={held.zenodo}
                    {busy}
                    {nav}
                    open={!collapsed.includes(ZENODO_ID)}
                    ontoggle={() => ontoggle(ZENODO_ID)}
                    {ask}
                    onpress={(action: 'zenodoReview' | 'zenodoPublish') =>
                        void repositories.write(root, action, {}, true)}
                />
            {/snippet}
        </RepoBody>
    {:else}
        <Empty message={row.made ? t('deposits.loading') : t('deposits.no_mirror', name)} />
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

    /* The header of the one deposit, drawn as the Repositories view draws its chosen
       repository's: a 1 px line above it and its name at the large text size in its own case at
       weight 600. */
    .head {
        padding-top: 6px;
        border-top: 1px solid var(--line);
        --tree-heading-size: var(--fs-lg);
        --tree-heading-weight: 600;
        --tree-heading-case: none;
    }
</style>
