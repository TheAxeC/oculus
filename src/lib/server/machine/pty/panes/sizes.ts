// Layer 2, server. The sizes the sockets give the terminals (pty/channel.ts): the size a socket
// asked of a terminal before it attached, kept for its attach; which socket's resize of each
// terminal ran last, the socket that holds the terminal's size; and the turn of each socket's last
// resize of a terminal, the number its page gave it. Every screen sent to a socket says whether
// that socket holds the size and echoes its turn, so the page tells a screen sent before its own
// last resize (whose word on the size is old) from one sent after it, and the grid typed in last
// is the only one that holds the size. A resize through the terminal route holds it for no socket,
// and neither does a socket that closed; a screen sent while no socket holds the size says nothing
// of who holds it, so the grid that held it keeps it (state/sessions/terminal/pty/grid-size.ts).

import type { Sink } from '../../../core/channels.ts';
import { isGeometry } from '../sessions.ts';

/** A size a socket asks of a terminal, and the turn its page gave the resize. */
type Asked = { cols: number; rows: number; turn: number | undefined };

/**
 * The size a resize asks of a terminal, or null when its columns or rows are not each a size a
 * page may give (sessions.ts, `isGeometry`).
 */
export function terminalSize(cols: unknown, rows: unknown): { cols: number; rows: number } | null {
    return isGeometry(cols) && isGeometry(rows) ? { cols, rows } : null;
}

/** The sizes the sockets of one server give its terminals. */
export class TerminalSizes {
    /** The size each socket asked of each terminal it was not attached to. */
    #asked = new Map<Sink, Map<string, Asked>>();
    /** Per terminal, the socket whose resize ran last; null after a resize through the route. */
    #holder = new Map<string, Sink | null>();
    /** Per socket, the turn of its last resize of each terminal that ran. */
    #turns = new Map<Sink, Map<string, number>>();

    /** Keep the size a socket asked of a terminal it is not attached to, for its attach. */
    ask(sink: Sink, id: string, asked: Asked): void {
        const all = this.#asked.get(sink) ?? new Map<string, Asked>();
        all.set(id, asked);
        this.#asked.set(sink, all);
    }

    /** Take the size a socket asked of a terminal before it attached, if it asked one. */
    asked(sink: Sink, id: string): Asked | undefined {
        const asked = this.#asked.get(sink)?.get(id);
        this.#asked.get(sink)?.delete(id);
        return asked;
    }

    /**
     * A resize of a terminal ran, from `sink` (null for the route) with the turn its page gave it.
     * A resize of a size no terminal may have keeps its turn and holds nothing. True when the
     * terminal's size was held by another socket, or by none, before.
     */
    took(id: string, sink: Sink | null, turn: number | undefined, valid: boolean): boolean {
        if (sink !== null && turn !== undefined) {
            const turns = this.#turns.get(sink) ?? new Map<string, number>();
            turns.set(id, turn);
            this.#turns.set(sink, turns);
        }
        if (!valid) return false;
        const before = this.#holder.get(id);
        this.#holder.set(id, sink);
        return before !== sink;
    }

    /**
     * What a screen of a terminal sent to a socket says: whether it holds the size, nothing while
     * no socket holds it, and its turn.
     */
    of(sink: Sink, id: string): { held?: boolean; turn?: number } {
        const turn = this.#turns.get(sink)?.get(id);
        const holder = this.#holder.get(id) ?? null;
        const said = holder === null ? {} : { held: holder === sink };
        return turn === undefined ? said : { ...said, turn };
    }

    /** A socket closed: it asks and holds nothing from now on. */
    drop(sink: Sink): void {
        this.#asked.delete(sink);
        this.#turns.delete(sink);
        for (const [id, one] of this.#holder) if (one === sink) this.#holder.delete(id);
    }

    /** The server closes: no socket asks or holds anything. */
    clear(): void {
        this.#asked.clear();
        this.#holder.clear();
        this.#turns.clear();
    }
}
