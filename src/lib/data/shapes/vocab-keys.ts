// Layer 1, data, pure. The keys of one top-level key of config/catalogs/vocab.yml, read the one way
// the schema checks (data/snapshot/schema/lists.ts), the manifest form of the page
// (state/forms/schema.ts) and the code that decides by a word's flag all read them: a list gives
// one key for each entry that has one, and a map gives its own keys. A field narrows either to the
// rows that carry it as `true`, so `chips` with `blocked` is the chip words that carry
// `blocked: true`, and a field with a text narrows a map to the words whose row holds that text, so
// `deposit_statuses` with `push` and `public` is the words that carry `push: public`. A word a list
// does not hold is answered with the list's closest word when that word is within half the written
// word's length in single-letter changes, rounded down. The tiers the research audit skips are read
// here too, as the audit and the Orphans card read them.
//
// Every helper reads the config or the value its caller passes, with no state of its own: a caller
// drawing one record passes the words of that record's hub, and a caller drawing a list over the
// records of several hubs passes their union (`unionWords`), each word once with the row of the
// first hub that holds it. The fields a hub adds to its projects (`project_fields`, the `schema:`
// of its projects file) are among a hub's words.
//
// The schemas oculus ships for its collections are read here too: a collection's schema is the
// shipped rows with the rows of the hub file's own `schema:` added (`mergedSchemaRows`), and the
// project form is the shipped projects schema so merged, as the map the page's form, the schema of
// project.yml and the manifest write read (`projectForm`).

import { z } from 'zod';
import { PROJECTS_TARGET, rootOf } from '../helpers/hub-names.ts';
import type { Rooted, SchemaField } from '../model/index.ts';
import { fieldsOf } from './schema-field.ts';
import { mapShape, readAs, readOr, rowsShape } from './shapes.ts';

/**
 * The words the records of the hub `hub` are read under, and the union of every hub's words for
 * none: what a caller drawing the records of several hubs passes a helper.
 */
export type WordsOf = (hub?: string) => Record<string, unknown>;

/**
 * The words a record is read under: those of its own hub (`rootOf`) as `wordsOf` gives them, and
 * `config` when no `wordsOf` is given.
 */
export function recordWords(
    config: Record<string, unknown>,
    wordsOf: WordsOf | undefined,
    record: Rooted
): Record<string, unknown> {
    return wordsOf?.(rootOf(record)) ?? config;
}

/** The name of one vocabulary list entry: its `key` when it is a map, else the entry itself. */
const vocabKeyShape = z.union([
    z.object({ key: z.string() }).transform((row) => row.key),
    z.string()
]);

/** The names of a keyed vocabulary list, one per entry that has one. */
const vocabKeysShape = rowsShape(vocabKeyShape);

/** Whether a row carries a field as a flag: a map whose field is `true`. */
function holds(row: unknown, field: string): boolean {
    const map = readAs(mapShape, row);
    return map !== null && Object.hasOwn(map, field) && map[field] === true;
}

/**
 * The keys of a vocabulary key of vocab.yml: the entries of a list (a text, or a map's `key`) or
 * the keys of a map. With a field, only the rows that hold it count, so a plain text entry is left
 * out. Anything else has no keys.
 */
export function vocabKeys(value: unknown, field?: string): string[] {
    const map = readAs(mapShape, value);
    if (map !== null) {
        const keys = Object.keys(map);
        return field === undefined ? keys : keys.filter((key) => holds(map[key], field));
    }
    if (field === undefined) return readOr(vocabKeysShape, value, []);
    const rows: unknown[] = Array.isArray(value) ? value : [];
    return readOr(
        vocabKeysShape,
        rows.filter((row) => holds(row, field)),
        []
    );
}

/**
 * The vocabulary key and the field a `vocab.` source names after its prefix: `stages.live` is the
 * keys of `stages` whose row carries `live: true`, and `stages` is every key of `stages`.
 */
export function vocabSource(name: string): { key: string; field: string | undefined } {
    const dot = name.indexOf('.');
    return dot < 0
        ? { key: name, field: undefined }
        : { key: name.slice(0, dot), field: name.slice(dot + 1) };
}

/**
 * The words of a vocabulary map whose row holds a `color`, in the map's order: of `statuses`, every
 * status a collection entry's `status` takes.
 */
export function coloredWords(value: unknown): string[] {
    const rows = readAs(mapShape, value) ?? {};
    return Object.keys(rows).filter((word) =>
        Object.hasOwn(readAs(mapShape, rows[word]) ?? {}, 'color')
    );
}

