// Layer 2, server. The `pty:<id>` channels, and with the language
// server relay (server/machine/lsp/relay/relay.ts) the only place the socket accepts anything from
// the page beyond a subscription.
//
// A page subscribes to `pty:<id>`, gets what the pane already shows as its first message, with the
// modes its program set, and then one message per chunk tmux reports for that pane, each chunk
// read for a set or reset of focus reporting, which is kept on the pane (panes/focus-mode.ts) since
// tmux keeps no flag of it that the first message could read. It sends back `input` and `resize`,
// a `resize` also just before it subscribes, and both are accepted only from a socket the socket
// module found carrying the write token (server/root/socket.ts, which hands `gate` the
// `canWrite(sink)` that `inbound` asks); a socket without the token reads every channel and writes
// to none. That is the rule that the socket accepts nothing from the page except subscriptions
// and, from a socket whose subscription carried the write token, terminal input and the frames of
// an `lsp:<language>` channel, made concrete for the terminals.
//
// The first message carries the pane's columns and rows beside its bytes, and a page draws its grid
// at that size. A terminal takes the size the page last asked, which is the grid last typed in,
// clicked, focused or mounted, and once a resize has run, on the socket or through the terminal
// route (`resized`), every other page attached to the terminal is sent the screen again at the new
// size, so every grid shows what the pane holds at the size its program draws for. Each screen
// says whether the page it goes to holds the size (panes/sizes.ts), so only that page's grid typed
// in last sends its box when the box changes.
//
// A control client is opened per attached terminal and closed a minute after nothing is attached to
// that terminal, so a machine with no terminal open runs no control client. While one is open,
// tmux's own `%session-changed` and its relatives say when the terminal list moved; while none is,
// a `list-sessions` does, every five seconds while a page is attached to a terminal and once a
// minute while none is. Beside these, every tick of the process table lists the panes while a
// page is subscribed (below), attached or not. tmux sends no notice when a task's line ends, so
// while a task terminal runs the list is read every five seconds, a page or control client open or
// not, and its result reaches the page within five seconds. Such a list hands this server's ended
// tasks to `ended` (panes/ended.ts), each then served as a stream terminal is until closed or run.
//
// Reads of the list run side by side and may answer in any order, so every read takes a turn when
// it starts and its answer is taken only while no read that started later has been taken: an older
// answer never puts back a list that a newer one has replaced. An answer of "no server" is read
// again before it is taken as an empty list, because tmux refuses a connection for a moment and
// that one answer would otherwise tell every page that all its terminals have ended.
//
// The agent in each pane comes from the process table (panes/agent-watch.ts), which a list read
// takes as last answered. Its tick also lists the panes, and one that changes a terminal's id, its
// agent or a by-hand pane's session or size starts one list read of its own, with or without a
// control client.
//
// `Turns` (latex/turns.ts) serves the build requests of the terminal route one at a time per
// build; the `Terminals` of a server holds the one every request of that server shares.

import { z } from 'zod';
import { SCROLLBACK_LINES } from '../../../data/model/index.ts';
import type {
    Message,
    PtyPayload,
    Terminal,
    TerminalInput,
    TerminalResize
} from '../../../data/model/index.ts';
import type { Hub, Sink } from '../../core/channels.ts';
import { anyNumberShape } from '../../../data/shapes/shapes.ts';
import type { Entry } from '../processes/table.ts';
import { AgentWatch } from './panes/agent-watch.ts';
import { EndedTasks, heldTerminals, type StreamTerminals } from './panes/ended.ts';
import { paneScreen, type PaneScreen } from './panes/capture.ts';
import { TerminalSizes, terminalSize } from './panes/sizes.ts';
import { focusArgs, focusModeIn } from './panes/focus-mode.ts';
import { tmuxDriver, type TerminalDriver } from './panes/driver.ts';
import { paneListArgs, panesOf, terminalsOf } from './panes/listing.ts';
import { targetOf } from './panes/target.ts';
import { isOwnTerminal, isTerminalId, serverPid, resizeArgs, inputArgs } from './sessions.ts';
import { Turns } from './latex/turns.ts';
import { noServer, silenceWords, type TmuxOptions } from './tmux.ts';
import { engineDir, loadConfig, textCatalog } from '../../../data/sources/config.ts';

/** The prefix of a terminal channel. */
export const CHANNEL_PREFIX = 'pty:';

/** Milliseconds between two `list-sessions` calls while a page is attached to a terminal. */
export const POLL_MS = 5000;

