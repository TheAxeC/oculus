// Layer 1, data. Reads the collection files a hub's `collections:` list names into raw entries with
// provenance, and words the findings of the list itself. Server side only: it reads the filesystem
// and no client module may import it. It validates nothing and resolves nothing. Every failure is a
// Finding; nothing here throws, so a missing or broken collection costs its own entries and no
// more.
//
// A collection is a hub file of like records: datasets, statements, funding schemes, talks,
// teaching, applications, tasks or repositories. An entry of the list says what its file is beside
// its key and path (data/helpers/hub-names.ts reads the list): the registry it is, the features
// that read it, what Disseminated in leaves out of it, how the ticker reads it and the fields its
// cards are sorted by, which the collection read here carries. The registries are also carried as
// entities; the file of the `datasets` registry lists its records under `datasets:` and every other
// collection under `entries:`.

import { join } from 'node:path';
import { byKey, isMap } from '../helpers/guards.ts';
import { findingText, type TextCatalog } from '../helpers/findings/finding-text.ts';
import { catalogueGroupIds } from '../helpers/keys/oculus/rail-letters.ts';
import {
    COLLECTION_FLAGS,
    REGISTRY_SHAPES,
    collectionFiles,
    listFindings,
    listProblems,
    type ListWords
} from '../helpers/hub-names.ts';
import { engineDir } from '../places/engine-dir.ts';
import { filledTextShape, itemsShape, mapShape, readAs } from '../shapes/shapes.ts';
import {
    FOLDER_KEY,
    folderRuleOf,
    folderRuleTakes,
    mergedSchemaRows
} from '../shapes/vocab-keys.ts';
import { keyedSchema } from '../shapes/schema-field.ts';
import { engineFile } from './config/folder.ts';
import { textCatalog } from './config/merge/text.ts';
import { COLLECTION_KEY, HUB_KEY, type FolderRecord, type IdClaim } from './records/manifests.ts';
import { isAbsent, readYamlMap } from './yaml-file.ts';
import { entryIdOf, primaryKeyOf, rowIdOf } from '../model/index.ts';
import { recordAbout, recordPart } from '../helpers/findings/record.ts';
import type {
    CollectionEntry,
    CollectionTraits,
    Finding,
    PortfolioConfig,
    RawCollection,
    ReadCollection,
    RawEntry,
    RecordFolder
} from '../model/index.ts';

/** The reader of a `collections:` list, which the page reads lists with too. */
export { collectionFiles, type ListWords };

/**
 * The words the fields of a merged config's `collections:` list are checked against: its text
 * catalog, the words of its `ticker_categories` and the ids of its view catalogue's groups.
 */
export function listWords(merged: Record<string, unknown>): ListWords {
    return {
        text: textCatalog(merged),
        categories: isMap(merged.ticker_categories) ? Object.keys(merged.ticker_categories) : [],
        groups: catalogueGroupIds(merged)
    };
}

/**
 * The findings of a `collections:` list, each on `file` at the entry's field (`listProblems`),
 * worded from the catalog.
 */
export function collectionListFindings(
    value: unknown,
    words: ListWords,
    file: string,
    catalog: TextCatalog
): Finding[] {
    return listFindings(listProblems(value, words), file, catalog);
}

/** Oculus's own default paths: each collection's entry and the career file. */
export type EngineDefaults = { collections: CollectionEntry[]; career: string | null };

/**
 * Oculus's own default paths, from the `collections:` list and `career_file` of the engine's
 * config/defaults/sources.yml, the one table of those paths. A hub whose list names no entry of a
 * registry reads that registry's file from here. A sources file that cannot be read gives no path.
 */
export function engineDefaults(engine: string = engineDir()): EngineDefaults {
    const held = readYamlMap(engineFile(engine, 'sources.yml'), {}, [], () => null);
    return {
        collections: collectionFiles(held?.collections),
        career: readAs(filledTextShape, held?.career_file) ?? null
    };
}

/**
 * Whether the collection of an entry of a hub is one its own settings do not name (`unnamed` of
 * PortfolioConfig): every collection of a hub that names no list, and Oculus's Literature entry of
 * a hub whose list names none. A file of it that is absent is no finding, and the hub lists it only
 * when it holds the file.
 */
