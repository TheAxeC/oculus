// Layer 2, server. The files and folders oculus keeps one of for a workspace (the reader's own
// bookmarks, the schedules and the machine's apps), named by the keys `bookmarks`, `schedules` and
// `apps_dir` of the merged config: the primary hub's `.oculus/config.yml` when it sets them, else
// oculus's defaults (config/defaults/sources.yml), which put them in the primary hub's `.oculus/`
// folder. A value is a place (data/helpers/keys/setting-place.ts): a hub writes a workspace folder
// and a path inside it, and oculus's defaults a path in the primary hub's folder. A workspace with
// no primary has no place for a default, and the sections that read them are empty and the
// actions that would write them say why.

import type { WorkspaceLayer } from '../../../data/sources/config.ts';
import type { LanguageSource } from '../../../data/sources/config/merge/language.ts';
import { placeDir, placeForm } from '../../../data/helpers/keys/setting-place.ts';
import { expandHome } from './folders.ts';

/**
 * The per-oculus paths of a workspace; each is null when its key names a path relative to a
 * primary hub the workspace does not have, or holds no path at all.
 */
export type PerOculus = {
    bookmarks: string | null;
    schedules: string | null;
    appsDir: string | null;
};

/** The key of the merged config that names each per-oculus path. */
const PER_OCULUS_KEYS: Record<keyof PerOculus, string> = {
    bookmarks: 'bookmarks',
    schedules: 'schedules',
    appsDir: 'apps_dir'
};

/** Where a workspace's places lie: the primary hub's folder and the folders by name. */
export type PlacesOf = {
    primaryDir: string | null;
    roots: readonly { key: string; dir: string }[];
};

/**
 * The path a key's value names: under the workspace folder its `root` names, or for a place with
 * no root, oculus's default, under the primary hub's folder; null for no place, a root naming no
 * folder of the workspace, a path that leaves its folder, and a default with no primary hub.
 */
function placeOf(value: unknown, open: PlacesOf): string | null {
    const place = placeForm(value);
    if (place === null || place.path.trim() === '') return null;
    if (place.root === undefined && open.primaryDir === null) return null;
    const folders = open.roots.map((root) => ({ key: root.key, dir: expandHome(root.dir) }));
    return placeDir(place, open.primaryDir ?? '', folders);
}

/** The per-oculus paths of a workspace, read from the merged config read with its primary hub. */
export function perOculus(open: PlacesOf, config: Readonly<Record<string, unknown>>): PerOculus {
    return {
        bookmarks: placeOf(config[PER_OCULUS_KEYS.bookmarks], open),
        schedules: placeOf(config[PER_OCULUS_KEYS.schedules], open),
        appsDir: placeOf(config[PER_OCULUS_KEYS.appsDir], open)
    };
}

/**
 * The option of the config reader that names the primary hub's settings file, none with no primary.
 */
function hubOption(primaryDir: string | null): { hub?: string } {
    return primaryDir === null ? {} : { hub: primaryDir };
}

/**
 * The options of the config reader for the open workspace: the primary hub's settings file, the
 * workspace file whose `settings:` is laid over both, none for the unsaved workspace, and the
 * source of the display language its `locale` names, none for oculus's own words alone.
 */
export function configOptions(
    open: { primaryDir: string | null; file: string | null },
    language?: LanguageSource
): {
    hub?: string;
    workspace?: WorkspaceLayer;
    language?: LanguageSource;
} {
    return {
        ...hubOption(open.primaryDir),
        ...(open.file === null ? {} : { workspace: { file: open.file } }),
        ...(language === undefined ? {} : { language })
    };
}
