// Layer 2, server. The byte-offset cache that makes a rescan cost only what was appended.
//
// One entry per transcript path, holding the file's identity (inode, size, mtime), how far into it
// the fold has already read, and the accumulator at that point. An entry is reused when the inode
// still matches and the file has not shrunk; a shrunk or replaced file is read from zero. A
// subagent's own transcript has an entry too (`AgentEntry`): the stamp of its latest record, with
// the size and last write it was read at, and what its agent spent and edited, with how far it was
// read, so a new thread reads no subagent transcript that did not change, and one that grew only
// from where the last read stopped.
//
// The cache is a folder (folder.ts), and each entry is a file of its own in it, which says its
// transcript's path, whether it is a session's or a subagent's, and the version of the reader that
// wrote it. A working session adds a line many times a minute, and one large session's entry is
// megabytes, so a scan writes the entries it read further than their files hold and no other.
//
// A scan thread holds every entry in its own memory between scans (`HeldCache`): it reads the
// folder once, at its first scan. The background pass puts each entry it folds in what the thread
// holds, where the next scan reads it, and writes the files of those entries once, when the pass
// ends or is ended. A file that cannot be written waits for the next save (`unsaved`), and a folder
// that cannot be made leaves the thread with the entries in its memory.
//
// Two servers over one folder (the development server and the app) each hold their own. Before an
// entry is written, its file is read again when the other server wrote it since, and the read of
// the later last write stands, so neither drops the other's. A read is longer than a later one, or
// than the transcript itself, only when the file was cut or put back since, and says lines that
// are no longer there, so it never stands. Each save also looks at the stamp of every entry's file:
// an entry the other wrote since is compared the same way, though this thread read nothing further,
// so its longer read of a transcript that was cut since is written over.
//
// The version is the digest of the code that reads a transcript (`readerDigest`), so a change to it
// is never served from what an older reader cached, with no number raised by hand. It is read from
// the source files of the checkout the code runs from (data/places/engine-dir.ts), which every way
// of running the server has: the development server, the desktop app's unbuilt src/server.ts and
// the adapter-node build. An entry of another version is not used, is left where it is, since the
// server whose version it is reads it, and is written over once this thread has read its
// transcript. An entry of this version that does not parse, that has a field of the wrong type or
// that is not in its own file is damaged: it is removed alone, and its transcript is read from
// zero.
//
// An entry is kept for every transcript on disk, read by the last scan or not, and only the entry
// of a file that is gone is removed: one the disk says is not there, and not one that could not be
// looked at, as in a folder that may not be entered.
//
// A file of its own says how far back the scans read (`Reach`): the oldest last write read of each
// kind, Claude and Codex apart, and whether the archived sessions are read whatever their age. It
// has no version, so no session read once leaves the list as it ages, across a restart and a change
// of the reader too. Every save compares it and joins in what another server wrote. With no such
// file, or a field in it that is not what it should be, the scans read as far back as the window
// alone. No transcript can give the reach back, so its write alone is flushed to the disk; an
// entry's is not, since a transcript whose entry a power cut damaged is read again.

import { createHash } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';
import { z } from 'zod';
import type { SessionFile, SessionTool } from '../../../data/model/index.ts';
import { engineDir } from '../../../data/places/engine-dir.ts';
import { readAs, readOr, unchanged } from '../../../data/shapes/shapes.ts';
import { exists } from '../../core/git/run.ts';
import { writeJsonAtomic, writeJsonUnflushed } from '../../core/json.ts';
import type { TranscriptFile } from '../../transcripts/stores.ts';
import { accShape, newAcc, sessionFileShape, type Acc } from '../record.ts';
import {
    entryFile,
    entryFiles,
    entryName,
    reachFile,
    readCacheFile,
    removeFile,
    removeRead,
    stampOf,
    takesWrites
} from './folder.ts';

/**
 * The modules whose code folds a transcript into a session record, where the digest starts, and
 * the folders whose modules they import are hashed with them: the sessions folder and the
 * transcript readers it calls.
 */
const READER_FILES = [
    'src/lib/server/sessions/fold.ts',
    'src/lib/server/sessions/stores/turns.ts',
    'src/lib/server/sessions/stores/transcripts.ts',
    'src/lib/server/sessions/cache/cache.ts'
];
const READER_FOLDERS = ['src/lib/server/sessions', 'src/lib/server/transcripts'];

