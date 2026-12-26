// Layer 2, server. The surgical manifest edit: one field's bytes are replaced and no others.
//
// The manifests are hand-written YAML with comments, alignment and a style per file, so the file is
// never serialised whole: parseDocument gives every node its byte range in the source, and the edit
// rewrites the bytes of the one value, inserts the lines of a key that is not there, or removes the
// lines of a key that is being cleared. A list of rows is merged row by row (yaml-merge.ts), so a
// row that stays the same keeps its bytes. Everything else is copied through untouched.
//
// The result is verified here, before anything reaches disk: the new text must parse, and parsed it
// must equal the old document with exactly the requested fields applied. When it does not, the
// source comes back unchanged with every field refused, so a bad edit is a refusal rather than a
// damaged manifest.
//
// An edit that takes one piece of text out and puts none in, a field cleared or a row removed,
// leaves that text behind in the answer: setFields reports the characters removed, the index they
// stood at in the text the write left and the rest of that line, and insertRemoved
// (writes/restore.ts) puts them back at the place of that line which keeps the document what the
// earlier value says it was, under the same check. For whole lines, when no place of that line
// passes, every other line start is tried, nearest first; text taken from inside a line tries only
// the places of that line. That is how an undo gives a cleared field or a removed row back as it
// was written, comments, quoting and block style included.
//
// The values a write may carry and how they are written as text are yaml-values.ts, and where a
// node stands in its text is data/helpers/files/yaml/yaml-ranges.ts.
//
// Nothing is thrown. A path this cannot write is a refusal with a reason, which is what the write
// route hands back to the page.
//
// A parsed value is taken for a map by data/helpers/guards.ts's `isMap`, and the yaml library's own
// node test is imported as `isYamlMap`.

import { isDeepStrictEqual } from 'node:util';
import { isMap as isYamlMap, isScalar, isSeq, parseDocument } from 'yaml';
import type { Node, Pair, Scalar, YAMLMap } from 'yaml';
import { z } from 'zod';
import { isMap } from '../../../../data/helpers/guards.ts';
import type { RemovedText } from '../../changes.ts';
import { unchanged } from '../../../../data/shapes/shapes.ts';
import {
    isBlockMap,
    isBlockScalar,
    PLAIN,
    isPlainList,
    itemStyles,
    renderBlock,
    renderBlockMap,
    renderFlowList,
    renderFlowValue,
    renderMetalist
} from './yaml-values.ts';
import type { BlockMap, FieldValue, RowList, ScalarMap } from './yaml-values.ts';
import { renderScalar } from '../../../../data/helpers/files/yaml/collection-text.ts';
import { draftOf, put, writtenOf } from './draft.ts';
import type { Splice, Written } from './draft.ts';
import { cutItem, insertItem } from './flow-edit.ts';
import { fillKey, mergeValue } from './yaml-merge.ts';
import { REFUSALS, said, why } from './why.ts';
import type { Why } from './why.ts';
import {
    DEFAULT_INDENT,
    columnOf,
    lineEndAfter,
    lineStart,
    mapIndent,
    pairEnd,
    pairOf,
    rangeOf,
    valueEnd
} from '../../../../data/helpers/files/yaml/yaml-ranges.ts';

/** One field that was not written, and why. */
export type Refusal = { field: string; reason: string };

export type EditResult = {
    /** The new text, or the source unchanged when nothing was written. */
    text: string;
    /** The fields whose bytes changed, in the order they were given. */
    changed: string[];
    refused: Refusal[];
};

/**
 * What `setFields` answers: an `EditResult`, and for each changed field whose edit took one piece
 * of text out and put none in, the text it took out (`removed`). Any other field has no entry
 * in `removed`, and nothing is reported when the write is refused.
 */
export type SetFieldsResult = EditResult & {
    removed: Record<string, RemovedText>;
    /** The edits in the order they were made, each with the text before it and after it. */
    steps: FieldStep[];
};

/** The edit of one field in a write of several: the whole text before it and after it. */
type FieldStep = { field: string; before: string; after: string };

/** The lists the tree writes in the block style; every other list is written flow. */
export const BLOCK_LISTS = ['results', 'ideas'];

/**
 * The yaml library's name of the double-quoted style: the style of a block list written where
 * there was none, and of the fields `setFields`'s `quoted` names.
 */
const QUOTE_DOUBLE = 'QUOTE_DOUBLE';

