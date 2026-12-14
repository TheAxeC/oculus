// Layer 2, client state. The page's end of a terminal's `pty:` channel on the socket: the channel's
// name, the keystrokes and resizes a page writes on it, and the panes reading its output. The bytes
// of a pane are not state: a `pty:` channel is read through socket.listen and nothing of it is
// stored. The server sends the screen at version 0 and counts the chunks from 1: the screen goes to
// a socket that attaches (server/machine/pty/channel.ts, `#attach`) and, after a resize, to every
// other socket attached to the terminal (`#sendAgain`). The listener is told whether it was handed
// a screen or a chunk, so a screen repaints the grid rather than appending a second copy of the
// scrollback.
// Every pane that starts reading asks for the channel on the socket, whether or not the page's
// subscription holds it already, so a pane that arrives by a move (a tab dropped across windows,
// a popped-out window closed) while another pane of the page still reads the terminal is sent the
// screen as a pane of a page load is. The channel leaves the subscription when its last pane stops
// reading.
//
// A pane that tells its terminal a new size asks for the channel again right behind the resize, and
// the server reads the screen after the resize has run. tmux and xterm.js each rewrap the lines
// they hold to the new width in their own way, and a shell redraws its prompt over what it takes
// the rewrapped lines to be, so a grid that only rewrapped can show other lines than tmux's pane
// holds; the screen sent again is tmux's own. A size the window already has asks for nothing: the
// size the window has is the one this page last asked or the one the last screen carried, since
// the server sends every other page the screen again after a resize, with the pane's columns and
// rows, which the listener is handed beside the bytes so the grid draws the screen at that size
// (grid-size.ts). Every resize a grid gives the wire goes out; the grid gives one when the pane's
// size differs from its box, or when it takes the size from another grid. The terminals store
// (terminals.svelte.ts) builds one wire over its socket and the order in which grids attach
// (pty-subscribe.ts). A by-hand terminal keeps the size its user gave it: no resize goes out for
// one, and its channel is asked for at once.
//
// One grid of a terminal holds its size, the grid last typed in, clicked, focused or mounted. The
// wire numbers the page's resizes (`turn`), and a screen says whether this page's socket gave the
// terminal its size last (`held`) and echoes the turn of the page's last resize the server had
// when it sent the screen. A screen that echoes an older turn than the page last sent was sent
// before that resize ran, so its word on the size is old and the listener is handed none. The
// turns start again at every change of the socket's link (it connects, closes, opens or is
// admitted), since a new socket's turns start from none on the server. Within the page, the grid
// that takes the size marks itself (`claimSize`), and the grid that held it before is told at once,
// since the server sends the resizing socket no screen again.

import type { SocketStore } from '../../../shared/stores/shapes.ts';
import {
    isOwnTerminal,
    type TerminalInput,
    type TerminalResize
} from '../../../../data/model/index.ts';
import { ptyPayloadOf } from '../terminal-payloads.ts';
import { decodeBytes, encodeBytes } from './pty-bytes.ts';
import type { Held, PtyOrder, PtySize } from './pty-subscribe.ts';

/** The prefix of a terminal's channel, the server's `ptyChannel` seen from the page. */
const PREFIX = 'pty:';

/**
 * What a `pty:` subscriber is handed: the decoded bytes, whether they are the scrollback, the
 * pane's columns and rows the scrollback carries (null for a chunk, and for a scrollback without
 * them), and what the scrollback says of who holds the terminal's size (pty-subscribe.ts, `Held`).
 */
export type PtyListener = (
    bytes: Uint8Array,
    scrollback: boolean,
    size: PtySize | null,
    held: Held
) => void;

/** A size as the wire keeps it, `cols x rows`. */
function sizeKey(size: PtySize): string {
    return [size.cols, size.rows].join('x');
}

/** The channel one terminal's output travels on. */
export function ptyChannel(id: string): string {
    return `${PREFIX}${id}`;
}

