// Layer 2, server. The /api/terminal endpoint. A route module may export only its verbs, so
// everything the request does is here and src/routes/api/(sessions)/terminal/+server.ts is the two
// lines that join them, the pattern lib/server/content/docs.ts and lib/server/edit/writes.ts
// already hold.
//
// A GET lists the terminals and is same-origin only, like every read. A POST starts, stops, resizes
// or resumes a terminal, starts the composer's session, types a message into one or interrupts its
// turn, forks a session, starts an update task, or builds or cleans one main file of a project's
// folder of mains or of a folder of a served root, runs a project command, runs a task terminal's
// line again or reads the output of a listed terminal, and additionally carries the write token,
// since it is a write in the auth sense: it runs a process on the machine.
//
// The resume action is the one explicit migration: an observed session becomes a terminal Oculus
// holds by running `<claude> --resume <id>` or `<codex> resume <id>` in its own cwd, the programs
// local.yml's `claude_bin` and `codex_bin` name. A session whose process is still running is
// refused until it has ended, since two processes would write one transcript. The one exception is
// a session Remote Control runs for Claude's apps with no terminal: a request that says so (`end`),
// which the page sends after the reader's yes, ends that process first
// (usage/remote/session-end.ts) and resumes the session with Remote Control on, so the apps still
// reach it.
//
// A refusal travels as one word of TERMINAL_REFUSALS (pty/refusal.ts), so the endpoint holds no
// English and the page says the sentence the catalog holds for the word
// (state/shared/answers/terminal-words.ts). No text of a validator reaches the page, and of tmux
// only the first line of its failure to start a terminal, quoted inside the catalogue's sentence.

import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { isMap, scalar } from '../../../data/helpers/guards.ts';
import { tokenedBody } from '../../core/auth.ts';
import { glyphCatalog, textCatalog } from '../../../data/sources/config.ts';
import { repositoryRoots } from '../../files/roots.ts';
import { fallbackShell } from '../../../data/places/platform.ts';
import { approveLatexStep, startLatex } from './latex/latex.ts';
import type { RcHomes } from './latex/approval.ts';
import { streamAction, streamBusy } from '../apps/tools/run/stream-actions.ts';
import type { StreamTerminalSet } from '../apps/tools/run/stream-terminals.ts';
import type { CommandTasks } from '../runs/commands/list.ts';
import { captureTask, restartTask, rerunTask, startCommand } from '../runs/commands/run.ts';
import { startChat, type ChatOptions } from './start/chat.ts';
import { claudeRenderer } from './start/renderer.ts';
import { defaultApprovalsPath } from '../approvals/approvals.ts';
import {
    approveSeed,
    seedApproval,
    seedFacts,
    taskPrompt,
    type SeedSource
} from '../runs/seeds/task-start.ts';
import { isFolder } from '../../core/paths.ts';
import { words } from '../../core/words.ts';
import { sessionFolders } from '../../sessions/folders.ts';
import { endRemote } from '../usage/remote/session-end.ts';
import {
    accountEnv,
    accountOfPath,
    agentAccounts,
    compose,
    composeRequest,
    configAgents
} from './start/compose.ts';
import {
    NOT_OURS,
    busyIds,
    busyTerminals,
    clearTerminal,
    renameTerminal,
    restyleTerminal
} from './edit.ts';
import { interruptAgent, steerAgent, type SteerOptions } from './panes/steer.ts';
import {
    RESUME_TOOLS,
    isOwnTerminal,
    isSessionId,
    isTerminalId,
    agentPrograms,
    listTerminals,
    newId,
    resizeTerminal,
    resumeArgs,
    startTerminal,
    steerTerminal,
    stopTerminal,
    type AgentPrograms,
    type RunOptions,
    type StartOptions
} from './sessions.ts';
import { TmuxFailed, TerminalRefused, heldRefusal, refusal, refusalFor } from './refusal.ts';
import { namedHub, startUpdateTask, taskHubs, taskNames } from '../runs/schedules/task.ts';
import { run, tmuxFailureWords } from './tmux.ts';
import type { Turns } from './latex/turns.ts';
import type {
    SessionRecord,
    Terminal,
    TerminalKind,
    TerminalResume
} from '../../../data/model/index.ts';
import { taskRefOf } from '../../../data/shapes/shapes.ts';

/** The name of a start request: text, and anything else starts the terminal with no name. */
const startNameShape = z.string().optional().catch(undefined);

/**
 * The text of a steer, read by the shared `scalar`: a string as it is, a number or a boolean
 * written out, and anything else the empty text, which steerTerminal then refuses.
 */
