// Layer 1, data. One build of the schemas and the checks over them: the hub's files are read, each
// schema is generated from the files' own `schema:` blocks and the Oculus schema files, every
// document the hub's findings cover is checked against its schema, and the set of schemas with the
// rules that match them to files is handed back for the editor, the reader's bookmarks file among
// them.
//
// The findings are the schema's side of the integrity gate: a key no schema declares, a value
// outside its options, a reference to a key no hub of the workspace holds, a field outside its
// `when`, a required field that is missing, a key that stands twice in a referenced file, a
// `schema:` block that does not read, a file of entries whose primary key is missing, doubled or
// does not read, a `display:` rank that does not read or orders two fields, a file a `foreign_key:`
// names whose schema ranks no field by `display:`, and a field the file's `collections:` entry
// sorts its cards by that its schema does not name. The documents checked are the project
// manifests, the hub's data files, and the `project.yml` of each entry with a folder of its own, by
// the fields of the collection it names (folder-file.ts). The other schemas serve the editor alone:
// the readers of their files report their own findings. The texts of the manifests and hub data
// files the run read come back with it, so the reference index (snapshot/references/) scans them
// without reading a file again.
//
// Server side only: it reads the files it checks.

import { readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { LineCounter, isNode, parse, parseDocument } from 'yaml';
import { findingText, type TextCatalog } from '../../helpers/findings/finding-text.ts';
import { recordAbout } from '../../helpers/findings/record.ts';
import { VOCAB_FILE_KEYS } from '../../shapes/catalog-files/vocab.ts';
import { mergedSchemaRows, shippedSchema } from '../../shapes/vocab-keys.ts';
import {
    FILTERED_TYPES,
    displayFields,
    entryIdOf,
    primaryKeyOf,
    type Finding,
    type FindingRecord,
    type PortfolioConfig,
    type ProjectPlaces,
    type RawPortfolio,
    type SchemaField
} from '../../model/index.ts';
import { UNKEYED_TYPES } from '../../model/model-collections.ts';
import {
    MANIFEST,
    PROJECTS_TARGET,
    ROOT_FOLDER,
    feedPrimaryKey,
    reservedTarget
} from '../../helpers/hub-names.ts';
import { isMap } from '../../helpers/guards.ts';
import { hubRelative } from '../../helpers/keys/setting-place.ts';
import { projectRecord } from '../validate.ts';
import { checkDocument, type Checker, type DocOwner, type SchemaDoc } from './check.ts';
import { folderFileSchema, type FolderCollection } from './folder-file.ts';
import { entriesSchema, fileSchema, writtenFields, type FileKind } from './hub.ts';
import { schemaText, type JsonSchema } from './json.ts';
import { hubLists, joinedLists, listsOf, targetLists, vocabLists, withHubs } from './lists.ts';
import { manifestFields, manifestSchema } from './manifest.ts';
import {
    displayShape,
    fieldsOf,
    keyedSchema,
    readOptions,
    type OptionProblem
} from '../../shapes/schema-field.ts';
import { problemText, type Context, type SchemaProblem } from './record.ts';
import type { SchemaRule, SchemaSet } from './set.ts';
import { projectFileSchemas } from './static.ts';

/** A hub data file the build read: its text and the fields of its `schema:` block, if it reads. */
type HubFileRead = {
    /** The path from the hub. */
    path: string;
    text: string;
    fields: SchemaField[] | undefined;
    /** The schema the file's primary key is read by (`keyedSchema`). */
    keyed: SchemaField[] | null | undefined;
    kind: FileKind;
    list: string;
};

/** The texts one build read, which the reference index scans so no file is read twice. */
export type ReadTexts = {
    hub: HubFileRead[];
    manifests: { file: string; text: string }[];
};

/**
 * What one build of the schemas gives: the set for the editor, the findings for the gate and the
 * texts the build read.
 */
export type SchemaRun = { set: SchemaSet; findings: Finding[]; read: ReadTexts };

/**
 * A hub data file the gate checks, by its hub-relative path, with the primary key its
 * `collections:` entry names (`named`), which a file with no schema is keyed by, and the fields
 * that entry sorts its cards by (`sort`), each of which its schema must name.
 */
type HubFile = {
    path: string;
    kind: FileKind;
    list: string;
    collection: boolean;
    named?: string;
    sort?: string[];
    /** The registry word its `collections:` entry carries, which finds the schema Oculus ships. */
    word?: string;
    /**
     * The collection a finding about one of its entries names: the key of its `collections:`
     * entry, `projects` for the projects file, whose rows are projects, and the feed's kind for a
     * feed file. Absent for the career file, whose sections are no records.
     */
    records?: string;
};

/** The hub's data files: the registries, the collections, the feeds and the career file. */
function hubFiles(config: PortfolioConfig): HubFile[] {
    const files = new Map<string, HubFile>();
    const add = (file: HubFile): void => {
        const held = files.get(file.path);
        files.set(file.path, {
            ...file,
            collection: file.collection || (held?.collection ?? false),
            named: file.named ?? held?.named,
            sort: file.sort ?? held?.sort,
            word: file.word ?? held?.word,
            records: file.records ?? held?.records
        });
    };
    const listOf = (path: string): string =>
        path === config.registries.datasets ? 'datasets' : 'entries';
    const recordsOf = (key: string, word: string | undefined): string =>
        word === PROJECTS_TARGET ? PROJECTS_TARGET : key;
    for (const [name, path] of Object.entries(config.registries)) {
        const listed = config.collections.find((one) => one.registry === name);
        const named = listed?.primary_key;
        const records = listed === undefined ? undefined : recordsOf(listed.key, name);
        add({
            path,
            kind: 'entries',
            list: listOf(path),
            collection: false,
            named,
            word: name,
            records
        });
    }
    for (const one of config.collections) {
        const { primary_key: named, sort, registry: word } = one;
        add({
            path: one.file,
            kind: 'entries',
            list: listOf(one.file),
            collection: true,
            named,
            sort,
            word,
            records: recordsOf(one.key, word)
        });
    }
    for (const feed of ['leads', 'radar'] as const) {
        const named = feedPrimaryKey(config.merged.collections, feed);
        const path = config.feeds[feed];
        add({ path, kind: 'entries', list: 'entries', collection: false, named, records: feed });
    }
    if (config.career !== null) {
        add({ path: config.career, kind: 'sections', list: 'entries', collection: false });
    }
    return [...files.values()];
}

/**
 * The reader's bookmarks file as a path against the hub's folder, from the merged config's
 * `bookmarks`, a place (data/helpers/keys/setting-place.ts `hubRelative`): Oculus's text a path in
 * the hub, a place with a `root` under that workspace folder. Null for a value that names no file.
 */
function bookmarksFile(config: PortfolioConfig, hub: string): string | null {
    const where = { hub, folders: config.workspaceFolders };
    const path = hubRelative(config.merged.bookmarks, where);
    return path === null || path === '' ? null : path;
}

/**
 * A text as the map it parses to: the empty map for a text that parses to anything else, and
 * undefined for one that does not parse.
 */
function dataOf(text: string): Record<string, unknown> | undefined {
    let parsed: unknown;
    try {
        parsed = parse(text);
    } catch {
        return undefined;
    }
    return typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, unknown>) : {};
}

