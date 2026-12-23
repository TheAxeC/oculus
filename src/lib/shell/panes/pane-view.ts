// Layer 3, shell. The pane menu, apart from the component so the numbering its page items draw,
// the pages they offer and the two choices they are gathered under can be read by a test, with
// what each of its picks runs (`panePicked`) but Close and the float items, which the pane runs;
// the right-click menu of a pane's strip and of an empty pane's body, VS Code's editor group menu,
// with what each of its picks runs, but for the Open View item, which it is handed and places, and
// whose submenu and picks are strip/open-view.svelte.ts's; and the path, drop and tab helpers a
// pane reads (`isPaneDrop`, `stripHovered`, `shownTabPath`, `openLabels`, `leadingTab`), and the
// attachment that tells the layout store the pane's width on screen (`paneWidth`).

import type { Attachment } from 'svelte/attachments';
import { grouped, type MenuItem as Item } from '$lib/ui/menu/menu-items';
import type { EditorActions, TabBar } from '$lib/state/shared/words/appearance';
import type { LayoutStore } from '$lib/state/workbench/layout.svelte';
import { withoutOwn, type Dragging, type Drop, type Rect } from '$lib/state/workbench/drag.svelte';
import type { StripShape } from './strip/strip-shape';
import { localFilePath } from '$lib/state/sessions/source/draft';
import {
    carriedIndex,
    fold,
    instanceLabel,
    mayDock,
    panes,
    type DockEdge,
    type Edge,
    type Float,
    type FloatPlace,
    type Instance,
    type Layout,
    type Page
} from '$lib/state/workbench/layout';
import {
    fileOfTab,
    NO_PLACE,
    shownPath,
    type DocPlace,
    type TabRoot
} from '$lib/state/workbench/navigation/pages';

/** What tells a move-to-page item from the menu's fixed items. */
const PAGE = 'page:';

/** What tells a show-a-page-here item from the menu's fixed items. */
const EMBED = 'embed:';

/**
 * Every page but the one on screen, as the item that moves the active tab onto it. A page with
 * no name of its own is numbered by its place in the whole page list, which is the number the
 * Pages view draws for it, so the item names the page the reader sees rather than its place among
 * the others.
 */
export function pageMoveItems(
    pages: readonly Page[],
    current: string,
    t: (key: string, ...args: (string | number)[]) => string
): Item[] {
    return pages
        .map((page, at) => ({
            id: `${PAGE}${page.id}`,
            page: page.id,
            label: t(
                'ui.move_to_page',
                page.label === '' ? t('ui.page_default', at + 1) : page.label
            )
        }))
        .filter((item) => item.page !== current)
        .map(({ id, label }) => ({ id, label }));
}

/**
 * Every page that may be shown beside a pane, as the item that shows it there. `mayShow` is the
 * store's rule: not the page the pane is in, not a page that would then draw itself, and not one
 * already drawn somewhere in the window. A page with no name of its own is numbered by its place
 * in the page list, as the move items number it.
 */
function embedPageItems(
    pages: readonly Page[],
    mayShow: (page: string) => boolean,
    t: (key: string, ...args: (string | number)[]) => string
): Item[] {
    return pages
        .map((page, at) => ({
            id: `${EMBED}${page.id}`,
            page: page.id,
            label: t('ui.embed_page', page.label === '' ? t('ui.page_default', at + 1) : page.label)
        }))
        .filter((item) => mayShow(item.page))
        .map(({ id, label }) => ({ id, label }));
}

/** The choice that holds the move-to-page items. */
export const MOVE_LIST = 'move-to-page';

/** The choice that holds the show-a-page-here items. */
export const EMBED_LIST = 'show-a-page';

/** The items that hide a pane's tab row and its path bar, and that show them again. */
const HIDE_TAB_ROW = 'hide-tab-row';
const SHOW_TAB_ROW = 'show-tab-row';

/**
 * What a pane's top offers the pane menu: `shown` while its row and path bar are drawn, `hidden`
 * while the pane hides them, and `none` while the pane draws neither a row nor a path bar, so
 * hiding them would change nothing.
 */
type TopRow = 'shown' | 'hidden' | 'none';

/**
 * What a pane's top offers the pane menu from what it draws, a row (`shape`) or a path bar
 * (`barred`), and whether the pane hides them (`hidden`).
 */
