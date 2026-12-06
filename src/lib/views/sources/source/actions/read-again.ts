// Layer 3, view partial of Source.svelte. A source tab's read of its file: the first read of the
// tab, and Read Again of a tab that could not open its file. A tab over a file on disk is read by
// its head bytes first (state/workbench/layout/tabs/hand-over.ts): a text file, one gone, one
// whose head could not be read and a tab holding unsaved text are read into the tab, and a file
// whose bytes are not text opens in the view its kind needs in this tab's own place, or the tab
// says the file is not text. The file view's hand-on of a text file to the source tab
// (views/sources/file/File.svelte) asks the same question of the same head bytes, so no tab moves
// back and forth. A file whose head is text and whose later bytes are not is text by its head and
// is read in, read-only.
//
// A tab over a file at HEAD or in the index reads that version from git, whose read says a version
// that is not text cannot be shown. An answer that lands after the tab closed or was pointed at
// another file changes nothing.

import type { ClientState } from '$lib/state/client/context';
import type { HeadStage } from '$lib/state/sources/repositories/file-git';
import { readsAsText, type HandOverDeps } from '$lib/state/workbench/layout';

/** The tab being read: its instance and its file. */
export type ReadAgain = {
    id: string;
    root: string;
    path: string;
    /** The version a tab over the file at HEAD or in the index holds. */
    head: HeadStage | undefined;
};

/** Read Again: the tab's file read by its kind, or its version at HEAD or in the index again. */
export async function readAgain(client: ClientState, tab: ReadAgain): Promise<void> {
    if (tab.head !== undefined) {
        await client.source.reloadHead(tab.id, tab.root, tab.path, tab.head);
        return;
    }
    await readByKind(client, tab.id, tab.root, tab.path);
}

/**
 * The first read of a source tab, in the shape its draft's load is called with: a tab over a file
 * on disk is read by its kind, and one over a version at HEAD or in the index from git.
 */
export function firstReader(
    client: ClientState
): (id: string, root: string, path: string, head?: HeadStage) => Promise<void> {
    return (id, root, path, head) => {
        if (head !== undefined || root === '' || path === '') {
            return client.source.loadSourceDraft(id, root, path, head);
        }
        return readByKind(client, id, root, path);
    };
}

/** What reading by kind reads and changes, out of the page's stores. */
function handOverDeps(client: ClientState): HandOverDeps {
    return {
        readHeadKind: client.fs.readHeadKind,
        readFileKind: client.fs.readFileKind,
        opens: client.appShell.opens,
        layout: client.layout,
        source: client.source
    };
}

/** Read a tab's file on disk by its kind: into the tab, into the view that shows it, or refused. */
async function readByKind(client: ClientState, id: string, root: string, path: string) {
    if (await readsAsText(handOverDeps(client), id, root, path)) {
        await client.source.loadSourceDraft(id, root, path);
    }
}