/** The name a module is imported by, in an `import` or an `export` of this tree's formatting. */
const IMPORTED = /\bfrom\s+'([^']+)'/g;

/**
 * The digest of the reader under the checkout `root`: the modules READER_FILES names and every
 * module of READER_FOLDERS they import, directly or not, each hashed whole with its path, in the
 * order of the paths. A scan reads it once, for the cache it loads and the cache it writes, unless
 * its caller gives it.
 */
export function readerDigest(root: string = engineDir()): string {
    const folders = READER_FOLDERS.map((folder) => join(root, folder) + sep);
    const found = new Set<string>();
    const next = READER_FILES.map((file) => join(root, file));
    for (let file = next.pop(); file !== undefined; file = next.pop()) {
        if (found.has(file)) continue;
        found.add(file);
        for (const [, name = ''] of readFileSync(file, 'utf8').matchAll(IMPORTED)) {
            const target = resolve(dirname(file), name);
            if (name.startsWith('.') && folders.some((folder) => target.startsWith(folder))) {
                next.push(target);
            }
        }
    }
    const hash = createHash('sha256');
    for (const file of [...found].sort()) {
        hash.update(`${relative(root, file)}\0${readFileSync(file, 'utf8')}\0`);
    }
    return hash.digest('hex').slice(0, 16);
}

/**
 * One transcript on disk: its path, and the three facts that say whether a cache entry still fits.
 */
export type Found = TranscriptFile;

/** What a stored entry holds: the file's identity, how far the fold read, and its accumulator. */
export type CacheEntry = {
    path: string;
    size: number;
    mtime: number;
    inode: number;
    offset: number;
    acc: Partial<Acc>;
};

/** A session's entry, its numbers finite. */
const cacheEntryShape = unchanged(
    z.object({
        path: z.string(),
        size: z.number(),
        mtime: z.number(),
        inode: z.number(),
        offset: z.number(),
        acc: accShape
    }) satisfies z.ZodType<CacheEntry>
);

/** A subagent transcript's latest record's stamp, and the size and last write it was read at. */
type StampRead = { size: number; mtime: number; at: number | null };

/** A file a subagent's edit tools wrote, and the repository that held it at its first write. */
export type Edited = {
    file: SessionFile;
    /** The nearest folder above the file's real path with a `.git`, empty for none. */
    repository: string;
};

/**
 * What a subagent's transcript says its agent spent and edited, as far as it was read (`offset`),
 * with the file's inode and last write at that read.
 */
export type UsageRead = {
    inode: number;
    mtime: number;
    offset: number;
    model: string | null;
    tokens: number;
    cost: number;
    priced: boolean;
    /** The message ids last counted, so a message written on several lines counts once. */
    counted: string[];
    /** The files edited so far, the least recently written first. */
    files: Edited[];
};

/** What the scans read of one subagent's own transcript, each part when it was read. */
type AgentEntry = { path: string; stamp?: StampRead; usage?: UsageRead };

/** A subagent's entry, its numbers finite. */
const agentEntryShape = z.object({
    path: z.string(),
    stamp: z.object({ size: z.number(), mtime: z.number(), at: z.number().nullable() }).optional(),
    usage: z
        .object({
            inode: z.number(),
            mtime: z.number(),
            offset: z.number(),
            model: z.string().nullable(),
            tokens: z.number(),
            cost: z.number(),
            priced: z.boolean(),
            counted: z.array(z.string()),
            files: z.array(z.object({ file: sessionFileShape, repository: z.string() }))
        })
        .optional()
}) satisfies z.ZodType<AgentEntry>;

/** One entry of either kind: a session's transcript, or a subagent's. */
type Entry = { kind: 'session'; entry: CacheEntry } | { kind: 'subagent'; entry: AgentEntry };

const entryShape = z.discriminatedUnion('kind', [
    z.object({ kind: z.literal('session'), entry: cacheEntryShape }),
    z.object({ kind: z.literal('subagent'), entry: agentEntryShape })
]) satisfies z.ZodType<Entry>;

/** The version an entry's file was written under, read before anything else of the file. */
const versionShape = z.object({ version: z.string() });

/** The transcript of an entry of another version, all this reader takes of it. */
const pathShape = z.object({ entry: z.object({ path: z.string() }) });

