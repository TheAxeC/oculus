// Layer 2, client state. The store half of the layout: the pages the shell is rendering now, and
// their persistence. The trees themselves, their types and every operation on them are
// state/workbench/layout, which has no runes in it; this module is the one place an arrangement is
// reactive and the one place it is saved.
//
// The saved unit is every page: each one a whole workbench (one tree and the maximised pane, if
// there is one) with a name and the rail button it came from, which page is on screen, and the
// floats beside the pages: each a whole workbench too, drawn over every page and addressed by its
// id wherever a page id is taken. A page in a float (`Float.page`) is that page still, and stands
// in no page list while it is there. The window strip's dock toggles hide the float docked on an
// edge, which the saved unit records; a change that docks a float on a hidden edge, or shows
// another tab in the float there, shows the edge again (`settleHidden` of layout/model.ts).
//
// Every operation that names a path names the page it addresses, and the page on screen is what it
// means when it names none, so a caller that knows nothing of pages reads and writes the one on
// screen. Every change reaches the store through apply() or savePages(), which are also what save,
// so neither an arrangement nor a page is changed without being written down. A page made current
// is stamped with the time (`shown`), by a save or a load, whose stamp the next save writes.
//
// What the factory keeps is the reactive page list and the write path over it. Everything a caller
// does to the instances in that list is built beside the factory, one module per concern under
// state/workbench/layout, and is handed the access object below: the page list, the floats and the
// pages in them, the tabs on a page, the tabs closed last, what the reader last acted in, where a
// view asked for lands, a view opened clear of one instance, the file browser's ask, and the
// storage. None of them holds an arrangement in a rune (the closed-tab list and the armed keep hold
// only their own lists), so none of them is a second place an arrangement can change. Every
// operation is run under its own name, and the last one that saved is run again on an arrangement
// another page saved over it, its path arguments named again there by what they held
// (layout/saved/rerun.ts).

import {
    dockedAt,
    edgeHidden,
    isPage,
    settleHidden,
    shownFloats,
    stampShown,
    withHidden,
    type DockEdge
} from './layout/model.ts';
import { createArmedKeeps, type ArmedKeep } from './layout/open/armed-keep.svelte.ts';
import { createRailPages } from './layout/open/float/rail-pages.ts';
import { createReopen, type Reopen } from './layout/tabs/reopen.svelte.ts';
import type { Load } from './layout/saved/load.ts';
import { createRuns } from './layout/saved/rerun.ts';
import type { UiStore } from './ui.svelte.ts';
import type { PageStateStore } from '../shared/stores/page-state.svelte.ts';
import type { HubVocabs } from '../../data/model/index.ts';
import {
    NOWHERE,
    createAttention,
    createAway,
    createFloated,
    createInstances,
    createOpening,
    createPageList,
    createReach,
    createShowDeck,
    createShowPlaced,
    createShowInFiles,
    createFloatOps,
    createFolderOps,
    createLoad,
    createStorage,
    defaultPages,
    expand,
    findInstance,
    focusedPane,
    fold,
    hostsOf,
    maximise,
    resize,
    restore,
    setLocked,
    setRowHidden,
    writeHost,
    type Away,
    type Builds,
    type DocSource,
    type Float,
    type FloatedOps,
    type FloatOps,
    type FloatSpec,
    type Focus,
    type FolderOps,
    type Host,
    type Instance,
    type Instances,
    type KeepRule,
    type LayoutAccess,
    type Layout,
    type OpenOptions,
    type Opening,
    type ShowDeck,
    type ShowInFiles,
    type TabMemory,
    type Page,
    type PageList,
    type Pages,
    type Touched,
    type PlaceRule,
    type UniqueRule,
    type ViewId,
    type Workbench
} from './layout/index.ts';
import { TERMINAL_VIEW } from '../sessions/terminal/terminal-tabs.ts';

export type { OpenOptions };

/** What a reader given the id of a page the list does not hold is answered with. */
const GONE: Workbench = { root: { kind: 'pane', tabs: [], active: '' } };

