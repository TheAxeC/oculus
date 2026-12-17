<script lang="ts">
    // Layer 3, view partial. One job of Live HPC's queue or finished jobs in a pane narrower than
    // the bound Hpc.svelte measures, drawn as a two-line row (../NarrowRow.svelte, which holds the
    // row's padding, hairline, height, line 2's wrap and the fill under the pointer). Line 1 holds
    // the job's whole name, cut with an ellipsis at the line's end when it does not fit, its id
    // muted, and the row's controls at the right end, drawn while the pointer is over the row or
    // the focus is inside it and always where nothing hovers; the name gives way first, so the id
    // and the controls stay in view. Line 2 is the list's own (Jobs.svelte, Recent.svelte). The
    // job's other fields are the row's hover words, one "Label: value" line each, and the lines its
    // fold shows under the row when the fold control at the row's start is open. The fold is the
    // list's (folds.svelte.ts beside this file), since a row is drawn only while the pane is
    // narrow.

    import FoldControl from '$lib/ui/controls/heads/FoldControl.svelte';
    import Tooltip from '$lib/ui/menu/Tooltip.svelte';
    import NarrowRow from '../NarrowRow.svelte';
    import type { Snippet } from 'svelte';
    import type { RowFolds } from './folds.svelte';

    type Props = {
        /** The job: its id and its name as the cluster gave them. */
        job: { id: string; name: string };
        /** The folds of the list the row is drawn in, which say whether its fold is open. */
        folds: RowFolds;
        /** The row's hover words: the other fields, one "Label: value" line each. */
        hover: string;
        /** The controls at the right end of line 1. */
        controls: Snippet;
        /** Line 2. */
        second: Snippet;
        /** What the open fold shows under the row, one line per field. */
        fields: Snippet;
    };

    let { job, folds, hover, controls, second, fields }: Props = $props();

    /** Whether the row's fold is open, as its list holds it. */
    const open = $derived(folds.open(job.id));

    /** The row, over which a resting pointer opens the hover words. */
    let row: HTMLLIElement | undefined = $state();
</script>

<NarrowRow reveal bind:element={row} {second}>
    {#snippet lead()}
        <!-- A job with no name is named by its id, so the control has words to be named by. -->
        <FoldControl
            name={job.name === '' ? job.id : job.name}
            {open}
            ontoggle={() => folds.toggle(job.id)}
            chevron
        />
    {/snippet}
    {#snippet first()}
        <span class="line">
            <Tooltip text={hover} over={row}>
                <span class="name">{job.name}</span>
            </Tooltip>
            <span class="id">{job.id}</span>
            <span class="controls">
                {@render controls()}
            </span>
        </span>
    {/snippet}
    {#if open}
        <div class="fields">
            {@render fields()}
        </div>
    {/if}
</NarrowRow>

<style>
    /* The name shrinks first and is cut at its end; the id and the controls keep their width. */
    .line {
        display: flex;
        align-items: center;
        gap: 6px;
        min-width: 0;
    }

    .name {
        display: block;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .id {
        flex: none;
        color: var(--muted-txt, var(--muted));
    }

    /* The controls stay in the layout and in the tab order while clear; the row sets
       `--row-reveal` (../NarrowRow.svelte). */
    .controls {
        display: inline-flex;
        flex: none;
        gap: 4px;
        margin-left: auto;
        opacity: var(--row-reveal);
        transition: opacity 120ms ease-out;
    }

    .fields {
        display: flex;
        flex-direction: column;
        padding: 2px 0;
        font-size: var(--fs-sm);
    }
</style>
