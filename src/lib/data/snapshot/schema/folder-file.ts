// Layer 1, data. The JSON Schema of a record's folder file, the `project.yml` that makes a folder a
// record. Which record it is, the file itself says: a file with no `collection:`, or one naming the
// projects, is a project and is held to the project form; any other is an entry of the collection
// it names and is held to that collection's fields. The choice is written into the schema, so the
// editor follows a `collection:` as it is typed and offers the fields of the record it makes.
//
// An entry's file differs from its row in a data file in the keys that place it: `collection:`, the
// `hub:` it belongs to, and `id:`, which holds the value of the collection's primary key whatever
// that field is named.

import { findingText, type TextCatalog } from '../../helpers/findings/finding-text.ts';
import { HUBS_REGISTRY, PROJECTS_TARGET } from '../../helpers/hub-names.ts';
import type { SchemaField } from '../../model/index.ts';
import { writtenFields } from './hub.ts';
import type { JsonSchema } from './json.ts';
import { recordSchema, type Context } from './record.ts';

/** The key of a folder file that names its record's collection. */
const COLLECTION = 'collection';

/**
 * One collection a folder file may name: its key, the field its entries are keyed by, null for
 * none, and the fields of an entry, undefined for a collection whose fields are not known, whose
 * folder files take any key.
 */
export type FolderCollection = {
    key: string;
    primaryKey: string | null;
    fields: SchemaField[] | undefined;
};

/** The condition that a folder file names the collection `key`. */
function names(key: string): JsonSchema {
    return { properties: { [COLLECTION]: { const: key } }, required: [COLLECTION] };
}

/** The schema of the folder file of an entry of `one`, its fields with the keys that place it. */
function entrySchema(one: FolderCollection, ctx: Context, catalog: TextCatalog): JsonSchema {
    if (one.fields === undefined) return {};
    const placing: SchemaField[] = [
        {
            field: COLLECTION,
            type: 'text',
            required: true,
            help: findingText(catalog, 'findings.schema.collection_help')
        },
        {
            field: 'id',
            type: 'text',
            required: true,
            help: findingText(catalog, 'findings.schema.id_help')
        },
        // A hub is its own folder's, so its record names no hub.
        ...(one.key === HUBS_REGISTRY
            ? []
            : [
                  {
                      field: 'hub',
                      type: 'select',
                      foreign_key: [HUBS_REGISTRY],
                      help: findingText(catalog, 'findings.schema.hub_help')
                  }
              ])
    ];
    const taken = new Set(placing.map((field) => field.field));
    const own = one.fields.filter(
        (field) => field.field !== one.primaryKey && !taken.has(field.field)
    );
    return recordSchema([...placing, ...own, ...writtenFields(catalog)], ctx);
}

/**
 * The schema of a folder file: `project`, the project form's, for a file that names no collection;
 * the same with `collection:` allowed for one that names the projects, by the word or by the key
 * `projects` the hub's list gives them; and the schema of an entry of each of `collections` for one
 * that names it. A `collection:` that is none of these is no value the file may hold.
 */
export function folderFileSchema(
    project: JsonSchema,
    projects: string | undefined,
    collections: readonly FolderCollection[],
    ctx: Context,
    catalog: TextCatalog
): JsonSchema {
    const help = findingText(catalog, 'findings.schema.collection_help');
    const named: JsonSchema = {
        ...project,
        properties: { ...(project.properties as Record<string, JsonSchema>), [COLLECTION]: {} }
    };
    const own = [...new Set([PROJECTS_TARGET, projects ?? PROJECTS_TARGET])];
    const entries = collections.filter((one) => !own.includes(one.key));
    const branches = [
        ...own.map((key) => ({ if: names(key), then: named })),
        ...entries.map((one) => ({ if: names(one.key), then: entrySchema(one, ctx, catalog) }))
    ];
    const keys = [...own, ...entries.map((one) => one.key)];
    return {
        type: 'object',
        if: { required: [COLLECTION] },
        then: {
            properties: { [COLLECTION]: { enum: keys, description: help } },
            allOf: branches
        },
        else: project
    };
}
