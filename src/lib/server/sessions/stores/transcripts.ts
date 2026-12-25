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
// A long file does not hold up a scan's answer with its fold. One of the batches the page draws
// (the window's, and the ones a page asks for in this scan) whose part the cache has not folded yet
// is longer than one read (`PIECE_BYTES`) is answered by a stand-in record, from its cache entry,
// or with none from the first piece of the file, and from the last piece. One reached only by how
// far back the scans stand is not folded at all: it is answered from its cache entry, or has no
// record yet. Each of those is handed to the background pass (`createFolds`), which folds it whole
// after the scan's answer, the files of the window first, newest first, then the others, newest
// first, and puts the cache entry a scan would have written in the cache the thread holds, writing
// the file of each entry once when the pass ends; the next scan reads that entry and answers the
// whole record.
//
// A record's title is the name in force of the one given in Claude and the one given in Oculus
// (names/name-rule.ts), else the transcript's own, which the record keeps as `ownTitle`. The one
// given in Claude is that of the last `custom-title` line of the whole file, also while the file
// waits for the pass: the part not folded is searched back from its end for that line, once, and
// what the search found is kept with the file for as long as it waits, so a later scan searches
// only what was added. The first answer over such a file waits for that search.
//
// Nothing here throws. A file that cannot be read is left out and the rest come back.

import { statSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, join } from 'node:path';
import { setImmediate as nextMacrotask } from 'node:timers/promises';
import { byKey } from '../../../data/helpers/guards.ts';
import type { LiveEntry, SessionRecord, SessionTool } from '../../../data/model/index.ts';
import {
    NO_REACH,
    agentsHeld,
    agentsInMemory,
    covers,
    holdCache,
    holdFolded,
    joinReach,
    readerDigest,
    rehydrate,
    saveCache,
    saveFolded,
    usable,
    type AgentEntries,
    type CacheEntry,
    type Found,
    type HeldCache,
    type Reach
} from '../cache/cache.ts';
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
import { PIECE_BYTES, foldFrom, foldRange, foldYielding } from '../../transcripts/pieces.ts';
import { claudeTranscripts, codexRollouts, isRollout } from '../../transcripts/stores.ts';
import { claudeState, foldClaude } from '../fold.ts';
import { settleAgentFiles, settleBackground } from './background.ts';
import { createAgentUsages, settleAgentUsage, type AgentUsages } from './agent-usage.ts';
import { createStamps, type Stamps } from './stamps.ts';
import { distinctFolders, sessionNamer, type SessionAccount } from '../folders.ts';
import { claudeName, heldName, nameInForce } from '../names/name-rule.ts';
import { hiddenIds, overrides } from '../names/overrides.ts';
import { readGivenName, type NameRead } from '../names/transcript-name.ts';
import { liveFrom, mergeLive, registryCandidates, systemProbe, type Probe } from '../registry.ts';
import { finish, newAcc, type Acc } from '../record.ts';
import { USAGE_PREFIX } from '../../transcripts/names.ts';

export const DEFAULT_WINDOW_DAYS = 2;
export const DEFAULT_MAX_SESSIONS = 40;

/** The folder ~/.oculus/transcript-cache, resolved at the call rather than at import. */
export function defaultCachePath(): string {
    return join(homedir(), '.oculus', 'transcript-cache');
}

