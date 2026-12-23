// Layer 2, client state. An arrangement, which is a saved layout written by hand: the
// `arrangements:` of config/defaults/layout.yml read into the workbench state/workbench/layout
// holds. It is its own module because it is its own concern and a hand-written shape read once.
//
// The shape of a node is read by the zod schemas below; what the workbench checks of a tree, the
// sizes adding up among them, is checkWorkbench's. The `floats:` list beside the arrangements is
// read here too: the layouts drawn over every page that a browser with no saved layout starts with.
// So are the documents of Oculus's own folder an arrangement shows as tabs, which the catalogue
// lists in the page's group (`arrangedDocs`).

import { z } from 'zod';
import { newInstance, tabsOf } from '../layout/instance.ts';
import {
    emptyPane,
    pinned,
    pinnedTabsFirst,
    type FloatPlace,
    type Instance,
    type Layout,
    type Workbench
} from '../layout/model.ts';
import { placeFits, type FloatSpec } from '../layout/open/float/pages.ts';
import { checkWorkbench } from '../layout/saved/saved.ts';
import { mapShape, readAs } from '../../../data/shapes/shapes.ts';
import { fields, isMap } from '../../../data/helpers/guards.ts';
import { docState, type DocEntry } from './catalogue.ts';

/** A view id: a name that is not empty, made into an instance with a fresh id. */
const viewIdShape = z
    .string()
    .min(1)
    .transform((view) => newInstance(view));

/**
 * A tab written out: its view id, the map its instance opens with when it has one, and `pinned:
 * true` for a tab kept at the start of its pane, which a stray press does not close. A `pinned:`
 * of any other value does not read, so the arrangement does not add up.
 */
const stateTabShape = z
    .object({
        view: z.string().min(1),
        state: mapShape.optional(),
        pinned: z.literal(true).optional()
    })
    .transform(({ view, state, pinned: pin }) => {
        const tab = state === undefined ? newInstance(view) : newInstance(view, { ...state });
        return pin === true ? pinned(tab) : tab;
    });

/** One tab of a pane: a view id, or a view id with its state, its pin or both. */
const arrangementTabShape = z.union([viewIdShape, stateTabShape]) satisfies z.ZodType<Instance>;

/** The tabs a pane holds: one view id or a list of tabs, the pinned ones first. */
const tabsShape = z.union([
    viewIdShape.transform((tab) => [tab]),
    z.array(arrangementTabShape).transform(pinnedTabsFirst)
]);

/**
 * A pane's `view`: one view id or a list of tabs. An empty list is an empty pane.
 * `row_hidden: true` makes the pane with its tab row hidden, as Hide Tab Row of the pane menu
 * leaves it (`rowHidden`), an empty pane as well; a `row_hidden:` of any other value does not read,
 * so the arrangement does not add up.
 */
const arrangementPaneShape = z
    .object({
        kind: z.literal('pane'),
        view: tabsShape,
        row_hidden: z.literal(true).optional()
    })
    .transform(({ view: tabs, row_hidden: hidden }): Layout => {
        const pane =
            tabs.length === 0 ? emptyPane() : { kind: 'pane' as const, tabs, active: tabs[0].id };
        return hidden === true ? { ...pane, rowHidden: true } : pane;
    });

/** A split of nodes over sizes that are numbers; checkWorkbench checks how they add up. */
const arrangementSplitShape = z
    .object({
        kind: z.literal('split'),
        dir: z.enum(['row', 'col']),
        children: z.array(z.lazy(() => arrangementNodeShape)),
        sizes: z.array(z.number())
    })
    .transform(({ dir, sizes, children }): Layout => ({ kind: 'split', dir, sizes, children }));

/** One node of an arrangement: a split with its children, or a pane with the views it holds. */
const arrangementNodeShape: z.ZodType<Layout> = z.discriminatedUnion('kind', [
    arrangementPaneShape,
    arrangementSplitShape
]);

/** An arrangement: the tree under `root`. */
const arrangementShape = z.object({ root: arrangementNodeShape });

/**
 * One arrangement of `arrangements:` in config/defaults/layout.yml as a workbench, with a fresh
 * instance id for every tab. It is the same tree as a saved envelope with the instances left out:
 * the arrangement carries `root`, and a node is `{ kind: split, dir, sizes, children }` or
 * `{ kind: pane, view }`, where `view` is one view id or a list of them, and a tab of the list may
 * be `{ view, state }`, `{ view, pinned: true }` or `{ view, state, pinned: true }`, a pinned tab
 * coming first in its pane; a pane may carry `row_hidden: true`, which hides its tab row. Anything
 * the shape or checkWorkbench refuses is null, so a hand edit that does not add up leaves the
 * workbench the user had rather than replacing it with a broken one.
 */
export function parseArrangement(value: unknown): Workbench | null {
    const read = readAs(arrangementShape, value);
    if (read === null) return null;
    const workbench: Workbench = { root: read.root };
    return checkWorkbench(workbench).length === 0 ? workbench : null;
}

/** An entry's name, which the settings key the list by, and its tree, read as an arrangement. */
const floatNameShape = z.object({ name: z.string().min(1), root: z.unknown() });

