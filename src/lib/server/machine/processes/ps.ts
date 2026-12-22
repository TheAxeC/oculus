// Layer 2, server. The process table of the machine, the path of each process's program, and the
// processes of one terminal, each from one run of `ps` that Oculus starts itself.
//
// This module has one subprocess call site for `ps`, as server/files/search/search.ts has for
// ripgrep: one list argument vector and no shell, an environment whose `LC_ALL` is `C` so `lstart`
// is in its fixed English form, a time limit, and a read that is folded as the output arrives. At
// the limit and on abort the child is killed, so no `ps` outlives its read; a read that fails says
// why through a ReadFailure and starts nothing else. One call starts one child, and the watcher
// starts a call only when none is unsettled.

import { spawn } from 'node:child_process';
import { ReadFailure } from './failure.ts';
import { entryOf, programLine, ttyProcessOf, type Entry, type TtyProcess } from './table.ts';

/** How long `ps` is given before it is killed and the read fails. */
const PS_TIMEOUT_MS = 10000;

/** Every process (`-ax`), whole command lines (`-ww`), and no header (each column named `=`). */
const PS_ARGS = ['-axww', '-o', 'pid=,ppid=,user=,stat=,pcpu=,rss=,lstart=,command='];

/** Every process's program, the last column, since `ps` cuts it to 16 characters elsewhere. */
const PROGRAM_ARGS = ['-axww', '-o', 'pid=,comm='];

/** The arguments of one terminal's processes, by its device path, read as PS_ARGS is. */
function ttyArgs(tty: string): string[] {
    return ['-ww', '-t', tty, '-o', 'pgid=,tpgid=,command='];
}

/** One stream of the child, read as text. */
type PsStream = {
    setEncoding(encoding: 'utf8'): unknown;
    on(event: 'data', listener: (chunk: string) => void): unknown;
    on(event: 'error', listener: () => void): unknown;
};

/** The child of one run: what the call reads of it and the kill. */
type PsChild = {
    stdout: PsStream;
    /** What `ps` says when it fails, which the failure's sentence gives. */
    stderr: PsStream;
    on(event: 'error', listener: () => void): unknown;
    on(event: 'close', listener: (code: number | null, signal: string | null) => void): unknown;
    kill(signal: 'SIGKILL'): boolean;
};

/** Starts the program with an argument list, never through a shell. */
type PsStart = (file: string, args: string[], env: NodeJS.ProcessEnv) => PsChild;

const startChild: PsStart = (file, args, env) =>
    spawn(file, args, { env, stdio: ['ignore', 'pipe', 'pipe'] });

type PsOptions = {
    /** How the child is started; the real `ps` when absent. */
    start?: PsStart;
    /** The environment the child inherits, with `LC_ALL` set to `C`; this process's when absent. */
    env?: NodeJS.ProcessEnv;
    /** Milliseconds the child is given. */
    timeoutMs?: number;
    /** Aborting kills the child and fails the read. */
    signal?: AbortSignal;
};

/** The table of one `ps` run, or a ReadFailure saying why there is none. */
export function readTable(options: PsOptions = {}): Promise<Entry[]> {
    return readRows(PS_ARGS, entryOf, options);
}

/** The path of every process's program by its pid, as the process was started with it. */
export async function readPrograms(options: PsOptions = {}): Promise<Map<number, string>> {
    return new Map(await readRows(PROGRAM_ARGS, programLine, options));
}

/**
 * The processes of one terminal by its device path, as `tmux` names it, or a ReadFailure: `ps` ends
 * with a failure for a device that is not there.
 */
export function readTty(tty: string, options: PsOptions = {}): Promise<TtyProcess[]> {
    return readRows(ttyArgs(tty), ttyProcessOf, options);
}

/** The rows `row` reads from one `ps` run over `args`, or a ReadFailure saying why not. */
function readRows<Row>(
    args: string[],
    row: (line: string) => Row | null,
    options: PsOptions
): Promise<Row[]> {
    const { signal, timeoutMs = PS_TIMEOUT_MS } = options;
    return new Promise<Row[]>((resolve, reject) => {
        if (signal?.aborted === true) {
            reject(new ReadFailure('cancelled'));
            return;
        }
        const env = { ...(options.env ?? process.env), LC_ALL: 'C' };
        let child: PsChild;
        try {
            child = (options.start ?? startChild)('ps', args, env);
        } catch {
            reject(new ReadFailure('start'));
            return;
        }
        // Settles when the child has gone, which a SIGKILL sent to a child stuck in the kernel can
        // outlast; a failure carries it so no second child starts before this one has closed.
        let gone = (): void => undefined;
        const ended = new Promise<void>((done) => {
            gone = done;
        });
        const entries: Row[] = [];
        let said = '';
        let rest = '';
        let read = 0;
        let settled = false;
        const finish = (settle: () => void): void => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            signal?.removeEventListener('abort', cancel);
            settle();
        };
        const fail = (failure: ReadFailure): void =>
            finish(() => {
                child.kill('SIGKILL');
                failure.ended = ended;
                reject(failure);
            });
        const cancel = (): void => fail(new ReadFailure('cancelled'));
        const timer = setTimeout(
            () => fail(new ReadFailure('timeout', timeoutMs / 1000)),
            timeoutMs
        );
        signal?.addEventListener('abort', cancel);
        const fold = (line: string): void => {
            const entry = row(line);
            if (entry !== null) entries.push(entry);
        };

        child.stdout.setEncoding('utf8');
        child.stdout.on('data', (chunk: string) => {
            read += chunk.length;
            rest += chunk;
            for (let at = rest.indexOf('\n'); at !== -1; at = rest.indexOf('\n')) {
                fold(rest.slice(0, at));
                rest = rest.slice(at + 1);
            }
        });
        child.stdout.on('error', () => fail(new ReadFailure('output')));
        child.stderr.setEncoding('utf8');
        child.stderr.on('data', (chunk: string) => {
            said += chunk;
        });
        // A failed error stream leaves the sentence without what ps said; the status still names
        // it.
        child.stderr.on('error', () => undefined);
        child.on('error', () => {
            fail(new ReadFailure('start'));
            gone();
        });
        child.on('close', (code, stop) => {
            gone();
            if (rest !== '') fold(rest);
            if (code !== 0) {
                const first = said.trim().split('\n')[0].trim();
                fail(new ReadFailure('status', code ?? stop ?? 'unknown', first));
            } else if (entries.length === 0 && read > 0) fail(new ReadFailure('output'));
            else finish(() => resolve(entries));
        });
    });
}
