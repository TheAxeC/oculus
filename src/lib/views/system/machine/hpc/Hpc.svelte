<script module lang="ts">
    // Layer 3, view registration. Live HPC is the first tab of the float docked at the right edge
    // that config/defaults/layout.yml ships, before Usage, and the first entry of the catalogue's
    // Float group, which `w` then `1` opens.
    import type { ViewRegistration } from '$lib/state/workbench/navigation/registry';
    export const registration: ViewRegistration = {
        id: 'hpc',
        label: 'views.hpc',
        glyph: 'views.hpc_glyph',
        group: 'float',
        order: 0,
        unique: true,
        badge: (client) => client.hpc.badgeText(),
        badgeTitle: (client) => client.railBadges.queueBadgeTitle(),
        badgeCells: (client) => client.railBadges.queueCells(),
        badgeTabText: () => '',
        countPart: (client) => client.railBadges.queuePart()
    };
</script>

<script lang="ts">
    // Layer 3, view. Live HPC draws one heading per cluster of `slurm.resource`, in its order and
    // under its name (Cluster.svelte), each with its own head, status and refresh, and under it
    // the sections Pending, Running, Finished, Cluster capacity, disk, Login node, Log and Files;
    // with one cluster the one heading is drawn under its name. The fold of every heading of every
    // cluster, the sinfo table's fold and the folders Go to folder opened under each cluster's
    // Files are the pane's (hpc.ts `HpcViewState`), kept in its instance state, so a tab switch
    // finds them as they were. Before the first message the pane says it is fetching, and a hub
    // whose settings name no cluster shows the sentence that says so alone, in no error tone and
    // with no retry, since there is nothing to ask.
    //
    // The view measures its pane's width (../narrow.svelte.ts): the float docked at the right edge
    // by default, or any pane it is moved to. While the pane is narrower than 40em of the view's
    // text (`--fs-md`, 520 px at the normal text size), or narrower than a table of the view took
    // when it last ran past its box, every
    // job is one line drawn as a session row with its details under it (jobs/JobLine.svelte), the
    // Login node's sessions take two lines each, and the connection's sentence is on one line. The
    // flag is measured here alone and handed to every part below.
    import Pane from '$lib/ui/frame/Pane.svelte';
    import Empty from '$lib/ui/frame/Empty.svelte';
    import Cluster from './Cluster.svelte';
    import { PaneWidth } from '../narrow.svelte';
    import { t } from '$lib/state/shared/words/text';
    import type { ViewProps } from '$lib/state/workbench/navigation/registry';
    import { useState } from '$lib/state/client/use';
    import { instanceMap } from '$lib/state/workbench/layout/instance';
    import { parseHpcState, type HpcViewState } from '$lib/state/system/machine/hpc/hpc';

    const {
        hpc: { clusters, hint, heard },
        ui: { instanceState, setInstanceState }
    } = useState();
    let { instance }: ViewProps = $props();
    const shown = $derived(clusters());

    /** Whether the rows are drawn as lines (../narrow.svelte.ts). */
    const pane = new PaneWidth();
    /** The folds and the folders opened, as this pane holds them. */
    const held = $derived(parseHpcState(instanceState(instance.id)));
    /**
     * Keep the pane's new state in its instance state, which goes when the tab closes; every
     * other key the instance state holds is kept.
     */
    function keepHeld(next: HpcViewState): void {
        setInstanceState(instance.id, { ...instanceMap(instanceState(instance.id)), ...next });
    }

    /**
     * While the tables are drawn, find whether one runs past its box (../narrow.svelte.ts); it runs
     * again whenever the clusters' rows or the pane's folds change.
     */
    $effect(() => {
        const drawn = [shown, held];
        if (drawn.length > 0) pane.measure();
    });
</script>

<Pane title={t('views.hpc')} tinted>
    <div class="hpc" data-instance={instance.id} bind:this={pane.box}>
        <span class="em" aria-hidden="true" bind:contentRect={pane.em}></span>
        {#if !heard()}
            <Empty message={t('hpc.fetching')} />
        {:else if shown.length === 0}
            <Empty message={hint()} />
        {/if}
        {#each shown as one (one.resource)}
            <Cluster tab={instance.id} data={one} narrow={pane.narrow} {held} onheld={keepHeld} />
        {/each}
    </div>
</Pane>

<style>
    .hpc {
        display: flex;
        flex-direction: column;
        gap: 18px;
        min-width: 0;
    }
    /* The measure of 1em in the view's text: out of the flow, so it takes no gap, and drawn
       nowhere. */
    .em {
        position: absolute;
        width: 1em;
        height: 0;
        visibility: hidden;
        pointer-events: none;
        font-size: var(--fs-md);
    }
</style>
