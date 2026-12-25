// Layer 2, server test. A hook's body of any size marks its session, and the first payload of a
// kind is logged once. G1 for POST /api/hook/shown: the request without the write token, or with a
// stale one, is refused and leaves the session waiting, with nothing published.
//
// What this does NOT cover: the waiting state itself and the count the page makes from it, which
// are checked by reading and at the look.

import { describe, expect, onTestFinished, vi } from 'vitest';
import type { SessionsPayload } from '../../../../src/lib/data/model/index.ts';
import { TOKEN_HEADER } from '../../../../src/lib/server/core/auth.ts';
import {
    handleHookRequest,
    handleShown,
    RateLimiter,
    type HookTarget
} from '../../../../src/lib/server/root/hooks.ts';
import { HookStore, type HubLike } from '../../../../src/lib/server/sessions/stores/hooks.ts';
import { it } from '../../../fixtures/scratch.ts';
import { linkedRecord as record } from '../../../fixtures/sessions-fixture.ts';

const NOW = Date.parse('2026-12-05T12:00:00Z');
const TOKEN = 'the token of this server';
/** The session of `linkedRecord`. */
const SESSION = 's1';

/** A hub that holds one `sessions` payload and records what is published over it. */
function hubOf(payload: SessionsPayload): HubLike & { published: SessionsPayload[] } {
    const published: SessionsPayload[] = [];
    return {
        published,
        latest: (channel) =>
            channel === 'sessions' ? { payload: published.at(-1) ?? payload } : undefined,
        publish: (_channel, next) => published.push(next as SessionsPayload)
    };
}

/** The hook endpoint's target over a store and a hub holding the session. */
function target(): HookTarget & { hub: ReturnType<typeof hubOf> } {
    const payload = { records: [record(true)], workspaces: [], terminals: [] };
    return {
        store: new HookStore(),
        hub: hubOf(payload),
        limiter: new RateLimiter(),
        logged: new Set(),
        now: () => NOW
    };
}

/** One hook as Claude Code posts it. */
function hook(name: string, fields: Record<string, string> = {}): Request {
    const body = JSON.stringify({ hook_event_name: name, session_id: SESSION, ...fields });
    return new Request('http://127.0.0.1:8791/api/hook', { method: 'POST', body });
}

/** A page's POST /api/hook/shown for the session, with the token given or none. */
function shown(token: string | null): Request {
    const headers: Record<string, string> = { 'content-type': 'application/json' };
    if (token !== null) headers[TOKEN_HEADER] = token;
    return new Request('http://127.0.0.1:8791/api/hook/shown', {
        method: 'POST',
        headers,
        body: JSON.stringify({ sessions: [SESSION] })
    });
}

const TEXT = (): Record<string, string> => ({
    'server.auth.token_refused': 'refused',
    'server.auth.body_not_json': 'not json'
});

const STOP = ['Stop', {}] as const;

describe('POST /api/hook', () => {
    it.each([
        ['Stop', { last_assistant_message: 'word '.repeat(40_000) }],
        ['Notification', { notification_type: 'permission_prompt', message: 'w'.repeat(100_000) }]
    ])('marks its session for a %s whose body is over 64 KiB', async (name, fields) => {
        const said = vi.spyOn(console, 'error').mockImplementation(() => undefined);
        onTestFinished(() => said.mockRestore());
        const into = target();
        for (let at = 0; at < 2; at += 1) {
            const sent = hook(name, fields);
            const length = String(Buffer.byteLength(await sent.clone().text(), 'utf8'));
            sent.headers.set('content-length', length);
            expect((await handleHookRequest(sent, into)).status).toBe(200);
        }
        expect(into.store.waiting(SESSION, NOW)).toBe(true);
        expect(into.hub.published).toHaveLength(2);
        expect(said.mock.calls).toEqual([[expect.stringContaining(`first ${name} payload`)]]);
    });
});

describe('POST /api/hook/shown', () => {
    it.each([
        ['no token', null],
        ['a stale token', 'the token of the server before a restart']
    ])('is left waiting by a shown request with %s, which is refused (G1)', async (_row, token) => {
        const into = target();
        await handleHookRequest(hook(...STOP), into);
        const before = into.hub.published.length;
        const response = await handleShown(shown(token), TOKEN, TEXT, into);
        expect(response.status).toBe(403);
        expect(into.store.waiting(SESSION, NOW)).toBe(true);
        expect(into.hub.published).toHaveLength(before);
    });
});
