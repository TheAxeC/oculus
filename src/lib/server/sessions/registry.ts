// Layer 2, server. Which sessions are actually running, from Claude Code's own registry.
//
// A transcript cannot answer that: it records what happened, not what is happening. Every Claude
// account's registry, `<dir>/sessions` of each `tool: claude` account in the `accounts` of the
// hubs' `.oculus/local.yml` files (sessions/folders.ts), holds one <pid>.json per session with the
// pid and a status of `busy` or `idle`, so liveness is that file plus the kernel: the process must
// exist, and its start time must match the one the registry wrote, because a pid is reused by
// unrelated processes. The file also holds the name Claude has for the session and where that name
// came from (`nameSource`), which says whether a person gave it (names/name-rule.ts).
//
// The only thing sent to any pid here is signal 0, which asks the kernel whether the process
// exists and delivers nothing. machine/usage/remote/session-end.ts alone ends a program
// found here, at a reader's yes.

import { readdirSync } from 'node:fs';
import { basename, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import type { LiveEntry, SessionRecord } from '../../data/model/index.ts';
import { distinctFolders } from './folders.ts';
import { z } from 'zod';
import { processRuns, readJson } from '../core/json.ts';
import { readAs, wholeShape } from '../../data/shapes/shapes.ts';

/** Seconds of disagreement allowed between the registry's stamp and what `ps` reports. */
export const PROC_START_SLACK = 2;
export const PS_TIMEOUT_SEC = 3;

/**
 * The registry's own words for what a session is doing, mapped onto the vocabulary the views draw.
 * Anything else it reports passes through untouched rather than being flattened to `unknown`.
 */
export const REGISTRY_STATES: Record<string, string> = { busy: 'working', idle: 'idle' };

/**
 * What the liveness check asks of the system. It is injected so a test can answer for it: the real
 * one signals and shells out, and a test's does neither.
 */
export type Probe = {
    /** Whether a process with this pid exists. */
    running(pid: number): boolean;
    /** pid to process start time in epoch seconds, for every pid at once. */
    starts(pids: number[]): Map<number, number>;
};

/**
 * One registry file, reduced to what a record needs, plus the two fields only the check uses and
 * the registry folder it is in, which says whose account runs the session.
 */
export type Candidate = Omit<LiveEntry, 'remote'> & {
    sessionId: string;
    pid: number;
    procStart: string;
    /** The id Claude's apps know the session by, '' while it is not connected to them. */
    bridgeSessionId: string;
    registry: string;
};

export const systemProbe: Probe = {
    running(pid: number): boolean {
        return pid > 0 && processRuns(pid);
    },
    starts(pids: number[]): Map<number, number> {
        const wanted = [...new Set(pids.filter((pid) => pid > 0))].sort((a, b) => a - b);
        const starts = new Map<number, number>();
        if (wanted.length === 0) return starts;
        const args = ['-o', 'pid=,lstart='];
        for (const pid of wanted) args.push('-p', String(pid));
        // List arguments, never a shell, and a timeout: a hung `ps` must not hang a scan. The C
        // locale, since `ps` names the weekday and month in the locale's words, which parseStamp
        // reads only in English.
        const done = spawnSync('ps', args, {
            encoding: 'utf8',
            timeout: PS_TIMEOUT_SEC * 1000,
            env: { ...process.env, LC_ALL: 'C' }
        });
        if (done.error !== undefined || typeof done.stdout !== 'string') return starts;
        for (const line of done.stdout.split('\n')) {
            const parts = line.trim().split(/\s+/);
            if (parts.length < 6) continue;
            const pid = Number.parseInt(parts[0], 10);
            if (!Number.isInteger(pid)) continue;
            // `ps` prints a start time as `Wed Sep  9 14:08:35 2026`, in local time.
            const clock = parseStamp(parts.slice(1, 6).join(' '));
            if (clock !== null) starts.set(pid, clock.local);
        }
        return starts;
    }
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * `Wed Sep  9 14:08:35 2026` read twice, as UTC and as local time, both in epoch seconds. The two
 * readings exist because the registry writes the stamp in UTC and `ps` prints local time.
 */
export function parseStamp(value: string): { utc: number; local: number } | null {
    const parts = value.trim().split(/\s+/);
    if (parts.length !== 5) return null;
    const month = MONTHS.indexOf(parts[1]);
    const day = Number.parseInt(parts[2], 10);
    const year = Number.parseInt(parts[4], 10);
    const clock = parts[3].split(':').map((piece) => Number.parseInt(piece, 10));
    if (month < 0 || !Number.isInteger(day) || !Number.isInteger(year)) return null;
    if (clock.length !== 3 || clock.some((piece) => !Number.isInteger(piece))) return null;
    const [hour, minute, second] = clock;
    return {
        utc: Date.UTC(year, month, day, hour, minute, second) / 1000,
        local: new Date(year, month, day, hour, minute, second).getTime() / 1000
    };
}

/** Format a moment the way `ps` and the registry both write it. Used by the tests and the probe. */
export function formatStamp(seconds: number, utc = true): string {
    const when = new Date(seconds * 1000);
    const day = utc ? when.getUTCDate() : when.getDate();
    const pad = (value: number): string => String(value).padStart(2, '0');
    const weekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][
        utc ? when.getUTCDay() : when.getDay()
    ];
    const month = MONTHS[utc ? when.getUTCMonth() : when.getMonth()];
    const clock = utc
        ? `${pad(when.getUTCHours())}:${pad(when.getUTCMinutes())}:${pad(when.getUTCSeconds())}`
        : `${pad(when.getHours())}:${pad(when.getMinutes())}:${pad(when.getSeconds())}`;
    const year = utc ? when.getUTCFullYear() : when.getFullYear();
    return `${weekday} ${month} ${String(day).padStart(2, ' ')} ${clock} ${year}`;
}

/**
 * One registry file: a session id that is a non-empty string and a pid that is a whole number,
 * with the rest read as text and the start as a whole number, each empty or zero when it is
 * missing or of another type.
 */
const candidateShape = z.object({
    sessionId: z.string().min(1),
    pid: z.number().refine(Number.isInteger),
    status: z.string().catch(''),
    name: z.string().catch(''),
    nameSource: z.string().catch(''),
    kind: z.string().catch(''),
    entrypoint: z.string().catch(''),
    cwd: z.string().catch(''),
    startedAt: wholeShape,
    procStart: z.string().catch(''),
    bridgeSessionId: z.string().catch('')
}) satisfies z.ZodType<Omit<Candidate, 'registry'>>;

/** The registry's word for a session that runs with no terminal, driven by another program. */
const NO_TERMINAL = 'sdk-cli';

/**
 * A pid can be reused by an unrelated process, so the registry's `procStart` must agree with the
 * start time the pid actually has. The registry writes that stamp in UTC while `ps` reports local
 * time, so both readings are tried; an unreadable or missing stamp accepts the pid check alone.
 */
function sameProcess(claimed: string, actual: number | undefined): boolean {
    if (actual === undefined || !claimed) return true;
    const parsed = parseStamp(claimed);
    if (parsed === null) return true;
    return (
        Math.abs(parsed.utc - actual) <= PROC_START_SLACK ||
        Math.abs(parsed.local - actual) <= PROC_START_SLACK
    );
}

/** One read of the registries: the entries of the running processes, and whether one is missing. */
type Registries = {
    candidates: Candidate[];
    /** Whether the file of a running process did not read, so its session is not known. */
    unread: boolean;
};

/**
 * Every usable registry entry whose pid answers signal 0, read from every registry folder given;
 * two folders that resolve to one real path are read once. Never throws: a missing folder reads as
 * empty, and a malformed, vanished or unreadable file drops that one entry, said as `unread` when
 * the process its name gives runs. The `.key` files beside the registry entries hold credentials
 * and are never opened.
 */
function readRegistries(registries: readonly string[], probe: Probe): Registries {
    const candidates: Candidate[] = [];
    let unread = false;
    for (const folder of distinctFolders(registries)) {
        let names: string[];
        try {
            names = readdirSync(folder);
        } catch {
            continue;
        }
        for (const name of names) {
            if (!name.endsWith('.json')) continue;
            const entry = readAs(candidateShape, readJson(join(folder, name)));
            if (entry === null) {
                const pid = Number(basename(name, '.json'));
                unread ||= Number.isInteger(pid) && probe.running(pid);
            } else if (probe.running(entry.pid)) {
                candidates.push({ ...entry, registry: folder });
            }
        }
    }
    return { candidates, unread };
}

/** The registry entries of the running processes, the files that do not read left out. */
export function registryCandidates(registries: readonly string[], probe: Probe): Candidate[] {
    return readRegistries(registries, probe).candidates;
}

/**
 * What the registries say of one session at this moment: its live entry, or null for none, and
 * whether the file of a running process did not read, which may be the session's.
 */
export function registeredNow(
    registries: readonly string[],
    session: string,
    probe: Probe
): { entry: LiveEntry | null; unread: boolean } {
    const { candidates, unread } = readRegistries(registries, probe);
    const own = candidates.filter((one) => one.sessionId === session);
    const live = liveFrom(own, probe.starts(own.map((one) => one.pid)));
    return { entry: live.get(session)?.entry ?? null, unread };
}

/** A live session: its entry, and every registry folder that holds an entry of it. */
type Registered = { entry: LiveEntry; registries: string[] };

/**
 * Session id to live entry and its registries, for the candidates whose start time agrees with the
 * registry's. `starts` is one `probe.starts` answer over every candidate's pid, so `ps` runs once
 * per scan.
 */
export function liveFrom(
    candidates: readonly Candidate[],
    starts: ReadonlyMap<number, number>
): Map<string, Registered> {
    const live = new Map<string, Registered>();
    for (const one of candidates) {
        if (!sameProcess(one.procStart, starts.get(one.pid))) continue;
        // sessionId is the key and procStart was a check, so neither goes on the entry.
        const entry: LiveEntry = {
            pid: one.pid,
            status: one.status,
            name: one.name,
            nameSource: one.nameSource,
            kind: one.kind,
            entrypoint: one.entrypoint,
            remote: one.entrypoint === NO_TERMINAL && one.bridgeSessionId !== '',
            cwd: one.cwd,
            startedAt: one.startedAt
        };
        const registries = [...(live.get(one.sessionId)?.registries ?? []), one.registry];
        live.set(one.sessionId, { entry, registries });
    }
    return live;
}

/**
 * Fold one live entry into a record. Without one the session has ended, whatever the tail of its
 * transcript looks like; with one, the registry's status replaces the transcript's guess.
 */
export function mergeLive(
    record: SessionRecord,
    entry: LiveEntry | undefined,
    dismissed: Set<string>
): void {
    if (entry === undefined) {
        record.live = false;
        record.liveStatus = null;
        record.pid = null;
        record.registryName = null;
        record.remote = false;
        record.state = 'ended';
        record.hidden = dismissed.has(record.id);
        return;
    }
    // A running session is never hidden, whatever the overrides file says: it is on screen because
    // it is running, and having it vanish and reappear would read as a bug.
    record.live = true;
    record.liveStatus = entry.status || null;
    record.pid = entry.pid;
    record.registryName = entry.name || null;
    record.remote = entry.remote;
    record.hidden = false;
    const state = REGISTRY_STATES[entry.status] ?? entry.status;
    if (state) record.state = state;
}