/** The pages one client is rendering, and their persistence. */
export type LayoutStore = Omit<Instances, 'forgetTabs'> &
    Reopen &
    FloatOps &
    FloatedOps &
    PageList &
    Omit<FolderOps, 'keepClosed' | 'keepJoined'> &
    Pick<Load, 'loadLayout' | 'workspaceOpened' | 'workspaceAnswered' | 'workspaceCarried'> & {
        currentPage: () => Page;
        /** The page list, without the pages in floats. */
        pages: () => Page[];
        /** The page with this id, listed or in a float; the id of any other float names none. */
        pageOf: (id: string) => Page | null;
        /** The floats, in the order they were made. */
        floats: () => Float[];
        /** The floats the window draws: every one but a float docked on a hidden edge. */
        shownFloats: () => Float[];
        /**
         * Answer once every save of the layout is answered, which a window that closes itself after
         * a change waits for: a browser drops the requests of a page it closes. The answer is
         * whether the server holds the layout as this page shows it.
         */
        saved: () => Promise<boolean>;
        /** Whether the float docked on an edge is hidden by its toggle. */
        dockHidden: (edge: DockEdge) => boolean;
        /**
         * Hide the float docked on an edge, or show it again: VS Code's Toggle Primary Side Bar,
         * Panel and Secondary Side Bar. An edge no float is docked on changes nothing.
         */
        toggleDock: (edge: DockEdge) => void;
        /** Every page and every float as a host, pages first: what a walk over every tab needs. */
        hosts: () => Host[];
        /** The page or float with this id. */
        hostOf: (id: string) => Host | null;
        /** The page or float whose tree holds this instance, or null when none does. */
        holding: (id: string) => Host | null;
        touchPane: (page: string) => void;
        /**
         * Whether a copy of this tab can open in a window of its own: a Terminal tab cannot, and
         * neither can an instance of a unique view, which is held once.
         */
        copiesToWindow: (id: string) => boolean;
        workbench: (page?: string) => Workbench;
        layout: (page?: string) => Layout;
        /** The instance the next view opened would join, which is the pane it would open into. */
        openingInstance: () => Instance | null;
        /**
         * Whether the saved arrangement has been read, which a page of the app draws nothing
         * before.
         */
        loaded: () => boolean;
        /** Stop taking the arrangement another page saves, which a load began. */
        stopFollowing: () => void;
        /**
         * Show the page of one rail button, made from its arrangement the first time and switched
         * to after that. A unique view the arrangement names is moved into the page from the page
         * or float holding it. It answers whether a page is on screen for the button.
         */
        openRailPage: (key: string, label: string, raw: unknown) => boolean;
        /**
         * Put the first rail page on screen in place of the default page, on a browser that had no
         * saved layout and has changed nothing since. Anywhere else it changes nothing.
         */
        startOnRailPage: (key: string, label: string, raw: unknown, floats: FloatSpec[]) => void;
        /**
         * Whether a browser with no saved layout still waits for the rail list to choose its first
         * page, so the shell draws no page until it has; false once a page was chosen or saved.
         */
        startingFresh: () => boolean;
        /** The rail list came and names no page: the default page stays, and is drawn. */
        keepDefaultPage: (floats: FloatSpec[]) => void;
        /**
         * Give every rail page what it has not been given: the hub's documents its source lists, a
         * tab after the page's first tab, and the views and the documents of Oculus's own folder
         * its arrangement shows: a view after the view the arrangement shows just before it, a
         * document after the nearest tab before it in the arrangement that the page holds. Each is
         * recorded, so a tab the reader closes is not given again.
         */
        giveDocuments: (sources: readonly DocSource[]) => void;
        /**
         * The id of the page that was on screen before the one on screen now, while that page is
         * still in the list; null on a fresh load and after it was closed. It is not saved.
         */
        previousPage: () => string | null;
        apply: (next: Workbench, page?: string) => void;
        change: (edit: (tree: Layout) => Layout, page?: string) => void;
        maximisePane: (path: number[], page?: string) => void;
        restorePanes: (page?: string) => void;
        foldPane: (path: number[], page?: string) => void;
        expandChild: (path: number[], index: number, page?: string) => void;
        /** Give the children of the split at `path` new shares, as a drag of a sash does. */
        resizeSplit: (path: number[], sizes: number[], page?: string) => void;
        /** Lock the pane at `path`, or unlock it. */
        lockPane: (path: number[], locked: boolean, page?: string) => void;
        /** Hide the tab row of the pane at `path`, or show it again. */
        hideTabRow: (path: number[], hidden: boolean, page?: string) => void;
        focused: (page?: string) => Focus | null;
        openView: Opening['openView'];
        openBeside: Opening['openBeside'];
        openInPane: Opening['openInPane'];
        /** How the Views catalogue opens a view on its own page without covering itself. */
        openAway: Away['openAway'];
        openNextTo: Away['openNextTo'];
        moveAway: Away['moveAway'];
        /** The id of the instance of a view that a page or float holds (see Opening), else null. */
        heldInstance: Opening['heldInstance'];
        /** The page or float holding a unique view that openView would show (see Opening). */
        heldHost: Opening['heldHost'];
        /** Keep a drawn pane's width on screen, which no save holds (see Opening). */
        measurePane: Opening['measurePane'];
        paneHolds: Away['paneHolds'];
        /**
         * Say which views are opened for something, which the registry knows and this store does
         * not: where such a view lands is layout/open/landing.ts's rule. Until a rule is registered
         * every view is a tool view.
         */
        registerOpened: (rule: (view: ViewId) => boolean) => void;
        /**
         * Say which views are held once, which the registry knows and this store does not
         * (registration.unique): opening one shows the instance a page or float holds, and a page
         * or float made from the config takes it in. Until a rule is registered no view is unique.
         */
        registerUnique: (rule: UniqueRule) => void;
        /**
         * Say where a view opens the first time, which the registry knows and this store does not
         * (registration.dock): on the left or the bottom edge as a docked float, or in the pane
         * holding Files. Until a rule is registered every view opens where views land.
         */
        registerPlaced: (rule: PlaceRule) => void;
        /**
         * Show one path in the file browser: the Files tab of the page the reader is in is
         * activated (the panes are restored first when it sits behind a maximised pane), or one is
         * opened there when the page has none, and it is asked to open the folders on the way,
         * select the path and scroll it into view; with `open` a folder is shown open too. The root
         * is the key of the workspace folder the path lies in. The returned id names the Files
         * instance.
         */
        showInFiles: (path: string, root: string, open?: boolean) => string;
        /**
         * Show one file in the file browser as showInFiles does, and open the Timeline section on
         * it, scrolled to the top of the pane. The root is the key of the workspace folder the path
         * lies in.
         */
        showTimeline: ShowInFiles['showTimeline'];
        /** Show one folder as a Files tab rooted at it, found again by the folder. */
        showFolderInFiles: (path: string, root: string) => string;
        /** Show the TeX view: its tab, or a new tab in the pane holding the Files tab. */
        showTexView: () => string;
        /** Show a deck in a Present tab, beside the tab being read when asked. */
        showDeck: ShowDeck['showDeck'];
        /**
         * The keep armed for the preview tab a press just opened, or null
         * (layout/open/armed-keep.svelte.ts): while it is armed the pane showing the tab takes the
         * next press as a keep.
         */
        armedKeep: () => ArmedKeep | null;
        /** Arm the keep for a preview tab a press made at `pressedAt` opened, for an owner. */
        armKeep: (id: string, owner: string, pressedAt: number) => void;
        /** End the armed keep, or only one an owner armed. */
        disarmKeep: (owner?: string) => void;
        /**
         * The kept tab that takes the keyboard once its pane draws it
         * (layout/open/armed-keep.svelte.ts).
         */
        focusAsked: () => string | null;
        /** Ask that a tab a double click kept take the keyboard. */
        askFocus: (id: string) => void;
        /** End the ask for one tab: its pane gave it the keyboard. */
        focusGiven: (id: string) => void;
    };

