// Layer 3, primitive partial of ToolButton.svelte. The classes a tool button's box carries, read
// from its props: `tool`, one per variant and one per flag that changes a variant's look, which the
// rules of ToolButton.svelte draw the box by. It is kept apart from the component, which holds the
// button's markup, its behaviour and those rules, since which classes a set of props gives changes
// apart from how each class is drawn.

import type { ToolButtonProps } from './tool-button';

/**
 * The classes of a button with the props `props`, `iconOnly` whether it draws its glyph or picture
 * alone (a compact or bare button with one), which takes the compact box.
 */
export function toolClasses(props: ToolButtonProps, iconOnly: boolean): Record<string, boolean> {
    return {
        tool: true,
        active: props.active === true,
        compact: iconOnly,
        small: props.small === true,
        'rail-control': props.rail === true,
        bare: props.bare === true,
        status: props.status === true,
        warning: props.warning === true,
        'fill-warning': props.fill === 'warning',
        'fill-error': props.fill === 'error',
        cell: props.cell === true,
        plain: props.plain === true,
        primary: props.primary === true,
        wide: props.wide === true,
        joined: props.joined === true,
        cut: props.cut === true,
        inert: props.inert === true,
        waiting: props.waiting === true
    };
}