/**
 * How far back the scans read: for each kind the oldest last write, in milliseconds, from which
 * every file is read whatever the window and the cap (null reads the window alone), and whether the
 * file of every archived session is read whatever its age.
 */
export type Reach = { claude: number | null; codex: number | null; archived: boolean };

/** The reach of a scan that reads the window alone. */
export const NO_REACH: Reach = { claude: null, codex: null, archived: false };

/** A reach as its file holds it, each field that is not what it should be read as none. */
const reachShape = z.object({
    claude: z.number().nullable().catch(null),
    codex: z.number().nullable().catch(null),
    archived: z.boolean().catch(false)
}) satisfies z.ZodType<Reach>;

/** The earlier of two last writes, either of which may be none. */
function earlier(one: number | null, other: number | null): number | null {
    if (one === null) return other;
    if (other === null) return one;
    return Math.min(one, other);
}

/** A reach that reads everything either of two reaches reads. */
export function joinReach(one: Reach, other: Reach): Reach {
    return {
        claude: earlier(one.claude, other.claude),
        codex: earlier(one.codex, other.codex),
        archived: one.archived || other.archived
    };
}

/** Whether two reaches read the same files. */
function sameReach(one: Reach, other: Reach): boolean {
    return (
        one.claude === other.claude && one.codex === other.codex && one.archived === other.archived
    );
}

/**
 * The cache in the folder at `path` as a scan thread holds it, under the reader `version`: every
 * session's entry and every subagent's by its transcript's path, and how far back the scans read.
 */
export type HeldCache = {
    path: string;
    version: string;
    entries: Map<string, CacheEntry>;
    agents: Map<string, AgentEntry>;
    reach: Reach;
    /**
     * The transcripts whose entry's file this thread read or wrote, another version's among them,
     * each with the file's stamp at that time: a file with another stamp was written by another
     * server since.
     */
    files: Map<string, string>;
    /** What the reach's file held when this thread last read or wrote it, and its stamp then. */
    reachOnDisk: { stamp: string | null; reach: Reach };
    /** The transcripts whose entry reads further than its file, which the next save writes. */
    unsaved: Set<string>;
    /** The transcripts whose entry the background pass folded, written when the pass stops. */
    folded: Set<string>;
};

/** The subagent transcripts' entries one owner keeps, by path. */
export type AgentEntries = {
    get: (path: string) => AgentEntry | undefined;
    put: (entry: AgentEntry) => void;
    /** Let go of the entry of a transcript that is gone. */
    drop: (path: string) => void;
};

/**
 * Drop the entry of a transcript that could not be looked at or opened when it is gone; one that is
 * there keeps it, since what was read of it before still holds.
 */
export function dropWhenGone(kept: AgentEntries, path: string): void {
    if (!exists(path)) kept.drop(path);
}

/** The entries of a single read, held in memory and let go with it. */
export function agentsInMemory(): AgentEntries {
    const kept = new Map<string, AgentEntry>();
    return {
        get: (path) => kept.get(path),
        put: (entry) => kept.set(entry.path, entry),
        drop: (path) => kept.delete(path)
    };
}

/**
 * The entries a scan thread keeps in the cache it holds, each written at the next save. One that is
 * dropped leaves the memory, and its file is removed at the next save, as `dropGone` says.
 */
export function agentsHeld(held: HeldCache): AgentEntries {
    return {
        get: (path) => held.agents.get(path),
        put: (entry) => {
            held.agents.set(entry.path, entry);
            held.unsaved.add(entry.path);
        },
        drop: (path) => {
            held.agents.delete(path);
            held.unsaved.delete(path);
        }
    };
}

/**
 * What one read of an entry's file found: an entry of this reader's version, a file of another
 * version with the transcript it is for (null when it does not say it by its name), a damaged file,
 * no file, or one that could not be read.
 */
type EntryRead =
    | { state: 'entry'; says: Entry; stamp: string }
    | { state: 'other'; path: string | null; stamp: string }
    | { state: 'damaged'; stamp: string }
    | { state: 'absent' }
    | { state: 'unreadable' };

/**
 * Read the entry's file `file` for the reader `version`. The version is read first, since what an
 * entry of another version holds is that version's to say.
 */
