<script lang="ts">
    // Layer 3, view partial. The jobs of one section of a cluster's queue in Live HPC, Pending or
    // Running (Cluster.svelte splits the queue), with cancellation behind Confirm and the log of a
    // running job. A section with no job says so with the Empty primitive.
    //
    // In a wide pane the jobs are the Table primitive's rows, every squeue field a column, State,
    // Start and Reason right after Name, and a row's controls at its right end (Shown.svelte). The
    // GPU column says a running job's GPU use and memory as the poll last read them on the job's
    // node, else the count of GPUs the job asks for (job-words.ts `queueGpu`). In a
    // narrow pane (`narrow`, which Hpc.svelte measures) each job is one line drawn as a session row
    // (JobLine.svelte): a dot in its state colour, its name, its array task, and its time over its
    // limit at the right. A press on the line opens its details under it (job-words.ts
    // `queueDetails`): a pending job's Job, Start, Reason, Partition and Asks, a running job's Job,
    // Started, Partition and Asks, and a GPU line for a running job that asks for a GPU, with each
    // GPU's use and memory as the poll last read them on the job's node. Which lines are open is
    // this list's own, kept while the pane swaps the lines for the table and back, and never
    // written to the pane's saved state.
    import Tag from '$lib/ui/controls/Tag.svelte';
    import Confirm from '$lib/ui/controls/confirm/Confirm.svelte';
    import Meter from '$lib/ui/display/meters/Meter.svelte';
    import { type Column, cellText } from '$lib/ui/display/table/table-rows';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import Shown from './Shown.svelte';
    import LogButton from './LogButton.svelte';
    import JobLine from './JobLine.svelte';
    import {
        startLabel,
        stateTone,
        walltimeFraction,
        type HpcJob
    } from '$lib/state/system/machine/hpc/hpc';
    import {
        arrayTask,
        dotTone,
        queueDetails,
        queueEnd,
        queueGpu
    } from '$lib/state/system/machine/hpc/job-words';
    import { t } from '$lib/state/shared/words/text';
    let {
        rows,
        pending,
        live,
        narrow,
        onlog,
        oncancel
    }: {
        rows: HpcJob[];
        /** Whether the section is Pending, whose details say Start and Reason, else Running. */
        pending: boolean;
        /**
         * Whether the cluster is answering; a control that would run a doomed ssh command is shown
         * and not pressable.
         */
        live: boolean;
        /** Whether the pane is narrower than its bound, which draws each job as one line. */
        narrow: boolean;
        onlog: (id: string) => void;
        oncancel: (id: string) => void;
    } = $props();
    let asking: string | null = $state(null);
    /** The jobs whose details are open, by id. */
    let opened: string[] = $state([]);
    const columns: Column[] = [
        { key: 'id', label: t('hpc.col_job') },
        { key: 'name', label: t('hpc.col_name') },
        { key: 'state', label: t('hpc.col_state') },
        { key: 'start', label: t('hpc.col_start') },
        { key: 'reason', label: t('hpc.col_reason') },
        { key: 'partition', label: t('hpc.col_partition') },
        { key: 'time', label: t('hpc.col_time') },
        { key: 'limit', label: t('hpc.col_limit') },
        { key: 'used', label: t('hpc.col_used') },
        { key: 'nodes', label: t('hpc.col_nodes') },
        { key: 'cpus', label: t('hpc.col_cpu') },
        { key: 'gpus', label: t('hpc.col_gpu_col') },
        { key: 'mem', label: t('hpc.col_mem') },
        { key: 'priority', label: t('hpc.col_prio') }
    ];

    /** A value as the queue shows it: the word for none when the cluster left it empty. */
    const filled = (value: string): string => (value === '' ? t('hpc.none') : value);
    /** The used fraction's words: its percentage. */
    const percent = (fraction: number): string => t('hpc.percent', Math.round(fraction * 100));

    /** One row as the table draws it: the words of the dashes already filled in. */
    const tableRows = $derived(
        rows.map((row) => ({
            ...row,
            used: walltimeFraction(row),
            gpus: queueGpu(row),
            mem: filled(row.mem),
            priority: filled(row.priority),
            start: filled(startLabel(row.start))
        }))
    );

    /** Open or close one job's details. */
    function toggle(id: string): void {
        opened = opened.includes(id) ? opened.filter((one) => one !== id) : [...opened, id];
    }
</script>

{#snippet buttons(id: string, state: string, tabindex = 0)}
    <ToolButton
        label={t('hpc.cancel_ok')}
        glyph="job_cancel"
        disabled={!live}
        {tabindex}
        title={live ? undefined : t('hpc.controls_offline')}
        onclick={() => (asking = id)}
    />
    {#if state === 'RUNNING'}
        <LogButton {live} {tabindex} onclick={() => onlog(id)} />
    {/if}
{/snippet}

{#snippet rowControls(row: Record<string, unknown>)}
    <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
    {@render buttons(cellText(row.id), cellText(row.state))}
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
    {:else}
        {cellText(row[column.key])}
    {/if}
{/snippet}

{#snippet line(job: HpcJob)}
    <JobLine
        name={job.name === '' ? job.id : job.name}
        task={arrayTask(job.id)}
        tone={dotTone(job.state, false)}
        end={queueEnd(job)}
        details={queueDetails(job, pending)}
        open={opened.includes(job.id)}
        ontoggle={() => toggle(job.id)}
    >
        {#snippet controls(tabindex: number)}
            <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
            {@render buttons(job.id, job.state, tabindex)}
        {/snippet}
    </JobLine>
{/snippet}

<Shown
    {rows}
    empty={pending ? t('hpc.no_pending') : t('hpc.no_running')}
    {narrow}
    {columns}
    {tableRows}
    {cell}
    controls={rowControls}
    {line}
/>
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
