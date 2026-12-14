// Layer 2, server. The mark of a task terminal: the tmux user option that makes a session a task
// and names its job and the server that started it, and the commands a start joins to its
// `new-session` to set it. The mark is what the list reads a task from, and the server it names is
// the only one that ends the task once its line has ended (panes/ended.ts).

import { z } from 'zod';
import type { TerminalJob } from '../../../../data/model/index.ts';

/**
 * Marks a terminal a project command started and holds the command it ran as JSON,
 * `{"repo":..., "name":..., "source":..., "token":..., "chain":[{"name":..., "cwd":...}],
 * "server":...}`: the token its line prints before each command's name, the commands of its chain
 * with their folders, and the server that started it (`server` of a Terminals channel, the folder
 * that server runs from). The mark survives a server restart, so a server finds the tasks it
 * started that ended while it was down. Unset on a terminal that is no task.
 */
export const TASK_OPTION = '@oculus_task';

/** The task mark of a job started by a server; with no server named, no server ends the task. */
export function jobOption(job: TerminalJob, server?: string): string {
    return JSON.stringify(server === undefined ? job : { ...job, server });
}

const jobShape = z.object({
    repo: z.string(),
    name: z.string(),
    source: z.enum(['file', 'found', 'app', 'latex', 'website']).optional().catch(undefined),
    token: z.string().optional().catch(undefined),
    chain: z
        .array(z.object({ name: z.string(), cwd: z.string() }))
        .optional()
        .catch(undefined),
    app: z
        .object({
            app: z.string(),
            title: z.string(),
            type: z.string(),
            background: z.boolean()
        })
        .optional()
        .catch(undefined),
    matchers: z.array(z.string()).optional().catch(undefined),
    latex: z
        .object({
            step: z.string(),
            main: z.string(),
            recipe: z.string().optional().catch(undefined),
            target: z
                .union([
                    z.object({ hub: z.string(), key: z.string() }),
                    z.object({ root: z.string(), path: z.string() })
                ])
                .optional()
                .catch(undefined)
        })
        .optional()
        .catch(undefined)
});

/** The job a task mark holds, or null for a mark that is not the JSON of one. */
export function parseJob(value: string): TerminalJob | null {
    try {
        const read = jobShape.safeParse(JSON.parse(value));
        return read.success ? read.data : null;
    } catch {
        return null;
    }
}

/** The server a task mark names, or null for a mark that names none or is not a job's JSON. */
export function markServer(value: string): string | null {
    if (parseJob(value) === null) return null;
    const read = z.object({ server: z.string().min(1) }).safeParse(JSON.parse(value));
    return read.success ? read.data.server : null;
}

/**
 * The commands that make a session a task terminal, joined to its `new-session` by tmux's `;`
 * separator so they run in the same invocation: a session set up by a later call loses the status
 * of a line that ended before that call arrived. `remain-on-exit` holds the pane after its line
 * ended, with the status of the line, until the server the mark names reads its output and ends
 * the session, and the task option marks the session and names the job and that server.
 */
export function taskArgs(session: string, task: TerminalJob, server?: string): string[] {
    return [
        ';',
        'set-option',
        '-t',
        session,
        'remain-on-exit',
        'on',
        ';',
        'set-option',
        '-t',
        session,
        TASK_OPTION,
        jobOption(task, server)
    ];
}

/**
 * The command that keeps tmux from drawing its "Pane is dead" line under what a task's line
 * printed, an empty `remain-on-exit-format`: the output read at the end holds only the line's own
 * output, and the list reads the status from the pane. It is the last command of the invocation,
 * since a tmux older than 3.3 refuses the option and runs none of the commands after it.
 */
export function quietEndArgs(session: string): string[] {
    return [';', 'set-option', '-t', session, 'remain-on-exit-format', ''];
}
