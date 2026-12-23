// Layer 2, server. One short-lived tmux session per Claude account and per refresh asks Claude Code
// for its usage figures: started, sent /usage, read and killed, so nothing stays resident between
// ticks. A serialized queue per account keeps a route request and a scheduled tick from
// overlapping. The keeper of the remote folders (remote/keeper.ts) is built and closed here. The
// refresh at the start and each one after it has the keeper start the folders whose server has
// ended, once for every account together, and also when the settings hold no Claude account.

import { setTimeout as delay } from 'node:timers/promises';
import { stripVTControlCharacters } from 'node:util';
import type {
    RemoteAccount,
    RemoteFolder,
    UsageAccountConfig,
    UsageRefresher
} from '../../../data/model/index.ts';
import { usageAccountLabel } from '../../../data/sources/config.ts';
import { USAGE_PREFIX } from '../../transcripts/names.ts';
import { sendKeysArgs, startArgs, type Runner } from '../pty/sessions.ts';
import { run } from '../pty/tmux.ts';
import { claudeUsageFetchedAt } from './accounts.ts';
import { accountCommand } from './command.ts';
import { remoteFolders, type RemoteAnswer } from './remote/keeper.ts';

export const USAGE_WAIT_MS = 15_000;
export const USAGE_POLL_MS = 250;
/**
 * How long after the sheet shows the account file is given to move before the refresh counts as not
 * renewed.
 */
export const USAGE_RENEW_WAIT_MS = 3_000;
/** How long a freshly started Claude Code may take to show its prompt before /usage is typed. */
export const USAGE_START_WAIT_MS = 30_000;
const COLS = 80;
const ROWS = 24;

export type UsageRefreshReason =
    | 'login_required'
    | 'usage_limit'
    | 'offline'
    | 'prompt_missing'
    | 'start_failed'
    | 'refresh_failed';

export type UsageRefreshOptions = {
    accounts: UsageAccountConfig[];
    hub: string;
    claudeBin: string;
    model: string;
    refreshMin: number;
    /** The folder the record of the remote folders lies in. */
    stateFolder: string;
    run?: Runner;
    now?: () => number;
    pause?: (milliseconds: number) => Promise<void>;
    onChange?: () => void;
    /** Called when the remote folders changed. */
    onRemote?: () => void;
};

export type UsageRefreshWatcher = {
    ready: Promise<void>;
    refresh(label: string): Promise<boolean>;
    refreshAll(): Promise<void>;
    /**
     * Take a new period and model, which the caller has read through `refreshSettings`. A new
     * period moves the next refresh to the sooner of the one waiting and the new period from now;
     * a new model is used from the next session started, and a session already started keeps its
     * own.
     */
    set(settings: { refreshMin: number; model: string }): void;
    state: (account: UsageAccountConfig) => UsageRefresher;
    /** The folders the reader connected to Remote Control for an account, as last read. */
    remoteFolders: (account: UsageAccountConfig) => RemoteFolder[];
    /** The accounts with a connected folder that the settings do not hold, as last read. */
    remoteAccounts: () => RemoteAccount[];
    /**
     * Connect a folder of the one Claude account of a label to Remote Control; null when the label
     * is of no such account.
     */
    connectRemote(label: string, folder: string): Promise<RemoteAnswer | null>;
    /**
     * Disconnect the folder whose server runs in the terminal of this id, whichever account it is
     * of; a label would not name it, since two accounts may have one label in two workspaces.
     */
    disconnectRemote(terminal: string): Promise<RemoteAnswer>;
    close(): void;
};

function iso(now: () => number): string {
    return new Date(now()).toISOString();
}

/**
 * The tmux name of one account's refresh session; the same name every tick, so a leftover is found.
 */
export function usageSessionName(account: UsageAccountConfig): string {
    return `${USAGE_PREFIX}${usageAccountLabel(account.label)}`;
}

