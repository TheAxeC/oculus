<script lang="ts">
    // Layer 3, view partial. The rows of one cluster's disk section in Live HPC: each quota the
    // cluster reports as the shared meter primitive, in the tone thresholds other capacity gauges
    // use, several to a line in a wide pane and one to a line in a narrow one. The section's
    // heading and fold are Cluster.svelte's.
    import Meter from '$lib/ui/display/meters/Meter.svelte';
    import { t } from '$lib/state/shared/words/text';
    import type { HpcQuotaItem } from '$lib/state/system/machine/hpc/hpc';
    let { rows }: { rows: HpcQuotaItem[] } = $props();
    const tone = (pct: number): string => (pct >= 90 ? 'red' : pct >= 75 ? 'amber' : 'green');
</script>

{#if rows.length > 0}
    <li class="meters" role="none">
        {#each rows as row (row.name)}
            <Meter
                value={row.pct / 100}
                tone={tone(row.pct)}
                label={t('hpc.disk_label', row.name)}
                text={t('hpc.used_of', row.used, row.limit, row.pct)}
            />
        {/each}
    </li>
{/if}

<style>
    /* The meters, several to a line where they fit, at the indent of the section's rows. */
    .meters {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(230px, 100%), 1fr));
        gap: 4px 16px;
        padding: 0 8px 6px var(--hpc-rows);
    }
</style>