export function unnamedCollection(
    unnamed: PortfolioConfig['unnamed'],
    entry: Pick<CollectionEntry, 'registry'>
): boolean {
    return (
        unnamed?.collections === true ||
        (unnamed?.literature === true && entry.registry === 'literature')
    );
}

/** The record-list key of an entry's file: its registry's list key, `entries` for any other. */
function listKey(entry: Pick<CollectionEntry, 'registry'>): string {
    const registry = entry.registry;
    return registry !== undefined && Object.hasOwn(REGISTRY_SHAPES, registry)
        ? REGISTRY_SHAPES[registry as keyof typeof REGISTRY_SHAPES].list
        : 'entries';
}

/**
 * What a read collection carries from its entry: its registry, its flags, what Disseminated in
 * leaves out, its ticker reading, the fields its cards are sorted by, the primary key it names,
 * and the entry's position in the list.
 */
function traitsOf(entry: CollectionEntry, index: number): CollectionTraits & { index: number } {
    const traits: CollectionTraits & { index: number } = { index };
    if (entry.registry !== undefined) traits.registry = entry.registry;
    for (const flag of COLLECTION_FLAGS) if (entry[flag] === true) traits[flag] = true;
    if (entry.dissemination_skip !== undefined)
        traits.dissemination_skip = entry.dissemination_skip;
    if (entry.ticker !== undefined) traits.ticker = entry.ticker;
    if (entry.sort !== undefined) traits.sort = entry.sort;
    if (entry.primary_key !== undefined) traits.primary_key = entry.primary_key;
    return traits;
}

/**
 * The schema Oculus ships for the collections of a registry word, its `schema:` rows and the
 * `folder:` beside them, or undefined for a word it ships none for (`shippedSchema` of
 * data/shapes/vocab-keys.ts over the merged config).
 */
export type Shipped = (
    word: string | undefined
) => { schema: readonly unknown[]; folder?: unknown } | undefined;

/**
 * The schema a collection file is read with: the rows Oculus ships for its registry word with the
 * file's own `schema:` rows added (`mergedSchemaRows`), the file's own alone when Oculus ships
 * none, and the `folder:` Oculus ships beside them, the file's own when Oculus ships none. A row of
 * the file that restates a shipped field is a finding on the file, at the row, and the shipped
 * field stands; so is a row that restates a field an earlier row of the file adds, and the earlier
 * row stands, and a `folder:` of the file beside a shipped one, and the shipped one stands.
 */
function collectionSchema(
    own: { schema: unknown; folder: unknown },
    word: string | undefined,
    shipped: Shipped,
    file: { file: string; shown: string },
    catalog: TextCatalog,
    findings: Finding[]
): { schema: unknown; folder: unknown } {
    const held = shipped(word);
    const { rows, clashes } = mergedSchemaRows(held?.schema, own.schema);
    for (const clash of clashes) {
        const message =
            clash.repeated === true
                ? findingText(
                      catalog,
                      'findings.collections.field_repeated',
                      file.shown,
                      clash.field
                  )
                : findingText(
                      catalog,
                      'findings.collections.shipped_field',
                      file.shown,
                      clash.field
                  );
        findings.push({ file: file.file, key: `schema[${clash.index}]`, message });
    }
    if (held?.folder === undefined) return { schema: rows, folder: own.folder };
    if (own.folder !== undefined) {
        findings.push({
            file: file.file,
            key: FOLDER_KEY,
            message: findingText(catalog, 'findings.collections.shipped_folder')
        });
    }
    return { schema: rows, folder: held.folder };
}

/**
 * The row checker of every collection file, the projects file among them: whether the row `raw` at
 * `at` (`entries[3]`) of the file `file` (shown as `shown`) is read. A row whose value under the
 * primary key `key` is there and is no usable id (`rowIdOf`) is a finding and is not read, and
 * so is a row whose id an earlier row or record of the collection holds (`claim`). A row with no
 * value there is read; the schema's `required:` on its primary key is what makes that a finding.
 */
