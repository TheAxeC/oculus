// Layer 2, client state. What the reader last acted in, which is what an operation naming no page
// and no pane means: the instance each page was left on and the order its tabs were used in (the
// tab a session pressed on a card opens in, views/shared/card/card.ts), the page or float of the
// pane last pressed, the float the reader was in last and which free float is in front, the pane
// the last openBeside made, and the tabs of views opened for something each page received, whose
// pane the next such view lands in (layout/open/landing.ts).
//
// None of it is saved. A reload opens a view in the first pane, which is where an arrangement with
// one pane puts it anyway, and nothing about the arrangement itself is lost; keeping it out of the
// saved envelope is also what lets two browsers hold the same arrangement and be in different
// places in it.

import { findInstance } from '../instance.ts';
import type { LayoutAccess } from '../access.ts';
import {
    everyPage,
    hostsOf,
    isPage,
    samePath,
    type Float,
    type Host,
    type Layout,
    type Page
} from '../model.ts';
import { drawnRoot, floatAround, showsPage } from '../nested.ts';
import { raised, stackOf } from './float/floated/front.ts';

/**
 * The instance the last openBeside made on a page, and the one that was being read when the pane
 * was split off, so a second view asked for beside the one being read joins the pane the first one
 * made rather than splitting again.
 */
export type Beside = { made: string; from: string | null };

/**
 * Where the reader last acted, as one cell the caller owns: the page a view opened with no page
 * named lands in (`page`), the page or float of the pane last pressed (`host`), the float the
 * reader was in last (`float`), and the free floats in the order they were pressed or gone to
 * (`front`). The factory hands in a cell of its own so that what is drawn from where the reader is
 * redraws when a press moves it; a caller that draws nothing from it takes `NOWHERE`'s copy and
 * never sees the difference.
 */
export type Touched = {
    page: string | null;
    host: string | null;
    float: string | null;
    front: string[];
};

/** The cell of a window where nothing was pressed yet. */
export const NOWHERE: Readonly<Touched> = Object.freeze({
    page: null,
    host: null,
    float: null,
    front: []
});

export type Attention = {
    /** The instance activated last on a page. */
    active: (page?: string) => string | null;
    /** Remember which instance a page was last left on. */
    remembered: (id: string | null, page?: string) => void;
    /** The tabs of a page that were activated and are still on it, the one activated last first. */
    used: (page?: string) => string[];
    /**
     * The page the reader is in, which is what a view opened by anything naming no page lands in: a
     * page on screen or drawn in one, or a page in a float.
     */
    touched: () => Page;
    /**
     * The page or float a view asked for beside the tab being read opens in: the float that is no
     * page holding `asker`, or the one the reader's last press was in when no asker is named, and
     * the page the reader is in otherwise.
     */
    reading: (asker?: string) => Host;
    /**
     * The page or float of the pane last pressed or focused, while the window draws it; null before
     * any press. A pane drawn anew, as when it is maximised, leaves it as it is.
     */
    pressed: () => Host | null;
    /** The reader acted in a pane of this page or float. */
    touchPane: (id: string) => void;
    /**
     * The float the reader was in last, else the free float in front, else the first docked one,
     * else the first of any; null with no float.
     */
    lastFloat: () => Float | null;
    /** The free floats from the rearmost to the front. */
    stack: () => string[];
    /** Bring a free float in front of the others; any other id changes nothing. */
    raise: (id: string) => void;
    /** Forget the pane last acted in, whichever page it was on. */
    forgetTouched: () => void;
    /**
     * Forget the pane last acted in unless it is on this page; for a float, only when it is on a
     * page drawn inside the float.
     */
    forgetTouchedOutside: (page: string | undefined) => void;
    /** Forget everything held about one page, which is what closing it means here. */
    forgetPage: (id: string) => void;
    /** Forget every page, which is what a load starting from the strip means. */
    clear: () => void;
    /** What the last openBeside made on a page, or nothing when it has made none. */
    beside: (page: string) => Beside | undefined;
    /** Remember the pane an openBeside made on a page. */
    rememberBeside: (page: string, held: Beside) => void;
    /** The pane the last openBeside made, while a view asked for beside one is still beside it. */
    besidePath: (tree: Layout, page: string) => number[] | null;
    /** The tabs of views opened for something a page received, oldest first. */
    received: (page: string) => string[];
    /**
     * Remember a tab of a view opened for something a page received. The ids no longer on the
     * page's tree are let go at the same time, so the list holds what the page still shows.
     */
    rememberReceived: (page: string, id: string, tree: Layout) => void;
};

/**
 * `own` is the float of a window that draws one float alone, whose reader is in that float from the
 * start, or null for a window of the pages.
 */
