// Layer 2, server. The task terminals whose line has ended, held in memory by the server that
// started them. tmux holds a task's pane once its line ends (`remain-on-exit`, panes/task-mark.ts)
// only until that server lists it: the server then reads the pane's output (the last OUTPUT_BYTES
// of its scrollback and screen), its listed record and what a run again needs (the line the pane
// was started with, its folder and the task's placeholder values), keeps them here and ends the
// tmux session. From then on the record is listed from here, with its status, until its tab is
// closed; nothing here outlives the server, so after a restart the record is gone.
//
// A server ends only a session whose task mark names it, that oculus minted and whose line has
// ended, and only while its pane is the one the list saw: the end and a run again of one id take
// turns, the end reads the pane again in its turn, and tmux kills the session only while that pane
// is still dead and has the pid the end read, so a session started again after the list was read,
// by this server or by another on the same tmux, is never ended. Another server on the same tmux
// lists the ended task as tmux holds it and never ends it.
//
// The held records are carried as the apps' stream terminals are (`StreamTerminals`): an attach is
// sent the held output as its screen, and what a page types or sizes is dropped. A run again
// starts a new tmux session under the same id (sessions.ts, `respawnTerminal`) and drops the
// record, so the page's tab shows the new run.

import { isOwnTerminal, type Terminal } from '../../../../data/model/index.ts';
import { engineDir } from '../../../../data/sources/config.ts';
import { LIST_FORMAT, TASK_ENV_PREFIX, parseTerminal } from '../sessions.ts';
import { TASK_OPTION, markServer } from './task-mark.ts';
import { sessionName } from './target.ts';

/**
 * The terminals the pages read beside tmux's own panes, held in this process: the apps' stream
 * terminals and the ended tasks. Their rows, their output (the promise a listener returns holds
 * the host's credit until every page has taken the bytes), what a page that attaches is sent
 * first, what the pages type, and the size a page last asked, which the terminal takes as a tmux
 * pane does.
 */
export type StreamTerminals = {
    list(): Terminal[];
    has(id: string): boolean;
    onChange(listener: () => void): void;
    onOutput(listener: (id: string, bytes: Buffer) => void | Promise<void>): void;
    /** The last bytes the terminal wrote, which the page's terminal is painted from. */
    replay(id: string): Buffer;
    input(id: string, bytes: Buffer): void;
    /** Give the terminal a size; true when that changed its size. */
    size(id: string, cols: number, rows: number): boolean;
    /** The terminal's size, null before a page asked one. */
    sized(id: string): { cols: number; rows: number } | null;
};

/** The holder of each id held in the process: the apps' streams, the ended tasks, or none. */
export function heldTerminals(
    streams: StreamTerminals | undefined,
    ended: StreamTerminals
): (id: string) => StreamTerminals | null {
    return (id) => (streams?.has(id) === true ? streams : ended.has(id) ? ended : null);
}

/** The most bytes of an ended task's output that are held. */
const OUTPUT_BYTES = 1024 * 1024;

/** An ended task as held: its record, its output and what a run again starts it with. */
export type HeldTask = {
    record: Terminal;
    /** The pane's scrollback and screen with their escape sequences, lines ended by CRLF. */
    output: Buffer;
    /** The words of the line the pane was started with, as tmux ran them. */
    argv: string[];
    /** The task's placeholder values, by their `OCULUS_ARG_<n>` names. */
    env: Record<string, string>;
    size: { cols: number; rows: number };
};

/** What the end reads of a pane before the list row: its state, its window and its first line. */
const PANE_FORMAT = [
    '#{pane_dead}',
    '#{pane_pid}',
    '#{window_width}',
    '#{window_height}',
    `#{${TASK_OPTION}}`,
    '#{pane_start_command}'
].join('\t');

/** The field of a list row that holds the task mark. */
const MARK_FIELD = LIST_FORMAT.split('\t').indexOf(`#{${TASK_OPTION}}`);

/** The escape sequences of a terminal's bytes (control sequences and operating system commands). */
// eslint-disable-next-line no-control-regex
const ANSI = /\u001b\[[0-9;?]*[ -/]*[@-~]|\u001b\][^\u0007\u001b]*(?:\u0007|\u001b\\)/g;

