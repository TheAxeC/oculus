<script lang="ts">
    // Layer 3, view partial. One cluster's section of Live HPC, under the cluster's name: its head
    // (Head.svelte) with its status and its own refresh, what its connection resolves to (the
    // `hostname`, `user`, `port` and `identityfile` that `ssh -G` printed for the options the poll
    // connects with, or why `ssh -G` could not read it while no error box says the cause), its
    // capacity, queue, recent jobs, quota, Login node and one selected log. In a pane narrower than
    // its bound (`narrow`, which Hpc.svelte measures and hands down) the connection's sentence is
    // one line cut with an ellipsis, its whole words its hover words and shown while the keyboard's
    // focus is on it, which it can take; the capacity, the queue, the recent jobs and the Login
    // node draw their rows in two lines. The refresh control is in the head while the poll answers,
    // and is the retry of the error box while it fails; the box says which of the three failures it
    // is, with the kind and the fix of the hub's `connections.failures` row that told it apart when
    // one did, or, when the cluster answered for the queue and Slurm did not for a table, that the
    // tables marked stale are older than the queue. While the queue is this poll's the queue's
    // controls, the log and the Login node section stay live. While the queue is not this poll's,
    // Capacity, Quota, Jobs and Recent are each drawn only when they hold kept rows or, for
    // Capacity and Recent, when the payload names them in `stale`, so no empty queue is shown for a
    // cluster that did not answer. A table the payload names in `stale` carries its mark in its
    // heading, and with no rows it draws its heading and mark alone, whatever the status. Every
    // press names this cluster, so a cancel or a log reaches the job on the cluster its row came
    // from.
    //
    // Both refresh controls carry the refresh glyph and turn while the HPC store's `refreshing`
    // says a press of this cluster's refresh waits for its answer, so a press in the head whose
    // poll then fails leaves the error box's retry turning until the answer. The read of a log is
    // this section's own, and the log's tail turns while it runs: the answer of a read that a later
    // one replaced, or whose box was closed while it ran, is dropped, a press while that log is
    // read sends nothing, and a read that fails leaves the box saying so.
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import Empty from '$lib/ui/frame/Empty.svelte';
    import Head from './Head.svelte';
    import Capacity from './Capacity.svelte';
    import Jobs from './jobs/Jobs.svelte';
    import Log from './Log.svelte';
    import Login from './Login.svelte';
    import Quota from './Quota.svelte';
    import Recent from './jobs/Recent.svelte';
    import Tooltip from '$lib/ui/menu/Tooltip.svelte';
    import { t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';
    import {
        failureWords,
        queueIsCurrent,
        type HpcPayload,
        type HpcViewState
    } from '$lib/state/system/machine/hpc/hpc';

    let {
        data,
        narrow,
        held,
        onheld
    }: {
        data: HpcPayload;
        /** Whether the pane is narrower than its bound, which every part below draws by. */
        narrow: boolean;
        /** The folds of the pane, which every cluster's section draws alike. */
        held: HpcViewState;
        onheld: (next: HpcViewState) => void;
    } = $props();

    const {
        hpc: { command, jobLog, refresh, refreshing }
    } = useState();

    /** Whether the queue on screen is this poll's, so the controls asking the cluster are live. */
    const live = $derived(queueIsCurrent(data));
    /** Whether a press of this cluster's refresh waits for its answer. */
    const turning = $derived(refreshing(data.resource));
    let logId = $state('');
    let logStatus = $state('');
    let logOutput = $state('');
    /** Counts each log read and each close of the box; an earlier read's answer is dropped. */
    let logAsk = 0;

    /**
     * The words of a failed poll, for the error box and the Login node section: the kind and the
     * fix of the row that told the failure apart, else the failure's own sentence, and the hint
     * under it as code when there is one (ssh's line, Slurm's message or the poll's). While there
     * is no host to ask, the hint is the sentence for why and stands alone.
     */
    function failureMessage(payload: HpcPayload): string {
        const { hint, host, failure } = payload;
        if (host === '' && hint !== undefined && hint !== '') return hint;
        const sentence =
            failure === undefined
                ? (failureWords(payload)?.sentence ?? '')
                : t('hpc.failure_told', failure.kind, failure.fix);
        return hint === undefined || hint === ''
            ? sentence
            : t('hpc.unreachable_detail', sentence, hint);
    }

    /** Whether the poll's failure is drawn, in the error box. */
    const failed = $derived(data.status !== 'starting' && data.status !== 'ok');

    /**
     * What the connection resolves to, in one line, or empty before `ssh -G` answered. A
     * resolution that failed is not drawn while the error box is, since the box says the cause and
     * a second line would say it again; one that succeeded is drawn whatever the poll answers.
     */
    const resolution = $derived.by(() => {
        const read = data.resolution;
        if (read === undefined) return '';
        if ('error' in read) return failed ? '' : t('hpc.resolution_error', read.error);
        const keys = read.identityfile.length === 0 ? t('hpc.none') : read.identityfile.join(', ');
        return t('hpc.resolution', read.hostname, read.user, read.port, keys);
    });

    function refreshCluster(): void {
        void refresh(data.resource);
    }
    async function cancel(id: string): Promise<void> {
        await command({ action: 'cancel', resource: data.resource, id });
    }
    /**
     * Read one job's log into the box. A press while that log is read sends nothing; the answer of
     * a read that a later read or a close superseded is dropped; a read that rejects is shown as a
     * failed read.
     */
    async function showLog(id: string): Promise<void> {
        if (id === logId && logStatus === 'loading') return;
        logAsk += 1;
        const ask = logAsk;
        logId = id;
        logStatus = 'loading';
        let answer: { status: string; output: string };
        try {
            answer = await jobLog(data.resource, id);
        } catch {
            answer = { status: 'error', output: '' };
        }
        if (ask !== logAsk) return;
        logStatus = answer.status;
        logOutput = answer.output;
    }
    function closeLog(): void {
        logAsk += 1;
        logId = '';
    }
</script>

<section class="cluster" data-cluster={data.resource} aria-label={data.name}>
    <h3>{data.name}</h3>
    <Head {data} refreshing={turning} onrefresh={refreshCluster} />
    {#if resolution !== '' && narrow}
        <Tooltip text={resolution} focusable>
            <p class="resolution cut">{resolution}</p>
        </Tooltip>
    {:else if resolution !== ''}
        <p class="resolution">{resolution}</p>
    {/if}
    {#if data.status === 'starting'}
        <Empty message={t('hpc.fetching')} />
    {:else if failed}
        <Empty error message={failureMessage(data)}>
            {#snippet action()}
                <ToolButton
                    small
                    label={t('hpc.refresh_now')}
                    glyph="refresh"
                    {turning}
                    onclick={refreshCluster}
                />
            {/snippet}
        </Empty>
    {/if}
    {#if live || data.sinfo.length > 0 || data.stale?.sinfo !== undefined}
        <Capacity rows={data.sinfo} stale={data.stale?.sinfo} {narrow} {held} {onheld} />
    {/if}
    {#if live || data.quota.length > 0}
        <Quota rows={data.quota} />
    {/if}
    {#if live || data.jobs.length > 0}
        <Jobs rows={data.jobs} {live} {narrow} onlog={showLog} oncancel={cancel} />
    {/if}
    {#if live || data.recent.length > 0 || data.stale?.recent !== undefined}
        <Recent
            rows={data.recent}
            stale={data.stale?.recent}
            {live}
            {narrow}
            {held}
            {onheld}
            onlog={showLog}
        />
    {/if}
    {#if data.status !== 'starting'}
        <Login
            resource={data.resource}
            reason={live ? '' : failureMessage(data)}
            {narrow}
            open={held.login}
            ontoggle={() => onheld({ ...held, login: !held.login })}
        />
    {/if}
    {#if logId}
        <Log
            id={logId}
            {live}
            status={logStatus}
            output={logOutput}
            onrefresh={() => showLog(logId)}
            onclose={closeLog}
        />
    {/if}
    {#if data.host !== ''}
        <footer>{t('hpc.footer', data.host)}</footer>
    {/if}
</section>

<style>
    .cluster {
        display: flex;
        flex-direction: column;
        gap: 10px;
        min-width: 0;
    }
    h3 {
        margin: 0;
        font-size: var(--fs-md);
        font-weight: 600;
    }
    .resolution {
        margin: 0;
        color: var(--muted-txt, var(--muted));
        font-size: var(--fs-sm);
        overflow-wrap: anywhere;
    }
    /* In a narrow pane the sentence is one line, cut with an ellipsis at its end. */
    .resolution.cut {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
    footer {
        margin-top: 4px;
        color: var(--muted-txt, var(--muted));
        font-size: var(--fs-sm);
    }
</style>
