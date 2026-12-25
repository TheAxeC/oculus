// Layer 2, server. The `sessions` channel: scan the session stores at start, then rescan whenever
// one changes and publish what differs from what stands on the channel. It watches, for every
// account the `accounts` of the hubs' `.oculus/local.yml` files name, `<dir>/projects`
// (transcripts) and `<dir>/sessions` (the registry) of each Claude account and `<dir>/sessions`
// (the rollouts) of each Codex account, every folder once by its real path (sessions/folders.ts).
//
// A scan reads the stores in batches (sessions/stores/transcripts.ts `scanBatches`). The first is
// the transcripts written in the last WINDOW_DAYS days, at most MAX_SESSIONS of each kind. A page
// asks for more (`older`, POST /api/older-sessions) in one request: every file written since the
// start of the span its Last active choice shows, every archived session whatever its age, or the
// next batch of older ones, MAX_SESSIONS more of both kinds that are not archived, newest first,
// since the list shows an archived one under the Archived state alone. From the first answer
// on, every scan reads every file of each kind written at or after the oldest of that kind a scan
// read (`reach`), and the archived ones once a page asked for them, so a session a page was sent
// never leaves the list as it ages. The scan thread keeps the reach in the cache and reads it from
// there, so the first scan after a restart reads as far back as the last one before it. Each
// payload says the last write of the newest file left unread that is not archived (`older`) and
// whether every archived session is read (`archivedRead`), which is what the page's Show older row
// and its Last active and Archived choices read.
//
// Every scan runs in a worker thread held here (machine/threads/held.ts), at most one at a time and
// one waiting, so the server's thread reads no store, runs no `ps` and reads no cache entry. The
// hooks and the terminals are put on its answer here, so a hook that arrives while a scan runs is
// on the record it publishes. A scan that fails is written to stderr and the previous payload
// stands.
//
// One debounce over every handle, lodash's `debounce` with a quiet (DEBOUNCE) and a maximum wait
// (MAX_WAIT). A transcript is appended to as a session works, so a change there is an ordinary
// .jsonl write, and a working session writes more often than the quiet, which every write restarts;
// the maximum wait is what still publishes a terminal started, renamed or ended, and the session's
// own records, while it works. A registry file appears when a session starts, changes when it goes
// from busy to idle, and vanishes when it ends; a rollout appends under YYYY/MM/DD, and a new day
// makes a new folder, which the recursive watch on the store's root sees. One more is a file no
// session writes: the overrides file, which is api/write's, and without it a dismissal or a pin
// made on one page would not reach another until a transcript happened to change. And each Claude
// account's own file is watched, whose account id says which account a transcript names, so another
// account signed in to a folder reaches the page as it is written. A rescan reads each file from
// the offset its entry in the byte-offset cache of sessions/cache/cache.ts remembers, so it costs
// the appended bytes rather than the whole store; the worker holds that cache in its own memory
// between scans, reading its folder once and writing the file of each transcript it read further,
// and keeps in it the latest record stamp of each subagent's transcript (sessions/stores/stamps.ts)
// and what it says its agent spent, so such a file is read again only when its size or time moved,
// by a new worker too. The scan a page's ask runs reads every file the ask names before it answers,
// so the rows come with the answer. A file of the window or of an ask whose part not yet folded is
// longer than one read is answered from its cache entry, or from its first piece, and from its last
// piece. A file reached only by how far back the scans stand, as after a restart, is answered from
// its cache entry or not yet. The worker's background pass folds each of those whole after the
// scan's answer, the window's files first, newest first, then the rest
// (sessions/stores/transcripts.ts, `createFolds`), and writes their entries' files when it ends.
// While the pass reads, each liveness re-check publishes what it read since the last answer, so the
// row of such a file reaches the page within one re-check of its read, and the writes in the
// cache's folder at the pass's end bring a rescan.
//
// The 15 s liveness re-check covers the changes to the payload no file event announces. A process
// can die without its registry file changing, and a Codex rollout is live only while a codex
// process runs and the file is fresh (sessions/stores/codex.ts, codexLive), so a session goes from
// live to ended with nothing written anywhere. The re-check therefore rescans on a timer and
// publishes only when the set of live ids or one of their states changed, or while the background
// pass reads, so a quiet machine sees no traffic on the channel.
//
// The slow clock beside it is a full rescan every few minutes whatever the events said. A write
// that lands while a watch is being opened is announced to nobody, and a re-check that sees the
// same live ids in the same states publishes nothing for it, so without the clock those bytes wait
// for the next write.
//
// A name given in Oculus waits until Claude has it (sessions/names/session-names.ts). Each scan's
// answer is where a wait ends, and where a session that has ended with its old name standing last
// is given the waiting name in its transcript. That happens on this thread, which also answers the
// writes and the hooks, so a rename and the end of a wait are never at the files together. The
// answer carries what the scan read of each transcript's given name, which is kept until the next
// one (sessions/names/transcript-name.ts `ScannedNames`), so this thread reads of them only what
// was added since.

