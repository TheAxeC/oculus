// Layer 2, client state, pure. What a drop of things from outside the page (files and folders from
// Finder) on a pane comes to, as VS Code's editor drop does it (workbench/browser/dnd.ts
// `ResourcesDropHandler`). Each file opens as a tab, in the order dropped: by its path where the
// page was given one, which the app's preload reads off the dropped file, and from its bytes where
// it was not, as in a browser tab, which hands the page a file's bytes and never its path. A folder
// with its path is added to the workspace's folders; a folder with none, which is all a browser
// tab gives, opens a tab that says it is a folder, as VS Code for the web opens a dropped folder in
// the text editor's error, "The file is not displayed in the text editor because it is a
// directory." (workbench/contrib/files/browser/editors/textFileEditor.ts).
//
// A file with no path opens in the view the app opens it in by its path (`droppedView`): a text
// file as a copy, its whole text in an untitled source tab, marked when its bytes are not UTF-8
// text throughout; a page in the document view; a picture, a PDF and any other file in the file
// view, which draws a download line for a file it cannot show. The document view and the file view
// draw the file from an object address of its bytes (`droppedFileState`). The tab of a copy, of
// such a file and of a folder is not saved with the arrangement, since no reload can read its
// bytes again.
//
// A drag carries outside files when its types hold the browser's `Files` and none of the Files
// tree's own row types, which a row dragged out of the tree carries.

import { FILE_DRAG, FOLDER_DRAG } from '../../../../sources/fs.ts';
import { typeOfFile } from '../../../../sources/explorer/file-type.ts';
import { isTextBytes, isWholeText } from '../../../../../data/helpers/files/text-kind.ts';
import type { DroppedCopy } from '../../../../sessions/source/draft.ts';
import { t } from '../../../../shared/words/text.ts';

/** The type a drag from outside the page carrying files holds. */
const OUTSIDE_FILES = 'Files';

/** Whether a drag's types say it carries files from outside the page and no row of the tree. */
export function carriesOutsideFiles(types: readonly string[]): boolean {
    return (
        types.includes(OUTSIDE_FILES) && !types.includes(FILE_DRAG) && !types.includes(FOLDER_DRAG)
    );
}

/** A place a drop lands on that can say whether a part of the page around it is marked. */
type Marked = { closest: (selectors: string) => unknown };

/** Whether a drop's target is an element, which can be asked what is around it. */
function isMarked(target: unknown): target is Marked {
    return (
        typeof target === 'object' &&
        target !== null &&
        typeof (target as Partial<Marked>).closest === 'function'
    );
}

/**
 * Whose a drag over a pane's body is, by its `types`, the drag the page carries (`carried`, null
 * for none) and the element under the pointer: `view` for files from outside over a part of the
 * page marked `data-takes-drop` (a view that takes them itself: the Files view, a note's editor, a
 * slide), `pane` for them anywhere else in the body, and null for a drag that is not one of files
 * from outside.
 */
export function outsideTaker(
    types: readonly string[],
    carried: { kind: string } | null,
    target: unknown
): 'pane' | 'view' | null {
    if (!carriesOutsideFiles(types)) return null;
    if (carried !== null && carried.kind !== 'outside') return null;
    const taken = isMarked(target) && target.closest('[data-takes-drop]') !== null;
    return taken ? 'view' : 'pane';
}

/** One thing dropped on a pane: its name, whether it is a folder, and its path when known. */
export type DroppedThing = { name: string; directory: boolean; path: string | null };

/**
 * One tab a drop opens: where it was among the things dropped, its name, its path or none, and
 * whether it is a folder (one with no path, which opens the tab that says so).
 */
type DroppedOpen = { at: number; name: string; path: string | null; directory: boolean };

/** What a drop on a pane does: the tabs it opens, in order, and the folders it adds. */
export type PaneDrop = { opens: DroppedOpen[]; adds: string[] };

/** The tabs a drop on a pane opens, and the folders with a path it adds to the workspace. */
export function paneDrop(things: readonly DroppedThing[]): PaneDrop {
    const opens: DroppedOpen[] = [];
    const adds: string[] = [];
    things.forEach((one, at) => {
        const path = one.path === '' ? null : one.path;
        if (one.directory && path !== null) adds.push(path);
        else opens.push({ at, name: one.name, path, directory: one.directory });
    });
    return { opens, adds };
}

/**
 * The layout state of the tab a copy, or a folder with no path, opens in: an untitled source tab
 * under its name that lives only as long as its page (saved/transient.ts), since the page holds its
 * bytes.
 */
export function copyTabState(name: string): { untitled: true; label: string; transient: true } {
    return { untitled: true, label: name, transient: true };
}

/**
 * The view a file dropped with no path opens in, by its name and its head bytes as the app
 * chooses for a file with a path (sources/fs-parts/kinds.ts `readFileKind`, then
 * layout/instance.ts `tabForKind`): `source` for text, which opens as a copy, `document` for a
 * page, and `file` for a picture, a PDF and anything else.
 */
export function droppedView(name: string, head: Uint8Array): 'source' | 'document' | 'file' {
    const kind = typeOfFile(name, head).kind;
    if (kind === 'html') return 'document';
    return kind === 'text' ? 'source' : 'file';
}

/**
 * The layout state of the tab of the document view or the file view over a dropped file: its
 * name, the object address of its bytes and its size, living only as long as its page, as a
 * copy's does.
 */
export function droppedFileState(
    name: string,
    address: string,
    size: number
): { label: string; blob: string; size: number; transient: true } {
    return { label: name, blob: address, size, transient: true };
}

/**
 * The copy of a dropped file from its bytes: `head`, the first TEXT_SNIFF_READ of them, and `body`,
 * all of them.
 */
export function droppedCopy(head: Uint8Array, body: Uint8Array): DroppedCopy {
    if (!isTextBytes(head)) return { text: '', notText: false, error: t('source.file_not_text') };
    return { text: new TextDecoder().decode(body), notText: !isWholeText(body), error: '' };
}

/** The copy that stands for a folder dropped with no path: no text, and VS Code's sentence. */
export function droppedFolder(): DroppedCopy {
    return { text: '', notText: false, error: t('source.dropped_directory') };
}