/** The bytes tmux's C-style escapes stand for, beside an octal number and an escaped character. */
const ESCAPES: Partial<Record<string, number>> = { n: 10, t: 9, r: 13, a: 7, b: 8, v: 11, f: 12 };

/**
 * One word of `pane_start_command` as it was given to tmux. tmux writes each word with its own
 * escapes (`args_escape`): a backslash before `n`, `t`, `r` and the like or before up to three
 * octal digits stands for that byte, and before any other character for the character itself.
 */
function unescaped(text: string): string {
    const bytes: Buffer[] = [];
    for (let at = 0; at < text.length;) {
        const point = text.codePointAt(at) ?? 0;
        const char = String.fromCodePoint(point);
        if (char !== '\\' || at + 1 >= text.length) {
            bytes.push(Buffer.from(char, 'utf8'));
            at += char.length;
            continue;
        }
        const octal = /^[0-7]{1,3}/.exec(text.slice(at + 1));
        if (octal !== null) {
            bytes.push(Buffer.from([parseInt(octal[0], 8) & 0xff]));
            at += 1 + octal[0].length;
            continue;
        }
        const next = String.fromCodePoint(text.codePointAt(at + 1) ?? 0);
        const byte = ESCAPES[next];
        bytes.push(byte === undefined ? Buffer.from(next, 'utf8') : Buffer.from([byte]));
        at += 1 + next.length;
    }
    return Buffer.concat(bytes).toString('utf8');
}

/**
 * The words of a pane's `pane_start_command`: tmux joins the words it ran by spaces, an empty
 * word written `''`, a word holding a space or one of `#';${}%` inside double quotes and a word
 * holding a double quote inside single quotes.
 */
function startWords(line: string): string[] {
    const words: string[] = [];
    let at = 0;
    while (at < line.length) {
        if (line[at] === ' ') {
            at += 1;
            continue;
        }
        const quote = line[at] === '"' || line[at] === "'" ? line[at] : null;
        if (quote !== null) at += 1;
        const end = quote ?? ' ';
        let raw = '';
        while (at < line.length && line[at] !== end) {
            const step = line[at] === '\\' && at + 1 < line.length ? 2 : 1;
            raw += line.slice(at, at + step);
            at += step;
        }
        if (quote !== null) at += 1;
        words.push(unescaped(raw));
    }
    return words;
}

/** The placeholder values of `show-environment -s`, which writes each as `NAME="value"; export`. */
function taskEnv(text: string): Record<string, string> {
    const env: Record<string, string> = {};
    const line = new RegExp(
        `^(${TASK_ENV_PREFIX}[1-9][0-9]*)="((?:[^"\\\\]|\\\\.)*)"; export`,
        'gms'
    );
    for (const found of text.matchAll(line)) {
        env[found[1]] = found[2].replace(/\\(.)/gs, '$1');
    }
    return env;
}

/**
 * The output a pane held as the bytes a page is painted from: the blank rows under the last line
 * dropped, each line ended by CRLF as a screen is, and no more than the last OUTPUT_BYTES, cut at
 * the start of a line.
 */
function heldOutput(text: string): Buffer {
    const bytes = Buffer.from(text.trimEnd().replaceAll('\n', '\r\n'), 'utf8');
    if (bytes.length <= OUTPUT_BYTES) return bytes;
    const tail = bytes.subarray(bytes.length - OUTPUT_BYTES);
    const line = tail.indexOf('\n');
    return line < 0 ? tail : tail.subarray(line + 1);
}

/**
 * The invocation that ends a task's session only while its pane is still dead and still the pane
 * whose pid the end read, which tmux decides in the command itself, and then asks whether the
 * session is still there: it fails when the session was ended, and answers when a run again
 * started in the pane meanwhile kept it. Every target names the session exactly (`=`), since tmux
 * otherwise takes a session whose name merely begins with it once the session itself is gone.
 */
function endArgs(session: string, pid: number): string[] {
    const same = `#{&&:#{pane_dead},#{==:#{pane_pid},${String(pid)}}}`;
    const kill = `kill-session -t =${session}`;
    return [
        'if-shell',
        '-F',
        '-t',
        `=${session}:`,
        same,
        kill,
        ';',
        'has-session',
        '-t',
        `=${session}`
    ];
}

