// Layer 2, server. What changed between two scans of the session stores, and between two payloads
// of the `sessions` channel.
//
// The scan runs in a worker thread, whose answer is copied to the server's. `createScanner` is the
// worker's half: it remembers the text of each record it answered and of the tree's placements, and
// answers only what differs. It holds the transcript cache in the thread's memory between scans
// (cache/cache.ts `holdCache`) and the thread's background pass (transcripts.ts, `createFolds`),
// started after each scan's answer, and each answer says whether the pass has a file still to fold,
// so the watcher publishes at each re-check what the pass read meanwhile, how far back it read
// (transcripts.ts `scanBatches`), so the watcher reads the next scan as far, where the files it
// left start, so the page knows whether older ones wait, and what it read of the given names in
// the transcripts, so the server's thread does not search them again. `Scanned` is the server's
// half: it keeps the records as scanned, apart from the records as published, since a hook changes
// a published record and a scan's state replaces what the hook put there. A record that did not
// change keeps its object from one payload to the next, so what a message of the channel must hold
// is found by identity (`sessionsDifference`), with no comparison by text.

import {
    joinSessions,
    placedOf,
    type Message,
    type PlacedWorkspace,
    type SessionRecord,
    type SessionsDifference,
    type SessionsPayload,
    type Terminal
} from '../../../data/model/index.ts';
import { agentsHeld, holdCache, readerDigest, type HeldCache, type Reach } from '../cache/cache.ts';
import type { ProjectFolder } from '../group.ts';
import { sessionBatches } from '../index.ts';
import type { NameRead } from '../names/transcript-name.ts';
import { hookFields, type HookStore } from './hooks.ts';
import { createAgentUsages } from './agent-usage.ts';
import { createStamps } from './stamps.ts';
import { createFolds, defaultCachePath, type ScanOptions } from './transcripts.ts';

/** One scan as the worker is asked for it. */
export type ScanAsk = Pick<
    ScanOptions,
    | 'stores'
    | 'codexStores'
    | 'registries'
    | 'accounts'
    | 'cachePath'
    | 'overridesPath'
    | 'windowDays'
    | 'maxSessions'
    | 'reach'
    | 'asked'
    | 'more'
> & { roots?: string[]; projectFolders: ProjectFolder[] };

/** What one scan found: the path of every record in order, and what differs from the one before. */
export type ScanAnswer = {
    /** Whether it is the first answer of its thread, which holds every record and the tree. */
    whole: boolean;
    order: string[];
    records: SessionRecord[];
    placed?: PlacedWorkspace[];
    /** Whether the background pass has a file still to fold, whose record stands in for it. */
    folding: boolean;
    /** How far back the scan read, which the next scan reads to (`reach`). */
    reach: Reach;
    /** The last write of the newest file left unread, no archived one's, the payload's `older`. */
    older: number | null;
    /**
     * What the scan read of the given names of the Claude sessions, by transcript path
     * (transcripts.ts `ScanBatch`). It is the server's alone: no payload carries it.
     */
    names: ReadonlyMap<string, NameRead>;
};

/**
 * The scan of one thread, over the functions every scan is made of. The reader's digest is read
 * once, the transcript cache's folder once, at the first scan of its path, and held from then on
 * (cache/cache.ts `holdCache`), with the latest record stamps of the subagents' transcripts and
 * what those transcripts say the subagents spent and edited, which the thread's reads keep in it
 * from scan to scan; and the background pass is started after each scan, ending with the thread at
 * `ended`.
 */
export function createScanner(): (ask: ScanAsk, ended: AbortSignal) => ScanAnswer {
    const version = readerDigest();
    const folds = createFolds();
    let cache: HeldCache | null = null;
    let reads: Pick<ScanOptions, 'stamps' | 'usages'> = {};
    let texts: Map<string, string> | null = null;
    let tree = '';
    return (ask, ended) => {
        const cachePath = ask.cachePath ?? defaultCachePath();
        if (cache?.path !== cachePath) {
            cache = holdCache(cachePath, version);
            const kept = agentsHeld(cache);
            reads = { stamps: createStamps(kept), usages: createAgentUsages(kept) };
        }
        const { payload, reach, names } = sessionBatches({
            ...ask,
            cachePath,
            ...reads,
            version,
            folds,
            cache
        });
        const { records, workspaces } = payload;
        folds.start(ended);
        const held = texts;
        const found = new Map(records.map((record) => [record.path, JSON.stringify(record)]));
        const placed = placedOf(workspaces);
        const placedText = JSON.stringify(placed);
        const moved = held === null || placedText !== tree;
        texts = found;
        tree = placedText;
        return {
            whole: held === null,
            order: records.map((record) => record.path),
            records: records.filter((record) => held?.get(record.path) !== found.get(record.path)),
            ...(moved ? { placed } : {}),
            folding: folds.busy(),
            reach,
            older: payload.older ?? null,
            names
        };
    };
}

