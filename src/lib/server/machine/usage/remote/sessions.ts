// Layer 2, server. The tmux sessions that serve the remote folders: one per account and folder,
// running `claude remote-control` in the folder. A session's id follows from the account and the
// folder alone, so every Oculus server of the machine names one folder's session alike, and tmux
// refuses a second one beside it. The session carries the mark of what it serves
// (pty/start/remote-mark.ts) and keeps its pane once Claude has ended, so its last words are read.

import { createHash } from 'node:crypto';
import { basename } from 'node:path';
import { NO_SERVER_CONFIRM_MS, NO_SERVER_CONFIRMS } from '../../pty/channel.ts';
import { sessionName } from '../../pty/panes/target.ts';
import { quietEndArgs } from '../../pty/panes/task-mark.ts';
import { NAME_OPTION, startArgs, type Runner } from '../../pty/sessions.ts';
import { shellWord } from '../../pty/shell-word.ts';
import {
    parseRemoteMark,
    remoteOption,
    REMOTE_OPTION,
    type RemoteMark
} from '../../pty/start/remote-mark.ts';
import { noServer } from '../../pty/tmux.ts';
import { accountCommand } from '../command.ts';

/** Serve one folder, sessions started in that folder and none made for the server itself. */
const SERVE = ['remote-control', '--spawn=same-dir', '--no-create-session-in-dir'];

/**
 * The size of the screen until a tab shows it, with room for the QR code Claude can draw, the lines
 * below it that its state is read from, and sessions listed under those. The state does not hang on
 * it, since the history is read as well (`remoteScreen`).
 */
const COLS = 120;
const ROWS = 60;

/** One session that serves a remote folder, or served it: `ended` once its Claude has ended. */
export type RemoteSession = {
    id: string;
    mark: RemoteMark;
    ended: boolean;
    /** The status Claude ended with; null while it runs, or when tmux names none. */
    status: number | null;
};

/** The terminal id of the session that serves a folder for an account. */
export function remoteId(account: string, folder: string): string {
    const digest = createHash('sha256').update(`${account}\u0000${folder}`).digest('hex');
    return `${digest.slice(0, 6)}-claude`;
}

/**
 * The shell line of a session. The shell enters the folder itself: tmux opens the home folder in
 * place of one that is gone, and home is never served for it.
 */
function serveLine(mark: RemoteMark, claudeBin: string): string {
    const command = accountCommand(mark.account, claudeBin, SERVE);
    return `cd ${shellWord(mark.folder)} && exec ${command}`;
}

/** The arguments that start the session of a folder. */
export function remoteStartArgs(mark: RemoteMark, claudeBin: string): string[] {
    const id = remoteId(mark.account, mark.folder);
    const name = basename(mark.folder);
    // A terminal's name is one field of a tab-separated line, which a control character would cut.
    // eslint-disable-next-line no-control-regex
    const named = name === '' || /[\u0000-\u001f\u007f]/.test(name) ? [] : [name];
    return [
        ...startArgs(
            id,
            { kind: 'claude', cwd: '/', cols: COLS, rows: ROWS },
            serveLine(mark, claudeBin),
            {
                options: [
                    ...named.map((one): [string, string] => [NAME_OPTION, one]),
                    [REMOTE_OPTION, remoteOption(mark)],
                    ['remain-on-exit', 'on']
                ]
            }
        ),
        ...quietEndArgs(sessionName(id))
    ];
}

/**
 * The arguments that run Claude again in the pane of a session whose Claude has ended, so a tab
 * that shows it goes on. tmux refuses it for a pane whose program still runs. It keeps the pane's
 * history, which is emptied in the same call, so nothing the ended Claude wrote is read as the new
 * one's.
 */
export function remoteAgainArgs(mark: RemoteMark, claudeBin: string): string[] {
    const session = sessionName(remoteId(mark.account, mark.folder));
    return [
        ...['respawn-pane', '-t', session, serveLine(mark, claudeBin)],
        ...[';', 'clear-history', '-t', session]
    ];
}

const LIST_FORMAT = [
    '#{session_name}',
    '#{pane_dead}',
    '#{pane_dead_status}',
    `#{${REMOTE_OPTION}}`
].join('\t');

/** The session a line of the list names, or null for one that `record` did not start. */
function parseSession(line: string, record: string): RemoteSession | null {
    const [session = '', dead = '', status = '', value = ''] = line.split('\t');
    const mark = parseRemoteMark(value);
    if (mark?.record !== record) return null;
    const id = remoteId(mark.account, mark.folder);
    if (sessionName(id) !== session) return null;
    const ended = dead === '1';
    return { id, mark, ended, status: ended && /^\d+$/.test(status) ? Number(status) : null };
}

/**
 * The sessions that serve the folders of a record, or null when tmux gave no list. An answer of
 * "no server" is read again before it is taken as none, as the terminals channel does: a tmux that
 * refused one connection still serves its folders.
 */
export async function remoteSessions(
    record: string,
    exec: Runner,
    pause: (milliseconds: number) => Promise<void>
): Promise<RemoteSession[] | null> {
    for (let confirmed = 0; ; confirmed += 1) {
        try {
            const text = await exec(['list-sessions', '-F', LIST_FORMAT]);
            return text.split('\n').flatMap((line) => parseSession(line, record) ?? []);
        } catch (error) {
            if (!noServer(error instanceof Error ? error.message : String(error))) return null;
            if (confirmed >= NO_SERVER_CONFIRMS) return [];
            await pause(NO_SERVER_CONFIRM_MS);
        }
    }
}

/**
 * The screen of a session, each line its pane wrapped joined again; null when it is not read. While
 * Claude runs its history is read with it, since the line its state stands on leaves a screen of a
 * few rows, or one with a long list below that line. Once Claude has ended the visible part alone
 * is read, which holds its last words. The read ends at tmux's timeout with the history too, since
 * the next state and the answer of a press wait for it.
 */
export async function remoteScreen(session: RemoteSession, exec: Runner): Promise<string | null> {
    const history = session.ended ? [] : ['-S', '-'];
    const read = ['capture-pane', '-p', '-J', ...history, '-t', sessionName(session.id)];
    try {
        return await exec(read, { boundHistory: true });
    } catch {
        return null;
    }
}
