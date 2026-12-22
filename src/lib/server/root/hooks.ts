// Layer 2, server. The Notification, Stop and UserPromptSubmit hooks of Claude Code, posting to the
// server (the hook is the one request that carries neither header). A Notification or a Stop
// updates the state of its session in the sessions payload at once, which the Sessions view draws
// as a chip; the server shows no notification of its own.
//
// A UserPromptSubmit is a question: Claude Code runs the hook at each message its user sends and
// reads its answer, so the answer carries the name given to the session in Oculus while Claude has
// not taken it (sessions/names/session-names.ts, `nameToPass`), and is an empty map otherwise. It
// is no event of the session: nothing is kept, marked or published. Its body holds the user's
// message, which goes nowhere: the schema below does not read it and the log line leaves it out.
//
// routes/api/(sessions)/hook/+server.ts holds nothing but its POST, since a route module may export
// only its verbs (docs.ts's own comment names the pattern); everything the request does is here.
//
// A hook is `curl`, not a page: it carries no write token (nothing minted one for a process that
// starts before any page has loaded) and no Origin (curl never sends one), so its rules are not
// api/write's. A foreign Origin is refused before this route, by the origin guard in
// src/hooks.server.ts, whose HEADERLESS list lets this path's request naming neither header
// through. The one refusal here is the rate limit; everything else, a body of any size and one this
// route cannot make sense of among them, is answered 200 so the hook's own `|| true` never has a
// real failure to hide. The first payload of each hook_event_name is written to stderr once per
// process, which is how the real shape gets recorded once a hook has actually fired. The body is
// read through a zod schema, so a field of the wrong type is read as absent.
//
// A permission prompt or a Stop leaves its session waiting on the reader, which the browser tab's
// heading counts, until a page says the reader showed its terminal with the page focused
// (`handleShown`, POST /api/hook/shown, a page's own write behind the token and the origin guard).
// A session the published payload links to one of its Oculus terminals is marked as one that ran
// in an Oculus terminal (HookStore `markTerminals`), which the record carries as `ranInTerminal`.
//
// The other request a page makes of the sessions payload is here too: the sessions it asks to have
// read besides what is read (`handleOlderSessions`, POST /api/older-sessions, behind the token and
// the origin guard).

import { json } from '@sveltejs/kit';
import { z } from 'zod';
import type { HookEvent, OlderAsk, SessionsPayload } from '../../data/model/index.ts';
import { byKey } from '../../data/helpers/guards.ts';
import { filledTextShape } from '../../data/shapes/shapes.ts';
import type { LocalConfig } from '../../data/sources/config.ts';
import { namePlaces, nameToPass, type NamePlaces } from '../sessions/names/session-names.ts';
import { ScannedNames } from '../sessions/names/transcript-name.ts';
import { HookStore, patchPayload, patchShown, type HubLike } from '../sessions/stores/hooks.ts';
import { tokenedBody } from '../core/auth.ts';

export const RATE_LIMIT_PER_SEC = 20;

/**
 * The two hook_event_name values this route records. The third it understands is `PROMPT_EVENT`;
 * anything else answers 200 and records nothing.
 */
const EVENT_NAMES: Record<string, HookEvent['event']> = {
    Notification: 'notification',
    Stop: 'stop'
};

/** The hook_event_name of a message sent to a session, which is answered with the waiting name. */
const PROMPT_EVENT = 'UserPromptSubmit';

/**
 * The fields of a hook body this route reads. A field of the wrong type is read as absent, and a
 * value that is no object at all is refused; the keys the schema does not name are not read.
 */
const hookBodyShape = z.object({
    hook_event_name: z.string().catch(''),
    session_id: filledTextShape,
    notification_type: filledTextShape,
    message: filledTextShape,
    title: filledTextShape,
    cwd: filledTextShape
});

/**
 * One hook body turned into the event the store keeps, or null when it does not carry a
 * hook_event_name this route knows or a session_id to key the store on. Pure over its two
 * arguments.
 */
export function handleHook(body: unknown, now: number): HookEvent | null {
    const parsed = hookBodyShape.safeParse(body);
    if (!parsed.success) return null;
    const fields = parsed.data;
    const kind = byKey(EVENT_NAMES, fields.hook_event_name);
    if (kind === undefined) return null;
    if (fields.session_id === undefined) return null;
    const event: HookEvent = {
        session: fields.session_id,
        event: kind,
        at: new Date(now).toISOString()
    };
    if (fields.notification_type !== undefined) event.kind = fields.notification_type;
    if (fields.message !== undefined) event.message = fields.message;
    if (fields.title !== undefined) event.title = fields.title;
    if (fields.cwd !== undefined) event.cwd = fields.cwd;
    return event;
}

/**
 * A fixed one-second window: at most `limit` calls to allow() in any rolling second answer true.
 * Good enough for a per-process guard against a runaway or hostile poster; it is not meant to be
 * fair across sessions, only to cap the total rate this one route accepts.
 */
export class RateLimiter {
    #stamps: number[] = [];
    readonly #limit: number;
    constructor(limit: number = RATE_LIMIT_PER_SEC) {
        this.#limit = limit;
    }

