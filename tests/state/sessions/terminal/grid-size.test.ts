// Layer 2, client state tests. The size a Terminal grid takes when two grids show one terminal
// (state/sessions/terminal/pty/grid-size.ts, `gridSizer`): the grid last typed in, clicked, focused
// or mounted holds the pane's size, every other grid of the terminal stops holding it at that
// moment and is drawn at the pane's columns and rows, which the screen the server sends carries
// with whether the page's socket holds the size. Grids of one page are told by the page's wire
// (state/sessions/terminal/pty/pty-wire.ts, `claimSize`) when another of them takes the size, and
// the wire hands each listener a screen's size and whether the page holds the size, unknown for a
// screen sent before the page's last resize reached the server. A grid whose box cannot be
// measured when it mounts asks for its terminal with no size (pty-subscribe.ts). The socket is a
// stand-in that records what the page sends and delivers the messages a case gives.
//
// It does not cover xterm drawing the grid at the size it takes, which the look does.

import { describe, expect, it } from 'vitest';
import { gridSizer } from '../../../../src/lib/state/sessions/terminal/pty/grid-size.ts';
import type {
    Held,
    PtySize
} from '../../../../src/lib/state/sessions/terminal/pty/pty-subscribe.ts';
import { createPtyWire } from '../../../../src/lib/state/sessions/terminal/pty/pty-wire.ts';
import { createPtyOrder } from '../../../../src/lib/state/sessions/terminal/pty/pty-subscribe.ts';
import type { SocketStore } from '../../../../src/lib/state/shared/stores/shapes.ts';
import type { Message } from '../../../../src/lib/data/model/index.ts';
import { noop } from '../../../fixtures/doubles.ts';

const BOX: PtySize = { cols: 106, rows: 32 };
const PANE: PtySize = { cols: 102, rows: 29 };
const NARROWER: PtySize = { cols: 100, rows: 30 };

/** A terminal Oculus started, which the page sizes. */
const ID = 'a1b2c3-shell';

/**
 * A step of a case: the box measures `box` from then on, then the call is made. A screen carries
 * `size` and says through `held` who holds the size (pty-subscribe.ts, `Held`).
 */
type Step = {
    box: PtySize | null;
    call: 'mount' | 'box' | 'key' | 'screen';
    size?: PtySize | null;
    held?: Held;
};

/** A size the grid took: fitted to its box by the fit addon, or set by xterm's `resize`. */
type Took = [PtySize, 'fit' | 'resize'];

/** How a grid marks itself the one that holds the size, and hears another take it. */
type Claim = (size: PtySize, release: (size: PtySize) => void) => () => void;

/** One grid over a box a case measures, with what it took, sent and posted. */
function grid(options: { byHand?: boolean; open?: boolean; claim?: Claim } = {}) {
    let box: PtySize | null = null;
    // The grid's mark of being drawn at the pane's size starts unset, as in TerminalGrid.svelte.
    let atPane = false;
    const took: Took[] = [];
    const sent: PtySize[] = [];
    const posted: PtySize[] = [];
    const sizer = gridSizer({
        byHand: options.byHand ?? false,
        term: { resize: (cols, rows) => took.push([{ cols, rows }, 'resize']) },
        fit: {
            proposeDimensions: () => box ?? undefined,
            fit: () => {
                if (box !== null) took.push([box, 'fit']);
            }
        },
        drawn: (pane) => (atPane = pane),
        send: (size) => (options.open === false ? false : sent.push(size) > 0),
        post: (size) => Promise.resolve(posted.push(size)),
        claim: options.claim ?? (() => noop)
    });
    const host = new EventTarget();
    return {
        sizer,
        took,
        sent,
        posted,
        atPane: () => atPane,
        play(steps: Step[]): void {
            for (const step of steps) {
                box = step.box;
                if (step.call === 'key') host.dispatchEvent(new Event('keydown'));
                else if (step.call === 'screen') sizer.screen(step.size ?? null, step.held ?? null);
                else if (step.call === 'mount') sizer.mount(host);
                else sizer.box();
            }
        }
    };
}

