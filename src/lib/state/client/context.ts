// Layer 2, client state. Every store one page holds, built once at the root and handed down.
//
// Each store module exports a factory over its own collections, and this is the one place the
// instances are made and wired to each other: a store that reads another is given it rather than
// importing it. The root provides the object through Svelte's context (state/client/use.ts) and
// every view, shell component and route reads it from there, which is what makes two clients, and
// two test cases, share nothing. Each tab provides a copy of it for its own subtree, made by the
// `tabScope` member, in which the stores that read through the query client ask nothing while the
// tab is hidden.
//
// The three catalogs are not here. state/shared/words/text.ts, state/shared/words/tones.ts and
// state/shared/words/appearance.ts hold what the server last sent in module variables, are never
// written after a push installs them, and are read by t(), toneOf() and themes() from every layer
// including `ui/`, where there is no client object to read them from;
// state/shared/words/generation.svelte.ts and state/shared/words/glyphmode.svelte.ts are the two
// runes that make those reads reactive and belong with them for the same reason.
//
// This is the state layer's composition root: it imports every other state folder and no state
// module imports it, which is why state/client heads the state layer's folder order. It names
// nothing of `ui/` or `views/`: the view registry is a state module (state/workbench/navigation/
// registry.ts), and the primitives' tooltip counter is made by the page root beside this object.

