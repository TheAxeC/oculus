// Layer 2, server test support. Builds a complete inert ServerContext for route tests without
// opening a watcher, running tmux, reading the real hub, or writing outside a test's own fixture.

import { workspaceVocabs } from '../../../src/lib/data/index.ts';
import { folderGlobs } from '../../../src/lib/data/sources/documents/folder-globs.ts';
import { engineDir, loadConfig, type LocalConfig } from '../../../src/lib/data/sources/config.ts';
import { latexBuild } from '../../../src/lib/data/sources/config/settings/writing/latex.ts';
import { notesOf, secretsOf } from '../../../src/lib/data/sources/config/settings/hub-rows.ts';
import { ConnectStates } from '../../../src/lib/server/accounts/connect/oauth.ts';
import { Hub } from '../../../src/lib/server/core/channels.ts';
import { noApps } from '../../../src/lib/server/machine/apps/read/held.ts';
import { hostInfo, type ServerContext } from '../../../src/lib/server/root/context.ts';
import { createConfigCache } from '../../../src/lib/server/root/process/config-cache.ts';
import { RateLimiter } from '../../../src/lib/server/root/hooks.ts';
import { DebugClient } from '../../../src/lib/server/machine/debug/session.ts';
import { createRelay } from '../../../src/lib/server/machine/lsp/relay/relay.ts';
import { heldIndent } from '../../../src/lib/server/machine/lsp/adapters/web/formatting.ts';
import { HeldEslints } from '../../../src/lib/server/machine/runs/lint/eslint.ts';
import { HeldComments } from '../../../src/lib/server/machine/runs/lint/writing/comments.ts';
import { LintRuns } from '../../../src/lib/server/machine/runs/lint/runs.ts';
import { localDeps } from '../../../src/lib/server/machine/runs/recover/local.ts';
import { Terminals } from '../../../src/lib/server/machine/pty/channel.ts';
import { HookStore } from '../../../src/lib/server/sessions/stores/hooks.ts';
import { ignoredCache } from '../../../src/lib/server/files/fs.ts';
import { pickerState } from '../../../src/lib/server/files/fs/picker.ts';
import { submitState } from '../../../src/lib/server/machine/hpc/submit.ts';
import { createRunningGit } from '../../../src/lib/server/core/git/running.ts';
import { fetchFailures } from '../../../src/lib/server/core/git/state.ts';
import { fsWrites } from '../../../src/lib/server/core/json.ts';
import { LiteratureDesk } from '../../../src/lib/server/content/literature/desk.ts';
import { wallpaperMemory } from '../../../src/lib/server/content/wallpaper.ts';
import { idleDriver, noCredentials, noop } from '../../fixtures/doubles.ts';
import { configOptions } from '../../../src/lib/server/files/workspace/paths.ts';
import { workspaceFoldersOf } from '../../../src/lib/server/files/roots.ts';
import { workspaceWith } from '../../fixtures/hubs/workspace.ts';
import { hostsFixture } from '../machine/apps/world/hosts-fixture.ts';

const ROUTE_TOKEN = 'the-write-token-of-this-context';

