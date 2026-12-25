// Layer 2, server. Where a Settings write of one option lands, and what it reads there.
//
// Oculus's own files under config/ are never written. A key of the hub list (data/shapes/
// hub-keys.ts) is written in a hub's settings file, `<hub>/.oculus/config.yml`, at the key itself:
// the hub the write names for a key each hub's own file is read for (`OWN_HUB_KEYS`), the
// primary when it names none (`layersOf`, `otherHubLayers`); any other option is written in the
// `settings:` map of the open workspace file, at `settings.<key>`. With no hub to write a key of
// the hub list has no place, and with no workspace file open (the unsaved workspace) no other
// option has one: the write is refused with the sentence that says which (`placeRefusal`). The
// file at a place may not hold the key yet, and the primary's settings file may not be there at
// all; the write then adds the key (config-checks.ts). A hub is a folder whose project.yml is a
// record of the hubs collection (data/sources/records/hub-list.ts), named by its key; one with no
// settings file reads Oculus's defaults, and its first Settings write makes the file.
//
// The machine's own file, a hub's `.oculus/local.yml`, takes one key from a Settings write: the
// user's key `self`, in the primary hub's file (`isUserKey`), which may not be there yet either.
// With no primary it has no place. Every other key of the file is the machine's own and has none.
//
// The merged configuration a write starts from is read over both layers (`loadLayers`): Oculus's
// files, the hub's settings file and the workspace file's `settings:`, as the server reads them.

import { readFileSync, rmSync, rmdirSync } from 'node:fs';
import { basename, join } from 'node:path';
import { parseDocument, isMap as isYamlMap, isScalar } from 'yaml';
import { HUB_FILE, USER_KEY, ofHub } from '../../../../data/helpers/hub-names.ts';
import { hubFileOf, readPerHub } from '../../../../data/shapes/hub-keys.ts';
import { LOCAL_NAME, loadConfig, textCatalog } from '../../../../data/sources/config.ts';
import { localFile } from '../../../../data/sources/config/local.ts';
import { isHubFolder } from '../../../../data/sources/records/hub-list.ts';
import type { ReplacedFile } from '../../../../data/sources/config.ts';
import {
    catalogOf,
    type Catalog,
    type CatalogEntry
} from '../../../../data/sources/config/catalog/options.ts';
import { SETTINGS_KEY } from '../../../../data/sources/config/merge/workspace-layer.ts';
import { words } from '../../../core/words.ts';
import { isMachineFile } from '../../../files/workspace/machine-file.ts';
import type { OpenWorkspace } from '../../../files/workspace/open.ts';
import { workspaceFoldersOf } from '../../../files/roots.ts';
import type { Refusal } from '../../../core/files/yaml/yaml-edit.ts';
import type { ChangeRecord } from '../../../core/changes.ts';
import type { WriteTarget } from '../../writes.ts';
import type { SourceInputs } from './config-sources.ts';

/**
 * The layers a write may land in: the folder of the hub it writes (the primary's, none without a
 * primary, or the hub the write names), and the open workspace file, none for the unsaved
 * workspace. `folders` are the workspace's folders, by name and absolute directory, which the
 * checks of a write read the places of the values in. `others` are the merged settings of every
 * other hub of the workspace, whose words the checks take a board's words from.
 */
export type ConfigLayers = {
    hub?: string;
    workspace?: string;
    folders?: readonly { key: string; dir: string }[];
    others?: readonly Readonly<Record<string, unknown>>[];
};

/**
 * Where a write of one option lands: the hub's settings file, the workspace file or the primary
 * hub's `local.yml`, its path, and the dotted key path in it (`code_theme` in the hub's file,
 * `settings.code_theme` in the workspace file, `self` in `local.yml`).
 */
export type Place = { layer: 'hub' | 'workspace' | 'local'; path: string; at: string };

/** Whether an option is the user's key `self` of `local.yml`, the one key of it a write sets. */
export function isUserKey(file: string, key: string): boolean {
    return file === LOCAL_NAME && key === USER_KEY;
}

/** What a config write answers with: what it changed, or the one refusal and its reason. */
export type ConfigKeyOutcome = {
    changed: string[];
    refused: Refusal[];
    records?: ChangeRecord[];
};

