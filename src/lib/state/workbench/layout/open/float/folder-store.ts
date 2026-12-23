// Layer 2, client state. The operations that open, remake and keep folder pages, built beside the
// layout factory and handed its access object. A folder page is a page with a `folder`
// (folder-pages.ts holds the pure half); the state each of its tabs holds in the ui store goes with
// it, since the Files root, the Search folder and the other limits of a tab live there: `states`,
// by instance id.
//
// A folder page opened for a folder that has one open is shown. One opened for a folder with a
// layout kept is made from that layout, its tabs' ui states written back under the same ids, or
// under ids of their own when a page or a float holds one of the kept ids. Any other is made from
// the arrangement the caller builds. Closing a folder page keeps its layout and the states its tabs
// held, except the source tabs, whose draft is the file's text and is read from the disk again, and
// the tabs holding unsaved text. A Terminal tab is kept without the terminals its close ended. The
// layouts kept are read with `keptWorkbenches`, and one is dropped by `forgetKept` or a folder's
// reset alone.

import { emptyTab, TERMINAL_VIEW } from '../../../../sessions/terminal/terminal-tabs.ts';
import { tabsOf } from '../../instance.ts';
import type { LayoutAccess } from '../../access.ts';
import {
    emptyPane,
    everyPage,
    newPage,
    type FolderItem,
    type FolderRef,
    type Instance,
    type KeptWorkbench,
    type Page,
    type Pages,
    type Workbench
} from '../../model.ts';
import { settlePageLeaves } from '../../nested.ts';
import { restate } from '../../tree.ts';
import {
    folderPageOf,
    keptFor,
    pageFromKept,
    withFreshIds,
    withKept,
    withoutKept
} from './folder-pages.ts';
import { rebuiltPage, withPage, type Builds } from './pages.ts';

/** The view of a source tab, whose draft holds the text of its file. */
const SOURCE_VIEW = 'source';

/** An arrangement for a folder page with the ui state each of its tabs starts with, by tab id. */
export type FolderLayout = { workbench: Workbench; states: Record<string, unknown> };

/** What opening a folder page is asked for. */
type FolderSpec = {
    folder: FolderRef;
    /** The page's words when it is made. */
    label: string;
    /** The view that opens first in the documents pane, which the opener opens on a new page. */
    item?: FolderItem;
    /** The arrangement of a page made from nothing, asked only when nothing is open or kept. */
    make: () => FolderLayout | null;
};

/**
 * How a folder page came to be on screen: `open` when the folder's page was open and is shown,
 * `kept` when it was made from its kept layout, `made` when it was made from the arrangement.
 */
type FolderOpened = { id: string; how: 'open' | 'kept' | 'made' };

/** The folder page operations of a layout store. */
export type FolderOps = {
    /**
     * Show the page of a folder: the open one, else one made from the layout kept for the folder,
     * else one made from the arrangement `make` builds, with the unique views it names taken in
     * from where they are held. Null when nothing could be made.
     */
    openFolderPage: (spec: FolderSpec) => FolderOpened | null;
    /**
     * Make a folder page again from an arrangement: its tabs fresh, its id, words, folder and item
     * kept, the layout kept for its folder dropped. Answers whether it was remade; an id naming no
     * folder page changes nothing.
     */
    resetFolderPage: (id: string, layout: FolderLayout) => boolean;
    /** The page that belongs to a folder, or null. */
    folderPage: (folder: FolderRef) => Page | null;
    /** The layouts kept of closed folder pages, the one closed longest ago first. */
    keptWorkbenches: () => readonly KeptWorkbench[];
    /** Drop the layout kept for a folder; answers whether one was kept. */
    forgetKept: (folder: FolderRef) => boolean;
    /** The pages with the layout of a folder page that is about to close kept for its folder. */
    keepClosed: (held: Pages, closing: Page) => Pages;
    /**
     * The pages with the layout of a folder page in a float that joined another float kept for its
     * folder, as `keepClosed` keeps it but with tab ids of its own, since the tabs themselves went
     * on into the float it joined.
     */
    keepJoined: (held: Pages, joined: Page) => Pages;
};

/** What the folder operations need of the factory beside the access object. */
export type FolderHooks = {
    /** Show a page, a page in a float by going to its float. */
    switchPage: (id: string) => void;
    /** Forget which pane the reader last touched. */
    forgetTouched: () => void;
    /** Forget what closed tabs held. */
    forgetTabs: (tabs: readonly Instance[]) => void;
    /** Forget what a page that is gone held. */
    forgetPage: (id: string) => void;
};

