// Layer 2, client state. The operations over whole pages, built beside the layout factory and
// handed its access object: a page made, shown, named, closed, made again from its rail button's
// arrangement, every page reset, and a page shown inside another. A page in a float is a page here
// as a listed one is: it is named, closed and made again where it is, and showing it is going to
// its float (reach.ts), so the page on screen stays. What puts a page in a float and back is
// store.ts's.

import type { FloatSpec } from '../pages.ts';
import {
    everyPage,
    mapPages,
    newPage,
    type Edge,
    type Instance,
    type Page,
    type Pages
} from '../../../model.ts';
import type { LayoutAccess } from '../../../access.ts';
import type { Attention } from '../../attention.ts';
import {
    clearPage,
    embedPage as embedIn,
    showable,
    unembedPage as unembedIn
} from '../../../nested.ts';
import { tabsOf } from '../../../instance.ts';
import { settleFocus } from '../../../workbench.ts';
import { defaultBeside, rebuiltPage, resetAll, withoutHeld, type Builds } from '../pages.ts';
import { parseArrangement } from '../../../../navigation/arrangement.ts';
import { arrangedPages, resetPlan, type RailSource } from '../../../../navigation/pages.ts';
import { t } from '../../../../../shared/words/text.ts';

/** The page operations of a layout store. */
export type PageList = {
    openPage: (label: string) => void;
    /** Show a page: a listed one on the screen, a page in a float by going to its float. */
    switchPage: (id: string) => void;
    renamePage: (id: string, label: string) => void;
    closePage: (id: string) => void;
    embedPage: (nested: string, path: number[], edge: Edge, page?: string) => void;
    unembedPage: (path: number[], page?: string) => void;
    /**
     * Rebuild one page from a rail button's arrangement: its tabs made fresh, its id and rail key
     * kept, its name the button's words, a unique view it names moved in from the page or float
     * holding it; a page in a float is rebuilt there. Answers whether it was rebuilt; an id naming
     * no page or an arrangement that does not parse changes nothing.
     */
    resetPage: (id: string, source: RailSource) => boolean;
    /**
     * Rebuild every saved page a rail button carries the key of from that button's arrangement
     * and remove every saved page carrying a key no button carries (navigation/pages.ts's
     * resetPlan). A page with no rail key keeps its tabs, except a unique view an arrangement
     * names, which moves to the page or float made from it; a workbench keeps every tab. A page in
     * a float is a page of the list again, and one of the reader's own keeps every tab. The floats
     * that are no page are replaced by the shipped ones. Answers whether anything changed.
     */
    resetPages: (rail: readonly RailSource[], floats: FloatSpec[]) => boolean;
};

/** What the page operations need of the factory beside the access object. */
export type PageListGrounds = {
    attention: Attention;
    builds: Builds;
    /** The float of a window that draws one float alone, or null for a window of the pages. */
    own: string | null;
    /** Forget what closed tabs held. */
    forgetTabs: (tabs: readonly Instance[]) => void;
    /** The pages with the layout of a workbench that is about to close kept for its folder. */
    keepClosed: (held: Pages, closing: Page) => Pages;
    /** Go to a float; false when the id names none. */
    toFloat: (id: string) => boolean;
};

