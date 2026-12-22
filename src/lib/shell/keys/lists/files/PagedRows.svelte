<script lang="ts" generics="T">
    // Layer 3, shell, partial of shell/keys/rows/FileRows.svelte and SymbolRows.svelte. A palette
    // list of any length that draws a page of its rows and holds the height of the rest under them,
    // so the scroll bar is the whole list's (file-window.svelte.ts says how many). The next page is
    // drawn when the held height comes into the list's view, and before the Command moves the
    // selection: ArrowDown near the last row drawn draws the next page, and End, or ArrowUp on the
    // first row, which the Command's loop takes to the last, draws every row. A row is kept by its
    // place in the list, so a new answer changes the rows drawn in place rather than drawing them
    // again.
    //
    // The Command moves its selection to the first row whenever a row is drawn with a value it has
    // not seen, two ticks after the row is drawn, and its scroll into view leaves the first row out
    // when the list has no group heading. So a page drawn under the selection puts the selection
    // back on the row it was on once the Command has moved it (`keep`), and a new answer puts the
    // selection on the answer's first row and brings that row into view, so a list scrolled down
    // before the answer shows the row the keyboard is on.

    import { flushSync, tick, untrack, type Snippet } from 'svelte';
    import { FILE_OVERSCAN, createFileWindow } from './file-window.svelte';

    type Props = {
        /** Every row of the answer. */
        rows: readonly T[];
        /** The value the Command selects a row by. */
        value: (row: T) => string;
        /** Put the Command's selection on the row of this value. */
        onselect: (value: string) => void;
        /** One row, drawn as a Command item. */
        row: Snippet<[T]>;
    };

    let { rows, value, onselect, row }: Props = $props();

    const view = createFileWindow(() => rows);
    const drawn = $derived(rows.slice(0, view.shown()));
    /** The height held under the rows drawn for the rows that are not, which also sizes a page. */
    let rest: HTMLDivElement | undefined = $state();
    /** A row's height at the current text scale, read off a probe drawn at it. */
    let probe: HTMLSpanElement | undefined = $state();
    /** A row's height and the list's gap between rows, in px; 0 until they are read. */
    let height = $state(0);
    let gap = $state(0);
    /** The height held for the rows not drawn: their rows and the gaps between them. */
    const held = $derived(Math.max(0, (rows.length - drawn.length) * (height + gap) - gap));

    /** The list's scroll box, which the rows and the held height are in. */
    const boxOf = (node: HTMLElement): HTMLElement | null =>
        node.closest<HTMLElement>('[data-command-viewport]');

    /**
     * Read a row's height and the gap, and count the page from them and the room between the list's
     * top and the window's foot, which is the most of the list that can be in view.
     */
    function measure(): void {
        if (rest === undefined || probe === undefined) return;
        const box = boxOf(rest);
        gap = box === null ? 0 : Number.parseFloat(getComputedStyle(box).rowGap) || 0;
        height = probe.getBoundingClientRect().height;
        const top = box === null ? 0 : Math.max(0, box.getBoundingClientRect().top);
        view.measure(height + gap, window.innerHeight - top);
    }

    /**
     * Draw the rows a key is about to move the selection to, before the Command reads its items:
     * this runs as the key goes down to the input, and the Command answers it on the way back up.
     */
    function keyed(event: KeyboardEvent): void {
        if (view.shown() >= rows.length || !(event.currentTarget instanceof HTMLElement)) return;
        const items = [...event.currentTarget.querySelectorAll('[data-command-item]')];
        const at = items.findIndex((item) => item.hasAttribute('data-selected'));
        if (event.key === 'End' || (event.key === 'ArrowUp' && at === 0)) view.all();
        else if (event.key === 'ArrowDown' && at >= items.length - FILE_OVERSCAN) view.more();
        else return;
        flushSync();
        keep(event.currentTarget);
    }

    /**
     * Put the selection back on the row it is on once the Command has moved it to the first row for
     * the rows just drawn. The Command's own key move has run by the first tick, and its move to
     * the first row by the second, as the rows drawn asked for both before this was called.
     */
    function keep(root: Element): void {
        const asked = answer;
        void tick().then(() => {
            const selected = root.querySelector('[data-command-item][data-selected]');
            const kept = selected?.getAttribute('data-value') ?? null;
            return tick().then(() => {
                if (kept !== null && answer === asked) onselect(kept);
            });
        });
    }

    $effect(() => {
        const root = rest?.closest<HTMLElement>('[data-command-root]');
        if (root === undefined || root === null) return;
        untrack(measure);
        // The probe follows the text scale, and the page the window's height.
        const scaled = new ResizeObserver(measure);
        if (probe !== undefined) scaled.observe(probe);
        root.addEventListener('keydown', keyed, true);
        window.addEventListener('resize', measure);
        return () => {
            scaled.disconnect();
            root.removeEventListener('keydown', keyed, true);
            window.removeEventListener('resize', measure);
        };
    });

    /** The values of the answer's rows, which change only with an answer that lists other rows. */
    const answer = $derived(rows.map(value).join('\n'));

    $effect(() => {
        if (answer === '') return;
        const first = untrack(() => rows.at(0));
        if (first !== undefined) untrack(() => onselect(value(first)));
        const box = rest === undefined ? null : boxOf(rest);
        box?.querySelector('[data-command-item]')?.scrollIntoView({ block: 'nearest' });
    });

    // The held height coming into view draws the next page. The watch starts again whenever the
    // rows drawn change, so a held height still in view after a page is drawn draws another.
    $effect(() => {
        view.shown();
        const node = rest;
        const box = node === undefined ? null : boxOf(node);
        if (node === undefined || box === null) return;
        const seen = new IntersectionObserver(
            (entries) => {
                if (!entries.some((entry) => entry.isIntersecting)) return;
                view.more();
                flushSync();
                keep(box);
            },
            { root: box }
        );
        seen.observe(node);
        return () => seen.disconnect();
    });
</script>

{#each drawn as one, at (at)}
    {@render row(one)}
{/each}
<div
    class="rest"
    class:none={held === 0}
    aria-hidden="true"
    data-palette-rows-rest
    style:height="{held}px"
    bind:this={rest}
>
    <span class="probe" bind:this={probe}></span>
</div>

<style>
    /* The held height has no box of its own when every row is drawn, so it adds no gap under the
       last row. */
    .rest {
        position: relative;
    }

    .rest.none {
        display: contents;
    }

    /* Drawn at a row's height and never seen, so the list reads that height off the page. */
    .probe {
        position: absolute;
        width: 0;
        height: calc(var(--tree-row) * var(--text-scale, 1));
        overflow: hidden;
        visibility: hidden;
        pointer-events: none;
    }
</style>
