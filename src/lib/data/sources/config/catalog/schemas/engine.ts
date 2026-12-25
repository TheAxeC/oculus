// Layer 1, data. The schemas of Oculus's own files: the defaults files (`defaults/behavior.yml`
// and the others, from their options files), the options files, catalogs and text files (from
// their whole-file zod shapes), the schema files of config/schemas/, a hub's `local.yml`, a
// workspace file and a repository's `.oculus/settings.yml`. A file of the config folder is governed
// in each workspace folder that holds Oculus's own config folder, below the path of that folder in
// it; `local.yml` is governed in the `.oculus` folder of each hub.
//
// A hub's own settings file, `.oculus/config.yml`, is governed in the hub: its keys are those of
// the hub list (data/shapes/hub-keys.ts), each as its option gives it, or, for a key no options
// file describes, as its file's whole-file shape gives it; any other key is not declared. A
// workspace file's `settings:` takes every option of the defaults files and of the catalog options
// files but the keys of the hub list, with the rows and keys that take Oculus's entries out. A key
// laid over Oculus's value by its shape (merge/in-place.ts), a vocab key or a list of service rows
// of a hub and a catalog of the workspace, takes the form that merge reads: a map of words or
// names each its row or null, a list of rows each a full row or the row of its key with
// `removed: true`, and a list replaced whole as a list. The words of `text` are texts, with no
// null. A described record of an options file is one definition at the root of the file's schema.
//
// A group of dotted options is described by its help line in the options file's `groups:`.
//
// These schemas serve the editor. The readers of their files report their own findings.

import type { z } from 'zod';
import { codeThemeIds, CODE_TOKENS } from '../../../../helpers/editor/code-themes.ts';
import type { PortfolioConfig, RawPortfolio } from '../../../../model/index.ts';
import { vscodeRuleIds } from '../../../../places/code-rules.ts';
import { registered } from '../../../../prose/languages.ts';
import { hubLists } from '../../../../snapshot/schema/lists.ts';
import { CATALOG_FILES } from '../../../../shapes/catalog-files.ts';
import { collectionSchemaFileShape } from '../../../../shapes/catalog-files/manifest.ts';
import { textFileShape } from '../../../../shapes/catalog-files/text.ts';
import { DEFAULTS_DIR } from '../../folder.ts';
import { LOCAL_NAME } from '../../local.ts';
import { inPlaceOf, type InPlace } from '../../merge/in-place.ts';
import { TEXT_KEY } from '../../merge/text.ts';
import { SETTINGS_KEY } from '../../merge/workspace-layer.ts';
import { workspaceFileShape } from '../../merge/workspace-file.ts';
import {
    configItems,
    readCatalog,
    type Catalog,
    type CatalogEntry,
    type Groups,
    type Source
} from '../options.ts';
import { HUB_FILE, ROOT_FOLDER } from '../../../../helpers/hub-names.ts';
import { hubFileOf, hubKeys } from '../../../../shapes/hub-keys.ts';
import { shapeSchema, type JsonSchema } from '../../../../snapshot/schema/json.ts';
import { SCHEMA_BLOCK, SCHEMA_DEFINITIONS } from '../../../../snapshot/schema/record.ts';
import { APP_SETTINGS_KEY } from '../../../../helpers/files/apps/settings.ts';
import { appSettingsSchema, formOf, optionsSchema, type OptionLists } from './options.ts';
import { settingsSchema } from './settings.ts';
import type { NamedSchema } from '../../../../snapshot/schema/set.ts';
import { SCHEMA_FILES } from '../../../../snapshot/schema/static.ts';

/** The globs of a file of Oculus's own config folder, in whichever workspace folder holds it. */
function configRule(...globs: string[]): NamedSchema['rule'] {
    return { engine: globs };
}

/** The rule of a hub's own `local.yml`: the `.oculus` folder at the top of any served root. */
function localRule(): NamedSchema['rule'] {
    return { every: [`${ROOT_FOLDER}/${LOCAL_NAME}`] };
}

