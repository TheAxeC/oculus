// Layer 2, server. The type of the server context: every process-owned object the server's
// composition root builds once and carries through each request (context.ts builds it and
// re-exports this type, so every importer reads it from there). It holds the hub, the terminals,
// the language server relay, the debug session, the watchers and the machine's own values, each
// with what owns it and what closes it.

import type { LocalConfig } from '../../../data/sources/config.ts';
import type { HostInfo, OlderAsk } from '../../../data/model/index.ts';
import type { FolderGlobs } from '../../../data/sources/documents/folder-globs.ts';
import type { AccountBook } from '../../accounts/connect/actions.ts';
import type { CalendarWatcher } from '../../accounts/calendar/poll.ts';
import type { ConnectStates } from '../../accounts/connect/oauth.ts';
import type { GitSignIns } from '../../accounts/connect/git/signins.ts';
import type { MailWatcher } from '../../accounts/mail/poll.ts';
import type { IconMemory } from '../../../data/sources/config.ts';
import type { LiteratureDesk } from '../../content/literature/desk.ts';
import type { WallpaperMemory } from '../../content/wallpaper.ts';
import type { Hub } from '../../core/channels.ts';
import type { GitCredentials } from '../../core/git/credentials.ts';
import type { RunningGit } from '../../core/git/running.ts';
import type { FetchFailures } from '../../core/git/state.ts';
import type { FsWrites } from '../../core/json.ts';
import type { IgnoredCache } from '../../files/fs.ts';
import type { OpenFiles } from '../../files/fs/open-files.ts';
import type { PickerState } from '../../files/fs/picker.ts';
import type { Opener, PathOpener } from '../../files/open.ts';
import type { DepositChecks } from '../../git/deposit/compare/checks.ts';
import type { MirrorsWatcher } from '../watch/repos/mirrors.ts';
import type { DebugClient } from '../../machine/debug/session.ts';
import type { ClusterLogPaths } from '../../machine/hpc/actions.ts';
import type { HpcClusters } from '../../machine/hpc/clusters/watch.ts';
import type { SubmitState } from '../../machine/hpc/submit.ts';
import type { Relay } from '../../machine/lsp/relay/relay.ts';
import type { Terminals } from '../../machine/pty/channel.ts';
import type { HeldEslints } from '../../machine/runs/lint/eslint.ts';
import type { HeldComments } from '../../machine/runs/lint/writing/comments.ts';
import type { LintRuns } from '../../machine/runs/lint/runs.ts';
import type { RecoverWatcher } from '../../machine/runs/recover/live/watch.ts';
import type { SchedulesWatcher } from '../../machine/runs/schedules/watch.ts';
import type { UsageRefreshWatcher } from '../../machine/usage/refresh.ts';
import type { UsageWatcher } from '../../machine/usage/watch.ts';
import type { HookTarget } from '../hooks.ts';
import type { ConfigCache } from './config-cache.ts';
import type { PortRefusal } from './context/port.ts';
import type { Workspace } from '../../files/workspace/follow.ts';
import type { AppHosts } from '../../machine/apps/host/manager.ts';
import type { AppSecrets } from '../../machine/apps/secrets/secrets.ts';
import type { AppsWatcher } from '../watch/apps.ts';
import type { GitWatcher } from '../watch/git.ts';

