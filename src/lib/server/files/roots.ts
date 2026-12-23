// Layer 2, server. The folds from the open workspace (server/files/workspace) to the lists the
// readers of the hubs and of the project folders need.
//
// Three callers need the same lists and none of them may hold its own copy: the portfolio build
// reads the project folders of the workspace as projects of the primary hub, a write reads the
// primary's settings and the settings of every other hub, and the git watch opens each folder. The
// roots the file route, the listing, the search and the language servers serve are the workspace's
// folders (`OpenWorkspace.roots`), read from the workspace and never from here. A hub is a folder
// at any depth inside a workspace folder, found by the walk for records
// (data/sources/records/manifests.ts `workspaceHubs`), so a hub's folder is never a root of its
// own: the git watch walks the repository that holds it (`hubRepositories`).
//
// The settings of a hub other than the primary are never parsed here: a caller hands the reader of
// them (`HubSettings`), which the server answers from the parse its config cache keeps for each hub
// (server/root/process/config-cache.ts), so a request that lists the hubs parses no config folder
// while no file of it changed.

import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import {
    hubProjects,
    portfolioConfigFrom,
    withProjectForm,
    type HubSettings
} from '../../data/index.ts';
import type { PlacesIn } from '../../data/helpers/keys/setting-place.ts';
import { withNotes, withSecrets } from '../../data/helpers/files/private-folders.ts';
import { notesOf, secretsOf } from '../../data/sources/config/settings/hub-rows.ts';
import type {
    HubFolder,
    PortfolioConfig,
    RawManifest,
    RepositoryRoot,
    WorkspaceRoot
} from '../../data/model/index.ts';
import type { OpenWorkspace } from './workspace/open.ts';
import { expandHome } from './workspace/folders.ts';
import { realPath } from '../core/paths.ts';

/** A hub other than the primary as a reader or a write needs it: its key, folder and settings. */
export type HubTarget = { key: string; hub: string; config: PortfolioConfig };

/**
 * The folders of the workspace as directories, for the git watch and the terminal: a folder
 * holding a hub, a project folder and a plain folder alike. A leading `~` is expanded, since what a
 * watcher opens and what a write is checked against is a real directory.
 */
export function repositoryRoots(open: OpenWorkspace): string[] {
    return open.roots.map((one) => expandHome(one.dir));
}

/**
 * The top of the repository a folder lies in: the nearest folder at or above it holding `.git`,
 * else null, for a folder that lies in no repository.
 */
export function repositoryTopOf(dir: string): string | null {
    for (let at = dir; ; at = dirname(at)) {
        if (existsSync(join(at, '.git'))) return at;
        if (dirname(at) === at) return null;
    }
}

/**
 * The folder a terminal of a hub starts in: the top of the repository holding the hub's folder,
 * so a hub below its repository's top runs its sessions where the repository's own files are,
 * else the hub's folder for a hub in no repository.
 */
export function hubStartFolder(dir: string): string {
    const real = realPath(expandHome(dir)) ?? expandHome(dir);
    return repositoryTopOf(real) ?? expandHome(dir);
}

/**
 * The folders the git watch walks at any depth for the repositories nested in the hubs of the
 * workspace, each once, in the hubs' order: the top of the repository that holds a hub, written
 * as the workspace folder that is that top where one is, or, for a hub in no repository, the
 * workspace folder the hub lies in. A hub inside a workspace folder is so never a root of its own.
 */
export function hubRepositories(open: OpenWorkspace): string[] {
    const tops: string[] = [];
    for (const hub of open.hubs) {
        const own = open.roots.find((one) => one.key === hub.root);
        const real = realPath(expandHome(hub.dir)) ?? expandHome(hub.dir);
        const top = repositoryTopOf(real);
        const shown =
            top === null ? own : open.roots.find((one) => realPath(expandHome(one.dir)) === top);
        const dir = shown !== undefined ? expandHome(shown.dir) : (top ?? real);
        if (!tops.includes(dir)) tops.push(dir);
    }
    return tops;
}

/**
 * The scan depth of each folder of the workspace that has its own `repository_scan_depth`, by the
 * directory the git watch opens it at; a folder without one is not in the map.
 */
export function repositoryDepths(open: OpenWorkspace): Map<string, number> {
    const depths = new Map<string, number>();
    for (const one of open.roots) {
        if (one.scanDepth !== undefined) depths.set(expandHome(one.dir), one.scanDepth);
    }
    return depths;
}

/**
 * The folders of the workspace by name, in the workspace's order, with a leading `~` expanded: the
 * folders every hub's walk for records goes through.
 */
export function workspaceFoldersOf(open: OpenWorkspace): WorkspaceRoot[] {
    return open.roots.map((one) => ({ key: one.key, dir: expandHome(one.dir) }));
}

/**
 * The private folders of the hubs of the open workspace, each read from its hub's settings
 * (`settings`) and placed in the workspace's folders: a hub's folder of secrets and its notes
 * folder by the hub's folder (data/sources/config/settings/hub-rows.ts), and the served roots
 * marked with the folders of secrets of the hubs that lie in each (`secretRoots`), and with their
 * notes folders too (`markedRoots`, data/helpers/files/private-folders.ts).
 */