export function topRow(shape: StripShape, barred: boolean, hidden: boolean): TopRow {
    if (shape.row === 'none' && !barred) return 'none';
    return hidden ? 'hidden' : 'shown';
}

/** Hide Tab Row while the pane's top shows, Show Tab Row while it is hidden, else nothing. */
function rowItems(row: TopRow, t: (key: string, ...args: (string | number)[]) => string): Item[] {
    if (row === 'none') return [];
    return row === 'shown'
        ? [{ id: HIDE_TAB_ROW, label: t('ui.pane_hide_tab_row') }]
        : [{ id: SHOW_TAB_ROW, label: t('ui.pane_show_tab_row') }];
}

/** The choice that lists the pages a tab can move to, or nothing when there is no other page. */
function moveChoice(
    pages: readonly Page[],
    current: string,
    t: (key: string, ...args: (string | number)[]) => string
): Item[] {
    const moves = pageMoveItems(pages, current, t);
    return moves.length > 0
        ? [{ id: MOVE_LIST, label: t('ui.move_to_page_list'), items: moves }]
        : [];
}

/**
 * The pane menu's page choices: one that lists the pages the active tab can move to and one that
 * lists the pages that can be shown beside the pane, each present only when it has a page to offer.
 * The menu shows a choice's pages in place of its own list, so the menu is its fixed items and at
 * most these two however many pages the layout holds. `host` is the page the pane is in and
 * `mayShow` says which pages may be shown beside the pane.
 */
export function pageListItems(
    pages: readonly Page[],
    host: string,
    mayShow: (page: string) => boolean,
    t: (key: string, ...args: (string | number)[]) => string
): Item[] {
    const shows = embedPageItems(pages, mayShow, t);
    return [
        ...moveChoice(pages, host, t),
        ...(shows.length > 0
            ? [{ id: EMBED_LIST, label: t('ui.embed_page_list'), items: shows }]
            : [])
    ];
}

/**
 * Whether the pane at `path` can be collapsed: the root cannot, nor the last open child of a split.
 */
export function foldable(layout: Layout, path: number[]): boolean {
    return path.length > 0 && fold(layout, path) !== layout;
}

/** What the menus of a float's panes read of the float. */
type FloatFacts = {
    place: FloatPlace;
    /** Whether it is a page in a float. */
    floated: boolean;
    /** Whether docking it on an edge changes anything, by the layout's rule. */
    mayDock: (edge: DockEdge) => boolean;
};

/** Those facts of the float a pane is in, among every float held, or none for a page's pane. */
export function floatFacts(float: Float | undefined, floats: Float[]): FloatFacts | undefined {
    if (float === undefined) return undefined;
    return {
        place: float.place,
        floated: float.page !== undefined,
        mayDock: (edge) => mayDock(floats, float, edge)
    };
}

/**
 * The pane menu of a pane: Close, Maximise or Restore, Fold where it would change the tree, the
 * two page choices, the splits right and down, Float while the pane holds a tab, Float this page,
 * in the desktop app Move into New Window while the pane holds a tab, and last Hide Tab Row or Show
 * Tab Row (`row`) where the pane draws a row or a path bar, which changes how the pane is drawn
 * rather than what it holds or where it is. The pane of a float has the float's own items after the
 * splits (`floatItems`), which act on the whole float, and then the choice that lists the pages its
 * active tab can move to; a float takes no page beside its panes.
 */
export function paneMenu(
    facts: {
        float?: FloatFacts;
        pages: readonly Page[];
        host: string;
        /** Whether a page may be shown beside the pane, by the store's rule. */
        mayShow: (page: string) => boolean;
        maximised: boolean;
        foldable: boolean;
        holdsTab: boolean;
        /** Whether the page is in the desktop app, which offers the moves into a new window. */
        windows?: boolean;
        /** What the pane's top offers: Hide Tab Row, Show Tab Row or neither. */
        row: TopRow;
    },
    t: (key: string, ...args: (string | number)[]) => string
): Item[] {
    const { float, holdsTab } = facts;
    const windows = facts.windows === true;
    return [
        { id: 'close', label: t('ui.pane_close') },
        facts.maximised
            ? { id: 'restore', label: t('ui.pane_restore') }
            : { id: 'maximise', label: t('ui.pane_maximise') },
        // The root pane is in no split, and the last open child of a split stays open, so the item
        // is offered only where a fold would change the tree.
        ...(facts.foldable ? [{ id: 'fold', label: t('ui.pane_fold') }] : []),
        ...(float === undefined ? pageListItems(facts.pages, facts.host, facts.mayShow, t) : []),
        { id: 'split_right', label: t('ui.split_right') },
        { id: 'split_down', label: t('ui.split_down') },
        ...(float === undefined
            ? pageFloatItems(holdsTab, windows, t)
            : [...floatItems(float, windows, t), ...moveChoice(facts.pages, '', t)]),
        ...rowItems(facts.row, t)
    ];
}

