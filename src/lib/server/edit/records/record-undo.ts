// Layer 2, server. Taking back a write of records.ts beside it: a new entry made in a folder, Make
// Folder for Entry, Attach Folder to Entry... and Detach Folder, and of hub-delete.ts, the delete
// of a hub's record, and the undo of any of them.
//
// One act is the records one write appended together (`actWith` of server/core/changes.ts): a
// record per file of the record's folder it wrote or took away (its `project.yml`, and the README
// of a new project), each of the field `file` with the file's text before and after in `replaced`,
// the empty text for no file, for a move the record of the row of the collection file beside them,
// and for the delete of the primary hub's record the record of the workspace file's list and
// primary. The undo refuses as `moved` while a file is not as the act left it: a folder file's
// text, the row present or absent with its fields, or the workspace file's list and primary. It
// then does the half that puts the entry back first and the half that takes it away second, so an
// undo cut short leaves the entry in two places and never in none: a folder file the act wrote goes
// to the Trash after the row is back, with each folder the act made that is empty again; a
// `project.yml` the act sent to the Trash is written back from the text its record keeps before the
// row is taken out, and before the primary is written back. A collection file the act made from its
// template goes to the Trash once its row is gone and it holds no entry. The undo is recorded as a
// write of the same shape, so it is taken back the same way.

import {
    existsSync,
    mkdirSync,
    readFileSync,
    readdirSync,
    rmdirSync,
    writeFileSync
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import trashLibrary from 'trash';
import { actWith, same, type Change, type ChangeRecord } from '../../core/changes.ts';
import { realPath } from '../../core/paths.ts';
import { entryOf, readCollection } from '../../files/fs/collections.ts';
import { createEntry, idOfIdentity, putBackEntry, removeEntry } from '../writes/entries.ts';
import { holding } from '../writes/hubs.ts';
import {
    foldersValueNow,
    isFoldersRecord,
    workspaceValueShape,
    writeFolders,
    type FoldersOutcome
} from '../writes/config/lists/folders.ts';
import type { UndoOutcome } from '../writes/undo.ts';
import type { PrimaryTarget, WriteOutcome, WriteTarget } from '../writes.ts';
import { FOLDER_FILE, FOLDER_MOVES, missingFolders, type Trash } from './records.ts';

/** The collection key whose file a record names, in the hub of `into`, or null for another file. */
function collectionKeyOf(into: PrimaryTarget, record: Pick<ChangeRecord, 'file'>): string | null {
    const path = resolve(record.file);
    const found = into.config.collections.find((one) => resolve(join(into.hub, one.file)) === path);
    return found?.key ?? null;
}

/** The text of a file, the empty text when it is not there. */
function textOf(file: string): string {
    try {
        return readFileSync(file, 'utf8');
    } catch {
        return '';
    }
}

/** Whether a folder file is as its record left it: its text, or no file for one taken away. */
function fileAsLeft(record: Change): boolean {
    const after = record.replaced?.after ?? '';
    return after === '' ? !existsSync(record.file) : textOf(record.file) === after;
}

/** Whether the row is as its record left it: there with its fields, or not there. */
function rowAsLeft(into: PrimaryTarget, key: string, record: Change): boolean {
    const held = readCollection(into.hub, into.config, key);
    if (held === null) return false;
    const now = entryOf(held, record.key);
    return record.after === null ? now === undefined : now !== undefined && same(now, record.after);
}

/** The row half of the undo: the row put back, or taken out again, by its writer. */
function rowBack(into: PrimaryTarget, key: string, record: Change): WriteOutcome | null {
    const putBack = record.after === null;
    const entry = putBack ? (record.before as Record<string, unknown>) : null;
    const taken = { key: record.key, entry, replaced: record.replaced };
    const back = putBackEntry(into.hub, into.config, key, taken);
    if (back !== null) return back;
    if (putBack) return createEntry(into.hub, into.config, key, entry ?? {});
    const held = readCollection(into.hub, into.config, key);
    const id = held === null ? null : idOfIdentity(held, record.key);
    return id === null ? null : removeEntry(into.hub, into.config, key, id);
}

/** Take away each folder an act made, innermost first, while it holds nothing. */
function emptyFoldersAway(created: readonly string[]): void {
    for (const dir of [...created].reverse()) {
        try {
            if (readdirSync(dir).length === 0) rmdirSync(dir);
        } catch {
            // A folder that is gone or holds something stays as it is.
        }
    }
}

/**
 * The undo of one folder file: a file the act wrote sent to the Trash, or one the act took away
 * written back from its record's text. Its record, or null when the file could not be moved or
 * written.
 */
async function fileBack(record: Change, trash: Trash): Promise<ChangeRecord | null> {
    const file = record.file;
    const was = record.replaced?.before ?? '';
    const now = record.replaced?.after ?? '';
    const turned = { file, key: record.key, field: record.field };
    if (was === '') {
        try {
            await trash(file, { glob: false });
        } catch {
            return null;
        }
        return {
            ...turned,
            before: record.after,
            after: record.before,
            undo: 'delete',
            replaced: { offset: 0, before: now, after: '' }
        };
    }
    const made = missingFolders(dirname(file));
    try {
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, was, { flag: 'wx' });
    } catch {
        return null;
    }
    return {
        ...turned,
        before: record.after,
        after: record.before,
        undo: 'create',
        replaced: { offset: 0, before: '', after: was },
        ...(made.length === 0 ? {} : { created: made })
    };
}

