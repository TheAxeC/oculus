// Layer 3, view-partial tests. A drop of files from Finder on the workspace's head row of the Files
// tree, or on the empty space under its rows (views/shared/explorer/tree/control/dragging.svelte.ts
// `overHead`, `droppedHead`, `overTail` and `droppedTail`): the files upload into the top of the
// workspace's last folder, as VS Code's Explorer takes a drop on no row (explorerViewer.ts
// `roots[roots.length - 1]`), through the same drop a folder row takes, and a workspace with no
// folder takes nothing. A drag of the tree's own rows over the head is not this drop. The pointer
// leaving the head row takes the tint of that folder away.
//
// It does not cover the browser's own drag events, which the look does.

import { describe, expect, it, vi } from 'vitest';
import { createDragging } from '../../../../src/lib/views/shared/explorer/tree/control/dragging.svelte.ts';
import { FILE_DRAG, type FsRoot, type TreeRow } from '../../../../src/lib/state/sources/fs.ts';

/**
 * A drag event carrying one file from Finder, or a row of the tree with `row`, over `at` (the
 * element it is over and was handed to), and the spy its `preventDefault` is.
 */
function dropEvent(
    row = false,
    at: unknown = null
): { event: DragEvent; prevented: ReturnType<typeof vi.fn> } {
    const file = new File(['words'], 'a.txt');
    const prevented = vi.fn();
    const event = {
        dataTransfer: {
            types: row ? ['Files', FILE_DRAG] : ['Files'],
            dropEffect: 'unset',
            items: [{ kind: 'file', getAsFile: () => file, webkitGetAsEntry: () => null }]
        },
        target: at,
        currentTarget: at,
        relatedTarget: null,
        preventDefault: prevented
    } as unknown as DragEvent;
    return { event, prevented };
}

/** A tree over these roots, recording the drops from Finder its dropper is handed. */
function tree(roots: string[]) {
    const dropped: unknown[] = [];
    const dragging = createDragging({
        roots: (): FsRoot[] => roots.map((key) => ({ key, dir: `/hub/${key}` })),
        picked: () => ({ selected: null, selection: [], anchor: null }),
        drawn: () => [],
        dropper: {
            rows: () => Promise.resolve(),
            outside: (things, target, typing) => {
                dropped.push({ names: things.map((one) => one.name), target, typing });
                return Promise.resolve();
            }
        },
        order: () => [],
        onreorder: () => undefined
    });
    return { dragging, dropped };
}

/** The row of root `root` itself. */
function rootRow(root: string): TreeRow {
    return { root, path: '', kind: 'dir', name: root, depth: 0 } as TreeRow;
}

describe('a drop from Finder on the workspace head row', () => {
    it('uploads into the top of the last folder of the workspace', () => {
        const { dragging, dropped } = tree(['ordo', 'cath']);
        const { event, prevented } = dropEvent();
        dragging.overHead(event);
        dragging.droppedHead(event);
        expect(prevented).toHaveBeenCalled();
        expect(dropped).toEqual([
            { names: ['a.txt'], target: { root: 'cath', path: '', kind: 'dir' }, typing: false }
        ]);
    });

    it('takes nothing for a workspace with no folder, or for a row of the tree', () => {
        const empty = tree([]);
        const none = dropEvent();
        empty.dragging.droppedHead(none.event);
        const rows = tree(['ordo']);
        rows.dragging.droppedHead(dropEvent(true).event);
        expect([empty.dropped, rows.dropped]).toEqual([[], []]);
        expect(none.prevented).not.toHaveBeenCalled();
    });

    it('tints the last folder while the pointer is over it, and not once the pointer leaves', () => {
        const { dragging } = tree(['ordo', 'cath']);
        const head = document.createElement('div');
        dragging.overHead(dropEvent(false, head).event);
        const over = [dragging.tinted(rootRow('ordo')), dragging.tinted(rootRow('cath'))];
        dragging.left(dropEvent(false, head).event);
        expect({ over, left: dragging.tinted(rootRow('cath')) }).toEqual({
            over: [false, true],
            left: false
        });
    });
});

describe('a drop from Finder on the empty space under the rows', () => {
    it('uploads into the top of the last folder of the workspace', () => {
        const { dragging, dropped } = tree(['ordo', 'cath']);
        const space = document.createElement('ul');
        const { event, prevented } = dropEvent(false, space);
        dragging.overTail(event);
        dragging.droppedTail(event);
        expect(prevented).toHaveBeenCalled();
        expect(dropped).toEqual([
            { names: ['a.txt'], target: { root: 'cath', path: '', kind: 'dir' }, typing: false }
        ]);
    });
});