/**
 * Milliseconds between two `list-sessions` calls of the poll while nothing is attached and no task
 * terminal runs. Nobody is looking at a terminal then, and the only thing the list can report is a
 * session started outside oculus, so a minute is soon enough and costs a twelfth of the calls the
 * attached rate does. A subscribed page's process table ticks list the panes as well.
 */
export const IDLE_POLL_MS = 60000;

/**
 * How many further reads confirm an answer of "no server" before it is taken as the empty list, and
 * the milliseconds before each. A tmux that has really exited says so on every read; one that
 * refused a single connection does not.
 */
export const NO_SERVER_CONFIRMS = 2;
export const NO_SERVER_CONFIRM_MS = 300;

/** The channel a terminal's output goes out on. */
export function ptyChannel(id: string): string {
    return `${CHANNEL_PREFIX}${id}`;
}

/** The terminal a channel names, or null when the channel is not a terminal's. */
export function channelTerminal(channel: string): string | null {
    if (!channel.startsWith(CHANNEL_PREFIX)) return null;
    const id = channel.slice(CHANNEL_PREFIX.length);
    return isTerminalId(id) ? id : null;
}

/**
 * Two chunks of one terminal as one. The Hub keeps only the newest message per channel for a sink
 * that is behind, which for a stream of bytes would be output the page never sees; on a `pty:`
 * channel the held chunk and the next one are joined instead, so a slow page is late and never
 * short. The version is the newer one's, since that is how many chunks have gone out.
 */
export function mergeChunks(held: Message, next: Message): Message {
    const first = Buffer.from((held.payload as PtyPayload).bytes, 'base64');
    const second = Buffer.from((next.payload as PtyPayload).bytes, 'base64');
    return {
        channel: next.channel,
        version: next.version,
        payload: { bytes: Buffer.concat([first, second]).toString('base64') }
    };
}

/** The channel of a message: the text of a `pty:<id>` channel that names a terminal. */
const terminalChannelShape = z.string().refine((channel) => channelTerminal(channel) !== null);

/**
 * The two messages this module knows. A message of another type, a channel that names no terminal
 * and a field of the wrong type each refuse the whole message; the keys the shape does not name are
 * left out of the answer.
 */
const terminalMessageShape = z.union([
    z.object({ type: z.literal('input'), channel: terminalChannelShape, bytes: z.string() }),
    z.object({
        type: z.literal('resize'),
        channel: terminalChannelShape,
        cols: anyNumberShape,
        rows: anyNumberShape,
        turn: z.number().optional().catch(undefined)
    })
]) satisfies z.ZodType<TerminalInput | TerminalResize>;

/** One inbound message from the page, or null when it is neither of the two this module knows. */
export function terminalMessage(data: string): TerminalInput | TerminalResize | null {
    let parsed: unknown;
    try {
        parsed = JSON.parse(data);
    } catch {
        return null;
    }
    const message = terminalMessageShape.safeParse(parsed);
    return message.success ? message.data : null;
}

export type { StreamTerminals } from './panes/ended.ts';

export type TerminalsOptions = {
    /** The tmux side; the control client of this module when absent. */
    driver?: TerminalDriver;
    /** The terminals the hosts of apps hold as streams. */
    streams?: StreamTerminals;
    /** How many lines of scrollback an attaching page is given. */
    scrollbackLines?: number;
    /**
     * Milliseconds between two list polls while a page is attached or a task terminal runs, and
     * between two reads of the process table while a page is subscribed; 0 turns both off.
     */
    poll?: number;
    /** One read of the process table; `ps` when absent. */
    table?: (signal: AbortSignal) => Promise<Entry[]>;
    /** Milliseconds between two list polls while nothing is attached; 0 turns the poll off. */
    idlePoll?: number;
    /** Passed to the default driver. A test points it at a private tmux server. */
    tmux?: TmuxOptions;
    /** The text catalogue a failed read is worded from; the engine's when absent. */
    text?: () => Record<string, string>;
    /** The identity a task mark names this server by; the folder it runs from when absent. */
    server?: string;
};

/**
 * The terminals as the socket sees them: who is attached to what, what may write, and the list the
 * `sessions` channel carries.
 */
