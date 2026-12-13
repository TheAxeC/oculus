// Layer 4, tree check. The catalog key gate in both directions. Every literal reader names a
// catalog key, and every catalog key is reached by a literal, registration metadata, or one
// documented computed lookup. The finding sentences of config/text/findings.yml are held to the
// source by their literals alone: every `findings.` string literal under src is a key of that file
// and every key of it is such a literal, whatever expression the formatter is handed the catalog
// through. The catalog files' keys are catalog-file-keys.test.ts's.

import { statusWordKey } from '../../../src/lib/state/sources/repositories/repositories.ts';
import { registered } from '../../../src/lib/state/shared/words/languages.ts';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeEach, describe, expect } from 'vitest';
import { parse } from 'yaml';
import {
    engineDir,
    loadConfig,
    textCatalog,
    unplacedGroup
} from '../../../src/lib/data/sources/config.ts';
import { collectionViews } from '../../../src/lib/data/snapshot/normalise.ts';
import {
    CATALOGS,
    LOCAL_NAME,
    SCHEMAS
} from '../../../src/lib/state/system/config/config-files.ts';
import { SETTINGS_MESSAGES } from '../../../src/lib/state/system/config/messages.ts';
import { descriptionKey } from '../../../src/lib/state/system/config/config-files.ts';
import { CHKTEX_FIXABLE, LINT_IDS } from '../../../src/lib/data/model/index.ts';
import { collectionFiles } from '../../../src/lib/data/sources/collections.ts';
import { KEY_ROWS, PREFIX_ROWS } from '../../../src/lib/data/helpers/keys/oculus/palette-table.ts';
import { HUB_FILE } from '../../../src/lib/data/helpers/hub-names.ts';
import { vocabKeys } from '../../../src/lib/data/shapes/vocab-keys.ts';
import { boardsSource } from '../../../src/lib/state/boards/board/presets.ts';
import { REFUSALS } from '../../../src/lib/server/core/files/yaml/why.ts';
import { SERVED_LANGUAGES, factsForLanguage } from '../../../src/lib/data/prose/lsp-servers.ts';
import { LSP_COUNTED_NOTICES, LSP_EDIT_NOTICES } from '../../../src/lib/data/prose/text-edits.ts';
import {
    nameRefusalMessage,
    type NameRefusal
} from '../../../src/lib/data/prose/markdown/note-names.ts';
import { symbolKindName } from '../../../src/lib/data/prose/symbol-kinds.ts';
import { platformText } from '../../../src/lib/data/places/platform.ts';
import {
    pageBoards,
    registerAll,
    registerApps,
    registerBoards,
    registerCollections
} from '../../../src/routes/views.ts';
import { fixtureApp } from '../../fixtures/entities-fixture.ts';
import { recordedKinds } from '../../fixtures/kinds.ts';
import { createClientState, type ClientState } from '../../fixtures/client.ts';
import { it, scratchDir } from '../../fixtures/scratch.ts';
import {
    afterFirstArgument,
    codeOf,
    formsOf,
    namesKey,
    orphansOf,
    sentenceBase,
    sources,
    type Call
} from './catalog-reads.ts';

let client: ClientState;
let views: ClientState['registry']['views'];

beforeEach(() => {
    client = createClientState();
    ({ views } = client.registry);
    registerAll(client.registry);
    // Oculus's collection views and project boards.
    const collections = collectionViews(config, unplacedGroup(config));
    registerCollections(client.registry, collections);
    const source = boardsSource(config, () => 'layout.yml');
    registerBoards(client.registry, pageBoards(source, catalog, collections));
    registerApps(client.registry, [
        fixtureApp({ name: 'draft', approved: false, key: '' }),
        fixtureApp({ name: 'kept', kept: true }),
        fixtureApp({ name: 'off', disabled: true })
    ]);
});

/** Each language server's entry once, read through the languages they serve. */
const LSP_SERVER_LIST = [
    ...new Set(SERVED_LANGUAGES.flatMap((language) => factsForLanguage(language) ?? []))
];

/** Every name a symbol kind is worded by: the protocol's kinds 1 to 26 and `symbol` for others. */
const SYMBOL_KIND_WORDS = (): string[] => [
    ...new Set(Array.from({ length: 27 }, (_, kind) => symbolKindName(kind)))
];

const SRC = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', 'src');

/**
 * Readers whose first argument is a catalog key: the client's three and the audit's `sentence`,
 * spread or not, and the two that read a plural key by a count, the page's `plural` and the audit's
 * `pluralSentence` (catalog-reads.ts PLURAL_READERS).
 */
