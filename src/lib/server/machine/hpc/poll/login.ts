// Layer 2, server. The login node's part of a cluster's poll: the account's own programs running on
// the login node, read with `ps`, and the account's terminal sessions there, every tmux server
// socket of the account's tmux folder and `screen -ls`. Its commands run inside the poll's own ssh
// run, after the Slurm sections, and its parser reads their answer, so it is exercised without ssh.
// The poll's own processes are left out by their session (the session of the remote shell that runs
// the poll), and so are the programs a person would not call a program they run: an idle shell, the
// ssh daemon's processes of each login, the user's systemd manager and every process it started
// (its `(sd-pam)` helper, the session's `dbus-daemon`), which the system starts for a login, and
// the tmux and screen servers, which the sessions stand for. The tmux socket of oculus's Recover
// sessions (`oculus-recover`, runs/recover/cluster.ts) is left out of the sessions, since the Login
// node section draws those sessions as Recover's.
//
// It also gives the command of a Stop pressed on one of those rows: a program is sent `kill` by
// its process id, a tmux session is ended on its socket in the account's tmux folder, and a screen
// session is told to quit. What the page names is checked against the shapes the reading gives
// before it enters a command, and every name reaches it in single quotes (files/remote.ts
// `quoted`), so a Stop can name nothing else.
import type { HpcLogin, HpcMux, HpcProgram } from '../../../../data/model/index.ts';
import { quoted } from '../files/remote.ts';

export const SEC_LOGIN = '@@oculus:login@@';
const PS = '@@oculus:login_ps@@';
const SELF = '@@oculus:login_self=';
const TMUX = '@@oculus:login_tmux@@';
const SCREEN = '@@oculus:login_screen@@';

/** The tmux socket of oculus's Recover sessions, which the Recover rows already show. */
const RECOVER_SOCKET = 'oculus-recover';

/** The login node's commands of the poll, each bounded, after the section's marker. */
export function loginCommand(): string {
    const sockets = '"${TMUX_TMPDIR:-/tmp}/tmux-$(id -u)"/*';
    const format = `"\${s##*/}|#{session_name}|#{session_windows}|#{session_attached}|#{session_created}"`;
    return [
        `echo "${SEC_LOGIN}"`,
        `echo "${SELF}$(ps -o sid= -p $$ 2>/dev/null)"`,
        `echo "${PS}"`,
        `timeout 10 ps -u "$USER" -o pid=,ppid=,sid=,etime=,pcpu=,rss=,args= 2>/dev/null`,
        `echo "${TMUX}"`,
        `for s in ${sockets}; do [ -S "$s" ] && [ "\${s##*/}" != ${RECOVER_SOCKET} ] && timeout 5 tmux -S "$s" list-sessions -F ${format} 2>/dev/null; done`,
        `echo "${SCREEN}"`,
        `timeout 5 screen -ls 2>/dev/null`
    ].join('\n');
}

/** A program a person would not call one they run: an idle shell, a login's daemon, a server. */
function plumbing(command: string): boolean {
    const word = command.trim().split(/\s+/)[0] ?? '';
    return (
        /^-?(ba|z|tc|c|k|da|fi)?sh$/.test(word) ||
        word.startsWith('sshd:') ||
        /^tmux(:|$)/.test(word) ||
        /^SCREEN$/i.test(word) ||
        word === 'ps' ||
        word === 'timeout'
    );
}

/** One `ps` line: pid, parent, session, elapsed time, CPU percent, resident KiB and command. */
type PsLine = { pid: string; parent: string; sid: string; program: HpcProgram };

function psLine(line: string): PsLine[] {
    const found = /^\s*(\d+)\s+(\d+)\s+(\d+)\s+(\S+)\s+([\d.]+)\s+(\d+)\s+(.+)$/.exec(line);
    if (found === null) return [];
    const [, pid, parent, sid, elapsed, cpu, rss, command] = found;
    const program = {
        pid,
        elapsed,
        cpu: Number(cpu),
        rssKib: Number(rss),
        command: command.trim()
    };
    return [{ pid, parent, sid, program }];
}

/** Whether a command line is the user's systemd manager, which the system starts for a login. */
function userManager(command: string): boolean {
    return /^\S*\/systemd\s/.test(`${command} `) && /\s--user(\s|$)/.test(command);
}

