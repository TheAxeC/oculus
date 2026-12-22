// Layer 3, primitive test. The window of a long list as the list hands it on from one read to the
// next (ui/frame/list/virtual.ts): a window in which nothing moved is the held window, and in one
// that moved each row with the same height before it is the held window's object, so what is drawn
// from that row is not run or checked again. The virtualizer is the library's, over given sizes.

import { Virtualizer } from '@tanstack/virtual-core';
import { describe, expect, it } from 'vitest';
import { firstWindow, rowWindow } from '../../../src/lib/ui/frame/list/virtual.ts';

/** A virtualizer of rows of 10 px in a box of 30 px, scrolled to `offset`. */
function list(count: number, offset = 0): Virtualizer<HTMLElement, HTMLElement> {
    return new Virtualizer<HTMLElement, HTMLElement>({
        count,
        getScrollElement: () => null,
        estimateSize: () => 10,
        overscan: 0,
        initialRect: { width: 100, height: 30 },
        initialOffset: offset,
        scrollToFn: () => undefined,
        observeElementRect: () => undefined,
        observeElementOffset: () => undefined
    });
}

describe('the window of a long list', () => {
    it('keeps the rows of the first window when it is first measured', () => {
        const first = firstWindow(2);
        const next = rowWindow(list(2), first);
        expect(next.total).toBe(20);
        expect(next.rows.map((row) => first.rows.includes(row))).toEqual([true, true]);
    });

    it('is the held window when nothing moved', () => {
        const held = rowWindow(list(9));
        expect(rowWindow(list(9), held)).toBe(held);
    });

    it('gives a row a new object when the height before it changed', () => {
        const held = rowWindow(list(9));
        const next = rowWindow(list(9, 20), held);
        expect(next.rows[0]).toEqual({ index: 2, gap: 20 });
        expect(held.rows.find((row) => row.index === 2)).toEqual({ index: 2, gap: 0 });
        const kept = held.rows.find((row) => row.index === 3);
        if (kept !== undefined) expect(next.rows[1]).toBe(kept);
    });
});
