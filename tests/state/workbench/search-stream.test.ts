// Layer 2, state tests. The page's end of a streamed search and a streamed list of names: the lines
// of an answer read as they arrive, each value handed over before the answer has ended
// (state/sources/search/search.ts `streamedLines`); the files a tab shows while its search runs,
// each read once however many parts they come in (search.svelte.ts `runSearch`); and the palette's
// file matching, which matches the names of a list that arrives in parts against every part as it
// comes (file-match.ts).

import { setImmediate as nextMacrotask } from 'node:timers/promises';
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import type { InstanceStates, WritesStore } from '../../../src/lib/state/shared/stores/shapes.ts';
import { createSearch } from '../../../src/lib/state/sources/search/search.svelte.ts';
import {
    streamedLines,
    type SearchFile,
    type SearchState
} from '../../../src/lib/state/sources/search/search.ts';
import {
    fileList,
    fileWorkerCore,
    type FileWorkerOut
} from '../../../src/lib/state/sources/search/file-match.ts';
import { pushedAnswer } from './pushed-answer.ts';

describe('a streamed answer', () => {
    it('hands each line over as it arrives, a line split across two parts once', async () => {
        const encode = (text: string) => new TextEncoder().encode(text);
        const held: { push?: ReadableStreamDefaultController<Uint8Array> } = {};
        const body = new ReadableStream<Uint8Array>({
            start: (made) => {
                held.push = made;
            }
        });
        const seen: unknown[] = [];
        const read = streamedLines(new Response(body), (value) => seen.push(value));
        held.push?.enqueue(encode('{"file":1}\n{"fi'));
        await Promise.resolve();
        await new Promise((settle) => setTimeout(settle, 0));
        const early = [...seen];
        held.push?.enqueue(encode('le":2}\n{"done":{}}\n'));
        held.push?.close();
        await read;
        expect([early, seen]).toEqual([[{ file: 1 }], [{ file: 1 }, { file: 2 }, { done: {} }]]);
    });
});

/** The number of files the runs below find, and of hits in each. */
const FILES = 200;
const HITS = 3;

/** One file of a streamed answer, as its line says it. */
const found = (at: number): SearchFile => ({
    root: 'hub',
    path: `f${String(at)}.md`,
    hits: Array.from({ length: HITS }, (_, line) => ({
        line: line + 1,
        at: 0,
        column: 1,
        length: 2,
        text: 'to do'
    }))
});

/** A store of searches over the saved states of `records`, the tab `s` in them. */
function searchStore(records = new Map<string, unknown>([['s', { q: 'to', tag: 'todo' }]])) {
    const counted = { reads: 0 };
    const frames: (() => void)[] = [];
    const store = createSearch(
        { writeToken: () => 'token' } as WritesStore,
        {
            instanceState: (id: string) => records.get(id),
            setInstanceState: (id: string, state: unknown) => void records.set(id, state)
        } as InstanceStates,
        { replace: () => Promise.reject(new Error('no replace')), unsaved: () => false },
        { open: () => undefined, shown: () => false },
        // The files kept are these, so every later read of a file's hits is counted.
        (_tag, files) =>
            files.map(({ hits, ...file }) => ({
                ...file,
                get hits() {
                    counted.reads += 1;
                    return hits;
                }
            })),
        (run) => frames.push(run)
    );
    return { records, store, counted, frames };
}

/**
 * A search in flight in the tab `s`, whose answer the test sends in parts: `send` is one part, a
 * frame drawn after it, and `end` the end of the answer. `counted` holds how often the hits of a
 * file were read since it was kept.
 */
function searchInFlight() {
    const { records, store, counted, frames } = searchStore();
    const answer = pushedAnswer();
    const send = async (values: unknown[]): Promise<void> => {
        const text = values.map((value) => `${JSON.stringify(value)}\n`).join('');
        answer.push(new TextEncoder().encode(text));
        await nextMacrotask();
        for (const draw of frames.splice(0)) draw();
    };
    const run = store.runSearch('s', ['hub']);
    const end = async (): Promise<SearchState> => {
        await send([{ done: { total: 0, ms: 7, failed: [] } }]);
        answer.close();
        await run;
        return store.searchState('s');
    };
    return { records, store, counted, send, end, state: () => store.searchState('s') };
}

