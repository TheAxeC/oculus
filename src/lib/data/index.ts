// Layer 1, data. The entry point: read, validate, normalise, and nothing else. Composition only, so
// the order of the three steps is the whole content of this file and every rule lives in the module
// it belongs to. Each hub is read (`readHubBeforeDecks`), the decks of the hubs of a workspace are
// read together (`withDecks`), and each hub is built on its own (`builtHub`);
// server/root/watch/build.ts builds the hubs of a workspace as one portfolio from those steps and
// the merge of snapshot/hubs/merge.ts.
//
// Server side only, because the sources read the filesystem. What comes back is JSON-safe, and the
// merge of the hubs' builds is what the socket carries; the caller owns the version number and
// increments it on every rebuild.

import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';
import { isMap, str } from './helpers/guards.ts';
import { filledTextShape, mapShape, readAs, readOr, rowsShape } from './shapes/shapes.ts';
import {
    PROJECT_FIELDS_KEY,
    coloredWords,
    projectForm,
    vocabKeys,
    wordsWith
} from './shapes/vocab-keys.ts';
import {
    heldUnnamed,
    hubRecordsOf,
    projectFields,
    projectsEntry,
    walkedRecords,
    withProjectForm
} from './sources/records/hub.ts';
import { settingReader } from './sources/config/settings/reader.ts';
import { REGISTRY_NAMES, registryFiles } from './sources/registries.ts';
import {
    collectionFiles,
    collectionListFindings,
    engineDefaults,
    listWords,
    unnamedCollection,
    type EngineDefaults
} from './sources/collections.ts';
import { readCareer } from './sources/documents/career.ts';
import { readFeeds } from './sources/documents/feeds.ts';
import { hubPlaces, withPlaces, type PlacedManifests } from './sources/documents/places.ts';
import type { TextCatalog } from './helpers/findings/finding-text.ts';
import {
    DATA_FOLDER,
    HUB_FILE,
    fromHubFile,
    hasCardList,
    projectsKeyIn,
    type RegistryWord
} from './helpers/hub-names.ts';
import { hubKeysOf } from './shapes/hub-keys.ts';
import { feedRegistries, hubLayout } from './sources/config/settings/hub-rows.ts';
import { hubRowFindings } from './sources/config/catalogs.ts';
import { engineDir } from './places/engine-dir.ts';
import { engineFile } from './sources/config/folder.ts';
import { readDecks } from './sources/documents/decks.ts';
import type { FolderGlobs } from './sources/documents/folder-globs.ts';
import { textCatalog, type loadConfig } from './sources/config.ts';
import { VOCAB_SHAPES } from './sources/config/merge/in-place.ts';
import { categoriesFindings } from './sources/config/sections/boards.ts';
import { vocabFindings } from './sources/config/sections/vocab.ts';
import { readYamlMap } from './sources/yaml-file.ts';
import {
    NEW_ENTRY_FOLDERS,
    newEntryFolders,
    pictureFolderFindings,
    type FolderWords
} from './sources/config/settings/folders.ts';
import { fieldsOf } from './shapes/schema-field.ts';
import { factRecords, normalise } from './snapshot/normalise.ts';
import type { HubRecords } from './snapshot/hubs/deck-facts.ts';
import { titleWords } from './shapes/project-facts.ts';
import { browserRow, recoverRows } from './sources/config/settings/rows/read.ts';
import { sortFindings, validate, withoutValidated } from './snapshot/validate.ts';
import type { Checker } from './snapshot/schema/check.ts';
import { REGISTRIES, unreadSources } from './snapshot/schema/lists.ts';
import { listedFields } from './snapshot/schema/manifest.ts';
import { runSchemas } from './snapshot/schema/run.ts';
import {
    emptySchemaSet,
    resolvedSchemas,
    withSchemas,
    type EngineConfigAt,
    type SchemaSet
} from './snapshot/schema/set.ts';
import { engineSchemas } from './sources/config/catalog/schemas/engine.ts';
import { catalogOf } from './sources/config/catalog/options.ts';
import {
    localNode,
    optionFiles,
    settingsNode
} from './sources/config/catalog/schemas/references.ts';
import { DECK_FILE } from './sources/deck/read.ts';
import {
    buildReferences,
    type EngineConfigFolder,
    type SettingsFile
} from './snapshot/references/build.ts';
import type { ReferenceIndex } from './snapshot/references/model.ts';
import { domainColorOf, optionKeys, optionLabel } from './model/index.ts';
import type {
    CollectionEntry,
    FeedFiles,
    FeedKind,
    Finding,
    HubSnapshot,
    HubVocab,
    HubVocabs,
    ListedCollection,
    PortfolioConfig,
    RawManifest,
    RawPortfolio,
    RepositoryRoot,
    Snapshot,
    Vocabulary
} from './model/index.ts';

