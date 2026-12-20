<script lang="ts">
    // Layer 3, primitive. One row of an explorer: a line of one fixed height holding the indent
    // guides of its depth, the expand arrow of a row that opens, the row's icon, the name and a
    // muted detail, which row/RowLine.svelte draws, then the row's own controls, and at the right
    // edge a count or a mark; controls given as `after` follow the count. A heading row is the same
    // line drawn as the head of a section, its name bold in capitals (item-props.ts `heading`).
    // This file keeps what the row does and the boxes its line sits in; RowLine keeps what the line
    // draws in each state.
    //
    // Every icon of a row sits in one box, `--row-icon`, which the row sets and row/RowIcon.svelte
    // draws: 16 px times the text scale, and three characters of the row's font under a terminal
    // palette, where a glyph is its text stand-in. The row's least width counts that box.
    //
    // A row a reader types into is given a `field`. A row whose field takes the name's place, given
    // an empty label (a rename, a new file's name, a watch expression), draws the field inside its
    // line where the name would be, so the field starts at the x the row's name starts at. A row
    // that keeps its label beside the field (New branch) draws the label and then the field.
    //
    // A row with something to do when pressed carries a button over its name, which is what a
    // pointer presses, and the row itself answers a press on the space beyond its parts, so the
    // whole line opens what the name opens; a row given nothing to do is the same line as text. The
    // controls sit beside the line rather than inside it, since a button holds no button, and the
    // tooltip opens while the pointer is anywhere over the row. They are drawn while the pointer is
    // over the row or the focus is inside it and otherwise take no room, as in VS Code's lists, so
    // the name of a row in a narrow pane gives way to its controls only while they are drawn
    // (row/TreeActions.svelte). A row given `showActions` draws them always, for a section head
    // whose control adds to the section, or whose controls act on the whole section and are what a
    // reader looks for first, as the DEPOSITS head's.
    //
    // A row drawn in a ui/tree/TreeView.svelte is a treeitem, and the treeitem is what takes the
    // keyboard's focus: it spreads what the tree's `nav` hands it from zag's tree-view machine (its
    // id, role, level, open state, place in the focus order and focus handler), and hands the tree
    // its label for the type-ahead. The tree answers the arrow keys; Enter on the row presses its
    // button unless the tree binds Enter to its caller's keymap. The button is no stop of its own,
    // and a press on it puts the focus on the treeitem, so the arrow keys go on from there. The
    // row's controls are no stop either until the focus is inside the row: the caller's `actions`
    // snippet is handed the tabindex to give them, 0 while the row holds the focus and -1
    // otherwise. A row given a `level` outside a tree is a treeitem at that level, with the open
    // state its `expanded` says.
    //
    // A row given `drag` can be picked up and dropped on within its list: the row spreads the
    // browser's drag events the caller hands it, and draws a 2px line in the accent on the edge a
    // drop would land on (`drag.place`).
    //
    // A row given `onpressagain` reports the second press of a double click when the button goes
    // down. The browser's dblclick never reaches a row that what its first press opened has
    // covered.
    //
    // Selected is the reader's cursor and is drawn with the accent tint under the ink; current is
    // what is in force (a checked-out branch, the workspace in use) and is drawn as a bold name
    // with a check, never as a selection. A strong row is drawn at weight 600 with no check, for
    // the commit the checkout is on; a struck row has its name struck through, and `nameStyle` sets
    // custom properties on the name (a status tone). A caller that draws the name itself (a run of
    // folders, matched letters) hands `words`, which takes the name's place inside it.
    //
    // A count is plain text in the number font, or with `badge` a pill (the count of a section or a
    // group); `countTitle` says what it counts. A `trailing` row draws its `end` before its
    // controls, both at the right edge, for the pills of a graph row. A `yielding` row's controls
    // lay themselves out (row/TreeActions.svelte), and the controls given as `after` keep their
    // room; in every row the name gives way to the controls before any control does. Words given
    // as `gives`, drawn after the count and before `after`, give way before the name: they are cut
    // with an ellipsis down to the width of 3 characters while the name is drawn whole, and the
    // name is cut only once they are at that least. A `whole` row of text keeps its words at their
    // whole width, and its end gives way, cut with an ellipsis, as a usage window's reset words do.
    //
    // The row sets `--row-bg` to its own background in each state (rest, hover, selected). A holder
    // that draws beside the row rather than inside it, as a graph row does its lanes (CommitRow,
    // GraphHead), sets the same values on itself, and the rings of its circles are drawn in those.
    //
    // The tooltip sits inside the button, around the line, so it opens for a pointer resting on the
    // row and never for the keyboard's focus: a tooltip opened by an arrow key would cover the row
    // the next arrow key goes to.

    import { depthFrom } from './row/depth-from';
    import Tooltip from '../menu/Tooltip.svelte';
    import RowLine from './row/RowLine.svelte';
    import TreeActions from './row/TreeActions.svelte';
    import { pressedByKey } from './tree-keys.ts';
    import type { TreeItemProps } from './item-props.ts';

    let {
        label,
        name,
        glyph,
        picture,
        glyphStyle,
        file,
        folder,
        emptyIcon = false,
        depth = 0,
        level,
        expanded,
        selected = false,
        current = false,
        heading = false,
        tone,
        count,
        badge = false,
        countTitle,
        strong = false,
        struck = false,
        nameStyle,
        trailing = false,
        yielding = false,
        whole = false,
        title,
        id,
        nav,
        onclick,
        onpressagain,
        detail,
        words,
        field,
        actions,
        showActions = false,
        after,
        gives,
        end,
        drag
    }: TreeItemProps = $props();

    /** The depth the tree this row is in is drawn from (row/depth-from.ts). */
    const from = depthFrom();
    /** The levels the row stands in, one guide each; a depth below 0 draws none. */
    const levels = $derived(depth < 0 ? 0 : depth + from);

    /**
     * Whether the row's field takes the name's place, the row having no label to draw. A field is
     * drawn only in a row of text, one with nothing to do when pressed.
     */
    const inPlace = $derived(field !== undefined && label === '' && onclick === undefined);

    /** Whether the focus is on the row or one of its controls. */
    let inside = $state(false);

    let box: HTMLDivElement | undefined = $state();
    let button: HTMLButtonElement | undefined = $state();

    /** Whether the row is a stop of a tree, which is what makes the treeitem the focus target. */
    const inTree = $derived(id !== undefined && nav !== undefined && level !== undefined);

    /** What the tree's `nav` hands the row, while it is a row of a tree. */
    const fromTree = $derived(inTree && id !== undefined ? (nav?.row(id, label) ?? {}) : {});

    /**
     * Enter on the row presses its button; the tree's own keys go on to the tree. A key the tree
     * binds to its caller's keymap (Enter among them, in the file browser) is the caller's.
     */
    function keyed(event: KeyboardEvent): void {
        pressedByKey(event, { box, inTree, bound: nav?.bound, button });
    }

    function pressed(event: MouseEvent): void {
        if (inTree) box?.focus({ preventScroll: true });
        onclick?.(event);
    }

    /** A press on the row's own space, beyond every part drawn in it, opens the row. */
    function pressedRow(event: MouseEvent): void {
        if (event.target === box && onclick !== undefined) pressed(event);
    }

    function left(event: FocusEvent): void {
        const next = event.relatedTarget;
        if (box !== undefined && next instanceof Node && box.contains(next)) return;
        inside = false;
    }
