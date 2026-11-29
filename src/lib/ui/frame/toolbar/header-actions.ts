// Layer 3, primitive. Which actions of a title menu a pane's header holds, by the rule of
// ui/frame/Pane.svelte that a header holds icon actions only: a button of the bar with an icon, a
// glyph or a picture, is a header action, and one with neither is a button of its words in the
// pane's bar. ui/tabs/ActionStrip.svelte draws each part by it, and a view that splits a title menu
// between its header and its bar reads it to know whether it has a bar to draw.

/**
 * An action of a title menu as the rule reads it: whether it is a button of the bar, and its icon.
 */
type Placed = { bar: boolean; glyph?: string; picture?: string };

/** Whether the action is drawn as its words, having no glyph and no picture. */
export function worded(action: Placed): boolean {
    return action.glyph === undefined && action.picture === undefined;
}

/** The buttons of the bar that have no icon, the part of a title menu a pane's bar draws. */
export function wordActions<T extends Placed>(actions: readonly T[]): T[] {
    return actions.filter((one) => one.bar && worded(one));
}
