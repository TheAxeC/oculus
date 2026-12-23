// Layer 2, client state. Layout invariants and saved-form parsing live here because changes to the
// persisted shape do not change workbench operations.
//
// A saved value is read part by part, each part through its own schema, so the sentence a refusal
// gives names the part that failed first. A parsed value is taken for a map by
// data/helpers/guards.ts's `isMap`; what the schemas leave to the checks below is how the parts
// add up: sizes that sum to one, a minimum size, a folded index inside the children.
//
// The envelope is `{ version, pages, current, floats, kept, hidden }`, each float `{ id, workbench,
// place, from, page }`: `from` is read as absent when it is missing or does not fit its shape, and
// `page` holds what makes a page in a float that page, with the fields a listed page carries beside
// its id and its workbench, and is absent for a float that is no page. A page may carry `folder`
// (`{ root, path }`), `item` (`{ view, state }`) and `shown` (when it was last the current page),
// `kept` lists the layouts of the folder pages that were closed (kept.ts reads them), and `hidden`
// the edges whose docked float the window strip's toggles hide, read with an edge no float docks on
// and an edge named twice dropped and absent when none is. Only an envelope of LAYOUT_VERSION is
// read; any other version is not, and the text of one is kept under UNREAD_KEY by the load
// (load.ts) while the default pages show.
//
// A float that does not add up (no tab in one that is no page, a place past the window, an id a
// page or another float already uses, a tab id held twice, a second float docked on one edge, a
// window place with a size that is not finite or is under 200) is dropped on reading and the rest
// kept, and so is a kept layout that does not add up. A pane carries `locked` (a pane without the
// field reads as unlocked), `rowHidden` (`true` alone reads as a hidden tab row; a pane without the
// field, or with any other value, shows its row), `added` (a pane without the field reads as one
// its page's arrangement defined), `documents` (a pane without the field reads as not the documents
// pane of a workbench), neither of them in a float that is no page, and `recent`, the ids of the
// other tabs it showed, and a saved pane whose pinned tabs are not first is put in that order on
// reading. A tab that lives only as long as its page is never written (transient.ts).

import { z } from 'zod';
import { tabsOf } from '../instance.ts';
import { lasting } from './transient.ts';
import {
    DOCK_EDGES,
    LAYOUT_VERSION,
    MIN_SIZE,
    dockedAt,
    everyPage,
    hostsOf,
    pageLeaf,
    pinnedTabsFirst,
    show,
    type DockEdge,
    type Float,
    type FloatedPage,
    type Instance,
    type KeptWorkbench,
    type Layout,
    type Page,
    type Pages,
    type Pane,
    type Workbench
} from '../model.ts';
import { placeFits } from '../open/float/pages.ts';
import { folderOf, itemOf, keptOf } from './kept.ts';
import { refusedLeaves, settlePageLeaves, type Refusal } from '../nested.ts';
import { floatWith, focusedPane, settleFocus } from '../workbench.ts';
import { isMap } from '../../../../data/helpers/guards.ts';
import { filledTextShape, mapShape, readAs, unchanged } from '../../../../data/shapes/shapes.ts';

const SUM_EPS = 1e-6;
const EPS = 1e-9;

/** A list of anything; the items are read one by one where their sentence is. */
const listShape = z.array(z.unknown());

/** A page leaf's page: a name that carries something. */
const leafPageShape = z.string().min(1);

/** A split's direction. */
const dirShape = z.enum(['row', 'col']);

/** A split's sizes: finite numbers, answered as the list the file held. */
const sizesShape = unchanged(z.array(z.number()));

/** A whole number, which is what a folded index and a step of a path are. */
const wholeNumberShape = z.number().refine(Number.isInteger);

/** A tab's identity: an id that carries something, with the fields the tab keeps beside it. */
const tabIdShape = z.object({
    id: z.string().min(1),
    view: z.unknown().optional(),
    state: z.unknown().optional(),
    preview: z.unknown().optional(),
    pinned: z.unknown().optional()
});

