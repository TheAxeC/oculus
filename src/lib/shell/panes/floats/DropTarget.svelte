<script lang="ts">
    // Layer 3, shell. The rectangle over the space a drop would take: of a tab, a view or a file
    // carried over a pane (DropLayer.svelte), and of a free float dragged over a docked one
    // (FloatLayer.svelte), so both read as one thing. It takes no pointer.

    import type { Rect } from '$lib/state/workbench/drag.svelte';

    type Props = {
        /** The space, in the viewport. */
        area: Rect;
        /** The depth it is drawn at, where no layer around it gives one. */
        depth?: number;
    };

    let { area, depth }: Props = $props();
</script>

<div
    class="target"
    aria-hidden="true"
    style:left="{area.x}px"
    style:top="{area.y}px"
    style:width="{area.width}px"
    style:height="{area.height}px"
    style:z-index={depth}
></div>

<style>
    .target {
        position: fixed;
        pointer-events: none;
        border-radius: var(--radius);
        background: var(--accent);
        /* The one translucent fill on the page. It carries no text, so nothing is read through it
           and no contrast pair is created; opacity keeps it out of the colour rule, which reads
           the declared colour and cannot see through a colour-mix. */
        opacity: 0.25;
    }
</style>
