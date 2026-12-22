// Layer 4, server test. The run of a project command through POST /api/terminal: the one terminal a
// chain runs in, and the Rerun and Restart of the task terminal it left. handleTerminal is called
// with a tmux double that keeps every argument vector and runs nothing, a scratch repository, and a
// scratch home.

import { afterEach, beforeEach, describe, expect, vi } from 'vitest';
import { it, test } from '../../../../fixtures/scratch.ts';
import { handleTerminal } from '../../../../../src/lib/server/machine/pty/routes.ts';
import { EndedTasks } from '../../../../../src/lib/server/machine/pty/panes/ended.ts';
import { listArgs, listTerminals } from '../../../../../src/lib/server/machine/pty/sessions.ts';
import {
    approveTexts,
    chainLines,
    chainText,
    defaultApprovalsPath
} from '../../../../../src/lib/server/machine/approvals/approvals.ts';
import { resolveChain } from '../../../../../src/lib/data/helpers/run/chain.ts';
import type { CommandSource } from '../../../../../src/lib/data/model/index.ts';
import { listCommands } from '../../../../../src/lib/server/machine/runs/commands/list.ts';
import {
    BASE_CHAT_CONFIG,
    HERE,
    SERVER,
    TOKEN,
    answer,
    makeTaskConfig,
    options,
    programOf,
    request,
    type TaskConfig
} from '../../../../routes/sessions/terminal-fixture.ts';
import {
    commandsYml,
    enterHome,
    leaveHome,
    plant,
    plantRepo,
    taskTmux
} from './commands-fixture.ts';

let task: TaskConfig;

test.beforeAll(() => {
    task = makeTaskConfig();
});

test.afterAll(() => {
    SERVER.close();
});

let repo = '';
let other = '';
let tmux = taskTmux(HERE);

beforeEach(() => {
    enterHome();
    repo = plantRepo({}, ['sub']);
    other = plantRepo({}, ['sub']);
    plant(
        repo,
        '.oculus/commands.yml',
        commandsYml(
            '  - { name: build, run: make }\n' +
                '  - { name: test, run: make test, cwd: sub, depends_on: [build], default: test }\n'
        )
    );
    tmux = taskTmux(HERE);
});

afterEach(() => {
    leaveHome();
});

/** The options a command run is handed: the double, the scratch repository as the one root. */
function mine() {
    return options(task.engine, {
        run: tmux.run,
        rootsFor: () => [repo, other],
        approvalsFor: () => defaultApprovalsPath(),
        configFor: () => BASE_CHAT_CONFIG
    });
}

function post(body: Record<string, unknown>) {
    return handleTerminal(request(body), TOKEN, mine());
}

const RUN = { action: 'command', source: 'file', cols: 80, rows: 24 };

/** The line a recorded new-session runs, behind the renderer's words (programOf). */
function lineOf(start: string[]): string {
    return programOf(start)[0];
}

/** The token the mark of the first pane the double started carries. */
function tokenOf(): string {
    const pane = [...tmux.panes.values()][0];
    return (JSON.parse(pane.options['@oculus_task']) as { token: string }).token;
}

/** Approve the chain the press of a command would run, as the dialog's Approve does. */
function approveChainOf(name: string, source: CommandSource = 'file', where = repo): void {
    const resolved = resolveChain(listCommands(where).commands, name, source);
    if (!('chain' in resolved)) throw new Error(resolved.error);
    const text = chainText(where, chainLines(where, resolved.chain));
    expect(approveTexts(defaultApprovalsPath(), [text])).toEqual({ ok: true });
}

function approveAll(...names: string[]): void {
    for (const name of names) approveChainOf(name);
}

describe('the terminal a run starts', () => {
    it('is one terminal named after the command, running the whole chain', async () => {
        approveAll('build', 'test');
        const body = await answer(await post({ ...RUN, repo, name: 'test' }));
        const terminal = body.terminal as { name: string; task: boolean; exit: number | null };
        expect(terminal.name).toBe('test');
        expect(terminal.task).toBe(true);
        expect(terminal.exit).toBe(null);
        const starts = tmux.starts();
        expect(starts).toHaveLength(1);
        const start = starts[0];
        const token = tokenOf();
        expect(lineOf(start)).toBe(
            `cd '${repo}' && printf '\\033[8m%s\\033[28m\\n' '${token} build' && make && cd '${repo}/sub' && printf '\\033[8m%s\\033[28m\\n' '${token} test' && make test`
        );
        expect(start[start.indexOf('-c') + 1]).toBe(repo);
    });

    it('carries a name and a title of 120 characters whole', async () => {
        const name = 'n'.repeat(120);
        plant(repo, '.oculus/commands.yml', commandsYml(`  - { name: ${name}, run: make }\n`));
        approveChainOf(name);
        const body = await answer(await post({ ...RUN, repo, name }));
        const terminal = body.terminal as { id: string; name: string };
        expect(terminal.name).toBe(name);
        const title = 't'.repeat(120);
        const renamed = await answer(await post({ action: 'rename', id: terminal.id, title }));
        expect(renamed.ok).toBe(true);
        const listed = await listTerminals({ run: tmux.run });
        expect(listed.find((one) => one.id === terminal.id)?.title).toBe(title);
    });
});

