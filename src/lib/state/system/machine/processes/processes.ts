// Layer 2, client state. The Processes view's pure parts: the rows read out of a kept payload, the
// words a row draws for its command, the arrangement of those rows into one group per Oculus
// terminal and the matched processes, the head line, the sort a column head sets in each table, the
// key each group keeps its sort and its fold under, how many processes a group holds, and the
// groups whose shells a pane shows. No runes and no store here, so each is tested directly.
//
// A group is named as the Sessions view names its terminal: the title of the session that runs in
// it, else the terminal's label, else its id. Its head is the program it runs: the pane process
// when that is no shell, else the pane shell's oldest child that is no shell (by start, then the
// lower pid), else the pane process. Its fold holds its shells other than the head and every other
// process whose nearest ancestor in the group that is a shell or the head is a shell other than the
// pane process; the walk up stops at the head, so what the head started stays outside the fold
// unless a shell between it and the head is folded, as does a process the pane shell started that
// is no shell, with what it started.

import { z } from 'zod';
import { isMap, text } from '../../../../data/helpers/guards.ts';
import { isOwnTerminal, type ProcessRow, type Terminal } from '../../../../data/model/index.ts';
import { readOr } from '../../../../data/shapes/shapes.ts';
import { plural, t } from '../../../shared/words/text.ts';
import { shortCommand } from './command.ts';

export type { ProcessRow } from '../../../../data/model/index.ts';

/** A finite number of at least 0, else 0. */
function figure(value: unknown): number {
    return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : 0;
}

/** One row of a kept payload, or null when it has no numeric pid or no text for a command. */
function readRow(raw: unknown): ProcessRow | null {
    if (!isMap(raw)) return null;
    if (typeof raw.pid !== 'number' || !Number.isFinite(raw.pid)) return null;
    if (typeof raw.command !== 'string') return null;
    const row: ProcessRow = {
        pid: raw.pid,
        ppid: figure(raw.ppid),
        user: text(raw.user),
        started: text(raw.started),
        cpu: figure(raw.cpu),
        memory: figure(raw.memory),
        command: raw.command,
        program: text(raw.program),
        ended: raw.ended === true,
        folder: text(raw.folder),
        shell: raw.shell === true
    };
    if (typeof raw.parent === 'string' && raw.parent !== '') row.parent = raw.parent;
    if (typeof raw.terminal === 'string' && raw.terminal !== '') row.terminal = raw.terminal;
    return row;
}

/** The rows of a payload's list that read, in their order; none for anything but a list. */
export function readRows(raw: unknown): ProcessRow[] {
    return Array.isArray(raw) ? raw.flatMap((one) => readRow(one) ?? []) : [];
}

/**
 * The words a row draws for its command: the command that runs (command.ts), or for a process that
 * has ended the sentence that says whose collection of its result it waits for.
 */
export function commandWords(row: ProcessRow): string {
    if (!row.ended) return shortCommand(row.command, row.program);
    return row.parent === undefined
        ? t('processes.ended_alone')
        : t('processes.ended', row.parent, row.ppid);
}

/** One Oculus terminal with the processes under it. */
export type ProcessGroup = {
    terminal: string;
    /**
     * The terminal as the Sessions view names it: the title of the session that runs in it, else
     * its title, else its name, else its id.
     */
    name: string;
    /**
     * The program the terminal runs, read from the table's row of its pane process (see the head
     * comment); a row drawn from the terminal's record when the table has none for the pane.
     */
    head: ProcessRow;
    /** Whether `head` is the table's row and not drawn from the terminal's record. */
    listed: boolean;
    /** The processes of the terminal drawn under the head outside the fold, by pid. */
    rows: ProcessRow[];
    /** The shells of the terminal and what they started, by pid (see the head comment). */
    fold: ProcessRow[];
    /**
     * Whether the page may end the terminal: Oculus minted its id, which the row's own `terminal`
     * names, and the record, when the page holds one, does not mark it foreign. A page with no
     * Terminal view open may hold no record, and the terminal is still Oculus's.
     */
    stoppable: boolean;
};

