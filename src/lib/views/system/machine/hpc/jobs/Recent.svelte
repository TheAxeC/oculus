<script lang="ts">
    // Layer 3, view partial. Finished jobs are the group every grouping of a view is drawn as
    // (ui/controls/heads/GroupHead.svelte), headed with their count and folded in a new pane, the
    // fold standing as the pane holds it. They show memory and CPU efficiency tones with an
    // on-demand log action, drawn while the pointer is over the row or the focus is inside it. Rows
    // older than the queue carry the stale mark at the right end of the heading, which is drawn
    // even with no rows, so the mark shows; with no rows the group holds no jobs.
    //
    // In a wide pane the jobs are a table. In a narrow pane (`narrow`, which Hpc.svelte measures)
    // each job is two lines (JobRow.svelte): its name, its id and Log, then its state in its
    // colour, its exit code and its elapsed time. Its memory and CPU, each the efficiency label the
    // table draws, and its end are the row's hover words, one "Label: value" line each under the
    // column words of the table, and the lines of the row's fold. The folds are this list's own
    // (`rowFolds`), kept while the pane swaps the rows for the table and back and while a failed
    // read keeps the rows, and never written to the pane's saved state.
    import GroupHead from '$lib/ui/controls/heads/GroupHead.svelte';
    import StaleMark from '../StaleMark.svelte';
    import Tag from '$lib/ui/controls/Tag.svelte';
    import Table from '$lib/ui/display/table/Table.svelte';
    import { type Column, cellText } from '$lib/ui/display/table/table-rows';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import JobRow from './JobRow.svelte';
    import { rowFolds } from './folds.svelte';
    import {
        efficiencyTone,
        type HpcRecent,
        type HpcViewState
    } from '$lib/state/system/machine/hpc/hpc';
    import { t } from '$lib/state/shared/words/text';
    let {
        rows,
        stale,
        live,
        narrow,
        held,
        onheld,
        onlog
    }: {
        rows: HpcRecent[];
        /**
         * The time the rows came from when they are older than the queue, null when no poll has
         * read them since the server started, and undefined when they are the queue's.
         */
        stale?: string | null;
        /**
         * Whether the cluster is answering; a control that would run a doomed ssh command is shown
         * and not pressable.
         */
        live: boolean;
        /** Whether the pane is narrower than its bound, which draws each job in two lines. */
        narrow: boolean;
        /** The folds as this pane holds them. */
        held: HpcViewState;
        /** Keep the folds' new state in the pane's instance state. */
        onheld: (next: HpcViewState) => void;
        onlog: (id: string) => void;
    } = $props();
    const columns: Column[] = [
        { key: 'job', label: t('hpc.col_job') },
        { key: 'name', label: t('hpc.col_name') },
        { key: 'state', label: t('hpc.col_state') },
        { key: 'exit', label: t('hpc.col_exit') },
        { key: 'elapsed', label: t('hpc.col_elapsed') },
        { key: 'mem', label: t('hpc.col_mem') },
        { key: 'cpu', label: t('hpc.col_cpu') },
        { key: 'end', label: t('hpc.col_end') },
        { key: 'actions', label: t('hpc.col_actions') }
    ];
    const tableRows = $derived(
        rows.map((row) => ({
            ...row,
            job: row.id,
            mem: row.memPct,
            cpu: row.cpuPct,
            actions: row.id
        }))
    );

    /** The folds of the narrow rows, by job id. */
    const folds = rowFolds(() => rows.map((row) => row.id));

    /** A finished state's colour: green for completed, slate for cancelled, red for the rest. */
    function stateColour(state: string): string {
        return state === 'COMPLETED' ? 'green' : state === 'CANCELLED' ? 'slate' : 'red';
    }

    /** The memory's efficiency words, or the word for none when sacct gave no figure. */
    function memoryWords(row: Pick<HpcRecent, 'memPct' | 'memUsed' | 'memReq'>): string {
        return row.memPct === null
            ? t('hpc.none')
            : t('hpc.memory_efficiency', row.memUsed, row.memReq, row.memPct);
    }

    /** The CPU's efficiency words, or the word for none when sacct gave no figure. */
    function cpuWords(pct: number | null): string {
        return pct === null ? t('hpc.none') : t('hpc.percent', pct);
    }

    /** The end, or the word for none when sacct gave none. */
    function endWords(end: string): string {
        return end === '' ? t('hpc.none') : end;
    }

    /** A narrow row's hover words: its memory, its CPU and its end. */
    function hoverOf(row: HpcRecent): string {
        return [
            t('hpc.field_line', t('hpc.col_mem'), memoryWords(row)),
            t('hpc.field_line', t('hpc.col_cpu'), cpuWords(row.cpuPct)),
            t('hpc.field_line', t('hpc.col_end'), endWords(row.end))
        ].join('\n');
    }