/** The words of a vocabulary map of the merged config whose row carries a flag, as written. */
export function wordsWith(config: Record<string, unknown>, key: string, flag: string): string[] {
    return vocabKeys(Object.hasOwn(config, key) ? config[key] : undefined, flag);
}

/**
 * The one word of a vocabulary map of the merged config that carries a single-use flag (`new_idea`
 * of `stages`, `default_task` of `statuses`, `default` of `tiers`), or none: none when no word
 * carries it, and none when two or more do, which is a finding of the vocabulary
 * (data/sources/config/sections/vocab.ts), so no place in the map decides which word is written.
 */
export function oneWordWith(
    config: Record<string, unknown>,
    key: string,
    flag: string
): string | undefined {
    const words = wordsWith(config, key, flag);
    return words.length === 1 ? words[0] : undefined;
}

/**
 * The words of a vocabulary map of the merged config whose row holds `value` as the text of
 * `field`, in the map's order: of `deposit_statuses` with `push`, the words Push writes for a
 * repository of one visibility.
 */
export function wordsValued(
    config: Record<string, unknown>,
    key: string,
    field: string,
    value: string
): string[] {
    const map = readAs(mapShape, Object.hasOwn(config, key) ? config[key] : undefined) ?? {};
    return Object.keys(map).filter((word) => {
        const row = readAs(mapShape, map[word]);
        return row !== null && Object.hasOwn(row, field) && row[field] === value;
    });
}

/**
 * The one word of a vocabulary map of the merged config whose row holds `value` for a field that
 * names one word per value (`push` of `deposit_statuses`), or none: none when no word holds it and
 * none when two or more do, which is a finding of the vocabulary
 * (data/sources/config/sections/vocab.ts), so no place in the map decides which word is written.
 */
export function oneWordValued(
    config: Record<string, unknown>,
    key: string,
    field: string,
    value: string
): string | undefined {
    const words = wordsValued(config, key, field, value);
    return words.length === 1 ? words[0] : undefined;
}

/**
 * Whether a word, compared as written, carries a flag of a vocabulary map: a project's stage of
 * `stages`. A record that holds no word carries none.
 */
export function hasWord(
    config: Record<string, unknown>,
    key: string,
    flag: string,
    word: string | undefined
): boolean {
    return word !== undefined && wordsWith(config, key, flag).includes(word);
}

/** Whether any of the words, compared as written, carries a flag: a project's chips of `chips`. */
export function anyWord(
    config: Record<string, unknown>,
    key: string,
    flag: string,
    words: readonly string[]
): boolean {
    const flagged = wordsWith(config, key, flag);
    return words.some((word) => flagged.includes(word));
}

/**
 * The whole number a word, compared as written, carries for a field of a vocabulary map, or null
 * when it carries none: a stage's place in the Archival band (`dead` of `stages`).
 */
function wordNumber(
    config: Record<string, unknown>,
    key: string,
    field: string,
    word: string | undefined
): number | null {
    const map = readAs(mapShape, Object.hasOwn(config, key) ? config[key] : undefined);
    if (word === undefined || map === null || !Object.hasOwn(map, word)) return null;
    const row = readAs(mapShape, map[word]);
    const value = row !== null && Object.hasOwn(row, field) ? row[field] : undefined;
    return typeof value === 'number' && Number.isInteger(value) ? value : null;
}

/**
 * The words of a vocabulary map that carry a whole number for a field, in the order of that number,
 * and words of one number in the map's order: the stages of the Archival band.
 */
export function wordsNumbered(
    config: Record<string, unknown>,
    key: string,
    field: string
): string[] {
    const map = readAs(mapShape, Object.hasOwn(config, key) ? config[key] : undefined) ?? {};
    return Object.keys(map)
        .flatMap((word) => {
            const place = wordNumber(config, key, field, word);
            return place === null ? [] : [{ word, place }];
        })
        .sort((a, b) => a.place - b.place)
        .map((one) => one.word);
}

/**
 * Whether a word carries a flag of a vocabulary map: the word, trimmed and in lower case as a
 * record's status is read, is a key of the map whose row carries the flag.
 */
export function wordFlag(
    config: Record<string, unknown>,
    key: string,
    word: string,
    flag: string
): boolean {
    return wordsWith(config, key, flag).includes(word.trim().toLowerCase());
}