/** The schema of a file whose top-level key holds a `schema:` block of the hub's vocabulary. */
function blockFileSchema(key: string, description: string): JsonSchema {
    return {
        type: 'object',
        properties: { [key]: { ...SCHEMA_BLOCK, description } },
        additionalProperties: false,
        definitions: SCHEMA_DEFINITIONS
    };
}

/** What the top key of each schema file of config/schemas/ but the manifest's holds. */
const BLOCK_HELP: Record<string, string> = {
    deck_schema:
        "The keys a deck's present.yml may hold, each a field with its type, its words and the values it takes, which the editor completes and checks.",
    cpp_schema:
        "The keys a repository's .oculus/cpp.yml may hold, each a field with its type, its words and the values it takes, which the editor completes and checks."
};

/** A schema made of a zod shape, as a named schema; none when the shape has no schema. */
function fromShape(name: string, shape: z.ZodType, rule: NamedSchema['rule']): NamedSchema[] {
    const schema = shapeSchema(shape);
    return schema === null ? [] : [{ name, schema, rule }];
}

/** The items of an options source this build holds: the config's, the languages, the registries. */
function optionSource(
    raw: RawPortfolio,
    config: PortfolioConfig
): (source: Source) => string[] | null {
    const hub = hubLists(raw);
    return (source) => {
        const derived = configItems(source, config.merged);
        if (derived !== null) return derived;
        switch (source) {
            case 'languages':
                return registered();
            case 'code_themes':
                return [CODE_TOKENS, ...codeThemeIds(config.merged, new Set(vscodeRuleIds()))];
            case 'domains':
                return hub.domains;
            case 'people':
                return hub.people;
            case 'clusters':
                return raw.registries.resources.entries
                    .filter((entry) => entry.kind === 'cluster' && entry.key !== '')
                    .map((entry) => entry.key);
            default:
                return null;
        }
    };
}

/** The schema a catalog file's whole-file shape gives one of its top-level keys, or none. */
function catalogKeySchema(file: string, key: string): JsonSchema | undefined {
    const shape = CATALOG_FILES.find((one) => one.file === file)?.shape;
    const schema = shape === undefined ? null : shapeSchema(shape);
    const properties = schema?.properties as Record<string, JsonSchema> | undefined;
    return properties !== undefined && Object.hasOwn(properties, key) ? properties[key] : undefined;
}

/** The description of a word or a name of a merged map set to null. */
const NULL_WORD = "null takes Oculus's entry of this word or name out.";

/** The description of the field that takes a row of a merged list out. */
const REMOVED_ROW = "true takes Oculus's row of this key out of the list.";

/** A schema that also takes null, as a word of a map merged in Oculus's place may be. */
function orNull(schema: unknown): JsonSchema {
    return { anyOf: [schema as JsonSchema, { type: 'null', description: NULL_WORD }] };
}

/**
 * A key's schema in the form the merge of its shape reads it: a map, each word or name its row or
 * null; a list of rows told apart by a field, each row a full row or the row of that field with
 * `removed: true`; or a list replaced whole. A keyed family's schema is shaped in its `else`, the
 * branch that holds its form (options.ts, `formOf`), whose form the shape's agrees with.
 */
function shapedSchema(schema: JsonSchema, shape: InPlace): JsonSchema {
    if (shape.kind === 'colour') return schema;
    if (formOf(schema) !== schema) return { ...schema, else: shapedSchema(formOf(schema), shape) };
    const { items, additionalProperties, properties, ...rest } = schema;
    if (shape.kind === 'map') {
        const named = (properties ?? {}) as Record<string, unknown>;
        const shaped: JsonSchema = { ...rest, type: 'object' };
        if (additionalProperties !== undefined) {
            shaped.additionalProperties = orNull(additionalProperties);
        }
        if (Object.keys(named).length > 0) {
            shaped.properties = Object.fromEntries(
                Object.entries(named).map(([name, one]) => [name, orNull(one)])
            );
        }
        return shaped;
    }
    const shaped: JsonSchema = { ...rest, type: 'array' };
    if (items === undefined) return shaped;
    const rows = { ...(items as JsonSchema) };
    if (shape.kind === 'rows' && rows.properties !== undefined) {
        rows.properties = {
            ...(rows.properties as Record<string, JsonSchema>),
            removed: { const: true, description: REMOVED_ROW }
        };
    }
    shaped.items = rows;
    return shaped;
}