</script>

{#snippet log(id: string)}
    <ToolButton
        small
        label={t('hpc.log')}
        disabled={!live}
        title={live ? undefined : t('hpc.controls_offline')}
        onclick={() => onlog(id)}
    />
{/snippet}

{#snippet cell(row: Record<string, unknown>, column: Column)}
    {#if column.key === 'state'}
        <Tag label={String(row.state)} tone={stateColour(String(row.state))} />
    {:else if column.key === 'mem'}
        <Tag
            label={memoryWords({
                memPct: row.memPct as number | null,
                memUsed: String(row.memUsed),
                memReq: String(row.memReq)
            })}
            tone={efficiencyTone(row.memPct as number | null)}
        />
    {:else if column.key === 'cpu'}
        <Tag
            label={cpuWords(row.cpuPct as number | null)}
            tone={efficiencyTone(row.cpuPct as number | null)}
        />
    {:else if column.key === 'actions'}
        <span class="reveal">
            <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
            {@render log(cellText(row.id))}
        </span>
    {:else}
        {cellText(row[column.key])}
    {/if}
{/snippet}
{#if rows.length || stale !== undefined}
    <GroupHead
        data-recent
        label={t('hpc.recent_title')}
        count={rows.length}
        open={held.recent}
        ontoggle={() => onheld({ ...held, recent: !held.recent })}
    >
        {#snippet actions()}
            <StaleMark {stale} />
        {/snippet}
        {#if rows.length && narrow}
            <ul>
                {#each rows as row (row.id)}
                    <JobRow job={row} {folds} hover={hoverOf(row)}>
                        {#snippet controls()}
                            <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                            {@render log(row.id)}
                        {/snippet}
                        {#snippet second()}
                            <Tag label={row.state} tone={stateColour(row.state)} />
                            <span>{row.exit}</span>
                            <span>{row.elapsed}</span>
                        {/snippet}
                        {#snippet fields()}
                            <!-- A line with an empty value is its label and colon; the efficiency
                                 label is the value, drawn after it as the table draws it. -->
                            <span class="tagged">
                                {t('hpc.field_line', t('hpc.col_mem'), '')}
                                <Tag label={memoryWords(row)} tone={efficiencyTone(row.memPct)} />
                            </span>
                            <span class="tagged">
                                {t('hpc.field_line', t('hpc.col_cpu'), '')}
                                <Tag
                                    label={cpuWords(row.cpuPct)}
                                    tone={efficiencyTone(row.cpuPct)}
                                />
                            </span>
                            <span>{t('hpc.field_line', t('hpc.col_end'), endWords(row.end))}</span>
                        {/snippet}
                    </JobRow>
                {/each}
            </ul>
        {:else if rows.length}
            <div class="scroll">
                <Table {columns} rows={tableRows} rowKey="id" {cell} />
            </div>
        {/if}
    </GroupHead>
{/if}

<style>
    /* A table wider than the pane scrolls inside its own box. A box that scrolls sideways is the
       box the header row sticks in, and it never scrolls up or down, so the header row stands at
       its top: offset by the group's heading strip, as Table.svelte offsets it in the view's own
       scroller, it would sit over the first row. */
    .scroll {
        --group-strip: 0px;
        min-width: 0;
        overflow-x: auto;
    }

    /* A row's control is drawn while the pointer is over the row or the focus is inside it, and
       always where nothing hovers. It stays in the layout and in the tab order while clear. */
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
        opacity: var(--row-reveal);
        transition: opacity 120ms ease-out;
    }

    /* A line whose value is an efficiency label: its label, then the label in its colour. */
    .tagged {
        display: flex;
        align-items: center;
        gap: 6px;
        min-width: 0;
    }
</style>