export type ScanOptions = {
    /** The Claude Code transcript folders, `<dir>/projects` of every Claude account. */
    stores?: string[];
    /** The Codex CLI rollout folders, `<dir>/sessions` of every Codex account. */
    codexStores?: string[];
    windowDays?: number;
    maxSessions?: number;
    /** The folder of the transcript cache (cache/cache.ts); `defaultCachePath()` when absent. */
    cachePath?: string;
    /** Claude Code's session registries, `<dir>/sessions` of every Claude account. */
    registries?: string[];
    /** The accounts a session is named by (folders.ts `sessionNamer`); it names none without. */
    accounts?: SessionAccount[];
    overridesPath?: string;
    /** What the liveness check asks of the system; stubbed by every test. */
    probe?: Probe;
    /** What the Codex liveness check asks of the system; stubbed by every test. */
    codexProbe?: CodexProbe;
    /**
     * The background pass that folds a file the scan answered by a stand-in record; a scan without
     * one answers the stand-in record and folds nothing more.
     */
    folds?: BackgroundFolds;
    /**
     * The transcript cache a thread holds between its scans (cache/cache.ts `holdCache`), whose
     * path is `cachePath`; a scan without one reads the cache's folder at its start.
     */
    cache?: HeldCache;
    /** The moment to measure ages against, in milliseconds. */
    now?: number;
    /**
     * The latest record stamps of the subagents' transcripts, kept in the cache so an unchanged
     * file is not read again; a scan without them keeps them in the cache it holds.
     */
    stamps?: Stamps;
    /**
     * What the subagents' transcripts say they spent, kept in the cache so a file is read only as
     * far as it grew; a scan without them keeps them in the cache it holds.
     */
    usages?: AgentUsages;
    /** The digest of the reader (cache/cache.ts, `readerDigest`), for a caller that scans again. */
    version?: string;
    /**
     * How far back to read besides the window's batch (cache/cache.ts, `Reach`), joined with the
     * reach the cache holds, so a scan given none, as the first after a restart is, reads as far
     * back as the last one did.
     */
    reach?: Reach;
    /** What a page asks for in this scan, joined with the reach: its files are in this answer. */
    asked?: Reach;
    /**
     * How many files older than the ones read are read besides, newest first: the next batch. An
     * archived session is in none, since the list shows it under the Archived state alone.
     */
    more?: number;
};

/** What one scan read: its records, and where the files it read and the ones it left end. */
export type ScanBatch = {
    records: SessionRecord[];
    /** How far back the scan read, which the cache keeps for the next scan. */
    reach: Reach;
    /**
     * The last write, in milliseconds, of the newest file left unread whose session is not
     * archived; null when none is left.
     */
    older: number | null;
    /**
     * What the scan read of the given name of each Claude session it answered
     * (names/transcript-name.ts), by its transcript's path: where the next read of it goes on.
     */
    names: ReadonlyMap<string, NameRead>;
};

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
    return newAcc(sessionId(path, tool), path, basename(join(path, '..')), 'claude');
}

/**
 * The session id of a file: a Claude transcript's name, and the id a Codex rollout's name ends in.
 */
function sessionId(path: string, tool: SessionTool): string {
    return tool === 'codex' ? rolloutId(path) : basename(path).replace(/\.jsonl$/, '');
}

/** What folds one record into `acc`, by the store's own fold. */
function foldOf(acc: Acc): (record: Record<string, unknown>) => void {
    const fold = acc.tool === 'codex' ? foldCodex : foldClaude;
    return (record) => fold(acc, record);
}

function foldInto(acc: Acc, path: string, offset: number): number {
    return foldFrom(path, offset, foldOf(acc));
}

/** What a scan reads of the subagents' own transcripts: their newest stamps and their usage. */
type AgentReads = { stamps: Stamps; usages: AgentUsages };

/**
 * The reads of one scan, or of one read: the ones the caller gives, else ones kept in `kept`, the
 * cache a scan holds or a read's own memory.
 */
function agentReads(
    options: Pick<ScanOptions, 'stamps' | 'usages'>,
    kept: AgentEntries
): AgentReads {
    return {
        stamps: options.stamps ?? createStamps(kept),
        usages: options.usages ?? createAgentUsages(kept)
    };
}

/**
 * Settle a finished record's subagents from what their own transcripts say: the background ones'
 * status, what each agent spent and edited, and the transcripts that are there; and on a Codex
 * record, which may be an agent's own, the edited files not on the disk now. The usage comes ahead
 * of the transcripts that are there, since an agent whose transcript cannot be looked at loses its
 * id there and still has what was read of it before.
 */
