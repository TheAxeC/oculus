<script lang="ts">
    // Layer 3, view partial. The queue exposes every squeue field, with cancellation behind Confirm
    // and logs limited to running jobs. An empty queue is said with the Empty primitive. In a wide
    // pane the rows are the Table primitive's, so a row is one line of the tree's row height; a
    // row's controls are drawn while the pointer is over the row or the focus is inside it.
    //
    // In a narrow pane (`narrow`, which Hpc.svelte measures) each job is two lines (JobRow.svelte):
    // its name, its id and its controls, then its state in its colour, its time over its limit and
    // its partition, muted. The used fraction, the nodes, CPUs, GPUs, memory, priority, start and
    // reason are the row's hover words, one "Label: value" line each under the column words of the
    // table, the used fraction as its percentage, and the lines of the row's fold, the used
    // fraction there as the table's bar. A field the cluster left empty reads as the table's word
    // for none. The folds are this list's own (`rowFolds`), kept while the pane swaps the rows for
    // the table and back and while a failed read keeps the rows, and never written to the pane's
    // saved state.
    import Tag from '$lib/ui/controls/Tag.svelte';
    import Empty from '$lib/ui/frame/Empty.svelte';
    import Confirm from '$lib/ui/controls/confirm/Confirm.svelte';
    import Meter from '$lib/ui/display/meters/Meter.svelte';
    import Table from '$lib/ui/display/table/Table.svelte';
    import { type Column, cellText } from '$lib/ui/display/table/table-rows';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import JobRow from './JobRow.svelte';
    import { rowFolds } from './folds.svelte';
    import {
        startLabel,
        stateTone,
        walltimeFraction,
        type HpcJob
    } from '$lib/state/system/machine/hpc/hpc';
    import { t } from '$lib/state/shared/words/text';
    let {
        rows,
        live,
        narrow,
        onlog,
        oncancel
    }: {
        rows: HpcJob[];
        /**
         * Whether the cluster is answering; a control that would run a doomed ssh command is shown
         * and not pressable.
         */
        live: boolean;
        /** Whether the pane is narrower than its bound, which draws each job in two lines. */
        narrow: boolean;
        onlog: (id: string) => void;
        oncancel: (id: string) => void;
    } = $props();
    let asking: string | null = $state(null);
    const columns: Column[] = [
        { key: 'id', label: t('hpc.col_job') },
        { key: 'name', label: t('hpc.col_name') },
        { key: 'partition', label: t('hpc.col_partition') },
        { key: 'state', label: t('hpc.col_state') },
        { key: 'time', label: t('hpc.col_time') },
        { key: 'limit', label: t('hpc.col_limit') },
        { key: 'used', label: t('hpc.col_used') },
        { key: 'nodes', label: t('hpc.col_nodes') },
        { key: 'cpus', label: t('hpc.col_cpu') },
        { key: 'gpus', label: t('hpc.col_gpu_col') },
        { key: 'mem', label: t('hpc.col_mem') },
        { key: 'priority', label: t('hpc.col_prio') },
        { key: 'start', label: t('hpc.col_start') },
        { key: 'reason', label: t('hpc.col_reason') },
        { key: 'actions', label: t('hpc.col_actions') }
    ];
    /** The column words by the column's key, which a narrow row's field lines are labelled with. */
    const words: Record<string, string> = Object.fromEntries(
        columns.map((column) => [column.key, column.label])
    );
    /** The fields a narrow row shows after the used fraction, in the table's order. */
    const FOLDED = ['nodes', 'cpus', 'gpus', 'mem', 'priority', 'start', 'reason'] as const;

    /** A value as the queue shows it: the word for none when the cluster left it empty. */
    const filled = (value: string): string => (value === '' ? t('hpc.none') : value);
    /** The used fraction's words: its percentage. */
    const percent = (fraction: number): string => t('hpc.percent', Math.round(fraction * 100));

    /** One row as the table draws it: the words of the dashes already filled in. */
    const tableRows = $derived(
        rows.map((row) => ({
            ...row,
            used: walltimeFraction(row),
            gpus: filled(row.gpus),
            mem: filled(row.mem),
            priority: filled(row.priority),
            start: filled(startLabel(row.start)),
            actions: row.id
        }))
    );

    /** The folds of the narrow rows, by job id. */
    const folds = rowFolds(() => rows.map((row) => row.id));

    /** One field of a narrow row after the used fraction, as its line says it. */
    function foldedLine(row: HpcJob, key: (typeof FOLDED)[number]): string {
        const value = key === 'start' ? startLabel(row.start) : row[key];
        return t('hpc.field_line', words[key], filled(value));
    }

    /** A narrow row's hover words: the used fraction as its percentage, then the other fields. */
    function hoverOf(row: HpcJob): string {
        const used = walltimeFraction(row);
        return [
            t('hpc.field_line', words.used, used === null ? t('hpc.none') : percent(used)),
            ...FOLDED.map((key) => foldedLine(row, key))
        ].join('\n');
    }
