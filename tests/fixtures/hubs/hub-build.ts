// Layer 4, test helper. The build of one hub on its own, for the cases that check what the readers,
// validate, the schemas and normalise make of one hub's files: the steps of data/index.ts that
// server/root/watch/build.ts runs for each hub of a workspace (`readHubBeforeDecks`, `withDecks`,
// then `builtHub`), with no other hub, so every record is under the key its file gives it and a
// reference that the hub does not hold is reported as the hub's own finding. With no workspace
// folders handed in, the hub's own folder is the one the walk for records goes through, and every
// record found there is the hub's.

import { basename } from 'node:path';
import {
    builtHub,
    readHubBeforeDecks,
    withDecks,
    type EngineConfigIn,
    type HubBuild
} from '../../../src/lib/data/index.ts';
import type { PortfolioConfig, WorkspaceRoot } from '../../../src/lib/data/model/index.ts';
import type { PlacesIn } from '../../../src/lib/data/helpers/keys/setting-place.ts';
import type { SettingsFile } from '../../../src/lib/data/snapshot/references/build.ts';
import { createChecker, type Checker } from '../../../src/lib/data/snapshot/schema/check.ts';
import { folderGlobs } from '../../../src/lib/data/sources/documents/folder-globs.ts';

/**
 * The build of the hub at `hub` with the settings `config`, its files named under `root` (the
 * folder's base name when it is not given). `folders` are the workspace's folders the walk goes
 * through beside the hub's own, which replace the config's when any is given; `checker`, `engine`
 * and `workspace` are what the server hands the primary hub's build, and `otherSettings` the merged
 * settings of the workspace's other hubs; each defaults to none, and `checker` to a new one.
 */
export function buildOneHub(
    hub: string,
    config: PortfolioConfig,
    version = 0,
    folders: WorkspaceRoot[] = [],
    checker: Checker = createChecker(),
    engine: EngineConfigIn | null = null,
    root: string = basename(hub),
    workspace: SettingsFile | null = null,
    otherSettings: readonly Record<string, unknown>[] = []
): HubBuild {
    const given = folders.length === 0 ? config : { ...config, workspaceFolders: folders };
    const [{ read }] = withDecks([{ read: readHubBeforeDecks(hub, given, root) }], folderGlobs());
    return builtHub(read, { version, checker, engine, workspace, others: {}, otherSettings });
}

/**
 * Where the places of a hub read alone lie: the hub's folder, which is the workspace folder `key`
 * (the folder's base name when it is not given), and no other folder.
 */
export function placesOfHub(hub: string, key: string = basename(hub)): PlacesIn {
    return { hub, folders: [{ key, dir: hub }] };
}
