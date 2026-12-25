// Layer 1, data. The merge of the config, in three layers and a language. First Oculus's own
// folder: the shipped values of config/defaults/, the catalogs/ and schemas/ files and every text
// fragment under text/, read in name order into one map (a key defined twice named as a finding),
// the shipped collection schemas of schemas/collections/ gathered under `collection_schemas` by
// registry word, then the descriptions of config/options/ (options-folder.ts). Then the hub's own
// layer, `<hub>/.oculus/config.yml`, whose values at the keys of the hub list
// (data/shapes/hub-keys.ts) are laid over Oculus's, a key of the vocabulary by its shape and any
// other key whole (hub-layer.ts). Then the open workspace file's `settings:`, the reader's own
// values of the other options, of Oculus's catalogs and of its words (workspace-layer.ts). Last the
// display language the merged `locale` names, laid over the English words under the workspace's own
// (language.ts). The text catalog is folded out of the fragments (text.ts). A catalog or text file
// is also parsed with its whole-file shape (data/shapes/catalog-files/), and each issue of the
// shape is a finding; the merge keeps every key the file holds, as the readers expect.
//
// Parsing Oculus's folder is most of what a load costs, so a load hands back the parse of each of
// its files with the text it was made of (`parses`), and a caller that keeps them and hands them to
// its next load has a file parsed again only when its text changed. They are a value the caller
// holds, never state of this module, and every load reads each file and compares its text, so a
// reused parse is never stale.

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, isAbsolute, join, relative } from 'node:path';
import { parse } from 'yaml';
import { findingText } from '../../../helpers/findings/finding-text.ts';
import { HUB_FILE, fromHubFile } from '../../../helpers/hub-names.ts';
import { hubKeys } from '../../../shapes/hub-keys.ts';
import { COLLECTION_SCHEMAS_KEY } from '../../../shapes/vocab-keys.ts';
import type { Finding } from '../../../model/index.ts';
import { DEFAULTS_DIR, configDir, engineFile } from '../folder.ts';
import { mergeHub } from './hub-layer.ts';
import { layLanguage, type LanguageSource } from './language.ts';
import { readOptionsFolder } from './options-folder.ts';
import {
    TEXT_KEY,
    mergeText,
    readConfigFile,
    worded,
    type ConfigSource,
    type PendingFinding
} from './text.ts';
import { SETTINGS_KEY, mergeWorkspace, type WorkspaceLayer } from './workspace-layer.ts';

/** The folder under config/ holding the vocabulary catalogs, merged like the defaults files. */
export const CATALOGS_DIR = 'catalogs';

/** The folder under config/ holding the schemas of the hub's files, merged the same way. */
export const SCHEMAS_DIR = 'schemas';

/** The folder under config/ holding the text fragments, whose `text` keys are folded together. */
const TEXT_DIR = 'text';

/**
 * The folder under config/schemas/ holding the schema Oculus ships for each kind of collection, in
 * subfolders named for the rail group of the collections they hold; each file holds one or more
 * schemas, each under the registry word of its kind.
 */
const COLLECTIONS_DIR = `${SCHEMAS_DIR}/collections`;

/**
 * Lay the schemas of one file of config/schemas/collections/ under `collection_schemas`, each by
 * its registry word: a word an earlier file holds is a finding naming both files, and the later
 * file wins, as for any key of Oculus's folder.
 */
function layShipped(
    config: Record<string, unknown>,
    top: Record<string, unknown>,
    at: { file: string; name: string; from: Record<string, string>; pending: PendingFinding[] }
): void {
    const held = config[COLLECTION_SCHEMAS_KEY];
    const schemas: Record<string, unknown> =
        typeof held === 'object' && held !== null ? (held as Record<string, unknown>) : {};
    config[COLLECTION_SCHEMAS_KEY] = schemas;
    for (const [word, value] of Object.entries(top)) {
        const key = `${COLLECTION_SCHEMAS_KEY}.${word}`;
        if (Object.hasOwn(schemas, word)) {
            const earlier = at.from[key];
            at.pending.push({
                file: at.file,
                key,
                words: (catalog) =>
                    findingText(catalog, 'findings.config.defined_twice', key, basename(earlier))
            });
        }
        schemas[word] = value;
        at.from[key] = at.name;
    }
}

