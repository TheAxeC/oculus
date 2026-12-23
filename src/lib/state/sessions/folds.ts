// Layer 2, client state. The folds the session views draw from: the session rows of the tree the
// selectors group, the tree cut to the rows a list keeps, how many rows a workspace or a list
// holds, where a terminal may start, a session's agents newest first, the list's filter, search and
// order, its Last active choice, what its filter asks the server to read of the sessions the page
// has not loaded and whether its Show older row is drawn, the sessions an update task started,
// which the list draws in a group of their own, the rows of the Timeline section, and the rows of
// the Terminal view's list. The relative time a row says it last moved is data/helpers/dates.ts's
// ago, handed on from here to the views. Pure over the payloads they are handed, so every one is
// checked without a browser.

import { z } from 'zod';
import { readAs } from '../../data/shapes/shapes.ts';
import type {
    Area,
    GroupedSession,
    HubTask,
    ListedSession,
    OlderAsk,
    SessionAgent,
    SessionTurn,
    SizedAgent,
    Terminal,
    UpdateTask,
    Workspace
} from '../../data/model/index.ts';
import { TASKS_FOLDER, taskFile, terminalSession } from '../../data/model/index.ts';
import { HUB_FILE } from '../../data/helpers/hub-names.ts';
import { isTaskName } from '../../data/helpers/run/tasks.ts';
import { localDay } from '../shared/words/format.ts';
import { waitsOnReader } from './hooks.ts';
import { terminalKindWord, terminalTabTitle } from './terminal/terminal-lists.ts';

export { ago } from '../../data/helpers/dates.ts';
export type { OlderAsk };

/** Every session row of the tree, workspace by workspace and area by area. */
export function sessionRows(tree: Workspace[]): GroupedSession[] {
    return tree.flatMap((workspace) => workspace.areas.flatMap((area) => area.sessions));
}

/** The tree cut to the rows `keep` holds, an area or a workspace left with none dropped. */
export function pruneTree(tree: Workspace[], keep: (row: GroupedSession) => boolean): Workspace[] {
    const found: Workspace[] = [];
    for (const workspace of tree) {
        const areas: Area[] = [];
        for (const area of workspace.areas) {
            const sessions = area.sessions.filter(keep);
            if (sessions.length > 0) areas.push({ ...area, sessions });
        }
        if (areas.length > 0) found.push({ ...workspace, areas });
    }
    return found;
}

/** How many session rows one workspace's areas hold. */
export function sessionCount(workspace: Workspace): number {
    return workspace.areas.reduce((total, area) => total + area.sessions.length, 0);
}

/** How many of the rows are live. */
export function liveCount(rows: readonly { live: boolean }[]): number {
    return rows.filter((row) => row.live).length;
}

/** How many of the rows `hidden` says are hidden, and how many ended rows it leaves shown. */
export function hiddenCounts(
    rows: GroupedSession[],
    hidden: (row: GroupedSession) => boolean
): { dismissed: number; ended: number } {
    return {
        dismissed: rows.filter((row) => hidden(row)).length,
        ended: rows.filter((row) => !row.live && !hidden(row)).length
    };
}

/** Where a terminal may start: the hub and every workspace the tree names, once each, by name. */
export function terminalPlaces(hub: string, tree: Workspace[]): string[] {
    return [...new Set([hub, ...tree.map((one) => one.key)])].filter((key) => key !== '').sort();
}

/**
 * A session's subagents newest first by the moment each started, sorted by the stamps rather than
 * kept in the server's list order; an agent with no stamp goes last.
 */
export function newestFirst(agents: readonly SessionAgent[]): SessionAgent[] {
    return [...agents].sort((a, b) => (b.started ?? '').localeCompare(a.started ?? ''));
}

/** Whether any agent is still running, which is what keeps a running count moving. */
export function anyRunning(agents: readonly SessionAgent[]): boolean {
    return agents.some((agent) => agent.status === 'running');
}

