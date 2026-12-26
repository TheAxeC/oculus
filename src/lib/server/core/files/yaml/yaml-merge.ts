// Layer 2, server, pure. A value written into a YAML document so that only the bytes that differ
// change.
//
// A map is merged key by key: a new key is written after the last one, a key the new value does not
// carry is taken out, and a key whose value differs is merged in turn. A list of rows is merged row
// by row, whether it stands as a block or between brackets: a row the new list holds unchanged
// keeps its bytes, a row whose value differs is merged, a row the new list lacks is taken out, and
// a new row is written in the form of the rows beside it. A row or a value of a block list that
// moved to another place takes its lines along, comments and quoting included. A block list of
// plain values is merged the same way, and one between brackets is written whole. A scalar is
// written over the bytes of the old one in the quoting it had, which leaves a folded or literal
// block, a comment and the other keys and rows alone wherever the value is not theirs.
//
// What stands between braces or brackets is edited by flow-edit.ts, which keeps each comment beside
// its item. In a block, a key or a row goes with the lines it takes, the comments on those lines
// with it, and a comment on a line of its own stays.
//
// The manifest writer (yaml-edit.ts) and the entry writers (server/edit/entry-edit/merge.ts) reach
// their rows through here, so a row is merged by one rule wherever it stands. What is written is
// not checked here: each writer reads its result back against what it meant.

import { isDeepStrictEqual } from 'node:util';
import { isCollection, isMap as isYamlMap, isScalar, isSeq } from 'yaml';
import type { Node, Scalar, YAMLMap, YAMLSeq } from 'yaml';
import {
    columnOf,
    lineEndAfter,
    lineStart,
    mapIndent,
    pairEnd,
    rangeOf,
    valueEnd
} from '../../../../data/helpers/files/yaml/yaml-ranges.ts';
import {
    renderScalar,
    type ScalarFieldValue
} from '../../../../data/helpers/files/yaml/collection-text.ts';
import { isMap } from '../../../../data/helpers/guards.ts';
import { cutItem, insertItem, pastGap } from './flow-edit.ts';
import {
    documentOf,
    draftOf,
    nodeAt,
    pairNamed,
    put,
    writtenOf,
    type Draft,
    type Path,
    type Written
} from './draft.ts';
import {
    ROW_STYLE,
    flowScalar,
    isBlockMap,
    isPlainList,
    itemStyles,
    renderBlockMap,
    renderBlockRow,
    renderFlowList,
    renderFlowMap,
    renderFlowValue,
    renderListItem,
    renderMetalist
} from './yaml-values.ts';
import type { BlockMap, BlockValue, StyleOf } from './yaml-values.ts';
import { REFUSALS, why } from './why.ts';
import type { Why } from './why.ts';

/** The value a node holds, null for none. */
function valueOf(draft: Draft, node: Node | null | undefined): unknown {
    return node === null || node === undefined ? null : node.toJS(documentOf(draft));
}

/** Whether a map or a list is written between braces or brackets. */
function isFlow(node: Node | null): boolean {
    return isCollection(node) && node.flow === true;
}

/** The dash of a block list's item at a place, or null when it cannot be found. */
function dashOf(text: string, seq: YAMLSeq, at: number): number | null {
    const own = rangeOf(seq);
    if (own === null) return null;
    const from = at === 0 ? own[0] : valueEnd(seq.items[at - 1] as Node);
    const dash = pastGap(text, from);
    return text[dash] === '-' ? dash : null;
}

/** The quoting every text value of a map is written in, when it is one and the same quoting. */
function commonStyle(map: YAMLMap): string | undefined {
    const styles = map.items.flatMap(({ value }) =>
        isScalar(value) && typeof value.value === 'string' ? [value.type] : []
    );
    const [first] = styles;
    return first !== undefined && styles.every((one) => one === first) ? first : undefined;
}

/**
 * The quoting of a new row's texts, read off the rows beside it, the nearest first: under each key
 * the quoting the nearest row that holds a text there has, and under a key none of them holds the
 * quoting all texts of the nearest row share.
 */
function styleBeside(rows: YAMLMap[]): StyleOf {
    if (rows.length === 0) return ROW_STYLE;
    return (key) => {
        for (const row of rows) {
            const held = pairNamed(row, key)?.value;
            if (isScalar(held) && typeof held.value === 'string') return held.type;
        }
        return commonStyle(rows[0]);
    };
}

