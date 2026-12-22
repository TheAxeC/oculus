// Layer 4, test helper. The answer of a request that arrives in the parts a test sends: `fetch`
// answers a body the test pushes bytes into and closes, until the test has finished.

import { onTestFinished, vi } from 'vitest';

/** Answer every request of the running test with one body: `push` adds bytes, `close` ends it. */
export function pushedAnswer(): { push: (bytes: Uint8Array) => void; close: () => void } {
    const held: { to?: ReadableStreamDefaultController<Uint8Array> } = {};
    const body = new ReadableStream<Uint8Array>({
        start: (made) => {
            held.to = made;
        }
    });
    vi.stubGlobal('fetch', () => Promise.resolve(new Response(body)));
    onTestFinished(() => {
        vi.unstubAllGlobals();
    });
    return {
        push: (bytes) => held.to?.enqueue(bytes),
        close: () => held.to?.close()
    };
}
