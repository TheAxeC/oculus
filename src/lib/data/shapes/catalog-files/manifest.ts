// Layer 1, data. The whole-file shape of a file of config/schemas/collections/, the schema oculus
// ships for each kind of collection, with a description on every key: each schema under the
// registry word of its kind, holding its `schema:` rows in the shape of a collection file's
// `schema:`, and for the projects the editor's sections and the help line of each map a dotted
// field lies in. A collection's schema with a hub file's added rows is data/shapes/vocab-keys.ts's
// `mergedSchemaRows`, and the project form `projectForm`.

import { z } from 'zod';
import { text } from './common.ts';

/** The widgets a field of a shipped schema is edited with. */
export const SCHEMA_WIDGETS = [
    'readonly',
    'text',
    'textarea',
    'lines',
    'select',
    'chips',
    'tags',
    'date',
    'period',
    'checkbox',
    'keymap',
    'rows',
    'metalist',
    'raw',
    'records'
] as const;

/** A choice of a `select` or `tags` field: a word, or a word with the label drawn for it. */
const option = z.union([
    text,
    z.strictObject({ key: text, label: text.optional().describe('The words drawn for the key.') })
]);

/** One field of a shipped schema, in the shape of a row of a collection file's `schema:`. */
const schemaRow: z.ZodType = z.looseObject({
    field: text.describe('The key of the record the row describes.'),
    type: z.enum(SCHEMA_WIDGETS).describe('The widget the field is edited with.'),
    label: text.optional().describe('The words the field is drawn with.'),
    section: text.optional().describe('The section of the editor the field is drawn in.'),
    help: text
        .optional()
        .describe('What the field holds, shown by the editor and on hover in the YAML editor.'),
    foreign_key: z
        .union([text, z.array(text)])
        .optional()
        .describe(
            "Where the choices come from: a collection by its key in the hub's collections list, projects, or a vocab.yml list written vocab.<key>."
        ),
    primary_key: z.literal(true).optional().describe('true marks the field a record is found by.'),
    display: z
        .number()
        .int()
        .min(1)
        .optional()
        .describe('The rank of the field among those a reference to a record shows.'),
    options: z.array(option).optional().describe('The choices a select or tags field takes.'),
    fields: z
        .array(z.unknown())
        .optional()
        .describe('On a rows or records field: the fields of each row.')
});

/** One schema oculus ships. */
const shippedSchema = z.strictObject({
    sections: z
        .array(text)
        .optional()
        .describe('The sections of the editor, in the order they are drawn.'),
    groups: z
        .record(z.string(), text.describe('What the map holds, shown as its description.'))
        .optional()
        .describe('The help line of each map a dotted field lies in, by its name.'),
    schema: z.array(schemaRow).describe('The fields of a record of the kind, in their order.')
});

/** A file of config/schemas/collections/: the schemas it ships, each by its registry word. */
export const collectionSchemaFileShape = z.record(
    z.string().describe('The registry word of the kind of collection the schema serves.'),
    shippedSchema
);