export function hubPrivateFolders(
    settings: HubSettings,
    open: () => OpenWorkspace
): {
    secretsDir: (dir: string) => string;
    notesDir: (dir: string) => string;
    secretRoots: () => OpenWorkspace['roots'];
    markedRoots: () => OpenWorkspace['roots'];
} {
    const folders = () => workspaceFoldersOf(open());
    const secretsDir = secretsOf(settings, folders);
    const notesDir = notesOf(settings, folders);
    const secretRoots = () => withSecrets(open().roots, open().hubs, secretsDir);
    const markedRoots = () => withNotes(secretRoots(), open().hubs, notesDir);
    return { secretsDir, notesDir, secretRoots, markedRoots };
}

/**
 * Where the places of the settings of the hub at `dir` are read: its folder and the workspace's
 * folders (data/index.ts `portfolioConfigFrom`).
 */
function placesIn(open: OpenWorkspace, dir: string): PlacesIn {
    return { hub: expandHome(dir), folders: workspaceFoldersOf(open) };
}

/** The hubs of the workspace by key, folder and place in the workspace, in the walk's order. */
function hubFoldersOf(open: OpenWorkspace): HubFolder[] {
    return open.hubs.map((one) => ({
        key: one.name,
        dir: expandHome(one.dir),
        root: one.root,
        path: one.path
    }));
}

/**
 * The settings `merged` read by the hub of key `key` at `dir` in the workspace `open`: the
 * workspace's folders, its hubs and its primary hub, which decide the hub's records (data/sources/
 * manifests.ts), and the project form with the fields the hub's projects file adds.
 */
function inWorkspace(
    config: PortfolioConfig,
    open: OpenWorkspace,
    key: string | null,
    dir: string | null
): PortfolioConfig {
    const placed: PortfolioConfig = {
        ...config,
        workspaceFolders: workspaceFoldersOf(open),
        hubs: hubFoldersOf(open),
        hubKey: key,
        primaryHub: open.primary
    };
    return dir === null ? placed : withProjectForm(expandHome(dir), placed);
}

/**
 * The hubs of the workspace other than the primary, each with its settings (the engine's defaults
 * under the hub's own `.oculus/config.yml`) as `settings` gives them, read in the workspace.
 */
export function hubTargets(open: OpenWorkspace, settings: HubSettings): HubTarget[] {
    return open.hubs
        .filter((one) => one.name !== open.primary)
        .map((one) => {
            const loaded = settings(one.dir);
            const config = portfolioConfigFrom(loaded.config, loaded.from, placesIn(open, one.dir));
            return {
                key: one.name,
                hub: one.dir,
                config: inWorkspace(config, open, one.name, one.dir)
            };
        });
}

/**
 * Every hub of the workspace with its settings, in the hubs' order: the primary's from the merged
 * config the request read, every other hub's from its own layer as `settings` gives it. The
 * readers of a thing each hub keeps (the photo walls, the wallpaper folders) go over this list.
 */
export function allHubs(
    merged: Record<string, unknown>,
    open: OpenWorkspace,
    settings: HubSettings
): HubTarget[] {
    const others = hubTargets(open, settings);
    return open.hubs.flatMap((one) => {
        if (one.name === open.primary) {
            return [{ key: one.name, hub: one.dir, config: primaryConfig(merged, open) }];
        }
        return others.filter((held) => held.key === one.name);
    });
}

/**
 * The folders of the workspace that are no hub's own folder, with a leading `~` expanded: a folder
 * holding a hub further down is one of them.
 */
function repositoriesOf(open: OpenWorkspace): RepositoryRoot[] {
    const hubs = open.hubs.map((one) => realPath(expandHome(one.dir)) ?? expandHome(one.dir));
    return open.roots
        .map((one) => ({ key: one.key, dir: expandHome(one.dir) }))
        .filter((one) => !hubs.includes(realPath(one.dir) ?? one.dir));
}

/**
 * The settings of the primary hub as a write, a chat's context, a task's seed or a project's files
 * read them, in the workspace (`inWorkspace`), with the folders of the workspace that are no hub's
 * own folder as its repositories: the same settings the build reads, so each of them finds the
 * records the snapshot holds. With no primary hub they are the settings the records of no hub are
 * read with. The build passes `from`, which file of the config each key came from, so the hub
 * reports only the files its own settings file names.
 */
export function primaryConfig(
    merged: Record<string, unknown>,
    open: OpenWorkspace,
    from?: Readonly<Partial<Record<string, string>>>
): PortfolioConfig {
    const where = open.primaryDir === null ? undefined : placesIn(open, open.primaryDir);
    const config = {
        ...portfolioConfigFrom(merged, from, where),
        repositories: repositoriesOf(open)
    };
    return inWorkspace(config, open, open.primary, open.primaryDir);
}

/**
 * Every project of a hub, the rows of its projects file and the projects whose folders belong to
 * it in the workspace its settings name (`hubProjects`). It is the one reader of a hub's projects
 * after the build, so a reader that holds only the settings finds the projects the snapshot holds.
 */
export function hubManifests(hub: string, config: PortfolioConfig): RawManifest[] {
    return hubProjects(hub, config);
}
