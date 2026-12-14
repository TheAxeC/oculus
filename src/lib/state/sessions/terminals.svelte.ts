// Layer 2, client state. The page's end of the PTY: the terminals the sessions payload
// carries, the actions of /api/terminal, and the two messages a page writes on a `pty:` channel.
//
// The `pty:` channel of a terminal, its two messages and the panes reading its output are
// state/sessions/terminal/pty/pty-wire.ts's; this store builds one wire over its socket and hands
// its calls on.
//
// A Terminal tab is a terminal panel of its own, and this store keeps which tab owns which terminal
// over every page's Terminal tabs (the rules over one tab's state are state/sessions/terminal/
// terminal-tabs.ts): `showTerminal` shows a terminal in the tab that owns it, switching to its
// page, or hands a terminal no tab owns to the Terminal tab of the page on screen, or a new one;
// `moveTerminal` moves one from its tab to another; `attachable` lists the running terminals no tab
// owns, and `attachTerminal` joins one of them to the end of a Terminal tab and shows it there (the
// tab's Attach to Session); `startInTab` starts a terminal of a kind at once in the tab's folder,
// or in a folder given, and shows it, `newTerminalIn` and `startOnPage` do the same in a Terminal
// tab of one pane and of one page, and `splitTerminal` starts one of the split terminal's kind and
// folder right of it in the tab's row, refusing one whose folder tmux did not report (`splitShown`
// splits the one a tab shows, when it can); `composeIn` puts the composer of a start with a prompt
// in the tab of the page that holds a typed prompt, else in the page's Terminal tab, in the tab's
// folder; `composeAt` puts it in the page's Terminal tab for a folder and an agent a worktree
// names, or for a hub task, whose seed it asks the server for
// (state/sessions/terminal/composer/opening.svelte.ts holds the three composers and the held
// seeds); `approveSeed` posts the approval a task's seed asked for, and `startingIn` says that a
// tab's start is in flight. A refused start is said on the tab (`refusal`) and changes nothing.
// The store keeps what each start answered until the payload lists it, so a terminal started a
// moment ago can be split. A terminal that ends leaves the `sessions` payload's list, and the store
// takes it out of every tab that owned it, closes a tab left owning none, on any page, unless the
// reader is composing or reading its session in it or the tab is pinned, and clears a selection
// that was that terminal.
// A closed Terminal tab, pane or page, and a page reset that removes a tab, end the running
// terminals oculus started that the tab lists (the registration the ui store holds), and a start
// answered after its tab closed is ended; a tab that is moved, split or reloaded ends none. The
// workbench is handed in by state/client/context.ts, since a hidden page mounts no view that could
// notice. Which session runs in which terminal is state/sessions/terminal/session/'s.
//
// Every action is a write in the auth sense, since it runs a process on the machine: the
// POST carries the token state/client/writes.svelte.ts holds, and the socket carries it in its
// subscribe message, which is what lets that socket send input at all.

import type { LastRun, UpdateTask } from '../../data/model/index.ts';
import type { EntitiesStore, SocketStore, WritesStore } from '../shared/stores/shapes.ts';
import { createHeading } from './terminal/session/heading.svelte.ts';
import { t } from '../shared/words/text.ts';
import type {
    ComposeStart,
    TaskRef,
    Terminal,
    StartKind,
    TerminalKind,
    TerminalResume
} from '../../data/model/index.ts';
import { isOwnTerminal } from '../../data/model/index.ts';
import { tabMarkOf } from './terminal/terminal-marks.ts';
import {
    latexCalls,
    type LatexBuildAsk,
    type LatexCalls,
    type LatexStep
} from './terminal/latex-target.ts';
import {
    TERMINAL_VIEW,
    emptyTab,
    isTerminalId,
    liveTab,
    ownerOf,
    readTab,
    splitRight,
    tabFolder,
    withTerminal,
    type TerminalTabState
} from './terminal/terminal-tabs.ts';
import {
    createComposerOpening,
    type ComposeAt,
    type HeldTask
} from './terminal/composer/opening.svelte.ts';
import {
    closeEnded,
    endedTerminals,
    moveInto,
    pageTabOf,
    showIn,
    terminalLabel,
    terminalTabTitle,
    unownedTerminals
} from './terminal/terminal-lists.ts';
import { createSessionOpening, type SessionOpening } from './terminal/session/open-session.ts';
import { locatePaths, type Located } from './source/locate.ts';
import type { TerminalTab, TerminalTabs } from './terminal/session/workbench-shape.ts';
import { createPtyOrder, type PtySize } from './terminal/pty/pty-subscribe.ts';
import { createPtyWire, type PtyListener } from './terminal/pty/pty-wire.ts';
import { terminalsReader } from './terminal/terminal-payloads.ts';
import { createViewports, type Viewport } from './terminal/viewport.ts';
import {
    COLS,
    ROWS,
    postTerminal,
    readBusy,
    type BusyTerminal,
    type SeedApproval,
    type TerminalAnswer
} from './terminal/pty/pty-io.ts';