/** A tab's view, which is any text. */
const tabViewShape = z.string();

/** The id of the tab that is active: any text, the empty text for a pane with no tab. */
const activeShape = z.string();

/** The ids of the tabs a pane showed before its active one: a list, read id by id. */
const recentShape = z.array(z.unknown());

/** A saved focus path: whole, non-negative steps, answered as the list the file held. */
const pathShape = unchanged(z.array(wholeNumberShape.pipe(z.number().nonnegative())));

/** A saved focus: the path of the pane it names. */
const focusShape = z.object({ path: pathShape });

/** A saved one-tree workbench: its tree and its focus, each read where it is used. */
const workbenchShape = z.object({
    root: z.unknown().optional(),
    focus: z.unknown().optional()
});

/**
 * The paths of the documents a rail page has been given, and the views; a value that is no list of
 * texts is no record. An empty or repeated view is left out of the record read.
 */
const docsShape = z.array(z.string());

/** A page of the pages envelope: its id, with its tree and its other fields read apart. */
const savedPageShape = z.object({
    id: z.string(),
    workbench: z.unknown().optional()
});

/** The other fields of a page, listed or in a float: its label, with the rest read apart. */
const pageFieldsShape = z.object({
    label: z.string(),
    rail: filledTextShape,
    docs: z.unknown().optional(),
    views: z.unknown().optional(),
    folder: z.unknown().optional(),
    item: z.unknown().optional(),
    shown: z.unknown().optional()
});

/** The pages envelope's own fields: the saved pages, the id of the current one and the floats. */
const pagesEnvelopeShape = z.object({
    pages: listShape,
    current: z.string(),
    floats: z.unknown().optional(),
    kept: z.unknown().optional(),
    hidden: z.unknown().optional()
});

/**
 * A saved float: its id, with its tree, its place, where its pane stood and what makes it a page
 * read apart.
 */
const savedFloatShape = z.object({
    id: z.string().min(1),
    workbench: z.unknown().optional(),
    place: z.unknown().optional(),
    from: z.unknown().optional(),
    page: z.unknown().optional()
});

/** Where a floated pane stood in its page (model.ts, FloatFrom). */
const fromShape = z.union([
    z.object({
        kind: z.literal('whole'),
        page: z.string().min(1),
        added: z.literal(true).optional()
    }),
    z.object({
        kind: z.literal('beside'),
        page: z.string().min(1),
        path: pathShape,
        holds: z.string().min(1).nullable(),
        dir: dirShape,
        before: z.boolean(),
        share: z.number().gt(0).lt(1),
        added: z.literal(true).optional()
    })
]);

/**
 * A saved place: a free rectangle, a dock, or the bounds of a window of the app; whether it fits
 * is placeFits'.
 */
const placeShape = z.union([
    z.object({
        kind: z.literal('free'),
        x: z.number(),
        y: z.number(),
        w: z.number(),
        h: z.number()
    }),
    z.object({
        kind: z.literal('window'),
        x: z.number(),
        y: z.number(),
        w: z.number(),
        h: z.number()
    }),
    z.object({
        kind: z.literal('dock'),
        edge: z.enum(['left', 'right', 'bottom']),
        size: z.number()
    })
]);

/** A saved envelope: a map, or the text of one. */
const envelopeShape = z.union([mapShape, z.string().transform(jsonOf).pipe(mapShape)]);

/** The value a text parses to, or undefined for text that is not JSON. */
function jsonOf(text: string): unknown {
    try {
        return JSON.parse(text);
    } catch {
        return undefined;
    }
}

/**
 * Every violation in a tree, and an empty array for a tree the shell can render. Handed the page
 * list and the id of the page whose tree it is, it also reads the page leaves: a leaf must name a
 * page the list holds, and no leaf may make the host page show itself.
 */
