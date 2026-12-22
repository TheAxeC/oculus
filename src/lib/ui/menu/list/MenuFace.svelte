<script lang="ts">
    // Layer 3, primitive, partial of ui/menu/list/MenuList.svelte. What one choice of a menu shows
    // inside its row: its label, the check mark of the chosen one of a set, its dot, its glyph or
    // its picture with a mark's dot on it (ui/frame/toolbar/MarkDot.svelte), its badge, the keys
    // that run it, and the chevron of a choice that holds a list of its own. The row around it, the
    // item bits-ui moves the keyboard over, is MenuList's.
    //
    // The label comes first and the dot, the glyph and the picture are drawn before it by the flex
    // order, so the text of a choice begins with its label, which is what bits-ui's type-ahead
    // reads.

    import Glyph from '../../display/Glyph.svelte';
    import MarkDot from '../../frame/toolbar/MarkDot.svelte';
    import { marked, type MenuItem } from '../menu-items';

    let { item }: { item: MenuItem } = $props();

    /** The hue of one item's dot, as the one inline style this primitive writes. */
    function dotStyle(tone: string): string {
        return `--tone: var(--c-${tone})`;
    }

    /** The status pair for one item's badge. */
    function badgeStyle(tone: string | undefined): string | undefined {
        return tone === undefined
            ? undefined
            : `--badge-bg: var(--c-${tone}); --badge-fg: var(--on-c-${tone})`;
    }
</script>

<span class="label">{item.label}</span>
{#if item.checked !== undefined}
    <span class="check" aria-hidden="true">
        {#if item.checked}
            <Glyph name="check" />
        {/if}
    </span>
{/if}
{#if item.tone !== undefined}
    <span class="dot" style={dotStyle(item.tone)}></span>
{/if}
{#if item.glyph !== undefined}
    <span class="lead">
        <Glyph name={item.glyph} turning={item.turning === true} />
        {#if marked(item)}
            <MarkDot />
        {/if}
    </span>
{:else if item.picture !== undefined}
    <span class="lead">
        <img class="picture" src={item.picture} alt="" />
        {#if marked(item)}
            <MarkDot />
        {/if}
    </span>
{/if}
<!-- Hidden from the accessible name: the item keeps its label, and a mark's words, as its
     name, which is what a menuitem lookup by name relies on. The two forms are written out
     because a block inside the span would put the renderer's markers between the span and its
     count, which every reader of a count badge takes as one text node. -->
{#if (item.badgeGlyph ?? '') !== ''}
    <span
        class="item-badge"
        style={badgeStyle(item.badgeTone)}
        title={item.badgeTitle}
        aria-hidden="true"
    >
        <Glyph name={item.badgeGlyph ?? ''} />{item.badge}
    </span>
{:else if item.badge}
    <span
        class="item-badge"
        style={badgeStyle(item.badgeTone)}
        title={item.badgeTitle}
        aria-hidden="true"
    >
        {item.badge}
    </span>
{/if}
{#if item.hint !== undefined && item.hint !== ''}
    <span class="hint">{item.hint}</span>
{/if}
{#if item.items !== undefined}
    <span class="more" aria-hidden="true">
        <Glyph name="chevron" />
    </span>
{/if}

<style>
    .dot {
        order: -1;
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: var(--tone);
        flex: none;
    }

    /* A choice's glyph or picture is the box its mark's dot (MarkDot.svelte) is placed in. */
    .lead {
        position: relative;
    }

    /* A choice's picture takes the glyph's box, as a ToolButton's does (ToolFace.svelte). */
    .picture {
        flex: none;
        width: calc(var(--icon-box) * var(--text-scale, 1));
        height: calc(var(--icon-box) * var(--text-scale, 1));
        object-fit: contain;
    }

    /* The check mark of the chosen one of a set, in a box of the icon's size before the words. */
    .check {
        order: -2;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        width: 1em;
        height: 1em;
    }

    .item-badge {
        margin-left: auto;
        padding: 0 4px;
        border-radius: var(--radius-pill);
        background: var(--badge-bg, var(--chip));
        color: var(--badge-fg, var(--accent-txt, var(--accent)));
        font-family: var(--font-num);
        font-size: var(--fs-xs);
    }

    /* The keys of a choice sit at the end of its line, in the muted colour. */
    .hint {
        margin-left: auto;
        padding-left: 16px;
        color: var(--muted-txt, var(--muted));
        font-size: var(--fs-sm);
    }

    .more {
        display: inline-flex;
        margin-left: auto;
        color: var(--muted-txt, var(--muted));
    }

    .item-badge + .more {
        margin-left: 0;
    }
</style>
