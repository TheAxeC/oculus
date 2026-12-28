<script lang="ts">
    // Layer 3, view partial. The mark at the right end of a Live HPC group's heading whose rows are
    // older than the queue (Cluster capacity, Finished) or whose last read failed (disk): the time
    // they came from, or that nothing has read them since the server started, in the failure tone.
    // Nothing is drawn otherwise.
    import { staleWords } from '$lib/state/system/machine/hpc/hpc';

    let {
        stale
    }: {
        /**
         * The time the stale rows came from, null when nothing has read them since the server
         * started, and undefined when they are not stale.
         */
        stale?: string | null;
    } = $props();
</script>

{#if stale !== undefined}
    <span class="stale">{staleWords(stale)}</span>
{/if}

<style>
    .stale {
        color: var(--c-red-d-txt);
    }
</style>