/** The fields of a text's own `schema:` block, or none when it has none or it does not read. */
function ownBlock(text: string): SchemaField[] | undefined {
    const held = dataOf(text);
    return held?.schema === undefined ? undefined : fieldsOf(held.schema);
}

/**
 * The primary key of a file of entries that parsed to `data`, its `collections:` entry naming
 * `named` (`primaryKeyOf`); null also for a `schema:` block that does not read.
 */
function keyOf(data: Record<string, unknown>, named: string | undefined): string | null {
    return primaryKeyOf(keyedSchema(data.schema), named);
}

/**
 * What a finding of a file of entries is about: the entry of the list `list` an error's path
 * reaches, named in the collection `records` by the key its primary key `ident` gives it. None for
 * a path outside the list, such as the file's `schema:`, and for an entry with no key.
 */
function entryOwner(records: string, list: string, ident: string | null): DocOwner {
    return (at, data) => {
        if (at.length < 2 || at[0] !== list || !isMap(data)) return undefined;
        const rows = data[list];
        const row: unknown = Array.isArray(rows) ? rows[Number(at[1])] : undefined;
        const id = isMap(row) ? entryIdOf(row, ident) : '';
        return id === '' ? undefined : recordAbout(records, id);
    };
}

/** The name a hub data file's schema goes by: its path without the extension. */
function nameOf(path: string): string {
    return `files/${path.replace(/\.ya?ml$/, '')}`;
}