/** The states the list's filter offers, in the order its menu lists them. */
export const LIST_STATES = ['input', 'working', 'idle', 'ended', 'archived'] as const;

/** One state of the list's filter. */
export type ListStateKey = (typeof LIST_STATES)[number];

/** The agents the list's filter offers. */
export const LIST_AGENTS = ['claude', 'codex'] as const;

/**
 * The Last active choices the list's filter offers, in the order its menu lists them: any time,
 * since the local midnight, the last 7 days, the last 30 days, and more than 30 days ago.
 */
export const LIST_ACTIVE = ['any', 'today', 'week', 'month', 'older'] as const;

/** One Last active choice of the list's filter. */
export type ListActiveKey = (typeof LIST_ACTIVE)[number];

/**
 * What one list keeps in its instance state: the states and agents its filter keeps (none kept
 * means every one), its one Last active choice, and the search text.
 */
export type ListFilter = {
    states: ListStateKey[];
    agents: string[];
    query: string;
    active: ListActiveKey;
};

/** The filter a list starts with: everything but what was archived, of any time, and no search. */
export const LIST_FILTER: ListFilter = { states: [], agents: [], query: '', active: 'any' };

/** The entries of `known` that a held list names, in the order of `known`; none for a non-list. */
function namedIn<T>(known: readonly T[]) {
    return z
        .array(z.unknown())
        .catch([])
        .transform((held) => known.filter((one) => held.includes(one)));
}

/** The filter an instance state names, each field as typed or unset. */
const listFilterShape = z.object({
    states: namedIn(LIST_STATES),
    agents: namedIn(LIST_AGENTS),
    query: z.string().catch(''),
    active: z.enum(LIST_ACTIVE).catch('any')
}) satisfies z.ZodType<ListFilter>;

/** The list's filter out of its instance state, anything malformed read as unset. */
export function listFilterOf(state: unknown): ListFilter {
    return readAs(listFilterShape, state) ?? LIST_FILTER;
}

/**
 * Whether a session is waiting on the reader: it is live and its latest hook is a permission
 * prompt (`waitsOnReader`). A session whose latest hook is the notification that it finished its
 * turn and sits at its prompt (`idle_prompt`) waits on nobody, so Focus, the Sessions badge and the
 * Session list leave it out alike.
 */
export function needsInput(row: GroupedSession): boolean {
    return row.live && waitsOnReader(row.hook);
}

/**
 * The one state a row shows at its left and the filter reads: archived when the reader archived
 * it, needs input when its latest hook is a permission prompt, ended when its process is gone, and
 * otherwise what the registry says (working or idle).
 */
export function rowState(row: GroupedSession, archived: boolean): ListStateKey {
    if (archived) return 'archived';
    if (needsInput(row)) return 'input';
    if (!row.live) return 'ended';
    return row.state === 'working' || row.liveStatus === 'busy' ? 'working' : 'idle';
}

/** Whether a row holds the search text in its title, prompts, workspace or branch. */
export function matchesSearch(row: GroupedSession, query: string): boolean {
    const wanted = query.trim().toLowerCase();
    if (wanted === '') return true;
    const prompts = row.turns.flatMap((one) => (one.prompt === null ? [] : [one.prompt]));
    const haystack = [row.title, row.lastPrompt, ...prompts, row.workspace, row.branch ?? ''];
    return haystack.some((one) => one.toLowerCase().includes(wanted));
}

/**
 * Whether the filter keeps a row at `now`. No state picked keeps every state but archived; archived
 * rows are kept only when Archived is picked, which is where the reader finds them again. The Last
 * active choice keeps the rows `keptByActive` keeps.
 */
export function keptByFilter(
    row: GroupedSession,
    archived: boolean,
    filter: ListFilter,
    now: number
): boolean {
    const state = rowState(row, archived);
    const states =
        filter.states.length === 0
            ? LIST_STATES.filter((one) => one !== 'archived')
            : filter.states;
    if (!states.includes(state)) return false;
    if (filter.agents.length > 0 && !filter.agents.includes(row.tool)) return false;
    if (!keptByActive(row, filter.active, now)) return false;
    return matchesSearch(row, filter.query);
}

