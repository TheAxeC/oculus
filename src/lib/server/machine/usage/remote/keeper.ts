// Layer 2, server. The keeper of the folders the reader connected to Remote Control: it starts
// Claude's own server in each folder of the record (record.ts), reads how each one stands off its
// screen, and connects and disconnects one at the reader's press. It is built and closed with the
// usage refresher (usage/refresh.ts), which starts and ends no server by itself.
//
// A folder of the record is served, and started again when its server has ended, until the reader
// disconnects it, whichever workspace is open. The accounts are those of the open workspace's hubs,
// so a folder's account may not be among them: its server is started from the record alone, and it
// is shown under the label the record keeps for the account.
//
// Whatever starts or ends a server runs while this process holds the record's lock and reads the
// record again under it, so of two Oculus servers one acts at a time and neither starts a folder
// the other has just disconnected; the turns and presses of one keeper run in the order they were
// asked. A server that runs for a folder the record does not hold, which a Disconnect that failed
// or was cut short leaves, is ended at a refresh of the usage figures; until then it has a row.
//
// Nothing here answers a question Claude asks: the folder is shown as asking, and the reader
// answers on Claude's own screen.

import { statSync } from 'node:fs';
import { isAbsolute, resolve } from 'node:path';
import { groupBy, isEqual } from 'lodash-es';
import type {
    RemoteAccount,
    RemoteFolder,
    RemoteState,
    UsageAccountConfig
} from '../../../../data/model/index.ts';
import { chained, fsWrites, type LockWaits } from '../../../core/json.ts';
import { realPath } from '../../../core/paths.ts';
import { POLL_MS } from '../../pty/channel.ts';
import { sendKeysArgs, stopArgs, type Runner } from '../../pty/sessions.ts';
import { readRecord, recordFile, withRecord, writeRecord, type RemoteEntry } from './record.ts';
import { endedState, runningState } from './screen.ts';
import {
    remoteAgainArgs,
    remoteId,
    remoteScreen,
    remoteSessions,
    remoteStartArgs,
    type RemoteSession
} from './sessions.ts';

/**
 * How long Claude has after Ctrl+C to sign the folder off with its service, which takes a network
 * call or more. Its tmux session is ended when it has not gone by then.
 */
const STOP_WAIT_MS = 10_000;
/** How often the wait looks whether Claude has gone. */
const STOP_POLL_MS = 250;

/**
 * The waits for the record's lock, which another Oculus holds while it ends and starts servers. How
 * long a hold lasts grows with the servers it ends, so the wait has no bound. A holder renews the
 * lock every second (`withRecord`), so one that runs is not overtaken, and a lock not renewed for a
 * minute is one its holder left, whatever process or machine it names.
 */
const LOCK_WAITS: LockWaits = {
    retryMs: 100,
    waitMs: Number.POSITIVE_INFINITY,
    staleMs: 60_000,
    tellWait: false,
    renewed: true
};

const CONNECTING: RemoteState = { state: 'connecting' };

/**
 * Why a press was refused: a folder that is not there, a record that does not read or cannot be
 * written, or a server tmux did not end.
 */
type RemoteRefusal = 'bad folder' | 'record unreadable' | 'record unwritable' | 'not stopped';

/** The answer of a press: done, or why not, with the system's own words for it, '' for none. */
export type RemoteAnswer = { ok: true } | { ok: false; refusal: RemoteRefusal; said: string };

type RemoteOptions = {
    accounts: UsageAccountConfig[];
    /** The folder the record lies in. */
    stateFolder: string;
    claudeBin: string;
    run: Runner;
    now: () => number;
    pause: (milliseconds: number) => Promise<void>;
    /** Called when a folder is added or taken out, or stands otherwise than it was shown. */
    onChange: () => void;
};

export type RemoteFolders = {
    /** The folders of an account as they were read last, in the order they were added. */
    folders: (account: UsageAccountConfig) => RemoteFolder[];
    /** The folders of the accounts the settings do not hold, by account, as they were read last. */
    elsewhere: () => RemoteAccount[];
    /** Start the server of each folder of the record whose server has ended or is not there. */
    renew(): Promise<void>;
    /** Add a folder and start its server. */
    connect(account: UsageAccountConfig, folder: string): Promise<RemoteAnswer>;
    /** Take the folder whose server has this terminal id out and end its server. */
    disconnect(terminal: string): Promise<RemoteAnswer>;
    close(): void;
};

function isFolder(path: string): boolean {
    try {
        return statSync(path).isDirectory();
    } catch {
        return false;
    }
}

function messageOf(error: unknown): string {
    return (error instanceof Error ? error.message : String(error)).trim();
}

