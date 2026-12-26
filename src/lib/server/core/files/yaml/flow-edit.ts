// Layer 2, server, pure. One item taken out of, or put into, a map between braces or a list between
// brackets, with every comment beside the item it is written beside.
//
// An item is a pair of the map or an entry of the list. It runs from its first character to its
// end, and what follows it on that line belongs to it: the comma after it and a comment after that.
// A comment on a line of its own belongs to no item and stays where it is. The parser gives the
// places of the values alone, so the commas and the comments are read here out of the text between
// them, which holds nothing else.
//
// An item taken out is one slice of the text, so an undo can put the slice back where it stood. The
// last item, when no comma follows it, takes the comma before it along, which is a second slice
// when a comment stands between the two.

import { isPair } from 'yaml';
import type { Node, Pair, Scalar, YAMLMap, YAMLSeq } from 'yaml';
import {
    columnOf,
    lineStart,
    pairEnd,
    rangeOf,
    valueEnd
} from '../../../../data/helpers/files/yaml/yaml-ranges.ts';
import { put, type Draft } from './draft.ts';
import { REFUSALS, why } from './why.ts';
import type { Why } from './why.ts';

/**
 * Where one item stands: its own characters `from` to `to`, the place of the comma after it, null
 * for none, and `end`, the end of its comma and of the comment after it on that line.
 */
type Item = { from: number; to: number; comma: number | null; end: number };

/** The place after the spaces and tabs at `at`. */
function pastSpaces(text: string, at: number): number {
    let to = at;
    while (text[to] === ' ' || text[to] === '\t') to += 1;
    return to;
}

/** The end of the line at `at`, the line break not included. */
function lineEnd(text: string, at: number): number {
    const next = text.indexOf('\n', at);
    const end = next < 0 ? text.length : next;
    return end > at && text[end - 1] === '\r' ? end - 1 : end;
}

/** The place after a comment that follows `at` on its line, or `at` when none does. */
function pastComment(text: string, at: number): number {
    const next = pastSpaces(text, at);
    return text[next] === '#' ? lineEnd(text, next) : at;
}

/** The place of the first character from `at` on that is no space, line break or comment. */
export function pastGap(text: string, at: number): number {
    let to = at;
    for (;;) {
        while (to < text.length && /\s/.test(text[to])) to += 1;
        if (text[to] !== '#') return to;
        to = lineEnd(text, to);
    }
}

/** Whether nothing but spaces stands before a place on its line. */
function opensLine(text: string, at: number): boolean {
    return text.slice(lineStart(text, at), at).trim() === '';
}

/** Whether nothing but spaces stands after a place on its line. */
function closesLine(text: string, at: number): boolean {
    return pastSpaces(text, at) === lineEnd(text, at);
}

/** Where every item of a map or a list written on braces or brackets stands. */
function itemsOf(text: string, node: YAMLMap | YAMLSeq): Item[] | null {
    const range = rangeOf(node);
    if (range === null) return null;
    let at = range[0] + 1;
    const out: Item[] = [];
    for (const one of node.items as (Node | Pair<Scalar, Node>)[]) {
        const from = pastGap(text, at);
        const own = isPair(one) ? pairEnd(one) : valueEnd(one);
        if (own === null) return null;
        const to = Math.max(own, from);
        const next = pastGap(text, to);
        const comma = text[next] === ',' ? next : null;
        const end = pastComment(text, comma === null ? to : comma + 1);
        out.push({ from, to, comma, end });
        at = end;
    }
    return out;
}