/** The value a file holds at one option now, and whether the option is still there. */
export type OptionNow = { found: boolean; value: unknown };

/** The hubs of a write target as the layers read them: the primary's settings and each other's. */
type HubsOf = Partial<Pick<WriteTarget, 'config' | 'hubs'>>;

/** The merged settings of every hub of a write target but the one at the key `name`. */
function settingsBeside(into: HubsOf, name: string): Record<string, unknown>[] {
    const others = (into.hubs ?? []).filter((one) => one.key !== name);
    const primary = into.config === undefined ? [] : [into.config.merged];
    return [...primary, ...others.map((one) => one.config.merged)];
}

/** The layers of a write target: its primary hub and its open workspace file. */
export function layersOf(
    into: { hub: string | null; workspace?: OpenWorkspace } & Pick<HubsOf, 'hubs'>
): ConfigLayers {
    const file = into.workspace?.file ?? null;
    return {
        ...(into.hub === null ? {} : { hub: into.hub }),
        ...(file === null ? {} : { workspace: file }),
        ...(into.workspace === undefined ? {} : { folders: workspaceFoldersOf(into.workspace) }),
        others: (into.hubs ?? []).map((one) => one.config.merged)
    };
}

/**
 * The merged configuration over the layers, as the server reads it: Oculus's files, the hub's
 * settings file and the workspace file's `settings:`. `instead` reads one file of Oculus's folder
 * or the hub's settings file from a given text, and `workspaceText` the workspace file.
 */
export function loadLayers(
    engine: string,
    layers: ConfigLayers,
    replaced: { instead?: ReplacedFile; workspaceText?: string } = {}
): ReturnType<typeof loadConfig> {
    const { workspace } = layers;
    return loadConfig(engine, {
        ...(layers.hub === undefined ? {} : { hub: layers.hub }),
        ...(workspace === undefined
            ? {}
            : {
                  workspace:
                      replaced.workspaceText === undefined
                          ? { file: workspace }
                          : { file: workspace, text: replaced.workspaceText }
              }),
        ...(replaced.instead === undefined ? {} : { instead: replaced.instead })
    });
}

/** The answer of a write refused for one reason, naming the file and key it was asked of. */
export function refusing(file: string, key: string): (reason: string) => ConfigKeyOutcome {
    return (reason) => ({ changed: [], refused: [{ field: `${file}:${key}`, reason }] });
}

/**
 * What a write of one option starts from: the config loaded over the layers, its text catalog, and
 * the refusal that names the file and key.
 */
export function opening(
    engine: string,
    file: string,
    key: string,
    layers: ConfigLayers
): {
    before: ReturnType<typeof loadConfig>;
    text: ReturnType<typeof textCatalog>;
    refuse: (reason: string) => ConfigKeyOutcome;
} {
    const before = loadLayers(engine, layers);
    return { before, text: textCatalog(before.config), refuse: refusing(file, key) };
}

/**
 * The place a write of one option of `file` lands in: the `local.yml` of the hub of the layers for
 * the user's key, the hub's settings file for a key of the hub list of `file`, the workspace
 * file's `settings:` for any other, and null when that layer is not there.
 */
export function placeOf(layers: ConfigLayers, file: string, key: string): Place | null {
    if (isUserKey(file, key)) {
        return layers.hub === undefined
            ? null
            : { layer: 'local', path: localFile(layers.hub), at: key };
    }
    if (hubFileOf(key) === file) {
        return layers.hub === undefined
            ? null
            : { layer: 'hub', path: join(layers.hub, HUB_FILE), at: key };
    }
    return layers.workspace === undefined
        ? null
        : { layer: 'workspace', path: layers.workspace, at: `${SETTINGS_KEY}.${key}` };
}

/**
 * How many leading segments of a place's key path an added key keeps as block maps: the workspace
 * file's `settings:` holds one option a line, the hub's settings file adds a key as Oculus's files
 * hold one.
 */
export function blockLevels(place: Place): number {
    return place.layer === 'workspace' ? 1 : 0;
}