/** A day, and thirty of them, in milliseconds. */
const DAY = 24 * 3600 * 1000;
const MONTH = 30 * DAY;

/**
 * The earliest moment a Last active choice keeps, by `now`: the local midnight for Today, 7 or 30
 * days before now for the two spans, and none for Any time and Older.
 */
function activeSince(active: ListActiveKey, now: number): number | null {
    if (active === 'today') return new Date(now).setHours(0, 0, 0, 0);
    if (active === 'week') return now - 7 * DAY;
    if (active === 'month') return now - MONTH;
    return null;
}

/**
 * Whether a Last active choice keeps a row, by when the row was last active: its last record, the
 * last write of its transcript, else its start. Any time keeps every row; a span keeps a row last
 * active inside it; Older keeps a row last active more than 30 days before `now`. A row with no
 * time at all is kept by Any time alone.
 */
function keptByActive(
    row: Pick<GroupedSession, 'lastActivity' | 'started'>,
    active: ListActiveKey,
    now: number
): boolean {
    if (active === 'any') return true;
    const stamp = row.lastActivity ?? row.started;
    if (stamp === null) return false;
    const at = Date.parse(stamp);
    if (active === 'older') return at < now - MONTH;
    return at >= (activeSince(active, now) ?? at);
}

/**
 * What a filter asks the server to read of the sessions the page has not loaded, in one request,
 * by `older`, the last write of the newest file the payload leaves unread whose session is not
 * archived (null when none is left), and `archivedRead`, whether the payload holds every archived
 * session: a span reaching past what is loaded asks for every file back to its start, the Older
 * choice for every file, and the Archived state for every archived session while they are not all
 * read. Null when it needs nothing, as under Any time with no Archived state, where the Show older
 * row loads the rest.
 */
export function olderAsk(
    filter: ListFilter,
    older: number | null,
    archivedRead: boolean,
    now: number
): OlderAsk | null {
    const archived = filter.states.includes('archived') && !archivedRead;
    const since = filter.active === 'older' ? 0 : activeSince(filter.active, now);
    const reaches = since !== null && older !== null && older >= since;
    if (!archived && !reaches) return null;
    return { ...(reaches ? { since } : {}), ...(archived ? { archived: true } : {}) };
}

/**
 * Whether the Show older row is drawn, which reads the next batch of older sessions: only while
 * older sessions wait, the filter asks for nothing itself (`olderAsk`), its Last active choice is
 * Any time, since a span is read whole by its own request, and the filter would show what the row
 * loads, which a filter of the Archived state alone does not once every archived session is read.
 */
export function olderShown(
    filter: ListFilter,
    older: number | null,
    archivedRead: boolean,
    now: number
): boolean {
    if (older === null || filter.active !== 'any') return false;
    if (olderAsk(filter, older, archivedRead, now) !== null) return false;
    const onlyArchived =
        filter.states.length > 0 && filter.states.every((one) => one === 'archived');
    return !onlyArchived;
}

/**
 * The rows listed under one workspace as the list draws them, pinned rows first, then by start,
 * newest first.
 */
export type ListGroup = { key: string; name: string; rows: GroupedSession[] };

/** A folder of the open workspace: the path it is written as and its path with links followed. */
type ListedFolder = { dir: string; real?: string };

/** The place of a group among the workspace's folders, or the number of folders for none. */
function folderPlace(key: string, folders: readonly ListedFolder[]): number {
    const at = folders.findIndex((one) => key !== '' && (one.dir === key || one.real === key));
    return at === -1 ? folders.length : at;
}

/** Two texts in code-point order, so the order is the same on every machine. */
function byText(one: string, other: string): number {
    return one < other ? -1 : one > other ? 1 : 0;
}