export function createFolderOps(
    access: LayoutAccess,
    builds: Builds,
    hooks: FolderHooks
): FolderOps {
    /** Write the states of the tabs a tree holds into the ui store, under the tabs' ids. */
    function write(root: Workbench['root'], states: Record<string, unknown>): void {
        for (const tab of tabsOf(root)) {
            if (Object.hasOwn(states, tab.id)) access.ui.setInstanceState(tab.id, states[tab.id]);
        }
    }

    /**
     * The page a kept layout makes, with the states of its tabs under the ids the page gives them:
     * the ids it was closed with, else fresh ones when a page or a float holds one of them. Null
     * only when the kept layout cannot make a page even with ids of its own.
     */
    function revive(
        held: Pages,
        entry: KeptWorkbench,
        page: Page
    ): { restored: Page; states: Record<string, unknown> } | null {
        const same = pageFromKept(held, entry, page, builds);
        if (same !== null) return { restored: same, states: entry.states };
        const fresh = withFreshIds(entry, () => crypto.randomUUID());
        const made = pageFromKept(held, fresh, page, builds);
        return made === null ? null : { restored: made, states: fresh.states };
    }

    function openFolderPage(spec: FolderSpec): FolderOpened | null {
        const held = access.held();
        const open = folderPageOf(held, spec.folder);
        if (open !== null) {
            hooks.switchPage(open.id);
            return { id: open.id, how: 'open' };
        }
        hooks.forgetTouched();
        const item = spec.item === undefined ? {} : { item: spec.item };
        const page: Page = {
            ...newPage(spec.label, { root: emptyPane() }),
            folder: spec.folder,
            ...item
        };
        const entry = keptFor(held, spec.folder);
        const revived = entry === null ? null : revive(held, entry, page);
        if (revived !== null) {
            const { restored, states } = revived;
            write(restored.workbench.root, states);
            const next = withoutKept(held, spec.folder);
            access.save(
                settlePageLeaves({
                    ...next,
                    pages: [...next.pages, restored],
                    current: restored.id
                })
            );
            return { id: restored.id, how: 'kept' };
        }
        const layout = spec.make();
        if (layout === null) return null;
        const made: Page = { ...page, workbench: layout.workbench };
        const next = withoutKept(withPage(held, made, builds), spec.folder);
        const placed = next.pages.find((one) => one.id === made.id);
        if (placed === undefined) return null;
        write(placed.workbench.root, layout.states);
        access.save(next);
        return { id: made.id, how: 'made' };
    }

    function resetFolderPage(id: string, layout: FolderLayout): boolean {
        const held = access.held();
        const found = everyPage(held).find((one) => one.id === id);
        if (found?.folder === undefined) return false;
        hooks.forgetPage(id);
        hooks.forgetTouched();
        const next = withoutKept(
            rebuiltPage(held, id, found.label, layout.workbench, builds),
            found.folder
        );
        const placed = everyPage(next).find((one) => one.id === id);
        if (placed === undefined) return false;
        hooks.forgetTabs(tabsOf(found.workbench.root));
        write(placed.workbench.root, layout.states);
        access.save(next);
        return true;
    }

    /** Whether a tab's ui state is kept with the layout: not a file's draft, not unsaved text. */
    function keepsState(tab: Instance): boolean {
        return tab.view !== SOURCE_VIEW && !access.ui.unsaved(tab.id);
    }

    function forgetKept(folder: FolderRef): boolean {
        const held = access.held();
        const next = withoutKept(held, folder);
        if (next === held) return false;
        access.save(next);
        return true;
    }

    function keepJoined(held: Pages, joined: Page): Pages {
        const { folder } = joined;
        const entry = folder === undefined ? null : keptFor(keepClosed(held, joined), folder);
        return entry === null
            ? held
            : withKept(
                  held,
                  withFreshIds(entry, () => crypto.randomUUID())
              );
    }

    function keepClosed(held: Pages, closing: Page): Pages {
        if (closing.folder === undefined) return held;
        const tabs = tabsOf(closing.workbench.root);
        const states: Record<string, unknown> = {};
        for (const tab of tabs) {
            const state = access.ui.instanceState(tab.id);
            if (state !== undefined && keepsState(tab)) states[tab.id] = state;
        }
        let root = closing.workbench.root;
        for (const tab of tabs) {
            if (tab.view === TERMINAL_VIEW) root = restate(root, tab.id, emptyTab(tab.id));
        }
        const entry: KeptWorkbench = {
            folder: closing.folder,
            workbench: { ...closing.workbench, root },
            states
        };
        return withKept(held, entry);
    }

    return {
        openFolderPage,
        resetFolderPage,
        folderPage: (folder) => folderPageOf(access.held(), folder),
        keptWorkbenches: () => access.held().kept ?? [],
        forgetKept,
        keepClosed,
        keepJoined
    };
}
