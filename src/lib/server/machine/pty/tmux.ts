// Layer 2, server. The one process boundary of the PTY: every tmux call this application
// makes goes through run() or control(), as a list of arguments and never as a shell string, the
// same rule server/core/git/run.ts holds for git.
//
// There is no native pty module here and there will not be one. tmux is the terminal, and its
// control mode is the bridge: `tmux -C attach-session -t <session>` with piped stdio prints
// `%begin`/`%end` around each command's reply, `%output %<pane-id> <bytes>` for each chunk a pane
// wrote, and `%session-changed` and its relatives as the server's state moves. A control client
// sees the output of the session it is attached to, so the channels hold one per attached terminal
// (server/machine/pty/panes/driver.ts, `tmuxDriver`).
//
// The bytes of `%output` are escaped by tmux: a byte below 0x20 and a backslash become `\ooo` in
// octal, and every other byte is written through as itself. A UTF-8 sequence therefore arrives as
// its raw bytes, possibly split across two reads, which is why the stream is buffered as latin1
// (one character per byte, and reversible) until a whole line is in. That holding serves both forms
// of a line: `%output` becomes a Buffer, and a reply line, which tmux writes as raw UTF-8 with
// nothing escaped, becomes UTF-8 text. `control` gives a command's reply as those lines with a
// final newline, the text `run` gives for the same command, so a reader of a pane takes either.

import { execFile, spawn } from 'node:child_process';
import type { ChildProcessWithoutNullStreams } from 'node:child_process';
import { basename } from 'node:path';
import { words } from '../../core/words.ts';

/**
 * The binary. Resolved on PATH, since a homebrew tmux and a system tmux sit in different places.
 */
export const TMUX = 'tmux';

/**
 * How long a tmux command may take before it is killed, in milliseconds; the read of a pane's
 * history (`readsHistory`) takes as long as it needs, unless its caller bounds it (`boundHistory`).
 */
export const TIMEOUT_MS = 5000;

/** How long the control client waits before it is restarted after an unexpected exit. */
export const RESTART_MS = 1000;

export type TmuxOptions = {
    /** `-S` socket path. A test points this at a private server so the user's tmux is untouched. */
    socket?: string;
    /** The binary, for a test that wants a stub. Defaults to TMUX. */
    binary?: string;
    /** End a read of a pane's history at the timeout as well. */
    boundHistory?: boolean;
};

/**
 * The prefix of every tmux call: `-u`, and `-S <socket>` when a private server is meant. `-u` tells
 * tmux the client takes UTF-8, which it otherwise decides from the locale of the process that runs
 * it; a server started with no UTF-8 locale would have every tab of a list format and every
 * character outside ASCII in a pane's output written as `_`, and then no terminal would be read.
 */
export function socketArgs(options: TmuxOptions = {}): string[] {
    const socket = options.socket;
    return socket === undefined || socket === '' ? ['-u'] : ['-u', '-S', socket];
}

/**
 * A tmux call that ended without a sentence of tmux's own: killed at its timeout (`timeout`), or
 * failed with nothing on stderr (`silent`). Its message is Node's account of the call, which names
 * the command line and is for the log; what a page is told is worded by the caller from the text
 * catalogue.
 */
class TmuxSilence extends Error {
    readonly kind: 'timeout' | 'silent';
    /** The call's timeout, in milliseconds. */
    readonly timeout: number;

    constructor(kind: 'timeout' | 'silent', timeout: number, message: string) {
        super(message);
        this.name = 'TmuxSilence';
        this.kind = kind;
        this.timeout = timeout;
    }
}

/**
 * The catalogue's words for a call tmux said nothing in, or null for an error that carries tmux's
 * own sentence, which is quoted as it is.
 */
export function silenceWords(error: unknown, text: () => Record<string, string>): string | null {
    if (!(error instanceof TmuxSilence)) return null;
    return error.kind === 'timeout'
        ? words(text(), 'server.terminals.tmux_timeout', error.timeout / 1000)
        : words(text(), 'server.terminals.tmux_silent');
}

/**
 * What a page may be told of a failed tmux call, as the name the catalogue's sentence quotes: the
 * catalogue's words of `silenceWords` for a call tmux said nothing in, whose message is Node's
 * account of the call and names every argument of it, else the first line of tmux's own sentence
 * with its closing full stops taken off, since the sentence it is quoted in ends with its own.
 */
