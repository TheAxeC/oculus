// Layer 2, test helper. The doubles the pty channel's suites (channel.test.ts,
// channel-resize.test.ts) build a terminal from: a sink that records what it was sent, one whose
// sends can be held unsettled, a tmux driver that answers the reads and records every command it is
// asked, and a terminal an app's host opened as a stream and writes to. No tmux runs: the driver's
// record of argument lists is what makes "the input reached send-keys" an assertion rather than a
// process.

import type { Sink } from '../../../../src/lib/server/core/channels.ts';
import type { TerminalDriver } from '../../../../src/lib/server/machine/pty/panes/driver.ts';
import { StreamHub } from '../../../../src/lib/server/machine/apps/tools/streams.ts';
import { StreamTerminalSet } from '../../../../src/lib/server/machine/apps/tools/run/stream-terminals.ts';
import { engineDir, loadConfig, textCatalog } from '../../../../src/lib/data/sources/config.ts';
import type { Message } from '../../../../src/lib/data/model/index.ts';
import { noop } from '../../../fixtures/doubles.ts';

export const ID = 'a1b2c3-shell';
export const SESSION = `oculus-${ID}`;
export const TOKEN = 'a token minted for this test';
export const SCREEN = 'the pane as it stands\n';
export const LIST = `${SESSION}\t1757500000\t0\tcat\t4242\t/tmp\ta name\n`;

/** A sink that keeps every message it was sent, in order. */
export function recorder(): { sink: Sink; messages: Message[] } {
    const messages: Message[] = [];
    return {
        messages,
        sink: {
            send: (text: string) => {
                messages.push(JSON.parse(text) as Message);
                return Promise.resolve();
            },
            close: noop
        }
    };
}

/**
 * A sink that keeps every message in the order it was sent, as a socket writes them, and whose
 * sends settle at once until `hold` is set: from then on each send settles only at `release`, as
 * the send of a socket the page does not read.
 */
export function slowRecorder(): {
    sink: Sink;
    messages: Message[];
    hold: () => void;
    release: () => void;
} {
    const messages: Message[] = [];
    const waiting: (() => void)[] = [];
    let holding = false;
    return {
        messages,
        hold: () => (holding = true),
        release: () => {
            holding = false;
            for (const settled of waiting.splice(0)) settled();
        },
        sink: {
            send: (text: string) => {
                messages.push(JSON.parse(text) as Message);
                if (!holding) return Promise.resolve();
                return new Promise<void>((settled) => waiting.push(settled));
            },
            close: noop
        }
    };
}

/**
 * The text a page's grid shows from the messages it was sent: the last screen (the message of
 * version 0), which the grid is reset for, and every chunk after it.
 */
export function drawnText(messages: Message[]): string {
    const last = messages.findLastIndex((one) => one.version === 0);
    return messages
        .slice(Math.max(last, 0))
        .map((one) => Buffer.from((one.payload as { bytes: string }).bytes, 'base64'))
        .map((bytes) => bytes.toString('utf8'))
        .join('');
}

/** How many times `part` stands in `text`. */
export function timesIn(text: string, part: string): number {
    return text.split(part).length - 1;
}

/** The `display-message` answer of a pane one row high with the cursor at its start. */
const ONE_ROW = '0 0 1\n';

/** The value each flag of the `display-message` format holds in a pane no program has touched. */
const FLAGS_AT_RESET: Record<string, string> = { wrap_flag: '1', cursor_flag: '1' };

/**
 * The answer tmux gives to a `display-message` format: each `#{name}` of it replaced by its value
 * in `values`, else by the reset value of a flag, and each `#{?name,yes,no}` by `yes` while
 * `values` holds `1` for the name and `no` otherwise, as tmux answers a pane option, so the answer
 * fits the format whatever fields it holds.
 */
