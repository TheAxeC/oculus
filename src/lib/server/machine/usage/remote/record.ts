// Layer 2, server. The record of the folders the reader connected to Remote Control, each with its
// account's folder and the account's label, which names it in a workspace whose settings do not
// have the account: `remote-control.json` of the state folder (`~/.oculus`). Oculus alone writes
// it, and the Oculus servers of one machine share it, so it is read again at each use. A record
// that is missing holds no folder; one that is there and does not parse, or is not this shape, is
// `unreadable`: it serves no folder, and it is never written over.
//
// A change of the record, and of the sessions that follow from it, is made under a lock file
// beside it, so a folder one server disconnects is not started by another that read it a moment
// ago.

import { mkdirSync } from 'node:fs';
import { dirname, isAbsolute, join } from 'node:path';
import { uniqBy } from 'lodash-es';
import { z } from 'zod';
import {
    dropLock,
    readJsonChecked,
    renewLock,
    takeLock,
    writeJsonAtomic,
    type LockWaits
} from '../../../core/json.ts';

/** The name of the record inside the state folder. */
const RECORD_NAME = 'remote-control.json';

/**
 * One folder of the record: its account's folder and the folder served, as absolute paths, and the
 * label the settings gave the account when they last held it.
 */
export type RemoteEntry = { account: string; label: string; folder: string };

const pathShape = z.string().refine(isAbsolute);
const recordShape = z.object({
    folders: z.array(z.object({ account: pathShape, label: z.string(), folder: pathShape }))
});

/** The record's file in a state folder. */
export function recordFile(stateFolder: string): string {
    return join(stateFolder, RECORD_NAME);
}

/**
 * The folders of the record in their order, one written twice for an account given once, or null
 * for a file that is there and does not read.
 */
export function readRecord(file: string): RemoteEntry[] | null {
    const read = readJsonChecked(file);
    if (!read.ok) return null;
    if (read.value === undefined) return [];
    const record = recordShape.safeParse(read.value);
    if (!record.success) return null;
    return uniqBy(record.data.folders, (one) => JSON.stringify([one.account, one.folder]));
}

/** Write the record whole. Throws when the file cannot be written. */
export function writeRecord(file: string, folders: readonly RemoteEntry[]): void {
    writeJsonAtomic(file, { folders });
}

/** How often a holder of the record's lock renews it. */
const RENEW_MS = 1000;

/**
 * Run `work` while this process holds the record's lock, renewed as long as it runs, and answer
 * what it answers. Throws when the lock cannot be made, or is not had within `waits`.
 */
export async function withRecord<T>(
    file: string,
    waits: LockWaits,
    work: () => Promise<T>
): Promise<T> {
    const lock = `${file}.lock`;
    mkdirSync(dirname(file), { recursive: true });
    const taken = await takeLock(lock, waits, 'remote control');
    if (!taken.ok) throw new Error(taken.reason);
    const renewing = setInterval(() => renewLock(lock), RENEW_MS);
    try {
        return await work();
    } finally {
        clearInterval(renewing);
        dropLock(lock);
    }
}