/**
 * The settings a usage session is started with, over those of the reader's own files: Remote
 * Control stays off, since a session linked to it is listed among the reader's own sessions in
 * Claude's apps, and a usage session is none of theirs.
 */
const USAGE_SETTINGS = JSON.stringify({ remoteControlAtStartup: false });

/** The exact detached tmux command that starts one account's Claude process. */
export function usageStartArgs(
    account: UsageAccountConfig,
    hub: string,
    claudeBin: string,
    model: string
): string[] {
    const id = `usage-${usageAccountLabel(account.label)}`;
    const command = accountCommand(account.dir, claudeBin, [
        '--settings',
        USAGE_SETTINGS,
        '--model',
        model,
        '--name',
        usageSessionName(account)
    ]);
    return startArgs(id, { kind: 'claude', cwd: hub, cols: COLS, rows: ROWS }, command);
}

function visibleCaptureArgs(account: UsageAccountConfig): string[] {
    return ['capture-pane', '-p', '-t', usageSessionName(account)];
}

/**
 * Claude Code draws its footer under the prompt, so the prompt is one of the last lines, not the
 * last.
 */
export const PROMPT_TAIL_LINES = 8;

export function hasPrompt(screen: string): boolean {
    const tail = stripVTControlCharacters(screen)
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .slice(-PROMPT_TAIL_LINES);
    return tail.some((line) => /^(?:\u276f|>)(?:\s|$)/.test(line));
}

/**
 * The usage sheet /usage opens. Its words prove the command ran even when the account file stays
 * put: Claude Code rewrites cachedUsageUtilization only once the cached one is five minutes old, so
 * a refresh inside that window changes no file and the figures stay the cached ones.
 */
export function sheetShown(screen: string): boolean {
    return /current week/i.test(stripVTControlCharacters(screen));
}

/**
 * Whether Claude Code says on its screen that the account is not logged in: its footer "Not logged
 * in", or "Login expired" in its header, both drawn beside a prompt that answers nothing.
 */
function loggedOut(screen: string): boolean {
    return /not logged in|login expired/.test(stripVTControlCharacters(screen).toLowerCase());
}

export function paneReason(screen: string): UsageRefreshReason {
    // A message on the screen names the cause even when a prompt follows it.
    const text = stripVTControlCharacters(screen).toLowerCase();
    if (loggedOut(text) || /log[ -]?in|authenticate|authentication/.test(text)) {
        return 'login_required';
    }
    if (/usage limit|rate limit|limit reached|reached your .*limit/.test(text)) {
        return 'usage_limit';
    }
    if (/offline|no internet|network|connection|connect to/.test(text)) return 'offline';
    return hasPrompt(screen) ? 'refresh_failed' : 'prompt_missing';
}

/**
 * Start the per-account queues and the configured cadence. Every tick starts and kills its own
 * session.
 */
