// Layer 2, server. Watch usage snapshots and session changes, debounce one rebuild, and publish the
// complete usage channel. Claude status folders are watched here. The owning context injects its
// session watcher signal for Codex rollout changes.
//
// The debounce is lodash's, with a quiet (USAGE_DEBOUNCE) and a maximum wait (USAGE_MAX_WAIT) so a
// source written more often than the quiet is still rebuilt. It is handed a function that starts
// the rebuild and returns at once, since lodash does not wait on a promise. A rebuild runs in a
// worker thread held here (machine/threads/held.ts): the thread folds the transcripts and then
// reads every file behind the accounts' rows. When it has answered, the server's thread joins that
// answer with the plan labels, the refresher's state and the remote folders, which live here and
// read no file, and publishes the payload; a change of the remote folders joins and publishes the
// last answer again (`rejoin`). At most one rebuild runs and one waits, which every refresh in that
// time joins, so a fold slower than the maximum wait under steady writes leaves one rebuild queued,
// built from what is on disk when it starts, not one per maximum wait.

import { mkdirSync, watch } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { debounce as debounced } from 'lodash-es';
import type {
    RemoteAccount,
    RemoteFolder,
    UsageAccountConfig,
    UsagePayload,
    UsageRefresher
} from '../../../data/model/index.ts';
import type { Hub } from '../../core/channels.ts';
import { ownFolder } from '../lsp/servers.ts';
import { HeldWorker } from '../threads/held.ts';
import { claudeAccountFile } from '../../transcripts/account-file.ts';
import { defaultUsageRoot, joinUsageAccounts, type UsageTiers } from './accounts.ts';
import type { FoldAnswer, FoldAsk } from './transcripts.ts';

/** Milliseconds of quiet after the last change before one rebuild starts. */
export const USAGE_DEBOUNCE = 500;
/**
 * Milliseconds the first change of a burst waits at most for its rebuild, however often changes
 * keep coming. Each change restarts the quiet, so a transcript or a status folder written more
 * often than the quiet would otherwise hold the usage channel back for as long as it is written.
 */
export const USAGE_MAX_WAIT = 2 * USAGE_DEBOUNCE;
/**
 * A quiet hour still moves the reset durations and the live cutoff, so the payload is rebuilt on a
 * clock too.
 */
export const USAGE_INTERVAL = 60_000;

export type UsageWatchOptions = {
    accounts: UsageAccountConfig[];
    tiers: UsageTiers;
    usageRoot?: string;
    debounce?: number;
    now?: () => number;
    /** The hidden Claude session state attached to each Claude account in the payload. */
    refresherFor?: (account: UsageAccountConfig) => UsageRefresher;
    /** The remote folders of each Claude account in the payload. */
    remoteFor?: (account: UsageAccountConfig) => RemoteFolder[];
    /** The accounts with a remote folder that are not among `accounts`. */
    remoteElsewhere?: () => RemoteAccount[];
    /** Milliseconds between clock-driven rebuilds; the debounce coalesces one with a file event. */
    interval?: number;
    /** Folder watcher override for tests; production uses node:fs watch. */
    watchFolder?: (
        folder: string,
        changed: (filename: string | Buffer | null) => void
    ) => { close(): void };
    /** Subscribe to rescans from the sessions watcher owned by this context. */
    onSessionsChange?: (listener: () => void) => () => void;
};
export type UsageWatcher = {
    refresh(): Promise<void>;
    /** Publish what the last rebuild read again, joined with what the server holds now. */
    rejoin(): void;
    /** Take new plan labels; a changed map publishes the usage again with them. */
    setTiers(tiers: Record<string, string>): void;
    close(): void;
};

function reason(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
}

/** Whether two maps of plan id to label hold the same labels. */
function sameTiers(one: Record<string, string>, two: Record<string, string>): boolean {
    const ids = Object.keys(one);
    return ids.length === Object.keys(two).length && ids.every((id) => one[id] === two[id]);
}

