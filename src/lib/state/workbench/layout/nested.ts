// Layer 2, client state. Pages shown inside other pages: whether one page draws another, putting a
// page leaf in a host's tree, taking one out again, clearing the leaves a page may not draw, and
// which of the places that show one page draws it. It lives beside the tree operations because the
// rules it enforces are about the pages and the floats together and not about one tree: a page
// never draws itself, directly or through another, and no window draws one page in two places at
// once. A page in a float is a page here as a listed one is, so a leaf may name it; a float that is
// no page holds leaves when a page that showed others joined it, and no leaf names it.

import {
    addedPane,
    emptyPane,
    hostsOf,
    isPage,
    pageLeaf,
    samePath,
    shownFloats,
    type Edge,
    type Float,
    type Host,
    type Layout,
    type Pages
} from './model.ts';
import { isFolded, leafAt, pageLeaves, removeNode, splitLeaf } from './tree.ts';
import { focusedPane, mapHosts, settleFocus } from './workbench.ts';

/**
 * Whether the tree of `id`, and the trees of the pages its leaves name, reach `wanted`: whether
 * drawing `id` draws `wanted` somewhere inside it. A page already walked is not walked twice, so a
 * list that already holds a loop is still answered.
 */
export function showsPage(held: readonly Host[], id: string, wanted: string): boolean {
    const seen = new Set<string>();
    const reaches = (at: string): boolean => {
        if (seen.has(at)) return false;
        seen.add(at);
        const page = held.find((one) => one.id === at);
        if (page === undefined) return false;
        return pageLeaves(page.workbench.root).some(
            (leaf) => leaf.page === wanted || reaches(leaf.page)
        );
    };
    return reaches(id);
}

/**
 * Whether drawing `nestedId` draws `hostId`. It is what says a page may not be shown inside
 * another: a page reached from itself would draw for ever.
 */
export function containsPage(held: readonly Host[], hostId: string, nestedId: string): boolean {
    return showsPage(held, nestedId, hostId);
}

/**
 * Whether `nestedId` may be shown inside `hostId`: both are in the page list, the two are not one
 * page, the nested page does not draw the host, and the host does not draw the nested page already.
 * The last of these is what keeps one page to one place in a host: a page drawn twice would be one
 * page whose two drawings each mount its views. A float takes no page, and a page in a float is not
 * put into another; what each draws is read through the floats, so a page cannot come to show a
 * page in a float that shows it.
 */
export function embeddable(held: Pages, hostId: string, nestedId: string): boolean {
    if (nestedId === hostId) return false;
    if (!held.pages.some((one) => one.id === nestedId)) return false;
    if (!held.pages.some((one) => one.id === hostId)) return false;
    const hosts = hostsOf(held);
    return !showsPage(hosts, nestedId, hostId) && !showsPage(hosts, hostId, nestedId);
}

/**
 * What a window draws at its top: the page on screen and then the floats it shows, in their order,
 * a float in a window of its own left out, since that window draws it. `own` is the float of a
 * window that draws one float alone, or null for a window of the pages.
 */
function drawnRoots(held: Pages, own: string | null): string[] {
    if (own !== null) return [own];
    const floats = shownFloats(held).filter((float) => float.place.kind !== 'window');
    return [held.current, ...floats.map((float) => float.id)];
}

/**
 * The page or float at the top of the window of `own` that is this host or draws it, as
 * `drawnPages` says; for a page no leaf draws now, folded away or behind a maximised pane, the
 * first one that holds it. A leaf naming a page that is itself at the top draws nothing, so what
 * that page shows is held by it and not by the page with the leaf.
 */
export function drawnRoot(held: Pages, own: string | null, id: string): string | undefined {
    const drawn = drawnPages(held, own).get(id);
    if (drawn !== undefined) return drawn.root;
    const roots = drawnRoots(held, own);
    return roots.find((root) => {
        const others = hostsOf(held).filter((host) => host.id === root || !roots.includes(host.id));
        return showsPage(others, root, id);
    });
}

/**
 * The float a host is or is drawn in, or undefined when the window of `own` draws the host on the
 * page on screen, or no float draws it. A float the window does not draw, hidden or in a window of
 * its own, still counts.
 */
export function floatAround(held: Pages, own: string | null, id: string): Float | undefined {
    const hosts = hostsOf(held);
    const root = drawnRoot(held, own, id);
    return held.floats.find((float) =>
        root === undefined ? float.id === id || showsPage(hosts, float.id, id) : float.id === root
    );
}

/**
 * The page leaves, outermost first, that lead from the page or float `from` to the page `to` it
 * draws: in each host on the way, the path of the leaf that holds the next page. Empty when `from`
 * is `to` or draws it nowhere.
 */