import { mkdirSync, statSync, watch } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import type { FSWatcher } from 'node:fs';
import { debounce as debounced } from 'lodash-es';
import type {
    OlderAsk,
    SessionRecord,
    SessionsPayload,
    Terminal
} from '../../../data/model/index.ts';
import { NO_REACH, joinReach, type Reach } from '../../sessions/cache/cache.ts';
import type { Hub } from '../../core/channels.ts';
import { ownFolder } from '../../machine/lsp/servers.ts';
import { HeldWorker } from '../../machine/threads/held.ts';
import { distinctFolders, type SessionAccount } from '../../sessions/folders.ts';
import { defaultOverridesPath } from '../../sessions/names/overrides.ts';
import { NameWaits } from '../../sessions/names/session-names.ts';
import { ScannedNames } from '../../sessions/names/transcript-name.ts';
import type { ProjectFolder } from '../../sessions/group.ts';
import {
    samePayload,
    Scanned,
    sessionsDifference,
    type ScanAnswer,
    type ScanAsk
} from '../../sessions/stores/changes.ts';
import { HookStore } from '../../sessions/stores/hooks.ts';
import { defaultCachePath } from '../../sessions/stores/transcripts.ts';
import { claudeAccountFile } from '../../transcripts/account-file.ts';
import type { Watcher } from './portfolio/portfolio.ts';

/** Milliseconds of quiet after the last file event before one rescan runs. */
export const DEBOUNCE = 500;
/**
 * Milliseconds the first event of a burst waits at most for its rescan, however often events keep
 * coming. A session that is working appends to its transcript many times a second and each append
 * restarts the quiet, so without a maximum wait neither a terminal started, renamed or ended nor
 * the session's own records would be published for as long as it works. Twice the quiet keeps a
 * burst that ends within one quiet to one rescan, and writes that never stop cost about one rescan
 * a second.
 */
export const MAX_WAIT = 2 * DEBOUNCE;
/** Milliseconds between two liveness re-checks. */
export const LIVENESS = 15000;
/**
 * Milliseconds between two full rescans that run whether or not a file event came. fs.watch can
 * miss a write that lands in the moment a watch is being opened, and a store whose only change was
 * that write would then stay unread until the next one: the liveness re-check publishes nothing for
 * it, since a session that was already live with the same state has the same signature. Five
 * minutes is slow enough to cost nothing on a quiet machine and short enough that a missed event is
 * not what a page shows for the rest of the day.
 */
export const RESCAN = 300000;
/**
 * The first batch: the transcripts written in the last WINDOW_DAYS days, at most MAX_SESSIONS of
 * each kind. Older ones are read when a page asks (`older`), the next batch MAX_SESSIONS at a time.
 */
export const WINDOW_DAYS = 2;
export const MAX_SESSIONS = 40;

/**
 * What the watcher needs of server/machine/pty/channel.ts's Terminals: the list, null until tmux
 * has answered once, and when it changed.
 */
export type TerminalSource = {
    list(): Terminal[] | null;
    onChange: (listener: () => void) => () => void;
};

