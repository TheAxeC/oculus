<script lang="ts">
    // Layer 3, partial of SessionSections.svelte beside it. The body of the Timeline section: an
    // index of the session's turns, oldest first, one row per prompt a person wrote and one row for
    // what came before the first prompt, with a date line wherever the local day changes. A row
    // says when the turn started, the first line of its prompt, and at its right, muted, how long
    // the turn took in minutes and what it cost, figures the server keeps per turn
    // (server/sessions/record.ts); a turn with no cost the library could price draws none. The
    // figures give way first: a row too narrow for the time, the whole prompt and the figures wraps
    // the figures whole onto a second line the row's height hides, and only then is the prompt cut
    // with an ellipsis. The tooltip holds the whole prompt, then the files the turn's own tool
    // calls edited (`turn.files`, not its agents'), one per line, each relative to the session's
    // workspace when it is inside it and in full otherwise, then, for a turn that rewrote the
    // prompt cache, how often and how many tokens. A file is inside the workspace when the path the
    // call named is, or when its real path (the session file's `real`) is under the workspace's
    // real path, which the server resolves and sends with the session (`workspaceReal`), so a
    // workspace reached through a link still writes its files relative. A press opens the
    // session's transcript in a Terminal tab with that turn's prompt at the top of the reader
    // (open-session.ts, `at`); the row before the first prompt opens it at its head.
    //
    // The turns scroll in a box of their own, at most 40vh tall, so the section under it stays
    // reachable; every turn is listed, the box drawing only the rows on screen
    // (ui/frame/list/VirtualRows.svelte, its scroll box this one), and where the box stands is the
    // one piece of behaviour here. A fresh session, or a section just opened, starts at the newest
    // turn, since that is what a timeline is read for, and stays at it while the rows drawn there
    // are measured. After that the reader is left where they are: a push arriving while somebody
    // is reading upwards must not yank the box back down.

    import type { Attachment } from 'svelte/attachments';
    import RowButton from '$lib/ui/controls/RowButton.svelte';
    import Empty from '$lib/ui/frame/Empty.svelte';
    import VirtualRows from '$lib/ui/frame/list/VirtualRows.svelte';
    import { clock, compactCount, dayLine } from '$lib/state/shared/words/format';
    import { timelineRows, turnMinutes, type TimelineRow } from '$lib/state/sessions/folds';
    import { pathUnder } from '$lib/state/sources/fs';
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
    /** The list of the turns inside the box, whose height grows as its drawn rows are measured. */
    let list: HTMLUListElement | undefined = $state();

    /** The key of the row at `index`. */
    function keyOf(index: number): string {
        return `${String(index)}:${rows[index].turn.start ?? ''}`;
    }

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

    // The rows drawn at the foot are measured after the box was sent there, and a row with a date
    // line is taller than the height held for it, so while the reader is at the foot the box
    // follows the list's height to it.
    $effect(() => {
        const held = box;
        const inner = list;
        if (held === undefined || inner === undefined) return;
        const follow = new ResizeObserver(() => {
            if (stuck) held.scrollTop = held.scrollHeight;
        });
        follow.observe(inner);
        return () => {
            follow.disconnect();
        };
    });

    /** The section's place, or null while the tab is hidden and a scroll does nothing. */
    const standing = $derived(tabShown() ? place : null);

    // A move of the section, and a return to a hidden tab, each put the box back where the reader
    // left it, or at the foot of a session picked while the tab was hidden.
    $effect(() => {
        if (box === undefined || standing === null) return;
        box.scrollTop = stuck ? box.scrollHeight : offset;
    });

    /** The figures at a row's right: the minutes, and the cost where it is known. */
    function figures(row: TimelineRow): string {
        const { turn } = row;
        const minutes = turnMinutes(turn.ms);
        const parts = [plural('sessions.tl_minutes', minutes, minutes)];
        if (turn.cost !== null) parts.push(t('sessions.tl_cost', turn.cost.toFixed(2)));
        return parts.join(` ${t('sessions.meta_sep')} `);
    }

    /** The real path of each file the session named, by the path it named. */
    const reals = $derived(
        new Map(record.files.map((file) => [file.path, file.real === '' ? file.path : file.real]))
    );

    /** A file the turn edited as the tooltip writes it: relative in the workspace, else whole. */
    function fileLine(path: string): string {
        const root = record.workspace;
        const named = root === '' ? null : pathUnder(root, path);
        if (named !== null && named !== '') return named;
        const real = reals.get(path) ?? path;
        const top = record.workspaceReal;
        const inside = top === '' ? null : pathUnder(top, real);
        return inside !== null && inside !== '' ? inside : path;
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

    /**
     * The tooltip: the whole prompt, the files the turn edited one per line, then the cache
     * rewrites when there were any.
     */
    function tip(row: TimelineRow): string | undefined {
        const lines = row.turn.prompt === null ? [] : [row.turn.prompt];
        lines.push(...row.turn.files.map(fileLine));
        if (row.turn.rewrites.count > 0) lines.push(rewritten(row));
        return lines.length === 0 ? undefined : lines.join('\n');
    }

    /** Open the transcript at the row's prompt, at its head for the row before the first prompt. */
    function open(row: TimelineRow): void {
        const at = row.turn.prompt === null ? '' : (row.turn.start ?? undefined);
        openSession({ session: record.id, label: record.title, at });
    }
</script>

<div class="turns" data-turns bind:this={box} onscroll={scrolled}>
    {#if rows.length === 0}
        <Empty message={t('sessions.tl_empty')} glyph={t('sessions.empty_glyph')} />
    {:else}
        <ul class="list" bind:this={list}>
            <VirtualRows count={rows.length} key={keyOf} scroller="[data-turns]">
                {#snippet item(index: number, measure: Attachment<HTMLElement>)}
                    {@const row = rows[index]}
                    <li class="row" {@attach measure}>
                        {#if row.dated}
                            <h4 class="day">{dayLine(row.turn.start)}</h4>
                        {/if}
                        <div class="turn">
                            <RowButton title={tip(row)} onclick={() => open(row)}>
                                <span class="line">
                                    <span class="head">
                                        <span class="ts">{clock(row.turn.start)}</span>
                                        <span class="tx">
                                            {row.turn.prompt === null
                                                ? t('sessions.tl_before')
                                                : row.line}
                                        </span>
                                    </span>
                                    <span class="fig">{figures(row)}</span>
                                </span>
                            </RowButton>
                        </div>
                    </li>
                {/snippet}
            </VirtualRows>
        </ul>
    {/if}
</div>

<style>
    .turns {
        display: flex;
        flex-direction: column;
        max-height: 40vh;
        overflow: auto;
    }

    /* The list and its rows draw no marker and no space of their own: a row is its date line, when
       it has one, over its turn. */
    .list {
        display: flex;
        flex-direction: column;
        margin: 0;
        padding: 0;
        list-style: none;
    }

    .row {
        display: flex;
        flex-direction: column;
        margin: 0;
        padding: 0;
        list-style: none;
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

    /* The row wraps onto lines of the row's height and shows the first alone. The time and the
       prompt are measured at their whole width (`flex: 1 1 auto` on `.head`), so the figures stand
       at the row's right while the whole prompt fits beside them, and wrap whole onto the hidden
       second line as soon as it does not. Only then, alone on the first line, does the head shrink
       to the row and the prompt end in an ellipsis. */
    .line {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        align-content: flex-start;
        column-gap: 6px;
        min-width: 0;
        height: calc(var(--tree-row) * var(--text-scale, 1));
        overflow: hidden;
    }

    .head {
        display: flex;
        flex: 1 1 auto;
        align-items: center;
        gap: 6px;
        min-width: 0;
        height: 100%;
    }

    .ts,
    .fig {
        flex: 0 0 auto;
        color: var(--muted-txt, var(--muted));
        font-family: var(--font-num);
        font-size: var(--fs-xs);
        white-space: nowrap;
    }

    .fig {
        display: flex;
        align-items: center;
        height: 100%;
    }

    .tx {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
</style>