/** The text of a file, or undefined when it cannot be read. */
function readText(file: string): string | undefined {
    try {
        return readFileSync(file, 'utf8');
    } catch {
        return undefined;
    }
}

/** The finding for a schema that names a source or a field that does not exist. */
function problemFinding(config: PortfolioConfig, file: string, problem: SchemaProblem): Finding {
    return { file, key: problem.key, message: problemText(config.text, problem) };
}

/** The line of the node a path reaches in a text, or undefined when the path reaches none. */
function lineAt(text: string, path: (string | number)[]): number | undefined {
    const lines = new LineCounter();
    const node = parseDocument(text, { lineCounter: lines }).getIn(path, true);
    return isNode(node) && node.range ? lines.linePos(node.range[0]).line : undefined;
}

/** The sentence of one option problem of the field `field`, in the catalog's words. */
function optionText(catalog: TextCatalog, field: string, problem: OptionProblem): string {
    switch (problem.word) {
        case 'kind':
            return findingText(catalog, 'findings.schema.option_kind', field);
        case 'no_key':
            return findingText(catalog, 'findings.schema.option_no_key', field);
        case 'not_word':
            return findingText(catalog, 'findings.schema.option_not_word', field, problem.key);
        case 'label':
            return findingText(catalog, 'findings.schema.option_label', field, problem.key);
        case 'taken':
            return findingText(catalog, 'findings.schema.option_taken', field, problem.key);
        case 'extra':
            return findingText(
                catalog,
                'findings.schema.option_extra',
                field,
                problem.extra ?? '',
                problem.key
            );
    }
}

/**
 * The findings of a `schema:` block's own fields that the schema of a schema cannot word: an
 * option of a field's `options:` that does not read, on its line, and a `filter: true` on a type
 * no filter is drawn for, on the line of the flag. Both name the field.
 */
function fieldFindings(
    config: PortfolioConfig,
    file: string,
    text: string,
    schema: unknown[],
    fields: SchemaField[]
): Finding[] {
    const found: Finding[] = [];
    fields.forEach((field, at) => {
        const held = schema[at] as Record<string, unknown>;
        for (const problem of readOptions(held.options).problems) {
            const path = ['schema', at, 'options', problem.index];
            const line = lineAt(text, path);
            found.push({
                file,
                key: `schema[${at}].options[${problem.index}]`,
                message: optionText(config.text, field.field, problem),
                ...(line === undefined ? {} : { line })
            });
        }
        if (field.filter === true && !FILTERED_TYPES.includes(field.type)) {
            const line = lineAt(text, ['schema', at, 'filter']);
            found.push({
                file,
                key: `schema[${at}].filter`,
                message: findingText(
                    config.text,
                    'findings.schema.bad_filter',
                    field.field,
                    field.type
                ),
                ...(line === undefined ? {} : { line })
            });
        }
    });
    return found;
}

/** A field of a `schema:` block as written, a map, and the empty map for anything else. */
function rowOf(item: unknown): Record<string, unknown> {
    return typeof item === 'object' && item !== null && !Array.isArray(item)
        ? (item as Record<string, unknown>)
        : {};
}

/** A value as the words a finding names it by. */
function shown(value: unknown): string {
    return typeof value === 'string' ? value : JSON.stringify(value);
}

/** One finding of a file at a path of its text, on the line the path reaches. */
function findingAt(
    file: string,
    text: string,
    path: (string | number)[],
    message: string
): Finding {
    const line = lineAt(text, path);
    const key = path.map((step) => (typeof step === 'number' ? `[${step}]` : `.${step}`));
    return {
        file,
        key: key.join('').replace(/^\./, ''),
        message,
        ...(line === undefined ? {} : { line })
    };
}

/**
 * The `primary_key:` of a field of a `records` field, at any depth, each a finding: a record of a
 * field has no primary key of its own. `at` is the path of the `fields:` list in the text.
 */
