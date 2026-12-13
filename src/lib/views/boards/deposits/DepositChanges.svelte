<script lang="ts">
    // Layer 3, partial of DepositRepo.svelte. The Changes section of the chosen deposit, in the
    // place and the row style of the Repositories view's: under its head, with the count of every
    // file it lists, the two groups of deposit-rows.ts, each a row with its count that opens and
    // closes it, as the Repositories view's Staged Changes and Changes are. Staged lists what the
    // commit box would commit, with Unstage All on its head; Changes lists where the code folder
    // differs from the mirror's index, with Take All into Code Folder and Stage All on its head.
    // Changes says why it lists nothing while its answer is to come or failed, and is drawn as one
    // muted line while the code folder is not on disk. In the list mode each group lists its files,
    // each with its folder after its name; in the tree mode it lists their folders, each a row that
    // opens and closes with Unstage, or Take into Code Folder and Stage, over every file under it.
    // Each file is DepositChange.svelte.
    import TreeItem from '$lib/ui/tree/TreeItem.svelte';
    import TreeSection from '$lib/ui/tree/TreeSection.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import type { TreeNav } from '$lib/ui/tree/tree-keys';
    import GroupFolder from '$lib/views/shared/changes/groups/GroupFolder.svelte';
    import DepositChange from './DepositChange.svelte';
    import type { CheckedPath, DepositMode } from '$lib/state/system/deposit.svelte';
    import type { TreeRow } from '$lib/state/sources/repositories/change-tree';
    import { t } from '$lib/state/shared/words/text';
    import {
        CHANGES_ID,
        ROOT_IGNORE,
        groupId,
        groupRows,
        rowId,
        type AllAct,
        type ChangeAct,
        type DepositGroup,
        type GroupRows
    } from './deposit-rows';

    /** A write over every file under a folder of the tree mode. */
    type FolderAct = 'stage' | 'unstage' | 'take';

    type Props = {
        groups: readonly GroupRows[];
        nav: TreeNav;
        collapsed: readonly string[];
        ontoggle: (id: string) => void;
        /** Whether the code folder is on disk; without it there is no Changes group. */
        folder: boolean;
        /** Why the Changes group lists nothing yet: its answer's error, or loading. */
        codeError: string;
        codeLoading: boolean;
        busy: boolean;
        /** How the groups draw their files. */
        mode: DepositMode;
        /** The file whose diff the pane shows, or null. */
        opened: { side: DepositGroup; path: string } | null;
        onact: (group: DepositGroup, act: ChangeAct, path: string, all?: AllAct) => void;
        onfolder: (group: DepositGroup, act: FolderAct, paths: string[]) => void;
    };

    let {
        groups,
        nav,
        collapsed,
        ontoggle,
        folder,
        codeError,
        codeLoading,
        busy,
        mode,
        opened,
        onact,
        onfolder
    }: Props = $props();

    const total = $derived(groups.reduce((sum, group) => sum + group.rows.length, 0));

    /** The words of a group's head. */
    function labelOf(group: DepositGroup): string {
        return group === 'staged' ? t('deposits.staged_group') : t('deposits.code_group');
    }

    /** The one line a group says in place of its files, or the empty text. */
    function emptyWords(group: GroupRows): string {
        if (group.id !== 'code' || group.rows.length > 0) return '';
        if (codeError !== '') return codeError;
        return codeLoading ? t('deposits.changes_loading') : t('deposits.code_none');
    }

    /** The files under a folder that Take writes back: the generated root `.gitignore` left out. */
    function takeable(paths: readonly string[]): string[] {
        return paths.filter((path) => path !== ROOT_IGNORE);
    }

    /** Every file under a folder row of the tree mode; none for a file row. */
    function folderPaths(row: TreeRow<CheckedPath>): string[] {
        return row.kind === 'folder' ? row.paths : [];
    }
</script>

