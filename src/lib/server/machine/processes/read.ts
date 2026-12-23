// Layer 2, server. One read of the Processes view: the process table, Oculus's own processes (the
// trees under the pane of every terminal session), the processes the pattern list matches, the
// agents of the whole table, the working folder of each listed process, whether each listed process
// is a shell, the program of the parent an ended process waits for, found in the whole table since
// the parent may be no row of the view, and the count of projects in flight. The table, the path of
// each process's program, the tmux panes, `lsof`, the project folders and the machine's shells are
// reached through ReadDeps, so a test passes fixed tables and nothing reads or signals the
// machine's processes.

import type { ProcessRow } from '../../../data/model/index.ts';
import { deepestHolding } from '../../../data/helpers/files/paths.ts';
import { programOf } from '../../../data/helpers/run/program.ts';
import { realPath } from '../../core/paths.ts';
import type { Pane } from '../pty/panes/listing.ts';
import { paneAgent } from './agents.ts';
import { agentOf, matches } from './match.ts';
import { ReadFailure } from './failure.ts';
import { isShell, type Entry } from './table.ts';

export type ReadDeps = {
    /** The process table of the machine; aborting the signal ends the run that reads it. */
    table: (signal?: AbortSignal) => Promise<Entry[]>;
    /**
     * The path of each process's program by its pid. It is asked once the table is read, so one
     * `ps` runs at a time.
     */
    programs: (signal?: AbortSignal) => Promise<Map<number, string>>;
    /** Every pane of every terminal and usage session of Oculus; null when the list fails. */
    panes: () => Promise<Pane[] | null>;
    /** The working folder of each pid `lsof` answered for. */
    folders: (pids: number[], signal?: AbortSignal) => Promise<Map<number, string>>;
    /** The absolute folder of every project of the hub. */
    projects: () => string[];
    /** The base names of the shells the machine lists (`/etc/shells`), none when it lists none. */
    shells: () => ReadonlySet<string>;
};

/** What one read lists, and whether it listed the panes. */
type Read = { rows: ProcessRow[]; agents: number; projects: number; panes: boolean };

/**
 * The pids under `start` by parent pid, `start` included, each pid once over every walk that shares
 * `seen`; a process that is its own parent, or a cycle of parents, ends the walk.
 */
function tree(start: number, children: Map<number, Entry[]>, seen: Set<number>): number[] {
    const found: number[] = [];
    const pending = [start];
    for (let pid = pending.pop(); pid !== undefined; pid = pending.pop()) {
        if (seen.has(pid)) continue;
        seen.add(pid);
        found.push(pid);
        for (const child of children.get(pid) ?? []) pending.push(child.pid);
    }
    return found;
}

/** The real path of each project folder that exists. */
function realProjects(folders: string[]): string[] {
    return folders.flatMap((folder) => realPath(folder, true) ?? []);
}

/** Read the machine once for the given program names. */
export async function readProcesses(
    deps: ReadDeps,
    patterns: readonly string[],
    signal?: AbortSignal
): Promise<Read> {
    const [table, listed] = await Promise.all([deps.table(signal), deps.panes()]);
    const panes = listed ?? [];
    if (table.length === 0) throw new ReadFailure('empty');
    const programs = await deps.programs(signal);
    const programPath = (pid: number): string => programs.get(pid) ?? '';

    const byPid = new Map(table.map((entry) => [entry.pid, entry]));
    const children = new Map<number, Entry[]>();
    for (const entry of table) {
        const siblings = children.get(entry.ppid);
        if (siblings === undefined) children.set(entry.ppid, [entry]);
        else siblings.push(entry);
    }

    // Oculus's own: the trees under the panes of its terminal sessions, each process to the first
    // pane that reaches it. The hidden usage sessions' trees are kept apart and are not own, and
    // neither are those of the remote folders' servers, which the Usage view starts and ends.
    const owned = new Set<number>();
    const byTerminal = new Map<string, number[]>();
    for (const pane of panes) {
        if (pane.usage || pane.remote === true || pane.terminal === null) continue;
        const found = tree(pane.pid, children, owned);
        byTerminal.set(pane.terminal, [...(byTerminal.get(pane.terminal) ?? []), ...found]);
    }
    const usage = new Set<number>();
    for (const pane of panes) if (pane.usage) tree(pane.pid, children, usage);

    const own: { entry: Entry; terminal: string }[] = [];
    for (const [terminal, pids] of byTerminal) {
        const listed = pids.flatMap((pid) => byPid.get(pid) ?? []);
        for (const entry of listed.sort((a, b) => a.pid - b.pid)) own.push({ entry, terminal });
    }
    const matched = table
        .filter((entry) => !owned.has(entry.pid) && matches(entry.command, patterns))
        .sort((a, b) => b.cpu - a.cpu || a.pid - b.pid);

    // The agents of the whole table; a process whose parent runs the same program is not counted
    // again. The server of a remote folder is no agent of the reader's, and each session it starts,
    // a child that runs the same program, is one.
    const servers = new Set(
        panes.flatMap((pane) =>
            pane.remote === true ? (paneAgent(pane.pid, table, children)?.pid ?? []) : []
        )
    );
    const agents = table.filter((entry) => {
        const agent = agentOf(entry.command);
        if (agent === null || usage.has(entry.pid) || servers.has(entry.pid)) return false;
        const parent = entry.ppid === entry.pid ? undefined : byPid.get(entry.ppid);
        return parent === undefined || servers.has(parent.pid) || agentOf(parent.command) !== agent;
    });

    const asked = [
        ...new Set([
            ...own.map(({ entry }) => entry.pid),
            ...matched.map((entry) => entry.pid),
            ...agents.map((entry) => entry.pid)
        ])
    ].sort((a, b) => a - b);
    const folders =
        asked.length === 0 ? new Map<number, string>() : await deps.folders(asked, signal);
    const folderOf = (pid: number): string => folders.get(pid) ?? '';
    const shells = deps.shells();
    const rowOf = (entry: Entry): ProcessRow => {
        const parent = entry.ended ? byPid.get(entry.ppid) : undefined;
        return {
            ...entry,
            program: programPath(entry.pid),
            ...(parent === undefined
                ? {}
                : { parent: programOf(parent.command, programPath(parent.pid)).name }),
            folder: folderOf(entry.pid),
            shell: isShell(entry.command, shells)
        };
    };

    const rows: ProcessRow[] = [
        ...own.map(({ entry, terminal }) => ({ ...rowOf(entry), terminal })),
        ...matched.map(rowOf)
    ];

    const projects = realProjects(deps.projects());
    const inFlight = new Set<string>();
    for (const pid of new Set([
        ...own.map(({ entry }) => entry.pid),
        ...agents.map((entry) => entry.pid)
    ])) {
        const real = realPath(folderOf(pid), true);
        const project = real === null ? null : deepestHolding(projects, (one) => one, real);
        if (project !== null) inFlight.add(project.item);
    }
    return { rows, agents: agents.length, projects: inFlight.size, panes: listed !== null };
}