export type ServerContext = {
    hub: Hub;
    /**
     * The open workspace: its folders are the roots, and its primary hub gives the machine's
     * values.
     */
    workspace: Workspace;
    terminals: Terminals;
    /** The language servers behind the `lsp:` channels of the socket. */
    relay: Relay;
    /** The one debug session of the server, whose adapter process `close` ends. */
    debug: DebugClient;
    /** The linter runs in flight, which `close` stops. */
    lintRuns: LintRuns;
    /** The ESLint children held per repository, which `close` ends. */
    eslint: HeldEslints;
    /** The thread that finds the comments of a code file for the writing rules; `close` ends it. */
    comments: HeldComments;
    hooks: HookTarget;
    git: GitWatcher;
    /** The repositories of the workspace as the git watcher last found them, as absolute paths. */
    repositories: () => readonly string[];
    /** The files open in source tabs, polled for a change on disk behind the `source:` channels. */
    openFiles: OpenFiles;
    /** The Live HPC watchers, one per cluster of `slurm.resource`, and their `hpc` channel. */
    hpc: HpcClusters;
    calendar: CalendarWatcher;
    mail: MailWatcher;
    usage: UsageWatcher;
    usageRefresh: UsageRefreshWatcher;
    /**
     * The schedule watcher, each call handed to the one in force, so a route reaches the watcher
     * built again after a change of the hub config.yml's `schedules` or local.yml's
     * `schedule_record`.
     */
    schedules: SchedulesWatcher;
    /** The apps found in the machine's folder and in the roots, and the keeping of an app. */
    apps: AppsWatcher;
    /** The host process of each app that names one. */
    hosts: AppHosts;
    /** The secrets of the apps, kept in the operating system's keyring. */
    secrets: AppSecrets;
    token: string;
    /**
     * The second secret of the process, which the address key of every approved app is made with
     * and no page is sent.
     */
    appsSecret: string;
    /**
     * The machine the server runs on and the address a page reaches it at, replaced when the port
     * moves.
     */
    host: HostInfo;
    /**
     * The machine's values as the running server holds them, replaced in place when a file changes.
     */
    local: LocalConfig;
    /**
     * The machine's values read now from the open workspace's hubs, with the port and the paths of
     * the machine's state held at the values the server was started with.
     */
    machine: () => LocalConfig;
    /** The names of the keys the primary hub's `local.yml` sets; no value. */
    machineSet: () => readonly string[];
    /**
     * The move to the port the primary's `local.yml` names that was refused, and why; else null.
     */
    portRefused: () => PortRefusal | null;
    /** The hubs whose `local.yml` sets each joined list (`accounts`, `calendars`, `mail`). */
    machineLists: () => Readonly<Record<string, readonly string[]>>;
    /**
     * The directory the configuration was read from, so a route names a config file without a walk.
     */
    engine: string;
    /**
     * The parse of the config folder, kept between requests while no file of the folder changes;
     * a request reads it once through `locals.config`, and the server's own readers through
     * `quiet`. The parse of each other hub's settings is kept beside it (`hub`), and every reader
     * of another hub's settings is handed that reader.
     */
    configCache: ConfigCache;
    /**
     * The folder of secrets of the hub at a folder, its `secrets_dir` read from the hub's kept
     * parse and placed in the workspace, as an absolute folder ('' for none), which every reader of
     * the private folders marks the roots holding it with (data/helpers/files/private-folders.ts
     * `withSecrets`).
     */
    secretsDir: (dir: string) => string;
    /**
     * The notes folder of the hub at a folder, its `notes_dir`, as an absolute folder ('' for
     * none) (hub-rows.ts `notesOf`).
     */
    notesDir: (dir: string) => string;
    /** The write chain of the workspace file, so two POSTs cannot lose one another's change. */
    fsWrites: FsWrites;
    /**
     * The write chain of the file operations under the served roots, apart from `fsWrites` so a
     * long copy holds up another file operation and not the workspace, bookmark and note writes.
     */
    opsWrites: FsWrites;
    /** The git and deposit writes in flight, so Cancel ends the one a root or a deposit runs. */
    gitRunning: RunningGit;
    /**
     * The last failed fetch of each root, set by the automatic fetch and the reader's Fetch and
     * cleared by a fetch, a pull or a sync that succeeds; the git watcher puts it on the state.
     */
    fetchFailures: FetchFailures;
    /**
     * The git credentials every git Oculus starts and every terminal is handed: the credential
     * helper's pairs for the hosts signed in to whose `sign_in` row in force names the address.
     */
    credentials: GitCredentials;
    /** The clone folders a clone is running in, so a second request for one is answered busy. */
    cloning: Set<string>;
    /** The ignored names the file browser's listings asked git for lately. */
    ignoredCache: IgnoredCache;
    /**
     * The matches of the decks' folder globs, which the snapshot build, the deck route and the deck
     * writes read through and the portfolio watcher drops a key of when its folders change.
     */
    deckGlobs: FolderGlobs;
    /**
     * The folder panel open now, as the controller that ends it, so a second request while it is
     * open is answered busy and `close` ends it.
     */
    folderPicker: PickerState;
    /** The log path found per HPC job id, kept per cluster. */
    hpcLogPaths: ClusterLogPaths;
    /** The Submit runs in flight, whose children the server's close ends. */
    hpcSubmits: SubmitState;
    /** The calendar consents in flight, minted by the connect action and taken by the callback. */
    calendarConnects: ConnectStates;
    /**
     * The folder the calendar credential files live in, resolved once for the poller and the
     * routes.
     */
    calendarDir: string;
    /** The mail consents in flight, minted by the connect action and taken by the callback. */
    mailConnects: ConnectStates;
    /** The folder the mail credential files and the triage notes live in, resolved once. */
    mailDir: string;
    /** The pacing of the literature sources and the answers kept for a repeated search. */
    literature: LiteratureDesk;
    /** The folder the one client half per provider lives in, resolved once. */
    providerDir: string;
    /** The Sign ins of the git hosts of `sign_in` that run, one per host at most. */
    gitSignIns: GitSignIns;
    /**
     * The machine's own file, the chain an account write waits on, and the re-read after one: the
     * whole file is read again, `local` and the fields above take its values, and what is built
     * from a key that changed is handed it or built again, so a row added or removed holds without
     * a restart.
     */
    accounts: AccountBook;
    /**
     * How an `https` address reaches the operating system, so the one process that opens anything
     * is this one and a test is handed a context that opens nothing.
     */
    opener: Opener;
    /**
     * How the open endpoint hands a file or a folder to the operating system, injectable the same
     * way.
     */
    openPath: PathOpener;
    /**
     * The watcher of the deposit mirrors, which publishes their git state on `mirrors` and reads a
     * mirror again after a write of the deposit route or the git route.
     */
    mirrors: MirrorsWatcher;
    /**
     * The deposit check and the reproduction check, built once for the server's life: the deposit
     * route runs them after a write and on Fetch All, and holds a mirror while it writes, and they
     * run themselves after a pause once a file of a project's code folder changes, with no fetch.
     */
    depositChecks: DepositChecks;
    /**
     * The Recover watcher: this Mac's deps with the runs inside the server (a check, an unpack),
     * and the `recover` channel it publishes.
     */
    recover: RecoverWatcher;
    /** Read the portfolio again, for a change no watched file says (a repository cloned). */
    rescan: () => void;
    /**
     * Read the sessions a page asks for besides what is read (root/watch/sessions.ts `older`);
     * settles once their payload is published.
     */
    olderSessions: (ask: OlderAsk) => Promise<void>;
    /** The random wallpaper pick, kept for the life of the process. */
    wallpaper: WallpaperMemory;
    /**
     * The drawing of every icon config/catalogs/icons.yml names, read once here and again whenever
     * the watcher publishes a config push, so a page load reads what is held rather than the disk.
     */
    icons: IconMemory;
    close(): void;
};