export class Terminals {
    /** The turns of the requests that start one build, which every page's request shares. */
    readonly turns = new Turns();
    /** The ended tasks this server started, held after their tmux session ended. */
    readonly ended: EndedTasks;
    #hub: Hub;
    #driver: TerminalDriver;
    #lines: number;
    #text: () => Record<string, string>;
    #attached = new Map<string, Set<Sink>>();
    #held = new Map<Sink, Set<string>>();
    /** The sizes the sockets ask, and which socket holds each terminal's size (panes/sizes.ts). */
    #sizes = new TerminalSizes();
    /**
     * Per tmux terminal, the sinks whose screen is being read, each with the output that came after
     * the reply of the last read: the screen holds what came before it.
     */
    #opening = new Map<string, Map<Sink, Buffer[]>>();
    /** How many pane reads `#screen` began, which numbers each read. */
    #reads = 0;
    /** Per sink and terminal, the number of the last pane read begun; an older read sends none. */
    #reading = new Map<Sink, Map<string, number>>();
    /**
     * Per terminal, the sinks to be sent the screen again once the commands queued before have run,
     * while that send waits in the terminal's command chain, so resizes in a row send each sink one
     * screen, read at the last size.
     */
    #again = new Map<string, Set<Sink>>();
    /**
     * The tail of each terminal's command chain while one runs, so its keystrokes reach tmux in
     * order and an attach reads the pane after the resizes asked before it.
     */
    #queue = new Map<string, Promise<void>>();
    /**
     * Per tmux terminal a page reads, the focus reporting its program last set or reset and the
     * unfinished sequence its last chunk of output ended in (panes/focus-mode.ts).
     */
    #focus = new Map<string, { mode: boolean | null; carry: string }>();
    /** The last list tmux gave, or null before it has given one. */
    #tmux: Terminal[] | null = null;
    /** The terminals the pages are told of: tmux's and the apps' stream terminals. */
    #terminals: Terminal[] | null = null;
    /**
     * Tmux's words for the last read when it failed for a reason other than "no server" (a socket
     * path too long to reach, a tmux that cannot run), or the catalogue's when tmux said nothing (a
     * call killed at its timeout), null once a list is taken.
     */
    #unreadable: string | null = null;
    #streams: StreamTerminals | undefined;
    /** The holder of a terminal held in this process, an app's stream or an ended task, or null. */
    #memory: (id: string) => StreamTerminals | null;
    #signature = '';
    #listeners = new Set<() => void>();
    #poll: number;
    #idlePoll: number;
    #timer: ReturnType<typeof setInterval> | null = null;
    /**
     * The period the running timer was armed with, so an attach that changes nothing rearms none.
     */
    #period = 0;
    #closed = false;
    #canWrite: (sink: Sink) => boolean = () => false;
    /** The turn of the read that started last, and of the newest read whose answer was taken. */
    #issued = 0;
    #applied = 0;
    /** The pid of the tmux server that gave the last list taken, null when that list named none. */
    #serverPid: number | null = null;
    /** The waits between a no-server answer and the read that confirms it, each with its waker. */
    #pauses = new Set<() => void>();
    /** The text of the last list taken, which a tick's list and table are compared with. */
    #listing = '';
    /** The process table the agents of the list are read from. */
    #agents: AgentWatch;
    /** The sockets subscribed to anything, while which the table is read. */
    #pages = new Set<Sink>();
    /** Settles when the first list is taken, which an attach to a by-hand id waits for. */
    #listed = Promise.withResolvers<undefined>();

