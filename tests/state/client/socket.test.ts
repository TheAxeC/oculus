// Layer 2, client state tests. The channels each subscribe message of the page's socket names
// (state/client/socket.svelte.ts): the open of a socket, the first and every reconnect, names every
// channel the page holds, each once, and a subscribe message on the open socket names only the
// channels the page did not hold, unless it asks again for the channels it names, as a terminal's
// screen is asked for. Each row is a page that connects with two channels over a WebSocket
// stand-in that records the frames the page writes, and the row compares every frame of every
// socket of the page, in order.
//
// It does not cover the server's answer to a subscribe message, which no row reads.

import { describe, expect, it, vi } from 'vitest';
import type { SocketStore } from '../../../src/lib/state/shared/stores/shapes.ts';
import { connectedSocket, newest, onFakePage, TOKEN, type Recorded } from './socket-fixture.ts';

const CONNECTED = ['portfolio', 'config'];
/** The longest wait between a drop and the next socket, which a reconnect advances the clock by. */
const LONGEST_WAIT = 5000;

type Page = {
    socket: SocketStore;
    /** Open the page's newest socket. */
    open: () => void;
    /** Close the open socket and open the one the page makes after the wait. */
    reconnect: () => void;
    /** Every frame every socket of the page wrote, in order. */
    frames: () => unknown[];
};

/** A page whose socket connected with `CONNECTED` and is not open yet. */
function page(): Page {
    const made: Recorded[] = [];
    const socket = connectedSocket(made, CONNECTED);
    return {
        socket,
        open: () => newest(made).open(),
        reconnect: () => {
            const dropped = newest(made);
            dropped.close();
            vi.advanceTimersByTime(LONGEST_WAIT);
            if (newest(made) === dropped) throw new Error('no reconnect');
            newest(made).open();
        },
        frames: () => made.flatMap((ws) => ws.sent)
    };
}

/** A subscribe frame of these channels, with the page's token. */
const subscribed = (...channels: string[]) => ({ type: 'subscribe', channels, token: TOKEN });

/** An unsubscribe frame of these channels. */
const unsubscribed = (...channels: string[]) => ({ type: 'unsubscribe', channels });

const A = 'source:r/a.md';

const rows: { name: string; act: (page: Page) => void; sent: unknown[] }[] = [
    {
        name: 'the open of the socket names every channel the page holds',
        act: (one) => one.open(),
        sent: [subscribed(...CONNECTED)]
    },
    {
        name: 'a channel added on the open socket is named alone',
        act: (one) => {
            one.open();
            one.socket.subscribe([A]);
        },
        sent: [subscribed(...CONNECTED), subscribed(A)]
    },
    {
        name: 'a channel the page holds sends no message',
        act: (one) => {
            one.open();
            one.socket.subscribe(['config']);
        },
        sent: [subscribed(...CONNECTED)]
    },
    {
        name: 'of a held channel and a new one, the new one is named alone',
        act: (one) => {
            one.open();
            one.socket.subscribe(['config', 'source:r/b.md']);
        },
        sent: [subscribed(...CONNECTED), subscribed('source:r/b.md')]
    },
    {
        name: 'a held terminal channel asked for again is named again',
        act: (one) => {
            one.open();
            one.socket.subscribe(['pty:t1']);
            one.socket.subscribe(['pty:t1'], true);
        },
        sent: [subscribed(...CONNECTED), subscribed('pty:t1'), subscribed('pty:t1')]
    },
    {
        name: 'a channel added while the socket connects is named by its open',
        act: (one) => {
            one.socket.subscribe(['source:r/c.md']);
            one.open();
        },
        sent: [subscribed(...CONNECTED, 'source:r/c.md')]
    },
    {
        name: 'a name given twice is named once, and once at a reconnect',
        act: (one) => {
            one.open();
            one.socket.subscribe(['x', 'x']);
            one.reconnect();
        },
        sent: [subscribed(...CONNECTED), subscribed('x'), subscribed(...CONNECTED, 'x')]
    },
    {
        name: 'a reconnect names the channels the page holds and none it dropped',
        act: (one) => {
            one.open();
            one.socket.subscribe([A]);
            one.socket.subscribe(['source:r/d.md']);
            one.socket.unsubscribe([A]);
            one.reconnect();
        },
        sent: [
            subscribed(...CONNECTED),
            subscribed(A),
            subscribed('source:r/d.md'),
            unsubscribed(A),
            subscribed(...CONNECTED, 'source:r/d.md')
        ]
    },
    {
        name: 'connect on the open socket names the added channel alone, and a reconnect each once',
        act: (one) => {
            one.open();
            one.socket.connect([...CONNECTED, 'y']);
            one.reconnect();
        },
        sent: [subscribed(...CONNECTED), subscribed('y'), subscribed(...CONNECTED, 'y')]
    },
    {
        name: 'connect on the open socket keeps the channels the page held',
        act: (one) => {
            one.open();
            one.socket.connect(['y']);
            one.reconnect();
        },
        sent: [subscribed(...CONNECTED), subscribed('y'), subscribed(...CONNECTED, 'y')]
    },
    {
        name: 'a name connect is given twice is named once by the open',
        act: (one) => {
            one.socket.connect([...CONNECTED, 'z', 'z']);
            one.open();
        },
        sent: [subscribed(...CONNECTED, 'z')]
    },
    {
        name: 'a terminal channel asked for again twice in one call is named once',
        act: (one) => {
            one.open();
            one.socket.subscribe(['pty:t1']);
            one.socket.subscribe(['pty:t1', 'pty:t1'], true);
        },
        sent: [subscribed(...CONNECTED), subscribed('pty:t1'), subscribed('pty:t1')]
    },
    {
        name: 'a file closed and opened again names its own channel alone at each open',
        act: (one) => {
            one.open();
            one.socket.subscribe([A]);
            one.socket.unsubscribe([A]);
            one.socket.subscribe([A]);
        },
        sent: [subscribed(...CONNECTED), subscribed(A), unsubscribed(A), subscribed(A)]
    },
    {
        name: 'asking again for a held and a new terminal channel names both',
        act: (one) => {
            one.open();
            one.socket.subscribe(['pty:t1']);
            one.socket.subscribe(['pty:t1', 'pty:t2'], true);
        },
        sent: [subscribed(...CONNECTED), subscribed('pty:t1'), subscribed('pty:t1', 'pty:t2')]
    }
];

onFakePage();

describe('the channels a subscribe message names', () => {
    it.each(rows)('$name', ({ act, sent }) => {
        const one = page();
        act(one);
        expect(one.frames()).toEqual(sent);
    });
});