function readEntry(file: string, version: string): EntryRead {
    const read = readCacheFile(file);
    if (read.state === 'absent' || read.state === 'unreadable') return read;
    const { stamp } = read;
    if (read.state === 'broken') return { state: 'damaged', stamp };
    const own = (path: string): boolean => entryName(path) === basename(file);
    if (readAs(versionShape, read.value)?.version !== version) {
        const path = readAs(pathShape, read.value)?.entry.path;
        return { state: 'other', path: path !== undefined && own(path) ? path : null, stamp };
    }
    const says = readAs(entryShape, read.value);
    if (says === null || !own(says.entry.path)) return { state: 'damaged', stamp };
    return { state: 'entry', says, stamp };
}

/**
 * Read the cache's folder at `path` once, for a thread that holds it from then on. An entry of
 * another version is passed over, one that is damaged is passed over and its file removed, and a
 * file that could not be read is passed over and left, since what it holds is not known.
 */
export function holdCache(path: string, version: string): HeldCache {
    const held: HeldCache = {
        path,
        version,
        entries: new Map(),
        agents: new Map(),
        reach: NO_REACH,
        files: new Map(),
        reachOnDisk: { stamp: null, reach: NO_REACH },
        unsaved: new Set(),
        folded: new Set()
    };
    for (const file of entryFiles(path)) {
        const read = readEntry(file, version);
        if (read.state === 'damaged') removeRead(file, read.stamp);
        if (read.state === 'other' && read.path !== null) held.files.set(read.path, read.stamp);
        if (read.state !== 'entry') continue;
        const { kind, entry } = read.says;
        if (kind === 'session') held.entries.set(entry.path, entry);
        else held.agents.set(entry.path, entry);
        held.files.set(entry.path, read.stamp);
    }
    joinReachOnDisk(held);
    return held;
}

/** What `later` compares of a read: the file's inode, its last write and how far it was read. */
type Read = { inode: number; mtime: number; offset: number };

/**
 * The later of two reads of one path: the one of the later last write, and at one last write the
 * one that read further into the same file, `mine` on a tie or for two files. A longer read of an
 * earlier last write is of a file that was cut since, whose lines are no longer the ones it read; a
 * shorter read of the later one costs a second read of what was appended after it.
 */
function later<T extends Read>(theirs: T | undefined, mine: T): T {
    if (theirs === undefined) return mine;
    if (theirs.mtime !== mine.mtime) return mine.mtime > theirs.mtime ? mine : theirs;
    if (theirs.inode !== mine.inode) return mine;
    return mine.offset >= theirs.offset ? mine : theirs;
}

/**
 * Whether an entry says it read further than its transcript now is: the file was cut or put back
 * since, whatever its last write says, since a restore can keep an old one. False for a transcript
 * that cannot be looked at.
 */
function readPastEnd({ kind, entry }: Entry): boolean {
    const read =
        kind === 'session' ? Math.max(entry.size, entry.offset) : (entry.usage?.offset ?? 0);
    try {
        return read > statSync(entry.path).size;
    } catch {
        return false;
    }
}

/**
 * The later of two entries of one subagent transcript, part by part: the stamp of the later last
 * write, `mine` on a tie, and the usage `later` picks.
 */
function laterAgent(theirs: AgentEntry, mine: AgentEntry): AgentEntry {
    const stamp =
        theirs.stamp === undefined ||
        (mine.stamp !== undefined && mine.stamp.mtime >= theirs.stamp.mtime)
            ? mine.stamp
            : theirs.stamp;
    const usage = mine.usage === undefined ? theirs.usage : later(theirs.usage, mine.usage);
    return {
        path: mine.path,
        ...(stamp === undefined ? {} : { stamp }),
        ...(usage === undefined ? {} : { usage })
    };
}

/** Whether two entries describe the same read of the same file. */
function sameRead(one: CacheEntry | undefined, other: CacheEntry): boolean {
    return (
        one?.inode === other.inode &&
        one.size === other.size &&
        one.mtime === other.mtime &&
        one.offset === other.offset
    );
}

/** Whether two entries describe the same reads of one subagent transcript. */
function sameAgentRead(one: AgentEntry, other: AgentEntry): boolean {
    return (
        one.stamp?.size === other.stamp?.size &&
        one.stamp?.mtime === other.stamp?.mtime &&
        one.usage?.inode === other.usage?.inode &&
        one.usage?.mtime === other.usage?.mtime &&
        one.usage?.offset === other.usage?.offset
    );
}

