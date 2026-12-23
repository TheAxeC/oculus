// Layer 2, client state. The pure operations over floats: a pane or a tab put over the page, a
// docked float freed, a float put back into a page, moved and resized, and the shipped floats made
// where a workspace has no saved layout and at a reset. Each takes the pages and answers new pages,
// or the pages it was given when it names nothing to change. A page put in a float and made a page
// again, and a float joining another, are floated/floated.ts's.
//
// The operations over a unique view (a registration marked `unique`) live here too, since they read
// and change the pages and floats together: where one is held, what a page or float made from the
// config takes of it, and what the default page leaves out of it.

import { docRecord, findInstance, findView, panes, tabsOf, viewIds } from '../../instance.ts';
import {
    addedPane,
    clamp,
    defaultPages,
    everyPage,
    hostsOf,
    isPage,
    mapPages,
    repane,
    type DockEdge,
    type Float,
    type FloatPlace,
    type Host,
    type Instance,
    type Layout,
    type Page,
    type Pages,
    type ViewId,
    type Workbench
} from '../../model.ts';
import { clearPage, withoutRefused } from '../../nested.ts';
import {
    closeInstance,
    closePane,
    leafAt,
    removeTab,
    renameInstance,
    restate,
    splitLeaf,
    type KeepRule
} from '../../tree.ts';
import { floatWith, floatWorkbench, mapHosts, restore, settleFocus } from '../../workbench.ts';
import { putBack, standing } from './return-place.ts';

/** The smallest width or height of a free float and of a dock, in fractions of the window. */
export const FLOAT_MIN = 0.1;

/** The largest size a dock takes of the window. */
export const DOCK_MAX = 0.6;

/** The least width and height of a float's window, in screen points. */
const WINDOW_MIN = 200;

/**
 * The width and height each part of a float that was just made starts at, which is the whole of a
 * float of one pane, and the size of a dock that was just made.
 */
export const START_W = 0.3;
export const START_H = 0.4;
export const START_DOCK = 0.3;

const EPS = 1e-9;

/**
 * The pages with the page a rail button adopts carrying the button's key, and that page's id: a
 * page, listed or in a float, no button has taken yet (no `rail` key) that is not a workbench (no
 * `folder`) and whose words are the button's label. Null when no page qualifies.
 */
export function adoptedPage(
    held: Pages,
    key: string,
    label: string
): { pages: Pages; id: string } | null {
    const named = everyPage(held).find(
        (page) => page.rail === undefined && page.folder === undefined && page.label === label
    );
    if (named === undefined) return null;
    const pages = mapPages(held, (page) => (page.id === named.id ? { ...page, rail: key } : page));
    return { pages, id: named.id };
}

/** A float before it has an id: the workbench it holds and where it is drawn. */
export type FloatSpec = { workbench: Workbench; place: FloatPlace };

/** Whether a number can be a fraction: finite, which is what every comparison below assumes. */
function finite(...values: number[]): boolean {
    return values.every((value) => Number.isFinite(value));
}

/**
 * Whether a place adds up: a free float inside the window with at least the least width and
 * height, a dock between the least and the most size, a window of finite numbers at least
 * WINDOW_MIN wide and high.
 */
export function placeFits(place: FloatPlace): boolean {
    if (place.kind === 'dock') {
        return finite(place.size) && place.size >= FLOAT_MIN - EPS && place.size <= DOCK_MAX + EPS;
    }
    const { x, y, w, h } = place;
    if (place.kind === 'window') return finite(x, y, w, h) && w >= WINDOW_MIN && h >= WINDOW_MIN;
    if (!finite(x, y, w, h)) return false;
    return (
        x >= -EPS &&
        y >= -EPS &&
        w >= FLOAT_MIN - EPS &&
        h >= FLOAT_MIN - EPS &&
        x + w <= 1 + EPS &&
        y + h <= 1 + EPS
    );
}

