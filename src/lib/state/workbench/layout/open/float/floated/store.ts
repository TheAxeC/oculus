// Layer 2, client state. The store operations between the pages and the floats, built beside the
// layout factory and handed its access object: Float this page, Make this a page, a float docked or
// let go on another, and the readings that treat a page in a float as the page it is: every page,
// the page the reader is in, the page a tab works on, and where the window draws each page. The new
// pages are floated.ts's, and going to a float is reach.ts's.

import type { LayoutAccess } from '../../../access.ts';
import type { Attention } from '../../attention.ts';
import {
    everyPage,
    pageOfFloat,
    type DockEdge,
    type Float,
    type Host,
    type Page,
    type Pages
} from '../../../model.ts';
import { drawnPages, floatAround, showable, type DrawnAt } from '../../../nested.ts';
import type { Builds } from '../pages.ts';
import { t } from '../../../../../shared/words/text.ts';
import { dockOrJoin, floatPage, joinFloat, makePage, type Side } from './floated.ts';
import type { Reach } from './reach.ts';

/** The operations of a layout store over pages in floats. */
export type FloatedOps = Pick<Reach, 'toPage' | 'hookWindows'> & {
    /** Every page: the listed ones, then the pages in floats. */
    everyPage: () => Page[];
    /**
     * The page the reader is in, at the top of what the window draws: the page in the float the
     * reader is in, or the page on screen. In the window of a page in a float it is that page.
     */
    readerPage: () => Page;
    /** The page or float of the pane last pressed, while the window draws it (attention.ts). */
    pressedHost: () => Host | null;
    /**
     * The page a tab works on, whose files and tabs a view beside them follows: the page in the
     * float that draws the tab, or the page on screen.
     */
    pageAround: (tab: string) => Page;
    /** Where the window draws each page it draws, by the page's id (nested.ts, `drawnPages`). */
    drawnPages: () => Map<string, DrawnAt>;
    /** Whether a page may be shown at a pane of another in this window (nested.ts, `showable`). */
    mayShow: (host: string, nested: string) => boolean;
    /**
     * Go to a tab wherever it is held: in the window's drawing of its page or float, or with its
     * page put on screen when the window draws it nowhere; one in a float takes the keyboard.
     */
    goToTab: (tab: string) => void;
    /** The float the reader was in last, else the one in front (attention.ts, `lastFloat`). */
    lastFloat: () => Float | null;
    /** The free floats from the rearmost to the front. */
    floatStack: () => string[];
    /** Bring a free float in front of the others. */
    raiseFloat: (id: string) => void;
    /** Put a page of the list in a free float in the middle of the window, over the page shown. */
    floatPage: (id: string) => void;
    /** Make a float the last page of the list and show it. */
    makePage: (id: string) => void;
    /** Dock a float on an edge, joined to the float already docked there. */
    dockFloat: (id: string, edge: DockEdge) => void;
    /** Join a float's whole layout to a pane of a page or float, on an edge or in the middle. */
    joinFloat: (id: string, into: string, path: number[], side: Side) => void;
};

/** What the operations need of the factory beside the access object. */
export type FloatedGrounds = {
    attention: Attention;
    reach: Reach;
    builds: Builds;
    /** The float of a window that draws one float alone, or null for a window of the pages. */
    own: string | null;
    /** The listed page that was on screen before the one that is, or null. */
    previousPage: () => string | null;
    /** Show a page, a page in a float by going to its float. */
    switchPage: (id: string) => void;
    /** Make a tab the active one of its pane and bring the float that holds it into sight. */
    activate: (tab: string) => void;
    /** Ask that a tab take the keyboard. */
    askFocus: (tab: string) => void;
    /** Let a view that holds back what it keeps of its tab write it, before the tab moves. */
    settle: () => void;
    /** The pages with a workbench's layout kept for its folder under tab ids of its own. */
    keepJoined: (held: Pages, joined: Page) => Pages;
};

export function createFloated(access: LayoutAccess, grounds: FloatedGrounds): FloatedOps {
    const { attention, reach, own } = grounds;

    /** The page a float is, when the host with this id is that page or is drawn in it. */
    function floatedAround(id: string): Page | null {
        const float = floatAround(access.held(), own, id);
        return float === undefined ? null : pageOfFloat(float);
    }

    function floatThis(id: string): void {
        grounds.settle();
        const held = access.held();
        const label = t('ui.page_default', 1);
        const next = floatPage(held, id, grounds.previousPage(), label, grounds.builds);
        if (next === held) return;
        access.save(next);
        reach.toFloat(id);
    }

    function makeThis(id: string): void {
        grounds.settle();
        const held = access.held();
        const next = makePage(held, id, t('ui.page_default', held.pages.length + 1));
        if (next === held) return;
        attention.forgetTouched();
        access.save(next);
    }

    /**
     * Save the pages a float's join answered. A page in a float that joined another ends as a page:
     * what is remembered of it is forgotten, and a workbench's layout is kept for its folder.
     */
    function joined(id: string, into: string, next: Pages, shown: string | null): void {
        const held = access.held();
        const float = held.floats.find((one) => one.id === id);
        if (next === held || float === undefined) return;
        const page = pageOfFloat(float);
        attention.forgetPage(id);
        access.save(page === null ? next : grounds.keepJoined(next, page));
        if (shown !== null) attention.remembered(shown, into);
        attention.touchPane(into);
    }

    function goToTab(tab: string): void {
        const host = access.holding(tab);
        if (host === null) return;
        if (!reach.toDrawn(host.id)) grounds.switchPage(host.id);
        grounds.activate(tab);
        if (floatAround(access.held(), own, host.id) !== undefined) grounds.askFocus(tab);
    }

    /** The tab a float was left on. */
    function tabOf(id: string): string | null {
        const host = access.pageOf(id);
        return host === null ? null : reach.activeTab(host);
    }

    function dockFloat(id: string, edge: DockEdge): void {
        grounds.settle();
        const held = access.held();
        const next = dockOrJoin(
            held,
            id,
            edge,
            (float) => tabOf(float.id),
            (float) => reach.activePane({ id: float.id, workbench: float.workbench })
        );
        if (next === held) return;
        const into = next.floats.find(
            (float) => float.place.kind === 'dock' && float.place.edge === edge
        );
        if (into === undefined || into.id === id) access.save(next);
        else joined(id, into.id, next, tabOf(id));
    }

    function join(id: string, into: string, path: number[], side: Side): void {
        grounds.settle();
        const shown = tabOf(id);
        joined(id, into, joinFloat(access.held(), id, { into, path, side }, shown), shown);
    }

    return {
        toPage: reach.toPage,
        hookWindows: reach.hookWindows,
        everyPage: () => everyPage(access.held()),
        readerPage: () => floatedAround(attention.touched().id) ?? access.currentPage(),
        pressedHost: attention.pressed,
        pageAround: (tab) => {
            const holder = access.holding(tab);
            return (holder === null ? null : floatedAround(holder.id)) ?? access.currentPage();
        },
        drawnPages: () => drawnPages(access.held(), own),
        mayShow: (host, nested) => showable(access.held(), own, host, nested),
        goToTab,
        lastFloat: attention.lastFloat,
        floatStack: attention.stack,
        raiseFloat: attention.raise,
        floatPage: floatThis,
        makePage: makeThis,
        dockFloat,
        joinFloat: join
    };
}