const steerTextShape = z
    .unknown()
    .optional()
    .transform((value) => scalar(value));

/** The tool of a fork or a resume request: one of the two whose sessions can be continued. */
const resumeToolShape = z.literal(RESUME_TOOLS);

export type TerminalOptions = StartOptions &
    ChatOptions &
    SteerOptions & {
        /** The engine directory the configuration and the agents catalog are read from. */
        engine: string;
        /**
         * The session record a resume is about, from the last published `sessions` payload.
         * Defaulted Tests and the route pass the source they own.
         */
        recordFor?: (id: string) => SessionRecord | null;
        /** Ends the program Remote Control runs a session in; the machine's own when absent. */
        endRemote?: (id: string) => ReturnType<typeof endRemote>;
        /** Whether a program is found, as a build looks up each program of its recipe. */
        programFound?: (program: string) => boolean;
        /** Re-read the terminal manager after a write. */
        refresh?: () => void;
        /**
         * Called once a resize gave a terminal a new size, so every page attached to it is sent the
         * screen again at that size (channel.ts, `resized`).
         */
        resized?: (id: string) => void;
        /** Serves requests for one build one at a time; a request without it is served at once. */
        turns?: Turns;
        /** The user's shell, whose base name a busy read compares a pane's command with. */
        shell?: string;
        /** The approvals file the command texts are checked against. */
        approvalsFor?: () => string;
        /** The directories one of which holds a command's repository; the workspace's folders. */
        rootsFor?: () => string[];
        /** The home and XDG folders a build reads latexmkrc files from; the process's if absent. */
        latexHomesFor?: () => RcHomes;
        /** The terminals the hosts of apps hold as streams, which the actions here also reach. */
        streams?: StreamTerminalSet;
        /** The apps, whose tasks are commands too. */
        tasks?: CommandTasks;
    };

/** The options a list request takes: a tmux runner and the shell a busy read compares against. */
export type ListOptions = RunOptions & { shell?: string; streams?: StreamTerminalSet };

/** What every answer of this route carries besides its type: nothing of it is cached. */
const NO_STORE = { 'cache-control': 'no-store' };

/**
 * The options with a runner that turns a failed tmux call into TmuxFailed, so the catch of
 * handleTerminal can tell tmux's own failure from a refusal a check made. The TmuxFailed carries
 * what the page may be told of it (tmux.ts `tmuxFailureWords`): tmux's first line, quoted only
 * inside the catalogue's sentence for a terminal that did not start, or the catalogue's words for a
 * call tmux said nothing in, so no argument of the call reaches the page. The Claude renderer of
 * the config at the request (`terminal.claude_renderer`, start/renderer.ts) is put on them, so
 * every terminal the request starts carries that renderer's environment.
 */
function wrapped(options: TerminalOptions): TerminalOptions {
    const inner = options.run ?? run;
    const text = () => textCatalog(options.configFor());
    return {
        ...options,
        renderer: options.renderer ?? claudeRenderer(options.configFor()),
        rootsFor: options.rootsFor ?? (() => repositoryRoots(options.openFor())),
        run: async (args, tmux) => {
            try {
                return await inner(args, tmux);
            } catch (error) {
                if (error instanceof TerminalRefused) throw error;
                const message = error instanceof Error ? error.message : String(error);
                throw new TmuxFailed(message, tmuxFailureWords(error, text));
            }
        }
    };
}

/**
 * GET /api/terminal: every terminal Oculus owns, or with `?busy=<id>,<id>` which of those named
 * are running a program other than the user's shell.
 */
export async function handleTerminalList(
    request: Request,
    options: ListOptions = {}
): Promise<Response> {
    const query = new URL(request.url).searchParams.get('busy');
    if (query !== null) {
        const ids = busyIds(query);
        if (typeof ids === 'string') {
            return json({ error: ids }, { status: 400, headers: NO_STORE });
        }
        const shell = options.shell ?? fallbackShell();
        const streams = options.streams;
        const held = ids.filter((id) => streams?.has(id) === true);
        const asked = await busyTerminals(
            ids.filter((id) => !held.includes(id)),
            shell,
            options
        );
        const answers = [...asked, ...(streams === undefined ? [] : streamBusy(held, streams))];
        const busy = ids.flatMap((id) => answers.filter((one) => one.id === id));
        return json({ busy }, { headers: NO_STORE });
    }
    return json({ terminals: await listTerminals(options) }, { headers: NO_STORE });
}

