// Layer 2, client state. The Claude sessions waiting on the reader: how many there are, which the
// browser tab's heading shows in its title and on its icon (shell/Workbench.svelte,
// shell/window/tab-icon.ts), and what each waits for, which the Sessions list marks on its rows and
// a Terminal tab's list on the rows of the terminals the sessions run in
// (views/shared/sessions/wait/WaitDot.svelte). The count and the marks are read from one list, so
// they agree.
//
// A session that runs in an Oculus terminal (data/model/machine/session-link.ts `sessionTerminal`),
// or that the server marks as one that ran in an Oculus terminal (`ranInTerminal`, server/sessions/
// stores/hooks.ts), counts while the server marks it `waiting`: it asked for permission or ended
// its turn since the reader last showed its terminal, an `idle_prompt` after either leaving it
// counted. It counts only while its terminal is listed and its record is live, so it stops
// counting when the terminal is closed or its Claude exits, and it never counts by the rule below.
// It stops counting when its terminal is on screen while the page has the focus: this page tells
// the server so (POST /api/hook/shown), the server publishes the record as not waiting, and every
// page and a reload read that. A terminal on screen while the page is not focused counts until the
// page is focused. A session that runs in no Oculus terminal and never ran in one counts while its
// latest hook is a permission prompt (`waitsOnReader`). A hook that came before its terminal's
// session was known counts from the moment the match is made, since the count is read again from
// the terminals and the records each time either changes.
//
// A terminal is on screen while a grid of it can be seen: the grid is mounted on this page
// (`showing`, which the terminals store calls for each grid's subscription to the terminal's
// output), its Terminal tab is the front tab of its pane (the `shown` the grid hands in), and the
// document is visible. A grid in a background tab of its pane is not on screen.

import { SvelteMap } from 'svelte/reactivity';
import type {
    GroupedSession,
    SessionRecord,
    SessionsPayload,
    Terminal
} from '../../../../data/model/index.ts';
import { sessionTerminal } from '../../../../data/model/index.ts';
import { waitsOnReader } from '../../hooks.ts';
import { postWithToken, type TokenSource } from '../../../shared/stores/token-post.ts';

/** The route that tells the server the reader showed sessions. */
const SHOWN_PATH = '/api/hook/shown';

/** What the count reads of a session. */
type Counted = Pick<
    SessionRecord,
    'id' | 'pid' | 'tool' | 'cwd' | 'live' | 'hook' | 'waiting' | 'ranInTerminal'
>;

/** What the count reads of a terminal. */
type Shown = Pick<Terminal, 'id' | 'foreign' | 'resumes' | 'pid' | 'cwd' | 'agent'>;

/** What a session waits for: an answer to its permission prompt, or a look at its ended turn. */
export type SessionWait = 'input' | 'finished';

/** A session waiting on the reader, the Oculus terminal it runs in, and what it waits for. */
type Waiting = { session: string; terminal: string | null; wait: SessionWait };

/**
 * The sessions waiting on the reader: the grouped sessions of the payload, each a session of an
 * Oculus terminal, or one that ran in one, counted while it is `waiting`, live, its terminal listed
 * and not seen, any other while its latest hook is a permission prompt. `seen` answers whether a
 * terminal is on screen with the page focused.
 */
function waitingSessions(
    grouped: readonly Counted[],
    records: readonly Counted[],
    terminals: readonly Shown[],
    seen: (terminal: string) => boolean
): Waiting[] {
    return grouped.flatMap((session) => {
        const terminal = sessionTerminal(terminals, session, records)?.id ?? null;
        const asks = waitsOnReader(session.hook);
        const waits =
            terminal === null
                ? session.ranInTerminal !== true && asks
                : session.waiting === true && session.live && !seen(terminal);
        return waits ? [{ session: session.id, terminal, wait: asks ? 'input' : 'finished' }] : [];
    });
}

/**
 * The sessions of Oculus terminals the server holds waiting whose terminal is on screen with the
 * page focused: the ones this page tells the server the reader showed.
 */
function shownSessions(
    records: readonly Counted[],
    terminals: readonly Shown[],
    seen: (terminal: string) => boolean
): string[] {
    return records.flatMap((record) => {
        if (record.waiting !== true) return [];
        const terminal = sessionTerminal(terminals, record, records);
        return terminal !== null && seen(terminal.id) ? [record.id] : [];
    });
}

/** Every grouped session of a sessions payload, in the tree's own order. */
function groupedOf(payload: SessionsPayload | null | undefined): GroupedSession[] {
    return (payload?.workspaces ?? []).flatMap((workspace) =>
        workspace.areas.flatMap((area) => area.sessions)
    );
}

/** What the heading reads: the sessions payload, the terminals and the page's write token. */
export type HeadingDeps = {
    sessions: () => SessionsPayload | null | undefined;
    terminals: () => readonly Terminal[];
    writes: TokenSource;
};

/** One grid of a terminal on this page, and whether its tab is the front tab of its pane. */
type Hold = { terminal: string; shown: () => boolean };

/**
 * The heading's count for one page: `count` the sessions waiting, `sessionWait` and `terminalWait`
 * what one session, or the session in one terminal, waits for, null for nothing. `showing` marks a
 * grid of a terminal mounted while `shown` says its tab is in front (the call returned unmarks it).
 * The page's focus is followed from the window's own focus and blur, and whether the document can
 * be seen from its visibility changes.
 */
export function createHeading(deps: HeadingDeps) {
    const holds = new SvelteMap<symbol, Hold>();
    let focused = $state(typeof document !== 'undefined' && document.hasFocus());
    let visible = $state(typeof document === 'undefined' || document.visibilityState === 'visible');
    /** The sessions told to the server and not yet answered, so one is told once. */
    const telling = new Set<string>();

    const seen = (terminal: string): boolean =>
        focused &&
        visible &&
        [...holds.values()].some((hold) => hold.terminal === terminal && hold.shown());
    const records = (): SessionRecord[] => deps.sessions()?.records ?? [];
    const waiting = $derived(
        waitingSessions(groupedOf(deps.sessions()), records(), deps.terminals(), seen)
    );

    $effect.root(() => {
        if (typeof window === 'undefined') return;
        const follow = (): void => {
            focused = document.hasFocus();
            visible = document.visibilityState === 'visible';
        };
        window.addEventListener('focus', follow);
        window.addEventListener('blur', follow);
        document.addEventListener('visibilitychange', follow);
        $effect(() => {
            const shown = shownSessions(records(), deps.terminals(), seen).filter(
                (session) => !telling.has(session)
            );
            if (shown.length === 0) return;
            for (const session of shown) telling.add(session);
            void postWithToken(SHOWN_PATH, { sessions: shown }, deps.writes)
                .catch(() => undefined)
                .finally(() => {
                    for (const session of shown) telling.delete(session);
                });
        });
        return () => {
            window.removeEventListener('focus', follow);
            window.removeEventListener('blur', follow);
            document.removeEventListener('visibilitychange', follow);
        };
    });

    return {
        count: (): number => waiting.length,
        sessionWait: (session: string): SessionWait | null =>
            waiting.find((one) => one.session === session)?.wait ?? null,
        terminalWait: (terminal: string): SessionWait | null =>
            waiting.find((one) => one.terminal === terminal)?.wait ?? null,
        showing(terminal: string, shown: () => boolean): () => void {
            const key = Symbol(terminal);
            holds.set(key, { terminal, shown });
            return () => {
                holds.delete(key);
            };
        }
    };
}
