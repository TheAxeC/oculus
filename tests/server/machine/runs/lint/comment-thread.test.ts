// Layer 2, server test. The thread that finds the comments of a code file
// (lint/writing/comments.ts): a request is answered whatever time the grammar takes on it, and a
// request made after one that was stopped is answered. Each case gives the grammar a minified line
// of 2.5 million characters, which takes it several seconds, so the cases are tagged slow and run
// with no time limit of their own.

import { afterEach, describe, expect, it } from 'vitest';
import { HeldComments } from '../../../../../src/lib/server/machine/runs/lint/writing/comments.ts';

/** The threads a case made, closed when it is over so no thread outlives it. */
const made: HeldComments[] = [];
afterEach(() => {
    for (const one of made.splice(0)) one.close();
});

/** A new thread client, closed after the case. */
function thread(): HeldComments {
    const comments = new HeldComments();
    made.push(comments);
    return comments;
}

/** One line of minified code of at least `size` characters, holding no comment. */
function minified(size: number): string {
    const parts: string[] = [];
    let length = 0;
    for (let at = 0; length < size; at += 1) {
        const part = `function f${String(at)}(a,b){return a+b*${String(at)}+"s${String(at)}"};`;
        parts.push(part);
        length += part.length;
    }
    return parts.join('');
}

const COMMENT = '// the end';

/** The ranges a text ending in COMMENT on a line of its own answers. */
function last(text: string) {
    const from = text.indexOf(COMMENT);
    return { ok: true, ranges: [{ from, to: from + COMMENT.length, docstring: false }] };
}

describe('the comment thread', { tags: ['slow'] }, () => {
    it(
        'answers a text whose minified line takes the grammar several seconds',
        { timeout: 0 },
        async () => {
            const text = `${minified(2_500_000)}\n${COMMENT}\n`;
            const run = await thread().read(text, 'javascript', new AbortController().signal);
            expect(run).toEqual(last(text));
        }
    );

    it(
        'answers the request made after one stopped while the thread reads it',
        { timeout: 0 },
        async () => {
            const comments = thread();
            const stop = new AbortController();
            const long = comments.read(`${minified(2_500_000)}\n`, 'javascript', stop.signal);
            stop.abort();
            const text = `const a = 1;\n${COMMENT}\n`;
            const next = await comments.read(text, 'javascript', new AbortController().signal);
            expect([await long, next]).toEqual([
                { ok: false, failure: { kind: 'stopped' } },
                last(text)
            ]);
        }
    );
});
