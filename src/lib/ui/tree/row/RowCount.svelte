<script lang="ts">
    // Layer 3, primitive. The count at the right edge of a tree row (ui/tree/TreeItem.svelte): how
    // many rows a heading or a group has, as plain text in the number font, or with `badge` as a
    // pill. Its hover words say what it counts.

    type Props = {
        count: number;
        /** Draw the count as a pill. */
        badge: boolean;
        /** The hover words, already translated. */
        title?: string;
        /** The row is selected, so the count is drawn on the accent tint. */
        selected: boolean;
        /** The row is a section's head. */
        heading: boolean;
    };

    let { count, badge, title, selected, heading }: Props = $props();
</script>

<span class="count" class:badge class:selected class:heading {title}>{count}</span>

<style>
    .count {
        flex: 0 0 auto;
        min-width: 0;
        padding: 0 var(--tree-end-inset) 0 4px;
        overflow: hidden;
        text-overflow: ellipsis;
        color: var(--muted-txt, var(--muted));
        font-family: var(--font-num);
        font-size: var(--fs-sm);
    }

    /* On the accent tint the count is drawn in the tint's own text colour, which the theme derives
       to read on it, where the muted colour does not. */
    .count.selected {
        color: var(--on-accent-bg, var(--ink));
    }

    /* A section head keeps its count 6px from the edge whatever the view's rows keep. */
    .count.heading {
        padding-right: 6px;
    }

    /* The count as a pill: the number in the small size on the line fill, at least a square of
       the badge size, `--tree-end-inset` from the row's edge (a section head's: 6px). */
    .count.badge {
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

    .count.badge.heading {
        margin-right: 6px;
    }
</style>