function settleAgents(acc: Acc, record: SessionRecord, now: number, reads: AgentReads): void {
    settleBackground(acc, record, now, reads.stamps);
    settleAgentUsage(acc, record, reads.usages);
    settleAgentFiles(acc, record);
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
    let mtimeMs: number | null;
    try {
        mtimeMs = statSync(path).mtimeMs;
    } catch {
        mtimeMs = null;
    }
    const now = Date.now();
    const record = finish(acc, stateOf(acc, mtimeMs, now));
    settleAgents(acc, record, now, agentReads({}, agentsInMemory()));
    return record;
}

/**
 * One file folded: its record, the last given name of the part folded with the byte the fold came
 * to (`given`), the account id its last owner line names, its cache entry, whether a usage refresh
 * started it, and whether the record stands in for a file left to the background pass (`left`),
 * whose part after that byte is not folded.
 */
type Folded = {
    record: SessionRecord;
    given: NameRead;
    owner: string | null;
    entry: CacheEntry | null;
    usage: boolean;
    left: boolean;
};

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
 * account that runs it, the last prompt and the context window; the context use of the last turn
 * read, with the cache read it was measured against; and, when the tail understood a record at all,
 * the state of the turn (the tool calls open, the kind of the last record, its tool calls and
 * whether a Codex turn is open), which go together since they describe one turn. A head that
 * understood no record, as when the first piece holds no whole line, takes the tail's count of
 * records understood, so the state is judged by the tail and not called unknown.
 */
