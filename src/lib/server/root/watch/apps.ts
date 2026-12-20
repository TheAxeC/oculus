// Layer 2, server. The watcher of the apps: it finds the apps of the machine's folder (`apps_dir`
// of the config, by default the primary hub's `.oculus/apps`) and of each folder of the open
// workspace while oculus runs, and publishes them on the `apps` channel.
//
// It owns the handles it needs and no more. A recursive `fs.watch` lies over the real path of the
// machine's apps folder, of each folder's `.oculus/apps` and of each app folder that is itself a
// link, since a recursive watch does not follow a link; a plain one lies over each folder that
// holds the store of a listed app; and the approvals file is watched by its own path and opened
// again after every event, since a write by rename replaces the file. It never watches `~/.oculus`
// as a whole, whose other files change on every write. The record of the disabled apps,
// `~/.oculus/apps.json`, is polled by a stat, and read again with every full read, together with
// the key of the open workspace. A burst of events is one read after a short quiet, lodash's
// `debounce` with a maximum wait as every watcher here has; a read walks and hashes every app
// again. An event from a store folder alone changes nothing but the stores' sizes and versions,
// which are read without a walk.
//
// A folder that does not exist is no finding. One timer looks again at every folder it waits for
// (the machine's, a folder's `.oculus/apps`, a store folder, the approvals file) every two seconds
// and starts watching each when it appears. The folders are read again on a `config` push and when
// the open workspace moves (the `follow` option), so a folder added in the page is read at the next
// tick and a folder that leaves the workspace loses its handles and its apps.
//
// The keeping of an app (the app stays approved while its files change, until its manifest changes
// or the process ends) is held here, in memory, as the hash of the manifest approved.
//
// A full read that changes what the apps' display languages are made of (routes/localization.ts,
// `languageStamp`) calls `languageChanged`, which publishes the config again, so the words the
// server gives follow an app's language as soon as it is approved, enabled, changed or removed.

import { existsSync, lstatSync, watch, type FSWatcher } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { debounce as debounced } from 'lodash-es';
import { ROOT_FOLDER } from '../../../data/helpers/hub-names.ts';
import type { AppRow } from '../../../data/model/index.ts';
import { appsSettings, sourceFile, type LocalConfig } from '../../../data/sources/config.ts';
import type { Hub, Sink } from '../../core/channels.ts';
import {
    POLL,
    pollFile,
    systemClock,
    type Clock,
    type FilePoll,
    type Timer
} from '../../core/files/file-poll.ts';
import { fsWrites, type FsWrites } from '../../core/json.ts';
import { expandHome, type Root } from '../../files/files.ts';
import { perOculus } from '../../files/workspace/paths.ts';
import type { OpenWorkspace } from '../../files/workspace/open.ts';
import { approvedApps, defaultApprovalsPath } from '../../machine/approvals/approvals.ts';
import { noApps, payloadOf, type AppsHeld } from '../../machine/apps/read/held.ts';
import { closedToApps } from '../../machine/apps/reach/private.ts';
import { withSecrets } from '../../../data/helpers/files/private-folders.ts';
import { scanApps } from '../../machine/apps/read/scan.ts';
import {
    defaultAppsStatePath,
    readAppsState,
    workspaceKey
} from '../../machine/apps/read/state.ts';
import { defaultAppData, readStore } from '../../machine/apps/store/store.ts';
import { languageStamp } from '../../machine/apps/routes/localization.ts';
import type { Watcher } from './portfolio/portfolio.ts';

/** Milliseconds of quiet after the last event before one read. */
const DEBOUNCE = 300;
/** Milliseconds the first event of a burst waits at most for its read. */
const MAX_WAIT = 2 * DEBOUNCE;
/** Milliseconds between two looks for a folder that is not there yet. */
const LOOK = 2000;