/**
 * The tiers `research_audit.skip_tiers` of the merged config names: the kinds of project the
 * audit's research rules leave alone and the Pillars view's Orphans card leaves out. A list that
 * is not a list of texts names none.
 */
export function skippedTiers(config: Record<string, unknown>): string[] {
    const block = readAs(mapShape, config.research_audit);
    return readOr(z.array(z.string()), block?.skip_tiers, []);
}

/**
 * The field a row of each list of a hub's words is told apart by in a union of several hubs'
 * words. A list not named here is a list of texts, each told apart by its text.
 */
const UNION_FIELD: Readonly<Record<string, string>> = {
    focus_lanes: 'key',
    roles: 'key',
    categories: 'key',
    venue_tiers: 'key',
    venue_categories: 'key',
    pillar_kinds: 'key',
    radar_buckets: 'key',
    fund_stages: 'label',
    position_stages: 'label',
    teaching_stages: 'label',
    project_fields: 'field'
};

/** What a row of a list is told apart by in a union: its field's value, or the row as text. */
function rowName(row: unknown, field: string | undefined): string {
    const map = readAs(mapShape, row);
    const named = map !== null && field !== undefined ? map[field] : undefined;
    if (typeof named === 'string') return named;
    return typeof row === 'string' ? row : JSON.stringify(row);
}

/**
 * The words of several hubs as one, in the order given: each key's value is the union of the
 * hubs' values, a map holding each word once with the first hub's row, in the order the words
 * first occur, and a list holding each row once (told apart as `UNION_FIELD` says) with the first
 * hub's row. A key whose values are of other kinds takes the first hub's value.
 */
export function unionWords(
    hubs: readonly Readonly<Record<string, unknown>>[]
): Record<string, unknown> {
    const union: Record<string, unknown> = {};
    const keys = [...new Set(hubs.flatMap((words) => Object.keys(words)))];
    for (const key of keys.filter((one) => one !== '__proto__')) {
        const values = hubs.flatMap((words) => (Object.hasOwn(words, key) ? [words[key]] : []));
        const maps = values.flatMap((value) => {
            const map = readAs(mapShape, value);
            return map === null ? [] : [map];
        });
        if (maps.length === values.length) {
            const merged = new Map<string, unknown>();
            for (const map of maps) {
                for (const [word, row] of Object.entries(map)) {
                    if (!merged.has(word)) merged.set(word, row);
                }
            }
            union[key] = Object.fromEntries(merged);
        } else if (values.every((value) => Array.isArray(value))) {
            const field = Object.hasOwn(UNION_FIELD, key) ? UNION_FIELD[key] : undefined;
            const seen = new Set<string>();
            union[key] = (values as unknown[][]).flat().filter((row) => {
                const name = rowName(row, field);
                if (seen.has(name)) return false;
                seen.add(name);
                return true;
            });
        } else {
            union[key] = values[0];
        }
    }
    return union;
}

/**
 * The Levenshtein distance between two words: the fewest single-character insertions, deletions and
 * substitutions that turn one into the other, compared character by character as written. It keeps
 * two rows of the table, the row above and the row being filled, so it holds two lists the length
 * of `to` whatever the length of `from`.
 */
function distance(from: string, to: string): number {
    let above = Array.from({ length: to.length + 1 }, (_, at) => at);
    for (let row = 1; row <= from.length; row += 1) {
        const filled = [row];
        for (let col = 1; col <= to.length; col += 1) {
            const swap = from[row - 1] === to[col - 1] ? 0 : 1;
            filled.push(Math.min(above[col] + 1, filled[col - 1] + 1, above[col - 1] + swap));
        }
        above = filled;
    }
    return above[to.length];
}

/**
 * The word of `words` closest to `word`, the one at the smallest Levenshtein distance, the first in
 * the list's order among those at one distance, when that distance is at most half the length of
 * `word`, rounded down; none when no word lies that near, and none for an empty list. It is what a
 * finding about a word the list does not hold names as the word meant. The bound is here, in the
 * one function every such finding calls, because a word further off is no likely misspelling of
 * the word written, and naming it would mislead the reader.
 */
export function closestWord(word: string, words: readonly string[]): string | undefined {
    const bound = Math.floor(word.length / 2);
    let best: { word: string; distance: number } | undefined;
    for (const one of words) {
        const far = distance(word, one);
        if (best === undefined || far < best.distance) best = { word: one, distance: far };
    }
    return best !== undefined && best.distance <= bound ? best.word : undefined;
}