export function leavesTo(
    held: readonly Host[],
    from: string,
    to: string
): { page: string; path: number[] }[] {
    const seen = new Set<string>();
    const walk = (at: string): { page: string; path: number[] }[] | null => {
        if (seen.has(at)) return null;
        seen.add(at);
        const host = held.find((one) => one.id === at);
        if (host === undefined) return null;
        for (const leaf of pageLeaves(host.workbench.root)) {
            if (leaf.page === to) return [{ page: at, path: leaf.path }];
            const rest = walk(leaf.page);
            if (rest !== null) return [{ page: at, path: leaf.path }, ...rest];
        }
        return null;
    };
    return walk(from) ?? [];
}

/**
 * Whether `nestedId` may be shown at a pane of `hostId` in the window of `own` (`drawnRoots`). The
 * window is what the reader sees: a page already drawn anywhere in it, on the page on screen or in
 * a float, is not drawn a second time.
 */
export function showable(
    held: Pages,
    own: string | null,
    hostId: string,
    nestedId: string
): boolean {
    if (!embeddable(held, hostId, nestedId)) return false;
    const hosts = hostsOf(held);
    const shown = new Set(drawnRoots(held, own).flatMap((id) => [...drawnBy(hosts, id)]));
    return [...drawnBy(hosts, nestedId)].every((id) => !shown.has(id));
}

/**
 * Where a window draws a page: the page or float at its top whose drawing holds it (`root`), and
 * the host whose tree holds the leaf that draws it, null for a page that is itself at the top.
 */
export type DrawnAt = { root: string; host: string | null };

/** The pages a workbench's leaves draw now: none while a pane is maximised, none inside a fold. */
function drawnLeaves(host: Host): string[] {
    if (focusedPane(host.workbench) !== null) return [];
    const walk = (node: Layout): string[] => {
        if (node.kind === 'page') return [node.page];
        if (node.kind !== 'split') return [];
        return node.children.flatMap((child, at) => (isFolded(node, at) ? [] : walk(child)));
    };
    return walk(host.workbench.root);
}

/**
 * Where the window of `own` draws each page it draws, by the page's id: once each, though several
 * trees may show one page. A page at the window's top is drawn there; then the page on screen draws
 * what its leaves show, and then each float in turn what is left. A leaf whose page is drawn
 * somewhere else draws no tree, so what that tree shows is not drawn there either.
 */
export function drawnPages(held: Pages, own: string | null): Map<string, DrawnAt> {
    const hosts = new Map(hostsOf(held).map((host) => [host.id, host]));
    const roots = drawnRoots(held, own);
    const drawn = new Map<string, DrawnAt>(roots.map((id) => [id, { root: id, host: null }]));
    const walk = (at: string, root: string): void => {
        const host = hosts.get(at);
        if (host === undefined) return;
        for (const page of drawnLeaves(host)) {
            if (drawn.has(page)) continue;
            drawn.set(page, { root, host: at });
            walk(page, root);
        }
    };
    for (const id of roots) walk(id, id);
    return drawn;
}

/** The page with this id and every page drawing it draws, directly or through another. */
export function drawnBy(held: readonly Host[], id: string): Set<string> {
    const drawn = new Set<string>();
    const walk = (at: string): void => {
        if (drawn.has(at)) return;
        drawn.add(at);
        const page = held.find((one) => one.id === at);
        if (page === undefined) return;
        for (const leaf of pageLeaves(page.workbench.root)) walk(leaf.page);
    };
    walk(id);
    return drawn;
}

/** Why a leaf of a page's tree is one that page may not draw. */
export type Refusal = 'unknown' | 'loop' | 'twice';

/**
 * The leaves of a tree its page may not draw, in the order they are drawn: a leaf naming no page,
 * listed or in a float, a leaf that closes a loop, and the second leaf drawing a page that page
 * already draws. The first drawing of a page is the one kept, so a tree is judged by what it draws
 * twice and not by the leaf that drew it first.
 */
export function refusedLeaves(
    held: readonly Host[],
    hostId: string,
    root: Layout
): { path: number[]; page: string; why: Refusal }[] {
    const drawn = new Set<string>();
    const refused: { path: number[]; page: string; why: Refusal }[] = [];
    for (const leaf of pageLeaves(root)) {
        const why = refusalOf(held, hostId, leaf.page, drawn);
        if (why !== null) {
            refused.push({ path: leaf.path, page: leaf.page, why });
            continue;
        }
        for (const id of drawnBy(held, leaf.page)) drawn.add(id);
    }
    return refused;
}

