// Layer 2, client state. The pure operations between the page list and the floats: a page taken out
// of the list into a float, a float made a page of the list, and the whole layout of one float
// joining another, by a drop on it or by docking on an edge that has one. Each takes the pages and
// answers new pages, or the pages it was given when it names nothing to change. What a tab, a pane
// and a float's place do is ../pages.ts's.

import { item } from '../../../../../../data/helpers/guards.ts';
import { panes, tabsOf } from '../../../instance.ts';
import {
    hostsOf,
    isPage,
    pageInFloat,
    pageOfFloat,
    repane,
    samePath,
    type DockEdge,
    type Edge,
    type Float,
    type Layout,
    type Pages,
    type Workbench
} from '../../../model.ts';
import { clearPage, withoutRefused } from '../../../nested.ts';
import { expandTo, nodeAt, paneAt, rewrite, splitNode } from '../../../tree.ts';
import { floatWorkbench, focusedPane, restore } from '../../../workbench.ts';
import {
    asPageParts,
    centred,
    defaultBeside,
    dockFloat,
    dockedOn,
    kept,
    writeHost,
    type Builds
} from '../pages.ts';

/**
 * The pages with one page of the list put in a float, free and in the middle of the window: its
 * tree, its maximised pane, its tabs and everything that makes it that page go with it, and the
 * places that show it keep naming it. When it was on screen, `previous` is shown while the list
 * still has it, else the page's neighbour in the list; a list left with no page gets a default one,
 * named `label`, as closing the only page leaves one. A page in a float already, and an id naming
 * no page, change nothing.
 */
export function floatPage(
    held: Pages,
    id: string,
    previous: string | null,
    label: string,
    builds: Builds
): Pages {
    const at = held.pages.findIndex((page) => page.id === id);
    const page = item(held.pages, at);
    if (page === undefined) return held;
    const pages = held.pages.filter((one) => one !== page);
    const floats = [...held.floats, pageInFloat(page, centred(page.workbench.root))];
    if (pages.length === 0) return { ...held, ...defaultBeside(label, floats, builds) };
    const back = pages.find((one) => one.id === previous) ?? pages[Math.min(at, pages.length - 1)];
    return { ...held, pages, current: held.current === id ? back.id : held.current, floats };
}

/**
 * The pages with a float made the last page of the list and shown. A page in a float is that page
 * again; any other float becomes a page named `label`, with the float's id, so what the ui keeps of
 * the float is the page's. An id naming no float changes nothing.
 */
export function makePage(held: Pages, id: string, label: string): Pages {
    const float = held.floats.find((one) => one.id === id);
    if (float === undefined) return held;
    const page = pageOfFloat(float) ?? { id, label, workbench: float.workbench };
    return {
        ...held,
        pages: [...held.pages, page],
        current: page.id,
        floats: held.floats.filter((one) => one !== float)
    };
}

/** The part of a pane a float is let go on: an edge, or the middle, which takes its tabs. */
export type Side = Edge | 'middle';

/** The place a float joins: the page or float, the node of its tree, and the side of that node. */
export type Join = { into: string; path: number[]; side: Side };

/** The host's workbench with a tree's tabs put at the end of a pane, `shown` its active one. */
function withTabs(bench: Workbench, path: number[], tree: Layout, shown: string): Workbench {
    const focus = focusedPane(bench);
    const base = focus !== null && samePath(focus.path, path) ? bench : restore(bench);
    const root = rewrite(expandTo(base.root, path), path, (node) =>
        node.kind === 'pane' ? repane(node, [...node.tabs, ...tabsOf(tree).map(kept)], shown) : node
    );
    return root === null ? bench : { ...base, root };
}

/** The host's workbench with a tree put beside a node, on one of its edges. */
function withPart(bench: Workbench, path: number[], tree: Layout, edge: Edge): Workbench {
    const base = restore(bench);
    const dir: 'row' | 'col' = edge === 'left' || edge === 'right' ? 'row' : 'col';
    const before = edge === 'left' || edge === 'top';
    return { ...base, root: splitNode(expandTo(base.root, path), path, dir, tree, before) };
}

/**
 * The pages with the whole layout of a float joined to a page or another float: in the middle of a
 * pane its tabs are added to it in their order and `active`, the float's active tab, is shown; on
 * an edge its tree becomes a part on that side of the node, its splits and the tab each pane shows
 * kept. The float goes. A page in a float that joins so ends as a page, so every place that showed
 * it is cleared as for a closed page, and its panes with no tab stay behind. A float with no tab
 * joins nothing, and an id or a path naming nothing changes nothing.
 */
export function joinFloat(held: Pages, id: string, join: Join, active: string | null): Pages {
    const float = held.floats.find((one) => one.id === id);
    const host = hostsOf(held).find((one) => one.id === join.into);
    if (float === undefined || host === undefined || float.id === host.id) return held;
    const { path, side } = join;
    if (nodeAt(host.workbench.root, path) === null) return held;
    if (side === 'middle' && paneAt(host.workbench.root, path) === null) return held;
    const left: Pages = { ...held, floats: held.floats.filter((one) => one !== float) };
    const tree = withoutRefused(left, host.id, floatWorkbench(float.workbench).root);
    const tabs = tabsOf(tree);
    if (tabs.length === 0) return held;
    const shown =
        tabs.find((tab) => tab.id === active)?.id ?? panes(tree).at(0)?.pane.active ?? tabs[0].id;
    const part = isPage(host) ? asPageParts(tree) : tree;
    const next =
        side === 'middle'
            ? withTabs(host.workbench, path, tree, shown)
            : withPart(host.workbench, path, part, side);
    const joined = writeHost(left, host.id, next);
    return float.page === undefined ? joined : clearPage(joined, float.id);
}

/**
 * Where a float docked on an edge that has a float joins it: a layout of one pane in the middle of
 * the pane that float was left on (`pane`, its path), and a layout of several parts under it, or to
 * its right along the bottom edge, so no split is lost.
 */
function dockedJoin(float: Float, docked: Float, edge: DockEdge, pane: number[]): Join {
    const tree = floatWorkbench(float.workbench).root;
    if (tree.kind === 'pane') return { into: docked.id, path: pane, side: 'middle' };
    return { into: docked.id, path: [], side: edge === 'bottom' ? 'right' : 'bottom' };
}

/**
 * Whether docking a float on an edge changes anything (`dockOrJoin`): a float with a tab docks
 * there or joins the float docked there, and one with none, as a page that only shows other pages,
 * has nothing to join it with, so it docks only where no other float does, hidden or not.
 */
export function mayDock(floats: Float[], float: Float, edge: DockEdge): boolean {
    return (
        tabsOf(float.workbench.root).length > 0 || dockedOn(floats, edge, float.id) === undefined
    );
}

/**
 * The pages with a float docked on an edge: along it when no other float is docked there, else
 * joined to the one that is. `activeTab` answers the tab a float was left on, and `activePane` the
 * path of the pane.
 */
export function dockOrJoin(
    held: Pages,
    id: string,
    edge: DockEdge,
    activeTab: (float: Float) => string | null,
    activePane: (float: Float) => number[]
): Pages {
    const float = held.floats.find((one) => one.id === id);
    const docked = dockedOn(held.floats, edge, id);
    if (float === undefined || docked === undefined) return dockFloat(held, id, edge);
    return joinFloat(
        held,
        id,
        dockedJoin(float, docked, edge, activePane(docked)),
        activeTab(float)
    );
}
