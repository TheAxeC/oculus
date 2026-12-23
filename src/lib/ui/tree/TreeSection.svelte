<script lang="ts">
    // Layer 3, primitive. A collapsible section of explorer rows, drawn inside a
    // ui/tree/TreeView.svelte: a heading row with the section's name, its controls and its count at
    // the right edge, and under it, while it is open, the group the caller's rows are drawn into.
    // Whether it is open is the caller's, so a view keeps it in its instance state and a section
    // closed before a tab switch is closed after it. The caller may draw the head's name itself,
    // through `words`, and give the head an accessible name that says more than the name drawn,
    // through `name`, as a row of ui/tree/TreeItem.svelte takes both, and draw beside its controls
    // something that stays shown and outside the fold's press, through `end`. A line runs across
    // the head's top edge, which `noTopLine` leaves out under a line the view draws itself. The
    // head stands at tree level 1 unless the caller gives its `level`.
    //
    // Six options, each off when not given, let a view group rows, text or forms under the heading
    // in place of ui/controls/heads/GroupHead.svelte; with none given a section draws as above.
    // `sticky` keeps the head at the top of the scroller while its body scrolls under it, by
    // GroupHead's offset: the section reads the heads above it from `--group-strip` as
    // `--group-above`, the head sticks that far down (less the scroller's top padding,
    // `--pane-pad-top`), and the body tells what it holds the heads above it with this one's
    // height added, so a nested sticky head and a table's sticky header row stand under it. The
    // head is as tall as a row and the body starts right under it, so a sticky head covers no row
    // of its body (`--group-strip-gap` is 0). `glyph` is the group's glyph, drawn before its name.
    // `tone` is the group's hue, a colour name its name and count are drawn in, as GroupHead's.
    // `keep` keeps a folded body in the page, hidden until found, so a reveal finds what it holds
    // and the browser's find-in-page searches it; a match inside unfolds the section through
    // `ontoggle`. `plain` draws a body that is no list, such as text or a form, in a box rather
    // than a group of the tree. `headingCase` is the letter case of the head's name for the view
    // (`--tree-heading-case`, capitals when not given).

    import type { Snippet } from 'svelte';
    import TreeItem from './TreeItem.svelte';
    import type { ItemDrag } from './item-props.ts';
    import type { TreeNav } from './tree-keys.ts';

    type Props = {
        /** The section's name, already translated; also the name of its group. */
        label: string;
        /** The head's accessible name, when it says more than the name drawn. */
        name?: string;
        /**
         * The head's name drawn by the caller in the place of the label's text, for a head that
         * draws something under its name, such as the moving line of a folded list.
         */
        words?: Snippet;
        /** The head's id in the tree the section is drawn in. */
        id: string;
        nav?: TreeNav;
        /** How many rows the section holds, drawn on its head. */
        count?: number;
        /** Draw the count as a pill. */
        badge?: boolean;
        /** The hover words of the count. */
        countTitle?: string;
        open: boolean;
        ontoggle: () => void;
        /** The tooltip of the head, when it says more than the name does. */
        title?: string;
        /** The section's own controls, drawn on its head and handed the tabindex they take. */
        actions?: Snippet<[number]>;
        /**
         * Draw the head's controls at full strength always, rather than while the pointer is over
         * the head: for a control that adds to the section, and for controls over the whole
         * section, such as the Deposits view's, both of which a reader looks for first.
         */
        showActions?: boolean;
        /**
         * Keep the head's controls at their whole width when the head is short of room, so what
         * else the head draws gives way to them, as a box at the head's end does.
         */
        keptActions?: boolean;
        /**
         * What the head draws at all times before its controls and its count, outside the press
         * that folds it: a box the reader types into, such as the days of Live HPC's Finished, or
         * a mark that the rows are stale. It is handed the tabindex a control in it takes.
         */
        end?: Snippet<[number]>;
        /** What lets the head be dragged over the heads of the other sections of its view. */
        drag?: ItemDrag;
        /**
         * Leave out the line across the head's top edge, for a section that stands right under a
         * line its view draws itself; the line is drawn when this is not given.
         */
        noTopLine?: boolean;
        /**
         * The tree level of the head, 1 when not given; a section drawn under a row of its tree,
         * such as the sections under a session's repository row, stands a level below that row.
         */
        level?: number;
        /**
         * The indent the head is drawn at, 0 when not given; a section nested in another section,
         * such as a section of a cluster in Live HPC, stands one indent in from the outer head.
         */
        depth?: number;
        /** Keep the head at the top of the scroller while the body scrolls under it. */
        sticky?: boolean;
        /** The glyph name drawn before the head's name, or nothing for a head with none. */
        glyph?: string;
        /** A hue name the head's name and count are drawn in, or nothing for the row's colours. */
        tone?: string;
        /** Keep the folded body in the page, hidden until found, rather than drawing nothing. */
        keep?: boolean;
        /** Draw the body in a box rather than as a group of rows, for text or a form. */
        plain?: boolean;
        /** The letter case of the head's name (`--tree-heading-case`), capitals when not given. */
        headingCase?: 'uppercase' | 'none';
        /**
         * The rows, each an `li` with role none around a row one level below the head, or, with
         * `plain`, what the box holds.
         */
        children?: Snippet;
    };

    let {
        label,
        name,
        words,
        id,
        nav,
        count,
        badge = false,
        countTitle,
        open,
        ontoggle,
        title,
        actions,
        showActions = false,
        keptActions = false,
        end,
        drag,
        noTopLine = false,
        level = 1,
        depth = 0,
        sticky = false,
        glyph,
        tone,
        keep = false,
        plain = false,
        headingCase,
        children
    }: Props = $props();

    /** The head's height, which the body adds to the heads above it for what it holds. */
    let head = $state(0);

    /** The body is drawn while the section is open, and while it is folded when it is kept. */
    const drawn = $derived(children !== undefined && (open || keep));

    /** What the body tells the sticky heads and header rows it holds. */
    const strip = $derived(sticky ? `calc(var(--group-above) + ${String(head)}px)` : undefined);

    /** Unfold a folded section, as a find-in-page match inside its kept body asks. */
    function found(): void {
        if (!open) ontoggle();
    }
