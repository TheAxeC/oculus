// Layer 2, server test. A resize of a terminal two pages read (lib/server/machine/pty/channel.ts,
// `#sendAgain`, and routes.ts for the posted resize): every other page is sent the screen again,
// read after the resize has run and carrying the pane's columns and rows, so each grid can draw it
// at the pane's size. The rows run on a real Hub with recording sinks, a recording tmux driver and
// a stream terminal of an app (channel-fixture.ts); no tmux runs. What this does NOT cover: the
// grid that draws the screen it is sent (tests/state/sessions/terminal/grid-size.test.ts).

import { afterEach, describe, expect, it, vi } from 'vitest';
import { Hub } from '../../../../src/lib/server/core/channels.ts';
import { Terminals, ptyChannel } from '../../../../src/lib/server/machine/pty/channel.ts';
import {
    handleTerminal,
    type TerminalOptions
} from '../../../../src/lib/server/machine/pty/routes.ts';
import type { StreamTerminalSet } from '../../../../src/lib/server/machine/apps/tools/run/stream-terminals.ts';
import { engineDir, loadConfig } from '../../../../src/lib/data/sources/config.ts';
import type { Message } from '../../../../src/lib/data/model/index.ts';
import { pagePost } from '../../../fixtures/doubles.ts';
import {
    ID,
    SCREEN,
    TOKEN,
    drawnText,
    driver,
    recorder,
    rows,
    settle,
    slowRecorder,
    streamTerminal,
    timesIn
} from './channel-fixture.ts';

const ROUTE = 'http://127.0.0.1:8791/api/terminal';

/** Output a pane is written between two resizes, which a page must show once. */
const BETWEEN = 'output between the resizes';

const open: Terminals[] = [];

afterEach(() => {
    while (open.length > 0) open.pop()?.close();
});

/** A pane in its normal screen, the cursor at its start, at the size of the window. */
const NORMAL = { cursor_x: '0', cursor_y: '0', alternate_on: '0' };

/** A pane with an editor in its alternate screen, at the size of the window. */
const EDITOR = {
    cursor_x: '0',
    cursor_y: '0',
    alternate_on: '1',
    alternate_saved_x: '0',
    alternate_saved_y: '0',
    history_size: '0'
};

/** Each screen a sink was sent: its columns and rows, and whether it holds the editor. */
type Sent = [cols: unknown, rows: unknown, alternate: boolean];

function screens(messages: Message[]): Sent[] {
    return messages
        .filter((one) => one.version === 0)
        .map((one) => {
            const payload = one.payload as { bytes: string; cols?: unknown; rows?: unknown };
            const text = Buffer.from(payload.bytes, 'base64').toString('utf8');
            return [payload.cols, payload.rows, text.includes('\u001b[?1049h\u001b[H')];
        });
}

/** A resize through the terminal route, which a page whose socket cannot write posts. */
async function posted(
    held: Terminals,
    record: ReturnType<typeof driver>,
    streams: StreamTerminalSet | undefined,
    id: string,
    [cols, rows]: [number, number]
): Promise<void> {
    const body = { action: 'resize', id, cols, rows };
    const response = await handleTerminal(pagePost(ROUTE, body, TOKEN), TOKEN, {
        engine: engineDir(),
        configFor: () => loadConfig(engineDir()).config,
        run: (args: string[]) => record.driver.run(args),
        streams,
        resized: (named: string) => held.resized(named)
    } as TerminalOptions);
    expect(response.status).toBe(200);
}

