// Layer 2, server. What the screen of `claude remote-control` says of the folder it serves. The
// texts below are Claude Code's own, read off its screen; nothing else in Oculus names them, so a
// Claude that words them otherwise is followed here. Each counts only as the line Claude writes, so
// a folder or a session named with the same words says nothing.

import { stripVTControlCharacters } from 'node:util';
import type { RemoteState } from '../../../../data/model/index.ts';

/**
 * Claude's: the sessions running and the most it takes, drawn while the folder is served, after
 * spaces only.
 */
const CAPACITY = /^[^\S\n]*Capacity: (\d+)\/\d+/gm;

/**
 * Claude's: the question about a folder it does not trust yet, a line of its own that may have a
 * mark before it, and the one it asks the first time on an account, which stays on the screen with
 * the answer typed after it.
 */
const QUESTIONS =
    /^(?:[^\p{L}\p{N}/\n]*Trust this folder\?|Enable Remote Control\? \(y\/n\))[^\S\n]*$/gmu;

/** Claude's: the error of an account with no login. */
const LOGIN = /^(?:Error: )?You must be logged in to use Remote Control/m;

/** The statuses a shell ends with when the program is not there, or cannot be run. */
const NO_PROGRAM = [126, 127];

/** Where the last match of a pattern starts, or -1 for none. */
function lastOf(text: string, pattern: RegExp): number {
    return [...text.matchAll(pattern)].at(-1)?.index ?? -1;
}

/** The state of a folder whose Claude runs, by the last of its texts on the screen. */
export function runningState(screen: string): RemoteState {
    const text = stripVTControlCharacters(screen);
    const capacity = [...text.matchAll(CAPACITY)].at(-1);
    const asked = lastOf(text, QUESTIONS);
    if (capacity !== undefined && capacity.index > asked) {
        return { state: 'connected', sessions: Number(capacity[1]) };
    }
    return asked === -1 ? { state: 'connecting' } : { state: 'asking' };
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
