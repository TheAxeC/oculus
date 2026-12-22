// Layer 2, state tests. The lists the page keeps for the reader to go back to, each kept whole
// however long it grows: the tabs Reopen Closed Tab brings back (layout/tabs/closed.ts), the steps
// Back and Forward walk (history/history.ts), the layouts of closed workbenches
// (layout/saved/kept.ts, layout/open/float/folder-pages.ts), the places PDFs were read at
// (sources/explorer/pdf-place.ts), the texts a Search box remembers (sources/search/search.ts),
// the searches of a References tab (system/machine/lsp/references.ts), and the rows the palette
// answers with: those of a `workspace/symbol` answer (system/machine/lsp/workspace-symbols.ts)
// and the files a query matches (sources/search/file-match.ts), and the results of the search
// mode (workbench/palette.ts `ranked`).
//
// What this does NOT cover: how a long list is drawn, which the views' own tests and a look on
// the page cover.

import { describe, expect, it } from 'vitest';
import {
    withClosed,
    type ClosedBatch
} from '../../../src/lib/state/workbench/layout/tabs/closed.ts';
import {
    EMPTY_HISTORY,
    visited,
    type History
} from '../../../src/lib/state/workbench/history/history.ts';
import { emptyPane, type Pages } from '../../../src/lib/state/workbench/layout/model.ts';
import { keptOf } from '../../../src/lib/state/workbench/layout/saved/kept.ts';
import { withKept } from '../../../src/lib/state/workbench/layout/open/float/folder-pages.ts';
import {
    readPdfPlaces,
    withPdfPlace,
    type PdfPlace
} from '../../../src/lib/state/sources/explorer/pdf-place.ts';
import { parseSearchState, remembered } from '../../../src/lib/state/sources/search/search.ts';
import {
    parseRefsState,
    remembered as rememberedSearch,
    type RefSearch
} from '../../../src/lib/state/system/machine/lsp/references.ts';
import { symbolRowsOf } from '../../../src/lib/state/system/machine/lsp/workspace-symbols.ts';
import { fileList } from '../../../src/lib/state/sources/search/file-match.ts';
import { ranked } from '../../../src/lib/state/workbench/palette.ts';
import { PAGE_SCHEME } from '../../../src/lib/data/prose/lsp-addresses.ts';

/** One closed tab of a batch, told apart by its index. */
function closedTab(index: number): ClosedBatch {
    return [
        {
            view: 'source',
            state: { index },
            pinned: false,
            host: 'page',
            path: [],
            index,
            siblings: [],
            folder: ''
        }
    ];
}

const PLACE: PdfPlace = {
    page: 2,
    left: 0,
    top: 0,
    scaleValue: 'auto',
    scroll: 'vertical',
    spread: 'none',
    sidebar: ''
};

/** A search of the References view at a line of a file. */
function refSearch(line: number): RefSearch {
    return { kind: 'references', word: 'x', root: 'hub', path: 'a.ts', line, column: 1 };
}

describe('the lists the page keeps', () => {
    it('reopens every closed tab, past twenty', () => {
        let list: ClosedBatch[] = [];
        for (let at = 0; at < 25; at += 1) list = withClosed(list, closedTab(at));
        expect([list.length, list[0][0].index]).toEqual([25, 0]);
    });

    it('walks back over every step, past fifty', () => {
        let history: History = EMPTY_HISTORY;
        for (let at = 0; at < 60; at += 1) {
            history = visited(history, { tab: `t${String(at)}`, line: null, kept: null });
        }
        expect([history.steps.length, history.steps[0].tab, history.at]).toEqual([60, 't0', 59]);
    });

    it('keeps the layout of every closed workbench, past twenty', () => {
        let held: Pages = { pages: [], current: '', floats: [] };
        for (let at = 0; at < 25; at += 1) {
            const folder = { root: 'hub', path: `f${String(at)}` };
            held = withKept(held, { folder, workbench: { root: emptyPane() }, states: {} });
        }
        const saved = (held.kept ?? []).map((one) => ({ ...one }));
        const read = keptOf(saved, () => ({ root: emptyPane() }), new Set());
        expect([held.kept?.length, read.length, read[0].folder.path]).toEqual([25, 25, 'f0']);
    });

    it('remembers the place of every PDF read, past fifty', () => {
        let list = readPdfPlaces([]);
        for (let at = 0; at < 60; at += 1) {
            list = withPdfPlace(list, 'hub', `p${String(at)}.pdf`, PLACE);
        }
        const read = readPdfPlaces(list);
        expect([list.length, read.length, read.at(-1)?.path]).toEqual([60, 60, 'p0.pdf']);
    });

    it('remembers every text a Search box ran, past twenty', () => {
        let texts: string[] = [];
        for (let at = 0; at < 25; at += 1) texts = remembered(texts, `q${String(at)}`);
        const read = parseSearchState({ queries: texts, replaces: texts });
        expect([texts.length, read.queries.length, read.replaces.at(-1)]).toEqual([25, 25, 'q0']);
    });

    it('remembers every search of a References tab, past ten', () => {
        let history: RefSearch[] = [];
        for (let at = 1; at <= 15; at += 1) history = rememberedSearch(history, refSearch(at));
        const read = parseRefsState({ search: null, files: [], hierarchy: null, history });
        expect([history.length, read.history.length, read.history.at(-1)?.line]).toEqual([
            15, 15, 1
        ]);
    });

    it('gives every symbol of a workspace/symbol answer, past two hundred', () => {
        const answer = Array.from({ length: 250 }, (_, at) => ({
            name: `s${String(at)}`,
            kind: 12,
            location: {
                uri: `${PAGE_SCHEME}///hub/a.ts`,
                range: { start: { line: at, character: 0 } }
            }
        }));
        const rows = symbolRowsOf(answer);
        expect([rows.length, rows.at(-1)?.name]).toEqual([250, 's249']);
    });

    it('gives every file a query of the palette matches, past two hundred', () => {
        const paths = Array.from({ length: 250 }, (_, at) => `notes/n${String(at)}.md`);
        const list = fileList({ roots: [{ root: 'hub', paths }] });
        const whole = fileList({ roots: [{ root: 'hub', paths: [...paths, 'md'] }] });
        expect([list.matches('md').length, whole.matches('md').length]).toEqual([250, 251]);
    });

    it('gives every result a query of the palette matches, past thirty', () => {
        const index = Array.from({ length: 40 }, (_, at) => ({
            id: `task:${String(at)}`,
            kind: 'task' as const,
            label: `make t${String(at)}`,
            title: `make t${String(at)}`,
            text: '',
            view: 'tasks'
        }));
        const found = ranked(index, 'make');
        expect([found.length, found.at(-1)?.item.id]).toEqual([40, 'task:39']);
    });
});