function takeNow(head: Acc, tail: Acc): void {
    head.cwd = tail.cwd ?? head.cwd;
    head.lastActivity = tail.lastActivity ?? head.lastActivity;
    head.model = tail.model ?? head.model;
    head.effort = tail.effort ?? head.effort;
    head.branch = tail.branch ?? head.branch;
    head.permissionMode = tail.permissionMode ?? head.permissionMode;
    head.owner = tail.owner ?? head.owner;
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
 * The record of a file whose part not yet folded is longer than one piece, read from the last piece
 * of that part, and from the first piece of the file when the cache holds no usable entry. The head
 * is the cache entry's accumulator, or with no usable entry the first piece of the file. The tail
 * is the last piece, folded into a scratch accumulator. From the tail come the fields that say
 * where the session stands now (`takeNow`): the folder, the last activity, the model, the effort,
 * the branch, the permission mode, the account, the last prompt, the context use and window, and
 * the state of the turn, so the state is judged by the tail. From the head come the first folder,
 * the start, the first prompt, the title and the agent name, and the counts over the file (prompts,
 * messages, tokens, cache, tools, files, agents and the turns) stay the head's until the pass has
 * folded the whole file. So the list files the session by the head's first folder and the tree
 * places it by the tail's folder. The given name is the head's, and the scan searches the part
 * after the head for a later one. Nothing is cached: the background pass writes the entry once it
 * has folded the whole file.
 */
function standIn(
    found: Found,
    store: string | null,
    { acc: head, offset, cached }: Resumed,
    now: number,
    reads: AgentReads
): Folded {
    const end = cached ? offset : foldRange(found.path, 0, PIECE_BYTES, foldOf(head), false);
    const tail = accFor(found.path, store, head.tool);
    const start = Math.max(offset, found.size - PIECE_BYTES);
    foldRange(found.path, start, found.size, foldOf(tail), start > offset);
    takeNow(head, tail);
    const record = finish(head, stateOf(head, found.mtimeMs, now));
    record.truncated = true;
    settleAgents(head, record, now, reads);
    return {
        record,
        given: { inode: found.ino, end, name: head.customTitle },
        owner: head.owner,
        entry: null,
        usage: startedByUsage(head),
        left: true
    };
}

/**
 * Whether a file is folded whole by the scan: when its part not yet folded is within one piece,
 * which the stand-in would read anyway, or when its cache entry covers it, so all that is left is a
 * line still being written.
 */
function foldedNow(found: Found, cached: CacheEntry | undefined, resume: Resumed): boolean {
    return covers(cached, found) || found.size - resume.offset <= PIECE_BYTES;
}

/**
 * Fold one file, reusing the cache entry when it still describes the same file. A file that is not
 * `foldedNow` is answered by its stand-in record and left to the background pass.
 */
function session(
    found: Found,
    store: string | null,
    cached: CacheEntry | undefined,
    now: number,
    reads: AgentReads
): Folded {
    const resume = resumed(found, store, cached);
    if (!foldedNow(found, cached, resume)) {
        return standIn(found, store, resume, now, reads);
    }
    const { acc, offset } = resume;
    const consumed = foldInto(acc, found.path, offset);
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
    return {
        record,
        given: { inode: entry.inode, end: entry.offset, name: acc.customTitle },
        owner: acc.owner,
        entry,
        usage: startedByUsage(acc),
        left: false
    };
}

/**
 * One transcript found in a store, with the store it was found in (a Codex slug needs it) and the
 * store's kind.
 */
type Located = { file: Found; store: string; tool: SessionTool };

/** Two files newest first; files of one mtime by path. */
function newestFirst(a: Located, b: Located): number {
    return b.file.mtimeMs - a.file.mtimeMs || (a.file.path < b.file.path ? -1 : 1);
}

/** Every file of one kind across its folders, newest first. */
function gather(folders: string[], list: (store: string) => Found[], tool: SessionTool): Located[] {
    const found: Located[] = [];
    for (const store of folders) for (const file of list(store)) found.push({ file, store, tool });
    return found.sort(newestFirst);
}

/**
 * Every store of every account, read in batches and folded into one list of records, newest
 * activity first, with where the files read and the files left end.
 *
 * The first batch is each kind's newest files written inside the window, at most `maxSessions` of
 * each kind kept. Every other file of both kinds is older than it or beyond the cap. Of those,
 * newest first, a file written at or after its kind's reach is read too, then `more` files besides
 * whose sessions are not archived, and under a reach of the archived sessions every file whose id
 * the overrides file archives, whatever its age. The reach is the one given joined with the
 * cache's, so every session read once is read again, and the answer's reach is lowered, kind by
 * kind, to the oldest file read in that order; an archived file read for its mark alone lowers
 * nothing. A session a usage refresh started is folded and passed over, and counts towards no
 * batch.
 *
 * The registries and the accounts a record names its own by (folders.ts `sessionNamer`) are read
 * once per scan rather than once per record, and so is the Codex process probe; the cache is the
 * one the thread holds (`options.cache`), or read at the start, and at the end the file of each
 * transcript the scan read further, a session's or a subagent's, is written, and the reach's when
 * it changed. A file of the window's batch, of the `more` or of the reach `asked` in this scan
 * whose part not yet folded is longer than one piece is answered by its stand-in record and handed
 * to `options.folds`, which folds the window's first. A file reached by the standing reach alone is
 * not folded: it is answered from its cache entry (`fromEntry`), and with no usable entry it has no
 * record until the pass has read it. So the answer folds the window's files and those a page asks
 * for now, however many transcripts the cache does not cover yet. Each record is given the name in
 * force (names/name-rule.ts), over the overrides file as it stands at the scan's start, and what
 * was read of each Claude session's given name is answered beside the records (`names`). With no
 * folders given nothing is read, since the folders come from the accounts alone.
 */
export function scanBatches(options: ScanOptions = {}): ScanBatch {
    const stores = distinctFolders(options.stores ?? []);
    const codexStores = distinctFolders(options.codexStores ?? []);
    const windowDays = options.windowDays ?? DEFAULT_WINDOW_DAYS;
    const maxSessions = options.maxSessions ?? DEFAULT_MAX_SESSIONS;
    const cachePath = options.cachePath ?? defaultCachePath();
    const now = options.now ?? Date.now();

    const version = options.version ?? readerDigest();
    const cache = options.cache ?? holdCache(cachePath, version);
    const reads = agentReads(options, agentsHeld(cache));
    const probe = options.probe ?? systemProbe;
    const candidates = registryCandidates(options.registries ?? [], probe);
    const starts = probe.starts(candidates.map((entry) => entry.pid));
    const live = liveFrom(candidates, starts);
    const accountOf = sessionNamer(options.accounts ?? []);
    const entries = overrides(options.overridesPath);
    const dismissed = hiddenIds(entries);
    const fresh: Record<string, CacheEntry> = {};
    const found: { record: SessionRecord; mtimeMs: number }[] = [];
    const names = new Map<string, NameRead>();
    let running: boolean | null = null;

    /**
     * Fold one file, merge its liveness and its name, and keep it, handing it to the background
     * pass as a file of the window or not (`window`) when its stand-in answers; false for a file
     * that could not be read and for a session a usage refresh started, which the cache still
     * remembers. A `lazy` file is not folded: it is answered from its cache entry (`fromEntry`), or
     * with no usable entry handed to the pass with no record, and false. The given name of a file
     * left to the pass is searched for in the part not folded, from where the search of an earlier
     * scan came to when the pass holds one; a rollout has no given name.
     */
    const take = (
        file: Found,
        store: string,
        tool: SessionTool,
        { window, lazy }: { window: boolean; lazy: boolean }
    ): boolean => {
        const own = tool === 'codex' ? store : null;
        const cached = cache.entries.get(file.path);
        const hand = (given: NameRead | null): void => {
            options.folds?.add({
                path: file.path,
                store: own,
                mtimeMs: file.mtimeMs,
                window,
                given,
                cache
            });
        };
        const folded = lazy
            ? fromEntry(file, own, cached, now, reads)
            : fold(file, own, cached, now, reads);
        if (folded === null) {
            if (lazy) hand(null);
            return false;
        }
        if (folded.entry !== null) fresh[file.path] = folded.entry;
        let { given } = folded;
        if (folded.left && tool === 'claude') {
            given = readGivenName(file.path, options.folds?.given(file.path) ?? given) ?? given;
        }
        // A session a usage refresh started is folded too, so its entry spares the next scans the
        // reads of a stand-in.
        if (folded.left) hand(given);
        if (folded.usage) return false;
        let entry: LiveEntry | undefined;
        if (tool === 'codex') {
            running ??= codexRunning(options.codexProbe ?? systemCodexProbe);
            entry = codexLive(folded.record.state, file.mtimeMs / 1000, running, now);
        } else {
            entry = live.get(folded.record.id)?.entry;
        }
        mergeLive(folded.record, entry, dismissed);
        const name = heldName(byKey(entries, folded.record.id));
        if (tool === 'claude') names.set(file.path, given);
        const { shown } = nameInForce(claudeName(entry ?? null, given.name), name);
        folded.record.title = shown ?? folded.record.ownTitle;
        // A rollout holds no owner line, so a part of one left unread hides none.
        folded.record.account = accountOf({
            owner: folded.owner,
            whole: tool === 'codex' || !folded.left,
            registries: tool === 'codex' ? [] : (live.get(folded.record.id)?.registries ?? []),
            store
        });
        found.push({ record: folded.record, mtimeMs: file.mtimeMs });
        return true;
    };

    /**
     * The files considered, whether kept or passed over, and how far back of each kind they reach,
     * which a file read for its archive mark alone (`lowers` false) does not lower. A file of the
     * window's batch is considered with `window`, and one this scan does not read with `lazy`.
     */
    const read = new Set<string>();
    const asked = options.asked ?? NO_REACH;
    const reach = joinReach(joinReach(options.reach ?? NO_REACH, asked), cache.reach);
    const reached: Reach = { ...reach };
    const consider = (
        { file, store, tool }: Located,
        {
            lowers = true,
            window = false,
            lazy = false
        }: { lowers?: boolean; window?: boolean; lazy?: boolean } = {}
    ): boolean => {
        read.add(file.path);
        const standing = reached[tool];
        if (lowers) {
            reached[tool] = standing === null ? file.mtimeMs : Math.min(standing, file.mtimeMs);
        }
        return take(file, store, tool, { window, lazy });
    };

    /**
     * Take the newest files of one kind inside the window until `maxSessions` of them are kept.
     * Each store is walked once, every file listed newest first, and the files are folded in that
     * order, so a session a usage refresh started or a file that could not be read is passed over
     * without another walk of the stores.
     */
    const cutoff = windowDays ? now - windowDays * 86400 * 1000 : null;
    const takeNewest = (files: Located[]): void => {
        let kept = 0;
        for (const one of files) {
            if (cutoff !== null && one.file.mtimeMs < cutoff) return;
            if (consider(one, { window: true })) kept += 1;
            if (maxSessions && kept >= maxSessions) return;
        }
    };

    const claude = gather(stores, (store) => claudeTranscripts(store, 0, 0), 'claude');
    const codex = gather(codexStores, (store) => codexRollouts(store, 0, 0), 'codex');
    takeNewest(claude);
    takeNewest(codex);

    // The files the first batch left, both kinds newest first: those written at or after their
    // kind's reach, then `more` kept besides, then under the archived reach the archived ones. The
    // `more` and the ones a page asks for in this scan are read now; the others, and one asked for
    // that its cache entry covers, are answered from their entries or left to the background pass.
    const left = [...claude, ...codex].filter((one) => !read.has(one.file.path)).sort(newestFirst);
    const since = ({ file, tool }: Located, held: Reach): boolean =>
        file.mtimeMs >= (held[tool] ?? Infinity);
    const isArchived = ({ file, tool }: Located): boolean =>
        dismissed.has(sessionId(file.path, tool));
    let wanted = options.more ?? 0;
    let older: number | null = null;
    for (const one of left) {
        const named = since(one, asked) || (asked.archived && isArchived(one));
        const lazy = !named || covers(cache.entries.get(one.file.path), one.file);
        if (since(one, reach)) {
            consider(one, { lazy });
        } else if (isArchived(one)) {
            if (reach.archived) consider(one, { lowers: false, lazy });
        } else if (wanted > 0) {
            if (consider(one)) wanted -= 1;
        } else {
            older ??= one.file.mtimeMs;
        }
    }

    saveCache(cache, fresh, reached);
    found.sort((a, b) => b.mtimeMs - a.mtimeMs);
    return { records: found.map((item) => item.record), reach: reached, older, names };
}

/**
 * The record of a file from its cache entry, with no fold of the file: whole when the entry covers
 * it, else as the entry left it, marked as being read and left to the background pass, which folds
 * the part it grew by. Null when the cache holds no usable entry, and the pass reads the file
 * whole.
 */
function fromEntry(
    found: Found,
    store: string | null,
    cached: CacheEntry | undefined,
    now: number,
    reads: AgentReads
): Folded | null {
    if (cached === undefined || !usable(cached, found)) return null;
    const { acc, offset } = resumed(found, store, cached);
    const grew = !covers(cached, found);
    const record = finish(acc, stateOf(acc, found.mtimeMs, now));
    if (grew) record.truncated = true;
    settleAgents(acc, record, now, reads);
    return {
        record,
        given: { inode: found.ino, end: offset, name: acc.customTitle },
        owner: acc.owner,
        entry: null,
        usage: startedByUsage(acc),
        left: grew
    };
}

/** One file folded, or null when it could not be read at all. */
function fold(
    file: Found,
    store: string | null,
    cached: CacheEntry | undefined,
    now: number,
    reads: AgentReads
): Folded | null {
    try {
        return session(file, store, cached, now, reads);
    } catch {
        return null;
    }
}

/** A file the scan left to the background pass, and the cache its entry goes into. */
type LeftFile = {
    path: string;
    /** The Codex store the file was found in, which its slug needs; null for a Claude file. */
    store: string | null;
    /** The file's last write when the scan found it, which orders the pass newest first. */
    mtimeMs: number;
    /** Whether the file is of the window's batch, which the pass folds before the others. */
    window: boolean;
    /** What the scans' search for its given name found; null for a file with no record yet. */
    given: NameRead | null;
    /** The cache the scan's thread holds, which the file's entry goes into. */
    cache: HeldCache;
};

/** The background pass of one scanning thread. */
type BackgroundFolds = {
    /**
     * Hand a file to the pass; a file handed already takes the place the newer scan gives it, by
     * its last write and whether it is of the window, and keeps the given name found for it when
     * the newer scan looked for none.
     */
    add(file: LeftFile): void;
    /** What was found of the given name of a file that waits, or null for none. */
    given(path: string): NameRead | null;
    /**
     * Fold the files handed, one at a time, those of the window first, newest first, then the
     * others, newest first, from the next macrotask on, so the answer of the scan that handed them
     * is sent first; a pass that runs takes a file handed meanwhile in its turn by the same order.
     * The pass stops at `ended`, and the files not folded are let go.
     */
    start(ended: AbortSignal): void;
    /** Whether a file waits for the pass or is being folded. */
    busy(): boolean;
};

/** Whether `one` is folded before `other`: a file of the window first, then the newer. */
function before(one: LeftFile, other: LeftFile): boolean {
    if (one.window !== other.window) return one.window;
    return one.mtimeMs > other.mtimeMs;
}

/** The file the pass folds next of those waiting, or undefined when none waits. */
function nextWaiting(waiting: Map<string, LeftFile>): LeftFile | undefined {
    let next: LeftFile | undefined;
    for (const file of waiting.values()) {
        if (next === undefined || before(file, next)) next = file;
    }
    return next;
}

/**
 * The background pass: it folds each file left to it in pieces with `foldYielding`, which gives the
 * thread back between pieces so a scan asked meanwhile is answered between them, and puts the
 * ordinary cache entry for the whole fold in the cache the thread holds (cache/cache.ts
 * `holdFolded`), where the next scan reads it and answers the whole record. It writes those
 * entries' files once (`saveFolded`), when it has folded every file left to it, or when it is
 * ended, for the files it folded by then. The file it was folding when it was ended is let go, so
 * the next scan answers that file as it answers any file not yet folded and hands it over again.
 */
export function createFolds(): BackgroundFolds {
    const waiting = new Map<string, LeftFile>();
    let running = false;

    const run = async (ended: AbortSignal): Promise<void> => {
        running = true;
        /** The caches the pass put an entry in, each written once when the pass stops. */
        const held = new Set<HeldCache>();
        try {
            await nextMacrotask();
            for (let file = nextWaiting(waiting); file; file = nextWaiting(waiting)) {
                if (ended.aborted) break;
                if (await foldLeft(file, ended)) held.add(file.cache);
                waiting.delete(file.path);
            }
        } finally {
            running = false;
            if (ended.aborted) waiting.clear();
            for (const cache of held) saveFolded(cache);
        }
    };

    const given = (path: string): NameRead | null => waiting.get(path)?.given ?? null;

    return {
        add(file) {
            waiting.set(file.path, { ...file, given: file.given ?? given(file.path) });
        },
        given,
        start(ended) {
            if (!running && waiting.size > 0 && !ended.aborted) void run(ended);
        },
        busy: () => waiting.size > 0
    };
}

/**
 * Fold one file left to the pass from its cache entry's offset, or from zero when the cache holds
 * no usable entry, up to its size when the pass starts, and put its entry in the cache the thread
 * holds; true when it was folded. A file that cannot be read, or a pass `ended` before the fold is
 * done, puts nothing there. The fold goes on from a copy of the entry: scans read and write entries
 * between its pieces, and one that held a part of a fold under the offset it started at would have
 * that part counted twice.
 */
async function foldLeft(file: LeftFile, ended: AbortSignal): Promise<boolean> {
    try {
        const stat = statSync(file.path);
        const found: Found = {
            path: file.path,
            size: stat.size,
            mtimeMs: stat.mtimeMs,
            ino: stat.ino
        };
        const from = file.cache.entries.get(file.path);
        const { acc, offset } = resumed(found, file.store, structuredClone(from));
        const consumed = await foldYielding(file.path, offset, foldOf(acc), {
            until: found.size,
            signal: ended
        });
        if (ended.aborted) return false;
        const entry: CacheEntry = {
            path: file.path,
            size: found.size,
            mtime: found.mtimeMs,
            inode: found.ino,
            offset: offset + consumed,
            acc
        };
        holdFolded(file.cache, entry, from);
        return true;
    } catch {
        // A file that went away while it was folded is left to the next scan.
        return false;
    }
}