    constructor(hub: Hub, options: TerminalsOptions = {}) {
        this.#hub = hub;
        this.#driver = options.driver ?? tmuxDriver(options.tmux ?? {});
        this.#lines = options.scrollbackLines ?? SCROLLBACK_LINES;
        this.#text = options.text ?? (() => textCatalog(loadConfig(engineDir()).config));
        this.#driver.onOutput((id, bytes) => this.#output(id, bytes));
        this.#driver.onChange(() => this.refresh());
        this.#streams = options.streams;
        this.#streams?.onOutput((id, bytes) => this.#streamOutput(id, bytes));
        this.#streams?.onChange(() => this.#took(this.#tmux));
        this.ended = new EndedTasks(options.server, (args) => this.#driver.run(args));
        this.#memory = heldTerminals(this.#streams, this.ended);
        this.ended.onChange(() => this.#follow());
        this.ended.onChange(() => this.refresh());
        this.ended.onScreen((id, terminal) => this.#ranAgain(id, terminal));
        this.#poll = options.poll ?? POLL_MS;
        // `poll: 0` is how a caller asks for no list poll at all, so the idle rate follows it
        // unless the caller named one of its own.
        this.#idlePoll = options.idlePoll ?? (this.#poll === 0 ? 0 : IDLE_POLL_MS);
        this.#agents = new AgentWatch({
            table: options.table,
            list: () => this.#driver.run(paneListArgs()),
            poll: this.#poll,
            answered: (before, after, list) => {
                if (panesOf(this.#listing, before) !== panesOf(list ?? this.#listing, after)) {
                    this.refresh();
                }
            }
        });
        this.#arm();
        this.refresh();
    }

    /**
     * Whether a task terminal's line is running in the last list taken. Its end is a change tmux
     * does not announce, so it keeps the fast rate and the poll that ignores the control client.
     */
    #taskRuns(): boolean {
        return (this.#tmux ?? []).some((one) => one.task && one.exit === null);
    }

    /**
     * Arm the list poll at the rate the current attachment and the last list call for, and do
     * nothing when it is already armed at that rate. Called at construction, whenever a page
     * attaches or detaches and whenever the list changes.
     */
    #arm(): void {
        const wanted = this.#attached.size > 0 || this.#taskRuns() ? this.#poll : this.#idlePoll;
        if (this.#closed || wanted === this.#period) return;
        if (this.#timer !== null) clearInterval(this.#timer);
        this.#timer = null;
        this.#period = wanted;
        if (wanted <= 0) return;
        this.#timer = setInterval(() => {
            // While a control client is open, tmux itself says when the list moved, except for the
            // end of a task terminal's line.
            if (!this.#driver.live() || this.#taskRuns()) this.refresh();
        }, wanted);
        const timer = this.#timer;
        if (typeof timer === 'object' && typeof timer.unref === 'function') timer.unref();
    }

    /**
     * Every oculus terminal as the last list reported it, or null before any list was read. The
     * `sessions` payload carries this, and carries no list while it is null, so a page that
     * connects in the moment after the server starts is not told that every terminal has gone.
     */
    list(): Terminal[] | null {
        return this.#terminals;
    }

    /**
     * Why the terminal list cannot be read: tmux's words for the newest read when it failed for a
     * reason other than "no server", or the catalogue's when tmux said nothing, null once a list is
     * taken. The listeners are told when it changes, so the schedules can say why they wait while
     * no list was ever read.
     */
    unreadable(): string | null {
        return this.#unreadable;
    }

    /** Called when the list changed; the sessions watcher republishes its payload on it. */
    onChange(listener: () => void): () => void {
        this.#listeners.add(listener);
        return () => this.#listeners.delete(listener);
    }

    /**
     * Re-read the list and tell the listeners when it moved. Another read may be in flight: the
     * answer of this one is dropped when a read that started after it has been taken already.
     */
    refresh(): void {
        if (this.#closed) return;
        this.#issued += 1;
        this.#read(this.#issued).catch((error: unknown) => {
            console.error(`pty: the terminal list could not be taken: ${reason(error)}`);
        });
    }

    /**
     * One read and what follows its answer. Any failure but "no server" says nothing about the
     * terminals (a timeout, a busy server), so the last list stands and an empty one would have
     * every page close its Terminal tabs. "No server" is the answer of a tmux that has exited and
     * of one whose socket could not be reached for a while, and a control client tells them
     * apart in two ways. A control client's process ends with the tmux server, so while one runs
     * tmux runs too. With none, the pid of the server that gave the last list is asked of the
     * operating system (serverRuns), which answers while the socket is unreachable. The answer is
     * read again NO_SERVER_CONFIRMS times, NO_SERVER_CONFIRM_MS apart, and is the empty list only
     * when every read gave it and neither holds: no control client runs, and no kept pid is a
     * running tmux (none is kept before a list was read, or when it names none). In the other two
     * cases the read is given up and the last list stands, however long the socket stays
     * unreachable, and the list is read again at the next change tmux reports or the next poll.
     */
    async #read(turn: number): Promise<void> {
        for (let confirmed = 0; ; confirmed += 1) {
            let text: string;
            try {
                text = await this.#driver.run(paneListArgs());
            } catch (error) {
                const said = reason(error);
                if (!noServer(said)) {
                    this.#failed(turn, silenceWords(error, this.#text) ?? said);
                    return;
                }
                if (confirmed >= NO_SERVER_CONFIRMS) {
                    if (!this.#driver.live() && !(await this.#serverKeptRuns()))
                        this.#take(turn, []);
                    return;
                }
                await this.#pause(NO_SERVER_CONFIRM_MS);
                if (this.#stale(turn)) return;
                continue;
            }
            await this.#agents.settled();
            if (!this.#stale(turn)) {
                this.#serverPid = serverPid(text);
                this.#listing = text;
                this.ended.endFrom(text);
            }
            this.#take(turn, terminalsOf(text, this.#agents.table()));
            return;
        }
    }

    /**
     * Whether the tmux server that gave the last list still runs. False when no list named a
     * server, and when the driver cannot tell, which is the same as a server that does not run.
     */
    async #serverKeptRuns(): Promise<boolean> {
        const pid = this.#serverPid;
        if (pid === null) return false;
        return this.#driver.serverRuns(pid).catch(() => false);
    }

    /** Whether a read's answer no longer counts: the channels closed, or a newer read was taken. */
    #stale(turn: number): boolean {
        return this.#closed || turn < this.#applied;
    }