</script>

{#snippet actions(id: string, state: string)}
    <ToolButton
        small
        label={t('hpc.cancel_ok')}
        disabled={!live}
        title={live ? undefined : t('hpc.controls_offline')}
        onclick={() => (asking = id)}
    />
    {#if state === 'RUNNING'}
        <ToolButton
            small
            label={t('hpc.log')}
            disabled={!live}
            title={live ? undefined : t('hpc.controls_offline')}
            onclick={() => onlog(id)}
        />
    {/if}
{/snippet}

{#snippet cell(row: Record<string, unknown>, column: Column)}
    {#if column.key === 'state'}
        <Tag label={cellText(row.state)} tone={stateTone(cellText(row.state))} />
    {:else if column.key === 'used'}
        {#if typeof row.used === 'number'}
            <Meter value={row.used} label={t('hpc.walltime')} text={percent(row.used)} />
        {:else}
            {t('hpc.none')}
        {/if}
    {:else if column.key === 'actions'}
        <span class="reveal">
            <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
            {@render actions(cellText(row.id), cellText(row.state))}
        </span>
    {:else}
        {cellText(row[column.key])}
    {/if}
{/snippet}

{#if rows.length === 0}
    <Empty message={t('hpc.no_jobs')} />
{:else if narrow}
    <ul>
        {#each rows as row (row.id)}
            {@const used = walltimeFraction(row)}
            <JobRow job={row} {folds} hover={hoverOf(row)}>
                {#snippet controls()}
                    <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                    {@render actions(row.id, row.state)}
                {/snippet}
                {#snippet second()}
                    <Tag label={row.state} tone={stateTone(row.state)} />
                    <span>{t('hpc.time_over_limit', row.time, row.limit)}</span>
                    <span class="muted">{row.partition}</span>
                {/snippet}
                {#snippet fields()}
                    {#if used === null}
                        <span>{t('hpc.field_line', words.used, t('hpc.none'))}</span>
                    {:else}
                        <!-- The line with an empty value is its label and colon; the bar is the
                             value, drawn after it as the table draws it. -->
                        <span class="used">
                            {t('hpc.field_line', words.used, '')}
                            <span class="bar">
                                <Meter
                                    value={used}
                                    label={t('hpc.walltime')}
                                    text={percent(used)}
                                />
                            </span>
                        </span>
                    {/if}
                    {#each FOLDED as key (key)}
                        <span>{foldedLine(row, key)}</span>
                    {/each}
                {/snippet}
            </JobRow>
        {/each}
    </ul>
{:else}
    <div class="scroll">
        <Table {columns} rows={tableRows} rowKey="id" {cell} />
    </div>
{/if}
{#if asking}
    <Confirm
        message={t('hpc.cancel_confirm', asking)}
        confirm={t('hpc.cancel_ok')}
        cancel={t('ui.confirm_cancel')}
        onconfirm={() => {
            const id = asking ?? '';
            asking = null;
            oncancel(id);
        }}
        oncancel={() => (asking = null)}
    />
{/if}

<style>
    /* A table wider than the pane scrolls inside its own box. */
    .scroll {
        min-width: 0;
        overflow-x: auto;
    }

    /* A row's controls are drawn while the pointer is over the row or the focus is inside it, and
       always where nothing hovers. They stay in the layout and in the tab order while clear. */
    .scroll :global(tr) {
        --row-reveal: 0;
    }

    .scroll :global(tr:hover),
    .scroll :global(tr:focus-within) {
        --row-reveal: 1;
    }

    @media (hover: none) {
        .scroll :global(tr) {
            --row-reveal: 1;
        }
    }

    .reveal {
        display: inline-flex;
        gap: 4px;
        opacity: var(--row-reveal);
        transition: opacity 120ms ease-out;
    }

    .muted {
        color: var(--muted-txt, var(--muted));
    }

    /* The used fraction's line: its label, then the bar and its percentage, at most 12em wide so
       the bar keeps the length of a short field's words. */
    .used {
        display: flex;
        align-items: center;
        gap: 6px;
    }

    .bar {
        flex: 0 1 12em;
        min-width: 0;
    }
</style>