/** The slice an item takes with it when it goes. */
function sliceOf(text: string, items: Item[], at: number, open: number): [number, number] {
    const { from, to, comma, end } = items[at];
    const last = at === items.length - 1;
    const before = at === 0 ? null : items[at - 1];
    const alone = closesLine(text, end);
    // An item with its lines to itself takes those lines.
    if (opensLine(text, from) && alone) {
        const next = text.indexOf('\n', end);
        return [lineStart(text, from), next < 0 ? text.length : next + 1];
    }
    // On the line of the item before it, it goes from that item's comma, or takes that comma.
    if (before !== null && !text.slice(before.to, from).includes('\n')) {
        const own = comma === null || (!last && !alone);
        return own ? [before.to, last ? end : to] : [(before.comma ?? before.to - 1) + 1, end];
    }
    if (last) {
        const joined = before === null || text.slice(before.end, from).trim() === '';
        // The comment of the item before it keeps its line, and the closing character takes the
        // place of the item.
        if (before !== null && joined && before.end === (before.comma ?? 0) + 1) {
            return comma === null ? [before.to, end] : [before.end, end];
        }
        return [from, pastSpaces(text, end)];
    }
    const next = items[at + 1];
    if (!alone || text.slice(end, next.from).trim() === '') return [from, next.from];
    // The first item, on the line of the opening character, with a comment line below it.
    return [open, end];
}

/** Take the item at a place out of a map between braces or a list between brackets. */
export function cutItem(draft: Draft, node: YAMLMap | YAMLSeq, at: number): Why | null {
    const items = itemsOf(draft.text, node);
    const range = rangeOf(node);
    if (items === null || range === null) return why(REFUSALS.valueNoPlace);
    const { text } = draft;
    const [from, to] = sliceOf(text, items, at, range[0] + 1);
    const last = at === items.length - 1 && items[at].comma === null;
    const comma = last && at > 0 ? items[at - 1].comma : null;
    if (comma === null || from <= comma) {
        put(draft, from, to, '');
    } else if (text.slice(comma + 1, from).trim() === '') {
        put(draft, comma, items[at].end, '');
    } else {
        put(draft, from, to, '');
        put(draft, comma, comma + 1, '');
    }
    return null;
}

/**
 * Put an item, given as its text, after the item at a place, -1 for before the first. In a map or
 * a list whose items stand on lines of their own the new one gets a line of its own at their
 * indentation, below the comment of the item before it; anywhere else it stays on the line.
 */
export function insertItem(
    draft: Draft,
    node: YAMLMap | YAMLSeq,
    after: number,
    item: string
): Why | null {
    const { text } = draft;
    const items = itemsOf(text, node);
    const range = rangeOf(node);
    if (items === null || range === null) return why(REFUSALS.valueNoPlace);
    const open = range[0] + 1;
    if (!'{['.includes(text[range[0]])) {
        // A pair standing as an item of a list without braces (`[a: b]`) gets them with its second.
        const close = valueEnd(node);
        put(draft, range[0], close, `{ ${text.slice(range[0], close)}, ${item} }`);
        return null;
    }
    if (items.length === 0) {
        const close = pastGap(text, open);
        const pad = text[range[0]] === '{' ? ' ' : '';
        // A comment inside ends its line, so the item takes a line of its own over the closing one.
        const tail = text.slice(lineStart(text, close), close);
        if (text.slice(open, close).trim() === '') put(draft, open, close, `${pad}${item}${pad}`);
        else put(draft, close, close, `${item}\n${tail}`);
        return null;
    }
    const own = items.filter((one) => opensLine(text, one.from));
    const last = items[items.length - 1];
    const lined = own.length > 0 || last.end > (last.comma ?? last.to - 1) + 1;
    const pad = `\n${' '.repeat(columnOf(text, (own.at(-1) ?? items[0]).from))}`;
    if (after < 0) {
        const first = items[0];
        if (!lined) put(draft, first.from, first.from, `${item}, `);
        else if (opensLine(text, first.from)) {
            const at = pastComment(text, open);
            put(draft, at, at, `${pad}${item},`);
        } else put(draft, first.from, first.from, `${item},${pad}`);
        return null;
    }
    const { to, comma, end } = items[after];
    const before = lined ? pad : ' ';
    if (comma !== null) {
        const at = lined ? end : comma + 1;
        put(draft, at, at, `${before}${item},`);
    } else if (end === to || !lined) {
        put(draft, to, to, `,${before}${item}`);
    } else {
        put(draft, end, end, `${before}${item}`);
        put(draft, to, to, ',');
    }
    return null;
}