/** The rows of a list, the ones nearest the place `at` first. */
function rowsNear(seq: YAMLSeq, at: number): YAMLMap[] {
    return seq.items
        .map((item, place) => ({ item, far: Math.abs(place - at) }))
        .sort((one, other) => one.far - other.far)
        .flatMap(({ item }) => (isYamlMap(item) ? [item] : []));
}

/** How many keys of two rows hold the same value. */
function sharedKeys(one: unknown, other: unknown): number {
    if (!isMap(one) || !isMap(other)) return 0;
    return Object.entries(one).filter(
        ([key, value]) => Object.hasOwn(other, key) && isDeepStrictEqual(value, other[key])
    ).length;
}

/**
 * Which item of the old list each item of the new one is, null for a new item, both lists read in
 * their order. The choice keeps the most items unchanged, then the most values of the items that
 * change, then the most items.
 */
function itemsKept(have: unknown[], wanted: BlockValue[]): (number | null)[] {
    // A pair of items is worth 1, a value they share more than all pairs together, and an unchanged
    // item more than all pairs and shared values together.
    const shared = Math.min(have.length, wanted.length) + 1;
    const keys = wanted.map((one) => (isMap(one) ? Object.keys(one).length : 0));
    const whole = shared * (keys.reduce((sum, count) => sum + count, 0) + 1);
    // What items `at` and `to` and the best choice among the items after them are worth. A row and
    // a plain value are never one item.
    const taken = (at: number, to: number): number => {
        if (isMap(have[at]) !== isMap(wanted[to])) return -1;
        const same = isDeepStrictEqual(have[at], wanted[to]);
        const worth = same ? whole : 1 + shared * sharedKeys(have[at], wanted[to]);
        return worth + best[at + 1][to + 1];
    };
    const best = Array.from({ length: have.length + 1 }, () =>
        new Array<number>(wanted.length + 1).fill(0)
    );
    for (let at = have.length - 1; at >= 0; at -= 1) {
        for (let to = wanted.length - 1; to >= 0; to -= 1) {
            best[at][to] = Math.max(taken(at, to), best[at + 1][to], best[at][to + 1]);
        }
    }
    const out: (number | null)[] = [];
    let at = 0;
    for (let to = 0; to < wanted.length; to += 1) {
        const takes = (): boolean => at < have.length && taken(at, to) === best[at][to];
        while (at < have.length && !takes() && best[at + 1][to] === best[at][to]) at += 1;
        const kept = takes();
        out.push(kept ? at : null);
        if (kept) at += 1;
    }
    return out;
}

/** The slice the first key of a row takes when it stands beside the row's dash. */
function besideDash(text: string, from: number, end: number): [number, number] {
    let to = Math.min(text.length, lineEndAfter(text, end) + 1);
    while (to < text.length && /\s/.test(text[to])) to += 1;
    return [from, to];
}

/** Take a key out of the map at `path`: its item between braces, else the lines it takes. */
function cutKey(draft: Draft, path: Path, name: string): Why | null {
    const map = nodeAt(draft, path);
    const pair = isYamlMap(map) ? pairNamed(map, name) : undefined;
    if (!isYamlMap(map) || pair === undefined) return why(REFUSALS.fieldNotThere);
    if (isFlow(map)) return cutItem(draft, map, map.items.indexOf(pair));
    const key = rangeOf(pair.key);
    const end = pairEnd(pair);
    if (key === null || end === null) return why(REFUSALS.fieldNoPlace);
    const { text } = draft;
    const start = lineStart(text, key[0]);
    const [from, to] =
        text.slice(start, key[0]).trim() !== '' && map.items.length > 1
            ? besideDash(text, key[0], end)
            : [start, Math.min(text.length, lineEndAfter(text, end) + 1)];
    put(draft, from, to, '');
    return null;
}

/** Write a key the map at `path` does not hold after its last one. */
function putKey(draft: Draft, path: Path, name: string, value: BlockValue): Why | null {
    const map = nodeAt(draft, path);
    if (!isYamlMap(map)) return why(REFUSALS.valueNoPlace);
    const style = commonStyle(map);
    if (isFlow(map)) {
        const item = `${flowScalar(name)}: ${renderFlowValue(value, style)}`;
        return insertItem(draft, map, map.items.length - 1, item);
    }
    const own = rangeOf(map);
    const end = map.items.length === 0 ? null : valueEnd(map);
    if (own === null || end === null) return why(REFUSALS.valueNoPlace);
    const column = columnOf(draft.text, own[0]);
    const lines =
        isMap(value) || Array.isArray(value)
            ? renderBlockMap({ [name]: value }, column)
            : `${renderScalar(name)}: ${flowScalar(value, style)}`;
    const at = lineEndAfter(draft.text, end);
    put(draft, at, at, `\n${' '.repeat(column)}${lines}`);
    return null;
}

