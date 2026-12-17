<script lang="ts">
    // Layer 3, partial of ui/tree/TreeItem.svelte. The controls of one row, drawn beside its line
    // at the right. As in VS Code's lists they are not drawn and take no room until the row says
    // otherwise, so a narrow pane gives a row's whole width to its name: the row sets
    // `--actions-display` to `flex` while the pointer is over it, the focus is inside it or it is
    // selected. `shown` draws them always; a control whose menu is open keeps them drawn while the
    // pointer and the focus are in the menu, so the menu stays by its opener; and a screen with no
    // pointer that hovers shows them all the time, since a control drawn only under a pointer is
    // one nobody can reach there.
    //
    // While they are drawn they keep their room and the row's name gives way to them first, down to
    // the least the row's name keeps (ui/tree/TreeItem.svelte). In a row too narrow even then, a
    // control is drawn at its full box or not at all, never narrower, so no two icons are drawn
    // over each other: the controls are laid out from the right, the last one first, each at its
    // own width, and one with no room left on the row's line wraps to a second line that the box,
    // one line tall, does not draw. So the controls drop whole from the left and the last control
    // is kept longest. A line's first item never wraps, so an empty item of no width starts the
    // line and the last control can wrap as well. The laying out from the right takes the controls
    // by `order`, the last child first, which keeps them in the order written for up to nine
    // controls; the order of the focus and of a screen reader is the order the caller wrote.
    //
    // `yielding` lays the controls out from the left in the order written, packed at the right,
    // and leaves their widths to the caller's own boxes: a box that shrinks is cut with an
    // ellipsis, and one with no room left on the line even at its least wraps away whole, as a
    // repository's row cuts its branch name before its Sync control drops. `kept` keeps the
    // controls' room whatever the row's width, for the `...` menu after a repository's badge and
    // Create Deposit on a deposit's row with no mirror, which give way to nothing. `giving` holds
    // words that give way before the row's name, as a deposit's tag does: the box is laid out from
    // nothing up to the words' whole width with the room the name leaves once it is whole, never
    // under the width of 3 characters, and the words are cut with an ellipsis at its edge
    // (ui/tree/TreeItem.svelte `gives`, which hands the name its room first).

    import type { Snippet } from 'svelte';

    type Props = {
        shown: boolean;
        yielding: boolean;
        kept?: boolean;
        giving?: boolean;
        children: Snippet;
    };

    let { shown, yielding, kept = false, giving = false, children }: Props = $props();
</script>

<span class="actions" class:shown class:yielding class:kept class:giving>{@render children()}</span>

<style>
    .actions {
        display: var(--actions-display, none);
        flex: 0 1 auto;
        flex-direction: row-reverse;
        flex-wrap: wrap;
        align-content: flex-start;
        align-items: center;
        height: 100%;
        min-width: 0;
        overflow: hidden;
        gap: 1px;
        padding-right: 2px;
    }

    .actions.shown,
    .actions:has(:global([aria-haspopup][aria-expanded='true'])) {
        display: flex;
    }

    /* The empty item of no width that starts the line, as tall as the box, so the line is the
       row's height and the controls stand in its middle. */
    .actions::before {
        content: '';
        flex: none;
        order: -1;
        width: 0;
        height: 100%;
    }

    .actions:not(.yielding, .giving) > :global(*) {
        flex: none;
        order: 8;
    }

    .actions:not(.yielding, .giving) > :global(:nth-last-child(1)) {
        order: 0;
    }

    .actions:not(.yielding, .giving) > :global(:nth-last-child(2)) {
        order: 1;
    }

    .actions:not(.yielding, .giving) > :global(:nth-last-child(3)) {
        order: 2;
    }

    .actions:not(.yielding, .giving) > :global(:nth-last-child(4)) {
        order: 3;
    }

    .actions:not(.yielding, .giving) > :global(:nth-last-child(5)) {
        order: 4;
    }

    .actions:not(.yielding, .giving) > :global(:nth-last-child(6)) {
        order: 5;
    }

    .actions:not(.yielding, .giving) > :global(:nth-last-child(7)) {
        order: 6;
    }

    .actions:not(.yielding, .giving) > :global(:nth-last-child(8)) {
        order: 7;
    }

    .actions.yielding {
        flex-direction: row;
        justify-content: flex-end;
    }

    .actions.kept {
        flex: none;
    }

    /* Words that give way: the box grows from nothing into the room the row's name leaves, up to
       the words' whole width and never under the width of 3 characters, on one line, and the
       words are cut with an ellipsis at its edge. */
    .actions.giving {
        flex: 1 1 0;
        flex-direction: row;
        flex-wrap: nowrap;
        min-width: 3ch;
        max-width: max-content;
    }

    .actions.giving > :global(*) {
        flex: 0 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    /* Each control of a yielding row has 4px on its left and a 16px line. */
    .actions.yielding :global(.tool),
    .actions.yielding :global(.opener) {
        margin-left: 4px;
        line-height: calc(var(--button-line) * var(--text-scale, 1));
    }

    /* The `...` menu of such a row is the same 20px box as the other controls. */
    .actions.yielding :global(.opener.bare) {
        min-width: calc(20px * var(--text-scale, 1));
        height: calc(20px * var(--text-scale, 1));
        padding: 0 1px;
    }

    @media (hover: none) {
        .actions {
            display: flex;
        }
    }

    /* A control on a row is a glyph on the row's own surface: the box a toolbar button draws would
       make every line of the tree a line of boxes. */
    .actions :global(.tool) {
        border-color: transparent;
        background: none;
        padding: var(--action-pad, 1px 3px);
    }

    /* A control that is on (a set bookmark star) has no fill here to carry the text colour drawn
       on the accent, so its glyph takes the accent itself, in every theme. */
    .actions :global(.tool.active) {
        color: var(--accent-txt, var(--accent));
    }

    /* A view that draws the icon controls of its rows closer sets `--action-pad`, the padding round
       the 16 px icon. */
    .actions :global(.tool.compact) {
        padding: var(--action-pad, 0 var(--tab-action-pad));
    }

    .actions :global(.tool:hover:not(:disabled)) {
        border-color: var(--line);
    }
</style>
