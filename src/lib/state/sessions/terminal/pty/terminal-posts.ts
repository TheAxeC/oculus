// Layer 2, client state. The actions of /api/terminal that the terminals store posts as they are,
// with nothing of the store's own around them: start a terminal of a kind, an update task of a hub
// or a chat, resume or fork a session, stop, steer or interrupt a terminal, and approve the seed a
// composer start with a task asked about. Each goes through the store's `post`, which carries the
// write token (pty-io.ts `postTerminal`), and answers what the server said. The actions that
// change the store as well, a composer start and a resize, stay in
// state/sessions/terminals.svelte.ts.

import type {
    TaskRef,
    TerminalKind,
    TerminalResume,
    UpdateTask
} from '../../../../data/model/index.ts';
import { COLS, ROWS, type TerminalAnswer } from './pty-io.ts';

/** The posts of this module, as the terminals store hands them on. */
export type TerminalPosts = {
    startTerminal: (
        kind: TerminalKind,
        cwd: string,
        cols?: number,
        rows?: number
    ) => Promise<TerminalAnswer>;
    startTask: (
        kind: UpdateTask,
        root: string,
        cols?: number,
        rows?: number
    ) => Promise<TerminalAnswer>;
    startChat: (id: string | null, cols?: number, rows?: number) => Promise<TerminalAnswer>;
    resumeTerminal: (
        tool: TerminalResume['tool'],
        id: string,
        end?: boolean,
        cols?: number,
        rows?: number
    ) => Promise<TerminalAnswer>;
    stopTerminal: (id: string) => Promise<TerminalAnswer>;
    steerTerminal: (id: string, text: string) => Promise<TerminalAnswer>;
    interruptTerminal: (id: string) => Promise<TerminalAnswer>;
    forkTerminal: (
        tool: TerminalResume['tool'],
        id: string,
        cols?: number,
        rows?: number
    ) => Promise<TerminalAnswer>;
    /** Approve the seed, folder and agent a composer start with a task asked about. */
    approveSeed: (
        task: TaskRef,
        seed: string,
        cwd: string,
        agent: string
    ) => Promise<TerminalAnswer>;
};

/** The posts over the store's `post`. */
export function terminalPosts(post: (body: unknown) => Promise<TerminalAnswer>): TerminalPosts {
    /** Approve the seed, folder and agent a composer start with a task asked about. */
    function approveSeed(
        task: TaskRef,
        seed: string,
        cwd: string,
        agent: string
    ): Promise<TerminalAnswer> {
        return post({ action: 'approve-seed', task, seed, cwd, agent });
    }

    /**
     * Start one terminal in a directory. The geometry goes with the request because the tmux
     * session is created at a size and the server requires one (server/machine/pty/sessions.ts,
     * `geometry`); the view passes what the fit addon measured, and the default is a terminal
     * nobody has measured yet.
     */
    async function startTerminal(
        kind: TerminalKind,
        cwd: string,
        cols: number = COLS,
        rows: number = ROWS
    ): Promise<TerminalAnswer> {
        return post({ action: 'start', kind, cwd, cols, rows });
    }

    /**
     * Start one update task of the hub named `root` as a Claude terminal; the server supplies its
     * argv and the hub's folder.
     */
    async function startTask(
        kind: UpdateTask,
        root: string,
        cols: number = COLS,
        rows: number = ROWS
    ): Promise<TerminalAnswer> {
        return post({ action: 'task', kind, root, cols, rows });
    }

    /**
     * Start a project-focused or portfolio-wide Claude chat; the server supplies argv and
     * directory.
     */
    async function startChat(
        id: string | null,
        cols: number = COLS,
        rows: number = ROWS
    ): Promise<TerminalAnswer> {
        return post({ action: 'chat', id, cols, rows });
    }

    /**
     * Continue an observed session in a terminal: the one explicit migration, which runs
     * `claude --resume <id>` or `codex resume <id>` in the session's own directory. The server
     * reads the directory off the record, so nothing about where it starts travels from the page.
     * `end` says the reader agreed that the program Remote Control runs it in ends first.
     */
    async function resumeTerminal(
        tool: TerminalResume['tool'],
        id: string,
        end = false,
        cols: number = COLS,
        rows: number = ROWS
    ): Promise<TerminalAnswer> {
        return post({ action: 'resume', tool, id, end, cols, rows });
    }

    /** Stop one terminal. Its tmux session ends, and with it everything running inside it. */
    async function stopTerminal(id: string): Promise<TerminalAnswer> {
        return post({ action: 'stop', id });
    }

    /** Send one message to a running terminal: the text typed literally, then Enter. */
    async function steerTerminal(id: string, text: string): Promise<TerminalAnswer> {
        return post({ action: 'steer', id, text });
    }

    /**
     * Interrupt the turn a terminal's agent is on with Escape. The session goes on; ending it is
     * stopTerminal's.
     */
    async function interruptTerminal(id: string): Promise<TerminalAnswer> {
        return post({ action: 'interrupt', id });
    }

    /**
     * Continue a session as a new one in a new terminal: `claude --resume <id> --fork-session` or
     * `codex fork <id>`, in the session's own directory, which the server reads off the record.
     */
    async function forkTerminal(
        tool: TerminalResume['tool'],
        id: string,
        cols: number = COLS,
        rows: number = ROWS
    ): Promise<TerminalAnswer> {
        return post({ action: 'fork', tool, id, cols, rows });
    }

    return {
        startTerminal,
        startTask,
        startChat,
        resumeTerminal,
        stopTerminal,
        steerTerminal,
        interruptTerminal,
        forkTerminal,
        approveSeed
    };
}