/** How many panes a layout draws at most along one direction: beside or under one another. */
function panesAlong(tree: Layout, dir: 'row' | 'col'): number {
    if (tree.kind !== 'split') return 1;
    const parts = tree.children.map((child) => panesAlong(child, dir));
    return tree.dir === dir ? parts.reduce((all, part) => all + part, 0) : Math.max(...parts);
}

/**
 * The place a float of this layout starts at: the middle of the window, as many times the size of
 * a float of one pane as it has panes beside and under one another, and the whole window at most.
 */
export function centred(tree: Layout): FloatPlace {
    const w = Math.min(1, START_W * panesAlong(tree, 'row'));
    const h = Math.min(1, START_H * panesAlong(tree, 'col'));
    return { kind: 'free', x: (1 - w) / 2, y: (1 - h) / 2, w, h };
}

/** A tab as a float holds it: a tab put in a float is one the reader keeps, pin included. */
export function kept(tab: Instance): Instance {
    if (tab.pinned === true) return { id: tab.id, view: tab.view, state: tab.state, pinned: true };
    return { id: tab.id, view: tab.view, state: tab.state };
}

/** The float docked on an edge, other than `except`. */
export function dockedOn(floats: Float[], edge: DockEdge, except?: string): Float | undefined {
    return floats.find(
        (one) => one.id !== except && one.place.kind === 'dock' && one.place.edge === edge
    );
}

function withFloats(held: Pages, floats: Float[]): Pages {
    return { ...held, floats };
}

/** The pages with one float replaced by another. */
function replacing(held: Pages, id: string, next: Float): Pages {
    return withFloats(
        held,
        held.floats.map((one) => (one.id === id ? next : one))
    );
}

/**
 * The floats a list of specs makes: each with an id of its own and a fresh id for each tab, so two
 * makings share none. Of two floats docked on one edge only the first is made. `settle` is handed
 * each tree made and answers the tree to keep (`Claims.settle`, which takes a unique view from
 * where it is held); a part left with no tab goes and the others fill the float, and a float left
 * with no tab is not made.
 */
function floatsFrom(specs: FloatSpec[], settle: (root: Layout) => Layout): Float[] {
    const made: Float[] = [];
    for (const { workbench, place } of specs) {
        if (place.kind === 'dock' && dockedOn(made, place.edge) !== undefined) continue;
        const root = tabsOf(workbench.root).reduce(
            (tree, tab) => renameInstance(tree, tab.id, crypto.randomUUID()),
            workbench.root
        );
        const id = crypto.randomUUID();
        const float = floatWith({ id, workbench: { root }, place }, { root: settle(root) });
        if (float !== null) made.push(float);
    }
    return made;
}

/** Whether a view is held once, which the registry answers and the client hands the layout. */
export type UniqueRule = (view: ViewId) => boolean;

/**
 * What a build of a page or float knows of views: which are held once, and how a pane that loses
 * its last tab to a build is left (`KeepRule`).
 */
export type Builds = { unique: UniqueRule; keep?: KeepRule };

/**
 * The first of these hosts carrying an instance of a view, with that instance; null when none does.
 * An omitted identity matches whatever state the instance names, a string only the instance of that
 * record.
 */
export function heldView(
    hosts: readonly Host[],
    view: ViewId,
    id?: string
): { host: Host; instance: Instance } | null {
    for (const host of hosts) {
        const instance = findView(host.workbench.root, view, id);
        if (instance !== null) return { host, instance };
    }
    return null;
}

/**
 * What the pages and floats made from the config take of the pages and floats already held. A
 * tree made from an arrangement holds every view the arrangement names, so each unique view in it
 * is settled: the instance a page or float holds is moved into the place the arrangement gives it,
 * with its id and its state, and taken out of where it was; a unique view the arrangement names a
 * second time, or an earlier tree settled by the same claims already took, is left out of the tree.
 */
type Claims = {
    /** The tree with each unique view it names settled. */
    settle: (root: Layout) => Layout;
    /** The pages and floats with every instance the settled trees took out of them. */
    rest: () => Pages;
};

