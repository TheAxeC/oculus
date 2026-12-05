// Layer 3, view helper. The handler xterm asks about every key before it sends the key to the
// program: a find key is the find bar's, a key that opens the palette (F1, Cmd+Shift+P and Cmd+P,
// with Ctrl in their place off macOS) is the workbench's, and while a debug session runs a debug
// key is the debugger's, so the program gets none of them. Each answers false to keep the key from
// the program; the find keys are also taken from the page, and a palette key or a debug key goes
// on to the workbench's key handler, which runs it. With no session the program gets every key but
// these.
//
// Shift+Enter with no other modifier types ESC CR (`\x1b\r`), which Claude, Codex and zsh read as
// a new line inside the prompt, where xterm would send the CR alone that submits it. The bytes go
// through `type`, the grid's own typing path (xterm's `input`, which emits `onData`), so a locked
// grid (`disableStdin`) sends nothing. Only the keydown types; its keypress and keyup are kept from
// xterm too, and a key pressed while an input method composes is left to xterm. Every other Enter
// is xterm's: CR alone, and ESC CR for Alt+Enter.

import { debugKeyOf } from '$lib/data/helpers/keys/oculus/debug-keys';
import { paletteKeyOf } from '$lib/data/helpers/keys/oculus/palette-keys';
import { findKey, type FindAction } from '../terminal-list';

/** What Shift+Enter types: ESC CR, the new line inside the prompt of Claude, Codex and zsh. */
const SHIFT_ENTER = '\u001b\r';

/** What the handler reads of the grid and of the debugger, each read as the key arrives. */
export type GridKeys = {
    mac: boolean;
    /** Whether the find bar is open. */
    finding: () => boolean;
    /** Carry out a find key. */
    find: (action: FindAction) => void;
    /** Whether a debug session is starting, running or paused. */
    debugging: () => boolean;
    /** Type bytes as the grid's typing does, which a locked grid drops. */
    type: (data: string) => void;
};

/** Whether a key event is Enter with Shift and no other modifier. */
function shiftEnter(event: KeyboardEvent): boolean {
    return (
        event.key === 'Enter' && event.shiftKey && !event.altKey && !event.ctrlKey && !event.metaKey
    );
}

/** The key handler for xterm's `attachCustomKeyEventHandler`. */
export function gridKeys(held: GridKeys): (event: KeyboardEvent) => boolean {
    return (event) => {
        if (paletteKeyOf(event, held.mac) !== null) return false;
        if (held.debugging() && debugKeyOf(event, held.mac) !== null) return false;
        if (shiftEnter(event) && !event.isComposing) {
            if (event.type === 'keydown') {
                event.preventDefault();
                held.type(SHIFT_ENTER);
            }
            return false;
        }
        const action = findKey(event, { mac: held.mac, where: 'grid', open: held.finding() });
        if (action === null) return true;
        if (event.type === 'keydown') {
            event.preventDefault();
            held.find(action);
        }
        return false;
    };
}
