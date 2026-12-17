// Layer 2, server. Read appended session files and fold each one into a current session record.
//
// Two stores answer to the same shape, each read from every account the `accounts` of the hubs'
// `.oculus/local.yml` files name (sessions/folders.ts): `<dir>/projects/<slug>/<id>.jsonl` of every
// Claude account, written by Claude Code, and
// `<dir>/sessions/YYYY/MM/DD/rollout-<stamp>-<uuid>.jsonl` of every Codex account, written by the
// Codex CLI. Folders that resolve to one real path are read once. Both are line-delimited JSON, so
// both are read the same way: from the byte offset the cache remembers, up to the last complete
// line, because a trailing line without a newline is a record still being written and waits for the
// next pass.
//
// A scan folds at most `maxFirstReadBytes` of a file it answers whole: that much of the part the
// cache has not folded yet. A file whose part not yet folded is over that limit is answered by a
// stand-in record, which reads the last piece of that part, and the first piece of the file when
// the cache holds no usable entry, whatever the limit. The file is handed to the background pass
// (`createFolds`), which folds it in pieces after the scan's answer and writes the cache entry a
// scan would have written; the next scan reads that entry and answers the whole record.
//
// Nothing here throws. A file that cannot be read is left out and the rest come back.

import { constants } from 'node:buffer';
import { closeSync, fstatSync, openSync, readSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, join } from 'node:path';
import { setImmediate as nextMacrotask } from 'node:timers/promises';
import type { LiveEntry, SessionRecord, SessionTool } from '../../../data/model/index.ts';
import {
    MAX_FIRST_READ_BYTES,
    loadCache,
    readerDigest,
    rehydrate,
    saveCache,
    usable,
    type CacheEntry,
    type Found
} from '../cache.ts';
import {
    codexLive,
    codexRunning,
    codexState,
    foldCodex,
    rolloutId,
    rolloutSlug,
    settleCodexFiles,
    systemCodexProbe,
    type CodexProbe
} from './codex.ts';
import { isMap } from '../../core/json.ts';
import { claudeTranscripts, codexRollouts, isRollout } from '../../transcripts/stores.ts';
import { claudeState, foldClaude } from '../fold.ts';
import { settleAgentFiles, settleBackground } from './background.ts';
import { createAgentUsages, settleAgentUsage, type AgentUsages } from './agent-usage.ts';
import { createStamps, type Stamps } from './stamps.ts';
import { distinctFolders } from '../folders.ts';
import { defaultOverridesPath, hiddenIds } from '../overrides.ts';
import { liveFrom, mergeLive, registryCandidates, systemProbe, type Probe } from '../registry.ts';
import { finish, newAcc, prune, type Acc } from '../record.ts';
import { USAGE_PREFIX } from '../../transcripts/names.ts';

export const DEFAULT_WINDOW_DAYS = 2;
export const DEFAULT_MAX_SESSIONS = 40;

/** ~/.oculus/transcript-cache.json, resolved at the call rather than at import. */
export function defaultCachePath(): string {
    return join(homedir(), '.oculus', 'transcript-cache.json');
}

export type ScanOptions = {
    /** The Claude Code transcript folders, `<dir>/projects` of every Claude account. */
    stores?: string[];
    /** The Codex CLI rollout folders, `<dir>/sessions` of every Codex account. */
    codexStores?: string[];
    windowDays?: number;
    maxSessions?: number;
    cachePath?: string;
    /** Claude Code's session registries, `<dir>/sessions` of every Claude account. */
    registries?: string[];
    overridesPath?: string;
    /** What the liveness check asks of the system; stubbed by every test. */
    probe?: Probe;
    /** What the Codex liveness check asks of the system; stubbed by every test. */
    codexProbe?: CodexProbe;
    /**
     * The most a scan folds of a file it answers whole, counted over the part not yet folded. A
     * file whose part not yet folded is larger is answered by a stand-in record, marked
     * `truncated`, which reads the last piece of that part, and the first piece of the file when
     * the cache holds no usable entry, whatever this limit, and is handed to `folds`.
     */
    maxFirstReadBytes?: number;
    /**
     * The background pass that folds a file too large for the scan; a scan without one answers the
     * stand-in record and folds nothing more.
     */
    folds?: BackgroundFolds;
    /** The moment to measure ages against, in milliseconds. */
    now?: number;
    /**
     * The latest record stamps of the subagents' transcripts, kept across the scans of one watch so
     * an unchanged file is not read again; a scan without them reads each file once.
     */
    stamps?: Stamps;
    /**
     * What the subagents' transcripts say they spent, kept across the scans of one watch so a file
     * is read only as far as it grew; a scan without them reads each file whole.
     */
    usages?: AgentUsages;
    /** The digest of the reader (cache.ts, `readerDigest`), for a caller that scans again. */
    version?: string;
};