type Parsed = Record<string, unknown>;

/** One edit that was made, kept so the verification can apply it to the parsed source. */
type Applied = { path: string[]; value: FieldValue };

function fail(key: string, ...args: (string | number)[]): Written {
    return { why: why(key, ...args) };
}

/** The document as plain values, or null when it does not parse or is not a map of keys. */
export function safeParse(text: string): Parsed | null {
    let parsed: unknown;
    try {
        const doc = parseDocument(text);
        if (doc.errors.length > 0) return null;
        parsed = doc.toJS();
    } catch {
        return null;
    }
    return isMap(parsed) ? parsed : null;
}

/** The dotted name split into its segments, or null when it is not a name this can write. */
export function pathOf(field: string): string[] | null {
    const parts = field.split('.');
    if (parts.length > 2) return null;
    if (parts.some((part) => part === '')) return null;
    return parts;
}

/** The value a path holds in a parsed document, or undefined when nothing is there. */
function currentValue(data: Parsed, path: string[]): unknown {
    const top = data[path[0]];
    if (path.length === 1) return top;
    return isMap(top) ? top[path[1]] : undefined;
}

/**
 * Whether a text value the manifest already holds is still to be written for its quoting: the
 * write names a `style` and the held scalar at `path` is written in another one.
 */
function restyled(text: string, path: string[], value: unknown, style?: string): boolean {
    if (style === undefined || typeof value !== 'string') return false;
    const node: unknown = parseDocument(text).getIn(path, true);
    return isScalar(node) && node.type !== style;
}

/** Whether a value is the one the manifest already holds; absent and null are one thing. */
export function sameValue(next: unknown, current: unknown): boolean {
    if (next === null || next === undefined) return current === null || current === undefined;
    return isDeepStrictEqual(next, current);
}

/** One row of a list, tested as given: a map whose values are all plain. */
const rowShape = z.custom<ScalarMap>(
    (row) => isMap(row) && Object.values(row).every(isBlockScalar)
);

/**
 * One item of a list a file may hold: a plain value (a text, a number, a flag or null), or a row.
 */
const heldItemShape = z.custom<RowList[number]>(
    (item) => isBlockScalar(item) || rowShape.safeParse(item).success
);

/** The shapes of a value that is no list and no map. */
const PLAIN_SHAPES = [z.null(), z.string(), z.boolean(), z.number()] as const;

/** Any map whose values are block values, a `Date` and a `Map` included, answered as given. */
const mapShape = z.custom<BlockMap>(isBlockMap);

/**
 * The shapes a write may carry, tried in this order: null, text, a boolean, a finite number, a list
 * of strings, a list of rows, and a block map. A list and a map are answered as given.
 */
const fieldValueShape = z.union([
    ...PLAIN_SHAPES,
    unchanged(z.array(z.string())),
    unchanged(z.array(rowShape)),
    mapShape
]) satisfies z.ZodType<FieldValue>;

/**
 * The shapes a file may hold and an undo may put back: those of a write, and a list of any plain
 * values and rows.
 */
const heldValueShape = z.union([
    ...PLAIN_SHAPES,
    unchanged(z.array(heldItemShape)),
    mapShape
]) satisfies z.ZodType<FieldValue>;

/** The value as one of the shapes a write may carry, or undefined when it is none of them. */
export function asFieldValue(raw: unknown): FieldValue | undefined {
    const parsed = fieldValueShape.safeParse(raw);
    return parsed.success ? parsed.data : undefined;
}

/** The value as one a file may hold, or undefined when it is none: what an undo puts back. */
export function asHeldValue(raw: unknown): FieldValue | undefined {
    const parsed = heldValueShape.safeParse(raw);
    return parsed.success ? parsed.data : undefined;
}

/** Replace a slice of the text. */
export function splice(text: string, from: number, to: number, insert: string): string {
    return text.slice(0, from) + insert + text.slice(to);
}

/** A slice of the text replaced, with the splice that was made. */
function spliced(text: string, from: number, to: number, insert: string): Written {
    const draft = draftOf(text);
    put(draft, from, to, insert);
    return writtenOf(draft, null);
}

/**
 * Write a value over the bytes of an existing one. A list keeps the style the file has it in: a
 * flow list stays flow and a block list stays block, at its own indentation. An empty value
 * (`venue:` with nothing after it) is a zero-width range, so the rendering is inserted there and
 * given the space the colon has not got. `style` is the quoting a string is written in when the
 * caller knows the node's own would not read back, as a plain string inside a flow map.
 */