export { hubProjects, projectsEntry, withProjectForm } from './sources/records/hub.ts';

/** The sources files the values of `new_entry_folders:` and the picture folders came from. */
export type SourcesFiles = {
    newEntryFolders: string;
    memoriesDir: string;
    wallpaperDir: string;
};

/** What `new_entry_folders:` is checked against in a merged config, from its collections. */
function folderWords(merged: Record<string, unknown>, collections: CollectionEntry[]): FolderWords {
    return {
        collections: collections.map((one) => one.key),
        projects: projectsKeyIn(collections),
        tiers: vocabKeys(merged.tiers)
    };
}

/**
 * The first thing wrong with `value` as the `new_entry_folders:` of the merged config `merged`, by
 * the reader of the setting itself (`newEntryFolders`), its places checked against the workspace's
 * folders `where` names when it is given, or null when nothing is: the Settings write's check of
 * the value, which the catalog's key/value shape cannot describe, a tier map under the projects.
 */
export function newEntryFoldersProblem(
    value: unknown,
    merged: Record<string, unknown>,
    where?: { hub: string; folders: readonly RepositoryRoot[] }
): string | null {
    const config = portfolioConfigFrom(merged);
    const words = folderWords(merged, config.collections);
    return newEntryFolders(value, words, '', config.text, where).findings.at(0)?.message ?? null;
}

/**
 * What is wrong with the values `new_entry_folders:`, `wallpaper_dir:` and `memories_dir:` hold in
 * the config `config` of the hub folder `hub`, each finding filed on the sources file its value was
 * read from. A place of `new_entry_folders` is checked against the workspace's folders the config
 * holds (`workspaceFolders`).
 */
export function sourcesFindings(
    config: PortfolioConfig,
    files: SourcesFiles,
    hub: string
): Finding[] {
    const { merged, text } = config;
    return [
        ...newEntryFolders(
            merged[NEW_ENTRY_FOLDERS],
            folderWords(merged, config.collections),
            files.newEntryFolders,
            text,
            { hub, folders: config.workspaceFolders }
        ).findings,
        ...pictureFolderFindings(merged, hub, 'wallpaper_dir', files.wallpaperDir, text),
        ...pictureFolderFindings(merged, hub, 'memories_dir', files.memoriesDir, text)
    ];
}

/** The `tag_tones` of the engine's `defaults:`, each class with the hue name it wears. */
function tagTones(defaults: unknown): Record<string, string> {
    const held = isMap(defaults) && isMap(defaults.tag_tones) ? defaults.tag_tones : {};
    return Object.fromEntries(
        Object.entries(held).flatMap(([name, tone]) =>
            typeof tone === 'string' && tone !== '' ? [[name, tone]] : []
        )
    );
}

/** A config path: the text the key holds. */
const pathShape = z.string();

/**
 * The portfolio's half of the merged config. The `collections:` list gives the eight registry
 * paths, each registry being the entry of the list whose `registry:` names it, and the YAML feeds'
 * paths, the entries naming a word of `feed_registries` (`leads`, `radar` or both), which are no
 * collection; a feed the list leaves out has no file and is not read, and its entry is read as a
 * collection. A registry, feed or career file the merged config does not name is read from
 * oculus's own entry of it in config/defaults/sources.yml (`engineDefaults`, read only then), so a
 * config that leaves one of them out builds. The text catalog travels with it, since every reader
 * words its findings from config/text/findings.yml.
 */