/**
 * The keys of a file's schema laid over Oculus's value by their shape, at the top or at a dotted
 * path (`literature.sources`), each put in the form `shapedSchema` gives it.
 */
function shapeKeys(properties: Record<string, JsonSchema>, prefix: string): void {
    for (const [key, one] of Object.entries(properties)) {
        const path = prefix === '' ? key : `${prefix}.${key}`;
        const shape = inPlaceOf(path);
        if (shape !== undefined) properties[key] = shapedSchema(one, shape);
        else if (one.properties !== undefined) {
            shapeKeys(one.properties as Record<string, JsonSchema>, path);
        }
    }
}

/**
 * A file's schema with its keys laid over Oculus's value by their shape in the form the merge
 * reads them (shapeKeys), and `text`, whose words are texts, without the null of a map's override.
 */
function withShapes(schema: JsonSchema): JsonSchema {
    const properties = (schema.properties ?? {}) as Record<string, JsonSchema>;
    shapeKeys(properties, '');
    const text = properties[TEXT_KEY] as JsonSchema | undefined;
    if (text !== undefined) {
        const form = formOf(text);
        const member = form.additionalProperties as { anyOf?: JsonSchema[] } | undefined;
        form.additionalProperties = member?.anyOf?.[0] ?? member;
    }
    return schema;
}

/** The help lines of the groups on the way to a dotted key, from its file's `groups:`. */
function groupsOf(lines: Record<string, string>, key: string): Record<string, string> {
    const steps = key.split('.');
    const found: Record<string, string> = {};
    for (let at = 1; at < steps.length; at += 1) {
        const group = steps.slice(0, at).join('.');
        if (Object.hasOwn(lines, group)) found[group] = lines[group];
    }
    return found;
}

/**
 * The options of `file` under the hub key `key`, a group whose options its defaults file describes
 * one by one (`literature.prefer` holds `literature.prefer.fields` and the rest), each with the
 * help lines of the groups on its way.
 */
function groupEntries(
    ofFile: Partial<Record<string, CatalogEntry>>,
    fileGroups: Record<string, string>,
    key: string
): { entries: Record<string, CatalogEntry>; lines: Record<string, string> } {
    const entries: Record<string, CatalogEntry> = {};
    let lines: Record<string, string> = {};
    for (const [name, entry] of Object.entries(ofFile)) {
        if (entry === undefined || !name.startsWith(`${key}.`)) continue;
        entries[name] = entry;
        lines = { ...lines, ...groupsOf(fileGroups, name) };
    }
    return { entries, lines };
}

/**
 * The schema of a hub's `.oculus/config.yml`: each key of the hub list as its option describes it
 * in its defaults file, or as the options under it describe it where the key is a group of them,
 * under the groups that file describes, `app_settings` as the apps declare it, and a key of a
 * catalog file as that file's shape gives it.
 */
function hubConfigSchema(catalog: Catalog, groups: Groups, lists: OptionLists): JsonSchema {
    let entries: Record<string, CatalogEntry> = {};
    const extra: Record<string, JsonSchema> = {};
    let lines: Record<string, string> = {};
    for (const key of hubKeys()) {
        const file = hubFileOf(key) ?? '';
        const ofFile: Partial<Record<string, CatalogEntry>> = catalog[file] ?? {};
        const entry = ofFile[key];
        if (key === APP_SETTINGS_KEY) extra[key] = appSettingsSchema();
        else if (entry !== undefined) {
            entries[key] = entry;
            lines = { ...lines, ...groupsOf(groups[file] ?? {}, key) };
        } else {
            const schema = catalogKeySchema(file, key);
            if (schema !== undefined) extra[key] = schema;
            else {
                const group = groupEntries(ofFile, groups[file] ?? {}, key);
                entries = { ...entries, ...group.entries };
                lines = { ...lines, ...group.lines };
            }
        }
    }
    return withShapes(optionsSchema(entries, lists, extra, lines));
}

/**
 * The schema of a workspace file: its folders and primary as its shape gives them, and under
 * `settings:` every option of the defaults files but the keys of the hub list, each group under
 * its help line, a keyed list taking `removed: true` and a map family a null key.
 */