export function replaceValue(
    text: string,
    node: Node,
    value: Exclude<FieldValue, null>,
    style?: string
): Written {
    const range = rangeOf(node);
    if (range === null) return fail(REFUSALS.valueNoPlace);
    const start = range[0];
    const end = valueEnd(node);
    const block = Array.isArray(value) && isSeq(node) && node.flow !== true && value.length > 0;
    let rendered: string;
    if (isBlockMap(value)) {
        const block = isYamlMap(node) && node.flow !== true;
        const indent = block
            ? columnOf(text, start)
            : text.slice(lineStart(text, start), start).length -
              text.slice(lineStart(text, start), start).trimStart().length +
              DEFAULT_INDENT;
        rendered = `${block ? '' : `\n${' '.repeat(indent)}`}${renderBlockMap(value, indent)}`;
    } else if (isPlainList(value)) {
        const styles = itemStyles(node);
        rendered = block
            ? renderBlock(value, columnOf(text, start), styles)
            : renderFlowList(value, styles);
    } else if (Array.isArray(value)) {
        rendered = renderMetalist(value, columnOf(text, start));
    } else {
        rendered = renderScalar(value, style ?? (isScalar(node) ? node.type : undefined));
        if (rendered.includes('\n')) return fail(REFUSALS.valueOneLine);
    }
    if (start === end && text[start - 1] !== ' ' && text[start - 1] !== '\n') {
        rendered = ` ${rendered}`;
    }
    return spliced(text, start, end, rendered);
}

/** Remove the whole lines a pair occupies, its trailing comment with them. */
export function removePair(text: string, pair: Pair<Scalar, Node>): Written {
    const key = rangeOf(pair.key);
    const end = pairEnd(pair);
    if (key === null || end === null) return fail(REFUSALS.keyNoPlace);
    const to = Math.min(text.length, lineEndAfter(text, end) + 1);
    return spliced(text, lineStart(text, key[0]), to, '');
}

/** Remove one key of a flow map, with its comma and the comment after it (flow-edit.ts). */
export function removeFlowChild(text: string, map: YAMLMap, index: number): Written {
    const draft = draftOf(text);
    return writtenOf(draft, cutItem(draft, map, index));
}

/** Add one key after the last of a flow map, its value given as `renderFlowValue` writes it. */
function insertFlowChild(text: string, map: YAMLMap, name: string, rendered: string): Written {
    const draft = draftOf(text);
    const found = insertItem(draft, map, map.items.length - 1, `${name}: ${rendered}`);
    return writtenOf(draft, found);
}

/** Add one key to a block map, on a new line at the map's own indentation. */
function insertBlockChild(
    text: string,
    map: YAMLMap,
    name: string,
    value: Exclude<FieldValue, null>,
    step: number,
    style?: string
): Written {
    const range = rangeOf(map);
    if (range === null || map.items.length === 0) return fail(REFUSALS.mapNoPlace);
    const lines = keyLines(name, value, columnOf(text, range[0]), step, style);
    if (lines === null) return fail(REFUSALS.valueOneLine);
    const at = lineEndAfter(text, valueEnd(map));
    return spliced(text, at, at, `\n${lines}`);
}

/**
 * A value as it is written after `key:` on one line, or null when it cannot be. `style` is the
 * quoting a string is written in when the write names one (`setFields`'s `quoted`).
 */
function renderOneLine(value: Exclude<FieldValue, null>, style?: string): string | null {
    if (isBlockMap(value) || (Array.isArray(value) && !isPlainList(value))) return null;
    const rendered = isPlainList(value) ? renderFlowList(value) : renderScalar(value, style);
    return rendered.includes('\n') ? null : rendered;
}

/**
 * A key and its value as the lines a block map holds them in, the key at `column`: a list of rows
 * as a block list a step further in, every other value on the key's line; null for a value that
 * does not fit there.
 */
function keyLines(
    name: string,
    value: Exclude<FieldValue, null>,
    column: number,
    step: number,
    style?: string
): string | null {
    const key = `${' '.repeat(column)}${name}:`;
    if (Array.isArray(value) && !isPlainList(value)) {
        const inner = column + step;
        return `${key}\n${' '.repeat(inner)}${renderMetalist(value, inner)}`;
    }
    const rendered = renderOneLine(value, style);
    return rendered === null ? null : `${key} ${rendered}`;
}