/**
 * The account's own programs of the `ps` lines: none of the poll's own session, of the user's
 * systemd manager or what it started, or of the plumbing a person would not call a program.
 */
function programs(lines: PsLine[], self: string): HpcProgram[] {
    const managers = new Set(
        lines.filter((one) => userManager(one.program.command)).map((one) => one.pid)
    );
    return lines
        .filter(
            (one) =>
                one.sid !== self &&
                !managers.has(one.pid) &&
                !managers.has(one.parent) &&
                !plumbing(one.program.command)
        )
        .map((one) => one.program);
}

/** One tmux line: socket, session, windows, attached clients, created (epoch seconds). */
function tmuxSession(line: string): HpcMux[] {
    const parts = line.split('|');
    if (parts.length < 5 || parts[1] === '') return [];
    const created = Number(parts[4]);
    return [
        {
            kind: 'tmux',
            socket: parts[0],
            name: parts[1],
            windows: Number(parts[2]) || null,
            attached: Number(parts[3]) > 0,
            created: created > 0 ? new Date(created * 1000).toISOString() : null
        }
    ];
}

/** One `screen -ls` session line: `<pid>.<name>`, an optional date, then its state. */
function screenSession(line: string): HpcMux[] {
    const found = /^\s+(\d+)\.(\S+)\s+(?:\([^)]*\)\s+)?\((Attached|Detached|Multi[^)]*)\)/.exec(
        line
    );
    if (found === null) return [];
    return [
        {
            kind: 'screen',
            socket: `${found[1]}.${found[2]}`,
            name: found[2],
            windows: null,
            attached: found[3] !== 'Detached',
            created: null
        }
    ];
}

/** The login node's reading from the section's text, or null when the section was not printed. */
export function parseLogin(text: string): HpcLogin | null {
    if (!text.includes(PS)) return null;
    let at: 'ps' | 'tmux' | 'screen' | '' = '';
    let self = '';
    const read: PsLine[] = [];
    const sessions: HpcMux[] = [];
    for (const line of text.split('\n')) {
        if (line.startsWith(SELF)) self = line.slice(SELF.length).trim();
        else if (line.startsWith(PS)) at = 'ps';
        else if (line.startsWith(TMUX)) at = 'tmux';
        else if (line.startsWith(SCREEN)) at = 'screen';
        else if (at === 'ps') read.push(...psLine(line));
        else if (at === 'tmux') sessions.push(...tmuxSession(line));
        else if (at === 'screen') sessions.push(...screenSession(line));
    }
    return { programs: programs(read, self), sessions };
}

/** A row of the Login node a Stop names: a program by its id, or a terminal session. */
export type LoginStop =
    | { kind: 'program'; pid: string }
    | { kind: 'tmux'; socket: string; name: string }
    | { kind: 'screen'; socket: string };

/** What a request names as the row to stop, when it has one of the shapes the reading gives. */
export function loginStopOf(value: unknown): LoginStop | null {
    if (typeof value !== 'object' || value === null) return null;
    const one = value as Record<string, unknown>;
    if (one.kind === 'program' && typeof one.pid === 'string' && /^[1-9]\d*$/.test(one.pid)) {
        return { kind: 'program', pid: one.pid };
    }
    if (
        one.kind === 'tmux' &&
        typeof one.socket === 'string' &&
        /^[\w.-]+$/.test(one.socket) &&
        one.socket !== RECOVER_SOCKET &&
        typeof one.name === 'string' &&
        one.name !== '' &&
        !one.name.includes('\n')
    ) {
        return { kind: 'tmux', socket: one.socket, name: one.name };
    }
    if (one.kind === 'screen' && typeof one.socket === 'string' && /^\d+\.\S+$/.test(one.socket)) {
        return { kind: 'screen', socket: one.socket };
    }
    return null;
}

/** The command that stops one row of the Login node, bounded like the poll's own. */
export function loginStopCommand(target: LoginStop): string {
    if (target.kind === 'program') return `kill ${target.pid}`;
    if (target.kind === 'screen') return `timeout 5 screen -S ${quoted(target.socket)} -X quit`;
    const socket = `"\${TMUX_TMPDIR:-/tmp}/tmux-$(id -u)"/${quoted(target.socket)}`;
    return `timeout 5 tmux -S ${socket} kill-session -t ${quoted(`=${target.name}`)}`;
}