/**
 * Claims over `held`, in the order the trees are settled: the first tree to name a unique view
 * keeps it. The hosts in `apart` are not looked in, since the trees being made replace them. A
 * unique view held by a host in `fixed` stays there: the tree that names it is made without it.
 */
function createClaims(
    held: Pages,
    builds: Builds,
    apart: ReadonlySet<string> = new Set(),
    fixed: ReadonlySet<string> = new Set()
): Claims {
    let rest = held;
    const placed = new Set<ViewId>();

    function settle(root: Layout): Layout {
        let tree = root;
        for (const tab of tabsOf(root)) {
            if (!builds.unique(tab.view)) continue;
            if (placed.has(tab.view)) {
                tree = closeInstance(tree, tab.id, builds.keep);
                continue;
            }
            placed.add(tab.view);
            const hosts = hostsOf(rest).filter((host) => !apart.has(host.id));
            const found = heldView(hosts, tab.view);
            if (found === null) continue;
            if (fixed.has(found.host.id)) {
                tree = closeInstance(tree, tab.id, builds.keep);
                continue;
            }
            const { id, state } = found.instance;
            rest = dropInstance(rest, id, builds.keep);
            tree = restate(renameInstance(tree, tab.id, id), id, state);
        }
        return tree;
    }

    return { settle, rest: () => rest };
}

/**
 * A page made from the default, without the unique views the pages and floats `held` hold: the
 * default page takes nothing from where a view is held and leaves its own copy out, its pane
 * empty as `builds.keep` leaves it.
 */
export function withoutHeld(held: Pages, page: Page, builds: Builds): Page {
    let root = page.workbench.root;
    for (const tab of tabsOf(root)) {
        if (builds.unique(tab.view) && heldView(hostsOf(held), tab.view) !== null) {
            root = closeInstance(root, tab.id, builds.keep);
        }
    }
    return { ...page, workbench: { root } };
}

/** One default page beside these floats, the unique views the floats hold left out of it. */
export function defaultBeside(label: string, floats: Float[], builds: Builds): Pages {
    const made = defaultPages(label);
    const bare: Pages = { ...made, pages: [], floats };
    return { ...made, pages: made.pages.map((page) => withoutHeld(bare, page, builds)), floats };
}

/**
 * The pages with a page made from an arrangement put last and shown, and the unique views it
 * names taken from the pages and floats that hold them.
 */
export function withPage(held: Pages, page: Page, builds: Builds): Pages {
    const claims = createClaims(held, builds);
    const made = { ...page, workbench: { root: claims.settle(page.workbench.root) } };
    const rest = claims.rest();
    return { ...rest, pages: [...rest.pages, made], current: made.id };
}

/**
 * The pages of a browser with no saved layout started on a page made from an arrangement, which
 * replaces the default page, and the shipped floats made after it.
 */
export function startedOn(held: Pages, page: Page, shipped: FloatSpec[], builds: Builds): Pages {
    const claims = createClaims(held, builds, new Set(held.pages.map((one) => one.id)));
    const made = { ...page, workbench: { root: claims.settle(page.workbench.root) } };
    return { pages: [made], current: made.id, floats: floatsFrom(shipped, claims.settle) };
}

/**
 * The pages with the default page kept beside the shipped floats, which take the unique views they
 * name out of it.
 */
export function keptDefault(held: Pages, shipped: FloatSpec[], builds: Builds): Pages {
    const claims = createClaims(held, builds);
    const floats = floatsFrom(shipped, claims.settle);
    return { ...claims.rest(), floats };
}

/**
 * A rail page made again: its words and workbench replaced, its id and rail key kept, and the
 * documents its new tabs hold, the hub's by path and Oculus's own by id, and their views recorded
 * as the ones it has been given.
 */
function remade(page: Page, label: string, workbench: Workbench): Page {
    const made: Page = { ...page, label, workbench };
    if (page.rail !== undefined) {
        made.docs = docRecord(workbench.root);
        made.views = viewIds(workbench.root);
    }
    return made;
}