import { matchersFor } from '../sessions/terminal/pty/matchers.ts';
import {
    actingDebuggers,
    breakpointLanguages
} from '../../data/helpers/files/apps/tools/debuggers.ts';
import { languageOf } from '../../data/helpers/files/languages.ts';
import type { ClientState, TabScopeStore } from './shapes/client-state.ts';
import { createRegistry } from '../workbench/navigation/registry.ts';
import { createAgents } from '../sessions/agents.svelte.ts';
import { createChanges } from '../sessions/changes.svelte.ts';
import { createApps } from '../system/apps/apps.svelte.ts';
import { endingOf } from '../sessions/terminal/terminal-lists.ts';
import { createAppTools } from '../system/apps/tools/tools.svelte.ts';
import { themeNamed } from '../shared/words/appearance.ts';
import { createAppShell } from '../system/apps/shell/shell.svelte.ts';
import { pageCommandDeps, runPageCommand } from '../system/apps/shell/page-commands.ts';
import { appCommands } from '../system/apps/commands.ts';
import { createAudit } from '../system/findings/audit.svelte.ts';
import { createFindings } from '../system/findings/findings.svelte.ts';
import { createAccounts } from '../life/accounts.svelte.ts';
import { createCalendar } from '../life/calendar.svelte.ts';
import { createClock } from './clock.svelte.ts';
import { createDeposit } from '../system/deposit.svelte.ts';
import { createRecover } from '../system/machine/recover.svelte.ts';
import { createDocs } from '../system/docs.svelte.ts';
import { createDrag } from '../workbench/drag.svelte.ts';
import {
    caretHere,
    createEditorStatus,
    selectLineOnScreen,
    sessionFocusKeeper,
    sourceOnScreen
} from '../workbench/navigation/editor-status.svelte.ts';
import { createHeadings } from '../sources/explorer/sections/headings.svelte.ts';
import { createEntities } from './entities.svelte.ts';
import { createFeeds } from '../feeds/feeds.svelte.ts';
import { createFiles } from '../sources/files.svelte.ts';
import { cardTreePrefix } from '../sources/explorer/view/card-tree.ts';
import { limitDir } from '../sources/explorer/view/limit.ts';
import { createFolderPages } from '../workbench/layout/open/float/folder-opener.ts';
import { createFs } from '../sources/fs.svelte.ts';
import { fileNamed } from '../../data/helpers/files/paths.ts';
import { hubId, registryKeyOf, rootOf } from '../../data/helpers/hub-names.ts';
import { filesLineTyped } from '../sources/fs.ts';
import { createHpc } from '../system/machine/hpc/hpc.svelte.ts';
import { createProcesses } from '../system/machine/processes/processes.svelte.ts';
import { createSchedule } from '../system/machine/schedules/schedule.svelte.ts';
import { createInbox } from '../feeds/inbox.svelte.ts';
import { instanceMap, isInstanceOf, stateId, tabsOf } from '../workbench/layout/instance.ts';
import { fileOfTab } from '../workbench/navigation/pages.ts';
import { readsAsText, tabForFile, type TabMemory } from '../workbench/layout/index.ts';
import { terminalHost } from '../workbench/layout/tabs/terminal-host.ts';
import { renamedTabs } from '../workbench/layout/tabs/tab-names.ts';
import { pageOpen } from '../workbench/layout/saved/storage.ts';
import { createLatexActions } from '../sessions/latex/actions.ts';
import { createLatex, type LatexStore } from '../sessions/latex/latex.svelte.ts';
import type { Desktop } from '../shared/stores/desktop.ts';
import { createWindows } from '../workbench/layout/open/float/browser.ts';
import { createLayout } from '../workbench/layout.svelte.ts';
import { appsSettings } from '../../data/sources/config/settings/machine.ts';
import { createFormDraft } from '../forms/form-draft.ts';
import { createPages, pageDraftTarget } from '../forms/page-entry.ts';
import { createSettled } from '../forms/settled.svelte.ts';
import { projectDraftTarget } from '../forms/schema.ts';
import { createMemories } from '../life/pictures/memories.svelte.ts';
import { createWallpapers } from '../life/pictures/wallpapers.svelte.ts';
import { createNotices } from '../workbench/navigation/notices.svelte.ts';
import { createNoticeSources } from '../workbench/navigation/notice-sources.ts';
import { createPaletteSource } from '../workbench/palette-source.svelte.ts';
import { createPresent } from '../life/present.svelte.ts';
import { settingsUnsaved } from '../workbench/navigation/rail.ts';
import { createRailBadges } from '../workbench/rail-badges/rail-badges.svelte.ts';
import { createHistory } from '../workbench/history/history.svelte.ts';
import { createRepositories, DIFF_VIEW } from '../sources/repositories/repositories.svelte.ts';
import { heldDiff } from '../sources/repositories/diff/subject.ts';
import { createSelection } from '../workbench/selection.svelte.ts';
import { createExplorer, type MovedItems } from '../sources/explorer/ops.svelte.ts';
import { noteWait, pageNotes } from '../life/note-hooks.ts';
import { NO_NOTES_HOOKS } from '../sources/explorer/notes/note-moves.ts';
import { taggedHits } from '../sources/explorer/notes/note-index.ts';
import { createSearch } from '../sources/search/search.svelte.ts';
import { createLint } from '../system/machine/lint/lint.svelte.ts';
import { createClangd } from '../system/machine/lsp/clangd/clangd.svelte.ts';
import { createDocuments } from '../system/machine/lsp/documents.svelte.ts';
import {
    languageProblems,
    commandProblems,
    latexProblems,
    lintProblems
} from '../system/problem-sources.ts';
import { createProblems, problemTarget } from '../system/problems.svelte.ts';
import { openPlace, type PlaceOpener } from '../sessions/source/place.ts';
import { readRoots, readText } from '../sources/fs-transport.ts';
import { watchServedRoots } from '../shared/stores/served-roots.svelte.ts';
import { createLspEdits } from '../system/machine/lsp/edits.ts';
import { REFACTOR_VIEW, createRefactor } from '../system/machine/refactor/preview.svelte.ts';
import { isPrivateFile, workspaceFilePlace } from '../system/config/config-files.ts';
import { createWorkspaceSymbols } from '../system/machine/lsp/workspace-symbols.ts';
import { createLinkRewrite } from '../system/machine/refactor/link-rewrite.ts';
import { createLsp } from '../system/machine/lsp/lsp.svelte.ts';
import { createReferences } from '../system/machine/lsp/references.svelte.ts';
import { saveRulesOf } from '../workbench/navigation/editor-text.ts';
import { createSelectors } from './selectors.svelte.ts';
import { createClone } from '../sources/clone/clone.svelte.ts';
import { createCloneAfter } from '../sources/clone/clone-after.svelte.ts';
import { createSocket } from './socket.svelte.ts';
import { createAutosave } from '../sessions/source/autosave.svelte.ts';
import { loadForEdit, type SaveRules, type SourceDraft } from '../sessions/source/draft.ts';
import { createSource } from '../sessions/source/source.svelte.ts';
import { manifestOfProject } from '../sessions/source/write-files.ts';
import { createTerminals, terminalLabel } from '../sessions/terminals.svelte.ts';
import { createCommands } from '../sessions/terminal/commands/commands.svelte.ts';
import { createTranscripts } from '../sessions/transcript.svelte.ts';
import { createUi } from '../workbench/ui.svelte.ts';
import {
    createPageState,
    hearStateChannel,
    httpStateTransport,
    type StateTransport
} from '../shared/stores/page-state.svelte.ts';
import { createDebug } from '../system/machine/debug/debug.svelte.ts';
import { createUsageRefresh } from '../system/machine/usage/usage-refresh.svelte.ts';
import { createQueryScope } from './queries/tab-scope.ts';
import { createWrites } from './writes.svelte.ts';
import { createWebsite } from '../sessions/source/website.svelte.ts';
import { createGraphviz } from '../boards/structure/layout.ts';
import { createLatexReader } from '../sources/explorer/sections/outline.ts';