const CALL = /(?<![\w$.])(?:\.\.\.)?(t|lookup|catalogText|sentence|plural|pluralSentence)\(/g;

/**
 * Server interpolation takes the catalog before its key: `words` of server/core/words.ts, which
 * names the chat terminals and the LaTeX terminals and writes the chat instruction and the
 * transcript export, and `pluralWords` beside it, which reads a plural key by a count. Every
 * `words(` and `pluralWords(` call in a file under WORDS_DIR is read, whatever its first argument
 * is spelled, and its declaration is left out by the `function` rule CALL uses. Outside that folder
 * a `words` is another module's own helper (the data layer's `words(catalog)` in
 * sources/config/merge/text.ts, the state and present modules' `words` of a value) and is not a
 * catalog read. A call whose key is not a literal is held to COMPUTED_PREFIXES like every other
 * reader, and none of those is a `words` call.
 */
const WORDS = /(?<![\w$.])(words|pluralWords)\(/g;

/** The folder, relative to the scanned root, whose `words` calls are the server's catalog reads. */
const WORDS_DIR = 'lib/server/';

/**
 * A `findings.` key written as a string literal in any quote, with at least one dot after the
 * group.
 */
const FINDING_LITERAL = /(['"`])(findings\.[A-Za-z0-9_]+(?:\.[A-Za-z0-9_]+)+)\1/g;

/** A `findingText` call (not its declaration), up to the end of its key argument. */
const FINDING_CALL = /(?<![\w$.])(?<!function\s+)findingText\(\s*[^,()]+,\s*([^,)]+)/g;

/** A key argument written as one whole `findings.` string literal. */
const WHOLE_FINDING_KEY = /^(['"])findings\.[A-Za-z0-9_]+(?:\.[A-Za-z0-9_]+)+\1$/;

/**
 * The `findingText` calls whose key is not a whole literal, each with the file and the argument
 * text: the audit's collector words a key its rules named through `sentence(`, the deck reader and
 * the readers of the `scan:` and `new_project_dir:` values
 * (lib/data/sources/config/settings/scan.ts) word the key their callers name as a whole literal in
 * each `raise(` call, and the readers of an app's `contributes` and of the settings stored for apps
 * word the key their callers name as a whole literal in each call, which the reader scan holds, and
 * the open workspace's findings, which carry the key their readers
 * (lib/server/files/workspace/folders.ts, open.ts) named as a whole literal, and the findings of a
 * `collections:` list (lib/data/helpers/hub-names.ts `listFindings`), which carry the key the list
 * reader in the same file named as a whole literal.
 */
const COMPUTED_FINDING_KEYS = [
    { file: 'lib/server/content/audit/rules.ts', key: 'key' },
    { file: 'lib/data/sources/deck/read.ts', key: 'id' },
    { file: 'lib/data/sources/config/settings/scan.ts', key: 'id' },
    { file: 'lib/server/machine/apps/read/contributes/reader.ts', key: 'key' },
    { file: 'lib/server/machine/apps/read/across/stored.ts', key: 'text' },
    { file: 'lib/server/files/workspace/words.ts', key: 'one.id' },
    { file: 'lib/data/helpers/hub-names.ts', key: 'one.word' }
] as const;

/** Every `findingText` call under `root` whose key is not one whole `findings.` literal. */
function computedFindingKeys(root: string): { file: string; key: string }[] {
    const found: { file: string; key: string }[] = [];
    for (const file of sources(root)) {
        const source = codeOf(file);
        for (const match of source.matchAll(FINDING_CALL)) {
            const key = match[1].trim();
            if (!WHOLE_FINDING_KEY.test(key))
                found.push({ file: file.slice(root.length + 1), key });
        }
    }
    return found;
}

/**
 * Direct server indexing of the flat catalog, by subscript or through the guarded record reader.
 */
const INDEX =
    /textCatalog\([^)]*\)\s*\[\s*(['"])([^'"\\]+)\1\s*\]|byKey\(\s*textCatalog\([^)]*\)\s*,\s*(['"])([^'"\\]+)\3\s*\)/g;

/** The first argument when it is a plain string literal, and nothing when it is not. */
const LITERAL = /^\s*(?:'([^'\\]*)'|"([^"\\]*)")\s*[,)]/;

/** One refusal of each reason a note's name is refused for, held to the type's list of reasons. */
const NAME_REFUSALS: Record<NameRefusal['why'], NameRefusal> = {
    empty: { why: 'empty' },
    dot: { why: 'dot' },
    long: { why: 'long' },
    char: { why: 'char', char: ':' },
    control: { why: 'control', char: '\u0001' },
    taken: { why: 'taken', name: 'Kickoff' }
};

/** The catalog keys a refused note name is worded by. */
function nameRefusalKeys(): string[] {
    return Object.values(NAME_REFUSALS).map((refusal) => nameRefusalMessage(refusal).key);
}

/** The catalog keys one field of the words of `ticker_categories` of oculus's vocab.yml names. */
function tickerWords(field: string): string[] {
    const held = loadConfig(engineDir()).config.ticker_categories as Record<
        string,
        Record<string, unknown>
    >;
    return Object.values(held).flatMap((row) => {
        const key = row[field];
        return typeof key === 'string' ? [key] : [];
    });
}

/** The catalog keys one field of the entries of oculus's `collections:` list names. */
function collectionWords(field: 'label' | 'glyph' | 'about'): string[] {
    return collectionFiles(loadConfig(engineDir()).config.collections).flatMap((entry) => {
        const key = entry[field];
        return key === undefined ? [] : [key];
    });
}

/** The collection views' registration, which reads the label and glyph words of each entry. */
const COLLECTION_REGISTRATION = 'lib/views/boards/collection/registration.ts';

/** The module that reads the label and glyph words of each board of `boards:`. */
const BOARD_VIEWS = 'lib/state/boards/board/presets.ts';

/** The catalog keys one field of the boards of oculus's `boards:` map names. */
function boardWords(field: 'label' | 'glyph'): string[] {
    const boards = loadConfig(engineDir()).config.boards as Record<string, Record<string, unknown>>;
    return Object.values(boards).flatMap((row) => {
        const key = row[field];
        return typeof key === 'string' ? [key] : [];
    });
}

/** The catalog keys one field of the rows of oculus's `focus_clusters` names. */
function clusterWords(field: 'label' | 'glyph'): string[] {
    const rows = loadConfig(engineDir()).config.focus_clusters as Record<string, unknown>[];
    return rows.flatMap((row) => {
        const key = row[field];
        return typeof key === 'string' ? [key] : [];
    });
}

/**
 * The value of a string constant `name` the file at `rel` under src declares, read from its
 * source as the check reads any literal key, or nothing when it declares none.
 */
function literalConstant(rel: string, name: string): string[] {
    const declared = new RegExp(`const ${name} = ('([^'\\\\]*)'|"([^"\\\\]*)");`);
    const match = declared.exec(codeOf(join(SRC, rel)));
    const value = match?.at(2) ?? match?.at(3);
    return value === undefined ? [] : [value];
}

/**
 * The catalog keys written as texts in the declaration `const <name>` or `type <name>` of a file
 * under SRC, up to its first semicolon: each text with a dot in it, so a map's own keys are left
 * out.
 */
function keysDeclared(rel: string, name: string): string[] {
    const declared = new RegExp(`(?:const|type) ${name}\\b[^=]*=([\\s\\S]*?);`);
    const body = declared.exec(codeOf(join(SRC, rel)))?.at(1) ?? '';
    return [...body.matchAll(/'([a-z_]+(?:\.[a-z_]+)+)'/g)].map((one) => one[1]);
}

/** The git status letters a change row is named by: one letter, then the unmerged pairs. */
const SINGLE_LETTERS = ['M', 'A', 'D', 'R', 'C', 'T', '?', 'U'];
const GIT_LETTERS = [...SINGLE_LETTERS, 'UU', 'AA', 'DD', 'AU', 'UA', 'DU', 'UD'];

/** The computed prefixes, with the file that computes each and the catalog keys it covers. */
const COMPUTED_PREFIXES = [
    {
        // A collection view is named by the word its entry's `label:` names, handed to the
        // registry as the registration's label key; a registry an own view draws registers none,
        // so its word is counted here rather than through the registered views.
        file: COLLECTION_REGISTRATION,
        start: 'return { label: entry.label }',
        keys: () => collectionWords('label')
    },
    {
        // It draws the glyph its entry's `glyph:` names, else the word of the literal
        // COLLECTION_GLYPH.
        file: COLLECTION_REGISTRATION,
        start: 'glyph: entry.glyph ?? COLLECTION_GLYPH',
        keys: () => [
            ...collectionWords('glyph'),
            ...literalConstant(COLLECTION_REGISTRATION, 'COLLECTION_GLYPH')
        ]
    },
    {
        // A collection's line in Make Folder a Hub is the word its entry's `about:` names.
        file: 'lib/views/shared/explorer/tree/make/make-words.ts',
        start: 't(row.about)',
        keys: () => collectionWords('about')
    },
    {
        // A command center group's glyph is the word its `ticker_categories` word's `glyph` names.
        file: 'lib/state/boards/ticker.ts',
        start: 'lookup(glyphWord)',
        keys: () => tickerWords('glyph')
    },
    {
        // A line's noun is the word its category's `noun` or `overdue_noun` names.
        file: 'lib/views/boards/focus/CommandCenter.svelte',
        start: 't(key)',
        keys: () => [...tickerWords('noun'), ...tickerWords('overdue_noun')]
    },
    {
        // A group's heading is the word its category's `label` names, else the word of no category.
        file: 'lib/views/boards/focus/CommandCenter.svelte',
        start: 't(one.category.label ??',
        keys: () => [...tickerWords('label'), 'focus.command.kind_other']
    },
    {
        // The palette page reads the words of each row of the palette table by the catalog key the
        // row names.
        file: 'lib/shell/keys/palette-page.ts',
        start: 't(row.word)',
        keys: () => [
            ...Object.values(KEY_ROWS).flatMap((row: { word: string; mode?: string }) =>
                row.mode === undefined ? [row.word] : [row.word, row.mode]
            ),
            ...Object.values(PREFIX_ROWS).map((row) => row.word)
        ]
    },
    {
        // The Keyboard Shortcuts view reads the words of the palette table's keys and of its colon
        // row by the catalog key each row names.
        file: 'lib/views/system/help/keys/rows.ts',
        start: 't(row.word)',
        keys: () => [...Object.values(KEY_ROWS).map((row) => row.word), PREFIX_ROWS.command.word]
    },
    {
        // A project board is named by the word its `label:` names, handed to the registry as the
        // registration's label key.
        file: BOARD_VIEWS,
        start: "boardWord(row, 'label', catalog)",
        keys: () => boardWords('label')
    },
    {
        // It draws the glyph its `glyph:` names, else the word of the literal BOARD_GLYPH.
        file: BOARD_VIEWS,
        start: "boardWord(row, 'glyph', catalog)",
        keys: () => [...boardWords('glyph'), ...literalConstant(BOARD_VIEWS, 'BOARD_GLYPH')]
    },
    {
        // A Focus cluster's heading is the word its row of `focus_clusters` names in `label`.
        file: 'lib/views/boards/focus/lanes/Lanes.svelte',
        start: 't(cluster.label)',
        keys: () => clusterWords('label')
    },
    {
        // Its glyph is the word the row names in `glyph`.
        file: 'lib/views/boards/focus/lanes/Lanes.svelte',
        start: 't(cluster.glyph)',
        keys: () => clusterWords('glyph')
    },
    {
        // The words a new project of each tier gets are keyed by the tier itself, so a tier added
        // to `tiers` of vocab.yml with words in config/text/server.yml is read here without a
        // second list.
        file: 'lib/server/edit/writes/manifest.ts',
        start: 'idea_',
        keys: () =>
            vocabKeys(loadConfig(engineDir()).config.tiers).flatMap((tier) => [
                `server.manifest_write.idea_status_${tier}`,
                `server.manifest_write.idea_next_${tier}`
            ])
    },
    {
        // One description per file of the engine's defaults, catalogs and schemas folders and per
        // options file at the top of config/options/ (text.yml among them), keyed by the file's
        // own name. The machine's own file is named whether or not this checkout holds one, since
        // it is described for every machine and a clone that has not made one still reads the
        // key. The hub's settings file has one of its own.
        file: 'lib/state/system/config/config-files.ts',
        start: 'lookup(descriptionKey(',
        keys: () => {
            const names = [
                ...readdirSync(join(engineDir(), 'config', 'defaults')),
                ...readdirSync(join(engineDir(), 'config', CATALOGS)),
                ...readdirSync(join(engineDir(), 'config', SCHEMAS)),
                ...readdirSync(join(engineDir(), 'config', 'options'))
            ].filter((name) => name.endsWith('.yml'));
            return [...new Set([...names, LOCAL_NAME, HUB_FILE])].map((name) =>
                descriptionKey(name)
            );
        }
    },
    {
        // A refusal an editor of core/files/yaml or edit/entry-edit finds is a key of REFUSALS and
        // the values that fill it; the entry point that holds the catalog words it. The keys are
        // the table's own list, so a refusal added there without its words fails here.
        file: 'lib/server/core/files/yaml/why.ts',
        start: 'words(text, found.key',
        keys: () => Object.values(REFUSALS)
    },
    {
        // A sentence of the website's audit that the build of its three files gives is one of
        // ProblemKey, the type a Problem's key is typed by, so a problem added there without its
        // words fails here.
        file: 'lib/server/content/audit/publications.ts',
        start: '...sentence(problem.key',
        keys: () => keysDeclared('lib/server/content/audit/website/site.ts', 'ProblemKey')
    },
    {
        // A refused press of Write the website is said by the sentence REFUSAL_WORDS gives its
        // word, the store's own table, so a refusal added there without its words fails here.
        file: 'lib/state/sessions/source/website.svelte.ts',
        start: 't(words, ...read.data.names)',
        keys: () => keysDeclared('lib/state/sessions/source/website.svelte.ts', 'REFUSAL_WORDS')
    },
    {
        // A sentence of the Settings rows is a message of the rows module: its catalog key and the
        // values to fill in. The keys are the module's own list, so a message added there without
        // a word fails here.
        file: 'lib/views/system/workbench/settings/said.ts',
        start: 't(message.key',
        keys: () => Object.values(SETTINGS_MESSAGES)
    },
    {
        // One word per kind of write the change log records, keyed by the body kind itself, so a
        // kind added to writes/bodies.ts without a word fails here rather than drawing the wire
        // word.
        file: 'lib/views/system/history/History.svelte',
        start: 't(`history.kind_${word}',
        keys: () => recordedKinds().map((kind) => `history.kind_${kind.replaceAll('-', '_')}`)
    },
    {
        // A language is named by the highlighter's own name for it, so a language registered in
        // data/prose/languages.ts without a name in config/text/statusbar.yml fails here.
        file: 'lib/state/workbench/navigation/status.ts',
        start: 't(`statusbar.language_${known}`',
        keys: () => registered().map((name) => `statusbar.language_${name}`)
    },
    {
        // A change row is named by its path and the word its git status stands for, an unmerged
        // pair by the conflict it is; a letter git adds later reads as `changed`.
        file: 'lib/views/shared/changes/groups/ChangeRow.svelte',
        start: 't(statusWordKey(',
        keys: () => GIT_LETTERS.map((status) => statusWordKey(status))
    },
    {
        // A file of the Deposits view's Changes is named as a change row is, by its path and the
        // word of git's letter: the mirror's own status letters in Staged and Deposit Only, and A,
        // M or D in Code Folder.
        file: 'lib/views/boards/deposits/DepositChange.svelte',
        start: 't(statusWordKey(',
        keys: () => GIT_LETTERS.map((status) => statusWordKey(status))
    },
    {
        // A language server's labels are the catalog keys its entry in data/prose/lsp-servers.ts
        // holds, so an entry added there without its words fails here: its name in the status bar
        // and in the title of its output tab, its Restart and Show Output actions, and the action
        // of each choice it asks for.
        file: 'lib/shell/status/LanguageItems.svelte',
        start: 't(facts.words.name',
        keys: () => LSP_SERVER_LIST.map((server) => server.words.name)
    },
    {
        // The install command a server's not-found tooltip names, for each server that has one.
        file: 'lib/shell/status/LanguageItems.svelte',
        start: 't(facts.words.install',
        keys: () => LSP_SERVER_LIST.flatMap((server) => server.words.install ?? [])
    },
    {
        file: 'lib/views/shared/prose/editor/lsp.ts',
        start: 't(facts.words.name',
        keys: () => LSP_SERVER_LIST.map((server) => server.words.name)
    },
    {
        file: 'lib/views/shared/prose/editor/lsp.ts',
        start: 't(facts.words.restart',
        keys: () => LSP_SERVER_LIST.map((server) => server.words.restart)
    },
    {
        file: 'lib/views/shared/prose/editor/lsp.ts',
        start: 't(facts.words.output',
        keys: () => LSP_SERVER_LIST.map((server) => server.words.output)
    },
    {
        file: 'lib/views/shared/prose/editor/lsp.ts',
        start: 't(facts.words.choice',
        keys: () => LSP_SERVER_LIST.flatMap((server) => Object.values(server.words.choice))
    },
    {
        // The notice that says why an edit a language server asked for was not made is one of the
        // list in data/prose/text-edits.ts.
        file: 'lib/state/system/machine/refactor/notice-words.ts',
        start: 't(`source.${key}`',
        keys: () => LSP_EDIT_NOTICES.map((notice) => `source.${notice}`)
    },
    {
        // A notice that counts the files written is a plural key, its forms read by the count.
        file: 'lib/state/system/machine/refactor/notice-words.ts',
        start: 'plural(`source.${key}`',
        keys: () =>
            Object.keys(LSP_COUNTED_NOTICES).flatMap((notice) =>
                formsOf(`source.${notice}`, Object.keys(catalog))
            )
    },
    {
        // A linter is named by its id, so a linter added to data/model without a name fails here.
        file: 'lib/state/system/machine/lint/lint-words.ts',
        start: 't(`lint.name_${id',
        keys: () => LINT_IDS.map((id) => `lint.name_${id}`)
    },
    {
        // A ChkTeX fix is titled by the warning's number, from the list of the warnings that have
        // one.
        file: 'lib/state/system/machine/lint/lint-words.ts',
        start: 't(`lint.chktex_fix_${number',
        keys: () => CHKTEX_FIXABLE.map((number) => `lint.chktex_fix_${number}`)
    },
    {
        // A linter that was not found is told how to install it, in its own words. ESLint runs from
        // the repository and the writing rules run in the server, so neither has a program to find.
        file: 'lib/shell/status/LanguageItems.svelte',
        start: 't(`statusbar.lint_tip_not_found_${',
        keys: () =>
            LINT_IDS.filter((id) => id !== 'eslint' && id !== 'writing').map(
                (id) => `statusbar.lint_tip_not_found_${id}`
            )
    },
    {
        // The subtitle a catalogue lists an app's explorer views under is a catalog key the
        // registration of those views names.
        file: 'lib/state/workbench/navigation/registry.ts',
        start: 'lookup(registration.headingKey)',
        keys: () => ['apps.heading_explorer']
    },
    {
        // A note's name the rule refuses is worded by the key nameRefusalMessage of
        // data/prose/markdown/note-names.ts gives for the reason, on the page and in the Markdown
        // server's rename alike.
        file: 'lib/state/sources/explorer/notes/note-tree.ts',
        start: 't(message.key',
        keys: () => nameRefusalKeys()
    },
    {
        file: 'lib/server/machine/lsp/adapters/markdown/own/wiki.ts',
        start: 'words(view.catalog, message.key',
        keys: () => nameRefusalKeys()
    },
    {
        // A symbol of the palette's `#` list is worded by its kind, the protocol's own list.
        file: 'lib/shell/keys/rows/SymbolRows.svelte',
        start: 't(`app.palette.symbol_',
        keys: () => SYMBOL_KIND_WORDS().map((name) => `app.palette.symbol_${name}`)
    },
    {
        // The words of the reveal off macOS are read by the key that names Finder's words, in the
        // text the server sends a page from a machine that is no Mac.
        file: 'lib/data/places/platform.ts',
        start: 'text[other]',
        keys: () => {
            // Each key worded by its own name: the words platformText puts in place off macOS
            // are the names of the keys it reads.
            const named = Object.fromEntries(Object.keys(catalog).map((key) => [key, key]));
            return Object.entries(platformText(named, 'linux')).flatMap(([key, words]) =>
                key === words ? [] : [words]
            );
        }
    }
] as const;

/** Registration metadata is a configured catalog-key value rather than a computed prefix. */
const REGISTRATION_LOOKUPS = [
    { file: 'lib/state/workbench/navigation/registry.ts', start: 'lookup(registration.label)' },
    { file: 'lib/state/workbench/navigation/registry.ts', start: 'lookup(registration.glyph)' },
    { file: 'lib/state/workbench/navigation/registry.ts', start: 'lookup(means)' }
] as const;

/** Every catalog read under `root`, with its key when the argument is a literal. */
function calls(root: string): Call[] {
    const found: Call[] = [];
    for (const file of sources(root)) {
        const source = codeOf(file);
        for (const match of source.matchAll(CALL)) {
            const at = match.index + match[0].length;
            if (/function\s+$/.test(source.slice(0, match.index))) continue;
            const literal = LITERAL.exec(source.slice(at, at + 200));
            found.push({
                file: file.slice(root.length + 1),
                reader: match[1],
                key: literal ? (literal.at(1) ?? literal.at(2) ?? null) : null,
                text: source.slice(match.index, at + 80).split('\n')[0]
            });
        }
        const relativePath = file.slice(root.length + 1);
        for (const match of relativePath.startsWith(WORDS_DIR) ? source.matchAll(WORDS) : []) {
            const at = match.index + match[0].length;
            if (/function\s+$/.test(source.slice(0, match.index))) continue;
            const key = afterFirstArgument(source, at);
            const literal = key === null ? null : LITERAL.exec(key);
            found.push({
                file: relativePath,
                reader: match[1],
                key: literal ? (literal.at(1) ?? literal.at(2) ?? null) : null,
                text: source.slice(match.index, at + 80).split('\n')[0]
            });
        }
        for (const match of source.matchAll(INDEX)) {
            found.push({
                file: file.slice(root.length + 1),
                reader: 'index',
                key: match.at(2) ?? match.at(4) ?? null,
                text: match[0]
            });
        }
    }
    return found;
}

/** Every `findings.` string literal under `root`, comments left out, with the file it is in. */
function findingLiterals(root: string): { file: string; key: string }[] {
    const found: { file: string; key: string }[] = [];
    for (const file of sources(root)) {
        const source = codeOf(file);
        for (const match of source.matchAll(FINDING_LITERAL)) {
            found.push({ file: file.slice(root.length + 1), key: match[2] });
        }
    }
    return found;
}

const config = loadConfig(engineDir()).config;
const catalog = textCatalog(config);
const found = calls(SRC);
const findingKeys = findingLiterals(SRC);

/** Every key of config/text/findings.yml, read from that file alone rather than the merged map. */
const SENTENCE_KEYS = Object.keys(
    textCatalog(
        parse(readFileSync(join(engineDir(), 'config', 'text', 'findings.yml'), 'utf8')) as Record<
            string,
            unknown
        >
    )
);

function documented(call: Call): boolean {
    return COMPUTED_PREFIXES.some(
        (entry) => entry.file === call.file && call.text.startsWith(entry.start)
    );
}

function registrationLookup(call: Call): boolean {
    return REGISTRATION_LOOKUPS.some(
        (entry) => entry.file === call.file && call.text.startsWith(entry.start)
    );
}

/** Dynamic readers not covered by the two computed prefixes or registration metadata. */
function unapproved(readers: Call[]): Call[] {
    return readers.filter(
        (call) => call.key === null && !documented(call) && !registrationLookup(call)
    );
}

describe('text keys', () => {
    it('finds catalog reads in the source', () => {
        expect(found.length).toBeGreaterThan(0);
    });

    it('uses literals except at the documented computed prefixes', () => {
        const computed = unapproved(found);
        expect(computed.map((call) => `${call.file}: ${call.text}`)).toEqual([]);
    });

    it('finds the place each documented prefix names in its file', () => {
        const absent = COMPUTED_PREFIXES.filter(
            (entry) => !codeOf(join(SRC, entry.file)).includes(entry.start)
        ).map((entry) => `${entry.file}: ${entry.start}`);
        expect(absent).toEqual([]);
    });

    it('names a catalog key in every literal read', () => {
        const missing = found
            .filter((call) => !namesKey(call, catalog))
            .map((call) => `${call.file}: ${call.key}`);
        expect(missing).toEqual([]);
    });

    it('has a word for every kind the change log records', () => {
        const missing = recordedKinds()
            .map((kind) => `history.kind_${kind.replaceAll('-', '_')}`)
            .filter((key) => !(key in catalog));
        expect(missing).toEqual([]);
    });

    it('has a reader for every catalog key', () => {
        const keys = Object.keys(catalog);
        const allowed = new Set<string>();
        for (const registration of views()) {
            allowed.add(registration.label);
            allowed.add(registration.glyph);
            if (registration.badgeMark !== undefined) allowed.add(registration.badgeMark);
        }
        for (const entry of COMPUTED_PREFIXES) {
            for (const key of entry.keys()) allowed.add(key);
        }
        for (const literal of findingKeys) {
            allowed.add(literal.key);
            for (const form of formsOf(literal.key, keys)) allowed.add(form);
        }
        expect(orphansOf(found, keys, allowed)).toEqual([]);
    });

    it('reaches every form of a plural key read only by a count, and reports a plural key read by nothing', () => {
        const keys = ['app.cites.one', 'app.cites.other', 'app.lone.one', 'app.lone.other'];
        const counted = "plural('app.cites', n, n);";
        const reads: Call[] = [
            { file: 'Counted.ts', reader: 'plural', key: 'app.cites', text: counted }
        ];
        expect(orphansOf(reads, keys, new Set())).toEqual(['app.lone.one', 'app.lone.other']);
        const text = "t('app.cites');";
        const plain: Call = { file: 'Plain.ts', reader: 't', key: 'app.cites', text };
        const held = Object.fromEntries(keys.map((key) => [key, key]));
        expect([namesKey(reads[0], held), namesKey(plain, held)]).toEqual([true, false]);
    });

    it('holds every findings. literal of the source to config/text/findings.yml, both ways', () => {
        expect(findingKeys.length).toBeGreaterThan(0);
        const bases = SENTENCE_KEYS.map((key) => sentenceBase(key, SENTENCE_KEYS));
        expect(
            findingKeys
                .filter((literal) => !bases.includes(literal.key))
                .map((literal) => `${literal.file}: ${literal.key}`)
        ).toEqual([]);
        const named = new Set(findingKeys.map((literal) => literal.key));
        expect(bases.filter((key) => !named.has(key))).toEqual([]);
        expect(SENTENCE_KEYS.filter((key) => !key.startsWith('findings.'))).toEqual([]);
    });

    it('reads every findingText key as a whole literal, except where a documented rule computes it', () => {
        const documented = (call: { file: string; key: string }): boolean =>
            COMPUTED_FINDING_KEYS.some(
                (entry) => entry.file === call.file && entry.key === call.key
            );
        expect(
            computedFindingKeys(SRC)
                .filter((call) => !documented(call))
                .map((call) => `${call.file}: ${call.key}`)
        ).toEqual([]);
    });

    it('reads a findings. literal whatever holds the catalog, and none written in a comment', () => {
        const dir = scratchDir('oculus-finding-keys-');
        const file = join(dir, 'Rules.ts');
        expect(resolve(file).startsWith(resolve(dir) + sep)).toBe(true);
        writeFileSync(
            file,
            [
                "const a = findingText(rules.text, 'findings.validate.nope');",
                'const b = findingText(CATALOG, "findings.config.nope", 3);',
                '// findingText(catalog, `findings.file.commented`)',
                "const c = t('views.findings');",
                ''
            ].join('\n')
        );
        expect(findingLiterals(dir)).toEqual([
            { file: 'Rules.ts', key: 'findings.validate.nope' },
            { file: 'Rules.ts', key: 'findings.config.nope' }
        ]);
    });

    it('catches a computed key and a literal key, and reads past neither', () => {
        const dir = scratchDir('oculus-keys-');
        const write = (name: string, body: string) => {
            const full = join(dir, name);
            expect(resolve(full).startsWith(resolve(dir) + sep)).toBe(true);
            mkdirSync(dirname(full), { recursive: true });
            writeFileSync(full, body);
        };
        write(
            'Good.svelte',
            '<script>\nconst a = t(\'app.title\');\nconst b = lookup("views.status");\n</script>'
        );
        write(
            'Computed.ts',
            'const key = "app.title";\nconst c = t(key);\nconst d = lookup(key);\n'
        );
        write('Prose.ts', '// a comment about t(whatever) is not a call\nconst d = 1;\n');
        write('Counted.ts', "const p = plural('app.cites', 2, 2);\n");
        write('Define.ts', 'export function t(key: string): string {\n    return key;\n}\n');
        // The server reads the flat catalog by subscript or through the guarded record reader, and
        // the gate counts both as one read of the key each names.
        write(
            'Server.ts',
            "const e = textCatalog(config)['app.nav.host'];\n" +
                "const f = byKey(textCatalog(config), 'app.search');\n"
        );
        // Under lib/server every `words` call is read whatever its first argument is spelled, a
        // call with no key argument reads no key, and the declaration is left out by the `function`
        // rule. A `words` outside lib/server is another module's helper and is not read at all.
        write(
            'lib/server/pty/Words.ts',
            "const g = words(catalog, 'server.chat.chat_name', 1);\n" +
                "const n = pluralWords(catalog, 'server.git.timed_out', 2, 'git', 2);\n" +
                "const h = words(textCatalog(config), 'server.chat.' + name);\n" +
                "const i = words(texts, 'server.latex.name', step);\n" +
                'const k = words(catalog);\n' +
                'export function words(\n    catalog: Record<string, string>,\n    key: string\n) {}\n'
        );
        write('lib/server/mail/Words.ts', "const m = words(catalog, 'server.chat.' + kind);\n");
        write(
            'lib/state/Words.ts',
            "const j = words('kicker', 'kicker');\nconst l = words(catalog, 'app.title');\n"
        );
        expect(calls(dir)).toEqual([
            { file: 'Computed.ts', reader: 't', key: null, text: 't(key);' },
            { file: 'Computed.ts', reader: 'lookup', key: null, text: 'lookup(key);' },
            {
                file: 'Counted.ts',
                reader: 'plural',
                key: 'app.cites',
                text: "plural('app.cites', 2, 2);"
            },
            { file: 'Good.svelte', reader: 't', key: 'app.title', text: "t('app.title');" },
            {
                file: 'Good.svelte',
                reader: 'lookup',
                key: 'views.status',
                text: 'lookup("views.status");'
            },
            {
                file: 'Server.ts',
                reader: 'index',
                key: 'app.nav.host',
                text: "textCatalog(config)['app.nav.host']"
            },
            {
                file: 'Server.ts',
                reader: 'index',
                key: 'app.search',
                text: "byKey(textCatalog(config), 'app.search')"
            },
            {
                file: 'lib/server/mail/Words.ts',
                reader: 'words',
                key: null,
                text: "words(catalog, 'server.chat.' + kind);"
            },
            {
                file: 'lib/server/pty/Words.ts',
                reader: 'words',
                key: 'server.chat.chat_name',
                text: "words(catalog, 'server.chat.chat_name', 1);"
            },
            {
                file: 'lib/server/pty/Words.ts',
                reader: 'pluralWords',
                key: 'server.git.timed_out',
                text: "pluralWords(catalog, 'server.git.timed_out', 2, 'git', 2);"
            },
            {
                file: 'lib/server/pty/Words.ts',
                reader: 'words',
                key: null,
                text: "words(textCatalog(config), 'server.chat.' + name);"
            },
            {
                file: 'lib/server/pty/Words.ts',
                reader: 'words',
                key: 'server.latex.name',
                text: "words(texts, 'server.latex.name', step);"
            },
            {
                file: 'lib/server/pty/Words.ts',
                reader: 'words',
                key: null,
                text: 'words(catalog);'
            }
        ]);
        expect(unapproved(calls(dir)).map((call) => call.text)).toEqual([
            't(key);',
            'lookup(key);',
            "words(catalog, 'server.chat.' + kind);",
            "words(textCatalog(config), 'server.chat.' + name);",
            'words(catalog);'
        ]);
    });
});
