// Layer 3, view-helper tests. How a name box of the explorer tree ends
// (views/shared/explorer/tree/naming/leave.svelte.ts), driven as naming/NameInput.svelte drives
// it, in Svelte's client runtime since its teardown is an effect's: what each way of leaving the
// box sends, a rename, a create or nothing. The decision on a leave waits for the press to end and
// for the current task, on a fake clock here, so a row the press removed, the box's teardown and
// the page's focus are read as they stand after it.
//
// The rows of a press that starts another naming before the decision run the box over the tree's
// own calls: whether its row is among the tree's rows (naming/box-naming.ts) and the accept and
// cancel of the name input (menu/row-ops.ts's rowNaming), over a fake store and a held view.
//
// It does not cover the pointer and focus events of the page that drive it, nor the tree that
// draws the box, which the look does.

import { flushSync } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Naming } from '../../../../src/lib/state/sources/explorer/naming.ts';
import { filesViewOf, type FilesView, type TreeRow } from '../../../../src/lib/state/sources/fs.ts';
import { t } from '../../../../src/lib/state/shared/words/text.ts';
import { namingListed } from '../../../../src/lib/views/shared/explorer/tree/naming/box-naming.ts';
import {
    createLeave,
    type NameLeave
} from '../../../../src/lib/views/shared/explorer/tree/naming/leave.svelte.ts';
import { rowNaming } from '../../../../src/lib/views/shared/explorer/tree/menu/row-ops.ts';
import { rooted } from '../../../ui/frame/rooted.svelte.ts';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

/**
 * The page around one box: whether its row is among the tree's rows and the document has the
 * focus, which a row sets, and the teardown of the box.
 */
type World = { page: { listed: boolean; focused: boolean }; teardown: () => void };

/**
 * A box over fakes, a rename of `notes.md` or a new item's name, with what it sent in order: a
 * rename or a create with its text, or `cancel`.
 */
function make(kind: 'rename' | 'new') {
    const sent: string[] = [];
    const page = { listed: true, focused: true };
    const made = rooted(() =>
        createLeave({
            value: () => (kind === 'rename' ? 'notes.md' : ''),
            title: () => false,
            refused: (text: string) => text === 'taken.md',
            listed: () => page.listed,
            focused: () => page.focused,
            onaccept: (text: string) => {
                sent.push(`${kind === 'rename' ? 'rename' : 'create'} ${text}`);
            },
            oncancel: () => {
                sent.push('cancel');
            }
        })
    );
    flushSync();
    let torn = false;
    const teardown = (): void => {
        if (torn) return;
        torn = true;
        made.stop();
    };
    const world: World = { page, teardown };
    return { box: made.value, sent, world };
}

type Row = {
    row: string;
    kind: 'rename' | 'new';
    drive: (box: NameLeave, world: World) => void;
    sent: string[];
};

const ROWS: Row[] = [
    {
        row: 'Enter',
        kind: 'rename',
        drive: (box) => {
            box.submit('renamed-a');
        },
        sent: ['rename renamed-a']
    },
    {
        row: 'a press elsewhere that ends with the row still listed',
        kind: 'rename',
        drive: (box) => {
            box.pressed();
            box.left('renamed-b');
            box.released();
        },
        sent: ['rename renamed-b']
    },
    {
        row: 'a press that ends after the row left the rows, its folder closed by the press',
        kind: 'rename',
        drive: (box, world) => {
            box.pressed();
            box.left('renamed-c');
            box.released();
            world.page.listed = false;
            world.teardown();
        },
        sent: ['cancel']
    },
    {
        row: 'a blur with no press while the row leaves, the file deleted',
        kind: 'rename',
        drive: (box, world) => {
            world.page.listed = false;
            box.left('renamed-d');
            world.teardown();
        },
        sent: ['cancel']
    },
    {
        row: 'a blur while the document has no focus',
        kind: 'rename',
        drive: (box, world) => {
            world.page.focused = false;
            box.left('renamed-e');
        },
        sent: ['cancel']
    },
    {
        row: 'Tab',
        kind: 'rename',
        drive: (box) => {
            box.left('renamed-g');
        },
        sent: ['rename renamed-g']
    },
    {
        row: 'a refused name left by a press',
        kind: 'rename',
        drive: (box) => {
            box.pressed();
            box.left('taken.md');
            box.released();
        },
        sent: ['cancel']
    },
    {
        row: "a new file's name left by a press on its folder row",
        kind: 'new',
        drive: (box, world) => {
            box.pressed();
            box.left('fresh.md');
            box.released();
            world.page.listed = false;
            world.teardown();
        },
        sent: ['cancel']
    },
    {
        row: 'a right-click on the box, whose text menu takes the focus',
        kind: 'rename',
        drive: (box) => {
            box.pressed();
            box.menu();
            box.left('renamed-i');
            box.released();
        },
        sent: []
    },
    {
        row: 'a teardown with no blur',
        kind: 'rename',
        drive: (_box, world) => {
            world.teardown();
        },
        sent: []
    },
    {
        row: 'a blur arriving after the teardown has run',
        kind: 'rename',
        drive: (box, world) => {
            world.teardown();
            box.left('renamed-x');
        },
        sent: []
    }
];