export type AppsWatcher = Watcher & {
    /** The state the last read left. */
    held(): AppsHeld;
    /** Read every app now, and publish when the result differs from the one held. */
    reread(): void;
    /** Read the stores' sizes and versions now, which a store write moves and nothing else. */
    rereadStores(): void;
    /**
     * Take the paths the machine's own values name again (the apps folder, the approvals file) and
     * the folders of the open workspace now, then read every app.
     */
    follow(): void;
    /** Keep an app approved while its files change, as long as its manifest is this one. */
    keep(id: string, manifestHash: string): void;
    /** End the keeping of an app. */
    unkeep(id: string): void;
    /** The chain every write of one store file waits on, made on the first ask. */
    storeQueue(file: string): FsWrites;
    /** The record file of the disabled apps. */
    stateFile(): string;
    /**
     * The machine's apps folder, which may not exist yet; null when the workspace has no primary.
     */
    folder(): string | null;
    /** The key the open workspace has in that file, `default` for an unsaved workspace. */
    workspace(): string;
    /** Call a function after every full read; the function that takes it off is returned. */
    onRead(listener: () => void): () => void;
    /**
     * Call a function with the view ids of the apps whose store file changed, after a read that
     * saw it; the function that takes it off is returned.
     */
    onStores(listener: (ids: string[]) => void): () => void;
};

export type AppsWatchOptions = {
    /** The directory the configuration is read from. */
    engine: string;
    /** The second secret the address keys are made with. */
    secret: string;
    /** The machine's own values as they are now. */
    local: () => LocalConfig;
    /** The merged configuration as it is now. */
    config: () => Record<string, unknown>;
    /**
     * The file each value of that configuration was read from, as loadConfig's `from` names it,
     * which a finding about a stored value names.
     */
    from: () => Readonly<Record<string, string>>;
    /** The open workspace as it is now. */
    open: () => OpenWorkspace;
    /**
     * The folder of secrets of the hub at a folder, its `secrets_dir` as an absolute folder ('' for
     * none), which no app reaches.
     */
    secretsDir: (dir: string) => string;
    /**
     * Call the listener when the open workspace moves; the answer takes it away. Without it the
     * folders are read again only on a config push and by `follow()`.
     */
    follow?: (listener: () => void) => () => void;
    /**
     * Called after a full read that changed what the apps' display languages are made of (an app
     * contributing one approved, enabled, changed or removed, or a file of its folder written), so
     * the config, whose words follow the language `locale` names, is published again.
     */
    languageChanged?: () => void;
    /** The folder the machine apps' stores live in; `~/.oculus/app-data` when absent. */
    appData?: string;
    /** The home folder; the machine's own when absent. */
    home?: string;
    /** The record file of the disabled apps; `~/.oculus/apps.json` when absent. */
    stateFile?: string;
    clock?: Clock;
    /** Milliseconds of quiet before a read; a value over MAX_WAIT is the wait. */
    debounce?: number;
    look?: number;
    poll?: number;
};

/**
 * The machine's apps folder: `apps_dir` of the merged config (the primary hub's
 * `.oculus/config.yml`, a workspace folder and a path inside it, else oculus's default, that hub's
 * `.oculus/apps`); null for oculus's default when the workspace has no primary, and for a place
 * the workspace's folders do not hold.
 */
function machineFolder(
    config: Readonly<Record<string, unknown>>,
    open: OpenWorkspace
): string | null {
    return perOculus(open, config).appsDir;
}

/**
 * The machine's apps folder with the file its `apps_dir` was read from, or null with no folder.
 */
function machineIn(
    engine: string,
    read: { config: Readonly<Record<string, unknown>>; from: Readonly<Record<string, string>> },
    open: OpenWorkspace
): { dir: string; settingsFile: string } | null {
    const dir = machineFolder(read.config, open);
    if (dir === null) return null;
    return { dir, settingsFile: sourceFile(engine, open.primaryDir, read.from, 'apps_dir') };
}

function reason(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
}

/** Whether something is at the path, a link that points at nothing included. */
function present(path: string): boolean {
    try {
        lstatSync(path);
        return true;
    } catch {
        return false;
    }
}

