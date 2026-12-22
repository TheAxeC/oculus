// Layer 4, test. The results of a search while its answer arrives (views/sources/search/
// Results.svelte over state/sources/search/search.svelte.ts), mounted in vitest's jsdom environment
// with the heights of tests/ui/menu/jsdom-layout.ts: the parts that arrive between two drawn frames
// are drawn together at the next one, the count line says the hits and files found so far, and a
// scroll reaches the last file.
//
// It does not cover the drawn look, which the look on landing does.
//
// @module-tag slow: the page draws every part of a long answer.
//
// @vitest-environment jsdom

import { flushSync, mount, tick, unmount } from 'svelte';
import { expect, it, onTestFinished } from 'vitest';
import { glyphCatalog } from '../../../../src/lib/data/sources/config.ts';
import type {
    InstanceStates,
    WritesStore
} from '../../../../src/lib/state/shared/stores/shapes.ts';
import { setGlyphs } from '../../../../src/lib/state/shared/words/text.ts';
import { createSearch } from '../../../../src/lib/state/sources/search/search.svelte.ts';
import { config } from '../../../state/system/settings/fixture.ts';
import { pushedAnswer } from '../../../state/workbench/pushed-answer.ts';
import { cell } from '../../../ui/frame/rooted.svelte.ts';
import { BOX, ROW, fixedLayout } from '../../../ui/menu/jsdom-layout.ts';
import ResultsPage from './ResultsPage.svelte';

fixedLayout('[data-search-scroll]');
setGlyphs(glyphCatalog(config));

/** The number of files one part of the answer holds, each with one hit. */
const PART = 50;

/** One part of a streamed answer as the wire sends it. */
const part = (from: number): Uint8Array =>
    new TextEncoder().encode(
        Array.from({ length: PART }, (_, at) => {
            const hits = [{ line: 1, at: 0, column: 1, length: 2, text: 'to do' }];
            return `${JSON.stringify({ file: { root: 'hub', path: `f${from + at}.md`, hits } })}\n`;
        }).join('')
    );

it('draws the parts of an answer at the next frame, each with its count, to the last file', async () => {
    const record = cell<unknown>({ q: 'to' });
    const frames: (() => void)[] = [];
    const store = createSearch(
        { writeToken: () => 'token' } as WritesStore,
        {
            instanceState: record.get,
            setInstanceState: (_id: string, state: unknown) => record.set(state),
            clearInstanceState: () => record.set(undefined),
            instanceKeys: () => ['s']
        } satisfies InstanceStates,
        { replace: () => Promise.reject(new Error('no replace')), unsaved: () => false },
        { open: () => undefined, shown: () => false },
        (_tag, files) => files,
        (run) => frames.push(run)
    );
    const answer = pushedAnswer();
    const page = mount(ResultsPage, { target: document.body, props: { store, id: 's' } });
    onTestFinished(() => unmount(page));
    const settled = async (): Promise<void> => {
        await new Promise((resolve) => setTimeout(resolve, 0));
        await tick();
        flushSync();
    };
    const count = (): string =>
        (document.querySelector('[data-search-count]')?.textContent ?? '').trim();
    const drawn = (): (string | undefined)[] =>
        [...document.querySelectorAll<HTMLElement>('[data-search-file]')].map(
            (one) => one.dataset.searchFile
        );
    const send = async (from: number): Promise<void> => {
        answer.push(part(from));
        await settled();
    };
    const frame = async (): Promise<number> => {
        const due = frames.splice(0);
        for (const run of due) run();
        await settled();
        return due.length;
    };

    const run = store.runSearch('s', ['hub']);
    await send(0);
    const before = count();
    await frame();
    const first = count();
    await send(PART);
    await send(2 * PART);
    const between = count();
    const draws = await frame();
    const all = count();
    const box = document.querySelector<HTMLElement>('[data-search-scroll]');
    for (let step = 0; step < 3 && box !== null; step += 1) {
        box.scrollTop = 6 * PART * ROW - BOX;
        box.dispatchEvent(new Event('scroll'));
        await settled();
    }
    const last = drawn();
    answer.close();
    await run;
    expect({ before, first, between, draws, all }).toEqual({
        before: '',
        first: '50 hits in 50 files so far',
        between: '50 hits in 50 files so far',
        draws: 1,
        all: '150 hits in 150 files so far'
    });
    expect([last.includes('hub:f149.md'), last.length < PART]).toEqual([true, true]);
});