/**
 * Put the entry the background pass folded in the held cache, where the next scan reads it; the
 * pass writes its file once, when it stops (`saveFolded`). `from` is the entry the fold went on
 * from, or undefined for a fold from zero. When it is no longer the one held, a scan has read the
 * file meanwhile, and the later of the two reads stands. When it is the one held, the fold takes
 * its place whatever their offsets, since a file that shrank is read again to a smaller one.
 */
export function holdFolded(held: HeldCache, entry: CacheEntry, from?: CacheEntry): void {
    const mine = held.entries.get(entry.path);
    if (sameRead(mine, entry)) return;
    if (mine !== undefined && mine !== from && later(mine, entry) === mine) return;
    held.entries.set(entry.path, entry);
    held.folded.add(entry.path);
}

/**
 * Write the entries the background pass put in the held cache, each once, when the pass ends or is
 * ended; nothing when none waits, a scan that read each further having written it.
 */
export function saveFolded(held: HeldCache): void {
    if (held.folded.size === 0) return;
    for (const path of held.folded) held.unsaved.add(path);
    held.folded.clear();
    save(held);
}

/**
 * Hold what a scan folded (`fresh`) and the scan's `reach`, and write the file of each entry that
 * reads further than its file holds, of each subagent's entry read since the last save, and of the
 * reach when it changed. When nothing changed, nothing is written. The entries the background pass
 * folded are left to the pass's end, but one the scan itself read further. A cache that cannot be
 * written is not an error: the thread holds it all the same, and tries again at its next save.
 */
export function saveCache(
    held: HeldCache,
    fresh: Record<string, CacheEntry>,
    scanned: Reach
): void {
    for (const entry of Object.values(fresh)) {
        if (sameRead(held.entries.get(entry.path), entry)) continue;
        held.entries.set(entry.path, entry);
        held.folded.delete(entry.path);
        held.unsaved.add(entry.path);
    }
    held.reach = joinReach(held.reach, scanned);
    save(held);
}

/**
 * Remove the files of the transcripts that are gone, join in the reach another server wrote, and
 * write the reach when its file holds another one and the entries that wait (`unsaved`).
 */
function save(held: HeldCache): void {
    dropGone(held);
    takeWritten(held);
    const known = joinReachOnDisk(held);
    const moved = known && !sameReach(held.reach, held.reachOnDisk.reach);
    if (!moved && held.unsaved.size === 0) return;
    if (!takesWrites(held.path)) return;
    // The reach first: with it written and an entry not, a restart reads that transcript again,
    // and the other way round it would not list it.
    if (moved) writeReach(held);
    for (const path of held.unsaved) writeEntry(held, path);
}

/** Let go of every transcript that is gone from the disk, and remove its entry's file. */
function dropGone(held: HeldCache): void {
    const paths = [held.entries, held.agents, held.files].flatMap((map) => [...map.keys()]);
    for (const path of new Set(paths)) {
        if (exists(path)) continue;
        held.entries.delete(path);
        held.agents.delete(path);
        held.unsaved.delete(path);
        held.folded.delete(path);
        if (held.files.has(path) && removeFile(entryFile(held.path, path))) held.files.delete(path);
    }
}

/**
 * Have the save compare each held entry whose file another server wrote since this thread read or
 * wrote it (`writeEntry`). One the background pass folded waits for the pass's end, a file of
 * another version is that version's to write and one that is gone stays gone.
 */
function takeWritten(held: HeldCache): void {
    for (const [path, known] of held.files) {
        if (held.unsaved.has(path) || held.folded.has(path)) continue;
        const file = entryFile(held.path, path);
        const stamp = stampOf(file);
        if (stamp === null || stamp === known) continue;
        const read = readEntry(file, held.version);
        if (read.state === 'unreadable') continue;
        if (read.state === 'other' || entryHeld(held, path) === undefined) {
            held.files.set(path, read.state === 'absent' ? known : read.stamp);
        } else {
            held.unsaved.add(path);
        }
    }
}

/**
 * Read the reach's file when its stamp is not the one this thread knows, and join what it holds in
 * the thread's; false when the file is there and could not be read, so it is not written over.
 */
