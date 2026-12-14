// Layer 3, view partial of Deposits.svelte. Show, the toolbar menu that says which rows of the
// list are drawn, and the rows it leaves. Top to bottom: one tick per word of `deposit_statuses`
// and one for no status (state/system/deposit-words.ts `depositTicks`); Needs attention, which
// keeps only the rows with a tag; a submenu Slices; then one submenu per facet of the project
// boards in their order, from Form to Sessions, each headed and worded as the boards head and word
// it, each value with its count. The Role submenu holds Mine only above the roles and is drawn
// only while this machine's settings name a person as the user; a facet the boards draw no group
// for draws no submenu.
//
// The slices and facets are the Projects board's filter (state/boards/board/filter-menu.ts
// `boardFilter`), given what the board is given: the board items of the Map's preset, which takes
// every project, of the projects of the rows the status ticks keep; whether a person is marked as
// the user; the hubs of the Hub group; and the tab's saved filter (`filter` of the tab's state,
// state/system/deposit.svelte.ts `DepositsView`), Mine only off where it saves none. A tick only
// includes, as a press on a board's value does (`withPick`); a saved value no row holds is listed
// at 0, so it can be taken out. While no slice, facet value or Mine only narrows, every row the
// status ticks keep is drawn, a row with no board item among them; while one does, a row is drawn
// when the filter keeps its board item. The row chosen is drawn whatever Show ticks.

import {
    appliedFilters,
    boardFilter,
    FACETS,
    mapPreset,
    sliceChoices,
    withPick,
    type BoardFilter,
    type FilterChoice,
    type FilterGroup
} from '$lib/state/boards/board';
import { useState } from '$lib/state/client/use';
import { hubList } from '$lib/state/shared/page/hubs';
import { t } from '$lib/state/shared/words/text';
import { vocabOf } from '$lib/state/shared/words/tones';
import type { DepositRow, DepositsView } from '$lib/state/system/deposit.svelte';
import { depositTicks, shownWord, shownWords } from '$lib/state/system/deposit-words';
import type { MenuItem } from '$lib/ui/menu/menu-items';

/** What Show reads from the view: the tab's state, every row of the list, and how to save. */
type Reads = {
    view: () => DepositsView;
    every: () => readonly DepositRow[];
    patch: (part: Partial<DepositsView>) => void;
};

type DepositShow = {
    /** The rows the list draws, in the list's order. */
    rows: () => DepositRow[];
    /** Show's menu, top to bottom. */
    items: () => MenuItem[];
    /** A pick of Show's menu, by its id. */
    picked: (id: string) => void;
};

/** The pick id of the tick for no status, which no word of the vocabulary is. */
const NO_STATUS = '-';

/** The id prefixes of Show's picks: a status tick, a slice, a facet value. */
const STATUS = 'status:';
const SLICE = 'slice:';
const FACET = 'facet:';

/** The pick ids of Needs attention and of Mine only. */
const ATTENTION = 'attention';
const MINE = 'mine';

/** The role facet, whose submenu holds Mine only. */
const ROLE = 'role';

/** A value of a facet or a slice as a tick of Show, with its count at its end. */
function choiceItem(id: string, choice: FilterChoice): MenuItem {
    return {
        id,
        label: choice.label,
        title: choice.title,
        tone: choice.tone,
        hint: String(choice.count),
        checked: choice.active
    };
}

/** The slices as one run of ticks, the categories in the boards' order. */
function sliceItems(groups: readonly FilterGroup[]): MenuItem[] {
    return groups.flatMap((group) =>
        group.items.map((choice) => choiceItem(`${SLICE}${choice.id}`, choice))
    );
}