/** The map at `path` merged key by key. */
function mergeMap(draft: Draft, path: Path, map: YAMLMap, wanted: BlockMap): Why | null {
    const names = map.items.map((pair) => String((pair.key as Scalar).value));
    // A new key goes in before an old one goes out, so the map holds a key throughout.
    for (const [name, value] of Object.entries(wanted)) {
        const found = names.includes(name) ? null : putKey(draft, path, name, value);
        if (found !== null) return found;
    }
    for (const name of names) {
        const found = Object.hasOwn(wanted, name)
            ? merge(draft, [...path, name], wanted[name])
            : cutKey(draft, path, name);
        if (found !== null) return found;
    }
    return null;
}

/** One item of a list as text, in the form of the items beside the place it is written at. */
function itemText(text: string, seq: YAMLSeq, near: number, value: BlockValue): string | null {
    const beside = (seq.items[near] ?? null) as Node | null;
    const plain = isScalar(beside) ? beside.type : undefined;
    if (isFlow(seq)) {
        return isBlockMap(value)
            ? renderFlowMap(value, styleBeside(rowsNear(seq, near)))
            : renderFlowValue(value, plain);
    }
    const dash = dashOf(text, seq, near);
    if (dash === null) return null;
    const at = columnOf(text, dash);
    if (!isBlockMap(value)) {
        return isMap(value) || Array.isArray(value)
            ? renderListItem(value, at)
            : `${' '.repeat(at)}- ${renderScalar(value, plain)}`;
    }
    const style = styleBeside(rowsNear(seq, near));
    const own = isYamlMap(beside) && !isFlow(beside) ? rangeOf(beside) : null;
    if (own !== null) return renderBlockRow(value, at, columnOf(text, own[0]), style);
    return Object.values(value).some(isMap)
        ? renderListItem(value, at)
        : `${' '.repeat(at)}- ${renderFlowMap(value, style)}`;
}

/** The lines an item of a block list takes, null when another list's dash stands on the first. */
function linesOfItem(text: string, seq: YAMLSeq, at: number): string | null {
    const dash = dashOf(text, seq, at);
    if (dash === null) return null;
    const start = lineStart(text, dash);
    if (text.slice(start, dash).trim() !== '') return null;
    return text.slice(start, lineEndAfter(text, itemEnd(text, seq, at)));
}

/**
 * Write a new item of the list at `path` after the item at a place, -1 for before the first: as
 * `lines` when the item stood elsewhere in the list, else in the form of the items beside it.
 */
function putItem(
    draft: Draft,
    path: Path,
    after: number,
    value: BlockValue,
    lines: string | null
): Why | null {
    const seq = nodeAt(draft, path);
    if (!isSeq(seq)) return why(REFUSALS.valueNoPlace);
    const { text } = draft;
    const item = lines ?? itemText(text, seq, Math.max(after, 0), value);
    if (item === null) return why(REFUSALS.valueNoPlace);
    if (isFlow(seq)) return insertItem(draft, seq, after, item);
    if (after >= 0) {
        const at = lineEndAfter(text, itemEnd(text, seq, after));
        put(draft, at, at, `\n${item}`);
        return null;
    }
    // Before the first item is above the comment lines that stand right over it.
    let at = lineStart(text, dashOf(text, seq, 0) ?? 0);
    for (;;) {
        const above = lineStart(text, Math.max(at - 1, 0));
        if (at === 0 || !text.slice(above, at).trimStart().startsWith('#')) break;
        at = above;
    }
    put(draft, at, at, `${item}\n`);
    return null;
}

/** Where an item of a block list ends: its value, or its dash when it holds none. */
function itemEnd(text: string, seq: YAMLSeq, at: number): number {
    return Math.max(valueEnd(seq.items[at] as Node), (dashOf(text, seq, at) ?? 0) + 1);
}