/** The bytes a read takes from a file at a time. */
const PIECE_BYTES = 8 * 1024 * 1024;

/** What a fold hands each record: the record and the byte its line starts at. */
type Apply = (record: Record<string, unknown>, at: number) => void;

/**
 * Fold every complete line from `offset`, one piece of the file per step, and return the bytes
 * consumed, up to the last line feed read. The offset is in bytes, and no byte at or past `until`
 * is read, so a line that crosses it is left out as a line still being written is. The file is read
 * in pieces of `piece` bytes (`PIECE_BYTES`; a caller passes a smaller size to read a short file in
 * several), and each complete line is decoded alone, so a multi-byte character split across the end
 * of a piece is never cut in half and no decode is larger than one line. A line longer than `limit`
 * bytes (Node's longest string, `buffer.constants.MAX_STRING_LENGTH`; a caller passes a smaller one
 * to test the skip) cannot be decoded: it is skipped and its bytes count as consumed, so the read
 * goes past it. With `insideLine` the first line is skipped the same way, since a read that starts
 * inside a line holds only its end. A failure after some lines answers the bytes consumed up to it.
 * The generator stops between pieces, so a caller decides what runs there and whether to go on;
 * leaving it early closes the file.
 */
function* foldPieces(
    path: string,
    offset: number,
    apply: Apply,
    piece: number,
    limit: number,
    insideLine: boolean,
    until: number
): Generator<void, number> {
    let handle: number;
    try {
        handle = openSync(path, 'r');
    } catch {
        return 0;
    }
    let consumed = 0;
    try {
        const size = Math.min(fstatSync(handle).size, until);
        if (size <= offset) return 0;
        const buffer = Buffer.allocUnsafe(Math.min(piece, size - offset));
        /** The start of the line being read, copied out of the earlier pieces. */
        let carry: Buffer[] = [];
        let carried = 0;
        /** Set while the line being read is one to drop: too long to decode, or cut at its head. */
        let skipping = insideLine;
        let position = offset;
        while (position < size) {
            const got = readSync(
                handle,
                buffer,
                0,
                Math.min(buffer.length, size - position),
                position
            );
            if (got <= 0) break;
            const chunk = buffer.subarray(0, got);
            let start = 0;
            for (;;) {
                const end = chunk.indexOf(0x0a, start);
                if (end < 0) {
                    const rest = chunk.subarray(start);
                    carried += rest.length;
                    if (carried > limit) {
                        skipping = true;
                        carry = [];
                    } else if (!skipping) {
                        carry.push(Buffer.from(rest));
                    }
                    break;
                }
                const tail = chunk.subarray(start, end);
                if (!skipping && carried + tail.length <= limit) {
                    const bytes = carry.length === 0 ? tail : Buffer.concat([...carry, tail]);
                    foldLine(bytes, position + start - carried, apply);
                }
                carry = [];
                carried = 0;
                skipping = false;
                consumed = position + end + 1 - offset;
                start = end + 1;
            }
            position += got;
            if (position < size) yield;
        }
        return consumed;
    } catch {
        return consumed;
    } finally {
        closeSync(handle);
    }
}

/** Run a read of `foldPieces` to its end without a pause, and answer the bytes it consumed. */
function drain(steps: Generator<void, number>): number {
    let step = steps.next();
    while (step.done !== true) step = steps.next();
    return step.value;
}

/**
 * Fold every complete line from `offset` in one go and return the bytes consumed, as `foldPieces`
 * says. It holds the thread for the whole read, so it is for the scan, which folds a file whole
 * only when its part not yet folded is within `maxFirstReadBytes` and leaves a larger part to the
 * background pass.
 */
export function foldFrom(
    path: string,
    offset: number,
    apply: (record: Record<string, unknown>) => void,
    piece: number = PIECE_BYTES,
    limit: number = constants.MAX_STRING_LENGTH
): number {
    return drain(foldPieces(path, offset, apply, piece, limit, false, Number.POSITIVE_INFINITY));
}

/** How a yielding read goes: from inside a line, and until what. */
export type YieldingRead = {
    /** The read starts inside a line, so its first line is dropped. */
    insideLine?: boolean;
    /** The byte the read stops short of, the file's end when left out. */
    until?: number;
    /** Ends the read at the next piece, for a reader that went away. */
    signal?: AbortSignal;
};

