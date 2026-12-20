<script lang="ts">
    // Layer 3, focus view partial. Command-center groups and their actions live here because visual
    // grouping changes independently of ticker calculation and writes. The groups are, in this
    // order, Overdue, Needs attention (what is kept empty), To fix (work the audit found), At a
    // glance (information), Deadlines & dates, Refresh live data and Snoozed, each drawn only when
    // it has a line: the dates the records hold, the lines of the views and the feeds, and the
    // audit's findings, the follow-ups and the subtasks being the tasks section's. The groups and
    // the box they stand in, with its red left edge, are drawn by
    // ui/display/ticker/TickerGroup.svelte, so their look is written there once; this file keeps
    // the fold control of the lines of Needs attention and At a glance that fold, the chevron after
    // its words (ui/controls/heads/FoldControl.svelte). The rows of Needs attention, To fix and At
    // a glance are handed in already ordered (CommandCenter.svelte). The heading row ends with how
    // many rows the Focus filter hides, when it hides any, one button per usage account with a
    // window read, and the live HPC pill, the usage buttons drawn as the pill is.

    import TickerGroup, { box } from '$lib/ui/display/ticker/TickerGroup.svelte';
    import { rowWords, type TickerRow } from '$lib/ui/display/ticker/ticker-rows';
    import RootChip from '$lib/views/shared/card/RootChip.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import { hasCommandRows } from '$lib/state/boards/ticker';
    import { t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';
    import FoldControl from '$lib/ui/controls/heads/FoldControl.svelte';
    import FoldHead from '$lib/ui/controls/heads/FoldHead.svelte';

    const {
        layout: { openView },
        hpc: { pillText }
    } = useState();

    type ViewRows = {
        overdue: TickerRow[];
        /** Each deadline category's rows, under the heading its word names. */
        categories: { category: string; label: string; rows: TickerRow[] }[];
        snoozed: TickerRow[];
        /** The button each row keeps drawn while its others wait for the pointer. */
        kept: (row: TickerRow) => string | undefined;
    };
    type Props = {
        view: ViewRows;
        /** Whether the section is open, and the control on its heading that folds it. */
        open: boolean;
        ontoggle: () => void;
        /** How many rows the Focus filter hides, said on the heading row when any. */
        hidden: number;
        /** The rows of Needs attention, To fix and At a glance, each in its list's order. */
        attentionRows: TickerRow[];
        fixRows: TickerRow[];
        glanceRows: TickerRow[];
        /** The press of the fold control of a line of Needs attention or At a glance. */
        onfold: (id: string) => void;
        /** The buttons of the usage accounts, each by its id with its words. */
        usageRow: { id: string; label: string }[];
        refreshRows: TickerRow[];
        onpick: (id: string) => void;
        onaction: (id: string, action: string) => void | Promise<void>;
        onattention: (id: string) => void;
        onrefresh: (id: string) => void;
    };

    let {
        view,
        open,
        ontoggle,
        hidden,
        attentionRows,
        fixRows,
        glanceRows,
        onfold,
        usageRow,
        refreshRows,
        onpick,
        onaction,
        onattention,
        onrefresh
    }: Props = $props();

    /**
     * Whether the command center has at least one row to show, or rows the Focus filter hides,
     * which its heading row then says.
     */
    const anything = $derived(
        hidden > 0 ||
            hasCommandRows({
                overdue: view.overdue,
                categories: view.categories,
                snoozed: view.snoozed,
                attention: attentionRows,
                fix: fixRows,
                glance: glanceRows,
                refresh: refreshRows
            })
    );

    /** Whether the heading row draws anything at its end. */
    const ended = $derived(usageRow.length > 0 || pillText() !== '' || hidden > 0);
</script>

{#snippet marked(text: string)}
    <RootChip record={{ root: text }} />
{/snippet}

{#snippet folder(row: TickerRow)}
    <FoldControl
        chevron
        name={rowWords(row)}
        open={row.fold === true}
        ontoggle={() => onfold(row.id)}
    />
{/snippet}

{#snippet end()}
    {#if hidden > 0}
        <span class="hidden">{t('focus.hidden', hidden)}</span>
    {/if}
    {#each usageRow as one (one.id)}
        <ToolButton
            label={one.label}
            glyph={t('views.usage_glyph')}
            onclick={() => openView('usage')}
        />
    {/each}
    {#if pillText() !== ''}
        <ToolButton label={pillText()} glyph="hpc" onclick={() => openView('hpc')} />
    {/if}
{/snippet}

{#snippet group(label: string, glyph: string, rows: TickerRow[])}
    {#if rows.length > 0}
        <TickerGroup
            {label}
            {glyph}
            runs={[{ key: label, rows }]}
            {onpick}
            {onaction}
            reveal
            kept={view.kept}
            {marked}
        />
    {/if}
{/snippet}

{#snippet listed(label: string, glyph: string, key: string, rows: TickerRow[])}
    {#if rows.length > 0}
        <TickerGroup {label} {glyph} runs={[{ key, rows }]} onpick={onattention} {folder} />
    {/if}
{/snippet}

{#snippet content()}
    <FoldHead
        glyph={t('focus.command.command_center_glyph')}
        title={t('focus.command.command_center')}
        name={t('focus.command.command_center')}
        {open}
        {ontoggle}
        end={ended ? end : undefined}
    />
    {#if open}
        <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
        {@render group(
            t('focus.command.grp_overdue_label'),
            t('focus.command.grp_overdue_glyph'),
            view.overdue
        )}
        <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
        {@render listed(
            t('focus.command.grp_attention_label'),
            t('focus.command.grp_attention_glyph'),
            'attention',
            attentionRows
        )}
        <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
        {@render listed(
            t('focus.command.grp_fix_label'),
            t('focus.command.grp_fix_glyph'),
            'fix',
            fixRows
        )}
        <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
        {@render listed(
            t('focus.command.grp_glance_label'),
            t('focus.command.grp_glance_glyph'),
            'glance',
            glanceRows
        )}
        {#if view.categories.length > 0}
            <!-- The group may run on into the second column, a category at a time. -->
            <TickerGroup
                label={t('focus.command.grp_deadlines_label')}
                glyph={t('focus.command.grp_deadlines_glyph')}
                runs={view.categories.map((one) => ({
                    key: one.category,
                    note: one.label,
                    rows: one.rows
                }))}
                split
                {onpick}
                {onaction}
                reveal
                kept={view.kept}
                {marked}
            />
        {/if}
        {#if refreshRows.length > 0}
            <TickerGroup
                label={t('focus.command.grp_refresh_label')}
                glyph={t('focus.command.refresh_glyph')}
                runs={[{ key: 'refresh', rows: refreshRows }]}
                onpick={onrefresh}
            />
        {/if}
        {#if view.snoozed.length > 0}
            <TickerGroup
                label={t('focus.command.snoozed', view.snoozed.length)}
                glyph={t('focus.command.snoozed_glyph')}
                runs={[{ key: 'snoozed', rows: view.snoozed }]}
                folded
                {onpick}
                {onaction}
                reveal
                kept={view.kept}
                {marked}
            />
        {/if}
    {/if}
{/snippet}

{#if anything}
    <!-- eslint-disable-next-line @typescript-eslint/no-unsafe-call -- svelte-check types the snippet TickerGroup.svelte's module script exports; the lint's parser does not read it -->
    {@render box('red', content)}
{/if}

<style>
    /* How many rows the Focus filter hides, at the end of the heading row in the heading's small
       muted words. */
    .hidden {
        font-size: var(--fs-xs);
        color: var(--muted-txt, var(--muted));
    }
</style>