/**
 * The groups in the order of the open workspace's `folders:` list: a group whose key is a listed
 * folder's written path or its path with links followed takes that folder's place, and every other
 * group follows, by its name, then by its key, the group of no workspace (`''`) last. A group's
 * activity never moves it.
 */
export function orderedGroups<T extends { key: string; name: string }>(
    groups: readonly T[],
    folders: readonly ListedFolder[]
): T[] {
    const rank = (one: T): number =>
        one.key === '' ? folders.length + 1 : folderPlace(one.key, folders);
    return [...groups].sort(
        (a, b) => rank(a) - rank(b) || byText(a.name, b.name) || byText(a.key, b.key)
    );
}

/**
 * Two rows by when they started, newest first: a row with no start stamp yet counts as the newest,
 * so it keeps its place when its first stamp is read.
 */
function newestStart(one: GroupedSession, other: GroupedSession): number {
    if (one.started === other.started) return 0;
    if (one.started === null) return -1;
    if (other.started === null) return 1;
    return byText(other.started, one.started);
}

/**
 * The name of the group a session is listed under: the tree's name for that workspace, and for a
 * workspace the tree holds no session in now, the last part of its path, as the server names one.
 */
function groupName(key: string, tree: readonly Workspace[]): string {
    return (
        tree.find((one) => one.key === key)?.name ?? (key.slice(key.lastIndexOf('/') + 1) || key)
    );
}

/**
 * The rows `keep` holds, each under the workspace it is listed under (`listedUnder`, the checkout
 * its first working folder is in), the groups in the workspace's folder order (`orderedGroups`)
 * and each group's rows pinned to the top first, then by start, newest first, two of one start by
 * id; a group left with no row is dropped. Neither a row's activity nor its waiting for input moves
 * it, so a row moves only when a session starts, is pinned or unpinned, or the workspace's folders
 * change. The Sessions list and the Session view's picker both list their sessions through it.
 */
export function listedGroups(
    tree: Workspace[],
    keep: (row: GroupedSession) => boolean,
    top: (row: GroupedSession) => boolean,
    folders: readonly ListedFolder[]
): ListGroup[] {
    const byKey = new Map<string, GroupedSession[]>();
    for (const row of sessionRows(tree).filter(keep)) {
        byKey.set(row.listedUnder, [...(byKey.get(row.listedUnder) ?? []), row]);
    }
    const rank = (row: GroupedSession): number => (top(row) ? 0 : 1);
    const groups = [...byKey].map(([key, rows]) => ({
        key,
        name: groupName(key, tree),
        rows: rows.sort((a, b) => rank(a) - rank(b) || newestStart(a, b) || byText(a.id, b.id))
    }));
    return orderedGroups(groups, folders);
}

/**
 * The update task a session runs: the task its first prompt names when that prompt is the very
 * sentence the server starts an update task's session with, `taskSentence` filled with the task's
 * file (`taskFile`, the catalog's `server.task.update_task` the server fills the same way); else
 * null, a prompt that names a task's file in other words included.
 */
export function updateTaskOf(
    row: Pick<GroupedSession, 'firstPrompt'>,
    taskSentence: (file: string) => string
): UpdateTask | null {
    const prompt = row.firstPrompt?.trim() ?? '';
    const folder = `${TASKS_FOLDER}/`;
    const from = prompt.indexOf(folder);
    if (from < 0) return null;
    const until = prompt.indexOf('.md', from);
    if (until < 0) return null;
    const task = prompt.slice(from + folder.length, until);
    if (!isTaskName(task)) return null;
    return prompt === taskSentence(taskFile(task)).trim() ? task : null;
}

/**
 * The key of the hub an update task's session ran in: the hub of the `offered` row of `task`
 * whose settings file lies in the folder the session works in or is listed under; '' for none,
 * which the tray's label of a task names by the task's own word.
 */