/**
 * The pages with the page `id`, listed or in a float, made again where it is from a workbench under
 * a label, taking the unique views the workbench names from the other pages and the floats.
 */
export function rebuiltPage(
    held: Pages,
    id: string,
    label: string,
    workbench: Workbench,
    builds: Builds
): Pages {
    const claims = createClaims(held, builds, new Set([id]));
    const root = claims.settle(workbench.root);
    return mapPages(claims.rest(), (page) =>
        page.id === id ? remade(page, label, { root }) : page
    );
}

/**
 * The pages with every page in a float put back at the end of the page list as it is, in the order
 * of the floats, and only the floats that are no page left. The page on screen stays.
 */
function withFloatedListed(held: Pages): Pages {
    if (held.floats.every((float) => float.page === undefined)) return held;
    const floats = held.floats.filter((float) => float.page === undefined);
    return { ...held, pages: everyPage(held), floats };
}

/** A page of a rail button as a reset makes it again: its words and its arrangement. */
export type Arranged = { label: string; workbench: Workbench };

/**
 * The pages and floats of a reset of every rail page: the pages of `plan.rebuilt` made again from
 * their arrangements (`arranged`, by page id), the pages of `plan.removed` gone, the floats held
 * replaced by the shipped ones, and one default page when no page is left (`label` names it). A
 * page in a float is a page of the list again first, so the reset does to it what it does to a
 * listed one. The pages are made first, then the floats, from the pages that are kept: a unique
 * view an arrangement or a float names is moved in from a kept page, and the first place to name it
 * keeps it, except a view held by a workbench (a page with a `folder`) or by a page of the reader's
 * own that was in a float, which stays there and is left out of what is made. The page on screen
 * moves to the first page left when it was removed. The layouts kept of closed folder pages are
 * kept as they are.
 */
export function resetAll(
    given: Pages,
    plan: { rebuilt: readonly Page[]; removed: readonly Page[] },
    arranged: ReadonlyMap<string, Arranged>,
    shipped: FloatSpec[],
    label: string,
    builds: Builds
): Pages {
    const held = withFloatedListed(given);
    const gone = new Set(plan.removed.map((page) => page.id));
    const replaced = [...plan.rebuilt, ...plan.removed, ...held.floats];
    const listed = new Set(given.pages.map((page) => page.id));
    const whole = held.pages.filter((page) => page.folder !== undefined || !listed.has(page.id));
    const claims = createClaims(
        held,
        builds,
        new Set(replaced.map((one) => one.id)),
        new Set(whole.map((page) => page.id))
    );
    const made = new Map<string, Page>();
    for (const page of plan.rebuilt) {
        const source = arranged.get(page.id);
        if (source === undefined) continue;
        const workbench = { root: claims.settle(source.workbench.root) };
        made.set(page.id, remade(page, source.label, workbench));
    }
    const floats = floatsFrom(shipped, claims.settle);
    const pages = claims.rest().pages.flatMap((page): Page[] => {
        return gone.has(page.id) ? [] : [made.get(page.id) ?? page];
    });
    let next: Pages =
        pages.length === 0
            ? defaultBeside(label, floats, builds)
            : { pages, current: gone.has(held.current) ? pages[0].id : held.current, floats };
    for (const id of gone) next = clearPage(next, id);
    return held.kept === undefined ? next : { ...next, kept: held.kept };
}

/**
 * The pages with an arrangement written to a page or a float. A page in a float is kept as a page
 * is; any other float goes without the panes that hold no tab, and goes itself with its last tab
 * (`floatWith`). An id naming neither changes nothing.
 */
export function writeHost(held: Pages, id: string, workbench: Workbench): Pages {
    return mapHosts(held, (host) => (host.id === id ? workbench : host.workbench));
}

/**
 * The pages with one instance gone from wherever it is held: the pane of a page, listed or in a
 * float, cleaned as the rule leaves it, and the pane of any other float gone with its last tab.
 */
