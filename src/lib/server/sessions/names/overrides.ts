// Layer 2, server. The per-session overrides file: what the user archived, pinned or renamed.
//
// `{"sessions": {"<id>": {"hidden": true, "top": true, "area": "/path", "title": "my name",
// "replaces": ["its name in Claude"]}}}` at ~/.oculus/sessions.json by default. `hidden` is an
// archived session and `top` one pinned to the top of its group in the sessions list. The scoring
// in group.ts is a heuristic and is wrong sometimes, which is why a session can be pinned to an
// area by hand; a dismissal hides a session that has ended and nothing else.
//
// `title` is the name the user gave in Oculus. `replaces` is there exactly while Claude has not
// taken that name: it lists the given names Claude may have until then, and is empty when Claude
// had none. An entry with `replaces` and no `title` is a cleared name Claude has not dropped.
// name-rule.ts reads the two, and session-names.ts writes them.
//
// A write keeps every other key of the file and every other key of the session's own entry, and
// goes through one atomic replace, because the file holds work the user did by hand. A file that is
// there and is not JSON, or is not a map, is never written over: the write is refused with the
// reason, and the file is left as it was. The reads below take such a file as holding no override.

import { homedir } from 'node:os';
import { basename, isAbsolute, join } from 'node:path';
import { plain } from '../../core/changes.ts';
import { z } from 'zod';
import { isMap, readJson, readJsonChecked, writeJsonAtomic } from '../../core/json.ts';
import { mapShape, readAs } from '../../../data/shapes/shapes.ts';
import type { ChangeRecord } from '../../core/changes.ts';

/** What one session's entry may hold. Any other key the file carries is kept but not read. */
export type Override = {
    hidden?: boolean;
    /** Pinned to the top of its group in the sessions list. */
    top?: boolean;
    area?: string;
    /** The name the user gave the session in Oculus. */
    title?: string;
    /** The given names the title replaces, while Claude has not taken it. */
    replaces?: string[];
    [key: string]: unknown;
};

/** ~/.oculus/sessions.json, resolved at the call rather than at import. */
export function defaultOverridesPath(): string {
    return join(homedir(), '.oculus', 'sessions.json');
}

/** The file: a map with a `sessions` map. The map is answered itself, not a copy of it. */
const overridesFileShape = z.object({ sessions: mapShape });

/** Every session entry the file holds. Missing or corrupt yields nothing. */
export function overrides(path?: string): Record<string, Override> {
    const file = readAs(overridesFileShape, readJson(path ?? defaultOverridesPath()));
    if (file === null) return {};
    const found: Record<string, Override> = {};
    for (const [key, value] of Object.entries(file.sessions)) {
        const entry = readAs(mapShape, value);
        if (entry !== null) found[key] = entry;
    }
    return found;
}

/** The session ids the user dismissed, of the entries of the file. */
export function hiddenIds(entries: Record<string, Override>): Set<string> {
    const ids = new Set<string>();
    for (const [key, value] of Object.entries(entries)) {
        if (value.hidden === true) ids.add(key);
    }
    return ids;
}

/** What one refusal says: the field that was not written, and why it was not. */
export type OverrideRefusal = { field: string; reason: string };

/** The two fields a pin write carries. An absent field is left exactly as the file has it. */
export type OverrideFields = { area?: string; title?: string };

/**
 * What a write of this file did: the keys whose value changed, the ones that were refused, and what
 * the change log records of each key it changed.
 */
export type OverrideResult = {
    changed: string[];
    refused: OverrideRefusal[];
    records: ChangeRecord[];
};

/** The two flags of an entry: archived, and pinned to the top of its group. */
export type OverrideFlag = 'hidden' | 'top';

/** Archive one session, or restore it. */
export function setHidden(sessionId: unknown, hidden: boolean, path?: string): OverrideResult {
    return setFlag(sessionId, 'hidden', hidden, path);
}

/** The overrides file as a write finds it: its map, or why a file that is there does not read. */
type Loaded = { ok: true; data: Record<string, unknown> } | { ok: false; reason: string };

/** The file for a write: empty when it is not there, and the reason when it does not read. */
function load(file: string): Loaded {
    const read = readJsonChecked(file);
    if (!read.ok) return { ok: false, reason: `${basename(file)} ${read.reason}: ${file}` };
    if (read.value === undefined) return { ok: true, data: {} };
    if (!isMap(read.value)) {
        return { ok: false, reason: `${basename(file)} is not the shape: ${file}` };
    }
    return { ok: true, data: { ...read.value } };
}

/** A copy of a record with one key left out, the others in their order. */
function without(record: Record<string, unknown>, key: string): Record<string, unknown> {
    return Object.fromEntries(Object.entries(record).filter(([name]) => name !== key));
}

/**
 * Set or clear one flag of one session. Every other key in the file, and every other key on this
 * session's own entry, is preserved; a clear that empties an entry removes the entry rather than
 * leaving a shell behind. Nothing is written when the flag is already what it is being set to.
 */
