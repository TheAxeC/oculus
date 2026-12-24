// Layer 1, data. Reads the eight registry files into raw entries with provenance. Server side only:
// it reads the filesystem and no client module may import it. It validates nothing and resolves
// nothing. Every failure is a Finding; nothing here throws, so a missing or broken registry costs
// its own entries and no more.

import { join } from 'node:path';
import { findingText, type TextCatalog } from '../helpers/findings/finding-text.ts';
import { REGISTRY_SHAPES } from '../helpers/hub-names.ts';
import { itemsShape, mapShape, readAs } from '../shapes/shapes.ts';
import { mergedSchemaRows } from '../shapes/vocab-keys.ts';
import { keyedSchema } from '../shapes/schema-field.ts';
import { rowRead } from './collections.ts';
import { idClaims, type FolderRecord } from './records/manifests.ts';
import { isAbsent, readYamlMap } from './yaml-file.ts';
import { entryIdOf, primaryKeyOf } from '../model/index.ts';
import type {
    CollectionEntry,
    Finding,
    RawRegistry,
    RawRegistryEntry,
    RegistryFiles,
    RegistryMeta,
    RegistryName
} from '../model/index.ts';

/** The eight hub-relative paths, one per registry; declared with the other types in data/model/. */
export type { RegistryFiles } from '../model/index.ts';

/** The eight registries, in the order they are read. */
const REGISTRY_NAMES = Object.keys(REGISTRY_SHAPES) as RegistryName[];

/**
 * The path of each registry: the file of the entry of `listed` whose `registry:` names it, else
 * the file of Oculus's own entry of it in `defaults` (config/defaults/sources.yml, asked only when
 * `listed` names no entry of a registry), else the empty text.
 */
export function registryFiles(
    listed: readonly CollectionEntry[],
    defaults: () => readonly CollectionEntry[]
): RegistryFiles {
    const fileOf = (list: readonly CollectionEntry[], name: RegistryName): string | undefined =>
        list.find((one) => one.registry === name)?.file;
    const entries = REGISTRY_NAMES.map((name) => [
        name,
        fileOf(listed, name) ?? fileOf(defaults(), name) ?? ''
    ]);
    return Object.fromEntries(entries) as RegistryFiles;
}

/**
 * What a `foreign_key:` target of a hub names (`PortfolioConfig.targets`): the entries `listed` of
 * its `collections:` list, then the entry of `defaults`, Oculus's own list, of each registry they
 * leave out. The hub's entries come first, so a key both lists hold names the hub's own.
 */
export function targetEntries(
    listed: readonly CollectionEntry[],
    defaults: () => readonly CollectionEntry[]
): CollectionEntry[] {
    const left = REGISTRY_NAMES.filter((name) => !listed.some((one) => one.registry === name));
    return [
        ...listed,
        ...left.flatMap((name) =>
            defaults()
                .filter((one) => one.registry === name)
                .slice(0, 1)
        )
    ];
}

function empty(): RawRegistry {
    return { entries: [], meta: {} };
}

/**
 * The field each registry's `collections:` entry of `listed` names as its primary key, which a
 * registry file with no schema is keyed by.
 */
export function registryKeys(
    listed: readonly CollectionEntry[]
): Partial<Record<RegistryName, string>> {
    const keys: Partial<Record<RegistryName, string>> = {};
    for (const name of REGISTRY_NAMES) {
        const named = listed.find((one) => one.registry === name)?.primary_key;
        if (named !== undefined) keys[name] = named;
    }
    return keys;
}

/**
 * One registry: its entries in file order with provenance, and every other top-level key as meta.
 * An entry's `key` is the value of the file's primary key (`primaryKeyOf`, over its schema and
 * `named`, the key its `collections:` entry names); a file with no primary key keys no entry, and
 * the schema run's finding names it once rather than each entry. Each row is read by the row
 * checker of every collection file (`rowRead` of collections.ts), so a row with an unusable id or
 * an id an earlier row holds is no entry; when the file is `collected`, read by the collection
 * reader too, that reader's findings name those rows and this one's are not given a second time.
 */