export type { BusyTerminal, SeedApproval };

export { endedTerminals, terminalLabel, unownedTerminals } from './terminal/terminal-lists.ts';
export type { TerminalTab, TerminalTabs } from './terminal/session/workbench-shape.ts';

export { decodeBytes, encodeBytes, titleStripper } from './terminal/pty/pty-bytes.ts';
export { ptyChannel, type PtyListener } from './terminal/pty/pty-wire.ts';
export { RESIZE_WAIT } from './terminal/pty/pty-subscribe.ts';

// The three model types a view needs of a terminal. The boundary table lets `state/` import
// `data/model` and lets a view import `state/`, so they reach a view from here, the way
// state/client/selectors.svelte.ts re-exports the ones the session views read.
export type { TaskRef, Terminal, TerminalKind, TerminalResume } from '../../data/model/index.ts';

// The kinds of terminal a reader starts by name and their words reach a view and the shell from
// here too, for the Terminal tab's menus, the composer and the page's answer to the app menu.
export { profileWords, TERMINAL_PROFILES, type TerminalProfile } from '../../data/model/index.ts';
export { isOwnTerminal } from '../../data/model/index.ts';

// The name of an update task the server's task action accepts, and where the tray reads a task's
// last run. The boundary table lets a shell file import this module and not `data/model`, so the
// types reach the tray from here.
export type { LastRun, UpdateTask };

export type { LatexBuildAsk, LatexStep };

/** The calls the store takes from the modules that word them. */
type WordedCalls = SessionOpening & LatexCalls;

