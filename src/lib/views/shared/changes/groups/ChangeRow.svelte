<script lang="ts">
    // Layer 3, shared view partial of GroupList.svelte beside it. One changed path as an explorer
    // row, drawn as VS Code draws a row of Source Control: the file's Seti icon, then its name in
    // its status colour and struck through for a deleted file, the caller's mark of the file where
    // it gives one, its folder after it at 0.9 of the row's size and muted (in the list; the tree
    // has the folder as a row above), its line counts, the controls on hover (Open File, then
    // Discard in Changes and Untracked, then Stage or Unstage), and the status letter last. In the
    // merge group the controls are Open in Merge Editor, Open File and Mark Resolved.
    //
    // The row's tooltip is the whole path, then what a press opens, then the caller's note of the
    // file where it gives one (`note`, a session's "Changed by" line). Pressing the row, or Enter
    // on it, opens what it stands for (state/sources/repositories/repositories.svelte.ts's
    // openChange): the three-way merge editor for a conflict, the file for an untracked path, and
    // the diff for the rest, as the diff of `session` when the row is a session's, which is what
    // lets that diff send a review comment to it. A conflict's status is its unmerged pair, worded
    // and coloured as a conflict. The colour of a status is
    // state/sources/repositories/repositories.ts's statusStyle() and the line counts are
    // views/shared/changes/ChangeCounts.svelte.
    //
    // A row of Changes, Staged and Untracked opens a right-click menu of what its controls do
    // (change-menu.ts beside it), with Reveal in Explorer View, Add to .gitignore, Open File
    // (HEAD), Open File (Index) and, on a linked worktree, Compare with Workspace besides; the
    // merge group has none. The controls and the menu's writes act on the same paths (`acted`):
    // every selected row of the group when this row is among them, this row alone otherwise; the
    // menu's items that open something open this row. A Discard picked there asks the question the
    // row's Discard control asks: the restore question on a changed row, and on an untracked row
    // the Trash question, whose yes moves the files to the Trash, each naming the count when it
    // acts on several.
    //
    // Under `git.untracked_changes` mixed a new file's row stands in Changes (`entries` is the
    // group as the view draws it): it draws the letter U in the added colour with its name in the
    // same colour, its hover words name it untracked, a press opens the file, and its menu is an
    // Untracked row's (state/sources/repositories/changes/untracked.ts `rowGroup`). Its Discard
    // asks the Trash question; a selection holding new and changed files stages them in one write
    // and asks one question naming how many of each it reverts and trashes (change-menu.ts
    // `askDiscardParted`).
    //
    // On a deposit's mirror (the store's `takes`) the row's Discard is Take into Code Folder, its
    // control, its menu item and its question (change-menu.ts `askTake`); the deposit's root
    // `.gitignore` has neither. Open File, Reveal and Add to .gitignore act in the code folder
    // there, and a press opens the deposit's diff of the file (the store's route).

    import type { Snippet } from 'svelte';
    import TreeItem from '$lib/ui/tree/TreeItem.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import ContextMenu from '$lib/ui/menu/ContextMenu.svelte';
    import type { TreeNav } from '$lib/ui/tree/tree-keys';
    import type { Attachment } from 'svelte/attachments';
    import ChangeCounts from '$lib/views/shared/changes/ChangeCounts.svelte';
    import { dirOf, isFolderPath, leafOf } from '$lib/state/sources/repositories/change-tree';
    import {
        NEW_LETTER,
        statusStyle,
        statusWordKey
    } from '$lib/state/sources/repositories/repositories';
    import { rowGroup } from '$lib/state/sources/repositories/changes/untracked';
    import type { GitEntry } from '$lib/state/client/selectors.svelte';
    import { t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';
    import {
        askDiscardParted,
        askTake,
        changeMenu,
        changePicked,
        discarding,
        hasMenu,
        partedPaths,
        stageParted
    } from './change-menu';
    import { actedPaths } from './picking';

    type Props = {
        root: string;
        entry: GitEntry;
        group: string;
        /** The entries of the row's group as the view draws them, which split a write's paths. */
        entries: readonly GitEntry[];
        nav: TreeNav;
        /** The tree level of the row: one below its group, and one more for each folder above. */
        level: number;
        /** The indent guides the row draws. */
        depth: number;
        /** Whether the folder is said after the name, which the list does and the tree does not. */
        showFolder: boolean;
        busy: boolean;
        /** Ask before a write that loses work, in the view's own dialog. */
        ask: (message: string, detail: string, act: () => void, confirm?: string) => void;
        /** Whether the repository is a linked worktree, whose rows compare with the main one. */
        linked?: boolean;
        /**
         * The ids of the rows selected in the view; the controls act on them when this row is one.
         */
        picked: readonly string[];
        /**
         * A press on the row, told before it opens anything: true when the press only changed the
         * selection (Cmd or Shift held), so the row does not open.
         */
        onpress: (id: string, event: MouseEvent) => boolean;
        /** The session whose row this is, whose diff the row opens as its own. */
        session?: string;
        /** Drawn beside the path: the caller's mark of the file. */
        mark?: Snippet<[GitEntry]>;
        /** The last line of the tooltip: the caller's note of the file, empty for none. */
        note?: (entry: GitEntry) => string;
        /** The row's measuring hook, handed by the list that draws only the rows in view. */
        measure: Attachment<HTMLElement>;
    };

    let {
        root,
        entry,
        group,
        entries,
        nav,
        level,
        depth,
        showFolder,
        busy,
        ask,
        linked = false,
        picked,
        onpress,
        session,
        mark,
        note,
        measure
    }: Props = $props();

    const { repositories } = useState();

    const id = $derived(`change:${group}:${entry.path}`);
    /** The group the row acts as: Untracked for a new file's row in Changes. */
    const acts = $derived(rowGroup(group, entry.status));
    /** The status letter drawn: U for a new file's row in Changes, git's own letter otherwise. */
    const letter = $derived(acts === group ? entry.status : NEW_LETTER);
    /** The paths of the row's group the controls act on: the selected ones, or the row's own. */
    const acted = $derived(actedPaths(picked, id));
    /** Discard, or on a deposit's file Take into Code Folder, or neither (change-menu.ts). */
    const discard = $derived(discarding(repositories.takes(root), entry.path));

    /** The row's Discard control, or Take into Code Folder where the root takes. */
    function discarded(): void {
        if (discard === 'take') askTake(root, acted, entries, { ask, take: deps.discardPaths });
        else askDiscardParted(root, partedPaths(acted, entries), deps, t);
    }

    /** The folder a path sits in, which a row says after the file's own name. */
    const folder = $derived(dirOf(entry.path));

    /** What a press on the row opens, in the words of its hover. */
    const opens = $derived.by(() => {
        if (group === 'merge') return t('repositories.merge_open_title');
        if (group === 'untracked') return t('repositories.open_file_title');
        if (acts === 'untracked') return t('repositories.open_new_title');
        return group === 'staged'
            ? t('repositories.diff_staged_title')
            : t('repositories.diff_title');
    });

    /**
     * The whole path, which the row may cut, what a press opens and the caller's note, as its hover
     * words.
     */
    const title = $derived.by(() => {
        const noted = note?.(entry) ?? '';
        return noted === '' ? `${entry.path}\n${opens}` : `${entry.path}\n${opens}\n${noted}`;
    });

    /** The calls a pick from the row's menu runs, the row's own controls' among them. */
    const deps = {
        ask: (message: string, detail: string, act: () => void, confirm?: string) =>
            ask(message, detail, act, confirm),
        discardPaths: (at: string, paths: readonly string[]) =>
            repositories.discardPaths(at, paths),
        trash: (at: string, paths: readonly string[]) => repositories.trashUntracked(at, paths),
        ignore: (at: string, paths: readonly string[]) => void repositories.ignore(at, paths),
        openChange: (at: string, kind: string, path: string) =>
            repositories.openChange(at, kind, path, session),
        openHead: (at: string, kind: string, path: string) => repositories.openHead(at, kind, path),
        openIndex: (at: string, kind: string, path: string) =>
            repositories.openIndex(at, kind, path),
        compareWorkspace: (at: string, _kind: string, path: string) => {
            repositories.compareWorkspace(at, path);
        },
        openFile: (at: string, path: string) => void repositories.openFile(at, path),
        stagePaths: (at: string, paths: readonly string[]) =>
            void repositories.stagePaths(at, paths),
        unstagePaths: (at: string, paths: readonly string[]) =>
            void repositories.unstagePaths(at, paths),
        reveal: (at: string, path: string) => void repositories.revealFile(at, path)
    };
</script>

<li role="none" data-entry={entry.path} {@attach measure}>
    {#if hasMenu(group)}
        <ContextMenu
            label={entry.path}
            items={changeMenu(group, busy, t, linked, entry.status, discard)}
            onpick={(pick: string) =>
                changePicked(
                    pick,
                    {
                        root,
                        group: acts,
                        path: entry.path,
                        acted,
                        entries,
                        takes: discard === 'take'
                    },
                    deps,
                    t
                )}
        >
            <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
            {@render item()}
        </ContextMenu>
    {:else}
        <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
        {@render item()}
    {/if}
</li>

{#snippet item()}
    <TreeItem
        label={leafOf(entry.path)}
        file={isFolderPath(entry.path) ? undefined : entry.path}
        glyph={isFolderPath(entry.path) ? t('files.folder_glyph') : undefined}
        name={t('repositories.change_name', entry.path, t(statusWordKey(entry.status)))}
        {id}
        selected={picked.length > 1 && picked.includes(id)}
        {nav}
        {level}
        {depth}
        {title}
        struck={entry.status === 'D'}
        nameStyle={statusStyle(letter)}
        onclick={(event: MouseEvent) => {
            if (!onpress(id, event)) repositories.openChange(root, acts, entry.path, session);
        }}
    >
        {#snippet detail()}
            <span class="fit">
                {#if mark !== undefined}
                    <span class="mark">{@render mark(entry)}</span>
                {/if}
                {#if showFolder && folder !== ''}
                    <span class="folder">{folder}</span>
                {/if}
                {#if group !== 'merge'}
                    <span class="detail-counts"><ChangeCounts {entry} /></span>
                {/if}
            </span>
        {/snippet}
        {#snippet actions(reach: number)}
            {#if group === 'merge'}
                <ToolButton
                    label={t('repositories.merge_open')}
                    glyph="merge"
                    compact
                    tabindex={reach}
                    onclick={() => repositories.openMerge(root, entry.path)}
                />
            {/if}
            <ToolButton
                label={t('repositories.open_file')}
                glyph="open_file"
                compact
                tabindex={reach}
                onclick={() => repositories.openFile(root, entry.path)}
            />
            {#if (group === 'changed' || group === 'untracked') && discard === 'take'}
                <ToolButton
                    label={t('deposits.take')}
                    title={t('deposits.take_title')}
                    glyph="reply"
                    compact
                    tabindex={reach}
                    disabled={busy}
                    onclick={discarded}
                />
            {:else if (group === 'changed' || group === 'untracked') && discard === 'discard'}
                <ToolButton
                    label={t('git.discard')}
                    title={acts === 'untracked' ? t('git.trash_title') : t('git.discard_title')}
                    glyph="note_back"
                    compact
                    tabindex={reach}
                    disabled={busy}
                    onclick={discarded}
                />
            {/if}
            {#if group === 'staged'}
                <ToolButton
                    label={t('git.unstage')}
                    title={t('git.unstage_title')}
                    glyph="unstage"
                    compact
                    tabindex={reach}
                    disabled={busy}
                    onclick={() => deps.unstagePaths(root, acted)}
                />
            {:else if group === 'merge'}
                <ToolButton
                    label={t('repositories.merge_mark')}
                    title={t('repositories.merge_mark_title')}
                    glyph="expand"
                    compact
                    tabindex={reach}
                    disabled={busy}
                    onclick={() => void repositories.markResolved(root, entry.path)}
                />
            {:else}
                <ToolButton
                    label={t('git.stage')}
                    title={t('git.stage_title')}
                    glyph="stage"
                    compact
                    tabindex={reach}
                    disabled={busy}
                    onclick={() => stageParted(root, partedPaths(acted, entries), deps)}
                />
            {/if}
        {/snippet}
        {#snippet end()}
            <span class="st" style={statusStyle(letter)}>{letter}</span>
        {/snippet}
    </TreeItem>
{/snippet}

<style>
    /* The detail's one line, which takes only the room the file's name leaves (TreeItem's
       `.detail`), so the name is cut last. The folder never leaves the line: it is laid out at no
       width and grows into the room up to its whole length, cut letter by letter with an ellipsis.
       The counts are drawn whole or not at all, since a cut count reads as another number: once
       the folder has no room left, they wrap onto a second line, which the line's height and its
       clip keep out of sight, and the folder takes the room they leave. */
    .fit {
        display: flex;
        flex-wrap: wrap;
        align-content: flex-start;
        align-items: center;
        min-width: 0;
        height: calc(var(--tree-row) * var(--text-scale, 1));
        overflow: hidden;
    }

    /* A line's first item never wraps, so this empty one opens the first line: the counts of a row
       with no folder can still wrap away. It is the row's height, so the second line starts below
       the clip and none of it shows. */
    .fit::before {
        content: '';
        flex: none;
        width: 0;
        height: 100%;
    }

    /* The caller's mark stands whole before the folder, and takes no room when it draws nothing. */
    .mark {
        display: inline-flex;
        flex: none;
        margin-left: 0.5em;
    }

    .mark:empty {
        display: none;
    }

    .fit .folder {
        flex: 1 1 0;
        max-width: max-content;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    /* 90% of the row's own size: the detail part is drawn at the small size, so the folder is
       sized from the tree's font token, as the status letter below is. */
    .folder {
        margin-left: 0.5em;
        font-size: calc(var(--tree-font) * var(--text-scale, 1) * 0.9);
        opacity: 0.7;
    }

    .detail-counts {
        display: inline-flex;
        flex: none;
        gap: 4px;
        margin-left: 4px;
    }

    /* VS Code's decoration box: 16px wide, the letter centred, 5px from what precedes it. At 90%
       of the row's own size: the row's end slot is drawn at the small size, so the letter is sized
       from the tree's font token rather than from what it sits in. */
    .st {
        display: inline-block;
        width: calc(var(--icon-box) * var(--text-scale, 1));
        margin-left: 5px;
        text-align: center;
        color: var(--tone-txt, var(--muted-txt));
        font-family: var(--font-ui);
        font-size: calc(var(--tree-font) * var(--text-scale, 1) * 0.9);
        font-weight: 600;
        opacity: 0.75;
    }
</style>
