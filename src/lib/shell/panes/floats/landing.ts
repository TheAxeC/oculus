// Layer 3, shell. Where a free float being dragged would land, read from the page: on a pane of a
// docked float under the pointer, or docked along an edge of the area. The dragged float lies under
// the pointer, so a pane is found by its rectangle and not by what the pointer is over. The float
// layer draws the answer while the drag runs and carries it out when the float is let go.

import { edgeAt, type Rect } from '$lib/state/workbench/drag.svelte';
import type { DockEdge, Side } from '$lib/state/workbench/layout';
import { snapEdge } from './float-geometry';

/** A point in the viewport. */
type Point = { x: number; y: number };

/** A docked float the window draws: its element and the edge it is docked on. */
export type DrawnDock = { element: Element; edge: DockEdge };

/**
 * Where a float lands: at a side of a pane, named by its page or float and its path, with the
 * rectangle of that pane's body; or docked on an edge.
 */
export type Landing =
    | { kind: 'pane'; into: string; path: number[]; side: Side; body: Rect }
    | { kind: 'dock'; edge: DockEdge };

function holds(rect: DOMRect, { x, y }: Point): boolean {
    return x >= rect.left && x < rect.right && y >= rect.top && y < rect.bottom;
}

/** The pane at the point in a docked float: over its tab strip the middle, as a dropped tab is. */
function paneLanding(dock: Element, point: Point): Landing | null {
    for (const pane of dock.querySelectorAll<HTMLElement>('[data-pane]')) {
        const { panePage, panePath } = pane.dataset;
        if (panePage === undefined || !holds(pane.getBoundingClientRect(), point)) continue;
        const body = (pane.querySelector('[data-pane-body]') ?? pane).getBoundingClientRect();
        return {
            kind: 'pane',
            into: panePage,
            path: (panePath ?? '') === '' ? [] : (panePath ?? '').split('.').map(Number),
            side: holds(body, point) ? (edgeAt(body, point) ?? 'middle') : 'middle',
            body
        };
    }
    return null;
}

/**
 * Where a float let go at `point` lands, or null where it stays free. A docked float under the
 * pointer decides before the edges of the area do; where the pointer is over none of its panes, as
 * over its sash, the float is docked on that float's edge.
 */
export function landingAt(
    point: Point,
    docks: readonly DrawnDock[],
    area: HTMLElement | undefined
): Landing | null {
    const under = docks.find((one) => holds(one.element.getBoundingClientRect(), point));
    if (under !== undefined) {
        return paneLanding(under.element, point) ?? { kind: 'dock', edge: under.edge };
    }
    if (area === undefined) return null;
    const { left, right, bottom } = area.getBoundingClientRect();
    const edge = snapEdge(point, { left, right, bottom });
    return edge === null ? null : { kind: 'dock', edge };
}
