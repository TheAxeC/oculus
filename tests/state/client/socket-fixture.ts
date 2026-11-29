// Layer 2, client-state test helper. A page's socket over a WebSocket stand-in that records the
// frames the page writes and opens or closes when the test says, for the tests that read what the
// page sends on its socket (the channels of its subscribe messages, a Terminal pane's screen).

import { afterEach, beforeEach, vi } from 'vitest';
import { createSocket } from '../../../src/lib/state/client/socket.svelte.ts';
import type { EntitiesStore } from '../../../src/lib/state/client/entities.svelte.ts';
import type { WritesStore } from '../../../src/lib/state/client/writes.svelte.ts';
import type { SocketStore } from '../../../src/lib/state/shared/stores/shapes.ts';

/** A WebSocket that records what the page sends and opens or closes when the test says. */
export class Recorded {
    static readonly OPEN = 1;
    readyState = 0;
    sent: unknown[] = [];
    readonly #heard = new Map<string, (() => void)[]>();
    addEventListener(name: string, fn: () => void): void {
        this.#heard.set(name, [...(this.#heard.get(name) ?? []), fn]);
    }
    send(text: string): void {
        this.sent.push(JSON.parse(text));
    }
    close(): void {
        this.readyState = 3;
        for (const fn of this.#heard.get('close') ?? []) fn();
    }
    open(): void {
        this.readyState = Recorded.OPEN;
        for (const fn of this.#heard.get('open') ?? []) fn();
    }
}

/** The write token every page of these tests holds. */
export const TOKEN = 'token-1';

/** The WebSocket class a page builds, which puts every socket it makes into `made`. */
function madeInto(made: Recorded[]) {
    return class extends Recorded {
        constructor() {
            super();
            made.push(this);
        }
    };
}

/**
 * A page's socket connected with `channels`, not open yet; every socket it makes goes into `made`.
 */
export function connectedSocket(made: Recorded[], channels: string[]): SocketStore {
    vi.stubGlobal('WebSocket', madeInto(made));
    const entities = { reconnected: () => undefined } as unknown as EntitiesStore;
    const writes = {
        writeToken: () => TOKEN,
        onToken: () => undefined,
        renewToken: () => Promise.resolve()
    } as unknown as WritesStore;
    const socket = createSocket(entities, writes);
    socket.connect(channels);
    return socket;
}

/** The newest socket of `made`, or a thrown error when the page made none. */
export function newest(made: Recorded[]): Recorded {
    const ws = made.at(-1);
    if (ws === undefined) throw new Error('no socket');
    return ws;
}

/** Fake timers and a page address for every test of the file that calls it. */
export function onFakePage(): void {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.stubGlobal('location', { host: 'page.test', href: 'http://page.test/' });
    });
    afterEach(() => {
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });
}
