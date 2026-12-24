// Layer 2, route tests. GET /api/terminal after a write, and POST /api/terminal's resume. The
// update-task and LaTeX actions are terminal-actions.test.ts beside this, the chat action
// terminal-chat.test.ts.
//
// Nothing here runs tmux, `claude` or `codex`. handleTerminal is called with an options bag holding
// a `run` that records the argv and answers the list itself, and a `recordFor` the test owns
// instead of the bridge to the last published payload, so only the synthetic hub and state folder
// are read.

import { describe, expect } from 'vitest';
import { it, test } from '../../fixtures/scratch.ts';
import { handleTerminal, handleTerminalList } from '../../../src/lib/server/machine/pty/routes.ts';
import { engineDir, localDefaults } from '../../../src/lib/data/sources/config.ts';
import { record } from '../../fixtures/sessions-fixture.ts';
import {
    HOST,
    SERVER,
    TOKEN,
    SESSION,
    HERE,
    makeTaskConfig,
    type TaskConfig,
    tmux,
    joinedCommands,
    lineOf,
    source,
    request,
    answer,
    configOf,
    worldOf
} from './terminal-fixture.ts';

/** This file's scratch folder and what the fixture planted in it, made before its first case. */
let task: TaskConfig;

test.beforeAll(() => {
    task = makeTaskConfig();
});

test.afterAll(() => {
    SERVER.close();
});

describe('GET /api/terminal after a write', () => {
    it('lists a terminal immediately after POST starts it', async () => {
        const driver = tmux();
        const started = await handleTerminal(
            request({ action: 'start', kind: 'claude', cwd: HERE, cols: 80, rows: 24 }),
            TOKEN,
            { ...worldOf(), engine: task.engine, configFor: configOf(task.engine), run: driver.run }
        );
        expect(started.status).toBe(200);
        const terminal = (await answer(started)).terminal as { id: string };

        const listed = await handleTerminalList(
            new Request(`http://${HOST}/api/terminal`, {
                headers: { host: HOST, 'sec-fetch-site': 'same-origin' }
            }),
            { run: driver.run }
        );

        expect(listed.status).toBe(200);
        expect((await answer(listed)).terminals).toEqual([
            expect.objectContaining({ id: terminal.id })
        ]);
    });
});

describe("POST /api/terminal, the agents' programs", () => {
    it("starts a Claude and a Codex terminal and resumes a Codex session with the machine's claude_bin and codex_bin (G13)", async () => {
        const driver = tmux();
        const ended = record(SESSION, { tool: 'codex', live: false, cwd: HERE, title: 'A run' });
        const options = {
            ...worldOf(),
            localFor: () => ({
                ...localDefaults(),
                claudeBin: '/opt/a b/claude',
                codexBin: '/opt/codex'
            }),
            engine: task.engine,
            configFor: configOf(task.engine),
            run: driver.run,
            recordFor: source(ended)
        };
        const starts = (): string[][] => driver.calls.filter((args) => args[0] === 'new-session');
        for (const kind of ['claude', 'codex']) {
            const body = { action: 'start', kind, cwd: HERE, cols: 80, rows: 24 };
            expect((await handleTerminal(request(body), TOKEN, options)).status).toBe(200);
        }
        expect(starts().map((args) => lineOf(args).at(-1))).toEqual([
            "'/opt/a b/claude'",
            "'/opt/codex'"
        ]);
        const resume = { action: 'resume', tool: 'codex', id: SESSION, cols: 80, rows: 24 };
        expect((await handleTerminal(request(resume), TOKEN, options)).status).toBe(200);
        expect(lineOf(starts()[2]).slice(-3)).toEqual(['/opt/codex', 'resume', SESSION]);
    });
});

