// Layer 3, view helper of Diff.svelte beside it. A diff tab's part in the palette: while the tab
// draws a diff its editor's actions are listed for the palette, as a source tab lists its own, and
// an action the palette asks of the tab is run once on the file the tab is at. The tab is
// forgotten while it draws no diff or its editor offers no action.

import { untrack } from 'svelte';
import type { DiffCommand, EditorAction } from '$lib/ui/controls/editor/types';
import type { EditorStatusStore } from '$lib/state/workbench/navigation/editor-status.svelte';

/** What the palette part reads of the tab, and the palette's store. */
export type DiffPaletteDeps = {
    /** The tab's instance id. */
    id: () => string;
    /** Whether the tab draws at least one file. */
    drawing: () => boolean;
    /** The actions the tab's editor offers. */
    actions: () => EditorAction[];
    /** Run a command on the file the tab is at. */
    perform: (command: DiffCommand) => void;
    status: Pick<EditorStatusStore, 'publish' | 'forget' | 'asked'>;
};

/** List the tab's actions for the palette and run the one asked; called while the tab is made. */
export function diffPalette(deps: DiffPaletteDeps): void {
    const { publish, forget, asked } = deps.status;
    let performed = 0;

    $effect(() => {
        const id = deps.id();
        const actions = deps.actions();
        if (!deps.drawing() || actions.length === 0) {
            forget(id);
            return;
        }
        publish(id, {
            caret: null,
            lines: 0,
            indent: null,
            ending: 'LF',
            language: '',
            writable: false,
            blame: '',
            actions,
            file: '',
            selection: '',
            served: null
        });
    });

    $effect(() => {
        const ask = asked(deps.id());
        if (ask === null || ask.seq === performed || ask.kind !== 'action') return;
        performed = ask.seq;
        untrack(() => deps.perform({ kind: 'action', id: ask.id }));
    });
}