/** Send a collection file an act made to the Trash once it holds no entry. */
async function madeFileAway(
    into: PrimaryTarget,
    key: string,
    record: Change,
    trash: Trash
): Promise<void> {
    for (const made of record.created ?? []) {
        const held = readCollection(into.hub, into.config, key);
        if (held === null || held.items.length > 0 || realPath(made) !== realPath(held.file)) {
            continue;
        }
        try {
            await trash(made, { glob: false });
        } catch {
            // A file the Trash refuses stays, holding no entry.
        }
    }
}

/**
 * The records of an act split into the row of a collection file, the folder files, and the open
 * workspace file's list and primary that the delete of the primary hub's record wrote.
 */
type Act = {
    files: Change[];
    row?: { record: Change; into: PrimaryTarget; key: string };
    workspace?: Change;
};

/**
 * Whether `change` is a record of an act of records.ts or records/hub-delete.ts: a move between a
 * row and a folder, a new entry whose act wrote a file of a record's folder or made its collection
 * file, or the delete of a hub's record.
 */
export function isFolderAct(request: WriteTarget, change: Change): boolean {
    if (FOLDER_MOVES.some((kind) => kind === change.kind)) return true;
    if (change.kind !== 'new-entry' && change.kind !== 'delete-entry') return false;
    const all = request.changes === undefined ? [change] : actWith(request.changes, change);
    return all.some((one) => one.field === FOLDER_FILE || (one.created?.length ?? 0) > 0);
}

/** Whether the workspace file holds the list and the primary its record left, or there is none. */
function workspaceAsLeft(record: Change | undefined): boolean {
    if (record === undefined) return true;
    const now = foldersValueNow(record.file);
    return now.found && isDeepStrictEqual(now.value, workspaceValueShape.parse(record.after));
}

/**
 * The act `change` is a record of, its row given the target of the hub whose collection file
 * holds it, or `outside` when a row is of a file no hub of the workspace holds any more.
 */
function actOf(request: WriteTarget, change: Change): Act | 'outside' {
    const all = request.changes === undefined ? [change] : actWith(request.changes, change);
    const files: Change[] = [];
    let row: Act['row'];
    let workspace: Change | undefined;
    for (const record of all) {
        if (record.field === FOLDER_FILE) {
            files.push(record);
            continue;
        }
        if (isFoldersRecord(request.workspace, record)) {
            workspace = record;
            continue;
        }
        const into = holding(request, record.file);
        const key = into === null ? null : collectionKeyOf(into, record);
        if (into === null || key === null) return 'outside';
        row = { record, into, key };
    }
    return {
        files,
        ...(row === undefined ? {} : { row }),
        ...(workspace === undefined ? {} : { workspace })
    };
}

/** Put the workspace file's list and primary back as the act found them. */
function workspaceBack(record: Change): FoldersOutcome {
    return writeFolders(record.file, workspaceValueShape.parse(record.before));
}

/**
 * Take back one act of records.ts: `moved` while a file is not as the act left it, `outside` when
 * no hub of the workspace holds its row's file, `unwritable` when a half could not be done, and
 * otherwise the outcome of the two halves, the half that puts the entry back first.
 */
export async function undoFolderMove(
    request: WriteTarget,
    change: Change,
    trash: Trash = trashLibrary
): Promise<UndoOutcome> {
    const act = actOf(request, change);
    if (act === 'outside') return { error: 'outside' };
    const { files, row, workspace } = act;
    if (!files.every(fileAsLeft) || !workspaceAsLeft(workspace)) return { error: 'moved' };
    if (row !== undefined && !rowAsLeft(row.into, row.key, row.record)) return { error: 'moved' };
    const records: ChangeRecord[] = [];
    const changed: string[] = [];
    const doRow = (): boolean => {
        if (row === undefined) return true;
        const back = rowBack(row.into, row.key, row.record);
        if (back === null || back.changed.length === 0) return false;
        records.push(...(back.records ?? []));
        changed.push(...back.changed);
        return true;
    };
    const doFiles = async (): Promise<boolean> => {
        for (const record of files) {
            const back = await fileBack(record, trash);
            if (back === null) return false;
            records.push(back);
            changed.push(record.file);
        }
        for (const record of files) emptyFoldersAway(record.created ?? []);
        return true;
    };
    // The half that puts the entry back goes first: the row when the act took it out.
    const rowFirst = row?.record.after === null;
    const done = rowFirst ? doRow() && (await doFiles()) : (await doFiles()) && doRow();
    if (!done) return { error: 'unwritable', records };
    // The primary goes back once its hub's record is back, so it never names a folder that is no
    // hub.
    if (workspace !== undefined) {
        const back = workspaceBack(workspace);
        if ('error' in back) return { error: 'unwritable', records };
        records.push(...(back.records ?? []).map((one) => ({ ...one, key: workspace.key })));
        changed.push(workspace.file);
    }
    if (row !== undefined && !rowFirst) {
        await madeFileAway(row.into, row.key, row.record, trash);
    }
    return { found: true, changed, refused: [], records };
}