/**
 * The ids of the pane menu's items that the strip's menu has no item of its own for: Maximise,
 * Restore, Fold, the two page choices, Hide Tab Row and Show Tab Row. The strip's menu repeats
 * them when the editor actions are hidden, so no pane operation is left to the hidden `...` button.
 */
const PANE_ONLY: readonly string[] = [
    'maximise',
    'restore',
    'fold',
    MOVE_LIST,
    EMBED_LIST,
    HIDE_TAB_ROW,
    SHOW_TAB_ROW
];

/** Whether a pick of the strip's menu is a pane menu item that `pick` of the pane runs. */
export function isPaneItem(id: string): boolean {
    return PANE_ONLY.includes(id) || id.startsWith(PAGE) || id.startsWith(EMBED);
}

export const STRIP_OPEN_FILE = 'open-file';
export const STRIP_CLOSE = 'close';
export const STRIP_NEW_TERMINAL = 'new-terminal';
export const STRIP_NEW_TEXT_FILE = 'new-text-file';
export const STRIP_LOCK = 'lock';
export const STRIP_UNLOCK = 'unlock';

/**
 * What tells a Tab Bar choice and an Editor Actions Position choice from the menu's fixed items.
 */
export const TAB_BAR = 'tab-bar:';
export const ACTIONS_AT = 'actions-at:';

/** The item that floats a pane of a page, and the one that floats a docked float again. */
export const FLOAT_PANE = 'float';
export const FLOAT_FREE = 'float-free';

/** The item that puts a page in a float, and the one that makes a float a page. */
const FLOAT_PAGE = 'float-page';
const MAKE_PAGE = 'make-page';

/** The item that puts a float's layout back into a page. */
export const FLOAT_RETURN = 'float-return';

/**
 * The items of the desktop app: Move into New Window on a pane of a page and on a float, Restore
 * into Main Window on a float in a window of its own, and Switch to Main Window.
 */
const WINDOW_PANE = 'window-pane';
const WINDOW_FLOAT = 'window-float';
const FLOAT_RESTORE = 'float-restore';
const SWITCH_MAIN = 'switch-main';

/** Each dock item of a float's menu, by its item id, and the edge it docks on. */
const FLOAT_DOCKS: readonly { id: string; edge: DockEdge }[] = [
    { id: 'dock-left', edge: 'left' },
    { id: 'dock-right', edge: 'right' },
    { id: 'dock-bottom', edge: 'bottom' }
];

/** The words of the item that docks a float on an edge. */
function dockWords(
    edge: DockEdge,
    t: (key: string, ...args: (string | number)[]) => string
): string {
    if (edge === 'left') return t('ui.float_dock_left');
    return edge === 'right' ? t('ui.float_dock_right') : t('ui.float_dock_bottom');
}

/** Each split of the strip's menu, by its item id, and the edge the new pane takes. */
const STRIP_SPLITS: readonly { id: string; edge: Edge }[] = [
    { id: 'split-up', edge: 'top' },
    { id: 'split-down', edge: 'bottom' },
    { id: 'split-left', edge: 'left' },
    { id: 'split-right', edge: 'right' }
];

/**
 * What the menus of a page's pane offer to put in a float: the pane, while it holds a tab, and the
 * whole page, whatever the pane holds; in the desktop app (`windows`) the pane also moves into a
 * window of its own.
 */
function pageFloatItems(
    holdsTab: boolean,
    windows: boolean,
    t: (key: string, ...args: (string | number)[]) => string
): Item[] {
    return [
        ...(holdsTab ? [{ id: FLOAT_PANE, label: t('ui.float') }] : []),
        { id: FLOAT_PAGE, label: t('ui.float_page') },
        ...(holdsTab && windows ? [{ id: WINDOW_PANE, label: t('ui.window_move') }] : [])
    ];
}