export function portfolioConfigFrom(
    merged: Record<string, unknown>,
    from?: Readonly<Partial<Record<string, string>>>
): PortfolioConfig {
    const listed = collectionFiles(merged.collections, listWords(merged));
    const feedWords = feedRegistries(merged);
    const isFeed = (file: CollectionEntry): boolean =>
        feedWords.some((feed) => feed === file.registry);
    const unnamed = from === undefined ? undefined : unnamedBy(from, listed, feedWords);
    let engine: EngineDefaults | undefined;
    const defaults = (): EngineDefaults => (engine ??= engineDefaults());
    const engineEntry = (registry: RegistryWord): CollectionEntry[] =>
        defaults()
            .collections.filter((file) => file.registry === registry)
            .slice(0, 1);
    const collections = [
        ...listed.filter((file) => !isFeed(file)),
        ...(unnamed?.literature === true ? engineEntry('literature') : [])
    ];
    const registries = registryFiles(collections, () => defaults().collections);
    const feedFile = (registry: 'leads' | 'radar'): string => {
        if (!feedWords.includes(registry)) return '';
        return (
            listed.find((file) => file.registry === registry)?.file ??
            engineEntry(registry).at(0)?.file ??
            ''
        );
    };

    const vocab: Vocabulary = {
        statuses: coloredWords(merged.statuses),
        acknowledged: wordsWith(merged, 'statuses', 'acknowledged'),
        stages: vocabKeys(merged.stages),
        forms: vocabKeys(merged.forms)
    };

    // The finding passes run the same reader with the list they word (settings/hub-rows.ts).
    const layout = hubLayout(merged, []);
    // The LinkedIn folder is the hub's own, so a config that names none has no LinkedIn feed.
    const feeds: FeedFiles = {
        leads: feedFile('leads'),
        radar: feedFile('radar'),
        linkedin: layout.linkedinDir
    };

    const text = textCatalog(merged);
    return {
        repositories: [],
        workspaceFolders: [],
        hubKey: '',
        primaryHub: null,
        ...(unnamed === undefined ? {} : { unnamed }),
        newEntryFolders: newEntryFolders(
            merged[NEW_ENTRY_FOLDERS],
            folderWords(merged, collections),
            '',
            text
        ).folders,
        registries,
        collections,
        feeds,
        // A refused cadence is a finding of the focus block's pass (sections/focus.ts).
        linkedinCadenceDays: settingReader(merged).number('focus.linkedin_cadence_days'),
        layout,
        career: readAs(pathShape, merged.career_file) ?? defaults().career,
        schema: projectForm(merged, []),
        vocab,
        merged,
        portfolioDeck: readAs(filledTextShape, merged.portfolio_deck) ?? null,
        tagTones: tagTones(merged.defaults),
        text
    };
}

/** Whether the hub's own settings file holds a key, by the `from` that loadConfig returned. */
function named(from: Readonly<Partial<Record<string, string>>>, key: string): boolean {
    const file = from[key];
    return file !== undefined && fromHubFile(file);
}

/**
 * What the hub's own settings file leaves to the engine's defaults, see `PortfolioConfig.unnamed`.
 * A registry or a feed is named when an entry of the hub's `collections:` list names it in
 * `registry:`; the feeds are the words of `feed_registries`.
 */
function unnamedBy(
    from: Readonly<Partial<Record<string, string>>>,
    collections: readonly CollectionEntry[],
    feedWords: readonly FeedKind[]
): NonNullable<PortfolioConfig['unnamed']> {
    const listed = named(from, 'collections');
    const names = (registry: string): boolean =>
        listed && collections.some((file) => file.registry === registry);
    const registries = REGISTRY_NAMES.filter((name) => !names(name));
    const feeds = feedWords.filter((feed) => !names(feed));
    const literature = listed && !names('literature');
    return {
        registries,
        feeds,
        collections: !listed,
        literature,
        deck: !named(from, 'portfolio_deck')
    };
}

/**
 * The manifests `read` of the hub at `hub` (the empty text for the project folders that are no hub)
 * with each project's places and documents, and the findings of the manifests and their `paths`.
 */
function placed(
    hub: string,
    read: { manifests: RawManifest[]; findings: Finding[] },
    config: PortfolioConfig
): PlacedManifests {
    const at = withPlaces(
        hub,
        read.manifests,
        hubPlaces(config.layout, config.merged),
        config.text
    );
    return { ...at, findings: [...read.findings, ...at.findings] };
}

/** The records of the hub `read` that a project's facts name, under the hub's name. */
function recordsOf(read: HubRead): HubRecords {
    return { key: read.root, records: factRecords(read.raw.registries) };
}

