// Layer 1, data, pure. The record a check names on a finding it raises about one record of one
// hub's files, and the finding's field that carries it.

import type { FindingRecord, Id } from '../../model/index.ts';

/**
 * The record of one hub's files a check names, before the merge writes the hub's name into it: the
 * empty hub name, the collection and the key.
 */
export function recordAbout(collection: string, id: Id): FindingRecord {
    return { hub: '', collection, id };
}

/**
 * The `record` field of a finding about `record`, and no field for none, so a finding about no
 * record carries no key of it on the wire or in a comparison.
 */
export function recordPart(record: FindingRecord | undefined): { record?: FindingRecord } {
    return record === undefined ? {} : { record };
}
