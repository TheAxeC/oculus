// Layer 4, tree check. The arrangements of config/defaults/layout.yml, read from the shipped file:
// each rail page is first made from its arrangement, a workbench page from the `workbench:` key,
// and an arrangement the reader refuses (parseArrangement answers null) makes no page, so the page
// opens nothing. One row per arrangement of the file and one for `workbench:`, so a page added
// later is checked the day it is added. The rows of `pinned` read the forms of a pinned tab and a
// `pinned:` of another value, which makes the arrangement not add up. The rows of `row_hidden` read
// a pane, and an empty pane, made with its tab row hidden, a `row_hidden:` of another value, which
// makes the arrangement not add up, a pane without the key, and the one hidden row of the shipped
// Explorer and workbench pages.

import { describe, expect, it } from 'vitest';
import {
    engineDir,
    loadConfig,
    textCatalog,
    unplacedGroup
} from '../../../src/lib/data/sources/config.ts';
import { collectionViews } from '../../../src/lib/data/snapshot/normalise.ts';
import { boardsSource } from '../../../src/lib/state/boards/board/presets.ts';
import { parseArrangement } from '../../../src/lib/state/workbench/navigation/arrangement.ts';
import { panes, tabsOf, type Layout } from '../../../src/lib/state/workbench/layout/index.ts';
import {
    pageBoards,
    registerAll,
    registerBoards,
    registerCollections
} from '../../../src/routes/views.ts';
import { createClientState } from '../../fixtures/client.ts';

const { config } = loadConfig(engineDir());
const arrangements = config.arrangements as Record<string, unknown>;

/** Each page the file arranges: the rail pages by their key, and the workbench page. */
const pages: [string, unknown][] = [
    ...Object.entries(arrangements),
    ['workbench', config.workbench]
];

describe('the arrangements of config/defaults/layout.yml', () => {
    it.each(pages)('the %s page parses and names only views the catalogue knows', (_page, node) => {
        const client = createClientState();
        registerAll(client.registry);
        const collections = collectionViews(config, unplacedGroup(config));
        registerCollections(client.registry, collections);
        const source = boardsSource(config, () => 'layout.yml');
        registerBoards(client.registry, pageBoards(source, textCatalog(config), collections));
        const known = new Set(client.registry.views().map((view) => view.id));
        const built = parseArrangement(node);
        expect(built).not.toBeNull();
        const named = built === null ? [] : tabsOf(built.root).map((tab) => tab.view);
        expect(named.filter((view) => !known.has(view))).toEqual([]);
    });
});

/** An arrangement of one pane holding `tabs`. */
function pane(tabs: unknown[]): unknown {
    return { root: { kind: 'pane', view: tabs } };
}

describe('the pinned tabs of an arrangement', () => {
    it('reads { view, pinned: true } and { view, state, pinned: true } as pinned tabs', () => {
        const built = parseArrangement(
            pane([
                { view: 'help', pinned: true },
                { view: 'doc', state: { path: 'README.md' }, pinned: true }
            ])
        );
        const tabs = built === null ? [] : tabsOf(built.root);
        expect(tabs.map((tab) => [tab.view, tab.pinned, tab.state])).toEqual([
            ['help', true, {}],
            ['doc', true, { path: 'README.md' }]
        ]);
    });

    it('puts the pinned tabs of a pane before the others', () => {
        const built = parseArrangement(pane(['files', { view: 'help', pinned: true }]));
        const tabs = built === null ? [] : tabsOf(built.root);
        expect(tabs.map((tab) => [tab.view, tab.pinned === true])).toEqual([
            ['help', true],
            ['files', false]
        ]);
    });

    it.each([false, 'yes', 1, null])('makes nothing of a tab with pinned: %s', (value) => {
        expect(parseArrangement(pane([{ view: 'help', pinned: value }]))).toBeNull();
    });

    it.each(pages)('pins every tab the %s page names', (_page, node) => {
        const built = parseArrangement(node);
        const tabs = built === null ? [] : tabsOf(built.root);
        expect(tabs.filter((tab) => tab.pinned !== true).map((tab) => tab.view)).toEqual([]);
    });
});

/** The pane of a page's tree at `path`, the index of a child at each split on the way. */
function paneAt(node: Layout, path: number[]): Layout | undefined {
    if (path.length === 0) return node;
    return node.kind === 'split' ? paneAt(node.children[path[0]], path.slice(1)) : undefined;
}

describe('the hidden tab row of an arrangement pane', () => {
    it('reads { kind: pane, view, row_hidden: true } as a pane whose row is hidden', () => {
        const built = parseArrangement({
            root: { kind: 'pane', view: ['terminal'], row_hidden: true }
        });
        expect(built?.root).toMatchObject({ kind: 'pane', rowHidden: true });
        expect(built === null ? [] : tabsOf(built.root).map((tab) => tab.view)).toEqual([
            'terminal'
        ]);
    });

    it('reads { kind: pane, view: [], row_hidden: true } as an empty pane whose row is hidden', () => {
        const built = parseArrangement({ root: { kind: 'pane', view: [], row_hidden: true } });
        expect(built?.root).toMatchObject({ kind: 'pane', tabs: [], rowHidden: true });
    });

    it.each([false, 'yes', 1, null])('makes nothing of a pane with row_hidden: %s', (value) => {
        expect(
            parseArrangement({ root: { kind: 'pane', view: ['terminal'], row_hidden: value } })
        ).toBeNull();
    });

    it('reads a pane without row_hidden as a pane with no rowHidden', () => {
        const built = parseArrangement({ root: { kind: 'pane', view: ['terminal'] } });
        expect(built === null ? null : 'rowHidden' in built.root).toBe(false);
    });

    it.each([
        ['explorer', arrangements.explorer],
        ['workbench', config.workbench]
    ])('hides the tab row of the lower right pane of the %s page alone', (_page, node) => {
        const built = parseArrangement(node);
        const lower = built === null ? undefined : paneAt(built.root, [1, 1]);
        expect(lower).toMatchObject({ kind: 'pane', rowHidden: true });
        const hidden = built === null ? [] : panes(built.root);
        expect(
            hidden.filter(({ pane }) => pane.rowHidden === true).map(({ path }) => path)
        ).toEqual([[1, 1]]);
    });
});
