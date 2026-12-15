// Layer 3, view helper of naming/NameInput.svelte beside it. How the name box of the explorer tree
// ends, as VS Code's explorer ends its input box: Enter accepts and Escape cancels; the box losing
// the focus to a press elsewhere, an iframe's included, or to Tab accepts a valid changed name; the
// box losing it because the window lost the focus, or because its row went (its folder closed,
// Collapse Folders, the file deleted, the tree read again without it) cancels. A cancel sends no
// rename and no create.
//
// A leave is decided once the press that caused it has ended, or after the current task when no
// press is under way, so the row the press removed is gone, the box's teardown has run, and the
// page's focus is where the leave took it: the decision reads whether the row is still among the
// tree's rows (`listed`) and whether the document has the focus (`focused`). A press that starts
// another name (New File on the bar, Rename in another row's menu) leaves the row among them, so
// the box's valid changed name is accepted, and the caller sends it for the name the box was
// opened for (naming/box-naming.ts). A leave that comes after the teardown is the blur of a box
// being removed, decided by the leave that came before it or by nothing. A leave while the box's
// own text menu opens (`menu`, a right-click on the box) leaves the box open, since the menu gives
// the focus back. The helper has no DOM of its own: the box tells it the presses, the menu and the
// leave, and the page's state comes through `deps`.

/** What the box hands its ending: its name, its checks and the page as it stands. */
export type LeaveDeps = {
    /** The name the row has, and the empty string for a new item. */
    value: () => string;
    /** Whether the text is a title and no file name, which accepts its unchanged text. */
    title: () => boolean;
    /** Whether the folder refuses the name, as nameMessage says it. */
    refused: (text: string) => boolean;
    /** Whether the row is among the tree's rows. */
    listed: () => boolean;
    /** Whether the document holds the focus, a child frame's included. */
    focused: () => boolean;
    onaccept: (text: string) => void;
    oncancel: () => void;
};

/** What the box tells its ending. */
export type NameLeave = {
    /** Enter with the text: accepts, cancels, or keeps a refused name, answering true then. */
    submit: (text: string) => boolean;
    /** Escape. */
    cancel: () => void;
    /** A press began anywhere on the page. */
    pressed: () => void;
    /** The press ended, or was cancelled. */
    released: () => void;
    /** The box's own text menu is opening. */
    menu: () => void;
    /** The box lost the focus with this text. */
    left: (text: string) => void;
};

/** How a name ends: accepted, cancelled, or kept for Enter on a refused name. */
type Verdict = 'accept' | 'cancel' | 'keep';

/** The ending of one box, created while the box is made, since its teardown is an effect's. */
export function createLeave(deps: LeaveDeps): NameLeave {
    /** Whether the box has been answered, so it is answered once. */
    let settled = false;
    /** Whether the box has been torn down. */
    let gone = false;
    let pressing = false;
    let menuAsked = false;
    /** The text a leave left the box with, waiting on its decision. */
    let leaving: string | null = null;

    $effect(() => () => {
        gone = true;
    });

    function verdict(text: string, enter: boolean): Verdict {
        if (text.trim() === '' || (text === deps.value() && !deps.title())) return 'cancel';
        if (!deps.title() && deps.refused(text)) return enter ? 'keep' : 'cancel';
        return 'accept';
    }

    function end(text: string | null): void {
        settled = true;
        leaving = null;
        if (text === null) deps.oncancel();
        else deps.onaccept(text);
    }

    function decide(): void {
        const text = leaving;
        if (settled || text === null) return;
        if (!deps.focused() || !deps.listed()) end(null);
        else end(verdict(text, false) === 'accept' ? text : null);
    }

    function later(): void {
        setTimeout(decide, 0);
    }

    return {
        submit(text) {
            if (settled) return false;
            const said = verdict(text, true);
            if (said === 'keep') return true;
            end(said === 'accept' ? text : null);
            return false;
        },
        cancel() {
            if (!settled) end(null);
        },
        pressed() {
            pressing = true;
            menuAsked = false;
        },
        released() {
            if (!pressing) return;
            pressing = false;
            if (leaving !== null) later();
        },
        menu() {
            menuAsked = true;
        },
        left(text) {
            if (settled || gone) return;
            if (menuAsked) {
                menuAsked = false;
                return;
            }
            leaving = text;
            if (!pressing) later();
        }
    };
}
