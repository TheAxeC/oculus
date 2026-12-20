// Layer 2, server. The folders of the open workspace, written into its workspace file
// (`<hub>/.oculus/workspaces/<name>.yml`) by the Files view's Add Folder to Workspace and Remove
// Folder from Workspace, or into the state (`~/.oculus/workspace.json`) while the workspace is
// unsaved.
//
// The file is edited over its bytes through server/edit/list-edit.ts: every other line of it is
// kept, the entries already in the list keep the text they were written with, and the result is
// read back and compared with the original before anything is written. The file's `primary` names a
// hub by its key (its hubs record's id), so renaming a folder leaves it as it is, and the rename
// renames every place naming the folder in the hubs' settings and the file's `settings:`
// (folder-roots.ts); removing the folder that holds the primary hub, or giving it a path that no
// longer holds it, removes the `primary:` line in the same write, as the delete of the primary
// hub's record does (records/hub-delete.ts), and the change record holds both values (`before` and
// `after` are the list with the primary), so taking the write back puts the entry and the primary
// back together. Setting the primary refuses a key no hub of the workspace has. A folder's path set
// in Settings is refused when it is not there, is a file, or is the real path of another folder;
// one inside another folder is taken. A file that does not parse is never written: the write is
// refused with the reason and the file stays as it is. A rewrite that would drop a line of the list
// the reader wrote (a comment between two entries, an entry that is no name and path pair) is
// refused `invalid` and writes nothing.
//
// A new folder is filed under a name made from the folder's base name, taken against every name in
// the file, and its path is written as `~/...` when the folder is under the home folder. The roots
// a workspace serves are the folders, so adding or removing one changes what the server serves at
// the next poll of the follower (workspace/follow.ts).

import { readFileSync, statSync, type Stats } from 'node:fs';
import { isAbsolute } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { isMap as isYamlMap, isScalar, isSeq, parse, parseDocument } from 'yaml';
import { z } from 'zod';
import { writeTextAtomic } from '../../../../core/json.ts';
import type { ChangeRecord } from '../../../../core/changes.ts';
import {
    expandHome,
    folderName,
    folderToAdd,
    pathAsWritten,
    validName
} from '../../../../files/workspace/folders.ts';
import { inside, realPath } from '../../../../core/paths.ts';
import { words } from '../../../../core/words.ts';
import { SCAN_DEPTH } from '../../../../../data/sources/config/merge/workspace-file.ts';
import { pathField } from '../../../../../data/shapes/config-save.ts';
import { scalarText, type FolderRefusal } from '../../../../files/workspace/folders.ts';
import type { OpenWorkspace } from '../../../../files/workspace/open.ts';
import { readState, writeState } from '../../../../files/workspace/state.ts';
import { othersThan, readBack, setItems } from '../../../list-edit.ts';
import { renameRootsIn, type Rewritten } from './folder-roots.ts';

/** The top-level key of a workspace file the folders live under. */
const FOLDERS = 'folders';

/** The top-level key naming the primary hub. */
const PRIMARY = 'primary';

/**
 * One entry of the list: a name, the path as the file writes it and, when the entry has one, its
 * `repository_scan_depth`, whatever value the file holds, so a depth the reader refuses is kept
 * too.
 */
type FolderItem = { name: string; path: string; repository_scan_depth?: unknown };

/** What a change record holds of a workspace file: its list and its primary. */
export type WorkspaceValue = { folders: FolderItem[]; primary: string | null };

/** What a folders write answers with: what it changed and the name it made, or the refusal. */
export type FoldersOutcome =
    | { changed: string[]; refused: []; records?: ChangeRecord[]; id?: string }
    | {
          error:
              | FolderRefusal
              | 'no-such-root'
              | 'roots-changed'
              | 'invalid'
              | 'unwritable'
              | 'unreadable';
          reason?: string;
      };

const itemShape = z.object({
    name: z.string().min(1),
    path: z.string().min(1),
    [SCAN_DEPTH]: z.unknown().optional()
});

/** The value a change record holds: the list and the primary, empty for anything else. */
export const workspaceValueShape = z.catch(
    z.object({
        folders: z.array(z.unknown()).transform((rows) =>
            rows.flatMap((row) => {
                const one = itemShape.safeParse(row);
                return one.success ? [one.data] : [];
            })
        ),
        primary: z.string().nullable().catch(null)
    }),
    () => ({ folders: [], primary: null })
);