/** Whether a published record holds the same keys as another with the same values. */
function carries(published: SessionRecord, next: SessionRecord): boolean {
    const keys = Object.keys(next) as (keyof SessionRecord)[];
    return (
        Object.keys(published).length === keys.length &&
        keys.every((key) => published[key] === next[key])
    );
}

/** The records and the tree as the scans found them, joined over what the channel holds. */
export class Scanned {
    #records: Map<string, SessionRecord>;
    #order: string[] = [];
    #placed: PlacedWorkspace[] = [];
    #older: number | null = null;
    #archivedRead = false;

    /** `standing` is what the channel holds already, whose unchanged records are kept. */
    constructor(standing: SessionsPayload | undefined) {
        const records = standing?.records ?? [];
        this.#records = new Map(records.map((one) => [one.path, { ...one, hook: null }]));
    }

    /**
     * Take one answer. A record of a whole answer whose content is what is held keeps the object it
     * has here.
     */
    take(answer: ScanAnswer): void {
        const answered = new Map(answer.records.map((record) => [record.path, record]));
        const next = new Map<string, SessionRecord>();
        for (const path of answer.order) {
            const held = this.#records.get(path);
            const found = answered.get(path);
            const same =
                held !== undefined &&
                found !== undefined &&
                answer.whole &&
                JSON.stringify(held) === JSON.stringify(found);
            const record = found === undefined || same ? held : found;
            if (record !== undefined) next.set(path, record);
        }
        this.#records = next;
        this.#order = answer.order;
        this.#older = answer.older;
        this.#archivedRead = answer.reach.archived;
        if (answer.placed !== undefined) this.#placed = answer.placed;
    }

    /**
     * The payload of what was scanned, with each session's hook, whether it waits on the reader and
     * whether it ran in an Oculus terminal as the store holds them now (`hookFields`), the sessions
     * running in one of `terminals` marked first, the terminals on it, the last write of the newest
     * file left unread (`older`), and whether every archived session is read (`archivedRead`). A
     * record of the standing payload that carries the same content is the same object in it.
     */
    payload(
        standing: SessionsPayload | undefined,
        hooks: HookStore,
        now: number,
        terminals: Terminal[] | null
    ): SessionsPayload {
        const published = new Map(standing?.records.map((record) => [record.path, record]));
        const scanned = this.#order.flatMap((path) => this.#records.get(path) ?? []);
        hooks.markTerminals(scanned, terminals);
        const records = scanned.map((one) => {
            const next = hookFields(one, hooks, now);
            const held = published.get(one.path);
            return held !== undefined && carries(held, next) ? held : next;
        });
        const workspaces = joinSessions(records, this.#placed);
        const unread = {
            ...(this.#older === null ? {} : { older: this.#older }),
            ...(this.#archivedRead ? { archivedRead: true as const } : {})
        };
        return terminals === null
            ? { records, workspaces, ...unread }
            : { records, workspaces, terminals, ...unread };
    }
}

/** Whether a payload's list of terminals is another's; one with no list is not one with a list. */
function sameTerminals(one: SessionsPayload, other: SessionsPayload): boolean {
    return (
        one.terminals === other.terminals ||
        JSON.stringify(one.terminals) === JSON.stringify(other.terminals)
    );
}

/** Whether a payload's tree places every session where another's does. */
function samePlaces(one: SessionsPayload, other: SessionsPayload): boolean {
    return (
        one.workspaces === other.workspaces ||
        JSON.stringify(placedOf(one.workspaces)) === JSON.stringify(placedOf(other.workspaces))
    );
}

/**
 * Whether two payloads hold the same record objects in order, the same tree and terminals, the
 * same newest unread file, and both or neither every archived session.
 */
export function samePayload(one: SessionsPayload, other: SessionsPayload): boolean {
    return (
        one.records.length === other.records.length &&
        one.records.every((record, index) => record === other.records[index]) &&
        samePlaces(one, other) &&
        sameTerminals(one, other) &&
        one.older === other.older &&
        one.archivedRead === other.archivedRead
    );
}

/**
 * What a page that was sent `from` is sent for `to`: the records that are not objects of `from`,
 * the order, and the tree, the terminals, the newest unread file and whether every archived
 * session is read when they differ, the newest unread file as null when `to` has none. Null when
 * only the whole payload says it, which is a list of terminals in `from` and none in `to`.
 */
export function sessionsDifference(from: Message, to: Message): SessionsDifference | null {
    const was = from.payload as SessionsPayload;
    const is = to.payload as SessionsPayload;
    if (was.terminals !== undefined && is.terminals === undefined) return null;
    const held = new Set(was.records);
    return {
        base: from.version,
        order: is.records.map((record) => record.path),
        records: is.records.filter((record) => !held.has(record)),
        ...(samePlaces(was, is) ? {} : { placed: placedOf(is.workspaces) }),
        ...(sameTerminals(was, is) ? {} : { terminals: is.terminals }),
        ...(was.older === is.older ? {} : { older: is.older ?? null }),
        ...(was.archivedRead === is.archivedRead ? {} : { archivedRead: is.archivedRead === true })
    };
}
