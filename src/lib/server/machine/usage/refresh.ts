// Layer 2, server. One short-lived tmux session per Claude account and per refresh (session.ts)
// asks Claude Code for its usage figures: started in a folder the account trusts where there is one
// (start-folder.ts), sent /usage, read and killed, so nothing stays resident between ticks. The
// checks of an account run one after the other, so a route request and a scheduled tick do not
// overlap.
//
// A Claude that asks a question before it takes a prompt, as remote/screen.ts tells one, is typed
// nothing. The account is published `asking`, the session stays for the reader to answer it in a
// terminal tab, and the check goes on in it once Claude takes a prompt. While the question stands,
// a refresh asked for only looks at it again, since a second session would ask the same.
//
// Each refresher has a session of its own for an account, told by an identity made for the
// refresher, since a rebuild and a restart of the dev server run two refreshers in one process. No
// other refresher types into it, or ends it while the process it is of runs. A server that is
// killed leaves its sessions behind, and the next check of any server on the same tmux ends them.
//
// The keeper of the remote folders (remote/keeper.ts) is built and closed here. The refresh at the
// start and each one after it has the keeper start the folders whose server has ended, once for
// every account together, and also when the settings hold no Claude account.

import { randomUUID } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';
import { stripVTControlCharacters } from 'node:util';
import { noop, once } from 'lodash-es';
import type {
    RemoteAccount,
    RemoteFolder,
    UsageAccountConfig,
    UsageRefresher
} from '../../../data/model/index.ts';
import { processRuns } from '../../core/json.ts';
import { sameFolder } from '../../core/paths.ts';
import { POLL_MS } from '../pty/channel.ts';
import { sendKeysArgs, stopArgs, type Runner } from '../pty/sessions.ts';
import { run } from '../pty/tmux.ts';
import { claudeUsageFetchedAt } from './accounts.ts';
import { remoteFolders, type RemoteAnswer } from './remote/keeper.ts';
import { standing } from './remote/screen.ts';
import { wholeScreen } from './remote/sessions.ts';
import { usageId, usageSessions, usageStartArgs, viewedScreen } from './session.ts';
import { startPlace, type StartPlace, type StartWorkspace } from './start-folder.ts';

export const USAGE_WAIT_MS = 15_000;
export const USAGE_POLL_MS = 250;
/**
 * How long after the sheet shows the account file is given to move before the refresh counts as not
 * renewed.
 */
export const USAGE_RENEW_WAIT_MS = 3_000;
/**
 * How long a freshly started Claude Code may take to show its prompt before /usage is typed, or a
 * question, which waits for the reader with no limit.
 */
export const USAGE_START_WAIT_MS = 30_000;

export type UsageRefreshReason =
    | 'login_required'
    | 'usage_limit'
    | 'offline'
    | 'prompt_missing'
    | 'question_refused'
    | 'start_failed'
    | 'refresh_failed';

export type UsageRefreshOptions = {
    accounts: UsageAccountConfig[];
    /** The open workspace, read at each start of a check and at each look at a question. */
    workspace: () => StartWorkspace;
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
    /** End the session of every check that runs, and start and publish nothing more. */
    close(): void;
};

/** The checks of one account: one runs at a time, and the others asked for wait behind it. */
type Lane = {
    account: UsageAccountConfig;
    /** What answers whoever asked for the check that runs. */
    answer: () => void;
    /** What answers whoever asked for each check that waits, in the order asked. */
    waiting: (() => void)[];
    busy: boolean;
    /** Whether the check that runs waits for the reader to answer Claude's question. */
    asking: boolean;
    /** Look at the question now rather than at its next look. */
    wake: () => void;
    /** End the session of the check that runs, once however often it is asked. */
    end: () => Promise<void>;
    /** The session's screen as it was read last. */
    screen: string;
};

/** The end of a lane that has no session. */
const nothingToEnd = (): Promise<void> => Promise.resolve();

function iso(now: () => number): string {
    return new Date(now()).toISOString();
}

/**
 * Whether a check that started at `from` is to start anew, since by now it would start at `to`:
 * in another folder, or, for the question about trust, in one the account has come to trust.
 */
function moved(from: StartPlace, to: StartPlace, trust: boolean): boolean {
    return !sameFolder(from.folder, to.folder) || (trust && to.trusted && !from.trusted);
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
    return standing(screen).state === 'ready' ? 'refresh_failed' : 'prompt_missing';
}

/**
 * Start the checks of each account and the configured cadence. Every tick starts and kills its own
 * session, but for a tick that finds a question of Claude's waiting for its answer.
 */