    allow(now: number): boolean {
        const floor = now - 1000;
        this.#stamps = this.#stamps.filter((stamp) => stamp > floor);
        if (this.#stamps.length >= this.#limit) return false;
        this.#stamps.push(now);
        return true;
    }
}

/**
 * The first body of each hook_event_name, once, so the real shape is on record after it fires. A
 * field named `prompt` is the message the user sent, and is left out.
 */
function logFirstPayload(logged: Set<string>, name: string, body: unknown): void {
    if (logged.has(name)) return;
    logged.add(name);
    const shown = JSON.stringify(body, (key, value: unknown) =>
        key === 'prompt' ? undefined : value
    );
    console.error(`hooks: first ${name} payload: ${shown}`);
}

/** What the server context holds for the hook endpoint: where events are kept and the real Hub. */
export type HookTarget = {
    store: HookStore;
    hub: HubLike | null;
    limiter: RateLimiter;
    /** Hook names already logged by this server context. */
    logged: Set<string>;
    /**
     * Where the names of the sessions are kept, which the write of a title reads too
     * (edit/writes.ts `target`); without it no message is answered with one.
     */
    names?: () => NamePlaces;
    now?: () => number;
};

/**
 * The target of a server's hook endpoint, with what the sessions watcher keeps for it: what the
 * last scan read of the given names (`scanned`). The machine's settings are read at each
 * request, since a change to `local.yml` replaces their values in the one object the server holds.
 */
export function hookTarget(
    hub: HubLike,
    local: LocalConfig
): HookTarget & { hub: HubLike; scanned: ScannedNames } {
    const scanned = new ScannedNames();
    return {
        store: new HookStore(),
        hub,
        limiter: new RateLimiter(),
        logged: new Set<string>(),
        scanned,
        names: () => namePlaces(local, scanned, hub)
    };
}

/** The answer to a message sent to a session: the name that waits for it, or an empty map. */
function promptAnswer(session: string | undefined, into: HookTarget): Record<string, unknown> {
    if (session === undefined || into.names === undefined) return {};
    const name = nameToPass(session, into.names());
    if (name === null) return {};
    return { hookSpecificOutput: { hookEventName: PROMPT_EVENT, sessionTitle: name } };
}

/**
 * The whole endpoint. The rate limit comes first, so a request past it costs no reading; then the
 * body, of any size (a Stop carries the agent's last message, a UserPromptSubmit the user's), is
 * read and parsed, and everything from there answers 200, per the module comment.
 */
export async function handleHookRequest(request: Request, into: HookTarget): Promise<Response> {
    const now = (into.now ?? Date.now)();
    if (!into.limiter.allow(now)) {
        return json({ error: 'too many hook requests' }, { status: 429 });
    }
    let text: string;
    try {
        text = await request.text();
    } catch {
        return json({ ok: true });
    }
    let body: unknown;
    try {
        body = text === '' ? {} : JSON.parse(text);
    } catch {
        return json({ ok: true });
    }
    const named = hookBodyShape.safeParse(body);
    if (named.success && named.data.hook_event_name !== '') {
        logFirstPayload(into.logged, named.data.hook_event_name, body);
        if (named.data.hook_event_name === PROMPT_EVENT) {
            return json(promptAnswer(named.data.session_id, into));
        }
    }
    const event = handleHook(body, now);
    if (event === null) return json({ ok: true });

    into.store.record(event);
    republishHookOn(into, event, now);
    return json({ ok: true });
}

/** A shown request: the sessions whose terminals the reader showed with the page focused. */
const shownShape = z.object({ sessions: z.array(z.string().min(1).max(200)).max(64) });

/**
 * POST /api/hook/shown, from a page behind the write token: the sessions the reader showed are
 * marked as not waiting, in the store and in the published payload, so every page and a reload
 * read the same. A session that was not waiting changes nothing.
 */
export async function handleShown(
    request: Request,
    token: string,
    text: () => Record<string, string>,
    into: HookTarget
): Promise<Response> {
    const read = await tokenedBody(request, token, { text });
    if (read instanceof Response) return read;
    const body = shownShape.safeParse(read.body);
    if (!body.success) return json({ error: 'sessions must be a list of ids' }, { status: 400 });
    const moved = body.data.sessions.filter((session) => into.store.shown(session));
    const message = into.hub?.latest('sessions');
    if (into.hub !== null && message !== undefined && moved.length > 0) {
        let payload = message.payload as SessionsPayload;
        for (const session of moved) payload = patchShown(payload, session);
        into.hub.publish('sessions', payload);
    }
    return json({ ok: true });
}

/**
 * What a page asks to have read (`OlderAsk`), each field of the wrong type read as absent, and a
 * body that is no map read as asking for the next batch.
 */
const olderAskShape = z
    .object({
        since: z.number().optional().catch(undefined),
        archived: z.literal(true).optional().catch(undefined)
    })
    .catch({});

/**
 * POST /api/older-sessions, from a page behind the write token: the sessions watcher reads what the
 * body asks (root/watch/sessions.ts `older`), every session written since `since`, every archived
 * session with `archived`, or with neither the next batch of older sessions, and the answer comes
 * once the scan that read it has ended and its payload is published. It writes nothing on disk but
 * the transcript cache the scan keeps, and it takes the token since every page's request that sets
 * the server to work does.
 */
export async function handleOlderSessions(
    request: Request,
    token: string,
    text: () => Record<string, string>,
    older: (ask: OlderAsk) => Promise<void>
): Promise<Response> {
    const read = await tokenedBody(request, token, { text });
    if (read instanceof Response) return read;
    const { since, archived } = olderAskShape.parse(read.body);
    await older({
        ...(since === undefined ? {} : { since }),
        ...(archived === undefined ? {} : { archived })
    });
    return json({ ok: true });
}

/**
 * Republish through the Hub carried by the request's ServerContext. A context fixture may use null
 * when a test only needs to inspect the store.
 */
function republishHookOn(into: HookTarget, event: HookEvent, now: number): void {
    if (into.hub !== null) {
        const message = into.hub.latest('sessions');
        if (message !== undefined) {
            const payload = message.payload as SessionsPayload;
            into.store.markTerminals(payload.records, payload.terminals ?? null);
            const ran = into.store.ranInTerminal(event.session, now);
            into.hub.publish('sessions', patchPayload(payload, event, ran));
        }
    }
}
