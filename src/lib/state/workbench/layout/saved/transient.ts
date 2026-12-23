// Layer 2, client state. The tabs that live only as long as their page: a tab whose layout state
// says `transient`, which is the copy of a file dropped in a browser tab (open/untitled/dropped.ts
// `copyTabState`), whose bytes the page holds and no reload can read again. The saved arrangement
// holds none of them (`lasting`), so a reload opens the page without them: a pane keeps its other
// tabs, a pane left with none goes as a closed tab's does and so does a float left with none that
// is no page, and a closed folder page's kept layout drops them with their states. An arrangement
// this page takes in place of its own, one another page saved or its own save read back, keeps this
// page's such tabs (`keepTransient`) in the pane they were in, or the first pane when that one is
// gone, at the end of its tabs.

import { findInstance, instanceFlag, panes, tabsOf } from '../instance.ts';
import {
    hostsOf,
    type Float,
    type Instance,
    type KeptWorkbench,
    type Layout,
    type Pages,
    type Workbench
} from '../model.ts';
import { activate, closeInstance, insertInstance, paneAt } from '../tree.ts';
import { floatWith, mapHosts, settleFocus } from '../workbench.ts';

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
        ...mapHosts(pages, ({ workbench }) => lastingWorkbench(workbench)),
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

/** A float with only the tabs that live as long as their page, or null when it holds none. */
function transientFloat(float: Float): Float | null {
    let root = float.workbench.root;
    for (const tab of tabsOf(root)) if (!isTransient(tab)) root = closeInstance(root, tab.id);
    return floatWith(float, settleFocus({ ...float.workbench, root }));
}

/**
 * The arrangement `adopted`, which this page takes in place of `held`, with the tabs of `held` that
 * live only as long as their page kept: in the page or float of their id, wherever `adopted` holds
 * it, or, for a float that is no page and that `adopted` does not hold, in that float with those
 * tabs alone.
 */
export function keepTransient(held: Pages, adopted: Pages): Pages {
    const before = hostsOf(held);
    const kept = mapHosts(adopted, ({ id, workbench }) => {
        const was = before.find((one) => one.id === id);
        if (was === undefined) return workbench;
        const root = keptIn(workbench.root, was.workbench.root);
        return root === workbench.root ? workbench : { ...workbench, root };
    });
    const there = new Set(hostsOf(adopted).map((host) => host.id));
    const gone = held.floats.filter((float) => float.page === undefined && !there.has(float.id));
    return {
        ...kept,
        floats: [...kept.floats, ...gone.flatMap((one) => transientFloat(one) ?? [])]
    };
}