export function watchUsageRefresh(options: UsageRefreshOptions): UsageRefreshWatcher {
    let settings = { refreshMin: options.refreshMin, model: options.model };
    const accounts = options.accounts.filter((account) => account.tool === 'claude');
    const exec = options.run ?? run;
    const refresher = randomUUID();
    const now = options.now ?? Date.now;
    const pause = options.pause ?? delay;
    const onChange = options.onChange ?? noop;
    const served = remoteFolders({
        accounts,
        stateFolder: options.stateFolder,
        claudeBin: options.claudeBin,
        run: exec,
        now,
        pause: async (milliseconds) => {
            await pause(milliseconds);
        },
        onChange: options.onRemote ?? noop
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
    const lanes = new Map<string, Lane>();
    let closed = false;

    for (const account of accounts) {
        held.set(account.dir, {
            state: 'refreshing',
            since: iso(now),
            reason: '',
            lastRefresh: '',
            renewed: false
        });
        lanes.set(account.dir, {
            account,
            answer: noop,
            waiting: [],
            busy: false,
            asking: false,
            wake: noop,
            end: nothingToEnd,
            screen: ''
        });
    }

    /** The terminal id of this refresher's session for an account. */
    const idOf = (account: UsageAccountConfig): string =>
        usageId({ account: account.dir, refresher });

    const publish = (
        account: UsageAccountConfig,
        state: UsageRefresher['state'],
        reason: string,
        lastRefresh?: string,
        renewed?: boolean
    ): void => {
        if (closed) return;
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
            renewed: renewed ?? previous?.renewed ?? false,
            ...(state === 'asking' ? { terminal: idOf(account) } : {})
        });
        onChange();
    };

    const stop = async (id: string): Promise<void> => {
        try {
            await exec(stopArgs(id));
        } catch {
            // The session may have ended by itself.
        }
    };

    /** Whether the account was last published logged out, which its tick keeps until a login. */
    const outOf = (account: UsageAccountConfig): boolean =>
        held.get(account.dir)?.state === 'logged_out';

    const placeOf = (account: UsageAccountConfig): StartPlace =>
        startPlace(account.dir, options.workspace());

    /**
     * End the sessions no check needs any more: those of a server that no longer runs, of whatever
     * account, and one this refresher has left for `account`.
     */
    const clear = async (account: UsageAccountConfig): Promise<void> => {
        const sessions = (await usageSessions(exec, pause)) ?? [];
        const left = sessions.filter(
            ({ mark }) =>
                !processRuns(mark.server) ||
                (mark.refresher === refresher && mark.account === account.dir)
        );
        await Promise.all(left.map(({ id }) => stop(id)));
    };

    /**
     * Start the session of a check, and answer where it started. Null when tmux started none, and
     * once closed.
     */
    const begin = async (lane: Lane): Promise<StartPlace | null> => {
        const { account } = lane;
        await clear(account);
        if (closed) return null;
        const place = placeOf(account);
        const claude = { bin: options.claudeBin, model: settings.model };
        try {
            await exec(usageStartArgs(account, refresher, place.folder, claude));
        } catch {
            publish(account, 'down', 'start_failed');
            return null;
        }
        lane.end = once(() => stop(idOf(account)));
        return place;
    };

    /**
     * Publish the question the check has met, and answer who asked for this check and for those
     * behind it, which would otherwise wait for the reader.
     */
    const ask = (lane: Lane): void => {
        lane.asking = true;
        publish(lane.account, 'asking', '');
        for (const answer of [lane.answer, ...lane.waiting.splice(0)]) answer();
    };

    /** Wait for the next look at a question, which a refresh asked for and `close` cut short. */
    const untilLook = async (lane: Lane): Promise<void> => {
        if (closed) return;
        const woken = new Promise<void>((wake) => (lane.wake = wake));
        await Promise.race([pause(POLL_MS), woken]);
    };

    /**
     * Wait for the prompt of a session started at `from`: `ready` once it stands, and `late` when
     * it does not in time. A question is waited out: `refused` when Claude ends with it, and `anew`
     * when the check is to start anew. Null once closed.
     */
    const prompted = async (
        lane: Lane,
        from: StartPlace
    ): Promise<'ready' | 'late' | 'refused' | 'anew' | null> => {
        const { account } = lane;
        const id = idOf(account);
        const deadline = now() + USAGE_START_WAIT_MS;
        while (!closed) {
            // Read before the screen, so a question answered in between is off the screen by then.
            const place = lane.asking ? placeOf(account) : null;
            try {
                lane.screen = await wholeScreen(id, exec);
            } catch (error) {
                if (place === null) throw error;
                // Once tmux gives a list without the session, Claude has ended with its question.
                const sessions = await usageSessions(exec, pause);
                if (sessions?.every((one) => one.id !== id) === true) return 'refused';
                await untilLook(lane);
                continue;
            }
            const read = standing(lane.screen);
            if (read.state === 'ready') return 'ready';
            if (read.state === 'asking') {
                if (place === null) ask(lane);
                else if (moved(from, place, read.trust)) return 'anew';
            }
            if (lane.asking) {
                await untilLook(lane);
                continue;
            }
            const remaining = deadline - now();
            if (remaining <= 0) return 'late';
            await pause(Math.min(USAGE_POLL_MS, remaining));
        }
        return null;
    };

    const refreshed = async (lane: Lane, sent: number): Promise<boolean> => {
        const { account } = lane;
        const deadline = now() + USAGE_WAIT_MS;
        while (!closed) {
            const fetched = claudeUsageFetchedAt(account.dir);
            if (fetched !== null && fetched > sent) return true;
            lane.screen = await viewedScreen(idOf(account), exec);
            if (sheetShown(lane.screen)) return true;
            const remaining = deadline - now();
            if (remaining <= 0) return false;
            await pause(Math.min(USAGE_POLL_MS, remaining));
        }
        return false;
    };

    /**
     * One check: a session started, the prompt awaited, /usage sent, the result read, the session
     * killed. A Claude Code that says beside its prompt that it is not logged in is sent nothing:
     * its session is killed and the account published `logged_out`, since /usage there opens a
     * sheet with no figures. An account published `logged_out` stays so while its tick reads the
     * screen, and is published `refreshing` only once the screen shows it logged in and /usage is
     * about to be sent, so the status bar does not count it as refreshing while it waits. Answers
     * whether the check is to start anew.
     */
    const one = async (lane: Lane): Promise<boolean> => {
        const { account } = lane;
        if (closed) return false;
        if (!outOf(account)) publish(account, 'refreshing', '');
        try {
            const from = await begin(lane);
            if (from === null) return false;
            // Keys typed before the prompt is up are lost, so a session is given time to show it.
            const shown = await prompted(lane, from);
            lane.asking = false;
            if (shown === 'refused') {
                publish(account, 'down', 'question_refused');
                return false;
            }
            if (shown !== 'ready') {
                await lane.end();
                if (shown === 'late') publish(account, 'down', paneReason(lane.screen));
                return shown === 'anew';
            }
            // The part in view alone, since a login made at a question leaves the words above it.
            const id = idOf(account);
            if (loggedOut(await viewedScreen(id, exec))) {
                await lane.end();
                publish(account, 'logged_out', 'login_required');
                return false;
            }
            if (held.get(account.dir)?.state !== 'refreshing') publish(account, 'refreshing', '');
            const sent = now();
            await exec(sendKeysArgs(id, { literal: '/usage' }));
            await exec(sendKeysArgs(id, { key: 'Enter' }));
            const fresh = await refreshed(lane, sent);
            await lane.end();
            if (!fresh) {
                publish(account, 'down', paneReason(lane.screen));
                return false;
            }
            // The sheet shows a moment before Claude Code writes the file, so the file is given a
            // short grace before the refresh is called one that renewed nothing.
            const written = (): boolean => {
                const fetched = claudeUsageFetchedAt(account.dir);
                return fetched !== null && fetched > sent;
            };
            let renewed = written();
            const grace = now() + USAGE_RENEW_WAIT_MS;
            // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- close() sets the flag from another closure, which the checker's flow analysis of this one does not see
            while (!renewed && !closed && now() < grace) {
                await pause(Math.min(USAGE_POLL_MS, grace - now()));
                renewed = written();
            }
            publish(account, 'running', '', iso(now), renewed);
        } catch {
            lane.asking = false;
            await lane.end();
            publish(account, 'down', 'refresh_failed');
        }
        return false;
    };

    /** Run the checks asked for one after the other, each answered when it is over. */
    const work = async (lane: Lane): Promise<void> => {
        lane.busy = true;
        for (let next = lane.waiting.shift(); next !== undefined; next = lane.waiting.shift()) {
            lane.answer = next;
            let anew = true;
            while (anew) anew = await one(lane);
            // Whatever holds the id from here on is no session of this check.
            lane.end = nothingToEnd;
            next();
        }
        lane.busy = false;
    };

    /**
     * Ask for a check of an account. While a question stands there is none to add: the question is
     * looked at now, and whoever asked is answered at once.
     */
    const enqueue = (account: UsageAccountConfig): Promise<void> => {
        const lane = lanes.get(account.dir);
        if (lane === undefined) return Promise.resolve();
        if (lane.asking) {
            lane.wake();
            return Promise.resolve();
        }
        return new Promise((answer) => {
            lane.waiting.push(answer);
            if (!lane.busy) void work(lane);
        });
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
            for (const lane of lanes.values()) {
                void lane.end();
                lane.wake();
            }
        }
    };
}