export function watchUsageRefresh(options: UsageRefreshOptions): UsageRefreshWatcher {
    let settings = { refreshMin: options.refreshMin, model: options.model };
    const accounts = options.accounts.filter((account) => account.tool === 'claude');
    const exec = options.run ?? run;
    const now = options.now ?? Date.now;
    const pause = options.pause ?? delay;
    const noNotice = (): void => {
        // A caller that wants no notice of a change passes no function for it.
    };
    const onChange = options.onChange ?? noNotice;
    const served = remoteFolders({
        accounts,
        stateFolder: options.stateFolder,
        claudeBin: options.claudeBin,
        run: exec,
        now,
        pause: async (milliseconds) => {
            await pause(milliseconds);
        },
        onChange: options.onRemote ?? noNotice
    });
    /** The one Claude account of a label, or undefined when none or more than one has it. */
    const labelled = (label: string): UsageAccountConfig | undefined => {
        const matches = accounts.filter((account) => account.label === label);
        return matches.length === 1 ? matches[0] : undefined;
    };
    const held = new Map<string, UsageRefresher>();
    /**
     * The state each account has been down or logged out in since a tick last ran well, and since
     * when, which the `refreshing` of every tick in between does not reset.
     */
    const down = new Map<string, { state: string; reason: string; since: string }>();
    const queues = new Map<string, Promise<void>>();
    let closed = false;

    for (const account of accounts) {
        held.set(account.dir, {
            state: 'refreshing',
            since: iso(now),
            reason: '',
            lastRefresh: '',
            renewed: false
        });
    }

    const publish = (
        account: UsageAccountConfig,
        state: UsageRefresher['state'],
        reason: string,
        lastRefresh?: string,
        renewed?: boolean
    ): void => {
        const previous = held.get(account.dir);
        let since =
            previous?.state === state && previous.reason === reason ? previous.since : iso(now);
        if (state === 'down' || state === 'logged_out') {
            const outage = down.get(account.dir);
            if (outage?.state === state && outage.reason === reason) since = outage.since;
            down.set(account.dir, { state, reason, since });
        } else if (state === 'running') {
            down.delete(account.dir);
        }
        held.set(account.dir, {
            state,
            reason,
            since,
            lastRefresh: lastRefresh ?? previous?.lastRefresh ?? '',
            renewed: renewed ?? previous?.renewed ?? false
        });
        onChange();
    };

    const stop = async (account: UsageAccountConfig): Promise<void> => {
        try {
            await exec(['kill-session', '-t', usageSessionName(account)]);
        } catch {
            // No session of that name is the usual case; a tick leaves none behind.
        }
    };

    /** Whether the account was last published logged out, which its tick keeps until a login. */
    const outOf = (account: UsageAccountConfig): boolean =>
        held.get(account.dir)?.state === 'logged_out';

    const start = async (account: UsageAccountConfig): Promise<boolean> => {
        if (!outOf(account)) publish(account, 'refreshing', '');
        try {
            await exec(usageStartArgs(account, options.hub, options.claudeBin, settings.model));
            return true;
        } catch {
            publish(account, 'down', 'start_failed');
            return false;
        }
    };

    let lastScreen = '';
    const promptShown = async (account: UsageAccountConfig): Promise<boolean | null> => {
        const deadline = now() + USAGE_START_WAIT_MS;
        while (!closed) {
            lastScreen = await exec(visibleCaptureArgs(account));
            if (hasPrompt(lastScreen)) return true;
            const remaining = deadline - now();
            if (remaining <= 0) return false;
            await pause(Math.min(USAGE_POLL_MS, remaining));
        }
        return null;
    };

    const refreshed = async (account: UsageAccountConfig, sent: number): Promise<boolean> => {
        const deadline = now() + USAGE_WAIT_MS;
        while (!closed) {
            const fetched = claudeUsageFetchedAt(account.dir);
            if (fetched !== null && fetched > sent) return true;
            lastScreen = await exec(visibleCaptureArgs(account));
            if (sheetShown(lastScreen)) return true;
            const remaining = deadline - now();
            if (remaining <= 0) return false;
            await pause(Math.min(USAGE_POLL_MS, remaining));
        }
        return false;
    };

    /**
     * One refresh: a session started, the prompt awaited, /usage sent, the result read, the session
     * killed. A Claude Code that says beside its prompt that it is not logged in is sent nothing:
     * its session is killed and the account published `logged_out`, since /usage there opens a
     * sheet with no figures. An account published `logged_out` stays so while its tick reads the
     * screen, and is published `refreshing` only once the screen shows it logged in and /usage is
     * about to be sent, so the status bar does not count it as refreshing while it waits.
     */
    const one = async (account: UsageAccountConfig): Promise<void> => {
        if (closed) return;
        // A session of this name left by a crash or an earlier server is never reused.
        await stop(account);
        if (!(await start(account))) return;
        try {
            const id = `usage-${usageAccountLabel(account.label)}`;
            // Keys typed before the prompt is up are lost, so a session is given time to show it.
            const ready = await promptShown(account);
            if (ready !== true) {
                await stop(account);
                if (ready === false) publish(account, 'down', paneReason(lastScreen));
                return;
            }
            if (loggedOut(lastScreen)) {
                await stop(account);
                publish(account, 'logged_out', 'login_required');
                return;
            }
            if (outOf(account)) publish(account, 'refreshing', '');
            const sent = now();
            await exec(sendKeysArgs(id, { literal: '/usage' }));
            await exec(sendKeysArgs(id, { key: 'Enter' }));
            const fresh = await refreshed(account, sent);
            await stop(account);
            // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- close() sets the flag from another closure, which the checker's flow analysis of this one does not see
            if (closed) return;
            if (!fresh) {
                publish(account, 'down', paneReason(lastScreen));
                return;
            }
            // The sheet shows a moment before Claude Code writes the file, so the file is given a
            // short grace before the refresh is called one that renewed nothing.
            const moved = (): boolean => {
                const fetched = claudeUsageFetchedAt(account.dir);
                return fetched !== null && fetched > sent;
            };
            let renewed = moved();
            const grace = now() + USAGE_RENEW_WAIT_MS;
            // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- close() sets the flag from another closure, which the checker's flow analysis of this one does not see
            while (!renewed && !closed && now() < grace) {
                await pause(Math.min(USAGE_POLL_MS, grace - now()));
                renewed = moved();
            }
            publish(account, 'running', '', iso(now), renewed);
        } catch {
            await stop(account);
            publish(account, 'down', 'refresh_failed');
        }
    };

    const enqueue = (account: UsageAccountConfig): Promise<void> => {
        const previous = queues.get(account.dir) ?? Promise.resolve();
        const next = previous.then(
            () => one(account),
            () => one(account)
        );
        queues.set(account.dir, next);
        return next;
    };

    /**
     * Refresh the figures of `some` accounts and have the remote folders started. The figures do
     * not wait for the folders, whose turn may wait on another Oculus.
     */
    const refreshOf = async (some: readonly UsageAccountConfig[]): Promise<void> => {
        void served.renew();
        await Promise.all(some.map(enqueue));
    };
    const refreshAll = (): Promise<void> => refreshOf(accounts);

    /** The refresh waiting, one at a time, and when it runs. */
    let clock: ReturnType<typeof setTimeout> | null = null;
    let clockAt = 0;
    const arm = (at: number): void => {
        if (clock !== null) clearTimeout(clock);
        clockAt = at;
        clock = setTimeout(
            () => {
                arm(Date.now() + settings.refreshMin * 60_000);
                void refreshAll();
            },
            Math.max(0, at - Date.now())
        );
        clock.unref();
    };
    arm(Date.now() + settings.refreshMin * 60_000);
    const ready = refreshAll();

    return {
        ready,
        async refresh(label: string): Promise<boolean> {
            const account = labelled(label);
            if (account === undefined) return false;
            await refreshOf([account]);
            return true;
        },
        refreshAll,
        set(next): void {
            if (closed) return;
            const changed = next.refreshMin !== settings.refreshMin;
            settings = { refreshMin: next.refreshMin, model: next.model };
            if (changed) arm(Math.min(clockAt, Date.now() + next.refreshMin * 60_000));
        },
        state(account: UsageAccountConfig): UsageRefresher {
            const state = held.get(account.dir);
            if (state === undefined) {
                return {
                    state: 'down',
                    since: iso(now),
                    reason: 'start_failed',
                    lastRefresh: '',
                    renewed: false
                };
            }
            return { ...state };
        },
        remoteFolders: served.folders,
        remoteAccounts: served.elsewhere,
        async connectRemote(label, folder): Promise<RemoteAnswer | null> {
            const account = labelled(label);
            return account === undefined ? null : served.connect(account, folder);
        },
        disconnectRemote: (terminal) => served.disconnect(terminal),
        close(): void {
            closed = true;
            served.close();
            if (clock !== null) clearTimeout(clock);
            clock = null;
        }
    };
}