/** Take the item at a place out of the list at `path`. */
function cutRow(draft: Draft, path: Path, at: number): Why | null {
    const seq = nodeAt(draft, path);
    if (!isSeq(seq)) return why(REFUSALS.valueNoPlace);
    if (isFlow(seq)) return cutItem(draft, seq, at);
    const { text } = draft;
    const dash = dashOf(text, seq, at);
    if (dash === null) return why(REFUSALS.valueNoPlace);
    const to = Math.min(text.length, lineEndAfter(text, itemEnd(text, seq, at)) + 1);
    put(draft, lineStart(text, dash), to, '');
    return null;
}

/** The list at `path` merged item by item. */
function mergeList(draft: Draft, path: Path, seq: YAMLSeq, wanted: BlockValue[]): Why | null {
    const have = seq.items.map((item) => valueOf(draft, item as Node));
    const kept = itemsKept(have, wanted);
    // The items that go, with their lines, so one that comes back at another place keeps them.
    const gone = isFlow(seq)
        ? []
        : have.flatMap((value, at) =>
              kept.includes(at) ? [] : [{ value, lines: linesOfItem(draft.text, seq, at) }]
          );
    const linesOfMoved = (value: BlockValue): string | null => {
        const from = gone.findIndex((one) => isDeepStrictEqual(one.value, value));
        return from < 0 ? null : gone.splice(from, 1)[0].lines;
    };
    for (const [to, at] of kept.entries()) {
        const found = at === null ? null : merge(draft, [...path, at], wanted[to]);
        if (found !== null) return found;
    }
    // The items of the list as it stands: true for one of the new list, false for one that goes.
    const stay = have.map((_, at) => kept.includes(at));
    let after = -1;
    for (const [to, at] of kept.entries()) {
        if (at === null) {
            const found = putItem(draft, path, after, wanted[to], linesOfMoved(wanted[to]));
            if (found !== null) return found;
            stay.splice(after + 1, 0, true);
            after += 1;
        } else after = stay.indexOf(true, after + 1);
    }
    for (let at = stay.length - 1; at >= 0; at -= 1) {
        const found = stay[at] ? null : cutRow(draft, path, at);
        if (found !== null) return found;
    }
    return null;
}

/** Whether a scalar is written as a folded (`>`) or a literal (`|`) block. */
function isTextBlock(node: Node): node is Scalar {
    return isScalar(node) && (node.type === 'BLOCK_FOLDED' || node.type === 'BLOCK_LITERAL');
}

/**
 * A text written as the block scalar the old one was. A folded block keeps a text of one line
 * folded, and a text with line breaks of its own is written literal, since folding would turn a
 * break into a space. The clip, strip and keep marks follow the text's trailing line breaks, and
 * the lines of the range the old block swallowed after its text are written back.
 */
function renderTextBlock(text: string, node: Scalar, value: string): string {
    const range = rangeOf(node);
    const start = range === null ? 0 : range[0];
    const end = range === null ? 0 : valueEnd(node);
    const swallowed = /\n*$/.exec(text.slice(start, end))?.[0].length ?? 0;
    const head = text.slice(lineStart(text, start), start);
    const held = /\n( +)\S/.exec(text.slice(start, end));
    const pad = ' '.repeat(
        held === null ? head.length - head.trimStart().length + 2 : held[1].length
    );
    const trailing = /\n*$/.exec(value)?.[0].length ?? 0;
    const body = value.slice(0, value.length - trailing);
    const chomp = trailing === 0 ? '-' : trailing === 1 ? '' : '+';
    const folded = node.type === 'BLOCK_FOLDED' && !body.includes('\n');
    const lines = body.split('\n').map((line) => (line === '' ? '' : `${pad}${line}`));
    const kept = '\n'.repeat(Math.max(trailing - 1, 0));
    return `${folded ? '>' : '|'}${chomp}\n${lines.join('\n')}${kept}${'\n'.repeat(Math.max(swallowed, 1))}`;
}

/** The end of a value without the line breaks its range swallows. */
function trimmedEnd(text: string, start: number, node: Node): number {
    let end = Math.max(valueEnd(node), start);
    while (end > start && text[end - 1] === '\n') end -= 1;
    return end;
}

/** The place after the colon of a key, or null when the key has none. */
function pastColon(text: string, map: YAMLMap, name: string): number | null {
    const key = rangeOf(pairNamed(map, name)?.key);
    const colon = key === null ? -1 : text.indexOf(':', key[1]);
    return colon < 0 ? null : colon + 1;
}

