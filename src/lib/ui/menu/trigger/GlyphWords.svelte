<script lang="ts">
    // Layer 3, primitive partial. Words that hold glyphs and colours of their own (menu-items.ts,
    // `MenuWords`): one text, or parts in their order with a space between each two, such as a
    // count after the glyph that names it, a text of a tone or of the muted colour being drawn in
    // that colour. A gap is a box of its own width with no space beside it, so what it sets apart
    // stands the same distance off at every text size. A status MenuOpener draws its words with it,
    // and so does a status item that hands a ToolButton words as its children, so both draw them
    // alike.

    import Glyph from '../../display/Glyph.svelte';
    import type { MenuWords } from '../menu-items';

    let { words }: { words: MenuWords } = $props();

    /** The words as parts, a text alone being one part. */
    const parts = $derived(typeof words === 'string' ? [words] : words);

    /** Whether the part at `at` is a gap. */
    function gapAt(at: number): boolean {
        const part = parts[at];
        return typeof part === 'object' && 'gap' in part;
    }

    /** The parts with a space of its own between each two, none beside a gap. */
    const drawn = $derived(
        parts.flatMap((part, at) =>
            at === 0 || gapAt(at) || gapAt(at - 1) ? [part] : [' ' as const, part]
        )
    );
</script>

{#each drawn as part, at (at)}
    {#if typeof part === 'string'}
        {part}
    {:else if 'gap' in part}
        <span class="apart"></span>
    {:else if 'glyph' in part}
        <Glyph name={part.glyph} turning={part.turning === true} />
    {:else}
        <span
            class:toned={part.tone !== undefined}
            class:muted={part.muted === true}
            style={part.tone === undefined ? undefined : `--tone-txt: var(--c-${part.tone}-txt)`}
        >
            {part.text}
        </span>
    {/if}
{/each}

<style>
    /* The status bar sets `--status-ink` when its own colour makes the tones and the muted colour
       unreadable, and every part then takes the bar's ink. */
    .toned {
        color: var(--status-ink, var(--tone-txt));
    }

    .muted {
        color: var(--status-ink, var(--muted-txt, var(--muted)));
    }

    /* As wide as a status item's room at its side (ToolButton.svelte's status rule). */
    .apart {
        display: inline-block;
        width: 8px;
    }
</style>