export function rowRead(
    raw: Record<string, unknown>,
    key: string | null,
    place: { collection: string; file: string; shown: string; at: string },
    catalog: TextCatalog,
    findings: Finding[],
    claim: IdClaim | undefined
): boolean {
    const value = key === null ? undefined : raw[key];
    if (value === undefined || value === null || value === '') return true;
    const id = rowIdOf(value);
    if (id === null) {
        findings.push({
            file: place.file,
            key: place.at,
            message: findingText(
                catalog,
                'findings.manifests.row_id_unusable',
                `${place.shown} ${place.at}`,
                JSON.stringify(value)
            )
        });
        return false;
    }
    return claim === undefined || claim(place.collection, id, place.file, place.at);
}

/**
 * One collection: its entries in file order with provenance, each a row `rowRead` reads, and every
 * other top-level key as meta, its `schema` being the one `collectionSchema` gives.
 */
function readCollection(
    hub: string,
    asked: CollectionEntry,
    catalog: TextCatalog,
    findings: Finding[],
    unnamed: boolean,
    shipped: Shipped,
    claim: IdClaim | undefined
): RawCollection {
    // The hubs collection names no file: its records are read from their folders alone.
    const file = asked.file === '' ? '' : join(hub, asked.file);
    const data =
        file === ''
            ? null
            : readYamlMap(file, catalog, findings, (error) =>
                  unnamed && isAbsent(error)
                      ? null
                      : findingText(catalog, 'findings.collections.file_missing')
              );
    const shown = { file, shown: asked.file };
    const listName = listKey(asked);

    // An own `__proto__` key is skipped: assigning to it would replace the new map's prototype.
    const meta: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(data ?? {})) {
        if (key !== listName && key !== '__proto__') meta[key] = value;
    }
    const own = { schema: data?.schema, folder: data?.[FOLDER_KEY] };
    const read = collectionSchema(own, asked.registry, shipped, shown, catalog, findings);
    if (read.schema !== undefined) meta.schema = read.schema;
    if (read.folder !== undefined) meta[FOLDER_KEY] = read.folder;
    if (data === null) return { key: asked.key, file, meta, entries: [] };
    const schema = read.schema;

    // A list key with nothing under it is an empty list: it is what a file holds after its last
    // entry is deleted, and what one holds that has only comments there.
    const list = data[listName] === null ? [] : readAs(itemsShape, data[listName]);
    if (list === null) {
        const message =
            listName in data
                ? findingText(catalog, 'findings.file.list_not_a_list', listName)
                : findingText(catalog, 'findings.file.list_missing', listName);
        findings.push({ file, key: listName, message });
        return { key: asked.key, file, meta, entries: [] };
    }

    const key = primaryKeyOf(keyedSchema(schema), asked.primary_key);
    const entries: RawEntry[] = [];
    list.forEach((item, index) => {
        const at = `${listName}[${index}]`;
        const raw = readAs(mapShape, item);
        if (raw === null) {
            findings.push({
                file,
                key: at,
                message: findingText(catalog, 'findings.file.entry_not_a_map')
            });
            return;
        }
        const place = { collection: asked.key, file, shown: asked.file, at };
        if (!rowRead(raw, key, place, catalog, findings, claim)) return;
        entries.push({ ...raw, provenance: { file, index } });
    });

    return { key: asked.key, file, meta, entries };
}

/**
 * Read the collection files named, keyed by the key each was named under, each with its entry's
 * traits and its position in `files`. An entry keeps every field the YAML gave it plus
 * `provenance`, and its identity is left as read: the field a record is known by is its file's
 * primary key, which normalise reads. A file that is missing, does not parse, is not a map, or has
 * no entry list gives an empty collection and one finding; an entry that is not a map is one
 * finding and no record. Two entries for the same key is a finding on the second and the first
 * file is the one read, so the returned map has one collection per key. An entry `unnamed` answers
 * true for is one the hub's own config does not name, so its file being absent raises no finding.
 * The projects file is read as every other collection file is; the build takes its rows as
 * projects. Each file's schema is the one `collectionSchema` gives over `shipped`, and each row is
 * read by `rowRead`, its id claimed by `claim` when it is given.
 */