describe('a resize of a terminal that two sinks read', () => {
    it.each<{
        row: string;
        through: 'socket' | 'route';
        stream?: boolean;
        values: Record<string, string>;
        second: boolean;
        writes: 'both' | 'a';
        setup?: [who: 'a' | 'b', cols: number, rows: number][];
        sizes: [number, number][];
        gone: boolean;
        between?: boolean;
        a: Sent[];
        b: Sent[];
        told?: unknown[];
    }>([
        {
            row: 'one sink resizes: only it is sent a screen',
            through: 'socket',
            values: NORMAL,
            second: false,
            writes: 'both',
            sizes: [[90, 20]],
            gone: false,
            a: [[90, 20, false]],
            b: []
        },
        {
            row: 'two sinks, A resizes: B is sent the screen at the new size',
            through: 'socket',
            values: NORMAL,
            second: true,
            writes: 'both',
            sizes: [[90, 20]],
            gone: false,
            a: [[90, 20, false]],
            b: [[90, 20, false]]
        },
        {
            row: "two sinks, the pane in its alternate screen: B's screen holds the editor",
            through: 'socket',
            values: EDITOR,
            second: true,
            writes: 'both',
            sizes: [[90, 20]],
            gone: false,
            a: [[90, 20, true]],
            b: [[90, 20, true]]
        },
        {
            row: 'two sinks, B leaves while its screen is read: B is sent nothing',
            through: 'socket',
            values: NORMAL,
            second: true,
            writes: 'both',
            sizes: [[90, 20]],
            gone: true,
            a: [[90, 20, false]],
            b: []
        },
        {
            row: 'two sinks, A resizes twice in a row with output between: B is sent one screen, of the last size, and no output twice',
            through: 'socket',
            values: NORMAL,
            second: true,
            writes: 'both',
            sizes: [
                [90, 20],
                [100, 25]
            ],
            gone: false,
            between: true,
            a: [[100, 25, false]],
            b: [[100, 25, false]]
        },
        {
            row: 'two sinks, B on a socket not admitted to write: B is sent the screen',
            through: 'socket',
            values: NORMAL,
            second: true,
            writes: 'a',
            sizes: [[90, 20]],
            gone: false,
            a: [[90, 20, false]],
            b: [[90, 20, false]]
        },
        {
            row: 'two sinks, a resize through the route: both are sent the screen',
            through: 'route',
            values: NORMAL,
            second: true,
            writes: 'both',
            sizes: [[90, 20]],
            gone: false,
            a: [[90, 20, false]],
            b: [[90, 20, false]]
        },
        {
            row: 'a stream terminal at 106x32 and 102x29, A resizes to 106x32 twice after B: the stream takes it once, B is sent the replay once',
            through: 'socket',
            stream: true,
            values: NORMAL,
            second: true,
            writes: 'both',
            setup: [
                ['a', 106, 32],
                ['b', 102, 29]
            ],
            sizes: [
                [106, 32],
                [106, 32]
            ],
            gone: false,
            a: [[106, 32, false]],
            b: [[106, 32, false]],
            told: [{ columns: 106, rows: 32 }]
        },
        {
            row: 'a stream terminal resized through the route: both are sent the replay',
            through: 'route',
            stream: true,
            values: NORMAL,
            second: true,
            writes: 'both',
            setup: [['b', 102, 29]],
            sizes: [[90, 20]],
            gone: false,
            a: [[90, 20, false]],
            b: [[90, 20, false]],
            told: [{ columns: 90, rows: 20 }]
        }
    ])('sends every other sink the screen at the new size: $row', async (row) => {
        const { through, stream, values, second, writes, setup, sizes, gone, a, b, told } = row;
        let opened = Promise.withResolvers<undefined>();
        let holding = false;
        // The output the pane was written, which its screen holds from then on.
        let written = '';
        const record = driver({
            values,
            // The saved normal screen of an editor's pane holds a line for every row the
            // window can have here, so the editor reads as still in its alternate screen.
            captures: (args) => {
                if (args.includes('-a')) return rows('shell', 40);
                return args.includes('-S') ? SCREEN + written : rows('editor', 3);
            },
            opened: gone ? () => (holding ? opened.promise : Promise.resolve()) : undefined
        });
        const app = stream === true ? streamTerminal() : null;
        const held = new Terminals(new Hub(), {
            driver: record.driver,
            streams: app?.streams,
            poll: 0
        });
        open.push(held);
        const id = app?.id ?? ID;
        const channel = ptyChannel(id);
        const first = recorder();
        const other = recorder();
        const pages = { a: first, b: other };
        const resized = (page: ReturnType<typeof recorder>, cols: number, rows: number) => {
            held.inbound(page.sink, JSON.stringify({ type: 'resize', channel, cols, rows }));
            // The page asks for the channel again behind its resize, as pty-wire.ts does.
            held.subscribed(page.sink, [channel]);
        };
        held.gate((sink) => writes === 'both' || sink === first.sink);
        held.subscribed(first.sink, [channel]);
        if (second) held.subscribed(other.sink, [channel]);
        await vi.waitFor(() =>
            expect(
                [first, ...(second ? [other] : [])].every((page) => page.messages.length > 0)
            ).toBe(true)
        );
        for (const [who, cols, rows] of setup ?? []) resized(pages[who], cols, rows);
        await settle();
        first.messages.length = 0;
        other.messages.length = 0;
        if (app !== null) app.told.length = 0;
        holding = gone;
        const before = record.calls.length;
        if (through === 'route') {
            for (const size of sizes) await posted(held, record, app?.streams, id, size);
        } else {
            for (const [at, [cols, rows]] of sizes.entries()) {
                if (row.between === true && at > 0) {
                    written += BETWEEN;
                    record.emit(id, Buffer.from(BETWEEN, 'utf8'));
                }
                held.inbound(first.sink, JSON.stringify({ type: 'resize', channel, cols, rows }));
            }
            held.subscribed(first.sink, [channel]);
        }
        await settle();
        if (gone) {
            // Both screens are being read: A's for its subscribe and B's after the resize.
            await vi.waitFor(() =>
                expect(
                    record.calls.slice(before).filter((args) => args[0] === 'capture-pane')
                ).toHaveLength(2)
            );
            held.remove(other.sink);
            holding = false;
            opened.resolve(undefined);
            opened = Promise.withResolvers<undefined>();
        }
        await vi.waitFor(() => expect(screens(first.messages)).toHaveLength(a.length));
        await settle();
        const once = [first, other].map((page) => timesIn(drawnText(page.messages), BETWEEN));
        expect([
            screens(first.messages),
            screens(other.messages),
            app?.told.map((one) => ({ columns: one.columns, rows: one.rows })),
            row.between === true ? once : undefined
        ]).toEqual([a, b, told, row.between === true ? [1, 1] : undefined]);
    });
});