/**
 * A search of FILES files that arrives in `parts` parts: how often the hits of a file were read,
 * the files and hits shown after each part, and the state at the end.
 */
async function streamedSearch(parts: number) {
    const search = searchInFlight();
    const shown: number[][] = [];
    const each = FILES / parts;
    for (let part = 0; part < parts; part += 1) {
        const files = Array.from({ length: each }, (_, at) => found(part * each + at));
        await search.send(files.map((file) => ({ file })));
        const { answer } = search.state();
        shown.push([answer?.files.length ?? 0, answer?.total ?? 0]);
    }
    const state = await search.end();
    return { reads: search.counted.reads, shown, state };
}

describe('a search whose files arrive in parts', () => {
    it('reads no file again for a later part, and ends as it does in one part', async () => {
        const one = await streamedSearch(1);
        const many = await streamedSearch(FILES);
        expect(many.shown).toEqual(
            Array.from({ length: FILES }, (_, at) => [at + 1, (at + 1) * HITS])
        );
        expect(many.state).toEqual(one.state);
        expect(many.state.answer).toEqual({
            files: Array.from({ length: FILES }, (_, at) => found(at)),
            total: FILES * HITS,
            ms: 7,
            failed: []
        });
        expect(many.reads).toBe(one.reads);
    });

    it('leaves a file dismissed while it runs out of the files that follow and the end', async () => {
        const search = searchInFlight();
        const listed = (state: SearchState) => [
            state.answer?.files.map((file) => file.path),
            state.answer?.total,
            state.dismissed.length
        ];
        await search.send([{ file: found(0) }]);
        search.store.dismissHits('s', { kind: 'file', file: found(0) });
        await search.send([{ file: found(1) }]);
        const running = listed(search.state());
        const ended = listed(await search.end());
        const left = [['f1.md'], HITS, HITS];
        expect([running, ended]).toEqual([left, left]);
    });

    it('saves the query and none of what it found, and a page opened again runs it again', async () => {
        const search = searchInFlight();
        await search.send([{ file: found(0) }]);
        const saved = [JSON.stringify(search.records.get('s'))];
        const ended = await search.end();
        saved.push(JSON.stringify(search.records.get('s')));
        expect(saved.map((text) => text.includes('f0.md'))).toEqual([false, false]);

        const again = searchStore(new Map([['s', JSON.parse(saved[1]) as unknown]]));
        const answer = pushedAnswer();
        expect(again.store.searchState('s').answer).toBeNull();
        const run = again.store.runAgain('s', ['hub']);
        const lines = [{ file: found(0) }, { done: { total: HITS, ms: 7, failed: [] } }];
        for (const line of lines) {
            answer.push(new TextEncoder().encode(`${JSON.stringify(line)}\n`));
        }
        answer.close();
        await run;
        expect(again.store.searchState('s')).toEqual(ended);
    });

    it('runs again what a closing page left failed, whenever that failure arrives', async () => {
        const ran = { q: 'to', word: false, case: false, regex: false, under: '' };
        const failed = { q: 'to', ran, error: 'network error' };
        const { records, store } = searchStore(new Map<string, unknown>([['s', failed]]));
        const answer = pushedAnswer();
        const run = store.runAgain('s', ['hub']);
        records.set('s', failed);
        expect([store.searchRunning('s'), store.searchState('s').error]).toEqual([true, '']);
        const end = { done: { total: 0, ms: 7, failed: [] } };
        answer.push(new TextEncoder().encode(`${JSON.stringify(end)}\n`));
        answer.close();
        await run;
        const { answer: found, error } = store.searchState('s');
        expect([found?.ms, error]).toEqual([7, '']);
    });

    it('leaves a run that failed on this page failed', async () => {
        const { store } = searchStore(new Map<string, unknown>([['s', { q: 'to' }]]));
        const fetched = vi.fn(() => Promise.reject(new Error('down')));
        vi.stubGlobal('fetch', fetched);
        onTestFinished(() => void vi.unstubAllGlobals());
        await store.runSearch('s', ['hub']);
        await store.runAgain('s', ['hub']);
        expect([fetched.mock.calls.length, store.searchState('s').error !== '']).toEqual([1, true]);
    });

    it('does not run a query whose text was changed since it ran', async () => {
        const ran = { q: 'to', word: false, case: false, regex: false, under: '' };
        const { store } = searchStore(new Map([['s', { q: 'tod', ran }]]));
        await store.runAgain('s', ['hub']);
        const { answer, error } = store.searchState('s');
        expect([answer, error, store.searchRunning('s')]).toEqual([null, '', false]);
    });
});