export function readCollections(
    hub: string,
    files: readonly CollectionEntry[],
    catalog: TextCatalog,
    unnamed: (entry: CollectionEntry) => boolean = () => false,
    shipped: Shipped = () => undefined,
    claim?: IdClaim
): { collections: Record<string, ReadCollection>; findings: Finding[] } {
    const findings: Finding[] = [];
    const collections: Record<string, ReadCollection> = {};
    files.forEach((asked, index) => {
        const seen = byKey(collections, asked.key);
        if (seen !== undefined) {
            findings.push({
                file: join(hub, asked.file),
                key: asked.key,
                message: findingText(catalog, 'findings.collections.key_read_twice', asked.key)
            });
            return;
        }
        const read = readCollection(hub, asked, catalog, findings, unnamed(asked), shipped, claim);
        collections[asked.key] = { ...read, ...traitsOf(asked, index) };
    });
    return { collections, findings };
}

/** The field a read collection's entries are keyed by, or null when its file names none. */
export function collectionKey(collection: ReadCollection): string | null {
    return primaryKeyOf(keyedSchema(collection.meta.schema), collection.primary_key);
}

/**
 * The findings of the entries that are to have a folder of their own and have none: each entry of
 * any collection whose schema's `folder:` takes it (`folderRuleTakes`), read from its collection
 * file and not from a folder, filed at its row under the file's list name (`listKey`). The shipped
 * events schema asks it of a talk to present that is still to come, since its slides and notes
 * live in its folder; a hub's own collection asks it by a `folder:` beside its `schema:`. A
 * `folder:` that does not read asks it of no entry; the schema run reports it.
 */
export function folderFindings(
    collections: Record<string, ReadCollection>,
    catalog: TextCatalog
): Finding[] {
    const findings: Finding[] = [];
    for (const collection of Object.values(collections)) {
        const rule = folderRuleOf(collection.meta[FOLDER_KEY]);
        if (rule === null) continue;
        const key = collectionKey(collection);
        for (const entry of collection.entries) {
            if (entry.provenance.folder !== undefined || !folderRuleTakes(rule, entry)) continue;
            const id = entryIdOf(entry, key);
            findings.push({
                file: entry.provenance.file,
                key: `${listKey(collection)}[${entry.provenance.index}]`,
                message: findingText(catalog, 'findings.collections.entry_no_folder', id),
                ...recordPart(id === '' ? undefined : recordAbout(collection.key, id))
            });
        }
    }
    return findings;
}

/**
 * The fields of a record read from its own folder as an entry of its collection: every key of its
 * folder file but `collection`, `hub` and `id`, which place the record, with its id under the
 * collection's primary key `key`.
 */
export function folderFields(record: FolderRecord, key: string | null): Record<string, unknown> {
    const placing = new Set([COLLECTION_KEY, HUB_KEY, 'id', '__proto__']);
    const fields: Record<string, unknown> = {};
    for (const [name, value] of Object.entries(record.data)) {
        if (!placing.has(name)) fields[name] = value;
    }
    if (key !== null) fields[key] = record.id;
    return fields;
}

/**
 * Where a record read from its own folder lies, as an entry's provenance names it: by the nearest
 * workspace folder that holds it and its path there, which for a record inside its hub's folder
 * holds the hub's own path in front, so a hub below its workspace folder's top names its records'
 * folders as the Files view does.
 */
function folderOfRecord(record: FolderRecord): RecordFolder {
    const own = record.workspaceFolder ?? record.inFolder;
    if (own === undefined) return { path: record.folder, dir: record.dir };
    return { root: own.root, path: own.path, dir: record.dir };
}

/**
 * The collections read, each with the records of `records` that name it added after the rows of
 * its file, in the order walked: each an entry of the fields `folderFields` gives, whose
 * provenance is its folder file, the index -1 and its folder. A record naming a collection that
 * was not read is left out; its collection's reader reports why.
 */
export function withFolderRecords(
    collections: Record<string, ReadCollection>,
    records: readonly FolderRecord[]
): Record<string, ReadCollection> {
    const out = { ...collections };
    for (const record of records) {
        const held = byKey(out, record.collection);
        if (held === undefined) continue;
        const entry: RawEntry = {
            ...folderFields(record, collectionKey(held)),
            provenance: { file: record.file, index: -1, folder: folderOfRecord(record) }
        };
        out[record.collection] = { ...held, entries: [...held.entries, entry] };
    }
    return out;
}
