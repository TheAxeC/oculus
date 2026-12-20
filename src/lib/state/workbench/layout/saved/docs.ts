// Layer 2, client state. The hub's documents a saved rail page is given when it is restored. A page
// made from the config has its documents from navigation/arrangement.ts (`withDocs`); a saved page
// that lacks a listed document gains that document's tab here, once, pinned as the arrangement's
// tabs are, and the page records the ids of the tabs it has been given (`Page.docs`, a document of
// a workspace folder being `<folder>/<path>`), so a tab the reader closes stays closed. The same
// record holds the ids of the documents of oculus's own folder the page's arrangement shows, which
// saved/views.ts gives and this module keeps as they are.

import { docState, type DocEntry } from '../../navigation/catalogue.ts';
import { DOC_VIEW, instanceText, newInstance, panes, tabsOf } from '../instance.ts';
import { pinned, pinnedRun, type Instance, type Page, type Pages } from '../model.ts';
import { activate, insertInstance } from '../tree.ts';

/**
 * What a rail button's page is given: its arrangement key, the `docs:` entries of it, and its
 * arrangement as read, whose views saved/views.ts gives.
 */
export type DocSource = { page: string; docs: readonly DocEntry[]; node: unknown };

/** The ids of the documents a tab in the page already shows. */
function shownIds(page: Page): Set<string> {
    return new Set(
        tabsOf(page.workbench.root)
            .filter((tab) => tab.view === DOC_VIEW)
            .map((tab) => instanceText(tab.state, 'id'))
    );
}

/**
 * The page with the documents of `listed` it has not been given added, pinned, after the first tab
 * of its first leaf pane when that tab is pinned and before it otherwise, so the pinned tabs stay
 * first, in the list's order, and recorded as given. A document the page already shows
 * adds no second tab. The active tab stays active. The page itself when it has been given every
 * document.
 */
function documented(page: Page, listed: readonly DocEntry[]): Page {
    const given = new Set(page.docs ?? []);
    const fresh = listed.filter((entry) => !given.has(docState(entry).id));
    if (fresh.length === 0) return page;
    const shown = shownIds(page);
    const tabs: Instance[] = [];
    for (const entry of fresh) {
        const state = docState(entry);
        if (shown.has(state.id)) continue;
        shown.add(state.id);
        tabs.push(pinned(newInstance(DOC_VIEW, state)));
    }
    let root = page.workbench.root;
    const first = panes(root).at(0);
    if (first !== undefined) {
        const from = Math.min(1, pinnedRun(first.pane.tabs));
        tabs.forEach((tab, at) => {
            root = insertInstance(root, first.path, from + at, tab);
        });
        root = activate(root, first.pane.active);
    }
    const docs = [...new Set([...given, ...fresh.map((entry) => docState(entry).id)])];
    return { ...page, workbench: { ...page.workbench, root }, docs };
}

/**
 * The pages with every rail page given the documents its source lists that it has not been given. A
 * page no source names, and a page with nothing new, stay as they are; the pages themselves when
 * none changed.
 */
export function giveDocuments(held: Pages, sources: readonly DocSource[]): Pages {
    const pages = held.pages.map((page) => {
        const source = sources.find((one) => one.page === page.rail);
        return source === undefined ? page : documented(page, source.docs);
    });
    return pages.some((page, at) => page !== held.pages[at]) ? { ...held, pages } : held;
}
