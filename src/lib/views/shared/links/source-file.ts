// Layer 3, shared view support. What the control that opens a view's own file does, apart from the
// control so the tab it opens can be read without a rendering: the source tab for a file a caller
// knows is text, and the view a file's kind needs for one named by a path from outside
// (state/workbench/layout/instance.ts's `tabForFile`).

import type { ClientState } from '$lib/state/client/context';
import type { OpenOptions } from '$lib/state/workbench/layout.svelte';
import { tabForFile, type FileTabReader } from '$lib/state/workbench/layout';
import {
    libraryFileState,
    sourceFileState,
    type LibraryFile,
    type SourceFile
} from '$lib/state/sessions/source/place';

export type { LibraryFile, SourceFile };

/** What choosing a file's view by its kind reads of the page: the files, the apps, the source. */
function fileTabReader(client: Pick<ClientState, 'fs' | 'appShell' | 'source'>): FileTabReader {
    return {
        readFileKind: client.fs.readFileKind,
        opens: client.appShell.opens,
        source: client.source
    };
}

/**
 * Open a file named by a path in the view its kind needs, as the Files view opens a row: a PDF in
 * the PDF view, a picture in the image view, a page in the document view, and the rest in the
 * source tab at the place the file names. The tab opens once the file's kind is read.
 */
export async function openFileByKind(
    client: Pick<ClientState, 'fs' | 'appShell' | 'source' | 'layout'>,
    file: SourceFile,
    options?: OpenOptions
): Promise<string> {
    const tab = await tabForFile(fileTabReader(client), file);
    return client.layout.openView(tab.view, tab.state, undefined, options);
}

/** Open a file the caller knows is text in the source tab, at the place the file names. */
export function openSourceFile(
    client: ClientState,
    file: SourceFile,
    options?: OpenOptions
): string {
    return client.layout.openView('source', sourceFileState(client, file), undefined, options);
}

/**
 * Open a library file a language server named, in the tab that holds it or a new one, at a line
 * and column of it. The address is the tab's identity, and the file's own name its label.
 */
export function openLibraryFile(
    client: ClientState,
    file: LibraryFile,
    options?: OpenOptions
): string {
    return client.layout.openView('source', libraryFileState(client, file), undefined, options);
}

/**
 * Open the file a reference names at its line and column: a file of a served root, or a library
 * file, which a reference carries as an address in `path` with the file's name in `library`. With
 * an `end` (a line and column, counted from one) the range from the start to it is selected, the
 * whole match of a reference; with none the word at the column is.
 */
export function openReference(
    client: ClientState,
    file: { root: string; path: string; library?: string },
    line: number,
    column: number,
    end?: { line: number; column: number },
    options?: OpenOptions
): string {
    const to = end === undefined ? {} : { endLine: end.line, endColumn: end.column };
    if (file.library !== undefined) {
        return openLibraryFile(
            client,
            { library: file.path, name: file.library, line, column, ...to },
            options
        );
    }
    return openSourceFile(
        client,
        { root: file.root, path: file.path, line, column, ...to },
        options
    );
}
