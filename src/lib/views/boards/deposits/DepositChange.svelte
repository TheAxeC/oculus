<script lang="ts">
    // Layer 3, partial of DepositChanges.svelte. One file of a group of the chosen deposit's
    // Changes section, drawn as the Repositories view draws a change: its name in the hue of git's
    // letter, its folder after it, and the letter at the row's end. A press opens the file's diff
    // in the view's diff section (DepositCompare.svelte). Under the pointer the row shows the
    // group's controls: Unstage on a Staged file; Open File (never on a file the code folder
    // removed, letter D, which it no longer holds), Take into Code Folder (never on the root
    // `.gitignore`, the text the deposit generates) and Stage on a Code Folder file; Discard and
    // Stage on a Deposit Only file. A right-click offers the same, and on a Code Folder file Take
    // All and Stage All too. A file the scan objected to says so after its folder, in the error
    // hue, the finding's words its hover words.
    import TreeItem from '$lib/ui/tree/TreeItem.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import ContextMenu from '$lib/ui/menu/ContextMenu.svelte';
    import type { MenuItem } from '$lib/ui/menu/menu-items';
    import type { TreeNav } from '$lib/ui/tree/tree-keys';
    import { dirOf, leafOf } from '$lib/state/sources/repositories/change-tree';
    import { statusStyle, statusWordKey } from '$lib/state/sources/repositories/repositories';
    import type { CheckedPath, Finding } from '$lib/state/system/deposit.svelte';
    import { findingWords } from '$lib/state/system/deposit-words';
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
        /** What the scan found in the staged file, none when it found nothing. */
        findings: readonly Finding[];
        /** Whether a write of the view is in flight, which disables every control. */
        busy: boolean;
        /** Whether the row's diff is the one the diff section shows. */
        current: boolean;
        /** A control or a pick of the right-click menu; `all` is Stage All or Take All. */
        onact: (act: ChangeAct, all?: AllAct) => void;
    };

    let { group, row, nav, findings, busy, current, onact }: Props = $props();

    const folder = $derived(dirOf(row.path));
    const takes = $derived(group === 'code' && row.path !== ROOT_IGNORE);
    /** Whether the code folder holds the file, which a Code Folder file removed there does not. */
    const opens = $derived(group === 'code' && row.letter !== 'D');
    const findingTitle = $derived(findings.map(findingWords).join('\n'));

    /** The right-click menu: the row's own controls, then on a Code Folder file the group's. */
    const items = $derived.by((): MenuItem[] => {
        const write = (id: string, label: string, glyph: string): MenuItem => ({
            id,
            label,
            glyph,
            disabled: busy
        });
        if (group === 'staged') return [write('unstage', t('deposits.unstage'), 'unstage')];
        const own = [write('stage', t('deposits.stage'), 'stage')];
        if (group === 'deposit') {
            return [...own, write('discard', t('deposits.discard'), 'note_back')];
        }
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
            level={3}
            depth={2}
            title={row.path}
            {current}
            struck={row.letter === 'D'}
            nameStyle={statusStyle(row.letter)}
            onclick={() => onact('open')}
        >
            {#snippet detail()}
                <span class="fit">
                    {#if folder !== ''}
                        <span class="folder">{folder}</span>
                    {/if}
                    {#if findings.length > 0}
                        <span class="finding" data-finding title={findingTitle}>
                            {t('deposits.findings')}
                        </span>
                    {/if}
                </span>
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
                    {#if group === 'code'}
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
                    {:else}
                        <ToolButton
                            label={t('deposits.discard')}
                            title={t('deposits.discard_title')}
                            glyph="note_back"
                            compact
                            tabindex={reach}
                            disabled={busy}
                            onclick={() => onact('discard')}
                        />
                    {/if}
                    <ToolButton
                        label={t('deposits.stage')}
                        title={group === 'code'
                            ? t('deposits.stage_title')
                            : t('deposits.stage_deposit_title')}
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
    .fit {
        display: flex;
        gap: 6px;
        min-width: 0;
    }

    .folder {
        color: var(--muted-txt);
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .finding {
        color: var(--c-red-txt, var(--muted-txt));
    }

    .letter {
        color: var(--tone-txt, var(--muted-txt));
    }
</style>