/**
 * Fold every complete line from `offset` and answer the bytes consumed, as `foldPieces` says, and
 * give the thread back between pieces: the server has one thread, a file can hold gigabytes, and
 * every other request waits while a piece is read. A macrotask lets the requests waiting on that
 * thread run, which a promise alone would not. A read `signal` ended answers 0.
 */
export async function foldYielding(
    path: string,
    offset: number,
    apply: Apply,
    { insideLine = false, until = Number.POSITIVE_INFINITY, signal }: YieldingRead = {}
): Promise<number> {
    const limit = constants.MAX_STRING_LENGTH;
    const steps = foldPieces(path, offset, apply, PIECE_BYTES, limit, insideLine, until);
    let step = steps.next();
    while (step.done !== true) {
        await nextMacrotask();
        if (signal?.aborted === true) {
            steps.return(0);
            return 0;
        }
        step = steps.next();
    }
    return step.value;
}

/**
 * Parse one line as JSON and hand it on with the byte it starts at when it is a map; a blank or
 * broken line is skipped.
 */
function foldLine(bytes: Buffer, at: number, apply: Apply): void {
    const line = bytes.toString('utf8');
    if (line.trim() === '') return;
    let parsed: unknown;
    try {
        parsed = JSON.parse(line) as unknown;
    } catch {
        return;
    }
    if (isMap(parsed)) apply(parsed, at);
}

/**
 * Which store a path belongs to, by its name. A rollout is the Codex one; everything else Claude.
 */
export function toolOf(path: string): SessionTool {
    return isRollout(path) ? 'codex' : 'claude';
}

function accFor(path: string, store: string | null, tool: SessionTool): Acc {
    if (tool === 'codex') {
        const slug = store === null ? basename(join(path, '..')) : rolloutSlug(store, path);
        return newAcc(rolloutId(path), path, slug, 'codex');
    }
    const id = basename(path).replace(/\.jsonl$/, '');
    return newAcc(id, path, basename(join(path, '..')), 'claude');
}

/** What folds one record into `acc`, by the store's own fold. */
function foldOf(acc: Acc): (record: Record<string, unknown>) => void {
    const fold = acc.tool === 'codex' ? foldCodex : foldClaude;
    return (record) => fold(acc, record);
}

function foldInto(acc: Acc, path: string, offset: number): number {
    return foldFrom(path, offset, foldOf(acc));
}

/**
 * Fold the complete lines of one byte range, `from` to `until`, in one go. With `insideLine` the
 * first line is dropped, since a read that starts inside a line holds only its end.
 */
function foldRange(acc: Acc, path: string, from: number, until: number, insideLine: boolean): void {
    const limit = constants.MAX_STRING_LENGTH;
    drain(foldPieces(path, from, foldOf(acc), PIECE_BYTES, limit, insideLine, until));
}

/** What a scan reads of the subagents' own transcripts: their newest stamps and their usage. */
type AgentReads = { stamps: Stamps; usages: AgentUsages };

/** The reads of one scan, or of one read, kept for a watch where the caller gives them. */
function agentReads(options: Pick<ScanOptions, 'stamps' | 'usages'> = {}): AgentReads {
    return {
        stamps: options.stamps ?? createStamps(),
        usages: options.usages ?? createAgentUsages(foldFrom)
    };
}

/**
 * Settle a finished record's subagents from what their own transcripts say: the background ones'
 * status, the transcripts that are there, and what each agent spent and edited; and on a Codex
 * record, which may be an agent's own, the edited files not on the disk now.
 */
function settleAgents(acc: Acc, record: SessionRecord, now: number, reads: AgentReads): void {
    settleBackground(acc, record, now, reads.stamps);
    settleAgentFiles(acc, record);
    settleAgentUsage(acc, record, reads.usages);
    settleCodexFiles(acc, record);
}

function stateOf(acc: Acc, mtimeMs: number | null, now: number): string {
    if (acc.tool === 'codex') return codexState(acc);
    return claudeState(acc, mtimeMs === null ? null : mtimeMs / 1000, now);
}

/**
 * Parse one session file completely and return its record. No cache and no registry lookup: the
 * record comes back with the not-live defaults and the transcript's own state guess.
 */