<div data-group={CHANGES_ID}>
    <TreeSection
        label={t('deposits.changes')}
        id={CHANGES_ID}
        {nav}
        count={total}
        badge
        open={!collapsed.includes(CHANGES_ID)}
        ontoggle={() => ontoggle(CHANGES_ID)}
    >
        {#if !folder}
            <li role="none">
                <TreeItem label={t('deposits.no_code')} tone="muted" depth={1} />
            </li>
        {/if}
        {#each groups as group (group.id)}
            {@const open = !collapsed.includes(groupId(group.id))}
            {@const said = emptyWords(group)}
            <li role="none" data-changes={group.id}>
                <TreeItem
                    label={labelOf(group.id)}
                    id={groupId(group.id)}
                    {nav}
                    level={2}
                    depth={1}
                    count={group.rows.length}
                    badge
                    expanded={open}
                    onclick={() => ontoggle(groupId(group.id))}
                >
                    {#snippet actions(reach: number)}
                        {#if group.id === 'staged' && group.rows.length > 0}
                            <ToolButton
                                label={t('deposits.unstage_all')}
                                glyph="unstage"
                                compact
                                tabindex={reach}
                                disabled={busy}
                                onclick={() => onact('staged', 'all', '')}
                            />
                        {:else if group.id === 'code' && group.rows.length > 0}
                            <ToolButton
                                label={t('deposits.take_all')}
                                title={t('deposits.take_title')}
                                glyph="reply"
                                compact
                                tabindex={reach}
                                disabled={busy}
                                onclick={() => onact('code', 'all', '', 'take')}
                            />
                            <ToolButton
                                label={t('deposits.stage_all')}
                                title={t('deposits.stage_title')}
                                glyph="stage"
                                compact
                                tabindex={reach}
                                disabled={busy}
                                onclick={() => onact('code', 'all', '', 'stage')}
                            />
                        {/if}
                    {/snippet}
                </TreeItem>
            </li>
            {#if open && said !== ''}
                <li role="none">
                    <TreeItem label={said} tone={codeError === '' ? 'muted' : 'error'} depth={2} />
                </li>
            {/if}
            {#if open}
                {#each groupRows(group, mode, collapsed) as row (rowId(group.id, row))}
                    {#if row.kind === 'folder'}
                        {@const id = rowId(group.id, row)}
                        {@const paths = folderPaths(row)}
                        <li role="none" data-folder={row.path}>
                            <GroupFolder {row} {id} {nav} {collapsed} {ontoggle} name={row.path}>
                                {#snippet actions(reach: number)}
                                    {#if group.id === 'staged'}
                                        <ToolButton
                                            label={t('deposits.folder_unstage')}
                                            glyph="unstage"
                                            compact
                                            tabindex={reach}
                                            disabled={busy}
                                            onclick={() => onfolder('staged', 'unstage', paths)}
                                        />
                                    {:else}
                                        {#if takeable(paths).length > 0}
                                            <ToolButton
                                                label={t('deposits.folder_take')}
                                                glyph="reply"
                                                compact
                                                tabindex={reach}
                                                disabled={busy}
                                                onclick={() =>
                                                    onfolder('code', 'take', takeable(paths))}
                                            />
                                        {/if}
                                        <ToolButton
                                            label={t('deposits.folder_stage')}
                                            glyph="stage"
                                            compact
                                            tabindex={reach}
                                            disabled={busy}
                                            onclick={() => onfolder('code', 'stage', paths)}
                                        />
                                    {/if}
                                {/snippet}
                            </GroupFolder>
                        </li>
                    {:else}
                        <DepositChange
                            group={group.id}
                            row={row.entry}
                            {nav}
                            level={3 + row.depth}
                            depth={2 + row.depth}
                            foldered={mode === 'list'}
                            {busy}
                            current={opened?.side === group.id && opened.path === row.path}
                            onact={(act: ChangeAct, all?: AllAct) =>
                                onact(group.id, act, row.path, all)}
                        />
                    {/if}
                {/each}
            {/if}
        {/each}
    </TreeSection>
</div>
