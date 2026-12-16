// Layer 3, view helper of SessionSections.svelte beside it. The sections of a session and what a
// tab that draws them keeps of them in its own state: `sections`, the order they are drawn in, and
// `closed`, the ones the reader closed. Each tab that draws them keeps its own (a Session tab
// beside its `session` and `label`, the Sessions tab beside its `shown`), so a reload, a switch of
// tab and a move of the tab keep them, and a pick or a pin changes only the two fields it is about
// (state/workbench/layout/tabs/instances.ts). A section starts open, and a list the state holds
// wrongly (a name no section has, a section twice, a value that is no list) is read as if the bad
// part were absent.
//
// The Changes section's groups draw in the tab's `mode` (`list` or `tree`, the list when the state
// holds neither) and select the change rows its `picked` names, the keys and values the
// Repositories view keeps of its own (state/sources/repositories/repositories.ts
// `RepositoriesView`), each tab its own. They live in the tab's view state, beside the folds of the
// groups (`folded`, views/shared/card/pane-fold.ts).

import { z } from 'zod';
import { fieldItemsShape, readAs } from '$lib/data/shapes/shapes';
import { instanceMap } from '$lib/state/workbench/layout/instance';

/** The sections in the order a new tab draws them. */
const SECTIONS = ['details', 'changes', 'timeline', 'agents'] as const;

export type SectionId = (typeof SECTIONS)[number];

function isSection(id: unknown): id is SectionId {
    return SECTIONS.some((one) => one === id);
}

/** The sections a state names under `key`, each once, in the order it names them. */
function named(state: unknown, key: string): SectionId[] {
    const held = instanceMap(state)[key];
    const listed = Array.isArray(held) ? held.filter(isSection) : [];
    return listed.filter((id, at) => listed.indexOf(id) === at);
}

/** The sections in the order the tab keeps: the ones it names, then the rest in default order. */
export function sectionOrder(state: unknown): SectionId[] {
    const kept = named(state, 'sections');
    return [...kept, ...SECTIONS.filter((id) => !kept.includes(id))];
}

/** Whether the tab holds a section open. */
export function sectionIsOpen(state: unknown, id: SectionId): boolean {
    return !named(state, 'closed').includes(id);
}

/** The tab's state with one section opened if it was closed and closed if it was open. */
export function sectionToggled(state: unknown, id: SectionId): Record<string, unknown> {
    const closed = named(state, 'closed');
    return {
        ...instanceMap(state),
        closed: closed.includes(id) ? closed.filter((one) => one !== id) : [...closed, id]
    };
}

/** The tab's state with its sections in this order. */
export function sectionsOrdered(state: unknown, order: string[]): Record<string, unknown> {
    return { ...instanceMap(state), sections: order.filter(isSection) };
}

/**
 * How a tab draws a session's change groups: as lists or folders, the change rows selected, the
 * changes listed (`session`, the paths the session edited, or `all`, every change of the
 * repository), and whether Group by Owner is on.
 */
export type ChangesView = {
    mode: 'list' | 'tree';
    picked: string[];
    scope: 'session' | 'all';
    owner: boolean;
};

const changesViewShape = z.object({
    mode: z.enum(['list', 'tree']).catch('list'),
    picked: fieldItemsShape,
    scope: z.enum(['session', 'all']).catch('session'),
    owner: z.boolean().catch(false)
});

/**
 * The tab's mode, selected change rows (each id once), scope and Group by Owner; for a key that is
 * absent or holds no value of its own, the list, none, `session` and off.
 */
export function changesViewOf(state: unknown): ChangesView {
    const read = readAs(changesViewShape, state);
    return {
        mode: read?.mode ?? 'list',
        picked: [...new Set(read?.picked ?? [])],
        scope: read?.scope ?? 'session',
        owner: read?.owner ?? false
    };
}

/** The tab's view state with its mode, selected change rows, scope or Group by Owner changed. */
export function withChangesView(
    state: unknown,
    part: Partial<ChangesView>
): Record<string, unknown> {
    return { ...instanceMap(state), ...part };
}

/** The id of a row in a section's tree, from the kind of row and what it stands for. */
export function rowKey(kind: 'file' | 'agent', id: string): string {
    return `${kind}:${id}`;
}
