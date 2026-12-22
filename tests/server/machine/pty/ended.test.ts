// Layer 4, server test. The end of a task terminal (src/lib/server/machine/pty/panes/ended.ts)
// against a real tmux on a private server: which sessions a server ends, and which it leaves.
//
// Every tmux command carries `-S <socket>` into a directory made by mkdtemp, so the user's own tmux
// server is never listed, started or killed; the one this file starts is killed in afterAll
// whether or not an assertion failed, and the directory goes with it.

import { realpathSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { describe, expect, vi } from 'vitest';
import type { Terminal } from '../../../../src/lib/data/model/index.ts';
import { Hub } from '../../../../src/lib/server/core/channels.ts';
import { Terminals } from '../../../../src/lib/server/machine/pty/channel.ts';
import { EndedTasks } from '../../../../src/lib/server/machine/pty/panes/ended.ts';
import {
    listArgs,
    listTerminals,
    respawnTerminal,
    startTerminal
} from '../../../../src/lib/server/machine/pty/sessions.ts';
import { run } from '../../../../src/lib/server/machine/pty/tmux.ts';
import { noCredentials } from '../../../fixtures/doubles.ts';
import { it } from '../../../fixtures/scratch.ts';
import { privateTmux, tmuxOptions, until } from './tmux-server.ts';

vi.setConfig({ testTimeout: 30000 });

describe('the end of a task terminal on a private tmux server', { tags: ['slow'] }, () => {
    const server = privateTmux('oculus-ended-');
    const tmux = tmuxOptions(server);
    const folder = realpathSync(tmpdir());

    /** The holder of one server, over the private socket. */
    const holder = (name: string) => new EndedTasks(name, (args) => run(args, tmux));

    /** Start a task terminal whose line is `line`, marked as started by the holder's server. */
    const task = (ended: EndedTasks | undefined, line: string): Promise<Terminal> =>
        startTerminal(
            { kind: 'shell', cwd: folder, cols: 80, rows: 24, name: 'task' },
            {
                ...tmux,
                ended,
                command: line,
                task: { repo: folder, name: 'task' },
                credentials: noCredentials()
            }
        );

    const listed = async (id: string) => (await listTerminals(tmux)).find((one) => one.id === id);
    const exists = async (id: string) =>
        run(['has-session', '-t', `oculus-${id}`], tmux).then(
            () => true,
            () => false
        );
    const list = () => run(listArgs(), tmux);
    /** Wait for the turns an id has queued so far. */
    const settled = (ended: EndedTasks, id: string) =>
        ended.inTurn(id, () => Promise.resolve(undefined));

    it('ends a task its server started once its line ended, and holds its output', async () => {
        const ended = holder('server-a');
        const made = await task(ended, 'echo held-output; exit 3');
        await until(async () => (await listed(made.id))?.exit === 3, 'the line to end');
        ended.endFrom(await list());
        await settled(ended, made.id);
        expect(await exists(made.id)).toBe(false);
        expect(ended.list().map((one) => [one.id, one.exit, one.task])).toEqual([
            [made.id, 3, true]
        ]);
        expect(ended.output(made.id)).toContain('held-output');
    });

    // 300000 lines of output, about 2 MB, which is more than a tmux pane keeps by its own default
    // and more than a megabyte.
    it('holds the whole output of a task that printed 300000 lines', async () => {
        const ended = holder('server-a');
        const made = await task(ended, 'seq 1 300000; exit 0');
        await until(async () => (await listed(made.id))?.exit === 0, 'the line to end');
        ended.endFrom(await list());
        await settled(ended, made.id);
        const lines = ended.output(made.id).trimEnd().split('\n');
        expect([lines.length, lines[0], lines.at(-1)]).toEqual([300000, '1', '300000']);
    });

    it('never ends a session started again under the same id after the end was seen', async () => {
        const ended = holder('server-a');
        const made = await task(ended, 'exit 0');
        await until(async () => (await listed(made.id))?.exit === 0, 'the line to end');
        const seen = await list();
        const again = { ...tmux, ended, credentials: noCredentials() };
        await respawnTerminal(made.id, again, 'sleep 30');
        ended.endFrom(seen);
        await settled(ended, made.id);
        expect(await exists(made.id)).toBe(true);
        expect((await listed(made.id))?.exit).toBe(null);
        expect(ended.has(made.id)).toBe(false);
        await run(['kill-session', '-t', `oculus-${made.id}`], tmux);
    });

    it('starts a run again that races the end after the old session ended', async () => {
        const ended = holder('server-a');
        const made = await task(ended, 'exit 0');
        await until(async () => (await listed(made.id))?.exit === 0, 'the line to end');
        ended.endFrom(await list());
        const again = { ...tmux, ended, credentials: noCredentials() };
        const started = await respawnTerminal(made.id, again, 'sleep 30');
        await settled(ended, made.id);
        expect(started?.id).toBe(made.id);
        expect(await exists(made.id)).toBe(true);
        expect((await listed(made.id))?.exit).toBe(null);
        expect(ended.has(made.id)).toBe(false);
        await run(['kill-session', '-t', `oculus-${made.id}`], tmux);
    });

    // The run again either still runs when the kill comes (its pane alive) or has ended by then
    // (its pane dead with another pid), so each half of the kill's condition keeps the session.
    it.each([
        { line: 'sleep 30', exit: null },
        { line: 'exit 4', exit: 4 }
    ])(
        'never ends a run another server started again between its read of the pane and its kill ($line)',
        async ({ line, exit }) => {
            const other = holder('server-b');
            let id = '';
            let again: Promise<Terminal | null> | null = null;
            // The first command after the end read the pane that would kill the session waits for
            // the other server to run the task again in its pane, and for that run's line to reach
            // the state of the row, then goes to tmux.
            const ended = new EndedTasks('server-a', async (args) => {
                if (again === null && args.some((word) => word.includes('kill-session'))) {
                    const options = { ...tmux, ended: other, credentials: noCredentials() };
                    again = respawnTerminal(id, options, line);
                    await again;
                    await until(async () => (await listed(id))?.exit === exit, 'the run again');
                }
                return run(args, tmux);
            });
            const made = await task(ended, 'exit 0');
            id = made.id;
            await until(async () => (await listed(made.id))?.exit === 0, 'the line to end');
            ended.endFrom(await list());
            await settled(ended, made.id);
            expect(again).not.toBe(null);
            expect(await exists(made.id)).toBe(true);
            expect((await listed(made.id))?.exit).toBe(exit);
            expect(ended.has(made.id)).toBe(false);
            expect(other.has(made.id)).toBe(false);
            await run(['kill-session', '-t', `=oculus-${made.id}`], tmux);
        }
    );

    it('ends and holds a task while a session whose name begins with its own runs', async () => {
        const ended = holder('server-a');
        const made = await task(ended, 'exit 3');
        const longer = `oculus-${made.id}-old`;
        await run(['new-session', '-d', '-s', longer, 'sleep', '30'], tmux);
        await until(async () => (await listed(made.id))?.exit === 3, 'the line to end');
        ended.endFrom(await list());
        await settled(ended, made.id);
        expect(ended.has(made.id)).toBe(true);
        expect(
            await run(['has-session', '-t', `=oculus-${made.id}`], tmux).then(
                () => true,
                () => false
            )
        ).toBe(false);
        expect(
            await run(['has-session', '-t', `=${longer}`], tmux).then(
                () => true,
                () => false
            )
        ).toBe(true);
        await run(['kill-session', '-t', `=${longer}`], tmux);
    });

    it('leaves a task another server started, which lists it until its own server ends it', async () => {
        const own = holder('server-a');
        const other = new Terminals(new Hub(), {
            tmux,
            server: 'server-b',
            poll: 100,
            idlePoll: 100,
            text: () => ({})
        });
        try {
            const made = await task(own, 'exit 0');
            const shown = () => (other.list() ?? []).find((one) => one.id === made.id);
            await until(() => shown()?.exit === 0, 'the other server to list the end');
            // The read that listed the end queued any end the other server makes of it, in the
            // turn of its id, so the end has run once that turn has.
            await settled(other.ended, made.id);
            expect(await exists(made.id)).toBe(true);
            expect(other.ended.has(made.id)).toBe(false);
            own.endFrom(await list());
            await settled(own, made.id);
            expect(await exists(made.id)).toBe(false);
            other.refresh();
            await until(() => shown() === undefined, 'the other server to drop it');
        } finally {
            other.close();
        }
    });

    it('never ends a session named by hand, nor one whose mark names no server', async () => {
        const ended = holder('server-a');
        const mark = JSON.stringify({ repo: folder, name: 'task', server: 'server-a' });
        await run(
            [
                ...['new-session', '-d', '-s', 'oculus-by-hand', '-c', folder, '--', 'exit 0'],
                ...[';', 'set-option', '-t', 'oculus-by-hand', 'remain-on-exit', 'on'],
                ...[';', 'set-option', '-t', 'oculus-by-hand', '@oculus_task', mark]
            ],
            tmux
        );
        const unnamed = await task(undefined, 'exit 0');
        await until(async () => (await listed(unnamed.id))?.exit === 0, 'the line to end');
        await until(async () => (await listed('by-hand'))?.exit === 0, 'the by-hand line to end');
        ended.endFrom(await list());
        await settled(ended, unnamed.id);
        await settled(ended, 'by-hand');
        expect(await exists(unnamed.id)).toBe(true);
        expect(await exists('by-hand')).toBe(true);
        expect(ended.list()).toEqual([]);
        await run(['kill-session', '-t', `oculus-${unnamed.id}`], tmux);
        await run(['kill-session', '-t', 'oculus-by-hand'], tmux);
    });

    it('leaves the shells and agents untouched by an end and by a restart', async () => {
        const site = realpathSync(server.dir);
        const options = { ...tmux, credentials: noCredentials() };
        const size = { cols: 80, rows: 24 };
        const kept = [
            await startTerminal(
                { kind: 'shell', cwd: folder, ...size },
                { ...options, command: 'sleep 30' }
            ),
            await startTerminal(
                { kind: 'shell', cwd: site, ...size, name: 'website' },
                { ...options, command: 'sleep 30' }
            ),
            await startTerminal(
                { kind: 'claude', cwd: folder, ...size },
                { ...options, argv: ['sleep', '30'] }
            )
        ];
        const channel = () =>
            new Terminals(new Hub(), {
                tmux,
                server: 'server-a',
                poll: 100,
                idlePoll: 100,
                text: () => ({})
            });
        const first = channel();
        const ended: string[] = [];
        try {
            const made = await task(first.ended, 'exit 0');
            ended.push(made.id);
            await until(() => first.ended.has(made.id), 'the server to end its task');
            for (const one of kept) expect(await exists(one.id)).toBe(true);
        } finally {
            first.close();
        }
        const second = channel();
        try {
            await until(() => second.list() !== null, 'the first list after the restart');
            const ids = (second.list() ?? []).map((one) => one.id);
            for (const one of kept) expect(ids).toContain(one.id);
            expect(ids).not.toContain(ended[0]);
            for (const one of kept) expect(await exists(one.id)).toBe(true);
        } finally {
            second.close();
        }
    });
});
