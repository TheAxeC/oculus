// Layer 2, server. What the screen of a Claude that Oculus runs for itself says: whether Claude
// asks the reader something before it goes on, for a usage check (usage/refresh.ts) and for the
// server of a remote folder alike, whether it takes a prompt, and how the folder it serves stands.
// A question is told by its list of choices, whatever its words are, so nothing is typed into one
// Oculus does not know. The texts below are Claude Code's own, read off its screen; nothing else in
// Oculus names them, so a Claude that words them otherwise is followed here. Each counts only as
// the line Claude writes, so a folder or a session named with the same words says nothing.

import { stripVTControlCharacters } from 'node:util';
import type { RemoteState } from '../../../../data/model/index.ts';

/**
 * Claude's: the sessions running and the most it takes, drawn while the folder is served, after
 * spaces only.
 */
const CAPACITY = /^\s*Capacity: (\d+)\/\d+/;

/**
 * Claude's: the line it writes once its lost connection is back. It draws the capacity line again
 * only after some of them, so the folder counts as served from this line on.
 */
const RECONNECTED = /^\s*\[[\d:]+\] Reconnected after /;

/** Claude's: the status it draws while its connection is lost, behind a mark that turns. */
const RECONNECTING = /^[^\p{L}\p{N}]*Reconnecting\b/u;

/** Claude's: the line it draws above a question, and above and below its prompt. */
const RULE = /^\s*\u2500|\u2500\s*$/;

/** Claude's: the mark of its prompt in the first column, with nothing typed behind it. */
const BARE_PROMPT = /^\u276f\s*$/;

/** Claude's: the mark on the choice of a list that stands to be picked, or on a typed prompt. */
const MARKED = /^\s*\u276f\s*\S/;

/**
 * Claude's: the question about a folder or a repository it does not trust, a line of its own that
 * may have a mark before it.
 */
const TRUST = /^[^\p{L}\p{N}/]*Trust this (?:folder|repository)\?\s*$/u;

/**
 * Claude's: the question it asks the first time on an account, which has no list of choices and
 * stays on the screen with the answer typed after it.
 */
const ENABLE = /^Enable Remote Control\? \(y\/n\)\s*$/;

/** Claude's: the error of an account with no login. */
const LOGIN = /^(?:Error: )?You must be logged in to use Remote Control/m;

/** The statuses a shell ends with when the program is not there, or cannot be run. */
const NO_PROGRAM = [126, 127];

/**
 * How a Claude that runs stands: it serves its folder, it takes a prompt, it asks a question, of
 * which `trust` says whether it is the one about trusting the folder, or its screen says none of
 * these yet. `sessions` is null while the screen does not say how many run.
 */
export type Standing =
    | { state: 'served'; sessions: number | null }
    | { state: 'ready' }
    | { state: 'asking'; trust: boolean }
    | { state: 'starting' };

/**
 * What the last of Claude's texts on a screen says, the history above it included. A prompt is the
 * mark alone, or with words behind it between two rules; any other line that starts with the mark
 * is a choice of a list. A question under a prompt or under the line of a served folder counts only
 * below a rule of its own, since Claude draws a question under one, and a status line, a folder or
 * a session may hold the same words there.
 */
export function standing(screen: string): Standing {
    const lines = stripVTControlCharacters(screen).split('\n');
    let last: Standing = { state: 'starting' };
    /** Whether a question may stand here, and whether the next rule is the prompt's lower one. */
    let ruled = true;
    let closing = false;
    /** Whether the question about trust stands under the last rule. */
    let trust = false;
    for (const [at, line] of lines.entries()) {
        const capacity = CAPACITY.exec(line);
        const under = at > 0 && RULE.test(lines[at - 1]);
        if (RULE.test(line)) {
            ruled = !closing;
            closing = false;
            trust = false;
        } else if (capacity !== null) {
            last = { state: 'served', sessions: Number(capacity[1]) };
            ruled = false;
        } else if (RECONNECTED.test(line)) {
            last = { state: 'served', sessions: null };
            ruled = false;
        } else if (last.state === 'served' && RECONNECTING.test(line)) {
            last = { state: 'starting' };
        } else if (BARE_PROMPT.test(line) || (under && line.startsWith('\u276f'))) {
            // Words behind the mark with no rule below them are a prompt not drawn whole yet.
            if (!BARE_PROMPT.test(line) && !lines.slice(at).some((one) => RULE.test(one))) continue;
            last = { state: 'ready' };
            ruled = false;
            closing = under;
        } else if (ruled && (TRUST.test(line) || ENABLE.test(line) || MARKED.test(line))) {
            trust ||= TRUST.test(line);
            last = { state: 'asking', trust };
        }
    }
    return last;
}

/** The state of a folder whose Claude runs, by the last of its texts on the screen. */
export function runningState(screen: string): RemoteState {
    const now = standing(screen);
    if (now.state === 'served') return { state: 'connected', sessions: now.sessions };
    return now.state === 'asking' ? { state: 'asking' } : { state: 'connecting' };
}

/**
 * The state of a folder whose Claude ended with `status` and left this screen: why, in the last
 * line that holds a letter or a digit when it is none of the reasons Oculus words itself.
 */
export function endedState(screen: string, status: number | null): RemoteState {
    const text = stripVTControlCharacters(screen);
    if (LOGIN.test(text)) return { state: 'ended', why: 'login', said: '' };
    if (status !== null && NO_PROGRAM.includes(status)) {
        return { state: 'ended', why: 'not_started', said: '' };
    }
    const said = text
        .split('\n')
        .map((line) => line.trim())
        .findLast((line) => /[\p{L}\p{N}]/u.test(line));
    return said === undefined
        ? { state: 'ended', why: 'not_running', said: '' }
        : { state: 'ended', why: 'said', said };
}