/**
 * Write a value as lines under its key at `path`, in place of what the key holds, a scalar or a
 * list with no row. `linesAt` gives the lines at the column they stand at, each with its padding.
 * A comment on the key's line stays there, and one after a value on a line below goes above the
 * lines.
 */
function putUnder(draft: Draft, path: Path, linesAt: (column: number) => string): Why | null {
    const map = nodeAt(draft, path.slice(0, -1));
    const name = String(path.at(-1));
    const root = documentOf(draft).contents;
    if (!isYamlMap(map) || !isYamlMap(root)) return why(REFUSALS.valueNoPlace);
    const { text } = draft;
    const key = rangeOf(pairNamed(map, name)?.key);
    const colon = pastColon(text, map, name);
    if (key === null || colon === null) return why(REFUSALS.valueNoPlace);
    const column = columnOf(text, key[0]) + mapIndent(root, text);
    const lines = linesAt(column);
    const held = pairNamed(map, name)?.value ?? null;
    const start = rangeOf(held)?.[0] ?? colon;
    if (held !== null && text.slice(colon, start).includes('\n')) {
        const end = trimmedEnd(text, start, held);
        const to = lineEndAfter(text, end);
        const note = text.slice(end, to).trim();
        const above = note === '' ? '' : `${' '.repeat(column)}${note}\n`;
        put(draft, lineStart(text, start), to, `${above}${lines}`);
        return null;
    }
    let from = start;
    const end = held === null ? start : trimmedEnd(text, start, held);
    if (held !== null && end > start) {
        // The comment beside the mark of a folded or literal block stays on the key's line.
        const beside = isTextBlock(held) ? /^\S+([ \t]+#.*)/.exec(text.slice(start)) : null;
        const note = beside?.[1] ?? '';
        while (text[from - 1] === ' ' || text[from - 1] === '\t') from -= 1;
        put(draft, from, end, note);
    }
    const at = lineEndAfter(draft.text, Math.max(from, colon));
    put(draft, at, at, `\n${lines}`);
    return null;
}

/** Write a value on one line over the bytes of the old one, or on the key's line over a block. */
function putOver(draft: Draft, path: Path, held: Node, rendered: string): Why | null {
    const range = rangeOf(held);
    if (range === null) return why(REFUSALS.valueNoPlace);
    const { text } = draft;
    const [start] = range;
    const map = nodeAt(draft, path.slice(0, -1));
    const colon = isYamlMap(map) ? pastColon(text, map, String(path.at(-1))) : null;
    const end = trimmedEnd(text, start, held);
    if (colon !== null && isCollection(held) && !isFlow(held)) {
        const to = Math.min(text.length, lineEndAfter(text, end) + 1);
        put(draft, lineStart(text, start), to, '');
        put(draft, colon, colon, ` ${rendered}`);
        return null;
    }
    const joined = start === end && text[start - 1] !== ' ' && text[start - 1] !== '\n';
    put(draft, start, end, joined ? ` ${rendered}` : rendered);
    return null;
}

/**
 * A scalar written over the bytes of the old one, in the quoting it had, or over a list or a map
 * between braces. A map on lines of its own is a block that no scalar takes the place of.
 */
function putScalar(draft: Draft, path: Path, held: Node, value: ScalarFieldValue): Why | null {
    if (isYamlMap(held) && !isFlow(held)) return why(REFUSALS.blockOwn);
    const inFlow = isFlow(nodeAt(draft, path.slice(0, -1)));
    if (isTextBlock(held) && typeof value === 'string') {
        const range = rangeOf(held);
        if (range === null) return why(REFUSALS.valueNoPlace);
        put(draft, range[0], valueEnd(held), renderTextBlock(draft.text, held, value));
        return null;
    }
    const style = isScalar(held) ? held.type : undefined;
    const rendered = inFlow ? flowScalar(value, style) : renderScalar(value, style);
    if (rendered.includes('\n')) return why(REFUSALS.valueOneLine);
    return putOver(draft, path, held, rendered);
}

/** A list or a map as lines at a column, a row of plain values and lists on a line of its own. */
function blockLines(value: BlockValue[] | BlockMap, column: number): string {
    const pad = ' '.repeat(column);
    if (!Array.isArray(value)) return `${pad}${renderBlockMap(value, column)}`;
    const rows = value.some(isMap) && !value.some((one) => isMap(one) && holdsMap(one));
    if (rows) return `${pad}${renderMetalist(value, column)}`;
    return value.map((one) => renderListItem(one, column)).join('\n');
}

/** Whether a row holds a map, which is written over several lines. */
function holdsMap(row: Record<string, unknown>): boolean {
    return Object.values(row).some(isMap);
}

/** Whether the text of a list between brackets has a `#` in it, so a comment may stand there. */
function holdsComment(text: string, seq: YAMLSeq): boolean {
    const range = rangeOf(seq);
    return range !== null && text.slice(range[0], range[1]).includes('#');
}

/**
 * A value of another kind than the one in the file, written over the old one. A list of rows, a
 * map, and a list where the file holds nothing are written as lines under the key; between braces
 * or brackets, and as an item of a list, every value stays on the line.
 */
function replace(draft: Draft, path: Path, held: Node, wanted: BlockValue): Why | null {
    if (!isMap(wanted) && !Array.isArray(wanted)) return putScalar(draft, path, held, wanted);
    const holder = nodeAt(draft, path.slice(0, -1));
    const inBlock = isYamlMap(holder) && !isFlow(holder);
    const empty = (isSeq(held) && held.items.length === 0) || valueOf(draft, held) === null;
    const plain = isPlainList(wanted);
    // A comment inside empty brackets has no other place, so its list stays between them.
    if (Array.isArray(wanted) && isSeq(held) && empty && holdsComment(draft.text, held)) {
        return mergeList(draft, path, held, wanted);
    }
    const items = Object.keys(wanted).length;
    if (inBlock && items > 0 && (!plain || empty)) {
        return putUnder(draft, path, (column) => blockLines(wanted, column));
    }
    const rendered = plain
        ? renderFlowList(wanted, itemStyles(held))
        : isBlockMap(wanted)
          ? renderFlowMap(wanted, ROW_STYLE)
          : renderFlowValue(wanted);
    return putOver(draft, path, held, rendered);
}

/** The value at `path` made `wanted`; the refusal, or null when it was written. */
function merge(draft: Draft, path: Path, wanted: BlockValue): Why | null {
    const held = nodeAt(draft, path);
    if (held === null) {
        // A key written alone between braces (`{ key, title: a }`) has no value to write over.
        const map = nodeAt(draft, path.slice(0, -1));
        const pair = isYamlMap(map) ? pairNamed(map, String(path.at(-1))) : undefined;
        const key = pair === undefined || !isFlow(map) ? null : rangeOf(pair.key);
        if (key === null) return why(REFUSALS.valueNoPlace);
        if (wanted !== null) put(draft, key[1], key[1], `: ${renderFlowValue(wanted)}`);
        return null;
    }
    if (isDeepStrictEqual(wanted, valueOf(draft, held))) return null;
    const some = Object.keys(wanted ?? {}).length > 0;
    if (isYamlMap(held) && isBlockMap(wanted) && held.items.length > 0 && some) {
        return mergeMap(draft, path, held, wanted);
    }
    if (isSeq(held) && Array.isArray(wanted) && held.items.length > 0 && some) {
        // A list of plain values between brackets is written whole, and becomes the block list a
        // new field gets when rows take its place; one with a comment inside keeps its brackets.
        const plain = isFlow(held) && isPlainList(valueOf(draft, held));
        const whole = isPlainList(wanted) || !holdsComment(draft.text, held);
        if (!plain || !whole) return mergeList(draft, path, held, wanted);
    }
    return replace(draft, path, held, wanted);
}

/** The text with the value at `path` made `wanted`, or the reason it was not written. */
export function mergeValue(text: string, path: Path, wanted: BlockValue): Written {
    const draft = draftOf(text);
    return writtenOf(draft, merge(draft, path, wanted));
}

/** The text with a key the map at `path` does not hold written after its last one. */
export function addKey(text: string, path: Path, name: string, value: BlockValue): Written {
    const draft = draftOf(text);
    return writtenOf(draft, putKey(draft, path, name, value));
}

/** The text with a key of the map at `path` taken out. */
export function removeKey(text: string, path: Path, name: string): Written {
    const draft = draftOf(text);
    return writtenOf(draft, cutKey(draft, path, name));
}

/**
 * The text with lines written under the key at `path`, which holds nothing. `linesAt` gives the
 * lines at the column they stand at, each with its padding.
 */
export function fillKey(text: string, path: Path, linesAt: (column: number) => string): Written {
    const draft = draftOf(text);
    return writtenOf(draft, putUnder(draft, path, linesAt));
}
