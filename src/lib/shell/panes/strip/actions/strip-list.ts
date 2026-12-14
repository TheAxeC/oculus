// Layer 3, shell. The list of a pane strip's one `...`, built when it opens from the view's part
// as the strip's host reads it (ui/frame/toolbar/fold.svelte.ts) and the pane's own items, apart
// from the component so it is read without a DOM.
//
// The list is, in order: the view's controls the line has no room for, in the order they stand on
// it, a run of buttons as one group of items and a menu as a group under its label, its own headed
// groups following; then the view's own `...` menu, as its groups under their headings; then the
// pane's items, after a rule. A part with nothing in it makes no group. With the pane's items
// alone, the list is the flat list the pane menu draws.
//
// Two groups may hold choices of the same id (Push of the Repositories menu's Remote and Tags), so
// each group has an id of its own, made from its part and its place, and a pick is routed by the
// group it came from to the control or the menu that gave it, the menu told its own group's id. A
// pick of the view's part runs only while the toolbar it was read from is drawn; a pick of the
// pane's part reaches `onpick` with the pane's own id.

import type { FoldMenu, FoldPress, FoldRead } from '$lib/ui/frame/toolbar/fold.svelte';
import type { MenuGroup, MenuItem } from '$lib/ui/menu/menu-items';

/** The list as the strip's Menu draws it, and where a pick goes. */
export type StripList = {
    /** The pane's items, while they are the whole list. */
    items: MenuItem[];
    /** The headed groups, while the view's part holds anything. */
    groups?: MenuGroup[];
    pick: (id: string, event: MouseEvent, group?: string) => void;
};

/** Where a pick of one group goes: its item's id and the pick's event. */
type Route = (id: string, event: MouseEvent) => void;

/** The id of the group of the pane's items. */
const PANE = 'pane';

/** A button with no room as an item: its words, its icon, its state and its mark, by its place. */
function pressItem(form: FoldPress, at: number): MenuItem {
    return {
        id: String(at),
        label: form.label,
        title: form.title,
        glyph: form.glyph,
        picture: form.picture,
        checked: form.checked,
        mark: form.mark,
        active: form.active,
        disabled: form.disabled,
        turning: form.turning
    };
}

/** A menu's choices, each disabled while the menu's opener waits. */
function choices(menu: FoldMenu<MenuItem>, items: MenuItem[]): MenuItem[] {
    return menu.disabled ? items.map((item) => ({ ...item, disabled: true })) : items;
}

/** The groups and the routes of a list being built. */
class Building {
    readonly groups: MenuGroup[] = [];
    readonly routes = new Map<string, Route>();

    /** A group whose id is made from its part and the place it takes in the list. */
    add(part: string, heading: string, items: MenuItem[], route: Route): void {
        const id = `${part}:${String(this.groups.length)}`;
        this.groups.push({ id, heading, items });
        this.routes.set(id, route);
    }

    /** A run of buttons as one group with no heading. */
    presses(run: FoldPress[]): void {
        if (run.length === 0) return;
        this.add('fold', '', run.map(pressItem), (id, event) => {
            run[Number(id)]?.press(event);
        });
    }

    /**
     * A menu as groups of the list: under `heading` a flat menu as one group, and a grouped menu
     * as a heading of its own followed by its groups under theirs; a group with no choice is left
     * out, and so is a menu with none.
     */
    menu(part: string, heading: string, menu: FoldMenu<MenuItem>): void {
        if (menu.groups === undefined) {
            if (menu.items.length === 0) return;
            this.add(part, heading, choices(menu, menu.items), (id, event) => {
                menu.pick(id, event);
            });
            return;
        }
        const kept = menu.groups.filter((group) => group.items.length > 0);
        if (kept.length === 0) return;
        if (heading !== '') this.add(part, heading, [], () => undefined);
        for (const group of kept) {
            this.add(part, group.heading, choices(menu, group.items), (id, event) => {
                menu.pick(id, event, group.id);
            });
        }
    }
}

/**
 * The list of the strip's `...` from the view's part read when it opens and the pane's items,
 * whose picks reach `onpick`.
 */
export function stripList(
    view: FoldRead<MenuItem>,
    pane: MenuItem[],
    onpick: (id: string) => void
): StripList {
    const built = new Building();
    let run: FoldPress[] = [];
    for (const form of view.folded) {
        if (form.kind === 'press') {
            run.push(form);
            continue;
        }
        built.presses(run);
        run = [];
        built.menu('menu', form.label, form);
    }
    built.presses(run);
    for (const menu of view.own) built.menu('view', '', menu);
    if (built.groups.length === 0) return { items: pane, pick: (id) => onpick(id) };
    if (pane.length > 0) {
        built.groups.push({ id: PANE, heading: '', items: pane });
    }
    return {
        items: [],
        groups: built.groups,
        pick: (id, event, group) => {
            if (group === PANE) onpick(id);
            else if (group !== undefined && view.live()) built.routes.get(group)?.(id, event);
        }
    };
}
