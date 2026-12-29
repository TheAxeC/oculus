<script lang="ts">
    // Layer 3, shared view partial. The dot that marks a session waiting on the reader
    // (state/sessions/terminal/session/heading.svelte.ts): in the accent for a turn that ended and
    // was not looked at, in amber for a permission prompt, with those words under the pointer. The
    // Sessions list draws it before a row's time and before a folded group's count, and a Terminal
    // tab's list after a terminal's name. It keeps its whole size in a narrow row.

    import type { SessionWait } from '$lib/state/sessions/terminal/session/heading.svelte';
    import { waitWords } from './wait-words';

    type Props = { wait: SessionWait };

    let { wait }: Props = $props();
</script>

<span class="wait" class:input={wait === 'input'} title={waitWords(wait)} data-wait={wait}></span>

<style>
    .wait {
        display: inline-block;
        flex: 0 0 auto;
        width: calc(8px * var(--text-scale, 1));
        height: calc(8px * var(--text-scale, 1));
        border-radius: var(--radius-pill);
        background: var(--accent);
    }

    .wait.input {
        background: var(--c-amber);
    }
</style>
