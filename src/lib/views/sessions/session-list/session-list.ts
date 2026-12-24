// Layer 3, view support. What the session list and its row partials share, each a function of what
// it is handed and holding no state, so the components hold only what they draw: the menu builders
// of a row, the rows the list's tree walks (`listRows`), when the list draws its empty words
// (`saysEmpty`) and the hover words of a session row (`sessionRowWords`).
//
// A row of the tree has an id of its own, its kind before its key, so a session, a terminal and a
// group with the same key stay apart. The tree has two folds at its top, Sessions and Terminals. A
// group's head is a group row under Sessions, as a change group of the Repositories view is, and
// its rows stand one step further in; a terminal's row stands right under Terminals. A fold is kept
// in the pane's state under its key: `list` for Sessions, `terminals` for Terminals, `tasks:open`
// for the group of the sessions update tasks started, and a workspace's path for its group, the
// workspace with no folder under the empty key. A path is absolute, so it meets none of the three.
// The group of the update tasks starts folded closed, so its key is held while the reader has it
// open (`groupOpen`), and after the first press it keeps the reader's fold as a workspace's group
// does. The Show older row, drawn at the end of the sessions while ones older than those read wait,
// is a row of its own (`OLDER_ROW`) under the head of Sessions and folds nothing.

import type { MenuGroup, MenuItem } from '$lib/ui/menu/menu-items';
import type { KeyRow } from '$lib/ui/tree/tree-keys';
import {
    LIST_ACTIVE,
    LIST_AGENTS,
    LIST_STATES,
    type ListActiveKey,
    type ListFilter,
    type ListStateKey
} from '$lib/state/sessions/folds';
import { inFolder, type GroupedSession, type Workspace } from '$lib/state/client/selectors.svelte';
import type { Terminal } from '$lib/state/sessions/terminals.svelte';
import { modelName } from '$lib/state/shared/words/format';
import { plural, t } from '$lib/state/shared/words/text';

/** The fold headed Sessions: its row of the tree and the key it folds under. */
export const LIST_FOLD = 'list';

/** The fold headed Terminals: its row of the tree and the key it folds under. */
export const TERMINALS_FOLD = 'terminals';

/**
 * The key the group of the update tasks' sessions folds under, held while the group is open since
 * the group starts folded closed.
 */
export const TASKS_FOLD = 'tasks:open';

/**
 * Whether the group that folds under `key` is open, given whether the pane's folds leave the key
 * out (`open`): the group of the update tasks is open while its key is held, every other while
 * its key is not.
 */
export function groupOpen(open: (key: string) => boolean, key: string): boolean {
    return key === TASKS_FOLD ? !open(key) : open(key);
}

/** What starts the tree row of a group that folds. */
const GROUP_ROW = 'group:';

/** The tree row of the group that folds under `key`. */
export function groupRow(key: string): string {
    return `${GROUP_ROW}${key}`;
}

/** The tree row of a session. */
export function sessionRowId(id: string): string {
    return `session:${id}`;
}

/** The tree row of a terminal. */
export function terminalRowId(id: string): string {
    return `terminal:${id}`;
}

/** The key a row of the tree folds under: a group's own, and a fold's own id. */
export function foldOfRow(id: string): string {
    return id.startsWith(GROUP_ROW) ? id.slice(GROUP_ROW.length) : id;
}

/** The tree row of the Show older row, which loads the next batch of older sessions. */
export const OLDER_ROW = 'older';

/**
 * Whether the list draws its empty words in place of its rows: while it reads the sessions
 * (`reading`), and when it holds no row (`empty`) and no older session waits (`older`). A list
 * with no row whose older sessions wait draws its Show older row alone.
 */
export function saysEmpty(reading: boolean, empty: boolean, older: boolean): boolean {
    return reading || (empty && !older);
}

/** One group of rows as the tree walks it: the key it folds under and the ids of its rows. */
type RowGroup = { key: string; rows: string[] };

/**
 * The list's rows as the keyboard reads them, in the order they are drawn: the head of Sessions,
 * each group's row and the rows of a group that is open, the Show older row while older sessions
 * wait (`older`), then the head of Terminals and its rows (`terminals`) while there is a terminal.
 * The rows of a fold or a group that is closed are not drawn, so they are left out here.
 */
export function listRows(
    groups: RowGroup[],
    terminals: string[],
    open: (key: string) => boolean,
    older: boolean
): KeyRow[] {
    const listed = open(LIST_FOLD);
    const rows: KeyRow[] = [{ id: LIST_FOLD, parent: null, open: listed }];
    for (const group of listed ? groups : []) {
        const id = groupRow(group.key);
        const unfolded = groupOpen(open, group.key);
        rows.push({ id, parent: LIST_FOLD, open: unfolded });
        if (unfolded) rows.push(...group.rows.map((row) => ({ id: row, parent: id })));
    }
    if (listed && older) rows.push({ id: OLDER_ROW, parent: LIST_FOLD });
    if (terminals.length === 0) return rows;
    const shown = open(TERMINALS_FOLD);
    rows.push({ id: TERMINALS_FOLD, parent: null, open: shown });
    if (shown) rows.push(...terminals.map((id) => ({ id, parent: TERMINALS_FOLD })));
    return rows;
}

/**
 * The hover words of a session row: what the session is waiting for when it needs input, then its
 * agent, the account it ran under where one is known, its model where it has one, the files it
 * changed and its prompts.
 */