export function tmuxFailureWords(error: unknown, text: () => Record<string, string>): string {
    const silence = silenceWords(error, text);
    if (silence !== null) return silence;
    const said = error instanceof Error ? error.message : String(error);
    const [first = ''] = said.trim().split('\n');
    return first.trim().replace(/\.+$/, '');
}

/**
 * Whether tmux's error says no server runs: an empty list once every read of a run says it (see
 * `#read` of channel.ts), and a failed read until then.
 */
export function noServer(said: string): boolean {
    return (
        said.includes('no server running on') ||
        (said.includes('error connecting to') && said.includes('(No such file or directory)'))
    );
}

/**
 * Whether a tmux command reads the history of a pane: a capture from the first line tmux holds
 * (`-S -`), whose answer is as long as what the pane's program wrote.
 */
function readsHistory(args: string[]): boolean {
    return args[0] === 'capture-pane' && args[args.indexOf('-S') + 1] === '-';
}

/**
 * One tmux command, answered whole however long its answer. The arguments are a list, so nothing
 * here is ever parsed by a shell, and the timeout is what stops a hung tmux from hanging a watcher;
 * the read of a pane's history has none unless `boundHistory` asks for it, since a long history
 * takes the time it takes. A non-zero exit rejects with tmux's own stderr, whose first line the
 * terminal endpoint quotes inside the catalogue's sentence for a terminal that did not start
 * (`tmuxFailureWords`); a call killed at its timeout, or one that failed with nothing on stderr,
 * rejects as a TmuxSilence, which the page is told in the catalogue's words.
 */
export function run(
    args: string[],
    options: TmuxOptions = {},
    timeout: number = TIMEOUT_MS
): Promise<string> {
    const binary = options.binary ?? TMUX;
    const argv = [...socketArgs(options), ...args];
    return new Promise((resolve, reject) => {
        execFile(
            binary,
            argv,
            {
                // Node reads 0 as no time limit.
                timeout: readsHistory(args) && options.boundHistory !== true ? 0 : timeout,
                encoding: 'utf8',
                maxBuffer: Number.POSITIVE_INFINITY
            },
            (error, stdout, stderr) => {
                if (error === null) {
                    resolve(stdout);
                    return;
                }
                if (error.killed === true) {
                    reject(new TmuxSilence('timeout', timeout, error.message));
                    return;
                }
                const said = stderr.trim();
                reject(
                    said === ''
                        ? new TmuxSilence('silent', timeout, error.message)
                        : new Error(said)
                );
            }
        );
    });
}

/**
 * Whether the command `ps` printed for a process is tmux: its base name is `tmux`, or `tmux:` and
 * a title, which is how a tmux server names itself on Linux. A name that only holds `tmux`, such as
 * `tmuxinator`, is another program.
 */
export function isTmuxCommand(printed: string): boolean {
    const name = basename(printed.trim().split('\n')[0] ?? '');
    return name === 'tmux' || name.startsWith('tmux:');
}

/**
 * Whether the process with this pid is a running tmux: the operating system knows the pid
 * (`kill -0`) and the command it runs is tmux (`ps`). Neither needs the server's socket, so the
 * answer holds while the socket file is moved or removed, and turns false when the server exits or
 * the pid goes to another program.
 */
export async function tmuxRuns(pid: number): Promise<boolean> {
    if (!Number.isInteger(pid) || pid <= 1) return false;
    try {
        process.kill(pid, 0);
    } catch {
        // No such process, or one of another user (EPERM), which is not this user's tmux.
        return false;
    }
    return new Promise((resolve) => {
        execFile(
            'ps',
            ['-o', 'comm=', '-p', String(pid)],
            { timeout: TIMEOUT_MS, encoding: 'utf8' },
            (error, stdout) => {
                resolve(error === null && isTmuxCommand(stdout));
            }
        );
    });
}

/**
 * One argument as tmux's own lexer reads it: double quotes, with a backslash, a double quote and a
 * dollar escaped. The dollar matters because tmux expands `$name` inside double quotes, so a page
 * that types `$HOME` must not have tmux read its environment;
 * tests/server/machine/pty/sessions.test.ts sends exactly that through a real tmux and asserts the
 * characters come back.
 */
export function quote(arg: string): string {
    return `"${arg.replace(/([\\"$])/g, '\\$1')}"`;
}

