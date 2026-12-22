// Layer 2, client state. The tabs that live only as long as their page: a tab whose layout state
// says `transient`, which is the copy of a file dropped in a browser tab (open/untitled/dropped.ts
// `copyTabState`), whose bytes the page holds and no reload can read again. The saved arrangement
// holds none of them (`lasting`), so a reload opens the page without them: a pane keeps its other
// tabs, a pane or a float left with none goes as a closed tab's does, and a closed folder page's
// kept layout drops them with their states. An arrangement this page takes in place of its own,
// one another page saved or its own save read back, keeps this page's such tabs (`keepTransient`)
// in the pane they were in, or the first pane when that one is gone, at the end of its tabs.

import { findInstance, instanceFlag, panes, tabsOf } from '../instance.ts';
import type { Float, Instance, KeptWorkbench, Layout, Page, Pages, Workbench } from '../model.ts';
import { activate, closeInstance, insertInstance, paneAt } from '../tree.ts';
import { settleFocus } from '../workbench.ts';

/** Whether a tab lives only as long as its page. */
function isTransient(tab: Instance): boolean {
    return instanceFlag(tab.state, 'transient');
}

/** A tree with every tab that lives only as long as its page closed. */
function withoutTransient(layout: Layout): Layout {
    let next = layout;
    for (const tab of tabsOf(layout).filter(isTransient)) next = closeInstance(next, tab.id);
    return next;
}

/** A workbench with every such tab closed, its focus settled on a pane that is still there. */
function lastingWorkbench(workbench: Workbench): Workbench {
    return settleFocus({ ...workbench, root: withoutTransient(workbench.root) });
}

/** A float with every such tab closed, or null when it held nothing else. */
function lastingFloat(float: Float): Float | null {
    const pane = withoutTransient(float.pane);
    if (pane.kind !== 'pane' || pane.tabs.length === 0) return null;
    return { ...float, pane };
}

/** A kept layout with every such tab closed and the states of those tabs dropped. */
function lastingKept(kept: KeptWorkbench): KeptWorkbench {
    const gone = new Set(
        tabsOf(kept.workbench.root)
            .filter(isTransient)
            .map((tab) => tab.id)
    );
    const states = Object.fromEntries(Object.entries(kept.states).filter(([id]) => !gone.has(id)));
    return { ...kept, workbench: lastingWorkbench(kept.workbench), states };
}

/** The pages as they are saved: every tab that lives only as long as its page taken out. */
export function lasting(pages: Pages): Pages {
    return {
        ...pages,
        pages: pages.pages.map((page) => ({
            ...page,
            workbench: lastingWorkbench(page.workbench)
        })),
        floats: pages.floats.flatMap((float) => lastingFloat(float) ?? []),
        ...(pages.kept === undefined ? {} : { kept: pages.kept.map(lastingKept) })
    };
}

/**
 * `layout` with the tabs of `held` that live only as long as their page and that it lacks, each
 * put at the end of the pane at the path it held in `held`, or of the first pane when no pane is
 * there, and shown where it was the shown tab of its pane.
 */
function keptIn(layout: Layout, held: Layout): Layout {
    let next = layout;
    for (const tab of tabsOf(held).filter(isTransient)) {
        if (findInstance(next, tab.id) !== null) continue;
        const was = findInstance(held, tab.id);
        if (was === null) continue;
        const path = paneAt(next, was.path) === null ? panes(next).at(0)?.path : was.path;
        if (path === undefined) continue;
        const shown = paneAt(next, path)?.active ?? '';
        next = insertInstance(next, path, Number.MAX_SAFE_INTEGER, tab);
        const active = paneAt(held, was.path)?.active === tab.id;
        if (!active && shown !== '') next = activate(next, shown);
    }
    return next;
}

/** A page of `adopted` with the tabs of the page of its id in `held` kept in it. */
function keptPage(page: Page, held: readonly Page[]): Page {
    const was = held.find((one) => one.id === page.id);
    if (was === undefined) return page;
    const root = keptIn(page.workbench.root, was.workbench.root);
    return root === page.workbench.root
        ? page
        : { ...page, workbench: { ...page.workbench, root } };
}

/**
 * The floats of `adopted` with the tabs of `held`'s floats kept: in the float of their id, or in
 * the float as `held` holds it, with those tabs alone, when `adopted` has no float of its id.
 */
function keptFloats(adopted: readonly Float[], held: readonly Float[]): Float[] {
    const floats = adopted.map((float) => {
        const was = held.find((one) => one.id === float.id);
        if (was === undefined) return float;
        const pane = keptIn(float.pane, was.pane);
        return pane.kind === 'pane' && pane !== float.pane ? { ...float, pane } : float;
    });
    for (const was of held) {
        const tabs = was.pane.tabs.filter(isTransient);
        if (tabs.length === 0 || adopted.some((one) => one.id === was.id)) continue;
        const active = tabs.some((tab) => tab.id === was.pane.active)
            ? was.pane.active
            : tabs[0].id;
        floats.push({ ...was, pane: { ...was.pane, tabs, active } });
    }
    return floats;
}

/**
 * The arrangement `adopted`, which this page takes in place of `held`, with the tabs of `held` that
 * live only as long as their page kept, page by page and float by float.
 */
export function keepTransient(held: Pages, adopted: Pages): Pages {
    return {
        ...adopted,
        pages: adopted.pages.map((page) => keptPage(page, held.pages)),
        floats: keptFloats(adopted.floats, held.floats)
    };
}