/**
 * The terminal that continues one session, or the refusal. The record is read rather than trusted
 * from the page: the cwd the tmux session starts in is the record's own, and a live record is
 * refused here even though the page does not offer the control for one, since the page's payload
 * can be one rescan out of date. With `end`, a live session of Remote Control is ended first and
 * goes on in the terminal with Remote Control on.
 */
async function resumeSession(
    resume: TerminalResume,
    cols: unknown,
    rows: unknown,
    end: boolean,
    options: TerminalOptions
): Promise<Response> {
    const record = (options.recordFor ?? (() => null))(resume.id);
    if (record === null) return refusal('session-unknown');
    const remote = record.live && record.remote && end;
    if (record.live && !remote) return refusal('session-live');
    // The folder is checked before the program ends, so a start that must fail ends nothing.
    if (remote && !isFolder(record.cwd ?? '')) return refusal('terminal-not-started');
    if (remote) {
        const registries = () => sessionFolders(options.localFor().accounts).registries;
        const ended = await (options.endRemote ?? ((id) => endRemote(registries(), id)))(resume.id);
        if (ended !== 'ended') {
            return refusal(ended === 'live' ? 'session-live' : 'session-not-ended');
        }
    }
    const title = record.title === '' ? record.id : record.title;
    const { prefix, env } = sessionAccount(record, options);
    const terminal = await startTerminal(
        {
            kind: resume.tool,
            cwd: record.cwd ?? '',
            cols,
            rows,
            name: title,
            resume,
            env
        },
        {
            ...options,
            argv: [
                ...prefix,
                ...resumeArgs(resume, agentPrograms(options.localFor())),
                ...(remote ? ['--remote-control'] : [])
            ]
        }
    );
    options.refresh?.();
    return json({ ok: true, terminal }, { headers: NO_STORE });
}

/**
 * The account a session ran under, as the environment its resumed or forked process starts with, so
 * a session of a second account continues under that account's login. The record names it; without
 * a name it is the account whose folder holds the transcript, which accounts may share.
 */
function sessionAccount(record: SessionRecord, options: TerminalOptions) {
    const accounts = agentAccounts(options.localFor());
    const named = accounts.find((one) => one.tool === record.tool && one.label === record.account);
    return accountEnv(record.tool, named ?? accountOfPath(record.tool, record.path, accounts));
}

/**
 * The argv that forks one session: a new session carrying the old one's conversation, which
 * `<claude> --resume <id> --fork-session` and `<codex> fork <id>` start. A fork leaves the session
 * it copies running, so a live one is forked as well as an ended one.
 */
export function forkArgs(resume: TerminalResume, programs: AgentPrograms): string[] {
    const args = resumeArgs(resume, programs);
    if (resume.tool === 'claude') return [...args, '--fork-session'];
    return [programs.codex, 'fork', resume.id];
}

/** Start a fork of one session in a new terminal, in the session's own folder. */
async function forkSession(
    resume: TerminalResume,
    message: Record<string, unknown>,
    options: TerminalOptions
): Promise<Response> {
    const record = (options.recordFor ?? (() => null))(resume.id);
    if (record?.tool !== resume.tool) return refusal('session-unknown');
    const title = record.title === '' ? record.id : record.title;
    const catalog = textCatalog(options.configFor());
    const { prefix, env } = sessionAccount(record, options);
    const terminal = await startTerminal(
        {
            kind: resume.tool,
            cwd: record.cwd ?? '',
            cols: message.cols,
            rows: message.rows,
            name: words(catalog, 'server.fork.name', title),
            env
        },
        { ...options, argv: [...prefix, ...forkArgs(resume, agentPrograms(options.localFor()))] }
    );
    options.refresh?.();
    return json({ ok: true, terminal }, { headers: NO_STORE });
}

/**
 * Start the session the composer asked for. The argv is built from config/catalogs/agents.yml, the
 * account from local.yml and the prompt from the request, and tmux runs it directly; a shell's
 * prompt is its first command, typed into it once it has started. A failed tmux call while that
 * prompt is typed is a failure of a terminal that did start, so it answers as a steer of it does
 * (`heldRefusal`, over the terminals `list` reads), never as a terminal that did not start.
 */