function nestedKeys(
    catalog: TextCatalog,
    file: string,
    text: string,
    rows: unknown,
    at: (string | number)[]
): Finding[] {
    if (!Array.isArray(rows)) return [];
    return rows.flatMap((item: unknown, index) => {
        const row = rowOf(item);
        const path = [...at, index];
        const own = Object.hasOwn(row, 'primary_key')
            ? [
                  findingAt(
                      file,
                      text,
                      [...path, 'primary_key'],
                      findingText(catalog, 'findings.schema.key_nested', shown(row.field))
                  )
              ]
            : [];
        return [...own, ...nestedKeys(catalog, file, text, row.fields, [...path, 'fields'])];
    });
}

/**
 * The findings of the primary key of a file of entries whose `schema:` block is `schema` as
 * written and `fields` as read, its `collections:` entry naming `named`: a `primary_key:` that is
 * not `true`, one on a field of `UNKEYED_TYPES` or of a `records` field, a schema that flags no
 * field or two, and one flag beside the named key. Each names the field or the fields, and a file
 * that has no primary key by them (`primaryKeyOf`) has every write to an entry refused.
 */
function keyFindings(
    catalog: TextCatalog,
    file: string,
    text: string,
    schema: unknown[],
    named: string | undefined
): Finding[] {
    const found: Finding[] = [];
    const flagged: string[] = [];
    const carried = schema.some((item) => Object.hasOwn(rowOf(item), 'primary_key'));
    const at = (path: (string | number)[], sentence: string): Finding =>
        findingAt(file, text, path, sentence);
    schema.forEach((item, index) => {
        const row = rowOf(item);
        found.push(...nestedKeys(catalog, file, text, row.fields, ['schema', index, 'fields']));
        if (!Object.hasOwn(row, 'primary_key')) return;
        const path = ['schema', index, 'primary_key'];
        const field = shown(row.field);
        if (row.primary_key !== true) {
            const value = shown(row.primary_key);
            const sentence = findingText(catalog, 'findings.schema.key_not_true', field, value);
            found.push(at(path, sentence));
            return;
        }
        flagged.push(field);
        if (UNKEYED_TYPES.includes(shown(row.type))) {
            const type = shown(row.type);
            found.push(at(path, findingText(catalog, 'findings.schema.key_listed', field, type)));
        }
    });
    const whole = (sentence: string): Finding => at(['schema'], sentence);
    if (flagged.length > 1) {
        found.push(whole(findingText(catalog, 'findings.schema.key_two')));
    } else if (flagged.length === 1 && named !== undefined) {
        found.push(whole(findingText(catalog, 'findings.schema.key_beside', named, flagged[0])));
    } else if (!carried) found.push(whole(findingText(catalog, 'findings.schema.key_none')));
    return found;
}

/**
 * The findings of the `sort:` of a file's `collections:` entry against the fields of its schema:
 * one per field the entry sorts by that the schema does not name, at the file's `schema` key. The
 * card order (state/boards/collection/ `cardOrder`) leaves such a field out.
 */
function sortFieldFindings(
    catalog: TextCatalog,
    file: string,
    text: string,
    fields: readonly SchemaField[],
    sort: readonly string[] | undefined
): Finding[] {
    const named = new Set(fields.map((one) => one.field));
    const unknown = (field: string): Finding => {
        const sentence = findingText(catalog, 'findings.schema.sort_unknown', field);
        return findingAt(file, text, ['schema'], sentence);
    };
    return (sort ?? []).filter((field) => !named.has(field)).map(unknown);
}

/**
 * The findings of the `display:` ranks of a `schema:` block: a rank that is no whole number from
 * 1, and a rank two fields carry, on the second of them.
 */
function displayFindings(
    catalog: TextCatalog,
    file: string,
    text: string,
    schema: unknown[]
): Finding[] {
    const found: Finding[] = [];
    const ranks = new Map<number, string[]>();
    const at = (path: (string | number)[], sentence: string): Finding =>
        findingAt(file, text, path, sentence);
    schema.forEach((item, index) => {
        const row = rowOf(item);
        if (!Object.hasOwn(row, 'display')) return;
        const path = ['schema', index, 'display'];
        const field = shown(row.field);
        const rank = displayShape.parse(row.display);
        if (rank === undefined) {
            const value = shown(row.display);
            const sentence = findingText(catalog, 'findings.schema.display_rank', field, value);
            found.push(at(path, sentence));
            return;
        }
        const held = [...(ranks.get(rank) ?? []), field];
        ranks.set(rank, held);
        if (held.length === 2) {
            const both = held.join(', ');
            const sentence = findingText(catalog, 'findings.schema.display_twice', both, `${rank}`);
            found.push(at(path, sentence));
        }
    });
    return found;
}