export function readSession(path: string, store: string | null = null): SessionRecord {
    const tool = toolOf(path);
    const acc = accFor(path, store, tool);
    foldInto(acc, path, 0);
    prune(acc);
    let mtimeMs: number | null;
    try {
        mtimeMs = statSync(path).mtimeMs;
    } catch {
        mtimeMs = null;
    }
    const now = Date.now();
    const record = finish(acc, stateOf(acc, mtimeMs, now));
    settleAgents(acc, record, now, agentReads());
    return record;
}

/**
 * One file folded: its record, its cache entry, whether a usage refresh started it, and whether the
 * record stands in for a file left to the background pass.
 */
type Folded = { record: SessionRecord; entry: CacheEntry | null; usage: boolean; left: boolean };

/**
 * Whether a session was started by the usage refresher, which names its sessions with
 * `USAGE_PREFIX`; such a session is spend on the account and no session of the reader's.
 */
function startedByUsage(acc: Acc): boolean {
    return acc.agentName?.startsWith(USAGE_PREFIX) === true;
}

/** Where a fold starts: its accumulator, its first byte, and whether a cache entry gave them. */
type Resumed = { acc: Acc; offset: number; cached: boolean };

/**
 * The accumulator a fold of `found` resumes and its offset: the cache entry's when the entry still
 * describes the file, else a new accumulator from zero.
 */
function resumed(found: Found, store: string | null, cached: CacheEntry | undefined): Resumed {
    const tool = toolOf(found.path);
    const empty = accFor(found.path, store, tool);
    if (cached === undefined || !usable(cached, found)) {
        return { acc: empty, offset: 0, cached: false };
    }
    const acc = rehydrate(cached, empty.id, found.path, empty.slug, tool);
    return { acc, offset: Math.trunc(cached.offset), cached: true };
}

/**
 * Give `head` what `tail` says of where the session stands now, each field only when the tail holds
 * it: the folder, the last activity, the model, the effort, the branch, the permission mode, the
 * last prompt and the context window; the context use of the last turn read, with the cache read
 * it was measured against; and, when the tail understood a record at all, the state of the turn
 * (the tool calls open, the kind of the last record, its tool calls and whether a Codex turn is
 * open), which go together since they describe one turn. A head that understood no record, as when
 * the first piece holds no whole line, takes the tail's count of records understood, so the state
 * is judged by the tail and not called unknown.
 */
function takeNow(head: Acc, tail: Acc): void {
    head.cwd = tail.cwd ?? head.cwd;
    head.lastActivity = tail.lastActivity ?? head.lastActivity;
    head.model = tail.model ?? head.model;
    head.effort = tail.effort ?? head.effort;
    head.branch = tail.branch ?? head.branch;
    head.permissionMode = tail.permissionMode ?? head.permissionMode;
    if (tail.lastPrompt !== '') head.lastPrompt = tail.lastPrompt;
    head.contextWindow = tail.contextWindow ?? head.contextWindow;
    if (tail.context !== 0) {
        head.context = tail.context;
        head.prevCacheRead = tail.prevCacheRead;
    }
    if (tail.seen === 0) return;
    if (head.seen === 0) head.seen = tail.seen;
    head.pending = tail.pending;
    head.lastKind = tail.lastKind;
    head.lastToolIds = tail.lastToolIds;
    head.turnOpen = tail.turnOpen;
}

/**
 * The record of a file whose part not yet folded is over the scan's limit, read whatever the limit
 * from the last piece of that part, and from the first piece of the file when the cache holds no
 * usable entry. The head is the cache entry's accumulator, or with no usable entry the first piece
 * of the file. The tail is the last piece, folded into a scratch accumulator. From the tail come
 * the fields that say where the session stands now (`takeNow`): the folder, the last activity, the
 * model, the effort, the branch, the permission mode, the last prompt, the context use and window,
 * and the state of the turn, so the state is judged by the tail. From the head come the first
 * folder, the start, the first prompt, the title and the agent name, and the counts over the file
 * (prompts, messages, tokens, cache, tools, files, agents and the turns) stay the head's until
 * the pass has folded the whole file. So the list files the session by the head's first folder and
 * the tree places it by the tail's folder. Nothing is cached: the background pass writes the entry
 * once it has folded the whole file.
 */
function standIn(
    found: Found,
    store: string | null,
    { acc: head, offset, cached }: Resumed,
    now: number,
    reads: AgentReads
): Folded {
    if (!cached) foldRange(head, found.path, 0, PIECE_BYTES, false);
    const tail = accFor(found.path, store, head.tool);
    const start = Math.max(offset, found.size - PIECE_BYTES);
    foldRange(tail, found.path, start, found.size, start > offset);
    takeNow(head, tail);
    prune(head);
    const record = finish(head, stateOf(head, found.mtimeMs, now));
    record.truncated = true;
    settleAgents(head, record, now, reads);
    return { record, entry: null, usage: startedByUsage(head), left: true };
}

