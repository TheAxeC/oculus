// Layer 2, client state. The size a Terminal grid takes when more than one grid shows a terminal.
// The grid last typed in, clicked, focused or mounted holds the pane's size; every other grid is
// drawn at the pane's columns and rows, which each screen the server sends carries
// (server/machine/pty/channel.ts, `#sendAgain`), with empty space beside or below it when its box
// is larger and the overflow cut off and scrolled when its box is smaller. A program draws for the
// pane's size, so the bytes it writes land where it meant them only in a grid of that size.
//
// One grid of a terminal holds the size at a time, across every window and within one. A grid that
// takes it sends its box even when the pane already has that size, so the server sends every other
// page the screen again, saying that page does not hold the size; a grid of the same page is told
// by the page's wire (pty-wire.ts, `claimSize`). A grid that no longer holds the size draws at the
// pane's size and sends nothing when its box changes, whatever size its box fits, so a window
// resized in the background does not take the terminal from the grid in use. A touch of the grid
// that holds the size sends its box only when the pane has another size, so typing in it costs no
// fit and no message. The decision is the pure `gridSize`; `gridSizer` holds what one grid of
// TerminalGrid.svelte knows, resizes its xterm grid and sends the terminal the size. A by-hand
// terminal keeps the size its user gave it, which the grid takes from the terminals list, so
// neither sizes it.

import type { Held, PtySize } from './pty-subscribe.ts';

/** What a grid knows of its terminal's size. */
type GridSizing = {
    /** The pane's size as the last screen carried it or the grid last gave it, null before both. */
    pane: PtySize | null;
    /** Whether this grid holds the size: it was touched last of the grids of its terminal. */
    holding: boolean;
};

/**
 * What happened to the grid. A screen says who holds the size (pty-subscribe.ts, `Held`); a
 * release is another grid of the page taking the size.
 */
type GridEvent =
    | { kind: 'mount' }
    | { kind: 'touch' }
    | { kind: 'box' }
    | { kind: 'screen'; size: PtySize | null; held: Held }
    | { kind: 'release'; size: PtySize };

/**
 * The size the grid takes, the size it sends to the terminal, whether it takes the size from the
 * other grids, and what it knows after.
 */
type GridSize = { take: PtySize | null; send: PtySize | null; claim: boolean; sizing: GridSizing };

/** Whether two sizes are both known and equal. */
function same(one: PtySize | null, other: PtySize | null): boolean {
    return one !== null && other !== null && one.cols === other.cols && one.rows === other.rows;
}

/**
 * The size a grid takes for one event, from what its box fits (null while it cannot be measured)
 * and what it knows. A mount takes the size and the box, which the order of the attach sends
 * (pty-subscribe.ts). A touch (a key, a paste, a drop, a pointer press or the focus) of a grid that
 * does not hold the size takes it and sends the box; of the grid that holds it, takes and sends the
 * box only when the pane has another size. A box change takes the box and sends it from the grid
 * that holds the size, and takes the pane's size in any other grid. A screen takes the size it
 * carries, and one that says the page does not hold the size ends this grid's hold; one that says
 * no page holds it keeps the hold of the grid that has it, which takes its box and sends it when
 * the pane has another size. A release ends
 * it and takes the size the other grid took.
 */
function gridSize(input: {
    event: GridEvent;
    box: PtySize | null;
    sizing: GridSizing;
    byHand: boolean;
}): GridSize {
    const { event, box, sizing } = input;
    const none = { take: null, send: null, claim: false, sizing };
    if (input.byHand) return none;
    if (event.kind === 'screen') {
        const holding = event.held !== false && sizing.holding;
        const size = event.size;
        if (holding && event.held === 'free' && box !== null) {
            const send = same(size, box) ? null : box;
            return { take: box, send, claim: false, sizing: { pane: box, holding } };
        }
        if (size === null) return { ...none, sizing: { ...sizing, holding } };
        return { take: size, send: null, claim: false, sizing: { pane: size, holding } };
    }
    if (event.kind === 'release') {
        return { ...none, take: event.size, sizing: { pane: event.size, holding: false } };
    }
    if (box === null) return none;
    const held = { pane: box, holding: true };
    if (event.kind === 'mount') return { take: box, send: null, claim: true, sizing: held };
    if (event.kind === 'touch' && !sizing.holding) {
        return { take: box, send: box, claim: true, sizing: held };
    }
    if (!sizing.holding) return { ...none, take: sizing.pane ?? box };
    if (same(sizing.pane, box)) return event.kind === 'touch' ? none : { ...none, take: box };
    return { take: box, send: box, claim: false, sizing: held };
}

/** The events of the grid's host that make it the grid that holds the size. */
const TOUCHES = ['keydown', 'paste', 'drop', 'pointerdown', 'focusin'] as const;

