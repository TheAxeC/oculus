// Layer 2, client-state tests. Which tabs a page holds and what closing it asks: the rules the
// shell's pane menus and page leaves and the Pages view read, over hand-built page lists and
// instance ids; and the file a document tab names, of the hub or of Oculus's own folder.

import { describe, expect, it } from 'vitest';
import {
    closeAsk,
    closeWords,
    createPageFlows,
    fileOfTab,
    type HeldClose,
    pageInstanceIds,
    shownFileOfTab
} from '../../../../src/lib/state/workbench/navigation/pages.ts';
import type { Page } from '../../../../src/lib/state/workbench/layout/index.ts';
import { bench, pane, split } from '../layout/layout-fixture.ts';
import { engineDir, loadConfig, textCatalog } from '../../../../src/lib/data/sources/config.ts';
import { setCatalog, t } from '../../../../src/lib/state/shared/words/text.ts';
import { createClientState } from '../../../fixtures/client.ts';

setCatalog(textCatalog(loadConfig(engineDir()).config));

/** One page holding a tree, named as given. */
function page(id: string, label: string, root = pane([])): Page {
    return { id, label, workbench: bench(root) };
}

describe('the question a close asks', () => {
    it("lists every instance of every pane of a page, in the tree's own order", () => {
        const two = split('row', [0.5, 0.5], [pane(['a']), pane(['b', 'c'])]);
        expect(pageInstanceIds(page('p', '', pane(['a', 'b'])))).toEqual(['a', 'b']);
        expect(pageInstanceIds(page('p', '', two))).toEqual(['a', 'b', 'c']);
        expect(pageInstanceIds(page('p', ''))).toEqual([]);
    });
});

describe('what a close asks once a busy terminal is known', () => {
    const dirty = (id: string): boolean => id === 'text';
    const nameOf = (id: string): string => (id === 'text' ? 'notes.md' : id);
    const build = { id: 'a1a1a1-shell', name: 'build', command: 'npm' };
    const MANY = 'Close this pane and the 2 tabs in it?';

    it('asks one question over a pane with unsaved text and a busy terminal, the text first', () => {
        const ask = closeAsk({
            ids: ['text', 't'],
            unsaved: dirty,
            nameOf,
            many: MANY,
            busy: [build]
        });
        expect([ask?.message, ask?.dirty]).toEqual([t('ui.tabs_close_dirty.one'), ['text']]);
        const detail = ask?.detail ?? '';
        expect(detail).toContain('notes.md');
        expect(detail).toContain('build');
        expect(detail.indexOf('notes.md')).toBeLessThan(detail.indexOf('build'));
    });
});

describe('what a close asks once the tabs the autosave mode saves were saved', () => {
    const nameOf = (id: string): string => id;

    /** A ui store whose tab `text` holds unsaved text until a saver takes it. */
    function held(saver: (open: Set<string>, ids: string[]) => void) {
        const { ui } = createClientState();
        const open = new Set(['text']);
        ui.registerUnsaved((id) => open.has(id));
        ui.registerSaveBeforeClose((ids) => {
            saver(open, ids);
            return Promise.resolve();
        });
        return ui;
    }

    it('asks nothing for a tab the save took, and answers no tab left unsaved', async () => {
        const ui = held((open, ids) => ids.forEach((id) => open.delete(id)));
        expect(await ui.saveBeforeClose(['text'])).toEqual([]);
        const asked = closeAsk({
            ids: ['text'],
            unsaved: ui.unsaved,
            nameOf,
            many: 'many',
            busy: []
        });
        expect(asked).toBeNull();
    });

    it('asks the unsaved-text question for a tab whose save was refused', async () => {
        const ui = held(() => undefined);
        expect(await ui.saveBeforeClose(['text'])).toEqual(['text']);
        const asked = closeAsk({
            ids: ['text'],
            unsaved: ui.unsaved,
            nameOf,
            many: 'many',
            busy: []
        });
        expect(asked && closeWords(asked)).toBe(t('ui.tabs_close_dirty.one'));
    });

    it('asks to save the tabs left unsaved when several tabs close, naming them, and how many go once none is', async () => {
        const ui = held((open, ids) => ids.forEach((id) => open.delete(id)));
        const asked = closeAsk({
            ids: ['text', 'other'],
            unsaved: ui.unsaved,
            nameOf,
            many: 'Close 2 tabs?',
            busy: []
        });
        expect(await ui.saveBeforeClose(['text', 'other'])).toEqual([]);
        expect([asked?.message, asked?.dirty]).toEqual([t('ui.tabs_close_dirty.one'), ['text']]);
        expect(asked?.detail).toContain('text');
        const after = closeAsk({
            ids: ['text', 'other'],
            unsaved: ui.unsaved,
            nameOf,
            many: 'Close 2 tabs?',
            busy: []
        });
        expect(after).toEqual({ message: 'Close 2 tabs?', detail: '', dirty: [] });
    });
});