/** Insert one already-rendered block of lines after the last top-level key. */
function appendLines(text: string, root: YAMLMap, lines: string): Written {
    if (root.items.length === 0) {
        const lead = text.length === 0 || text.endsWith('\n') ? '' : '\n';
        return spliced(text, text.length, text.length, `${lead}${lines}\n`);
    }
    const end = pairEnd(root.items[root.items.length - 1] as Pair<Scalar, Node>);
    if (end === null) return fail(REFUSALS.noLastKey);
    const at = lineEndAfter(text, end);
    return spliced(text, at, at, `\n${lines}`);
}

/** Add one top-level key: on the key's own line, or as a block list under it. */
function appendTop(
    text: string,
    root: YAMLMap,
    name: string,
    value: Exclude<FieldValue, null>,
    style?: string
): Written {
    const indent = mapIndent(root, text);
    if (isBlockMap(value)) {
        const pad = ' '.repeat(indent);
        return appendLines(text, root, `${name}:\n${pad}${renderBlockMap(value, indent)}`);
    }
    if (isPlainList(value) && value.length > 0 && BLOCK_LISTS.includes(name)) {
        // Every `results` and `ideas` item on the tree is a double-quoted string, so a list written
        // where there was none is written the way the ones beside it are.
        const pad = ' '.repeat(indent);
        const items = renderBlock(value, indent, [QUOTE_DOUBLE]);
        return appendLines(text, root, `${name}:\n${pad}${items}`);
    }
    const lines = keyLines(name, value, 0, indent, style);
    return lines === null ? fail(REFUSALS.valueOneLine) : appendLines(text, root, lines);
}

/** Whether a value to write, or the value the file holds in its place, is a list with a row. */
function isRowEdit(value: FieldValue, held: Node | null): boolean {
    return (
        (Array.isArray(value) && value.some(isMap)) || (isSeq(held) && held.items.some(isYamlMap))
    );
}

/**
 * A value written over the one a key of `map` holds. A list of rows, and between braces any value
 * whose quoting the write does not name, goes through the merge, which writes a text there so that
 * a comma or a brace in it does not end it.
 */
function writeOver(
    text: string,
    path: string[],
    map: YAMLMap,
    held: Node | null,
    value: Exclude<FieldValue, null>,
    style?: string
): Written {
    if (isRowEdit(value, held) || (map.flow === true && style === undefined)) {
        return mergeValue(text, path, value);
    }
    return held === null ? fail(REFUSALS.keyNoValue) : replaceValue(text, held, value, style);
}

/** A pair of a map taken out: its item between braces, else the lines it takes. */
function removeChild(text: string, map: YAMLMap, pair: Pair<Scalar, Node>): Written {
    return map.flow === true
        ? removeFlowChild(text, map, map.items.indexOf(pair))
        : removePair(text, pair);
}

/**
 * One field written into the text, or the reason it was not. Every case of the write rule is here:
 * an existing scalar, an existing list in its own style, a list of rows, which is merged row by row
 * (yaml-merge.ts), a nested key, a key that is not there, a map that is not there or holds nothing,
 * and a clear. `style` is the quoting a string value is written in, new or held, when the write
 * names one; with none, a held scalar keeps its own and a new one is plain.
 */