/** The sentence a write with no place is refused with: no primary hub, or no workspace file. */
export function placeRefusal(text: Record<string, string>, file: string, key: string): string {
    return hubFileOf(key) === file || isUserKey(file, key)
        ? words(text, 'server.workspace.no_primary')
        : words(text, 'server.config_key.no_workspace');
}

/** The text of a file, or null when it is not there; any other failure of the read throws. */
export function heldText(path: string): string | null {
    try {
        return readFileSync(path, 'utf8');
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
        throw error;
    }
}

/**
 * The text of the file at a place. The settings file of a hub that is not there answers null, since
 * a hub without it is a hub that sets nothing, and so does a `local.yml` that is not there, which
 * sets no key of the machine; a workspace file that is not there throws, as it is the file the
 * workspace was opened from.
 */
export function placeText(place: Place): string | null {
    return place.layer === 'workspace' ? readFileSync(place.path, 'utf8') : heldText(place.path);
}

/**
 * Whether the file at a place is one of the machine's `local.yml` files (a hub's
 * `.oculus/local.yml`), by its device and inode: a link from a settings file to one of them leads
 * to it, and no write of a settings file or the workspace file lands there. The Settings write of
 * the file is `writeSelf`'s (config-key.ts), of the user's key in the primary's alone, and the
 * `lsp-edit` operation (files/fs/lsp-edit.ts) writes one only when the machine's reader reads it.
 */
export function isMachinePlace(place: Place, hubs: readonly string[]): boolean {
    return isMachineFile(
        place.path,
        hubs.map((dir) => ({ dir, hubs: [''] }))
    );
}

/** Whether a hub key the write names is no key: empty, `.`, `..`, or holding a slash. */
function pathLike(name: string): boolean {
    return name === '' || name === '.' || name === '..' || /[\\/]/.test(name);
}

/**
 * The layers of the hub other than the primary of key `name`: its folder and the open workspace
 * file, while the workspace holds a hub of that key and its folder still holds its hubs record,
 * whether or not its `.oculus/config.yml` is there yet. Null for an empty key, a key that holds
 * path characters, and a key no other hub of the workspace has.
 */
function otherHubLayers(
    into: { workspace?: OpenWorkspace } & HubsOf,
    name: string
): ConfigLayers | null {
    if (pathLike(name)) return null;
    const found = (into.hubs ?? []).find((one) => one.key === name);
    if (found === undefined || !isHubFolder(found.hub)) return null;
    const file = into.workspace?.file ?? null;
    return {
        hub: found.hub,
        ...(file === null ? {} : { workspace: file }),
        ...(into.workspace === undefined ? {} : { folders: workspaceFoldersOf(into.workspace) }),
        others: settingsBeside(into, name)
    };
}

/**
 * The layers of every hub of the workspace a Settings record may name the file of: the target's
 * own first, then each other hub's (`otherHubLayers`), so an undo finds the hub whose file the
 * record names among the hubs the workspace holds now.
 */
export function everyHubLayers(
    into: { hub: string | null; workspace?: OpenWorkspace } & HubsOf
): { layers: ConfigLayers; own: boolean }[] {
    const others = (into.hubs ?? []).flatMap((one) => {
        const layers = otherHubLayers(into, one.key);
        return layers === null ? [] : [{ layers, own: false }];
    });
    return [{ layers: layersOf(into), own: true }, ...others];
}

/**
 * The folders of every hub of the workspace, whose `.oculus/local.yml` no settings-file or
 * workspace-file write reaches.
 */
export function machineHubs(into: {
    hub: string | null;
    hubs?: readonly { hub: string }[];
}): string[] {
    return [...(into.hub === null ? [] : [into.hub]), ...(into.hubs ?? []).map((one) => one.hub)];
}

/** What the target holds that the lists of a choice, a multi or a suggestion are built from. */
function sourcesOf(into: WriteTarget): SourceInputs {
    return {
        hub: into.hub,
        primary: into.primary,
        projects: into.projects,
        entities: into.entities,
        folders: into.config.workspaceFolders,
        others: (into.hubs ?? []).map((one) => one.config.merged)
    };
}

