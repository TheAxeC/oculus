// Layer 1, data. The records of one hub, read together: the rows of its registry and collection
// files, the projects that are rows of its projects file, and the records whose folders belong to
// it in the workspace its settings name (manifests.ts), each folder record added to its collection
// and, when its collection carries a registry word, to that registry. The projects file is read by
// the reader of every collection file (collections.ts `readCollections`), its schema the one
// oculus ships for its registry word with the file's own `schema:` rows added, as every
// collection's is, and its rows are taken as the hub's projects with no folder.
//
// The rows of every file are claimed before the walk, so a row wins over a folder holding the same
// id and the folder is the finding; two folders holding one id are a finding on the second. A
// project is claimed under one name whether it is a row or a folder (`claimed`).

import { existsSync } from 'node:fs';
import { join } from 'node:path';
import {
    DATA_FOLDER,
    PROJECTS_TARGET as PROJECTS,
    projectsKeyIn
} from '../../helpers/hub-names.ts';
import { projectForm, shippedSchema } from '../../shapes/vocab-keys.ts';
import { entryIdOf } from '../../model/index.ts';
import type {
    CollectionEntry,
    Finding,
    PortfolioConfig,
    RawManifest,
    ReadCollection
} from '../../model/index.ts';
import {
    collectionKey,
    folderFields,
    folderFindings,
    readCollections,
    unnamedCollection,
    withFolderRecords,
    type Shipped
} from '../collections.ts';
import { readRegistries, registryKeys, withFolderEntries } from '../registries.ts';
import { readYamlMap } from '../yaml-file.ts';
import {
    idClaims,
    readHubRecords,
    type FolderRecord,
    type HubScope,
    type IdClaim
} from './manifests.ts';

/** The entry of a hub's `collections:` list that is its projects file, or undefined. */
export function projectsEntry(
    collections: readonly CollectionEntry[]
): CollectionEntry | undefined {
    return collections.find((one) => one.registry === PROJECTS);
}

/**
 * The `schema:` rows of the projects file of the hub at `hub` as the file writes them, the fields
 * the hub adds to its projects, which the project form lays in after oculus's (`projectForm`) by
 * the merge every collection's schema is read with; none for a hub that lists no projects file or
 * whose file holds no list there. The schema run checks the rows as it checks every collection
 * file's `schema:`.
 */
export function projectFields(hub: string, config: PortfolioConfig): unknown[] {
    const entry = projectsEntry(config.collections);
    if (entry === undefined || hub === '') return [];
    const rows = readYamlMap(join(hub, entry.file), config.text, [], () => null)?.schema;
    return Array.isArray(rows) ? rows : [];
}

/**
 * The config of the hub at `hub` with its project form (`PortfolioConfig.schema`) holding the
 * fields its projects file adds: the form the build, a write and the page read for that hub.
 */
export function withProjectForm(hub: string, config: PortfolioConfig): PortfolioConfig {
    return { ...config, schema: projectForm(config.merged, projectFields(hub, config)) };
}

/**
 * What a hub leaves unnamed, read against its folder `hub`: a hub that names no `collections:`
 * list and holds the `.oculus/data/` folder keeps its collection files at oculus's paths there, so
 * every registry, feed and collection of the list counts as named and a missing file of it is a
 * finding, as it is for a hub that names its list.
 */
export function heldUnnamed(
    hub: string,
    unnamed: PortfolioConfig['unnamed']
): PortfolioConfig['unnamed'] {
    if (unnamed?.collections !== true || !existsSync(join(hub, DATA_FOLDER))) return unnamed;
    return { ...unnamed, registries: [], feeds: [], collections: false };
}

/** The workspace a hub's records are read in, from its config (`HubScope`). */
function scopeOf(config: PortfolioConfig): HubScope {
    return {
        folders: config.workspaceFolders,
        hubs: config.hubs,
        own: config.hubKey,
        primary: config.primaryHub
    };
}

/** The schema oculus ships for a registry word, out of a merged config. */
function shippedOf(merged: Record<string, unknown>): Shipped {
    return (word) => shippedSchema(merged, word);
}

/**
 * The claim of the hub's ids (`idClaims`) under which a row of the projects file, claimed under
 * the key the hub lists that file by, and a project's folder, claimed under the empty text, claim
 * one id between them.
 */
function claimed(hub: string, config: PortfolioConfig, findings: Finding[]): IdClaim {
    const claims = idClaims(hub, config.text, findings);
    const projects = projectsEntry(config.collections)?.key;
    return (collection, id, file, at) =>
        claims(collection === projects ? '' : collection, id, file, at);
}

/**
 * The rows of a hub's projects file read as a collection, each as the manifest the build reads: its
 * fields with the file, the empty folder, its id and the place of its row. A row with no id is no
 * project; the schema run reports it, as a row of any collection with no primary key is.
 */