/**
 * What the menus of every pane of a float offer for the whole float: a dock for every edge it is
 * not docked on and docking it on changes anything (`mayDock`), Float on a docked float, which
 * floats it again, Return to Page, which puts its layout back into a page, and Make this a page,
 * which makes a page of it. A page in a float (`floated`) is a page itself, so it has no Return to
 * Page. In the desktop app (`windows`) a float also offers Move into New Window; a float already in
 * a window of its own offers Restore into Main Window, then the way back to a page, the docks and
 * Switch to Main Window.
 */
function floatItems(
    { place, floated, mayDock }: FloatFacts,
    windows: boolean,
    t: (key: string, ...args: (string | number)[]) => string
): Item[] {
    const docks = FLOAT_DOCKS.filter(
        ({ edge }) => (place.kind !== 'dock' || place.edge !== edge) && mayDock(edge)
    ).map((dock) => ({ id: dock.id, label: dockWords(dock.edge, t) }));
    const back = [
        ...(floated ? [] : [{ id: FLOAT_RETURN, label: t('ui.float_return') }]),
        { id: MAKE_PAGE, label: t('ui.float_make_page') }
    ];
    if (place.kind === 'window') {
        return [
            { id: FLOAT_RESTORE, label: t('ui.window_restore') },
            ...back,
            ...docks,
            { id: SWITCH_MAIN, label: t('ui.window_switch_main') }
        ];
    }
    return [
        ...docks,
        ...(place.kind === 'dock' ? [{ id: FLOAT_FREE, label: t('ui.float') }] : []),
        ...(windows ? [{ id: WINDOW_FLOAT, label: t('ui.window_move') }] : []),
        ...back
    ];
}

/** Whether an item of a pane menu is one of the float items, which run through stripPicked. */
export function isFloatItem(id: string): boolean {
    return (
        id === FLOAT_PANE ||
        id === FLOAT_PAGE ||
        id === MAKE_PAGE ||
        id === FLOAT_FREE ||
        id === FLOAT_RETURN ||
        id === WINDOW_PANE ||
        id === WINDOW_FLOAT ||
        id === FLOAT_RESTORE ||
        id === SWITCH_MAIN ||
        FLOAT_DOCKS.some((dock) => dock.id === id)
    );
}

/** The store operations a pick from the pane menu runs. */
type PaneDeps = Pick<
    LayoutStore,
    | 'maximisePane'
    | 'restorePanes'
    | 'foldPane'
    | 'hideTabRow'
    | 'embedPage'
    | 'moveInstanceToPage'
    | 'splitInstance'
>;

/**
 * Run a pick from the pane menu over the pane's active tab, its path and its page, all but Close
 * and the float items, which the pane runs. The pane is maximised, folded, shown beside a page and
 * has its row hidden or shown whether or not it holds a tab, so those are picked before the items
 * that act on the active tab, which a pane with no tab leaves alone.
 */
export function panePicked(
    id: string,
    pane: { active: string; path: number[]; page: string },
    deps: PaneDeps
): void {
    const { active, path, page } = pane;
    if (id === 'maximise') deps.maximisePane(path, page);
    else if (id === 'restore') deps.restorePanes(page);
    else if (id === 'fold') deps.foldPane(path, page);
    else if (id === HIDE_TAB_ROW || id === SHOW_TAB_ROW) {
        deps.hideTabRow(path, id === HIDE_TAB_ROW, page);
    } else if (id.startsWith(EMBED)) deps.embedPage(id.slice(EMBED.length), path, 'right', page);
    else if (active !== '' && id.startsWith(PAGE)) {
        deps.moveInstanceToPage(active, id.slice(PAGE.length));
    } else if (active !== '' && id === 'split_right') {
        deps.splitInstance(active, path, 'right', page);
    } else if (active !== '' && id === 'split_down') {
        deps.splitInstance(active, path, 'bottom', page);
    }
}