/** The groups in the order the payload first names their terminals, then the matched rows. */
export type Arranged = { groups: ProcessGroup[]; matched: ProcessRow[] };

/** The row a group is drawn with when the table has none for the pane process. */
function drawnHead(terminal: string, record: Terminal | null): ProcessRow {
    return {
        pid: record?.pid ?? 0,
        ppid: 0,
        user: '',
        started: '',
        cpu: 0,
        memory: 0,
        command: record?.command ?? '',
        program: '',
        ended: false,
        folder: '',
        shell: false,
        terminal
    };
}

/**
 * What the arrangement reads of the terminals the page holds: a terminal's record, the label the
 * terminals store calls it by, and the session that runs in it (`terminalSession`'s rule).
 */
export type TerminalNames = {
    terminalById: (id: string) => Terminal | null;
    label: (held: Pick<Terminal, 'name' | 'title'>) => string;
    sessionOf: (id: string) => { title: string } | null;
};

/** A group's name: the title of its session, else the terminal's label, else its id. */
function groupName(terminal: string, record: Terminal | null, names: TerminalNames): string {
    const session = names.sessionOf(terminal)?.title ?? '';
    if (session !== '') return session;
    const label = record === null ? '' : names.label(record);
    return label === '' ? terminal : label;
}

/** A group's rows told apart: the head, the rows under it outside the fold, and the fold. */
type Parts = { head: ProcessRow; rows: ProcessRow[]; fold: ProcessRow[] };

/** The program a group runs: the pane when it is no shell, else its oldest child that is none. */
function headOf(pane: ProcessRow, held: readonly ProcessRow[]): ProcessRow {
    if (!pane.shell) return pane;
    const programs = held
        .filter((row) => row.ppid === pane.pid && row !== pane && !row.shell)
        .sort((a, b) => a.started.localeCompare(b.started) || a.pid - b.pid);
    return programs.at(0) ?? pane;
}

/**
 * Whether a row is folded: a shell other than the head, or a row whose nearest ancestor in the
 * group that is a shell or the head is a shell other than the pane process.
 */
function folded(
    row: ProcessRow,
    parts: { pane: ProcessRow; head: ProcessRow },
    byPid: Map<number, ProcessRow>
): boolean {
    if (row.shell) return true;
    const seen = new Set<number>([row.pid]);
    for (let up = byPid.get(row.ppid); up !== undefined; up = byPid.get(up.ppid)) {
        if (up === parts.head) return false;
        if (up.shell) return up !== parts.pane;
        if (seen.has(up.pid)) return false;
        seen.add(up.pid);
    }
    return false;
}

/** A group's rows under its pane process, told apart into the head, the rows and the fold. */
function split(pane: ProcessRow, held: readonly ProcessRow[]): Parts {
    const head = headOf(pane, held);
    const byPid = new Map(held.map((row) => [row.pid, row]));
    const rows: ProcessRow[] = [];
    const fold: ProcessRow[] = [];
    for (const row of [...held].sort((a, b) => a.pid - b.pid)) {
        if (row === head) continue;
        if (folded(row, { pane, head }, byPid)) fold.push(row);
        else rows.push(row);
    }
    return { head, rows, fold };
}

/** Arrange the rows of a payload over the terminals the page holds. */
export function arrange(rows: readonly ProcessRow[], names: TerminalNames): Arranged {
    const owned = new Map<string, ProcessRow[]>();
    const matched: ProcessRow[] = [];
    for (const row of rows) {
        if (row.terminal === undefined) {
            matched.push(row);
            continue;
        }
        const held = owned.get(row.terminal);
        if (held === undefined) owned.set(row.terminal, [row]);
        else held.push(row);
    }
    const groups: ProcessGroup[] = [];
    for (const [terminal, held] of owned) {
        const record = names.terminalById(terminal);
        const pane = record === null ? undefined : held.find((row) => row.pid === record.pid);
        const parts: Parts =
            pane === undefined
                ? {
                      head: drawnHead(terminal, record),
                      rows: [...held].sort((a, b) => a.pid - b.pid),
                      fold: []
                  }
                : split(pane, held);
        groups.push({
            terminal,
            name: groupName(terminal, record, names),
            ...parts,
            listed: pane !== undefined,
            stoppable: isOwnTerminal(terminal) && record?.foreign !== true
        });
    }
    return { groups, matched };
}