export function sessionRowWords(row: GroupedSession, state: ListStateKey): string {
    const facts = [
        row.tool === 'codex' ? t('sessions.kind_codex') : t('sessions.kind_claude'),
        ...(row.account === null ? [] : [row.account]),
        ...(row.model === null ? [] : [modelName(row.model)]),
        plural('sessions.files', row.files.length, String(row.files.length)),
        plural('sessions.prompts', row.prompts, String(row.prompts))
    ].join(` ${t('sessions.meta_sep')} `);
    if (state !== 'input') return facts;
    return `${row.hook?.message ?? t('sessions.state_input')}\n${facts}`;
}

export type SessionRow = { id: string; live: boolean; remote: boolean };

/** What the row menu knows of the row beyond the row itself: its two marks. */
export type RowMarks = { top: boolean; archived: boolean };

/**
 * The actions in a session row's menu: pin to the top of its group, rename, fork, export, the
 * pinned pane and the transcript every row has, archive for a session that has ended, and resume
 * for that one and for one that Remote Control runs with no terminal. A running session is never
 * archived, since the server shows it whatever the overrides file says. There is no delete: the
 * transcript is the agent's own file, to which Oculus adds the name a rename gives and nothing
 * else. Resume in a terminal always says the same words and resumes on its pick, a session of
 * Remote Control after a question.
 */
export function sessionRowItems(row: SessionRow, marks: RowMarks): MenuItem[] {
    const items: MenuItem[] = [
        {
            id: 'top',
            label: marks.top ? t('sessions.unpin_top') : t('sessions.pin_top'),
            glyph: 'pin'
        },
        { id: 'rename', label: t('sessions.rename'), glyph: 'edit' },
        { id: 'fork', label: t('sessions.fork'), title: t('sessions.fork_tip'), glyph: 'branch' },
        {
            id: 'export',
            label: t('sessions.export'),
            title: t('sessions.export_tip'),
            glyph: 'page'
        },
        {
            id: 'pinned',
            label: t('sessions.open_pinned'),
            title: t('sessions.open_pinned_tip')
        },
        {
            id: 'transcript',
            label: t('sessions.transcript_open'),
            glyph: t('sessions.transcript_glyph')
        }
    ];
    if (!row.live) {
        items.push({
            id: 'archive',
            label: marks.archived ? t('sessions.unarchive') : t('sessions.archive'),
            glyph: marks.archived ? t('sessions.restore_glyph') : 'archived'
        });
    }
    if (!row.live || row.remote) {
        items.push({
            id: 'resume',
            label: t('sessions.resume'),
            glyph: t('sessions.resume_glyph')
        });
    }
    return items;
}

/** The action in a terminal row's menu. */
export function terminalRowItems(): MenuItem[] {
    return [
        {
            id: 'pinned',
            label: t('sessions.open_pinned'),
            title: t('sessions.open_pinned_tip')
        }
    ];
}

/** The words of one state of the filter. */
export function stateLabel(state: ListStateKey): string {
    if (state === 'input') return t('sessions.state_input');
    if (state === 'working') return t('sessions.state_working');
    if (state === 'idle') return t('sessions.state_idle');
    if (state === 'ended') return t('sessions.state_ended');
    return t('sessions.state_archived');
}

/** The words of one agent of the filter. */
function agentLabel(agent: string): string {
    return agent === 'codex' ? t('sessions.kind_codex') : t('sessions.kind_claude');
}

/** The words of one Last active choice of the filter. */
function activeLabel(active: ListActiveKey): string {
    if (active === 'today') return t('sessions.active_today');
    if (active === 'week') return t('sessions.active_week');
    if (active === 'month') return t('sessions.active_month');
    if (active === 'older') return t('sessions.active_older');
    return t('sessions.active_any');
}

/**
 * The filter menu's three headed groups, State, Agent and Last active, each choice checked while
 * the filter keeps it; Last active holds one choice at a time.
 */
export function filterGroups(filter: ListFilter): MenuGroup[] {
    return [
        {
            id: 'state',
            heading: t('sessions.filter_state'),
            items: LIST_STATES.map((state) => ({
                id: state,
                label: stateLabel(state),
                active: filter.states.includes(state)
            }))
        },
        {
            id: 'agent',
            heading: t('sessions.filter_agent'),
            items: LIST_AGENTS.map((agent) => ({
                id: agent,
                label: agentLabel(agent),
                active: filter.agents.includes(agent)
            }))
        },
        {
            id: 'active',
            heading: t('sessions.filter_active'),
            items: LIST_ACTIVE.map((active) => ({
                id: active,
                label: activeLabel(active),
                active: filter.active === active
            }))
        }
    ];
}

/**
 * The workspaces with only the sessions that work in a folder or are filed into it by their area,
 * the rule `sessionsForProject` lists a project's sessions by, an archived session included so the
 * list's own filter still reaches it. A workspace or area left with none is dropped. A null folder
 * is a folder no served root holds and keeps nothing.
 */
export function sessionsInFolder(tree: Workspace[], dir: string | null): Workspace[] {
    if (dir === null) return [];
    const kept: Workspace[] = [];
    for (const workspace of tree) {
        const areas = workspace.areas
            .map((area) => ({
                ...area,
                sessions: area.sessions.filter(
                    (row) => inFolder(row.area, dir) || inFolder(row.cwd, dir)
                )
            }))
            .filter((area) => area.sessions.length > 0);
        if (areas.length > 0) kept.push({ ...workspace, areas });
    }
    return kept;
}

/** The terminals running in a folder; none for a folder no served root holds. */
export function terminalsInFolder(entries: Terminal[], dir: string | null): Terminal[] {
    return dir === null ? [] : entries.filter((entry) => inFolder(entry.cwd, dir));
}

/**
 * The terminals the Terminals fold draws: every one but a task's, which its tab of the Terminal
 * panel shows, so a fold holding only tasks is not drawn and its head count counts none.
 */
export function terminalRows(entries: Terminal[]): Terminal[] {
    return entries.filter((entry) => !entry.task);
}