/** A whole command line for the control client's stdin. */
export function commandLine(args: string[]): string {
    return `${args.map(quote).join(' ')}\n`;
}

/**
 * The bytes of one `%output` line. tmux escapes a byte below 0x20 and a backslash as three octal
 * digits; `\\` is accepted as well, since that is what the documentation calls a backslash.
 */
export function decodeOutput(escaped: string): Buffer {
    const bytes: number[] = [];
    for (let i = 0; i < escaped.length; i += 1) {
        if (escaped[i] === '\\' && i + 1 < escaped.length) {
            if (escaped[i + 1] === '\\') {
                bytes.push(0x5c);
                i += 1;
                continue;
            }
            const digits = escaped.slice(i + 1, i + 4);
            if (/^[0-7]{3}$/.test(digits)) {
                bytes.push(parseInt(digits, 8) & 0xff);
                i += 3;
                continue;
            }
        }
        bytes.push(escaped.charCodeAt(i) & 0xff);
    }
    return Buffer.from(bytes);
}

/**
 * A reply block: the lines between `%begin` and its `%end`, or an `%error` instead. Its lines are
 * text, decoded from the UTF-8 bytes tmux wrote.
 */
export type ControlReply = {
    /** tmux's command number, from the `%begin` line. */
    number: string;
    lines: string[];
    error: boolean;
};

/** Anything the control client said that was neither a reply nor pane output. */
export type ControlEvent = {
    /** The notification's name without its `%`, such as `session-changed`. */
    name: string;
    /** The rest of the line as the stream holds it, one character per byte. */
    rest: string;
};

export type ParserHandlers = {
    output(pane: string, bytes: Buffer): void;
    reply(reply: ControlReply): void;
    event(event: ControlEvent): void;
};

export type ControlParser = {
    /** Feed one read from the child's stdout. Partial lines are held until the rest arrives. */
    feed(chunk: Buffer): void;
};

/**
 * The control stream, as a parser with no process in it, which is what lets the whole protocol be
 * tested on recorded text. tmux writes a command's reply as one contiguous block, and closes it
 * with an `%end` or `%error` that repeats the three arguments of its `%begin`, so every other line
 * inside a block is a reply line, one that begins with `%` included. A pane line equal to the
 * block's own closing line ends the block, a limit of tmux's framing.
 */
export function createParser(handlers: ParserHandlers): ControlParser {
    let held = '';
    let block: { args: string; number: string; lines: string[] } | null = null;

    const line = (text: string): void => {
        if (block !== null) {
            const ended = text === `%end ${block.args}`;
            const refused = text === `%error ${block.args}`;
            if (ended || refused) {
                const reply: ControlReply = {
                    number: block.number,
                    lines: block.lines,
                    error: refused
                };
                block = null;
                handlers.reply(reply);
                return;
            }
            block.lines.push(Buffer.from(text, 'latin1').toString('utf8'));
            return;
        }
        if (text.startsWith('%begin ')) {
            // `%begin <time> <number> <flags>`; tmux repeats all three on the %end or %error.
            const args = text.slice('%begin '.length);
            block = { args, number: args.split(' ')[1] ?? '', lines: [] };
            return;
        }
        if (text.startsWith('%output ')) {
            const rest = text.slice('%output '.length);
            const space = rest.indexOf(' ');
            const pane = space === -1 ? rest : rest.slice(0, space);
            const bytes = space === -1 ? '' : rest.slice(space + 1);
            handlers.output(pane, decodeOutput(bytes));
            return;
        }
        if (text.startsWith('%')) {
            const space = text.indexOf(' ');
            const name = space === -1 ? text.slice(1) : text.slice(1, space);
            handlers.event({ name, rest: space === -1 ? '' : text.slice(space + 1) });
        }
    };

    return {
        // The end of a line is looked for in the new chunk alone, so a line of many chunks, as a
        // long line of a history is, costs what arrives.
        feed(chunk: Buffer): void {
            const read = chunk.toString('latin1');
            let from = 0;
            let at = read.indexOf('\n');
            while (at !== -1) {
                const text = (held + read.slice(from, at)).replace(/\r$/, '');
                held = '';
                from = at + 1;
                line(text);
                at = read.indexOf('\n', from);
            }
            held += read.slice(from);
        }
    };
}

export type ControlHandlers = {
    output: (pane: string, bytes: Buffer) => void;
    event: (event: ControlEvent) => void;
    /** The child ended. The caller decides whether to open another one. */
    exit: () => void;
};