/**
 * The hub `read` with its decks read through the deck module the deck route reads through
 * (sources/documents/decks.ts) and what was wrong in them added to its findings, its projects'
 * references resolved in `own`, the hub's records, then in `others`, as the merge resolves them,
 * and its groups' globs read through `globs`.
 */
function decked(
    read: HubRead,
    own: HubRecords,
    others: readonly HubRecords[],
    globs: FolderGlobs
): HubRead {
    const deck = readDecks(read, own, others, globs);
    const findings = [...read.raw.findings, ...deck.findings];
    return { ...read, raw: { ...read.raw, decks: deck.decks, findings } };
}

/**
 * The build of one hub, or of the project folders that are no hub: its own snapshot, the schemas it
 * was checked against and the index of the hub keys it names and defines, for the editor.
 */
export type HubBuild = { snapshot: HubSnapshot; schemas: SchemaSet; references: ReferenceIndex };

/**
 * The build of a workspace: the snapshot the merge of its hubs' builds gives, with the schemas and
 * the reference index of every hub joined.
 */
export type PortfolioBuild = Omit<HubBuild, 'snapshot'> & { snapshot: Snapshot };

/**
 * Where oculus's own config folder lies in the workspace: the folder on disk, and the workspace
 * folders that hold it, each with the path of the config folder inside it. The first of them names
 * the config files in the reference index and every one of them governs them by schema.
 */
export type EngineConfigIn = { dir: string; held: readonly EngineConfigAt[] };

/** The reference index's view of it: the first folder that holds the config folder, or null. */
function configFolder(engine: EngineConfigIn | null): EngineConfigFolder | null {
    const first = engine?.held.at(0);
    return engine === null || first === undefined ? null : { dir: engine.dir, ...first };
}

/**
 * What a hub's reader rows give its snapshot: whether its `venues.browser` row asks by ISSN, and
 * the keys of its `recover.sources` rows, the kinds of source Recover reads for its datasets.
 */
function readersOf(merged: Record<string, unknown>): {
    browsable: boolean;
    kinds: Set<string>;
} {
    return {
        browsable: browserRow(merged)?.query?.issn !== undefined,
        kinds: new Set(recoverRows(merged).map((row) => row.key))
    };
}

/**
 * One hub as its files were read, before any check: its folder, its name, settings and records.
 */
type HubRead = { hub: string; root: string; config: PortfolioConfig; raw: RawPortfolio };

/**
 * The file a hub's `collections:` list was read from, which its findings are on: the hub's
 * settings file when it names a list, oculus's sources.yml otherwise.
 */
function listFileOf(hub: string, config: PortfolioConfig): string {
    return config.unnamed?.collections === true
        ? engineFile(engineDir(), 'sources.yml')
        : join(hub, HUB_FILE);
}

/**
 * Each hub of a workspace as read, with its decks read: a project's references, its domain and
 * the records its facts name, resolve in its own hub and then in the other hubs of `hubs`
 * (snapshot/hubs/deck-facts.ts). The groups' globs are read through `globs`, the store of
 * folder-glob matches its owner keeps (sources/documents/folder-globs.ts).
 */
export function withDecks<T extends { read: HubRead }>(
    hubs: readonly T[],
    globs: FolderGlobs
): T[] {
    const held = hubs.map((one) => ({ one, records: recordsOf(one.read) }));
    return held.map(({ one, records }) => {
        const others = held.flatMap((other) => (other.records === records ? [] : [other.records]));
        return { ...one, read: decked(one.read, records, others, globs) };
    });
}

/**
 * Read the hub at `hub` under the name `root`, the name of the workspace folder its files are named
 * under: its projects, registries, collections, feeds, career and documents, with the findings of
 * their readers, its decks left for `withDecks`. Its records are the rows of its files and the
 * records whose folders belong to it in the workspace its config names (`hubRecordsOf`); its
 * project form holds the fields its projects file adds (`withProjectForm`).
 */