export function contextFixture(overrides: Partial<ServerContext> = {}): ServerContext {
    const hub = overrides.hub ?? new Hub();
    const local: LocalConfig = overrides.local ?? {
        port: 8791,
        claudeBin: 'claude',
        riteDapBin: 'rite_dap',
        accounts: [],
        calendars: [],
        mail: [],
        downloads: [],
        clusters: [],
        sessionsRoots: [],
        codexBin: 'codex',
        self: ''
    };
    const terminals = overrides.terminals ?? new Terminals(hub, { driver: idleDriver(), poll: 0 });
    const relay =
        overrides.relay ??
        createRelay({
            oculus: '/fixture/oculus',
            node: process.execPath,
            roots: () => [],
            lspFolder: () => '/fixture/lsp',
            approvals: () => '/fixture/approvals.json',
            latex: () => latexBuild(loadConfig(engineDir()).config),
            markdown: () => ['md'],
            hiddenFolders: () => ['node_modules'],
            indent: heldIndent({ quiet: () => loadConfig(engineDir()) }, () => [])
        });
    const debug =
        overrides.debug ??
        new DebugClient({
            hub,
            spawn: () => {
                throw new Error('the fixture context starts no debug adapter');
            },
            adapter: () => local.riteDapBin,
            catalog: () => ({})
        });
    const hooks = overrides.hooks ?? {
        store: new HookStore(),
        hub,
        limiter: new RateLimiter(),
        logged: new Set<string>()
    };
    const engine = overrides.engine ?? '/fixture/engine';
    const lintRuns = new LintRuns();
    const eslint = new HeldEslints({ roots: () => [] });
    const comments = new HeldComments();
    let closed = false;
    const workspace = overrides.workspace ?? workspaceWith([]);
    const folders = () => workspaceFoldersOf(workspace.open());
    const configCache =
        overrides.configCache ??
        createConfigCache({
            engine,
            hub: () => workspace.open().primaryDir,
            workspace: () => workspace.open().file,
            load: () => loadConfig(engine, configOptions(workspace.open())),
            loadHub: (dir) => loadConfig(engine, dir === null ? {} : { hub: dir }),
            report: () => undefined,
            primary: () => workspace.open().primary,
            others: () =>
                workspace
                    .open()
                    .hubs.filter((one) => one.name !== workspace.open().primary)
                    .map((one) => ({ key: one.name, dir: one.dir })),
            folders: () => workspace.open().folders.map((one) => one.name),
            vocabs: (read, others, settings, own) =>
                workspaceVocabs(
                    { name: workspace.open().primary, dir: workspace.open().primaryDir },
                    read,
                    others,
                    settings,
                    {
                        folders: workspace.open().folders.map((one) => one.name),
                        own: own.config
                    }
                )
        });
    const context: ServerContext = {
        hub,
        workspace,
        terminals,
        relay,
        debug,
        lintRuns,
        eslint,
        comments,
        hooks,
        git: { refresh: () => Promise.resolve(), close: noop },
        openFiles: { subscribed: () => [], unsubscribed: noop, remove: noop, close: noop },
        hpc: {
            watcher: () => undefined,
            resources: () => [],
            refreshNow: () => Promise.resolve(),
            set: noop,
            close: noop
        },
        calendar: {
            refresh: () => Promise.resolve(),
            setAccounts: noop,
            setSettings: noop,
            setWords: noop,
            setProviders: noop,
            close: noop
        },
        mail: {
            refresh: () => Promise.resolve(),
            republish: noop,
            setAccounts: noop,
            setSettings: noop,
            setWords: noop,
            setProviders: noop,
            close: noop
        },
        usage: { refresh: () => Promise.resolve(), rejoin: noop, setTiers: noop, close: noop },
        usageRefresh: {
            ready: Promise.resolve(),
            refresh: () => Promise.resolve(true),
            refreshAll: () => Promise.resolve(),
            set: noop,
            state: () => ({
                state: 'running',
                since: '',
                reason: '',
                lastRefresh: '',
                renewed: true
            }),
            remoteFolders: () => [],
            remoteAccounts: () => [],
            connectRemote: () => Promise.resolve(null),
            disconnectRemote: () => Promise.resolve({ ok: true }),
            close: noop
        },
        apps: {
            held: noApps,
            reread: noop,
            rereadStores: noop,
            follow: noop,
            keep: noop,
            unkeep: noop,
            storeQueue: () => fsWrites(),
            stateFile: () => '/fixture/apps.json',
            folder: () => '/fixture/apps',
            workspace: () => 'default',
            onRead: () => noop,
            onStores: () => noop,
            close: noop
        },
        ...hostsFixture(hub),
        token: ROUTE_TOKEN,
        schedules: {
            reload: noop,
            runNow: () => Promise.resolve({ refused: 'record-unread', names: [] }),
            nextRead: () => 1,
            close: noop
        },
        appsSecret: 'the-apps-secret-of-this-context',
        host: hostInfo(local.port),
        local,
        machine: () => local,
        machineSet: () => [],
        portRefused: () => null,
        machineLists: () => ({}),
        repositories: () => [],
        engine,
        configCache,
        secretsDir: overrides.secretsDir ?? secretsOf(configCache.hub, folders),
        notesDir: overrides.notesDir ?? notesOf(configCache.hub, folders),
        fsWrites: overrides.fsWrites ?? fsWrites(),
        opsWrites: overrides.opsWrites ?? fsWrites(),
        gitRunning: overrides.gitRunning ?? createRunningGit(),
        fetchFailures: overrides.fetchFailures ?? fetchFailures(),
        credentials: overrides.credentials ?? noCredentials(),
        cloning: overrides.cloning ?? new Set<string>(),
        ignoredCache: overrides.ignoredCache ?? ignoredCache(),
        deckGlobs: overrides.deckGlobs ?? folderGlobs(),
        folderPicker: overrides.folderPicker ?? pickerState(),
        hpcLogPaths: new Map(),
        hpcSubmits: submitState(),
        calendarConnects: new ConnectStates(),
        calendarDir: overrides.calendarDir ?? '/fixture/calendar',
        mailConnects: new ConnectStates(),
        literature: new LiteratureDesk(),
        mailDir: overrides.mailDir ?? '/fixture/mail',
        providerDir: overrides.providerDir ?? '/fixture/connect',
        gitSignIns: overrides.gitSignIns ?? {
            start: () =>
                Promise.resolve({ code: '', address: '', state: 'failed', said: 'fixture' }),
            flow: () => null,
            cancel: noop,
            close: noop
        },
        accounts: overrides.accounts ?? {
            file: () => '/fixture/hub/.oculus/local.yml',
            fileOf: () => '/fixture/hub/.oculus/local.yml',
            noPrimary: () => 'the workspace has no primary hub',
            writes: overrides.fsWrites ?? fsWrites(),
            reload: noop
        },
        opener: noop,
        openPath: noop,
        mirrors: { refresh: () => Promise.resolve(), close: noop },
        depositChecks: overrides.depositChecks ?? {
            results: () => ({}),
            marks: () => ({}),
            checkAll: () => Promise.resolve(),
            checkProjects: () => Promise.resolve(),
            fetched: () => Promise.resolve(),
            exclusive: (_id, work) => work(),
            close: noop
        },
        recover: {
            local: localDeps('/fixture/home', new Map()),
            changed: noop,
            version: () => 0,
            section: () => ({ command: () => '', take: noop }),
            close: noop
        },
        rescan: noop,
        olderSessions: () => Promise.resolve(),
        wallpaper: wallpaperMemory(),
        icons: { set: {} },
        close: () => {
            if (closed) return;
            closed = true;
            terminals.close();
            debug.close();
            lintRuns.close();
            eslint.close();
            comments.close();
            void relay.close();
        },
        ...overrides
    };
    return context;
}
