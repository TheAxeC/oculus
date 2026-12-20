<script lang="ts">
    // Layer 3, view partial. The rows of one cluster's Login node section in Live HPC, in three
    // groups, each a heading one level in under the Login node with its count and its own fold:
    // Recover, oculus's own Recover sessions on that cluster's tmux socket `oculus-recover`, which
    // run on the login node and are not jobs, so squeue does not show them; Your programs, the
    // account's own programs running on the login node; and tmux and screen, the account's other
    // terminal sessions there (login/Own.svelte draws the last two). A Recover session is a
    // dataset's fetch with its hub, the bytes its folder holds of what the sources list, the rate
    // those bytes grow at, its state and Stop, which stops it on that cluster. The section's
    // heading and fold are Cluster.svelte's.
    //
    // The programs and the terminal sessions are the login node's reading of Live HPC's last poll
    // that answered for it (`login`), absent before one, while the groups say Live HPC's reason
    // when its last poll had no answer, and that they wait for it otherwise.
    //
    // The sessions are the server's push (the `recover` channel the page already holds), read on
    // the login node by Live HPC's own poll and once a minute while a Recover run on the cluster
    // is followed, the server measuring the rate between the last two readings; opening the fold
    // asks nothing. Before the first reading, while Live HPC's last poll had no answer, the section
    // shows Live HPC's reason in the failure box, at the indent of the section's rows.
    //
    // In a wide pane the sessions are the Table primitive's rows, Stop at a row's right end in a
    // cell of its own, drawn while the pointer is over the row or the focus is inside it and
    // taking no width otherwise (jobs/Shown.svelte). In a narrow pane (`narrow`, which Hpc.svelte
    // measures) each is two lines in the table row's padding, line height and hairline: the hub
    // and the dataset with Stop at the right end, then the bytes on disk, the rate and the state.
    // Every field is on the two lines.
    import type { Snippet } from 'svelte';
    import Shown from '../jobs/Shown.svelte';
    import Own from './Own.svelte';
    import TreeSection from '$lib/ui/tree/TreeSection.svelte';
    import type { HpcLogin } from '$lib/state/system/machine/hpc/hpc';
    import type { HpcSection } from '$lib/state/system/machine/hpc/hpc';
    import Tag from '$lib/ui/controls/Tag.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import Confirm from '$lib/ui/controls/confirm/Confirm.svelte';
    import Empty from '$lib/ui/frame/Empty.svelte';
    import { type Column, cellText } from '$lib/ui/display/table/table-rows';
    import { t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';
    import {
        refusalWords,
        sizeWords,
        type RecoverSession
    } from '$lib/state/system/machine/recover-words';

    let {
        resource,
        reason = '',
        live,
        narrow,
        login,
        open,
        fold
    }: {
        /** The key of the cluster whose login node the section shows. */
        resource: string;
        /** Live HPC's words for why its last poll had no answer, or empty when it had one. */
        reason?: string;
        /**
         * Whether the cluster is answering, without which a Stop of the account's own rows waits.
         */
        live: boolean;
        /** Whether the pane is narrower than its bound, which draws each session in two lines. */
        narrow: boolean;
        /** The login node's reading of the last poll that answered for it, absent before one. */
        login?: HpcLogin;
        /** Whether one group's heading is open, and its fold. */
        open: (section: HpcSection) => boolean;
        fold: (section: HpcSection) => void;
    } = $props();

    const {
        recover: { sessions, act }
    } = useState();

    /** The session a Stop is asked about, by its row key, or null. */
    let asking: { hub: string; key: string } | null = $state(null);
    /** What the last Stop answered when it was refused. */
    let outcome = $state('');

    /** The sessions of the last reading of the cluster, or null before one. */
    const held = $derived(sessions(resource));

    /** A session's row key: its hub and its dataset. */
    const rowKey = (one: RecoverSession): string => `${one.hub}/${one.key}`;

    const columns: Column[] = [
        { key: 'hub', label: t('hpc.login_col_hub') },
        { key: 'key', label: t('hpc.login_col_dataset') },
        { key: 'done', label: t('hpc.login_col_done') },
        { key: 'rate', label: t('hpc.login_col_rate') },
        { key: 'state', label: t('hpc.col_state') }
    ];

    /** A session as its table row and its two lines draw it. */
    type SessionRow = {
        id: string;
        hub: string;
        hubName: string;
        key: string;
        done: string;
        rate: string;
        state: string;
    };

    const tableRows = $derived(
        (held ?? []).map((one): SessionRow => {
            const rate = one.rate;
            return {
                id: rowKey(one),
                hub: one.hub === '' ? t('hpc.none') : one.hub,
                hubName: one.hub,
                key: one.key,
                done:
                    one.total === null
                        ? sizeWords(one.done)
                        : t('hpc.login_of', sizeWords(one.done), sizeWords(one.total)),
                rate: rate === null ? t('hpc.none') : t('hpc.login_rate', sizeWords(rate)),
                state:
                    one.total !== null && one.done >= one.total
                        ? t('hpc.login_state_complete')
                        : t('hpc.login_state_fetching')
            };
        })
    );

    /** Stop a session; the server asks Live HPC for a poll, whose push draws the sessions left. */
    async function stop(hub: string, key: string): Promise<void> {
        const answer = await act(hub, key, resource, 'stop');
        outcome = answer.ok
            ? ''
            : answer.refused === ''
              ? answer.error
              : refusalWords(answer.refused, answer.hint);
    }
</script>

{#snippet stopOf(hub: string, key: string)}
    {#if hub !== ''}
        <ToolButton
            label={t('hpc.login_stop')}
            glyph="job_cancel"
            title={t('hpc.login_stop_title', key)}
            onclick={() => (asking = { hub, key })}
        />
    {/if}
{/snippet}

{#snippet cell(row: Record<string, unknown>, column: Column)}
    {#if column.key === 'state'}
        <Tag label={cellText(row.state)} tone="green" />
    {:else}
        {cellText(row[column.key])}
    {/if}
{/snippet}

{#snippet rowControls(row: Record<string, unknown>)}
    <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
    {@render stopOf(cellText(row.hubName), cellText(row.key))}
{/snippet}

{#snippet line(row: SessionRow)}
    <li class="row" role="none">
        <span class="first">
            <span class="names">
                <span>{row.hub}</span>
                <span>{row.key}</span>
            </span>
            <span class="stop">
                <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                {@render stopOf(row.hubName, row.key)}
            </span>
        </span>
        <span class="second">
            <span>{row.done}</span>
            <span>{row.rate}</span>
            <Tag label={row.state} tone="green" />
        </span>
    </li>
{/snippet}

<!-- One group of the section: a heading one level in under the Login node, its rows under it. -->
{#snippet group(section: HpcSection, label: string, count: number | undefined, body: Snippet)}
    <li class="group" role="none">
        <TreeSection
            {label}
            id={`hpc:${resource}:${section}`}
            level={3}
            depth={2}
            {count}
            open={open(section)}
            ontoggle={() => fold(section)}
            noTopLine
        >
            {@render body()}
        </TreeSection>
    </li>
{/snippet}

<!-- Before the first reading: why Live HPC's last poll had no answer, or the wait for one. -->
{#snippet waiting()}
    <li class="body" role="none">
        {#if reason !== ''}
            <Empty error message={reason} />
        {:else}
            <Empty message={t('hpc.login_loading')} />
        {/if}
    </li>
{/snippet}

{#snippet recoverRows()}
    {#if held === null}
        <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
        {@render waiting()}
    {:else}
        <Shown
            rows={tableRows}
            empty={t('hpc.login_none')}
            {narrow}
            {columns}
            {tableRows}
            {cell}
            controls={rowControls}
            {line}
        />
    {/if}
    {#if outcome !== ''}
        <li class="outcome" role="none">{outcome}</li>
    {/if}
{/snippet}

{#snippet programRows()}
    {#if login === undefined}
        <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
        {@render waiting()}
    {:else}
        <Own kind="programs" {login} {narrow} {resource} {live} />
    {/if}
{/snippet}

{#snippet sessionRows()}
    {#if login === undefined}
        <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
        {@render waiting()}
    {:else}
        <Own kind="sessions" {login} {narrow} {resource} {live} />
    {/if}
{/snippet}

<!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
{@render group('login_recover', t('hpc.login_recover_title'), held?.length, recoverRows)}
<!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
{@render group(
    'login_programs',
    t('hpc.login_programs_title'),
    login?.programs.length,
    programRows
)}
<!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
{@render group(
    'login_sessions',
    t('hpc.login_sessions_title'),
    login?.sessions.length,
    sessionRows
)}

{#if asking}
    <Confirm
        message={t('hpc.login_stop_confirm', asking.key, asking.hub)}
        confirm={t('hpc.login_stop')}
        cancel={t('ui.confirm_cancel')}
        onconfirm={() => {
            const one = asking;
            asking = null;
            if (one !== null) void stop(one.hub, one.key);
        }}
        oncancel={() => (asking = null)}
    />
{/if}

<style>
    /* A group's rows stand one level deeper than a section's rows of the cluster. */
    .group {
        --hpc-rows: calc(3 * var(--hpc-step) + var(--hpc-top));
        min-width: 0;
    }

    /* What the section holds stands at the indent of its rows. */
    .body {
        padding: 0 8px 4px var(--hpc-rows);
    }

    /* A narrow row: the table row's padding, line height and hairline, its second line small. */
    .row {
        display: flex;
        flex-direction: column;
        margin-left: var(--hpc-rows);
        padding: var(--table-cell-pad, 3px 8px 2px);
        border-bottom: 1px solid var(--line);
        line-height: calc(var(--button-line) * var(--text-scale, 1));
        font-size: var(--fs-md);
        color: var(--ink-txt, var(--ink));
    }

    /* Line 1: the hub and the dataset break inside themselves only where they are longer than the
       room beside Stop, which keeps its width at the line's right end. */
    .first {
        display: flex;
        align-items: flex-start;
        gap: 6px;
    }

    .names {
        display: flex;
        flex: 1 1 auto;
        flex-wrap: wrap;
        column-gap: 8px;
        min-width: 0;
        overflow-wrap: anywhere;
    }

    .stop {
        display: inline-flex;
        flex: none;
    }

    .second {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        column-gap: 8px;
        font-size: var(--fs-sm);
    }

    .outcome {
        color: var(--ink-txt);
        font-size: var(--fs-md);
        padding: 4px 8px 0 var(--hpc-rows);
    }
</style>
