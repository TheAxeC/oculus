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
    // Layer 3, view. Live HPC draws one section per cluster of `slurm.resource`, in its order and
    // under its name (Cluster.svelte), each with its own head, status and refresh, capacity, queue,
    // recent jobs, quota, Recover sessions on its login node and selected log; with one cluster the
    // one section is drawn under its name. The folds of the capacity, the finished jobs and the
    // Login node are the pane's, and every section draws them alike. Before the first message the
    // pane says it is fetching, and a hub whose settings name no cluster shows the sentence that
    // says so alone, in no error tone and with no retry, since there is nothing to ask.
    //
    // The view measures its pane's width, not the window's, since the room the view has is its
    // pane's: the float docked at the right edge by default, or any pane it is moved to. The pane's
    // width is the width of the body the view is drawn in, which spans the pane from edge to edge,
    // so the bound is the width of the pane's body, its padding included. While the pane is
    // narrower than 40em of the view's text (`--fs-md`, 520 px at the normal text size), every
    // section draws its narrow form, the jobs, the capacity and the Login node in two-line rows and
    // the connection's sentence on one line. The bound is read off a box 1em wide set in the view's
    // text, so a larger text scale moves it with the text. The flag is measured here alone and
    // handed to every part below.
    import Pane from '$lib/ui/frame/Pane.svelte';
    import Empty from '$lib/ui/frame/Empty.svelte';
    import Cluster from './Cluster.svelte';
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

    /** The width, in the view's text, below which the pane draws its narrow form. */
    const NARROW_EM = 40;
    /** The view's box, whose parent is the pane's body. */
    let box: HTMLElement | undefined = $state();
    /** The pane's width, 0 before it is measured and while its tab is hidden. */
    let width = $state(0);
    /** The box 1em wide in the view's text, fractional so the bound is exact at every scale. */
    let em: DOMRectReadOnly | undefined = $state();
    /** Whether the pane is narrower than the bound; an unmeasured pane draws the wide form. */
    const narrow = $derived(width > 0 && em !== undefined && width < NARROW_EM * em.width);

    /**
     * Follow the pane's width: the border box of the body this view is drawn in, which spans the
     * pane from edge to edge (ui/frame/Pane.svelte) while the view's box sits inside its padding.
     * The border box counts the body's padding and its scroll bar.
     */
    $effect(() => {
        const body = box?.parentElement;
        if (body === null || body === undefined) return;
        const watcher = new ResizeObserver(([entry]) => {
            width = entry.borderBoxSize[0]?.inlineSize ?? 0;
        });
        watcher.observe(body);
        return () => watcher.disconnect();
    });
    /** The folds of the capacity, the finished jobs and the Login node as this pane holds them. */
    const held = $derived(parseHpcState(instanceState(instance.id)));
    /**
     * Keep the folds' new state in this pane's instance state, which goes when the tab closes;
     * every other key it holds (the disk quota's fold) is kept.
     */
    function keepHeld(next: HpcViewState): void {
        setInstanceState(instance.id, { ...instanceMap(instanceState(instance.id)), ...next });
    }
</script>

<Pane title={t('views.hpc')} tinted>
    <div class="hpc" data-instance={instance.id} bind:this={box}>
        <span class="em" aria-hidden="true" bind:contentRect={em}></span>
        {#if !heard()}
            <Empty message={t('hpc.fetching')} />
        {:else if shown.length === 0}
            <Empty message={hint()} />
        {/if}
        {#each shown as one (one.resource)}
            <Cluster data={one} {narrow} {held} onheld={keepHeld} />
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