/** Every `foreign_key:` target of a list of fields, at any depth, with the field naming it. */
function targetsOf(fields: readonly SchemaField[]): { field: string; target: string }[] {
    return fields.flatMap((one) => {
        const keys = one.foreign_key;
        const named =
            keys === undefined ? [] : Array.isArray(keys) ? keys : Object.values(keys.sources);
        return [
            ...named.map((target) => ({ field: one.field, target })),
            ...targetsOf(one.fields ?? [])
        ];
    });
}

/**
 * One finding for each file of entries a `foreign_key:` names whose schema ranks no field by
 * `display:`, so a choice of its entries reads as the primary key. `targeted` holds each such
 * file by its hub-relative path, with the field met first that names it and that field's file;
 * `schemas` the fields of each file's schema that read. A file with no schema has no finding here.
 */
function displayNone(
    config: PortfolioConfig,
    hub: string,
    targeted: ReadonlyMap<string, { field: string; file: string }>,
    schemas: ReadonlyMap<string, SchemaField[]>
): Finding[] {
    return [...targeted].flatMap(([path, by]) => {
        const fields = schemas.get(path);
        if (fields === undefined || displayFields(fields).length > 0) return [];
        const words = findingText(config.text, 'findings.schema.display_none', by.field);
        return [{ file: join(hub, path), key: 'schema', message: words }];
    });
}

/** The keys of the hubs of the workspace a hub is read in, its own key among them. */
function hubNames(config: PortfolioConfig): string[] {
    const named = config.hubs.map((one) => one.key);
    const own = config.hubKey;
    return own === null || named.includes(own) ? named : [own, ...named];
}

/** Where a record's own folder lies: the workspace folder holding it, its path there, its place. */
type FolderAt = { root?: string; path?: string; dir: string };

/** The records of the collections that are read from their own folders, by their folder files. */
function folderEntries(
    raw: RawPortfolio
): { collection: string; id: string; file: string; at: FolderAt }[] {
    return Object.values(raw.collections).flatMap((collection) =>
        collection.entries.flatMap((entry) => {
            const { file, folder } = entry.provenance;
            if (folder === undefined) return [];
            const id = entryIdOf(
                entry,
                primaryKeyOf(keyedSchema(collection.meta.schema), collection.primary_key)
            );
            return [{ collection: collection.key, id, file, at: folder }];
        })
    );
}

/**
 * The collections a folder file may name, each with the fields of its entries: those of its file's
 * schema as it was read (`files`), else those Oculus ships for its registry word.
 */
function folderCollections(
    config: PortfolioConfig,
    files: readonly { path: string; data?: Record<string, unknown> }[]
): FolderCollection[] {
    return config.collections.map((one) => {
        const held = files.find((file) => file.path === one.file && one.file !== '')?.data?.schema;
        const schema = held ?? shippedSchema(config.merged, one.registry)?.schema;
        return {
            key: one.key,
            primaryKey: primaryKeyOf(keyedSchema(schema), one.primary_key),
            fields: fieldsOf(schema)
        };
    });
}

/**
 * Generate the schemas of one build and check the hub against them. `checker` holds the validators
 * compiled so far, so a build whose schemas did not change compiles nothing. `unread` names the
 * sources whose file did not read, whose keys are not known. `places` is the hub's places, the deck
 * folder a project with no `paths.deck_dir` keeps its deck in among them. `others` holds the keys
 * the other hubs of the workspace hold, by source, which a field that names a record takes beside
 * the hub's own, so the editor marks no value the merge of the hubs resolves.
 */