/** The place of an entry of `floats:` docked on an edge. */
const dockedEntryShape = z
    .object({ dock: z.enum(['left', 'right', 'bottom']), size: z.number() })
    .transform(({ dock, size }): FloatPlace => ({ kind: 'dock', edge: dock, size }));

/** The place of an entry of `floats:` floating free, in fractions of the window. */
const freeEntryShape = z
    .object({ x: z.number(), y: z.number(), w: z.number(), h: z.number() })
    .transform(({ x, y, w, h }): FloatPlace => ({ kind: 'free', x, y, w, h }));

const floatPlaceShape = z.union([dockedEntryShape, freeEntryShape]);

/**
 * The `floats:` list of config/defaults/layout.yml as floats before they have ids: each is
 * `{ name, root, dock, size }` or `{ name, root, x, y, w, h }`, `root` being a tree of panes as an
 * arrangement's is. An entry that does not read, whose tree does not add up or holds no tab, or
 * that does not fit the window is dropped and the rest kept, and of two entries docked on one edge
 * the first stays. Every tab gets a fresh instance id each time the list is read.
 */
export function parseFloats(value: unknown): FloatSpec[] {
    const listed = readAs(z.array(z.unknown()), value) ?? [];
    const specs: FloatSpec[] = [];
    for (const raw of listed) {
        const named = readAs(floatNameShape, raw);
        const place = readAs(floatPlaceShape, raw);
        if (named === null || place === null || !placeFits(place)) continue;
        const workbench = parseArrangement({ root: named.root });
        if (workbench === null || tabsOf(workbench.root).length === 0) continue;
        const taken = specs.some(
            (one) =>
                one.place.kind === 'dock' && place.kind === 'dock' && one.place.edge === place.edge
        );
        if (!taken) specs.push({ workbench, place });
    }
    return specs;
}

/** The tabs of a raw pane's `view`: a list, one tab, or none. */
function rawTabs(view: unknown): unknown[] {
    if (Array.isArray(view)) return view;
    return view === undefined ? [] : [view];
}

/** The ids of the `doc` tabs a raw node holds in any of its panes. */
function rawDocIds(node: unknown): string[] {
    const held = fields(node);
    if (held.root !== undefined) return rawDocIds(held.root);
    if (Array.isArray(held.children)) return held.children.flatMap(rawDocIds);
    return rawTabs(held.view).flatMap((tab) => {
        const { view, state } = fields(tab);
        const id = fields(state).id;
        return view === 'doc' && typeof id === 'string' ? [id] : [];
    });
}

/** The raw node with `tabs` added after the first tab of its first leaf pane, or null with none. */
function rawWithTabs(node: unknown, tabs: unknown[]): unknown {
    if (!isMap(node)) return null;
    if (node.kind === 'pane') {
        const own = rawTabs(node.view);
        return { ...node, view: [...own.slice(0, 1), ...tabs, ...own.slice(1)] };
    }
    if (node.kind !== 'split' || !Array.isArray(node.children)) return null;
    const children: unknown[] = node.children;
    const first = rawWithTabs(children[0], tabs);
    return first === null ? null : { ...node, children: [first, ...children.slice(1)] };
}

/**
 * An arrangement as it is read from `layout.yml` with the hub's documents added: one pinned `doc`
 * tab per entry of `docs`, in the list's order, after the first tab of the arrangement's first leaf
 * pane (a pane with no tab takes them as its tabs). An entry whose tab id is already a `doc` tab
 * of the arrangement, or comes earlier in the list, adds no second tab. A node that is no
 * arrangement, or has no pane, is returned as it is, and parseArrangement refuses it.
 */
export function withDocs(node: unknown, docs: readonly DocEntry[]): unknown {
    if (docs.length === 0) return node;
    const held = new Set(rawDocIds(node));
    const tabs: unknown[] = [];
    for (const entry of docs) {
        const state = docState(entry);
        if (held.has(state.id)) continue;
        held.add(state.id);
        tabs.push({ view: 'doc', state, pinned: true });
    }
    if (tabs.length === 0 || !isMap(node)) return node;
    const root = rawWithTabs(node.root, tabs);
    return root === null ? node : { ...node, root };
}

/** The fields of an engine document tab's state the catalogue lists it by. */
const engineTabShape = z.object({
    engine: z.literal(true),
    path: z.string().min(1),
    label: z.string().catch('')
});

/**
 * The documents of Oculus's own folder that the arrangement of the rail page `page` shows as tabs,
 * as entries of that page's group, in the order of its tabs: the path relative to the engine
 * folder, and the label the tab carries, else the path's last name. The view catalogue lists them
 * after the group's views and before its `docs:` entries, and a chord reaches them as it reaches
 * those.
 */
export function arrangedDocs(page: string, node: unknown): DocEntry[] {
    const built = parseArrangement(node);
    if (built === null) return [];
    return tabsOf(built.root).flatMap((tab) => {
        const state = tab.view === 'doc' ? readAs(engineTabShape, tab.state) : null;
        if (state === null) return [];
        const label = state.label === '' ? (state.path.split('/').at(-1) ?? '') : state.label;
        return [{ label, path: state.path, group: page, engine: true as const }];
    });
}