/**
 * The layout store. `state` is the page's copy of the page state the server keeps, which the
 * arrangement is read from and saved to. `hubs` answers the collections the hubs of the workspace
 * list, which decide the tabs a pane draws and so which tab is the active one
 * (layout/tabs/left-out.ts). `memory` keeps the workspace the browser tab last loaded, its session
 * storage unless a test hands its own (layout/saved/storage.ts). `own` is the float a window or
 * browser tab draws alone, and null in a window of the pages.
 */
export function createLayout(
    ui: UiStore,
    state: PageStateStore,
    hubs?: () => HubVocabs | null,
    memory?: TabMemory,
    own: string | null = null
): LayoutStore {
    /**
     * The pages, and which of them is on screen. The label of the page this starts on is empty
     * because the catalog is not installed when this module is evaluated; loadLayout names it, and
     * a page carrying no name is called by its position, which is the one moment such a page is on
     * screen.
     */
    const store: { current: Pages } = $state({ current: defaultPages('') });

    /**
     * Whether the pages are the default a browser with no saved layout was given and nothing has
     * changed them since. It is state, so a caller that asks while the rail list is still on its
     * way asks again once loadLayout has run.
     */
    let fresh = $state(false);

    /** The page on screen before the current one, which previousPage answers while it is there. */
    let previous: string | null = $state(null);

    /** Whether the saved arrangement has been read, so a page of the app knows what it draws. */
    let loaded = $state(false);

    /** Where apply() saves, once loadLayout has named it. Nothing is saved before that. */
    const storage = createStorage(state, memory);

    // Everything below stays in the factory, which owns the arrangement as a whole: the page list
    // and what is on screen, the write path every change goes through, and the operations that
    // rearrange a page's panes. The rune is declared here, and these are the readers and writers of
    // it that a reader's action reaches directly. Per-instance work is in state/workbench/layout/,
    // whose modules ask the same write path through the access object rather than holding the
    // state.

    /** The page on screen, or the first one when the current id names none. */
    function currentPage(): Page {
        const held = store.current;
        return held.pages.find((page) => page.id === held.current) ?? held.pages[0];
    }

    /** Every page, in the order the page list holds them; the Pages view groups them. */
    function pages(): Page[] {
        return store.current.pages;
    }

    /** The page with this id, listed or in a float, or null when none is held. */
    function pageOf(id: string): Page | null {
        const host = hostOf(id);
        return host !== null && isPage(host) ? host : null;
    }

    /**
     * The floats, in the order they were made. A float placed in a window is drawn by the window
     * that holds it: the host's in the app, a browser tab opened for it in a browser
     * (shell/window/browser-windows.svelte.ts takes a float back whose tab is gone).
     */
    function floats(): Float[] {
        return store.current.floats;
    }

    /** The page or float with this id. */
    function hostOf(id: string): Host | null {
        return hostsOf(store.current).find((host) => host.id === id) ?? null;
    }

    /**
     * The page or float an operation addresses: the one its page argument names, the page on screen
     * when it names none, and nothing at all when it names one that is not held. An operation given
     * an id that is gone therefore changes nothing rather than acting on another page.
     */
    function at(page?: string): Host | null {
        return page === undefined ? currentPage() : hostOf(page);
    }

    /** The page or float whose tree holds an instance, or null when none does. */
    function holding(id: string): Host | null {
        return (
            hostsOf(store.current).find((host) => findInstance(host.workbench.root, id) !== null) ??
            null
        );
    }

    /** The whole arrangement of a page or float, and an empty one for an id naming neither. */
    function workbench(page?: string): Workbench {
        return at(page)?.workbench ?? GONE;
    }

    /** The tree of a page. */
    function layout(page?: string): Layout {
        return workbench(page).root;
    }

    /** What every part built beside this factory reads and writes the pages through. */
    const access: LayoutAccess = {
        held: () => store.current,
        save: savePages,
        currentPage,
        pageOf: hostOf,
        at,
        holding,
        workbench,
        layout,
        apply,
        change,
        restorePanes,
        ui
    };

    /**
     * Where the reader is, held as a rune so what is drawn from it redraws: a press that moves the
     * reader from one pane to another changes no tree, and the mark saying where a view opens has
     * nothing else to follow.
     */
    const where: Touched = $state({ ...NOWHERE });

    /** Which views are opened for something, as the registry says once it is registered. */
    let openedRule: (view: ViewId) => boolean = () => false;

    /** Which views are held once, as the registry says once it is registered. */
    let uniqueRule: UniqueRule = () => false;

    /** Where a view opens the first time, as the registry says once it is registered. */
    let placeRule: PlaceRule = () => null;

    /**
     * What a page's pane that stays is left as when its last tab goes: an empty terminals pane for
     * a Terminal tab and an empty documents pane for any other view. Which panes stay is
     * layout/tree.ts's rule: a pane its page's arrangement defined and a locked pane stay, and a
     * pane added while the page was used goes.
     */
    const keepRule: KeepRule = (view) => (view === TERMINAL_VIEW ? 'terminals' : 'documents');

    /** What a page or float made from the config is built by: unique views and pane cleaning. */
    const builds: Builds = { unique: (view) => uniqueRule(view), keep: keepRule };

    const attention = createAttention(access, where, own);
    const instances = createInstances(access, attention, keepRule, hubs);
    const keeps = createArmedKeeps((id) => {
        const host = holding(id);
        return host === null ? null : (findInstance(host.workbench.root, id)?.instance ?? null);
    });
    const reach = createReach(access, {
        ...{ attention, own },
        ...{ focusAsked: keeps.focusAsked, askFocus: keeps.askFocus }
    });
    /** Show a page, for the parts built before the page list is. */
    const switchPage = (id: string): void => pageList.switchPage(id);
    const reopen = createReopen(access, attention, activateInstance, () => floated.readerPage());
    const opening = createOpening(
        access,
        attention,
        instances.keepPreview,
        (view) => openedRule(view),
        (view) => uniqueRule(view),
        { toDrawn: reach.toDrawn, arrived: reach.arrived, switchPage }
    );
    const files = createShowInFiles(access, attention, opening.openView, opening.openInPane);
    const decks = createShowDeck(opening.openView, opening.openBeside);
    const away = createAway(
        access,
        attention,
        opening.openView,
        instances.transferInstance,
        instances.splitInstance,
        (view) => uniqueRule(view)
    );
    const floatOps = createFloatOps(access, keepRule);
    const folderOps = createFolderOps(access, builds, {
        switchPage,
        forgetTouched: attention.forgetTouched,
        forgetTabs: instances.forgetTabs,
        forgetPage: attention.forgetPage
    });
    const pageList = createPageList(access, {
        ...{ attention, builds, own },
        forgetTabs: instances.forgetTabs,
        keepClosed: folderOps.keepClosed,
        toFloat: reach.toFloat
    });
    const floated: FloatedOps = createFloated(access, {
        ...{ attention, reach, builds, own, previousPage, switchPage },
        activate: activateInstance,
        askFocus: keeps.askFocus,
        settle: floatOps.settle,
        keepJoined: folderOps.keepJoined
    });
    const placed = createShowPlaced(
        access,
        attention,
        opening,
        { floatTab: floatOps.floatTab, dockFloat: floated.dockFloat },
        () => placeRule
    );
    const load = createLoad(access, storage, {
        replace: (pages) => {
            store.current = pages;
        },
        fresh: () => fresh,
        setFresh: (value) => {
            fresh = value;
        },
        previousPage: () => previous,
        clearAttention: attention.clear,
        setLoaded: () => {
            loaded = true;
            store.current = stampShown(store.current, new Date().toISOString());
        },
        again: () => runs.again()
    });
    /**
     * The store operations run by name: the name is what the record of layout writes names as the
     * call that wrote, and the last one that saved is run again on another page's save.
     */
    const runs = createRuns({ at });

    const rail = createRailPages(access, {
        builds,
        keepRule,
        forgetTouched: attention.forgetTouched,
        switchPage,
        fresh: () => fresh,
        settleFresh: () => {
            fresh = false;
        }
    });

    /** The page on screen before the current one, while it is still one of the pages. */
    function previousPage(): string | null {
        const held = previous;
        if (held === null || held === store.current.current) return null;
        return store.current.pages.some((page) => page.id === held) ? held : null;
    }

    /**
     * Close a whole pane. The last pane of a page in a float closes the page, as nothing of the
     * float is left without it.
     */
    function closePane(path: number[], page?: string): void {
        const float = store.current.floats.find((one) => one.id === page);
        if (path.length === 0 && float?.page !== undefined) pageList.closePage(float.id);
        else instances.closePane(path, page);
    }

    /**
     * Make an arrangement a page's or float's and save every page. An id naming neither changes
     * nothing. Of a float that is no page the panes left with no tab go, and the float with its
     * last tab.
     */
    function apply(next: Workbench, page?: string): void {
        const id = at(page)?.id;
        if (id === undefined) return;
        const held = store.current;
        const written = writeHost(held, id, next);
        if (written !== held) savePages(written);
    }

    /**
     * Make a set of pages current and save it. A hidden edge whose docked float the change made new
     * or moved to another tab is shown again first.
     */
    function savePages(given: Pages): void {
        let next = settleHidden(store.current, given);
        fresh = false;
        if (next.current !== store.current.current) {
            previous = store.current.current;
            next = stampShown(next, new Date().toISOString());
        }
        store.current = next;
        const call = runs.writing();
        runs.saved(() => storage.write(store.current, call));
    }

    /**
     * Make a tab the active one of its pane, and bring the float that holds it into sight, which a
     * tab asks for even when it was already the active one there.
     */
    function activateInstance(id: string, page?: string): void {
        instances.activateInstance(id, page);
        reach.arrived(id);
    }

    function toggleDock(edge: DockEdge): void {
        if (dockedAt(store.current, edge) === undefined) return;
        savePages(withHidden(store.current, edge, !edgeHidden(store.current, edge)));
    }

    /** Apply an operation to a page's tree, which is how every tree edit reaches the store. */
    function change(edit: (tree: Layout) => Layout, page?: string): void {
        const current = workbench(page);
        apply({ ...current, root: edit(current.root) }, page);
    }

    /** Show one pane alone, with the rest of the workbench put away. */
    function maximisePane(path: number[], page?: string): void {
        attention.forgetTouchedOutside(page);
        apply(maximise(workbench(page), path), page);
    }

    /** Show every pane again. */
    function restorePanes(page?: string): void {
        apply(restore(workbench(page)), page);
    }

    /**
     * Collapse a child of a split to its edge. The maximised pane is given back first when it is
     * the one being folded or sits inside it, since a pane shown alone and collapsed at once is
     * neither.
     */
    function foldPane(path: number[], page?: string): void {
        if (path.length === 0) return;
        const current = workbench(page);
        const folded = fold(current.root, path);
        if (folded === current.root) return;
        const focus = focusedPane(current);
        const inside = focus !== null && path.every((step, index) => focus.path[index] === step);
        attention.forgetTouchedOutside(page);
        apply({ ...(inside ? restore(current) : current), root: folded }, page);
    }

    /** Give a folded child of the split at `path` its share back. */
    function expandChild(path: number[], index: number, page?: string): void {
        change((tree) => expand(tree, path, index), page);
    }

    /** Give the children of the split at `path` new shares, as a drag of a sash does. */
    function resizeSplit(path: number[], sizes: number[], page?: string): void {
        change((tree) => resize(tree, path, sizes), page);
    }

    /** Lock the pane at `path`, or unlock it: Lock Group of the pane menu. */
    function lockPane(path: number[], locked: boolean, page?: string): void {
        change((tree) => setLocked(tree, path, locked), page);
    }

    /** Hide the tab row of the pane at `path`, or show it again: Hide Tab Row of the pane menu. */
    function hideTabRow(path: number[], hidden: boolean, page?: string): void {
        change((tree) => setRowHidden(tree, path, hidden), page);
    }

    /** The maximised pane of a page, or null when every pane of it is shown. */
    function focused(page?: string): Focus | null {
        return focusedPane(workbench(page));
    }

    /**
     * Whether a copy of this tab can open in a window of its own: not a Terminal tab, and not an
     * instance of a unique view, which no opener and no build makes a second instance of.
     */
    function copiesToWindow(id: string): boolean {
        const view = instances.instanceView(id);
        return view !== TERMINAL_VIEW && !(view !== undefined && uniqueRule(view));
    }

    /**
     * The instance the next view opened without a page named would join: the active instance of the
     * page the reader is in. It is the one pane in the window a view opens into, whether that
     * page is the one on screen, one drawn inside another or one in a float.
     */
    function openingInstance(): Instance | null {
        return instances.activeInstance(attention.touched().id);
    }

    return runs.named({
        currentPage,
        pages,
        pageOf,
        floats,
        shownFloats: () => shownFloats(store.current),
        saved: () => storage.saved(),
        dockHidden: (edge) => edgeHidden(store.current, edge),
        toggleDock,
        hosts: () => hostsOf(store.current),
        hostOf,
        holding,
        touchPane: attention.touchPane,
        workbench,
        layout,
        // With no page named, the page in the float the reader is in answers as the one on screen.
        activeInstance: (page) => instances.activeInstance(page ?? floated.readerPage().id),
        openingInstance,
        instanceLayoutState: instances.instanceLayoutState,
        instanceView: instances.instanceView,
        copiesToWindow,
        restateInstance: instances.restateInstance,
        pinInstance: instances.pinInstance,
        pointInstance: instances.pointInstance,
        handOver: instances.handOver,
        unpinInstance: instances.unpinInstance,
        keepPreview: instances.keepPreview,
        pinTab: instances.pinTab,
        unpinTab: instances.unpinTab,
        ...reopen,
        loadLayout: load.loadLayout,
        workspaceOpened: load.workspaceOpened,
        workspaceAnswered: load.workspaceAnswered,
        workspaceCarried: load.workspaceCarried,
        stopFollowing: load.stopFollowing,
        loaded: () => loaded,
        openRailPage: rail.openRailPage,
        startOnRailPage: rail.startOnRailPage,
        startingFresh: () => fresh,
        keepDefaultPage: rail.keepDefaultPage,
        giveDocuments: rail.giveDocuments,
        ...floatOps,
        openFolderPage: folderOps.openFolderPage,
        resetFolderPage: folderOps.resetFolderPage,
        folderPage: folderOps.folderPage,
        keptWorkbenches: folderOps.keptWorkbenches,
        forgetKept: folderOps.forgetKept,
        copyTabToWindow: (id, bounds) =>
            copiesToWindow(id) ? floatOps.copyTabToWindow(id, bounds) : null,
        ...floated,
        ...pageList,
        previousPage,
        apply,
        change,
        activateInstance,
        usedInstances: instances.usedInstances,
        closeInstancesOfView: instances.closeInstancesOfView,
        moveInstanceToPage: instances.moveInstanceToPage,
        closeInstance: instances.closeInstance,
        closePane,
        transferInstance: instances.transferInstance,
        splitInstance: instances.splitInstance,
        maximisePane,
        restorePanes,
        foldPane,
        expandChild,
        resizeSplit,
        lockPane,
        hideTabRow,
        focused,
        openView: (view, state, page, options) => {
            const id = placed.openView(view, state, page, options);
            reach.arrived(id);
            return id;
        },
        openBeside: opening.openBeside,
        openInPane: opening.openInPane,
        openAway: away.openAway,
        openNextTo: away.openNextTo,
        moveAway: away.moveAway,
        heldInstance: opening.heldInstance,
        heldHost: opening.heldHost,
        measurePane: opening.measurePane,
        paneHolds: away.paneHolds,
        showInFiles: files.showInFiles,
        showTimeline: files.showTimeline,
        showFolderInFiles: files.showFolderInFiles,
        showTexView: files.showTexView,
        showDeck: decks.showDeck,
        armedKeep: keeps.armed,
        armKeep: keeps.arm,
        disarmKeep: keeps.disarm,
        focusAsked: keeps.focusAsked,
        askFocus: keeps.askFocus,
        focusGiven: keeps.focusGiven,
        registerOpened: (rule) => {
            openedRule = rule;
        },
        registerUnique: (rule) => {
            uniqueRule = rule;
        },
        registerPlaced: (rule) => {
            placeRule = rule;
        }
    });
}
