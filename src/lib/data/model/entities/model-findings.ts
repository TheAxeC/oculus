// Layer 1, data. The shape of a finding, one problem in one file that a source reports and carries,
// and the record it is about. Every source, watcher and check that raises a finding uses it, and
// data/model/index.ts is the facade.

import type { Id } from './model-entities.ts';

/** The record a finding is about, if one: its hub's name, its collection's key and its key. */
export type FindingRecord = { hub: string; collection: string; id: Id };

/** One problem in one file, reported and carried; never thrown, never repaired by a source. */
export type Finding = {
    /** Absolute path of the file the problem is in. */
    file: string;
    /** The key, entry or folder the problem is about; empty when it is about the whole file. */
    key: string;
    message: string;
    /** The line of the file the problem is on, counted from 1, when the check knows it. */
    line?: number;
    record?: FindingRecord;
    /** The catalog key and arguments the message is worded from, which its signature reads. */
    worded?: { id: string; args: readonly string[] };
    /** The folder of the app, or of a folder refused as one, an apps finding is about. */
    appFolder?: string;
};
