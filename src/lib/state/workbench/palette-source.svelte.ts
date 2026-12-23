// Layer 2, client state. The reactive values the shell palette indexes when it opens, and the two
// run dates the update tray draws beside its tasks. This adapter keeps the pure index in palette.ts
// free of stores while exposing only the snapshot, socket feeds, merged config and triage-notes run
// date the shell needs, and what the palette does beyond painting a tab: write a file association,
// open the Settings view on the language settings, and open a file the file mode chose, or the path
// Open File... was typed, in the view that can show it. A file dragged from Finder onto a pane
// opens the same way, by the path the app gives it, or, in a browser tab, which gives no path, from
// its bytes, and a folder is added to the workspace's folders (layout/open/untitled/dropped.ts says
// which).
//
// A view in focus also offers the palette its own commands: the Present view's slide actions and
// Export to PDF. A view says which commands it offers while it is mounted, keyed by its instance,
// the palette lists the ones of the tab on screen, and choosing one runs the command the view
// handed in.

import { untrack } from 'svelte';
import type { EntitiesStore, WriteAnswer } from '../shared/stores/shapes.ts';
import type { TokenSource } from '../shared/stores/token-post.ts';
import type { FeedsStore } from '../feeds/feeds.svelte.ts';
import type { PaletteFeeds } from './palette.ts';
import {
    findInstance,
    paneDrop,
    tabForKind,
    type AppOpens,
    type DroppedThing
} from './layout/index.ts';
import {
    copyTabState,
    droppedCopy,
    droppedFileState,
    droppedFolder,
    droppedView
} from './layout/open/untitled/dropped.ts';
import { AT_END, type Drop } from './drag.svelte.ts';
import { locatePaths } from '../sessions/source/locate.ts';
import type { SourceStore } from '../sessions/source/source.svelte.ts';
import { TEXT_SNIFF_READ } from '../../data/helpers/files/text-kind.ts';
import { t } from '../shared/words/text.ts';
import type { Snapshot } from '../../data/model/index.ts';
import { withSettingsQuery } from '../system/config/typed.ts';
import type { LayoutStore } from './layout.svelte.ts';
import { associateEnding } from './navigation/status.ts';
import { SETTINGS_VIEW } from './navigation/rail.ts';
import type { UiStore } from './ui.svelte.ts';

/** The search that shows the language settings row of the Settings view and nothing else. */
const LANGUAGE_SETTINGS = '@id:editor.languages';

/**
 * What the palette acts through: the configuration write and the write token, the layout, the UI
 * store, the read of a file's kind, what opening a file asks of the apps, and the source store,
 * which holds a dropped file's copy.
 */
export type PaletteActions = {
    writes: TokenSource & { writeConfigValue: Parameters<typeof associateEnding>[0] };
    layout: Pick<
        LayoutStore,
        | 'openView'
        | 'openInPane'
        | 'transferInstance'
        | 'splitInstance'
        | 'layout'
        | 'readerPage'
        | 'keepPreview'
        | 'askFocus'
    >;
    ui: Pick<UiStore, 'instanceState' | 'setInstanceState'>;
    readFileKind: (root: string, path: string) => Promise<{ kind: string }>;
    opens: AppOpens;
    source: Pick<SourceStore, 'loadUntitledDraft'>;
    /** Add folders to the open workspace's folders: the line it says, empty for none. */
    addFolders: (dirs: string[]) => Promise<string>;
};

/** A thing dropped on a pane from outside the page, with the file the browser handed over. */
type DroppedFile = DroppedThing & { file: File | null };

/** One command a view offers the palette: the label it is listed by, and what choosing it does. */
type ViewCommand = { id: string; label: string; run: () => void };

export type PaletteSource = {
    snapshot: Snapshot | null;
    feeds: PaletteFeeds;
    config: Record<string, unknown>;
    /** The name of the workspace's primary hub, null for none. */
    primary: string | null;
    /**
     * The day the triage skill last wrote its notes, which the update tray shows beside its task.
     */
    notesRun: string | null;
};

