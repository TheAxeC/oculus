<script lang="ts">
    // Layer 3, shared view partial of GroupList.svelte beside it. One folder of a change group in
    // the tree mode: a row with a chevron that opens and closes it, named by its whole path when a
    // chain of folders with one child each was joined into it, at the level and indent the group
    // list gives it. Its controls, on hover and in its right-click menu (change-menu.ts beside it),
    // act on every path under the folder in one write: Unstage in Staged, Discard (asking first,
    // naming how many paths and the folder) and Stage in Changes, Stage in Untracked; the menu adds
    // Add to .gitignore, and Discard in Untracked sends the paths to the Trash behind the Trash
    // question. All are disabled while a write runs on the repository.
    //
    // With Group by Owner (state/sources/repositories/changes/owner-rows.ts) the same row stands
    // for a kind of record or a record (`owner`): named by the kind or the record's title, with
    // the count of its paths at its right edge and, for a record of another hub, that hub's name
    // after its title, muted. Its controls and its menu are a folder row's over its paths, less
    // Add to .gitignore, and its questions name the kind or the record.

    import TreeItem from '$lib/ui/tree/TreeItem.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import ContextMenu from '$lib/ui/menu/ContextMenu.svelte';
    import type { TreeNav } from '$lib/ui/tree/tree-keys';
    import type { Attachment } from 'svelte/attachments';
    import { folderId, type FolderRow } from '$lib/state/sources/repositories/change-tree';
    import { t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';
    import { askDiscardFolder, folderMenu, folderPicked, type MenuGroupId } from './change-menu';

    type Props = {
        root: string;
        group: MenuGroupId;
        row: FolderRow;
        nav: TreeNav;
        /** The tree level of the row: one below its group, and one more for each folder above. */
        level: number;
        /** The indent guides the row draws. */
        depth: number;
        open: boolean;
        busy: boolean;
        /** Open or close the folder, handed its id in the tree. */
        ontoggle: (id: string) => void;
        /** Ask before a write that loses work, in the view's own dialog. */
        ask: (message: string, detail: string, act: () => void, confirm?: string) => void;
        /** The row's measuring hook, handed by the list that draws only the rows in view. */
        measure: Attachment<HTMLElement>;
        /** The row's id in the tree, when it is not the folder's own (`folderId`). */
        id?: string;
        /** A kind or a record row: the count of its paths and the hub name it carries. */
        owner?: { count: number; detail: string };
    };

    let {
        root,
        group,
        row,
        nav,
        level,
        depth,
        open,
        busy,
        ontoggle,
        ask,
        measure,
        id: given,
        owner
    }: Props = $props();

    const { repositories } = useState();

    const id = $derived(given ?? folderId(root, group, row.path));

    /** The calls a pick from the folder's menu runs, and its Discard control's question. */
    const deps = {
        ask: (message: string, detail: string, act: () => void, confirm?: string) =>
            ask(message, detail, act, confirm),
        stagePaths: (at: string, paths: readonly string[]) =>
            void repositories.stagePaths(at, paths),
        unstagePaths: (at: string, paths: readonly string[]) =>
            void repositories.unstagePaths(at, paths),
        discardPaths: (at: string, paths: readonly string[]) =>
            void repositories.discardPaths(at, paths),
        trashPaths: (at: string, paths: readonly string[]) =>
            void repositories.trashUntracked(at, paths),
        ignorePaths: (at: string, paths: readonly string[]) => void repositories.ignore(at, paths)
    };

    const target = $derived({
        root,
        folder: row.path,
        paths: row.paths,
        group,
        owned: owner !== undefined
    });

    /** The words of a control: a folder row's, or a kind or a record row's. */
    function titleOf(write: 'discard' | 'stage' | 'unstage'): string {
        const owned = owner !== undefined;
        if (write === 'discard') {
            return owned
                ? t('repositories.owner_discard_title')
                : t('repositories.folder_discard_title');
        }
        if (write === 'unstage') {
            return owned
                ? t('repositories.owner_unstage_title')
                : t('repositories.folder_unstage_title');
        }
        return owned ? t('repositories.owner_stage_title') : t('repositories.folder_stage_title');
    }
</script>

{#snippet hub()}
    <span class="hub">{owner?.detail ?? ''}</span>
{/snippet}

<li
    role="none"
    data-folder={owner === undefined ? row.path : undefined}
    data-owner={owner === undefined ? undefined : id}
    {@attach measure}
>
    <ContextMenu
        label={row.path}
        items={folderMenu(group, busy, t, owner === undefined)}
        onpick={(pick: string) => folderPicked(pick, target, deps, t)}
    >
        <TreeItem
            label={row.name}
            name={row.path}
            {id}
            {nav}
            {level}
            {depth}
            expanded={open}
            count={owner?.count}
            badge={owner !== undefined}
            detail={owner !== undefined && owner.detail !== '' ? hub : undefined}
            onclick={() => ontoggle(id)}
        >
            {#snippet actions(reach: number)}
                {#if group === 'changed'}
                    <ToolButton
                        label={titleOf('discard')}
                        title={busy ? repositories.busyWords(root) : titleOf('discard')}
                        glyph="note_back"
                        compact
                        tabindex={reach}
                        disabled={busy}
                        onclick={() => askDiscardFolder(target, deps, t)}
                    />
                {/if}
                {#if group === 'staged'}
                    <ToolButton
                        label={titleOf('unstage')}
                        title={busy ? repositories.busyWords(root) : titleOf('unstage')}
                        glyph="unstage"
                        compact
                        tabindex={reach}
                        disabled={busy}
                        onclick={() => deps.unstagePaths(root, row.paths)}
                    />
                {:else}
                    <ToolButton
                        label={titleOf('stage')}
                        title={busy ? repositories.busyWords(root) : titleOf('stage')}
                        glyph="stage"
                        compact
                        tabindex={reach}
                        disabled={busy}
                        onclick={() => deps.stagePaths(root, row.paths)}
                    />
                {/if}
            {/snippet}
        </TreeItem>
    </ContextMenu>
</li>

<style>
    /* The name of another hub after a record's title, at the size and opacity of a change row's
       folder (ChangeRow.svelte). */
    .hub {
        margin-left: 0.5em;
        font-size: calc(var(--tree-font) * var(--text-scale, 1) * 0.9);
        opacity: 0.7;
    }
</style>