</script>

{#snippet typed()}
    <span class="field" class:placed={inPlace}>
        {@render field?.()}
    </span>
{/snippet}

{#snippet line()}
    <RowLine
        depth={levels}
        {label}
        {glyph}
        {picture}
        {glyphStyle}
        {file}
        {folder}
        {emptyIcon}
        {expanded}
        {tone}
        {nameStyle}
        {detail}
        {words}
        {selected}
        {current}
        {strong}
        {struck}
        field={inPlace ? typed : undefined}
    />
{/snippet}

<div
    class="item"
    style:--depth={levels}
    class:selected
    class:current
    class:heading
    class:strong
    class:struck
    class:giving={gives !== undefined}
    class:muted={tone === 'muted'}
    class:warn={tone === 'warn'}
    class:error={tone === 'error'}
    class:link={tone === 'link'}
    role={level === undefined ? undefined : 'treeitem'}
    aria-label={level === undefined ? undefined : (name ?? label)}
    aria-level={level}
    aria-expanded={level === undefined ? undefined : expanded}
    aria-selected={level === undefined ? undefined : selected}
    aria-current={current ? 'true' : undefined}
    {...fromTree}
    draggable={drag?.draggable === true ? 'true' : undefined}
    data-drop-place={drag?.place}
    ondragstart={drag?.ondragstart}
    ondragover={drag?.ondragover}
    ondragleave={drag?.ondragleave}
    ondrop={drag?.ondrop}
    ondragend={drag?.ondragend}
    bind:this={box}
    onclick={pressedRow}
    onkeydown={keyed}
    onfocusin={() => (inside = true)}
    onfocusout={left}
>
    {#if onclick === undefined}
        <span class="main text" class:labelled={field !== undefined && !inPlace} class:whole>
            <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
            {@render line()}
        </span>
        {#if field !== undefined && !inPlace}
            <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
            {@render typed()}
        {/if}
    {:else}
        <button
            type="button"
            class="main"
            aria-label={name ?? label}
            tabindex={inTree ? -1 : undefined}
            bind:this={button}
            onclick={pressed}
            onmousedown={(event: MouseEvent) => {
                if (event.button === 0 && event.detail === 2) onpressagain?.(event);
            }}
        >
            <!-- The words describe the element that takes the focus: the row in a tree, whose
                 button takes none, and the button outside one. -->
            <Tooltip
                text={title ?? ''}
                block
                describes={level === undefined ? button : box}
                over={box}
            >
                <span class="line">
                    <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                    {@render line()}
                </span>
            </Tooltip>
        </button>
    {/if}
    {#if trailing && end !== undefined}
        <span class="end">{@render end()}</span>
    {/if}
    {#if actions !== undefined}
        <TreeActions shown={showActions} {yielding}>
            {@render actions(inside ? 0 : -1)}
        </TreeActions>
    {/if}
    {#if count !== undefined}
        <span class="count" class:badge title={countTitle}>{count}</span>
    {/if}
    {#if gives !== undefined}
        <TreeActions shown={showActions} yielding={false} giving>
            {@render gives()}
        </TreeActions>
    {/if}
    {#if after !== undefined}
        <TreeActions shown={showActions} yielding={false} kept>
            {@render after(inside ? 0 : -1)}
        </TreeActions>
    {/if}
    {#if !trailing && end !== undefined}
        <span class="end">{@render end()}</span>
    {/if}
</div>

<style>
    /* The row's height, one level's indent, the two type sizes and the two measures of an indent
       guide (`--tree-guide-gap`, `--tree-guide-shift`) are the tokens of themes/tokens.css, which
       an ancestor may set for a tree of its own. Each but the gap is multiplied by the text size
       where it is drawn, here or in row/Guides.svelte. */
    /* A row never narrows past its guides, its arrow, its icon and the first characters of its
       name (`--depth` guides, each its indent and twice its gap, the arrow slot, the icon box and
       the 4px gaps of the line): in a pane narrower than that it runs past the pane's edge, its
       tint with it, and the pane scrolls sideways, so the controls a narrow row draws give way
       (row/TreeActions.svelte) rather than lie over the icon. The name part keeps the same least
       width, so the controls are what give way. */
    .item {
        --row-icon: calc(var(--icon-box) * var(--text-scale, 1));
        --row-least: calc(
            var(--depth, 0) *
                (var(--tree-indent) * var(--text-scale, 1) + 2 * var(--tree-guide-gap)) +
                (var(--icon-box) * var(--text-scale, 1) + 4px) + (var(--row-icon) + 4px) + 4ch + 6px
        );
        display: flex;
        align-items: center;
        height: calc(var(--tree-row) * var(--text-scale, 1));
        min-width: var(--row-least);
        border-radius: var(--radius-sm);
        color: var(--ink-txt, var(--ink));
        font-size: calc(var(--tree-font) * var(--text-scale, 1));
        --row-bg: var(--panel);
    }

    /* The box every icon of the row sits in (row/RowIcon.svelte, `--row-icon`) is the glyph's box:
       16 px times the text scale, and under a terminal palette three characters of the row's font,
       as Glyph.svelte draws a stand-in, which the least width above then counts. */
    :global(body.rice) .item {
        --row-icon: 3ch;
    }

    /* A row that only says something (no bookmark yet, nothing changed) has nothing to point at,
       and a selected row keeps its selection tint under the pointer. */
    .item:not(.muted, .warn, .error, .selected):hover {
        --row-bg: var(--chip);
        background: var(--chip);
    }

    /* Where a dragged item would land in the row's list: a 2px line on that edge of the row. */
    .item[data-drop-place='before'] {
        box-shadow: inset 0 2px 0 var(--accent);
    }

    .item[data-drop-place='after'] {
        box-shadow: inset 0 -2px 0 var(--accent);
    }

    /* The controls are drawn while the pointer is over the row, the focus is inside it or the row
       is selected, as VS Code's lists draw a row's inline actions. */
    .item:hover,
    .item:focus-within,
    .item.selected {
        --actions-display: flex;
    }

    .item.selected {
        --row-bg: var(--accent-bg);
        background: var(--accent-bg);
        color: var(--on-accent-bg, var(--ink));
    }

    /* The outline is the row's, so it closes round the controls as well as the name. */
    .item:focus-visible,
    .item:has(:focus-visible) {
        outline: 1px solid var(--accent);
        outline-offset: -1px;
    }

    /* The name takes the row's free width from a basis of nothing, so it gives way before the
       controls do and the controls, count and status letter sit at the pane's right edge, the
       letters of a list down one column, as in VS Code's Explorer and Source Control. */
    .main {
        display: flex;
        flex: 1 1 0;
        align-items: center;
        height: calc(var(--tree-row) * var(--text-scale, 1));
        min-width: var(--row-least);
        padding: 0 4px 0 2px;
        border: 0;
        background: none;
        color: inherit;
        font: inherit;
        text-align: left;
        white-space: nowrap;
    }

    button.main {
        cursor: pointer;
    }

    /* A row with words that give way (`gives`, row/TreeActions.svelte's `giving` box) hands its
       room to the name first: the name grows with a weight 1000 times the words' up to its whole
       width, so the words have room only once the name is whole, and are cut down to their least
       while the name is not. Below the name's least and the words' least, both stay at their
       least and the controls give way as in any row. The room left once both are whole lies after
       the name, so the controls stay at the pane's right edge. */
    .item.giving .main {
        flex-grow: 1000;
        max-width: max-content;
        margin-right: auto;
    }

    /* A row of text whose words are kept whole keeps their whole width, and the end gives way. */
    .main.text.whole {
        min-width: min-content;
    }

    /* A row of text lays its parts out as the button's line does. */
    .main.text {
        gap: 4px;
    }

    /* A row that draws its label beside its field keeps the label's part to its own width and
       gives the rest to the field. */
    .main.labelled {
        flex: 0 0 auto;
    }

    button.main:focus-visible {
        outline: none;
    }

    .line {
        display: flex;
        align-items: center;
        gap: 4px;
        min-width: 0;
    }

    .link .line {
        justify-content: center;
    }

    .count,
    .end {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        color: var(--muted-txt, var(--muted));
        font-size: var(--fs-sm);
    }

    /* On the accent tint the count and the end are drawn in the tint's own text colour, which the
       theme derives to read on it, where the muted colour does not; row/RowLine.svelte does the
       same for the parts of the line. */
    .item.selected .count,
    .item.selected .end {
        color: var(--on-accent-bg, var(--ink));
    }

    .count,
    .end {
        flex: 0 0 auto;
        padding: 0 var(--tree-end-inset) 0 4px;
        font-family: var(--font-num);
    }

    /* The end gives way when the row is short of room, as a box on a section's head does, so the
       controls drawn on hover stay inside the row; its words end in an ellipsis on their line. */
    .end {
        flex-shrink: 1;
        white-space: nowrap;
    }

    /* A slot given nothing to show takes no room. */
    .end:empty {
        display: none;
    }

    /* A section head keeps its count 6px from the edge whatever the view's rows keep. */
    .heading .count {
        padding-right: 6px;
    }

    /* The count as a pill: the number in the small size on the line fill, at least a square of
       the badge size, `--tree-end-inset` from the row's edge (a section head's: 6px). */
    .count.badge,
    .item.selected .count.badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        min-width: calc(var(--tree-badge-size) * var(--text-scale, 1));
        min-height: calc(var(--tree-badge-size) * var(--text-scale, 1));
        margin-right: var(--tree-end-inset);
        padding: 3px 5px;
        border-radius: 11px;
        background: var(--line);
        color: var(--on-line);
        font-family: var(--font-ui);
        font-variant-numeric: tabular-nums;
        font-size: calc(var(--tree-badge-font) * var(--text-scale, 1));
        line-height: calc(var(--tree-badge-font) * var(--text-scale, 1));
        text-align: center;
    }

    /* The field takes the width the row leaves it, after the label's part or, in place of the
       name, after the icon's box, and ends 4px from the row's end. */
    .field {
        display: flex;
        flex: 1 1 auto;
        align-items: center;
        gap: 4px;
        min-width: 0;
        padding-right: 4px;
    }

    /* In the name's place the field sits inside the row's part, whose own 4px right padding is
       then the field's, and whose words are kept on one line; the field's words wrap, so a message
       under a name being typed (row/NameField.svelte) wraps inside its box. */
    .field.placed {
        padding-right: 0;
        white-space: normal;
    }

    .heading {
        font-size: var(--tree-heading-size, calc(var(--tree-heading-font) * var(--text-scale, 1)));
    }

    .heading .count.badge {
        margin-right: 6px;
    }

    .heading .main {
        font-weight: var(--tree-heading-weight, 700);
        text-transform: var(--tree-heading-case, uppercase);
    }
</style>