/** What one client's palette indexes when it opens. */
export type PaletteSourceStore = {
    paletteSource: () => PaletteSource;
    /**
     * Hold a file ending under a language in the `languages` map, written into the open workspace
     * file's `settings:`. Null, and no write, when the map is not one or the language already holds
     * the ending.
     */
    associate: (ending: string, language: string) => Promise<WriteAnswer | null>;
    /**
     * Show the Settings view on the page the reader is in, its search holding the editor's
     * language settings; the instance it activated. It asks for no rail list in view, which would
     * clear the search.
     */
    openLanguageSettings: () => string;
    /**
     * Open a file of a served root as a kept tab in the view that can show it, and give the
     * keyboard to the tab; the instance it opened. The file's kind is read first, so a text file
     * opens in the source tab, an HTML file in the document view and anything else in the file
     * view. `page` is the page or float it opens on, the one the reader is in when none is named.
     */
    openFile: (root: string, path: string, page?: string) => Promise<string>;
    /**
     * The view and the state a file of a served root opens in, by its kind as `openFile` chooses
     * them, which the path row of Open File... opens.
     */
    fileTab: (root: string, path: string) => Promise<{ view: string; state: unknown }>;
    /**
     * Open the things dropped from outside the page on a pane of `page`, in the order dropped, as
     * tabs of that pane for a drop in its middle and in a new pane on the edge for a drop on an
     * edge: a file with a path where the server finds it, in a workspace folder or outside every
     * one, as Open File... opens a typed path, a file with none from its bytes (dropped.ts says
     * how), a folder with a path added to the workspace's folders and a folder with none as the tab
     * that says it is a folder. Answers the line the pane says: what adding the folders said, and
     * each path that opened nothing.
     */
    openDropped: (things: readonly DroppedFile[], drop: Drop, page: string) => Promise<string>;
    /** Say which commands one view offers, replacing what it offered before. */
    offer: (instance: string, commands: ViewCommand[]) => void;
    /** Take a view's commands away, which is what an unmounted view does. */
    withdraw: (instance: string) => void;
    /** The commands one view offers, none for a view that offers none. */
    offered: (instance: string) => ViewCommand[];
    /** Run one command a view offers; false when the view does not offer it. */
    runOffered: (instance: string, id: string) => boolean;
};

