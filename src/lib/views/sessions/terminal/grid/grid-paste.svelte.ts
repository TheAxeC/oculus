// Layer 3, view helper. The paste question of one terminal grid: a paste of several lines is held
// and asked about before it is sent, since each line would run, and a paste of one line goes
// straight in (terminal-list.ts `pasteRoute`). It holds the paste waiting for its answer, which the
// grid's question reads; the grid hands in its mounted xterm and whether its tab is locked, read at
// each call, since a locked grid takes no paste and a grid can go while the clipboard is read.

import type { Terminal as Grid } from '@xterm/xterm';
import { pasteRoute } from '../terminal-list';
import { clipboardText } from './grid-actions';

/** A paste of several lines waiting for its answer, and how many lines it holds. */
type HeldPaste = { text: string; lines: number };

/** The paste question of one grid. */
export class GridPaste {
    /** The paste waiting for its answer, or null. */
    held: HeldPaste | null = $state(null);

    readonly #grid: () => Grid | null;
    readonly #locked: () => boolean;

    constructor(grid: () => Grid | null, locked: () => boolean) {
        this.#grid = grid;
        this.#locked = locked;
    }

    /** Paste the clipboard's text the way a browser paste goes; a refused read changes nothing. */
    async fromClipboard(): Promise<void> {
        const text = await clipboardText();
        const grid = this.#grid();
        if (grid === null || text === '' || this.#locked()) return;
        const route = pasteRoute(text);
        if ('ask' in route) this.held = { text, lines: route.ask };
        else grid.paste(route.send);
    }

    /** Send the paste the question held, or drop it. */
    answer(send: boolean): void {
        const held = this.held;
        this.held = null;
        const grid = this.#grid();
        if (held === null || grid === null) return;
        if (send && !this.#locked()) grid.paste(held.text);
        grid.focus();
    }
}