/**
 * The strip's menu, in VS Code's groups: Open File... (the palette, as Cmd+K opens it), New Text
 * File and Open View (`openView`, the item strip/open-view.svelte.ts builds, whose submenu lists
 * the views by rail page), on every pane; the four splits of the active tab, while the pane holds
 * one, then the pane menu's float items, of a page's pane or of a float; Lock Group or Unlock
 * Group; the Tab Bar and Editor Actions Position submenus, each marking the setting in force with a
 * check, the first place named Tab Bar, or Title Bar while the tab bar is not drawn, when the
 * window's title bar strip draws the actions (shell/titlebar/); Close, while the page holds more
 * than one pane; and New Terminal. The pane of a float (`float`) always offers Close, since closing
 * the float's last pane closes the float. With the editor actions hidden the pane menu's `...`
 * button is not drawn, so the menu also holds the pane menu's items that it has none of its own for
 * (`paneItems`, the pane menu as the pane draws it), and Close is always offered, as the pane menu
 * offers it.
 */
export function stripMenu(
    facts: {
        holdsTab: boolean;
        panes: number;
        float?: FloatFacts;
        locked?: boolean;
        /** The two settings, each null before the page has its settings, with no item checked. */
        tabBar: TabBar | null;
        actions: EditorActions | null;
        paneItems?: readonly Item[];
        /** Whether the page is in the desktop app, which offers the moves into a new window. */
        windows?: boolean;
        /** The Open View item with its submenu, placed after New Text File. */
        openView: Item;
    },
    t: (key: string, ...args: (string | number)[]) => string
): Item[] {
    const windows = facts.windows === true;
    const bar = facts.tabBar;
    const place = facts.actions;
    const hidden = place === 'hidden';
    const paneOnly = hidden
        ? (facts.paneItems ?? []).filter((one) => PANE_ONLY.includes(one.id))
        : [];
    const barItem = (value: TabBar, label: string): Item => ({
        id: `${TAB_BAR}${value}`,
        label,
        active: value === bar,
        checked: value === bar
    });
    const placeItem = (value: EditorActions, label: string): Item => ({
        id: `${ACTIONS_AT}${value}`,
        label,
        active: value === place,
        checked: value === place
    });
    return grouped([
        [
            { id: STRIP_OPEN_FILE, label: t('ui.strip_open_file') },
            { id: STRIP_NEW_TEXT_FILE, label: t('ui.strip_new_text_file') },
            facts.openView
        ],
        [
            ...(facts.holdsTab
                ? [
                      { id: 'split-up', label: t('ui.strip_split_up') },
                      { id: 'split-down', label: t('ui.strip_split_down') },
                      { id: 'split-left', label: t('ui.strip_split_left') },
                      { id: 'split-right', label: t('ui.strip_split_right') }
                  ]
                : []),
            ...(facts.float === undefined
                ? pageFloatItems(facts.holdsTab, windows, t)
                : floatItems(facts.float, windows, t))
        ],
        [...paneOnly],
        facts.locked === true
            ? [{ id: STRIP_UNLOCK, label: t('ui.strip_unlock') }]
            : [{ id: STRIP_LOCK, label: t('ui.strip_lock') }],
        [
            {
                id: 'tab-bar',
                label: t('ui.strip_tab_bar'),
                items: [
                    barItem('multiple', t('ui.tab_bar_multiple')),
                    barItem('single', t('ui.tab_bar_single')),
                    barItem('none', t('ui.tab_bar_none'))
                ]
            },
            {
                id: 'actions-at',
                label: t('ui.strip_editor_actions'),
                items: [
                    placeItem(
                        'strip',
                        bar === 'none'
                            ? t('ui.editor_actions_title_bar')
                            : t('ui.editor_actions_tab_bar')
                    ),
                    placeItem('hidden', t('ui.editor_actions_hidden'))
                ]
            }
        ],
        facts.float !== undefined || hidden || facts.panes > 1
            ? [{ id: STRIP_CLOSE, label: t('ui.strip_close') }]
            : [],
        [{ id: STRIP_NEW_TERMINAL, label: t('ui.strip_new_terminal') }]
    ]);
}

/** The edge a split item of the strip's menu takes, or null for an item that is no split. */
export function stripEdge(id: string): Edge | null {
    return STRIP_SPLITS.find((one) => one.id === id)?.edge ?? null;
}

/**
 * What a pick from the strip's menu calls: the splits, the float operations, the palette, the
 * close, New.
 */