/** Where a Settings write of one option lands: the layers, and the lists it is checked by. */
export type Landing = { layers: ConfigLayers; inputs: SourceInputs };

/**
 * Where a Settings write of the option `key` of `file` that names the hub `root` lands, or the
 * refusal that writes nothing: the target's own layers for no root and for the primary's name,
 * else the layers of the hub named, its folder and its records standing for the primary's in the
 * lists, for a key of the hub list each hub's own file is read for.
 */
export function landing(
    into: WriteTarget,
    file: string,
    key: string,
    root: string | undefined
): Landing | ConfigKeyOutcome {
    if (root === undefined || (into.primary !== null && root === into.primary)) {
        return { layers: layersOf(into), inputs: sourcesOf(into) };
    }
    const text = into.config.text;
    const refuse = refusing(file, key);
    const layers = otherHubLayers(into, root);
    if (layers === null) return refuse(words(text, 'server.workspace.no_hub_named', root));
    if (!readPerHub(file, key)) {
        return refuse(words(text, 'server.workspace.primary_only', key, root));
    }
    return {
        layers,
        inputs: {
            ...sourcesOf(into),
            hub: layers.hub ?? null,
            primary: root,
            projects: () => ofHub(into.projects(), root)
        }
    };
}

/** Remove a file a write created, and the folders it created above it, innermost first. */
export function removeMade(path: string, made: readonly string[]): void {
    rmSync(path, { force: true });
    for (const folder of made.filter((one) => one !== path).reverse()) {
        try {
            rmdirSync(folder);
        } catch {
            break;
        }
    }
}

/** Whether a text, read as a map, holds nothing at the dotted key path. */
export function absentIn(source: string, key: string): boolean {
    const doc = parseDocument(source);
    if (doc.errors.length > 0) return false;
    let node: unknown = doc.contents;
    for (const segment of key.split('.')) {
        if (node === null) return true;
        if (!isYamlMap(node)) return false;
        const pair = node.items.find((item) => isScalar(item.key) && item.key.value === segment);
        if (pair === undefined) return true;
        node = pair.value;
    }
    return false;
}

/**
 * The catalog's entry for one option of one tracked file, or null. The file is compared as the
 * whole string against the catalog's own keys, which name a defaults file (`appearance.yml`) or a
 * file of a subfolder of the options folder (`catalogs/vocab.yml`), and the key looked up as an own
 * key, so any other path and a reserved name are none of them an option. Of the machine's own
 * file, the user's key alone is.
 */
export function optionOf(catalog: Catalog, file: string, key: string): CatalogEntry | null {
    if (isUserKey(file, key)) {
        const entries = Object.hasOwn(catalog, LOCAL_NAME) ? catalog[LOCAL_NAME] : {};
        return Object.hasOwn(entries, key) ? entries[key] : null;
    }
    if (file === LOCAL_NAME || basename(file) === LOCAL_NAME) return null;
    if (!Object.hasOwn(catalog, file)) return null;
    const entries = catalog[file];
    return Object.hasOwn(entries, key) ? entries[key] : null;
}

/**
 * What an undo reads of one option: the text of the file at its place through `read`, given the
 * dotted path there, which answers null for an option the text does not hold in the shape wanted.
 * An option the catalog does not track, a layer that is not there, a file that is gone and text
 * that `read` throws on all answer not found; a file that is there and cannot be read throws. A key
 * the file does not hold, or a hub's settings file that is not there, is a found option with no
 * value (`null`), since the file holds nothing there for a write to have changed.
 */
export function optionNow(
    engine: string,
    layers: ConfigLayers,
    file: string,
    key: string,
    read: (text: string, at: string) => OptionNow | null
): OptionNow {
    const none = { found: false, value: null };
    const place = placeOf(layers, file, key);
    if (place === null) return none;
    let text: string;
    try {
        if (optionOf(catalogOf(loadConfig(engine).config), file, key) === null) return none;
        text = placeText(place) ?? '';
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'EACCES') throw error;
        return none;
    }
    try {
        const held = read(text, place.at);
        if (held !== null) return held;
        return absentIn(text, place.at) ? { found: true, value: null } : none;
    } catch {
        return none;
    }
}