export function createPaletteSource(
    entities: EntitiesStore,
    feeds: FeedsStore,
    actions: PaletteActions
): PaletteSourceStore {
    /** A fresh object so a caller's derived reads every store access in this function. */
    function paletteSource(): PaletteSource {
        return {
            snapshot: entities.portfolio(),
            feeds: {
                leads: feeds.feed('leads'),
                radar: feeds.feed('radar'),
                linkedin: feeds.feed('linkedin')
            },
            config: entities.config()?.config ?? {},
            primary: entities.config()?.hubs.primary ?? null,
            notesRun: entities.inbox()?.notesRun ?? null
        };
    }

    function associate(ending: string, language: string): Promise<WriteAnswer | null> {
        const languages = entities.config()?.config.languages;
        return associateEnding(actions.writes.writeConfigValue, languages, ending, language);
    }

    function openLanguageSettings(): string {
        const { openView, readerPage } = actions.layout;
        const id = openView(SETTINGS_VIEW, undefined, readerPage().id);
        const state = actions.ui.instanceState(id);
        actions.ui.setInstanceState(id, withSettingsQuery(state, LANGUAGE_SETTINGS));
        return id;
    }

    async function fileTab(root: string, path: string): Promise<{ view: string; state: unknown }> {
        const type = await actions.readFileKind(root, path);
        return tabForKind(type.kind, root, path, undefined, actions.opens);
    }

    async function openFile(root: string, path: string, page?: string): Promise<string> {
        const tab = await fileTab(root, path);
        const id = actions.layout.openView(tab.view, tab.state, page, { preview: false });
        actions.layout.keepPreview(id);
        actions.layout.askFocus(id);
        return id;
    }

    /**
     * A dropped file with no path in a new tab of the pane dropped on, in the view `droppedView`
     * names: a text file as a copy of its whole text in an untitled source tab, which holds the
     * file for its Save, and a page, a picture, a PDF or any other file in the document view or
     * the file view, from an object address of its bytes.
     */
    async function openBytes(file: File, drop: Drop, page: string): Promise<string> {
        const head = new Uint8Array(await file.slice(0, TEXT_SNIFF_READ).arrayBuffer());
        const view = droppedView(file.name, head);
        if (view !== 'source') {
            const state = droppedFileState(file.name, URL.createObjectURL(file), file.size);
            return actions.layout.openInPane(view, state, page, drop.path);
        }
        const copy = droppedCopy(head, new Uint8Array(await file.arrayBuffer()));
        const id = actions.layout.openInPane('source', copyTabState(file.name), page, drop.path);
        if (id !== '') actions.source.loadUntitledDraft(id, copy, file);
        return id;
    }

    /** A folder dropped with no path: a tab of the pane dropped on that says it is a folder. */
    function openFolderTab(name: string, drop: Drop, page: string): string {
        const id = actions.layout.openInPane('source', copyTabState(name), page, drop.path);
        if (id !== '') actions.source.loadUntitledDraft(id, droppedFolder());
        return id;
    }

    async function openDropped(
        things: readonly DroppedFile[],
        drop: Drop,
        page: string
    ): Promise<string> {
        const plan = paneDrop(things);
        const paths = plan.opens.flatMap((one) => (one.path === null ? [] : [one.path]));
        const places = await locatePaths(actions.writes, undefined, paths);
        const said = plan.adds.length === 0 ? [] : [await actions.addFolders(plan.adds)];
        /** The first tab the drop placed, whose pane every later one joins. */
        let first: string | null = null;
        let located = 0;
        for (const one of plan.opens) {
            const file = things[one.at]?.file ?? null;
            let id = '';
            if (one.directory) id = openFolderTab(one.name, drop, page);
            else if (one.path === null) {
                if (file !== null) id = await openBytes(file, drop, page);
            } else {
                const place = places?.[located];
                located += 1;
                if (place === undefined) said.push(t('file.open_failed', one.path));
                else if ('error' in place) said.push(t('app.palette.path_missing', one.path));
                else {
                    const tab = await fileTab(place.root, place.path);
                    id = actions.layout.openView(tab.view, tab.state, page, { preview: false });
                    actions.layout.keepPreview(id);
                }
            }
            if (id === '') continue;
            const held = first === null ? null : findInstance(actions.layout.layout(page), first);
            if (held !== null) actions.layout.transferInstance(id, held.path, AT_END, page);
            else if (drop.kind === 'edge') {
                actions.layout.splitInstance(id, drop.path, drop.edge, page);
            } else actions.layout.transferInstance(id, drop.path, AT_END, page);
            first ??= id;
        }
        if (first !== null) actions.layout.askFocus(first);
        return said.filter((one) => one !== '').join(' ');
    }

    let held = $state<Record<string, ViewCommand[]>>({});

    // A view offers from an effect, so the write reads what is held without subscribing to it:
    // an effect that reads and writes one value runs again at once, without end.
    function offer(instance: string, commands: ViewCommand[]): void {
        held = { ...untrack(() => held), [instance]: commands };
    }

    function withdraw(instance: string): void {
        held = Object.fromEntries(
            Object.entries(untrack(() => held)).filter(([id]) => id !== instance)
        );
    }

    function offered(instance: string): ViewCommand[] {
        return held[instance] ?? [];
    }

    function runOffered(instance: string, id: string): boolean {
        const command = offered(instance).find((one) => one.id === id);
        if (command === undefined) return false;
        command.run();
        return true;
    }

    return {
        paletteSource,
        associate,
        openLanguageSettings,
        openFile,
        fileTab,
        openDropped,
        offer,
        withdraw,
        offered,
        runOffered
    };
}