function workspaceSchema(catalog: Catalog, groups: Groups, lists: OptionLists): JsonSchema | null {
    const schema = shapeSchema(workspaceFileShape);
    if (schema === null) return null;
    const hub = hubKeys();
    const entries: Record<string, CatalogEntry> = {};
    let lines: Record<string, string> = {};
    for (const [file, ofFile] of Object.entries(catalog)) {
        if (file === LOCAL_NAME) continue;
        for (const [key, entry] of Object.entries(ofFile)) {
            if (hub.includes(key)) continue;
            entries[key] = entry;
            lines = { ...lines, ...groupsOf(groups[file] ?? {}, key) };
        }
    }
    const properties = schema.properties as Record<string, JsonSchema>;
    const made = withShapes(optionsSchema(entries, { ...lists, overrides: true }, {}, lines));
    // The definitions of the described records are read from the root of the file's schema.
    const { definitions, ...settings } = made;
    const { description } = properties[SETTINGS_KEY] as { description?: string };
    properties[SETTINGS_KEY] = { ...settings, type: ['object', 'null'], description };
    if (definitions !== undefined) {
        schema.definitions = {
            ...(schema.definitions as object | undefined),
            ...(definitions as object)
        };
    }
    return schema;
}

/**
 * The schemas of the config folder's files, the hub's own files and the repository settings.
 * `others` are the merged settings of the workspace's other hubs, whose words a board may name.
 */
export function engineSchemas(
    raw: RawPortfolio,
    config: PortfolioConfig,
    others: readonly Readonly<Record<string, unknown>>[] = []
): NamedSchema[] {
    const merged = config.merged;
    const lists: OptionLists = {
        merged,
        items: optionSource(raw, config),
        others,
        text: config.text
    };
    // The user's key of a `local.yml` names a person of any hub, resolved from the primary, so the
    // file's schema holds it as text and not to the people of the hub this build reads; a key no
    // hub holds is the finding of the merge (data/snapshot/hubs/self.ts).
    const localLists: OptionLists = {
        merged,
        items: (source) => (source === 'people' ? null : lists.items(source)),
        text: config.text
    };
    const { catalog, groups } = readCatalog(merged);
    const found: NamedSchema[] = [];
    for (const [file, entries] of Object.entries(catalog)) {
        const extra: Record<string, JsonSchema> =
            file === 'behavior.yml' ? { [APP_SETTINGS_KEY]: appSettingsSchema() } : {};
        const held = file === LOCAL_NAME ? localLists : lists;
        found.push({
            name: `config/${file.replace(/\.yml$/, '')}`,
            schema: optionsSchema(entries, held, extra, groups[file] ?? {}),
            rule: file === LOCAL_NAME ? localRule() : configRule(`${DEFAULTS_DIR}/${file}`)
        });
    }
    for (const one of CATALOG_FILES)
        found.push(...fromShape(one.name, one.shape, configRule(one.file)));
    found.push(...fromShape('text', textFileShape, configRule('text/**/*.yml')));
    found.push(
        ...fromShape(
            'schemas/collections',
            collectionSchemaFileShape,
            configRule('schemas/collections/**/*.yml')
        )
    );
    for (const { key, file } of SCHEMA_FILES) {
        found.push({
            name: `schemas/${file.replace(/\.yml$/, '')}`,
            schema: blockFileSchema(key, BLOCK_HELP[key] ?? ''),
            rule: configRule(`schemas/${file}`)
        });
    }
    found.push({
        name: 'hub-config',
        schema: hubConfigSchema(catalog, groups, lists),
        rule: { hub: [HUB_FILE] }
    });
    const workspace = workspaceSchema(catalog, groups, lists);
    if (workspace !== null) {
        found.push({
            name: 'workspace',
            schema: workspace,
            rule: { every: [`${ROOT_FOLDER}/workspaces/*.yml`] }
        });
    }
    const settings = settingsSchema(catalog['behavior.yml'], lists);
    if (settings !== null) {
        found.push({
            name: 'repo-settings',
            schema: settings,
            rule: { every: ['.oculus/settings.yml'] }
        });
    }
    return found;
}