export function checkLayout(layout: Layout, known?: Pages, host?: string): string[] {
    const problems: string[] = [];
    readNode(layout, [], problems, new Set());
    problems.push(...checkPageLeaves(layout, known, host));
    return problems;
}

/** The words for each way a leaf can be one its page may not draw. */
const REFUSALS: Record<Refusal, string> = {
    unknown: 'which is not a page',
    loop: 'which shows this page',
    twice: 'which this page already shows'
};

/** Every page leaf of a tree that its page may not draw, in the order the tree draws them. */
function checkPageLeaves(layout: Layout, known?: Pages, host?: string): string[] {
    if (known === undefined || host === undefined) return [];
    return refusedLeaves(hostsOf(known), host, layout).map(
        (leaf) =>
            `node at ${show(leaf.path)}: shows ${JSON.stringify(leaf.page)}, ${REFUSALS[leaf.why]}`
    );
}

/** Build and validate one tree node while collecting every recoverable violation. */
function readNode(
    value: unknown,
    path: number[],
    problems: string[],
    ids: Set<string>
): Layout | null {
    const where = `node at ${show(path)}`;
    if (!isMap(value)) {
        problems.push(`${where}: not an object`);
        return null;
    }
    if (value.kind === 'split') return readSplit(value, path, problems, ids, where);
    if (value.kind === 'pane') return readPane(value, problems, ids, where);
    if (value.kind === 'page') return readPageLeaf(value, problems, where);
    problems.push(`${where}: kind is ${JSON.stringify(value.kind)}, not split, pane or page`);
    return null;
}

/** Build and validate one page leaf: it names another page and holds nothing else. */
function readPageLeaf(
    value: Record<string, unknown>,
    problems: string[],
    where: string
): Layout | null {
    const page = readAs(leafPageShape, value.page);
    if (page === null) {
        problems.push(`${where}: page is ${JSON.stringify(value.page)}, which names no page`);
        return null;
    }
    return pageLeaf(page);
}

/** Build and validate one split node. */
function readSplit(
    value: Record<string, unknown>,
    path: number[],
    problems: string[],
    ids: Set<string>,
    where: string
): Layout | null {
    const dir = readAs(dirShape, value.dir);
    if (dir === null) {
        problems.push(`${where}: dir is ${JSON.stringify(value.dir)}, not row or col`);
        return null;
    }
    const rawChildren = readAs(listShape, value.children);
    if (rawChildren === null) {
        problems.push(`${where}: children is not an array`);
        return null;
    }
    if (rawChildren.length < 2) {
        problems.push(`${where}: a split holds ${rawChildren.length} children, two is the least`);
    }
    const children: Layout[] = [];
    for (const [index, raw] of rawChildren.entries()) {
        const child = readNode(raw, [...path, index], problems, ids);
        if (child === null) return null;
        children.push(child);
    }
    const sizes = readAs(sizesShape, value.sizes);
    if (sizes === null) {
        problems.push(`${where}: sizes is not an array of numbers`);
        return null;
    }
    if (sizes.length !== children.length) {
        problems.push(`${where}: ${sizes.length} sizes for ${children.length} children`);
    } else {
        const total = sizes.reduce((sum, size) => sum + size, 0);
        if (Math.abs(total - 1) > SUM_EPS) problems.push(`${where}: sizes sum to ${total}, not 1`);
    }
    for (const [index, size] of sizes.entries()) {
        if (size < MIN_SIZE - EPS) {
            problems.push(`${where}: child ${index} holds ${size}, under the minimum ${MIN_SIZE}`);
        }
    }
    const folded = readFolded(value.folded, children.length, problems, where);
    const split: Layout = { kind: 'split', dir, sizes, children };
    if (folded === null) return null;
    if (folded.length > 0) split.folded = folded;
    return split;
}