function applyOne(text: string, path: string[], value: FieldValue, style?: string): Written {
    const doc = parseDocument(text);
    if (doc.errors.length > 0) return fail(REFUSALS.manifestNoParse);
    const root = doc.contents;
    if (root === null || !isYamlMap(root)) return fail(REFUSALS.manifestNotMap);

    const top = pairOf(root, path[0]);

    if (path.length === 1) {
        if (value === null) {
            return top === undefined ? fail(REFUSALS.keyNotThere) : removeChild(text, root, top);
        }
        if (top === undefined) {
            return root.flow === true
                ? insertFlowChild(text, root, path[0], renderFlowValue(value, style ?? PLAIN))
                : appendTop(text, root, path[0], value, style);
        }
        return writeOver(text, path, root, top.value, value, style);
    }

    const [parent, child] = path;
    const indent = mapIndent(root, text);

    if (top === undefined) {
        if (value === null) return fail(REFUSALS.keyNotThere);
        if (root.flow === true) {
            const map = `{ ${child}: ${renderFlowValue(value, style ?? PLAIN)} }`;
            return insertFlowChild(text, root, parent, map);
        }
        const lines = keyLines(child, value, indent, indent, style);
        if (lines === null) return fail(REFUSALS.valueOneLine);
        return appendLines(text, root, `${parent}:\n${lines}`);
    }
    const holder = top.value;
    if (holder === null) return fail(REFUSALS.keyNoValue);

    if (isScalar(holder) && holder.value === null && value !== null) {
        if (root.flow === true) return mergeValue(text, [parent], { [child]: value });
        if (keyLines(child, value, 0, indent, style) === null) return fail(REFUSALS.valueOneLine);
        const linesAt = (at: number): string => keyLines(child, value, at, indent, style) ?? '';
        return fillKey(text, [parent], linesAt);
    }

    if (isYamlMap(holder)) {
        const pair = pairOf(holder, child);
        if (value === null) {
            if (pair === undefined) return fail(REFUSALS.keyNotThere);
            // A map with nothing left in it is not a map, so the parent goes with its last key
            // rather than being left behind as an empty one.
            if (holder.items.length === 1) return removeChild(text, root, top);
            return removeChild(text, holder, pair);
        }
        if (pair === undefined) {
            return holder.flow === true
                ? insertFlowChild(text, holder, child, renderFlowValue(value, style ?? PLAIN))
                : insertBlockChild(text, holder, child, value, indent, style);
        }
        return writeOver(text, path, holder, pair.value, value, style);
    }

    return fail(REFUSALS.parentNotMap, parent);
}

/** The parsed document with one path set or cleared, which is what the new text must equal. */
export function expect(data: Parsed, path: string[], value: FieldValue): void {
    if (path.length === 1) {
        // eslint-disable-next-line @typescript-eslint/no-dynamic-delete -- a Map here would change the shape every reader of this record depends on
        if (value === null) delete data[path[0]];
        else data[path[0]] = value;
        return;
    }
    const [parent, child] = path;
    const held = data[parent];
    if (value === null) {
        if (!isMap(held)) return;
        const rest = { ...held };
        // eslint-disable-next-line @typescript-eslint/no-dynamic-delete -- a Map here would change the shape every reader of this record depends on
        delete rest[child];
        // eslint-disable-next-line @typescript-eslint/no-dynamic-delete -- a Map here would change the shape every reader of this record depends on
        if (Object.keys(rest).length === 0) delete data[parent];
        else data[parent] = rest;
        return;
    }
    if (isMap(held)) {
        held[child] = value;
        return;
    }
    data[parent] = { [child]: value };
}

/**
 * One top-level key written under another name, in the bytes of the key itself.
 *
 * Only the key token is replaced, so the value, the comment on the line, the position of the key
 * among its neighbours and every other byte of the file are the ones the file already had. A file
 * that does not hold the old key is not a change and is not a refusal. A file that already holds
 * the new key is refused, since the rename would put two keys of one name in one map.
 *
 * The result is verified the way setFields verifies its own: the new text must parse to the old
 * document with the one key moved, and anything else comes back as the source unchanged.
 */
export function renameKey(
    source: string,
    from: string,
    to: string,
    catalog: Record<string, string>
): EditResult {
    const refusal = (found: Why): EditResult => ({
        text: source,
        changed: [],
        refused: [{ field: from, reason: said(catalog, found) }]
    });
    const doc = parseDocument(source);
    if (doc.errors.length > 0) return refusal(why(REFUSALS.manifestNoParse));
    const root = doc.contents;
    if (root === null || !isYamlMap(root)) return refusal(why(REFUSALS.manifestNotMap));
    const pair = pairOf(root, from);
    if (pair === undefined) return { text: source, changed: [], refused: [] };
    if (pairOf(root, to) !== undefined) return refusal(why(REFUSALS.keyAlreadyThere, to));
    const range = rangeOf(pair.key);
    if (range === null) return refusal(why(REFUSALS.keyNoPlace));

    const text = splice(source, range[0], range[1], renderScalar(to, pair.key.type));
    const after = safeParse(text);
    const wanted = safeParse(source);
    if (after === null || wanted === null) return refusal(why(REFUSALS.unverified));
    wanted[to] = wanted[from];
    // eslint-disable-next-line @typescript-eslint/no-dynamic-delete -- a Map here would change the shape every reader of this record depends on
    delete wanted[from];
    if (!isDeepStrictEqual(after, wanted)) return refusal(why(REFUSALS.unverified));
    return { text, changed: [from], refused: [] };
}