export function setFlag(
    sessionId: unknown,
    flag: OverrideFlag,
    on: boolean,
    path?: string
): OverrideResult {
    if (typeof sessionId !== 'string' || sessionId.trim() === '') {
        throw new Error('a session id is required');
    }
    const ident = sessionId.trim();
    const file = path ?? defaultOverridesPath();
    const loaded = load(file);
    const data = loaded.ok ? loaded.data : {};
    const sessions: Record<string, unknown> = isMap(data.sessions) ? { ...data.sessions } : {};
    const existing = sessions[ident];
    const entry: Record<string, unknown> = isMap(existing) ? { ...existing } : {};
    const before = entry[flag];
    if (on === (before === true)) return { changed: [], refused: [], records: [] };
    if (!loaded.ok) {
        return { changed: [], refused: [{ field: flag, reason: loaded.reason }], records: [] };
    }
    const next = on ? { ...entry, [flag]: true } : without(entry, flag);
    data.sessions =
        Object.keys(next).length > 0 ? { ...sessions, [ident]: next } : without(sessions, ident);
    writeJsonAtomic(file, data);
    return {
        changed: [flag],
        refused: [],
        records: [
            {
                file,
                key: ident,
                field: flag,
                before: plain(before),
                // A restore deletes the key rather than writing `false`, so the record says the
                // field holds nothing: it is what the file has, and it is what an undo checks.
                after: on ? true : null,
                undo: 'field'
            }
        ]
    };
}

/**
 * End the wait of a session's name, which Claude has taken or been given another in place of: its
 * `replaces` goes, and the entry with it when nothing else is in it. A file that does not read is
 * left as it is; a file that takes no write throws.
 */
export function endWait(sessionId: string, path?: string): void {
    const file = path ?? defaultOverridesPath();
    const loaded = load(file);
    if (!loaded.ok || !isMap(loaded.data.sessions)) return;
    const { sessions } = loaded.data;
    const entry = sessions[sessionId];
    if (!isMap(entry) || entry.replaces === undefined) return;
    const next = without(entry, 'replaces');
    loaded.data.sessions =
        Object.keys(next).length > 0
            ? { ...sessions, [sessionId]: next }
            : without(sessions, sessionId);
    writeJsonAtomic(file, loaded.data);
}

/** What a title written for a Claude session is recorded and passed on with (session-names.ts). */
export type Passing = {
    /** The name in force at the write, which the change log records as the value replaced. */
    before: string | null;
    /** The names Claude may have until it takes the title; null when it has the title already. */
    replaces: string[] | null;
};

/**
 * Pin one session to an area, rename it, or clear either. Only the fields named are touched: every
 * other key of the file, and every other key of that session's own entry, is kept, and an entry
 * left with nothing in it is removed rather than left as a shell. An area that is not an absolute
 * path is refused rather than written, because group.ts matches a pin against absolute workspace
 * paths and a relative one would silently never match. Nothing is written when nothing changed. A
 * title given with `passing` is a change whatever the entry holds, since Claude calls the session
 * something else, and `replaces` is written or removed beside it.
 */
export function setOverride(
    sessionId: unknown,
    fields: OverrideFields,
    path?: string,
    passing?: Passing
): OverrideResult {
    if (typeof sessionId !== 'string' || sessionId.trim() === '') {
        throw new Error('a session id is required');
    }
    const ident = sessionId.trim();
    const file = path ?? defaultOverridesPath();
    const loaded = load(file);
    const data = loaded.ok ? loaded.data : {};
    const sessions: Record<string, unknown> = isMap(data.sessions) ? { ...data.sessions } : {};
    const existing = sessions[ident];
    const entry: Record<string, unknown> = isMap(existing) ? { ...existing } : {};
    const changed: string[] = [];
    const refused: OverrideRefusal[] = [];
    const records: ChangeRecord[] = [];

    for (const key of ['area', 'title'] as const) {
        const value = fields[key];
        if (value === undefined) continue;
        const wanted = value.trim();
        if (key === 'area' && wanted !== '' && !isAbsolute(wanted)) {
            refused.push({ field: key, reason: 'the area must be an absolute path' });
            continue;
        }
        const passed = key === 'title' ? passing : undefined;
        const held = entry[key];
        if (passed === undefined && (wanted === '' ? held === undefined : held === wanted)) {
            continue;
        }
        // eslint-disable-next-line @typescript-eslint/no-dynamic-delete -- a Map here would change the shape every reader of this record depends on
        if (wanted === '') delete entry[key];
        else entry[key] = wanted;
        if (passed !== undefined) {
            if (passed.replaces === null) delete entry.replaces;
            else entry.replaces = passed.replaces;
        }
        changed.push(key);
        records.push({
            file,
            key: ident,
            field: key,
            before: passed === undefined ? plain(held) : passed.before,
            after: wanted === '' ? null : wanted,
            undo: 'field'
        });
    }

    if (changed.length === 0) return { changed, refused, records };
    if (!loaded.ok) {
        const unwritten = changed.map((field) => ({ field, reason: loaded.reason }));
        return { changed: [], refused: [...refused, ...unwritten], records: [] };
    }
    if (Object.keys(entry).length > 0) sessions[ident] = entry;
    // eslint-disable-next-line @typescript-eslint/no-dynamic-delete -- a Map here would change the shape every reader of this record depends on
    else delete sessions[ident];
    data.sessions = sessions;
    writeJsonAtomic(file, data);
    return { changed, refused, records };
}
