// Layer 3, view partial of Deposits.svelte. Show, the menu on the DEPOSITS section's head that says
// which deposits the list keeps by their status, the filter bar Toggle Filters, beside it on the
// head, shows under the toolbar, whether any of its controls is set, and the rows the two leave.
//
// Show holds one tick per word of `deposit_statuses` and one for no status
// (state/system/deposit-words.ts `depositTicks`), then Needs attention, which keeps only the rows
// with a tag.
//
// The bar is the project boards' two-line bar (views/shared/forms/bar/BoardBar.svelte), drawn from
// the Projects board's filter (state/boards/board/filter-menu.ts `boardFilter`) given what the
// board is given: the board items of the Map's preset, which takes every project, of the projects
// of the rows the status ticks keep, so the counts on both lines count those deposits; whether a
// person is marked as the user; the hubs of the Hub group; the words of each tag; and the tab's
// saved filter (`filter` of the tab's state, state/system/deposit.svelte.ts `DepositsView`), Mine
// only off where it saves none. A press of the bar saves its controls there. The bar narrows the
// rows whether it is shown or hidden, and whether any of its controls is set (filter-menu.ts
// `filterSet`) is the dot Toggle Filters carries. While the bar is hidden the list's box carries
// the mark the `/` key looks for (ui/controls/text/search-reveal.ts); the key's event on it shows
// the bar, as Toggle Filters does, and puts the cursor in the bar's search box once it is drawn.
//
// While the bar drops none of the board items of the rows the status ticks keep, every such row is
// drawn, a row with no board item among them; while it drops one, a row is drawn when the bar keeps
// its board item. The row chosen is drawn whatever Show and the bar keep; the view leaves out the
// rows the tab closed.

import {
    boardFilter,
    filterSet,
    mapPreset,
    searchWords,
    tagWords,
    type BoardFilter,
    type BoardState,
    type BoardStats
} from '$lib/state/boards/board';
import { tick } from 'svelte';
import { useState } from '$lib/state/client/use';
import { hubList } from '$lib/state/shared/page/hubs';
import { t } from '$lib/state/shared/words/text';
import { vocabOf } from '$lib/state/shared/words/tones';
import type { DepositRow, DepositsView } from '$lib/state/system/deposit.svelte';
import { depositTicks, shownWord, shownWords } from '$lib/state/system/deposit-words';
import { SEARCH_REVEAL_ATTRIBUTE, SEARCH_REVEAL_EVENT } from '$lib/ui/controls/text/search-reveal';
import type { MenuItem } from '$lib/ui/menu/menu-items';

/** What Show reads from the view: the tab's state, every row of the list, and how to save. */
type Reads = {
    view: () => DepositsView;
    every: () => readonly DepositRow[];
    patch: (part: Partial<DepositsView>) => void;
};

/** What the filter bar draws, as the boards' bar takes it. */
type DepositBar = {
    filter: BoardFilter;
    /** The counts on the controls, over the deposits the status ticks keep. */
    stats: BoardStats;
    placeholder: string;
    write: (next: Partial<BoardState>) => void;
};

type DepositShow = {
    /** The rows the list draws, in the list's order. */
    rows: () => DepositRow[];
    /** Show's menu, top to bottom. */
    items: () => MenuItem[];
    /** A pick of Show's menu, by its id. */
    picked: (id: string) => void;
    /** The filter bar. */
    bar: () => DepositBar;
    /** Whether any control of the filter bar is set, shown or hidden. */
    set: () => boolean;
    /** The attribute that tells the `/` key the bar's search box is hidden, or none. */
    revealMark: () => Record<string, string>;
    /** The attachment of the list's box that answers the `/` key while the bar is hidden. */
    revealsSearch: (node: HTMLElement) => () => void;
};

/** The pick id of the tick for no status, which no word of the vocabulary is. */
const NO_STATUS = '-';

/** The id prefix of a status tick. */
const STATUS = 'status:';

/** The pick id of Needs attention. */
const ATTENTION = 'attention';

