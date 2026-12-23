// Layer 3, primitive. The menu's contract: what one choice holds, how choices fall under
// headings, and where a rule is drawn between VS Code's groups. Apart from the components so a
// caller builds its choices without importing one. Beside it, how the two openers' lists close:
// Menu.svelte's and ContextMenu.svelte's, on bits-ui.

import { focusQuietly } from '../frame/quiet-focus';

/**
 * A second control at the end of a choice's row, apart from the pick the row makes: a glyph name,
 * its words (the tooltip and the screen reader's name) and what pressing it does.
 */
type MenuAction = { glyph: string; label: string; run: () => void };

/**
 * One choice in the list. `active` marks the one in force, which the menu shows as checked, and
 * `glyph` is a name in `glyphs:` drawn before the words, for a list whose choices are things
 * that have an icon of their own.
 */
export type MenuItem = {
    id: string;
    label: string;
    /** The item's hover words, when they say more than its label. */
    title?: string;
    /**
     * Words drawn muted at the choice's end: the keys that run it, as VS Code's menus write them,
     * or, for a view held elsewhere, where it is held.
     */
    hint?: string;
    active?: boolean;
    /**
     * The choice is one of a set of which one is chosen: drawn with a check mark in a box before
     * the words when true and with the empty box when false, so the words of the set line up.
     */
    checked?: boolean;
    /**
     * The words a screen reader hears for a mark on the choice, a toolbar button's mark carried
     * into the menu: while they are not empty the choice draws a dot at the top right of its glyph
     * and its accessible name is its label followed by these words, as the button's is.
     */
    mark?: string;
    /** Draw the choice dimmed and let a press do nothing, as a disabled button does (`clickOf`). */
    disabled?: boolean;
    glyph?: string;
    /**
     * The address of a picture drawn in the glyph's place, for a choice whose icon is a file of an
     * app, as a ToolButton draws one. A choice with a glyph draws the glyph.
     */
    picture?: string;
    /** Turn the glyph round and round, for a choice whose action is under way. */
    turning?: boolean;
    /** A hue name from state/shared/words/tones.ts, drawn as a dot before the label. */
    tone?: string;
    /**
     * Draw the choice in the warning tone, the amber of a status bar item that needs attention, for
     * a choice that stands for something that does.
     */
    warning?: boolean;
    /** Live text drawn at the end of the item; an empty string draws no badge. */
    badge?: string;
    /** A glyph name drawn in the badge before its text. */
    badgeGlyph?: string;
    /** A hue name from state/shared/words/tones.ts; absent uses the accent pair. */
    badgeTone?: string;
    /** The badge's hover words. */
    badgeTitle?: string;
    /**
     * The choices this one stands for, opened to its side as a submenu, as VS Code's are: this
     * choice is the submenu's trigger and is never a pick itself, and picking one of them is what
     * the caller is told of. Such a choice draws `active` as any other does, so a row that shows a
     * check and opens a list of its own is one choice with both.
     */
    items?: MenuItem[];
    /** The heading drawn over the submenu of a choice with `items`, or none. */
    heading?: string;
    /**
     * Draw a rule above this choice, as VS Code draws a line between its menu groups. The list's
     * first choice draws none, so a rule is never the list's first or last line.
     */
    rule?: boolean;
    /**
     * A button at the end of the row that does something else than the pick (Close beside a choice
     * that shows a page). It is a choice of its own for the keys, the next one after the row, and a
     * press on it does not pick the row. A choice with `items` draws none.
     */
    action?: MenuAction;
};

/**
 * One part of the words an item draws. A plain text takes the item's own colour. A text with a
 * `tone`, a hue name from state/shared/words/tones.ts, takes that tone's text colour, as a ticker
 * line's tail does, and one marked `muted` the muted colour. A glyph may turn, for words that say
 * an action is under way. A `gap` sets what follows apart from what stands before it by the room an
 * item of the status bar has at its sides, for words that hold several things of their own.
 */
type MenuWord =
    | string
    | { text: string; tone?: string; muted?: boolean }
    | { glyph: string; turning?: boolean }
    | { gap: true };

/**
 * The words an opener draws: one text, or parts in their order, for words that hold icons or
 * colours of their own, such as a count after the glyph that names it.
 */
export type MenuWords = string | readonly MenuWord[];

/** Whether one item carries a mark, drawn as a dot on its glyph or picture. */
export function marked(item: MenuItem): boolean {
    return (item.mark ?? '') !== '';
}

/** Whether the choice at `index` draws a rule above it: it asks for one and is not the first. */
export function ruleAbove(items: readonly MenuItem[], index: number): boolean {
    return index > 0 && items[index]?.rule === true;
}