export function readHubBeforeDecks(hub: string, given: PortfolioConfig, root: string): HubRead {
    const config = withProjectForm(hub, given);
    const unnamed = heldUnnamed(hub, config.unnamed);
    const { manifests, registries, collections } = hubRecordsOf(hub, config, unnamed);
    const listed = collectionListFindings(
        config.merged.collections,
        listWords(config.merged),
        listFileOf(hub, config),
        config.text
    );
    const feeds = readFeeds(
        hub,
        config.feeds,
        config.text,
        config.merged,
        config.layout,
        unnamed?.feeds
    );
    const career =
        config.career === null
            ? { career: null, findings: [] }
            : readCareer(hub, config.career, config.text);
    const projects = placed(hub, manifests, config);
    const raw: RawPortfolio = {
        manifests: projects.manifests,
        places: projects.places,
        registries,
        collections: collections.collections,
        feeds: feeds.feeds,
        career: career.career,
        docs: projects.docs,
        decks: {},
        findings: [
            ...projects.findings,
            ...registries.findings,
            ...listed,
            ...collections.findings,
            ...feeds.findings,
            ...career.findings
        ]
    };
    return { hub, root, config, raw };
}

/** What a hub's build takes besides the hub as read. */
type BuildOptions = {
    /** The version number of the snapshot, which the caller increments on every rebuild. */
    version: number;
    /**
     * The compiled validators, kept from one build to the next, so a rebuild whose schemas did not
     * change compiles nothing.
     */
    checker: Checker;
    /**
     * Oculus's own config folder and the workspace folders that hold it, whose files that carry a
     * reference are indexed beside the hub's and governed by schema where the workspace holds them;
     * none when it is null.
     */
    engine: EngineConfigIn | null;
    /**
     * The open workspace file, whose `settings:` the index reads for the keys they name; none for
     * the unsaved workspace and for a hub other than the primary.
     */
    workspace: SettingsFile | null;
    /** The keys the other hubs of the workspace hold, by source. */
    others: Readonly<Record<string, readonly string[]>>;
    /**
     * Whether the hub is the workspace's primary, whose own `.oculus/local.yml` the index reads for
     * `self`; false when absent.
     */
    local?: boolean;
};

/**
 * The build of a hub as read: what is wrong with it, from validate and the schemas, the reference
 * index over its files and the hub's own snapshot normalise turns it into, with the findings
 * carried inside it, its records under the keys its files give them and its own feeds, which the
 * merge of the hubs of a workspace (`buildHubs` of server/root/watch/build.ts) gives their ids and
 * the rows of `byHub`. A reference to a key `others` holds is kept for the merge.
 */
export function builtHub(read: HubRead, options: BuildOptions): HubBuild {
    const { hub, root, config, raw } = read;
    const { engine } = options;
    const unread = unreadSources(raw, hub, config.registries);
    const run = runSchemas(
        hub,
        config,
        raw,
        options.checker,
        unread,
        hubPlaces(config.layout, config.merged),
        options.others
    );
    const findings = sortFindings([
        ...validate(raw, {
            vocab: config.vocab,
            listed: listedFields(config.schema, unread, config.collections),
            text: config.text
        }),
        ...withoutValidated(run.findings, raw, config.vocab)
    ]);
    const catalog = catalogOf(config.merged);
    const references = buildReferences({
        hub,
        root,
        config,
        engine: configFolder(engine),
        read: run.read,
        manifests: raw.manifests,
        decks: raw.decks,
        options: optionFiles(catalog),
        workspace: options.workspace,
        settings: settingsNode(catalog),
        local: options.local === true ? localNode(catalog) : null,
        deckFile: DECK_FILE
    });
    return {
        snapshot: normalise(
            raw,
            findings,
            config.merged,
            options.version,
            options.others,
            readersOf(config.merged)
        ),
        schemas: resolvedSchemas(
            withSchemas(run.set, engineSchemas(raw, config)),
            root,
            engine?.held ?? []
        ),
        references
    };
}

/**
 * The projects of no hub, in a workspace with no primary hub: those the walk of the workspace's
 * folders finds outside every hub's folder that name no hub (`walkedRecords`), read as one
 * portfolio with no registry, collection, feed or career. Its build has the schemas of oculus's own
 * config folder where the workspace holds it and checks nothing a hub's files are checked for,
 * since there are none; a reference to a key `others` holds is kept for the merge of the hubs.
 */
export function readFolders(config: PortfolioConfig): RawPortfolio {
    const manifests = walkedRecords('', { ...config, hubKey: null }, []);
    const registries = Object.fromEntries(
        REGISTRIES.map((name) => [name, { entries: [], meta: {} }])
    ) as unknown as RawPortfolio['registries'];
    const projects = placed('', manifests, config);
    return {
        ...projects,
        registries,
        collections: {},
        feeds: { leads: null, radar: null, scout: null, linkedin: null },
        career: null,
        decks: {}
    };
}