/** Start the apps watcher; it reads once before it returns. */
export function watchApps(hub: Hub, options: AppsWatchOptions): AppsWatcher {
    const clock = options.clock ?? systemClock;
    const quiet = options.debounce ?? DEBOUNCE;
    const kept = new Map<string, string>();
    const appData = options.appData ?? defaultAppData();
    const stateFile = options.stateFile ?? defaultAppsStatePath();
    const listeners = new Set<() => void>();
    const storeListeners = new Set<(ids: string[]) => void>();
    const queues = new Map<string, FsWrites>();
    const handles = new Map<string, FSWatcher>();
    let state: AppsHeld = noApps();
    let roots: Root[] = [];
    let published = '';
    let closed = false;
    let fullPending = false;
    let approvalsHandle: { path: string; handle: FSWatcher } | null = null;
    let unfollow: (() => void) | null = null;
    let stateKey = workspaceKey('');
    const statePoll: FilePoll = pollFile(stateFile, { clock, every: options.poll ?? POLL }, () => {
        statePoll.reading();
        fullPending = true;
        queued();
    });
    let looking: Timer | null = null;
    let missing: string[] = [];

    const approvalsPath = (): string => options.local().approvals ?? defaultApprovalsPath();

    /** Tell the store listeners which apps' stores differ between two states. */
    const tellStores = (before: AppsHeld, after: AppsHeld): void => {
        const versions = new Map(before.apps.map((app) => [app.id, app.row.storeVersion]));
        const ids = after.apps
            .filter((app) => versions.has(app.id) && versions.get(app.id) !== app.row.storeVersion)
            .map((app) => app.id);
        if (ids.length === 0) return;
        for (const listener of [...storeListeners]) {
            try {
                listener(ids);
            } catch (error) {
                console.error(`apps watch: a listener failed: ${reason(error)}`);
            }
        }
    };

    const publish = (): void => {
        const payload = payloadOf(state);
        const text = JSON.stringify(payload);
        if (text === published) return;
        published = text;
        hub.publish('apps', payload);
    };

    /** The folders that hold the stores of the apps held, each once. */
    const storeFolders = (): string[] => {
        const folders = new Set<string>();
        for (const app of state.apps) folders.add(join(app.row.storeFile, '..'));
        return [...folders];
    };

    const close = (path: string): void => {
        handles.get(path)?.close();
        handles.delete(path);
    };

    const open = (path: string, recursive: boolean, full: boolean): void => {
        if (handles.has(path)) return;
        try {
            const handle = watch(path, { recursive, persistent: false }, () => {
                if (closed) return;
                if (full) fullPending = true;
                queued();
            });
            handle.on('error', () => {
                close(path);
                fullPending = true;
                queued();
            });
            handles.set(path, handle);
        } catch (error) {
            console.error(`apps watch: cannot watch ${path}: ${reason(error)}`);
        }
    };

    /** Open the approvals file's handle, and open it again after every event. */
    const openApprovals = (): void => {
        const path = approvalsPath();
        if (approvalsHandle !== null) {
            if (approvalsHandle.path === path) return;
            approvalsHandle.handle.close();
            approvalsHandle = null;
        }
        if (!existsSync(path)) return;
        try {
            const handle = watch(path, { persistent: false }, () => {
                if (closed) return;
                handle.close();
                if (approvalsHandle?.handle === handle) approvalsHandle = null;
                fullPending = true;
                queued();
            });
            handle.on('error', () => {
                handle.close();
                if (approvalsHandle?.handle === handle) approvalsHandle = null;
            });
            approvalsHandle = { path, handle };
        } catch (error) {
            console.error(`apps watch: cannot watch ${path}: ${reason(error)}`);
        }
    };

    /** The folders waiting to appear: each path a read would start watching if it were there. */
    const waitingFor = (): string[] => {
        const waiting: string[] = [];
        const machine = machineFolder(options.config(), options.open());
        if (machine !== null) waiting.push(machine);
        for (const root of roots) {
            waiting.push(join(expandHome(root.dir), ROOT_FOLDER, 'apps'));
        }
        waiting.push(...storeFolders());
        waiting.push(approvalsPath());
        return waiting.filter((path) => !present(path));
    };

    /** Watch what the last read found, drop what it does not hold, and look for the rest. */
    const arrange = (): void => {
        const recursive = new Set([...state.folders, ...state.links]);
        const plain = new Set(storeFolders().filter((folder) => present(folder)));
        for (const path of [...handles.keys()]) {
            if (!recursive.has(path) && !plain.has(path)) close(path);
        }
        for (const path of recursive) open(path, true, true);
        for (const path of plain) if (!recursive.has(path)) open(path, false, false);
        openApprovals();
        missing = waitingFor();
        if (missing.length > 0 && looking === null && !closed) schedule();
    };

    const schedule = (): void => {
        looking = clock.setTimeout(() => {
            looking = null;
            if (closed) return;
            if (missing.some((path) => present(path))) read();
            else if (missing.length > 0) schedule();
        }, options.look ?? LOOK);
    };

    /** A full read: the roots, the machine's values, the approvals file, and every folder. */
    const read = (): void => {
        if (closed) return;
        fullPending = false;
        statePoll.reading();
        const open = options.open();
        stateKey = workspaceKey(open.file ?? '');
        const local = options.local();
        const config = options.config();
        const read = { config, from: options.from() };
        const settings = appsSettings(config);
        const before = state;
        const primary = open.primaryDir;
        state = scanApps({
            machine: machineIn(options.engine, read, open),
            appearanceFile: sourceFile(options.engine, primary, read.from, 'file_icons'),
            roots: roots.map((root) => ({ ...root, dir: expandHome(root.dir) })),
            primary: open.primary,
            settingsFile: sourceFile(options.engine, primary, read.from, 'app_settings'),
            privateFolders: closedToApps({
                home: options.home ?? homedir(),
                local,
                perOculus: perOculus(open, config),
                roots: withSecrets(roots, open.hubs, options.secretsDir)
            }),
            config,
            settings,
            port: local.port,
            approved: approvedApps(approvalsPath()),
            kept,
            state: readAppsState(stateFile),
            stateFile,
            workspace: stateKey,
            secret: options.secret,
            appData
        });
        arrange();
        publish();
        tellStores(before, state);
        if (languageStamp(before) !== languageStamp(state)) options.languageChanged?.();
        for (const listener of [...listeners]) {
            try {
                listener();
            } catch (error) {
                console.error(`apps watch: a listener failed: ${reason(error)}`);
            }
        }
    };

    /** A read of the stores alone: every app's size and version of its store file. */
    const readStores = (): void => {
        if (closed) return;
        const limit = appsSettings(options.config()).storeMaxKb;
        const before = state.apps;
        const apps = state.apps.map((app) => {
            const store = readStore(app.row.storeFile, limit, false);
            if (store.bytes === app.row.storeBytes && store.version === app.row.storeVersion) {
                return app;
            }
            const row: AppRow = {
                ...app.row,
                storeBytes: store.bytes,
                storeVersion: store.version
            };
            return { ...app, row };
        });
        if (apps.every((app, index) => app === before[index])) return;
        state = { ...state, apps };
        publish();
        tellStores({ ...state, apps: before }, state);
    };

    const queued = debounced(
        () => {
            if (closed) return;
            if (fullPending) read();
            else readStores();
        },
        quiet,
        { maxWait: MAX_WAIT }
    );

    /** Read the roots the file browser shows now. */
    const readRoots = (): void => {
        try {
            roots = options.open().roots;
        } catch (error) {
            console.error(`apps watch: the roots could not be read: ${reason(error)}`);
        }
    };

    /** Listen for a move of the open workspace, once. */
    const followWorkspace = (): void => {
        if (unfollow !== null || options.follow === undefined) return;
        unfollow = options.follow(() => {
            fullPending = true;
            readRoots();
            queued();
        });
    };

    const sink: Sink = {
        send: (text: string) => {
            try {
                if ((JSON.parse(text) as { channel?: string }).channel === 'config') {
                    fullPending = true;
                    readRoots();
                    queued();
                }
            } catch (error) {
                console.error(`apps watch: unreadable message: ${reason(error)}`);
            }
            return Promise.resolve();
        },
        close: () => {
            // The probe holds no handle, so closing it frees nothing.
        }
    };

    readRoots();
    followWorkspace();
    read();
    hub.subscribe(sink, ['config']);

    return {
        held: () => state,
        reread(): void {
            queued.cancel();
            readRoots();
            read();
        },
        rereadStores(): void {
            queued.cancel();
            readStores();
        },
        follow(): void {
            readRoots();
            followWorkspace();
            queued.cancel();
            read();
        },
        keep(id: string, manifestHash: string): void {
            kept.set(id, manifestHash);
        },
        unkeep(id: string): void {
            kept.delete(id);
        },
        storeQueue(file: string): FsWrites {
            const held = queues.get(file) ?? fsWrites();
            queues.set(file, held);
            return held;
        },
        stateFile: () => stateFile,
        folder: () => machineFolder(options.config(), options.open()),
        workspace: () => stateKey,
        onRead(listener: () => void): () => void {
            listeners.add(listener);
            return () => listeners.delete(listener);
        },
        onStores(listener: (ids: string[]) => void): () => void {
            storeListeners.add(listener);
            return () => storeListeners.delete(listener);
        },
        close(): void {
            closed = true;
            queued.cancel();
            statePoll.close();
            hub.remove(sink);
            for (const path of [...handles.keys()]) close(path);
            approvalsHandle?.handle.close();
            approvalsHandle = null;
            unfollow?.();
            unfollow = null;
            if (looking !== null) clock.clearTimeout(looking);
            looking = null;
        }
    };
}