/** The ended tasks one server started, and the turns of the end and a run again of each id. */
export class EndedTasks implements StreamTerminals {
    /** The identity the task mark names this server by. */
    readonly server: string;
    #run: (args: string[]) => Promise<string>;
    #held = new Map<string, HeldTask>();
    /** Per id, the tail of its turns: an end and a run again of one id run one after the other. */
    #turns = new Map<string, Promise<unknown>>();
    /** The id and pane pid of each end queued, so a list read twice queues it once. */
    #ending = new Set<string>();
    #changed = new Set<() => void>();
    #screens = new Set<(id: string, terminal: Terminal | null) => void>();
    #closed = false;

    /** `server` names this server in a task mark; the folder oculus runs from when absent. */
    constructor(server: string | undefined, run: (args: string[]) => Promise<string>) {
        this.server = server ?? engineDir();
        this.#run = run;
    }

    has(id: string): boolean {
        return this.#held.has(id);
    }

    list(): Terminal[] {
        return [...this.#held.values()].map((held) => held.record);
    }

    /**
     * A list read from tmux with the held records put in, each where tmux lists a session of its
     * name, which is by name. A session tmux lists under a held id is the newer one and is kept.
     */
    over(read: Terminal[]): Terminal[] {
        const listed = new Set(read.map((one) => one.id));
        const held = this.list().filter((one) => !listed.has(one.id));
        if (held.length === 0) return read;
        const rows = [...read, ...held];
        const panes = rows.filter((one) => one.byHand === undefined);
        panes.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
        return [...panes, ...rows.filter((one) => one.byHand !== undefined)];
    }

    replay(id: string): Buffer {
        return this.#held.get(id)?.output ?? Buffer.alloc(0);
    }

    sized(id: string): { cols: number; rows: number } | null {
        return this.#held.get(id)?.size ?? null;
    }

    /** What a page types into an ended task is dropped. */
    input(): void {
        return;
    }

    /** A size a page asks of an ended task is dropped. */
    size(): boolean {
        return false;
    }

    /** An ended task writes nothing. */
    onOutput(): void {
        return;
    }

    onChange(listener: () => void): void {
        this.#changed.add(listener);
    }

    /**
     * Called when the screen of a held id changed: it was cleared, or a run again started a new
     * session under it, which is handed over as the start listed it.
     */
    onScreen(listener: (id: string, terminal: Terminal | null) => void): void {
        this.#screens.add(listener);
    }

    #tell(): void {
        for (const listener of this.#changed) listener();
    }

    /** All the text an ended task's output holds, without its escape sequences. */
    output(id: string): string {
        const held = this.#held.get(id);
        if (held === undefined) return '';
        return `${held.output.toString('utf8').replace(ANSI, '').replaceAll('\r\n', '\n')}\n`;
    }

    /** Empty an ended task's output. */
    clear(id: string): void {
        const held = this.#held.get(id);
        if (held === undefined) return;
        held.output = Buffer.alloc(0);
        for (const listener of this.#screens) listener(id, null);
    }

    /** Set an ended task's title, icon or colour; an empty value unsets it. */
    style(id: string, style: { title?: string; icon?: string; color?: string }): void {
        const held = this.#held.get(id);
        if (held === undefined) return;
        held.record = { ...held.record, ...style };
        this.#tell();
    }

    /** Forget an ended task: its tab was closed. */
    drop(id: string): void {
        if (this.#held.delete(id)) this.#tell();
    }

    /** Run `work` in the turn of an id, handed the task held under it or null. */
    inTurn<T>(id: string, work: (held: HeldTask | null) => Promise<T>): Promise<T> {
        const run = (): Promise<T> => work(this.#held.get(id) ?? null);
        const after = (this.#turns.get(id) ?? Promise.resolve()).then(run, run);
        const tail = after.catch(() => undefined);
        this.#turns.set(id, tail);
        void tail.then(() => {
            if (this.#turns.get(id) === tail) this.#turns.delete(id);
        });
        return after;
    }

    /**
     * Run a task again in the turn of its id. `work` starts it: a new session under the id when
     * the task is held, which then is dropped and its screen handed the new terminal, or a run in
     * the pane tmux still holds.
     */
    again(id: string, work: (held: HeldTask | null) => Promise<Terminal | null>) {
        return this.inTurn(id, async (held) => {
            const terminal = await work(held);
            if (held !== null && this.#held.get(id) === held) {
                this.#held.delete(id);
                for (const listener of this.#screens) listener(id, terminal);
            }
            return terminal;
        });
    }

    /**
     * Queue the end of each task of a list read whose line has ended, that this server started and
     * that oculus minted. `text` is the list as tmux answered it (panes/listing.ts).
     */
    endFrom(text: string): void {
        if (this.#closed) return;
        for (const line of text.split('\n')) {
            const listed = parseTerminal(line);
            if (listed === null || listed.foreign === true || !listed.task) continue;
            if (listed.exit === null) continue;
            if (markServer(line.split('\t')[MARK_FIELD] ?? '') !== this.server) continue;
            const key = `${listed.id}\t${String(listed.pid)}`;
            if (this.#ending.has(key)) continue;
            this.#ending.add(key);
            void this.inTurn(listed.id, () => this.#end(listed.id, listed.pid))
                .catch((error: unknown) => {
                    const said = error instanceof Error ? error.message : String(error);
                    console.error(`pty: the end of ${listed.id} could not be read: ${said}`);
                })
                .finally(() => this.#ending.delete(key));
        }
    }

    /**
     * End one task in its turn: read its pane again, and only when it is still the pane the list
     * saw (its pid), its line has ended and its mark names this server, hold its record, output,
     * first line and placeholder values and have tmux end the session (`endArgs`); once it ended,
     * tell the listeners. A session gone meanwhile is left alone, and a session tmux kept because a
     * run again started in its pane meanwhile is left running and not held. Every read names the
     * session exactly, so a session gone meanwhile is never read through another whose name
     * begins with it.
     */
    async #end(id: string, pid: number): Promise<void> {
        if (this.#closed || !isOwnTerminal(id)) return;
        const session = sessionName(id);
        const pane = ['display-message', '-p', '-t', `=${session}:`];
        const read = await this.#run([...pane, PANE_FORMAT, ';', ...pane, LIST_FORMAT]).catch(
            () => null
        );
        if (read === null) return;
        const cut = read.indexOf('\n');
        const [dead, panePid, cols, rows, mark, start = ''] = read.slice(0, cut).split('\t');
        const record = parseTerminal(read.slice(cut + 1).replace(/\n$/, ''));
        if (record?.id !== id || record.foreign === true) return;
        if (dead !== '1' || Number(panePid) !== pid || markServer(mark) !== this.server) return;
        // A read that fails because the session or its server went away meanwhile leaves it alone;
        // any other failure is the caller's to log.
        const kept = await Promise.all([
            this.#run(['capture-pane', '-p', '-e', '-J', '-S', '-', '-t', `=${session}:`]),
            this.#run(['show-environment', '-s', '-t', `=${session}`])
        ]).catch(async (error: unknown) => {
            const there = await this.#run(['has-session', '-t', `=${session}`]).then(
                () => true,
                () => false
            );
            if (there) throw error;
            return null;
        });
        // The holder may have been closed while the pane was read.
        if (kept === null || this.#isClosed()) return;
        const [output, environment] = kept;
        const held: HeldTask = {
            record: { ...record, attached: false },
            output: heldOutput(output),
            argv: startWords(start),
            env: taskEnv(environment),
            size: { cols: Number(cols), rows: Number(rows) }
        };
        // Held before the kill, so a list read that lands once the session is gone finds the
        // record, and told to no one until the kill is known: a page sees the change only then.
        this.#held.set(id, held);
        const left = await this.#run(endArgs(session, pid)).then(
            () => true,
            () => false
        );
        if (!left) {
            this.#tell();
            return;
        }
        // A run again started in the pane meanwhile, by another server on the same tmux, is left
        // running and listed as tmux holds it.
        if (this.#held.get(id) === held) this.#held.delete(id);
    }

    #isClosed(): boolean {
        return this.#closed;
    }

    close(): void {
        this.#closed = true;
        this.#held.clear();
        this.#changed.clear();
        this.#screens.clear();
    }
}