/** The head line: the projects in flight and the agents running, each in the form of its count. */
export function headLine(projects: number, agents: number): string {
    return t(
        'processes.head',
        plural('processes.head_projects', projects, projects),
        plural('processes.head_agents', agents, agents)
    );
}

/** The columns a head press sorts by, the keys of a row. */
const SORT_KEYS = ['pid', 'ppid', 'user', 'started', 'cpu', 'memory', 'command', 'folder'] as const;

/** Which column the rows are sorted by, and which way. */
export type ProcessesSort = { key: (typeof SORT_KEYS)[number]; direction: 'asc' | 'desc' };

/**
 * What one Processes pane holds: the sort of each table, by the name of its terminal's group and
 * by `OTHER_GROUP` for the table of the processes matched by name, and the names of the groups
 * whose fold of shells is open, every fold being closed until its group is named here.
 */
type ProcessesViewState = { sorts: Record<string, ProcessesSort>; shells: string[] };

/**
 * The key the table of the processes matched by name keeps its sort and its fold under. Every
 * terminal's group has a key that starts with `terminal:` (`groupKey`), so none is this one.
 */
export const OTHER_GROUP = 'other';

/** The key a terminal's group keeps its sort and its fold under. */
export function groupKey(group: Pick<ProcessGroup, 'name'>): string {
    return `terminal:${group.name}`;
}

/** The sort of the table under `key`, the default sort for a table not sorted yet. */
export function sortOf(state: ProcessesViewState, key: string): ProcessesSort {
    return state.sorts[key] ?? defaultSort();
}

/** How many processes a group holds: its program, the rows under it and its fold. */
export function groupSize(group: ProcessGroup): number {
    return (group.head.pid > 0 ? 1 : 0) + group.rows.length + group.fold.length;
}

/** The sort a pane starts with, the busiest process first; a new object for each pane. */
function defaultSort(): ProcessesSort {
    return { key: 'cpu', direction: 'desc' };
}

const sortShape = z.object({ key: z.enum(SORT_KEYS), direction: z.enum(['asc', 'desc']) });

const shellsShape = z.array(z.string());

/**
 * The state a pane holds, each part read on its own: a table's sort that does not read is left
 * out, so the table sorts by the default, and a list of open folds that does not read is none.
 */
export function parseProcessesState(raw: unknown): ProcessesViewState {
    const held = isMap(raw) ? raw : {};
    const sorts: Record<string, ProcessesSort> = {};
    for (const [key, value] of Object.entries(isMap(held.sorts) ? held.sorts : {})) {
        const read = sortShape.safeParse(value);
        if (read.success) sorts[key] = read.data;
    }
    return { sorts, shells: readOr(shellsShape, held.shells, []) };
}

/** The names of the groups whose fold is open after a press on the fold of `name`. */
export function toggledShells(open: readonly string[], name: string): string[] {
    return open.includes(name) ? open.filter((one) => one !== name) : [...open, name];
}

/**
 * The open folds a read of `groups` leaves: the names of `open` some group of the read is called,
 * so a fold whose group is gone is not kept. Two groups of one name share a fold, and a group whose
 * name changes starts closed.
 */
export function keptShells(open: readonly string[], groups: readonly ProcessGroup[]): string[] {
    const names = new Set(groups.map((group) => group.name));
    return open.filter((name) => names.has(name));
}

/** The sort after a press on a column head: a new column sorts up, the column in force turns. */
export function pressed(sort: ProcessesSort, key: ProcessesSort['key']): ProcessesSort {
    if (sort.key !== key) return { key, direction: 'asc' };
    return { key, direction: sort.direction === 'asc' ? 'desc' : 'asc' };
}