/** The build of the project folders as `readFolders` read them. */
export function buildFolderProjects(
    raw: RawPortfolio,
    config: PortfolioConfig,
    options: Omit<BuildOptions, 'checker' | 'workspace'>
): HubBuild {
    const findings = sortFindings(raw.findings);
    return {
        snapshot: normalise(
            raw,
            findings,
            config.merged,
            options.version,
            options.others,
            readersOf(config.merged)
        ),
        schemas: resolvedSchemas(
            withSchemas(emptySchemaSet(), engineSchemas(raw, config)),
            '',
            options.engine?.held ?? []
        ),
        references: { files: [] }
    };
}

/** A hub other than the primary as the build needs it: its key and where it is. */
export type HubRoot = { key: string; dir: string };

/**
 * The parse of the engine's config folder under the settings file of the hub at `dir`, as
 * `loadConfig(engine, { hub: dir })` gives it. The server answers it from the parse it keeps for
 * that hub (server/root/process/config-cache.ts), so a reader of another hub's settings is handed
 * this function and never parses the folder itself.
 */
export type HubSettings = (dir: string) => ReturnType<typeof loadConfig>;

/**
 * A hub other than the primary, read with its own settings: the engine's defaults under the hub's
 * own `.oculus/config.yml`. Its career and its portfolio deck are the primary hub's alone, so they
 * are not read. Its findings ride along for the caller to report: those of its settings file, those
 * of the folders it names, and those of the category check and of the vocabulary check over its own
 * merged config.
 */
export type OtherHub = HubRoot & {
    portfolio: PortfolioConfig;
    findings: Finding[];
    vocab: HubVocab;
};

/** The engine file whose keys, set in a hub's settings file, switch the vocabulary check on. */
const VOCAB_FILE = 'catalogs/vocab.yml';

/**
 * The settings of a hub other than the primary, from the parse `loaded` of its settings. Its
 * findings are those of its settings file, those of the folders it names, those of the lists of
 * its feeds, its update tasks and its project documents (`hubRowFindings`), then, when its settings
 * file sets `categories`, those of the category check over its own merged config, then, when its
 * settings file sets any key of config/catalogs/vocab.yml, those of the vocabulary check
 * (`vocabFindings`) over the same merged config. Each finding of the two checks names the hub's
 * settings file, one on a value of oculus's that the hub's words make wrong included (a lane of
 * oculus's whose cluster the hub's `focus_clusters` leaves out), since that file is where it is put
 * right. A hub that sets none of a check's keys reads oculus's own values, whose findings would be
 * of oculus's file and not of the hub's, so that check is not run for it. `workspace` is the
 * workspace's folders and its primary hub, which decide the hub's records (`HubScope`); the hub is
 * named by `root.key`.
 */
export function readOtherHub(
    root: HubRoot,
    loaded: ReturnType<typeof loadConfig>,
    workspace: Pick<PortfolioConfig, 'workspaceFolders' | 'primaryHub'> = {
        workspaceFolders: [],
        primaryHub: null
    }
): OtherHub {
    const { config, findings, from } = loaded;
    const portfolio = withProjectForm(root.dir, {
        ...portfolioConfigFrom(config, from),
        workspaceFolders: workspace.workspaceFolders,
        primaryHub: workspace.primaryHub,
        hubKey: root.key,
        career: null,
        portfolioDeck: null
    });
    const sources = join(root.dir, HUB_FILE);
    const fileOf = (): string => sources;
    const catalog = textCatalog(config);
    const categories = named(from, 'categories') ? categoriesFindings(config, fileOf, catalog) : [];
    const words = (hubKeysOf(VOCAB_FILE) ?? []).some((key) => named(from, key))
        ? vocabFindings(config, fileOf, catalog)
        : [];
    return {
        ...root,
        portfolio,
        vocab: hubVocabOf(root.dir, portfolio),
        findings: [
            ...findings,
            ...sourcesFindings(
                portfolio,
                { newEntryFolders: sources, memoriesDir: sources, wallpaperDir: sources },
                root.dir
            ),
            ...hubRowFindings(config, sources),
            ...categories,
            ...words
        ]
    };
}

