<script lang="ts">
    // Layer 3, shell. The layout of one page or float, drawn whole: its split tree with the panes
    // (PaneView), the folded parts (FoldedPane) and the pages shown at its leaves, or its maximised
    // pane alone while one is. The page area, a page shown inside another (PageLeaf), the float
    // layer and a float's window all draw it, so a float is split, resized, folded and maximised as
    // a page is. It is read out of the store by the id of the page or float, and every pane in it
    // carries that id. A shown page is drawn through the `leaf` snippet, which every caller fills
    // with PageLeaf: PageLeaf draws this component, so an import of it here would be a cycle.

    import type { Snippet } from 'svelte';
    import FoldedPane from './FoldedPane.svelte';
    import PaneView from '../PaneView.svelte';
    import SplitView from '../SplitView.svelte';
    import { paneAt, type Layout } from '$lib/state/workbench/layout';
    import { useState } from '$lib/state/client/use';

    const {
        layout: { expandChild, focused, layout, resizeSplit }
    } = useState();

    type Props = {
        /** The page or float whose layout is drawn. */
        host: string;
        /** How a page shown at a leaf is drawn: the page it names, the path, the host. */
        leaf: Snippet<[string, number[], string]>;
        /** Open the palette with a prefill, as a pane's strip menu opens it. */
        onpalette?: (prefill: string) => void;
    };

    let { host, leaf, onpalette }: Props = $props();

    const focus = $derived(focused(host));
    const zoomed = $derived(focus === null ? null : paneAt(layout(host), focus.path));
</script>

{#snippet paneOf(node: Layout, path: number[], of: string)}
    <PaneView {node} {path} page={of} {onpalette} />
{/snippet}

{#snippet foldOf(node: Layout, dir: 'row' | 'col', onexpand: () => void)}
    <FoldedPane {node} {dir} {onexpand} />
{/snippet}

<div class="tree">
    {#if zoomed !== null && focus !== null}
        <PaneView node={zoomed} path={focus.path} page={host} {onpalette} />
    {:else}
        <SplitView
            layout={layout(host)}
            page={host}
            pane={paneOf}
            fold={foldOf}
            {leaf}
            onresize={(path: number[], sizes: number[]) => resizeSplit(path, sizes, host)}
            onexpand={(path: number[], index: number) => expandChild(path, index, host)}
        />
    {/if}
</div>

<style>
    .tree {
        display: flex;
        flex: 1 1 0;
        min-width: 0;
        min-height: 0;
        overflow: hidden;
    }

    .tree > :global(*) {
        flex: 1 1 auto;
        min-width: 0;
        min-height: 0;
    }
</style>