describe('the size a grid takes', () => {
    it.each<{
        row: string;
        steps: Step[];
        byHand?: boolean;
        open?: boolean;
        took: Took[];
        sent: PtySize[];
        atPane: boolean;
        holds: PtySize | null;
    }>([
        {
            row: "a grid sent the screen another socket's resize caused: it takes 102x29, stops holding the size and sends nothing",
            steps: [
                { box: BOX, call: 'mount' },
                { box: BOX, call: 'screen', size: PANE, held: false }
            ],
            took: [
                [BOX, 'fit'],
                [PANE, 'resize']
            ],
            sent: [],
            atPane: true,
            holds: null
        },
        {
            row: 'the same grid typed into: it takes 106x32 and sends 106x32',
            steps: [
                { box: BOX, call: 'mount' },
                { box: BOX, call: 'screen', size: PANE, held: false },
                { box: BOX, call: 'key' }
            ],
            took: [
                [BOX, 'fit'],
                [PANE, 'resize'],
                [BOX, 'fit']
            ],
            sent: [BOX],
            atPane: false,
            holds: BOX
        },
        {
            row: 'a grid that does not hold the size typed into while its box equals the pane: it takes and sends that size, so the other grids stop holding it',
            steps: [
                { box: BOX, call: 'mount' },
                { box: BOX, call: 'screen', size: PANE, held: false },
                { box: PANE, call: 'key' }
            ],
            took: [
                [BOX, 'fit'],
                [PANE, 'resize'],
                [PANE, 'fit']
            ],
            sent: [PANE],
            atPane: false,
            holds: PANE
        },
        {
            row: 'a by-hand terminal typed into: it takes no size and sends none',
            byHand: true,
            steps: [
                { box: BOX, call: 'mount' },
                { box: BOX, call: 'screen', size: PANE, held: false },
                { box: BOX, call: 'key' }
            ],
            took: [],
            sent: [],
            atPane: false,
            holds: null
        },
        {
            row: 'a grid that mounts: it fits its box, which its attach sends',
            steps: [{ box: BOX, call: 'mount' }],
            took: [[BOX, 'fit']],
            sent: [],
            atPane: false,
            holds: BOX
        },
        {
            row: 'the box of the grid that holds the size changes: it fits and sends the new box',
            steps: [
                { box: BOX, call: 'mount' },
                { box: NARROWER, call: 'box' }
            ],
            took: [
                [BOX, 'fit'],
                [NARROWER, 'fit']
            ],
            sent: [NARROWER],
            atPane: false,
            holds: NARROWER
        },
        {
            row: "the box of a grid that does not hold the size changes: it keeps the pane's size and sends nothing",
            steps: [
                { box: BOX, call: 'mount' },
                { box: BOX, call: 'screen', size: PANE, held: false },
                { box: NARROWER, call: 'box' }
            ],
            took: [
                [BOX, 'fit'],
                [PANE, 'resize'],
                [PANE, 'resize']
            ],
            sent: [],
            atPane: true,
            holds: null
        },
        {
            row: "two windows whose boxes fit the same size, the other typed into last: a box change sends nothing and draws the grid at the pane's size",
            steps: [
                { box: BOX, call: 'mount' },
                { box: BOX, call: 'screen', size: BOX, held: false },
                { box: NARROWER, call: 'box' }
            ],
            took: [
                [BOX, 'fit'],
                [BOX, 'fit'],
                [BOX, 'resize']
            ],
            sent: [],
            atPane: true,
            holds: null
        },
        {
            row: "screens answering the grid's own resizes, the older first: it still holds the size and sends its next box",
            steps: [
                { box: BOX, call: 'mount' },
                { box: NARROWER, call: 'box' },
                { box: NARROWER, call: 'screen', size: BOX, held: true },
                { box: NARROWER, call: 'screen', size: NARROWER, held: true },
                { box: PANE, call: 'box' }
            ],
            took: [
                [BOX, 'fit'],
                [NARROWER, 'fit'],
                [BOX, 'resize'],
                [NARROWER, 'fit'],
                [PANE, 'fit']
            ],
            sent: [NARROWER, PANE],
            atPane: false,
            holds: PANE
        },
        {
            row: 'a grid that holds the size sent a screen that says no socket holds it, at another size: it keeps the size and sends its box',
            steps: [
                { box: BOX, call: 'mount' },
                { box: BOX, call: 'screen', size: PANE, held: 'free' }
            ],
            took: [
                [BOX, 'fit'],
                [BOX, 'fit']
            ],
            sent: [BOX],
            atPane: false,
            holds: BOX
        },
        {
            row: 'a grid that holds the size sent a screen that says no socket holds it, at its own size: it keeps the size and sends nothing',
            steps: [
                { box: BOX, call: 'mount' },
                { box: BOX, call: 'screen', size: BOX, held: 'free' }
            ],
            took: [
                [BOX, 'fit'],
                [BOX, 'fit']
            ],
            sent: [],
            atPane: false,
            holds: BOX
        },
        {
            row: 'a grid that does not hold the size sent a screen that says no socket holds it: it takes the pane size and sends nothing',
            steps: [
                { box: BOX, call: 'mount' },
                { box: BOX, call: 'screen', size: PANE, held: false },
                { box: BOX, call: 'screen', size: PANE, held: 'free' }
            ],
            took: [
                [BOX, 'fit'],
                [PANE, 'resize'],
                [PANE, 'resize']
            ],
            sent: [],
            atPane: true,
            holds: null
        },
        {
            row: "a screen sent before the grid's own resize reached the server, so not known to say who holds the size: the grid keeps it",
            steps: [
                { box: BOX, call: 'mount' },
                { box: BOX, call: 'screen', size: PANE, held: null }
            ],
            took: [
                [BOX, 'fit'],
                [PANE, 'resize']
            ],
            sent: [],
            atPane: true,
            holds: BOX
        },
        {
            row: 'a screen that carries no size: nothing changes',
            steps: [
                { box: BOX, call: 'mount' },
                { box: BOX, call: 'screen', size: null, held: null }
            ],
            took: [[BOX, 'fit']],
            sent: [],
            atPane: false,
            holds: BOX
        },
        {
            row: 'keys pressed in the grid that holds the size while the pane equals the box: no fit, nothing sent',
            steps: [
                { box: BOX, call: 'mount' },
                { box: BOX, call: 'key' },
                { box: BOX, call: 'key' }
            ],
            took: [[BOX, 'fit']],
            sent: [],
            atPane: false,
            holds: BOX
        },
        {
            row: 'a key pressed after the box changed, before its resize settled: fits and sends the box just measured',
            steps: [
                { box: BOX, call: 'mount' },
                { box: NARROWER, call: 'key' }
            ],
            took: [
                [BOX, 'fit'],
                [NARROWER, 'fit']
            ],
            sent: [NARROWER],
            atPane: false,
            holds: NARROWER
        },
        {
            row: 'mounted where its box cannot be measured, then shown: fits and sends',
            steps: [
                { box: null, call: 'mount' },
                { box: null, call: 'screen', size: PANE, held: false },
                { box: BOX, call: 'box' }
            ],
            took: [
                [PANE, 'resize'],
                [BOX, 'fit']
            ],
            sent: [BOX],
            atPane: false,
            holds: BOX
        },
        {
            row: 'a key pressed in it while its socket is closed: posts the size',
            open: false,
            steps: [
                { box: BOX, call: 'mount' },
                { box: BOX, call: 'screen', size: PANE, held: false },
                { box: BOX, call: 'key' }
            ],
            took: [
                [BOX, 'fit'],
                [PANE, 'resize'],
                [BOX, 'fit']
            ],
            sent: [BOX],
            atPane: false,
            holds: BOX
        }
    ])('$row', ({ steps, byHand, open, took, sent, atPane, holds }) => {
        const one = grid({ byHand, open });
        one.play(steps);
        const size = one.sizer.size();
        one.sizer.stop();
        expect([one.took, open === false ? one.posted : one.sent, one.atPane(), size]).toEqual([
            took,
            sent,
            atPane,
            holds
        ]);
    });
});