export type SessionsWatchOptions = {
    /**
     * The Claude Code transcript folders, `<dir>/projects` of every Claude account
     * (sessions/folders.ts's sessionFolders); none read when absent.
     */
    stores?: string[];
    /** The Codex CLI rollout folders, `<dir>/sessions` of every Codex account. */
    codexStores?: string[];
    /** Claude Code's session registries, `<dir>/sessions` of every Claude account. */
    registries?: string[];
    /**
     * The accounts whose folders those are, by whose labels the sessions are named; the account
     * file of each Claude account is watched. No session names an account when absent.
     */
    accounts?: SessionAccount[];
    /** The folder of the byte-offset cache; `defaultCachePath()` when absent. */
    cache?: string;
    /** The per-session overrides file; `defaultOverridesPath()` when absent. */
    overrides?: string;
    /**
     * The folders a workspace is looked for under, the machine's `sessions_roots`; none when it is
     * absent.
     */
    roots?: readonly string[];
    /**
     * Every project folder with its title, read again at every rescan. It is a function rather than
     * a list so the watcher follows the portfolio's latest snapshot without importing the portfolio
     * watcher: the two meet on the hub, not on each other.
     */
    projectFolders?: () => ProjectFolder[];
    windowDays?: number;
    maxSessions?: number;
    debounce?: number;
    /** Milliseconds between liveness re-checks; 0 turns the re-check off. */
    liveness?: number;
    /** Milliseconds between full rescans that no event asked for; 0 turns the clock off. */
    rescanEvery?: number;
    /**
     * The tmux terminals. The list is read here at every rescan and the watcher republishes
     * whenever the source says it moved, so a terminal started anywhere appears on the page without
     * the page asking. When this option is absent (a process with no terminals), and while the
     * source has read no list yet, the payload carries no `terminals` field at all.
     */
    terminals?: TerminalSource;
    /** The request hook store owned by ServerContext. */
    hooks?: HookStore;
    /** Where each answer's reads of the given names are kept, owned by ServerContext. */
    names?: ScannedNames;
};

export type SessionsWatcher = Watcher & {
    /** Subscribe to the rescans of this watcher that published a change. */
    onChange: (listener: () => void) => () => void;
    /**
     * Read what a page asks for besides what is read, every session written since a moment, every
     * archived session, or with neither the next batch of older ones, and publish it; settles once
     * the scan that reads it has ended, its payload published.
     */
    older: (ask: OlderAsk) => Promise<void>;
};

/**
 * Why a scan was asked for: a file event or the start (`rescan`), the slow clock, the liveness
 * re-check, or a page asking for more than is read (`older`).
 */
type ScanKind = 'rescan' | 'clock' | 'recheck' | 'older';

/** The kinds from the weakest rule to the strongest, which a scan asked for by several runs by. */
const KINDS: ScanKind[] = ['recheck', 'clock', 'rescan', 'older'];

/** What the liveness re-check compares: every live session's id and the state it is in. */
export function liveSignature(records: SessionRecord[]): string {
    const parts: string[] = [];
    for (const record of records) {
        if (!record.live) continue;
        parts.push(`${record.id}:${record.state}:${record.liveStatus ?? ''}`);
    }
    return parts.sort().join('|');
}

function reason(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
}

/**
 * Watch every account's session stores and registry, and publish on the `sessions` channel, whose
 * messages it has the hub send as what changed. The first publish comes when the first scan has
 * answered. A store that cannot be watched (it does not exist on this machine, say) is said once on
 * stderr and the others are watched anyway.
 */