async function composeSession(
    message: Record<string, unknown>,
    options: TerminalOptions,
    list: () => Promise<Terminal[]>
): Promise<Response> {
    const request = composeRequest(message);
    const local = options.localFor();
    let prompt = request.prompt;
    let name: string | undefined;
    let seed = '';
    if (request.task !== undefined) {
        ({ prompt, name, seed } = taskPrompt(request, request.task, seedSource(options)));
    }
    const composed = compose(
        { ...request, prompt },
        configAgents(options.configFor()),
        agentAccounts(local),
        agentPrograms(local)
    );
    if (request.task !== undefined) {
        const approve = seedApproval(
            request,
            seed,
            options.approvalsFor?.() ?? defaultApprovalsPath()
        );
        if (approve !== null) return json({ approve }, { headers: NO_STORE });
    }
    const kind: TerminalKind = request.agent;
    const id = newId(kind);
    const terminal = await startTerminal(
        {
            id,
            kind,
            cwd: request.cwd,
            cols: message.cols,
            rows: message.rows,
            name,
            env: composed.env
        },
        composed.argv === null ? options : { ...options, argv: composed.argv }
    );
    try {
        if (composed.keys.trim() !== '') await steerTerminal(id, composed.keys, options);
    } catch (error) {
        if (error instanceof TmuxFailed) return await heldRefusal(id, list);
        throw error;
    } finally {
        options.refresh?.();
    }
    return json({ ok: true, terminal }, { headers: NO_STORE });
}

/**
 * What the task steps read: the open workspace, the merged config and the settings of the other
 * hubs of this request.
 */
function seedSource(options: TerminalOptions): SeedSource {
    return { open: options.openFor(), merged: options.configFor(), settings: options.hubSettings };
}

/** The task reference of a seed or approve-seed request, or the refusal for a missing one. */
function taskOfMessage(message: Record<string, unknown>) {
    return taskRefOf(message.task) ?? { id: '' };
}

/** The seed, folder and name the page shows for a task. */
function seedTask(message: Record<string, unknown>, options: TerminalOptions): Response {
    const facts = seedFacts(taskOfMessage(message), seedSource(options));
    return json({ ok: true, ...facts }, { headers: NO_STORE });
}

/** Approve a seed for a folder and an agent, after building the seed again. */
function approveSeedTask(message: Record<string, unknown>, options: TerminalOptions): Response {
    approveSeed(
        taskOfMessage(message),
        {
            seed: scalar(message.seed),
            cwd: scalar(message.cwd),
            agent: scalar(message.agent)
        },
        seedSource(options),
        options.approvalsFor?.() ?? defaultApprovalsPath()
    );
    return json({ ok: true }, { headers: NO_STORE });
}

/**
 * Start one update task as a Claude terminal in the folder of the hub `root` names, the primary's
 * with no `root`. A task or a `root` that is not text is `bad-terminal`, text that names no hub of
 * the open workspace is refused with `hub-unknown`, and a task the hub's `update_tasks` does not
 * list with `update-task-unlisted`.
 */
async function startTask(
    kind: unknown,
    root: unknown,
    cols: unknown,
    rows: unknown,
    options: TerminalOptions
): Promise<Response> {
    if (typeof kind !== 'string') return refusal('bad-terminal');
    if (root !== undefined && typeof root !== 'string') return refusal('bad-terminal');
    const local = options.localFor();
    const open = taskHubs(options.openFor(), options.configFor, options.hubSettings);
    const named = namedHub(open, root);
    if ('refused' in named) return refusal(named.refused, named.names);
    const started = await startUpdateTask(kind, false, {
        ...options,
        hub: named.hub,
        listed: taskNames(open, named.hub),
        claudeBin: local.claudeBin,
        size: { cols, rows },
        text: textCatalog(options.configFor())
    });
    if ('refused' in started) return refusal(started.refused, started.names);
    options.refresh?.();
    return json({ ok: true, terminal: started.terminal }, { headers: NO_STORE });
}

/** The session a fork or a resume names, or the refusal of a tool or an id that is none. */
function sessionOf(message: Record<string, unknown>): TerminalResume | Response {
    const tool = resumeToolShape.safeParse(message.tool);
    if (!tool.success) return refusal('bad-terminal');
    if (!isSessionId(message.id)) return refusal('not-a-session');
    return { tool: tool.data, id: message.id };
}

/**
 * POST /api/terminal: start, compose, steer, interrupt, fork, stop, resize or resume one terminal,
 * run a project command, or run a task terminal's line again.
 */
