// Layer 2, server. A session's name, kept the same in Oculus and in Claude.
//
// A name given in Oculus is written to the overrides file first and then, as Claude Code writes it,
// at the end of the session's transcript. A closed session opens with that name. A running one
// reads neither line and may write its old name after them, so the name waits (`replaces` in the
// overrides file, which outlives a restart) and is passed on by two other ways: the session asks
// for it at each message its user sends, through the `UserPromptSubmit` hook (`nameToPass`), and
// once it has ended the lines are written again when its old name stands last (`NameWaits`). The
// wait ends when Claude has the name, or was given another one, which is then the name in force.
// Which of the two names is in force is name-rule.ts's rule at every step.
//
// What Claude calls a session is read here at the moment it is asked, from the registry and the
// transcript, and not from the payload of the last scan, so a name given in Claude a moment ago is
// never written over. A transcript has no bound on its length and these reads run on the server's
// one thread, so what the last scan read of it is not read again: the read goes on from there
// (transcript-name.ts `NameRead`). A Codex session has no such name, and keeps its own in Oculus
// alone.
//
// The writes run on the server's one thread with nothing awaited between the read and the write, so
// two renames of one session are one after the other.

import { basename } from 'node:path';
import type { LiveEntry, SessionRecord } from '../../../data/model/index.ts';
import type { LocalConfig } from '../../../data/sources/config.ts';
import { byKey } from '../../../data/helpers/guards.ts';
import { claudeTranscripts } from '../../transcripts/stores.ts';
import { sessionFolders } from '../folders.ts';
import { registeredNow, systemProbe, type Probe } from '../registry.ts';
import { sessionRecord, type HubLike } from '../stores/hooks.ts';
import { readSession } from '../stores/transcripts.ts';
import { claudeName, heldName, nameInForce, type ClaudeName, type HeldName } from './name-rule.ts';
import {
    endWait,
    overrides,
    setOverride,
    type OverrideFields,
    type OverrideResult
} from './overrides.ts';
import {
    isPassedOn,
    readGivenName,
    writeName,
    type NameRead,
    type ScannedNames
} from './transcript-name.ts';

/** Where the names of a machine's sessions are kept. */
export type NamePlaces = {
    /** The Claude transcript folders, `<dir>/projects` of every Claude account. */
    stores: readonly string[];
    /** The Claude session registries, `<dir>/sessions` of every Claude account. */
    registries: readonly string[];
    /** The per-session overrides file; `defaultOverridesPath()` when absent. */
    overrides?: string;
    /** What the last scan read of the given names in the transcripts. */
    scanned: ScannedNames;
    /** The record of a session in the published payload, or null when it holds none. */
    record: (session: string) => SessionRecord | null;
};

/**
 * Where the names are kept on this machine, by its settings, what the last scan read of them and
 * what the hub last published.
 */
export function namePlaces(
    local: Pick<LocalConfig, 'accounts' | 'sessionsOverrides'>,
    scanned: ScannedNames,
    hub: HubLike
): NamePlaces {
    const { stores, registries } = sessionFolders(local.accounts);
    return {
        stores,
        registries,
        overrides: local.sessionsOverrides,
        scanned,
        record: (session) => sessionRecord(hub, session)
    };
}

/** What a write of a session's name is given: `names` is absent for one with no server in hand. */
export type NameTarget = { overrides?: string; names?: () => NamePlaces };

/** A Claude session as its files say it stands at this moment. */
type ClaudeNow = {
    id: string;
    record: Pick<SessionRecord, 'ownTitle' | 'truncated'> | null;
    /** Its transcript, or null when no configured account holds one. */
    path: string | null;
    running: boolean;
    /** Whether `claude` is read now: a running session's registry entry can be away for a read. */
    known: boolean;
    claude: ClaudeName;
    /** The read of its transcript behind `claude`; null for none, and for one not readable. */
    read: NameRead | null;
};

/** The system's probe without its `ps` run, for a session whose registry entry is its own. */
const RUNNING_PROBE: Probe = {
    running: (pid) => systemProbe.running(pid),
    starts: () => new Map()
};

/** The record a session is read by: its transcript, and the process it was last seen running as. */
type Seen = Pick<
    SessionRecord,
    'path' | 'title' | 'ownTitle' | 'truncated' | 'pid' | 'registryName'