export function createShow(reads: Reads): DepositShow {
    const {
        deposit: { mark },
        entities: { portfolio },
        fs: { primary, hubs: hubPlaces },
        selectors: { board, boardStats, configMap, selfNamed, staleLag }
    } = useState();

    /** The Map's preset, made once per config and hub words, so its board is joined once each. */
    const mapped = $derived(mapPreset(configMap(), vocabOf));
    const hubs = $derived(hubList(hubPlaces(), primary()));
    const ticked = $derived(shownWords(configMap(), reads.view().shown));

    /** The rows whose status Show ticks. */
    const kept = $derived(
        reads.every().filter((row) => ticked.includes(shownWord(configMap(), row.status)))
    );

    /** The board items of the projects of the rows the status ticks keep. */
    const items = $derived.by(() => {
        const ids = new Set(kept.map((row) => row.id));
        return board(mapped).filter((item) => ids.has(item.id));
    });

    const filter = $derived.by((): BoardFilter => {
        const saved = { mine: false, ...reads.view().filter };
        const tags = tagWords(portfolio());
        return boardFilter(items, mapped, selfNamed(), hubs, saved, staleLag(), tags);
    });

    /** Whether the bar drops a board item of the rows the status ticks keep. */
    const narrows = $derived(filter.shown.length < items.length);

    const rows = $derived.by((): DepositRow[] => {
        const view = reads.view();
        const boarded = new Set(items.map((item) => item.id));
        const shown = new Set(filter.shown.map((item) => item.id));
        const keptIds = new Set(kept.map((row) => row.id));
        return reads.every().filter((row) => {
            if (row.id === view.chosen) return true;
            if (!keptIds.has(row.id)) return false;
            if (boarded.has(row.id) ? !shown.has(row.id) : narrows) return false;
            return !view.attention || (row.made && (mark(row.id)?.tag ?? null) !== null);
        });
    });

    const menu = $derived.by((): MenuItem[] => {
        const view = reads.view();
        const statuses = depositTicks(configMap(), view.shown).map((tick): MenuItem => ({
            id: `${STATUS}${tick.word === '' ? NO_STATUS : tick.word}`,
            label: tick.label,
            checked: tick.ticked
        }));
        const attention: MenuItem = {
            id: ATTENTION,
            label: t('deposits.show_attention'),
            checked: view.attention
        };
        return [...statuses, attention];
    });

    function picked(id: string): void {
        const view = reads.view();
        if (id === ATTENTION) {
            reads.patch({ attention: !view.attention });
        } else if (id.startsWith(STATUS)) {
            const word = id.slice(STATUS.length) === NO_STATUS ? '' : id.slice(STATUS.length);
            const next = ticked.includes(word)
                ? ticked.filter((one) => one !== word)
                : [...ticked, word];
            reads.patch({ shown: next });
        }
    }

    /** Save the bar's controls with the fields a press changes. */
    function write(next: Partial<BoardState>): void {
        const { search, stale, dated, waiting, mine, filters, excluded } = {
            ...filter.held,
            ...next
        };
        reads.patch({ filter: { search, stale, dated, waiting, mine, filters, excluded } });
    }

    const bar = $derived<DepositBar>({
        filter,
        stats: boardStats(items),
        placeholder: searchWords(mapped),
        write
    });

    const set = $derived(filterSet(filter));

    /** The mark, while the tab lists every deposit and its bar is hidden. */
    const revealMark = $derived.by((): Record<string, string> => {
        const view = reads.view();
        return view.project === '' && !view.filtersShown ? { [SEARCH_REVEAL_ATTRIBUTE]: '' } : {};
    });

    /**
     * Answer the `/` key on the list's box while the bar is hidden: show the bar, as Toggle Filters
     * does, and once it is drawn put the cursor in its search box. The box is found in the bar's
     * box the view draws, marked `data-deposit-bar` with the tab's id, which the list's box carries
     * as `data-instance`, so the search box of no other tab is taken.
     */
    function revealsSearch(node: HTMLElement): () => void {
        const heard = (): void => {
            reads.patch({ filtersShown: true });
            void tick().then(() => {
                const tab = CSS.escape(node.dataset.instance ?? '');
                const search = document.querySelector<HTMLInputElement>(
                    `[data-deposit-bar="${tab}"] input[data-search]`
                );
                search?.focus();
                search?.select();
            });
        };
        node.addEventListener(SEARCH_REVEAL_EVENT, heard);
        return () => {
            node.removeEventListener(SEARCH_REVEAL_EVENT, heard);
        };
    }

    return {
        rows: () => rows,
        items: () => menu,
        picked,
        bar: () => bar,
        set: () => set,
        revealMark: () => revealMark,
        revealsSearch
    };
}