/**
 * The files of Oculus's config the first layer reads, named relative to config/ and sorted: every
 * file of defaults/, catalogs/, schemas/ and text/, at any depth. The options folder is read on its
 * own (options-folder.ts). Null when there is no config folder.
 */
function configNames(dir: string): string[] | null {
    if (!existsSync(dir)) return null;
    const names: string[] = [];
    const collect = (folder: string): void => {
        let entries;
        try {
            entries = readdirSync(folder, { withFileTypes: true });
        } catch {
            return;
        }
        for (const entry of entries) {
            const path = join(folder, entry.name);
            if (entry.isDirectory()) collect(path);
            else if (entry.name.endsWith('.yml')) names.push(path);
        }
    };
    for (const folder of [DEFAULTS_DIR, CATALOGS_DIR, SCHEMAS_DIR, TEXT_DIR]) {
        collect(join(dir, folder));
    }
    return names.map((file) => relative(dir, file).replaceAll('\\', '/')).sort();
}

/**
 * The name a file of the first layer is known by in `from` and to the readers: a defaults file by
 * its own name (`behavior.yml`), since its keys are the merged map's top-level keys, and any other
 * by its path relative to config/ (`catalogs/vocab.yml`).
 */
function logicalName(name: string): string {
    return name.startsWith(`${DEFAULTS_DIR}/`) ? name.slice(DEFAULTS_DIR.length + 1) : name;
}

/**
 * One file of the config read from this text instead of from the disk, with the layer it belongs
 * to: a file of Oculus's `config/`, named relative to that folder (`defaults/behavior.yml`,
 * `options/behavior.yml`), or the hub's settings file (`.oculus/config.yml`, named so). A write of
 * one key merges the file as it would be after the edit with it, so precedence and the
 * defined-twice finding are the merge's own. A settings file whose text is null stands for the file
 * removed.
 */
export type ReplacedFile =
    | { name: string; text: string; layer: 'engine' }
    | { name: string; text: string | null; layer: 'hub' };

/** The text of one file of Oculus's config folder and what `yaml`'s `parse` made of it. */
type KeptParse = { readonly text: string; readonly parsed: unknown };

/**
 * The parses of the files of Oculus's config folder that one load parsed without error, each by
 * its name relative to config/ (`defaults/behavior.yml`, `options/local.yml`) with the text it was
 * made of. A load handed them parses again only a file whose text on disk differs.
 */
type ConfigParses = Readonly<Record<string, KeptParse>>;

/** The parses one load was handed (`given`, only read) and those it hands back (`kept`). */
type ParseKeep = { readonly given: ConfigParses; readonly kept: Record<string, KeptParse> };

/**
 * The file `name` (relative to config/) of the config folder `dir`. A file `instead` names is read
 * from the given text and parsed, and `keep` hands back for it the entry it was handed, so a
 * candidate's text is never kept. Any other file is read from the disk; its parse is the one `keep`
 * was handed when that was made of the same text, else a new one, and either is kept. The merge
 * receives a copy, so nothing the merge or a caller changes in a result reaches a kept parse.
 */
function configSource(
    dir: string,
    name: string,
    instead: { name: string; text: string } | undefined,
    keep: ParseKeep
): ConfigSource {
    const file = join(dir, name);
    const given = Object.hasOwn(keep.given, name) ? keep.given[name] : undefined;
    if (instead?.name === name) {
        if (given !== undefined) keep.kept[name] = given;
        return { file, text: () => instead.text, parse };
    }
    return {
        file,
        text: () => readFileSync(file, 'utf8'),
        parse: (text) => {
            const entry: KeptParse = given?.text === text ? given : { text, parsed: parse(text) };
            keep.kept[name] = entry;
            return structuredClone(entry.parsed);
        }
    };
}

/**
 * What loadConfig lays over Oculus's files: the hub's settings file (`hub`, its folder), the open
 * workspace file (`workspace`), the source of the display language `locale` names (`language`), the
 * words of another parse laid in place of this parse's text catalog (`words`, which a hub other
 * than the primary is read with, so its findings and records are worded as the workspace's), and
 * one file's text read instead of the disk (`instead`). `other` is the key of the hub when it is
 * not the primary, so a key the primary alone is read for is a finding of its settings file naming
 * that hub (hub-layer.ts). `parses` are those an earlier load returned, whose parse of a file of
 * Oculus's folder is reused while the file's text is the same; they are only read.
 */