/** The list one text of the file holds, an entry that is no pair of text left out. */
function itemsOf(held: unknown): FolderItem[] {
    if (!Array.isArray(held)) return [];
    return held.flatMap((item) => {
        const one = itemShape.safeParse(item);
        return one.success ? [one.data] : [];
    });
}

/** The list and the primary a text holds, or null when it does not parse as a map. */
function valueOf(source: string): WorkspaceValue | null {
    let parsed: unknown;
    try {
        parsed = parse(source);
    } catch {
        return null;
    }
    if (parsed === null || parsed === undefined) return { folders: [], primary: null };
    if (typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    const record = parsed as Record<string, unknown>;
    const primary = record[PRIMARY];
    return {
        folders: itemsOf(record[FOLDERS]),
        primary: typeof primary === 'string' ? primary : null
    };
}

/**
 * What an undo reads of a workspace file: the list and the primary it holds, and whether the file
 * is there and reads.
 */
export function foldersValueNow(file: string): { found: boolean; value: unknown } {
    try {
        const value = valueOf(readFileSync(file, 'utf8'));
        return value === null ? { found: false, value: null } : { found: true, value };
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'EACCES') throw error;
        return { found: false, value: null };
    }
}

/**
 * The text of each entry as the file writes it, by name, so an entry kept is kept byte for byte.
 */
function writtenItems(source: string): Map<string, string> {
    const kept = new Map<string, string>();
    const root = parseDocument(source).contents;
    if (!isYamlMap(root)) return kept;
    const list = root.get(FOLDERS, true);
    if (!isSeq(list)) return kept;
    for (const node of list.items) {
        const range = (node as { range?: [number, number, number] | null } | null)?.range;
        const item = itemShape.safeParse((node as { toJSON?: () => unknown } | null)?.toJSON?.());
        if (range === undefined || range === null || !item.success) continue;
        kept.set(item.data.name, source.slice(range[0], range[1]));
    }
    return kept;
}

/**
 * Whether the source lines of the list hold nothing but its entries: what lies in the list's span
 * outside the entries' own text is dashes, list brackets, commas and white space. A comment line
 * between two entries, a comment after an entry and an entry that is no name and path pair are
 * something else, and a rewrite of the list would lose them.
 */
function onlyEntries(source: string): boolean {
    const root = parseDocument(source).contents;
    if (!isYamlMap(root)) return true;
    const list = root.get(FOLDERS, true);
    if (!isSeq(list)) return true;
    const span = (list as { range?: [number, number, number] | null }).range;
    if (span === undefined || span === null) return true;
    let rest = '';
    let at = span[0];
    for (const node of list.items) {
        const range = (node as { range?: [number, number, number] | null } | null)?.range;
        const item = itemShape.safeParse((node as { toJSON?: () => unknown } | null)?.toJSON?.());
        if (range === undefined || range === null || !item.success) return false;
        rest += source.slice(at, range[0]);
        at = range[1];
    }
    rest += source.slice(at, span[1]);
    return /^[\s,[\]-]*$/.test(rest);
}

/** One entry as the line the file carries: a flow map. */
function itemText(item: FolderItem): string {
    const depth = item[SCAN_DEPTH];
    const tail =
        depth === undefined
            ? ''
            : `, ${SCAN_DEPTH}: ${typeof depth === 'string' ? scalarText(depth) : JSON.stringify(depth)}`;
    return `{ name: ${scalarText(item.name)}, path: ${scalarText(item.path)}${tail} }`;
}