export type { ClientState, TabScopeStore };

/** Run something at the next drawn frame, or after a frame's time where nothing is drawn. */
function atFrame(run: () => void): void {
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => run());
    else setTimeout(run, 16);
}

/**
 * One client's stores, built in dependency order: a store is made after everything it reads, and is
 * handed those instances here. Nothing else wires one store to another. `transport` is the page
 * state's way to the server, the HTTP route unless a test hands a server of its own, and `memory`
 * where the browser tab keeps the workspace it last loaded, its session storage unless a test
 * hands its own.
 */
export function createClientState(
    desktop?: Desktop,
    float: string | null = desktop?.float ?? null,
    pageId = 'main',
    owner: string | null = desktop?.owner ?? null,
    transport?: StateTransport,
    memory?: TabMemory
): ClientState {
    // Every store that fetches an answer holds it in this one query client, and a store handed
    // `queries` is recorded where it is made, so a tab's copy replaces it (queries/tab-scope.ts).
    const { queries, withQueries, tabScope } = createQueryScope();
    const entities = createEntities();
    // What a write took is shown by the pages until the snapshot catches up: a held value is dated
    // by its record's channel version, and a removal ends at the build its answer names or later.
    const settled = createSettled(
        (key) =>
            entities.message(
                key.startsWith('page:leads:') || key.startsWith('page:radar:')
                    ? 'feeds'
                    : 'portfolio'
            )?.version ?? 0
    );
    entities.afterReceive(settled.heard);
    const paged = { snapshot: entities.portfolio, feeds: entities.feeds, reads: entities.reads };
    const pages = createPages(paged, settled);
    // The write path refuses a write over a file a source tab holds unsaved text of (or that the
    // unread roots leave unknown), and names a file a write carries only an id of out of the
    // snapshot and the change log; the source store and the change log are made after it, so both
    // are read when a write is made.
    const writes = createWrites(
        () => entities.config()?.config ?? null,
        (file) => source.unsavedFile(file.root, file.path),
        {
            primary: () => fs.primary(),
            hubs: () => fs.hubs(),
            workspaceFile: () => {
                const place = workspaceFilePlace(fs.workspaces());
                return place?.root == null ? null : { root: place.root, path: place.path };
            },
            projectManifest: (id) => manifestOfProject(entities.portfolio()?.entities.projects[id]),
            collectionFile: (hub, name) => {
                const held = entities.portfolio()?.entities.collections[hubId(hub, name)];
                return held === undefined
                    ? null
                    : fileNamed(held.file, fs.roots(), fs.primaryHub());
            },
            registryKey: (hub, registry) =>
                registryKeyOf(entities.config()?.hubs ?? null, hub, registry) ?? '',
            feeds: () => entities.feeds(),
            changeFile: (at) => {
                const file = changes.rows().find((row) => row.at === at)?.file;
                return file === undefined ? null : fileNamed(file, fs.roots(), fs.primaryHub());
            },
            unsavedUnknown: (file) => source.unsavedUnknown(file.root, file.path)
        },
        pages.settle
    );
    const socket = createSocket(entities, writes);
    // The arrangement, the view states and the debugger's record live in the server's state folder;
    // the page's copy hears other pages' saves on the `state` channel. An option a control sets is
    // written to the open workspace file; with none open, the page offers to save the workspace.
    const toServer = transport ?? httpStateTransport(writes);
    const pageState = createPageState(toServer, pageId, float !== null);
    hearStateChannel(pageState, entities);
    const ui = createUi({
        state: pageState,
        writes,
        inApp: desktop !== undefined,
        offers: () => appShell.offers(),
        workspaceFile: () => (fs.workspaces().loading ? null : fs.workspaces().open !== null),
        noWorkspace: () => sources.noWorkspace()
    });
    // A tab's close, a pane's close and a page's close forget the state of every instance they take
    // away, and the layout is the one store that knows an instance closed. The project cards an
    // instance draws keep their file trees in records under its id, so the layout is handed a
    // forget that takes those too, and the Search store lets go of a closed tab's requests.
    const layout = createLayout(
        {
            ...ui,
            clearInstanceState: (id: string) => {
                ui.clearInstanceState(id);
                ui.clearInstanceStates(cardTreePrefix(id));
                search.forgetSearch(id);
            }
        },
        pageState,
        () => entities.config()?.hubs ?? null,
        memory,
        float
    );
    const drag = createDrag(layout, desktop);
    const openTabs = () => layout.hosts().flatMap((host) => tabsOf(host.workbench.root));
    const clock = createClock();
    const changes = withQueries('changes', createChanges(queries, entities));
    const selection = createSelection();
    // The terminals store is handed the Terminal tabs of every page and float and the layout's ways
    // to change them (state/workbench/layout/tabs/terminal-host.ts), and keeps which tab owns which
    // terminal itself. The page of a popped-out window closes no tab for an ended terminal: the
    // main window's page does, once for every tab.
    const terminals = createTerminals(entities, socket, writes, {
        upkeep: float === null,
        ...terminalHost(layout, ui),
        selected: selection.selected,
        select: selection.select,
        hubRoot: () => fs.primaryHubFolder(),
        defaultFolder: async () => {
            const read = await fs.workspacesNow();
            const hub = read.hubs.find((one) => one.key === read.primary);
            return read.folders.find((one) => one.key === hub?.root)?.dir ?? read.home;
        },
        pageFolder: (page) => {
            const folder = layout.pageOf(page)?.folder;
            return folder === undefined ? null : limitDir(fs.roots(), folder);
        }
    });
    // A tab that reads a session follows the session's name. The main window's page writes it for
    // the tabs of every page and float.
    entities.afterReceive((message) => {
        if (message.channel !== 'sessions' || float !== null) return;
        const records = entities.payloadOf(message, 'sessions')?.records ?? [];
        for (const { id, state } of renamedTabs(openTabs(), records)) {
            layout.restateInstance(id, state);
        }
    });
    // A closed Terminal tab, pane or page, and a page reset that removes a tab, end the running
    // terminals the tab lists; the layout and the close questions ask the ui store, which asks the
    // terminals store through this registration.
    ui.registerTerminalOwner({
        running: terminals.runningOf,
        busy: terminals.busyOf,
        end: terminals.endTerminals
    });
    const agents = withQueries('agents', createAgents(queries));
    const files = withQueries(
        'files',
        createFiles(entities, queries, (id) => selectors.hubDirOf(id))
    );
    const fs = withQueries('fs', createFs(writes, entities, queries, layout.workspaceCarried));
    // Reopen Closed Tab starts a new shell in the folder a Terminal tab's shell ran in, and reads a
    // source tab's folder again to skip a file deleted or moved since the close.
    layout.hookClosed({
        cwdOf: (terminal) => terminals.terminalById(terminal)?.cwd ?? null,
        readFolder: (root, folder) =>
            fs.readListing(root, folder, { hidden: true, ignored: true }, true),
        startShell: (tab, folder) => void terminals.startInTab(tab, 'shell', folder)
    });
    /**
     * The roots a root key is resolved against on the page: the current workspace's roots only,
     * which are the ones the server's file route serves (`roots` of the open workspace,
     * server/files/workspace/open.ts). A key can name another folder in another workspace
     * (state/system/apps/instance.ts), so the roots of the other workspaces are never searched.
     */
    const servedRoots = (): { key: string; dir: string }[] => fs.roots();
    const docs = withQueries('docs', createDocs(entities, queries));
    const notices = createNotices(ui);
    /**
     * Show the Problems view with its list limited to one root: the view is opened or activated and
     * the root becomes the scope in its filter, which the reader dismisses from the view.
     */
    function showProblems(root: string): void {
        const id = layout.openView('problems');
        if (id === '') return;
        ui.setInstanceState(id, { ...instanceMap(ui.instanceState(id)), scope: root });
    }
    const latex: LatexStore = withQueries(
        'latex',
        createLatex(entities, terminals, fs, queries, writes, {
            notices,
            saveAll: async () => {
                for (const host of layout.hosts()) {
                    for (const tab of tabsOf(host.workbench.root)) {
                        const file = tab.view === 'source' ? fileOfTab(tab) : null;
                        if (file === null || !ui.unsaved(tab.id)) continue;
                        await source.saveSourceDraft(tab.id, file.root, file.path);
                    }
                }
            },
            openLog: (terminal) => {
                selection.select(terminal);
                terminals.showTerminal(terminal);
            },
            showProblems: (target) => {
                showProblems('root' in target ? target.root : latex.state(target).root);
            },
            again: async (terminal, restart) => {
                const answer = await (restart
                    ? commands.restart(terminal, true)
                    : commands.rerun(terminal));
                if ('ok' in answer && answer.ok) return { ok: true, id: answer.id, error: '' };
                return { ok: false, id: '', error: 'error' in answer ? answer.error : '' };
            }
        })
    );
    /** Bring the main window to the front: the app's, or this browser tab. */
    const focusMain = (): void =>
        desktop === undefined ? window.focus() : desktop.bridge.focusMain();
    const latexActions = createLatexActions({
        latex,
        layout,
        notices,
        float,
        pageId,
        owner,
        socket,
        jumpOf: (message) => entities.payloadOf(message, 'jump'),
        ownerOpen: pageOpen,
        focus: focusMain
    });
    const deposit = withQueries('deposit', createDeposit(queries, entities));
    const recover = withQueries('recover', createRecover(queries, writes, entities.recover));
    const transcripts = withQueries('transcripts', createTranscripts(queries));
    // The linters run on the files of the source tabs this page has mounted, and again when one of
    // them is saved.
    const lint = createLint({ writes, served: servedRoots });
    // A saved file may be a LaTeX file whose main builds on save, which the latex store decides,
    // and a file a linter takes is linted again.
    const saveRules = (id: string, draft: SourceDraft, root: string, path: string): SaveRules =>
        saveRulesOf(
            {
                options: selectors.editorOptions(),
                languages: selectors.languages(),
                paintLimit: selectors.paintLimit(),
                folders: () => fs.workspaces().folders,
                repoSettings: selectors.repoSettings
            },
            draft,
            root,
            path
        );
    const source = createSource(
        writes,
        ui,
        (root, path) => {
            fs.markText(root, path);
            void latex.onSaved(root, path);
            lint.saved(root, path);
        },
        {
            socket,
            rules: saveRules,
            kept: (id) => {
                const caret = editorStatus.statusOf(id)?.caret;
                return caret === null || caret === undefined ? [] : [caret];
            },
            roots: () => fs.roots(),
            served: () => readRoots(fs.workspaces())?.map((one) => one.key) ?? null,
            rootsFailed: () => fs.workspaces().error !== '',
            readsAsText: (id, root, path) => readsAsText(byKind, id, root, path, true)
        }
    );
    // What opening a file asks of the apps, read when it opens: the apps stores are made below.
    const opens = {
        holds: (root: string, path: string) => apps.holds(root, path),
        editorFor: (root: string, path: string) => appShell.opens.editorFor(root, path)
    };
    // What choosing a file's view by its kind reads: the file store, the apps, layout and tabs.
    const { readFileKind, readHeadKind } = fs;
    const byKind = { readFileKind, readHeadKind, opens, layout, source };
    const autosave = createAutosave({
        source,
        options: () => {
            const options = selectors.editorOptions();
            return options === null
                ? null
                : { autosave: options.autosave, autosaveDelay: options.autosaveDelay };
        },
        rules: saveRules,
        timers: {
            setTimeout: (run, ms) => setTimeout(run, ms),
            clearTimeout: (handle) => clearTimeout(handle as ReturnType<typeof setTimeout>)
        },
        note: (file) => noteWait(fs.roots(), file, entities.config()?.config)
    });
    if (typeof window !== 'undefined') autosave.followPage(window);
    // The pane asks the instance id whether a tab holds unsaved text before it closes it, and asks
    // the ui store rather than the source store, which the shell may not read.
    ui.registerUnsaved(source.sourceDirty);
    ui.registerGone(source.fileGone);
    ui.registerSaveBeforeClose(autosave.saveBeforeClose);
    ui.registerCloseSave((id) => (source.sourceDirty(id) ? autosave.saveAsked(id) : null));
    const feeds = createFeeds(entities);
    const hpc = createHpc(entities, writes);
    const processes = createProcesses(entities, {
        terminalById: terminals.terminalById,
        label: terminalLabel,
        sessionOf: terminals.sessionOfTerminal,
        endTerminals: terminals.endTerminals
    });
    const schedule = createSchedule(entities, { terminalById: terminals.terminalById, writes });
    const calendar = createCalendar(entities, writes, clock);
    const inbox = createInbox(entities, writes);
    const accounts = createAccounts(entities, writes, (view) => void layout.openView(view));
    const audit = createAudit(entities);
    const memories = withQueries('memories', createMemories(queries));
    const wallpapers = withQueries('wallpapers', createWallpapers(queries));
    const present = withQueries(
        'present',
        createPresent(entities, queries, writes.writeToken, fs.roots, fs.primaryHub)
    );
    // The Source Control views open a repository's file in the view its kind needs by the root the
    // file routes serve it under, and point the Repositories view at a commit by its state.
    const repositories = createRepositories(writes, terminals, layout, {
        served: servedRoots,
        tabFor: (file) => tabForFile(byKind, file),
        instanceState: ui.instanceState,
        setInstanceState: ui.setInstanceState
    });
    // The offer to rewrite Markdown links over moved items needs the language server and refactor
    // stores, which are made after the explorer; it is told what moved from the time it is made.
    let movedItems: MovedItems = () => undefined;
    let notesHooks = NO_NOTES_HOOKS;
    const explorer = createExplorer(
        writes,
        fs,
        {
            tabs: openTabs,
            restateInstance: layout.restateInstance,
            openView: (view: string) => layout.openView(view),
            showFolderInFiles: layout.showFolderInFiles
        },
        ui,
        source,
        (moves) => movedItems(moves),
        () => notesHooks
    );
    const search = createSearch(
        writes,
        ui,
        explorer,
        {
            open: repositories.openDiff,
            shown: () =>
                openTabs().some(
                    (tab) => tab.view === DIFF_VIEW && heldDiff(tab.state).replace !== undefined
                )
        },
        (tag, files) => taggedHits(fs.notes().hubs, tag, files),
        atFrame
    );
    const folders = createFolderPages({
        config: () => entities.config()?.config,
        roots: () => fs.roots(),
        project: (id) => entities.portfolio()?.entities.projects[id],
        layout
    });
    const usageRefresh = createUsageRefresh(entities, writes);
    const selectors = createSelectors(
        entities,
        layout,
        selection,
        docs.enginePlace,
        docs.enginePlaceSettled,
        fs.workspaces,
        fs.roots
    );
    const clone = createClone(writes, notices, {
        home: () => fs.workspaces().home,
        after: createCloneAfter(fs, notices)
    });
    const formDraft = createFormDraft(ui, {
        project: projectDraftTarget(
            selectors.projectOf,
            settled.overlay,
            selectors.waitedOn,
            (project) => selectors.manifestFields(project === null ? undefined : rootOf(project))
        ),
        page: pageDraftTarget(pages)
    });
    ui.registerUnsaved(formDraft.draftDirty);
    // A file browser's root or workspace line is text no save has taken, asked by the instance's
    // view.
    ui.registerUnsaved((id) => filesLineTyped(layout.instanceView(id), ui.instanceState(id)));
    // A Settings tab's rail list, typed field text or editor draft is work no write has taken,
    // asked against the config the page holds now; a text the tab marked refused is not.
    ui.registerUnsaved((id) =>
        settingsUnsaved(layout.instanceView(id), ui, id, entities.config()?.config)
    );
    const paletteSource = createPaletteSource(entities, feeds, {
        writes,
        layout,
        ui,
        readFileKind,
        opens,
        source,
        addFolders: explorer.addDroppedFolders
    });
    const editorStatus = createEditorStatus(
        (id) => layout.instanceView(id) !== undefined,
        typeof sessionStorage === 'undefined' ? null : sessionFocusKeeper()
    );
    const headings = createHeadings();
    const lsp = createLsp(socket);
    const lspEdits = createLspEdits({
        tabs: openTabs,
        draft: source.sourceDraft,
        edit: source.editSourceDraft,
        read: loadForEdit,
        askHeld: lsp.askHeld,
        publishTabs: lsp.publishTabs,
        write: explorer.lspEdit,
        roots: () => fs.roots(),
        withheld: (place) => isPrivateFile(place, fs.roots(), fs.workspaces().home)
    });
    notesHooks = pageNotes(fs, source, layout, autosave, notices, lspEdits, openTabs);
    const refactor = createRefactor({
        lspEdits,
        show: () => void layout.openView(REFACTOR_VIEW)
    });
    movedItems = createLinkRewrite({
        askLinks: lsp.askLinks,
        drafts: () => openTabs().map((tab) => source.sourceDraft(tab.id)),
        submit: refactor.submit,
        say: (message) => void notices.post(message, { tone: 'warning' })
    });
    const documents = createDocuments();
    const workspaceSymbols = createWorkspaceSymbols(async (root, path) => {
        const file = await readText(root, path);
        return file.error === '' ? file.text : null;
    });
    const references = createReferences(ui);
    const clangd = createClangd();
    const commands = withQueries(
        'commands',
        createCommands({
            entities,
            writes,
            queries,
            notices,
            terminals,
            onScreen: () => sourceOnScreen(layout.activeInstance(), editorStatus.statusOf),
            focusedSource: () => editorStatus.focused(),
            matchers: (job) =>
                matchersFor(job.matchers ?? [], job.app?.app, entities.apps()?.rows ?? []),
            gitRoots: selectors.gitRoots,
            served: servedRoots,
            openFile: (repo, path, line) => repositories.openFile(repo, path, line),
            askLatex: latex.holdAgain
        })
    );
    // Write the website refuses a press over a generated file a source tab holds unsaved text of,
    // as the write path does, and approves its command as the command form approves one.
    const website = createWebsite({
        writes,
        config: () => entities.config()?.config ?? null,
        snapshot: entities.portfolio,
        look: {
            primary: () => fs.primary(),
            hubs: () => fs.hubs(),
            unsavedUnknown: (file) => source.unsavedUnknown(file.root, file.path)
        },
        heldUnsaved: (file) => source.unsavedFile(file.root, file.path),
        approve: commands.approve,
        terminal: (id) => terminals.terminalById(id)
    });
    // A root that leaves the served roots takes its command diagnostics, its LaTeX states and its
    // lint rows with it. The change is read from the fs store's workspaces, the one state the
    // served roots are made of, and only between two reads of them (`readRoots` is null while they
    // load or failed).
    watchServedRoots(
        () => readRoots(fs.workspaces()),
        (roots) => {
            commands.forgetOutside(roots);
            latex.forgetOutside(roots);
            lint.forgetOutside(roots);
        }
    );
    // The problems the page knows of: the language servers' diagnostics, the errors project
    // commands printed, the LaTeX builds' errors and warnings and the linters' findings. F8 steps
    // from the source tab on screen, or else the one focused last, and leaving a tab tells it its
    // editor lost the keyboard.
    const placeOpener: PlaceOpener = {
        layout: {
            openView: layout.openView,
            keepPreview: layout.keepPreview,
            holds: (tab) =>
                layout
                    .hosts()
                    .some((host) =>
                        tabsOf(host.workbench.root).some((one) =>
                            isInstanceOf(one, 'source', stateId(tab))
                        )
                    )
        },
        source
    };
    const problems = createProblems({
        here: () => caretHere(layout.activeInstance(), editorStatus, layout.instanceLayoutState),
        open: (row, { kept, focus, leaving }) => {
            const target = problemTarget(row);
            if (target === null) return;
            if (leaving !== null) autosave.blurred(leaving);
            openPlace(placeOpener, focus ? target : { ...target, focus: false }, kept);
        },
        show: showProblems
    });
    problems.register(languageProblems(documents));
    problems.register(commandProblems(commands, servedRoots));
    problems.register(latexProblems(latex));
    problems.register(lintProblems(lint));
    const registry = createRegistry(layout);
    const findings = createFindings({
        entities,
        audit,
        pageFindings: () => [...registry.refused(), ...present.findings()],
        roots: fs.roots,
        hubs: fs.hubs,
        primaryHub: fs.primaryHub,
        workspaces: fs.workspaces,
        muteFinding: writes.muteFinding
    });
    const railBadges = createRailBadges(entities, feeds, hpc, calendar, inbox, problems, selectors);
    const debug = withQueries(
        'debug',
        createDebug({
            state: pageState,
            entities,
            writes,
            queries,
            notices,
            commands,
            terminalById: terminals.terminalById,
            showTerminal: (id) => terminals.showTerminal(id),
            stopTerminal: terminals.stopTerminal,
            onScreen: () => sourceOnScreen(layout.activeInstance(), editorStatus.statusOf),
            focusedSource: () => editorStatus.focused(),
            gitRoots: selectors.gitRoots,
            served: servedRoots,
            openFile: (repo, path, line) => repositories.openFile(repo, path, line),
            debugTabs: () => {
                const taken = breakpointLanguages(entities.apps()?.rows ?? []);
                const languages = selectors.languages();
                return openTabs().flatMap((tab) => {
                    const file = tab.view === 'source' ? fileOfTab(tab) : null;
                    if (file === null || !taken.includes(languageOf(file.path, languages))) {
                        return [];
                    }
                    return [{ id: tab.id, ...file, dirty: ui.unsaved(tab.id) }];
                });
            },
            breakpointLanguages: () => breakpointLanguages(entities.apps()?.rows ?? []),
            languageOf: (path) => languageOf(path, selectors.languages()),
            debuggers: () => actingDebuggers(entities.apps()?.rows ?? []),
            draft: source.sourceDraft,
            saveDraft: source.saveSourceDraft,
            openView: (view) => void layout.openView(view),
            focusEditor: (file, line) =>
                selectLineOnScreen(layout.activeInstance(), editorStatus, file, line),
            focusWindow: focusMain
        })
    );
    // The notifications the channels and the writes post: a session that starts waiting, a job
    // that ends, an update task the tray offers whose results land, each heard once per message
    // the entities store keeps, a write that does not land, heard from the writes store, a save of
    // the page state the server refused, and the offer to save the workspace an option without a
    // file to go to makes.
    const sources = createNoticeSources(notices, {
        openSession: (id, title) =>
            void layout.openView('session-detail', { session: id, label: title }, undefined, {
                keep: true
            }),
        openView: (view) => void layout.openView(view),
        offered: schedule.offered,
        saveWorkspace: () => ui.requestPalette(':workspace-save ')
    });
    entities.afterReceive(sources.heard);
    writes.onUnwritten(sources.unwritten);
    pageState.onRefused(sources.stateRefused);
    // A view registered with no catalogue group, or that says `opened`, is one opened for something
    // (a project, a document, a file, a session), and the layout lands it apart from a page's tool
    // views. The registry is built over the layout, so the layout is told the rule once both exist.
    layout.registerOpened(
        (view) => registry.viewFor(view)?.group === '' || registry.viewFor(view)?.opened === true
    );
    // A view whose registration says `unique` is held once: the layout shows the instance a page or
    // float holds instead of opening a second, and the rule reaches it the same way.
    layout.registerUnique((view) => registry.viewFor(view)?.unique === true);
    // A view whose registration says `dock` opens the first time on an edge or in the Files pane.
    layout.registerPlaced((view) => registry.viewFor(view)?.dock ?? null);
    const appTools = createAppTools({
        payload: entities.appTools,
        rows: () => entities.apps()?.rows ?? [],
        languageMap: selectors.languages,
        post: writes.postCommand,
        say: (message) => void notices.post(message, { tone: 'error' }),
        frame: atFrame,
        activeTerminal: () => {
            const shown = terminals.terminalById(selection.selectedTerminal());
            return shown?.app === undefined ? null : { app: shown.app, id: shown.id };
        }
    });
    const apps = createApps({
        entities,
        writes,
        socket,
        commands: appCommands({ commands, served: servedRoots, primary: fs.primaryHub }),
        ui,
        registry,
        layout,
        notices,
        settings: () => appsSettings(entities.config()?.config ?? {}),
        served: servedRoots,
        projectOf: selectors.projectOf,
        pageId,
        ending: (id) => endingOf(id, terminals.terminals(), entities.debug()),
        unsavedFile: (root, path) => source.unsavedFile(root, path),
        saveAll: autosave.saveEvery,
        showTerminal: (terminal, preserveFocus) =>
            terminals.showTerminal(terminal, '', preserveFocus),
        hideTerminal: terminals.hideTerminal,
        pageCommand: (id, args) =>
            Promise.resolve(
                runPageCommand(
                    pageCommandDeps({
                        ui,
                        themeNamed: (text) => themeNamed(text, appShell.offers()),
                        views: registry.views,
                        openView: layout.openView,
                        projectOf: selectors.projectOf
                    }),
                    id,
                    args
                )
            )
    });
    // A custom editor's tab is saved by its frame, and the save took when the frame cleared its
    // mark.
    ui.registerCloseSave((id) =>
        apps.dirty(id) ? apps.save(id).then(() => !apps.dirty(id)) : null
    );
    const appShell = createAppShell({
        entities,
        post: writes.postCommand,
        notices,
        pageId,
        requests: apps.requests,
        frameItems: apps.frameItems,
        scmItems: appTools.scm.statusItems,
        picture: (app, path) => {
            const row = apps.rowOf(app);
            return row === undefined ? '' : apps.srcOf(row, path);
        },
        runInTab: apps.runInTab,
        holds: apps.holds,
        fileOfTab
    });
    const windows = createWindows({
        ...{ layout, desktop, notices, socket, entities },
        ...{ float, pageId, owner, focusMain }
    });
    return {
        desktop,
        float,
        pageId,
        owner,
        windows,
        graphviz: createGraphviz(),
        latexReader: createLatexReader(),
        entities,
        writes,
        pageState,
        socket,
        ui,
        layout,
        drag,
        clock,
        changes,
        selection,
        terminals,
        commands,
        debug,
        agents,
        files,
        fs,
        docs,
        latex,
        latexActions,
        deposit,
        recover,
        transcripts,
        source,
        autosave,
        formDraft,
        pages,
        settled,
        feeds,
        hpc,
        processes,
        schedule,
        calendar,
        inbox,
        accounts,
        findings,
        website,
        memories,
        wallpapers,
        present,
        repositories,
        search,
        explorer,
        folders,
        usageRefresh,
        selectors,
        clone,
        railBadges,
        history: createHistory(layout, editorStatus, source, float),
        paletteSource,
        editorStatus,
        headings,
        lsp,
        lspEdits,
        refactor,
        workspaceSymbols,
        documents,
        problems,
        lint,
        references,
        clangd,
        notices,
        registry,
        apps,
        appShell,
        appTools,
        tabScope
    };
}
