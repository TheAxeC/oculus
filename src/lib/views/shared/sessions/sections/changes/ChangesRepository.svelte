<script lang="ts">
    // Layer 3, partial of ChangesSection.svelte beside it. The repository the session works in, as
    // the first group row of the Changes section, drawn by the Repositories view's own parts: its
    // row is the head that view draws for the repository it shows
    // (views/shared/changes/pane/RepoHead.svelte: the repositories glyph, the repository's name,
    // the branch muted after it, the path as hover words), a row of the section's tree that folds,
    // with no count, the count being on the section's head; a session with no workspace names it
    // with the words of `sessions.ch_repo`. At its right, at full strength, the switch between the
    // words of `sessions.ch_scope_session` and `sessions.ch_scope_all` (the tab's `scope`), which
    // says which changes the groups list (session-changes.svelte.ts).
    //
    // Under it while it is open, for a readable repository, the body the Repositories view draws
    // (views/shared/changes/pane/RepoBody.svelte) drawn into the section's tree: the row of
    // commands of the workspace, the commit box, the fetch-failed line and the line of a merge or a
    // rebase with Continue and Abort, then the change groups with no head of their own, then the
    // muted line counting the changes the filter hides (`sessions.ch_hidden`, drawn only when there
    // is one), then Graph, Stashes, Tags, Branches, Remotes and Worktrees, closed at first. The
    // change rows open their diffs as the session's, carry the mark of a file another live session
    // holds open (SharedMark.svelte) and end their tooltip with the agents that changed the file
    // (`sessions.ch_changed_by`), and under the session scope (`sessions.ch_scope_session`) the
    // commit box commits the listed paths alone and counts them while staged files are hidden.
    // Under the body, the line of a write in flight with Cancel and what the last write answered,
    // as two rows of the tree. For any other shape one row says why there is nothing to draw (no
    // workspace, no folder, no repository, a failed read, not read yet).
    //
    // The sections' writes ask in the section's own dialogs, the question and the form of Add
    // Remote (views/shared/writes/WriteDialogs.svelte), and press through
    // state/sources/repositories/repositories.svelte.ts, the store the Repositories view presses
    // through, by the questions that view asks (views/shared/changes/refs/branch-asks.ts and
    // views/shared/changes/pane/repo-asks.ts, a new worktree in the git state's `worktreesDir`), so
    // which repository has a write in flight and what the last write answered are the same in
    // both. While the tab is hidden the row of commands holds no folder's commands and the graph
    // reads nothing (views/shared/changes/graph/Graph.svelte waits on the same gate).

    import WriteDialogs from '$lib/views/shared/writes/WriteDialogs.svelte';
    import type { Ask } from '$lib/views/shared/writes/ask';
    import type { PromptRequest } from '$lib/ui/forms/prompt';
    import RepoBody from '$lib/views/shared/changes/pane/RepoBody.svelte';
    import RepoHead from '$lib/views/shared/changes/pane/RepoHead.svelte';
    import { repoAsks } from '$lib/views/shared/changes/pane/repo-asks';
    import { askNewBranch, askSwitch } from '$lib/views/shared/changes/refs/branch-asks';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import Segment from '$lib/ui/controls/segment/Segment.svelte';
    import TreeItem from '$lib/ui/tree/TreeItem.svelte';
    import type { KeyRow, TreeNav } from '$lib/ui/tree/tree-keys';
    import { plural, t } from '$lib/state/shared/words/text';
    import type { GroupFolds } from '$lib/state/sources/repositories/change-tree';
    import { repoShape, repositoryLabels } from '$lib/state/sources/repositories/repositories';
    import type { WorktreeStart } from '$lib/state/sources/repositories/repositories.svelte';
    import type { AgentId } from '$lib/state/sessions/agents.svelte';
    import type { GitEntry, GroupedSession } from '$lib/state/client/selectors.svelte';
    import { useShown, useState } from '$lib/state/client/use';
    import SharedMark from './SharedMark.svelte';
    import { REPOSITORY_ROW } from './changes-folds';
    import type { SessionChanges } from './session-changes.svelte';

    const {
        repositories,
        selectors: { gitFor, touchers }
    } = useState();

    type Props = {
        record: GroupedSession;
        /** The repository as the section lists it: its changes, counts and records. */
        changes: SessionChanges;
        /** Which changes the groups list, and the switch's press. */
        scope: 'session' | 'all';
        onscope: (scope: 'session' | 'all') => void;
        nav: TreeNav;
        /** Whether the repository's row is open. */
        open: boolean;
        ontoggle: () => void;
        /** Whether the change groups and the open commit's files are lists or folders. */
        mode: 'list' | 'tree';
        /** The ids the change groups and folders fold under, and which of them are folded. */
        folds: GroupFolds;
        /** Fold or unfold the change group or folder that folds under this id. */
        onfold: (id: string) => void;
        /** The ids of the six sections closed and of the open commit's folders folded. */
        collapsed: string[];
        /** Open or close the section or the open commit's folder of this id. */
        onsection: (id: string) => void;
        /** The commit of the graph whose files are open, empty for none, and the graph's pick. */
        commit: string;
        oncommit: (hash: string) => void;
        /** Handed the rows the graph draws, for the section's key rows. */
        onrows: (rows: KeyRow[]) => void;
        /** The ids of the change rows selected. */
        picked: readonly string[];
        /** A press on a change row: true when it only changed the selection. */
        onpress: (id: string, event: MouseEvent) => boolean;
    };

    let {
        record,
        changes,
        scope,
        onscope,
        nav,
        open,
        ontoggle,
        mode,
        folds,
        onfold,
        collapsed,
        onsection,
        commit,
        oncommit,
        onrows,
        picked,
        onpress
    }: Props = $props();

    const shown = useShown();

    const workspace = $derived(record.workspace);
    const repo = $derived(workspace === '' ? null : gitFor(workspace));
    const shape = $derived(repoShape(workspace, repo));
    /** The row's name: the repository's, or "The repository" for a session with no workspace. */
    const name = $derived(
        workspace === ''
            ? t('sessions.ch_repo')
            : (repositoryLabels([workspace], gitFor)[workspace] ?? workspace)
    );
    /** The switch's two settings, in the order drawn. */
    const scopes = $derived([
        { id: 'session', label: t('sessions.ch_scope_session') },
        { id: 'all', label: t('sessions.ch_scope_all') }
    ]);
    let asking: Ask | null = $state(null);
    let prompting: PromptRequest | null = $state(null);
    const busy = $derived(workspace !== '' && repositories.busy(workspace));
    const outcome = $derived(workspace === '' ? '' : repositories.outcome(workspace));

    /**
     * The repository the body draws, while the row is open and git has read it: one value that
     * stays whole while the body is drawn from it, so no part of the body reads a state gone null.
     */
    const drawn = $derived.by(() => {
        const listed = changes.listed;
        const groups = changes.shown;
        if (!open || shape !== 'readable' || listed === null || groups === null) return [];
        return [{ root: workspace, listed, groups, dir: listed.worktreesDir }];
    });

    function ask(message: string, detail: string, act: () => void, confirm?: string): void {
        asking = { message, detail, act, confirm };
    }

    /** The questions asked before a worktree write or a merge back. */
    const asks = repoAsks({ ask, repositories });

    function shared(path: string): string[] {
        if (path === '') return [];
        return touchers(`${workspace}/${path}`, record.id).map((session) => session.title);
    }

    /** The last line of a change row's tooltip: the agents that changed its file, or nothing. */
    function changedBy(entry: GitEntry): string {
        const names = changes.changedBy(entry.path);
        return names.length === 0 ? '' : t('sessions.ch_changed_by', names.join(', '));
    }

    /** The one row a repository with nothing to draw says, and whether it says a failure. */
    const said = $derived.by(() => {
        if (shape === 'unplaced') return { words: t('sessions.ch_noworkspace'), error: false };
        if (shape === 'missing') return { words: t('sessions.ch_nofolder'), error: false };
        if (shape === 'none') return { words: t('sessions.ch_norepo'), error: false };
        if (shape === 'failed') {
            return { words: t('sessions.ch_failed', repo?.error ?? ''), error: true };
        }
        return { words: t('sessions.ch_reading'), error: false };
    });
