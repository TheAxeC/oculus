// Layer 2, server, pure. The text of a YAML file while an edit of several steps is made in it.
//
// Every step reads the places of the text as it stands (`nodeAt`) and replaces one slice of it
// (`put`). The slices are kept in the order they were made, so a caller that remembers a place of
// the text can tell where it stands after the edit.

import { isMap as isYamlMap, isSeq, parseDocument } from 'yaml';
import type { Document, Node, Pair, Scalar, YAMLMap } from 'yaml';
import type { Why } from './why.ts';

/**
 * One slice of a text replaced: the span `from` to `to` of the old text was replaced by `length`
 * characters. A span with nothing put in its place is a removal.
 */
export type Splice = { from: number; to: number; length: number };

/** The text an edit wrote with the splices that made it, in their order, or why there is none. */
export type Written = { text: string; splices: Splice[] } | { why: Why };

/** A text being edited, the splices made in it, and the text read as a document. */
export type Draft = { text: string; splices: Splice[]; read: Document | null };

/** Where a node stands in a document: the keys and the places on the way to it. */
export type Path = readonly (string | number)[];

/** A text with no edit made in it yet. */
export function draftOf(text: string): Draft {
    return { text, splices: [], read: null };
}

/** Replace a slice of the draft's text. */
export function put(draft: Draft, from: number, to: number, insert: string): void {
    draft.text = draft.text.slice(0, from) + insert + draft.text.slice(to);
    draft.splices.push({ from, to, length: insert.length });
    draft.read = null;
}

/** What an edit answers: the refusal it found, or the draft's text and splices. */
export function writtenOf(draft: Draft, found: Why | null): Written {
    return found === null ? { text: draft.text, splices: draft.splices } : { why: found };
}

/** The draft's text as a document. */
export function documentOf(draft: Draft): Document {
    draft.read ??= parseDocument(draft.text);
    return draft.read;
}

/** The pair of a key in a map, the key read as text, or undefined when the map has none. */
export function pairNamed(map: YAMLMap, name: string): Pair<Scalar, Node> | undefined {
    return (map.items as Pair<Scalar, Node>[]).find((pair) => String(pair.key.value) === name);
}

/** The node a path names, or null when the text does not parse or holds nothing there. */
export function nodeAt(draft: Draft, path: Path): Node | null {
    const doc = documentOf(draft);
    if (doc.errors.length > 0) return null;
    let node: unknown = doc.contents;
    for (const step of path) {
        if (typeof step === 'number') node = isSeq(node) ? node.items[step] : null;
        else node = isYamlMap(node) ? pairNamed(node, step)?.value : null;
        if (node === null || node === undefined) return null;
    }
    return node as Node | null;
}
