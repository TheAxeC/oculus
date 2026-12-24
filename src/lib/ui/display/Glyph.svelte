<script lang="ts">
    // Layer 3, primitive. The one place a glyph reaches the DOM. Every other component names a
    // glyph and this draws it, so config/catalogs/glyphs.yml stays the vocabulary and no source
    // file carries a drawing or a stand-in. It is decoration beside a label that already says the
    // same thing, so it is hidden from a screen reader. It sits in ui/display, below the forms, the
    // controls, the menus and the frames that draw it, so the primitives' folders import downward
    // only.
    //
    // What it draws is the line icon config/catalogs/icons.yml maps the name to, as the drawing the
    // server read out of the icon package, and nothing else. A terminal palette has no icons: there
    // the ASCII stand-in of config/catalogs/glyphs.yml is drawn as text instead. A name with no
    // drawing is a finding the server reports, and in the icon mode it draws an empty box rather
    // than any text. The drawing comes from a file rather than from this tree, so it passes the
    // icon filter of ui/html/html.ts before it is put into the page, once per file for the page
    // whose memo is provided above it (`useHtmlMemo`). The box carries the name it draws, so what a
    // surface draws is read by name in either mode rather than off the drawing.
    //
    // It is drawn at `--icon-box`, 16 px times the text scale, whatever the text beside it is; the
    // activity rail's 24 px and the status bar's 14 px are set as `--glyph-size` on those two
    // surfaces.

    import { glyph, glyphMode, iconSvg } from '$lib/state/shared/words/text';
    import { sanitiseSvg, useHtmlMemo } from '../html/html.ts';

    type Props = {
        /** A name in the `glyphs:` map of config/catalogs/glyphs.yml. An unknown name throws. */
        name: string;
        /** Turn the drawing round and round, for a thing that is under way. */
        turning?: boolean;
        /** Draw the lines dashed, for a thing that is planned and not yet so. */
        dashed?: boolean;
    };

    let { name, turning = false, dashed = false }: Props = $props();

    const memo = useHtmlMemo();

    /**
     * The stand-in's text in the ASCII mode, and otherwise the icon's drawing, the empty string for
     * a name with none. The stand-in is read in both, so a name the vocabulary lacks throws in
     * both.
     */
    const drawn = $derived.by((): { text: string; svg: string } => {
        const standIn = glyph(name);
        return glyphMode() === 'ascii'
            ? { text: standIn, svg: '' }
            : { text: '', svg: iconSvg(name) ?? '' };
    });
</script>

{#if drawn.svg === ''}
    <span class="glyph" class:turning data-glyph={name} aria-hidden="true">{drawn.text}</span>
{:else}
    <span class="glyph" class:turning class:dashed data-glyph={name} aria-hidden="true">
        <!-- eslint-disable-next-line svelte/no-at-html-tags -- the icon filter writes this -->
        {@html sanitiseSvg(drawn.svg, memo)}
    </span>
{/if}

<style>
    /* An icon is drawn at VS Code's icon size, 16 px grown with the text scale, whatever the text
       beside it is. A surface whose icon is another size, the activity rail's and the
       status bar's, sets `--glyph-size` on itself. The fixed box keeps a rail of glyphs in one
       column whatever the drawing or the stand-in is, and keeps the room of a name with no
       drawing. */
    .glyph {
        display: inline-block;
        flex: none;
        width: var(--glyph-size, calc(var(--icon-box) * var(--text-scale, 1)));
        text-align: center;
        line-height: 1;
    }

    /* The shift puts the icon's middle on the line's rather than its foot on the baseline. */
    .glyph :global(svg) {
        display: inline-block;
        width: var(--glyph-size, calc(var(--icon-box) * var(--text-scale, 1)));
        height: var(--glyph-size, calc(var(--icon-box) * var(--text-scale, 1)));
        vertical-align: -0.125em;
    }

    /* The dash and the gap are in the units of the icon's 24 px drawing. */
    .glyph.dashed :global(svg) {
        stroke-dasharray: 4 3.6;
    }

    /* A turning glyph goes round once a second; a reader who asks for less motion gets it still. */
    .glyph.turning :global(svg) {
        animation: glyph-turn 1s linear infinite;
    }

    @keyframes glyph-turn {
        to {
            transform: rotate(360deg);
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .glyph.turning :global(svg) {
            animation: none;
        }
    }

    /* A terminal palette draws the ASCII stand-in of config/catalogs/glyphs.yml instead of the
       icon, in the text size of the parent, and a stand-in is at most three characters wide,
       which tests/checks/config/config-folder.test.ts holds, so the box holds three of the
       theme's own face. The letters stand unspaced on one line, whatever the words beside them
       are spaced at, since a spaced stand-in is wider than its box and would break in two. */
    :global(body.rice) .glyph {
        width: 3ch;
        letter-spacing: normal;
        white-space: nowrap;
    }
</style>