/**
 * The Usage watcher reads all sources as one snapshot and uses the sessions watcher's change signal
 * for transcripts.
 */
export function watchUsage(hub: Hub, options: UsageWatchOptions): UsageWatcher {
    const debounce = options.debounce ?? USAGE_DEBOUNCE;
    const interval = options.interval ?? USAGE_INTERVAL;
    const now = options.now ?? Date.now;
    const usageRoot = options.usageRoot ?? defaultUsageRoot();
    const watchFolder =
        options.watchFolder ??
        ((folder: string, changed: (filename: string | Buffer | null) => void) =>
            watch(folder, { recursive: false }, (_event, filename) => changed(filename)));
    let tiers = options.tiers;
    const handles: { close(): void }[] = [];
    let closed = false;
    /**
     * What the rebuild that runs asked of the thread; its accounts are a copy, so the answer's rows
     * pair with them in order.
     */
    let asked: FoldAsk = { accounts: [], now: 0, usageRoot };
    /** The last rebuild's answer and what it was asked; null until one has answered. */
    let last: { answer: FoldAnswer; asked: FoldAsk } | null = null;

    const rejoin = (): void => {
        if (closed || last === null) return;
        const payload: UsagePayload = {
            accounts: joinUsageAccounts(
                last.answer.accounts,
                last.asked.accounts,
                tiers,
                options.refresherFor,
                options.remoteFor
            ),
            days: last.answer.fold.rows,
            remote: options.remoteElsewhere?.() ?? [],
            builtAt: new Date(last.asked.now).toISOString()
        };
        hub.publish('usage', payload);
    };

    const folds = new HeldWorker<'fold', FoldAsk, FoldAnswer>({
        file: join(ownFolder(), 'src/lib/server/machine/usage/fold-worker.ts'),
        request: () => {
            asked = { accounts: [...options.accounts], now: now(), usageRoot };
            return asked;
        },
        join: (waiting) => waiting,
        answered: (answer) => {
            last = { answer, asked };
            rejoin();
        },
        failed: (why) => console.error(`usage watch: cannot rebuild: ${why}`)
    });

    /**
     * Rebuild now when none runs, else with the one rebuild that waits for it; settles when that
     * rebuild has ended, whichever way.
     */
    const refresh = (): Promise<void> => folds.ask('fold');

    const queued = debounced(
        () => {
            void refresh();
        },
        debounce,
        { maxWait: USAGE_MAX_WAIT }
    );

    const queue = (): void => {
        if (closed) return;
        queued();
    };

    const open = (folder: string, changed: (filename: string | Buffer | null) => boolean): void => {
        try {
            handles.push(
                watchFolder(folder, (filename) => {
                    if (changed(filename)) queue();
                })
            );
        } catch (error) {
            console.error(`usage watch: cannot watch ${folder}: ${reason(error)}`);
        }
    };

    for (const account of options.accounts) {
        if (account.tool === 'claude') {
            const folder = join(usageRoot, basename(account.dir));
            try {
                mkdirSync(folder, { recursive: true });
                open(folder, () => true);
            } catch (error) {
                console.error(`usage watch: cannot create ${folder}: ${reason(error)}`);
            }
            const accountFile = claudeAccountFile(account.dir);
            open(dirname(accountFile), (filename) =>
                filename === null ? true : String(filename) === basename(accountFile)
            );
            continue;
        }
    }

    const offSessions =
        options.onSessionsChange?.(queue) ??
        (() => {
            // Nothing subscribed, so there is nothing to unsubscribe.
        });
    const clock = setInterval(queue, interval);
    clock.unref();
    void refresh();
    return {
        refresh,
        rejoin,
        setTiers(next): void {
            if (closed || sameTiers(tiers, next)) return;
            tiers = { ...next };
            void refresh();
        },
        close(): void {
            closed = true;
            offSessions();
            clearInterval(clock);
            queued.cancel();
            folds.close();
            for (const handle of handles) handle.close();
            handles.length = 0;
        }
    };
}