/** Why one leaf is refused, or null when the page may be drawn there. */
function refusalOf(
    held: readonly Host[],
    hostId: string,
    nestedId: string,
    drawn: Set<string>
): Refusal | null {
    if (!held.some((one) => one.id === nestedId && isPage(one))) return 'unknown';
    if (nestedId === hostId || showsPage(held, nestedId, hostId)) return 'loop';
    // A page the host already draws, or one that draws such a page, would be drawn a second time.
    return [...drawnBy(held, nestedId)].some((id) => drawn.has(id)) ? 'twice' : null;
}

/**
 * A tree that is about to become part of `hostId` without the leaves that host may not draw beside
 * what it draws: the host itself, a page that shows the host, and a page the host shows already or
 * that shows one it does. `held` is the pages without the float the tree comes from.
 */
export function withoutRefused(held: Pages, hostId: string, root: Layout): Layout {
    const hosts = hostsOf(held);
    const drawn = drawnBy(hosts, hostId);
    const refused = pageLeaves(root).filter(
        ({ page }) => refusalOf(hosts, hostId, page, drawn) !== null
    );
    return refused.reduce((tree, { page }) => withoutPage(tree, page), root);
}

/**
 * Show `nestedId` beside the leaf at `path` of the host's tree, on `edge`. The pages are returned
 * unchanged when the drop would make a page show itself, which is how a refusal reads to a caller.
 */
export function embedPage(
    held: Pages,
    hostId: string,
    path: number[],
    edge: Edge,
    nestedId: string
): Pages {
    if (!embeddable(held, hostId, nestedId)) return held;
    const dir: 'row' | 'col' = edge === 'left' || edge === 'right' ? 'row' : 'col';
    const before = edge === 'left' || edge === 'top';
    return mapHosts(held, ({ id, workbench }) => {
        if (id !== hostId) return workbench;
        const root = splitLeaf(workbench.root, path, dir, pageLeaf(nestedId), before);
        return root === workbench.root ? workbench : settleFocus({ ...workbench, root });
    });
}

/**
 * The tree without the page leaf at `path`, its space going back to the neighbour it was split
 * from, exactly as a closed pane's does. A path naming anything else leaves the tree alone.
 */
export function unembedPage(layout: Layout, path: number[]): Layout {
    return leafAt(layout, path)?.kind === 'page' ? removeNode(layout, path) : layout;
}

/**
 * One tree with the leaves at these paths turned into empty added panes, and the rest of it as it
 * was. No arrangement holds a page leaf, so the pane that takes a leaf's place is one the page's
 * arrangement did not define.
 */
function withoutLeaves(node: Layout, path: number[], paths: number[][]): Layout {
    if (node.kind === 'page') {
        return paths.some((one) => samePath(one, path)) ? addedPane(emptyPane()) : node;
    }
    if (node.kind !== 'split') return node;
    const children = node.children.map((child, index) =>
        withoutLeaves(child, [...path, index], paths)
    );
    return children.every((child, index) => child === node.children[index])
        ? node
        : { ...node, children };
}

/**
 * Every page and float with the leaves naming `id` taken out, for a page that is going: the space
 * goes back to the neighbour, as taking a shown page out by its own control gives it back.
 */
export function clearPage(held: Pages, id: string): Pages {
    return mapHosts(held, ({ workbench }) => {
        const root = withoutPage(workbench.root, id);
        return root === workbench.root ? workbench : settleFocus({ ...workbench, root });
    });
}

/** One tree with every leaf naming a page removed, one at a time: each removal moves the rest. */
function withoutPage(root: Layout, id: string): Layout {
    let tree = root;
    for (;;) {
        const leaf = pageLeaves(tree).find((one) => one.page === id);
        if (leaf === undefined) return tree;
        const next = removeNode(tree, leaf.path);
        if (next === tree) return tree;
        tree = next;
    }
}

/**
 * Every page and float with the leaves it may not draw turned into an empty added pane, which a
 * float that is no page then goes without: a leaf naming no page, listed or in a float, a leaf that
 * would make a page draw itself, and a leaf drawing a page its own page already draws. It is what a
 * saved layout is read through, so an envelope written by another version renders rather than being
 * refused whole.
 *
 * The leaves are judged by the rule checkPages judges them by, and the clearing is repeated until
 * no leaf is refused, since taking one leaf out can change what another page draws; a settled
 * envelope is therefore one checkPages accepts. Two pages that draw each other lose both leaves,
 * since each is a loop while the other stands.
 */
export function settlePageLeaves(held: Pages): Pages {
    let pages = held;
    for (;;) {
        const hosts = hostsOf(pages);
        const next = mapHosts(pages, ({ id, workbench }) => {
            const paths = refusedLeaves(hosts, id, workbench.root).map((leaf) => leaf.path);
            if (paths.length === 0) return workbench;
            const root = withoutLeaves(workbench.root, [], paths);
            return settleFocus({ ...workbench, root });
        });
        if (next === pages) return pages;
        pages = next;
    }
}
