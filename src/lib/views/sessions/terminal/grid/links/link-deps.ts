// Layer 3, view helper of TerminalGrid.svelte. What the links of one terminal's grid read and call
// (path-links.ts `LinkDeps`), gathered from the page's stores: whether the terminal runs a task,
// where a file its output names is, and what a link opens. A path or a `file://` hyperlink opens
// the file in the view its kind needs, as a row of the Files view does (views/shared/links/
// source-file.ts `openFileByKind`): a PDF in the PDF view, a picture in the image view, a page in
// the document view, and the rest in the source tab at the line and column the link names. A
// task's error line opens its file at the line through the commands store, and an address opens
// in a new browser tab.

import type { ClientState } from '$lib/state/client/context';
import { locatePaths } from '$lib/state/sessions/source/locate';
import { openFileByKind } from '$lib/views/shared/links/source-file';
import type { LinkDeps } from './path-links';

/** The links' reads and calls for the grid of one terminal. */
export function gridLinkDeps(client: ClientState, terminal: string, mac: boolean): LinkDeps {
    const { commands, terminals, writes } = client;
    return {
        mac,
        isTask: () => terminals.terminalById(terminal)?.task === true,
        errorFile: (file) => commands.errorFile(terminal, file),
        openAt: commands.openAt,
        locate: (paths) => locatePaths(writes, terminal, paths),
        open: (place) => {
            void openFileByKind(client, place);
        },
        browse: (url) => window.open(url, '_blank', 'noopener'),
        now: () => Date.now()
    };
}
