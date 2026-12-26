// Layer 2, server. The values a YAML write may carry, and how each is written as text.
//
// A value is a scalar, a list of scalars, a metalist (a list of rows, each a map of scalars) or a
// block map (a map of scalars, lists and maps at any depth). The renderers here turn one into the
// text it takes in a file: a scalar on one line in the quoting the file already used, a list in the
// flow or the block style, a map as indented block lines or between braces on one line. They know
// nothing of where the text goes; yaml-edit.ts and yaml-merge.ts locate the bytes and the entry
// writers (lines.ts, render.ts) place the lines.

import { isScalar, isSeq } from 'yaml';
import type { Node } from 'yaml';
import { DEFAULT_INDENT } from '../../../../data/helpers/files/yaml/yaml-ranges.ts';
import {
    renderScalar,
    type ScalarFieldValue
} from '../../../../data/helpers/files/yaml/collection-text.ts';
import { isMap } from '../../../../data/helpers/guards.ts';

/** One row of a metalist: a flat map whose values are scalars. */
export type ScalarMap = Record<string, ScalarFieldValue>;

/** One value inside a block: a scalar, a list of values, or a map of them, at any depth. */
export type BlockValue = ScalarFieldValue | BlockValue[] | BlockMap;

/**
 * The parsed shape of a raw field: a map whose values are scalars, lists, or maps of the same. A
 * dataset's `retrieval:` block is one, and every real one holds a list or a map inside it.
 */
export type BlockMap = { [key: string]: BlockValue };

/** A list with a row in it: a metalist, whose other items may be plain values. */
export type RowList = (ScalarFieldValue | ScalarMap)[];

/** What a field may be set to. A raw map is a block map; null clears the field. */
export type FieldValue = ScalarFieldValue | ScalarFieldValue[] | RowList | BlockMap;

/** Whether a value is a scalar a block may hold. */
export function isBlockScalar(value: unknown): value is ScalarFieldValue {
    return (
        value === null ||
        typeof value === 'string' ||
        typeof value === 'boolean' ||
        (typeof value === 'number' && Number.isFinite(value))
    );
}

/** Whether a value belongs inside a block: a scalar, a list of them, or a map of either. */
export function isBlockValue(value: unknown): value is BlockValue {
    if (isBlockScalar(value)) return true;
    if (Array.isArray(value)) return value.every(isBlockValue);
    return isBlockMap(value);
}

/**
 * Whether a value is a map of scalars, lists and maps, the raw field's write vocabulary. The page
 * parses a raw field into exactly this, so a dataset's `retrieval:` block round-trips through it.
 */
export function isBlockMap(value: unknown): value is BlockMap {
    return isMap(value) && Object.values(value).every(isBlockValue);
}

/** Whether a value is a list of plain values: texts, numbers and flags, or no item at all. */
export function isPlainList(value: unknown): value is ScalarFieldValue[] {
    return Array.isArray(value) && value.every(isBlockScalar);
}

/** One key and its value as block lines, the key on the first of them. */
function keyLines(key: string, value: BlockValue, indent: number): string[] {
    const pad = ' '.repeat(indent);
    const name = `${pad}${renderScalar(key)}:`;
    if (isBlockMap(value)) {
        const inner = mapLines(value, indent + DEFAULT_INDENT);
        return inner.length === 0 ? [`${name} {}`] : [name, ...inner];
    }
    if (Array.isArray(value)) {
        return value.length === 0 ? [`${name} []`] : [name, ...listLines(value, indent)];
    }
    return [`${name} ${renderScalar(value)}`];
}

/** Every key of a map as block lines at one indentation. */
function mapLines(values: BlockMap, indent: number): string[] {
    return Object.entries(values).flatMap(([key, value]) => keyLines(key, value, indent));
}

/** A block list's items at one indentation; a map item opens on its own dash line. */
function listLines(values: BlockValue[], indent: number): string[] {
    const pad = ' '.repeat(indent);
    const out: string[] = [];
    for (const item of values) {
        if (isBlockMap(item)) {
            const inner = mapLines(item, indent + DEFAULT_INDENT);
            if (inner.length === 0) out.push(`${pad}- {}`);
            else out.push(`${pad}- ${inner[0].trimStart()}`, ...inner.slice(1));
            continue;
        }
        if (Array.isArray(item)) {
            out.push(`${pad}-`, ...listLines(item, indent + DEFAULT_INDENT));
            continue;
        }
        out.push(`${pad}- ${renderScalar(item)}`);
    }
    return out;
}

/** One block-list item as the lines it takes at an indentation, each line padded to it. */
export function renderListItem(value: BlockValue, indent: number): string {
    return listLines([value], indent).join('\n');
}

/**
 * A block map as YAML lines at the indentation of its own keys. The first line carries none of it,
 * since the caller writes it where the key it replaces already sits.
 */
export function renderBlockMap(values: BlockMap, indent: number): string {
    return mapLines(values, indent).join('\n').slice(indent);
}

