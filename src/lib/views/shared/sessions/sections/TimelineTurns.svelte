<script lang="ts">
    // Layer 3, partial of SessionSections.svelte beside it. The body of the Timeline section: an
    // index of the session's turns, oldest first, one row per prompt a person wrote and one row for
    // what came before the first prompt, with a date line wherever the local day changes. A row
    // says when the turn started, the first line of its prompt, and at its right how long the turn
    // took in minutes, its tool calls, the files it edited and what it cost, each figure the server
    // keeps per turn (server/sessions/record.ts); a turn with no cost the library could price draws
    // none. The tooltip holds the whole prompt and, for a turn that rewrote the prompt cache, how
    // often and how many tokens. A press opens the session's transcript in a Terminal tab with that
    // turn's prompt at the top of the reader (open-session.ts, `at`); the row before the first
    // prompt opens it at its head.
    //
    // The turns scroll in a box of their own, at most 40vh tall, so the section under it stays
    // reachable, and where the box stands is the one piece of behaviour here. A fresh session, or a
    // section just opened, starts at the newest turn, since that is what a timeline is read for.
    // After that the reader is left where they are: a push arriving while somebody is reading
    // upwards must not yank the box back down.

    import RowButton from '$lib/ui/controls/RowButton.svelte';
    import Empty from '$lib/ui/frame/Empty.svelte';
    import { clock, compactCount, dayLine } from '$lib/state/shared/words/format';
    import { timelineRows, turnMinutes, type TimelineRow } from '$lib/state/sessions/folds';
    import type { GroupedSession } from '$lib/state/client/selectors.svelte';
    import { plural, t } from '$lib/state/shared/words/text';
    import { useShown, useState } from '$lib/state/client/use';

    type Props = {
        record: GroupedSession;
        /**
         * Where the section stands among the others. A move can take the box out of the page and
         * put it back, which sets its scroll to the top with no scroll event, so each new place
         * puts the box back where the reader left it.
         */
        place: number;
    };

    let { record, place }: Props = $props();

    const {
        terminals: { openSession }
    } = useState();

    const tabShown = useShown();

    const rows = $derived(timelineRows(record.turns));

    let box: HTMLDivElement | undefined = $state();

    /** The session on screen. A change to it sends the box to the foot. */
    let shown = '';

    /**
     * Whether the reader was at the foot the last time the box scrolled. It is kept by the scroll
     * listener rather than measured in an effect, because an effect runs with a push's rows already
     * in the DOM, when the old position is no longer at the foot of the new height.
     */
    let stuck = true;

    /** Where the reader left the box the last time it scrolled. */
    let offset = 0;

    /** Pixels from the foot that still count as reading the newest turn. */
    const SLACK = 24;

    function scrolled(): void {
        if (box === undefined) return;
        stuck = box.scrollTop + box.clientHeight >= box.scrollHeight - SLACK;
        offset = box.scrollTop;
    }

    $effect(() => {
        const id = record.id;
        // The count is read here as well as the id, so a new turn on the session already shown
        // re-runs this too; then the box follows the newest turn only if the reader was at the
        // foot.
        const count = record.turns.length;
        const held = box;
        if (held === undefined) return;
        if (id !== shown) stuck = true;
        shown = id;
        if (stuck && count > 0) held.scrollTop = held.scrollHeight;
    });

    /** The section's place, or null while the tab is hidden and a scroll does nothing. */
    const standing = $derived(tabShown() ? place : null);

    // A move of the section, and a return to a hidden tab, each put the box back where the reader
    // left it, or at the foot of a session picked while the tab was hidden.
    $effect(() => {
        if (box === undefined || standing === null) return;
        box.scrollTop = stuck ? box.scrollHeight : offset;
    });

    /** The figures at a row's right: minutes, tool calls, files, and the cost where it is known. */
    function figures(row: TimelineRow): string {
        const { turn } = row;
        const minutes = turnMinutes(turn.ms);
        const parts = [
            plural('sessions.tl_minutes', minutes, minutes),
            plural('sessions.tl_tools', turn.tools, turn.tools),
            plural('sessions.tl_files', turn.files.length, turn.files.length)
        ];
        if (turn.cost !== null) parts.push(t('sessions.tl_cost', turn.cost.toFixed(2)));
        return parts.join(` ${t('sessions.meta_sep')} `);
    }

    /** How often the turn rewrote the prompt cache, in words, with the tokens it wrote. */
    function rewritten(row: TimelineRow): string {
        const { count, tokens } = row.turn.rewrites;
        const times =
            count === 1
                ? t('sessions.tl_rewritten_once')
                : count === 2
                  ? t('sessions.tl_rewritten_twice')
                  : t('sessions.tl_rewritten_times', count);
        return plural('sessions.tl_rewritten_tokens', tokens, times, compactCount(tokens));
    }

    /** The tooltip: the whole prompt, then the cache rewrites when there were any. */
    function tip(row: TimelineRow): string | undefined {
        const lines = row.turn.prompt === null ? [] : [row.turn.prompt];
        if (row.turn.rewrites.count > 0) lines.push(rewritten(row));
        return lines.length === 0 ? undefined : lines.join('\n');
    }

    /** Open the transcript at the row's prompt, at its head for the row before the first prompt. */
    function open(row: TimelineRow): void {
        const at = row.turn.prompt === null ? '' : (row.turn.start ?? undefined);
        openSession({ session: record.id, label: record.title, at });
    }
</script>

<div class="turns" bind:this={box} onscroll={scrolled}>
    {#if rows.length === 0}
        <Empty message={t('sessions.tl_empty')} glyph={t('sessions.empty_glyph')} />
    {:else}
        {#each rows as row, index (`${index}:${row.turn.start ?? ''}`)}
            {#if row.dated}
                <h4 class="day">{dayLine(row.turn.start)}</h4>
            {/if}
            <div class="turn">
                <RowButton title={tip(row)} onclick={() => open(row)}>
                    <span class="line">
                        <span class="ts">{clock(row.turn.start)}</span>
                        <span class="tx">
                            {row.turn.prompt === null ? t('sessions.tl_before') : row.line}
                        </span>
                        <span class="fig">{figures(row)}</span>
                    </span>
                </RowButton>
            </div>
        {/each}
    {/if}
</div>

<style>
    .turns {
        display: flex;
        flex-direction: column;
        max-height: 40vh;
        overflow: auto;
    }

    /* The date line: muted and small, a rule under it, over the rows of its day. */
    .day {
        margin: 4px 0 0;
        padding: 0 6px 2px;
        border-bottom: 1px solid var(--line);
        font-size: var(--fs-xs);
        font-weight: 400;
        color: var(--muted-txt, var(--muted));
    }

    /* A row is one line of the tree's row height; the words are the view's size, inherited from
       `.session`, and the clock and the figures stand one step under them. */
    .turn {
        display: flex;
        min-width: 0;
    }

    .turn:hover {
        background: var(--chip);
    }

    .line {
        display: flex;
        align-items: center;
        gap: 6px;
        min-width: 0;
        min-height: calc(var(--tree-row) * var(--text-scale, 1));
    }

    .ts,
    .fig {
        flex: 0 0 auto;
        color: var(--muted-txt, var(--muted));
        font-family: var(--font-num);
        font-size: var(--fs-xs);
    }

    .tx {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
</style>