export function createShow(reads: Reads): DepositShow {
    const {
        deposit: { mark },
        fs: { primary, roots },
        selectors: { board, configMap, selfNamed, staleLag }
    } = useState();

    /** The Map's preset, made once per config and hub words, so its board is joined once each. */
    const mapped = $derived(mapPreset(configMap(), vocabOf));
    const hubs = $derived(hubList(roots(), primary()));
    const ticked = $derived(shownWords(configMap(), reads.view().shown));

    /** The rows whose status Show ticks. */
    const kept = $derived(
        reads.every().filter((row) => ticked.includes(shownWord(configMap(), row.status)))
    );

    /** The ids of the projects that have a board item. */
    const boarded = $derived(new Set(board(mapped).map((item) => item.id)));

    const filter = $derived.by((): BoardFilter => {
        const ids = new Set(kept.map((row) => row.id));
        const items = board(mapped).filter((item) => ids.has(item.id));
        const saved = { mine: false, ...reads.view().filter };
        return boardFilter(items, mapped, selfNamed(), hubs, saved, staleLag());
    });

    /** Whether a slice, a facet value or Mine only narrows the rows the status ticks keep. */
    const narrows = $derived(
        (filter.mine && filter.held.mine) ||
            Object.values(appliedFilters(filter.held.filters, filter.named, hubs)).some(
                (values) => values.length > 0
            )
    );

    const rows = $derived.by((): DepositRow[] => {
        const view = reads.view();
        const shown = new Set(filter.shown.map((item) => item.id));
        const keptIds = new Set(kept.map((row) => row.id));
        return reads.every().filter((row) => {
            if (row.id === view.chosen) return true;
            if (!keptIds.has(row.id)) return false;
            if (boarded.has(row.id) ? !shown.has(row.id) : narrows) return false;
            return !view.attention || (row.made && (mark(row.id)?.tag ?? null) !== null);
        });
    });

    /** Mine only, as the boards draw it: disabled where every project here is the user's. */
    const mineItem = $derived<MenuItem>({
        id: MINE,
        label: t('roles.mine'),
        title: filter.mine ? t('roles.mine_tip') : t('board.mine_all'),
        checked: filter.mine && filter.held.mine,
        disabled: !filter.mine
    });

    /** One submenu per facet the boards draw a group for, the Role submenu holding Mine only. */
    const facetItems = $derived(
        FACETS.flatMap((facet): MenuItem[] => {
            const group = filter.groups.find((one) => one.id === facet);
            const values = (group?.items ?? []).map((choice) =>
                choiceItem(`${FACET}${facet}:${choice.id}`, choice)
            );
            if (facet === ROLE && filter.named) {
                const label = group?.heading ?? t('roles.facet');
                return [{ id: `${FACET}${facet}`, label, items: [mineItem, ...values] }];
            }
            if (group === undefined) return [];
            return [{ id: `${FACET}${facet}`, label: group.heading, items: values }];
        })
    );

    const items = $derived.by((): MenuItem[] => {
        const view = reads.view();
        const statuses = depositTicks(configMap(), view.shown).map((tick): MenuItem => ({
            id: `${STATUS}${tick.word === '' ? NO_STATUS : tick.word}`,
            label: tick.label,
            checked: tick.ticked
        }));
        const values = new Set(
            filter.slices.flatMap((group) => group.slices.map((one) => one.value))
        );
        const slices = sliceItems(
            sliceChoices(filter.slices, 'slice', filter.counted, filter.held, values)
        );
        const attention: MenuItem = {
            id: ATTENTION,
            label: t('deposits.show_attention'),
            checked: view.attention
        };
        const sliced: MenuItem[] =
            slices.length === 0
                ? []
                : [{ id: SLICE, label: t('deposits.show_slices'), items: slices }];
        return [...statuses, attention, ...sliced, ...facetItems];
    });

    /** Save the slices, facet values and Mine only the filter now holds, with one value pressed. */
    function pressed(facet: string, value: string): void {
        const picks = withPick(filter.held, facet, value);
        reads.patch({ filter: { mine: filter.held.mine, ...picks } });
    }

    function picked(id: string): void {
        const view = reads.view();
        if (id === ATTENTION) {
            reads.patch({ attention: !view.attention });
        } else if (id === MINE) {
            const { filters, excluded } = filter.held;
            reads.patch({ filter: { mine: !filter.held.mine, filters, excluded } });
        } else if (id.startsWith(STATUS)) {
            const word = id.slice(STATUS.length) === NO_STATUS ? '' : id.slice(STATUS.length);
            const next = ticked.includes(word)
                ? ticked.filter((one) => one !== word)
                : [...ticked, word];
            reads.patch({ shown: next });
        } else if (id.startsWith(SLICE)) {
            pressed('slice', id.slice(SLICE.length));
        } else if (id.startsWith(FACET)) {
            const rest = id.slice(FACET.length);
            const at = rest.indexOf(':');
            if (at > 0) pressed(rest.slice(0, at), rest.slice(at + 1));
        }
    }

    return { rows: () => rows, items: () => items, picked };
}