/**
 * The quoting each item of a rewritten list is given: the style the item at that position had, and
 * the last item's style for one appended past the end. A list of quoted strings therefore stays a
 * list of quoted strings when an item is added to it.
 */
export function itemStyles(node: Node | null): (string | undefined)[] {
    if (node === null || !isSeq(node)) return [];
    return node.items.map((item) => (isScalar(item) ? item.type : undefined));
}

function styleAt(styles: (string | undefined)[], at: number): string | undefined {
    if (styles.length === 0) return undefined;
    return at < styles.length ? styles[at] : styles[styles.length - 1];
}

/** Whether a scalar is written between quotes of the given style, which hold any character. */
function isQuoted(style: string | undefined): boolean {
    return style === 'QUOTE_DOUBLE' || style === 'QUOTE_SINGLE';
}

/** The style of a text written without quotes. */
export const PLAIN = 'PLAIN';

/**
 * One scalar as it is written inside a flow map: a text in the quotes `style` names. A comma or a
 * brace would end a plain text there, so one holding such a character is written double quoted. A
 * colon and a `#` are quoted too, unless `style` is `PLAIN`, the style of a text that stood without
 * quotes, which is quoted only where it would not read back as itself.
 */
export function flowScalar(value: ScalarFieldValue, style?: string): string {
    if (typeof value !== 'string') return String(value);
    if (isQuoted(style)) return renderScalar(value, style);
    const unsafe = style === PLAIN ? /[,{}[\]]/ : /[,{}[\]:#]|^\s|\s$/;
    if (value === '' || unsafe.test(value)) return JSON.stringify(value);
    return renderScalar(value);
}

/**
 * A list of plain values as the tree writes it inline: `[one, two]`, each item quoted as `styles`
 * says. An item the plain style would write with a comma, a bracket or a brace in it is written
 * double quoted, since inside the brackets that character would end the item or open another.
 */
export function renderFlowList(
    values: ScalarFieldValue[],
    styles: (string | undefined)[] = []
): string {
    const items = values.map((item, at) => {
        const written = renderScalar(item, styleAt(styles, at));
        const quoted = written.startsWith('"') || written.startsWith("'");
        return !quoted && /[,{}[\]]/.test(written) ? JSON.stringify(item) : written;
    });
    return `[${items.join(', ')}]`;
}

/** The quoting the text under a key of a map is written in; undefined for the plain style. */
export type StyleOf = (key: string) => string | undefined;

/**
 * The quoting of a row that has no row beside it: the text under `value` is double-quoted whatever
 * it holds, since it is the reader-facing text of a label-value pair, and every other text is plain
 * where that is safe.
 */
export const ROW_STYLE: StyleOf = (key) => (key === 'value' ? 'QUOTE_DOUBLE' : undefined);

/** A map as a flow map, `{ a: b, c: d }`. */
export function renderFlowMap(value: BlockMap, styleOf: StyleOf = () => undefined): string {
    const parts = Object.entries(value).map(
        ([key, held]) => `${flowScalar(key)}: ${renderFlowValue(held, styleOf(key))}`
    );
    return parts.length === 0 ? '{}' : `{ ${parts.join(', ')} }`;
}

/** One value on one line between braces or brackets, the rows of a list written as `ROW_STYLE`. */
export function renderFlowValue(value: BlockValue, style?: string): string {
    if (isPlainList(value)) return renderFlowList(value);
    if (Array.isArray(value)) {
        const items = value.map((one) =>
            isBlockMap(one) ? renderFlowMap(one, ROW_STYLE) : renderFlowValue(one)
        );
        return `[${items.join(', ')}]`;
    }
    return isBlockMap(value) ? renderFlowMap(value) : flowScalar(value, style);
}

/**
 * A list with a row in it as block-list lines, each row a flow map on a line of its own, with
 * continuation lines at the list's indentation.
 */
export function renderMetalist(values: BlockValue[], indent: number): string {
    const pad = ' '.repeat(indent);
    const items = values.map((one) =>
        isBlockMap(one) ? renderFlowMap(one, ROW_STYLE) : renderFlowValue(one)
    );
    return items.map((one) => `- ${one}`).join(`\n${pad}`);
}

/** One row of a block list over several lines, its keys at `column` below the dash at `dash`. */
export function renderBlockRow(
    row: BlockMap,
    dash: number,
    column: number,
    styleOf: StyleOf
): string {
    const lines = Object.entries(row).map(([key, held]) =>
        isBlockScalar(held)
            ? `${renderScalar(key)}: ${renderScalar(held, styleOf(key))}`
            : renderBlockMap({ [key]: held }, column)
    );
    const lead = `${' '.repeat(dash)}-${' '.repeat(column - dash - 1)}`;
    return `${lead}${lines.join(`\n${' '.repeat(column)}`)}`;
}

/** A list in the block style `results` and `ideas` are written in, at one indentation. */
export function renderBlock(
    values: ScalarFieldValue[],
    indent: number,
    styles: (string | undefined)[] = []
): string {
    const items = values.map((item, at) => `- ${renderScalar(item, styleAt(styles, at))}`);
    return items.join(`\n${' '.repeat(indent)}`);
}
