// Layer 2, server. A field of a collection entry and a section of the career file, each written
// into the file so that only the bytes that differ change.
//
// Both reach their values through the merge the manifest writer uses too
// (core/files/yaml/yaml-merge.ts): a value the file holds is merged into the text there, key by key
// and row by row, so a sub-field or a row the reader did not touch keeps the text the file wrote it
// in. What is decided here is where a field or a section the file has not got goes, and that an
// empty section is taken out.

import { isMap as isYamlMap } from 'yaml';
import { pairOf } from '../../../data/helpers/files/yaml/yaml-ranges.ts';
import { isMap } from '../../../data/helpers/guards.ts';
import { sameValue } from '../../core/files/yaml/yaml-edit.ts';
import type { EditResult, Refusal } from '../../core/files/yaml/yaml-edit.ts';
import { addKey, mergeValue, removeKey } from '../../core/files/yaml/yaml-merge.ts';
import { REFUSALS, said, why } from '../../core/files/yaml/why.ts';
import { isBlockValue, renderBlockMap } from '../../core/files/yaml/yaml-values.ts';
import type { FieldValue } from '../../core/files/yaml/yaml-values.ts';
import {
    appendField,
    asJs,
    document,
    fail,
    locate,
    refuseAll,
    settled,
    type Change,
    type Written
} from './lines.ts';

/** Whether a value leaves nothing to write: null, an empty list or an empty map. */
function isEmptyValue(value: unknown): boolean {
    if (value === null || value === undefined) return true;
    if (Array.isArray(value)) return value.length === 0;
    return isMap(value) && Object.keys(value).length === 0;
}

/**
 * One field of one collection entry written into the text, or the reason it was not. `null` takes
 * the field out, and any other value is merged into the one the entry holds. A field the entry has
 * not got goes on lines of its own at the end of the entry, and between the braces of an entry
 * written as a flow map, since a line of its own would stand outside that entry.
 */
export function applyEntryField(
    text: string,
    ident: string,
    value: string,
    field: string,
    wanted: FieldValue
): Written {
    const found = locate(text, ident, value);
    if (found === null) return fail(REFUSALS.entryNotInFile);
    const entry = [found.list, found.index];
    if (wanted === null) return removeKey(text, entry, field);
    if (pairOf(found.node, field) !== undefined) return mergeValue(text, [...entry, field], wanted);
    return found.node.flow === true
        ? addKey(text, entry, field, wanted)
        : appendField(text, found, field, wanted);
}

/**
 * Top-level sections of a map document set to the given values, each merged into the section there
 * (a new one is written at the end of the file, an empty one takes the section out), and every
 * other line and comment of the file left as it is. A section the document already holds that
 * value for is not written. The result parses again to the document with exactly those sections
 * changed, or nothing is written.
 */
export function setSections(
    source: string,
    fields: Record<string, unknown>,
    catalog: Record<string, string>
): EditResult {
    const names = Object.keys(fields);
    const current = asJs(source);
    if (!isMap(current)) return refuseAll(source, names, why(REFUSALS.fileNoParse), catalog);
    let text = source;
    const changed: string[] = [];
    const refused: Refusal[] = [];
    const applied: Change[] = [];
    for (const [name, raw] of Object.entries(fields)) {
        if (!isBlockValue(raw)) {
            refused.push({ field: name, reason: said(catalog, why(REFUSALS.notAFieldValue)) });
            continue;
        }
        const empty = isEmptyValue(raw);
        if (sameValue(empty ? null : raw, current[name]) || (empty && isEmptyValue(current[name])))
            continue;
        const root = document(text)?.contents;
        if (root === undefined || !isYamlMap(root))
            return refuseAll(source, names, why(REFUSALS.fileNoParse), catalog);
        let out: Written;
        if (empty) {
            out = removeKey(text, [], name);
        } else if (pairOf(root, name) === undefined) {
            out = { text: `${text.replace(/\n*$/, '\n')}${renderBlockMap({ [name]: raw }, 0)}\n` };
        } else {
            out = mergeValue(text, [name], raw);
        }
        if ('why' in out) {
            refused.push({ field: name, reason: said(catalog, out.why) });
            continue;
        }
        text = out.text;
        changed.push(name);
        applied.push(empty ? { path: [name], remove: true } : { path: [name], value: raw });
    }
    return settled(source, text, applied, names, changed, refused, catalog);
}
