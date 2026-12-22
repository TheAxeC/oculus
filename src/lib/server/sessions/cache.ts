// Layer 2, server. The byte-offset cache that makes a rescan cost only what was appended.
//
// One entry per transcript path, holding the file's identity (inode, size, mtime), how far into it
// the fold has already read, and the accumulator at that point. An entry is reused when the inode
// still matches and the file has not shrunk; a shrunk or replaced file is read from zero, and a
// cache that does not parse, or that was written by another version of the code that reads a
// transcript, is thrown away whole, and an entry with a field of the wrong type is dropped alone,
// so its transcript is read from zero. Both stores live in the one file, keyed by path. An entry is
// kept for every transcript on disk, read by the last scan or not, and only the entry of a file
// that is gone is dropped.
//
// The file also holds what the scans read of each subagent's own transcript (`AgentEntry`): the
// stamp of its latest record, with the size and last write it was read at, and what its agent
// spent and edited, with how far it was read, so a new thread reads no subagent transcript that
// did not change, and one that grew only from where the last read stopped. Its entries go with the
// version, are joined like the transcripts' and are dropped only when their file is gone.
//
// A scan thread holds the file in its own memory between scans (`HeldCache`): it parses the file
// once, at its first scan, and a scan writes it only when an entry it read or the reach changed, so
// a scan costs no read of a cache file that holds the fold of every session the thread has read.
// The background pass puts each entry it folds in what the thread holds, where the next scan reads
// it, and writes the file once, when the pass ends or is ended. Two servers over one file (the
// development server and the app) each hold it; a save that finds the file written by the other
// since reads it again and joins what the other wrote, so neither drops the other's entries or
// reach.
//
// The file also holds how far back the scans read (`Reach`): the oldest last write read of each
// kind, Claude and Codex apart, and whether the archived sessions are read whatever their age. It
// is kept whatever the reader's version, so no session read once leaves the list as it ages, across
// a restart and a change of the reader too. A file without it, or with a field that is not a
// number, reads as far back as the window alone.
//
// The version is the digest of that code (`readerDigest`), so a change to it is never served from
// what an older reader cached, with no number raised by hand. It is read from the source files of
// the checkout the code runs from (data/places/engine-dir.ts), which every way of running the
// server has: the development server, the desktop app's unbuilt src/server.ts and the adapter-node
// build.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import type { SessionFile, SessionTool } from '../../data/model/index.ts';
import type { TranscriptFile } from '../transcripts/stores.ts';
import { z } from 'zod';
import { isMap, readJson, writeJsonAtomic } from '../core/json.ts';
import { mapShape, readAs, readOr, unchanged } from '../../data/shapes/shapes.ts';
import { engineDir } from '../../data/places/engine-dir.ts';
import { accShape, newAcc, sessionFileShape, type Acc } from './record.ts';

/**
 * The modules whose code folds a transcript into a session record, where the digest starts, and
 * the folders whose modules they import are hashed with them: the sessions folder and the
 * transcript readers it calls.
 */