export function dropInstance(held: Pages, id: string, keep?: KeepRule): Pages {
    return mapHosts(held, (host) => {
        const { workbench } = host;
        const found = findInstance(workbench.root, id);
        if (found === null) return workbench;
        const rule = isPage(host) ? keep : undefined;
        const root = removeTab(workbench.root, found.path, found.index, rule);
        return settleFocus({ ...workbench, root });
    });
}

/**
 * The pane at `path` of a listed page taken out of its tree and put over every page as a free
 * float, in the middle of the window, or at `place`. A page's only pane is left empty. The float
 * carries where the pane stood (`standing`), so Return to Page puts it back there. A pane of a
 * float is not taken out of it, and a page or path naming no pane holding a tab changes nothing.
 */
export function floatPane(held: Pages, page: string, path: number[], place?: FloatPlace): Pages {
    const host = held.pages.find((one) => one.id === page);
    if (host === undefined) return held;
    const found = leafAt(host.workbench.root, path);
    if (found?.kind !== 'pane' || found.tabs.length === 0) return held;
    const root = closePane(host.workbench.root, path);
    const from = standing(host.workbench.root, root, page, path, found);
    // The float's pane goes without the marks of a page's; `from` keeps the one of an added pane.
    const workbench = floatWorkbench({ root: repane(found, found.tabs.map(kept), found.active) });
    const at = place ?? centred(workbench.root);
    const float: Float = { id: crypto.randomUUID(), workbench, place: at, from };
    const left = writeHost(held, page, settleFocus({ ...host.workbench, root }));
    return withFloats(left, [...left.floats, float]);
}

/**
 * One tab taken out of the pane that holds it, on a page or in a float, and put over every page as
 * a free float whose top left corner is the point, in fractions of the window. The pane it left is
 * cleaned as a move cleans it, a float left with nothing is removed, and a tab nothing holds
 * changes nothing. A `placed` place replaces the free one the point makes.
 */
export function floatTab(
    held: Pages,
    id: string,
    at: { x: number; y: number },
    keep?: KeepRule,
    placed?: FloatPlace
): Pages {
    const instance = instanceIn(held, id);
    if (instance === null) return held;
    const source = dropInstance(held, id, keep);
    const place: FloatPlace = placed ?? {
        kind: 'free',
        x: clamp(at.x, 0, 1 - START_W),
        y: clamp(at.y, 0, 1 - START_H),
        w: START_W,
        h: START_H
    };
    const float: Float = { id: crypto.randomUUID(), workbench: benchOf(kept(instance)), place };
    return withFloats(source, [...source.floats, float]);
}

/** A workbench of one pane holding one tab. */
function benchOf(tab: Instance): Workbench {
    return { root: { kind: 'pane', tabs: [tab], active: tab.id } };
}

/**
 * A copy of a tab put over every page as a new float at `place`, the tab itself left where it is.
 * The copy has the ids it is given and the state the tab holds, copied through JSON as the saved
 * arrangement is, so the two share nothing. A tab nothing holds changes nothing.
 */
export function copyTab(
    held: Pages,
    id: string,
    place: FloatPlace,
    ids: { tab: string; float: string }
): Pages {
    const instance = instanceIn(held, id);
    if (instance === null) return held;
    const state: unknown =
        instance.state === undefined ? undefined : JSON.parse(JSON.stringify(instance.state));
    const copy: Instance = { ...kept(instance), id: ids.tab, state };
    const float: Float = { id: ids.float, workbench: benchOf(copy), place };
    return withFloats(held, [...held.floats, float]);
}

/** The instance with this id, wherever it is held. */
function instanceIn(held: Pages, id: string): Instance | null {
    for (const host of hostsOf(held)) {
        const found = findInstance(host.workbench.root, id);
        if (found !== null) return found.instance;
    }
    return null;
}

/**
 * A float docked on an edge that no other float is docked on. A float moved from one edge to
 * another keeps its size, and a free float starts at the starting size.
 */
