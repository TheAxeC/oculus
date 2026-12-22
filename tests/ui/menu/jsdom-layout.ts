// Layer 4, test helper. The layout jsdom does not have, for a client test that runs in vitest's
// jsdom environment and mounts a list that draws only the rows in view. It stands in for four
// things: the places and heights, scrolling an element into view, which moves nothing, whether an
// element is drawn, which every element with no `hidden` one around it is, and the two observers,
// which report nothing. All else is jsdom's own.
//
// Heights are fixed: an element the selector names is a scroll box and BOX px high, a spacer is as
// high as its style says and every other element is ROW px high. An element stands under the ones
// before it in its parent, and the content of a scroll box moves up by what the box is scrolled.

import { vi } from 'vitest';

export const ROW = 20;
export const BOX = 100;

/** An observer that reports nothing. */
class Quiet {
    observe(): void {
        // Nothing is reported.
    }
    unobserve(): void {
        // Nothing is reported.
    }
    disconnect(): void {
        // Nothing is reported.
    }
    takeRecords(): [] {
        return [];
    }
}

/** Give the file's document the layout, its scroll boxes the elements `boxes` selects. */
export function fixedLayout(boxes: string): void {
    const height = (node: HTMLElement): number => {
        if (node.matches(boxes)) return BOX;
        return node.dataset.virtual === undefined ? ROW : parseFloat(node.style.height) || 0;
    };
    const top = (node: HTMLElement): number => {
        const parent = node.parentElement;
        if (parent === null) return 0;
        let at = top(parent) - (parent.matches(boxes) ? parent.scrollTop : 0);
        for (const one of parent.children) {
            if (one === node) break;
            if (one instanceof HTMLElement) at += height(one);
        }
        return at;
    };
    const page = HTMLElement.prototype;
    page.getBoundingClientRect = function (this: HTMLElement) {
        return new DOMRect(0, top(this), 200, height(this));
    };
    Object.defineProperty(page, 'offsetHeight', {
        configurable: true,
        get(this: HTMLElement) {
            return height(this);
        }
    });
    Object.defineProperty(page, 'offsetWidth', { configurable: true, get: () => 200 });
    page.scrollIntoView = () => undefined;
    page.checkVisibility = function (this: HTMLElement) {
        return this.closest('[hidden]') === null;
    };
    vi.stubGlobal('ResizeObserver', Quiet);
    vi.stubGlobal('IntersectionObserver', Quiet);
}
