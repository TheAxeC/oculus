// Layer 2, server. What the server keeps from a hook after routes/api/(sessions)/hook/+server.ts
// has parsed it: one event per session, merged back into the sessions payload two ways.
//
// A rescan rebuilds every SessionRecord from the transcript stores, which know nothing of hooks, so
// server/sessions/index.ts's sessionBatches() calls mergeHooks() on the fresh records before they
// are grouped; that is how a permission prompt survives past the rescan that happens moments after
// it (a hook usually fires right when the assistant turn that triggered it is appended). The 24
// hour expiry is what stops a Stop event from a session nobody reopens turning into a permanent
// chip.
//
// The immediate half, patchPayload(), is pure: given the payload already published and the new
// event, it answers a payload with only the matching record changed, so the caller can push it
// without waiting for the next debounced rescan. Nothing here runs a rescan or touches a file.
//
// The store also keeps which sessions wait on the reader: one that asked for permission or ended
// its turn since the reader last showed its terminal with the page focused, carried on the record
// as `waiting` and counted by the browser tab's heading. The page tells the server a session was
// shown (handleShown in server/root/hooks.ts, patchShown here), so what the reader has seen holds
// across a reload and on every page. It keeps as well which sessions with an event were found
// running in an Oculus terminal (`markTerminals`, by data/model/machine/session-link.ts's rules),
// carried as `ranInTerminal` while the event lasts, so the heading counts such a session by its
// terminal after the terminal closed or its Claude exited.

import type {
    Dataset,
    HookEvent,
    Project,
    SessionRecord,
    SessionsPayload,
    Terminal,
    Workspace
} from '../../../data/model/index.ts';
import { sessionTerminal } from '../../../data/model/index.ts';
import { isMap } from '../../../data/helpers/guards.ts';
import { addressOf } from '../../../data/helpers/hub-names.ts';
import type { FactRecordKind } from '../../../data/shapes/project-facts.ts';

/** How long a hook keeps showing on its session before it is treated as if it never arrived. */
export const HOOK_EXPIRY_MS = 24 * 60 * 60 * 1000;

/**
 * The latest hook per session, with a 24 hour expiry. ServerContext owns the process's one store
 * and passes it to both the route and the watcher.
 */
export class HookStore {
    #events = new Map<string, HookEvent>();
    /** The sessions that asked for permission or ended a turn since the reader last showed them. */
    #waiting = new Set<string>();
    /** The sessions with an event that were found running in an Oculus terminal. */
    #inTerminal = new Set<string>();

    /**
     * Record an event as the session's latest, replacing whatever it had. A permission prompt and
     * a Stop leave the session waiting on the reader until its terminal is shown (`shown`); any
     * other event, an `idle_prompt` included, leaves that as it was.
     */
    record(event: HookEvent): void {
        this.#events.set(event.session, event);
        if (waitsAfter(event)) this.#waiting.add(event.session);
    }

    /** Whether the session waits on the reader, while its latest event has not expired. */
    waiting(session: string, now: number): boolean {
        return this.#waiting.has(session) && this.latest(session, now) !== null;
    }

    /** The reader showed the session's terminal with the page focused: it is not waiting now. */
    shown(session: string): boolean {
        return this.#waiting.delete(session);
    }