export function dockFloat(held: Pages, id: string, edge: DockEdge): Pages {
    const float = held.floats.find((one) => one.id === id);
    if (float === undefined || dockedOn(held.floats, edge) !== undefined) return held;
    const size = float.place.kind === 'dock' ? float.place.size : START_DOCK;
    return replacing(held, id, { ...float, place: { kind: 'dock', edge, size } });
}

/**
 * A docked float, or a float in a window of its own, floated again in the middle of the window. A
 * free float changes nothing.
 */
export function freeFloat(held: Pages, id: string): Pages {
    const float = held.floats.find((one) => one.id === id);
    if (float === undefined || float.place.kind === 'free') return held;
    return replacing(held, id, { ...float, place: centred(float.workbench.root) });
}

/**
 * Every pane of a tree with the share of the whole tree it holds, in the order the tree draws them.
 */
function shares(root: Layout): { path: number[]; share: number }[] {
    const found: { path: number[]; share: number }[] = [];
    const walk = (node: Layout, path: number[], share: number): void => {
        if (node.kind === 'pane') found.push({ path, share });
        if (node.kind !== 'split') return;
        node.children.forEach((child, index) =>
            walk(child, [...path, index], share * (node.sizes[index] ?? 1 / node.children.length))
        );
    };
    walk(root, [], 1);
    return found;
}

/**
 * A float's tree as part of a page: each pane marked as added, since the page's arrangement defined
 * none of them, but the first one with `defined`, which stands for the pane of the arrangement the
 * float was made from.
 */
export function asPageParts(root: Layout, defined = false): Layout {
    const first = defined ? panes(root).at(0)?.pane : undefined;
    const marked = (node: Layout): Layout => {
        if (node.kind === 'split') return { ...node, children: node.children.map(marked) };
        return node.kind === 'pane' && node !== first ? addedPane(node) : node;
    };
    return marked(root);
}

/** The tree with `parts` split off the right of its largest pane, or null for no pane. */
function beside(root: Layout, parts: Layout): Layout | null {
    const target = largestPane(root);
    return target === null ? null : splitLeaf(root, target, 'row', parts, false);
}

/** The path of the pane holding the largest share of the tree, the first of equals. */
function largestPane(root: Layout): number[] | null {
    let best: { path: number[]; share: number } | undefined;
    for (const one of shares(root)) {
        if (best === undefined || one.share > best.share + EPS) best = one;
    }
    return best?.path ?? null;
}

/**
 * A float's whole layout put back into a page. A float made from a pane of this page goes back
 * where the pane stood, with the share it held and the mark it carried on its first pane
 * (return-place.ts), its other panes added ones; any other float, or one whose place the page no
 * longer has, becomes added panes split off the right of the page's largest pane, by the share of
 * the page each holds. The float goes, and the page is shown whole. A page in a float is a page
 * itself and goes into no other, so it changes nothing.
 */
export function returnFloat(held: Pages, id: string, page: string): Pages {
    const float = held.floats.find((one) => one.id === id);
    const host = held.pages.find((one) => one.id === page);
    if (float === undefined || float.page !== undefined || host === undefined) return held;
    const left = withFloats(
        held,
        held.floats.filter((one) => one !== float)
    );
    const parts = withoutRefused(left, page, float.workbench.root);
    const shown = restore(host.workbench);
    const from = float.from?.page === page ? float.from : undefined;
    const placed =
        from === undefined
            ? null
            : putBack(shown.root, from, asPageParts(parts, from.added !== true));
    const root = placed ?? beside(shown.root, asPageParts(parts));
    return root === null ? held : writeHost(left, page, { ...shown, root });
}

/**
 * A float moved or resized. A place that does not fit the window, or a dock on an edge another
 * float holds, changes nothing.
 */
export function placeFloat(held: Pages, id: string, place: FloatPlace): Pages {
    const float = held.floats.find((one) => one.id === id);
    if (float === undefined || !placeFits(place)) return held;
    if (place.kind === 'dock' && dockedOn(held.floats, place.edge, id) !== undefined) return held;
    if (JSON.stringify(float.place) === JSON.stringify(place)) return held;
    return replacing(held, id, { ...float, place });
}
