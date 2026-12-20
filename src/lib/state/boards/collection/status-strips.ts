// Layer 2, client state, pure. A collection view's entries grouped by their status, one strip per
// status word, for the collection whose schema declares a status field: the strips of the field's
// options in the options' order, then a strip per word the entries carry that no option names, in
// the order the entries first carry it, then the entries with no status in a last strip. Only a
// strip holding an entry is made, so a status none of the entries the bar keeps carries draws no
// strip. A collection whose schema has no status field is not grouped. It reads the entry's status
// and the schemas' status field as the bar does (bar.ts), from here.

import {
    optionKeys,
    optionLabel,
    type Entry,
    type SchemaField
} from '../../../data/model/index.ts';
import { STATUS_FIELD } from './index.ts';

/** The entry's status word, the empty text for none. */
export function statusOf(entry: Entry): string {
    const status = entry.fields[STATUS_FIELD];
    return typeof status === 'string' ? status.trim() : '';
}

/** The status field of the schemas, the first that names one. */
export function statusField(
    schemas: readonly (readonly SchemaField[] | undefined)[]
): SchemaField | undefined {
    return schemas.flatMap((schema) => schema ?? []).find((one) => one.field === STATUS_FIELD);
}

/**
 * One strip: its status word (the empty text for the entries with no status), the words its
 * heading shows (the option's label, or null for the strip of the entries with no status, whose
 * heading the view words) and the items it holds, in the order they were handed.
 */
export type StatusStrip<T> = { status: string; label: string | null; items: T[] };

/**
 * The strips of `items`, each read as an entry through `entryOf`, or null when no schema declares a
 * status field.
 */
export function statusStrips<T>(
    items: readonly T[],
    entryOf: (item: T) => Entry,
    schemas: readonly (readonly SchemaField[] | undefined)[]
): StatusStrip<T>[] | null {
    const field = statusField(schemas);
    if (field === undefined) return null;
    const held = new Map<string, T[]>();
    for (const item of items) {
        const status = statusOf(entryOf(item));
        held.set(status, [...(held.get(status) ?? []), item]);
    }
    const options = optionKeys(field);
    const others = [...held.keys()].filter((one) => one !== '' && !options.includes(one));
    return [...new Set([...options, ...others, ''])].flatMap((status) => {
        const kept = held.get(status);
        if (kept === undefined) return [];
        const label = status === '' ? null : optionLabel(field, status);
        return [{ status, label, items: kept }];
    });
}