>;

/** The transcript named by the session's id in the accounts' folders, or null for none. */
function storedTranscript(id: string, stores: readonly string[]): string | null {
    for (const store of stores) {
        const found = claudeTranscripts(store, 0, 0).find(
            (file) => basename(file.path) === `${id}.jsonl`
        );
        if (found !== undefined) return found.path;
    }
    return null;
}

/**
 * What the registry last said of a running session whose entry does not read now. The record keeps
 * no source of its name, so a name the scan drew over the session's own title is a given one.
 */
function lastSeen(seen: Seen | null): Pick<LiveEntry, 'name' | 'nameSource'> {
    const name = seen?.registryName ?? '';
    const given = name === seen?.title && name !== seen.ownTitle;
    return { name, nameSource: given ? 'user' : 'auto' };
}

/**
 * A Claude session as it stands now, by the record given or, for a session no record is of, by its
 * id in the accounts' folders; null when neither they nor the registries hold it. A session whose
 * registry entry is away while its process runs is running under the name it was last seen with.
 */
function claudeNow(
    id: string,
    seen: Seen | null,
    places: Omit<NamePlaces, 'record'>,
    probe: Probe
): ClaudeNow | null {
    const path = seen?.path ?? storedTranscript(id, places.stores);
    const { entry, unread } = registeredNow(places.registries, id, probe);
    if (path === null && entry === null) return null;
    const pid = seen?.pid ?? null;
    const running = entry !== null || (pid !== null && probe.running(pid));
    const live = entry ?? (running ? lastSeen(seen) : null);
    const read = path === null ? null : readGivenName(path, places.scanned.of(path));
    return {
        id,
        record: seen,
        path,
        running,
        known: entry !== null || !(running || unread),
        claude: claudeName(live, read?.name ?? null),
        read
    };
}

/** The Claude session of an id, or null for a Codex session and for one nothing is known of. */
function sessionNow(id: string, places: NamePlaces, probe: Probe): ClaudeNow | null {
    const record = places.record(id);
    if (record !== null && record.tool !== 'claude') return null;
    return claudeNow(id, record, places, probe);
}

/** What the overrides file holds of a session's name. */
function heldOf(id: string, path: string | undefined): HeldName {
    return heldName(byKey(overrides(path), id));
}

/** A session's own title on one line, which stands in for a name Claude cannot take away. */
function ownName({ id, record, path }: ClaudeNow): string {
    const own = record?.ownTitle ?? (path === null ? id : readSession(path).ownTitle);
    return own.replace(/\s+/g, ' ').trim();
}

/**
 * The names Claude may have until it takes `title` (null for a name taken away): its given name
 * now, and while an earlier name waits that one and the ones it replaces, since the hook may have
 * passed it on a moment ago. Null when Claude has the title already.
 */
function replacedBy(title: string | null, claude: ClaudeName, held: HeldName): string[] | null {
    const { given, name } = claude;
    if (title === null ? given === null : name === title) return null;
    const stands = nameInForce(claude, held).wait === 'stands';
    const names = [...(stands ? [...(held.replaces ?? []), held.title] : []), given];
    return [...new Set(names)].filter((one) => one !== null && one !== title) as string[];
}

/**
 * Write the fields of a session's entry, and pass a title on to Claude: the entry first, which
 * keeps the title and, while Claude has another, the names it replaces, then the two lines of the
 * transcript. A refused write adds no line. The title's record in the change log holds the name in
 * force at the write, whoever gave it. An empty title takes the name in force away, and with none
 * in force there is nothing to take; a running session, for which Claude takes no empty name, is
 * given its own title as its name. The transcript of a session whose record stands in for a file
 * still being read is left for the end of its wait. With no `names` the entry alone is written.
 */