    /**
     * Mark the sessions of `records` that hold an event and run in an Oculus terminal of
     * `terminals`, by the rules the page links a session to its terminal by (`sessionTerminal`).
     * A mark is kept after the terminal closes or the session's Claude exits, for as long as the
     * event, so the page counts such a session by its terminal and never as one of a session that
     * runs in no Oculus terminal.
     */
    markTerminals(records: readonly SessionRecord[], terminals: readonly Terminal[] | null): void {
        if (terminals === null || terminals.length === 0) return;
        for (const record of records) {
            if (!this.#events.has(record.id) || this.#inTerminal.has(record.id)) continue;
            if (sessionTerminal(terminals, record, records) !== null) {
                this.#inTerminal.add(record.id);
            }
        }
    }

    /** Whether the session ran in an Oculus terminal, while its latest event has not expired. */
    ranInTerminal(session: string, now: number): boolean {
        return this.#inTerminal.has(session) && this.latest(session, now) !== null;
    }

    /** The session's event, or null when it has none or the one it had has expired. */
    latest(session: string, now: number): HookEvent | null {
        const event = this.#events.get(session);
        if (event === undefined) return null;
        if (now - Date.parse(event.at) > HOOK_EXPIRY_MS) return null;
        return event;
    }

    /** Every session id with a live (unexpired) event, for a caller that wants to sweep. */
    prune(now: number): void {
        for (const [session, event] of this.#events) {
            if (now - Date.parse(event.at) <= HOOK_EXPIRY_MS) continue;
            this.#events.delete(session);
            this.#waiting.delete(session);
            this.#inTerminal.delete(session);
        }
    }
}

/** Whether an event leaves its session waiting on the reader: a permission prompt or a Stop. */
function waitsAfter(event: HookEvent): boolean {
    return event.event === 'stop' || event.kind === 'permission_prompt';
}

/**
 * Every record with its `hook` field set from the store, or left null when the session has none or
 * it expired, and with `waiting` and `ranInTerminal` (`hookFields`), the sessions running in one of
 * `terminals` marked first. Called once per rescan, before group() sees the records, so a
 * GroupedSession's `hook` is the same field carried through the spread.
 */
export function mergeHooks(
    records: SessionRecord[],
    store: HookStore,
    now: number,
    terminals: readonly Terminal[] | null = null
): SessionRecord[] {
    store.markTerminals(records, terminals);
    return records.map((record) => hookFields(record, store, now));
}

/**
 * One record with the fields the store keeps for its session: its latest hook, whether it waits
 * on the reader and whether it ran in an Oculus terminal.
 */
export function hookFields<T extends SessionRecord>(record: T, store: HookStore, now: number): T {
    return {
        ...record,
        hook: store.latest(record.id, now),
        waiting: store.waiting(record.id, now),
        ranInTerminal: store.ranInTerminal(record.id, now)
    };
}

/**
 * The payload with one session's record changed by `patch`, everything else the same object it
 * was. A session the payload does not hold (a hook for one the last scan has not found yet) leaves
 * the payload untouched, since there is no record to attach it to until the next rescan finds one.
 */
function patchSession(
    payload: SessionsPayload,
    session: string,
    patch: <T extends SessionRecord>(record: T) => T
): SessionsPayload {
    if (!payload.records.some((record) => record.id === session)) return payload;
    const records = payload.records.map((record) =>
        record.id === session ? patch(record) : record
    );
    const workspaces: Workspace[] = payload.workspaces.map((workspace) => ({
        ...workspace,
        areas: workspace.areas.map((area) => ({
            ...area,
            sessions: area.sessions.map((one) => (one.id === session ? patch(one) : one))
        }))
    }));
    return { ...payload, records, workspaces };
}

/**
 * The payload with one record's `hook` and `waiting` fields set from a new event, and its
 * `ranInTerminal` as the store answers it.
 */
export function patchPayload(
    payload: SessionsPayload,
    event: HookEvent,
    ranInTerminal: boolean
): SessionsPayload {
    return patchSession(payload, event.session, (record) => ({
        ...patchRecord(record, event),
        ranInTerminal
    }));
}

/** The payload with a session the reader showed marked as not waiting. */
export function patchShown(payload: SessionsPayload, session: string): SessionsPayload {
    return patchSession(payload, session, (record) => ({ ...record, waiting: false }));
}

/**
 * One record with the event on it. A Stop is the assistant's turn ending, so a live record reads
 * `idle` from then until the next rescan reads the transcript's own tail; a record that is not
 * live keeps its state, since `ended` is not undone by a hook. A permission prompt and a Stop leave
 * the record waiting on the reader; any other event leaves that as it was.
 */
function patchRecord<T extends SessionRecord>(record: T, event: HookEvent): T {
    const waiting = waitsAfter(event) || record.waiting === true;
    if (event.event === 'stop' && record.live) {
        return { ...record, hook: event, waiting, state: 'idle' };
    }
    return { ...record, hook: event, waiting };
}

/**
 * The record of one session in the last published payload, for a route that acts on the session
 * (a resume, a transcript read).
 */
export function sessionRecord(hub: HubLike, session: string): SessionRecord | null {
    const message = hub.latest('sessions');
    if (message === undefined) return null;
    const payload = message.payload as SessionsPayload;
    return payload.records.find((record) => record.id === session) ?? null;
}

/**
 * The record of the live session whose process has this id in the last published payload, for a
 * message another session sent from the socket Claude Code names by that id.
 */
export function sessionRecordOfPid(hub: HubLike, pid: number): SessionRecord | null {
    const message = hub.latest('sessions');
    if (message === undefined) return null;
    const payload = message.payload as SessionsPayload;
    return payload.records.find((record) => record.live && record.pid === pid) ?? null;
}

/**
 * The workspace roots the last published `git` payload names. They are what a git write may
 * address: server/git/git-write.ts refuses any other root, so the panel can only ever act on a
 * checkout the sessions views are already showing. An empty list is a process that has published
 * nothing yet.
 */
export function gitRoots(hub: HubLike): string[] {
    const message = hub.latest('git');
    if (message === undefined) return [];
    const payload = message.payload;
    if (typeof payload !== 'object' || payload === null || Array.isArray(payload)) return [];
    return Object.keys(payload);
}

/**
 * One entity map of the last published `portfolio` payload, and nothing when it holds no such map.
 */
function entityMap(hub: HubLike, kind: string): Record<string, unknown> | null {
    const message = hub.latest('portfolio');
    if (message === undefined) return null;
    const entities = isMap(message.payload) ? message.payload.entities : undefined;
    const held = isMap(entities) ? entities[kind] : undefined;
    return isMap(held) ? held : null;
}

/**
 * One entity map of the last published `portfolio` payload, for a config write that checks a value
 * against the domains, the resources or the people, and for the deck read, which names a project's
 * facts by the records of each registry they name; null while the process has published none.
 */
export function entities(hub: HubLike, kind: FactRecordKind): Record<string, unknown> | null {
    return entityMap(hub, kind);
}

/**
 * The name of the user, the person the key `self` of the primary hub's `local.yml` names, whom the
 * last published `portfolio` payload marks `self: true`, or null when none is marked, the name is
 * empty or no payload was published.
 */
export function selfName(hub: HubLike): string | null {
    const people = entityMap(hub, 'people');
    if (people === null) return null;
    for (const person of Object.values(people)) {
        if (isMap(person) && person.self === true && typeof person.name === 'string') {
            return person.name === '' ? null : person.name;
        }
    }
    return null;
}

/**
 * The project ids the last published `portfolio` payload names. POST /api/deposit takes them as one
 * half of what a deposit may address, the hub's own manifests being the other; a process that has
 * published nothing yet names none, and the manifests answer alone.
 */
export function projectIds(hub: HubLike): string[] {
    const projects = entityMap(hub, 'projects');
    return projects === null ? [] : Object.keys(projects);
}

/**
 * One project in the last published portfolio payload, for a server action scoped by project id.
 */
export function project(hub: HubLike, id: string): Project | null {
    const projects = entityMap(hub, 'projects');
    const found = projects === null ? undefined : projects[id];
    // The payload is the server's own snapshot, so what sits under a project id is a project.
    return isMap(found) ? (found as Project) : null;
}

/**
 * Every project in the last published portfolio payload, for an action over the whole portfolio.
 */
export function projects(hub: HubLike): Project[] {
    const held = entityMap(hub, 'projects');
    return held === null
        ? []
        : Object.values(held)
              .filter(isMap)
              .map((one) => one as Project);
}

/**
 * A dataset of the last portfolio payload by its id, or null, for recovery requests to address by
 * snapshot only.
 */
export function dataset(hub: HubLike, id: string): Dataset | null {
    const datasets = entityMap(hub, 'datasets');
    const found = datasets === null || !Object.hasOwn(datasets, id) ? undefined : datasets[id];
    // The payload is the server's own snapshot, so what sits under a dataset id is a dataset.
    return isMap(found) ? (found as Dataset) : null;
}

/**
 * Every dataset of the last portfolio payload that Recover runs, as its hub, key and `path:`: the
 * hub the dataset is of and the key its hub's registry gives it.
 */
export function recoverPlaces(
    hub: HubLike
): { hub: string; key: string; path: string | undefined }[] {
    const datasets = entityMap(hub, 'datasets') ?? {};
    return Object.values(datasets).flatMap((found) => {
        // The payload is the server's own snapshot, so what sits under a dataset id is a dataset.
        const entry = isMap(found) ? (found as Dataset) : null;
        if (entry?.recover !== true) return [];
        return [{ ...addressOf(entry), path: entry.path }];
    });
}

/**
 * What routes/api/(sessions)/hook/+server.ts needs of the real Hub, without importing its class
 * identity.
 */
export type HubLike = {
    latest(channel: string): { payload: unknown } | undefined;
    publish(channel: string, payload: unknown): number;
};