/** The terminals one client owns, and the actions it runs on them. */
export type TerminalsStore = WordedCalls & {
    terminals: () => Terminal[];
    terminalById: (id: string | null) => Terminal | null;
    /** The strip mark of a tab: its shown terminal's icon and colour token, for a Terminal tab. */
    tabMark: (instance: { view: string; state: unknown }) => { glyph?: string; token?: string };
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
        cols?: number,
        rows?: number
    ) => Promise<TerminalAnswer>;
    stopTerminal: (id: string) => Promise<TerminalAnswer>;
    composeTerminal: (
        start: ComposeStart,
        owner: string,
        cols?: number,
        rows?: number
    ) => Promise<TerminalAnswer>;
    steerTerminal: (id: string, text: string) => Promise<TerminalAnswer>;
    interruptTerminal: (id: string) => Promise<TerminalAnswer>;
    forkTerminal: (
        tool: TerminalResume['tool'],
        id: string,
        cols?: number,
        rows?: number
    ) => Promise<TerminalAnswer>;
    resizeTerminal: (id: string, cols: number, rows: number) => Promise<TerminalAnswer>;
    sendInput: (id: string, text: string) => boolean;
    sendResize: (id: string, cols: number, rows: number) => boolean;
    /**
     * Mark the grid of a terminal that holds its size on this page; the grid that held it before
     * is handed the size through its `release`. The call returned drops the mark (pty-wire.ts).
     */
    claimSize: (id: string, size: PtySize, release: (size: PtySize) => void) => () => void;
    /**
     * Read one terminal's output once its window has the size `size()` answers, the scrollback
     * captured at that size with the cursor placed from the pane's top. The resize goes ahead of
     * the channel on a socket that may write; else it is posted (again if `size` changed) and the
     * channel is asked for after its answer or at `RESIZE_WAIT`; when `size()` answers null, the
     * channel is asked for at once with no resize. The call returned stops it, and the last such
     * call of a terminal takes its channel out of the page's subscription. `shown` says whether
     * the grid's tab is the front tab of its pane, which the heading's count reads.
     */
    subscribePty: (
        id: string,
        size: () => PtySize | null,
        onBytes: PtyListener,
        shown: () => boolean
    ) => () => void;
    /** Whether a call of `subscribePty` for the terminal is still reading its output. */
    subscribed: (id: string) => boolean;
    /** The Claude sessions the browser tab's heading counts (session/heading.svelte.ts). */
    waitingCount: () => number;
    /** Where each path a reader typed is, a relative one read from the home folder. */
    locate: (paths: readonly string[]) => Promise<Located[] | null>;
    /**
     * Show a terminal: in the tab that owns it, on its page, else in the Terminal tab of the page
     * on screen or a new one, which takes it. The label names a tab that takes it until the
     * terminal's own name arrives. The terminal's grid takes the keyboard unless `preserveFocus`,
     * which is the default: a terminal shown from a list is shown where the reader already is.
     */
    showTerminal: (id: string, label?: string, preserveFocus?: boolean) => void;
    /** The terminal whose grid is asked to take the keyboard, or null. */
    focusAsked: () => string | null;
    /** A grid took the keyboard it was asked for. */
    focusTaken: (id: string) => void;
    /** Take a terminal out of the Terminal tabs that show it, without ending it. */
    hideTerminal: (id: string) => void;
    /** Show and select a terminal a project command just started, before the list names it. */
    adopt: (made: Terminal) => void;
    /**
     * Move a terminal to a Terminal tab at an index of its order; a tab left owning none closes
     * unless the reader is composing in it or it is pinned.
     */
    moveTerminal: (id: string, toTab: string, toPage: string, index: number) => void;
    /**
     * Move a terminal into a new Terminal tab of the page on screen: beside the Terminal tab the
     * page holds, and in the page's documents pane on a page with none.
     */
    moveToNewTab: (id: string) => void;
    /** The running terminals no Terminal tab on any page owns, in the order the list names them. */
    attachable: () => Terminal[];
    /**
     * Attach to Session: a running terminal no tab owns joins the end of a Terminal tab's order and
     * is shown alone there, the tab is activated, and a composer the tab showed is gone. An id the
     * latest list does not name, one a tab owns by now, a foreign one, and a tab no page holds
     * change nothing.
     */
    attachTerminal: (tab: string, id: string) => void;
    /**
     * New: the composer in the Terminal tab of a page (the one on screen by default), or a new one.
     */
    composeIn: (page?: string, documents?: boolean) => void;
    /** New in one Terminal tab, the bar's New: the composer there, as `composeIn` shows it. */
    composeInTab: (tab: string, agent?: StartKind) => void;
    /**
     * Open the composer at a folder (a worktree start) or on a hub task, in the Terminal tab of the
     * page on screen or a new one (in the page's documents pane for a folder start that asks for
     * it), with the agent's lists at the catalog's defaults. A task first asks the server for its
     * seed; a refusal is answered as its sentence and opens nothing, and the empty string is a
     * composer opened.
     */
    composeAt: (at: ComposeAt) => Promise<string>;
    /** The seed the composer of a tab shows for its task, or null when it has none. */
    taskOf: (tab: string) => HeldTask | null;
    /**
     * Ask the server for the seed of a tab's task when the tab holds none, or again with `fresh`.
     * A refusal drops the task from the tab and is answered as its sentence.
     */
    loadTask: (tab: string, fresh?: boolean) => Promise<string>;
    /** Take the task off a tab's composer. */
    dropTask: (tab: string) => void;
    /** Approve the seed, folder and agent a composer start with a task asked about. */
    approveSeed: (
        task: TaskRef,
        seed: string,
        cwd: string,
        agent: string
    ) => Promise<TerminalAnswer>;
    /**
     * Start a terminal of a kind at once in `folder`, else in the Terminal tab's folder (the shown
     * terminal's, else the first one's, else the hub root, waited for while it is not known yet),
     * and show it there.
     */
    startInTab: (tab: string, kind: TerminalKind, folder?: string) => Promise<TerminalAnswer>;
    /** The kind a tab's New Terminal is starting now, or null when it is starting none. */
    startingIn: (tab: string) => TerminalKind | null;
    /**
     * New Terminal from a pane: the start goes into the active Terminal tab of the pane at `path`
     * of the page, or into a new Terminal tab opened in that pane.
     */
    newTerminalIn: (page: string, path: number[]) => Promise<TerminalAnswer>;
    /**
     * Split a terminal of a tab: a terminal of its kind and folder starts and is put right of it in
     * the tab's row. A terminal the store knows nothing of is refused in words on the tab.
     */
    splitTerminal: (tab: string, terminal: string) => Promise<TerminalAnswer>;
    /** Start a terminal of a kind in a page's Terminal tab, or a new one there (the app's menu). */
    startOnPage: (page: string, kind: TerminalKind) => Promise<TerminalAnswer>;
    /** Split the terminal a Terminal tab shows, when it can split (the app's menu). */
    splitShown: (tab: string) => void;
    /** What the last refused action of a tab said, or the empty string. */
    refusal: (tab: string) => string;
    /** Say a failure on a tab's bar, or clear it with the empty string. */
    say: (tab: string, words: string) => void;
    /** Give a terminal a title, or clear its title with an empty one. */
    renameTerminal: (id: string, title: string) => Promise<TerminalAnswer>;
    /** Give a terminal an icon and/or a colour; an empty value returns it to the default. */
    restyleTerminal: (
        id: string,
        style: { icon?: string; color?: string }
    ) => Promise<TerminalAnswer>;
    /** Empty a terminal's history on the server (the grid empties itself). */
    clearHistory: (id: string) => Promise<TerminalAnswer>;
    /**
     * The running terminals that Terminal tabs among the instances list, the fresh read of which of
     * them run a program other than their shell, and the ending of terminals: the three the ui
     * store's registration takes.
     */
    runningOf: (instances: readonly { view: string; state?: unknown }[]) => string[];
    busyOf: (ids: string[]) => Promise<BusyTerminal[]>;
    endTerminals: (ids: string[]) => void;
    /** Keep where a terminal's viewport sat as its grid goes, and hand it to the next grid once. */
    keepViewport: (id: string, viewport: Viewport) => void;
    takeViewport: (id: string) => Viewport | undefined;
};

