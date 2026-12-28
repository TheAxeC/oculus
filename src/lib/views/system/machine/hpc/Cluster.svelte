<script lang="ts">
    // Layer 3, view partial. One cluster's part of Live HPC, drawn with the explorer heading
    // (ui/tree/TreeSection.svelte) as the Files, Debug and Source Control views draw theirs: the
    // cluster's name as a heading, and under it its head (Head.svelte) with its status and its own
    // refresh, what its connection resolves to (the `hostname`, `user`, `port` and `identityfile`
    // that `ssh -G` printed for the options the poll connects with, or why `ssh -G` could not read
    // it while no error box says the cause, its words wrapping at any width), the error box, then
    // its sections in this order, each a heading one level in with its count: disk, Your jobs,
    // Cluster capacity, Login node and Files. Your jobs counts the pending and running jobs and
    // holds, each a heading one level further in, Pending and Running (the queue split by state),
    // Finished (every job of the days window, with the window's box, jobs/Days.svelte) and Log.
    // Every heading folds, its fold kept by cluster in the pane's held state (hpc.ts
    // `sectionOpen`): the cluster, Your jobs, its Pending, Running and Finished, and the capacity
    // open in a new pane, disk, the Login node, the Log and the Files closed. A press of Log on a
    // job opens Your jobs and the Log section with the job's log in it. Files is the Files
    // view's explorer over the cluster account's folders (files/Files.svelte, which draws its own
    // heading, over the stores this part makes with `createClusterFiles`), with a box "Go to
    // folder" on its heading (files/GoTo.svelte): a folder that can be read opens as a folder of
    // the explorer under the home, kept in the held state until its x closes it, and one that
    // cannot is said under the heading.
    //
    // In a pane narrower than its bound (`narrow`, which Hpc.svelte measures and hands down) each
    // job is one line drawn as a session row (jobs/JobLine.svelte) and each Login node session two
    // lines; Cluster capacity, disk and the Log are drawn as in a wide pane. The refresh control is
    // in the head while the poll answers, and is the retry of the error box while it fails; the box
    // says which of the three failures it is, with the kind and the fix of the hub's
    // `connections.failures` row that told it apart when one did, or, when the cluster answered for
    // the queue and Slurm did not for a table, that the tables marked stale are older than the
    // queue. While the queue is this poll's the queue's controls, the log and the Login node
    // section stay live. While the queue is not this poll's, Cluster capacity, disk, Pending,
    // Running and Finished are each drawn only when they hold kept rows or, for Cluster capacity,
    // disk and Finished, when the payload names them in `stale`, so no empty queue is shown for a
    // cluster that did not answer. A table the payload names in `stale` carries its mark on its
    // heading, and with no rows it draws its heading and mark alone, whatever the status; disk
    // carries it while the last read of the disk usage failed. Every
    // press names this cluster, so a cancel or a log reaches the job on the cluster its row came
    // from.
    //
    // Both refresh controls carry the refresh glyph and turn while the HPC store's `refreshing`
    // says a press of this cluster's refresh waits for its answer, so a press in the head whose
    // poll then fails leaves the error box's retry turning until the answer. The read of a log is
    // this part's own, and the log's tail turns while it runs: the answer of a read that a later
    // one replaced, or whose box was closed while it ran, is dropped, a press while that log is
    // read sends nothing, and a read that fails leaves the box saying so.
    import type { Snippet } from 'svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import Empty from '$lib/ui/frame/Empty.svelte';
    import TreeSection from '$lib/ui/tree/TreeSection.svelte';
    import Head from './Head.svelte';
    import Capacity from './Capacity.svelte';
    import Jobs from './jobs/Jobs.svelte';
    import Days from './jobs/Days.svelte';
    import Finished from './jobs/Finished.svelte';
    import Log from './Log.svelte';
    import Login from './login/Login.svelte';
    import Quota from './Quota.svelte';
    import StaleMark from './StaleMark.svelte';
    import Files from './files/Files.svelte';
    import GoTo from './files/GoTo.svelte';
    import { t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';
    import {
        failureWords,
        placesOf,
        queueIsCurrent,
        sectionOpen,
        toggledSection,
        withPlace,
        type HpcPayload,
        type HpcSection,
        type HpcViewState
    } from '$lib/state/system/machine/hpc/hpc';
    import { partitionMeters } from '$lib/state/system/machine/hpc/capacity';
    import { createClusterFiles } from '$lib/state/sources/fs-parts/cluster-files.svelte';
    import { clusterRoot, type FsRoot } from '$lib/state/sources/fs';

    let {
        tab,
        data,
        narrow,
        held,
        onheld
    }: {
        /** The Live HPC tab's id, under which the Files trees keep their records. */
        tab: string;
        data: HpcPayload;
        /** Whether the pane is narrower than its bound, which every part below draws by. */
        narrow: boolean;
        /** What the pane holds: the folds of every cluster's headings and the folders opened. */
        held: HpcViewState;
        onheld: (next: HpcViewState) => void;
    } = $props();

    const client = useState();
    const {
        hpc: { command, jobLog, refresh, refreshing },
        recover: { sessions }
    } = client;

    /** Whether the queue on screen is this poll's, so the controls asking the cluster are live. */
    const live = $derived(queueIsCurrent(data));
    /** Whether a press of this cluster's refresh waits for its answer. */
    const turning = $derived(refreshing(data.resource));
    /** The jobs waiting in the queue, and the rest of the queue, which runs. */
    /** The parts drawn under Your jobs, one level in. */
    const JOB_PARTS: readonly HpcSection[] = ['pending', 'running', 'finished', 'log'];
    /** Pending and Running are drawn while the queue is this poll's or holds kept rows. */
    const showQueue = $derived(live || data.jobs.length > 0);
    /** Finished is drawn while the cluster answers, holds kept rows or is marked stale. */
    const showFinished = $derived(
        live || data.recent.length > 0 || data.stale?.recent !== undefined
    );
    const pending = $derived(data.jobs.filter((job) => job.state === 'PENDING'));
    const running = $derived(data.jobs.filter((job) => job.state !== 'PENDING'));
    /** The Recover sessions of the login node's last reading, null before one. */
    const logins = $derived(sessions(data.resource));
    /** What the Login node holds: its Recover sessions, programs and terminal sessions. */
    const loginCount = $derived(
        logins === null && data.login === undefined
            ? undefined
            : (logins?.length ?? 0) +
                  (data.login?.programs.length ?? 0) +
                  (data.login?.sessions.length ?? 0)
    );
    let logId = $state('');
    let logStatus = $state('');
    let logOutput = $state('');
    /** Counts each log read and each close of the box; an earlier read's answer is dropped. */
    let logAsk = 0;
    /** Why the days box wrote nothing, said under the Finished heading; empty when it wrote. */
    let daysSaid = $state('');
    /** Why the folder typed in Go to folder was not opened, said under the Files heading. */
    let goSaid = $state('');
    /** The folders Files draws: the account's home, then each one opened by Go to folder. */
    const roots = $derived<FsRoot[]>([
        { key: clusterRoot(data.resource, ''), dir: '~', name: '~' },
        ...placesOf(held, data.resource).map((folder) => ({
            key: clusterRoot(data.resource, folder),
            dir: folder,
            name: folder
        }))
    ]);
    /** The Files section's stores, which read and write this cluster's folders over ssh. */
    const files = createClusterFiles({
        cluster: () => data.resource,
        roots: () => roots,
        fs: client.fs,
        explorer: client.explorer,
        tokens: client.writes
    });

    /** Whether one heading of this cluster is open. */
    const open = (section: HpcSection): boolean => sectionOpen(held, data.resource, section);

    /** Fold one heading of this cluster the other way. */
    function fold(section: HpcSection): void {
        onheld(toggledSection(held, data.resource, section));
    }

    /** Open one heading of this cluster when it is folded. */
    function unfold(section: HpcSection): void {
        if (!open('jobs') && section !== 'jobs' && JOB_PARTS.includes(section)) fold('jobs');
        if (!open(section)) fold(section);
    }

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
     * Read one job's log into the Log section, opened if it is folded. A press while that log is
     * read sends nothing; the answer of a read that a later read or a close superseded is dropped;
     * a read that rejects is shown as a failed read.
     */
    async function showLog(id: string): Promise<void> {
        unfold('log');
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

    /** What the days box said, opening Finished so the words show under its heading. */
    function saidDays(words: string): void {
        daysSaid = words;
        if (words !== '') unfold('finished');
    }

    /** What Go to folder said, opening Files so the words show under its heading. */
    function saidGo(words: string): void {
        goSaid = words;
        if (words !== '') unfold('files');
    }

    /** Open a folder under Files, and Files with it. */
    function goTo(folder: string): void {
        const next = withPlace(held, data.resource, folder, true);
        onheld(open('files') ? next : toggledSection(next, data.resource, 'files'));
    }
</script>

<!-- One section of the cluster, a heading one level in, its rows under it while it is open. -->
{#snippet part(
    section: HpcSection,
    label: string,
    count: number | undefined,
    rows: Snippet,
    end?: Snippet
)}
    {@const inner = JOB_PARTS.includes(section)}
    <li class="part" class:inner role="none" data-section={section}>
        <TreeSection
            {label}
            id={`hpc:${data.resource}:${section}`}
            level={inner ? 3 : 2}
            depth={inner ? 2 : 1}
            {count}
            open={open(section)}
            ontoggle={() => fold(section)}
            {end}
            noTopLine
        >
            {@render rows()}
        </TreeSection>
    </li>
{/snippet}

{#snippet pendingRows()}
    <Jobs rows={pending} pending {live} {narrow} onlog={showLog} oncancel={cancel} />
{/snippet}

{#snippet runningRows()}
    <Jobs rows={running} pending={false} {live} {narrow} onlog={showLog} oncancel={cancel} />
{/snippet}

{#snippet finishedEnd()}
    <Days onsaid={saidDays} />
    <StaleMark stale={data.stale?.recent} />
{/snippet}

{#snippet finishedRows()}
    {#if daysSaid !== ''}
        <li class="said" role="none">{daysSaid}</li>
    {/if}
    <Finished rows={data.recent} {live} {narrow} onlog={showLog} />
{/snippet}

{#snippet capacityEnd()}
    <StaleMark stale={data.stale?.sinfo} />
{/snippet}

{#snippet capacityRows()}
    <Capacity cluster={data.resource} rows={data.sinfo} {held} {onheld} />
{/snippet}

{#snippet diskEnd()}
    <StaleMark stale={data.stale?.quota} />
{/snippet}

{#snippet diskRows()}
    <Quota rows={data.quota} />
{/snippet}

{#snippet loginRows()}
    <Login
        resource={data.resource}
        reason={live ? '' : failureMessage(data)}
        {live}
        {narrow}
        login={data.login}
        {open}
        {fold}
    />
{/snippet}

{#snippet logRows()}
    {#if logId}
        <Log
            id={logId}
            {live}
            status={logStatus}
            output={logOutput}
            onrefresh={() => showLog(logId)}
            onclose={closeLog}
        />
    {:else}
        <li class="body" role="none">
            <Empty message={t('hpc.log_none')} />
        </li>
    {/if}
{/snippet}

<!-- Your jobs: the queue split by state, the finished jobs and the Log, each one level in. -->
{#snippet jobsRows()}
    {#if showQueue}
        <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
        {@render part('pending', t('hpc.pending_title'), pending.length, pendingRows)}
        <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
        {@render part('running', t('hpc.running_title'), running.length, runningRows)}
    {/if}
    {#if showFinished}
        <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
        {@render part(
            'finished',
            t('hpc.finished_title'),
            data.recent.length,
            finishedRows,
            finishedEnd
        )}
    {/if}
    {#if data.status !== 'starting'}
        <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
        {@render part('log', t('hpc.log_title'), undefined, logRows)}
    {/if}
{/snippet}

{#snippet goBox()}
    <GoTo probe={files.probe} ongo={goTo} onsaid={saidGo} />
{/snippet}

<section class="cluster" data-cluster={data.resource} aria-label={data.name}>
    <TreeSection
        label={data.name}
        id={`hpc:${data.resource}`}
        open={open('cluster')}
        ontoggle={() => fold('cluster')}
        noTopLine
    >
        <li class="top" role="none">
            <Head {data} refreshing={turning} onrefresh={refreshCluster} />
            {#if resolution !== ''}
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
        </li>
        {#if data.quota.length > 0 || data.stale?.quota !== undefined}
            <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
            {@render part('disk', t('hpc.disk'), data.quota.length, diskRows, diskEnd)}
        {/if}
        {#if showQueue || showFinished || data.status !== 'starting'}
            <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
            {@render part('jobs', t('hpc.jobs_title'), pending.length + running.length, jobsRows)}
        {/if}
        {#if data.sinfo.length > 0 || data.stale?.sinfo !== undefined}
            <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
            {@render part(
                'capacity',
                t('hpc.capacity_title'),
                partitionMeters(data.sinfo).length,
                capacityRows,
                capacityEnd
            )}
        {/if}
        {#if data.status !== 'starting'}
            <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
            {@render part('login', t('hpc.login_title'), loginCount, loginRows)}
        {/if}
        {#if data.host !== ''}
            <Files
                {tab}
                resource={data.resource}
                {files}
                {roots}
                open={open('files')}
                ontoggle={() => fold('files')}
                said={goSaid}
                end={goBox}
                onclose={(folder: string) => onheld(withPlace(held, data.resource, folder, false))}
            />
        {/if}
    </TreeSection>
</section>

<style>
    /* Where the words of a row start under the cluster's heading (`--hpc-top`) and under a
       section's heading (`--hpc-rows`): past the indents of the heads above it, each an indent and
       twice the guides' gap, and the arrow slot, as an explorer row places its name. Every part
       below reads them. */
    .cluster {
        --hpc-step: calc(var(--tree-indent) * var(--text-scale, 1) + 2 * var(--tree-guide-gap));
        --hpc-top: calc(var(--icon-box) * var(--text-scale, 1) + 12px);
        --hpc-rows: calc(2 * var(--hpc-step) + var(--hpc-top));
        display: flex;
        flex-direction: column;
        min-width: 0;
    }
    /* The head, the connection's sentence and the error box. */
    .top {
        display: flex;
        flex-direction: column;
        gap: 6px;
        min-width: 0;
        padding: 4px 8px 6px var(--hpc-top);
    }
    .part {
        min-width: 0;
    }
    /* A part under Your jobs: its rows stand one level deeper than a section's rows. */
    .part.inner {
        --hpc-rows: calc(3 * var(--hpc-step) + var(--hpc-top));
    }
    .resolution {
        margin: 0;
        color: var(--muted-txt, var(--muted));
        font-size: var(--fs-sm);
        overflow-wrap: anywhere;
    }
    /* What a section holds that is no row, such as the Log's sentence before a log is read,
       stands at the indent of the section's rows. */
    .body {
        padding: 0 8px 4px var(--hpc-rows);
    }
    /* Why the days box or Go to folder wrote nothing, under the heading in the failure tone. */
    .said {
        padding: 2px 8px 4px var(--hpc-rows);
        color: var(--c-red-d-txt);
        font-size: var(--fs-sm);
    }
</style>