export type ControlClient = {
    /**
     * Send one tmux command and resolve with its reply text, or reject on `%error` with the text
     * as tmux wrote it. The reply text is the reply's lines, each ended by a newline, and empty for
     * a reply with no lines, which is what `run` gives for the same command. `replied` is called as
     * the reply is read, at its place among the pane's output: tmux writes a client's replies in
     * order with the `%output` of its session, so every chunk the command saw came before the call
     * and every chunk it did not see comes after it.
     */
    command(args: string[], replied?: () => void): Promise<string>;
    /**
     * True once the client is attached and its session's output streams to it, false when the
     * attach failed or the child ended first.
     */
    ready(): Promise<boolean>;
    /** Whether the child is still running. */
    live(): boolean;
    /** Whether the client is attached and its child runs, so a command written now is taken. */
    attached(): boolean;
    close(): void;
};

/**
 * A control client attached to one session of the user's own tmux server, which is why a session
 * Oculus started is also reachable from any terminal with `tmux attach -t oculus-<id>`. tmux writes
 * the reply block of the attach itself first, before the reply of any command the client sent
 * (measured on tmux 3.7c, a command written before the attach answered included), and an
 * `%error` block when the session is not there. Replies come back in the order the commands went
 * out, so the pending queue is a plain FIFO behind that first block. `attach` holds further flags
 * of the attach.
 */
export function control(
    session: string,
    handlers: ControlHandlers,
    options: TmuxOptions = {},
    attach: string[] = []
): ControlClient {
    const binary = options.binary ?? TMUX;
    const argv = [...socketArgs(options), '-C', 'attach-session', ...attach, '-t', session];
    const child: ChildProcessWithoutNullStreams = spawn(binary, argv, {
        stdio: ['pipe', 'pipe', 'pipe']
    });
    let alive = true;
    /** Whether the reply of the attach was read, and whether it was no refusal. */
    let joined = false;
    let attached = false;
    let settle: (attached: boolean) => void = () => {
        // Replaced by the promise below before the child can answer.
    };
    const ready = new Promise<boolean>((resolve) => (settle = resolve));
    const pending: {
        resolve(text: string): void;
        reject(error: Error): void;
        replied?: () => void;
    }[] = [];

    /**
     * The commands asked in this turn, written in one write when it ends: tmux runs the lines of
     * one write together, with no pane output read between them (measured on tmux 3.7c: two
     * captures written in one write while the pane printed a counter matched 20 times in 20, two
     * written in two writes differed in 14 of 20), so the reads of one screen see one moment.
     */
    let batch: { line: string; entry: (typeof pending)[number] }[] = [];
    const flush = (): void => {
        const sent = batch;
        batch = [];
        child.stdin.write(sent.map((one) => one.line).join(''), (error) => {
            if (error === undefined || error === null) return;
            for (const { entry } of sent) {
                const at = pending.indexOf(entry);
                if (at !== -1) pending.splice(at, 1);
                entry.reject(error);
            }
        });
    };

    const parser = createParser({
        output: handlers.output,
        event: handlers.event,
        reply: (reply) => {
            if (!joined) {
                joined = true;
                attached = !reply.error;
                settle(attached);
                return;
            }
            const waiting = pending.shift();
            if (waiting === undefined) return;
            waiting.replied?.();
            const text = reply.lines.join('\n');
            if (reply.error) waiting.reject(new Error(text === '' ? 'tmux refused' : text));
            else waiting.resolve(reply.lines.length === 0 ? '' : `${text}\n`);
        }
    });

    /** The child is gone: no command is taken any more, and those waiting for a reply fail. */
    const ended = (): void => {
        alive = false;
        settle(false);
        while (pending.length > 0) pending.shift()?.reject(new Error('the control client exited'));
    };

    child.stdout.on('data', (chunk: Buffer) => parser.feed(chunk));
    // tmux writes nothing useful on stderr in control mode, but an unread pipe would fill.
    child.stderr.resume();
    // A write to a child that ended, or whose input `close` ended, fails its own commands
    // (`flush`). The stream says it again as an event, which would end the process were nothing to
    // hear it.
    child.stdin.on('error', () => undefined);
    child.on('error', ended);
    child.on('exit', () => {
        ended();
        handlers.exit();
    });

    return {
        command(args: string[], replied?: () => void): Promise<string> {
            if (!alive) return Promise.reject(new Error('the control client is not running'));
            return new Promise((resolve, reject) => {
                const entry = { resolve, reject, replied };
                pending.push(entry);
                batch.push({ line: commandLine(args), entry });
                if (batch.length === 1) queueMicrotask(flush);
            });
        },
        ready: () => ready,
        live(): boolean {
            return alive;
        },
        attached(): boolean {
            return alive && attached;
        },
        close(): void {
            alive = false;
            settle(false);
            child.stdin.end();
            child.kill();
        }
    };
}