    /** Take the answer of the read of a turn, unless it is stale. */
    #take(turn: number, terminals: Terminal[]): void {
        if (this.#stale(turn)) return;
        this.#applied = turn;
        const cleared = this.#unreadable !== null;
        this.#unreadable = null;
        if (!this.#took(terminals) && cleared) this.#tell();
    }

    /** Keep tmux's words of a failed read that is not stale, and tell the listeners of a change. */
    #failed(turn: number, said: string): void {
        if (this.#stale(turn) || this.#unreadable === said) return;
        this.#unreadable = said;
        this.#tell();
    }

    #tell(): void {
        for (const listener of this.#listeners) listener();
    }

    /** Wait, and wake early when the channels close, so a waiting read does not outlive them. */
    #pause(ms: number): Promise<void> {
        return new Promise((resolve) => {
            const wake = (): void => {
                clearTimeout(timer);
                this.#pauses.delete(wake);
                resolve();
            };
            const timer = setTimeout(wake, ms);
            if (typeof timer === 'object' && typeof timer.unref === 'function') timer.unref();
            this.#pauses.add(wake);
        });
    }

    /** The socket's answer to whether a sink carried the write token; until given, none did. */
    gate(canWrite: (sink: Sink) => boolean): void {
        this.#canWrite = canWrite;
    }

    /** A subscribe message: the pty channels in it are attached to the sink. */
    subscribed(sink: Sink, channels: string[]): void {
        this.#pages.add(sink);
        this.#agents.watched(true);
        for (const channel of channels) {
            const id = channelTerminal(channel);
            if (id !== null) void this.#attach(sink, id);
        }
    }