function joinReachOnDisk(held: HeldCache): boolean {
    const file = reachFile(held.path);
    if (stampOf(file) === held.reachOnDisk.stamp) return true;
    const read = readCacheFile(file);
    if (read.state === 'unreadable') return false;
    const reach = read.state === 'json' ? readOr(reachShape, read.value, NO_REACH) : NO_REACH;
    held.reachOnDisk = { stamp: read.state === 'absent' ? null : read.stamp, reach };
    held.reach = joinReach(held.reach, reach);
    return true;
}

/**
 * Write the reach's file, flushed to the disk; one that cannot be written is tried again at the
 * next save.
 */
function writeReach(held: HeldCache): void {
    const file = reachFile(held.path);
    try {
        writeJsonAtomic(file, held.reach);
        held.reachOnDisk = { stamp: stampOf(file), reach: held.reach };
    } catch {
        // A cache is an optimisation; a scan that cannot write one still returns its records.
    }
}

/**
 * Write the file of the entry of the transcript at `path`. When another server wrote the file since
 * this thread read or wrote it, it is read, and the later of the two reads is held and written, or
 * held alone when it is the file's. A file of another version, a damaged one, or one that says it
 * read further than the transcript now is, is written over; a file that is there and cannot be read
 * is not, and it waits for the next save as one that cannot be written does.
 */
function writeEntry(held: HeldCache, path: string): void {
    const file = entryFile(held.path, path);
    const stamp = stampOf(file);
    if (stamp !== null && stamp !== held.files.get(path)) {
        const theirs = readEntry(file, held.version);
        if (theirs.state === 'unreadable') return;
        const joins = theirs.state === 'entry' && !readPastEnd(theirs.says);
        if (joins && joinTheirs(held, theirs.says)) {
            held.files.set(path, theirs.stamp);
            held.unsaved.delete(path);
            return;
        }
    }
    const says = entryHeld(held, path);
    try {
        writeJsonUnflushed(file, { version: held.version, ...says });
        held.files.set(path, stampOf(file) ?? '');
        held.unsaved.delete(path);
    } catch {
        // The entry stays in `unsaved`, and the others are written all the same.
    }
}

/** The entry held for the transcript at `path`, with its kind; undefined when none is held. */
function entryHeld(held: HeldCache, path: string): Entry | undefined {
    const entry = held.entries.get(path);
    if (entry !== undefined) return { kind: 'session', entry };
    const agent = held.agents.get(path);
    return agent === undefined ? undefined : { kind: 'subagent', entry: agent };
}

/**
 * Hold the later of an entry another server wrote and the one held for the same transcript; true
 * when that is the read the file holds, so there is nothing to write.
 */
function joinTheirs(held: HeldCache, { kind, entry: theirs }: Entry): boolean {
    if (kind === 'session') {
        const mine = held.entries.get(theirs.path);
        const kept = mine === undefined ? theirs : later(theirs, mine);
        held.entries.set(theirs.path, kept);
        return sameRead(theirs, kept);
    }
    const mine = held.agents.get(theirs.path);
    const kept = mine === undefined ? theirs : laterAgent(theirs, mine);
    held.agents.set(theirs.path, kept);
    return sameAgentRead(theirs, kept);
}

/**
 * A cache entry survives an append. A file that shrank or was replaced is read from zero. The
 * entry's size and offset are byte counts, read as whole numbers.
 */
export function usable(cached: CacheEntry | undefined, found: Found): boolean {
    return cached?.inode === found.ino && found.size >= Math.trunc(cached.size);
}

/** Whether a cache entry describes the whole file: the file is the one it was, no longer. */
export function covers(cached: CacheEntry | undefined, found: Found): boolean {
    return usable(cached, found) && found.size === Math.trunc(cached?.size ?? -1);
}

/**
 * Rebuild an accumulator from a cache entry, filling in whatever an older entry lacks. Identity
 * comes from the file being read now, never from the entry, so a cache keyed by a path that was
 * replaced cannot rename the session.
 */
export function rehydrate(
    cached: CacheEntry,
    id: string,
    path: string,
    slug: string,
    tool: SessionTool
): Acc {
    const acc = newAcc(id, path, slug, tool);
    const stored = cached.acc;
    for (const key of Object.keys(acc) as (keyof Acc)[]) {
        if (key === 'id' || key === 'path' || key === 'slug' || key === 'tool') continue;
        if (key in stored) (acc as Record<string, unknown>)[key] = stored[key];
    }
    return acc;
}