export function createTerminals(
    entities: EntitiesStore,
    socket: SocketStore,
    writes: WritesStore,
    workbench?: TerminalTabs
): TerminalsStore {
    /**
     * Every terminal id a `sessions` message has listed, and whether a message with a list came.
     */
    const seen = new Set<string>();
    let heard = false;

    /** The terminals of a payload's list, read once for each list. */
    const readTerminals = terminalsReader();

    /**
     * What each start answered, kept until the payload lists the terminal: a terminal started a
     * moment ago is not in the payload yet, but its kind and folder are known, and it is running.
     */
    const started = new Map<string, Terminal>();
    /** Where each terminal's viewport sat when its grid went, for the grid drawn next. */
    const viewports = createViewports();

    /** The kind each tab's New Terminal is starting while its start is in flight, by tab id. */
    const starting: { kinds: Record<string, TerminalKind> } = $state({ kinds: {} });

    /** What a tab's last refused action said, by tab id. */
    const refused: { words: Record<string, string> } = $state({ words: {} });

    /** The terminal a show asked the keyboard for, until its grid has taken it. */
    const focus: { id: string | null } = $state({ id: null });

    /** The Terminal tabs of every page. */
    function terminalTabs(): TerminalTab[] {
        return workbench?.tabs().filter((tab) => tab.view === TERMINAL_VIEW) ?? [];
    }

    entities.afterReceive((message) => {
        if (message.channel !== 'sessions') return;
        const list = readTerminals(entities.payloadOf(message, 'sessions')?.terminals);
        // A message with no list says nothing about any terminal, so it is not the first one.
        if (list === null) return;
        const first = !heard;
        heard = true;
        const now = list.map((one) => one.id);
        if (workbench !== undefined) {
            const selected = workbench.selected();
            const held = terminalTabs().flatMap((tab) => readTab(tab.state).terminals);
            if (isTerminalId(selected)) held.push(selected);
            const ended = endedTerminals(seen, now, first, held);
            for (const id of ended) viewports.drop(id);
            if (workbench.upkeep !== false) {
                closeEnded(workbench, terminalTabs(), ended, links.linkedSession);
            }
        }
        links.linkTerminals(list, entities.payloadOf(message, 'sessions')?.records ?? []);
        for (const id of now) {
            seen.add(id);
            started.delete(id);
        }
    });

    /**
     * The folder a New Terminal starts in when its tab names none: the primary hub's folder, else
     * the home folder, waited for while the workspace is being read.
     */
    function defaultFolder(): Promise<string> {
        const root = workbench?.hubRoot() ?? null;
        if (root !== null) return Promise.resolve(root);
        return workbench?.defaultFolder() ?? Promise.resolve('');
    }

    /** The Terminal tab of a page a terminal no tab owns goes to, or a start (`pageTabOf`). */
    function pageTab(tabs: readonly TerminalTab[], page: string): TerminalTab | null {
        return workbench === undefined ? null : pageTabOf(workbench, tabs, page);
    }

    /**
     * Show a terminal by `showIn`'s rule. An id that is not a terminal's shows nothing. Its grid
     * takes the keyboard unless `preserveFocus`.
     */
    function showTerminal(id: string, label = '', preserveFocus = true): void {
        if (workbench === undefined || !isTerminalId(id)) return;
        focus.id = preserveFocus ? null : id;
        showIn(workbench, terminalTabs(), id, label);
    }

    function hideTerminal(id: string): void {
        if (workbench !== undefined) closeEnded(workbench, terminalTabs(), [id], () => null);
    }

    /** Move a terminal into a Terminal tab; the rule is moveInto's. */
    function moveTerminal(id: string, toTab: string, toPage: string, index: number): void {
        if (workbench !== undefined) moveInto(workbench, terminalTabs(), id, toTab, toPage, index);
    }

    /** Move a terminal into a new Terminal tab of the page on screen, by `open`'s landing. */
    function moveToNewTab(id: string): void {
        if (workbench === undefined) return;
        const page = workbench.currentPage();
        const tab = workbench.open(page, emptyTab(crypto.randomUUID()), true);
        if (tab !== '') moveTerminal(id, tab, page, 0);
    }

    /** The running terminals no Terminal tab owns, from the latest list and every page's tabs. */
    function attachable(): Terminal[] {
        return unownedTerminals(terminals(), terminalTabs());
    }

    /**
     * Join a terminal no tab owns to the end of one Terminal tab and show it alone there, the rule
     * `showTerminal` holds for such a terminal applied to the tab it is asked of rather than the
     * page's. The terminal is checked against the latest list at the pick, so one that ended or
     * that another tab took since a menu offered it changes nothing.
     */
    function attachTerminal(tab: string, id: string): void {
        if (workbench === undefined || !isTerminalId(id)) return;
        const target = terminalTabs().find((one) => one.id === tab);
        if (target === undefined || !attachable().some((one) => one.id === id)) return;
        const held = liveTab(readTab(target.state));
        workbench.restate(target.id, target.page, withTerminal(held, id, held.terminals.length));
        workbench.activate(target.id, target.page);
    }

    /** A terminal's record: the payload's, else what its start answered. */
    function terminalRecord(id: string | null): Terminal | null {
        return terminalById(id) ?? (id === null ? null : (started.get(id) ?? null));
    }

    /** Every terminal oculus owns, as the last `sessions` payload reported them. */
    function terminals(): Terminal[] {
        return readTerminals(entities.sessions()?.terminals) ?? [];
    }

    /** One terminal by id, or null when the payload does not hold it. */
    function terminalById(id: string | null): Terminal | null {
        if (id === null || id === '') return null;
        return terminals().find((one) => one.id === id) ?? null;
    }

    function post(body: unknown): Promise<TerminalAnswer> {
        return postTerminal(body, writes);
    }

    /**
     * The folder a new terminal of a tab starts in: its shown terminal's, else its first's, else
     * the folder of the workbench page it is on; null for a tab with none of them.
     */
    function folderOf(tab: TerminalTab): string | null {
        const known = tabFolder(readTab(tab.state), (one) => terminalRecord(one)?.cwd ?? null);
        return known ?? workbench?.pageFolder(tab.page) ?? null;
    }

    const opening = createComposerOpening({
        workbench,
        terminalTabs,
        pageTab,
        folderOf,
        seedTask: (task) => post({ action: 'seed', task })
    });

    const links = createSessionOpening({
        workbench,
        terminalTabs,
        terminals,
        records: () => entities.sessions()?.records ?? [],
        show: (id) => showTerminal(id)
    });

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

    const { latex, approveLatex } = latexCalls(post);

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
     */
    async function resumeTerminal(
        tool: TerminalResume['tool'],
        id: string,
        cols: number = COLS,
        rows: number = ROWS
    ): Promise<TerminalAnswer> {
        return post({ action: 'resume', tool, id, cols, rows });
    }

    /** Stop one terminal. Its tmux session ends, and with it everything running inside it. */
    async function stopTerminal(id: string): Promise<TerminalAnswer> {
        return post({ action: 'stop', id });
    }

    /**
     * Start what the composer of the Terminal tab `owner` asked for. The server builds the argv
     * from config/catalogs/agents.yml; the page sends ids and the prompt, never a command. A
     * terminal answered after its tab closed is ended and refused, since no tab is left to show it.
     */
    async function composeTerminal(
        start: ComposeStart,
        owner: string,
        cols: number = COLS,
        rows: number = ROWS
    ): Promise<TerminalAnswer> {
        const answer = await post({ action: 'compose', ...start, cols, rows });
        if (!answer.ok || answer.terminal === undefined) return answer;
        started.set(answer.terminal.id, answer.terminal);
        if (tabById(owner) !== null) return answer;
        endTerminals([answer.terminal.id]);
        return { ok: false, id: '', error: '' };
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

    /**
     * Resize one terminal's tmux window, for a page whose socket is not open to carry the message,
     * and for the order in which a grid attaches. A refusal is said on the bar of the tab that owns
     * the terminal, so a window that cannot be sized is not left silent.
     */
    async function resizeTerminal(id: string, cols: number, rows: number): Promise<TerminalAnswer> {
        const answer = await post({ action: 'resize', id, cols, rows });
        if (!answer.ok) {
            const owner = ownerOf(terminalTabs(), id);
            if (owner !== null) say(owner.id, answer.error);
        }
        return answer;
    }

    const order = createPtyOrder(resizeTerminal);

    /** The refusal a tab is showing, or the empty string. */
    function refusal(tab: string): string {
        return refused.words[tab] ?? '';
    }

    /** Say something on a tab's bar; an empty string clears it. */
    function say(tab: string, words: string): void {
        const others = Object.entries(refused.words).filter(([id]) => id !== tab);
        refused.words = Object.fromEntries(words === '' ? others : [...others, [tab, words]]);
    }

    /** A refusal in words: the catalog's sentence for it, else the start's own words. */
    function refusalWords(error: string): string {
        return error === '' ? t('sessions.terminal_start_failed') : error;
    }

    /** The Terminal tab of this id, as the workbench lists it now, or null when it is gone. */
    function tabById(id: string): TerminalTab | null {
        return terminalTabs().find((tab) => tab.id === id) ?? null;
    }

    /**
     * Post a start, and put the terminal it answers in the tab as `join` says. A refusal is said on
     * the tab and changes nothing; a terminal answered after its tab was closed is ended, since no
     * tab is left to show it.
     */
    async function startFor(
        tab: string,
        kind: TerminalKind,
        folder: string,
        join: (held: TerminalTabState, id: string) => TerminalTabState
    ): Promise<TerminalAnswer> {
        const answer = await startTerminal(kind, folder);
        if (!answer.ok || answer.terminal === undefined) {
            say(tab, refusalWords(answer.error));
            return { ...answer, ok: false };
        }
        const made = answer.terminal;
        started.set(made.id, made);
        const target = tabById(tab);
        if (target === null || workbench === undefined) {
            endTerminals([made.id]);
            return answer;
        }
        say(tab, '');
        workbench.restate(target.id, target.page, join(readTab(target.state), made.id));
        workbench.activate(target.id, target.page);
        return answer;
    }

    /**
     * New Terminal in a tab: a terminal of a kind at once, in the tab's folder, shown. The tab is
     * marked as starting that kind from the call until it answers, whichever way it answers, so a
     * tab with no row says that a shell is starting rather than drawing the composer meanwhile.
     */
    async function startInTab(id: string, kind: TerminalKind, at = ''): Promise<TerminalAnswer> {
        starting.kinds[id] = kind;
        try {
            const target = tabById(id);
            if (target === null) return { ok: false, id: '', error: '' };
            const folder = at !== '' ? at : (folderOf(target) ?? (await defaultFolder()));
            if (folder === '') {
                say(id, t('sessions.terminal_no_folder'));
                return { ok: false, id: '', error: '' };
            }
            return await startFor(id, kind, folder, (held, made) =>
                withTerminal(liveTab(held), made, held.terminals.length)
            );
        } finally {
            // eslint-disable-next-line @typescript-eslint/no-dynamic-delete -- the record is keyed by tab id, and a Map would not be reactive through $state
            delete starting.kinds[id];
        }
    }

    /** The kind a tab's New Terminal is starting, or null when the tab is not starting one. */
    function startingIn(tab: string): TerminalKind | null {
        return starting.kinds[tab] ?? null;
    }

    /**
     * New Terminal from a pane's strip: a shell in the active Terminal tab of that pane, or in a
     * Terminal tab opened in it, never another pane's.
     */
    async function newTerminalIn(page: string, path: number[]): Promise<TerminalAnswer> {
        if (workbench === undefined) return { ok: false, id: '', error: '' };
        const tab =
            workbench.paneTab(page, path) ??
            workbench.openIn(page, path, emptyTab(crypto.randomUUID()));
        if (tab === '') return { ok: false, id: '', error: '' };
        return startInTab(tab, 'shell');
    }

    /** Split a terminal of a tab: one of its kind and folder starts right of it in the row. */
    async function splitTerminal(tab: string, terminal: string): Promise<TerminalAnswer> {
        const target = tabById(tab);
        const record = terminalRecord(terminal);
        const owned = target !== null && readTab(target.state).terminals.includes(terminal);
        const known = owned && record !== null;
        if (!known || record.cwd === '') {
            const words = known
                ? t('sessions.terminal_split_no_folder')
                : t('sessions.terminal_split_unknown');
            say(tab, words);
            return { ok: false, id: '', error: words };
        }
        return startFor(tab, record.kind, record.cwd, (held, id) => splitRight(held, terminal, id));
    }

    /**
     * New Terminal and New Terminal With Profile of the app's menu: a terminal of a kind starts in
     * the Terminal tab of a page or float (`pageTabOf`), or in a new Terminal tab opened there,
     * which is activated.
     */
    async function startOnPage(page: string, kind: TerminalKind): Promise<TerminalAnswer> {
        if (workbench === undefined) return { ok: false, id: '', error: '' };
        const tab =
            pageTab(terminalTabs(), page)?.id ??
            workbench.open(page, emptyTab(crypto.randomUUID()));
        if (tab === '') return { ok: false, id: '', error: '' };
        workbench.activate(tab, page);
        return startInTab(tab, kind);
    }

    /**
     * Split Terminal of the app's menu: the terminal a Terminal tab shows splits, as the tab's own
     * Split does. A tab that is no Terminal tab, shows none, or shows one with no folder is left.
     */
    function splitShown(tab: string): void {
        const target = tabById(tab);
        const shown = target === null ? null : readTab(target.state).shown;
        if (shown !== null && (terminalRecord(shown)?.cwd ?? '') !== '') {
            void splitTerminal(tab, shown);
        }
    }

    /** Give a terminal a title; an empty one clears it. */
    async function renameTerminal(id: string, title: string): Promise<TerminalAnswer> {
        return post({ action: 'rename', id, title });
    }

    /** Give a terminal an icon and/or a colour; an empty string is the default. */
    async function restyleTerminal(
        id: string,
        style: { icon?: string; color?: string }
    ): Promise<TerminalAnswer> {
        return post({ action: 'restyle', id, ...style });
    }

    /** Empty a terminal's tmux history. */
    async function clearHistory(id: string): Promise<TerminalAnswer> {
        return post({ action: 'clear', id });
    }

    /**
     * Whether a terminal is running as far as the page knows: listed, or started and not yet, and
     * every terminal until the first `sessions` message says which ones are.
     */
    function running(id: string): boolean {
        return !heard || terminalById(id) !== null || started.has(id);
    }

    /** The running terminals the Terminal tabs among these instances list. */
    function runningOf(instances: readonly { view: string; state?: unknown }[]): string[] {
        const ids = instances
            .filter((one) => one.view === TERMINAL_VIEW)
            .flatMap((one) => readTab(one.state).terminals);
        return [...new Set(ids)].filter((id) => isOwnTerminal(id) && running(id));
    }

    /**
     * Which of these terminals run a program other than their shell, from a fresh read of the
     * server. An ended task terminal is not asked about; a running one is always busy.
     */
    function busyOf(ids: string[]): Promise<BusyTerminal[]> {
        const open = ids.filter((id) => (terminalRecord(id)?.exit ?? null) === null);
        return readBusy(
            open,
            (id) => {
                const record = terminalRecord(id);
                return record === null ? id : terminalLabel(record);
            },
            (id) => terminalRecord(id)?.task === true
        );
    }

    function adopt(made: Terminal): void {
        started.set(made.id, made);
        showTerminal(made.id, terminalTabTitle(made));
        workbench?.select(made.id);
    }

    /** End terminals: their tmux sessions stop, and with them what runs inside. */
    function endTerminals(ids: string[]): void {
        for (const id of ids.filter(isOwnTerminal)) {
            started.delete(id);
            viewports.drop(id);
            void stopTerminal(id);
        }
    }

    const wire = createPtyWire(socket, order);
    // A terminal whose output a grid in a front tab reads is on screen, for the heading's count.
    const heading = createHeading({ sessions: entities.sessions, terminals, writes });
    const subscribePty: TerminalsStore['subscribePty'] = (id, size, onBytes, shown) => {
        const off = wire.subscribePty(id, size, onBytes);
        const hidden = heading.showing(id, shown);
        return () => {
            off();
            hidden();
        };
    };

    return {
        terminals,
        terminalById,
        tabMark: (instance) => tabMarkOf(instance, terminalById),
        startTerminal,
        startTask,
        latex,
        approveLatex,
        startChat,
        resumeTerminal,
        stopTerminal,
        composeTerminal,
        steerTerminal,
        interruptTerminal,
        forkTerminal,
        ...links,
        resizeTerminal,
        sendInput: wire.sendInput,
        sendResize: wire.sendResize,
        claimSize: wire.claimSize,
        subscribePty,
        subscribed: wire.subscribed,
        waitingCount: heading.count,
        locate: (paths) => locatePaths(writes, undefined, paths),
        showTerminal,
        focusAsked: () => focus.id,
        focusTaken: (id) => {
            if (focus.id === id) focus.id = null;
        },
        hideTerminal,
        adopt,
        moveTerminal,
        moveToNewTab,
        attachable,
        attachTerminal,
        ...opening,
        approveSeed,
        startInTab,
        startingIn,
        newTerminalIn,
        splitTerminal,
        startOnPage,
        splitShown,
        refusal,
        say,
        renameTerminal,
        restyleTerminal,
        clearHistory,
        runningOf,
        busyOf,
        endTerminals,
        keepViewport: viewports.keep,
        takeViewport: viewports.take
    };
}
