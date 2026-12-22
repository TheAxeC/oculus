// Layer 3, primitive tests. A field of several choices (ui/forms/choice/MultiSelect.svelte) offered
// 200 of them, in vitest's jsdom environment: every choice is drawn, the arrow keys go round all of
// them and ask for the choice at the cursor to be scrolled into view, and Enter takes it.
//
// It does not cover how tall the box of choices is drawn or how it scrolls, which the look on
// landing does.
//
// @module-tag slow: the page draws 200 choices.
//
// @vitest-environment jsdom

import { flushSync, mount, tick, unmount } from 'svelte';
import { expect, it, onTestFinished } from 'vitest';
import { setGlyphs } from '../../../src/lib/state/shared/words/text.ts';
import { fixedLayout } from '../menu/jsdom-layout.ts';
import ChoicesPage from './ChoicesPage.svelte';

setGlyphs({ close: 'x' });
fixedLayout('.choices');

const CHOICES = Array.from({ length: 200 }, (_, at) => ({
    id: `p${String(at)}`,
    label: `Person ${String(at).padStart(3, '0')}`
}));

/** Let the ticks a key sets off run. */
async function settle(): Promise<void> {
    await tick();
    await tick();
    flushSync();
}

it('200 choices are all drawn, and ArrowUp from the first goes to the last and Enter takes it', async () => {
    const shown: string[] = [];
    HTMLElement.prototype.scrollIntoView = function (this: HTMLElement) {
        shown.push(this.textContent.trim());
    };
    const page = mount(ChoicesPage, { target: document.body, props: { choices: CHOICES } });
    onTestFinished(() => unmount(page));
    const box = document.querySelector('input');
    const press = async (key: string): Promise<void> => {
        box?.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
        await settle();
    };
    box?.focus();
    await settle();
    const drawn = document.querySelectorAll('.choices button').length;
    await press('ArrowUp');
    const atLast = shown.at(-1);
    await press('ArrowDown');
    const wrapped = shown.at(-1);
    await press('ArrowUp');
    await press('Enter');
    const taken = document.querySelector('.chosen button')?.textContent.trim();
    expect({ drawn, atLast, wrapped, taken, first: shown.at(-1) }).toEqual({
        drawn: 200,
        atLast: 'Person 199',
        wrapped: 'Person 000',
        taken: 'Person 199',
        first: 'Person 000'
    });
});