/**
 * Fold one file, reusing the cache entry when it still describes the same file. A file whose part
 * not yet folded is over `limit` is answered by its stand-in record and left to the background
 * pass.
 */
function session(
    found: Found,
    store: string | null,
    cached: CacheEntry | undefined,
    limit: number,
    now: number,
    reads: AgentReads
): Folded {
    const resume = resumed(found, store, cached);
    if (found.size - resume.offset > limit) return standIn(found, store, resume, now, reads);
    const { acc, offset } = resume;
    const consumed = foldInto(acc, found.path, offset);
    prune(acc);
    const entry: CacheEntry = {
        path: found.path,
        size: found.size,
        mtime: found.mtimeMs,
        inode: found.ino,
        offset: offset + consumed,
        acc
    };
    const record = finish(acc, stateOf(acc, found.mtimeMs, now));
    settleAgents(acc, record, now, reads);
    return { record, entry, usage: startedByUsage(acc), left: false };
}

/** One transcript found in a store, with the store it was found in (a Codex slug needs it). */
type Located = { file: Found; store: string };

/** Every file of one kind across its folders, newest first; files of one mtime by path. */
function gather(folders: string[], list: (store: string) => Found[]): Located[] {
    const found: Located[] = [];
    for (const store of folders) for (const file of list(store)) found.push({ file, store });
    found.sort((a, b) => b.file.mtimeMs - a.file.mtimeMs || (a.file.path < b.file.path ? -1 : 1));
    return found;
}

/**
 * Every store of every account, folded into one list of records, newest activity first. The
 * registries are read once per scan rather than once per record, and so is the Codex process probe;
 * the cache is read once at the start and, when an entry changed, written once at the end, holding
 * both kinds keyed by path. A file too large to fold here is answered by its stand-in record and
 * handed to `options.folds`. With no folders given nothing is read: the folders come from the
 * accounts, never from a home path held here.
 */
export function scan(options: ScanOptions = {}): SessionRecord[] {
    const stores = distinctFolders(options.stores ?? []);
    const codexStores = distinctFolders(options.codexStores ?? []);
    const windowDays = options.windowDays ?? DEFAULT_WINDOW_DAYS;
    const maxSessions = options.maxSessions ?? DEFAULT_MAX_SESSIONS;
    const cachePath = options.cachePath ?? defaultCachePath();
    const limit = options.maxFirstReadBytes ?? MAX_FIRST_READ_BYTES;
    const now = options.now ?? Date.now();
    const reads = agentReads(options);

    const version = options.version ?? readerDigest();
    const previous = loadCache(cachePath, version);
    const probe = options.probe ?? systemProbe;
    const candidates = registryCandidates(options.registries ?? [], probe);
    const starts = probe.starts(candidates.map((entry) => entry.pid));
    const live = liveFrom(candidates, starts);
    const dismissed = hiddenIds(options.overridesPath ?? defaultOverridesPath());
    const fresh: Record<string, CacheEntry> = {};
    const found: { record: SessionRecord; mtimeMs: number }[] = [];
    let running: boolean | null = null;

    /**
     * Fold one file, merge its liveness, and keep it; false for a file that could not be read and
     * for a session a usage refresh started, which the cache still remembers.
     */
    const take = (file: Found, store: string, tool: SessionTool): boolean => {
        const folded = fold(
            file,
            tool === 'codex' ? store : null,
            previous[file.path],
            limit,
            now,
            reads
        );
        if (folded === null) return false;
        if (folded.entry !== null) fresh[file.path] = folded.entry;
        // A session a usage refresh started is folded too, so its entry spares the next scans the
        // two reads of a stand-in.
        if (folded.left) {
            options.folds?.add({
                path: file.path,
                store: tool === 'codex' ? store : null,
                cachePath,
                version
            });
        }
        if (folded.usage) return false;
        let entry: LiveEntry | undefined;
        if (tool === 'codex') {
            running ??= codexRunning(options.codexProbe ?? systemCodexProbe);
            entry = codexLive(folded.record.state, file.mtimeMs / 1000, running, now);
        } else {
            entry = live.get(folded.record.id);
        }
        mergeLive(folded.record, entry, dismissed);
        found.push({ record: folded.record, mtimeMs: file.mtimeMs });
        return true;
    };

    /**
     * Take the newest files of one kind until `maxSessions` of them are kept. Each store is walked
     * once, every file in the window listed newest first, and the files are folded in that order,
     * so a session a usage refresh started or a file that could not be read is passed over without
     * another walk of the stores.
     */
    const takeNewest = (
        folders: string[],
        list: (store: string) => Found[],
        tool: SessionTool
    ): void => {
        let kept = 0;
        for (const { file, store } of gather(folders, list)) {
            if (take(file, store, tool)) kept += 1;
            if (maxSessions && kept >= maxSessions) return;
        }
    };

    takeNewest(stores, (store) => claudeTranscripts(store, windowDays, 0), 'claude');
    takeNewest(codexStores, (store) => codexRollouts(store, windowDays, 0), 'codex');

    saveCache(cachePath, version, previous, fresh);
    found.sort((a, b) => b.mtimeMs - a.mtimeMs);
    return found.map((item) => item.record);
}

