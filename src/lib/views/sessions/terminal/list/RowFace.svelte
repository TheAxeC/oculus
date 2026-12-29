<script lang="ts">
    // Layer 3, view partial. What one row of the Terminal tab's list (TerminalList.svelte) draws:
    // the terminal's mark in its colour, its one name (a double click on it opens Rename), the
    // description of a task or an app terminal, and the bell while it rings. While the session in
    // it waits on the reader the name is bold with a dot after it
    // (views/shared/sessions/wait/WaitDot.svelte), which stays whole where the name is cut. The
    // description takes the room the name and the controls leave and never widens the row's button.
    // A narrow list draws the mark alone, with the dot and the bell. While the row is renamed, the
    // field the list hands in (`children`) is drawn after the mark in place of the words.

    import type { Snippet } from 'svelte';
    import Glyph from '$lib/ui/display/Glyph.svelte';
    import type { TerminalChoice } from '$lib/state/sessions/folds';
    import { markOf } from '$lib/state/sessions/terminal/terminal-marks';
    import type { SessionWait } from '$lib/state/sessions/terminal/session/heading.svelte';
    import { t } from '$lib/state/shared/words/text';
    import WaitDot from '$lib/views/shared/sessions/wait/WaitDot.svelte';
    import { tokenStyle } from '../terminal-list';

    type Props = {
        row: TerminalChoice;
        /** The row's bell is ringing. */
        ringing: boolean;
        /** What the session in the terminal waits for, or null. */
        wait: SessionWait | null;
        /** The list is narrow and draws the mark alone. */
        narrow: boolean;
        /** A double click on the title. */
        onrename: () => void;
        /** The rename field, drawn after the mark in place of the words. */
        children?: Snippet;
    };

    let { row, ringing, wait, narrow, onrename, children }: Props = $props();

    const mark = $derived(markOf(row));
</script>

<span class="face" class:narrow>
    <span class="markglyph" style={tokenStyle(mark.token)}>
        <Glyph name={mark.glyph} />
    </span>
    {#if children}
        {@render children()}
    {:else}
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <span class="title" class:waits={wait !== null} data-row-title ondblclick={onrename}
            >{row.title}</span
        >
        {#if wait !== null}
            <WaitDot {wait} />
        {/if}
        <span class="description" data-row-description>{row.description}</span>
        {#if ringing}
            <span class="bell" data-bell title={t('sessions.terminal_bell')}>
                <Glyph name="bell" />
            </span>
        {/if}
    {/if}
</span>

<style>
    .face {
        display: flex;
        align-items: center;
        gap: 4px;
        height: 100%;
        min-width: 0;
        cursor: pointer;
    }

    .title,
    .description {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .narrow .title,
    .narrow .description {
        display: none;
    }

    .title {
        flex: 0 1 auto;
        font-size: var(--fs-md);
    }

    .title.waits {
        font-weight: 600;
    }

    .description {
        flex: 1 1 0;
        width: 0;
        min-width: 0;
        color: var(--muted-txt, var(--muted));
        font-size: var(--fs-sm);
    }

    .markglyph {
        display: inline-flex;
        flex: 0 0 auto;
    }

    .bell {
        flex: 0 0 auto;
        color: var(--accent-txt, var(--accent));
    }
</style>
