<script lang="ts">
    // Layer 3, view partial. One row of a Live HPC list in a pane narrower than the bound
    // Hpc.svelte measures, drawn in two lines in place of a table row: the queue's and the finished
    // jobs' rows (jobs/JobRow.svelte), the sinfo rows (Capacity.svelte) and the Login node's rows
    // (Login.svelte). It holds what every such row shares, written once: the table row's padding,
    // line height and hairline (ui/display/table/Table.svelte), so the two forms of a list read
    // alike; line 2 in the small size, each of its parts whole and the line breaking between parts,
    // a part longer than the whole line breaking inside itself; and the list that holds the rows
    // drawn with no bullets and no inset. Line 1 is the caller's, laid out as the caller lays it,
    // and breaks inside itself only where it is longer than the line.
    //
    // A row may carry a control before line 1 (a fold), in a column of its own, with line 2 and
    // what follows the two lines (a fold's lines) under line 1. A row given `reveal` is filled
    // under the pointer, as a table row is, and sets `--row-reveal` to 1 while the pointer is over
    // it or the focus is inside it, and always where nothing hovers, for controls the caller draws
    // only then.

    import type { Snippet } from 'svelte';

    type Props = {
        /** Line 1. */
        first: Snippet;
        /** Line 2. */
        second: Snippet;
        /** A control before line 1, in a column of its own. */
        lead?: Snippet;
        /** What the row shows under its two lines. */
        children?: Snippet;
        /** Whether the row is filled under the pointer and reveals the caller's controls. */
        reveal?: boolean;
        /** The row's element, for a caller whose hover words open over the whole row. */
        element?: HTMLLIElement | undefined;
    };

    let { first, second, lead, children, reveal = false, element = $bindable() }: Props = $props();
</script>

<li class="row" class:lead={lead !== undefined} class:reveal bind:this={element}>
    {#if lead}
        <span class="before">
            {@render lead()}
        </span>
    {/if}
    <div class="first">
        {@render first()}
    </div>
    <div class="second">
        {@render second()}
    </div>
    {#if children}
        <div class="under">
            {@render children()}
        </div>
    {/if}
</li>

<style>
    /* The list that holds the rows: no bullets and no inset. */
    :global(ul):has(> .row) {
        margin: 0;
        padding: 0;
        list-style: none;
    }

    .row {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        padding: var(--table-cell-pad, 3px 8px 2px);
        border-bottom: 1px solid var(--line);
        line-height: calc(var(--button-line) * var(--text-scale, 1));
        font-size: var(--fs-md);
        color: var(--ink-txt, var(--ink));
    }

    /* The control before line 1 stands in the first column, and the lines in the last. */
    .row.lead {
        grid-template-columns: auto minmax(0, 1fr);
        column-gap: 4px;
    }

    .before {
        display: inline-flex;
        align-items: center;
        grid-column: 1;
        grid-row: 1;
    }

    .first,
    .second,
    .under {
        grid-column: -2 / -1;
        min-width: 0;
    }

    .first {
        overflow-wrap: anywhere;
    }

    .second {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        column-gap: 8px;
        font-size: var(--fs-sm);
    }

    .second > :global(*) {
        flex: 0 0 auto;
        min-width: 0;
        max-width: 100%;
        overflow-wrap: anywhere;
    }

    .reveal {
        --row-reveal: 0;
    }

    .reveal:hover,
    .reveal:focus-within {
        --row-reveal: 1;
    }

    .reveal:hover {
        background: var(--chip);
    }

    @media (hover: none) {
        .reveal {
            --row-reveal: 1;
        }
    }
</style>
