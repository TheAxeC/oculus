<script lang="ts">
    // Layer 3, shared view part of views/sources/repositories/repo/Repo.svelte,
    // views/boards/deposits/DepositRepo.svelte and the Session view's Changes section
    // (views/shared/sessions/sections/changes/ChangesRepository.svelte). Everything of a repository
    // pane under its header and over its message line. A state with no repository to draw says so
    // as one row in the explorer's row style in place of the sections: git's reason in the error
    // hue for a repository whose read failed, and the muted sentence for a folder that is not there
    // and for one that is no repository, each the sentence the Changes panel draws, from the one
    // catalog key. A readable repository draws the rows over the sections (RepoTop.svelte beside
    // it), the row of commands there being drawn for the folder the caller names (`commands`) as
    // soon as its list answered, in every pane by this one rule: with its commands, its findings or
    // none (Add Command... alone), or "Server not reachable" for a read that got no answer, the
    // pane holding the folder's commands while it is drawn; then Changes (Changes.svelte), what the
    // caller draws between them (`between`), the sections after it (RepoSections.svelte) and what
    // the caller adds after them (`tail`) as one tree (ui/tree/TreeView.svelte), one stop of the
    // focus order moved along with the arrow keys over the rows the caller lists (`rows`, handed
    // the rows the graph draws), the change rows selected with Cmd and Shift
    // (views/shared/changes/groups/change-picks.svelte.ts) and Cmd+Enter opening a change beside
    // the pane, a new file's row the file itself. `git`, `shown` and what `rows` reads are one
    // state that is never null while the body is mounted: every caller draws the body in a keyed
    // `{#each}` over that one state, whose item keeps its value through the body's teardown, where
    // the tree reads its rows once more.
    //
    // A session's Changes section draws the body into the tree it already holds (`tree`), under its
    // repository's row: the rows over the sections and the sections themselves each in a row of
    // that tree set in under the repository's row, the change groups with no head of their own
    // (Changes.svelte `bare`), the line of the files the filter hides between them, and the rows
    // the graph draws handed to the section (`tree.onrows`), which lists the key rows, keeps the
    // selection and fold state and answers Cmd+Enter itself. It draws the body only for a readable
    // repository and says each other state itself.

    import type { ComponentProps, Snippet } from 'svelte';
    import TreeItem from '$lib/ui/tree/TreeItem.svelte';
    import TreeView from '$lib/ui/tree/TreeView.svelte';
    import type { KeyRow, TreeNav } from '$lib/ui/tree/tree-keys';
    import { createChangePicks } from '$lib/views/shared/changes/groups/change-picks.svelte';
    import { repoShape, type RepoShape } from '$lib/state/sources/repositories/repositories';
    import { pathGroup } from '$lib/state/sources/repositories/changes/untracked';
    import type { GitState } from '$lib/state/client/selectors.svelte';
    import { t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';
    import Changes from './Changes.svelte';
    import RepoSections from './RepoSections.svelte';
    import RepoTop from './RepoTop.svelte';

    /** The props of a part the pane hands on, less those this part gives it itself. */
    type Own = 'root' | 'git' | 'nav' | 'collapsed' | 'ontoggle' | 'mode' | 'ask';

    /** The tree a caller holds that the body draws into, and what the body hands it. */
    type InTree = {
        nav: TreeNav;
        /** The ids of the change rows selected in the caller's tree. */
        picked: readonly string[];
        /** A press on a change row: true when it only changed the selection. */
        onpress: (id: string, event: MouseEvent) => boolean;
        /** Handed the rows the graph draws, in order, for the caller's key rows. */
        onrows: (rows: KeyRow[]) => void;
    };

    type Props = {
        root: string;
        git: GitState;
        /** `git` as the groups show it, the new files placed by `git.untracked_changes`. */
        shown: GitState;
        /** The accessible name of the tree; unused when drawn into the caller's tree. */
        label?: string;
        /** The key rows of the tree, handed the rows the graph draws; unused in the caller's. */
        rows?: (graph: KeyRow[]) => KeyRow[];
        /** The section, group and folder ids the reader closed. */
        collapsed: string[];
        ontoggle: (id: string) => void;
        /** Whether the change groups and the open commit's files are lists or folders. */
        mode: 'list' | 'tree';
        ask: (message: string, detail: string, act: () => void, confirm?: string) => void;
        /** The ids of the change rows the reader selected, kept in the view's instance state. */
        picked?: string[];
        /** The selection changed to these rows. */
        onpicked?: (ids: string[]) => void;
        /** The folder whose project commands the row of commands draws; empty for none. */
        commands: string;
        /** What the rows over the sections take besides the repository and the commands. */
        top: Omit<ComponentProps<typeof RepoTop>, 'root' | 'git' | 'ask' | 'bar'>;
        /** What Changes takes besides what this part gives it. */
        changes: Omit<ComponentProps<typeof Changes>, Own | 'shown' | 'picked' | 'onpress'>;
        /** What the sections after Changes take besides what this part gives them. */
        sections: Omit<ComponentProps<typeof RepoSections>, Own | 'onrows'>;
        /** The row the tree is asked to scroll to and focus once it is among the rows. */
        focus?: { id: string; seq: number } | null;
        /** What the caller draws in the tree after the sections. */
        tail?: Snippet<[TreeNav]>;
        /** What the caller draws in the tree between Changes and the sections. */
        between?: Snippet;
        /** The caller's tree the body draws into, in place of a tree of its own. */
        tree?: InTree;
    };

    let {
        root,
        git,
        shown,
        label = '',
        rows = () => [],
        collapsed,
        ontoggle,
        mode,
        ask,
        picked = [],
        onpicked,
        commands,
        top,
        changes,
        sections,
        focus = null,
        tail,
        between,
        tree
    }: Props = $props();

    const { commands: commandStore, repositories } = useState();

    // The folder's commands are held while the pane is drawn, so the row is drawn only once the
    // folder's list answered.
    $effect(() => (commands === '' ? undefined : commandStore.watch(commands)));

    /** The folder's commands, null before the first answer or with no folder. */
    const listed = $derived(commands === '' ? null : commandStore.commands(commands));

    /** The folder the row of commands draws: any folder whose list answered. */
    const bar = $derived(listed === null ? '' : commands);

    let graphRows: KeyRow[] = $state([]);
    const keyRows = $derived(rows(graphRows));
    const shape = $derived(repoShape(root, git));

    /** The selection of the change rows, kept in the view's instance state. */
    const picks = createChangePicks({
        rows: () => keyRows,
        picked: () => picked,
        onpicked: (ids: string[]) => onpicked?.(ids),
        openSide: (group: string, path: string) =>
            repositories.openChangeBeside(root, pathGroup(shown, group, path), path)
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
</script>

{#if tree !== undefined}
    {#if shape === 'readable'}
        <li role="none" class="inset top">
            <RepoTop {root} {git} {ask} {bar} {...top} />
        </li>
        <Changes
            {root}
            {git}
            {shown}
            nav={tree.nav}
            {collapsed}
            {ontoggle}
            {ask}
            {mode}
            picked={tree.picked}
            onpress={tree.onpress}
            {...changes}
        />
        {@render between?.()}
        <li role="none" class="inset">
            <RepoSections
                {root}
                {git}
                nav={tree.nav}
                {collapsed}
                {ontoggle}
                {mode}
                {ask}
                onrows={tree.onrows}
                {...sections}
            />
        </li>
    {/if}
{:else if shape !== 'readable'}
    <!-- git's reason as the row's hover words, the attribute the Changes panel carries it on:
         ui/tree/TreeItem.svelte draws its own tooltip for a row that is pressed, and this row
         is text. -->
    <div data-repo={shape} title={git.error ?? undefined}>
        <TreeItem label={rowLabel(shape, git)} tone={shape === 'failed' ? 'error' : 'muted'} />
    </div>
{:else}
    <RepoTop {root} {git} {ask} {bar} {...top} />
    <TreeView
        {label}
        rows={keyRows}
        ontoggle={toggled}
        reveal={focus}
        keymap={picks.keymap}
        onkey={picks.keyed}
    >
        {#snippet children(tree: TreeNav)}
            {@const nav = picks.keep(tree)}
            <Changes
                {root}
                {git}
                {shown}
                {nav}
                {collapsed}
                {ontoggle}
                {ask}
                {mode}
                picked={picks.live}
                onpress={picks.pressed}
                {...changes}
            />

            {@render between?.()}

            <RepoSections
                {root}
                {git}
                {nav}
                {collapsed}
                {ontoggle}
                {mode}
                {ask}
                onrows={(listed: KeyRow[]) => (graphRows = listed)}
                {...sections}
            />

            {@render tail?.(nav)}
        {/snippet}
    </TreeView>
{/if}

<style>
    /* The rows over the sections and the sections themselves, drawn in a caller's tree under its
       repository's row, stand where the rows one step under that row start: past two indent
       guides. The rows over the sections keep the pane's gap between them. */
    .inset {
        display: flex;
        flex-direction: column;
        min-width: 0;
        padding-left: calc(
            2 * (var(--tree-indent) * var(--text-scale, 1) + 2 * var(--tree-guide-gap))
        );
    }

    .top {
        gap: 6px;
        padding-top: 4px;
        padding-bottom: 6px;
    }
</style>