/** The source with the top-level `primary:` line set to `primary`, or removed when it is null. */
function withPrimary(source: string, primary: string | null): string {
    const root = parseDocument(source).contents;
    if (!isYamlMap(root)) return source;
    const pair = root.items.find((one) => isScalar(one.key) && one.key.value === PRIMARY);
    if (pair === undefined) {
        if (primary === null) return source;
        const lead = source === '' || source.endsWith('\n') ? source : `${source}\n`;
        return `${lead}${PRIMARY}: ${scalarText(primary)}\n`;
    }
    const key = (pair.key as { range?: [number, number, number] | null }).range;
    const value = (pair.value as { range?: [number, number, number] | null } | null)?.range;
    if (key === undefined || key === null) return source;
    const start = source.lastIndexOf('\n', key[0] - 1) + 1;
    if (primary === null) {
        const end = source.indexOf('\n', (value ?? key)[1]);
        return source.slice(0, start) + (end === -1 ? '' : source.slice(end + 1));
    }
    if (value === undefined || value === null) return source;
    return source.slice(0, value[0]) + scalarText(primary) + source.slice(value[1]);
}

/**
 * Whether the edited source still says what the original said with the list and the primary
 * replaced: it must parse, hold exactly the value asked for, and leave every other top-level key
 * unchanged.
 */
function kept(source: string, edited: string, wanted: WorkspaceValue): boolean {
    const read = readBack(source, edited);
    if (read === null) return false;
    const skip = [FOLDERS, PRIMARY];
    if (othersThan(read.before, skip) !== othersThan(read.after, skip)) return false;
    return isDeepStrictEqual(valueOf(edited), wanted);
}

/**
 * Write the file's list and primary as `wanted`. Entries already in the file keep their text. A
 * value the file already holds writes nothing and answers so, a list that holds anything but name
 * and path entries is refused `invalid`, and a file that does not read is refused `unreadable`.
 */
export function writeFolders(file: string, wanted: WorkspaceValue, id?: string): FoldersOutcome {
    const named = id === undefined ? {} : { id };
    let source: string;
    try {
        source = readFileSync(file, 'utf8');
    } catch {
        return { error: 'unwritable' };
    }
    const before = valueOf(source);
    if (before === null) return { error: 'unreadable' };
    if (!onlyEntries(source)) return { error: 'invalid' };
    const written = writtenItems(source);
    const items = wanted.folders.map((one) => {
        const same = before.folders.find((held) => isDeepStrictEqual(held, one));
        return same === undefined ? itemText(one) : (written.get(one.name) ?? itemText(one));
    });
    const edited = withPrimary(setItems(source, null, FOLDERS, items), wanted.primary);
    if (!kept(source, edited, wanted)) return { error: 'invalid' };
    if (edited === source) return { changed: [], refused: [], ...named };
    try {
        writeTextAtomic(file, edited);
    } catch {
        return { error: 'unwritable' };
    }
    return {
        changed: [FOLDERS],
        refused: [],
        records: [{ file, key: FOLDERS, field: FOLDERS, before, after: wanted, undo: 'field' }],
        ...named
    };
}

/** The list and the primary the open workspace holds now, from its file or from the state. */
function heldBy(open: OpenWorkspace): WorkspaceValue | FoldersOutcome {
    if (open.unreadable !== null) return { error: 'unreadable', reason: open.unreadable };
    if (open.file === null) {
        const { state } = readState(open.stateFolder);
        return {
            folders: state.unsaved.folders.map((one) => ({ name: one.name, path: one.path })),
            primary: state.unsaved.primary ?? null
        };
    }
    try {
        return valueOf(readFileSync(open.file, 'utf8')) ?? { error: 'unreadable' };
    } catch {
        return { error: 'unwritable' };
    }
}

/** Whether `held` is a value (the other answer being a refusal). */
function isValue(held: WorkspaceValue | FoldersOutcome): held is WorkspaceValue {
    return 'folders' in held;
}

/** Put `wanted` in the open workspace: its file, or the state while it is unsaved. */
function put(open: OpenWorkspace, wanted: WorkspaceValue, id?: string): FoldersOutcome {
    if (open.file !== null) return writeFolders(open.file, wanted, id);
    const read = readState(open.stateFolder);
    if (read.unreadable !== null) return { error: 'unreadable', reason: read.unreadable };
    const unsaved: { folders: FolderItem[]; primary?: string } = { folders: wanted.folders };
    if (wanted.primary !== null) unsaved.primary = wanted.primary;
    try {
        writeState(open.stateFolder, { ...read.state, unsaved });
    } catch {
        return { error: 'unwritable' };
    }
    return { changed: ['workspaces'], refused: [], ...(id === undefined ? {} : { id }) };
}