export function taskHubOf(
    row: Pick<GroupedSession, 'cwd' | 'listedUnder'>,
    task: UpdateTask,
    offered: readonly HubTask[]
): string {
    const dirs = [row.cwd ?? '', row.listedUnder].filter((dir) => dir !== '');
    const found = offered.find(
        (one) => one.task === task && dirs.some((dir) => one.file === `${dir}/${HUB_FILE}`)
    );
    return found?.hub ?? '';
}

/** The list's groups with the update tasks' sessions taken out into rows of their own. */
type TaskSplit = { groups: ListGroup[]; tasks: GroupedSession[] };

/**
 * The rows of `groups` that `taskOf` says run an update task, taken out of their workspaces'
 * groups, pinned rows first, then by start, newest first, two of one start by id; a group left
 * with no row is dropped, and the others keep their order and their rows'.
 */
export function splitTasks(
    groups: readonly ListGroup[],
    taskOf: (row: GroupedSession) => UpdateTask | null,
    top: (row: GroupedSession) => boolean
): TaskSplit {
    const tasks: GroupedSession[] = [];
    const kept: ListGroup[] = [];
    for (const group of groups) {
        const rows = group.rows.filter((row) => {
            if (taskOf(row) === null) return true;
            tasks.push(row);
            return false;
        });
        if (rows.length > 0) kept.push({ ...group, rows });
    }
    const rank = (row: GroupedSession): number => (top(row) ? 0 : 1);
    tasks.sort((a, b) => rank(a) - rank(b) || newestStart(a, b) || byText(a.id, b.id));
    return { groups: kept, tasks };
}

/** The Sessions list's groups: `listedGroups` over the rows the filter keeps at `now`. */
export function listGroups(
    tree: Workspace[],
    filter: ListFilter,
    archived: (row: GroupedSession) => boolean,
    top: (row: GroupedSession) => boolean,
    folders: readonly ListedFolder[],
    now: number
): ListGroup[] {
    const keep = (row: GroupedSession): boolean => keptByFilter(row, archived(row), filter, now);
    return listedGroups(tree, keep, top, folders);
}

/**
 * One row of the Timeline section: a turn, the first line of its prompt (empty for the turn before
 * the first prompt), and whether a date line stands above it.
 */
export type TimelineRow = { turn: SessionTurn; line: string; dated: boolean };

/**
 * The rows of a session's turns, oldest first. A date line stands above the first row whose start
 * is known and above every row whose local day differs from the last day drawn; a row with no start
 * draws none and leaves the last day as it was.
 */
export function timelineRows(turns: readonly SessionTurn[]): TimelineRow[] {
    let last = '';
    return turns.map((turn) => {
        const day = localDay(turn.start);
        const dated = day !== '' && day !== last;
        if (day !== '') last = day;
        const line = (turn.prompt ?? '').trimStart().split('\n', 1)[0] ?? '';
        return { turn, line, dated };
    });
}

/** A turn's length in whole minutes, rounded up, so a turn of any length reads at least 1. */
export function turnMinutes(ms: number): number {
    return Math.max(1, Math.ceil((Number.isFinite(ms) ? ms : 0) / 60000));
}

/** The tokens an agent reports spending: a finite count, zero or more. */
const tokensShape = z.number().min(0);

/** The tokens an agent spent where its result reports them, else null. */
export function agentTokens(agent: SizedAgent): number | null {
    return readAs(tokensShape, agent.tokens);
}

/** The list price of an agent's tokens in dollars where it is known, else null. */
export function agentCost(agent: SizedAgent): number | null {
    return readAs(tokensShape, agent.cost);
}

/** Whether the reader pinned a session to the top of its group, from the overrides file. */
export function isTop(row: ListedSession): boolean {
    return row.top === true;
}

/**
 * One row of a Terminal tab's list: a terminal Oculus runs, its kind, the title it is named by
 * after what runs in it, and the description drawn muted after the title. The tab orders its rows
 * itself.
 */