/** Whether two paths name one folder, links and letter case resolved by the file system. */
function sameFolder(one: string, two: string): boolean {
    return one === two || (realPath(one, true) ?? one) === (realPath(two, true) ?? two);
}

function idOf(entry: Pick<RemoteEntry, 'account' | 'folder'>): string {
    return remoteId(entry.account, entry.folder);
}

function refusedFor(refusal: RemoteRefusal, said = ''): RemoteAnswer {
    return { ok: false, refusal, said };
}

/** Keep the folders of the record; `accounts` are the Claude accounts the settings hold. */
export function remoteFolders(options: RemoteOptions): RemoteFolders {
    const { accounts, claudeBin, run: exec, now, pause, onChange } = options;
    const file = recordFile(options.stateFolder);
    /** The account of the settings whose folder this is, undefined when they hold none. */
    const accountOf = (dir: string): UsageAccountConfig | undefined =>
        accounts.find((one) => one.dir === dir);
    /** The ids whose last start tmux refused. */
    const notStarted = new Set<string>();
    let closed = false;

    /** The rows as they were last read, each with its account's folder and label. */
    let rows: { account: string; label: string; row: RemoteFolder }[] = (
        readRecord(file) ?? []
    ).map((entry) => ({
        account: entry.account,
        label: entry.label,
        row: { folder: entry.folder, terminal: idOf(entry), ...CONNECTING }
    }));

    const sessionsNow = (): Promise<RemoteSession[] | null> => remoteSessions(file, exec, pause);

    /** How a folder stands, from its session; `shown` is how it stood when it was read last. */
    const stateOf = async (
        entry: RemoteEntry,
        session: RemoteSession | undefined,
        shown: RemoteState | undefined
    ): Promise<RemoteState> => {
        const running = session?.ended === false;
        if (!running && !isFolder(entry.folder)) {
            return { state: 'ended', why: 'folder_gone', said: '' };
        }
        if (session === undefined) {
            const why = notStarted.has(idOf(entry)) ? 'not_started' : 'not_running';
            return { state: 'ended', why, said: '' };
        }
        const screen = await remoteScreen(session, exec);
        if (screen === null) return shown ?? CONNECTING;
        return running ? runningState(screen) : endedState(screen, session.status);
    };

    /** Take the rows of the record and of the servers that run beside it, and publish a change. */
    const read = async (): Promise<void> => {
        const sessions = await sessionsNow();
        // A list tmux did not give says nothing of the folders, so they stay as they were shown.
        if (sessions === null) return;
        const entries = readRecord(file) ?? [];
        const listed = new Set(entries.map(idOf));
        const beside = sessions.filter((one) => !one.ended && !listed.has(one.id));
        const before = new Map(rows.map((one) => [one.row.terminal, one.row]));
        const next: typeof rows = [];
        for (const entry of [...entries, ...beside.map((one) => one.mark)]) {
            const { account, label, folder } = entry;
            const id = idOf(entry);
            const session = sessions.find((one) => one.id === id);
            const state = await stateOf(entry, session, before.get(id));
            next.push({ account, label, row: { folder, terminal: id, ...state } });
        }
        if (closed || isEqual(next, rows)) return;
        rows = next;
        onChange();
    };

    /** The reads in order, one at a time, so an older read never overwrites a newer one. */
    let reading: Promise<void> = Promise.resolve();
    const look = (): Promise<void> => {
        reading = reading
            .then(() => (closed ? undefined : read()))
            .catch((error: unknown) => console.error(`remote control: ${messageOf(error)}`));
        return reading;
    };

    /** Start the server of a folder, in its session's pane when its Claude ended there. */
    const start = async (entry: RemoteEntry, session: RemoteSession | undefined): Promise<void> => {
        if (session?.ended === false || !isFolder(entry.folder)) return;
        const args = session === undefined ? remoteStartArgs : remoteAgainArgs;
        try {
            await exec(args({ record: file, ...entry }, claudeBin));
            notStarted.delete(idOf(entry));
        } catch {
            notStarted.add(idOf(entry));
        }
    };

    /** Whether the Claude of a session has gone; a list tmux did not give does not say so. */
    const gone = async (id: string): Promise<boolean> => {
        const sessions = await sessionsNow();
        return sessions !== null && sessions.find((one) => one.id === id)?.ended !== false;
    };

    /**
     * End a session: Ctrl+C, as Claude's own screen says, the wait for Claude to go, then the tmux
     * session. Answers null once tmux lists it no more, or else what tmux said, '' for nothing.
     */
    const stop = async (session: RemoteSession): Promise<string | null> => {
        let said = '';
        try {
            if (!session.ended) {
                await exec(sendKeysArgs(session.id, { key: 'C-c' }));
                const deadline = now() + STOP_WAIT_MS;
                while (!(await gone(session.id)) && now() < deadline) await pause(STOP_POLL_MS);
            }
        } catch (error) {
            said = messageOf(error);
        }
        try {
            await exec(stopArgs(session.id));
        } catch (error) {
            said = messageOf(error);
        }
        const left = await sessionsNow();
        return left?.some((one) => one.id === session.id) === false ? null : said;
    };

    /**
     * End the sessions the record does not hold and start the folders it does, then give each
     * account the label the settings hold for it, last, since a record that cannot be written stops
     * no start.
     */
    const settle = async (): Promise<void> => {
        const entries = readRecord(file);
        const sessions = await sessionsNow();
        if (entries === null || sessions === null) return;
        const ids = new Set(entries.map(idOf));
        for (const session of sessions.filter((one) => !ids.has(one.id))) {
            const said = await stop(session);
            if (said !== null) {
                console.error(`remote control: ${session.mark.folder} is not ended: ${said}`);
            }
        }
        for (const entry of entries) {
            const id = idOf(entry);
            await start(
                entry,
                sessions.find((one) => one.id === id)
            );
        }
        const named = entries.map((one) => ({
            ...one,
            label: accountOf(one.account)?.label ?? one.label
        }));
        if (!isEqual(named, entries)) writeRecord(file, named);
    };

    /** The turns and presses in the order asked, one at a time, so none races another's lock. */
    const queue = fsWrites();
    const inOrder = <T>(work: () => Promise<T>): Promise<T> =>
        chained(queue, () => withRecord(file, LOCK_WAITS, work));

    /**
     * A refresh's turn, over the whole record. One that waits when the keeper is closed does
     * nothing.
     */
    const turn = async (): Promise<void> => {
        try {
            await inOrder(async () => {
                if (!closed) await settle();
            });
        } catch (error) {
            console.error(`remote control: ${messageOf(error)}`);
        }
        await look();
    };

    /**
     * A press of the reader's, answered with why it was refused when it was. One that waits when
     * the keeper is closed is carried out all the same, since the reader asked for it.
     */
    const press = async (
        work: (entries: RemoteEntry[]) => Promise<RemoteAnswer>
    ): Promise<RemoteAnswer> => {
        let answer: RemoteAnswer;
        try {
            answer = await inOrder(() => {
                const entries = readRecord(file);
                return entries === null
                    ? Promise.resolve(refusedFor('record unreadable', file))
                    : work(entries);
            });
        } catch (error) {
            answer = refusedFor('record unwritable', messageOf(error));
        }
        await look();
        return answer;
    };

    let clock: ReturnType<typeof setTimeout> | null = null;
    /** Read the folders at once and at the period of the terminals channel, tmux only for any. */
    const poll = (): void => {
        const any = rows.length > 0 || (readRecord(file) ?? []).length > 0;
        void (any ? look() : Promise.resolve()).then(() => {
            if (closed) return;
            clock = setTimeout(poll, POLL_MS);
            clock.unref();
        });
    };
    poll();

    return {
        folders: (account) =>
            rows.filter((one) => one.account === account.dir).map((one) => one.row),
        elsewhere: () =>
            Object.entries(
                groupBy(
                    rows.filter((one) => accountOf(one.account) === undefined),
                    'account'
                )
            ).map(([dir, held]) => ({
                label: held[0].label,
                dir,
                folders: held.map((one) => one.row)
            })),
        renew: turn,
        connect(account, asked) {
            if (!isAbsolute(asked) || !isFolder(asked)) {
                return Promise.resolve(refusedFor('bad folder'));
            }
            const folder = resolve(asked);
            return press(async (entries) => {
                const held = entries.find(
                    (one) => one.account === account.dir && sameFolder(one.folder, folder)
                );
                const entry = held ?? { account: account.dir, label: account.label, folder };
                if (held === undefined) writeRecord(file, [...entries, entry]);
                const id = idOf(entry);
                await start(
                    entry,
                    (await sessionsNow())?.find((one) => one.id === id)
                );
                return { ok: true };
            });
        },
        disconnect: (terminal) =>
            press(async (entries) => {
                const kept = entries.filter((one) => idOf(one) !== terminal);
                const recorded = kept.length < entries.length;
                if (recorded) writeRecord(file, kept);
                const sessions = await sessionsNow();
                if (sessions === null) return refusedFor('not stopped');
                const session = sessions.find((one) => one.id === terminal);
                if (session === undefined)
                    return recorded ? { ok: true } : refusedFor('bad folder');
                const said = await stop(session);
                return said === null ? { ok: true } : refusedFor('not stopped', said);
            }),
        close(): void {
            closed = true;
            if (clock !== null) clearTimeout(clock);
        }
    };
}