/** One argument of a `send-keys` a server-built message types: literal text, or a key by name. */
export type KeyChunk = { literal: string } | { key: string };

/**
 * The most bytes one `send-keys -H` carries. `-H` takes one byte per word, and tmux's command-line
 * client refuses a command of more than 1000 words with "command too long" (measured on tmux 3.7c:
 * 996 bytes after `send-keys -t <session> -H` went through, 997 did not), so a piece is 996 bytes.
 */
export const INPUT_MOST = 996;

const ESC = 0x1b;
const BEL = 0x07;

/** Whether a byte continues a UTF-8 character rather than starting one. */
function continues(byte: number): boolean {
    return byte >= 0x80 && byte <= 0xbf;
}

/**
 * For each position of the input, whether an escape sequence is open there, so a cut before it
 * would split the sequence. A sequence opens at ESC and ends: a CSI (`ESC [`) at its final byte
 * 0x40-0x7E after parameter bytes 0x30-0x3F and intermediate bytes 0x20-0x2F, an SS3 (`ESC O`) at
 * the byte after the `O`, an OSC, DCS, APC or PM (`ESC ]`, `ESC P`, `ESC _`, `ESC ^`) at BEL or at
 * `ESC \`, and any other `ESC x` at `x`. A CSI broken by a byte outside those ranges ends before
 * that byte.
 */
function openAt(bytes: Buffer): boolean[] {
    const open: boolean[] = new Array<boolean>(bytes.length).fill(false);
    type Mode = 'ground' | 'escape' | 'csi' | 'ss3' | 'string' | 'string-escape';
    let mode: Mode = 'ground';
    for (let at = 0; at < bytes.length; at += 1) {
        const byte = bytes[at];
        if (mode === 'csi' && !(byte >= 0x20 && byte <= 0x7e)) mode = 'ground';
        // The position before this byte is inside a sequence when one is open and not yet ended.
        open[at] = mode !== 'ground';
        switch (mode) {
            case 'ground':
                if (byte === ESC) mode = 'escape';
                break;
            case 'escape':
                if (byte === 0x5b) mode = 'csi';
                else if (byte === 0x4f) mode = 'ss3';
                else if (byte === 0x5d || byte === 0x50 || byte === 0x5f || byte === 0x5e) {
                    mode = 'string';
                } else mode = 'ground';
                break;
            case 'csi':
                if (byte >= 0x40 && byte <= 0x7e) mode = 'ground';
                break;
            case 'ss3':
                mode = 'ground';
                break;
            case 'string':
                if (byte === BEL) mode = 'ground';
                else if (byte === ESC) mode = 'string-escape';
                break;
            case 'string-escape':
                mode = byte === 0x5c ? 'ground' : 'string';
                break;
        }
    }
    return open;
}

/**
 * What the page typed, cut into the pieces one `send-keys -H` each carries, at most `most` bytes a
 * piece. A cut never falls inside a UTF-8 character or inside an escape sequence, since a sequence
 * split across two commands reaches the pane as two writes and a program reads the lone ESC of the
 * first as the Escape key. A single sequence longer than `most` is cut at the last character
 * boundary within it.
 */
export function inputChunks(bytes: Buffer, most: number = INPUT_MOST): Buffer[] {
    const open = openAt(bytes);
    const cuttable = (at: number): boolean =>
        at === bytes.length || (!open[at] && !continues(bytes[at]));
    const pieces: Buffer[] = [];
    let start = 0;
    while (start < bytes.length) {
        const limit = Math.min(start + most, bytes.length);
        let end = limit;
        while (end > start && !cuttable(end)) end -= 1;
        if (end === start) {
            end = limit;
            while (end > start && end < bytes.length && continues(bytes[end])) end -= 1;
            if (end === start) end = limit;
        }
        pieces.push(bytes.subarray(start, end));
        start = end;
    }
    return pieces;
}