/**
 * The key of the merged config holding the schemas oculus ships, one per kind of collection by its
 * registry word, each read from a file of config/schemas/collections/.
 */
export const COLLECTION_SCHEMAS_KEY = 'collection_schemas';

/**
 * The key of a hub's words holding the fields the hub adds to its projects: the `schema:` rows of
 * its projects collection file.
 */
export const PROJECT_FIELDS_KEY = 'project_fields';

/**
 * One schema oculus ships: its `schema:` rows in the shape of a collection file's `schema:`, the
 * `folder:` beside them as written (`folderRuleOf` reads it), and for the projects the editor's
 * sections in their order and the help line of each map a dotted field lies in (`groups`).
 */
export type ShippedSchema = {
    schema: unknown[];
    folder?: unknown;
    sections: string[];
    groups: Record<string, unknown>;
};

/** A shipped schema as its file writes it. */
const shippedShape = z.object({
    schema: z.array(z.unknown()),
    folder: z.unknown().optional(),
    sections: z.array(z.string()).optional().catch(undefined),
    groups: mapShape.optional().catch(undefined)
});

/**
 * The `folder:` of a collection's schema: the entries of the collection that are each to have a
 * folder of their own, those whose fields hold, for every field `when` names, one of the values it
 * gives that field. A value is one word or a list of words.
 */
export type FolderRule = { when: Record<string, string[]> };

/** The key of a collection's schema, beside its `schema:`, that holds its `FolderRule`. */
export const FOLDER_KEY = 'folder';

/** `folder:` as a schema writes it: a map of `when` alone, each field naming a word or a list. */
const folderRuleShape = z.strictObject({
    when: z.record(z.string(), z.union([z.string(), z.array(z.string())]))
});

/** A schema's `folder:` value read as its rule, or null for one that does not read. */
export function folderRuleOf(value: unknown): FolderRule | null {
    const read = readAs(folderRuleShape, value);
    if (read === null) return null;
    const when = Object.entries(read.when).map(([field, words]) => [
        field,
        typeof words === 'string' ? [words] : words
    ]);
    return { when: Object.fromEntries(when) as Record<string, string[]> };
}

/** Whether the fields of an entry hold, for every field the rule names, one of its words. */
export function folderRuleTakes(rule: FolderRule, fields: Record<string, unknown>): boolean {
    return Object.entries(rule.when).every(([field, words]) => {
        const value = fields[field];
        const text = typeof value === 'number' ? String(value) : value;
        return typeof text === 'string' && words.includes(text);
    });
}

/**
 * The schema oculus ships for the collections that carry the registry word `word`, out of the
 * merged config; undefined for a word it ships none for and for a value that does not read.
 */
export function shippedSchema(
    config: Readonly<Record<string, unknown>>,
    word: string | undefined
): ShippedSchema | undefined {
    if (word === undefined) return undefined;
    const all = readAs(mapShape, config[COLLECTION_SCHEMAS_KEY]);
    const read = all === null ? null : readAs(shippedShape, all[word]);
    if (read === null) return undefined;
    const held = { schema: read.schema, sections: read.sections ?? [], groups: read.groups ?? {} };
    return read.folder === undefined ? held : { ...held, folder: read.folder };
}

/**
 * A hub row left out of a collection's schema: its place in the hub's rows, the field, and whether
 * it restates a field an earlier row of the hub's own adds (`repeated`) rather than one oculus
 * ships.
 */
export type ShippedClash = { index: number; field: string; repeated?: true };

/** The keys a hub row may hold beside `field` when it names a shipped field: its choice list. */
const OPTIONS_ROW = ['field', 'options'];

/** The field a schema row names, when it is a map naming one by a text. */
function rowField(row: unknown): string | undefined {
    const name = readAs(mapShape, row)?.field;
    return typeof name === 'string' ? name : undefined;
}

/**
 * A collection's schema: the rows oculus ships, then the rows of the hub file's own `schema:` that
 * name no shipped field, in the file's order. A hub row naming a shipped `select` field with
 * `options` and nothing else sets that field's choice list; any other row naming a shipped field is
 * a clash, and the shipped field stands. A hub row naming a field an earlier row of its own adds is
 * a clash too, and the earlier row stands. With nothing shipped the file's own `schema:` is the
 * schema, less such repeated rows; a file `schema:` that is no list is the schema as written, and
 * adds nothing to a shipped one.
 */
