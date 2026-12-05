// Layer 2, server. Mode 1004, focus reporting, as the program in an oculus terminal's pane sets it.
// A program asks for it once (Claude when it starts, while tmux's `focus-events` is on), and tmux
// keeps no flag for it that a format can read, so a grid that attaches after the ask would never
// send `ESC [ I` and `ESC [ O`. The channels read every chunk of a pane's output for the mode's
// sequence (`focusModeIn`) and keep the last one seen on the pane as the user option
// `@oculus_focus` (`focusArgs`), which the attach reads with the pane's other modes (capture.ts
// PANE_MODES) and puts on the grid with the screen. Kept on the pane, the mode outlives a reload,
// a second page and a restart of oculus's server.

import { targetOf } from './target.ts';

/** The pane option the mode is kept in. */
const FOCUS_OPTION = '@oculus_focus';

/**
 * The option as a format reads it in the place of a flag: a conditional that answers `1` while it
 * holds `1` and `0` while it holds `0` or is not set, as each flag tmux keeps answers.
 */
export const FOCUS_FLAG = `?${FOCUS_OPTION},1,0`;

/** A private-mode set or reset: `ESC [ ?`, its numbers, then `h` (set) or `l` (reset). */
// eslint-disable-next-line no-control-regex
const PRIVATE_MODE = /\u001b\[\?([\d;]*)([hl])/g;

/** The longest unfinished sequence kept for the next chunk: `ESC [ ?` and a few numbers. */
const CARRY_MOST = 32;

/**
 * The mode the last set or reset of 1004 in `carry` and `bytes` leaves, or null when they hold
 * none, and the tail to carry into the next chunk: the text from its last `ESC` while that may
 * still become a sequence, so one split across two chunks is read whole.
 */
export function focusModeIn(carry: string, bytes: Buffer): { mode: boolean | null; carry: string } {
    const text = carry + bytes.toString('latin1');
    let mode: boolean | null = null;
    for (const found of text.matchAll(PRIVATE_MODE)) {
        if (found[1].split(';').includes('1004')) mode = found[2] === 'h';
    }
    const last = text.lastIndexOf('\u001b');
    const tail = last === -1 ? '' : text.slice(last);
    // eslint-disable-next-line no-control-regex
    const open = tail.length <= CARRY_MOST && /^\u001b(\[(\?[\d;]*)?)?$/.test(tail);
    return { mode, carry: open ? tail : '' };
}

/** The tmux command that keeps the mode on a terminal's pane. */
export function focusArgs(id: string, on: boolean): string[] {
    return ['set-option', '-p', '-t', targetOf(id), FOCUS_OPTION, on ? '1' : '0'];
}