/**
 * A socket that is open and admitted, records what the page sends and subscribes to, and hands a
 * message to the listener of its channel.
 */
function fakeSocket(admitted: () => boolean = () => true): {
    socket: SocketStore;
    deliver: (message: Message) => void;
    sent: unknown[];
    subscribed: string[][];
} {
    const heard = new Map<string, (message: Message) => void>();
    const sent: unknown[] = [];
    const subscribed: string[][] = [];
    const socket = {
        admitted,
        onLink: () => noop,
        send: (message: unknown) => sent.push(message) > 0,
        subscribe: (channels: string[]) => subscribed.push(channels),
        unsubscribe: () => undefined,
        listen: (channel: string, fn: (message: Message) => void) => {
            heard.set(channel, fn);
            return () => heard.delete(channel);
        }
    } as unknown as SocketStore;
    return {
        socket,
        deliver: (message) => heard.get(message.channel)?.(message),
        sent,
        subscribed
    };
}

/** The wire of one page over a stand-in socket. */
function pageWire(socket: SocketStore): ReturnType<typeof createPtyWire> {
    return createPtyWire(
        socket,
        createPtyOrder(() => Promise.resolve())
    );
}

describe('two grids of one terminal in one window', () => {
    it('the grid touched last holds the size, and the other stops holding it at that moment', () => {
        const wire = pageWire(fakeSocket().socket);
        const claim: Claim = (size, release) => wire.claimSize(ID, size, release);
        const first = grid({ claim });
        const second = grid({ claim });
        first.play([{ box: BOX, call: 'mount' }]);
        second.play([{ box: NARROWER, call: 'mount' }]);
        first.play([{ box: BOX, call: 'key' }]);
        second.play([{ box: PANE, call: 'box' }]);
        expect([
            first.sizer.size(),
            first.sent,
            first.took,
            second.sizer.size(),
            second.sent,
            second.took
        ]).toEqual([
            BOX,
            [BOX],
            [
                [BOX, 'fit'],
                [NARROWER, 'resize'],
                [BOX, 'fit']
            ],
            null,
            [],
            [
                [NARROWER, 'fit'],
                [BOX, 'resize'],
                [BOX, 'resize']
            ]
        ]);
    });
});