function answerWith(format: string, values: Record<string, string>): string {
    const known = { ...FLAGS_AT_RESET, ...values };
    return (
        format
            .replace(
                /#\{\?([@\w]+),([^,}]*),([^,}]*)\}/g,
                (_, name: string, yes: string, no: string) => (known[name] === '1' ? yes : no)
            )
            .replace(/#\{(\w+)\}/g, (_, name: string) => known[name] ?? '0') + '\n'
    );
}

/** The text of every `capture-pane` a driver is asked for; the one arguments' list tells which. */
export type Captures = (args: string[]) => string;

/**
 * A driver that answers the reads and records every command. The window's size follows each
 * `resize-window` it is asked, and a pane a case gives answers `#{pane_width}` and
 * `#{pane_height}` with it unless the case names them. A capture waits for `opened` when one is
 * given, which is how a case holds a read in flight.
 */
export function driver(
    options: {
        values?: Record<string, string>;
        captures?: Captures;
        alternateAfter?: string;
        opened?: () => Promise<void>;
    } = {}
): {
    driver: TerminalDriver;
    calls: string[][];
    emit(id: string, bytes: Buffer): void;
    attached(): string[];
} {
    const calls: string[][] = [];
    let output: (id: string, bytes: Buffer) => void = noop;
    let ids: string[] = [];
    const captures = options.captures ?? (() => SCREEN);
    const window = { pane_width: '80', pane_height: '24' };
    // The pane a case gives answers the format it is asked; else the one-row pane of the screen
    // above answers.
    const cursor = (format: string): string =>
        options.values === undefined
            ? ONE_ROW
            : answerWith(format, { ...window, ...options.values });
    const list = LIST;
    const controlled = false;
    return {
        calls,
        emit: (id, bytes) => output(id, bytes),
        attached: () => ids,
        driver: {
            // A read of the pane is answered as a tmux process would answer it, and its reply's
            // place in the output is the moment the answer is given.
            read(_id: string, args: string[], replied: () => void): Promise<string> {
                return this.run(args).then((text) => {
                    replied();
                    return text;
                });
            },
            async type(_id: string, args: string[]): Promise<void> {
                await this.run(args);
            },
            run(args: string[]): Promise<string> {
                calls.push(args);
                if (args[0] === 'resize-window') {
                    window.pane_width = args[args.indexOf('-x') + 1] ?? '';
                    window.pane_height = args[args.indexOf('-y') + 1] ?? '';
                }
                if (args[0] === 'capture-pane') {
                    const text = captures(args);
                    // Without `opened` the capture answers before the cursor, as tmux replies.
                    if (options.opened === undefined) return Promise.resolve(text);
                    return options.opened().then(() => text);
                }
                if (args[0] === 'list-sessions') {
                    return Promise.resolve(list);
                }
                if (args[0] === 'display-message') {
                    // The read of `#{alternate_on}` alone is the one made after the alternate
                    // screen.
                    const asked = args.at(-1) === '#{alternate_on}';
                    return Promise.resolve(
                        asked ? (options.alternateAfter ?? '1\n') : cursor(args.at(-1) ?? '')
                    );
                }
                return Promise.resolve('');
            },
            onOutput(listener): void {
                output = listener;
            },
            onChange: noop,
            attached(next: string[]): void {
                ids = [...next];
            },
            live: () => controlled,
            serverRuns: () => Promise.resolve(false),
            close: noop
        }
    };
}

/** Let every promise already queued run; the attach and the input are both asynchronous. */
export async function settle(): Promise<void> {
    for (let i = 0; i < 8; i += 1) await Promise.resolve();
}

/** A capture's lines as tmux prints them: `name 1` to `name <count>`, one per row. */
export function rows(name: string, count: number): string {
    return Array.from({ length: count }, (_, at) => `${name} ${at + 1}\n`).join('');
}

/**
 * A terminal an app's host opened as a stream, the methods its host was sent and the sizes it was
 * told, in order, and `write`, which writes text to the terminal as its host does.
 */
export function streamTerminal(): {
    streams: StreamTerminalSet;
    id: string;
    toHost: string[];
    told: { columns?: unknown; rows?: unknown }[];
    write: (text: string) => void;
} {
    const toHost: string[] = [];
    const told: { columns?: unknown; rows?: unknown }[] = [];
    const hub = new StreamHub({
        note: noop,
        catalog: () => textCatalog(loadConfig(engineDir()).config),
        notify: (method, params) => {
            toHost.push(method);
            const control = params as { columns?: unknown; rows?: unknown };
            if (method === 'oculus/stream/control' && 'columns' in control) told.push(control);
        }
    });
    let stream: Parameters<StreamTerminalSet['add']>[0]['stream'] | undefined;
    hub.onTerminal((opened) => (stream = opened));
    void hub.handlers()['oculus/stream/open']({ id: 't1', kind: 'terminal', purpose: {} }, {
        id: 0
    } as never);
    if (stream === undefined) throw new Error('no stream');
    const streams = new StreamTerminalSet();
    const row = streams.add({ app: 'app:notes', name: 'Echo', cwd: '/', stream, ended: () => '' });
    const write = (text: string): void => {
        const bytes = Buffer.from(text, 'utf8').toString('base64');
        hub.notices()['oculus/stream/data']({ id: 't1', bytes });
    };
    return { streams, id: row.id, toHost, told, write };
}
