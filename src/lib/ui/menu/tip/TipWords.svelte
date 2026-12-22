<script lang="ts">
    // Layer 3, primitive. The words inside the bubble of ui/menu/Tooltip.svelte. They take the
    // height the bubble has room for and scroll past it. Only words that scroll take the pointer:
    // the others let it through to what the bubble covers. They scroll in a box inside the bubble,
    // so the arrow outside the bubble is not cut.

    type Props = {
        text: string;
        /** Drawn in place of `text`, each on one line cut with an ellipsis. */
        lines: string[] | undefined;
        /** Whether the words are taller than their box. */
        scrolls?: boolean;
        /** The box the words scroll in, while it is drawn. */
        box?: HTMLElement;
        /** The pointer came onto words that scroll. */
        onarrive: () => void;
        /** The pointer left them. */
        onleave: () => void;
    };

    let {
        text,
        lines,
        scrolls = $bindable(false),
        box = $bindable(),
        onarrive,
        onleave
    }: Props = $props();

    /** A press on the words leaves the focus on the control, whose keys scroll them. */
    function kept(event: MouseEvent): void {
        event.preventDefault();
    }

    $effect(() => {
        if (box === undefined) return;
        const shown = box;
        const measured = new ResizeObserver(() => {
            scrolls = shown.scrollHeight > shown.clientHeight;
        });
        measured.observe(shown);
        shown.addEventListener('pointerenter', onarrive);
        shown.addEventListener('pointerleave', onleave);
        shown.addEventListener('mousedown', kept);
        return () => {
            measured.disconnect();
            shown.removeEventListener('pointerenter', onarrive);
            shown.removeEventListener('pointerleave', onleave);
            shown.removeEventListener('mousedown', kept);
            scrolls = false;
        };
    });
</script>

<div class="said" class:scrolls bind:this={box}>
    {#if lines === undefined}
        {text}
    {:else}
        {#each lines as line, index (index)}
            <span class="line">{line}</span>
        {/each}
    {/if}
</div>

<style>
    .said {
        min-height: 0;
        padding: 3px 6px;
        overflow-y: auto;
        overscroll-behavior: contain;
    }

    .said.scrolls {
        pointer-events: auto;
    }

    /* A line of a caller's list stays one line, cut at the bubble's width. */
    .line {
        display: block;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
</style>