export type TerminalChoice = {
    terminal: string;
    kind: Terminal['kind'];
    /** The one name the row, the bar and the tab's label show. */
    title: string;
    /** What a task or an app terminal's row draws muted after its name; empty for any other. */
    description: string;
    /** What runs in an agent terminal or a shell, for its tooltip and accessible name, else ''. */
    word: string;
    /** The glyph name the reader gave it, or the empty string for its kind's own. */
    icon: string;
    /** The colour name the reader gave it, or the empty string for the default. */
    color: string;
    /** Whether a project command started it. */
    task: boolean;
    /** The exit status of a task terminal whose line ended, else null. */
    exit: number | null;
    /** Whether Oculus knows the terminal's folder, which Split starts the new terminal in. */
    splittable: boolean;
    /**
     * Whether a tab neither ends nor marks it: an agent in a pane Oculus did not start, or the
     * server of a remote folder, which the Usage view ends.
     */
    byHand: boolean;
};

/** The last segment of a folder, or the folder itself when it has none (the root). */
function folderName(path: string): string {
    const last = path
        .split('/')
        .filter((part) => part !== '')
        .pop();
    return last ?? path;
}

/**
 * The terminals a Terminal tab can show, in the order the payload lists them, each with one name
 * and its icon, colour and task result travelling with the row. The name is the title the reader
 * gave it by Rename; else, for an agent terminal (one started as an agent, or a shell an agent runs
 * in now), the title of the session running in it (`terminalSession`), else that session's id,
 * else the terminal's own name, else its id; for a shell, the last segment of its folder. A task
 * terminal and an app terminal are named by `terminalTabTitle`, a task's described by its folder
 * and an app's by the title `appTitle` gives its app, else by the app's view id; every other row
 * has no description. The word for what runs in an agent terminal or a shell (`terminalKindWord`)
 * is the row's `word`, which its tooltip and accessible name carry. A `foreign` terminal, a tmux
 * session named under Oculus's prefix that Oculus did not mint and that runs no agent, is left out,
 * since the tab cannot attach to it; a by-hand terminal is one the tab attaches to.
 */
export function terminalChoices(
    terminals: readonly Pick<
        Terminal,
        | 'id'
        | 'name'
        | 'kind'
        | 'command'
        | 'cwd'
        | 'pid'
        | 'foreign'
        | 'resumes'
        | 'title'
        | 'icon'
        | 'color'
        | 'task'
        | 'exit'
        | 'job'
        | 'app'
        | 'agent'
        | 'byHand'
        | 'remote'
    >[],
    sessions: readonly Pick<GroupedSession, 'id' | 'title' | 'pid' | 'tool' | 'cwd' | 'live'>[],
    appTitle: (app: string) => string
): TerminalChoice[] {
    return terminals
        .filter((one) => one.foreign !== true)
        .map((one) => {
            const row = {
                terminal: one.id,
                kind: one.kind,
                icon: one.icon,
                color: one.color,
                task: one.task,
                exit: one.exit,
                splittable: one.cwd !== '',
                byHand: one.byHand !== undefined || one.remote === true
            };
            // A shell a Claude or Codex was typed into is an agent terminal while the agent runs.
            const agent = one.kind === 'claude' || one.kind === 'codex' || one.agent !== null;
            const task = one.job !== null && !agent;
            const named = (title: string, description = ''): TerminalChoice => ({
                ...row,
                title: one.title === '' ? title : one.title,
                description,
                word: one.kind === 'app' || task ? '' : terminalKindWord(one)
            });
            if (one.kind === 'app') {
                const owner = appTitle(one.app);
                return named(terminalTabTitle(one), owner === '' ? one.app : owner);
            }
            if (task) return named(terminalTabTitle(one), folderName(one.cwd));
            if (!agent) {
                const folder = folderName(one.cwd);
                return named(folder === '' ? terminalKindWord(one) : folder);
            }
            const running = terminalSession(one, terminals, sessions);
            const session = running === null ? '' : running.title || running.id;
            return named(session || one.name || one.id);
        });
}