describe('the end of a name box of the explorer tree', () => {
    it.each(ROWS)('sends $sent for $row', ({ kind, drive, sent }) => {
        const made = make(kind);
        drive(made.box, made.world);
        vi.runAllTimers();
        expect(made.sent).toEqual(sent);
        made.world.teardown();
    });
});

/**
 * The pending names of the rows below: a rename of `notes.md`, and new items in the root, each
 * started by its own press.
 */
const RENAME: Naming = { mode: 'rename', root: 'r', path: 'notes.md', opened: 1 };
const NEW_FILE: Naming = { mode: 'file', root: 'r', path: '', opened: 1 };
const NEXT_FILE: Naming = { mode: 'file', root: 'r', path: '', opened: 2 };
const NEXT_FOLDER: Naming = { mode: 'folder', root: 'r', path: '', opened: 2 };

/** The root's line, open. */
const ROOT: TreeRow = {
    root: 'r',
    path: '',
    name: 'r',
    kind: 'dir',
    size: 0,
    depth: 0,
    open: true
};

/** The tree's rows once a press started a new item in the root: the root, the new row, the file. */
const AFTER: TreeRow[] = [
    ROOT,
    {
        root: 'r',
        path: '/',
        name: '',
        kind: 'file',
        size: 0,
        depth: 1,
        open: false,
        editing: 'new'
    },
    { root: 'r', path: 'notes.md', name: 'notes.md', kind: 'file', size: 0, depth: 1, open: false }
];

/**
 * A box opened for one pending name over the tree's own calls, a held view and a fake store, with
 * what the store was sent and the view's pending name at the end.
 */
function overTree(opened: Naming, value: string) {
    const sent: string[] = [];
    let view: FilesView = { ...filesViewOf({}), naming: opened };
    let rows: TreeRow[] = AFTER;
    const naming = rowNaming(
        {
            explorer: {
                rename: (place, name) => {
                    sent.push(`rename ${place.path} ${name}`);
                    return Promise.resolve({ ok: true, paths: [name] });
                },
                create: (into, name) => {
                    sent.push(`create ${name}`);
                    return Promise.resolve({ ok: true, paths: [name] });
                }
            },
            view: () => view,
            patch: (part) => {
                view = { ...view, ...part };
            },
            say: () => undefined,
            entries: () => [],
            deck: () => Promise.resolve('')
        },
        t
    );
    const made = rooted(() =>
        createLeave({
            value: () => value,
            title: () => false,
            refused: () => false,
            listed: () => namingListed(opened, rows, view.expanded),
            focused: () => true,
            onaccept: (text: string) => void naming.named(opened, text),
            oncancel: () => naming.cancelled(opened)
        })
    );
    flushSync();
    /** The press's click starts another name: the view holds it and the rows are drawn for it. */
    const started = (next: Naming): void => {
        view = { ...view, naming: next, expanded: ['r:'] };
        rows = AFTER;
    };
    return { box: made.value, sent, started, naming: () => view.naming, stop: made.stop };
}

type PressRow = {
    row: string;
    opened: Naming;
    next: Naming;
    typed: string;
    sent: string[];
};

const PRESS_ROWS: PressRow[] = [
    {
        row: 'a valid changed name, left by a press that starts a new file',
        opened: RENAME,
        next: NEW_FILE,
        typed: 'renamed-y',
        sent: ['rename notes.md renamed-y']
    },
    {
        row: 'an unchanged name, left by a press that starts a new file',
        opened: RENAME,
        next: NEW_FILE,
        typed: 'notes.md',
        sent: []
    },
    {
        row: 'a new file named, left by a press that starts another new file in its folder',
        opened: NEW_FILE,
        next: NEXT_FILE,
        typed: 'a.md',
        sent: ['create a.md']
    },
    {
        row: 'a new file named, left by a press that starts a new folder in its folder',
        opened: NEW_FILE,
        next: NEXT_FOLDER,
        typed: 'a.md',
        sent: ['create a.md']
    }
];

describe('the end of a name box left by a press that starts another naming', () => {
    it.each(PRESS_ROWS)(
        'sends $sent and keeps the new naming for $row',
        async ({ opened, next, typed, sent }) => {
            const made = overTree(opened, opened.mode === 'rename' ? 'notes.md' : '');
            made.box.pressed();
            made.box.left(typed);
            made.box.released();
            made.started(next);
            await vi.runAllTimersAsync();
            expect({ sent: made.sent, naming: made.naming() }).toEqual({ sent, naming: next });
            made.stop();
        }
    );
});

describe("whether a new item's box is among the tree's rows when its folder is drawn in a run", () => {
    /** Folder `x` drawn inside the run `x/y`, whose row stands at `x/y`, closed. */
    const RUN: TreeRow[] = [
        ROOT,
        {
            root: 'r',
            path: 'x/y',
            name: 'x/y',
            kind: 'dir',
            size: 0,
            depth: 1,
            open: false,
            chain: [
                { name: 'x', path: 'x' },
                { name: 'y', path: 'x/y' }
            ]
        }
    ];
    const IN_X: Naming = { mode: 'file', root: 'r', path: 'x', opened: 1 };

    it.each([
        { state: 'open', expanded: ['r:', 'r:x'], listed: true },
        { state: 'closed', expanded: ['r:'], listed: false }
    ])('answers $listed with the folder $state', ({ expanded, listed }) => {
        expect(namingListed(IN_X, RUN, expanded)).toBe(listed);
    });
});
