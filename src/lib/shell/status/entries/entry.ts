// Layer 3, shell. One item of the status bar as data, an entry: what the item draws, its hover,
// whether it needs attention, and what a press does. Each item is made once, by the module of its
// part of the bar (bar-entries.svelte.ts, repo-entries.svelte.ts, source-entries.svelte.ts,
// language-entries.svelte.ts, latex-entry.svelte.ts), and drawn two ways from the one entry: as an
// item of its own in the bar (EntryItem.svelte), or as a row of its group's menu
// (GroupItem.svelte, through `rowOf`), so the row shows what the item shows and does what it does.
//
// A press is one of three: an act (open a view, the palette or Go to Line, ask a confirm), a list
// the item opens (the branch picker, the indentation widths), which a row opens as its submenu, or,
// for the linter item, the buttons of its linters, which a row opens as a submenu of one row per
// linter. A row's id is its member's id, and the id of a choice under it is the member's id, a
// colon and the choice's own id, so a pick of the group's menu reaches the member it came from
// (`pickRow`); no item id holds a colon.

import type { MenuItem, MenuWords } from '$lib/ui/menu/menu-items';
import type { StatusItem } from '$lib/state/workbench/navigation/status';
import { t } from '$lib/state/shared/words/text';

/** A write waiting on the reader's confirm: what it asks, its button's word, and the write. */
export type Ask = {
    message: string;
    detail: string;
    verb: string;
    act: () => void;
    /** The item it was asked from, whose place the keyboard goes back to. */
    from: StatusItem;
};

/** A list an item opens: its choices, the heading over them, and what a pick of one does. */
type EntryList = {
    items: MenuItem[];
    heading?: string;
    pick: (id: string) => void;
};

/** One of the buttons the linter item draws, one per linter. */
export type EntryButton = {
    key: string;
    label: string;
    title: string;
    warning: boolean;
    act: () => void;
};

/** One item of the bar, as its part of the bar makes it. */
export type StatusEntry = {
    id: StatusItem;
    /** The `data-status` the item is drawn under, its id unless it stands in for it (`publish`). */
    as?: string;
    /** More `data-` attributes of the item's box, by their names without the prefix. */
    data?: Record<string, string>;
    /** The item's name, as the right-click menu and a row of its group's menu name it. */
    name: string;
    glyph?: string;
    /** The glyph a row of its group's menu draws for an item that draws none of its own. */
    rowGlyph?: string;
    turning?: boolean;
    /** What the item draws after its glyph; with none it draws its label. */
    words?: MenuWords;
    /** The item's accessible name, and its words where it has no `words`. */
    label: string;
    title: string;
    warning?: boolean;
    /** The glyph alone, the label its accessible name. */
    compact?: boolean;
    /** Drawn as wide as its words, for an item whose cut words would hide what they list. */
    whole?: boolean;
    inert?: boolean;
    disabled?: boolean;
    waiting?: boolean;
    expanded?: boolean;
    /**
     * The words a group says the item by while it needs attention ("usage down"), null while it
     * needs none.
     */
    attention: string | null;
    /** The words a group's hover names the item by while it needs attention. */
    alert?: string;
    /** Words a group says while the item is busy and needs no attention ("HPC 4 running"). */
    busy?: MenuWords;
    /** What the item shows, as a row of its group's menu says it after the item's name. */
    row: string;
    /** What a press does, said after the row's words where the press is a choice of its own. */
    press?: string;
    act?: () => void;
    list?: EntryList;
    each?: EntryButton[];
};

/**
 * An item's words as one text, for an accessible name or a row of a menu: its texts in their order,
 * a comma where a gap sets them apart, its glyphs left out.
 */
export function spoken(words: MenuWords): string {
    if (typeof words === 'string') return words;
    const runs: string[][] = [[]];
    for (const part of words) {
        const text = typeof part === 'string' ? part : 'text' in part ? part.text : '';
        if (typeof part === 'object' && 'gap' in part) runs.push([]);
        else if (text !== '') runs.at(-1)?.push(text);
    }
    return runs
        .filter((run) => run.length > 0)
        .map((run) => run.join(' '))
        .join(t('statusbar.words_apart'));
}

/** An item's or a group's name with what it says after it, the name alone while it says nothing. */
export function nameAndState(name: string, state: string): string {
    return state === '' ? name : t('statusbar.name_and_state', name, state);
}

/** A list's choices with each id, the ids of their own choices too, under the member's id. */
function under(member: string, items: readonly MenuItem[]): MenuItem[] {
    return items.map((item) => ({
        ...item,
        id: `${member}:${item.id}`,
        ...(item.items === undefined ? {} : { items: under(member, item.items) })
    }));
}

/** The glyph a row draws: the item's own, else the one given for its row. */
function rowGlyph(entry: StatusEntry): string | undefined {
    return entry.glyph ?? entry.rowGlyph;
}

/**
 * The row of a group's menu that stands for an item: its glyph, its name and what it shows, then
 * what a press does where that is a choice of its own, its hover, and the warning tone while it
 * needs attention. An item that opens a list opens it as the row's submenu, with its heading; the
 * linter item opens one row per linter.
 */
export function rowOf(entry: StatusEntry): MenuItem {
    const label =
        entry.press === undefined
            ? t('statusbar.group_row', entry.name, entry.row)
            : t('statusbar.group_row_press', entry.name, entry.row, entry.press);
    const row: MenuItem = {
        id: entry.id,
        label,
        title: entry.title,
        warning: entry.attention !== null,
        turning: entry.turning === true,
        disabled: entry.disabled === true || entry.inert === true || entry.waiting === true
    };
    const glyph = rowGlyph(entry);
    if (glyph !== undefined) row.glyph = glyph;
    if (entry.list !== undefined) {
        row.items = under(entry.id, entry.list.items);
        if (entry.list.heading !== undefined) row.heading = entry.list.heading;
    } else if (entry.each !== undefined) {
        row.items = entry.each.map((button) => ({
            id: `${entry.id}:${button.key}`,
            label: button.label,
            title: button.title,
            warning: button.warning
        }));
    }
    return row;
}

/** Answer a pick of a group's menu: the act of the row's member, or the pick of its list. */
export function pickRow(entries: readonly StatusEntry[], id: string): void {
    const colon = id.indexOf(':');
    const member = colon === -1 ? id : id.slice(0, colon);
    const rest = colon === -1 ? null : id.slice(colon + 1);
    const entry = entries.find((one) => one.id === member);
    if (entry === undefined) return;
    if (rest === null) {
        entry.act?.();
        return;
    }
    if (entry.list !== undefined) entry.list.pick(rest);
    else entry.each?.find((button) => button.key === rest)?.act();
}