/**
 * The collapsed children of a split: whole indexes inside its children, each once, and never all of
 * them.
 */
function readFolded(
    value: unknown,
    count: number,
    problems: string[],
    where: string
): number[] | null {
    if (value === undefined) return [];
    const listed = readAs(listShape, value);
    if (listed === null) {
        problems.push(`${where}: folded is not an array`);
        return null;
    }
    const folded: number[] = [];
    for (const raw of listed) {
        const index = readAs(wholeNumberShape, raw);
        if (index === null || index < 0 || index >= count) {
            problems.push(`${where}: folded names ${JSON.stringify(raw)}, which is not a child`);
            return null;
        }
        if (!folded.includes(index)) folded.push(index);
    }
    if (folded.length >= count) {
        problems.push(`${where}: every child is folded, which leaves the split nothing to show`);
        return null;
    }
    return folded;
}

/** Build and validate one pane node. */
function readPane(
    value: Record<string, unknown>,
    problems: string[],
    ids: Set<string>,
    where: string
): Layout | null {
    const rawTabs = readAs(listShape, value.tabs);
    if (rawTabs === null) {
        problems.push(`${where}: tabs is not an array`);
        return null;
    }
    const tabs: Instance[] = [];
    for (const [index, raw] of rawTabs.entries()) {
        const held = readAs(tabIdShape, raw);
        if (held === null) {
            problems.push(`${where}: tab ${index} has no id`);
            return null;
        }
        const view = readAs(tabViewShape, held.view);
        if (view === null) {
            problems.push(`${where}: tab ${index} has no view`);
            return null;
        }
        if (ids.has(held.id))
            problems.push(`${where}: tab ${index} repeats the instance id ${held.id}`);
        ids.add(held.id);
        const tab: Instance = { id: held.id, view, state: held.state };
        // The flags are optional: a tab without `preview` is kept and one without `pinned` is not
        // pinned. A tab is never both: a pin keeps a preview.
        if (held.pinned === true) tab.pinned = true;
        else if (held.preview === true) tab.preview = true;
        tabs.push(tab);
    }
    const active = readAs(activeShape, value.active);
    if (active === null) {
        problems.push(`${where}: active is not a string`);
        return null;
    }
    if (tabs.length === 0) {
        if (active !== '') problems.push(`${where}: an empty pane calls ${active} active`);
    } else if (!tabs.some((tab) => tab.id === active)) {
        problems.push(
            `${where}: active is ${JSON.stringify(active)}, which is not one of its tabs`
        );
    }
    // The pinned tabs lead the strip, each run in its saved order.
    const read: Pane = { kind: 'pane', tabs: pinnedTabsFirst(tabs), active };
    const recent = recentOf(value.recent, tabs, active);
    if (recent.length > 0) read.recent = recent;
    // Only an empty pane keeps a kind: the pane a Terminal tab left stays a terminals pane.
    if (tabs.length === 0 && value.keeps === 'terminals') read.keeps = 'terminals';
    // A pane without `locked` is unlocked.
    if (value.locked === true) read.locked = true;
    // A pane saved without `rowHidden`, or with any other value, shows its tab row.
    if (value.rowHidden === true) read.rowHidden = true;
    // A pane saved without `added`, or with any other value, is one its page's arrangement defined.
    if (value.added === true) read.added = true;
    // A pane saved without `documents`, or with any other value, is not a workbench's documents
    // pane.
    if (value.documents === true) read.documents = true;
    return read;
}

/**
 * The order a saved pane showed its tabs in: the ids that name another tab of the pane, each once,
 * in their saved order. A pane without the field, and a value that is no list, show the active tab
 * alone.
 */
function recentOf(value: unknown, tabs: readonly Instance[], active: string): string[] {
    const listed = readAs(recentShape, value) ?? [];
    const held = new Set(tabs.map((tab) => tab.id));
    const ids = listed.filter(
        (id): id is string => typeof id === 'string' && id !== active && held.has(id)
    );
    return ids.filter((id, at) => ids.indexOf(id) === at);
}

