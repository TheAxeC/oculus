// Layer 1, data. The JSON Schema of each hub data file, made from the file's own `schema:` block.
//
// A file is one of two kinds. Most hold a list of like records under `entries:` (the data registry
// under `datasets:`), and the `schema:` block describes one record. The career file and the files
// of Oculus's own schema folder hold a fixed set of top-level sections instead, and their `schema:`
// block (or `<name>_schema:` key) describes those sections. Both kinds may hold `title:`, `meta:`
// and the `schema:` block itself, which is checked against the field vocabulary, and a file of
// records its `folder:`, the entries that are each to have a folder of their own; any other key
// beside the records is a key the schema does not declare.
//
// Three fields are written into the entries of a collection by Oculus itself and are declared by
// no file: `snooze` (a day, or a flag), `subtasks` (a list of lines) and `followup` (a list of
// notes, held to that list by schema/record.ts). They are added to the record of every collection
// file with a help line from the text catalog.

import type { SchemaField } from '../../model/index.ts';
import { findingText, type TextCatalog } from '../../helpers/findings/finding-text.ts';
import { FOLDER_KEY } from '../../shapes/vocab-keys.ts';
import { DRAFT, TEXT_TYPES, type JsonSchema } from './json.ts';
import { SCHEMA_BLOCK, SCHEMA_DEFINITIONS, recordSchema, type Context } from './record.ts';

/** How a file's `schema:` block is read: a record of the entries list, or the file's sections. */
export type FileKind = 'entries' | 'sections';

/**
 * A collection's `folder:` (data/shapes/vocab-keys.ts `FolderRule`): a map of `when` alone, each of
 * its fields naming one word or a list of words.
 */
const FOLDER_BLOCK: JsonSchema = {
    type: 'object',
    properties: {
        when: {
            type: 'object',
            additionalProperties: {
                anyOf: [{ type: 'string' }, { type: 'array', items: { type: 'string' } }]
            }
        }
    },
    required: ['when'],
    additionalProperties: false,
    description:
        'The entries that are each to have a folder of their own: those whose fields hold, for every field `when` names, one of its words. One without a folder is a finding.'
};

/** The keys a file that lists records may hold beside them. */
function frame(): Record<string, JsonSchema> {
    return {
        title: { type: TEXT_TYPES, description: 'The name the file is listed under.' },
        meta: { description: 'Facts about the file as a whole, such as the date of its last run.' },
        schema: SCHEMA_BLOCK,
        [FOLDER_KEY]: FOLDER_BLOCK
    };
}

/**
 * The schema of a file that lists its records under `list`, each held to `record`, with the keys
 * of the frame beside them and no other key: the schema of every collection file, the projects
 * file's with the project form as its record.
 */
export function entriesSchema(record: JsonSchema, list: string): JsonSchema {
    const properties: Record<string, JsonSchema> = {
        ...frame(),
        [list]: {
            type: ['array', 'null'],
            items: record,
            description:
                "The file's records, each holding the fields the file's `schema:` declares."
        }
    };
    return {
        $schema: DRAFT,
        type: 'object',
        properties,
        additionalProperties: false,
        definitions: SCHEMA_DEFINITIONS
    };
}

/** The fields Oculus writes into the entries of a collection file, with their help lines. */
export function writtenFields(catalog: TextCatalog): SchemaField[] {
    return [
        { field: 'snooze', type: 'raw', help: findingText(catalog, 'findings.schema.snooze_help') },
        {
            field: 'subtasks',
            type: 'raw',
            help: findingText(catalog, 'findings.schema.subtasks_help')
        },
        {
            field: 'followup',
            type: 'raw',
            help: findingText(catalog, 'findings.schema.followup_help')
        }
    ];
}

/** What a file's schema needs beyond its fields. */
export type FileSchemaOptions = {
    kind: FileKind;
    /** The key the records are listed under, for the `entries` kind. */
    list: string;
    /** The fields Oculus writes into each record, none for a file that is not a collection. */
    written: SchemaField[];
    /** Whether the file carries the `schema:` block it is described by. */
    own: boolean;
};

/**
 * The schema of one hub data file from the fields its `schema:` block declares. The records are
 * checked field by field with nothing undeclared allowed; a top-level key outside the frame, the
 * list key and the sections is not allowed either.
 */
export function fileSchema(
    fields: SchemaField[],
    options: FileSchemaOptions,
    ctx: Context
): JsonSchema {
    if (options.kind === 'entries') {
        return entriesSchema(recordSchema([...fields, ...options.written], ctx), options.list);
    }
    const top = recordSchema(fields, ctx);
    if (options.own) {
        const properties = top.properties as Record<string, JsonSchema>;
        properties.schema = SCHEMA_BLOCK;
    }
    return { $schema: DRAFT, ...top, definitions: SCHEMA_DEFINITIONS };
}
