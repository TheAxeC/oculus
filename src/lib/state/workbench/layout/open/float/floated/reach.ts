// Layer 2, client state. Going to what a float holds, built beside the layout factory and handed
// its access object: the float brought in front of the others or its hidden edge shown, the window
// or browser tab that draws it brought forward, a page shown where the window already draws it, and
// the keyboard asked for by the tab the reader arrives at. Every way to a page (a rail button, a
// catalogue row, a session, a card, the history) ends in `switchPage` of the layout store, which
// asks `toFloat` for a page in a float, so none of them needs to know that the page is in one.
//
// What brings a window forward is the client's: the desktop bridge in the app, and in a browser the
// reference `window.open` answered (../browser.ts). The client hands it in once, by `hookWindows`.

import type { LayoutAccess } from '../../../access.ts';
import type { Attention } from '../../attention.ts';
import { activePath } from '../../../instance.ts';
import { edgeHidden, hostsOf, withHidden, type Float, type Host } from '../../../model.ts';
import { drawnRoot, floatAround, leavesTo } from '../../../nested.ts';
import { expandTo, paneAt } from '../../../tree.ts';
import { focusedPane, restore, shownAt } from '../../../workbench.ts';

/** What the reach needs of the factory beside the access object. */
export type ReachGrounds = {
    attention: Attention;
    /** The float of a window that draws one float alone, or null for a window of the pages. */
    own: string | null;
    /** What asked for the keyboard and was not given it yet, or null. */
    focusAsked: () => string | null;
    /** Ask that a tab, or a page or float whose active pane has none, take the keyboard. */
    askFocus: (id: string) => void;
};

/** The ways to what a float holds. */
export type Reach = {
    /**
     * Go to a float: it shows, comes in front, and its active pane takes the keyboard; answers
     * whether the id names one.
     */
    toFloat: (id: string) => boolean;
    /**
     * Bring the place where the window draws a page or float into sight, a leaf on the way to it
     * unfolded, and go to the float it is drawn in when it is in one; answers whether the window
     * draws it.
     */
    toDrawn: (id: string) => boolean;
    /** Go to where the window draws a page, which then takes the keyboard. */
    toPage: (id: string) => void;
    /**
     * After the tab `tab` was shown: the float that holds it is brought into sight, and an ask for
     * the keyboard made on the way there is the tab's.
     */
    arrived: (tab: string) => void;
    /** The path of the pane a page or float was left on: its maximised pane when it has one. */
    activePane: (host: Host) => number[];
    /** The tab a page or float was left on, or null when its active pane holds none. */
    activeTab: (host: Host) => string | null;
    /** Name what brings the window or browser tab of a float to the front. */
    hookWindows: (bring: (id: string) => void) => void;
};

export function createReach(access: LayoutAccess, grounds: ReachGrounds): Reach {
    const { attention, own } = grounds;
    let bring: (id: string) => void = () => undefined;

    function activePane(host: Host): number[] {
        const { workbench } = host;
        return (
            focusedPane(workbench)?.path ?? activePath(workbench.root, attention.active(host.id))
        );
    }

    function activeTab(host: Host): string | null {
        const active = paneAt(host.workbench.root, activePane(host))?.active ?? '';
        return active === '' ? null : active;
    }

    /** The reader is in this page or float, whose active pane asks for the keyboard. */
    function enter(id: string): void {
        attention.touchPane(id);
        const host = access.pageOf(id);
        if (host !== null) grounds.askFocus(activeTab(host) ?? id);
    }

    /** Whether another window draws this float. */
    function elsewhere({ id, place }: Float): boolean {
        return place.kind === 'window' && own !== id;
    }

    /**
     * Bring a float into sight: its hidden edge shown, a free one in front of the others, or the
     * window that draws it brought forward.
     */
    function uncover(float: Float): void {
        const { id, place } = float;
        if (place.kind === 'dock' && edgeHidden(access.held(), place.edge)) {
            access.save(withHidden(access.held(), place.edge, false));
        }
        attention.raise(id);
        if (elsewhere(float)) bring(id);
    }

    function toFloat(id: string): boolean {
        const float = access.held().floats.find((one) => one.id === id);
        if (float === undefined) return false;
        uncover(float);
        if (elsewhere(float)) attention.touchPane(id);
        else enter(id);
        return true;
    }

    /**
     * Bring the leaf at `path` of a page or float into sight: a maximised pane that does not hold
     * it is given back and a folded child holding it is expanded.
     */
    function showLeaf(page: string, path: number[]): void {
        const bench = access.workbench(page);
        const base = shownAt(focusedPane(bench), path) ? bench : restore(bench);
        const root = expandTo(base.root, path);
        if (base !== bench || root !== bench.root) access.apply({ ...base, root }, page);
    }

    function toDrawn(id: string): boolean {
        const root = drawnRoot(access.held(), own, id);
        if (root === undefined) return false;
        for (const hop of leavesTo(hostsOf(access.held()), root, id)) showLeaf(hop.page, hop.path);
        if (toFloat(root) && root !== id) enter(id);
        return true;
    }

    function toPage(id: string): void {
        if (toDrawn(id)) enter(id);
    }

    function arrived(tab: string): void {
        const holder = access.holding(tab);
        const float = holder === null ? undefined : floatAround(access.held(), own, holder.id);
        if (holder === null || float === undefined) return;
        uncover(float);
        const asked = grounds.focusAsked();
        if (asked === holder.id || (asked !== null && access.holding(asked)?.id === holder.id)) {
            grounds.askFocus(tab);
        }
    }

    return {
        toFloat,
        toDrawn,
        toPage,
        arrived,
        activePane,
        activeTab,
        hookWindows: (next) => {
            bring = next;
        }
    };
}