/** Every violation in a whole workbench: its tree, and a focus that names no pane of it. */
export function checkWorkbench(workbench: Workbench, known?: Pages, host?: string): string[] {
    const problems: string[] = [];
    readTree(workbench.root, 'root', problems, new Set<string>());
    for (const problem of checkPageLeaves(workbench.root, known, host)) {
        problems.push(`root ${problem}`);
    }
    const focus = workbench.focus;
    if (focus !== undefined && focusedPane(workbench) === null) {
        problems.push(`focus names ${show(focus.path)}, which is not a pane`);
    }
    return problems;
}

/** Every violation in the page collection and its workbenches. */
export function checkPages(pages: Pages): string[] {
    const problems: string[] = [];
    if (pages.pages.length === 0) problems.push('no page');
    problems.push(...checkRails(everyPage(pages)));
    const ids = new Set<string>();
    const instances = new Set<string>();
    for (const page of pages.pages) {
        if (ids.has(page.id)) problems.push(`page id ${JSON.stringify(page.id)} is used twice`);
        ids.add(page.id);
        for (const problem of checkWorkbench(page.workbench, pages, page.id)) {
            problems.push(`page ${JSON.stringify(page.label)} ${problem}`);
        }
        for (const tab of tabsOf(page.workbench.root)) {
            if (instances.has(tab.id)) {
                problems.push(`instance ${JSON.stringify(tab.id)} is on two pages`);
            }
            instances.add(tab.id);
        }
    }
    if (!ids.has(pages.current)) {
        problems.push(`current is ${JSON.stringify(pages.current)}, which is not a page`);
    }
    problems.push(...checkFloats(pages, ids, instances));
    return problems;
}

/** Every rail key, of the listed pages and the pages in floats, that is empty or on two pages. */
function checkRails(pages: readonly Page[]): string[] {
    const problems: string[] = [];
    const rails = new Set<string>();
    for (const page of pages) {
        if (page.rail === undefined) continue;
        if (page.rail === '') {
            problems.push(`page ${JSON.stringify(page.label)} has an empty rail key`);
        } else if (rails.has(page.rail)) {
            problems.push(`rail key ${JSON.stringify(page.rail)} is on two pages`);
        }
        rails.add(page.rail);
    }
    return problems;
}

/**
 * Every violation in the floats beside the pages: an id that is a page's or another float's, a
 * workbench that does not add up, a float that is no page and holds no tab, a tab a page or another
 * float holds too, a place that does not fit the window, and a second float on one edge.
 */
function checkFloats(pages: Pages, pageIds: Set<string>, tabIds: Set<string>): string[] {
    const problems: string[] = [];
    const floatIds = new Set<string>();
    const edges = new Set<string>();
    for (const float of pages.floats) {
        const name = JSON.stringify(float.id);
        if (float.id === '') problems.push('a float has an empty id');
        if (pageIds.has(float.id)) problems.push(`float id ${name} is also a page id`);
        if (floatIds.has(float.id)) problems.push(`float id ${name} is used twice`);
        floatIds.add(float.id);
        problems.push(...checkFloatTree(float, pages, tabIds));
        if (!placeFits(float.place)) problems.push(`float ${name} has a place that does not fit`);
        if (float.place.kind === 'dock') {
            if (edges.has(float.place.edge)) {
                problems.push(`two floats are docked on the ${float.place.edge} edge`);
            }
            edges.add(float.place.edge);
        }
    }
    return problems;
}