export function mergedSchemaRows(
    shipped: readonly unknown[] | undefined,
    own: unknown
): { rows: unknown; clashes: ShippedClash[] } {
    if (shipped === undefined && !Array.isArray(own)) return { rows: own, clashes: [] };
    const rows = (shipped ?? []).map((row) => row);
    const clashes: ShippedClash[] = [];
    const at = new Map<string, number>();
    rows.forEach((row, index) => {
        const name = rowField(row);
        if (name !== undefined) at.set(name, index);
    });
    const added = new Set<string>();
    (Array.isArray(own) ? own : []).forEach((row: unknown, index) => {
        const map = readAs(mapShape, row);
        const name = rowField(row);
        if (name !== undefined && added.has(name)) {
            clashes.push({ index, field: name, repeated: true });
            return;
        }
        const place = name === undefined ? undefined : at.get(name);
        if (map === null || name === undefined || place === undefined) {
            if (name !== undefined) added.add(name);
            rows.push(row);
            return;
        }
        const base = readAs(mapShape, rows[place]) ?? {};
        const choices = Object.keys(map).every((key) => OPTIONS_ROW.includes(key));
        if (choices && base.type === 'select' && Array.isArray(map.options)) {
            rows[place] = { ...base, options: map.options };
        } else {
            clashes.push({ index, field: name });
        }
    });
    return { rows, clashes };
}

/**
 * The project form: the schema oculus ships for the projects (`shippedSchema` of `projects`) with
 * the hub's added rows laid in (`mergedSchemaRows`), as the map the form, the schema of project.yml
 * and the write read: `sections` each name under itself in order, `fields` each row under its
 * `field` key less `field`, and `groups`. An added field is placed after the last field of its
 * section and after the rows before it of that section, in the hub's order, and a section the
 * shipped list does not hold is added after it, in the order the added rows first name it, so a
 * row the hub adds is drawn whatever section it names, as a row added to any collection is. A row
 * is checked by the schema run as every collection file's `schema:` is. Undefined when oculus ships
 * no projects schema.
 */
export function projectForm(
    config: Readonly<Record<string, unknown>>,
    rows: unknown
):
    | { sections: Record<string, string>; fields: Record<string, unknown>; groups: unknown }
    | undefined {
    const shipped = shippedSchema(config, PROJECTS_TARGET);
    if (shipped === undefined) return undefined;
    // The merged rows are the shipped rows, a choice list a hub sets laid in, then the added rows.
    const all = readOr(z.array(z.unknown()), mergedSchemaRows(shipped.schema, rows).rows, []);
    const count = shipped.schema.length;
    const placed: [string, unknown][] = [];
    const entryOf = (map: Record<string, unknown>): Record<string, unknown> =>
        Object.fromEntries(Object.entries(map).filter(([key]) => key !== 'field'));
    for (const row of all.slice(0, count)) {
        const map = readAs(mapShape, row);
        if (map !== null && typeof map.field === 'string') placed.push([map.field, entryOf(map)]);
    }
    const named = new Set(placed.map(([name]) => name));
    const sections = [...shipped.sections];
    for (const row of all.slice(count)) {
        const map = readAs(mapShape, row);
        if (map === null || typeof map.field !== 'string' || named.has(map.field)) continue;
        named.add(map.field);
        if (typeof map.section === 'string' && !sections.includes(map.section)) {
            sections.push(map.section);
        }
        const last = placed.findLastIndex(
            ([, one]) => readAs(mapShape, one)?.section === map.section
        );
        placed.splice(last < 0 ? placed.length : last + 1, 0, [map.field, entryOf(map)]);
    }
    return {
        sections: Object.fromEntries(sections.map((name) => [name, name])),
        fields: Object.fromEntries(placed),
        groups: shipped.groups
    };
}

/**
 * The project form (`projectForm`) as the rows of a collection's schema, each under its field, read
 * by the reader every collection's schema is read with (`fieldsOf`), so the form a page draws and
 * the schema the build reads are one. None when a row does not read, as for any collection whose
 * schema does not read; the projects file's `schema:` key carries the finding.
 */
export function projectSchemaRows(
    config: Readonly<Record<string, unknown>>,
    rows: unknown
): SchemaField[] {
    const form = projectForm(config, rows);
    const all = Object.entries(form?.fields ?? {}).map(([field, row]) => ({
        ...(readAs(mapShape, row) ?? {}),
        field
    }));
    return fieldsOf(all) ?? [];
}
