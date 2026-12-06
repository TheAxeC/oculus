// Layer 3, shell. The strip's tab for one instance: the registry's words and glyph, or the view's
// own id when it has none. A state carrying a `label` shows that instead of the view's name, so two
// documents read as two, and a document tab of oculus's own folder with none shows the last name of
// its path. A tab showing a file carries its path, which the strip draws the file's icon for,
// whether that file is gone from the disk, and the errors and warnings it holds.

import type { ClientState } from '$lib/state/client/context';
import type { Instance } from '$lib/state/workbench/layout';
import { instanceLabel } from '$lib/state/workbench/layout';
import {
    engineDocName,
    shownFileOfTab,
    type DocPlace
} from '$lib/state/workbench/navigation/pages';
import {
    badgeOf,
    registrationGlyph,
    registrationLabel,
    type Registration
} from '$lib/state/workbench/navigation/registry';
import type { Tab } from '$lib/ui/tabs/tab-strip';
import { stripMark, tabHint } from '../pane-view';
import type { FileProblems } from './file-problems';

type Words = (key: string, ...args: (string | number)[]) => string;

/** What a tab reads of the stores: the registry, the terminals' marks, the path and the dirt. */
export type StripTabFacts = {
    viewFor: (view: string) => Registration | undefined;
    client: ClientState;
    mark: (instance: Instance) => { glyph?: string; token?: string };
    pathOf: (instance: Instance) => string | null;
    /** Where a document tab's file is: the primary hub, and the hub holding oculus's own folder. */
    place: (instance: Instance) => DocPlace;
    dirty: (id: string) => boolean;
    /** Whether a file is off the disk, read from the listing of its folder. */
    gone: (file: { root: string; path: string }) => boolean;
    /** The errors and warnings a file holds, from the function the page provided. */
    problemsOf: FileProblems;
};

/**
 * The facts a pane's tabs read: the registry, the terminals' marks, where a document tab's file
 * is, the unsaved tabs and the files gone from the disk, from the client's stores, with the
 * pane's own reader of a tab's path and the page's reader of a file's problems.
 */
export function stripTabFacts(
    client: ClientState,
    pathOf: StripTabFacts['pathOf'],
    problemsOf: FileProblems
): StripTabFacts {
    return {
        viewFor: client.registry.viewFor,
        client,
        mark: client.terminals.tabMark,
        pathOf,
        place: client.selectors.docPlaceFor,
        dirty: client.ui.unsaved,
        gone: (file) =>
            client.fs.gone(file.root, file.path) || client.ui.fileGone(file.root, file.path),
        problemsOf
    };
}

export function stripTab(instance: Instance, facts: StripTabFacts, t: Words): Tab {
    const found = facts.viewFor(instance.view);
    if (found === undefined) {
        return { id: instance.id, label: t('ui.unknown_view', instance.view) };
    }
    const own = instanceLabel(instance.state) ?? engineDocName(instance);
    const badge = badgeOf(found, facts.client);
    const preview = instance.preview === true;
    const shown = shownFileOfTab(instance, facts.place(instance));
    const gone = shown !== null && facts.gone(shown);
    const problem = shown === null ? null : facts.problemsOf(shown);
    return {
        id: instance.id,
        label: own ?? registrationLabel(found),
        ...stripMark(registrationGlyph(found), facts.mark(instance)),
        file: shown?.path,
        gone,
        problem: problem ?? undefined,
        preview,
        pinned: instance.pinned === true,
        hint: tabHint(
            {
                preview,
                path: facts.pathOf(instance),
                gone,
                viewWords: own === null ? undefined : registrationLabel(found)
            },
            t
        ),
        badge: badge.tabText,
        badgeGlyph: badge.glyph,
        badgeTone: badge.tone,
        badgeTitle: badge.title,
        cells: badge.text === '' ? undefined : badge.cells,
        dirty: facts.dirty(instance.id)
    };
}