export function watchSessions(hub: Hub, options: SessionsWatchOptions = {}): SessionsWatcher {
    const debounce = options.debounce ?? DEBOUNCE;
    const liveness = options.liveness ?? LIVENESS;
    const rescanEvery = options.rescanEvery ?? RESCAN;
    const handles: FSWatcher[] = [];
    const changeListeners = new Set<() => void>();
    let ticker: ReturnType<typeof setInterval> | null = null;
    let clock: ReturnType<typeof setInterval> | null = null;
    const hooks = options.hooks ?? new HookStore();
    let signature: string | null = null;
    /** Whether the last answer said the worker's background pass has a file still to fold. */
    let folding = false;
    /**
     * How far back the scans read (sessions/cache/cache.ts `Reach`), widened by every answer and
     * every page's ask, so no session a page was sent leaves the list as it ages. The scan thread
     * joins it with the reach the cache keeps, so the first scan after a restart reads as far.
     */
    let reach: Reach = NO_REACH;
    /**
     * What the pages asked for since the last scan of an ask: the next one reads those files before
     * it answers, and no other scan does.
     */
    let asked: Reach = NO_REACH;
    /** Whether a page asked for the next batch of older sessions, which the next scan reads. */
    let batch = false;
    let closed = false;

    const standing = (): SessionsPayload | undefined =>
        hub.latest('sessions')?.payload as SessionsPayload | undefined;
    const scanned = new Scanned(standing());
    const names = options.names ?? new ScannedNames();
    const waits = new NameWaits({
        stores: options.stores ?? [],
        registries: options.registries ?? [],
        overrides: options.overrides,
        scanned: names
    });

    const maxSessions = options.maxSessions ?? MAX_SESSIONS;
    const request = (kind: ScanKind): ScanAsk => {
        const more = kind === 'older' && batch ? maxSessions || MAX_SESSIONS : 0;
        const now = kind === 'older' ? asked : NO_REACH;
        if (kind === 'older') {
            batch = false;
            asked = NO_REACH;
        }
        return {
            stores: options.stores,
            codexStores: options.codexStores,
            registries: options.registries,
            accounts: options.accounts,
            cachePath: options.cache,
            overridesPath: options.overrides,
            roots: [...(options.roots ?? [])],
            projectFolders: options.projectFolders?.() ?? [],
            windowDays: options.windowDays ?? WINDOW_DAYS,
            maxSessions,
            reach,
            asked: now,
            more
        };
    };

    /**
     * Publish what a scan found. A rescan, whatever asked for it, publishes what is not what stands
     * on the channel and tells the listeners; a re-check publishes when a session started, ended or
     * changed state and tells nobody. So a quiet machine sees no traffic. A re-check while the
     * background pass reads, or the first after it ended, publishes as a rescan does, so a record
     * the pass read since the last answer, which no event announces, reaches the page at the next
     * re-check. Every scan also ends the wait of each name Claude has taken since, and gives a
     * session that has ended the name that waits for it.
     */
    const answered = (answer: ScanAnswer, kind: ScanKind): void => {
        scanned.take(answer);
        reach = joinReach(reach, answer.reach);
        const before = standing();
        const terminals = options.terminals === undefined ? null : options.terminals.list();
        const payload = scanned.payload(before, hooks, Date.now(), terminals);
        names.take(answer.names);
        waits.settle(payload.records, before?.records ?? []);
        const live = liveSignature(payload.records);
        const passRead = folding;
        folding = answer.folding;
        if (kind === 'recheck' && !passRead) {
            if (live === signature) return;
            signature = live;
            hub.publish('sessions', payload);
            return;
        }
        signature = live;
        if (before !== undefined && samePayload(before, payload)) return;
        hub.publish('sessions', payload);
        for (const listener of changeListeners) listener();
    };

    const scans = new HeldWorker<ScanKind, ScanAsk, ScanAnswer>({
        file: join(ownFolder(), 'src/lib/server/machine/threads/scan-worker.ts'),
        request,
        join: (waiting, next) => (KINDS.indexOf(next) > KINDS.indexOf(waiting) ? next : waiting),
        answered,
        failed: (why, kind) => {
            const what = kind === 'recheck' ? 'liveness re-check' : 'rescan';
            console.error(`sessions watch: ${what} failed: ${why}`);
        }
    });
    hub.difference('sessions', sessionsDifference);

    const queued = debounced(
        () => {
            void scans.ask('rescan');
        },
        debounce,
        { maxWait: MAX_WAIT }
    );

    const queue = (): void => {
        if (closed) return;
        queued();
    };

    const open = (dir: string | undefined): void => {
        if (dir === undefined || dir === '') return;
        try {
            handles.push(watch(dir, { recursive: true }, () => queue()));
        } catch (error) {
            console.error(`sessions watch: cannot watch ${dir}: ${reason(error)}`);
        }
    };

    /**
     * Single files, each watched through its own directory with what its change does: fs.watch on
     * a file that is replaced by a rename, which is how server/core/json.ts writes the overrides
     * file, stops seeing the new inode. One watch per directory, not recursive, firing only for the
     * names asked for.
     */
    const openFiles = (files: [string, () => void][]): void => {
        const names = new Map<string, Map<string, () => void>>();
        for (const [file, changed] of files) {
            const folder = dirname(file);
            const held = names.get(folder) ?? new Map<string, () => void>();
            held.set(basename(file), changed);
            names.set(folder, held);
        }
        for (const [folder, wanted] of names) {
            try {
                handles.push(
                    watch(folder, { recursive: false }, (_event, changed) => {
                        if (changed !== null) wanted.get(changed)?.();
                    })
                );
            } catch (error) {
                console.error(`sessions watch: cannot watch ${folder}: ${reason(error)}`);
            }
        }
    };

    const cache = options.cache ?? defaultCachePath();
    /**
     * The watch of the cache's folder, with which folder it was opened on: its inode and when it
     * was made, since a folder made again may be given the inode of the one removed.
     */
    let cacheWatch: { made: string; handle: FSWatcher } | null = null;

    /**
     * A write in the cache's folder brings a rescan only while the background pass has a file to
     * fold: a scan that read something writes there too, so a rescan on every write would make each
     * such scan cause the next one.
     */
    const cacheWritten = (): void => {
        if (folding) queue();
    };

    /**
     * Watch the cache's folder as it stands now. A watch follows the folder it was opened on, not
     * its path, so a folder removed and made again takes a new one. The scan thread makes the
     * folder and writes its files in one go, so the news of a new folder counts as a write in it.
     */
    const followCache = (): void => {
        let made: string | null = null;
        try {
            const stat = statSync(cache);
            if (stat.isDirectory()) made = `${String(stat.ino)}:${String(stat.birthtimeMs)}`;
        } catch {
            // No folder there, or one this process may not look at: nothing to watch.
        }
        if (closed || made === (cacheWatch?.made ?? null)) return;
        cacheWatch?.handle.close();
        cacheWatch = null;
        if (made === null) return;
        try {
            cacheWatch = { made, handle: watch(cache, { recursive: false }, cacheWritten) };
        } catch (error) {
            console.error(`sessions watch: cannot watch ${cache}: ${reason(error)}`);
        }
        cacheWritten();
    };

    void scans.ask('rescan');
    // A terminal starting, stopping or being renamed is a change to the payload and nothing under
    // the stores moved, so this handle is what carries it to every open page.
    const offTerminals = options.terminals?.onChange(() => queue()) ?? null;
    // Every account's folders, each once by its real path, so two accounts sharing a folder through
    // a symlink do not make one write announce itself twice.
    for (const folder of distinctFolders([
        ...(options.stores ?? []),
        ...(options.registries ?? []),
        ...(options.codexStores ?? [])
    ])) {
        open(folder);
    }
    // A dismissal or a pin is written by something other than a session, so nothing under the
    // stores changes and only this handle carries the write to every open page. Another account
    // that signs in to an account's folder is announced the same way, since Claude Code writes it
    // in that folder's account file. The cache's folder is made here when it is not there, so its
    // writes are seen from the first one on, and the watch of the folder above it says when it is
    // made again. The default paths are resolved at the call, so a process whose home directory
    // differs sees its own.
    try {
        mkdirSync(cache, { recursive: true });
    } catch {
        // The scans run without a cache on disk, whose folder could not be made.
    }
    const claude = (options.accounts ?? []).filter((account) => account.tool === 'claude');
    openFiles([
        ...claude.map((account): [string, () => void] => [claudeAccountFile(account.dir), queue]),
        [options.overrides ?? defaultOverridesPath(), queue],
        [cache, followCache]
    ]);
    followCache();
    if (liveness > 0) {
        ticker = setInterval(() => {
            void scans.ask('recheck');
        }, liveness);
        // The re-check must not be the reason a process stays up.
        if (typeof ticker === 'object' && typeof ticker.unref === 'function') ticker.unref();
    }
    if (rescanEvery > 0) {
        clock = setInterval(() => {
            void scans.ask('clock');
        }, rescanEvery);
        if (typeof clock === 'object' && typeof clock.unref === 'function') clock.unref();
    }

    return {
        onChange(listener: () => void): () => void {
            changeListeners.add(listener);
            return () => changeListeners.delete(listener);
        },
        older: (ask) => {
            const since = ask.since ?? null;
            const named = { claude: since, codex: since, archived: ask.archived === true };
            reach = joinReach(reach, named);
            asked = joinReach(asked, named);
            if (since === null && ask.archived !== true) batch = true;
            return scans.ask('older');
        },
        close(): void {
            closed = true;
            if (offTerminals !== null) offTerminals();
            queued.cancel();
            if (ticker !== null) clearInterval(ticker);
            ticker = null;
            if (clock !== null) clearInterval(clock);
            clock = null;
            for (const handle of handles) handle.close();
            handles.length = 0;
            cacheWatch?.handle.close();
            cacheWatch = null;
            scans.close();
            changeListeners.clear();
        }
    };
}