/** One file folded, or null when it could not be read at all. */
function fold(
    file: Found,
    store: string | null,
    cached: CacheEntry | undefined,
    limit: number,
    now: number,
    reads: AgentReads
): Folded | null {
    try {
        return session(file, store, cached, limit, now, reads);
    } catch {
        return null;
    }
}

/** A file the scan left to the background pass, and the cache its entry goes into. */
type LeftFile = {
    path: string;
    /** The Codex store the file was found in, which its slug needs; null for a Claude file. */
    store: string | null;
    cachePath: string;
    /** The reader's digest the cache is written under. */
    version: string;
};

/** The background pass of one scanning thread. */
type BackgroundFolds = {
    /** Hand a file to the pass; a file handed already, or being folded, is not handed again. */
    add(file: LeftFile): void;
    /**
     * Fold the files handed, one after another, from the next macrotask on, so the answer of the
     * scan that handed them is sent first; a pass that runs takes the new files in turn. The pass
     * stops at `ended`, and the files not folded are let go.
     */
    start(ended: AbortSignal): void;
    /** Whether a file waits for the pass or is being folded. */
    busy(): boolean;
};

/**
 * The background pass: it folds each file left to it in pieces with `foldYielding`, which gives the
 * thread back between pieces so a scan asked meanwhile is answered between them, and then writes
 * the ordinary cache entry for the whole fold, merged into the cache file as it then stands. The
 * next scan reads that entry and answers the whole record. A pass cut off writes nothing, so the
 * next scan answers the stand-in record again and hands the file over again.
 */
export function createFolds(): BackgroundFolds {
    const waiting = new Map<string, LeftFile>();
    let running = false;

    const run = async (ended: AbortSignal): Promise<void> => {
        running = true;
        try {
            await nextMacrotask();
            for (const [path, file] of waiting) {
                if (ended.aborted) break;
                await foldLeft(file, ended);
                waiting.delete(path);
            }
        } finally {
            running = false;
            if (ended.aborted) waiting.clear();
        }
    };

    return {
        add(file) {
            if (!waiting.has(file.path)) waiting.set(file.path, file);
        },
        start(ended) {
            if (!running && waiting.size > 0 && !ended.aborted) void run(ended);
        },
        busy: () => waiting.size > 0
    };
}

/**
 * Fold one file left to the pass from its cache entry's offset, or from zero when the cache holds
 * no usable entry, up to its size when the pass starts, and write its entry. A file that cannot be
 * read, or a pass `ended` before the fold is done, writes nothing.
 */
async function foldLeft(file: LeftFile, ended: AbortSignal): Promise<void> {
    try {
        const stat = statSync(file.path);
        const found: Found = {
            path: file.path,
            size: stat.size,
            mtimeMs: stat.mtimeMs,
            ino: stat.ino
        };
        const cached = loadCache(file.cachePath, file.version)[file.path];
        const { acc, offset } = resumed(found, file.store, cached);
        const consumed = await foldYielding(file.path, offset, foldOf(acc), {
            until: found.size,
            signal: ended
        });
        if (ended.aborted) return;
        prune(acc);
        const entry: CacheEntry = {
            path: file.path,
            size: found.size,
            mtime: found.mtimeMs,
            inode: found.ino,
            offset: offset + consumed,
            acc
        };
        const standing = loadCache(file.cachePath, file.version);
        saveCache(file.cachePath, file.version, standing, { [file.path]: entry });
    } catch {
        // A file that went away while it was folded is left to the next scan.
    }
}