export function runSchemas(
    hub: string,
    config: PortfolioConfig,
    raw: RawPortfolio,
    checker: Checker,
    unread: ReadonlySet<string>,
    places: ProjectPlaces,
    others: Readonly<Record<string, readonly string[]>> = {}
): SchemaRun {
    const texts: Record<string, string> = {};
    const rules: SchemaRule[] = [];
    const findings: Finding[] = [];
    const docs: SchemaDoc[] = [];
    const read: ReadTexts = { hub: [], manifests: [] };
    const lists = withHubs(
        targetLists(
            raw,
            config.targets,
            listsOf(
                joinedLists(hubLists(raw), others),
                vocabLists(config.merged, VOCAB_FILE_KEYS),
                unread
            )
        ),
        hubNames(config)
    );
    // A file's schema is the one Oculus ships for its registry word with the file's own rows added,
    // as the collection reader reads it (`mergedSchemaRows`).
    const files = hubFiles(config).flatMap((file) => {
        const text = readText(join(hub, file.path));
        if (text === undefined) return [];
        const data = dataOf(text);
        const shipped = shippedSchema(config.merged, file.word)?.schema;
        const schema = mergedSchemaRows(shipped, data?.schema).rows;
        const merged = data === undefined || schema === undefined ? data : { ...data, schema };
        return [{ ...file, text, data: merged }];
    });
    // The paths of the read files of entries that have no primary key, which a foreign key naming
    // their collection is a finding of.
    const unkeyedPaths = new Set(
        files.flatMap((one) =>
            one.kind === 'entries' && one.data !== undefined && keyOf(one.data, one.named) === null
                ? [one.path]
                : []
        )
    );
    const unkeyed = (target: string): boolean => {
        const entry = config.targets.find((one) => one.key === target);
        return entry !== undefined && !reservedTarget(target) && unkeyedPaths.has(entry.file);
    };
    const context = (at: string): Context => ({ lists, problems: [], at, unkeyed });
    const add = (name: string, schema: JsonSchema, rule: Omit<SchemaRule, 'name'>): void => {
        texts[name] = schemaText(schema);
        rules.push({ name, ...rule });
    };

    // Every `project.yml` of the hub is a record's folder file, and so is the file of each record
    // the hub reads outside its folder, by its path in the workspace folder that holds it. The file
    // says which record it is (schema/folder-file.ts).
    const manifest = context('');
    if (config.schema !== undefined) {
        const outside: Record<string, string[]> = {};
        const reach = (at: FolderAt | undefined, file: string): void => {
            if (at?.root === undefined) return;
            const own = relative(at.dir, file).split(sep).join('/');
            const path = (at.path ?? '') === '' ? own : `${at.path}/${own}`;
            outside[at.root] = [...(outside[at.root] ?? []), path];
        };
        const records = folderEntries(raw);
        for (const one of raw.manifests) {
            if (one.row === undefined) reach(one.workspaceFolder, one.file);
        }
        for (const one of records) reach(one.at, one.file);
        const project = manifestSchema(config.schema, manifest, config.merged.groups);
        const named = folderCollections(config, files);
        const projects = config.collections.find((one) => one.registry === PROJECTS_TARGET)?.key;
        const schema = folderFileSchema(project, projects, named, context(''), config.text);
        add('manifest', schema, {
            hub: [`**/${MANIFEST}`, `**/${ROOT_FOLDER}/${MANIFEST}`],
            every: [MANIFEST, `${ROOT_FOLDER}/${MANIFEST}`],
            ...(Object.keys(outside).length === 0 ? {} : { roots: outside })
        });
        for (const one of raw.manifests) {
            if (one.row !== undefined) continue;
            const owner = (): FindingRecord => projectRecord(one);
            docs.push({ name: 'manifest', file: one.file, text: '', owner });
        }
        for (const one of records) {
            const owner = (): FindingRecord => recordAbout(one.collection, one.id);
            docs.push({ name: 'manifest', file: one.file, text: '', owner });
        }
    }

    // Each file of entries that is a target of a foreign key, by its path, with the field met first
    // that names it and the file that field is in; and the fields of each file's schema, by its
    // path.
    const targeted = new Map<string, { field: string; file: string }>();
    const schemas = new Map<string, SchemaField[]>();
    const target = (fields: readonly SchemaField[], file: string): void => {
        for (const one of targetsOf(fields)) {
            const entry = config.targets.find((held) => held.key === one.target);
            if (entry === undefined || reservedTarget(one.target) || targeted.has(entry.file)) {
                continue;
            }
            targeted.set(entry.file, { field: one.field, file });
        }
    };
    if (config.schema !== undefined) target(manifestFields(config.schema), MANIFEST);

    for (const file of files) {
        const { text, data: held } = file;
        const path = join(hub, file.path);
        const own = { path: file.path, text, kind: file.kind, list: file.list };
        // The projects file is checked as every collection file is, its rows held to the project
        // form as a `project.yml` is; its rows are projects, so the reference index reads them as
        // projects and not as entries of a collection.
        const form = file.word === PROJECTS_TARGET ? config.schema : undefined;
        if (held === undefined) {
            read.hub.push({ ...own, fields: undefined, keyed: undefined });
            continue;
        }
        const fields = held.schema === undefined ? undefined : fieldsOf(held.schema);
        const indexed = form === undefined ? { fields, keyed: keyedSchema(held.schema) } : {};
        read.hub.push({ fields: undefined, keyed: undefined, ...own, ...indexed });
        if (held.schema === undefined) {
            if (file.kind === 'entries' && file.named === undefined) {
                const words = findingText(config.text, 'findings.schema.key_missing');
                findings.push({ file: path, key: '', message: words });
            }
            continue;
        }
        if (fields === undefined) {
            findings.push({
                file: path,
                key: 'schema',
                message: findingText(config.text, 'findings.validate.schema_malformed')
            });
            continue;
        }
        const ctx = context('schema.');
        const written = file.collection ? writtenFields(config.text) : [];
        const name = nameOf(file.path);
        const schema =
            form === undefined
                ? fileSchema(fields, { kind: file.kind, list: file.list, written, own: true }, ctx)
                : entriesSchema(manifestSchema(form, ctx, config.merged.groups), file.list);
        add(name, schema, { hub: [file.path] });
        findings.push(...ctx.problems.map((problem) => problemFinding(config, path, problem)));
        const block = held.schema as unknown[];
        findings.push(...fieldFindings(config, path, text, block, fields));
        findings.push(...displayFindings(config.text, path, text, block));
        if (file.kind === 'entries') {
            findings.push(...keyFindings(config.text, path, text, block, file.named));
            findings.push(...sortFieldFindings(config.text, path, text, fields, file.sort));
        }
        schemas.set(file.path, fields);
        target(fields, file.path);
        const records = file.kind === 'entries' ? file.records : undefined;
        const owner =
            records === undefined
                ? undefined
                : entryOwner(records, file.list, keyOf(held, file.named));
        docs.push({ name, file: path, text, ...(owner === undefined ? {} : { owner }) });
    }
    findings.push(...displayNone(config, hub, targeted, schemas));

    // The reader's bookmarks are a collection file, wherever its place puts it, that the portfolio
    // does not build from: its schema is made from its own `schema:` block as a data file's is, and
    // serves the editor, and its primary key, which every write to a bookmark addresses, is checked
    // as a data file's is.
    const marksFile = bookmarksFile(config, hub);
    const marks = marksFile === null ? undefined : readText(join(hub, marksFile));
    const marked = marks === undefined ? undefined : ownBlock(marks);
    if (marksFile !== null && marks !== undefined && marked !== undefined) {
        const own = { kind: 'entries' as const, list: 'entries', written: [], own: true };
        add('bookmarks', fileSchema(marked, own, context('schema.')), { hub: [marksFile] });
        const block = dataOf(marks)?.schema as unknown[];
        const file = join(hub, marksFile);
        findings.push(...keyFindings(config.text, file, marks, block, undefined));
    }

    for (const one of projectFileSchemas(config, lists, raw, places)) {
        texts[one.name] = schemaText(one.schema);
        rules.push({ name: one.name, ...one.rule });
    }

    for (const doc of docs) {
        const text = doc.text === '' ? readText(doc.file) : doc.text;
        if (text === undefined) continue;
        if (doc.name === 'manifest') read.manifests.push({ file: doc.file, text });
        findings.push(...checkDocument({ ...doc, text }, texts, checker, config.text));
    }
    checker.keepOnly(new Set(Object.values(texts)));
    return { set: { rules, texts }, findings, read };
}
