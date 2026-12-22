// Layer 3, view partial test. The Structure section of the TeX view
// (views/academic/latex/Structure.svelte), rendered on the server: it lists the sections of every
// level, each indented by its level, the innermost as well, counts them, and marks the one the
// caret is in.
//
// It does not cover how deep an indent looks, which the look on landing does.

import { render } from 'svelte/server';
import { expect, it } from 'vitest';
import { SECTION_COMMANDS } from '../../../src/lib/data/prose/latex.ts';
import { OUTLINE_NOTHING } from '../../../src/lib/state/sessions/latex/latex-state.ts';
import Structure from '../../../src/lib/views/academic/latex/Structure.svelte';
import { clientContext, emptyClient } from '../../fixtures/client.ts';
import { installRealText } from '../shared/real-text.ts';

installRealText();

it('lists a section of each level, the paragraph and the subparagraph among them', () => {
    const sections = SECTION_COMMANDS.map((title, level) => ({
        title,
        level,
        file: 'main.tex',
        line: level + 1
    }));
    const { body } = render(Structure, {
        props: {
            outline: { ...OUTLINE_NOTHING, sections },
            caret: { file: 'main.tex', line: 6 },
            open: true,
            ontoggle: () => undefined,
            onopen: () => undefined
        },
        context: clientContext(emptyClient())
    });
    const rows = [...body.matchAll(/<div class="item[^>]*>/g)].map(([tag]) => ({
        name: /aria-label="([^"]*)"/.exec(tag)?.[1],
        depth: /--depth: ?(\d+)/.exec(tag)?.[1],
        current: /class="[^"]*\bcurrent\b/.test(tag)
    }));
    expect(rows.slice(1)).toEqual(
        SECTION_COMMANDS.map((name, level) => ({
            name,
            depth: String(level),
            current: name === 'paragraph'
        }))
    );
    expect(/<span class="count[^>]*>(\d+)</.exec(body)?.[1]).toBe('7');
});
