<script lang="ts">
    // Layer 3, partial of DepositRepo.svelte. The Changes section of the chosen deposit, in the
    // place and the row style of the Repositories view's: under its head, with the count of every
    // file it lists, the groups of deposit-rows.ts, each a row with its count that opens and closes
    // it. Staged lists what the commit box would commit, with Unstage All on its head; Code Folder
    // lists where what the code folder would ship differs from the mirror's index, with Stage All
    // and Take All into Code Folder on its head; Deposit Only lists the changes of the mirror's own
    // checkout. Code Folder says why it lists nothing while its answer is to come or failed, and is
    // drawn as one muted line while the code folder is not on disk. Each file is
    // DepositChange.svelte.
    import TreeItem from '$lib/ui/tree/TreeItem.svelte';
    import TreeSection from '$lib/ui/tree/TreeSection.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import type { TreeNav } from '$lib/ui/tree/tree-keys';
    import DepositChange from './DepositChange.svelte';
    import type { DepositOpened, Finding } from '$lib/state/system/deposit.svelte';
    import { t } from '$lib/state/shared/words/text';
    import {
        CHANGES_ID,
        groupId,
        type AllAct,
        type ChangeAct,
        type DepositGroup,
        type GroupRows
    } from './deposit-rows';

    type Props = {
        groups: readonly GroupRows[];
        nav: TreeNav;
        collapsed: readonly string[];
        ontoggle: (id: string) => void;
        /** The scan's findings over the staged files, by path. */
        findings: Map<string, Finding[]>;
        /** Whether the code folder is on disk; without it there is no Code Folder group. */
        folder: boolean;
        /** Why the Code Folder group lists nothing yet: its answer's error, or loading. */
        codeError: string;
        codeLoading: boolean;
        busy: boolean;
        /** The file whose diff the view shows, or null. */
        opened: DepositOpened | null;
        onact: (group: DepositGroup, act: ChangeAct, path: string, all?: AllAct) => void;
    };

    let {
        groups,
        nav,
        collapsed,
        ontoggle,
        findings,
        folder,
        codeError,
        codeLoading,
        busy,
        opened,
        onact
    }: Props = $props();

    const total = $derived(groups.reduce((sum, group) => sum + group.rows.length, 0));

    /** The words of a group's head. */
    function labelOf(group: DepositGroup): string {
        if (group === 'staged') return t('deposits.staged_group');
        return group === 'code' ? t('deposits.code_group') : t('deposits.deposit_group');
    }

    /** The one line a group says in place of its files, or the empty text. */
    function emptyWords(group: GroupRows): string {
        if (group.id !== 'code' || group.rows.length > 0) return '';
        if (codeError !== '') return codeError;
        return codeLoading ? t('deposits.changes_loading') : t('deposits.code_none');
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
                {#each group.rows as row (row.path)}
                    <DepositChange
                        group={group.id}
                        {row}
                        {nav}
                        findings={group.id === 'staged' ? (findings.get(row.path) ?? []) : []}
                        {busy}
                        current={opened?.side === group.id && opened.path === row.path}
                        onact={(act: ChangeAct, all?: AllAct) =>
                            onact(group.id, act, row.path, all)}
                    />
                {/each}
            {/if}
        {/each}
    </TreeSection>
</div>
