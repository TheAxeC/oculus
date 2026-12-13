<script lang="ts">
    // Layer 3, partial of DepositChanges.svelte. One file of a group of the chosen deposit's
    // Changes section, drawn as the Repositories view draws a change: its name in the hue of git's
    // letter, in the list mode its folder after it, and the letter at the row's end. A press opens
    // the file's diff in the diff pane, as a press in the Repositories view does. Under the pointer
    // the row shows the group's controls: Unstage on a Staged file; Open File (never on a file the
    // code folder removed, letter D, which it does not hold), Take into Code Folder (never on the
    // root `.gitignore`, the text the deposit generates) and Stage on a Changes file. A right-click
    // offers the same, and on a Changes file Take All and Stage All too.
    import TreeItem from '$lib/ui/tree/TreeItem.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import ContextMenu from '$lib/ui/menu/ContextMenu.svelte';
    import type { MenuItem } from '$lib/ui/menu/menu-items';
    import type { TreeNav } from '$lib/ui/tree/tree-keys';
    import { dirOf, leafOf } from '$lib/state/sources/repositories/change-tree';
    import { statusStyle, statusWordKey } from '$lib/state/sources/repositories/repositories';
    import type { CheckedPath } from '$lib/state/system/deposit.svelte';
    import { t } from '$lib/state/shared/words/text';
    import {
        ROOT_IGNORE,
        changeId,
        type AllAct,
        type ChangeAct,
        type DepositGroup
    } from './deposit-rows';

    type Props = {
        group: DepositGroup;
        row: CheckedPath;
        nav: TreeNav;
        /** The tree level and the indent guides of the row: one more for each folder above it. */
        level: number;
        depth: number;
        /** Whether the row says its folder after its name, as the list mode draws it. */
        foldered: boolean;
        /** Whether a write of the view is in flight, which disables every control. */
        busy: boolean;
        /** Whether the row's diff is the one the diff pane shows. */
        current: boolean;
        /** A control or a pick of the right-click menu; `all` is Stage All or Take All. */
        onact: (act: ChangeAct, all?: AllAct) => void;
    };

    let { group, row, nav, level, depth, foldered, busy, current, onact }: Props = $props();

    const folder = $derived(foldered ? dirOf(row.path) : '');
    const takes = $derived(group === 'code' && row.path !== ROOT_IGNORE);
    /** Whether the code folder holds the file, which a Changes file removed there does not. */
    const opens = $derived(group === 'code' && row.letter !== 'D');

    /** The right-click menu: the row's own controls, then on a Changes file the group's. */
    const items = $derived.by((): MenuItem[] => {
        const write = (id: string, label: string, glyph: string): MenuItem => ({
            id,
            label,
            glyph,
            disabled: busy
        });
        if (group === 'staged') return [write('unstage', t('deposits.unstage'), 'unstage')];
        const own = [write('stage', t('deposits.stage'), 'stage')];
        if (takes) own.push(write('take', t('deposits.take'), 'reply'));
        if (opens) own.push({ id: 'file', label: t('deposits.open_file'), glyph: 'open_file' });
        own.push(write('stage-all', t('deposits.stage_all'), 'stage'));
        own.push(write('take-all', t('deposits.take_all'), 'reply'));
        return own;
    });

    function picked(id: string): void {
        if (id === 'stage-all') onact('all', 'stage');
        else if (id === 'take-all') onact('all', 'take');
        else onact(id as ChangeAct);
    }
</script>

<li role="none" data-deposit-change={group} data-entry={row.path}>
    <ContextMenu label={row.path} {items} onpick={picked}>
        <TreeItem
            label={leafOf(row.path)}
            file={row.path}
            name={t('repositories.change_name', row.path, t(statusWordKey(row.letter)))}
            id={changeId(group, row.path)}
            {nav}
            {level}
            {depth}
            title={row.path}
            {current}
            struck={row.letter === 'D'}
            nameStyle={statusStyle(row.letter)}
            onclick={() => onact('open')}
        >
            {#snippet detail()}
                {#if folder !== ''}
                    <span class="folder">{folder}</span>
                {/if}
            {/snippet}
            {#snippet actions(reach: number)}
                {#if group === 'staged'}
                    <ToolButton
                        label={t('deposits.unstage')}
                        title={t('deposits.unstage_title')}
                        glyph="unstage"
                        compact
                        tabindex={reach}
                        disabled={busy}
                        onclick={() => onact('unstage')}
                    />
                {:else}
                    {#if opens}
                        <ToolButton
                            label={t('deposits.open_file')}
                            glyph="open_file"
                            compact
                            tabindex={reach}
                            onclick={() => onact('file')}
                        />
                    {/if}
                    {#if takes}
                        <ToolButton
                            label={t('deposits.take')}
                            title={t('deposits.take_title')}
                            glyph="reply"
                            compact
                            tabindex={reach}
                            disabled={busy}
                            onclick={() => onact('take')}
                        />
                    {/if}
                    <ToolButton
                        label={t('deposits.stage')}
                        title={t('deposits.stage_title')}
                        glyph="stage"
                        compact
                        tabindex={reach}
                        disabled={busy}
                        onclick={() => onact('stage')}
                    />
                {/if}
            {/snippet}
            {#snippet end()}
                <span class="letter" style={statusStyle(row.letter)}>
                    {row.letter}
                </span>
            {/snippet}
        </TreeItem>
    </ContextMenu>
</li>

<style>
    .folder {
        color: var(--muted-txt);
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .letter {
        color: var(--tone-txt, var(--muted-txt));
    }
</style>