/**
 * One list out of VS Code's groups of a menu: the empty groups dropped, and the first choice of
 * every group after the first drawing the rule above it. A builder lists its groups and leaves out
 * the choices the state it is built for does not offer, and the rules follow.
 */
export function grouped(groups: readonly (readonly MenuItem[])[]): MenuItem[] {
    return groups
        .filter((group) => group.length > 0)
        .flatMap((group, at) =>
            group.map((item, index) => (at > 0 && index === 0 ? { ...item, rule: true } : item))
        );
}

/**
 * One headed run of choices, for a list whose choices fall under several headings (the board's one
 * filter control, a heading per facet). Two groups may hold choices of the same id, so a pick names
 * the group it came from. A group whose heading is empty is drawn with none, after a rule when
 * another group comes before it.
 */
export type MenuGroup = { id: string; heading: string; items: MenuItem[] };

/**
 * The choices a long list keeps drawn wherever it is scrolled, by their place in `items`, so the
 * keys bits-ui reads off the drawn choices reach every one: the first and the last choice that
 * takes a press (Home, End and a wrap past either end), the choice the keyboard is on (`at`) with
 * the nearest choice above and below it that takes a press (the arrows), and the choices whose
 * label begins with the letter the type-ahead started with (`typed`), so the next one it finds
 * among the drawn choices is the next one in the list.
 */
export function keptChoices(
    items: readonly MenuItem[],
    at: number | null,
    typed: string
): number[] {
    const live = (index: number): boolean => items[index]?.disabled !== true;
    const places = items.map((_, index) => index).filter(live);
    const kept = new Set([places.at(0), places.at(-1)]);
    if (at !== null) {
        kept.add(at);
        kept.add(places.findLast((index) => index < at));
        kept.add(places.find((index) => index > at));
    }
    const letter = typed.slice(0, 1).toLowerCase();
    if (letter !== '') {
        for (const index of places) {
            if (items[index].label.toLowerCase().startsWith(letter)) kept.add(index);
        }
    }
    return [...kept].filter((index) => index !== undefined).sort((one, two) => one - two);
}

/** How near the window's edges a menu's list may be laid out. */
const MARGIN = 8;

/**
 * How a menu's list closes, the same for both openers: a pick is held until the list is gone and
 * the focus is back on the control it was opened from, without that control's tooltip, so a dialog
 * the pick raises keeps the focus it takes. A press outside and Tab leave the focus where they put
 * it. `changed` and `completed` are the menu root's, and `content` goes on its bits-ui content.
 */
export type MenuClosing = {
    /** Hold a pick until the list has closed. */
    hold: (answer: () => void) => void;
    /** The root opening or closing: an opening holds no pick yet and gives the focus back. */
    changed: (open: boolean) => void;
    /** The root done closing: a pick still held is answered then. */
    completed: (open: boolean) => void;
    /** The content's placing margin, its scrolling, and its answers to closing. */
    content: {
        collisionPadding: number;
        preventScroll: boolean;
        strategy: 'fixed';
        onInteractOutside: () => void;
        onkeydown: (event: KeyboardEvent) => void;
        onCloseAutoFocus: (event: Event) => void;
    };
};

/** The closing of one menu whose focus goes back to what `back` names, while it is on the page. */
export function menuClosing(back: () => HTMLElement | null | undefined): MenuClosing {
    let held: (() => void) | null = null;
    let away = false;

    /** The held pick, answered once and only once. */
    function answer(): void {
        const waiting = held;
        held = null;
        waiting?.();
    }

    return {
        hold: (next) => {
            held = next;
        },
        changed: (open) => {
            if (!open) return;
            held = null;
            away = false;
        },
        completed: (open) => {
            if (!open) answer();
        },
        content: {
            collisionPadding: MARGIN,
            preventScroll: false,
            strategy: 'fixed',
            onInteractOutside: () => {
                away = true;
            },
            onkeydown: (event) => {
                if (event.key === 'Tab') away = true;
            },
            onCloseAutoFocus: (event) => {
                event.preventDefault();
                const control = back();
                if (!away && control?.isConnected === true) focusQuietly(control);
                answer();
            }
        }
    };
}

/**
 * The click handler of a drawn item: hands its id, the event and its group's id to `onpick`, and
 * does nothing for a disabled item. bits-ui runs the caller's click handler before its own disabled
 * check, so the mark alone leaves a mouse press running the pick.
 */
export function clickOf(
    item: MenuItem,
    onpick: (id: string, event: MouseEvent, group?: string) => void,
    group?: string
): (event: MouseEvent) => void {
    return (event) => {
        if (item.disabled === true) return;
        onpick(item.id, event, group);
    };
}
