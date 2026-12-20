// Layer 2, server. Delete of a hub's record, the hubs record its folder's `project.yml` holds (or
// its `.oculus/project.yml`): the file goes to the Trash and the folder stays, no longer a hub at
// the next read. When the workspace's `primary:` names the hub, the line goes in the same write, as
// removing the folder holding the primary takes it (writes/config/lists/folders.ts). The act holds
// the record of the folder file, with its text, and the record of the workspace file when the
// primary went, and its undo (records/record-undo.ts) writes the file back first and the primary
// second.

import { readFileSync, writeFileSync } from 'node:fs';
import trashLibrary from 'trash';
import { parse } from 'yaml';
import { isMap } from '../../../data/helpers/guards.ts';
import { recordIdOf } from '../../../data/model/index.ts';
import { hubRecordIn } from '../../../data/sources/records/hub-list.ts';
import type { ChangeRecord } from '../../core/changes.ts';
import type { OpenWorkspace } from '../../files/workspace/open.ts';
import { dropPrimary } from '../writes/config/lists/folders.ts';
import type { PrimaryTarget, WriteOutcome } from '../writes.ts';
import { FOLDER_FILE, type Trash } from './records.ts';

/**
 * Send the hubs record `id` of the hub of `into` to the Trash, and take the workspace's primary
 * out when it names that hub. A primary that cannot be written puts the file back as it was and
 * answers `unwritable`.
 */
export async function deleteHubRecord(
    into: PrimaryTarget,
    open: OpenWorkspace | undefined,
    id: string,
    trash: Trash = trashLibrary
): Promise<WriteOutcome | { error: 'unwritable' }> {
    const held = hubRecordIn(into.hub);
    if (held === null || recordIdOf(held.id) !== id) {
        return { found: false, changed: [], refused: [] };
    }
    const text = readFileSync(held.file, 'utf8');
    const data: unknown = parse(text);
    await trash(held.file, { glob: false });
    const dropped = open === undefined ? null : dropPrimary(open, id);
    if (dropped !== null && 'error' in dropped) {
        writeFileSync(held.file, text, { flag: 'wx' });
        return { error: 'unwritable' };
    }
    const gone: ChangeRecord = {
        file: held.file,
        key: id,
        field: FOLDER_FILE,
        before: isMap(data) ? data : {},
        after: null,
        undo: 'delete',
        replaced: { offset: 0, before: text, after: '' }
    };
    return {
        found: true,
        changed: [held.file, ...(dropped?.changed ?? [])],
        refused: [],
        id,
        // The workspace file's record carries the hub's key too: the log reads both as one act.
        records: [gone, ...(dropped?.records ?? []).map((one) => ({ ...one, key: id }))]
    };
}
