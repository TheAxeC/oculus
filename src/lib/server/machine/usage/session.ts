// Layer 2, server. The tmux session a usage check runs Claude in, one per account and refresher.
// Its terminal id follows from the account's folder and the refresher's identity, so it is the same
// at every check of the refresher, a tab can show it, and two refreshers on one tmux each have
// their own. The session carries the mark of the account, the refresher and the server it is of
// (pty/start/usage-mark.ts): a session that holds the id without that mark is none of a usage
// check's, and nothing here ends or types into it.

import type { UsageAccountConfig } from '../../../data/model/index.ts';
import { usageAccountLabel } from '../../../data/sources/config.ts';
import { USAGE_PREFIX } from '../../transcripts/names.ts';
import { sessionName } from '../pty/panes/target.ts';
import { startArgs, terminalId, type Runner } from '../pty/sessions.ts';
import {
    parseUsageMark,
    usageOption,
    USAGE_OPTION,
    type UsageMark
} from '../pty/start/usage-mark.ts';
import { accountCommand } from './command.ts';
import { folderNamed, idFrom, sessionLines } from './remote/sessions.ts';

const COLS = 80;
const ROWS = 24;

/**
 * The settings a usage session is started with, over those of the reader's own files: Remote
 * Control stays off, since a session linked to it is listed among the reader's own sessions in
 * Claude's apps, and a usage session is none of theirs.
 */
const USAGE_SETTINGS = JSON.stringify({ remoteControlAtStartup: false });

/** A usage session tmux holds: its terminal id and its mark. */
type UsageSession = { id: string; mark: UsageMark };

/**
 * The terminal id of a refresher's usage session for an account. The words in front keep it from
 * being the id of a remote folder's server, which follows from the path of an account's folder and
 * a folder's.
 */
export function usageId({ account, refresher }: Omit<UsageMark, 'server'>): string {
    return idFrom(`usage ${refresher}`, account);
}

/** The detached tmux command that starts one account's Claude process in a folder. */
export function usageStartArgs(
    account: UsageAccountConfig,
    refresher: string,
    folder: string,
    claude: { bin: string; model: string }
): string[] {
    const mark = { account: account.dir, refresher, server: process.pid };
    const command = accountCommand(account.dir, claude.bin, [
        '--settings',
        USAGE_SETTINGS,
        '--model',
        claude.model,
        '--name',
        `${USAGE_PREFIX}${usageAccountLabel(account.label)}`
    ]);
    return startArgs(
        usageId(mark),
        { kind: 'claude', cwd: folder, cols: COLS, rows: ROWS },
        command,
        { options: [...folderNamed(folder), [USAGE_OPTION, usageOption(mark)]] }
    );
}

const LIST_FORMAT = ['#{session_name}', `#{${USAGE_OPTION}}`].join('\t');

/** The usage sessions tmux holds, of every account and server, or null when it gave no list. */
export async function usageSessions(
    exec: Runner,
    pause: (milliseconds: number) => Promise<void>
): Promise<UsageSession[] | null> {
    const lines = await sessionLines(LIST_FORMAT, exec, pause);
    if (lines === null) return null;
    return lines.flatMap((line) => {
        const [name, option = ''] = line.split('\t');
        const id = terminalId(name);
        const mark = parseUsageMark(option);
        return id === null || mark === null ? [] : [{ id, mark }];
    });
}

/**
 * The part of a session's screen in view, which the sheet of /usage and what Claude says of the
 * login beside its prompt are read from.
 */
export function viewedScreen(id: string, exec: Runner): Promise<string> {
    return exec(['capture-pane', '-p', '-t', sessionName(id)]);
}
