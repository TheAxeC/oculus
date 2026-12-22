// Layer 1, state tests. What a Present pane keeps of what it read: every unsaved draft of the
// page's source tabs, however many and however large, and every deck it showed before, which the
// deck menu lists.

import { describe, expect } from 'vitest';
import {
    deckChoices,
    leftDeck,
    pageDrafts,
    parsePresentState
} from '../../../src/lib/state/life/present.ts';
import { it } from '../../fixtures/scratch.ts';

/** A deck reference by its folder under the root `hub`. */
function deck(path: string): { root: string; path: string } {
    return { root: 'hub', path };
}

describe('the drafts of a page', () => {
    it('are every unsaved source tab, however many and however large', () => {
        const large = 'word '.repeat(300 * 1024);
        const tabs = Array.from({ length: 70 }, (_, at) => ({
            id: `tab-${String(at)}`,
            view: 'source',
            state: { root: 'hub', path: `talk/part-${String(at)}.md` }
        }));
        const drafts = pageDrafts(tabs, (id) => {
            const at = Number(id.slice('tab-'.length));
            return {
                file: `hub/talk/part-${String(at)}.md`,
                text: at === 0 ? large : `# Draft ${String(at)}\n`,
                saved: '',
                loaded: true
            };
        });
        expect(drafts).toHaveLength(70);
        expect(drafts[0].text).toBe(large);
    });
});

describe('the decks a pane showed', () => {
    it('are all remembered, and the deck menu lists each', () => {
        let state = parsePresentState({});
        for (let at = 0; at < 15; at += 1) {
            state = leftDeck(state, deck(`deck-${String(at)}`), deck(`deck-${String(at + 1)}`));
        }
        expect(parsePresentState(state).recent).toHaveLength(15);
        const choices = deckChoices(null, null, [], state.recent, (key) => key);
        expect(choices.map((one) => one.ref.path).at(-1)).toBe('deck-0');
    });
});
