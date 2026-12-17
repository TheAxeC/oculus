<script lang="ts">
    // Layer 3, view partial. The Login node section of one cluster: oculus's own Recover sessions
    // on that cluster's tmux socket `oculus-recover`, which run on the login node and are not jobs,
    // so squeue does not show them. Each row is a dataset's fetch with its hub, the bytes its
    // folder holds of what the sources list, the rate those bytes grow at, its state and Stop,
    // which stops it on that cluster.
    //
    // The section is the group every grouping of a view is drawn as
    // (ui/controls/heads/GroupHead.svelte), folded in a new pane, its fold standing as Live HPC's
    // pane holds it. The sessions are the server's push (the `recover` channel the page already
    // holds), read on the login node by Live HPC's own poll and once a minute while a Recover run
    // on the cluster is followed, the server measuring the rate between the last two readings;
    // opening the fold asks nothing. Before the first reading, while Live HPC's last poll had no
    // answer, the section shows Live HPC's reason.
    //
    // In a narrow pane (`narrow`, which Hpc.svelte measures) the table is a list of two-line rows
    // (NarrowRow.svelte): the hub and the dataset with Stop at the right end, then the bytes on
    // disk, the rate and the state. Every field is on the two lines, so a row has no fold.
    import GroupHead from '$lib/ui/controls/heads/GroupHead.svelte';
    import NarrowRow from './NarrowRow.svelte';
    import Tag from '$lib/ui/controls/Tag.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import Confirm from '$lib/ui/controls/confirm/Confirm.svelte';
    import Empty from '$lib/ui/frame/Empty.svelte';
    import Table from '$lib/ui/display/table/Table.svelte';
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
        narrow,
        open,
        ontoggle
    }: {
        /** The key of the cluster whose login node the section shows. */
        resource: string;
        /** Live HPC's words for why its last poll had no answer, or empty when it had one. */
        reason?: string;
        /** Whether the pane is narrower than its bound, which draws each row in two lines. */
        narrow: boolean;
        /** Whether the section is open, and the press of its fold control. */
        open: boolean;
        ontoggle: () => void;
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
        { key: 'state', label: t('hpc.col_state') },
        { key: 'actions', label: t('hpc.col_actions') }
    ];

    const tableRows = $derived(
        (held ?? []).map((one) => {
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
            small
            label={t('hpc.login_stop')}
            title={t('hpc.login_stop_title', key)}
            onclick={() => (asking = { hub, key })}
        />
    {/if}
{/snippet}

{#snippet cell(row: Record<string, unknown>, column: Column)}
    {#if column.key === 'state'}
        <Tag label={cellText(row.state)} tone="green" />
    {:else if column.key === 'actions'}
        <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
        {@render stopOf(cellText(row.hubName), cellText(row.key))}
    {:else}
        {cellText(row[column.key])}
    {/if}
{/snippet}

<GroupHead data-login label={t('hpc.login_title')} {open} {ontoggle}>
    {#if held === null && reason !== ''}
        <Empty error message={reason} />
    {:else if held === null}
        <Empty message={t('hpc.login_loading')} />
    {:else if held.length === 0}
        <Empty message={t('hpc.login_none')} />
    {:else if narrow}
        <ul>
            {#each tableRows as row (row.id)}
                <NarrowRow>
                    {#snippet first()}
                        <span class="line">
                            <span class="names">
                                <span>{row.hub}</span>
                                <span>{row.key}</span>
                            </span>
                            <span class="stop">
                                <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                                {@render stopOf(row.hubName, row.key)}
                            </span>
                        </span>
                    {/snippet}
                    {#snippet second()}
                        <span>{row.done}</span>
                        <span>{row.rate}</span>
                        <Tag label={row.state} tone="green" />
                    {/snippet}
                </NarrowRow>
            {/each}
        </ul>
    {:else}
        <div class="scroll">
            <Table {columns} rows={tableRows} rowKey="id" {cell} />
        </div>
    {/if}
    {#if outcome !== ''}
        <p class="outcome">{outcome}</p>
    {/if}
</GroupHead>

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
    /* A table wider than the pane scrolls inside its own box. A box that scrolls sideways is the
       box the header row sticks in, and it never scrolls up or down, so the header row stands at
       its top: offset by the group's heading strip, as Table.svelte offsets it in the view's own
       scroller, it would sit over the first row. */
    .scroll {
        --group-strip: 0px;
        min-width: 0;
        overflow-x: auto;
    }

    /* A narrow row's line 1: the hub and the dataset break inside themselves only where they are
       longer than the room beside Stop, which keeps its width at the line's right end. */
    .line {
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

    .outcome {
        color: var(--ink-txt);
        font-size: var(--fs-md);
        margin: 4px 0 0;
    }
</style>