export function createPageList(access: LayoutAccess, grounds: PageListGrounds): PageList {
    const { attention, builds } = grounds;

    /** The page with this id, listed or in a float. */
    function pageWith(id: string): Page | undefined {
        return everyPage(access.held()).find((page) => page.id === id);
    }

    /**
     * A new page, on the default workbench, made current. A unique view a page or float holds is
     * left out of it, so the new page is one empty pane then.
     */
    function openPage(label: string): void {
        const held = access.held();
        const page = withoutHeld(held, newPage(label), builds);
        access.save({ ...held, pages: [...held.pages, page], current: page.id });
    }

    /**
     * Show a page. A page in a float is shown there and the page on screen stays. An id naming no
     * page changes nothing.
     */
    function switchPage(id: string): void {
        const held = access.held();
        if (!held.pages.some((page) => page.id === id)) {
            if (pageWith(id) !== undefined) grounds.toFloat(id);
            return;
        }
        // The pane the reader was in belonged to the page that was on screen, so a view opened next
        // lands in the page switched to until a pane of this one is pressed.
        attention.forgetTouched();
        access.save({ ...held, current: id });
    }

    /** Give a page another name. */
    function renamePage(id: string, label: string): void {
        access.save(
            mapPages(access.held(), (page) => (page.id === id ? { ...page, label } : page))
        );
    }

    /**
     * Close a page, with every tab on it. The page after it in the list becomes current, or the
     * one before it when it was the last; closing the only page leaves one fresh default page,
     * since a workbench with no page to render is nothing at all, its pane empty when a float holds
     * the unique view it starts on. A page in a float goes with its float and the page on screen
     * stays. Every tab of the page's own tree is forgotten as its own close would forget it, after
     * a folder page's layout and its tabs' states are kept by its folder; a page one of its leaves
     * shows is still held, so the tabs of that page are not the closed page's and keep what they
     * hold.
     */
    function closePage(id: string): void {
        const closing = pageWith(id);
        if (closing === undefined) return;
        const held = access.held();
        const at = held.pages.findIndex((page) => page.id === id);
        attention.forgetPage(id);
        const pages = held.pages.filter((page) => page.id !== id);
        const floats = held.floats.filter((float) => float.id !== id);
        const kept = grounds.keepClosed(held, closing);
        const left: Pages =
            pages.length === 0
                ? { ...kept, ...defaultBeside(t('ui.page_default', 1), floats, builds) }
                : {
                      ...kept,
                      pages,
                      floats,
                      current:
                          held.current === id
                              ? pages[Math.min(at, pages.length - 1)].id
                              : held.current
                  };
        // A page that is gone is shown nowhere: every leaf naming it is taken out, so no tree is
        // left pointing at a page nobody holds.
        access.save(clearPage(left, id));
        grounds.forgetTabs(tabsOf(closing.workbench.root));
    }

    /**
     * Show another page at the pane or page leaf at `path`, splitting it to the named edge. Nothing
     * changes when the page may not be shown there: the host itself, a page that shows the host, a
     * page already drawn somewhere on the screen, or a page or host in a float.
     */
    function embedPage(nested: string, path: number[], edge: Edge, page?: string): void {
        const host = access.at(page);
        const held = access.held();
        if (host === null || !showable(held, grounds.own, host.id, nested)) return;
        const next = embedIn(held, host.id, path, edge, nested);
        if (next !== held) access.save(next);
    }

    /** Take the page leaf at `path` out of a page's tree, its space going back to its neighbour. */
    function unembedPage(path: number[], page?: string): void {
        const id = access.at(page)?.id;
        if (id === undefined) return;
        const current = access.workbench(id);
        const root = unembedIn(current.root, path);
        if (root === current.root) return;
        access.apply(settleFocus({ ...current, root }), id);
    }

    /**
     * One page made again from a rail button's arrangement: fresh instances, the id kept so a page
     * showing it keeps showing it, the rail key kept so the button still reaches it, and the
     * button's words as its name. What its old tabs held is forgotten as closing them would, and a
     * unique view the arrangement names is moved in from the page or float holding it.
     */
    function resetPage(id: string, source: RailSource): boolean {
        const found = pageWith(id);
        const next = parseArrangement(source.node);
        if (found === undefined || next === null) return false;
        attention.forgetPage(id);
        attention.forgetTouched();
        access.save(rebuiltPage(access.held(), id, source.label, next, builds));
        grounds.forgetTabs(tabsOf(found.workbench.root));
        return true;
    }

    /**
     * Every rail page made again from its button's arrangement, and every page of a button that is
     * gone removed, in one save. A removed page is shown nowhere afterwards, as closing it leaves
     * it, and the page on screen moves to the first page left when it was one of them. The pages
     * are made first, then the floats, and a unique view an arrangement or a float names is moved
     * in from a page that is kept; the first place to name it keeps it.
     */
    function resetPages(rail: readonly RailSource[], shipped: FloatSpec[]): boolean {
        const held = access.held();
        const plan = resetPlan(everyPage(held), rail);
        const changes = plan.rebuilt.length + plan.removed.length + held.floats.length;
        if (changes + shipped.length === 0) return false;
        const arranged = arrangedPages(plan.rebuilt, rail);
        const next = resetAll(held, plan, arranged, shipped, t('ui.page_default', 1), builds);
        const gone = [
            ...plan.rebuilt,
            ...plan.removed,
            ...held.floats.filter((float) => float.page === undefined)
        ];
        for (const one of gone) attention.forgetPage(one.id);
        attention.forgetTouched();
        access.save(next);
        grounds.forgetTabs(gone.flatMap((one) => tabsOf(one.workbench.root)));
        return true;
    }

    return {
        openPage,
        switchPage,
        renamePage,
        closePage,
        embedPage,
        unembedPage,
        resetPage,
        resetPages
    };
}
