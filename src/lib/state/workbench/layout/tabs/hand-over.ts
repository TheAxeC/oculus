// Layer 2, client state. A source tab's file on disk read by its kind before its text is read: on
// the tab's first read, on Read Again, and on a read again of a clean tab whose file changed on
// disk. It is its own module because the source tab's view and the source store both ask it, and
// it reads the file store, the apps and the layout, which the source store does not import.
//
// The tab asks what the file's head bytes are, whatever its name says (`readHeadKind`, the bytes a
// row of the Files view reads), so a page or a picture whose bytes are text, an HTML file or an
// SVG, stays in the tab that was opened on it. A text file, a file gone, and a tab holding unsaved
// text are read into the tab, the unsaved text kept, since it is the reader's. A file whose head
// could not be read is read into the tab too, which says the read's error and offers Read Again:
// the name's answer is never enough to hand a tab over. A file whose bytes are not text opens in
// the view its kind needs (`readFileKind`, then `tabForKind`), which takes the source tab's own
// place, the same tab in the same pane at the same place in the strip, a preview staying a
// preview and a pinned tab staying pinned (the layout's `handOver`); when the page already holds
// that view over the file, that tab is shown and the source tab closes. Where the view a kind
// needs is the source tab itself (a file in an apps folder), the tab says on its line that the
// file is not text and reads none of it. So no source tab draws the bytes of a file that is not
// text, whatever opened it and whatever the file became while the tab was open.

import { instanceText, tabForKind, type AppOpens } from '../instance.ts';
import type { ViewId } from '../model.ts';

/** One answer of the file store's kind reads. */
type KindAnswer = { kind: string; unread?: true };

/** What reading a tab's file by its kind reads and changes. */
export type HandOverDeps = {
    readHeadKind: (root: string, path: string, fresh?: boolean) => Promise<KindAnswer>;
    readFileKind: (root: string, path: string) => Promise<KindAnswer>;
    opens: AppOpens;
    layout: {
        instanceView: (id: string) => ViewId | undefined;
        instanceLayoutState: (id: string) => unknown;
        handOver: (id: string, view: ViewId, state: unknown) => string;
        closeInstance: (id: string) => void;
    };
    source: {
        sourceDirty: (id: string) => boolean;
        refuseNotText: (id: string, root: string, path: string) => void;
    };
};

/**
 * Read the file of source tab `id` by its kind: true when the caller reads the file into the tab,
 * false when the tab was handed over, refused, or holds a file other than that one. `fresh` reads
 * the file's head again whatever is held of it, for a read again after the file changed on disk.
 */
export async function readsAsText(
    deps: HandOverDeps,
    id: string,
    root: string,
    path: string,
    fresh = false
): Promise<boolean> {
    const [head, found] = await Promise.all([
        deps.readHeadKind(root, path, fresh),
        deps.readFileKind(root, path)
    ]);
    const state = deps.layout.instanceLayoutState(id);
    const here =
        deps.layout.instanceView(id) === 'source' &&
        instanceText(state, 'root') === root &&
        instanceText(state, 'path') === path;
    if (!here) return false;
    if (head.unread === true || head.kind !== 'other') return true;
    if (deps.source.sourceDirty(id)) return true;
    const next = tabForKind(found.kind, root, path, undefined, deps.opens);
    if (next.view === 'source') {
        deps.source.refuseNotText(id, root, path);
        return false;
    }
    const shown = deps.layout.handOver(id, next.view, next.state);
    if (shown !== id) deps.layout.closeInstance(id);
    return false;
}
