<script lang="ts" generics="T extends { id: string }">
    // Layer 3, view partial. The rows of one section of a cluster of Live HPC as the pane's width
    // draws them: the Empty primitive's words when there is none, each row as the caller's line
    // in a pane narrower than the bound Hpc.svelte measures (`narrow`), else the Table primitive's
    // rows in a box that Hpc.svelte measures (`data-fit`, ../../narrow.svelte.ts), so a table that
    // would not fit is drawn as lines. The Pending, Running, Finished and Login node sections
    // hand in their rows, their columns and cells, each narrow row's line, and each row's controls.
    //
    // A table row's controls are drawn over the row's right end, on the row's hover colour, while
    // the pointer is over the row or the focus is inside it, and at all times where nothing hovers;
    // they take no width in the table, so drawing them moves no column and cuts no name. While
    // clear they are drawn unseen rather than taken out of the page, so the keyboard still reaches
    // them and draws them by reaching them. The name column takes the width the other columns leave
    // and ends in an ellipsis when that is short of its words, down to a few characters, under
    // which the table scrolls sideways; every other cell keeps its words on one line.

    import type { Snippet } from 'svelte';
    import Empty from '$lib/ui/frame/Empty.svelte';
    import Table from '$lib/ui/display/table/Table.svelte';
    import type { Column } from '$lib/ui/display/table/table-rows';

    type Props = {
        /** The rows, each the caller's line in a narrow pane. */
        rows: T[];
        /** The words drawn when there is no row. */
        empty: string;
        /** Whether the pane is narrower than its bound, which draws each row as its line. */
        narrow: boolean;
        columns: Column[];
        /** The rows as the table draws them, each keyed by its `id`. */
        tableRows: Record<string, unknown>[];
        /** One cell of a column of the caller's; the name column's words are cut by this part. */
        cell: Snippet<[Record<string, unknown>, Column]>;
        /** A table row's controls, at its right end; a row given none draws none. */
        controls?: Snippet<[Record<string, unknown>]>;
        /** One row in a narrow pane. */
        line: Snippet<[T]>;
    };

    let { rows, empty, narrow, columns, tableRows, cell, controls, line }: Props = $props();

    /** The key of the controls' column, which no row's field takes. */
    const TOOLS = ':tools';

    const drawn = $derived(
        controls === undefined ? columns : [...columns, { key: TOOLS, label: '' }]
    );
</script>

{#snippet shown(row: Record<string, unknown>, column: Column)}
    {#if column.key === TOOLS}
        <span class="row-tools">
            {@render controls?.(row)}
        </span>
    {:else if column.key === 'name'}
        <span class="row-name">
            {@render cell(row, column)}
        </span>
    {:else}
        {@render cell(row, column)}
    {/if}
{/snippet}

{#if rows.length === 0}
    <li class="body" role="none">
        <Empty message={empty} />
    </li>
{:else if narrow}
    {#each rows as row (row.id)}
        {@render line(row)}
    {/each}
{:else}
    <li class="body scroll" class:tools={controls !== undefined} role="none" data-fit>
        <Table columns={drawn} rows={tableRows} rowKey="id" cell={shown} />
    </li>
{/if}

<style>
    /* What a section holds other than rows stands at the rows' indent. */
    .body {
        padding: 0 8px 4px var(--hpc-rows);
        min-width: 0;
    }

    /* A table wider than the pane scrolls inside its own box. Each cell keeps its words on one
       line, so the name column, not a cell's words, gives way to a narrow pane. */
    .scroll {
        overflow-x: auto;
    }

    .scroll :global(th),
    .scroll :global(td) {
        white-space: nowrap;
    }

    /* The name column takes the width the others leave, and its words end in an ellipsis when
       that is short of them, down to a few characters. */
    .scroll :global(td:has(> .row-name)) {
        width: 100%;
        max-width: 0;
    }

    .scroll :global(.row-name) {
        display: block;
        min-width: 6ch;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    /* The rows place the controls over their right end. */
    .scroll :global(tr) {
        position: relative;
    }

    /* The controls' column takes no width: no padding, and the controls lie over the row. */
    .tools :global(th:last-child),
    .scroll :global(td:has(> .row-tools)) {
        width: 0;
        padding: 0;
    }

    .scroll :global(.row-tools) {
        position: absolute;
        inset-block: 0;
        right: 0;
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 0 8px;
        background: linear-gradient(var(--chip), var(--chip)), var(--panel);
        opacity: 0;
        pointer-events: none;
    }

    .scroll :global(tr:hover .row-tools),
    .scroll :global(tr:focus-within .row-tools) {
        opacity: 1;
        pointer-events: auto;
    }

    @media (hover: none) {
        .scroll :global(.row-tools) {
            opacity: 1;
            pointer-events: auto;
        }
    }
</style>
