// Layer 2, client state. Make this a page, picked in any window of an arrangement. In a window of
// the pages the page is shown by the operation itself. A float's own window, or the browser tab
// that draws it, goes once its float is a page, so it asks the main page that opened it to show the
// page, over the server's socket as a PDF in a window of its own asks for a source line; every main
// page hears it, and the one named acts. The message and the save that lists the page travel apart,
// so the main page shows the page as soon as its list holds it.

import type { MadePage, Message } from '../../../../../../data/model/index.ts';
import type { SocketStore } from '../../../../../shared/stores/shapes.ts';
import type { Page } from '../../../model.ts';
import type { FloatedOps } from './store.ts';

/** What Make this a page needs of the client. */
export type PageMakerDeps = {
    layout: Pick<FloatedOps, 'makePage'> & {
        pages: () => Page[];
        switchPage: (id: string) => void;
    };
    socket: Pick<SocketStore, 'send' | 'listen'>;
    /** The page a `made-page` message names, or null for one that does not read. */
    madeOf: (message: Message) => MadePage | null;
    /** The float this window draws alone, or null for a window of the pages. */
    float: string | null;
    /** The id of this page when it is a main page. */
    pageId: string;
    /** The id of the main page that opened this window, or null. */
    owner: string | null;
    /** Bring the main window to the front. */
    focus: () => void;
};

/** Make a float a page, and in a window of the pages show the pages other windows make. */
export function createPageMaker(deps: PageMakerDeps): (id: string) => void {
    const { layout, socket, float } = deps;

    if (float === null) {
        const waiting: { page: string | null } = $state({ page: null });
        socket.listen('made-page', (message) => {
            const made = deps.madeOf(message);
            if (made === null || (made.owner ?? deps.pageId) !== deps.pageId) return;
            waiting.page = made.page;
        });
        $effect.root(() => {
            $effect(() => {
                const { page } = waiting;
                if (page === null || !layout.pages().some((one) => one.id === page)) return;
                waiting.page = null;
                layout.switchPage(page);
                deps.focus();
            });
        });
    }

    return (id) => {
        layout.makePage(id);
        if (id !== float) return;
        const page: MadePage = { owner: deps.owner, page: id };
        socket.send({ type: 'made-page', ...page });
        deps.focus();
    };
}
