// Layer 2, route tests. POST /api/terminal, the update-task and LaTeX actions and the refusals.
// The chat action is terminal-chat.test.ts's.
//
// Nothing here runs tmux, `claude` or `codex`. handleTerminal is called with an options bag
// holding a `run` that records the argv and answers the list itself. The only real path any case
// touches is the temporary directory: for the task cases, to hold an engine directory whose
// local.yml the route reads, made once per file from the fixture's test.beforeAll.
//
// Every case runs in npm test.
// @module-tag slow: the latex cases wait for a build terminal to end, up to two seconds each when
// the file runs alone, which runs past the default timeout when the quick suite runs many files.

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, vi } from 'vitest';
import { it, test } from '../../fixtures/scratch.ts';
import type { Terminal } from '../../../src/lib/data/model/index.ts';
import {
    handleTerminal,
    type TerminalOptions
} from '../../../src/lib/server/machine/pty/routes.ts';
import { buildOutcome } from '../../../src/lib/server/machine/pty/latex/latex.ts';
import { EndedTasks } from '../../../src/lib/server/machine/pty/panes/ended.ts';
import { listArgs, listTerminals } from '../../../src/lib/server/machine/pty/sessions.ts';
import { taskTmux } from '../../server/machine/runs/commands/commands-fixture.ts';
import { Turns } from '../../../src/lib/server/machine/pty/latex/turns.ts';
import {
    SERVER,
    TOKEN,
    HERE,
    makeTaskConfig,
    type TaskConfig,
    LATEX_PROJECT,
    latexHome,
    latexRouteOptions,
    BASE_CHAT_CONFIG,
    CHAT_CONFIG,
    CHAT_CATALOG,
    TASK_CONFIG,
    tmux,
    joinedCommands,
    programOf,
    request,
    command,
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

describe('POST /api/terminal, the task action', () => {
    /** The four task files of the task hub, which a task's session is asked to follow. */
    test.beforeAll(() => {
        mkdirSync(join(task.taskHub, '.oculus', 'tasks'), { recursive: true });
        for (const kind of ['litwatch', 'scout', 'linkedin', 'inbox']) {
            writeFileSync(join(task.taskHub, '.oculus', 'tasks', `${kind}.md`), `# ${kind}\n`);
        }
    });

    /** The sentence a task's session starts with, read through the catalog rather than typed. */
    function taskSentence(kind: string): string {
        return CHAT_CATALOG['server.task.update_task'].replace('{0}', `.oculus/tasks/${kind}.md`);
    }

    /** The command the task action built, from the tmux session it was asked to create. */
    async function taskArgv(
        kind: string,
        config?: Record<string, unknown>
    ): Promise<{ started: string[]; name: string }> {
        const driver = tmux();
        const response = await handleTerminal(
            request({ action: 'task', kind, cols: 92, rows: 27 }),
            TOKEN,
            config === undefined
                ? {
                      ...worldOf(task.taskHub),
                      engine: task.taskEngine,
                      run: driver.run,
                      configFor: () => TASK_CONFIG
                  }
                : {
                      ...worldOf(task.taskHub),
                      engine: task.taskEngine,
                      run: driver.run,
                      configFor: () => config
                  }
        );
        expect(response.status).toBe(200);
        const terminal = (await answer(response)).terminal as { name: string };
        const started = driver.calls.find((args) => args[0] === 'new-session') ?? [];
        return { started, name: terminal.name };
    }

    it('starts every accepted task as an interactive session, with no skip and no print-mode flags', async () => {
        for (const kind of ['litwatch', 'scout', 'linkedin', 'inbox']) {
            const { started, name } = await taskArgv(kind);
            expect(name).toBe(`task ${kind}`);
            expect(started[started.indexOf('-c') + 1]).toBe(task.taskHub);
            expect(started[started.indexOf('-x') + 1]).toBe('92');
            expect(started[started.indexOf('-y') + 1]).toBe('27');
            expect(programOf(started)).toEqual([
                `'/opt/Claude CLI/claude' '${taskSentence(kind)}'`
            ]);
        }
    });

    it('starts the task in the folder of the hub its root names, the primary for its own name', async () => {
        for (const [root, cwd] of [
            ['other', task.otherHub],
            ['hub', task.taskHub]
        ]) {
            const driver = tmux();
            const response = await handleTerminal(
                request({ action: 'task', kind: 'litwatch', root, cols: 92, rows: 27 }),
                TOKEN,
                {
                    ...worldOf(task.taskHub, task.otherHub),
                    engine: task.taskEngine,
                    run: driver.run,
                    configFor: () => TASK_CONFIG
                }
            );
            expect(response.status, root).toBe(200);
            const started = driver.calls.find((args) => args[0] === 'new-session') ?? [];
            expect(started[started.indexOf('-c') + 1], root).toBe(cwd);
            expect(programOf(started), root).toEqual([
                `'/opt/Claude CLI/claude' '${taskSentence('litwatch')}'`
            ]);
        }
    });

    it('refuses a task while the workspace has no primary hub, and starts nothing', async () => {
        const driver = tmux();
        const response = await handleTerminal(
            request({ action: 'task', kind: 'litwatch', cols: 92, rows: 27 }),
            TOKEN,
            { ...worldOf(), engine: task.taskEngine, run: driver.run, configFor: () => CHAT_CONFIG }
        );
        expect(response.status).toBe(400);
        expect(await answer(response)).toEqual({ error: 'no-primary' });
        expect(driver.calls).toEqual([]);
    });
});

describe('POST /api/terminal, the latex action', () => {
    /** The synthetic chat hub's project (LATEX_PROJECT) holds main files and one include. */
    test.beforeAll(() => {
        mkdirSync(join(task.chatHub, LATEX_PROJECT, 'manuscript'), { recursive: true });
        writeFileSync(
            join(task.chatHub, LATEX_PROJECT, 'manuscript', 'main.tex'),
            '\\documentclass{article}\n'
        );
        writeFileSync(
            join(task.chatHub, LATEX_PROJECT, 'manuscript', 'intro.tex'),
            '\\section{Intro}\n'
        );
        writeFileSync(
            join(task.chatHub, LATEX_PROJECT, 'manuscript', 'second.tex'),
            '\\documentclass{article}\n'
        );
        writeFileSync(
            join(task.chatHub, LATEX_PROJECT, 'manuscript', '-v.tex'),
            '\\documentclass{article}\n'
        );
        mkdirSync(latexHome(task), { recursive: true });
    });

    /** The name the terminals list shows, read through the catalog rather than typed here. */
    function latexName(step: string, id: string, main: string): string {
        return CHAT_CATALOG['server.latex.name']
            .replace('{0}', step)
            .replace('{1}', id)
            .replace('{2}', main);
    }

    /** The turns every request of this describe shares, as the server's terminals share theirs. */
    const turns = new Turns();

    function latexOptions(driver: ReturnType<typeof tmux>): TerminalOptions {
        return latexRouteOptions(task, turns, driver.run);
    }

    /** The manuscript folder of the synthetic project, which a build runs in and writes to. */
    function manuscript(): string {
        return join(task.chatHub, LATEX_PROJECT, 'manuscript');
    }

    /**
     * The line of LaTeX Workshop's default latexmk tool for `main.tex`, as the build must run it.
     */
    function latexmkLine(extra: string[] = []): string {
        const dir = manuscript();
        return command([
            'latexmk',
            ...extra,
            '-synctex=1',
            '-interaction=nonstopmode',
            '-file-line-error',
            '-pdf',
            `-outdir=${dir}`,
            `-auxdir=${dir}`,
            join(dir, 'main')
        ]);
    }

    /** The body of a latex action over the synthetic project's main file. */
    function latexBody(step: string): Record<string, unknown> {
        return { action: 'latex', id: 'hub:alpha', main: 'main.tex', step, cols: 88, rows: 25 };
    }

    it('builds one main file with latexmk in the manuscript folder', async () => {
        const driver = tmux();
        const response = await handleTerminal(
            request(latexBody('build')),
            TOKEN,
            latexOptions(driver)
        );
        expect(response.status).toBe(200);
        const terminal = (await answer(response)).terminal as { id: string; name: string };
        const name = latexName('build', 'alpha', 'main.tex');
        expect(terminal.name).toBe(name);
        const started = driver.calls.find((args) => args[0] === 'new-session') ?? [];
        const folder = join(task.chatHub, LATEX_PROJECT, 'manuscript');
        expect(started[started.indexOf('-c') + 1]).toBe(folder);
        expect(started[started.indexOf('-x') + 1]).toBe('88');
        expect(started[started.indexOf('-y') + 1]).toBe('25');
        expect(programOf(started)).toEqual([latexmkLine()]);
        // The build is a task terminal whose pane stays after latexmk ends, and its task mark and
        // name are set by the invocation that creates the session.
        const session = `oculus-${terminal.id}`;
        const [keep, mark, label] = joinedCommands(started).slice(1);
        expect(keep).toEqual(['set-option', '-t', session, 'remain-on-exit', 'on']);
        expect(mark.slice(0, 4)).toEqual(['set-option', '-t', session, '@oculus_task']);
        expect(JSON.parse(mark[4])).toEqual({
            repo: folder,
            name,
            source: 'latex',
            latex: {
                step: 'build',
                main: 'main.tex',
                recipe: 'latexmk',
                target: { hub: 'hub', key: 'alpha' }
            }
        });
        expect(label).toEqual(['set-option', '-t', session, '@oculus_name', name]);
        expect(driver.calls.filter((args) => args[0] === 'set-option')).toEqual([]);
    });

    it('holds an ended build, builds again under the id it kept, and cleans in another', async () => {
        const driver = taskTmux(HERE);
        const ended = new EndedTasks('server-a', driver.run);
        const options = latexRouteOptions(task, turns, driver.run, { ended });
        const post = async (body: Record<string, unknown>): Promise<Record<string, unknown>> => {
            const response = await handleTerminal(request(body), TOKEN, options);
            expect(response.status).toBe(200);
            return answer(response);
        };
        const build = async (step: string) => (await post(latexBody(step))).terminal as Terminal;
        const outcome = async () =>
            buildOutcome(
                await listTerminals(options),
                BASE_CHAT_CONFIG,
                manuscript(),
                'alpha',
                'main.tex'
            );
        /** End a build's line with its log, as the server that started it then lists it. */
        const end = async (id: string, status: number, log: string): Promise<void> => {
            const pane = driver.panes.get(`oculus-${id}`);
            if (pane !== undefined) pane.output = log;
            driver.end(`oculus-${id}`, status);
            ended.endFrom(await driver.run(listArgs()));
            await vi.waitFor(() => expect(ended.has(id)).toBe(true));
        };
        /** The words a start ran, between its `--` and the first command joined to it. */
        const lineOf = (start: string[]) =>
            start.slice(start.indexOf('--') + 1, start.indexOf(';'));
        const first = await build('build');
        const session = `oculus-${first.id}`;
        expect(first.task).toBe(true);
        expect(first.exit).toBe(null);
        // A build whose latexmk still runs answers that terminal and starts nothing.
        expect((await build('build')).id).toBe(first.id);
        expect(await outcome()).toBe('running');
        await end(first.id, 0, 'Latexmk: All targets are up-to-date\n');
        // The server holds the ended build with its log and ends the tmux session.
        expect(driver.panes.has(session)).toBe(false);
        expect((await listTerminals(options)).find((one) => one.id === first.id)?.exit).toBe(0);
        expect(await outcome()).toBe('ok');
        expect(ended.output(first.id)).toContain('All targets are up-to-date');
        // A save builds again: a new session under the same id, and the held build is dropped.
        expect((await build('build')).id).toBe(first.id);
        expect(driver.starts().map((one) => one[one.indexOf('-s') + 1])).toEqual([
            session,
            session
        ]);
        expect(driver.respawns()).toEqual([]);
        expect(ended.has(first.id)).toBe(false);
        expect(await outcome()).toBe('running');
        await end(first.id, 1, 'main.tex:3: Undefined control sequence.\n');
        expect(await outcome()).toBe('failed');
        expect(ended.output(first.id)).toContain('Undefined control sequence');
        expect((await build('clean')).id).not.toBe(first.id);
        expect(driver.starts()).toHaveLength(3);
        // Run Again on the held build starts its first line again under its id.
        expect((await post({ action: 'rerun', id: first.id })).ok).toBe(true);
        const starts = driver.starts();
        expect(starts).toHaveLength(4);
        expect(lineOf(starts[3])).toEqual(lineOf(starts[1]));
        expect(programOf(starts[3])).toEqual([latexmkLine()]);
        // Closing the tab of the held build drops it with no tmux call.
        await end(first.id, 0, 'done\n');
        const calls = driver.calls.length;
        expect((await post({ action: 'stop', id: first.id })).ok).toBe(true);
        expect(driver.calls.slice(calls)).toEqual([]);
        expect(await outcome()).toBe('none');
    });

    /** Post one latex step with extra fields, answering the response. */
    async function postStep(
        driver: ReturnType<typeof taskTmux>,
        step: string,
        extra: Record<string, unknown> = {},
        ended?: EndedTasks
    ): Promise<Response> {
        return handleTerminal(request({ ...latexBody(step), ...extra }), TOKEN, {
            ...latexOptions(driver),
            ended
        });
    }

    /** The terminal of a successful answer. */
    async function terminalOf(response: Response): Promise<{ id: string }> {
        return (await answer(response)).terminal as { id: string };
    }

    /** The one terminal line a start of the driver was given. */
    function lineStarted(driver: ReturnType<typeof taskTmux>, index: number): string {
        return programOf(driver.starts()[index])[0];
    }

    /**
     * The outcomes of the latex action other than the first build, each row one input: what the
     * action starts, refuses or sends, and to which terminal.
     */
    const LATEX_ROWS: {
        title: string;
        run: (driver: ReturnType<typeof taskTmux>) => Promise<void>;
    }[] = [
        {
            title: 'runs the recipe asked for as one line of its tools joined by &&',
            run: async (driver) => {
                const response = await postStep(driver, 'build', {
                    recipe: 'pdflatex -> bibtex -> pdflatex * 2'
                });
                expect(response.status).toBe(200);
                const pdflatex = [
                    'pdflatex',
                    '-synctex=1',
                    '-interaction=nonstopmode',
                    '-file-line-error',
                    join(manuscript(), 'main')
                ];
                expect(lineStarted(driver, 0)).toBe(
                    [
                        command(pdflatex),
                        command(['bibtex', 'main']),
                        command(pdflatex),
                        command(pdflatex)
                    ].join(' && ')
                );
            }
        },
        {
            title: 'makes latexmk build again with -g when the page says so',
            run: async (driver) => {
                const response = await postStep(driver, 'build', { force: true });
                expect(response.status).toBe(200);
                expect(lineStarted(driver, 0)).toBe(latexmkLine(['-g']));
            }
        },
        {
            title: 'stops the build terminal of the main and no other terminal, and holds the stopped build as failed',
            run: async (driver) => {
                const ended = new EndedTasks('server-a', driver.run);
                const post = (step: string, extra: Record<string, unknown> = {}) =>
                    postStep(driver, step, extra, ended);
                const idle = await post('stop');
                expect(idle.status).toBe(404);
                expect(await answer(idle)).toEqual({ error: 'latex-idle', names: ['main.tex'] });
                const build = await terminalOf(await post('build'));
                // Another main of the folder has its build running, and a checkcites terminal of
                // the first main is listed beside it: neither is interrupted.
                const other = await terminalOf(await post('build', { main: 'second.tex' }));
                const cites = await terminalOf(await post('checkcites'));
                expect(driver.starts()).toHaveLength(3);
                expect(new Set([build.id, other.id, cites.id]).size).toBe(3);
                const clean = await post('clean');
                expect(clean.status).toBe(400);
                expect(driver.starts()).toHaveLength(3);
                const stopped = await post('stop');
                expect(stopped.status).toBe(200);
                const keys = driver.calls.filter((args) => args[0] === 'send-keys');
                expect(keys).toEqual([['send-keys', '-t', `oculus-${build.id}`, '--', 'C-c']]);
                // The build's line ends from the Ctrl+C, and the server holds it with its log.
                const pane = driver.panes.get(`oculus-${build.id}`);
                if (pane !== undefined) pane.output = 'Latexmk: interrupted\n';
                driver.end(`oculus-${build.id}`, 130);
                ended.endFrom(await driver.run(listArgs()));
                await vi.waitFor(() => expect(ended.has(build.id)).toBe(true));
                const listed = await listTerminals({ run: driver.run, ended });
                const config = BASE_CHAT_CONFIG;
                expect(buildOutcome(listed, config, manuscript(), 'alpha', 'main.tex')).toBe(
                    'failed'
                );
                expect(ended.output(build.id)).toBe('Latexmk: interrupted\n');
                // Once the build's line has ended there is nothing to stop.
                expect((await post('stop')).status).toBe(404);
                expect(driver.calls.filter((args) => args[0] === 'send-keys')).toHaveLength(1);
            }
        },
        {
            title: 'refuses a clean while the main builds, and runs it once the build ended',
            run: async (driver) => {
                const build = await terminalOf(await postStep(driver, 'build'));
                const refused = await postStep(driver, 'clean');
                expect(refused.status).toBe(400);
                expect(await answer(refused)).toEqual({
                    error: 'latex-building',
                    names: ['main.tex']
                });
                expect(driver.starts()).toHaveLength(1);
                driver.end(`oculus-${build.id}`, 0);
                expect((await postStep(driver, 'clean')).status).toBe(200);
                expect(driver.starts()).toHaveLength(2);
                const dir = manuscript();
                expect(lineStarted(driver, 1)).toBe(
                    command([
                        'latexmk',
                        '-c',
                        `-outdir=${dir}`,
                        `-auxdir=${dir}`,
                        join(dir, 'main')
                    ])
                );
            }
        },
        {
            title: 'answers concurrent requests for one build with the one terminal it started',
            run: async (driver) => {
                const answers = await Promise.all([1, 2, 3].map(() => postStep(driver, 'build')));
                const terminals = await Promise.all(answers.map((one) => terminalOf(one)));
                expect(answers.map((one) => one.status)).toEqual([200, 200, 200]);
                expect(new Set(terminals.map((one) => one.id)).size).toBe(1);
                expect(driver.starts()).toHaveLength(1);
                // A build of another main file of the folder has a turn of its own.
                const other = await terminalOf(
                    await postStep(driver, 'build', { main: 'second.tex' })
                );
                expect(other.id).not.toBe(terminals[0].id);
                expect(driver.starts()).toHaveLength(2);
            }
        },
        {
            title: 'keeps one build of a main file whether the folder is named by project or by root',
            run: async (driver) => {
                const byRoot = { id: undefined, root: 'hub', path: `${LATEX_PROJECT}/manuscript` };
                const build = await terminalOf(await postStep(driver, 'build', byRoot));
                const again = await postStep(driver, 'build');
                expect((await terminalOf(again)).id).toBe(build.id);
                expect(driver.starts()).toHaveLength(1);
                const refused = await postStep(driver, 'clean');
                expect(refused.status).toBe(400);
                expect(await answer(refused)).toEqual({
                    error: 'latex-building',
                    names: ['main.tex']
                });
                expect(driver.starts()).toHaveLength(1);
            }
        },
        {
            title: 'checks the citations of a main file with checkcites in a terminal of its own',
            run: async (driver) => {
                const build = await terminalOf(await postStep(driver, 'build'));
                const checked = await terminalOf(await postStep(driver, 'checkcites'));
                expect(checked.id).not.toBe(build.id);
                expect(driver.starts()).toHaveLength(2);
                expect(lineStarted(driver, 1)).toBe(
                    command(['checkcites', join(manuscript(), 'main.aux')])
                );
            }
        }
    ];

    it.each(LATEX_ROWS.map((row) => [row.title, row.run] as const))('%s', async (_title, run) => {
        await run(taskTmux(HERE));
    });
});

describe('POST /api/terminal, a refusal', () => {
    const ID = 'a1b2c3-claude';

    /** A tmux that holds no session and fails a resize the way tmux words a missing session. */
    const gone: NonNullable<TerminalOptions['run']> = (args) =>
        args[0] === 'resize-window'
            ? Promise.reject(new Error(`can't find session: oculus-${ID}`))
            : Promise.resolve('');

    /** A refusal: its body, its word, and the names it answers with when it has any. */
    const REFUSALS: { title: string; body: unknown; word: string; names?: string[] }[] = [
        { title: 'a body that is no map', body: [], word: 'not-an-action' },
        { title: 'an action that is none', body: { action: 'nonsense' }, word: 'not-an-action' },
        {
            title: 'an input to a session Oculus did not start',
            body: { action: 'steer', id: 'scratch', text: 'x' },
            word: 'not-ours'
        },
        {
            title: 'a fork of an id that is no session',
            body: { action: 'fork', tool: 'claude', id: 'nope' },
            word: 'not-a-session'
        },
        {
            title: 'a start with a size that is no number',
            body: { action: 'start', kind: 'claude', cwd: HERE, cols: 'wide', rows: 24 },
            word: 'bad-terminal'
        },
        {
            title: 'a rename of a terminal the list does not hold',
            body: { action: 'rename', id: ID, title: 'x' },
            word: 'terminal-ended'
        },
        {
            title: 'a resize of a terminal tmux no longer has',
            body: { action: 'resize', id: ID, cols: 80, rows: 24 },
            word: 'terminal-ended'
        },
        {
            title: 'a start whose session was not listed afterwards',
            body: { action: 'start', kind: 'claude', cwd: HERE, cols: 80, rows: 24 },
            word: 'terminal-not-started'
        },
        {
            title: 'a build in a folder of a root nothing serves',
            body: {
                action: 'latex',
                root: 'nowhere',
                path: '',
                main: 'main.tex',
                step: 'build',
                cols: 88,
                rows: 25
            },
            word: 'outside'
        },
        {
            title: 'a task whose root names no hub of the workspace',
            body: { action: 'task', kind: 'litwatch', root: 'nope', cols: 80, rows: 24 },
            word: 'hub-unknown',
            names: ['nope']
        },
        {
            title: 'a task whose root is empty',
            body: { action: 'task', kind: 'litwatch', root: '', cols: 80, rows: 24 },
            word: 'hub-unknown',
            names: ['']
        },
        {
            title: 'a task whose root is no text',
            body: { action: 'task', kind: 'litwatch', root: 3, cols: 80, rows: 24 },
            word: 'bad-terminal'
        },
        {
            title: 'a task the hub its root names holds no file of',
            body: { action: 'task', kind: 'scout', root: 'other', cols: 80, rows: 24 },
            word: 'task-file-missing',
            names: ['.oculus/tasks/scout.md', 'other']
        }
    ];

    // A body that names a `root` is sent over the task hub and the second hub, and starts nothing.
    it.each(REFUSALS)('answers $title as the word $word', async ({ body, word, names }) => {
        const calls: string[][] = [];
        const hubs = typeof body === 'object' && body !== null && 'root' in body;
        const response = await handleTerminal(request(body), TOKEN, {
            ...(hubs ? worldOf(task.taskHub, task.otherHub) : worldOf()),
            engine: task.engine,
            run: (args) => {
                calls.push(args);
                return gone(args);
            },
            configFor: configOf(task.engine)
        });
        expect(response.status).toBe(400);
        expect(await answer(response)).toEqual({ error: word, ...(names && { names }) });
        if (hubs) expect(calls.filter((args) => args[0] === 'new-session')).toEqual([]);
    });
});