/** Run `build` once and answer its terminal's id and session. */
async function started(): Promise<{ id: string; session: string }> {
    approveAll('build');
    const body = await answer(await post({ ...RUN, repo, name: 'build' }));
    const terminal = body.terminal as { id: string };
    return { id: terminal.id, session: `oculus-${terminal.id}` };
}

describe('Rerun', () => {
    it('starts the same line again under the same id, with its value, folder, title, icon and colour, once it is held', async () => {
        plant(
            repo,
            '.oculus/commands.yml',
            commandsYml('  - { name: show, run: \'echo "${selectedText}"\', cwd: sub }\n')
        );
        approveChainOf('show');
        const ended = new EndedTasks('server-a', tmux.run);
        const held = (body: Record<string, unknown>) =>
            handleTerminal(request(body), TOKEN, { ...mine(), ended });
        const context = { selectedText: 'a b;c' };
        const body = await answer(await held({ ...RUN, repo, name: 'show', context }));
        const { id } = body.terminal as { id: string };
        const session = `oculus-${id}`;
        // The pane holds more than a megabyte: 1200 lines of 1000 characters, all of them held.
        const line = (at: number) => `line ${String(at).padStart(6, '0')} ${'0'.repeat(988)}\n`;
        const whole = `${Array.from({ length: 1200 }, (_, at) => line(at)).join('')}a b;c\n`;
        const pane = tmux.panes.get(session);
        if (pane !== undefined) pane.output = whole;
        tmux.end(session, 0);
        ended.endFrom(await tmux.run(listArgs()));
        await vi.waitFor(() => expect(ended.has(id)).toBe(true));
        expect(tmux.panes.has(session)).toBe(false);
        const output = (await answer(await held({ action: 'capture', id }))).output as string;
        expect(output).toBe(whole);
        expect(ended.replay(id).toString('utf8')).toBe(whole.trimEnd().replaceAll('\n', '\r\n'));
        // A rename and a restyle of the held task show in the list.
        expect((await answer(await held({ action: 'rename', id, title: 'Renamed' }))).ok).toBe(
            true
        );
        const style = { action: 'restyle', id, icon: 'refresh', color: 'red' };
        expect((await answer(await held(style))).ok).toBe(true);
        const listed = await listTerminals({ run: tmux.run, ended });
        expect(listed.find((one) => one.id === id)).toMatchObject({
            title: 'Renamed',
            icon: 'refresh',
            color: 'red',
            exit: 0
        });
        expect((await answer(await held({ action: 'rerun', id }))).ok).toBe(true);
        const [first, again] = tmux.starts();
        expect(again[again.indexOf('-s') + 1]).toBe(session);
        expect(lineOf(again)).toBe(lineOf(first));
        expect(again[again.indexOf('-c') + 1]).toBe(first[first.indexOf('-c') + 1]);
        expect(tmux.panes.get(session)?.env).toEqual({ OCULUS_ARG_1: 'a b;c' });
        expect(tmux.panes.get(session)?.options).toMatchObject({
            '@oculus_title': 'Renamed',
            '@oculus_icon': 'refresh',
            '@oculus_color': 'red'
        });
        expect(tmux.respawns()).toEqual([]);
        expect(ended.has(id)).toBe(false);
    });
});

describe('Restart', () => {
    it('respawns the line once the confirmation was given', async () => {
        const { id, session } = await started();
        const response = await post({ action: 'restart', id, confirmed: true });
        expect((await answer(response)).ok).toBe(true);
        expect(tmux.respawns()).toEqual([['respawn-pane', '-k', '-t', session]]);
    });
});

describe('a command action that names no command', () => {
    it.each([
        { title: 'an empty name', name: '' },
        { title: 'a name that is no text', name: 3 },
        { title: 'no name', name: undefined }
    ])('answers $title as bad-terminal, with no name to say', async ({ name }) => {
        const response = await post({ ...RUN, repo, name });
        expect(response.status).toBe(400);
        expect(await answer(response)).toEqual({ error: 'bad-terminal' });
    });
});
