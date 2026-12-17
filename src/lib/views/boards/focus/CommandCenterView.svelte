<script lang="ts">
    // Layer 3, focus view partial. Command-center groups and their actions live here because visual
    // grouping changes independently of ticker calculation and writes. The groups are Overdue,
    // Needs attention, Deadlines & dates, Refresh live data and Snoozed: the dates the records hold
    // and the lines of the feeds, the follow-ups and the subtasks being the tasks section's. The
    // groups and the box they stand in, with its red left edge, are drawn by
    // ui/display/ticker/TickerGroup.svelte, so their look is written there once; this file keeps
    // the look of its own content, the Needs attention group's lines of projects behind their
    // documents and of projects no lane shows, and the fold control of that group's lines that
    // fold, the chevron after its words (ui/controls/heads/FoldControl.svelte). Needs attention
    // draws the views' lines handed before those two lines (`attentionRows`), then the two, then
    // the views' lines handed after them (`laterRows`). The heading row ends with how many rows the
    // Focus filter hides, when it hides any, one button per usage account with a window read, and
    // the live HPC pill, the usage buttons drawn as the pill is.

    import Glyph from '$lib/ui/display/Glyph.svelte';
    import Ticker from '$lib/ui/display/ticker/Ticker.svelte';
    import TickerGroup, { box } from '$lib/ui/display/ticker/TickerGroup.svelte';
    import { rowWords, type TickerRow } from '$lib/ui/display/ticker/ticker-rows';
    import RootChip from '$lib/views/shared/card/RootChip.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import { hasCommandRows, type Ticker as FocusTicker } from '$lib/state/boards/ticker';
    import { plural, t } from '$lib/state/shared/words/text';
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
        week: FocusTicker | null;
        view: ViewRows;
        /** Whether the section is open, and the control on its heading that folds it. */
        open: boolean;
        ontoggle: () => void;
        /** How many rows the Focus filter hides, said on the heading row when any. */
        hidden: number;
        /** The views' lines of Needs attention before its two own lines, and those after them. */
        attentionRows: TickerRow[];
        laterRows: TickerRow[];
        /** The press of the fold control of a line of Needs attention, by its row's id. */
        onfold: (id: string) => void;
        /** The buttons of the usage accounts, each by its id with its words. */
        usageRow: { id: string; label: string }[];
        refreshRows: TickerRow[];
        onproject: (id: string) => void;
        onpick: (id: string) => void;
        onaction: (id: string, action: string) => void | Promise<void>;
        onattention: (id: string) => void;
        onrefresh: (id: string) => void;
    };

    let {
        week,
        view,
        open,
        ontoggle,
        hidden,
        attentionRows,
        laterRows,
        onfold,
        usageRow,
        refreshRows,
        onproject,
        onpick,
        onaction,
        onattention,
        onrefresh
    }: Props = $props();

    /**
     * Whether the command center has at least one row or behind-project group to show, or rows the
     * Focus filter hides, which its heading row then says.
     */
    const anything = $derived(
        hidden > 0 ||
            hasCommandRows(
                {
                    overdue: view.overdue,
                    categories: view.categories,
                    snoozed: view.snoozed,
                    attention: [...attentionRows, ...laterRows],
                    refresh: refreshRows
                },
                week
            )
    );

    /**
     * Whether the Needs attention group shows: it has a view's line, the row of manifests behind
     * their docs or the row of the projects no lane shows.
     */
    const needsAttention = $derived(
        attentionRows.length > 0 ||
            laterRows.length > 0 ||
            (week?.behind ?? null) !== null ||
            (week?.unplaced ?? null) !== null
    );

    /** Whether the heading row draws anything at its end. */
    const ended = $derived(usageRow.length > 0 || pillText() !== '' || hidden > 0);

    /** The manifest noun for the behind-project line, in the form of its count. */
    function manifestWord(count: number): string {
        return plural('focus.command.manifests', count);
    }
</script>

{#snippet links(projects: { id: string; label: string; days?: number }[], more: number)}
    {#each projects as project (project.id)}
        <span class="link">
            <ToolButton
                plain
                label={project.label}
                title={project.days === undefined
                    ? undefined
                    : t('project.card.stale_behind', project.days)}
                onclick={() => onproject(project.id)}
            />
        </span>
    {/each}
    {#if more > 0}
        <span class="more">{t('focus.command.more', more)}</span>
    {/if}
{/snippet}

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

{#snippet after()}
    <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
    {@render behind()}
    {#if laterRows.length > 0}
        <Ticker rows={laterRows} onpick={onattention} {folder} />
    {/if}
{/snippet}

{#snippet behind()}
    {#if week?.behind}
        <div class="behind">
            <span class="lead"
                ><Glyph name={t('board.stale_glyph')} />
                <b>{week.behind.count} {manifestWord(week.behind.count)}</b></span
            >
            {t('focus.command.behind_refresh')}
            <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
            {@render links(week.behind.projects, week.behind.more)}
        </div>
    {/if}
    {#if week?.unplaced}
        <div class="behind">
            <span class="lead"
                ><Glyph name={t('focus.command.unplaced_glyph')} />
                <b>{week.unplaced.count}</b></span
            >
            <span>{plural('focus.command.unplaced', week.unplaced.count)}</span>
            <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
            {@render links(week.unplaced.projects, week.unplaced.more)}
        </div>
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
        {#if needsAttention}
            <TickerGroup
                label={t('focus.command.grp_attention_label')}
                glyph={t('focus.command.grp_attention_glyph')}
                runs={attentionRows.length > 0 ? [{ key: 'attention', rows: attentionRows }] : []}
                onpick={onattention}
                {folder}
                {after}
            />
        {/if}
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
    /* A needs-attention line is one sentence that wraps as text: the glyph and the count at its
       start, kept on one line together, the projects at its end, each piece kept in its place on a
       narrow pane. It is a row of the Command Center, so it takes a ticker row's height, size and
       line (`Ticker.svelte`), and the project links inherit them. */
    /* How many rows the Focus filter hides, at the end of the heading row in the heading's small
       muted words. */
    .hidden {
        font-size: var(--fs-xs);
        color: var(--muted-txt, var(--muted));
    }

    .behind {
        min-height: calc(18px * var(--text-scale, 1));
        font-size: var(--fs-xs);
        line-height: calc(14px * var(--text-scale, 1));
    }
    .lead {
        white-space: nowrap;
    }
    .behind > .link,
    .behind > .more {
        margin-left: 5px;
    }

    /* A project behind its documents opens from its name, drawn as a link: the accent colour, an
       underline under the pointer and with the focus. */
    .link {
        color: var(--accent-txt, var(--accent));
    }
    .link:hover,
    .link:focus-within {
        text-decoration: underline;
    }
</style>