function readRegistry(
    hub: string,
    name: RegistryName,
    relPath: string,
    catalog: TextCatalog,
    findings: Finding[],
    unnamed: boolean,
    named: string | undefined,
    shipped: readonly unknown[] | undefined,
    collected: boolean
): RawRegistry {
    const shape = REGISTRY_SHAPES[name];
    const file = join(hub, relPath);
    const data = readYamlMap(file, catalog, findings, (error) =>
        unnamed && isAbsent(error) ? null : findingText(catalog, 'findings.registries.file_missing')
    );
    if (data === null) return empty();

    // An own `__proto__` key is skipped: assigning to it would replace the new map's prototype.
    const meta: RegistryMeta = {};
    for (const [key, value] of Object.entries(data)) {
        if (key !== shape.list && key !== '__proto__') meta[key] = value;
    }

    // A list key with nothing under it is an empty list: it is what a file holds after its last
    // entry is deleted, and what one holds that has only comments there.
    const list = data[shape.list] === null ? [] : readAs(itemsShape, data[shape.list]);
    if (list === null) {
        const message =
            shape.list in data
                ? findingText(catalog, 'findings.file.list_not_a_list', shape.list)
                : findingText(catalog, 'findings.file.list_missing', shape.list);
        findings.push({ file, key: shape.list, message });
        return { entries: [], meta };
    }

    const schema = mergedSchemaRows(shipped, data.schema).rows;
    if (schema !== undefined) meta.schema = schema;
    const primaryKey = primaryKeyOf(keyedSchema(schema), named);
    const entries: RawRegistryEntry[] = [];
    // A file the collection reader reads too has its rows' findings from there, once.
    const said = collected ? [] : findings;
    const claim = idClaims(hub, catalog, said);
    list.forEach((item, index) => {
        const where = `${shape.list}[${index}]`;
        const raw = readAs(mapShape, item);
        if (raw === null) {
            said.push({
                file,
                key: where,
                message: findingText(catalog, 'findings.file.entry_not_a_map')
            });
            return;
        }
        const place = { collection: name, file, shown: relPath, at: where };
        if (!rowRead(raw, primaryKey, place, catalog, said, claim)) return;
        const key = entryIdOf(raw, primaryKey);
        if (primaryKey !== null && key === '' && shape.idRequired) {
            findings.push({
                file,
                key: where,
                message: findingText(catalog, 'findings.registries.entry_no_id', primaryKey)
            });
        }
        entries.push({ ...raw, registry: name, key, file });
    });

    return primaryKey === null ? { entries, meta } : { entries, meta, primaryKey };
}

/**
 * Read the eight registries. Each returns its entries and the file's other top-level keys as
 * `meta`, both untouched apart from the `registry`, `key` and `file` provenance added to every
 * entry. A file that is missing, does not parse, is not a map, or has no entry list gives an empty
 * list and one finding; nothing here throws and no entry is repaired. A registry in `unnamed`, one
 * the hub's own config does not name, raises no finding when its file is absent. `keys` holds the
 * primary key each registry's `collections:` entry names (`registryKeys`). A registry's schema is
 * the one Oculus ships for it (`shipped`) with the file's own rows added, as a collection's is;
 * the collection reader reports a row that restates a shipped field. `collected` holds the paths,
 * against the hub, of the files the collection reader reads as well.
 */
export function readRegistries(
    hub: string,
    files: RegistryFiles,
    catalog: TextCatalog,
    unnamed: readonly RegistryName[] = [],
    keys: Partial<Record<RegistryName, string>> = {},
    shipped: (word: string) => readonly unknown[] | undefined = () => undefined,
    collected: ReadonlySet<string> = new Set()
): Record<RegistryName, RawRegistry> & { findings: Finding[] } {
    const findings: Finding[] = [];
    const out = {} as Record<RegistryName, RawRegistry>;
    for (const name of REGISTRY_NAMES) {
        const unread = unnamed.includes(name);
        out[name] = readRegistry(
            hub,
            name,
            files[name],
            catalog,
            findings,
            unread,
            keys[name],
            shipped(name),
            collected.has(files[name])
        );
    }
    return { ...out, findings };
}

/**
 * The registries with the records read from their own folders added after the rows of their file:
 * each record whose collection's `collections:` entry carries a registry word, as an entry of that
 * registry keyed by the record's id. `fieldsOf` gives a record's fields as its collection's entry.
 */
export function withFolderEntries(
    registries: Record<RegistryName, RawRegistry>,
    records: readonly FolderRecord[],
    collections: readonly CollectionEntry[],
    fieldsOf: (record: FolderRecord) => Record<string, unknown>
): Record<RegistryName, RawRegistry> {
    const out = { ...registries };
    for (const record of records) {
        const word = collections.find((one) => one.key === record.collection)?.registry;
        const name = REGISTRY_NAMES.find((one) => one === word);
        if (name === undefined) continue;
        const entry: RawRegistryEntry = {
            ...fieldsOf(record),
            registry: name,
            key: record.id,
            file: record.file
        };
        out[name] = { ...out[name], entries: [...out[name].entries, entry] };
    }
    return out;
}