describe('a screen sent again beside the output, and a page that does not read', () => {
    /** A resize message of a page, as pty-wire.ts writes it. */
    const resize = (channel: string, cols: number, rows: number): string =>
        JSON.stringify({ type: 'resize', channel, cols, rows });

    /** The texts of the screens a sink was sent, in order. */
    function screenTexts(messages: Message[]): string[] {
        return messages
            .filter((one) => one.version === 0)
            .map((one) => Buffer.from((one.payload as { bytes: string }).bytes, 'base64'))
            .map((bytes) => bytes.toString('utf8'));
    }

    it("sends B a stream terminal's replay once over a chunk held for B, so B shows every byte once", async () => {
        const app = streamTerminal();
        const held = new Terminals(new Hub(), {
            driver: driver().driver,
            streams: app.streams,
            poll: 0
        });
        open.push(held);
        const channel = ptyChannel(app.id);
        const first = recorder();
        const other = slowRecorder();
        held.gate(() => true);
        held.subscribed(first.sink, [channel]);
        held.subscribed(other.sink, [channel]);
        await vi.waitFor(() =>
            expect([first, other].every((page) => page.messages.length > 0)).toBe(true)
        );
        // B's socket takes the chunk `one ` slowly, so `two ` is held for B behind it.
        other.hold();
        app.write('one ');
        await vi.waitFor(() => expect(other.messages).toHaveLength(2));
        app.write('two ');
        await vi.waitFor(() => expect(first.messages).toHaveLength(3));
        held.inbound(first.sink, resize(channel, 90, 20));
        await vi.waitFor(() => expect(screenTexts(other.messages)).toHaveLength(2));
        other.release();
        await settle();
        await settle();
        expect(drawnText(other.messages)).toBe('one two ');
    });

    it("keeps A's input and A's own screen moving while B's socket takes no screen", async () => {
        const record = driver({ values: NORMAL });
        const held = new Terminals(new Hub(), { driver: record.driver, poll: 0 });
        open.push(held);
        const channel = ptyChannel(ID);
        const first = recorder();
        const other = slowRecorder();
        held.gate(() => true);
        held.subscribed(first.sink, [channel]);
        held.subscribed(other.sink, [channel]);
        await vi.waitFor(() =>
            expect([first, other].every((page) => page.messages.length > 0)).toBe(true)
        );
        first.messages.length = 0;
        other.hold();
        held.inbound(first.sink, resize(channel, 90, 20));
        held.subscribed(first.sink, [channel]);
        await vi.waitFor(() => expect(screenTexts(other.messages)).toHaveLength(2));
        const input = { type: 'input', channel, bytes: Buffer.from('x').toString('base64') };
        held.inbound(first.sink, JSON.stringify(input));
        const typed = (): boolean => record.calls.some((args) => args[0] === 'send-keys');
        try {
            await vi.waitFor(
                () => expect([screens(first.messages), typed()]).toEqual([[[90, 20, false]], true]),
                { timeout: 1000 }
            );
        } finally {
            other.release();
        }
    });

    it('sends a sink whose two reads overlap, the earlier ending last, the later screen once and the output after its reply once', async () => {
        const reads: PromiseWithResolvers<undefined>[] = [];
        let holding = false;
        const record = driver({
            values: NORMAL,
            // Each held read captures the screen named by its place: `screen 0`, then `screen 1`.
            captures: () => `screen ${String(reads.length)}\n`,
            opened: () => {
                if (!holding) return Promise.resolve();
                const read = Promise.withResolvers<undefined>();
                reads.push(read);
                return read.promise;
            }
        });
        const held = new Terminals(new Hub(), { driver: record.driver, poll: 0 });
        open.push(held);
        const channel = ptyChannel(ID);
        const page = recorder();
        held.gate(() => true);
        held.subscribed(page.sink, [channel]);
        await vi.waitFor(() => expect(page.messages.length).toBeGreaterThan(0));
        page.messages.length = 0;
        holding = true;
        held.subscribed(page.sink, [channel]);
        held.subscribed(page.sink, [channel]);
        await vi.waitFor(() => expect(reads).toHaveLength(2));
        reads[1].resolve(undefined);
        await vi.waitFor(() => expect(page.messages).toHaveLength(1));
        record.emit(ID, Buffer.from('after the later read', 'utf8'));
        reads[0].resolve(undefined);
        await settle();
        await settle();
        const shown = screenTexts(page.messages).map((text) => text.includes('screen 1'));
        expect([shown, timesIn(drawnText(page.messages), 'after the later read')]).toEqual([
            [true],
            1
        ]);
    });
});

