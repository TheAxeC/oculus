// Layer 2, client state. The settings of files and of the source editor that the page reads out of
// the `config` payload: the options catalog every setting is read by, the paint limit, the editor's
// options, the map from a file name to its language, a repository's settings file read by the
// catalog's rule, and the extensions a file is handed to its program by. The joins of
// state/client/selectors.svelte.ts hand them on under the same names.
//
// A file open reads these in several places at once (the tab, its editor, the status bar's tab
// facts, the save rules, the file bar and the tab's menu), and a read of the catalog walks every
// option entry of every file of the merged config. So the catalog is read once per `config`
// payload, kept in the entities store's read memo with the payload object it was read out of
// (state/shared/stores/read-memo.ts), and handed to each reader of data/sources/config as a
// parameter, since a module of the data layer holds no state; the paint limit is kept the same
// way. The editor's options and the language map are each a $derived made once per store, so they
// are read again only when the config or the apps channel moves. A payload is replaced whole by
// each message and never changed in place, so an answer kept with one is the answer for it.
//
// Before the config channel's first message there is no payload: the catalog is empty, so the
// paint limit and the editor's options are null and the program apps and a repository's settings
// set nothing, which is what the readers answer for a configuration that holds no catalog.

import { catalogOf, type Catalog } from '../../../data/sources/config/catalog/options.ts';
import type { EditorOptions } from '../../../data/helpers/editor/editor.ts';
import {
    editorOptions,
    parseRepoSettings,
    type RepoSettings
} from '../../../data/sources/config/editor-options.ts';
import { paintLimit, programApps } from '../../../data/sources/config/settings/files.ts';
import { appDefaults } from '../../../data/helpers/files/apps/tools/editor-defaults.ts';
import { joinedFor } from '../../../data/helpers/files/apps/tools/languages.ts';
import { languageMap, type LanguageMap } from '../../../data/helpers/files/languages.ts';
import type { ProgramApps } from '../../../data/helpers/files/opens-in-program.ts';
import type { EntitiesStore } from '../../shared/stores/shapes.ts';

/** The name the catalog of a `config` payload is kept under in the read memo. */
const CATALOG_READ = 'options catalog';

/** The name the paint limit of a `config` payload is kept under in the read memo. */
const PAINT_LIMIT_READ = 'paint limit';

/**
 * The settings of files and of the source editor. The options catalog, the paint limit, the
 * editor's options and the language map are each read once per message they depend on; the program
 * apps and a repository's settings are read on each call, over the kept catalog.
 */
export type FileSettings = {
    /** The options catalog of the `config` payload, empty before its first message. */
    catalog: () => Catalog;
    paintLimit: () => number | null;
    editorOptions: () => EditorOptions | null;
    repoSettings: (text: string) => RepoSettings;
    programApps: () => ProgramApps;
    languages: () => LanguageMap;
};

export function createFileSettings(entities: EntitiesStore): FileSettings {
    /** The merged config the `config` channel delivered, an empty map before its first message. */
    function configMap(): Record<string, unknown> {
        return entities.config()?.config ?? {};
    }

    function catalog(): Catalog {
        const payload = entities.config();
        if (payload === null) return {};
        return entities.reads.held(payload, CATALOG_READ, () => catalogOf(payload.config));
    }

    /**
     * The size in bytes above which the source editor opens a file as plaintext, without colour,
     * `editor.paint_limit_kb` of config/defaults/behavior.yml, and null until the config channel
     * has spoken.
     */
    function paintLimitNow(): number | null {
        const payload = entities.config();
        if (payload === null) return null;
        return entities.reads.held(payload, PAINT_LIMIT_READ, () =>
            paintLimit(payload.config, [], catalog())
        );
    }

    /**
     * The editor's options out of the merged config (`editor:` of config/defaults/behavior.yml),
     * each missing or bad value the catalog's default, and null until the config channel has
     * spoken.
     */
    const editorOptionsNow = $derived.by((): EditorOptions | null => {
        const options = editorOptions(configMap(), catalog());
        return options === null
            ? null
            : { ...options, defaults: appDefaults(entities.apps()?.rows ?? []) };
    });

    /**
     * Each extension a file may carry to be offered to its program, with the application it opens
     * in: `open.program_ext` of config/defaults/behavior.yml, and nothing until the config channel
     * has spoken.
     */
    function programAppsOf(): ProgramApps {
        return programApps(configMap(), catalog());
    }

    /** A repository's settings file read by the rule of the merged config's catalog. */
    function repoSettingsOf(text: string): RepoSettings {
        return parseRepoSettings(text, configMap(), catalog());
    }

    /**
     * The map from a file name to its language, `languages` of config/defaults/sources.yml, and an
     * empty map until the config channel has spoken, joined with the file rules of the languages
     * the acting apps declare (`joinedFor`), so a tab and the server read one map. It is parsed
     * once per config message and per apps message.
     */
    const languageMapNow = $derived(
        joinedFor(languageMap(configMap()), entities.apps()?.rows ?? [])
    );

    return {
        catalog,
        paintLimit: paintLimitNow,
        editorOptions: () => editorOptionsNow,
        repoSettings: repoSettingsOf,
        programApps: programAppsOf,
        languages: () => languageMapNow
    };
}