</script>

{#snippet switcher(reach: number)}
    <Segment
        items={scopes}
        value={scope}
        label={t('sessions.section_changes')}
        tabindex={reach}
        small
        onchange={(id: string) => onscope(id === 'all' ? 'all' : 'session')}
    />
{/snippet}

{#snippet mark(entry: GitEntry)}
    <SharedMark also={shared(entry.path)} />
{/snippet}

{#snippet hiddenLine()}
    {#if changes.hidden > 0}
        <li role="none" data-changes-hidden>
            <TreeItem
                label={plural('sessions.ch_hidden', changes.hidden, changes.hidden)}
                tone="muted"
                depth={2}
            />
        </li>
    {/if}
{/snippet}

<li role="none" data-repository>
    <RepoHead
        {name}
        git={repo}
        title={workspace === '' ? undefined : workspace}
        row={{ id: REPOSITORY_ROW, nav, level: 2, depth: 1, expanded: open, onclick: ontoggle }}
        actions={switcher}
    />
</li>
{#each drawn as one (one.root)}
    <RepoBody
        root={one.root}
        git={one.listed}
        shown={one.groups}
        {collapsed}
        ontoggle={onsection}
        {mode}
        {ask}
        commands={shown() ? one.root : ''}
        top={{ listed: changes.commitPaths, hidden: changes.hiddenStaged }}
        changes={{
            bare: { level: 3, depth: 2, folds, ontoggle: onfold },
            session: record.id,
            mark,
            note: changedBy,
            listed: changes.commitPaths !== undefined,
            owners: changes.owners
        }}
        sections={{
            level: 3,
            commit,
            oncommit,
            onswitch: (branch: string) => askSwitch(one.root, branch, { ask, repositories }),
            onbranch: (branch: string) => askNewBranch(one.root, branch, { ask, repositories }),
            onremove: (path: string, label: string) => asks.removeWorktree(one.root, path, label),
            onmerge: (branch: string, onto: string) => asks.mergeBack(one.root, branch, onto),
            onterminal: (path: string, label: string) =>
                void repositories.shellIn(one.root, path, label),
            onagent: (path: string, agent: AgentId) =>
                void repositories.agentIn(one.root, path, agent),
            oncreate: (branch: string, start: WorktreeStart) =>
                asks.createWorktree(one.root, one.dir, branch, start),
            remoteEdits: { name, prompt: (request: PromptRequest | null) => (prompting = request) }
        }}
        between={hiddenLine}
        tree={{ nav, picked, onpress, onrows }}
    />
    {#if busy}
        <li role="none" class="lines busy">
            <span class="none">{repositories.busyWords(workspace)}</span>
            {#if !repositories.suggesting(workspace)}
                <ToolButton
                    small
                    label={t('git.cancel')}
                    title={t('git.cancel_title')}
                    onclick={() => void repositories.cancel(workspace)}
                />
            {/if}
        </li>
    {/if}
    {#if outcome !== ''}
        <li role="none">
            <TreeItem label={outcome} depth={2} />
        </li>
    {/if}
{:else}
    {#if open}
        <!-- git's reason, whole, as the row's hover words. -->
        <li role="none" data-repo={shape}>
            <TreeItem
                label={said.words}
                tone={said.error ? 'error' : 'muted'}
                depth={2}
                title={shape === 'missing' || shape === 'none'
                    ? (repo?.error ?? undefined)
                    : undefined}
            />
        </li>
    {/if}
{/each}
<li role="none">
    <WriteDialogs
        {asking}
        {prompting}
        onask={() => (asking = null)}
        onprompt={() => (prompting = null)}
    />
</li>

<style>
    /* The line of a write in flight stands where a row's words under the repository's row start:
       past two indent guides and the arrow's box. */
    .lines {
        --inset: calc(
            2 * (var(--tree-indent) * var(--text-scale, 1) + 2 * var(--tree-guide-gap)) +
                var(--icon-box) * var(--text-scale, 1) + 6px
        );
        display: flex;
        min-width: 0;
        padding: 4px 8px 6px var(--inset);
    }
    .busy {
        align-items: center;
        gap: 8px;
    }
    .none {
        color: var(--muted-txt, var(--muted));
        font-size: var(--fs-sm);
    }
</style>