/** One grid's size: what it knows, and the calls that tell it what happened. */
export type GridSizer = {
    /**
     * The grid is open in its box `host`, whose key, paste, drop, pointer press and focus touch it
     * from then on: called before its channel is asked for.
     */
    mount: (host: EventTarget) => void;
    /** The grid's box changed size: a resize of it, or of its font. */
    box: () => void;
    /** A screen came, with the size it carries and whether it says the page holds the size. */
    screen: (size: PtySize | null, held: Held) => void;
    /**
     * The size the grid gives its terminal when it asks for the channel: its box while it holds
     * the size, null while its box cannot be measured or another grid holds the size.
     */
    size: () => PtySize | null;
    /** The grid goes: its host touches it no more, and it holds nothing. */
    stop: () => void;
};

/** The calls of the terminals store (terminals.svelte.ts) a grid's size goes out through. */
type SizeCalls = {
    sendResize: (id: string, cols: number, rows: number) => boolean;
    resizeTerminal: (id: string, cols: number, rows: number) => Promise<unknown>;
    claimSize: (id: string, size: PtySize, release: (size: PtySize) => void) => () => void;
};

/**
 * The `send`, `post` and `claim` of `gridSizer` for the terminal `id`: its size on the socket, by
 * the endpoint while the socket is closed, and the mark of the page's grid that holds it.
 */
export function sizeCalls(
    id: string,
    calls: SizeCalls
): Pick<Parameters<typeof gridSizer>[0], 'send' | 'post' | 'claim'> {
    return {
        send: (to) => calls.sendResize(id, to.cols, to.rows),
        post: (to) => calls.resizeTerminal(id, to.cols, to.rows),
        claim: (to, release) => calls.claimSize(id, to, release)
    };
}

/**
 * The size of one grid: `fit` (xterm's fit addon) proposes what its box fits, nothing or a size
 * that is not a number of cells above 0 while it cannot be measured (a hidden tab), and fits the
 * grid to it; `term` (xterm's `resize`) sizes it to the pane's size otherwise; `drawn` is told
 * whether the grid now has another size than its box fits; `send` tells the terminal a size on the
 * socket and answers false when the socket is closed, and `post` then tells it by the endpoint;
 * `claim` marks the grid the one of its page that holds the size, tells the grid that held it
 * before through that grid's release, and answers the call that drops the mark. A touch measures
 * the box at once, since a resize of the box is told late (TerminalGrid.svelte waits for it to
 * settle). A grid that mounts in a box that cannot be measured counts its first measured box as a
 * touch, so it fits and sends once it is shown.
 */
export function gridSizer(options: {
    byHand: boolean;
    term: { resize: (cols: number, rows: number) => void };
    fit: { proposeDimensions: () => PtySize | undefined; fit: () => void };
    drawn: (atPane: boolean) => void;
    send: (size: PtySize) => boolean;
    post: (size: PtySize) => Promise<unknown>;
    claim: (size: PtySize, release: (size: PtySize) => void) => () => void;
}): GridSizer {
    let sizing: GridSizing = { pane: null, holding: false };
    let box: PtySize | null = null;
    let mounted = false;
    /** The size the grid was last given, null before the first. */
    let given: PtySize | null = null;
    /** The box whose events touch the grid, while it is mounted. */
    let host: EventTarget | null = null;
    /** Drops this grid's mark as the one of its page that holds the size, while it has one. */
    let unclaim: (() => void) | null = null;

    function apply(event: GridEvent): void {
        const next = gridSize({ event, box, sizing, byHand: options.byHand });
        if (sizing.holding && !next.sizing.holding) drop();
        sizing = next.sizing;
        if (next.claim && next.sizing.pane !== null) {
            drop();
            unclaim = options.claim(next.sizing.pane, release);
        }
        if (next.take !== null) {
            if (same(next.take, box)) options.fit.fit();
            else options.term.resize(next.take.cols, next.take.rows);
            given = next.take;
        }
        if (given !== null && box !== null) options.drawn(!same(given, box));
        if (next.send !== null && !options.send(next.send)) void options.post(next.send);
    }

    function drop(): void {
        unclaim?.();
        unclaim = null;
    }

    function release(size: PtySize): void {
        unclaim = null;
        apply({ kind: 'release', size });
    }

    function touch(): void {
        box = measured();
        apply({ kind: 'touch' });
    }

    /** What the box fits, null when the proposal is not a number of cells above 0. */
    function measured(): PtySize | null {
        const size = options.fit.proposeDimensions();
        return size !== undefined && size.cols >= 1 && size.rows >= 1
            ? { cols: size.cols, rows: size.rows }
            : null;
    }

    return {
        mount(at) {
            host = at;
            for (const name of TOUCHES) at.addEventListener(name, touch, true);
            box = measured();
            mounted = box !== null;
            apply({ kind: 'mount' });
        },
        box() {
            box = measured();
            if (mounted || box === null) apply({ kind: 'box' });
            else {
                mounted = true;
                touch();
            }
        },
        screen(size, held) {
            apply({ kind: 'screen', size, held });
        },
        size: () => (sizing.holding ? box : null),
        stop() {
            for (const name of TOUCHES) host?.removeEventListener(name, touch, true);
            host = null;
            drop();
        }
    };
}