/** The violations in one float's workbench, and its tab ids added to the ones the layout holds. */
function checkFloatTree(float: Float, known: Pages, tabIds: Set<string>): string[] {
    const name = `float ${JSON.stringify(float.id)}`;
    const problems = checkWorkbench(float.workbench, known, float.id).map(
        (problem) => `${name} ${problem}`
    );
    const tabs = tabsOf(float.workbench.root);
    if (tabs.length === 0 && float.page === undefined) problems.push(`${name} holds no tab`);
    for (const tab of tabs) {
        if (tabIds.has(tab.id)) {
            problems.push(`instance ${JSON.stringify(tab.id)} is held by a float and another host`);
        }
        tabIds.add(tab.id);
    }
    return problems;
}

/**
 * Wrap the pages in the versioned JSON envelope stored by the browser, without the tabs that live
 * only as long as their page (saved/transient.ts).
 */
export function serialiseLayout(held: Pages): string {
    const pages = lasting(held);
    return JSON.stringify({
        version: LAYOUT_VERSION,
        pages: pages.pages,
        current: pages.current,
        floats: pages.floats,
        ...keptField(pages),
        ...(pages.hidden === undefined || pages.hidden.length === 0 ? {} : { hidden: pages.hidden })
    });
}

/** The envelope's `kept` field: the layouts kept of closed folder pages, left out when none. */
function keptField(pages: Pages): { kept?: KeptWorkbench[] } {
    return pages.kept !== undefined && pages.kept.length > 0 ? { kept: pages.kept } : {};
}

/**
 * Read valid pages from an envelope of LAYOUT_VERSION; any other version, or text that is no
 * envelope, is null. A page is read as its id, its tree and what `pageFields` reads of it; any
 * other field a saved page carries is dropped, so the next save does not write it. A leaf naming a
 * page this envelope does not hold, or one that would make a page show itself, becomes an empty
 * added pane: the rest of the arrangement is still the one the viewer left. The layouts kept of
 * closed folder pages are read apart, and one that does not add up is dropped with the rest kept.
 */
export function parseLayout(value: unknown): Pages | null {
    const envelope = asEnvelope(value);
    if (envelope?.version !== LAYOUT_VERSION) return null;
    const held = readAs(pagesEnvelopeShape, envelope);
    if (held === null) return null;
    const { current } = held;
    const pages: Page[] = [];
    for (const raw of held.pages) {
        const entry = readAs(savedPageShape, raw);
        const fields = pageFields(raw, pages);
        if (entry === null || fields === null) return null;
        const workbench = readWorkbench(entry.workbench);
        if (workbench === null) return null;
        pages.push({ ...fields, id: entry.id, workbench });
    }
    const floats = readFloats(held.floats, pages);
    const settled: Pages = settlePageLeaves({ pages, current, floats });
    if (checkPages(settled).length > 0) return null;
    const hidden = hiddenOf(held.hidden);
    const read = hidden.length === 0 ? settled : { ...settled, hidden };
    const kept = keptOf(held.kept, readWorkbench, instanceIds(read));
    return kept.length === 0 ? read : { ...read, kept };
}

/**
 * What makes a saved page that page beside its id and its tree, which a listed page carries itself
 * and a page in a float under the float's `page`: its label, its rail key with the documents and
 * views it was given, its folder with the item it was opened for, and when it was last shown (a
 * text, read as it is; the page's row draws none for a text that is no time). `earlier` is every
 * page read before it, since a rail key and a folder belong to one page. Null for a value with no
 * label.
 */
function pageFields(raw: unknown, earlier: readonly Page[]): FloatedPage | null {
    const entry = readAs(pageFieldsShape, raw);
    if (entry === null) return null;
    const page: FloatedPage = { label: entry.label };
    if (typeof entry.shown === 'string' && entry.shown !== '') page.shown = entry.shown;
    const rail = railKey(entry.rail, earlier);
    if (rail !== null) {
        page.rail = rail;
        const docs = readAs(docsShape, entry.docs);
        if (docs !== null) page.docs = docs;
        const views = readAs(docsShape, entry.views);
        if (views !== null) page.views = [...new Set(views.filter((view) => view !== ''))];
    }
    const folder = folderOf(entry.folder, earlier);
    if (folder !== null) {
        page.folder = folder;
        const item = itemOf(entry.item);
        if (item !== null) page.item = item;
    }
    return page;
}