export type StripDeps = {
    splitInstance: (id: string, path: number[], edge: Edge, page: string) => void;
    openPalette: (prefill: string) => void;
    /** The pane menu's own close, with its question. */
    close: () => void;
    /** New Terminal: starts a shell in a Terminal tab of the pane the menu was opened on. */
    newTerminalIn: (page: string, path: number[]) => void;
    /** Float: the pane of a page becomes a free float. */
    floatPane: (path: number[], page: string) => void;
    /** Dock Left, Dock Right and Dock Bottom of a float. */
    dockFloat: (id: string, edge: DockEdge) => void;
    /** Float of a docked float. */
    freeFloat: (id: string) => void;
    /** Return to Page: the float's layout goes back into a page. */
    returnFloat: (id: string) => void;
    /** Float this page: the whole page of the pane becomes a free float. */
    floatPage: (page: string) => void;
    /** Make this a page: the float becomes a page of the list, which is shown. */
    makePage: (id: string) => void;
    /** Move into New Window: the pane of a page becomes a float in a window of its own. */
    windowPane: (path: number[], page: string) => void;
    /** Move into New Window on a float. */
    windowFloat: (id: string) => void;
    /** Switch to Main Window. */
    switchMain: () => void;
    /** New Text File: an untitled text file opened in a source tab of the pane the menu was on. */
    newTextFileIn: (page: string, path: number[]) => void;
    /** Lock Group and Unlock Group: the pane at `path` of the page. */
    setLocked: (page: string, path: number[], locked: boolean) => void;
    /** A Tab Bar or Editor Actions Position choice: the config key and the value it is set to. */
    setAppearance: (key: 'show_tabs' | 'editor_actions', value: string) => void;
};

/** Run a pick from the strip's menu over the pane's active tab, its path and its page. */
export function stripPicked(
    id: string,
    pane: { active: string; path: number[]; page: string },
    deps: StripDeps
): void {
    const edge = stripEdge(id);
    const dock = FLOAT_DOCKS.find((one) => one.id === id);
    if (edge !== null) {
        if (pane.active !== '') deps.splitInstance(pane.active, pane.path, edge, pane.page);
    } else if (id === FLOAT_PANE) deps.floatPane(pane.path, pane.page);
    else if (id === FLOAT_PAGE) deps.floatPage(pane.page);
    else if (id === MAKE_PAGE) deps.makePage(pane.page);
    else if (id === WINDOW_PANE) deps.windowPane(pane.path, pane.page);
    else if (id === WINDOW_FLOAT) deps.windowFloat(pane.page);
    else if (id === SWITCH_MAIN) deps.switchMain();
    else if (id === FLOAT_FREE || id === FLOAT_RESTORE) deps.freeFloat(pane.page);
    else if (id === FLOAT_RETURN) deps.returnFloat(pane.page);
    else if (dock !== undefined) deps.dockFloat(pane.page, dock.edge);
    else if (id === STRIP_OPEN_FILE) deps.openPalette('');
    else if (id === STRIP_CLOSE) deps.close();
    else if (id === STRIP_NEW_TERMINAL) deps.newTerminalIn(pane.page, pane.path);
    else if (id === STRIP_NEW_TEXT_FILE) deps.newTextFileIn(pane.page, pane.path);
    else if (id === STRIP_LOCK) deps.setLocked(pane.page, pane.path, true);
    else if (id === STRIP_UNLOCK) deps.setLocked(pane.page, pane.path, false);
    else if (id.startsWith(TAB_BAR)) deps.setAppearance('show_tabs', id.slice(TAB_BAR.length));
    else if (id.startsWith(ACTIONS_AT)) {
        deps.setAppearance('editor_actions', id.slice(ACTIONS_AT.length));
    }
}

/**
 * What the strip draws a tab's glyph with and in which colour token: the mark the terminals store
 * gives a Terminal tab (the icon and colour of the terminal it shows), else the view's own glyph
 * and the default colour, which is also what a Terminal tab whose terminal has neither gets.
 */
export function stripMark(
    viewGlyph: string,
    mark: { glyph?: string; token?: string }
): { glyph: string; tint?: string } {
    return { glyph: mark.glyph ?? viewGlyph, tint: mark.token };
}

/**
 * The tooltip of a tab: the full path of the file it shows (the home folder written `~`), then, for
 * a preview tab, the sentence that says so; a tab showing no file keeps the preview sentence, else
 * the words of its view when its own label differs from them.
 */
