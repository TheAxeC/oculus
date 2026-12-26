// Layer 2, server. The manifest half of the write path: what a form value becomes, which paths may
// be written at all, one project.yml edited, and what a new project starts with.
//
// A manifest's path is the reader's, never the request's: the id names a manifest hubManifests
// already found, by the walk of the workspace's folders, inside the hub's folder or as the
// manifest of a workspace folder that is a project, and insideHub (inside the hub) or isFolderFile
// (for a workspace folder) checks the resolved path again before the write. The fields a write may
// name are the fields of the hub's project form (the shipped projects schema with the fields its
// projects file adds), whatever the project's tier.
//
// Every reason a write refuses with is a line of config/text/server.yml under
// `server.manifest_write`, worded with `words` from the configuration's text catalog, but a
// `period` field's value the period reader refuses, which takes the collection editor's sentence
// `server.entries.type_period`, so both editors refuse a period in the same words.
//
// server/edit/writes.ts is the route and re-exports the writers an importer needs (`coerce`,
// `fieldTypes` and `writeManifest`); the undo imports `manifestValue` from this file to read a
// manifest's value back before it writes.
//
// A write that clears a field, or takes a row out of a list of rows, puts the text it removed on
// that field's change record, and any other write of rows the text it replaced. The undo hands it
// back to `writeManifest`, which puts it where it stood when it fits the file; otherwise the value
// is written as any value is, on a new line, or inside its line for text removed from a flow map.
//
// Whether a path lies in a folder is read from server/core/paths.ts (`below`).

import { readFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { z } from 'zod';
import { readPeriod } from '../../../data/helpers/dates.ts';
import { byKey, isMap } from '../../../data/helpers/guards.ts';
import { ROOT_FOLDER, tierOf } from '../../../data/helpers/hub-names.ts';
import { hubPlaces } from '../../../data/sources/documents/places.ts';
import { hubManifests } from '../../files/roots.ts';
import { throughSchema } from '../../../data/snapshot/hubs/references.ts';
import { fieldNames } from '../../../data/snapshot/validate.ts';
import { plain } from '../../core/changes.ts';
import { writeTextAtomic } from '../../core/json.ts';
import { words } from '../../core/words.ts';
import { mapShape, readAs } from '../../../data/shapes/shapes.ts';
import { oneWordWith, vocabKeys } from '../../../data/shapes/vocab-keys.ts';
import {
    expect as expectValue,
    safeParse,
    sameValue,
    setFields,
    settable
} from '../../core/files/yaml/yaml-edit.ts';
import { insertRemoved } from './restore.ts';
import { putBack, replacedLines, replacedShape, replacedText } from './config/config-checks.ts';
import type { ChangeRecord, RemovedText, ReplacedText } from '../../core/changes.ts';
import type { Refusal, SetFieldsResult } from '../../core/files/yaml/yaml-edit.ts';
import { isBlockScalar } from '../../core/files/yaml/yaml-values.ts';
import type { FieldValue, ScalarMap } from '../../core/files/yaml/yaml-values.ts';
import type { ScalarFieldValue } from '../../../data/helpers/files/yaml/collection-text.ts';
import type { PortfolioConfig, RawManifest, SchemaField } from '../../../data/model/index.ts';
import type { WriteOutcome } from '../writes.ts';
import { below } from '../../core/paths.ts';
import { projectsEntry } from '../../../data/index.ts';
import { writeEntry } from './entries.ts';

/** The name of the manifest file, which is the only name this module ever writes. */
const MANIFEST = 'project.yml';

/**
 * The fields no write touches. `id` is the record's id, which every other record names it by and
 * the walk (data/sources/records/manifests.ts) claims once, so a write never changes it.
 */
const READ_ONLY = ['id'];

/** One field of a schema, which declares a type when it holds a text `type`. */
const fieldTypeShape = z.looseObject({ type: z.string() });

/**
 * The type of every field of a schema that declares one, keyed by the field's name in the order
 * the schema gives them, out of the schema's `fields` map. An entry that is no map or has no text
 * `type` is left out, and a schema of no `fields` map declares none.
 */
const fieldTypesShape = z
    .object({ fields: mapShape })
    .transform((schema) => {
        const types: Record<string, string> = {};
        for (const [name, entry] of Object.entries(schema.fields)) {
            const declared = fieldTypeShape.safeParse(entry);
            if (declared.success) types[name] = declared.data.type;
        }
        return types;
    })
    .catch(() => ({}));

/**
 * The field types, read out of the same project form (`projectForm` of data/shapes/vocab-keys.ts)
 * the client's state/forms/schema.ts reads. The two readers are separate because the boundary
 * table lets `state/` import `data/model` and `data/helpers/guards` and nothing else of layer 1,
 * so a shared module would be a boundary violation rather than a saving; what they share is the
 * form the configuration gives, which is the point of config as data.
 */
export function fieldTypes(schema: unknown): Record<string, string> {
    return fieldTypesShape.parse(schema);
}

/** The `foreign_key:` of a manifest field: one target or a list of them. */
const foreignKeyShape = z
    .union([z.string().transform((one) => [one]), z.array(z.string())])
    .optional()
    .catch(undefined);

/** One field of a schema with its type and `foreign_key:`, in the `fields` map or a list row. */
const sourcedShape = z.looseObject({ type: z.string(), foreign_key: foreignKeyShape });

/**
 * The fields of a manifest schema in the shape the walk of data/snapshot/hubs/references.ts reads,
 * from the `fields` map of the project form.
 */
const schemaFieldsShape = z
    .object({ fields: mapShape })
    .transform((schema) => sourced(Object.entries(schema.fields)))
    .catch(() => []);

/** The named entries that read as a field with a type, each as a schema field. */
function sourced(entries: [string, unknown][]): SchemaField[] {
    const out: SchemaField[] = [];
    for (const [field, entry] of entries) {
        const read = sourcedShape.safeParse(entry);
        if (field === '' || !read.success) continue;
        const { type, foreign_key: keys } = read.data;
        out.push(keys === undefined ? { field, type } : { field, type, foreign_key: keys });
    }
    return out;
}

/**
 * The fields with the hub's key and a colon taken off every value that names an entry (a
 * `foreign_key:` of the manifest schema that names no vocabulary list), since the portfolio names
 * an entry by its hub and its key (data/snapshot/hubs/merge.ts) and the hub's own manifest holds
 * the key. A value without the prefix, the key a form sends, is kept as it is.
 */
function hubOwnFields(
    schema: unknown,
    fields: Record<string, unknown>,
    key: string
): Record<string, unknown> {
    const lead = `${key}:`;
    return throughSchema(schemaFieldsShape.parse(schema), fields, (value) =>
        value.startsWith(lead) ? value.slice(lead.length) : value
    );
}

/** The words a checkbox is true in: what a form posts, and what YAML already holds. */
const TRUE = [true, 'true', 'True', '1', 'on', 1];

/** Types whose value is one line of text. */
const TEXTS = ['text', 'textarea', 'date', 'period', 'select'];

/** Types whose value is a list of strings. */
const LISTS = ['tags', 'chips', 'lines'];

/** The type whose value is a list of rows of text fields (`code_availability.anonymize`). */
const ROWS = 'rows';

/** The type whose value is a list of rows of a label and a value (`meta`). */
const METALIST = 'metalist';

/** The keys a row of a `metalist` holds, and no other. */
const METALIST_KEYS = ['label', 'value'];

/** The types a form control of the manifest has, which `coerce` reads a value of. */
const WRITABLE = ['checkbox', ROWS, METALIST, ...LISTS, ...TEXTS];

/** A refusal reason, or the value to write. The two are told apart by the shape. */
type Coerced = { value: FieldValue } | { reason: string };

/**
 * How the values of one write are read. A `form` value is what a control posted, so an empty
 * control clears its field (`coerce`). A `record` value is what a change record holds, the value
 * the file had, and is written as it is, so an empty list, an empty text and `false` go back into
 * the file and `null` takes the field out. A `machine` value is one Oculus computed itself (the
 * Zenodo deposit's DOI, status, date and share link): it is read as a form value, and it may be
 * written to a `readonly` field, which is read-only to the form alone.
 */
export type ValueReading = 'form' | 'record' | 'machine';

/**
 * Why a field of this type is never written, whichever way its value is read, or null when it may
 * be: the schema decides what may be written, for a record as for a form.
 */
function unwritable(type: string, catalog: Record<string, string>): string | null {
    if (type === 'readonly') return words(catalog, 'server.manifest_write.read_only');
    if (type === 'keymap') return words(catalog, 'server.manifest_write.map_field');
    if (!WRITABLE.includes(type)) return words(catalog, 'server.manifest_write.unknown_type', type);
    return null;
}

/**
 * One form value as the manifest's own kind of value. An empty text, an empty list and an unticked
 * checkbox all clear the field, which is what the form means by leaving a control empty. A number
 * the manifest holds as a number (`year`) stays a number, so editing the title beside it does not
 * turn it into a string. A `period` field's value that the period reader refuses is refused with
 * the field's name.
 */
export function coerce(
    type: string,
    raw: unknown,
    current: unknown,
    catalog: Record<string, string>,
    name: string
): Coerced {
    const reason = unwritable(type, catalog);
    if (reason !== null) return { reason };
    if (type === 'period' && notPeriod(raw)) {
        return { reason: words(catalog, 'server.entries.type_period', name) };
    }
    if (type === 'checkbox') {
        return { value: TRUE.includes(raw as string | number | boolean) ? true : null };
    }
    if (type === ROWS) {
        const wrong = words(catalog, 'server.manifest_write.rows_not_records');
        return rowsValue(raw, current, catalog, wrong);
    }
    if (type === METALIST) {
        const wrong = words(catalog, 'server.manifest_write.rows_not_labelled');
        return rowsValue(raw, current, catalog, wrong, METALIST_KEYS);
    }
    if (LISTS.includes(type)) {
        const items =
            typeof raw === 'string'
                ? raw.split(type === 'lines' ? '\n' : ',')
                : Array.isArray(raw)
                  ? raw
                  : null;
        if (items === null) return { reason: words(catalog, 'server.manifest_write.not_list') };
        const strings: string[] = [];
        for (const item of items) {
            if (typeof item !== 'string')
                return { reason: words(catalog, 'server.manifest_write.list_not_strings') };
            const trimmed = item.trim();
            if (trimmed !== '') strings.push(trimmed);
        }
        return { value: strings.length === 0 ? null : strings };
    }
    if (raw === null || raw === undefined) return { value: null };
    if (typeof raw === 'boolean' || typeof raw === 'number') return { value: raw };
    if (typeof raw !== 'string')
        return { reason: words(catalog, 'server.manifest_write.not_text') };
    const text = raw.trim();
    if (text === '') return { value: null };
    if (typeof current === 'number' && /^-?\d+(?:\.\d+)?$/.test(text))
        return { value: Number(text) };
    return { value: text };
}

/** Whether a form value is neither empty nor a period, so a `period` field refuses it. */
function notPeriod(raw: unknown): boolean {
    if (raw === null || raw === undefined) return false;
    const value = typeof raw === 'string' ? raw.trim() : raw;
    return value !== '' && readPeriod(value) === null;
}

/** A row as the form shows it: each value as its trimmed text, one without a text left out. */
function shownRow(row: Record<string, unknown>): Record<string, string> {
    const shown: Record<string, string> = {};
    for (const [name, held] of Object.entries(row)) {
        const text = isBlockScalar(held) && held !== null ? String(held).trim() : '';
        if (text !== '') shown[name] = text;
    }
    return shown;
}

/**
 * The rows a form posts with the values the manifest holds. A row that shows what a held row shows
 * is that held row, and in any other row a text that a held row shows as a number or a flag under
 * the same key is that number or flag, so the rows the reader left alone are written as they are.
 */
function heldRows(rows: Record<string, string>[], current: unknown): ScalarMap[] {
    const held = Array.isArray(current) ? current.filter(isMap) : [];
    const free = held.map((row) => ({ row, shown: shownRow(row) }));
    const valueOf = (name: string, text: string): ScalarFieldValue => {
        const found = held
            .map((row) => row[name])
            .find((one) => typeof one !== 'string' && isBlockScalar(one) && String(one) === text);
        return isBlockScalar(found) ? found : text;
    };
    return rows.map((row) => {
        const at = free.findIndex((one) => isDeepStrictEqual(one.shown, row));
        if (at >= 0) return free.splice(at, 1)[0].row as ScalarMap;
        return Object.fromEntries(
            Object.entries(row).map(([name, text]) => [name, valueOf(name, text)])
        );
    });
}

/**
 * A list of rows as the manifest holds it: each row a map of its text fields, trimmed, a field left
 * empty dropped and a row left empty dropped; no row left clears the field. A number or a flag in a
 * row is written as the text it prints as, unless the manifest holds that number or flag there
 * (`heldRows`). An item that is no row, a field that holds a map or a list and, where `keys` names
 * the keys a row may hold, any other key are refused with `wrong`.
 */
function rowsValue(
    raw: unknown,
    current: unknown,
    catalog: Record<string, string>,
    wrong: string,
    keys?: readonly string[]
): Coerced {
    if (raw === null || raw === undefined) return { value: null };
    if (!Array.isArray(raw)) return { reason: words(catalog, 'server.manifest_write.not_list') };
    const rows: Record<string, string>[] = [];
    for (const item of raw) {
        if (!isMap(item)) return { reason: wrong };
        for (const [name, held] of Object.entries(item)) {
            if (keys !== undefined && !keys.includes(name)) return { reason: wrong };
            if (held !== undefined && !isBlockScalar(held)) return { reason: wrong };
        }
        const row = shownRow(item);
        if (Object.keys(row).length > 0) rows.push(row);
    }
    return { value: rows.length === 0 ? null : heldRows(rows, current) };
}

/** One value read the way the write says, as `coerce` does for a form and as it is for a record. */
function readValue(
    reading: ValueReading,
    type: string,
    raw: unknown,
    current: unknown,
    catalog: Record<string, string>,
    name: string
): { value: unknown } | { reason: string } {
    if (reading === 'form') return coerce(type, raw, current, catalog, name);
    if (reading === 'machine') {
        return coerce(type === 'readonly' ? 'text' : type, raw, current, catalog, name);
    }
    const reason = unwritable(type, catalog);
    return reason === null ? { value: raw } : { reason };
}

/** The value a dotted field currently holds in a manifest record, or undefined. */
function currentOf(manifest: Record<string, unknown>, field: string): unknown {
    const dot = field.indexOf('.');
    if (dot < 0) return manifest[field];
    const name = field.slice(0, dot);
    const parent = manifest[name];
    return isMap(parent) ? parent[field.slice(dot + 1)] : undefined;
}

/**
 * A manifest a write may edit: its file, the keys it holds now, the schema that names the fields a
 * write may touch, and why the file may not be written when it may not.
 */
type Home = {
    file: string;
    data: Record<string, unknown>;
    schema: unknown;
    refusal: string | null;
};

/**
 * Whether the manifest of a project of a workspace folder is a manifest file of that folder: its
 * top `project.yml` or its `.oculus/project.yml`.
 */
function isFolderFile(manifest: RawManifest): boolean {
    if (manifest.workspaceFolder === undefined) return false;
    const file = resolve(manifest.file);
    const { dir } = manifest.workspaceFolder;
    return (
        file === resolve(join(dir, MANIFEST)) || file === resolve(join(dir, ROOT_FOLDER, MANIFEST))
    );
}

/**
 * The manifest an id names, or null when there is none or the project is a row of the projects
 * file, which the collection writer edits. It is found by hubManifests among the projects that
 * belong to the hub.
 */
function homeOf(hub: string, config: PortfolioConfig, id: string): Home | null {
    const manifest = hubManifests(hub, config).find((one) => one.id === id);
    if (manifest === undefined || manifest.row !== undefined) return null;
    const own =
        manifest.workspaceFolder === undefined
            ? insideHub(hub, manifest.file)
            : isFolderFile(manifest);
    const refused =
        manifest.workspaceFolder === undefined
            ? words(config.text, 'server.manifest_write.not_in_hub')
            : words(config.text, 'server.manifest_write.not_folder_file');
    return {
        file: manifest.file,
        data: manifest,
        schema: config.schema,
        refusal: own ? null : refused
    };
}

/**
 * The file one manifest id names and the text it holds, for a write that edits the file's lines
 * (a subtask), or null when the id names no manifest or the manifest may not be written.
 */
export function manifestSource(
    hub: string,
    config: PortfolioConfig,
    id: string
): { file: string; source: string } | null {
    const home = homeOf(hub, config, id);
    if (home === null) return null;
    if (home.refusal !== null) return null;
    try {
        return { file: home.file, source: readFileSync(home.file, 'utf8') };
    } catch {
        return null;
    }
}

/**
 * The value one manifest field holds now, and whether the hub still has that project at all. It is
 * what an undo checks before it writes: a field the reader has since edited by hand is not written
 * over by taking an older change back.
 */
export function manifestValue(
    hub: string,
    config: PortfolioConfig,
    id: string,
    field: string
): { found: boolean; value: unknown } {
    const home = homeOf(hub, config, id);
    if (home === null) return { found: false, value: null };
    const value = currentOf(home.data, field);
    return { found: true, value: value === undefined ? null : value };
}

/** Whether a path is a manifest inside the hub's folder. */
function insideHub(hub: string, file: string): boolean {
    const path = resolve(file);
    return basename(path) === MANIFEST && below(path, resolve(hub));
}

/** The removed lines of a record: where they stood, what they said and the text after them. */
const removedShape = z.object({
    offset: z.number().refine((at) => Number.isInteger(at) && at >= 0),
    text: z.string().min(1),
    next: z.string()
}) satisfies z.ZodType<RemovedText>;

/**
 * The removed lines of a change record, or null when the record holds none that can be used: the
 * key is a map with a non-negative whole `offset`, a non-empty `text` and a `next` that is a
 * string. The log is a file a hand may have edited, so anything else is read as no lines at all.
 */
function removedOf(raw: unknown): RemovedText | null {
    return readAs(removedShape, raw);
}

/**
 * The lines a write removed put back, when the write is that one field with a value to give back
 * and the lines fit the file; null when the value is to be written instead.
 */
function removedBack(
    source: string,
    wanted: Record<string, unknown>,
    back: RemovedText | null,
    catalog: Record<string, string>
): Restored | null {
    const entries = Object.entries(wanted);
    if (back === null || entries.length !== 1) return null;
    const [[field, value]] = entries;
    if (value === null) return null;
    const out = insertRemoved(source, field, value, back, catalog);
    return out.changed.length > 0 ? { ...out, removed: {}, steps: [] } : null;
}

/** What a write that put text back answers, with the text it replaced where it knows it. */
type Restored = SetFieldsResult & { replaced?: ReplacedText | null };

/** The places of the lines `held` in a text, the one nearest `offset` first. */
function placesOf(source: string, held: string, offset: number): number[] {
    const places: number[] = [];
    for (let at = source.indexOf(held); at >= 0; at = source.indexOf(held, at + 1)) {
        if (at === 0 || source[at - 1] === '\n') places.push(at);
    }
    return places.sort((one, other) => Math.abs(one - offset) - Math.abs(other - offset));
}

/**
 * The text a write replaced put back over the text it left, when the write is that one field: at
 * the place nearest the recorded one where the file holds that text and reads, with the earlier
 * text back, as itself with the field set to the value given back. Null when no place does, and
 * the value is to be written instead.
 */
function textBack(
    source: string,
    wanted: Record<string, unknown>,
    replaced: unknown
): Restored | null {
    const put = readAs(replacedShape, replaced);
    const entries = Object.entries(wanted);
    if (put === null || put.after === '' || entries.length !== 1) return null;
    const [[field, value]] = entries;
    const allowed = settable(field);
    const now = safeParse(source);
    if ('why' in allowed || now === null) return null;
    // Without the field the two files read the same, whether its key stands there or not.
    expectValue(now, allowed.path, null);
    for (const offset of placesOf(source, put.after, put.offset)) {
        const text = putBack(source, { ...put, offset });
        const then = text === null ? null : safeParse(text);
        if (text === null || then === null || !sameValue(value, currentOf(then, field))) continue;
        expectValue(then, allowed.path, null);
        if (!isDeepStrictEqual(now, then)) continue;
        const back = { text, changed: [field], refused: [], removed: {}, steps: [] };
        return { ...back, replaced: replacedLines(source, text, false) };
    }
    return null;
}

/** Whether a value is a list that holds a row. */
function holdsRow(value: unknown): boolean {
    return Array.isArray(value) && value.some(isMap);
}

/**
 * The text the edit of one field replaced, at the place it has in the file the whole write left:
 * the edits after it move that place by what they add or take above it. Null when a later edit
 * changed that text.
 */
function replacedOf(edit: SetFieldsResult, field: string): ReplacedText | null {
    const at = edit.steps.findIndex((step) => step.field === field);
    if (at < 0) return null;
    const own = replacedLines(edit.steps[at].before, edit.steps[at].after, false);
    if (own === null) return null;
    for (const step of edit.steps.slice(at + 1)) {
        const later = replacedText(step.before, step.after);
        if (later === null || later.offset >= own.offset) continue;
        own.offset += later.after.length - later.before.length;
    }
    return own.offset >= 0 && edit.text.startsWith(own.after, own.offset) ? own : null;
}

/**
 * Set fields of one project's manifest. The file is written only when the edit changed something,
 * so a form saved with nothing altered leaves the file's mtime alone. The values are read as a form
 * unless `reading` says they are a change record's (`ValueReading`).
 *
 * `kept` is the text a change record kept of the one field being given back: the lines the write
 * removed, or the text it replaced. It is used only for a record's value, and when it is well
 * formed and fits the file the text is put back where it stood instead of the value being written;
 * a record's group name is given a value only by its removed lines. Every check of the write is
 * made first, so a record that fails one is refused as any other.
 *
 * `hubKey` is the key of the hub the manifest belongs to: a value of a field that names a record
 * may come with that name in front, and is written without it.
 *
 * `quoted` names the fields whose text is written in double quotes whether the key is new or held
 * (core/files/yaml/yaml-edit.ts `setFields`), for a value that must read back as text.
 */
export function writeManifest(
    hub: string,
    config: PortfolioConfig,
    id: string,
    given: Record<string, unknown>,
    reading: ValueReading = 'form',
    kept: { removed?: unknown; replaced?: unknown } = {},
    hubKey?: string,
    quoted: readonly string[] = []
): WriteOutcome {
    const manifest = homeOf(hub, config, id);
    if (manifest === null) {
        // A project that is a row of the projects file is edited as the entry it is.
        const projects = projectsEntry(config.collections);
        const row = hubManifests(hub, config).some((one) => one.id === id && one.row !== undefined);
        return row && projects !== undefined
            ? writeEntry(
                  hub,
                  config,
                  projects.key,
                  id,
                  given,
                  undefined,
                  hubKey,
                  reading === 'record'
              )
            : { found: false, changed: [], refused: [] };
    }
    if (manifest.refusal !== null) {
        return {
            found: true,
            changed: [],
            refused: [{ field: '', reason: manifest.refusal }]
        };
    }

    const fields = hubKey === undefined ? given : hubOwnFields(manifest.schema, given, hubKey);
    const named = new Set(fieldNames(manifest.schema));
    // The parents of the dotted names, `status` for `status.line`: a group the schema names by its
    // children may be cleared whole by its parent name. A value for the parent is still refused:
    // only its children take one.
    const groups = new Set(
        [...named].filter((one) => one.includes('.')).map((one) => one.slice(0, one.indexOf('.')))
    );
    const types = fieldTypes(manifest.schema);
    const single = reading === 'record' && Object.keys(fields).length === 1;
    const back = single ? removedOf(kept.removed) : null;
    const refused: Refusal[] = [];
    const wanted: Record<string, unknown> = {};
    // A group given a value, which only its removed lines can write.
    const offered: string[] = [];
    for (const [field, raw] of Object.entries(fields)) {
        if (!named.has(field)) {
            const clearing = raw === null || raw === undefined || raw === '';
            if (groups.has(field) && clearing) {
                wanted[field] = null;
                continue;
            }
            if (groups.has(field) && back !== null) {
                wanted[field] = raw;
                offered.push(field);
                continue;
            }
            refused.push({
                field,
                reason: groups.has(field)
                    ? words(config.text, 'server.manifest_write.group')
                    : words(config.text, 'server.manifest_write.not_in_schema')
            });
            continue;
        }
        if (READ_ONLY.includes(field.split('.')[0])) {
            refused.push({
                field,
                reason: words(config.text, 'server.manifest_write.id_read_only')
            });
            continue;
        }
        const out = readValue(
            reading,
            types[field] ?? 'text',
            raw,
            currentOf(manifest.data, field),
            config.text,
            field
        );
        if ('reason' in out) {
            refused.push({ field, reason: out.reason });
            continue;
        }
        wanted[field] = out.value;
    }

    let source: string;
    try {
        source = readFileSync(manifest.file, 'utf8');
    } catch {
        return {
            found: true,
            changed: [],
            refused: [
                ...refused,
                { field: '', reason: words(config.text, 'server.manifest_write.unreadable') }
            ]
        };
    }

    const restored: Restored | null =
        removedBack(source, wanted, back, config.text) ??
        (single ? textBack(source, wanted, kept.replaced) : null);
    if (restored === null) {
        for (const field of offered) {
            refused.push({ field, reason: words(config.text, 'server.manifest_write.group') });
        }
    }
    const edit =
        restored ??
        setFields(
            source,
            Object.fromEntries(
                Object.entries(wanted).filter(([field]) => !offered.includes(field))
            ),
            config.text,
            quoted
        );
    if (edit.changed.length > 0) writeTextAtomic(manifest.file, edit.text);
    // The value each field had is read off the manifest the edit was computed against, so the
    // record is made where both halves are in hand rather than by reading the file again. A field
    // written only for its quoting, its value the one it held, makes no record, so History and its
    // Undo carry only the fields whose value changed.
    const moved = edit.changed.filter(
        (field) => !sameValue(wanted[field], currentOf(manifest.data, field))
    );
    const records: ChangeRecord[] = moved.map((field) => {
        const record: ChangeRecord = {
            file: manifest.file,
            key: id,
            field,
            before: plain(currentOf(manifest.data, field)),
            after: plain(wanted[field]),
            undo: 'field'
        };
        const cut = byKey(edit.removed, field);
        if (cut !== undefined) return { ...record, removed: cut };
        // A value written back does not bring back the comments, the quoting and the places of
        // rows, nor those of a key taken out in several pieces, so their record holds the text.
        const texts = holdsRow(record.before) || holdsRow(record.after) || record.after === null;
        const replaced = restored === null ? texts && replacedOf(edit, field) : restored.replaced;
        return replaced ? { ...record, replaced } : record;
    });
    return {
        found: true,
        changed: edit.changed,
        refused: [...refused, ...edit.refused],
        records
    };
}

/** What a new project's id may be. */
const IDEA_ID = /^[a-z0-9][a-z0-9-]*$/;

/** One text field of a form, trimmed, or the empty string when it is not text. */
const trimmedShape = z
    .string()
    .transform((raw) => raw.trim())
    .catch('');

/** One refused field of a new project, with the sentence of the text catalog that says why. */
function ideaRefusal(field: string, reason: string): WriteOutcome {
    return { found: true, changed: [], refused: [{ field, reason }] };
}

/**
 * The README a new project's folder gets: the name of the first `.md` document of its places that
 * sits in the project folder itself, or null when none does and no README is written. A new
 * project sets no `paths`, so its places are the hub's (`hubPlaces`).
 */
function readmeOf(config: PortfolioConfig): string | null {
    const row = hubPlaces(config.layout, config.merged).docs.find(
        (one) => !one.name.includes('/') && one.name.toLowerCase().endsWith('.md')
    );
    return row?.name ?? null;
}

/**
 * The fields a new project of the `new-entry` write starts with, a row of the projects file or a
 * folder of its own alike: the fields sent, the id and the tier checked, and what the project of
 * an idea starts with where the fields name nothing: as its `stage` the one word of `stages`
 * carrying `new_idea` (none when no word carries it, or several do), so a project of any tier
 * starts on the Focus board's Idea lane when that lane holds the stage, and as its status line
 * and its `next` the words of config/text/server.yml for its tier (`idea_status_<tier>`,
 * `idea_next_<tier>`, a tier with no `next` word getting no `next`), with no chip. `fields.tier`
 * is the tier of the board the form was opened on; a write that names none is made in the default
 * tier, the one word of `tiers` carrying `default`, and is refused as naming no tier when no word
 * carries it or several do. An id that is not lower case letters, digits and hyphens and a tier
 * that is no word of `tiers` or has no words are refused.
 */
export function projectStart(
    config: PortfolioConfig,
    fields: Record<string, unknown>
): { fields: Record<string, unknown> } | { refusal: WriteOutcome } {
    const catalog = config.text;
    const id = trimmedShape.parse(fields.id);
    if (!IDEA_ID.test(id)) {
        return { refusal: ideaRefusal('id', words(catalog, 'server.manifest_write.idea_id')) };
    }
    const vocab = config.merged;
    const tiers = vocabKeys(vocab.tiers);
    const named = trimmedShape.parse(fields.tier);
    const tier = tierOf(
        fields.tier === undefined ? oneWordWith(vocab, 'tiers', 'default') : named,
        tiers
    );
    const statusText =
        tier === undefined
            ? undefined
            : byKey(catalog, `server.manifest_write.idea_status_${tier}`);
    if (fields.tier === undefined && tier === undefined) {
        const none = words(catalog, 'server.manifest_write.idea_tier_none');
        return { refusal: ideaRefusal('tier', none) };
    }
    if (tier === undefined || statusText === undefined) {
        const wrong = words(catalog, 'server.manifest_write.idea_tier', named);
        return { refusal: ideaRefusal('tier', wrong) };
    }
    const nextText = byKey(catalog, `server.manifest_write.idea_next_${tier}`);
    const started: Record<string, unknown> = { ...fields, id, tier };
    const stage = oneWordWith(vocab, 'stages', 'new_idea');
    if (started.stage === undefined && stage !== undefined) started.stage = stage;
    if (started.status === undefined) started.status = { chips: [], line: statusText };
    if (started.next === undefined && nextText !== undefined) started.next = nextText;
    return { fields: started };
}

/**
 * The README a new project's folder gets beside its `project.yml`, by the name `readmeOf` gives,
 * or null when none is written: its title (its id when it has none), its `eli5` (its title when it
 * has none) and, when it has one, its `next` under the heading `idea_next_heading`.
 */
export function projectReadme(
    config: PortfolioConfig,
    fields: Record<string, unknown>
): { name: string; text: string } | null {
    const name = readmeOf(config);
    if (name === null) return null;
    const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');
    const title = text(fields.title) || text(fields.id);
    const eli5 = text(fields.eli5) || title;
    const next = text(fields.next);
    const heading = words(config.text, 'server.manifest_write.idea_next_heading');
    const body =
        next === ''
            ? `# ${title}\n\n${eli5}\n`
            : `# ${title}\n\n${eli5}\n\n## ${heading}\n\n${next}\n`;
    return { name, text: body };
}