export function createAttention(
    access: LayoutAccess,
    where: Touched = { ...NOWHERE },
    own: string | null = null
): Attention {
    /**
     * The instance activated last on each page, which is what makes one of its panes the active
     * one, keyed by page id so returning to a page finds the pane it was left on.
     */
    const lastActive: Record<string, string | null> = {};

    /** The tabs activated on each page, the one activated last first, keyed by page id. */
    const lastUsed = new Map<string, string[]>();

    /** The pane the last openBeside made on each page, keyed by page id. */
    const lastBeside = new Map<string, Beside>();

    /** The tabs of views opened for something each page received, oldest first, by page id. */
    const lastReceived = new Map<string, string[]>();

    function active(page?: string): string | null {
        const held = access.at(page);
        return held === null ? null : (lastActive[held.id] ?? null);
    }

    /**
     * Remember the instance a page was left on, and put it first among the tabs the page used; a
     * tab no longer on the page is let go at the same time.
     */
    function remembered(id: string | null, page?: string): void {
        const held = access.at(page);
        if (held === null) return;
        lastActive[held.id] = id;
        if (id === null) return;
        const tree = held.workbench.root;
        const kept = (lastUsed.get(held.id) ?? []).filter(
            (one) => one !== id && findInstance(tree, one) !== null
        );
        lastUsed.set(held.id, [id, ...kept]);
    }

    function used(page?: string): string[] {
        const held = access.at(page);
        if (held === null) return [];
        const tree = held.workbench.root;
        return (lastUsed.get(held.id) ?? []).filter((one) => findInstance(tree, one) !== null);
    }

    /**
     * The page the reader is in: the one shown at the pane last pressed or focused, and the page on
     * screen before any pane has been, when that pane's page is gone or drawn nowhere in the
     * window, or when the strip has been switched since. It is what a view opened by anything that
     * names no page lands in, so a card pressed inside a shown page, or inside a page in a float,
     * opens its tab on that page. A float that is no page is never the answer: a press in one
     * leaves this on the page it was on, or on the page on screen when that was a page in a float.
     */
    function touched(): Page {
        const held = access.held();
        const pages = everyPage(held);
        const pressed = pages.find((page) => page.id === where.page);
        if (pressed !== undefined && drawnRoot(held, own, pressed.id) !== undefined) return pressed;
        return pages.find((page) => page.id === own) ?? access.currentPage();
    }

    function reading(asker?: string): Host {
        const id = asker === undefined ? where.host : access.holding(asker)?.id;
        const host = id === null || id === undefined ? null : access.pageOf(id);
        return host !== null && !isPage(host) ? host : touched();
    }

    function pressed(): Host | null {
        const host = where.host === null ? null : access.pageOf(where.host);
        if (host === null) return null;
        return drawnRoot(access.held(), own, host.id) === undefined ? null : host;
    }

    /**
     * The reader acted in a pane of this page or float. It is not saved: a load starts from the
     * page on screen.
     */
    function touchPane(id: string): void {
        const host = access.pageOf(id);
        if (host === null) return;
        const inFloat = (one: string): Float | undefined => floatAround(access.held(), own, one);
        where.host = id;
        where.float = inFloat(id)?.id ?? where.float;
        if (isPage(host)) where.page = id;
        // In a float that is no page a view with no place asked for goes to the page on screen, so
        // the page in a float the reader was in is let go; a page drawn on the screen is kept.
        else if (where.page !== null && inFloat(where.page) !== undefined) where.page = null;
    }

    function free(): Float[] {
        return access.held().floats.filter((float) => float.place.kind === 'free');
    }

    function stack(): string[] {
        return stackOf(
            where.front,
            free().map((float) => float.id)
        );
    }

    function raise(id: string): void {
        const now = stack();
        if (now.includes(id) && now.at(-1) !== id) where.front = raised(where.front, now, id);
    }

    function lastFloat(): Float | null {
        const { floats } = access.held();
        const front = stack().at(-1);
        return (
            floats.find((float) => float.id === (where.float ?? own)) ??
            floats.find((float) => float.id === front) ??
            floats.find((float) => float.place.kind === 'dock') ??
            floats.at(0) ??
            null
        );
    }

    function forgetTouched(): void {
        where.page = null;
        where.host = null;
    }

    /**
     * Forget the pane last acted in unless it is on this page: what hid the rest hid it too. A
     * part hidden in a float hides nothing of the page on screen, so only a pane drawn inside that
     * float is forgotten there.
     */
    function forgetTouchedOutside(page: string | undefined): void {
        const id = access.at(page)?.id;
        if (id === undefined || where.page === null || where.page === id) return;
        const inFloat = access.held().floats.some((float) => float.id === id);
        if (!inFloat || showsPage(hostsOf(access.held()), id, where.page)) forgetTouched();
    }

    function forgetPage(id: string): void {
        // eslint-disable-next-line @typescript-eslint/no-dynamic-delete -- a Map here would change the shape every reader of this record depends on
        delete lastActive[id];
        lastUsed.delete(id);
        lastBeside.delete(id);
        lastReceived.delete(id);
    }

    function clear(): void {
        // eslint-disable-next-line @typescript-eslint/no-dynamic-delete -- a Map here would change the shape every reader of this record depends on
        for (const id of Object.keys(lastActive)) delete lastActive[id];
        lastUsed.clear();
        lastBeside.clear();
        lastReceived.clear();
    }

    function beside(page: string): Beside | undefined {
        return lastBeside.get(page);
    }

    function rememberBeside(page: string, held: Beside): void {
        lastBeside.set(page, held);
    }

    /**
     * The pane the last openBeside made, while the instance it made is still on the page and not in
     * the pane of the instance it was opened beside: a tab dragged back into the pane being read is
     * beside nothing, so the next view asked for beside it splits again.
     */
    function besidePath(tree: Layout, page: string): number[] | null {
        const held = lastBeside.get(page);
        if (held === undefined) return null;
        const made = findInstance(tree, held.made);
        if (made === null) return null;
        const from = held.from === null ? null : findInstance(tree, held.from);
        if (from !== null && samePath(made.path, from.path)) return null;
        return made.path;
    }

    function received(page: string): string[] {
        return [...(lastReceived.get(page) ?? [])];
    }

    function rememberReceived(page: string, id: string, tree: Layout): void {
        const kept = (lastReceived.get(page) ?? []).filter(
            (held) => held !== id && findInstance(tree, held) !== null
        );
        lastReceived.set(page, [...kept, id]);
    }

    return {
        active,
        remembered,
        used,
        touched,
        reading,
        pressed,
        touchPane,
        lastFloat,
        stack,
        raise,
        forgetTouched,
        forgetTouchedOutside,
        forgetPage,
        clear,
        beside,
        rememberBeside,
        besidePath,
        received,
        rememberReceived
    };
}