/**
 * Where the point at which a field's text was removed stands after a later splice of the same
 * write: a splice that ends at or before the point moves it by the change in length, one whose span
 * holds the point moves it to the span's start, and one after it leaves it.
 */
function moved(point: number, cut: Splice): number {
    if (cut.to <= point) return point + cut.length - (cut.to - cut.from);
    return cut.from < point ? cut.from : point;
}

/** The text of a file from an index to the end of its line, the line break not included. */
export function lineFrom(text: string, at: number): string {
    const end = text.indexOf('\n', at);
    return text.slice(at, end < 0 ? text.length : end);
}

/** The path of a field a write may set, or the reason it may not. */
export function settable(field: string): { path: string[] } | { why: Why } {
    const path = pathOf(field);
    if (path === null) return { why: why(REFUSALS.notAFieldName) };
    return { path };
}

/**
 * Set every field of a manifest's text, each in the bytes of its own value.
 *
 * A field whose value the manifest already holds is not a change and is not written. A field this
 * cannot write is refused with a reason and nothing else is affected by it. When the result fails
 * to parse, or parses to anything but the source with exactly these fields applied, nothing is
 * written at all: the source comes back with every field refused.
 *
 * The text of a field whose edit is one removal is taken where the splice is made, and its index is
 * carried through the edits that follow it in the same write, so `removed` names the place in the
 * text that is answered.
 *
 * A text value of a field `quoted` names is written in double quotes, whether its key is new or
 * held, so a value such as a commit hash is read back as text whatever its characters; a held
 * value equal to it but written in another quoting is written again in double quotes.
 */
export function setFields(
    source: string,
    fields: Record<string, unknown>,
    catalog: Record<string, string>,
    quoted: readonly string[] = []
): SetFieldsResult {
    const changed: string[] = [];
    const refused: Refusal[] = [];
    const applied: Applied[] = [];
    const points = new Map<string, { offset: number; text: string }>();
    const steps: FieldStep[] = [];

    const base = safeParse(source);
    if (base === null) {
        for (const field of Object.keys(fields)) {
            refused.push({ field, reason: said(catalog, why(REFUSALS.manifestNoParse)) });
        }
        return { text: source, changed, refused, removed: {}, steps: [] };
    }

    let text = source;
    for (const [field, raw] of Object.entries(fields)) {
        const allowed = settable(field);
        if ('why' in allowed) {
            refused.push({ field, reason: said(catalog, allowed.why) });
            continue;
        }
        const { path } = allowed;
        const parsed = asHeldValue(raw);
        if (parsed === undefined) {
            refused.push({ field, reason: said(catalog, why(REFUSALS.notAFieldValue)) });
            continue;
        }
        const current = currentValue(base, path);
        const value = isBlockMap(parsed) && Object.keys(parsed).length === 0 ? null : parsed;
        const style = quoted.includes(field) ? QUOTE_DOUBLE : undefined;
        if (sameValue(value, current) && !restyled(text, path, value, style)) continue;
        const out = applyOne(text, path, value, style);
        if ('why' in out) {
            refused.push({ field, reason: said(catalog, out.why) });
            continue;
        }
        for (const point of points.values()) {
            for (const one of out.splices) point.offset = moved(point.offset, one);
        }
        const [first] = out.splices;
        if (out.splices.length === 1 && first.length === 0 && first.to > first.from) {
            points.set(field, { offset: first.from, text: text.slice(first.from, first.to) });
        }
        steps.push({ field, before: text, after: out.text });
        text = out.text;
        changed.push(field);
        applied.push({ path, value });
    }

    if (changed.length === 0) return { text: source, changed, refused, removed: {}, steps: [] };

    const after = safeParse(text);
    const wanted = safeParse(source);
    if (after !== null && wanted !== null) {
        for (const one of applied) expect(wanted, one.path, one.value);
        if (isDeepStrictEqual(after, wanted)) {
            const removed = Object.fromEntries(
                [...points].map(([field, point]) => [
                    field,
                    { ...point, next: lineFrom(text, point.offset) }
                ])
            );
            return { text, changed, refused, removed, steps };
        }
    }
    return {
        text: source,
        changed: [],
        refused: Object.keys(fields).map((field) => ({
            field,
            reason: said(catalog, why(REFUSALS.unverified))
        })),
        removed: {},
        steps: []
    };
}