describe('the names of the palette file mode', () => {
    it('are matched in parts, each query against every part that has come', () => {
        const answers: FileWorkerOut[] = [];
        const handle = fileWorkerCore(
            fileList,
            (out) => answers.push(out),
            (run) => run()
        );
        const part = (from: number) => ({
            root: 'hub',
            paths: Array.from({ length: 150 }, (_, at) => `n${String(from + at)}.md`)
        });
        handle({ kind: 'more', roots: [part(0)] });
        handle({ kind: 'query', id: 1, query: 'md' });
        handle({ kind: 'more', roots: [part(150)] });
        handle({ kind: 'query', id: 2, query: 'md' });
        expect(answers.map((one) => [one.id, one.rows.length])).toEqual([
            [1, 150],
            [2, 300]
        ]);
    });

    it('are each prepared once, however many parts and queries they come between', () => {
        const names = Array.from({ length: 200 }, (_, at) => `n${String(at)}.md`);
        const prepared: string[] = [];
        const handle = fileWorkerCore(
            (answer) => {
                for (const one of answer.roots) prepared.push(...one.paths);
                return fileList(answer);
            },
            () => undefined,
            (run) => run()
        );
        for (let at = 0; at < names.length; at += 1) {
            handle({ kind: 'more', roots: [{ root: 'hub', paths: [names[at]] }] });
            handle({ kind: 'query', id: at, query: 'md' });
        }
        expect(prepared).toEqual(names);
    });

    // Names in the order they come. `run` matches `run.md` and `run.sh` alike, whichever folder
    // they are in, and the two files of the folder `run` by their paths alone.
    const NAMES = ['zz/a-run.sh', 'b/run.md', 'c/run.md', 'x.py', 'd/run.md', 'run.sh', 'run/a.py'];
    const LATER = ['run/b.py', 'e/my run it.md', 'f/run.sh'];

    it.each([
        {
            query: 'run',
            rows: [
                'b/run.md',
                'c/run.md',
                'd/run.md',
                'run.sh',
                'f/run.sh',
                'zz/a-run.sh',
                'e/my run it.md',
                'run/a.py',
                'run/b.py'
            ]
        },
        { query: 'run.sh', rows: ['run.sh', 'f/run.sh', 'zz/a-run.sh'] },
        { query: 'f/run.sh', rows: ['f/run.sh'] },
        { query: 'run md', rows: ['b/run.md', 'c/run.md', 'd/run.md', 'e/my run it.md'] }
    ])('$query answers the same rows over parts as over one part', ({ query, rows }) => {
        const answered = (parts: string[][]): FileWorkerOut | undefined => {
            const answers: FileWorkerOut[] = [];
            const handle = fileWorkerCore(
                fileList,
                (out) => answers.push(out),
                (run) => run()
            );
            for (const paths of parts) {
                handle({ kind: 'more', roots: [{ root: 'hub', paths }] });
                handle({ kind: 'query', id: 1, query });
            }
            return answers.at(-1);
        };
        const names = [...NAMES, ...LATER];
        const whole = answered([names]);
        expect(whole?.rows.map((one) => one.entry.path)).toEqual(rows);
        expect(answered(names.map((name) => [name]))).toEqual(whole);
    });
});
