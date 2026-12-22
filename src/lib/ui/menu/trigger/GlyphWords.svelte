<script lang="ts">
    // Layer 3, primitive partial. Words that hold glyphs of their own (menu-items.ts, `MenuWords`):
    // one text, or texts and glyphs in their order with a space between each two, such as a count
    // after the glyph that names it. A status MenuOpener draws its words with it, and so does a
    // status item that hands a ToolButton words as its children, so both draw them alike.

    import Glyph from '../../display/Glyph.svelte';
    import type { MenuWords } from '../menu-items';

    let { words }: { words: MenuWords } = $props();

    /** The words as parts, a text alone being one part. */
    const parts = $derived(typeof words === 'string' ? [words] : words);
</script>

{#each parts as part, at (at)}
    {at > 0 ? ' ' : ''}
    {#if typeof part === 'string'}
        {part}
    {:else}
        <Glyph name={part.glyph} turning={part.turning === true} />
    {/if}
{/each}
