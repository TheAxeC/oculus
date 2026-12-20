<script lang="ts">
    // Layer 3, view partial. One job of Live HPC in a pane narrower than the bound Hpc.svelte
    // measures, drawn as the Sessions view draws a session's row
    // (views/sessions/session-list/SessionWorkspace.svelte): one explorer row
    // (ui/tree/TreeItem.svelte) with a dot in the job's state colour, its name cut with an
    // ellipsis, its array task muted after the name, and at the right what job-words.ts says of it
    // (its time over its limit, a finished job's run time, or the end word of a job that did not
    // complete, in its colour). Its controls are the row's own, drawn while the pointer is over
    // it or the focus is inside it, and taking no width otherwise.
    //
    // A press on the row opens its details under it, as label and value rows drawn as the Sessions
    // view's Details section draws a session's facts
    // (views/shared/sessions/sections/details/DetailsBody.svelte): the label muted at the left,
    // the value at the right in the row's ink, or in its colour where it has one, cut with an
    // ellipsis at the pane's width with its whole words its hover words.

    import type { Snippet } from 'svelte';
    import TreeItem from '$lib/ui/tree/TreeItem.svelte';
    import type { JobDetail, JobEnd } from '$lib/state/system/machine/hpc/job-words';

    type Props = {
        /** The job's name, its id where it has none. */
        name: string;
        /** The array task after the name, empty for none. */
        task: string;
        /** The colour of the dot. */
        tone: string;
        /** What the row says at its right. */
        end: JobEnd;
        /** The details the open row shows under it. */
        details: JobDetail[];
        open: boolean;
        ontoggle: () => void;
        /** The row's controls, handed the tabindex they take. */
        controls: Snippet<[number]>;
    };

    // The prop `end` is read as `right`, since the row's `end` snippet takes that name inside it.
    let { name, task, tone, end: right, details, open, ontoggle, controls }: Props = $props();

    /** A fact's name in the muted colour, the row's words at the left. */
    const MUTED = '--tone-txt: var(--muted-txt, var(--muted))';
</script>

<li class="job" role="none">
    <TreeItem label={name} depth={3} expanded={open} onclick={ontoggle} actions={controls}>
        {#snippet words()}
            <span class="words">
                <span class="dot" style={`--tone: var(--c-${tone})`}></span>
                <span class="name">{name}</span>
                {#if task !== ''}
                    <span class="task">{task}</span>
                {/if}
            </span>
        {/snippet}
        {#snippet end()}
            <span
                style={right.tone === undefined ? undefined : `color: var(--c-${right.tone}-txt)`}
            >
                {right.words}
            </span>
        {/snippet}
    </TreeItem>
</li>
{#if open}
    {#each details as one (one.key)}
        <li role="none" data-fact={one.key} title={one.value}>
            <TreeItem
                label={one.label}
                name={`${one.label} ${one.value}`}
                depth={4}
                nameStyle={MUTED}
            >
                {#snippet detail()}
                    <span
                        class="value"
                        style={one.tone === undefined
                            ? undefined
                            : `color: var(--c-${one.tone}-txt)`}
                    >
                        {one.value}
                    </span>
                {/snippet}
            </TreeItem>
        </li>
    {/each}
{/if}

<style>
    /* The dot, the name and the task on one line: the name is cut first, the task keeps its
       words. */
    .words {
        display: flex;
        align-items: center;
        min-width: 0;
    }

    .dot {
        flex: none;
        width: 8px;
        height: 8px;
        margin-right: 6px;
        border-radius: var(--radius-pill);
        background: var(--tone);
    }

    .name {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .task {
        flex: none;
        max-width: 14ch;
        margin-left: 4px;
        overflow: hidden;
        text-overflow: ellipsis;
        color: var(--muted-txt, var(--muted));
    }

    /* The value stands at the row's right edge in the row's own ink, cut at its end when the pane
       is narrower than it; the label keeps its width. */
    .value {
        display: block;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        text-align: right;
        padding-right: var(--tree-end-inset);
        color: var(--ink-txt, var(--ink));
    }
</style>
