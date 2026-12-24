// Layer 2, client state. The name of a tab that reads one session. A tab carries its name in its
// state's `label`, written when the tab opens, and a session is renamed while the tab stands, in
// Oculus or in Claude, so each `sessions` message gives every such tab the session's name again.
// It is done for the tabs of every page and float at once, since a tab that is not drawn mounts no
// view that could do it. state/client/context.ts hands in the tabs and writes what is answered.
//
// A tab that shows a terminal is named after the terminal's row
// (views/sessions/terminal/Terminal.svelte), and a tab that reads a subagent after the subagent, so
// neither is named here.

import type { SessionRecord } from '../../../../data/model/index.ts';
import { instanceLabel, instanceMap } from '../instance.ts';
import { pinnedSession } from '../../selection.svelte.ts';
import { readTab, TERMINAL_VIEW } from '../../../sessions/terminal/terminal-tabs.ts';

/** The view that shows one session's details. */
const DETAIL_VIEW = 'session-detail';

/** A tab as the layout holds it. */
type HeldTab = { id: string; view: string; state: unknown };

/** The session a tab is named after, or null for a tab named after anything else. */
function namedAfter(tab: HeldTab): string | null {
    if (tab.view === DETAIL_VIEW) return pinnedSession(tab.state);
    if (tab.view !== TERMINAL_VIEW) return null;
    const { terminals, transcript } = readTab(tab.state);
    return terminals.length === 0 && transcript?.agent === '' ? transcript.session : null;
}

/** The tabs whose session has another name than the tab, each with its state under that name. */
export function renamedTabs(
    tabs: readonly HeldTab[],
    records: readonly Pick<SessionRecord, 'id' | 'title'>[]
): { id: string; state: unknown }[] {
    const titles = new Map(records.map((one) => [one.id, one.title]));
    return tabs.flatMap((tab) => {
        const title = titles.get(namedAfter(tab) ?? '') ?? '';
        if (title === '' || title === instanceLabel(tab.state)) return [];
        return [{ id: tab.id, state: { ...instanceMap(tab.state), label: title } }];
    });
}