export function nameSession(
    sessionId: string,
    fields: OverrideFields,
    into: NameTarget
): OverrideResult {
    const id = sessionId.trim();
    const places = fields.title === undefined ? undefined : into.names?.();
    const session = places === undefined ? null : sessionNow(id, places, systemProbe);
    if (fields.title === undefined || places === undefined || session === null) {
        return setOverride(id, fields, into.overrides);
    }
    const asked = fields.title.trim();
    const held = heldOf(id, into.overrides);
    const { shown } = nameInForce(session.claude, held);
    if (asked === '' && shown === null) return setOverride(id, fields, into.overrides);
    const wanted = asked === '' && session.running ? ownName(session) : asked;
    const title = wanted === '' ? null : wanted;
    const replaces = replacedBy(title, session.claude, held);
    const same = replaces === null && held.title === title;
    const outcome = setOverride(
        id,
        { ...fields, title: wanted },
        into.overrides,
        same ? undefined : { before: shown, replaces }
    );
    if (outcome.changed.includes('title') && session.path !== null) {
        const { path, running, known, record, read } = session;
        const transcript = { id, path, stores: places.stores, running: running || !known, read };
        if (record?.truncated !== true) writeName(transcript, wanted);
    }
    return outcome;
}

/** The name in force of a session now, or null when it has its own title alone. */
export function sessionName(id: string, into: NameTarget): string | null {
    const held = heldOf(id, into.overrides);
    const places = into.names?.();
    const session = places === undefined ? null : sessionNow(id, places, systemProbe);
    return session === null ? held.title : nameInForce(session.claude, held).shown;
}

/**
 * The name to give a running session at the message its user sent, or null when none waits for it,
 * when Claude has it or was given another one since, and when what Claude calls it cannot be read.
 */
export function nameToPass(id: string, places: NamePlaces): string | null {
    const held = heldOf(id, places.overrides);
    if (held.replaces === null) return null;
    const session = sessionNow(id, places, RUNNING_PROBE);
    if (session?.known !== true) return null;
    if (nameInForce(session.claude, held).wait !== 'stands') return null;
    const name = held.title ?? ownName(session);
    return isPassedOn(name) ? name : null;
}

/** The names that wait, as the sessions watcher follows them from one scan to the next. */
export class NameWaits {
    readonly #places: Omit<NamePlaces, 'record'>;
    /** The process each session with a waiting name was last published as running in. */
    readonly #pids = new Map<string, number>();

    constructor(places: Omit<NamePlaces, 'record'>) {
        this.#places = places;
    }

    /**
     * After a scan, end each wait Claude's side has ended, and write the name of each session that
     * has ended with its old name standing last. A session has ended when the process its records
     * last held no longer runs, so an entry of the registry away for one scan ends nothing, and a
     * record that stands in for a file still being read is passed over. Each transcript is read
     * from where the scan's own read of it came to, so a wait costs a scan what the file grew by,
     * however long the file and the wait are. A file that takes no write leaves the name waiting,
     * and nothing here throws.
     */
    settle(records: readonly SessionRecord[], published: readonly SessionRecord[]): void {
        const waiting = new Map<string, HeldName>();
        for (const [id, entry] of Object.entries(overrides(this.#places.overrides))) {
            const held = heldName(entry);
            if (held.replaces !== null) waiting.set(id, held);
        }
        for (const id of this.#pids.keys()) if (!waiting.has(id)) this.#pids.delete(id);
        if (waiting.size === 0) return;
        for (const one of [...published, ...records]) {
            if (one.pid !== null && waiting.has(one.id)) this.#pids.set(one.id, one.pid);
        }
        for (const record of records) {
            const held = waiting.get(record.id);
            if (held === undefined || record.tool !== 'claude' || record.truncated) continue;
            try {
                this.#settle(record, held);
            } catch {
                // The overrides file takes no write now; the next scan tries again.
            }
        }
    }

    #settle(record: SessionRecord, held: HeldName): void {
        const { stores, overrides: file } = this.#places;
        const seen = { ...record, pid: this.#pids.get(record.id) ?? null };
        // A scan that found the session running has matched its process with the registry already.
        const probe = record.live ? RUNNING_PROBE : systemProbe;
        const session = claudeNow(record.id, seen, this.#places, probe);
        if (session?.known !== true) return;
        const { wait } = nameInForce(session.claude, held);
        if (wait !== 'stands') {
            endWait(record.id, file);
        } else if (!session.running) {
            const { path } = record;
            const { read } = session;
            writeName({ id: record.id, path, stores, running: false, read }, held.title ?? '');
        }
    }
}
