<script lang="ts">
    // Layer 3, view partial. The rows of one cluster's Finished section in Live HPC: every job the
    // scheduler's accounting holds for the window of `slurm.days` (the section's heading carries
    // the window's box, Days.svelte, and the count), newest first, each with its outcome, its time,
    // its memory and CPU efficiency and its log. A section with no job says so with the Empty
    // primitive. Every row is drawn: the view has no windowed list.
    //
    // In a wide pane the jobs are the Table primitive's rows: the job, its name, its state in its
    // colour (Completed green, Cancelled grey, every other end state red), its exit code, its run
    // time, its memory and CPU efficiency each in its tone, the GPUs it held with their use and
    // memory where the cluster records them (job-words.ts `finishedGpu`), and its start and its end
    // (`finishedTime`), with a row's Log at its right end (Shown.svelte). In a narrow pane
    // (`narrow`, which Hpc.svelte measures) each job is one line drawn as a session row
    // (JobLine.svelte): a dot in its outcome's colour, its name, its array task, and at the right
    // its run time when it completed, else its end word in its colour. A press on the line opens
    // its details under it (job-words.ts `finishedDetails`): Job, State with a non-zero exit, Ran,
    // Started, Ended, Memory and CPU use in their tones, Partition, and for a job that held a GPU a
    // GPU line with the count and type it held and, where the cluster records them, their use and
    // memory. Which lines are open is this list's own and never written to the pane's saved state.
    import Tag from '$lib/ui/controls/Tag.svelte';
    import { type Column, cellText } from '$lib/ui/display/table/table-rows';
    import Shown from './Shown.svelte';
    import LogButton from './LogButton.svelte';
    import JobLine from './JobLine.svelte';
    import { efficiencyTone, outcomeTone, type HpcRecent } from '$lib/state/system/machine/hpc/hpc';
    import {
        arrayTask,
        dotTone,
        finishedDetails,
        finishedEnd,
        finishedGpu,
        finishedTime
    } from '$lib/state/system/machine/hpc/job-words';
    import { t } from '$lib/state/shared/words/text';
    let {
        rows,
        live,
        narrow,
        onlog
    }: {
        rows: HpcRecent[];
        /**
         * Whether the cluster is answering; a control that would run a doomed ssh command is shown
         * and not pressable.
         */
        live: boolean;
        /** Whether the pane is narrower than its bound, which draws each job as one line. */
        narrow: boolean;
        onlog: (id: string) => void;
    } = $props();
    /** The jobs whose details are open, by id. */
    let opened: string[] = $state([]);
    const columns: Column[] = [
        { key: 'job', label: t('hpc.col_job') },
        { key: 'name', label: t('hpc.col_name') },
        { key: 'state', label: t('hpc.col_state') },
        { key: 'exit', label: t('hpc.col_exit') },
        { key: 'elapsed', label: t('hpc.col_elapsed') },
        { key: 'mem', label: t('hpc.col_mem') },
        { key: 'cpu', label: t('hpc.col_cpu') },
        { key: 'gpu', label: t('hpc.col_gpu_col') },
        { key: 'start', label: t('hpc.col_started') },
        { key: 'end', label: t('hpc.col_end') }
    ];
    const tableRows = $derived(
        rows.map((row) => ({
            ...row,
            job: row.id,
            mem: row.memPct,
            cpu: row.cpuPct,
            gpu: finishedGpu(row),
            start: finishedTime(row.start),
            end: finishedTime(row.end)
        }))
    );

    /** Open or close one job's details. */
    function toggle(id: string): void {
        opened = opened.includes(id) ? opened.filter((one) => one !== id) : [...opened, id];
    }
</script>

{#snippet log(id: string, tabindex = 0)}
    <LogButton {live} {tabindex} onclick={() => onlog(id)} />
{/snippet}

{#snippet rowControls(row: Record<string, unknown>)}
    <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
    {@render log(cellText(row.id))}
{/snippet}

{#snippet cell(row: Record<string, unknown>, column: Column)}
    {#if column.key === 'state'}
        <Tag label={cellText(row.state)} tone={outcomeTone(cellText(row.state))} />
    {:else if column.key === 'mem'}
        <Tag
            label={row.memPct === null
                ? t('hpc.none')
                : t(
                      'hpc.memory_efficiency',
                      cellText(row.memUsed),
                      cellText(row.memReq),
                      Number(row.memPct)
                  )}
            tone={efficiencyTone(row.memPct as number | null)}
        />
    {:else if column.key === 'cpu'}
        <Tag
            label={row.cpuPct === null ? t('hpc.none') : t('hpc.percent', Number(row.cpuPct))}
            tone={efficiencyTone(row.cpuPct as number | null)}
        />
    {:else}
        {cellText(row[column.key])}
    {/if}
{/snippet}

{#snippet line(row: HpcRecent)}
    <JobLine
        name={row.name === '' ? row.id : row.name}
        task={arrayTask(row.id)}
        tone={dotTone(row.state, true)}
        end={finishedEnd(row)}
        details={finishedDetails(row)}
        open={opened.includes(row.id)}
        ontoggle={() => toggle(row.id)}
    >
        {#snippet controls(tabindex: number)}
            <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
            {@render log(row.id, tabindex)}
        {/snippet}
    </JobLine>
{/snippet}

<Shown
    {rows}
    empty={t('hpc.no_finished')}
    {narrow}
    {columns}
    {tableRows}
    {cell}
    controls={rowControls}
    {line}
/>