/**
 * Add a folder to the open workspace under a name made from its base name. The folders the
 * workspace serves count as held beside the file's entries.
 */
export function addFolder(open: OpenWorkspace, typed: string): FoldersOutcome {
    const held = heldBy(open);
    if (!isValue(held)) return held;
    const listed = held.folders.map((one) => ({ dir: expandHome(one.path) }));
    const found = folderToAdd(typed, [...open.roots, ...listed]);
    if ('error' in found) return found;
    const name = folderName(found.dir, [
        ...open.folders.map((one) => one.name),
        ...held.folders.map((one) => one.name)
    ]);
    return put(
        open,
        {
            folders: [...held.folders, { name, path: pathAsWritten(found.dir) }],
            primary: held.primary
        },
        name
    );
}

/**
 * The primary a list of folders keeps: the key the file names while a folder of `folders` still
 * holds that hub's folder, and none once no folder does. A key no hub of the workspace has now is
 * kept as it is, since the list does not decide it.
 */
function primaryKept(
    open: OpenWorkspace,
    folders: readonly FolderItem[],
    primary: string | null
): string | null {
    const hub = open.hubs.find((one) => one.name === primary);
    if (primary === null || hub === undefined) return primary;
    const dir = realPath(hub.dir, true) ?? hub.dir;
    const holds = folders.some((one) => {
        const top = expandHome(one.path);
        return inside(dir, realPath(top, true) ?? top);
    });
    return holds ? primary : null;
}

/**
 * Take one entry out of the list; the primary goes with it when no folder left holds the primary
 * hub's folder.
 */
export function removeFolder(open: OpenWorkspace, name: string): FoldersOutcome {
    const held = heldBy(open);
    if (!isValue(held)) return held;
    if (!held.folders.some((one) => one.name === name)) return { error: 'no-such-root' };
    const folders = held.folders.filter((one) => one.name !== name);
    return put(open, { folders, primary: primaryKept(open, folders, held.primary) });
}

/**
 * Take the `primary:` line out when it names the hub `key`, whose hubs record is going away; null
 * when the primary is another hub or none, so nothing is written.
 */
export function dropPrimary(open: OpenWorkspace, key: string): FoldersOutcome | null {
    const held = heldBy(open);
    if (!isValue(held)) return held;
    if (held.primary !== key) return null;
    return put(open, { folders: held.folders, primary: null });
}

/** Whether a change record is the open workspace file's list and primary (`writeFolders`). */
export function isFoldersRecord(open: OpenWorkspace | undefined, record: ChangeRecord): boolean {
    return open?.file === record.file && record.field === FOLDERS;
}

/**
 * What a Settings save makes of a folders write: what it changed, or the one refusal, and for a
 * rename the other files whose places it renamed (folder-roots.ts), which a Save refused after it
 * puts back.
 */
type SaveOutcome = {
    changed: string[];
    refused: { field: string; reason: string }[];
    rewritten?: Rewritten[];
};

/**
 * A folders write as a Settings save reads it: a refusal worded from the server's catalog, and a
 * file that could not be written thrown, as every Settings writer throws it.
 */
function asSave(outcome: FoldersOutcome, text: Record<string, string>): SaveOutcome {
    if (!('error' in outcome)) return { changed: outcome.changed, refused: [] };
    if (outcome.error === 'unwritable') throw new Error('unwritable');
    const reason =
        outcome.error === 'unreadable'
            ? words(text, 'server.config_save.folders_unreadable')
            : words(text, 'server.config_save.folders_invalid');
    return { changed: [], refused: [{ field: FOLDERS, reason }] };
}

/**
 * The folder names and paths, in order, and the primary a workspace file's text holds, or null.
 */
export function workspaceNames(
    source: string
): { folders: string[]; paths: string[]; primary: string | null } | null {
    const value = valueOf(source);
    if (value === null) return null;
    return {
        folders: value.folders.map((one) => one.name),
        paths: value.folders.map((one) => one.path),
        primary: value.primary
    };
}

/**
 * Make the hub whose key is `key` the open workspace's primary, or take the primary out for an
 * empty key. A key no hub of the workspace has is refused, naming it.
 */
