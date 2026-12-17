<script lang="ts">
    // Layer 3, shared view partial. A repository's change groups as rows of an explorer tree, the
    // part the Changes section of the Repositories and Deposits views
    // (views/shared/changes/pane/Changes.svelte) and a session's Changes section both draw: Merge
    // Changes while anything is unmerged, then the staged, changed and untracked groups, each a row
    // that opens and closes with its count as a badge at the right edge, and under each one
    // explorer row per path. The caller gives the level and the indent of the group rows, and their
    // rows stand one step further in, in list and tree mode, as VS Code draws a repository's groups
    // under it. An empty merge, staged or untracked group is not drawn, and an empty changed group
    // keeps its row with no rows under it.
    //
    // A group's row carries what acts on the whole group, as VS Code's do: Open Changes (the diff
    // pane over every path of the group; the untracked group has none), Unstage All on the staged
    // group, Discard All Changes and Stage All Changes on the changed group, and Discard All
    // Untracked Changes and Stage All Untracked on the untracked one. A discard of the whole group
    // asks first, naming how many paths it throws away.
    //
    // In list mode a group's rows are its files, each with its folder after its name. In tree mode
    // the staged, changed and untracked groups fall into folder rows
    // (state/sources/repositories/change-tree.ts) that open and close; the merge group stays a
    // list. Which groups and folders are folded is the caller's (`folds`), so the Repositories view
    // keeps them in its closed list and a session's section in its tab's folds; a folder that
    // closes with the focus inside it takes the focus. A file row is ChangeRow.svelte and a folder
    // row FolderRow.svelte, both beside it.
    //
    // A group's paths have no cap, so each group draws them through
    // ui/tree/list/VirtualRows.svelte, which draws only the rows in view of the pane and holds the
    // height of the rest; a key moving to a row not drawn has it scrolled in first, and the
    // type-ahead reads every row's name.
    //
    // A press with Cmd (Ctrl off macOS) held adds the row to a selection or takes it out, a press
    // with Shift held selects the rows from the last one pressed (change-picks.svelte.ts), and the
    // Stage, Unstage and Discard controls of a selected row, and the same writes and Add to
    // .gitignore picked from its right-click menu, act on every selected row of its group.
    //
    // A group's row opens a right-click menu of what its controls do (change-menu.ts), with Reveal
    // in Explorer View on a file row; the merge group keeps its own controls and has none.
    //
    // Discarding in the untracked group moves the paths to the Trash: its row carries Discard All
    // Untracked Changes beside Stage All, behind the question VS Code asks, naming the count. When
    // the list was cut at 200 entries (GitState.held holds what git reported), the group that was
    // shortened says so in one muted row under its own, one step in. A linked worktree's rows offer
    // Compare with Workspace. A session's rows open their diff as that session's (`session`), carry
    // the caller's mark beside the path (`mark`) and end their tooltip with the caller's note of
    // the file (`note`, the agents that changed it).
    //
    // `git` is the state as git split it; the groups draw it as `git.untracked_changes` says
    // (state/sources/repositories/changes/untracked.ts `shownChanges`): under mixed the new files
    // are rows of Changes, its count counting them, and there is no untracked group; under hidden
    // they are in no group. A row, a folder row and a kind or record row act on each path by what
    // git holds it as, and the heads' Stage All and Discard All send one write per kind, read from
    // the split (change-menu.ts `stageHead`, `discardHead`); Discard All reads the lists uncut
    // first when the channel cut the untracked one.
    //
    // The Repositories view hands `folder`, which a session's section leaves out: the folder of the
    // repository a tab limited to it lists the changes of (`git` then holds those alone). The group
    // heads' Stage All, Stage All Untracked, Unstage All and Discard All then write the paths the
    // groups list, through the store's listed writes, Discard All Untracked trashes them, the
    // questions count them, and a group the channel cut and the tab has not yet read uncut draws no
    // count. Open Changes of the Repositories view names the folder to the pane, which reads the
    // group uncut where the channel cut it; a session's opens the paths its group lists
    // (change-menu.ts `groupSubject`). A session's section under the `session` scope hands `listed`
    // (`git` then holds the session's changes alone): the group heads write the paths the groups
    // list one by one, through the store's path writes, wait while a group is cut, and Open
    // Changes names those paths to the pane. `owners`, which both hand, is the repository's records
    // while Group by Owner is on: the staged, changed and untracked groups then draw their rows
    // under a row per kind of record and under it a row per project or entry, and directly under a
    // kind, with no record row, its loose files: under the repository's own kind the paths no
    // record holds, and under a collection's kind its data file or a feed's file. The rows are laid
    // out by state/sources/repositories/changes/owner-rows.ts, and the kind and record rows are
    // drawn by FolderRow.svelte with their count and their controls over their paths. A kind, a
    // record or a folder that closes with the focus on a row it hides takes the focus.
    //
    // The Deposits view draws the groups of a deposit's mirror, whose root it routes
    // (state/sources/repositories/repositories.svelte.ts `route`): there Take All into Code Folder
    // stands where Discard All and Discard All Untracked Changes stand, behind the question naming
    // what happens to each file (change-menu.ts `askTake`), and Open Changes opens the deposit's
    // diff over the files the group draws.

    import type { Snippet } from 'svelte';
    import type { Attachment } from 'svelte/attachments';
    import TreeItem from '$lib/ui/tree/TreeItem.svelte';
    import VirtualRows from '$lib/ui/tree/list/VirtualRows.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import ContextMenu from '$lib/ui/menu/ContextMenu.svelte';
    import type { TreeNav } from '$lib/ui/tree/tree-keys';
    import ChangeRow from './ChangeRow.svelte';
    import FolderRow from './FolderRow.svelte';
    import { changeGroups, type GroupFolds } from '$lib/state/sources/repositories/change-tree';
    import { groupRows, rowsUnder } from '$lib/state/sources/repositories/changes/owner-rows';
    import type { OwnerIndex } from '$lib/state/sources/repositories/changes/owners';
    import {
        entryPaths,
        readUncut,
        type ChangeLists
    } from '$lib/state/sources/repositories/changes/limited';
    import {
        shownChanges,
        untrackedChanges
    } from '$lib/state/sources/repositories/changes/untracked';
    import { cutGroups } from '$lib/state/sources/repositories/repositories';
    import type { GitEntry, GitState } from '$lib/state/client/selectors.svelte';
    import { t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';
    import {
        GROUP_DISCARD_ALL,
        GROUP_DISCARD_UNTRACKED,
        GROUP_STAGE_ALL,
        GROUP_STAGE_UNTRACKED,
        GROUP_UNSTAGE_ALL,
        askTake,
        discardHead,
        groupMenu,
        groupSubject,
        hasMenu,
        stageHead,
        type HeadTarget,
        type MenuGroupId
    } from './change-menu';

    type Props = {
        root: string;
        git: GitState;
        nav: TreeNav;
        /** The tree level of a group's row; its rows stand one level further in. */
        level: number;
        /** The indent guides a group's row draws; its rows draw one more. */
        depth: number;
        /** Whether the groups list their files or draw them as folders. */
        mode: 'list' | 'tree';
        /** The ids the groups and folders fold under, and which of them are folded. */
        folds: GroupFolds;
        /** Fold or unfold the group or folder that folds under this id. */
        ontoggle: (id: string) => void;
        /** Ask before a write that loses work, in the view's own dialog. */
        ask: (message: string, detail: string, act: () => void, confirm?: string) => void;
        /** The ids of the rows the reader selected, which the rows' controls act on together. */
        picked: readonly string[];
        /** A press on a row: true when it only changed the selection, so the row does not open. */
        onpress: (id: string, event: MouseEvent) => boolean;
        /** The session whose rows these are, whose diffs they open as its own. */
        session?: string;
        /** Drawn beside a row's path: the caller's mark of the file. */
        mark?: Snippet<[GitEntry]>;
        /** The last line of a row's tooltip: the caller's note of the file, empty for none. */
        note?: (entry: GitEntry) => string;
        /** The folder of the repository a limited tab lists; empty for the whole repository. */
        folder?: string;
        /**
         * Whether `git` holds chosen paths of the repository with no folder over them, a Session
         * tab's under the `session` scope, so the group heads write those paths alone.
         */
        listed?: boolean;
        /** The repository's records while Group by Owner is on, else null. */
        owners?: OwnerIndex | null;
    };

    let {
        root,
        git,
        nav,
        level,
        depth,
        mode,
        folds,
        ontoggle,
        ask,
        picked,
        onpress,
        session,
        mark,
        note,
        folder = '',
        listed = false,
        owners = null
    }: Props = $props();

    /** Whether the groups list a part of the repository: a folder's changes, or chosen paths. */
    const part = $derived(folder !== '' || listed);

    const { repositories, selectors } = useState();

    /** Where the groups list the files git does not track, by `git.untracked_changes`. */
    const how = $derived(untrackedChanges(selectors.configMap()));
    /** The state the groups draw, the new files joined to Changes or hidden by the setting. */
    const shownGit = $derived(shownChanges(git, how));
    const groups = $derived(changeGroups(shownGit));
    const busy = $derived(repositories.busy(root));
    /**
     * Whether Discard is Take into Code Folder here, on a deposit's mirror the Deposits view routes
     * (the store's `takes`).
     */
    const takes = $derived(repositories.takes(root));
    /** The words of a head's Discard All of `group`, or its Take All on a deposit's mirror. */
    function discardAllWords(group: 'changed' | 'untracked'): string {
        if (takes) return t('deposits.take_all');
        return group === 'changed' ? t('git.discard_all') : t('git.discard_all_untracked');
    }
    /** The groups whose list git cut at 200 entries. */
    const cut = $derived(cutGroups(shownGit));
    /**
     * Whether a group's head writes wait: while a write runs on the repository, and in a limited
     * tab while the group is cut, since the paths it lists are not yet all of the part's.
     */
    function stuck(group: string): boolean {
        return busy || (part && cut.includes(group));
    }
    /** Whether the repository is a linked worktree, whose rows compare with the main one. */
    const linked = $derived(git.worktrees.some((one) => one.path === root && !one.main));

    /** The words one change group is headed with. */
    function labelOf(id: string): string {
        if (id === 'merge') return t('repositories.merge_changes');
        if (id === 'staged') return t('sessions.ch_staged');
        if (id === 'changed') return t('sessions.ch_changed');
        return t('sessions.ch_untracked');
    }

    /**
     * The rows each group draws: its files, or in tree mode its folders and files that show, under
     * the rows of their kinds and records while Group by Owner is on.
     */
    const shown = $derived(
        groups.map((group) => {
            const rows = groupRows(group.id, group.entries, { root, mode, folds, owners });
            const at = new Map(rows.map((row, index) => [row.id, index]));
            return { ...group, rows, at };
        })
    );

    /**
     * Open or close a folder, a kind or a record row; one closing over the row that holds the
     * focus takes it.
     */
    function rowToggled(group: (typeof shown)[number], at: number): void {
        const one = group.rows[at];
        ontoggle(one.fold);
        const hidden = rowsUnder(group.rows, at);
        if (one.open && nav.kept().some((held) => hidden.includes(held))) nav.focus(one.id);
    }

    /** What a group head's Stage All or Discard All acts on, from the state as git split it. */
    function headOf(group: 'changed' | 'untracked'): HeadTarget {
        return { root, folder, git, group, untracked: how, listed };
    }

    /** Stage every path a group lists: all of the group, or in a limited tab the listed ones. */
    function stageAll(group: 'changed' | 'untracked'): void {
        void stageHead(headOf(group), {
            stageAll: repositories.stageAll,
            stageListed: repositories.stageListed,
            stageNamed: repositories.stagePaths
        });
    }

    /** Whether the section was closed, after which a read in flight asks and says nothing. */
    let closed = false;
    $effect(() => () => {
        closed = true;
    });

    /**
     * The repository's change lists read uncut under `under` (limited.ts `readUncut`), with the
     * repository marked busy while the read runs; the sentence of a failed read; or null when
     * another action holds the repository, a Cancel ended the read, or the section closed during
     * it.
     */
    async function uncutFor(at: string, under: string): Promise<ChangeLists | string | null> {
        const read = await repositories.holding(at, (signal) =>
            readUncut((url) => fetch(url, { signal }), at, under)
        );
        if (read === null || closed) return null;
        return read.lists ?? read.failure;
    }

    /**
     * Ask before throwing away what a group lists: Changes' changes, or its new files' Trash; on a
     * deposit's mirror, Take into Code Folder over the files the group draws.
     */
    function discardGroup(group: 'changed' | 'untracked'): void {
        if (takes) {
            const entries = groups.find((one) => one.id === group)?.entries ?? [];
            const paths = entries.map((entry) => entry.path);
            askTake(root, paths, entries, { ask, take: repositories.discardPaths });
            return;
        }
        void discardHead(
            headOf(group),
            {
                ask,
                discardAll: repositories.discardAll,
                discardListed: repositories.discardListed,
                discardPaths: repositories.discardPaths,
                trash: repositories.trashUntracked,
                uncut: uncutFor,
                fail: (sentence: string) => repositories.say(root, sentence)
            },
            t
        );
    }

    /** Every path the groups list, each change's and the one a rename came from. */
    function listedPaths(): string[] {
        const { staged, unstaged, untracked, conflicted } = git;
        return [...new Set(entryPaths([...staged, ...unstaged, ...untracked, ...conflicted]))];
    }

    /** Unstage every path Staged lists: all of it, or in a limited tab the listed ones. */
    function unstageAll(): void {
        if (listed) void repositories.unstagePaths(root, entryPaths(git.staged));
        else if (folder === '') void repositories.unstageAll(root);
        else void repositories.unstageListed(root, folder, entryPaths(git.staged));
    }

    /** A pick from a group row's menu: what the row's control of the same name does. */
    function groupPicked(pick: string): void {
        if (pick === GROUP_UNSTAGE_ALL) unstageAll();
        else if (pick === GROUP_STAGE_ALL) stageAll('changed');
        else if (pick === GROUP_STAGE_UNTRACKED) stageAll('untracked');
        else if (pick === GROUP_DISCARD_ALL) discardGroup('changed');
        else if (pick === GROUP_DISCARD_UNTRACKED) discardGroup('untracked');
    }

    /**
     * Open the diff pane over every path of the staged or the changed group the view lists; on a
     * deposit's mirror, the deposit's diff of the files the group draws.
     */
    function openGroup(id: 'staged' | 'changed'): void {
        const paths = (groups.find((one) => one.id === id)?.entries ?? []).map((one) => one.path);
        repositories.openDiff(
            repositories.routedSubject(root, id, paths) ??
                groupSubject(root, id, folder, session, listed ? listedPaths() : undefined),
            id === 'staged'
                ? t('repositories.group_diff_staged')
                : t('repositories.group_diff_changed')
        );
    }
</script>

{#each shown as group (group.id)}
    {@const open = !folds.folded(folds.group(group.id))}
    <li role="none" data-changes={group.id}>
        {#if hasMenu(group.id)}
            <ContextMenu
                label={labelOf(group.id)}
                items={groupMenu(group.id, group.entries.length, stuck(group.id), t, takes)}
                onpick={groupPicked}
            >
                <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                {@render groupHead(group, open)}
            </ContextMenu>
        {:else}
            <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
            {@render groupHead(group, open)}
        {/if}
    </li>
    {#if open && cut.includes(group.id)}
        <li role="none" data-cut={group.id}>
            <TreeItem label={t('git.cut_warning')} tone="warn" depth={depth + 1} />
        </li>
    {/if}
    {#if open}
        <VirtualRows
            count={group.rows.length}
            key={(at: number) => group.rows[at].id}
            {nav}
            owns={(id: string) => group.at.get(id) ?? -1}
            label={(id: string) => {
                const at = group.at.get(id);
                return at === undefined ? undefined : group.rows[at].row.name;
            }}
        >
            {#snippet item(at: number, measure: Attachment<HTMLElement>)}
                {@const one = group.rows[at]}
                {@const row = one.row}
                {#if row.kind === 'folder'}
                    <FolderRow
                        {root}
                        group={group.id as MenuGroupId}
                        {row}
                        {nav}
                        level={level + 1 + row.depth}
                        depth={depth + 1 + row.depth}
                        open={one.open}
                        {busy}
                        ontoggle={() => rowToggled(group, at)}
                        {ask}
                        {measure}
                        id={one.id}
                        owner={one.owner}
                        entries={group.entries}
                    />
                {:else}
                    <ChangeRow
                        {root}
                        entry={row.entry}
                        group={group.id}
                        entries={group.entries}
                        {nav}
                        level={level + 1 + row.depth}
                        depth={depth + 1 + row.depth}
                        showFolder={mode !== 'tree' || group.id === 'merge'}
                        {busy}
                        {ask}
                        {linked}
                        {picked}
                        {onpress}
                        {session}
                        {mark}
                        {note}
                        {measure}
                    />
                {/if}
            {/snippet}
        </VirtualRows>
    {/if}
{/each}

{#snippet groupHead(group: { id: string; entries: GitEntry[] }, open: boolean)}
    <TreeItem
        label={labelOf(group.id)}
        id={`group:${group.id}`}
        {nav}
        {level}
        {depth}
        count={part && cut.includes(group.id) ? undefined : group.entries.length}
        badge
        expanded={open}
        tone={group.id === 'merge' ? 'error' : undefined}
        onclick={() => ontoggle(folds.group(group.id))}
    >
        {#snippet actions(reach: number)}
            {#if (group.id === 'staged' || group.id === 'changed') && group.entries.length > 0}
                <ToolButton
                    label={t('repositories.diff_open')}
                    glyph="diff"
                    compact
                    tabindex={reach}
                    onclick={() => openGroup(group.id as 'staged' | 'changed')}
                />
            {/if}
            {#if group.id === 'staged'}
                <ToolButton
                    label={t('git.unstage_all')}
                    glyph="unstage"
                    compact
                    tabindex={reach}
                    disabled={stuck(group.id)}
                    onclick={unstageAll}
                />
            {:else if group.id === 'changed' && group.entries.length > 0}
                <ToolButton
                    label={discardAllWords('changed')}
                    glyph={takes ? 'reply' : 'note_back'}
                    compact
                    tabindex={reach}
                    disabled={stuck(group.id)}
                    onclick={() => discardGroup('changed')}
                />
                <ToolButton
                    label={t('git.stage_all')}
                    glyph="stage"
                    compact
                    tabindex={reach}
                    disabled={stuck(group.id)}
                    onclick={() => stageAll('changed')}
                />
            {:else if group.id === 'untracked' && group.entries.length > 0}
                <ToolButton
                    label={discardAllWords('untracked')}
                    glyph={takes ? 'reply' : 'note_back'}
                    compact
                    tabindex={reach}
                    disabled={stuck(group.id)}
                    onclick={() => discardGroup('untracked')}
                />
                <ToolButton
                    label={t('git.stage_all_untracked')}
                    glyph="stage"
                    compact
                    tabindex={reach}
                    disabled={stuck(group.id)}
                    onclick={() => stageAll('untracked')}
                />
            {/if}
        {/snippet}
    </TreeItem>
{/snippet}