describe('POST /api/terminal, the resume action', () => {
    it('starts the terminal in the record cwd, with the tool resume command and the title', async () => {
        const driver = tmux();
        const ended = record(SESSION, { live: false, state: 'ended', cwd: HERE, title: 'A run' });
        const response = await handleTerminal(
            request({ action: 'resume', tool: 'claude', id: SESSION, cols: 100, rows: 30 }),
            TOKEN,
            {
                ...worldOf(),
                engine: task.engine,
                configFor: configOf(task.engine),
                run: driver.run,
                recordFor: source(ended)
            }
        );
        expect(response.status).toBe(200);
        const body = await answer(response);
        const terminal = body.terminal as { id: string; name: string; resumes: unknown };
        expect(terminal.name).toBe('A run');
        expect(terminal.resumes).toEqual({ tool: 'claude', id: SESSION });

        const started = driver.calls.find((args) => args[0] === 'new-session') ?? [];
        expect(started).toContain('-c');
        expect(started[started.indexOf('-c') + 1]).toBe(HERE);
        // The argv follows `--`, one word each, under the default account's `env -u`.
        expect(lineOf(started)).toEqual([
            'env',
            '-u',
            'CLAUDE_CONFIG_DIR',
            'claude',
            '--resume',
            SESSION
        ]);
        expect(started).toContain(`oculus-${terminal.id}`);
        expect(started[started.indexOf('-x') + 1]).toBe('100');
        expect(started[started.indexOf('-y') + 1]).toBe('30');

        // The options ride in the invocation that creates the session, so a session that ends at
        // once is not set up by a later call; the session's whole history and the server's
        // focus-events option ride with them.
        const joined = joinedCommands(started).filter((words) => words[0] === 'set-option');
        const set = joined.filter((words) => words[1] === '-t');
        expect(set.map((words) => words[3])).toEqual([
            '@oculus_name',
            '@oculus_resumes',
            'history-limit'
        ]);
        expect(set[1][4]).toBe(`claude:${SESSION}`);
        expect(set[2][4]).toBe('2147483647');
        expect(joined.filter((words) => words[1] === '-g')).toEqual([
            ['set-option', '-g', 'focus-events', 'on']
        ]);
        expect(driver.calls.filter((args) => args[0] === 'set-option')).toEqual([]);
    });

    it('takes a session of Remote Control over only with the yes, under its own account', async () => {
        const driver = tmux();
        const phone = record(SESSION, { live: true, remote: true, cwd: HERE, account: 'second' });
        const asked: string[] = [];
        let ends: 'ended' | 'stayed' = 'stayed';
        const accounts = ['first', 'second'].map((label) => ({
            tool: 'claude' as const,
            label,
            dir: `/accounts/${label}`
        }));
        const send = (body: object, from = phone) =>
            handleTerminal(
                request({ action: 'resume', tool: 'claude', id: SESSION, ...body }),
                TOKEN,
                {
                    ...worldOf(),
                    localFor: () => ({ ...localDefaults(), accounts }),
                    engine: task.engine,
                    configFor: configOf(task.engine),
                    run: driver.run,
                    recordFor: source(from),
                    endRemote: (id) => {
                        asked.push(id);
                        return Promise.resolve(ends);
                    }
                }
            );
        const starts = () => driver.calls.filter((args) => args[0] === 'new-session');
        expect((await answer(await send({}))).error).toBe('session-live');
        const inTerminal = { ...phone, remote: false };
        expect((await answer(await send({ end: true }, inTerminal))).error).toBe('session-live');
        expect(asked).toEqual([]);
        expect((await answer(await send({ end: true }))).error).toBe('session-not-ended');
        expect(starts()).toEqual([]);
        ends = 'ended';
        expect((await send({ end: true, cols: 80, rows: 24 })).status).toBe(200);
        expect(lineOf(starts()[0]).slice(-4)).toEqual([
            'claude',
            '--resume',
            SESSION,
            '--remote-control'
        ]);
        expect(starts()[0]).toContain('CLAUDE_CONFIG_DIR=/accounts/second');
    });

    it('refuses a request without the write token, before reading any record', async () => {
        const driver = tmux();
        const response = await handleTerminal(
            request({ action: 'resume', tool: 'claude', id: SESSION }, 'stale'),
            TOKEN,
            {
                ...worldOf(),
                engine: task.engine,
                configFor: configOf(engineDir()),
                run: driver.run,
                recordFor: source(record(SESSION, { cwd: HERE }))
            }
        );
        expect(response.status).toBe(403);
        expect(driver.calls).toEqual([]);
    });
});