describe('a grid mounted where its box cannot be measured', () => {
    it('asks for its terminal with no resize, while a grid with a measured box sends its size', () => {
        const holding = grid();
        const hidden = grid();
        holding.play([{ box: BOX, call: 'mount' }]);
        hidden.play([{ box: null, call: 'mount' }]);
        const shown = fakeSocket();
        const behind = fakeSocket();
        pageWire(shown.socket).subscribePty(ID, () => holding.sizer.size(), noop);
        pageWire(behind.socket).subscribePty(ID, () => hidden.sizer.size(), noop);
        expect([shown.sent, behind.sent, behind.subscribed]).toEqual([
            [{ type: 'resize', channel: `pty:${ID}`, cols: 106, rows: 32, turn: 1 }],
            [],
            [[`pty:${ID}`]]
        ]);
    });
});

/** The base64 of a text, as the server sends a screen's bytes. */
const encoded = (text: string): string => Buffer.from(text, 'utf8').toString('base64');

describe("a screen's size on the page's wire", () => {
    it('hands the listener the columns and rows a screen carries, and none for a screen without them', () => {
        const { socket, deliver } = fakeSocket();
        const wire = pageWire(socket);
        const heard: [string, boolean, PtySize | null][] = [];
        const stop = wire.subscribePty(
            't1',
            () => BOX,
            (bytes, scrollback, size) =>
                heard.push([new TextDecoder().decode(bytes), scrollback, size])
        );
        const channel = 'pty:t1';
        deliver({ channel, version: 0, payload: { bytes: encoded('sized'), cols: 102, rows: 29 } });
        deliver({ channel, version: 0, payload: { bytes: encoded('plain') } });
        deliver({
            channel,
            version: 0,
            payload: { bytes: encoded('odd'), cols: 'wide', rows: 29 }
        });
        deliver({ channel, version: 4, payload: { bytes: encoded('chunk') } });
        stop();
        expect(heard).toEqual([
            ['sized', true, PANE],
            ['plain', true, null],
            ['odd', true, null],
            ['chunk', false, null]
        ]);
    });

    it("hands the listener whether the page holds the size, unknown for a screen sent before the page's last resize reached the server", () => {
        const { socket, deliver } = fakeSocket();
        const wire = pageWire(socket);
        const heard: Held[] = [];
        const stop = wire.subscribePty(
            ID,
            () => null,
            (_bytes, _scrollback, _size, held) => heard.push(held)
        );
        const channel = `pty:${ID}`;
        const screen = (payload: Record<string, unknown>): void =>
            deliver({ channel, version: 0, payload: { bytes: encoded('x'), ...payload } });
        screen({ held: false });
        wire.sendResize(ID, 106, 32);
        screen({ held: false });
        screen({ held: false, turn: 1 });
        screen({ held: true, turn: 1 });
        deliver({ channel, version: 5, payload: { bytes: encoded('chunk') } });
        stop();
        expect(heard).toEqual([false, null, false, true, null]);
    });

    it("hands the listener 'free' for a screen that says no socket holds the size, unless it was sent before the page's last resize reached the server", () => {
        const { socket, deliver } = fakeSocket();
        const wire = pageWire(socket);
        const heard: Held[] = [];
        const stop = wire.subscribePty(
            ID,
            () => null,
            (_bytes, _scrollback, _size, held) => heard.push(held)
        );
        const channel = `pty:${ID}`;
        const screen = (payload: Record<string, unknown>): void =>
            deliver({ channel, version: 0, payload: { bytes: encoded('x'), ...payload } });
        screen({});
        wire.sendResize(ID, 106, 32);
        screen({});
        screen({ turn: 1 });
        stop();
        expect(heard).toEqual(['free', null, 'free']);
    });

    it('answers false for a resize while the socket is open but not admitted to write, so the grid sends it by the endpoint', () => {
        let admitted = false;
        const { socket, sent } = fakeSocket(() => admitted);
        const wire = pageWire(socket);
        const before = wire.sendResize(ID, 106, 32);
        admitted = true;
        const after = wire.sendResize(ID, 106, 32);
        expect([before, after, sent.length]).toEqual([false, true, 1]);
    });
});
