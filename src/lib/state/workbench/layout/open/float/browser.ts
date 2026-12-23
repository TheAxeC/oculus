// Layer 2, client state. A float in a window of its own: the float a tab becomes, the page that
// draws it in a browser, the way back to that page, and the page a float's own window makes of it.
// In the desktop app the main window's page asks the host for a window per float placed in one
// (shell/window/desktop-windows.svelte.ts); in a browser the same float is drawn by a second page
// of the server at `/?float=<id>`, which is a browser tab the reader's press opens. That has to
// happen inside the press, since a browser opens a window a script asks for outside a user's
// gesture only when its pop-up blocker allows it, so the opening is here, with the layout change,
// rather than in an effect that reacts to it.
//
// The two pages find each other through the saved arrangement they share: the float is in the saved
// floats with a window place, the page at its address draws it, and
// shell/window/browser-windows.svelte.ts keeps both ends honest (the page closes itself when the
// float leaves its window place, and the main page takes the float's tabs back when no page draws
// it). Several main pages may share one arrangement, so the address also names the main page that
// opened the window (`owner`), which is what a message from the float to its main page is addressed
// to. A main page's id is the browser tab's (`browserTabId` of layout/saved/storage.ts), which a
// reload keeps; a page whose session storage cannot be used makes an id for itself, which a reload
// loses.
//
// The page that opened a browser tab keeps the reference the browser answered, by which it brings
// the tab forward when the reader goes to the float or to a tab in it. A browser may leave the
// reader where he is, and a page has no reference to a tab it opened before a reload, to one
// another page opened, or to a window of the app that draws a float of the same arrangement. So a
// notification says where the float is, until the page loses the front, as it does when the browser
// goes to the tab.

import type { MadePage, Message } from '../../../../../data/model/index.ts';
import type { Desktop } from '../../../../shared/stores/desktop.ts';
import { t } from '../../../../shared/words/text.ts';
import type { NoticesStore } from '../../../navigation/notices.svelte.ts';
import { createPageMaker, type PageMakerDeps } from './floated/made-page.svelte.ts';
import type { Reach } from './floated/reach.ts';
import type { FloatOps, WindowBounds } from './store.ts';

/** The address of the page that draws one float, which the main page `owner` opened. */
function floatAddress(id: string, owner: string): string {
    return `/?float=${encodeURIComponent(id)}&owner=${encodeURIComponent(owner)}`;
}

/** The id of the main page a float page's search names with `owner=<id>`, or null. */
export function ownerOf(search: string): string | null {
    const named = new URLSearchParams(search).get('owner');
    return named === null || named === '' ? null : named;
}

/** The float id a page's search names with `?float=<id>`, or null for a main page. */
export function floatOf(search: string): string | null {
    const named = new URLSearchParams(search).get('float');
    return named === null || named === '' ? null : named;
}

/** What the layout store gives the windows of an arrangement. */
type WindowsLayout = PageMakerDeps['layout'] &
    Pick<FloatOps, 'windowTab'> &
    Pick<Reach, 'hookWindows'> & {
        /** The page or float whose tree holds a tab. */
        holding: (id: string) => { id: string } | null;
    };

/** What the windows need of the client. */
export type WindowsDeps = Omit<PageMakerDeps, 'layout' | 'madeOf' | 'focus'> & {
    layout: WindowsLayout;
    /** The app's bridge; undefined in a browser. */
    desktop: Desktop | undefined;
    notices: Pick<NoticesStore, 'post' | 'list' | 'remove'>;
    entities: { payloadOf: (held: Message, channel: 'made-page') => MadePage | null };
    /** Bring the main window to the front. */
    focusMain: () => void;
};

/** What a page does with the windows of an arrangement. */
export type Windows = {
    /**
     * Put a tab in a window of its own: a window of the app, or a browser tab at the float's
     * address. `at` is where the window opens; the size is the default one when it is left out.
     */
    openInWindow: (id: string, at?: WindowBounds) => void;
    /** Make a float a page and show it in the main window, whichever window asks. */
    makePage: (id: string) => void;
};

export function createWindows(deps: WindowsDeps): Windows {
    const { layout, desktop, notices, entities } = deps;
    /** The browser tabs this page opened, by the float each one draws. */
    const opened = new Map<string, Window>();
    /** The notifications that say where a float is, by the float. */
    const said = new Map<string, number>();

    /**
     * Take the notifications out when this page loses the front. A frame of the page that takes the
     * focus blurs the window too, and the document then still has the focus.
     */
    function left(): void {
        if (document.hasFocus()) return;
        window.removeEventListener('blur', left);
        for (const notice of said.values()) notices.remove(notice);
        said.clear();
    }

    /** Take out the notification of one float, whose tab the reader has moved on. */
    function unsay(id: string): void {
        const notice = said.get(id);
        if (notice === undefined) return;
        notices.remove(notice);
        said.delete(id);
    }

    /**
     * Say that a float is in another window, once while the words stand, and bring its browser tab
     * forward. The words come first, so the loss of the front that follows takes them out.
     */
    function bringTab(id: string): void {
        if (!notices.list().some((notice) => notice.id === said.get(id))) {
            said.set(id, notices.post(t('ui.float_elsewhere')));
            window.addEventListener('blur', left);
        }
        const tab = opened.get(id);
        if (tab !== undefined && !tab.closed) tab.focus();
    }

    layout.hookWindows(desktop === undefined ? bringTab : (id) => desktop.bridge.focusFloat(id));

    return {
        openInWindow(id, at) {
            // A caller that found the tab in another window's float has just gone to it, which
            // said where it is.
            const from = layout.holding(id);
            if (from !== null) unsay(from.id);
            layout.windowTab(id, at ?? { x: 80, y: 80, w: 900, h: 700 });
            if (desktop !== undefined) return;
            const float = layout.holding(id);
            if (float === null) return;
            const tab = window.open(floatAddress(float.id, deps.pageId), '_blank');
            if (tab !== null) opened.set(float.id, tab);
        },
        makePage: createPageMaker({
            ...deps,
            madeOf: (message) => entities.payloadOf(message, 'made-page'),
            focus: deps.focusMain
        })
    };
}
