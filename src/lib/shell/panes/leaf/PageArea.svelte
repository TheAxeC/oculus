<script lang="ts">
    // Layer 3, shell. The area of the window the page on screen fills: the page's layout, drawn by
    // WorkbenchView with the pages shown at its leaves (PageLeaf). The area is keyed by the page,
    // so a switch unmounts the hidden page's views and mounts the shown page's: nothing is drawn
    // twice, and every view rebuilds from the stores. Until the rail's list chose the first page of
    // a browser with no saved layout, the area draws no page, so no view mounts twice.
    //
    // A page that throws while it is drawn, outside the views its tabs draw (TabView.svelte catches
    // those), is caught here and the area says so with the error and a control that draws it
    // again, so the throw stops at the page: the rest of the window, the palette and the rail
    // among it, goes on, and a switch to another page draws that one.
    //
    // The area is one stacking context, so a depth a view sets inside it (Monaco's overview ruler
    // and scrollbars) stays below the floats drawn over the page. The workbench takes the area's
    // element, whose edges a float let go beside them docks on.

    import Failed from './Failed.svelte';
    import PageLeaf from './PageLeaf.svelte';
    import WorkbenchView from './WorkbenchView.svelte';
    import { useState } from '$lib/state/client/use';
    import { t } from '$lib/state/shared/words/text';

    const {
        layout: { currentPage, startingFresh }
    } = useState();

    type Props = {
        /** The area's element, which the workbench reads a float's docking edges from. */
        area?: HTMLElement;
        /** Open the palette with a prefill, as a pane's strip menu opens it. */
        onpalette: (prefill: string) => void;
    };

    let { area = $bindable(), onpalette }: Props = $props();

    /** The page on screen, whose id is what remounts the panes. */
    const page = $derived(currentPage());
</script>

{#snippet leafOf(nested: string, path: number[], of: string)}
    <PageLeaf {nested} {path} host={of} {onpalette} />
{/snippet}

<div class="area" bind:this={area}>
    {#key page.id}
        <svelte:boundary onerror={(error: unknown) => console.error(error)}>
            {#if startingFresh()}
                <!-- No page until the rail list chose the first. -->
            {:else}
                <WorkbenchView host={page.id} leaf={leafOf} {onpalette} />
            {/if}
            {#snippet failed(error: unknown, reset: () => void)}
                <Failed {error} {reset} wording={(words: string) => t('app.page_failed', words)} />
            {/snippet}
        </svelte:boundary>
    {/key}
</div>

<style>
    .area {
        display: flex;
        flex: 1 1 auto;
        min-width: 0;
        min-height: 0;
        padding: 4px;
        gap: 0;
        box-sizing: border-box;
        isolation: isolate;
    }
</style>
