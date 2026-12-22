// Layer 3, primitive tests. A long menu (ui/menu/list/MenuList.svelte, in bits-ui's Dropdown Menu)
// and a text box's long list of suggestions (ui/forms/choice/SuggestInput.svelte, bits-ui's
// Combobox) in vitest's jsdom environment, with the heights of tests/ui/menu/jsdom-layout.ts, whose
// list box is five rows high: each draws only the rows in view and a few past them, and the keys
// reach every item, the last one by End, by a wrap past the first and, in the menu, by the
// type-ahead.
//
// It does not cover scrolling with the pointer or the drawn look, which the look on landing does.
//
// @module-tag slow: each case draws a list of 200 items and moves through it.
//
// @vitest-environment jsdom

import { flushSync, mount, tick, unmount } from 'svelte';
import { expect, it, onTestFinished } from 'vitest';
import SuggestInput from '../../../src/lib/ui/forms/choice/SuggestInput.svelte';
import type { MenuGroup, MenuItem } from '../../../src/lib/ui/menu/menu-items.ts';
import { fixedLayout } from './jsdom-layout.ts';
import LongMenu from './LongMenu.svelte';

fixedLayout('[data-floating-scroll]');
const { body } = document;

/** 200 items, `Item 000` to `Item 199`, with `Zebra` at 150 for the type-ahead. */
const ITEMS: MenuItem[] = Array.from({ length: 200 }, (_, at) => ({
    id: `i${String(at)}`,
    label: at === 150 ? 'Zebra' : `Item ${String(at).padStart(3, '0')}`
}));

/** Let bits-ui's ticks and timers run. */
async function settle(): Promise<void> {
    for (let at = 0; at < 5; at += 1) {
        await tick();
        await new Promise((resolve) => setTimeout(resolve, 0));
    }
    flushSync();
}

/** Press a key on what holds the focus, as the keyboard does. */
async function press(key: string): Promise<void> {
    const target = document.activeElement ?? document.body;
    target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    await settle();
}

/** The text of the item that holds the focus. */
const focused = (): string => (document.activeElement?.textContent ?? '').trim();

it.each([
    { title: 'a flat menu of 200 items', groups: undefined },
    {
        title: 'a menu of two groups of 100 items',
        groups: [
            { id: 'a', heading: 'First', items: ITEMS.slice(0, 100) },
            { id: 'b', heading: 'Second', items: ITEMS.slice(100) }
        ] satisfies MenuGroup[]
    }
])('$title draws the rows in view, and the keys reach every item', async ({ groups }) => {
    const picked: string[] = [];
    const menu = mount(LongMenu, { target: body, props: { items: ITEMS, groups, picked } });
    onTestFinished(async () => {
        await unmount(menu);
        await settle();
    });
    await settle();
    const drawn = document.querySelectorAll('[role="menuitem"]').length;
    await press('ArrowDown');
    const first = focused();
    await press('End');
    const atEnd = focused();
    await press('ArrowDown');
    const wrapped = focused();
    await press('ArrowUp');
    const back = focused();
    await press('z');
    const typed = focused();
    expect({ drawn: drawn < 30, first, atEnd, wrapped, back, typed }).toEqual({
        drawn: true,
        first: 'Item 000',
        atEnd: 'Item 199',
        wrapped: 'Item 000',
        back: 'Item 199',
        typed: 'Zebra'
    });
});

it('a text box offered 200 suggestions draws the rows in view, and End reaches the last', async () => {
    const suggestions = Array.from(
        { length: 200 },
        (_, at) => `name-${String(at).padStart(3, '0')}`
    );
    const box = mount(SuggestInput, {
        target: body,
        props: { value: '', label: 'Name', oninput: () => undefined, suggestions }
    });
    onTestFinished(async () => {
        await unmount(box);
        await settle();
    });
    await settle();
    document.querySelector<HTMLInputElement>('input')?.focus();
    await settle();
    const drawn = document.querySelectorAll('[data-combobox-item]').length;
    const highlighted = () =>
        (
            document.querySelector('[data-combobox-item][data-highlighted]')?.textContent ?? ''
        ).trim();
    await press('End');
    const atEnd = highlighted();
    await press('Home');
    const atHome = highlighted();
    expect({ drawn: drawn < 30, atEnd, atHome }).toEqual({
        drawn: true,
        atEnd: 'name-199',
        atHome: 'name-000'
    });
});