export function tabHint(
    facts: { preview: boolean; path: string | null; viewWords: string | undefined; gone?: boolean },
    t: (key: string) => string
): string | undefined {
    const said =
        facts.path === null
            ? facts.preview
                ? t('ui.preview_tab')
                : facts.viewWords
            : facts.preview
              ? `${facts.path}\n${t('ui.preview_tab')}`
              : facts.path;
    if (facts.gone !== true) return said;
    return said === undefined ? t('ui.tab_deleted') : `${said}\n${t('ui.tab_deleted')}`;
}

/**
 * The path of the file a tab shows as a reader writes it, from its root's folder with the home
 * folder as `~`, or null when the tab shows no file or the server serves no such root. A file of
 * the `:local` root, outside every workspace folder, is its absolute path written the same way.
 * `place` is where a document tab's file is (`fileOfTab`).
 */
export function shownTabPath(
    tab: Pick<Instance, 'id' | 'view' | 'state'>,
    roots: readonly TabRoot[],
    home: string,
    place: DocPlace = NO_PLACE
): string | null {
    const file = fileOfTab(tab, place);
    const local = file === null ? null : localFilePath(file);
    if (local !== null) return shownPath('/', local.slice(1), home);
    const root = roots.find((one) => one.key === file?.root);
    return file === null || root === undefined ? null : shownPath(root.dir, file.path, home);
}

/** Where a drop lands: a pane's path in a page's tree, the page on screen when it names none. */
type DropPlace = { path: number[]; page?: string };

/** Whether a drop is the pane's at `path` on `page`, `current` being the page on screen. */
export function isPaneDrop(
    drop: DropPlace,
    page: string,
    path: number[],
    current: string
): boolean {
    if ((drop.page ?? current) !== page) return false;
    return drop.path.length === path.length && drop.path.every((step, at) => step === path[at]);
}

/**
 * Report a drag over a pane's strip, the pointer at a drawn index or off the tabs (null), through
 * the drag store's `hover`. A page has no tab to put among a pane's, so over a strip it is refused
 * in words as well; a tab or a view lands at the index among the pane's own tabs (`tabs`, split by
 * the collections the hubs list), the pane's own dragged tab (`own`) left out.
 */
export function stripHovered(
    carried: Dragging,
    index: number | null,
    pane: { tabs: Parameters<typeof carriedIndex>[0]; own: number; path: number[]; page: string },
    hover: (drop: Drop | null, rect?: Rect | null, refused?: boolean) => void
): void {
    if (carried.kind === 'page') hover(null, null, true);
    else if (index === null) hover(null);
    else {
        const at = carriedIndex(pane.tabs, withoutOwn(index, pane.own), pane.own, true);
        hover({ kind: 'strip', path: pane.path, index: at, page: pane.page });
    }
}

/**
 * The tab whose pane leads the window, whose actions the window's strip draws: the one the next
 * view opened joins, while the window draws its page, and in a float's window (`own`) otherwise the
 * tab that float was left on, since a view opened from a float that is no page lands elsewhere.
 */
export function leadingTab(
    layout: Pick<LayoutStore, 'activeInstance' | 'drawnPages' | 'holding' | 'openingInstance'>,
    own: string | null
): string | null {
    const opening = layout.openingInstance()?.id ?? null;
    if (own === null || opening === null) return opening;
    const holder = layout.holding(opening)?.id;
    if (holder !== undefined && layout.drawnPages().has(holder)) return opening;
    return layout.activeInstance(own)?.id ?? null;
}

/** The labels of the tabs open on every page, which an untitled text file is named past. */
export function openLabels(
    pages: readonly Page[],
    layout: (page: string) => Layout
): readonly string[] {
    return pages.flatMap((one) =>
        panes(layout(one.id)).flatMap(({ pane }) =>
            pane.tabs.flatMap((tab) => instanceLabel(tab.state) ?? [])
        )
    );
}

/**
 * The attachment that tells the layout store a pane's width on screen, under its page and path,
 * each time the pane is resized, so a record opened beside it never splits a pane too narrow for
 * its text. A pane gone, or drawn at another path, takes its width away.
 */
export function paneWidth(
    measure: LayoutStore['measurePane'],
    page: string,
    path: readonly number[]
): Attachment<HTMLElement> {
    const at = [...path];
    return (node) => {
        if (typeof ResizeObserver === 'undefined') return;
        const observer = new ResizeObserver(() => measure(page, at, node.clientWidth));
        observer.observe(node);
        return () => {
            observer.disconnect();
            measure(page, at, null);
        };
    };
}