function rowProjects(collection: ReadCollection | undefined): RawManifest[] {
    if (collection === undefined) return [];
    const key = collectionKey(collection);
    return collection.entries.flatMap(({ provenance, ...fields }) => {
        const id = entryIdOf(fields, key);
        if (id === '') return [];
        const { file, index } = provenance;
        return [{ ...fields, file, folder: '', id, row: { file, index } }];
    });
}

/** What one hub's records are read as: its projects, its registries and its collections. */
export type HubRecords = {
    manifests: { manifests: RawManifest[]; findings: Finding[] };
    registries: ReturnType<typeof readRegistries>;
    collections: { collections: Record<string, ReadCollection>; findings: Finding[] };
};

/**
 * The records of the hub at `hub`: the projects that are rows of its projects file, the records
 * of its collections' files and the records whose folders the walk gives the hub
 * (`readHubRecords`), each folder record added to its collection, and to its registry when its
 * collection is one. The projects file is read with the other collection files and leaves the
 * collections as projects. `unnamed` is what the hub's settings leave to oculus's defaults
 * (`heldUnnamed`).
 */
export function hubRecordsOf(
    hub: string,
    config: PortfolioConfig,
    unnamed: PortfolioConfig['unnamed']
): HubRecords {
    const shipped = shippedOf(config.merged);
    // Oculus's Literature entry, which the hub's list does not name, is read once the hub holds it.
    const read = config.collections.filter(
        (file) =>
            file.registry !== 'literature' ||
            unnamed?.literature !== true ||
            existsSync(join(hub, file.file))
    );
    const registries = readRegistries(
        hub,
        config.registries,
        config.text,
        unnamed?.registries,
        registryKeys(config.collections),
        (word) => shipped(word)?.schema,
        new Set(read.map((one) => one.file))
    );
    const findings: Finding[] = [];
    const claim = claimed(hub, config, findings);
    const collections = readCollections(
        hub,
        read,
        config.text,
        (entry) => unnamedCollection(unnamed, entry),
        shipped,
        claim
    );
    // A hub whose list carries no entry of the registry word `projects` has no projects file, and a
    // collection it keys `projects` is read as any other collection.
    const projects = projectsEntry(config.collections)?.key ?? '';
    const { [projects]: projectsFile, ...rest } = collections.collections;
    const keys = Object.keys(rest);
    const walked = walkedRecords(hub, config, keys, claim);
    const joined = withFolderRecords(rest, walked.records);
    const fieldsOf = (record: FolderRecord): Record<string, unknown> => {
        const held = joined[record.collection] as ReadCollection | undefined;
        return folderFields(record, held === undefined ? null : collectionKey(held));
    };
    const { findings: registryFindings, ...entries } = registries;
    return {
        manifests: {
            manifests: [...rowProjects(projectsFile), ...walked.manifests],
            findings: [...findings, ...walked.findings]
        },
        registries: {
            ...withFolderEntries(entries, walked.records, config.collections, fieldsOf),
            findings: registryFindings
        },
        collections: {
            collections: joined,
            findings: [...collections.findings, ...folderFindings(joined, config.text)]
        }
    };
}

/**
 * Every project of the hub at `hub` in the workspace its config names: the rows of its projects
 * file and the projects whose folders belong to it, as the build reads them, so a reader that holds
 * only the settings finds the projects the snapshot holds. The empty `hub` reads the records of no
 * hub, in a workspace with no primary.
 */
export function hubProjects(hub: string, config: PortfolioConfig): RawManifest[] {
    const findings: Finding[] = [];
    const claim = claimed(hub, config, findings);
    const unnamed = heldUnnamed(hub, config.unnamed);
    const entry = projectsEntry(config.collections);
    const rows =
        entry === undefined || hub === ''
            ? []
            : rowProjects(
                  readCollections(
                      hub,
                      [entry],
                      config.text,
                      (one) => unnamedCollection(unnamed, one),
                      shippedOf(config.merged),
                      claim
                  ).collections[entry.key]
              );
    const keys = config.collections.map((one) => one.key);
    return [...rows, ...walkedRecords(hub, config, keys, claim).manifests];
}

/**
 * The records of the hub at `hub` whose folders the walk gives it (`readHubRecords`), checked
 * against the collections `keys` and claimed by `claim`.
 */
export function walkedRecords(
    hub: string,
    config: PortfolioConfig,
    keys: readonly string[],
    claim?: IdClaim
): ReturnType<typeof readHubRecords> {
    return readHubRecords(hub, scopeOf(config), config.text, {
        collections: { keys, projects: projectsKeyIn(config.collections) },
        claim
    });
}
