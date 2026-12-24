<script lang="ts">
    // Layer 3, primitive. A control's mark: the dot drawn at the top right of its glyph's box. A
    // marked tool button (ui/controls/tool-button/ToolFace.svelte) and a marked menu item, the same
    // button folded into a menu (ui/menu/list/MenuFace.svelte), both draw this dot, so the two
    // cannot differ; the name a screen reader hears for a marked control is marked-name.ts.
    //
    // The dot is placed against the nearest positioned box around it, which the caller makes the
    // box of the glyph or picture it marks. It is 6 px, scaled with the text, in the accent colour,
    // ringed by 1 px of the panel's colour so it stands apart from the glyph and from a pressed
    // fill, and takes no pointer. A terminal palette's glyph is text that fills its box to the
    // edge, so there the dot stands just outside the box and covers no character.
</script>

<span class="dot" aria-hidden="true"></span>

<style>
    .dot {
        position: absolute;
        top: -1px;
        right: -1px;
        box-sizing: border-box;
        width: calc(6px * var(--text-scale, 1));
        height: calc(6px * var(--text-scale, 1));
        border-radius: 50%;
        background: var(--accent);
        box-shadow: 0 0 0 1px var(--panel);
        pointer-events: none;
    }

    :global(body.rice) .dot {
        right: calc(-6px * var(--text-scale, 1));
    }
</style>
