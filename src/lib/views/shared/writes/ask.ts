// Layer 3, shared view partial. What a view hands views/shared/writes/AskConfirm.svelte before a
// write: the question, the line under it, and what a yes does; and the `ask` a view hands its
// sections, which words such a question and holds it for the view to draw.

/**
 * One question a view asks before a write, already translated, and what the yes runs. `confirm`
 * words the yes button when it is not the page's own OK; `focus` is `cancel` for a question that
 * something other than the reader raised, so the keyboard opens on Cancel.
 */
export type Ask = {
    message: string;
    detail: string;
    act: () => void;
    confirm?: string;
    focus?: 'confirm' | 'cancel';
};

/** How a view's sections ask a question: its words, what the yes runs, and the yes's own word. */
export type AskFor = (message: string, detail: string, act: () => void, confirm?: string) => void;

/** The `ask` a view hands its sections, each call handing `hold` the question it words. */
export function askWith(hold: (ask: Ask) => void): AskFor {
    return (message, detail, act, confirm) =>
        hold(confirm === undefined ? { message, detail, act } : { message, detail, act, confirm });
}
