// Layer 2, client-state tests. A tab that lives only as long as its page (saved/transient.ts): the
// copy of a file dropped in a browser tab, or the tab drawing a dropped picture, PDF or page from
// its bytes, which the page holds and no reload can read again.
// The saved arrangement holds no such tab, so a reload opens the page without it: a pane keeps its
// other tabs, and a float that held only such tabs is not saved. An arrangement another page saved,
// which this page takes in place of its own, keeps this page's such tabs in the pane they were in.

import { describe, expect, it } from 'vitest';
import { serialiseLayout } from '../../../../../src/lib/state/workbench/layout/index.ts';
import { tabsOf } from '../../../../../src/lib/state/workbench/layout/instance.ts';
import type {
    Float,
    Instance,
    Pages
} from '../../../../../src/lib/state/workbench/layout/model.ts';
import {
    copyTabState,
    droppedFileState
} from '../../../../../src/lib/state/workbench/layout/open/untitled/dropped.ts';
import { keepTransient } from '../../../../../src/lib/state/workbench/layout/saved/transient.ts';
import { floating, heldPages, instance, pageAround } from '../layout-fixture.ts';

/** The tab a file dropped in a browser tab opens as, its copy held by the page. */
const copyTab: Instance = { id: 'copy', view: 'source', state: copyTabState('notes.txt') };

/** A page `main` of one pane holding these tabs, the first shown. */
function holding(tabs: Instance[], floats: Pages['floats'] = []): Pages {
    return heldPages(
        [pageAround('main', { kind: 'pane', tabs, active: tabs[0]?.id ?? '' })],
        floats
    );
}

/** The ids of the tabs of every page and float of an envelope, as the saved text holds them. */
function savedTabs(pages: Pages): string[] {
    const envelope = JSON.parse(serialiseLayout(pages)) as Pages;
    return [
        ...envelope.pages.flatMap((page) => tabsOf(page.workbench.root)),
        ...envelope.floats.flatMap((float) => tabsOf(float.workbench.root))
    ].map((tab) => tab.id);
}

describe('a tab that lives only as long as its page', () => {
    it('is not in the saved arrangement of a page that holds it', () => {
        const pages = holding([copyTab, instance('a'), instance('b')]);
        expect(savedTabs(pages)).toEqual(['a', 'b']);
    });

    it('is not saved when it draws a dropped picture, PDF or page from its bytes', () => {
        const drawn = (id: string, view: string, name: string): Instance => ({
            id,
            view,
            state: droppedFileState(name, `blob:http://127.0.0.1/${id}`, 1)
        });
        const pages = holding([
            drawn('png', 'file', 'shot.png'),
            instance('a'),
            drawn('pdf', 'file', 'paper.pdf'),
            drawn('page', 'document', 'a.html')
        ]);
        expect(savedTabs(pages)).toEqual(['a']);
    });

    it('takes a float that held only such tabs out of the saved arrangement', () => {
        const float: Float = {
            ...floating('f', []),
            workbench: { root: { kind: 'pane', tabs: [copyTab], active: 'copy' } }
        };
        const pages = holding([instance('a')], [float]);
        expect(JSON.parse(serialiseLayout(pages))).toMatchObject({ floats: [] });
    });

    it('stays in its pane when the page takes the arrangement another page saved', () => {
        const held = holding([instance('a'), copyTab]);
        const adopted = holding([instance('a'), instance('b')]);
        const kept = keepTransient(held, adopted);
        expect(tabsOf(kept.pages[0].workbench.root).map((tab) => tab.id)).toEqual([
            'a',
            'b',
            'copy'
        ]);
    });
});
