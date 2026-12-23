// Layer 2, client state. Workbench and focus operations live here because they change the active
// arrangement rather than its saved representation, with the one write of a workbench into a float,
// which is where a float that is no page differs from a page.

import { findInstance, panes, tabsOf } from './instance.ts';
import {
    floatHost,
    samePath,
    type Edge,
    type Float,
    type Focus,
    type Host,
    type Instance,
    type Layout,
    type Pages,
    type Workbench
} from './model.ts';
import {
    closeInstance,
    leafAt,
    paneAt,
    removeNode,
    renameInstance,
    splitPane,
    type KeepRule
} from './tree.ts';

// ---------------------------------------------------------------------------------------------
// Operations on the whole workbench
//
// A page is one tree, so everything below the focus is a tree operation on `root`. What is left
// here takes the arrangement because it reads or writes the maximised pane beside the tree. Each of
// them returns its argument unchanged when it names no pane or no instance, which is the same rule
// the one-tree operations follow for a stale path.

/** The maximised pane, or null when none is or the one that was is gone. */
export function focusedPane(workbench: Workbench): Focus | null {
    const focus = workbench.focus;
    if (focus === undefined) return null;
    return paneAt(workbench.root, focus.path) === null ? null : focus;
}

/** Whether a path of a tree lies inside the maximised pane, or nothing is maximised. */
export function shownAt(focus: Focus | null, path: number[]): boolean {
    return focus === null || path.every((step, index) => focus.path[index] === step);
}

/**
 * The arrangement without a focus that names no pane. Every operation that can remove a pane ends
 * here, so a maximised pane that was closed or collapsed leaves the workbench shown whole rather
 * than showing nothing.
 */
export function settleFocus(workbench: Workbench): Workbench {
    if (workbench.focus === undefined) return workbench;
    if (focusedPane(workbench) !== null) return workbench;
    return restore(workbench);
}

/**
 * Split the pane at `path` and put an instance alone in the new pane, taking it out of the pane
 * that holds it. A drop on the left or the right edge makes a row and one on the top or the bottom
 * edge a column, with the new pane before the split one for `left` and `top`.
 *
 * The split has to happen first: removing the instance can empty its pane and collapse a split,
 * which would leave `path` naming another node. The new pane therefore holds the instance under a
 * temporary id until the original is gone, so the tree never holds the id twice. The new pane is an
 * added pane. The pane the instance leaves stays, empty, beside it when the rule keeps it, and goes
 * when it is an added pane too.
 */
export function splitWith(
    workbench: Workbench,
    id: string,
    path: number[],
    edge: Edge,
    keep?: KeepRule
): Workbench {
    const found = findInstance(workbench.root, id);
    if (found === null) return workbench;
    // A page leaf takes a neighbour as a pane does, so a drop on its edge lands beside it.
    if (leafAt(workbench.root, path) === null) return workbench;
    const dir: 'row' | 'col' = edge === 'left' || edge === 'right' ? 'row' : 'col';
    const before = edge === 'left' || edge === 'top';

    const holder = paneAt(workbench.root, found.path);
    const alone = holder !== null && holder.tabs.length === 1;
    // Splitting a pane away from its own only tab would put the pane back where it already is.
    if (alone && samePath(found.path, path)) return workbench;

    const temporary: Instance = { ...found.instance, id: `${id}#moving` };
    let tree = splitPane(workbench.root, path, dir, temporary, before);
    tree = closeInstance(tree, id, keep);
    tree = renameInstance(tree, temporary.id, id);
    return settleFocus({ ...workbench, root: tree });
}

/** Show one pane alone. A path naming no pane leaves the arrangement as it was. */
export function maximise(workbench: Workbench, path: number[]): Workbench {
    if (paneAt(workbench.root, path) === null) return workbench;
    return { ...workbench, focus: { path: [...path] } };
}

/** Show every pane again. */
export function restore(workbench: Workbench): Workbench {
    if (workbench.focus === undefined) return workbench;
    return { root: workbench.root };
}

// ---------------------------------------------------------------------------------------------
// The workbench of a float
//
// A page keeps the panes its arrangement defined when their last tab goes, and marks the others. A
// float that is no page has no arrangement behind it, so each of its panes goes with its last tab,
// a locked one apart, and carries neither mark. Every write of a workbench into a float ends here,
// so no operation has to know which kind of float it changed.

/** The tree without the panes that hold no tab, a locked one kept; the last node stays. */
function withoutEmpty(root: Layout): Layout {
    const empty = panes(root).find(({ pane }) => pane.tabs.length === 0 && pane.locked !== true);
    if (empty === undefined || empty.path.length === 0) return root;
    return withoutEmpty(removeNode(root, empty.path));
}

/** The tree with the marks of a page's panes taken off, or the tree given when it has none. */
function unmarked(node: Layout): Layout {
    if (node.kind === 'page') return node;
    if (node.kind === 'pane') {
        if (node.added === undefined && node.documents === undefined) return node;
        const pane = { ...node };
        delete pane.added;
        delete pane.documents;
        return pane;
    }
    const children = node.children.map(unmarked);
    return children.every((child, at) => child === node.children[at])
        ? node
        : { ...node, children };
}

/**
 * A workbench as a float that is no page holds it: no pane with no tab but a locked one, and no
 * mark of a page's panes. The maximised pane is found again by the tab it shows, since a pane that
 * goes moves the paths of the others.
 */
export function floatWorkbench(workbench: Workbench): Workbench {
    const full = withoutEmpty(workbench.root);
    const root = unmarked(full);
    if (root === workbench.root) return workbench;
    if (full === workbench.root) return { ...workbench, root };
    const focus = focusedPane(workbench);
    const shown = focus === null ? '' : (paneAt(workbench.root, focus.path)?.active ?? '');
    const at = shown === '' ? null : findInstance(root, shown);
    return at === null ? { root } : { root, focus: { path: at.path } };
}

/**
 * A float with another workbench, or null when the float goes: a page in a float keeps its panes by
 * the page's rule and stays with no tab at all, and any other float goes with its last tab.
 */
export function floatWith(float: Float, workbench: Workbench): Float | null {
    if (float.page !== undefined) return { ...float, workbench };
    const held = floatWorkbench(workbench);
    return tabsOf(held.root).length === 0 ? null : { ...float, workbench: held };
}

/**
 * The pages with `edit` run on the workbench of every page and float; the pages given when it
 * answered each as it was. A float left with nothing goes (`floatWith`).
 */
export function mapHosts(held: Pages, edit: (host: Host) => Workbench): Pages {
    const pages = held.pages.map((page) => {
        const workbench = edit(page);
        return workbench === page.workbench ? page : { ...page, workbench };
    });
    const floats = held.floats.flatMap((float) => {
        const workbench = edit(floatHost(float));
        return workbench === float.workbench ? float : (floatWith(float, workbench) ?? []);
    });
    const same =
        floats.length === held.floats.length &&
        floats.every((float, at) => float === held.floats[at]) &&
        pages.every((page, at) => page === held.pages[at]);
    return same ? held : { ...held, pages, floats };
}