</script>

<div
    class="section"
    class:bare={noTopLine}
    class:sticky
    class:toned={tone !== undefined}
    style:--section-tone={tone === undefined ? undefined : `var(--c-${tone}-txt)`}
    style:--tree-heading-case={headingCase}
>
    <div class="head" bind:offsetHeight={head}>
        <TreeItem
            {label}
            {name}
            {words}
            {id}
            {nav}
            {level}
            {depth}
            heading
            {glyph}
            {count}
            {badge}
            {countTitle}
            expanded={open}
            {title}
            onclick={ontoggle}
            actions={keptActions ? undefined : actions}
            after={keptActions ? actions : undefined}
            {showActions}
            {end}
            trailing={end !== undefined}
            {drag}
            nameStyle={tone === undefined ? undefined : '--tone-txt: var(--section-tone)'}
        />
    </div>
    {#if drawn && children !== undefined}
        {#if plain}
            <div
                class="body"
                style:--group-strip={strip}
                hidden={open ? false : 'until-found'}
                onbeforematch={found}
            >
                {@render children()}
            </div>
        {:else}
            <ul
                class="list"
                role="group"
                aria-label={label}
                style:--group-strip={strip}
                hidden={open ? false : 'until-found'}
                onbeforematch={found}
            >
                {@render children()}
            </ul>
        {/if}
    {/if}
</div>

<style>
    .section {
        display: flex;
        flex-direction: column;
        min-width: 0;
        border-top: 1px solid var(--line);
    }

    .section.bare {
        border-top: none;
    }

    /* The head is a box of its own only where it sticks; elsewhere the row is the section's. */
    .head {
        display: contents;
    }

    /* A sticky section reads the heads above it, sticks under them on the panel's paint, and
       leaves no space between its head and its body. */
    .section.sticky {
        --group-above: var(--group-strip, 0px);
        --group-strip-gap: 0px;
    }

    .sticky > .head {
        display: block;
        position: sticky;
        top: calc(var(--group-above) - var(--pane-pad-top, 0px));
        z-index: 2;
        background: var(--panel);
    }

    /* A toned head draws its count in its hue, as its name. */
    .toned > .head :global(.count:not(.badge)) {
        color: var(--section-tone);
    }

    .list {
        display: flex;
        flex-direction: column;
        margin: 0;
        padding: 0;
        list-style: none;
        min-width: 0;
    }

    .body {
        min-width: 0;
    }
</style>