export async function handleTerminal(
    request: Request,
    token: string,
    options: TerminalOptions
): Promise<Response> {
    const read = await tokenedBody(request, token, {
        headers: NO_STORE,
        text: () => textCatalog(options.configFor())
    });
    if (read instanceof Response) return read;
    const body = read.body;
    if (!isMap(body)) return refusal('not-an-action');
    const message = body;
    const plain = options;
    options = wrapped(options);
    if (options.streams !== undefined) {
        const answered = streamAction(message, {
            streams: options.streams,
            glyphs: () => Object.keys(glyphCatalog(options.configFor())),
            resized: options.resized
        });
        if (answered !== null) {
            options.refresh?.();
            return answered;
        }
    }

    try {
        if (message.action === 'start') {
            const terminal = await startTerminal(
                {
                    kind: message.kind,
                    cwd: message.cwd,
                    cols: message.cols,
                    rows: message.rows,
                    name: startNameShape.parse(message.name)
                },
                { ...options, programs: agentPrograms(options.localFor()) }
            );
            options.refresh?.();
            return json({ ok: true, terminal }, { headers: NO_STORE });
        }
        if (message.action === 'task') {
            return await startTask(message.kind, message.root, message.cols, message.rows, options);
        }
        if (message.action === 'latex') {
            return await startLatex(message, options);
        }
        if (message.action === 'approve-latex') {
            return approveLatexStep(message, options);
        }
        if (message.action === 'command') {
            return await startCommand(message, options);
        }
        if (message.action === 'rerun') {
            return await rerunTask(message, options);
        }
        if (message.action === 'restart') {
            return await restartTask(message, options);
        }
        if (message.action === 'capture') {
            return await captureTask(message, options);
        }
        if (message.action === 'chat') {
            const terminal = await startChat(message.id, message.cols, message.rows, options);
            options.refresh?.();
            return json({ ok: true, terminal }, { headers: NO_STORE });
        }
        if (message.action === 'compose') {
            return await composeSession(message, options, () => listTerminals(plain));
        }
        if (message.action === 'seed') return seedTask(message, options);
        if (message.action === 'approve-seed') return approveSeedTask(message, options);
        // A steer or an interrupt of an ended task is dropped before its pane would be asked of.
        if (message.action === 'steer') {
            if (!isTerminalId(message.id)) return refusal(NOT_OURS);
            if (options.ended?.has(message.id) !== true) {
                await steerAgent(message.id, steerTextShape.parse(message.text), options);
            }
            return json({ ok: true, id: message.id }, { headers: NO_STORE });
        }
        if (message.action === 'interrupt') {
            if (!isTerminalId(message.id)) return refusal(NOT_OURS);
            if (options.ended?.has(message.id) !== true) await interruptAgent(message.id, options);
            return json({ ok: true, id: message.id }, { headers: NO_STORE });
        }
        if (message.action === 'fork') {
            const session = sessionOf(message);
            if (session instanceof Response) return session;
            return await forkSession(session, message, options);
        }
        if (message.action === 'stop') {
            const { id } = message;
            if (!isOwnTerminal(id)) return refusal(NOT_OURS);
            // Only Disconnect in the Usage view ends the server of a remote folder, and only its
            // check a usage session; neither is a task that ended.
            const listed = options.ended?.has(id) === true ? [] : await listTerminals(options);
            if (listed.some((one) => one.id === id && one.background === true)) {
                return refusal(NOT_OURS);
            }
            await stopTerminal(id, options);
            options.refresh?.();
            return json({ ok: true, id }, { headers: NO_STORE });
        }
        if (message.action === 'rename') {
            await renameTerminal(message.id, message.title, options);
            options.refresh?.();
            return json({ ok: true, id: message.id }, { headers: NO_STORE });
        }
        if (message.action === 'restyle') {
            const glyphs = Object.keys(glyphCatalog(options.configFor()));
            await restyleTerminal(
                message.id,
                { icon: message.icon, color: message.color },
                glyphs,
                options
            );
            options.refresh?.();
            return json({ ok: true, id: message.id }, { headers: NO_STORE });
        }
        if (message.action === 'clear') {
            await clearTerminal(message.id, options);
            return json({ ok: true, id: message.id }, { headers: NO_STORE });
        }
        if (message.action === 'resume') {
            const session = sessionOf(message);
            if (session instanceof Response) return session;
            return await resumeSession(
                session,
                message.cols,
                message.rows,
                message.end === true,
                options
            );
        }
        if (message.action === 'resize') {
            if (!isOwnTerminal(message.id)) return refusal(NOT_OURS);
            await resizeTerminal(message.id, message.cols, message.rows, options);
            options.resized?.(message.id);
            return json({ ok: true, id: message.id }, { headers: NO_STORE });
        }
    } catch (error) {
        return refusalFor(error, message.id, message.action, () => listTerminals(plain));
    }
    return refusal('not-an-action');
}
