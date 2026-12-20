<script lang="ts">
    // Layer 3, view partial. The rows of one cluster's Cluster capacity section in Live HPC, in
    // every width: each partition one explorer row (ui/tree/TreeItem.svelte) in columns, its name,
    // its GPU tag, its bar and its idle nodes at the right, so the bars start and the counts stand
    // at the same place on every line. The name column is as wide as the longest name, up to a
    // limit past which a name is cut with an ellipsis. A bar is the partition's nodes in four parts
    // (capacity.ts): idle (free) green, mixed (partly in use) amber, allocated (full) red, and the
    // nodes down, drained, reserved or in maintenance grey, each part with hover words naming its
    // nodes and what they are. A press on a partition opens its node groups under it, one row per
    // row of `sinfo` for it, each with a dot in its part's colour, its nodes and their state in
    // words ("5 nodes idle, off" for `idle~`), and at the right the GPUs a node of the group holds;
    // which partitions are open is kept by cluster in the pane's held state (hpc.ts
    // `partitionOpen`). The section's heading carries the count of partitions and the stale mark
    // of rows older than the queue (Cluster.svelte); with no rows the section holds nothing.
    import Tag from '$lib/ui/controls/Tag.svelte';
    import TreeItem from '$lib/ui/tree/TreeItem.svelte';
    import {
        partitionOpen,
        toggledPartition,
        type HpcPartition,
        type HpcViewState
    } from '$lib/state/system/machine/hpc/hpc';
    import {
        nodeGroups,
        partitionMeters,
        partWords,
        type NodePart
    } from '$lib/state/system/machine/hpc/capacity';
    import { t } from '$lib/state/shared/words/text';
    let {
        cluster,
        rows,
        held,
        onheld
    }: {
        /** The key of the cluster, which the folds of its partitions are kept under. */
        cluster: string;
        rows: HpcPartition[];
        /** The folds as this pane holds them. */
        held: HpcViewState;
        /** Keep the folds' new state in the pane's instance state. */
        onheld: (next: HpcViewState) => void;
    } = $props();
    const meters = $derived(partitionMeters(rows));
    /** The width of the name column: the longest name, up to 16 characters. */
    const nameWidth = $derived(
        `${Math.min(16, Math.max(4, ...meters.map((meter) => meter.name.length)))}ch`
    );
    /** The parts of a bar, in the order they are drawn. */
    const PARTS: readonly NodePart[] = ['idle', 'mixed', 'allocated', 'out'];
</script>

{#each meters as meter (meter.name)}
    {@const open = partitionOpen(held, cluster, meter.name)}
    <li class="partition" role="none" style:--hpc-name={nameWidth}>
        <TreeItem
            label={meter.name}
            name={t('hpc.capacity_label', meter.name)}
            depth={2}
            expanded={open}
            onclick={() => onheld(toggledPartition(held, cluster, meter.name))}
        >
            {#snippet words()}
                <span class="columns">
                    <span class="pname">{meter.name}</span>
                    <span class="tag">
                        {#if meter.gpu}
                            <Tag label={t('hpc.gpu')} tone="violet" />
                        {/if}
                    </span>
                </span>
            {/snippet}
            {#snippet detail()}
                <span class="bar" aria-label={t('hpc.capacity_label', meter.name)}>
                    {#each PARTS as part (part)}
                        {#if meter[part] > 0}
                            <i
                                class={part}
                                style={`flex:${meter[part]}`}
                                title={partWords(part, meter[part])}
                            ></i>
                        {/if}
                    {/each}
                </span>
            {/snippet}
            {#snippet end()}
                <span class="idle-count">{t('hpc.idle_count', meter.idle)}</span>
            {/snippet}
        </TreeItem>
    </li>
    {#if open}
        {#each nodeGroups(rows, meter.name) as group (group.key)}
            <li role="none">
                <TreeItem label={group.words} depth={3}>
                    {#snippet words()}
                        <span class="dot" style={`--tone: var(--c-${group.tone})`}></span>
                        {group.words}
                    {/snippet}
                    {#snippet end()}
                        {group.gpus}
                    {/snippet}
                </TreeItem>
            </li>
        {/each}
    {/if}
{/each}

<style>
    /* The name and the tag columns keep one width on every line, so the bars start together. */
    .columns {
        display: inline-flex;
        align-items: center;
        gap: 8px;
    }

    .pname {
        width: var(--hpc-name);
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .tag {
        display: inline-flex;
        width: 5ch;
    }

    /* The bar takes the width the row leaves between the tag and the count. */
    .bar {
        display: flex;
        height: 8px;
        margin: 0 4px;
        background: var(--chip);
        overflow: hidden;
        border-radius: var(--radius-pill);
    }

    i {
        min-width: 0;
    }

    .idle {
        background: var(--c-green);
    }

    .mixed {
        background: var(--c-amber);
    }

    .allocated {
        background: var(--c-red);
    }

    .out {
        background: var(--c-slate);
    }

    /* The count of idle nodes ends at the same place on every line, at the least width of its words
       for a two-digit count, so the bars end together too. */
    .idle-count {
        display: inline-block;
        min-width: 7ch;
        text-align: right;
    }

    .dot {
        display: inline-block;
        width: 8px;
        height: 8px;
        margin-right: 6px;
        border-radius: var(--radius-pill);
        background: var(--tone);
    }
</style>
