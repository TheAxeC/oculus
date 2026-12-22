// Layer 4, test. A long list of a Settings row (views/system/workbench/editors/Cards.svelte) in the
// scroll box of its pane, mounted in vitest's jsdom environment with the heights of
// tests/ui/menu/jsdom-layout.ts: it draws the cards in view alone, a scroll reaches every entry of
// the list, of the entries a search picks and of a list nested in a card, the keyboard's card
// cursor (shell/keys/workbench-keys.svelte.ts) steps onto cards that are not in view, the card
// holding the focus stays drawn when the list is scrolled away from it, and Add draws the new entry
// and puts the focus on its first control.
//
// It does not cover a card's measured height or the scroll that follows the cursor, which need a
// page and are seen at the look on landing.
//
// @module-tag slow: each case draws and scrolls a list of 300 entries.
//
// @vitest-environment jsdom

import { flushSync, mount, tick, unmount } from 'svelte';
import { expect, it, onTestFinished } from 'vitest';
import { glyphCatalog } from '../../../../src/lib/data/sources/config.ts';
import { createWorkbenchKeys } from '../../../../src/lib/shell/keys/workbench-keys.svelte.ts';
import type { ClientState } from '../../../../src/lib/state/client/context.ts';
import { setGlyphs } from '../../../../src/lib/state/shared/words/text.ts';
import type { Draft } from '../../../../src/lib/state/system/config/editors/draft.ts';
import type { Card, FieldSpec } from '../../../../src/lib/state/system/config/editors/fields.ts';
import { withFold } from '../../../../src/lib/state/system/config/view/fold.ts';
import { cardCursor } from '../../../../src/lib/state/workbench/layout/instance.ts';
import { bareLists, config } from '../../../state/system/settings/fixture.ts';
import { cell } from '../../../ui/frame/rooted.svelte.ts';
import { BOX, ROW, fixedLayout } from '../../../ui/menu/jsdom-layout.ts';
import CardsPage from './CardsPage.svelte';

fixedLayout('.list');
setGlyphs(glyphCatalog(config));

const TAB = 'settings';

/** The most cards a list whose box is five rows high draws, with those it keeps drawn. */
const FEW = 20;

const text = { help: '', control: 'text' } as const;

/** A card holding one text. */
const item = (value: string): Card => ({ fields: { item: value }, kept: {}, order: [] });

/** The card id of an entry of the list, or of the list a card's field `items` holds. */
const flat = (at: number): string => `f:k|${at}.`;
const nested = (at: number): string => `f:k|0.items/${at}.`;

/** A list of `count` entries, every one of them holding `alpha`. */
const listOf = (count: number): Draft => ({
    form: 'items',
    keyed: false,
    fields: ['item'],
    cards: Array.from({ length: count }, (_, at) => item(`alpha ${at}`))
});

/** One record whose field `items` holds `count` entries. */
const recordOf = (count: number): Draft => ({
    form: 'records',
    keyed: false,
    fields: ['items'],
    cards: [{ fields: { items: listOf(count).cards }, kept: {}, order: ['items'] }]
});

const SPECS: Record<string, FieldSpec> = {
    item: text,
    items: { help: '', control: 'records', fields: { item: text } }
};

/**
 * The stores the entries read, for one tab: its card cursor, its folds with the nested list
 * unfolded, and a workspace of no hub.
 */
function tabStores() {
    const cursor = cell<unknown>(undefined);
    const folds = cell<unknown>(withFold(undefined, 'f:k', [{ index: 0, field: 'items' }], false));
    return {
        layout: {
            instanceLayoutState: cursor.get,
            restateInstance: (_id: string, next: unknown) => cursor.set(next)
        },
        ui: {
            instanceState: folds.get,
            setInstanceState: (_id: string, next: unknown) => folds.set(next)
        },
        fs: { primary: () => null },
        selectors: { registryCollections: () => new Map() },
        writes: { newEntry: () => undefined }
    } as unknown as ClientState;
}

/** The entries of a draft drawn in a tab, with what a case reads and presses. */
async function drawn(first: Draft, query = '') {
    const client = tabStores();
    const page = mount(CardsPage, {
        target: document.body,
        props: { client, instance: TAB, first, specs: SPECS, lists: bareLists(config), query }
    });
    onTestFinished(async () => {
        await unmount(page);
    });
    const settled = async (): Promise<void> => {
        await tick();
        flushSync();
        await tick();
    };
    await settled();
    const list = document.querySelector<HTMLElement>('.list');
    if (list === null) throw new Error('no list is drawn');
    return {
        client,
        settled,
        /** The ids of the cards drawn, in their order. */
        ids: () =>
            [...list.querySelectorAll<HTMLElement>('[data-card]')].map((c) => c.dataset.card),
        /** The first text box of a card. */
        box: (id: string) =>
            list.querySelector<HTMLInputElement>(`[data-card=${JSON.stringify(id)}] input`),
        /** Scroll the box down until the last row stands at its end. */
        scrollDown: async () => {
            for (let step = 0; step < 3; step += 1) {
                list.scrollTop = 300 * ROW - BOX;
                list.dispatchEvent(new Event('scroll'));
                await settled();
            }
        }
    };
}

it.each([
    { title: 'a list of 300 entries', first: listOf(300), query: '', id: flat },
    { title: 'a search that picks all 300', first: listOf(300), query: 'alpha', id: flat },
    { title: 'a nested list of 300 entries', first: recordOf(300), query: '', id: nested }
])('$title draws the cards in view, and a scroll reaches every one', async (row) => {
    const page = await drawn(row.first, row.query);
    const at = page.ids();
    const middle = page.ids().includes(row.id(290));
    await page.scrollDown();
    const after = page.ids();
    expect({
        few: at.length < FEW && after.length < FEW,
        first: at.includes(row.id(0)),
        middle,
        reached: [290, 295, 299].every((one) => after.includes(row.id(one)))
    }).toEqual({ few: true, first: true, middle: false, reached: true });
});

it('the card cursor steps down onto a card outside the drawn rows', async () => {
    const page = await drawn(listOf(300));
    const keys = createWorkbenchKeys({
        layout: page.client.layout,
        focus: () => null,
        activeTab: () => ({ id: TAB, view: 'settings' })
    } as unknown as Parameters<typeof createWorkbenchKeys>[0]);
    for (let step = 0; step <= 110; step += 1) {
        keys.act({ kind: 'cursor', direction: 'down' });
        await page.settled();
    }
    const cursor = cardCursor(page.client.layout.instanceLayoutState(TAB));
    keys.stopCards();
    expect([cursor, page.ids().includes(flat(110)), page.ids().includes(flat(50))]).toEqual([
        flat(110),
        true,
        false
    ]);
});

it('the card holding the focus stays drawn when the list is scrolled away from it', async () => {
    const page = await drawn(listOf(300));
    const box = page.box(flat(3));
    box?.focus();
    await page.scrollDown();
    expect([document.activeElement === box, page.ids().includes(flat(10))]).toEqual([true, false]);
});

it('Add on a list of 300 draws the new entry and focuses its first control', async () => {
    const page = await drawn(listOf(300));
    const add = [...document.querySelectorAll('button')].find(
        (one) => one.textContent.trim() === 'Add'
    );
    add?.click();
    await page.settled();
    const box = page.box(flat(300));
    expect([box !== null, document.activeElement === box, page.ids().length < FEW]).toEqual([
        true,
        true,
        true
    ]);
});