/** The maps of a registry file's `entries:` list. */
const entryMapsShape = rowsShape(mapShape);
/** A hub file read as a map, or null when it cannot be read or holds no map. */
function hubMap(hub: string, file: string, catalog: TextCatalog): Record<string, unknown> | null {
    return readYamlMap(join(hub, file), catalog, [], () => null);
}

/** The options of the `themes` field of a registry file's schema, each as a key and a label. */
function themeRows(file: Record<string, unknown> | null): HubVocab['venue_themes'] {
    const themes = fieldsOf(file?.schema)?.find((field) => field.field === 'themes');
    return optionKeys(themes).map((key) => ({ key, label: optionLabel(themes, key) }));
}

/**
 * The domains one hub gives its own projects, read from its domains registry: each entry by key,
 * with its `#rrggbb` colour and its title (its key when it has none). A file that does not read
 * gives none; its reader reports why. It is the domains of the vocabulary (`hubVocabOf`).
 */
function hubDomainsOf(hub: string, config: PortfolioConfig): HubVocab['domains'] {
    const domains: HubVocab['domains'] = {};
    const held = hubMap(hub, config.registries.domains, config.text);
    for (const entry of readOr(entryMapsShape, held?.entries, [])) {
        const key = str(entry.key);
        if (key === undefined || key === '') continue;
        const color = domainColorOf(entry);
        domains[key] = {
            ...(color === undefined ? {} : { color }),
            label: titleWords(str(entry.title), key)
        };
    }
    return domains;
}

/**
 * The words a hub gives its records: the value of each key of config/catalogs/vocab.yml its
 * settings set (`VOCAB_SHAPES`), as its merged config holds it, a key the config does not hold
 * left out, and the fields its projects file adds to its projects (`project_fields`).
 */
function hubWords(hub: string, config: PortfolioConfig): Record<string, unknown> {
    return { ...vocabWords(config.merged), [PROJECT_FIELDS_KEY]: projectFields(hub, config) };
}

/** The value of each key of config/catalogs/vocab.yml a merged config holds (`VOCAB_SHAPES`). */
function vocabWords(merged: Readonly<Record<string, unknown>>): Record<string, unknown> {
    const keys = Object.keys(VOCAB_SHAPES).filter((key) => Object.hasOwn(merged, key));
    return Object.fromEntries(keys.map((key) => [key, merged[key]]));
}

/**
 * The words one hub gives its own records, read from its own files: its domains (`hubDomainsOf`)
 * and the `themes` options of its venue and dataset registries. A file that does not read gives
 * none; its reader reports why. Its collections are the entries its own `collections:` names; a
 * hub whose settings name no list has the engine's list, and lists every entry of it when it holds
 * the `.oculus/data/` folder, else the entries whose file it holds. An entry that names no label
 * word carries its file's `title:`. Its `list` is the merged `collections:` as written, with the
 * file its findings are on (`listFileOf`). Its `words` are those of the hub's merged config
 * (`hubWords`). Its `new_entry_folders` is the config's `newEntryFolders`, where the server's
 * write of a new entry in this hub puts it (`newEntryFolders`). Its `feeds` are the words of its
 * `feed_registries` (`feedRegistries`), which tell the page which entries of `list` are feeds.
 */
export function hubVocabOf(hub: string, config: PortfolioConfig): HubVocab {
    const unnamed = heldUnnamed(hub, config.unnamed);
    const held = config.collections.filter(
        (file) => !unnamedCollection(unnamed, file) || existsSync(join(hub, file.file))
    );
    return {
        domains: hubDomainsOf(hub, config),
        venue_themes: themeRows(hubMap(hub, config.registries.venues, config.text)),
        data_themes: themeRows(hubMap(hub, config.registries.datasets, config.text)),
        collections: held.map((file) => listedCollection(hub, file, config.text)),
        list: { file: listFileOf(hub, config), value: config.merged.collections },
        words: hubWords(hub, config),
        new_entry_folders: config.newEntryFolders,
        feeds: feedRegistries(config.merged)
    };
}

/**
 * Whether an entry's view is named by its file's `title:`: a card list whose entry names no label.
 */
function titled(entry: CollectionEntry): boolean {
    return entry.label === undefined && hasCardList(entry);
}

/**
 * One entry of a hub's list as the page reads it: its fields, and, for a card list with no label,
 * its file's `title:` when the file holds one.
 */
