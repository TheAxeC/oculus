// Layer 3, primitive tests. The hover bubble (ui/menu/Tooltip.svelte) whose words are taller than
// the window has room for, in vitest's jsdom environment: it stays open while the pointer is on
// it, closes once the pointer has left it, and scrolls by the keys of its control, while a bubble
// whose words fit closes as the pointer leaves the control. jsdom lays nothing out, so the heights
// of the words' box are given here, and the observer that reports them is run by hand.
//
// It does not cover the wheel, the bubble's place or its height, which the look on landing does.
//
// @vitest-environment jsdom

import { flushSync, mount, tick, unmount } from 'svelte';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createTipIds, TIP_KEY } from '../../../src/lib/ui/menu/tip-ids.ts';
import { DELAY } from '../../../src/lib/ui/menu/tip/tooltip-rules.ts';
import TipPage from './TipPage.svelte';

/** The height of the words' box, and of the words in it, in the case that runs. */
const BOX = 100;
let content = 0;

const measures = new Set<(entries: []) => void>();
class Observer {
    constructor(private readonly measure: (entries: []) => void) {}
    observe(): void {
        measures.add(this.measure);
    }
    unobserve(): void {
        measures.delete(this.measure);
    }
    disconnect(): void {
        measures.delete(this.measure);
    }
}

let page: ReturnType<typeof mount>;

beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('ResizeObserver', Observer);
    const { prototype } = HTMLElement;
    vi.spyOn(prototype, 'clientHeight', 'get').mockReturnValue(BOX);
    vi.spyOn(prototype, 'scrollHeight', 'get').mockImplementation(() => content);
    page = mount(TipPage, {
        target: document.body,
        context: new Map([[TIP_KEY, createTipIds()]])
    });
    flushSync();
});

afterEach(async () => {
    await unmount(page);
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
});

/** Let `ms` pass, and what waits on it run. */
async function pass(ms: number): Promise<void> {
    await vi.advanceTimersByTimeAsync(ms);
    await tick();
    for (const measure of measures) measure([]);
    flushSync();
}

/** The first element a selector finds, which must be there. */
function at(selector: string): HTMLElement {
    const found = document.querySelector<HTMLElement>(selector);
    if (found === null) throw new Error(`no ${selector}`);
    return found;
}

const SAID = '[role="tooltip"] > .said';
const words = (): HTMLElement | null => document.querySelector(SAID);

/** The pointer arrives on an element or leaves it. */
function pointer(name: 'enter' | 'leave', element: HTMLElement): void {
    element.dispatchEvent(new PointerEvent(`pointer${name}`, { pointerType: 'mouse' }));
    flushSync();
}

for (const control of ['#button', '#row']) {
    const rested = control === '#button' ? '.tip' : control;

    it(
        `${control}: words that do not fit stay while the pointer is on them`,
        { tags: ['slow'] },
        async () => {
            content = 5 * BOX;
            pointer('enter', at(rested));
            await pass(DELAY);
            const said = at(SAID);
            expect(said.textContent.trim()).toMatch(/^words of the/);
            pointer('leave', at(rested));
            await pass(DELAY / 2);
            pointer('enter', said);
            await pass(20 * DELAY);
            expect(words()).toBe(said);
            pointer('leave', said);
            await pass(2 * DELAY);
            expect(words()).toBeNull();
        }
    );

    it(`${control}: words that fit go as the pointer leaves the control`, async () => {
        content = BOX;
        pointer('enter', at(rested));
        await pass(DELAY);
        expect(words()).not.toBeNull();
        pointer('leave', at(rested));
        await pass(0);
        expect(words()).toBeNull();
    });

    it(`${control}: Page Down and Page Up scroll words that do not fit`, async () => {
        content = 5 * BOX;
        at(control).focus();
        pointer('enter', at(rested));
        await pass(DELAY);
        const places: number[] = [];
        for (const key of ['PageDown', 'PageDown', 'PageUp']) {
            const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
            at(control).dispatchEvent(event);
            places.push(at(SAID).scrollTop);
            expect(event.defaultPrevented).toBe(true);
        }
        expect(places).toEqual([BOX, 2 * BOX, BOX]);
    });
}