export type ConfigOptions = {
    hub?: string;
    other?: string;
    workspace?: WorkspaceLayer;
    language?: LanguageSource;
    words?: Readonly<Record<string, unknown>>;
    instead?: ReplacedFile;
    parses?: ConfigParses;
};

/**
 * Whether the merge dropped a config file (`behavior.yml`): it raised a finding about the whole
 * file, key `''`, which leaves the merged map without any of the file's keys. A finding is read as
 * its file and key, so a reader holding only the config channel's findings can ask.
 */
export function droppedFile(
    findings: readonly Pick<Finding, 'file' | 'key'>[],
    name: string
): boolean {
    return findings.some(
        (finding) =>
            finding.key === '' &&
            (finding.file === name ||
                finding.file.endsWith(`/${name}`) ||
                finding.file.endsWith(`\\${name}`))
    );
}

/**
 * Merge Oculus's config files, then the hub's settings file and the workspace file's `settings:`,
 * into one map. Oculus's files are read in name order; a duplicate top-level key or catalog leaf is
 * a finding and the later file wins. Invalid files are findings and contribute nothing; a missing
 * config directory is a finding and an empty map.
 *
 * When `hub` is given, the hub's settings file `<hub>/.oculus/config.yml` is merged after Oculus's
 * files (hub-layer.ts), and when `workspace` is given, its `settings:` after that
 * (workspace-layer.ts). The display language `locale` names is then laid over the text catalog
 * from `language` (language.ts), and `words`, when given, replaces the catalog whole. `instead`
 * replaces what the disk holds of one file of Oculus's folder or of the hub's settings file for
 * this merge alone.
 *
 * `from` names the file each value came from, keyed by dotted path: a top-level key and a text key
 * by Oculus's file (`sources.yml` for config/defaults/sources.yml, `catalogs/vocab.yml`), every key
 * of the hub list by the hub's settings file (`.oculus/config.yml`) when the hub sets it, every
 * option and every text key the workspace file sets by the workspace file's own path, and every
 * text key a display language sets by the path of the language's file.
 *
 * Every finding is worded after the merge, from the catalog the merge produced. A finding key that
 * catalog lacks (config/text/findings.yml itself does not parse, or there is no config directory to
 * hold it) is written as the key followed by its arguments, so the finding still names what broke.
 *
 * Every file of Oculus's folder is read from the disk on every call. `parses` holds, by each file's
 * name relative to config/, the text and the raw parse of every file this call parsed without
 * error, the file `instead` replaces left as it was handed in, so a caller that hands them to its
 * next call has only the files whose text changed parsed again; the shape check and every finding
 * are made on every call, so the result is the one a call with no `parses` gives.
 */