const READER_FILES = [
    'src/lib/server/sessions/fold.ts',
    'src/lib/server/sessions/stores/turns.ts',
    'src/lib/server/sessions/stores/transcripts.ts',
    'src/lib/server/sessions/cache.ts'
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

/**
 * An entry of the cache file, its numbers finite. An entry that fails is dropped, so its
 * transcript is folded from zero.
 */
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

/** A subagent's entry, its numbers finite. An entry that fails is dropped, so its file is read. */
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

/** The cache file of the reader `version`: its digest and maps of entries, answered itself. */
function cacheFileShape(version: string) {
    return z.object({
        version: z.literal(version),
        entries: mapShape,
        agents: mapShape.optional()
    });
}

/**
 * How far back the scans read: for each kind the oldest last write, in milliseconds, from which
 * every file is read whatever the window and the cap (null reads the window alone), and whether the
 * file of every archived session is read whatever its age.
 */
export type Reach = { claude: number | null; codex: number | null; archived: boolean };

/** The reach of a scan that reads the window alone. */
export const NO_REACH: Reach = { claude: null, codex: null, archived: false };

/** A reach as the cache file holds it, each field that is not what it should be read as none. */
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
 * What the cache file holds: the transcripts' entries and the subagent transcripts' entries by
 * path, and how far back the scans read.
 */
type CacheFile = {
    entries: Record<string, CacheEntry>;
    agents: Record<string, AgentEntry>;
    reach: Reach;
};

/**
 * The cache file at `path`: every entry, or none when the file is missing, corrupt or written by a
 * reader whose digest is not `version`, and its reach whatever the version, or none.
 */
function loadCache(path: string, version: string): CacheFile {
    const raw = readJson(path);
    const reach = readOr(reachShape, isMap(raw) ? raw.reach : undefined, NO_REACH);
    const file = readAs(cacheFileShape(version), raw);
    const entries: Record<string, CacheEntry> = {};
    for (const [key, value] of Object.entries(file?.entries ?? {})) {
        const entry = readAs(cacheEntryShape, value);
        if (entry !== null) entries[key] = entry;
    }
    const agents: Record<string, AgentEntry> = {};
    for (const [key, value] of Object.entries(file?.agents ?? {})) {
        const entry = readAs(agentEntryShape, value);
        if (entry !== null) agents[key] = entry;
    }
    return { entries, agents, reach };
}

/**
 * The cache file at `path` as a scan thread holds it, under the reader `version`: what the file
 * holds now, which each save that changed something replaces, the file's identity when the thread
 * last read or wrote it (`stamp`), by which a save finds that another server wrote it, whether a
 * subagent's entry was read since the last write (`agentsRead`), and whether the background pass
 * put an entry in it since the last write (`folded`).
 */
export type HeldCache = {
    path: string;
    version: string;
    file: CacheFile;
    stamp: string | null;
    agentsRead: boolean;
    folded: boolean;
};

/** The subagent transcripts' entries one owner keeps, by path. */
export type AgentEntries = {
    get: (path: string) => AgentEntry | undefined;
    put: (entry: AgentEntry) => void;
    drop: (path: string) => void;
};

/** The entries of a single read, held in memory and let go with it. */
export function agentsInMemory(): AgentEntries {
    const kept = new Map<string, AgentEntry>();
    return {
        get: (path) => kept.get(path),
        put: (entry) => kept.set(entry.path, entry),
        drop: (path) => kept.delete(path)
    };
}

/** The entries a scan thread keeps in the cache it holds, written with it at its next save. */
export function agentsHeld(held: HeldCache): AgentEntries {
    return {
        get: (path) => held.file.agents[path],
        put: (entry) => {
            held.file.agents[entry.path] = entry;
            held.agentsRead = true;
        },
        drop: (path) => {
            if (!(path in held.file.agents)) return;
            held.file.agents = Object.fromEntries(
                Object.entries(held.file.agents).filter(([key]) => key !== path)
            );
            held.agentsRead = true;
        }
    };
}

/** The identity of the file at `path`: its inode and last write, or null when there is none. */
function stampOf(path: string): string | null {
    try {
        const { ino, mtimeMs } = statSync(path);
        return `${String(ino)}:${String(mtimeMs)}`;
    } catch {
        return null;
    }
}

/** Read the cache file at `path` once, for a thread that holds it from then on. */
export function holdCache(path: string, version: string): HeldCache {
    const stamp = stampOf(path);
    const file = loadCache(path, version);
    return { path, version, file, stamp, agentsRead: false, folded: false };
}

/**
 * Put the entry the background pass folded in the held cache, where the next scan reads it; the
 * pass writes the file once, at its end (`saveFolded`).
 */
export function holdFolded(held: HeldCache, entry: CacheEntry): void {
    held.file.entries[entry.path] = entry;
    held.folded = true;
}

/**
 * Write the entries the background pass put in the held cache, once for the pass, when it ends or
 * is ended; nothing when none waits, a save since having written them.
 */
export function saveFolded(held: HeldCache): void {
    if (held.folded) save(held, {}, held.file.reach, true);
}

/** What `later` compares of a read: the file's inode, its last write and how far it was read. */
type Read = { inode: number; mtime: number; offset: number };

/**
 * The later of two reads of one path, `mine` on a tie: of a replaced file the one of the later
 * last write, and of one file the one that read further.
 */
function later<T extends Read>(theirs: T | undefined, mine: T): T {
    if (theirs === undefined) return mine;
    if (theirs.inode !== mine.inode) return mine.mtime >= theirs.mtime ? mine : theirs;
    return mine.offset >= theirs.offset ? mine : theirs;
}

/**
 * The later of two entries of one subagent transcript, part by part: the stamp of the later last
 * write, `mine` on a tie, and the usage `later` picks.
 */
function laterAgent(theirs: AgentEntry | undefined, mine: AgentEntry): AgentEntry {
    if (theirs === undefined) return mine;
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

/**
 * What another server wrote to the file (`theirs`) joined with what this thread holds: each path's
 * later entry, each subagent transcript's later parts, and a reach that reads what either reads.
 */
function joined(theirs: CacheFile, mine: CacheFile): CacheFile {
    const entries = { ...theirs.entries };
    for (const [path, entry] of Object.entries(mine.entries)) {
        entries[path] = later(entries[path], entry);
    }
    const agents = { ...theirs.agents };
    for (const [path, entry] of Object.entries(mine.agents)) {
        agents[path] = laterAgent(agents[path], entry);
    }
    return { entries, agents, reach: joinReach(theirs.reach, mine.reach) };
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

/**
 * Write the held cache back: what it holds, updated with what was folded (`fresh`), with the
 * entry of every transcript and subagent transcript on disk and none of a file that is gone, with
 * the scan's `reach`, and hold that. When another server wrote the file since this thread read or
 * wrote it, what it wrote is read and joined in first, so neither server's write drops the other's
 * entries or reach. When the result is what the file holds, nothing is written. A cache that
 * cannot be written is not an error: the thread holds it all the same, and the next thread pays
 * for a full read and reads the window alone. It is written under the reader's version. The
 * entries the background pass put in it are written with it, though they alone are no reason to
 * write: the pass writes them once, at its end.
 */
export function saveCache(
    held: HeldCache,
    fresh: Record<string, CacheEntry>,
    scanned: Reach
): void {
    save(held, fresh, scanned, false);
}

/** The save of `saveCache`, which writes for the background pass's entries when `pass` says. */
function save(
    held: HeldCache,
    fresh: Record<string, CacheEntry>,
    scanned: Reach,
    pass: boolean
): void {
    /** What the file holds now, which a save that changes nothing leaves as it is. */
    let previous = held.file;
    if (stampOf(held.path) !== held.stamp) {
        previous = loadCache(held.path, held.version);
        held.file = joined(previous, held.file);
        held.stamp = stampOf(held.path);
    }
    const reach = joinReach(scanned, held.file.reach);
    const merged: Record<string, CacheEntry> = { ...held.file.entries, ...fresh };
    const keep = Object.values(merged).filter((entry) => entry.path && existsSync(entry.path));
    const agents: Record<string, AgentEntry> = {};
    for (const entry of Object.values(held.file.agents)) {
        if (existsSync(entry.path)) agents[entry.path] = entry;
    }
    const agentsGone = Object.keys(agents).length !== Object.keys(held.file.agents).length;
    const before = previous.entries;
    if (
        !(pass && held.folded) &&
        !held.agentsRead &&
        !agentsGone &&
        sameReach(previous.reach, reach) &&
        keep.length === Object.keys(before).length &&
        keep.every((entry) => sameRead(before[entry.path], entry))
    ) {
        return;
    }
    const entries: Record<string, CacheEntry> = {};
    for (const entry of keep) entries[entry.path] = entry;
    held.file = { entries, agents, reach };
    held.agentsRead = false;
    held.folded = false;
    try {
        writeJsonAtomic(held.path, { version: held.version, entries, agents, reach });
        held.stamp = stampOf(held.path);
    } catch {
        // A cache is an optimisation; a scan that cannot write one still returns its records.
    }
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
