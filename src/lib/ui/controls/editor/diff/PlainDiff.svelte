<script lang="ts">
    // Layer 3, primitive, partial of diff/DiffEditor.svelte. The modified text as a plain block,
    // which the diff editor draws until Monaco has loaded and which the unit suite's server render
    // draws too: monospace, unwrapped and indented past where the line numbers will stand. In an
    // editor that fills its box it covers the box; in one that grows to its content (`sized`) it
    // takes the height of its lines.

    type Props = {
        /** The modified side's text. */
        text: string;
        /** Whether the editor grows to its content's height rather than filling its box. */
        sized: boolean;
    };

    let { text, sized }: Props = $props();
</script>

<pre class="plain" class:sized>{text}</pre>

<style>
    .plain {
        box-sizing: border-box;
        margin: 0;
        overflow: hidden;
        padding: 0 0 0 8ch;
        background: var(--panel);
        color: var(--ink-txt, var(--ink));
        font-family: var(--font-mono);
        line-height: 1.45;
        white-space: pre;
    }

    .plain.sized {
        position: static;
    }

    .plain:not(.sized) {
        position: absolute;
        inset: 0;
    }
</style>