export function setPrimary(
    open: OpenWorkspace,
    key: string,
    text: Record<string, string>
): SaveOutcome {
    const held = heldBy(open);
    if (!isValue(held)) return asSave(held, text);
    if (key !== '' && !open.hubs.some((one) => one.name === key)) {
        return refusedName(words(text, 'server.config_save.not_hub', key));
    }
    return asSave(put(open, { folders: held.folders, primary: key === '' ? null : key }), text);
}

/**
 * Give the folder `from` of the open workspace the name `to`. The primary names a hub by its key,
 * so it stays as it is. An empty name, a name a folder name cannot be, a name another folder holds
 * and a folder the workspace does not have are refused, naming the name.
 */
export function renameFolder(
    open: OpenWorkspace,
    from: string,
    to: string,
    text: Record<string, string>
): SaveOutcome {
    const held = heldBy(open);
    if (!isValue(held)) return asSave(held, text);
    if (!held.folders.some((one) => one.name === from)) {
        return refusedName(words(text, 'server.config_save.no_folder', from));
    }
    if (to === from) return { changed: [], refused: [] };
    if (to === '') return refusedName(words(text, 'server.config_save.name_empty', from));
    if (!validName(to)) return refusedName(words(text, 'server.config_save.name_invalid', to));
    if (held.folders.some((one) => one.name === to)) {
        return refusedName(words(text, 'server.config_save.name_taken', to));
    }
    const saved = asSave(
        put(open, {
            folders: held.folders.map((one) => (one.name === from ? { ...one, name: to } : one)),
            primary: held.primary
        }),
        text
    );
    if (saved.refused.length > 0) return saved;
    return { ...saved, rewritten: renameRootsIn(open, from, to) };
}

/**
 * Give the folder `name` of the open workspace the path `typed`, `~` read as the home folder and
 * written from it. A path that is not there, that is a file, or that is the real path of another
 * folder of the workspace is refused, naming the path; a path inside another folder is taken.
 */
export function setFolderPath(
    open: OpenWorkspace,
    name: string,
    typed: string,
    text: Record<string, string>
): SaveOutcome {
    const held = heldBy(open);
    if (!isValue(held)) return asSave(held, text);
    const field = pathField(name);
    const refusal = (reason: string): SaveOutcome => ({
        changed: [],
        refused: [{ field, reason }]
    });
    if (!held.folders.some((one) => one.name === name)) {
        return refusal(words(text, 'server.config_save.no_folder', name));
    }
    const missing = (): SaveOutcome =>
        refusal(words(text, 'server.config_save.path_missing', typed));
    const dir = expandHome(typed.trim()).replace(/(.)\/+$/, '$1');
    if (!isAbsolute(dir)) return missing();
    let stats: Stats;
    try {
        stats = statSync(dir);
    } catch {
        return missing();
    }
    if (!stats.isDirectory()) return refusal(words(text, 'server.config_save.path_file', typed));
    const real = realPath(dir, true) ?? dir;
    const other = held.folders.find((one) => {
        if (one.name === name) return false;
        const top = expandHome(one.path);
        return (realPath(top, true) ?? top) === real;
    });
    if (other !== undefined) {
        return refusal(words(text, 'server.config_save.path_taken', typed, other.name));
    }
    const folders = held.folders.map((one) =>
        one.name === name ? { ...one, path: pathAsWritten(dir) } : one
    );
    return asSave(put(open, { folders, primary: primaryKept(open, folders, held.primary) }), text);
}

/** A refusal of a name, with the sentence that names it. */
function refusedName(reason: string): SaveOutcome {
    return { changed: [], refused: [{ field: FOLDERS, reason }] };
}

/**
 * Put the list's entries in the order `names` names, which must name each listed name exactly once:
 * a list that has changed since the caller read it is refused `roots-changed`.
 */
export function orderFolders(open: OpenWorkspace, names: string[]): FoldersOutcome {
    const held = heldBy(open);
    if (!isValue(held)) return held;
    const listed = new Set(held.folders.map((one) => one.name));
    if (
        names.length !== listed.size ||
        new Set(names).size !== names.length ||
        !names.every((name) => listed.has(name))
    ) {
        return { error: 'roots-changed' };
    }
    return put(open, {
        folders: names.flatMap((name) => held.folders.filter((one) => one.name === name)),
        primary: held.primary
    });
}
