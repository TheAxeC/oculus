<script lang="ts">
    // Layer 3, primitive. A scroll box of plain text lines, every line of a log or an output held
    // and only the lines in view drawn (VirtualRows.svelte), each in the monospaced font and broken
    // where it is wider than the box. The box is no taller than `--line-rows-height` on the caller,
    // 240px when the caller sets none, and scrolls past that.

    import type { Attachment } from 'svelte/attachments';
    import VirtualRows from './VirtualRows.svelte';

    type Props = {
        /** The lines, the oldest first. */
        lines: readonly string[];
        /** The name a reader's screen reader gives the list. */
        label?: string;
    };

    let { lines, label }: Props = $props();

    /** A name for this box, which the list finds its scroll box by. */
    const mark = $props.id();
</script>

<ul class="lines" data-line-rows={mark} aria-label={label}>
    <VirtualRows
        count={lines.length}
        key={(at: number) => String(at)}
        scroller={`[data-line-rows="${mark}"]`}
    >
        {#snippet item(at: number, measured: Attachment<HTMLElement>)}
            <li class="line" {@attach measured}>{lines[at]}</li>
        {/snippet}
    </VirtualRows>
</ul>

<style>
    .lines {
        margin: 0;
        padding: 0 8px;
        list-style: none;
        max-height: var(--line-rows-height, 240px);
        overflow: auto;
        font-family: var(--font-mono, monospace);
        font-size: var(--fs-sm);
    }

    .line {
        white-space: pre-wrap;
        overflow-wrap: anywhere;
    }
</style>
