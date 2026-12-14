<script lang="ts">
    // Layer 3, shared view part of RepoRow.svelte beside it and of the list heads of the
    // Repositories and Deposits views. A name as a repository row or a list's head draws it, with
    // the moving line of a running action laid along the foot of its box, from the name's left edge
    // to the right edge of the part of it drawn. The name's box is the row's height, so its foot is
    // the row's; the line takes no room, so nothing moves when it shows or clears, passes the
    // pointer through to the row and is drawn still under the system's reduce-motion setting
    // (ui/display/meters/Progress.svelte). A root that cannot be read keeps its row, which draws
    // the name here, so a reader sees why it has nothing to show before choosing it.

    import Progress from '$lib/ui/display/meters/Progress.svelte';
    import type { RunningAction } from '$lib/state/sources/repositories/repositories.svelte';

    type Props = {
        text: string;
        /** The action with words of its own that runs, or null for none. */
        running: RunningAction | null;
    };

    let { text, running }: Props = $props();
</script>

<span class="named"
    >{text}{#if running !== null}<span class="running"
            ><Progress percent={null} label={running.words} /></span
        >{/if}</span
>

<style>
    /* A name the row's height tall, its words centred on the row's line as the row centres them,
       so the foot of its box is the row's foot. Its words are cut with an ellipsis here, the box
       that holds them, and the moving line is laid along that foot, as wide as the name drawn. */
    .named {
        display: block;
        position: relative;
        overflow: hidden;
        text-overflow: ellipsis;
        line-height: calc(var(--tree-row) * var(--text-scale, 1));
    }

    .running {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        display: flex;
        line-height: 0;
        pointer-events: none;
    }
</style>