export function loadConfig(
    engine: string,
    opts: ConfigOptions = {}
): {
    config: Record<string, unknown>;
    findings: Finding[];
    from: Record<string, string>;
    parses: ConfigParses;
} {
    const instead = opts.instead?.layer === 'engine' ? opts.instead : undefined;
    const dir = configDir(engine);
    const config: Record<string, unknown> = {};
    const pending: PendingFinding[] = [];
    /** Which file each top-level key came from, so a clash can name both sides. */
    const from: Record<string, string> = {};
    const keep: ParseKeep = { given: opts.parses ?? {}, kept: {} };
    const sourceOf = (name: string): ConfigSource => configSource(dir, name, instead, keep);

    const names = configNames(dir);
    if (names === null) {
        pending.push({
            file: dir,
            key: '',
            words: (catalog) => findingText(catalog, 'findings.config.directory_missing')
        });
        return { config, findings: worded(pending, config), from, parses: keep.kept };
    }

    for (const path of names) {
        const source = sourceOf(path);
        const { file } = source;
        const name = logicalName(path);
        const top = readConfigFile(source, name, pending, {});
        if (top === null) continue;
        if (name.startsWith(`${COLLECTIONS_DIR}/`)) {
            layShipped(config, top, { file, name, from, pending });
            continue;
        }
        for (const [key, value] of Object.entries(top)) {
            if (key === TEXT_KEY) {
                mergeText(config, value, name, file, from, pending);
                continue;
            }
            if (key in config) {
                const earlier = from[key];
                pending.push({
                    file,
                    key,
                    words: (catalog) =>
                        findingText(
                            catalog,
                            'findings.config.defined_twice',
                            key,
                            basename(earlier)
                        )
                });
            }
            config[key] = value;
            from[key] = name;
        }
    }
    readOptionsFolder(dir, sourceOf, config, from, pending);

    for (const key of hubKeys()) {
        const top = key.split('.')[0];
        if (key !== top && top in from) from[key] = from[top];
    }
    if (opts.hub !== undefined) {
        const replaced = opts.instead?.layer === 'hub' ? opts.instead.text : undefined;
        mergeHub(opts.hub, replaced, config, from, pending, opts.other);
    }
    if (opts.workspace !== undefined) mergeWorkspace(opts.workspace, config, from, pending);
    const where = { engine, hub: opts.hub ?? null, from };
    const workspaceFile = opts.workspace?.file;
    const own = (key: string): boolean =>
        workspaceFile !== undefined && from[`${TEXT_KEY}.${key}`] === workspaceFile;
    layLanguage(config, from, pending, opts.language, (key) => keyPlace(where, key), own);
    if (opts.words !== undefined) config[TEXT_KEY] = { ...opts.words };

    return { config, findings: worded(pending, config), from, parses: keep.kept };
}

/**
 * The name `from` holds for a key of the merged map: the key's own, else its longest dotted prefix
 * that `from` holds, a row index (`[2]`) left out; undefined when no prefix is held.
 */
function fromName(
    from: Readonly<Partial<Record<string, string>>>,
    key: string
): string | undefined {
    const steps = key.replace(/\[\d+\]/g, '').split('.');
    let name: string | undefined;
    for (let size = steps.length; size > 0 && name === undefined; size--) {
        name = from[steps.slice(0, size).join('.')];
    }
    return name;
}

/**
 * The path of the file a key of the merged map was read from, by the `from` loadConfig returned:
 * the workspace file for a key it set, the hub's settings file under `hub` when `from` names it
 * (there is none without a hub), else Oculus's file in its config folder. A key `from` does not
 * hold is looked up by its longest dotted prefix that `from` holds, a row index (`[2]`) left out,
 * and one with no such prefix names the config folder.
 */
export function sourceFile(
    engine: string,
    hub: string | null,
    from: Readonly<Partial<Record<string, string>>>,
    key: string
): string {
    const name = fromName(from, key);
    if (name === undefined) return configDir(engine);
    if (isAbsolute(name)) return name;
    return fromHubFile(name) && hub !== null ? join(hub, HUB_FILE) : engineFile(engine, name);
}

/**
 * Where the values of one merged config were read from: the engine, the hub whose settings file was
 * merged (null for none) and the `from` loadConfig returned. A finding about a value names the file
 * `keyFile` gives for its key. `folders` are the workspace's folders by name and absolute
 * directory, which the places of the values name; a place naming a folder is checked on the disk
 * only where they are given. `others` are the merged settings of the workspace's other hubs, whose
 * words a board may name beside those of the config; none when absent.
 */
export type ConfigWhere = {
    engine: string;
    hub: string | null;
    from: Readonly<Partial<Record<string, string>>>;
    folders?: readonly { key: string; dir: string }[];
    others?: readonly Readonly<Record<string, unknown>>[];
};

/** The file one key of a merged config was read from (sourceFile). */
export function keyFile(where: ConfigWhere, key: string): string {
    return sourceFile(where.engine, where.hub, where.from, key);
}

/**
 * The file and the key a finding about one key of a merged config names: the file keyFile gives,
 * and the key as that file holds it, under `settings.` for a value the workspace file set.
 */
export function keyPlace(where: ConfigWhere, key: string): { file: string; key: string } {
    const name = fromName(where.from, key);
    const set = name !== undefined && isAbsolute(name);
    return { file: keyFile(where, key), key: set ? `${SETTINGS_KEY}.${key}` : key };
}