/** The page's calls on the `pty:` channels of its terminals. */
export function createPtyWire(socket: SocketStore, order: PtyOrder) {
    /** How many panes read each terminal's output now. */
    const reading = new Map<string, number>();
    /**
     * The size each terminal's window has as this page last knew it, as `cols x rows`: the size it
     * was last asked for on the socket while it could write (the server sizes nothing for a socket
     * that cannot), or the size the last screen carried, whichever came later.
     */
    const sized = new Map<string, string>();
    /** The number of the page's last resize on the socket, of any terminal. */
    let turn = 0;
    /** The number of the last resize of each terminal sent on the socket while it could write. */
    const turns = new Map<string, number>();
    /** The grid of each terminal on this page that holds its size, told when another takes it. */
    const holders = new Map<string, (size: PtySize) => void>();
    // The wire lives as long as the page's socket, so it hears the link for as long as both live.
    socket.onLink(() => turns.clear());

    /** Send keystrokes, which xterm.js's `onData` produced; held while a subscribe waits. */
    function sendInput(id: string, text: string): boolean {
        const input: TerminalInput = {
            type: 'input',
            channel: ptyChannel(id),
            bytes: encodeBytes(text)
        };
        const held = order.hold(id, input);
        return held ?? socket.send(input);
    }

    /**
     * Send a terminal's new size on the socket. Whole numbers from 1 to 2000, which is the range
     * server/machine/pty/channel.ts accepts. False when the socket is not open.
     */
    function resizeOnSocket(id: string, cols: number, rows: number): boolean {
        turn += 1;
        const resize: TerminalResize = {
            type: 'resize',
            channel: ptyChannel(id),
            cols: Math.round(cols),
            rows: Math.round(rows),
            turn
        };
        if (!socket.send(resize)) return false;
        if (!socket.admitted()) return true;
        sized.set(id, sizeKey(resize));
        turns.set(id, turn);
        return true;
    }

    /**
     * Mark `release` as the grid of a terminal that holds its size on this page; the grid that held
     * it before is handed `size`, the size taken. The call returned drops the mark.
     */
    function claimSize(id: string, size: PtySize, release: (size: PtySize) => void): () => void {
        const before = holders.get(id);
        holders.set(id, release);
        if (before !== undefined && before !== release) before(size);
        return () => {
            if (holders.get(id) === release) holders.delete(id);
        };
    }

    /**
     * Whether a screen says this page holds the size: 'free' when it says no socket holds it, null
     * when it was sent before the page's last resize of the terminal reached the server.
     */
    function heldBy(id: string, read: ReturnType<typeof ptyPayloadOf>): Held {
        const last = turns.get(id);
        if (last !== undefined && (read.turn ?? 0) < last) return null;
        return read.held ?? 'free';
    }

    /**
     * Tell a terminal its pane's new size, and ask for its screen again when the size changed for a
     * terminal a pane of this page reads on a socket that may write, once no subscribe of it waits
     * for its resize. False when the socket is not open or not yet admitted to write, since the
     * server drops a resize from a socket without the write token; the grid then sends it by the
     * terminal route.
     */
    function sendResize(id: string, cols: number, rows: number): boolean {
        if (!isOwnTerminal(id)) return true;
        if (!socket.admitted()) return false;
        const before = sized.get(id);
        if (!resizeOnSocket(id, cols, rows)) return false;
        const read = (reading.get(id) ?? 0) > 0 && !order.waits(id);
        if (read && socket.admitted() && sized.get(id) !== before) {
            socket.subscribe([ptyChannel(id)], true);
        }
        return true;
    }

    /**
     * Read one terminal's output in a pane: the window takes `size` first, on this socket when it
     * is admitted to write, the channel is asked for after it, and the call returned stops the
     * reading. A pane with no size to give (`size` answers null) sends no resize and asks for the
     * channel at once. A screen's size is kept as the size the window has, and handed to
     * `onBytes`.
     */
    function subscribePty(
        id: string,
        size: () => PtySize | null,
        onBytes: PtyListener
    ): () => void {
        const channel = ptyChannel(id);
        reading.set(id, (reading.get(id) ?? 0) + 1);
        let released = false;
        const off = socket.listen(channel, (received) => {
            const scrollback = received.version === 0;
            const read = ptyPayloadOf(received.payload);
            const pane = scrollback ? read.size : null;
            if (pane !== null) sized.set(id, sizeKey(pane));
            onBytes(
                decodeBytes(read.bytes),
                scrollback,
                pane,
                scrollback ? heldBy(id, read) : null
            );
        });
        const leave = order.attach(
            id,
            size,
            () => socket.subscribe([channel], true),
            (message) => socket.send(message),
            (now) =>
                now === null ||
                !isOwnTerminal(id) ||
                (socket.admitted() && resizeOnSocket(id, now.cols, now.rows))
        );
        return () => {
            leave();
            off();
            if (released) return;
            released = true;
            const left = (reading.get(id) ?? 1) - 1;
            if (left > 0) {
                reading.set(id, left);
                return;
            }
            reading.delete(id);
            sized.delete(id);
            turns.delete(id);
            socket.unsubscribe([channel]);
        };
    }

    return {
        sendInput,
        sendResize,
        claimSize,
        subscribePty,
        subscribed: (id: string): boolean => (reading.get(id) ?? 0) > 0
    };
}