    /**
     * One message from the page that was not a subscription. True when it was a terminal message,
     * which is what tells the socket the message was accounted for. A socket that did not carry
     * the write token can read every channel and write to none, so a page of another origin that
     * got past the handshake types nothing. A page types only into a terminal it is attached to. A
     * page resizes a terminal before it attaches, so the screen it is sent is read at its grid's
     * size: the size a socket asks of a terminal it is not attached to is kept for its attach and
     * applied there (`#attach`), and never sizes the terminal before then, so a late resize from a
     * page that has left sizes nothing another page is viewing.
     */
    inbound(sink: Sink, data: string): boolean {
        const message = terminalMessage(data);
        if (message === null) return false;
        const id = channelTerminal(message.channel);
        if (id === null) return true;
        if (!this.#canWrite(sink)) {
            console.error(`pty: input on ${message.channel} from a socket without the write token`);
            return true;
        }
        if (this.#attached.get(id)?.has(sink) !== true) {
            if (message.type === 'input') return true;
            this.#sizes.ask(sink, id, {
                cols: message.cols,
                rows: message.rows,
                turn: message.turn
            });
            return true;
        }
        this.#chain(id, () =>
            message.type === 'input'
                ? this.#input(id, message.bytes)
                : this.#resize(id, message, sink)
        );
        return true;
    }

    /**
     * Run one command of a terminal after the ones asked before it. Each keystroke is its own
     * message, typed by the terminal's control client or by a tmux process of its own, and two of
     * them started at once can finish in either order, which types "ceho" for "echo".
     */
    #chain(id: string, work: () => Promise<void>): void {
        const after = (this.#queue.get(id) ?? Promise.resolve()).then(work, work);
        this.#queue.set(id, after);
        void after.then(() => {
            if (this.#queue.get(id) === after) this.#queue.delete(id);
        });
    }

    /** The socket closed: nothing is delivered to this sink, and the tmux sessions live on. */
    remove(sink: Sink): void {
        this.#sizes.drop(sink);
        this.#reading.delete(sink);
        this.#pages.delete(sink);
        this.#agents.watched(this.#pages.size > 0);
        const ids = this.#held.get(sink);
        if (ids === undefined) return;
        this.#held.delete(sink);
        for (const id of ids) {
            this.#again.get(id)?.delete(sink);
            const sinks = this.#attached.get(id);
            if (sinks === undefined) continue;
            sinks.delete(sink);
            if (sinks.size === 0) {
                this.#attached.delete(id);
                this.#queue.delete(id);
                this.#focus.delete(id);
                this.#hub.merge(ptyChannel(id), null);
            }
        }
        this.#follow();
        this.#arm();
    }

    close(): void {
        this.#closed = true;
        if (this.#timer !== null) clearInterval(this.#timer);
        this.#timer = null;
        this.#period = 0;
        this.#agents.close();
        this.#pages.clear();
        this.#listed.resolve(undefined);
        for (const wake of [...this.#pauses]) wake();
        for (const id of this.#attached.keys()) this.#hub.merge(ptyChannel(id), null);
        this.#listeners.clear();
        this.#attached.clear();
        this.#held.clear();
        this.#sizes.clear();
        this.#reading.clear();
        this.#again.clear();
        this.ended.close();
        this.#driver.close();
    }

    /** Take a list read from tmux; true when the listeners were told it changed. */
    #took(read: Terminal[] | null): boolean {
        if (read === null) return false;
        this.#tmux = read;
        this.#listed.resolve(undefined);
        const terminals = [...this.ended.over(read), ...(this.#streams?.list() ?? [])];
        // Everything the reader sets on a terminal is in the signature, so a rename or a new icon
        // or colour is a change the pages are told of, and so is the end of a task terminal's line.
        // The pane's process is in it too: a task terminal run again that ends with the status it
        // ended with before is another process, and the pages are told of it. So is the agent the
        // table shows and the size of a by-hand pane, which its grid is drawn at.
        const signature = JSON.stringify(
            terminals.map((one) => [
                one.id,
                one.name,
                one.title,
                one.icon,
                one.color,
                one.task,
                one.exit,
                one.pid,
                one.app,
                one.kind,
                one.agent,
                one.byHand
            ])
        );
        // The first list is taken even when it is empty: it is what turns "not read yet" into a
        // list.
        if (this.#terminals !== null && signature === this.#signature) return false;
        this.#signature = signature;
        this.#terminals = terminals;
        // A by-hand pane's session may be another one now, which its control client follows.
        this.#follow();
        this.#arm();
        this.#tell();
        return true;
    }

    /**
     * Attach one sink to one terminal and send it the terminal's screen (`#screen`). A second page
     * attaching is sent its own screen; the size the socket asked before it attached is applied
     * first, so the pane is read at that size, and that resize sends every other page the screen
     * again at the size (`#resize`). A by-hand id attaches only while the list holds it: a session
     * named like one, or an id saved from an earlier tmux server, reads nothing.
     */
    async #attach(sink: Sink, id: string): Promise<void> {
        if (!isOwnTerminal(id)) {
            await this.#listed.promise;
            if (!this.#pages.has(sink) || !this.#byHand().has(id)) return;
        }
        const channel = ptyChannel(id);
        const sinks = this.#attached.get(id) ?? new Set<Sink>();
        if (!sinks.has(sink)) {
            sinks.add(sink);
            this.#attached.set(id, sinks);
            this.#hub.merge(channel, mergeChunks);
            const held = this.#held.get(sink) ?? new Set<string>();
            held.add(id);
            this.#held.set(sink, held);
            this.#follow();
            this.#arm();
        }
        const size = this.#sizes.asked(sink, id);
        if (size !== undefined) this.#chain(id, () => this.#resize(id, size, sink));
        if (this.#memory(id) !== null) this.#hub.subscribe(sink, [channel], false);
        await this.#screen(sink, id, false);
    }

    /**
     * Send one attached sink the terminal's screen at version 0: a stream terminal's replay, or a
     * tmux pane's screen (capture.ts, `paneScreen`), each with the terminal's columns and rows,
     * which the page draws it at, taken after the commands queued before (unless `inChain` says
     * this runs in the terminal's command chain itself), so it follows the resizes asked before it.
     * The page resets its grid for the screen, which holds the output written before it, so a chunk
     * the hub holds back for the sink is dropped, and a tmux terminal's sink takes the channel's
     * chunks only once its screen is sent. The pane is read through the terminal's control client
     * once that is attached, and the output that came after the last read's reply goes out behind
     * the screen in the same message. Of two reads for one sink that overlap, only the later sends,
     * since the output after the earlier read's reply is held for the later one. A sink that left
     * while the pane was read is sent nothing. A screen sent in the command chain is handed to the
     * sink in order and not waited for, so a page whose socket takes it slowly holds up no other
     * page's keystrokes and resizes.
     */
    async #screen(sink: Sink, id: string, inChain: boolean): Promise<void> {
        const channel = ptyChannel(id);
        const memory = this.#memory(id);
        if (memory !== null) {
            if (!inChain) await this.#queue.get(id);
            const replay = memory.replay(id);
            if (!this.#attached.get(id)?.has(sink)) return;
            this.#hub.unsubscribe(sink, [channel]);
            this.#hub.subscribe(sink, [channel], false);
            const sent = this.#sendScreen(sink, id, replay, memory.sized(id));
            if (!inChain) await sent;
            return;
        }
        this.#reads += 1;
        const generation = this.#reads;
        const reads = this.#reading.get(sink) ?? new Map<string, number>();
        reads.set(id, generation);
        this.#reading.set(sink, reads);
        this.#hub.unsubscribe(sink, [channel]);
        const after: Buffer[] = [];
        const opening = this.#opening.get(id) ?? new Map<Sink, Buffer[]>();
        opening.set(sink, after);
        this.#opening.set(id, opening);
        let read: PaneScreen;
        try {
            if (!inChain) await this.#queue.get(id);
            const reading = (args: string[]): Promise<string> =>
                this.#driver.read(id, args, () => (after.length = 0));
            read = await paneScreen(targetOf(id), this.#lines, reading);
        } finally {
            if (opening.get(sink) === after) opening.delete(sink);
            if (opening.size === 0 && this.#opening.get(id) === opening) this.#opening.delete(id);
        }
        if (this.#reading.get(sink)?.get(id) !== generation) return;
        this.#reading.get(sink)?.delete(id);
        if (!this.#attached.get(id)?.has(sink)) return;
        this.#hub.subscribe(sink, [channel], false);
        const bytes = Buffer.concat([Buffer.from(read.screen, 'utf8'), ...after]);
        const sent = this.#sendScreen(sink, id, bytes, read.size);
        if (!inChain) await sent;
    }

    /**
     * Send a sink a terminal's screen as the message of version 0: the scrollback is not a chunk,
     * so it carries no chunk number, and the chunks count from 1. It says whether the sink holds
     * the terminal's size and echoes the turn of the sink's last resize (panes/sizes.ts).
     */
    async #sendScreen(
        sink: Sink,
        id: string,
        bytes: Buffer,
        size: { cols: number; rows: number } | null
    ): Promise<void> {
        const held = this.#sizes.of(sink, id);
        const payload: PtyPayload = { bytes: bytes.toString('base64'), ...size, ...held };
        const message = { channel: ptyChannel(id), version: 0, payload };
        try {
            await sink.send(JSON.stringify(message));
        } catch (error) {
            console.error(`pty: the screen of ${id} could not be sent: ${reason(error)}`);
        }
    }

    /**
     * After a resize has run, send every sink attached to the terminal but `except` the screen
     * again at the new size, in the terminal's command chain behind the commands queued before. A
     * send that already waits there takes the sinks in, so resizes in a row send each sink one
     * screen, of the last size, and no output twice.
     */
    #sendAgain(id: string, except: Sink | null): void {
        const sinks = [...(this.#attached.get(id) ?? [])].filter((one) => one !== except);
        const waiting = this.#again.get(id);
        if (waiting !== undefined) {
            for (const sink of sinks) waiting.add(sink);
            return;
        }
        if (sinks.length === 0) return;
        const again = new Set(sinks);
        this.#again.set(id, again);
        this.#chain(id, async () => {
            this.#again.delete(id);
            const still = [...again].filter((sink) => this.#attached.get(id)?.has(sink));
            await Promise.all(still.map((sink) => this.#screen(sink, id, true)));
        });
    }

    /**
     * A resize of a terminal ran outside the channels (the terminal route): no socket holds its
     * size, and every attached sink is sent the screen again at the new size.
     */
    resized(id: string): void {
        if (this.#closed) return;
        this.#sizes.took(id, null, undefined, true);
        this.#sendAgain(id, null);
    }

    /** The tmux session of each by-hand terminal of the last list. */
    #byHand(): Map<string, string> {
        return new Map(
            (this.#tmux ?? []).flatMap((one) =>
                one.byHand === undefined ? [] : [[one.id, one.byHand.session]]
            )
        );
    }

    /** Hand the driver the attached terminals tmux holds: its clients follow only these. */
    #follow(): void {
        const ids = [...this.#attached.keys()].filter((id) => this.#memory(id) === null);
        this.#driver.attached(ids, this.#byHand());
    }

    /** An ended task was cleared or run again; a new run is listed now and no older read taken. */
    #ranAgain(id: string, terminal: Terminal | null): void {
        if (terminal !== null && this.#tmux !== null) {
            this.#applied = this.#issued;
            this.#took([...this.#tmux.filter((one) => one.id !== id), terminal]);
            this.refresh();
        }
        this.#follow();
        this.#sendAgain(id, null);
    }

    #output(id: string, bytes: Buffer): void {
        if (!this.#attached.has(id)) return;
        if (isOwnTerminal(id)) this.#followFocus(id, bytes);
        for (const after of this.#opening.get(id)?.values() ?? []) after.push(bytes);
        this.#hub.publish(ptyChannel(id), { bytes: bytes.toString('base64') });
    }

    /**
     * Keep on the pane each set or reset of focus reporting its program writes, in the terminal's
     * command chain, so a page that attaches after it reads the mode with the screen. Only oculus's
     * own terminals: a by-hand pane gets nothing written beyond the keys of the box and grid.
     */
    #followFocus(id: string, bytes: Buffer): void {
        const held = this.#focus.get(id) ?? { mode: null, carry: '' };
        const read = focusModeIn(held.carry, bytes);
        const mode = read.mode ?? held.mode;
        this.#focus.set(id, { mode, carry: read.carry });
        if (read.mode === null || read.mode === held.mode) return;
        const on = read.mode;
        this.#chain(id, async () => {
            try {
                await this.#driver.run(focusArgs(id, on));
            } catch (error) {
                console.error(`pty: keeping the focus mode of ${id} failed: ${reason(error)}`);
            }
        });
    }

    /** The output of a stream terminal; settles when no page holds a chunk of it back. */
    #streamOutput(id: string, bytes: Buffer): Promise<void> {
        if (!this.#attached.has(id)) return Promise.resolve();
        this.#hub.publish(ptyChannel(id), { bytes: bytes.toString('base64') });
        return this.#hub.backlog(ptyChannel(id));
    }

    /** Type bytes into a terminal as a page does: a stream terminal's host, or tmux's pane. */
    type(id: string, bytes: Buffer): Promise<void> {
        return this.#input(id, bytes.toString('base64'));
    }

    /**
     * Type what the page sent into the pane as the bytes it is, one `send-keys -H` per piece of at
     * most INPUT_MOST bytes (inputArgs), in order, stopping at the first that fails, which is not
     * sent again: whether the pane took it is not known. A mouse report or a focus report is one
     * escape sequence and stays in one piece, so the pane reads it in one write and never as a lone
     * Escape followed by text. A paste longer than INPUT_MOST arrives in several writes, in order,
     * its opening and closing markers each whole.
     */
    async #input(id: string, encoded: string): Promise<void> {
        const bytes = Buffer.from(encoded, 'base64');
        const memory = this.#memory(id);
        // A terminal held in this process takes the bytes itself; a tmux pane is typed into.
        if (memory !== null) {
            memory.input(id, bytes);
            return;
        }
        for (const args of inputArgs(id, bytes)) {
            try {
                await this.#driver.type(id, args);
            } catch (error) {
                console.error(`pty: input to ${id} failed: ${reason(error)}`);
                return;
            }
        }
    }

    /**
     * Give a terminal the size a sink asked, the size of the grid last typed in, clicked, focused
     * or mounted, and once it has it, send every other sink the screen again at it (`#sendAgain`),
     * so every grid draws the terminal at the size its program draws for. The sink holds the size
     * from then on (panes/sizes.ts). A stream terminal that has the size already sends the others
     * the screen only when the sink took the size from another socket or from none; a tmux resize
     * that failed sends nothing.
     */
    async #resize(
        id: string,
        asked: Omit<TerminalResize, 'type' | 'channel'>,
        sink: Sink
    ): Promise<void> {
        const size = terminalSize(asked.cols, asked.rows);
        const took = this.#sizes.took(id, sink, asked.turn, size !== null);
        if (size === null) return;
        const memory = this.#memory(id);
        if (memory !== null) {
            if (memory.size(id, size.cols, size.rows) || took) this.#sendAgain(id, sink);
            return;
        }
        if (!isOwnTerminal(id)) return;
        try {
            await this.#driver.run(resizeArgs(id, size.cols, size.rows));
        } catch (error) {
            console.error(`pty: resize of ${id} failed: ${reason(error)}`);
            return;
        }
        this.#sendAgain(id, sink);
    }
}

function reason(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
}