function listedCollection(
    hub: string,
    entry: CollectionEntry,
    catalog: TextCatalog
): ListedCollection {
    if (!titled(entry)) return entry;
    const title = str(hubMap(hub, entry.file, catalog)?.title);
    return title === undefined || title === '' ? entry : { ...entry, title };
}

/**
 * The files `hubVocabOf` reads for one hub, absolute, with the `.oculus/data/` folder, the
 * collection files whose presence says what a hub that names no `collections:` list lists, and
 * the files of the card lists that name no label, whose `title:` names their view.
 */
function hubVocabFiles(hub: string, config: PortfolioConfig): string[] {
    const { domains, venues, datasets } = config.registries;
    const looked = config.collections.filter(
        (file) => unnamedCollection(config.unnamed, file) || titled(file)
    );
    const folder = config.unnamed?.collections === true ? [DATA_FOLDER] : [];
    const projects = projectsEntry(config.collections)?.file;
    const files = [domains, venues, datasets, ...folder, ...looked.map((one) => one.file)];
    return [...files, ...(projects === undefined ? [] : [projects])].map((file) => join(hub, file));
}

/**
 * Where the records of a workspace come from, for its vocabulary: the name of the primary hub
 * (null in a workspace with none), the names of its folders in the workspace's order, and oculus's
 * own merged config, whose words a folder that is no hub is read under.
 */
export type VocabPlaces = {
    primary: string | null;
    folders: readonly string[];
    own: Readonly<Record<string, unknown>>;
};

/**
 * The vocabulary of every hub of the workspace: the primary's (none in a workspace with no
 * primary, whose name is then null) and each other hub's, each read from that hub's own files.
 * `order` is the primary, then the other hubs in the workspace's order, and with no primary each
 * folder that is no hub at its place among them, since its records carry the folder's name; with a
 * primary such a folder's records are the primary's; a hub no folder names comes last. `own` is
 * oculus's own words, and `ownCollections` oculus's own `collections:` list.
 */
export function hubVocabs(
    places: VocabPlaces,
    primaryVocab: HubVocab | null,
    others: readonly { key: string; vocab: HubVocab }[]
): HubVocabs {
    const { primary } = places;
    const lists: Record<string, HubVocab> = {};
    if (primary !== null && primaryVocab !== null) lists[primary] = primaryVocab;
    for (const one of others) lists[one.key] = one.vocab;
    const rest = places.folders.filter(
        (name) => name !== primary && (primary === null || Object.hasOwn(lists, name))
    );
    const named = [...(primary !== null && primaryVocab !== null ? [primary] : []), ...rest];
    const order = [...named, ...Object.keys(lists).filter((name) => !named.includes(name))];
    return {
        primary,
        lists,
        order,
        own: vocabWords(places.own),
        ownCollections: collectionFiles(places.own.collections)
    };
}

/**
 * The vocabulary of the hub at `root` and the files it was read from, by its own settings.
 */
function readHubVocab(root: HubRoot, settings: HubSettings): { vocab: HubVocab; files: string[] } {
    const { config, from } = settings(root.dir);
    const portfolio = portfolioConfigFrom(config, from);
    return { vocab: hubVocabOf(root.dir, portfolio), files: hubVocabFiles(root.dir, portfolio) };
}

/**
 * The vocabulary of a workspace and every file it was read from: the primary hub's, read from its
 * folder `dir` by the settings `read` holds (none when the workspace has no primary folder), and
 * each other hub's, read by its own settings as `settings` gives them; `places` names the folders
 * and oculus's own config (`hubVocabs`).
 */
export function workspaceVocabs(
    primary: { name: string | null; dir: string | null },
    read: { config: Record<string, unknown>; from?: ReturnType<typeof loadConfig>['from'] },
    others: readonly HubRoot[],
    settings: HubSettings,
    places: Omit<VocabPlaces, 'primary'>
): { vocabs: HubVocabs; files: string[] } {
    const own = portfolioConfigFrom(read.config, read.from);
    const vocab = primary.dir === null ? null : hubVocabOf(primary.dir, own);
    const held = others.map((one) => ({ key: one.key, ...readHubVocab(one, settings) }));
    return {
        vocabs: hubVocabs({ ...places, primary: primary.name }, vocab, held),
        files: [
            ...(primary.dir === null ? [] : hubVocabFiles(primary.dir, own)),
            ...held.flatMap((one) => one.files)
        ]
    };
}