/**
 * The hidden edges of a saved envelope: a value that is not a list hides none, and an entry that is
 * no edge a float docks on, or an edge already read, is dropped.
 */
function hiddenOf(value: unknown): DockEdge[] {
    const listed = readAs(listShape, value) ?? [];
    return DOCK_EDGES.filter((edge) => listed.includes(edge));
}

/**
 * The floats of a saved envelope: a value that is not a list holds none, and a float that does not
 * add up is dropped with the rest kept. A float is dropped for an id that is a page's or an earlier
 * float's, a tree that does not read, a tab id the pages or an earlier float hold, no tab at all
 * unless it is a page, a place that does not fit the window, and an edge an earlier float is docked
 * on.
 */
function readFloats(value: unknown, pages: Page[]): Float[] {
    const listed = readAs(listShape, value) ?? [];
    const floats: Float[] = [];
    for (const raw of listed) {
        const float = readFloat(raw, { pages, current: '', floats });
        if (float !== null) floats.push(float);
    }
    return floats;
}

/** The id of every tab a page or a float holds. */
function instanceIds(held: Pages): Set<string> {
    return new Set(
        hostsOf(held).flatMap((host) => tabsOf(host.workbench.root).map(({ id }) => id))
    );
}

/** One saved float, or null for one that does not add up against the pages and floats before it. */
function readFloat(raw: unknown, earlier: Pages): Float | null {
    const held = readAs(savedFloatShape, raw);
    const place = readAs(placeShape, held?.place);
    if (held === null || place === null || !placeFits(place)) return null;
    if (hostsOf(earlier).some((host) => host.id === held.id)) return null;
    if (place.kind === 'dock' && dockedAt(earlier, place.edge) !== undefined) return null;
    const workbench = readWorkbench(held.workbench);
    const taken = instanceIds(earlier);
    if (workbench === null || tabsOf(workbench.root).some((tab) => taken.has(tab.id))) return null;
    const from = readAs(fromShape, held.from);
    const page = pageFields(held.page, everyPage(earlier));
    const float: Float = {
        ...{ id: held.id, workbench, place },
        ...(from === null ? {} : { from }),
        ...(page === null ? {} : { page })
    };
    return floatWith(float, workbench);
}

/**
 * The rail key a saved page carries, or null for none. A key that is not a non-empty string, or one
 * an earlier page already carries, is read as none: one rail button is one page, and the later of
 * two becomes a page of its own rather than a second page behind the same button.
 */
function railKey(value: string | undefined, earlier: readonly Page[]): string | null {
    if (value === undefined) return null;
    return earlier.some((page) => page.rail === value) ? null : value;
}

/** Read an envelope object, parsing JSON when needed. */
function asEnvelope(value: unknown): Record<string, unknown> | null {
    return readAs(envelopeShape, value);
}

/** Read one saved workbench after its envelope has been removed. */
function readWorkbench(value: unknown): Workbench | null {
    const held = readAs(workbenchShape, value);
    if (held === null) return null;
    const problems: string[] = [];
    const root = readTree(held.root, 'root', problems, new Set<string>());
    if (root === null || problems.length > 0) return null;
    const workbench: Workbench = { root };
    const focus = readAs(focusShape, held.focus);
    return focus === null ? workbench : settleFocus({ ...workbench, focus: { path: focus.path } });
}

/** Read one saved tree and prefix its violations with the tree name. */
function readTree(
    value: unknown,
    which: string,
    problems: string[],
    ids: Set<string>
): Layout | null {
    const found: string[] = [];
    const tree = readNode(value, [], found, ids);
    for (const problem of found) problems.push(`${which} ${problem}`);
    return tree;
}
