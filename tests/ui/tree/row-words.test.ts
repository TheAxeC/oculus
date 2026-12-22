// Layer 3, primitive test. The hover words of a row of text (ui/tree/TreeItem.svelte), rendered on
// the server: a row that says an error or a warning carries its whole sentence, which the row cuts
// at its own width, a row given a title carries the title, and a muted row and a row holding a
// field carry none.
//
// It does not cover the bubble's place and size, which the look on landing does.

import { render } from 'svelte/server';
import type { ComponentProps } from 'svelte';
import { expect, it } from 'vitest';
import TreeItem from '../../../src/lib/ui/tree/TreeItem.svelte';
import { clientContext, emptyClient } from '../../fixtures/client.ts';

/** The hover words the row's markup holds, or null for a row with none. */
function wordsOf(props: ComponentProps<typeof TreeItem>): string | null {
    const { body } = render(TreeItem, { props, context: clientContext(emptyClient()) });
    const words = /<span id="tip-\d+" class="words[^"]*" hidden[^>]*>([^<]*)<\/span>/.exec(body);
    return words?.[1] ?? null;
}

const LONG = `git: ${'r'.repeat(990)} end`;

it('a row of text says its whole error, warning or title as its hover words', () => {
    expect(wordsOf({ label: LONG, tone: 'error' })).toBe(LONG);
    expect(wordsOf({ label: LONG, tone: 'warn' })).toBe(LONG);
    expect(wordsOf({ label: 'Not a git repository', tone: 'muted', title: LONG })).toBe(LONG);
    expect(wordsOf({ label: 'No tags', tone: 'muted' })).toBeNull();
});