describe('the socket that gave a terminal its size', () => {
    /** A resize message of a page with the number pty-wire.ts gives it. */
    const resize = (channel: string, [cols, rows]: [number, number], turn: number): string =>
        JSON.stringify({ type: 'resize', channel, cols, rows, turn });

    /** Whether each screen a sink was sent says the sink holds the size, and the turn it echoes. */
    function holding(messages: Message[]): [unknown, unknown][] {
        return messages
            .filter((one) => one.version === 0)
            .map((one) => {
                const payload = one.payload as { held?: unknown; turn?: unknown };
                return [payload.held, payload.turn];
            });
    }

    /** Two sinks attached to one terminal, tmux's or a stream's, each sent its first screen. */
    async function twoPages(stream: boolean) {
        const record = driver({ values: NORMAL });
        const app = stream ? streamTerminal() : null;
        const held = new Terminals(new Hub(), {
            driver: record.driver,
            streams: app?.streams,
            poll: 0
        });
        open.push(held);
        const channel = ptyChannel(app?.id ?? ID);
        const first = recorder();
        const other = recorder();
        held.gate(() => true);
        held.subscribed(first.sink, [channel]);
        held.subscribed(other.sink, [channel]);
        await vi.waitFor(() =>
            expect([first, other].every((page) => page.messages.length > 0)).toBe(true)
        );
        /** A page's resize and the subscribe behind it, as pty-wire.ts sends them. */
        const sized = async (
            page: ReturnType<typeof recorder>,
            size: [number, number],
            turn: number
        ): Promise<void> => {
            const count = screens(page.messages).length;
            held.inbound(page.sink, resize(channel, size, turn));
            held.subscribed(page.sink, [channel]);
            await vi.waitFor(() => expect(screens(page.messages).length).toBeGreaterThan(count));
            await settle();
        };
        /** Wait for the screen A's resize sent B, then forget what both were sent. */
        const clear = async (): Promise<void> => {
            await vi.waitFor(() => expect(screens(other.messages)).toHaveLength(2));
            first.messages.length = 0;
            other.messages.length = 0;
            if (app !== null) app.told.length = 0;
        };
        return { record, app, held, channel, first, other, sized, clear };
    }

    it('tells the socket that resized last that it holds the size, and the other that it does not, at the same size', async () => {
        const { first, other, sized, clear } = await twoPages(false);
        await sized(first, [90, 20], 1);
        await clear();
        await sized(other, [90, 20], 3);
        await vi.waitFor(() => expect(screens(first.messages)).toHaveLength(1));
        expect([holding(first.messages).at(-1), holding(other.messages).at(-1)]).toEqual([
            [false, 1],
            [true, 3]
        ]);
    });

    it('sends the other pages a stream terminal touched at its own size by a socket that did not hold it, and tells its host nothing', async () => {
        const { app, first, other, sized, clear } = await twoPages(true);
        await sized(first, [90, 20], 1);
        await clear();
        await sized(other, [90, 20], 2);
        await vi.waitFor(() => expect(screens(first.messages)).toHaveLength(1), {
            timeout: 1000
        });
        expect([screens(first.messages), holding(first.messages), app?.told]).toEqual([
            [[90, 20, false]],
            [[false, 1]],
            []
        ]);
    });

    it('says no socket holds the size after a resize through the terminal route, and after the socket that held it left', async () => {
        const { held, first, other, sized, clear } = await twoPages(false);
        await sized(first, [90, 20], 1);
        await clear();
        held.resized(ID);
        await vi.waitFor(() => expect(screens(other.messages)).toHaveLength(1));
        await vi.waitFor(() => expect(screens(first.messages)).toHaveLength(1));
        const route = [holding(first.messages).at(-1), holding(other.messages).at(-1)];
        await sized(first, [90, 20], 2);
        await clear();
        held.remove(first.sink);
        other.messages.length = 0;
        held.subscribed(other.sink, [ptyChannel(ID)]);
        await vi.waitFor(() => expect(screens(other.messages)).toHaveLength(1));
        expect([route, holding(other.messages)]).toEqual([
            [
                [undefined, 1],
                [undefined, undefined]
            ],
            [[undefined, undefined]]
        ]);
    });

    it('sends no other attached socket a screen for a subscribe that carries no size', async () => {
        const record = driver({ values: NORMAL });
        const held = new Terminals(new Hub(), { driver: record.driver, poll: 0 });
        open.push(held);
        const channel = ptyChannel(ID);
        const first = recorder();
        const other = recorder();
        held.gate(() => true);
        held.inbound(first.sink, resize(channel, [90, 20], 1));
        held.subscribed(first.sink, [channel]);
        await vi.waitFor(() => expect(screens(first.messages)).toHaveLength(1));
        await settle();
        first.messages.length = 0;
        const before = record.calls.length;
        held.subscribed(other.sink, [channel]);
        await vi.waitFor(() => expect(screens(other.messages)).toHaveLength(1));
        await settle();
        await settle();
        const resized = record.calls.slice(before).filter((args) => args[0] === 'resize-window');
        expect([screens(first.messages), screens(other.messages), resized]).toEqual([
            [],
            [[90, 20, false]],
            []
        ]);
    });
});