describe('the close of a page holding unsaved text', () => {
    /**
     * The flows of one page `p` holding the tabs `a` and `text`, `text` holding unsaved text, whose
     * Save writes it when `takes`: the question the close holds, and what its Save closed.
     */
    async function closing(takes: boolean) {
        const dirty = new Set(['text']);
        const closed: string[] = [];
        let hold: (given: HeldClose) => void = () => undefined;
        const held = new Promise<HeldClose>((put) => (hold = put));
        const flows = createPageFlows({
            pages: () => [page('p', 'P', pane(['a', 'text']))],
            unsaved: (id) => dirty.has(id),
            saveBeforeClose: (ids) => Promise.resolve(ids.filter((id) => dirty.has(id))),
            saveForClose: (ids) => {
                if (takes) ids.forEach((id) => dirty.delete(id));
                return Promise.resolve(takes ? [] : ids);
            },
            busyTerminals: () => Promise.resolve([]),
            viewFor: () => undefined,
            closePage: (id) => closed.push(`page ${id}`),
            closeTab: (id, on) => closed.push(`tab ${id} of ${on}`),
            holdClose: (given) => {
                if (given !== null) hold(given);
            },
            ask: () => Promise.resolve('no')
        });
        flows.close('p');
        const asked = await held;
        await flows.saveAndClose(asked);
        return { asked, closed, left: dirty.has('text') };
    }

    const ROWS = [
        {
            row: 'asks to save it, and Save closes the page once the save took',
            takes: true,
            closed: ['page p'],
            left: false
        },
        {
            row: 'keeps the page with the tab whose save failed, its text kept, and closes the others',
            takes: false,
            closed: ['tab a of p'],
            left: true
        }
    ];

    it.each(ROWS)('$row', async (row) => {
        const { asked, closed, left } = await closing(row.takes);
        expect(asked.dirty).toEqual(['text']);
        expect(asked.message.startsWith(t('ui.tabs_close_dirty.one'))).toBe(true);
        expect([closed, left]).toEqual([row.closed, row.left]);
    });
});

describe('the file a tab names', () => {
    const engineTab = {
        view: 'doc',
        state: { id: 'engine:docs/apps.md', path: 'docs/apps.md', engine: true }
    };
    const hubTab = {
        view: 'doc',
        state: { id: 'docs/RESEARCH-APPROACH.md', path: 'docs/RESEARCH-APPROACH.md' }
    };
    const labTab = {
        view: 'doc',
        state: {
            id: 'lab/docs/RESEARCH-APPROACH.md',
            path: 'docs/RESEARCH-APPROACH.md',
            root: 'lab'
        }
    };
    const IN_HUB = { primary: 'hub', engineRoot: 'hub', engineAt: 'tools/oculus' };
    const ROWS = [
        {
            row: 'an engine tab with Oculus inside the primary hub',
            tab: engineTab,
            place: IN_HUB,
            file: { root: 'hub', path: 'tools/oculus/docs/apps.md' }
        },
        {
            row: 'an engine tab with Oculus inside another folder of the workspace',
            tab: engineTab,
            place: { primary: 'hub', engineRoot: 'lab', engineAt: 'tools/oculus' },
            file: { root: 'lab', path: 'tools/oculus/docs/apps.md' }
        },
        {
            row: 'an engine tab with Oculus in no folder of the workspace',
            tab: engineTab,
            place: { primary: 'hub', engineRoot: '', engineAt: '' },
            file: null
        },
        {
            row: 'a document tab naming no folder, a document of the folder holding the primary hub',
            tab: hubTab,
            place: IN_HUB,
            file: { root: 'hub', path: 'docs/RESEARCH-APPROACH.md' }
        },
        {
            row: 'a document tab that names its workspace folder',
            tab: labTab,
            place: IN_HUB,
            file: { root: 'lab', path: 'docs/RESEARCH-APPROACH.md' }
        },
        {
            row: 'a document tab naming no folder with no primary hub',
            tab: hubTab,
            place: { primary: '', engineRoot: '', engineAt: '' },
            file: null
        }
    ];

    it.each(ROWS)('$row', ({ tab, place, file }) => {
        expect(fileOfTab(tab, place)).toEqual(file);
        expect(shownFileOfTab(tab, place)).toEqual(file);
    });
});
