<script module lang="ts">
    // Layer 3, view registration. The Sessions tab is the Explorer's fourth, after Deposits. Its
    // badge is how many sessions the list draws as needing input, an archived one left out, its
    // count, drawn in amber where its row of `counts` says; a list limited to a folder carries the
    // same count, the view's. It hands Focus's Needs attention each of those sessions.
    import type { ViewRegistration } from '$lib/state/workbench/navigation/registry';
    import { countText } from '$lib/state/workbench/rail-badges/rail-badges';

    export const registration: ViewRegistration = {
        id: 'session-list',
        label: 'sessions.rail_title',
        glyph: 'sessions.rail_glyph',
        group: 'explorer',
        order: 3,
        badge: (client) => countText(client.railBadges.sessionInputCount()),
        countPart: (client) => ({
            count: client.railBadges.sessionInputCount(),
            tone: 'amber'
        }),
        attention: (client) => client.railBadges.sessionLines()
    };
</script>

<script lang="ts">
    // Layer 3, view. The Sessions tab, built as Repositories is: New, the filter menu and the
    // search box in its header, then a fold headed Sessions that holds the list, at most ten rows
    // tall and scrolled inside itself, and under the fold the sections of the session the tab
    // follows (views/shared/sessions/sections/SessionSections.svelte) and the Customizations
    // section. The pane scrolls all of it. The tab keeps the session it shows as a Session tab does
    // (state/workbench/selection.svelte.ts `keepShown`), follows a session's terminal to its
    // session, and leaves the sections as they were for a terminal with no session. With no
    // session to follow the sections are not drawn and Customizations stays.
    //
    // The list is one tree (ui/tree/TreeView.svelte), so it is one stop of the focus order: the
    // fold's head, the group rows and the rows under them are its rows (session-list.ts `listRows`)
    // and the arrows walk them, scrolling a row into the fold. It holds the sessions grouped by
    // workspace, in the order of the open workspace's folders (state/sessions/folds.ts
    // `listGroups`), then the group "Update tasks" of the sessions update tasks started, each
    // named by its task and the group drawn only while it holds one, then every terminal Oculus
    // started with each by-hand terminal (list-rows.svelte.ts builds them all). A line across
    // the whole width of the pane stands under the fold, between the list and the sections after
    // it: the first of the session's sections, or Customizations when no session is followed, is
    // told it stands under the line (`divided`) and draws no line across its own head's top edge.
    //
    // A session's title is typed in one of two fields: in place of its row's title in the list, or
    // in place of the title row's value in Details. The tab keeps one `TitleField` naming the one
    // that is open (views/shared/sessions/sections/title-field.ts), so opening one closes the
    // other.
    //
    // A press on a session picks it and shows its terminal or transcript in the page's Terminal
    // tab. A terminal row shows its terminal in the Terminal tab that owns it, on whichever page,
    // or, for one no tab owns (its tab was closed, or a task, a hook or LaTeX started it, or it is
    // by hand), in the Terminal tab of the page on screen; `Open in its own pane` moves it into a
    // new Terminal tab beside it. New shows the composer in the tab of the page that holds a typed
    // prompt, else in the page's Terminal tab. On a page with no Terminal tab a press and New open
    // one in the page's documents pane.
    //
    // A list a workbench limited to a folder (state/sources/explorer/view/limit.ts) holds the
    // sessions and terminals that work in the folder or are filed into it, with the line "In
    // root/folder" and the control that lists every session again. New there starts in the folder.
    //
    // A workspace's group is named as the workspace picker names its folder (place-names.ts): a hub
    // of the open workspace by the name the workspace file gives it, any other folder by its last
    // segment, and two groups that would read the same by the folders above them.
    //
    // The filter and the search text are kept in the instance's state, so a list comes back as it
    // was left. The filter's menu has three sections, State, Agent and Last active, the last one
    // choice at a time. The marks a row menu sets are session-marks.svelte.ts's.
    //
    // The list holds the sessions the server has read: the newest batch, and every older one a page
    // asked for. A filter that needs older sessions reads them in one request before it draws, the
    // list saying it is reading meanwhile, as before the first scan has answered. While older ones
    // wait and the filter would show them, a row "Show older" ends the list, alone when the list
    // holds no row, and reads the next batch (older-batches.svelte.ts).

    import Empty from '$lib/ui/frame/Empty.svelte';
    import Menu from '$lib/ui/menu/Menu.svelte';
    import Pane from '$lib/ui/frame/Pane.svelte';
    import Search from '$lib/ui/controls/text/Search.svelte';
    import Toolbar from '$lib/ui/frame/toolbar/Toolbar.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import TreeItem from '$lib/ui/tree/TreeItem.svelte';
    import TreeSection from '$lib/ui/tree/TreeSection.svelte';
    import TreeView from '$lib/ui/tree/TreeView.svelte';
    import type { TreeNav } from '$lib/ui/tree/tree-keys';
    import FolderLine from '$lib/views/shared/links/FolderLine.svelte';
    import SessionSections from '$lib/views/shared/sessions/sections/SessionSections.svelte';
    import {
        titleToWrite,
        type TitleField,
        type TitleFields
    } from '$lib/views/shared/sessions/sections/title-field';
    import { usePaneFold } from '$lib/views/shared/card/pane-fold';
    import { limitDir, limitOf, withLimit } from '$lib/state/sources/explorer/view/limit';
    import { servesRoot } from '$lib/state/sources/fs-transport';
    import type { GroupedSession } from '$lib/state/client/selectors.svelte';
    import {
        LIST_ACTIVE,
        LIST_AGENTS,
        LIST_STATES,
        listFilterOf,
        sessionRows,
        type ListFilter
    } from '$lib/state/sessions/folds';
    import { toggled } from '$lib/state/shared/lists/lists';
    import type { Terminal } from '$lib/state/sessions/terminals.svelte';
    import { t } from '$lib/state/shared/words/text';
    import { instanceMap } from '$lib/state/workbench/layout';
    import type { ViewProps } from '$lib/state/workbench/navigation/registry';
    import { followedSession, keepShown } from '$lib/state/workbench/selection.svelte';
    import Customizations from './Customizations.svelte';
    import SessionWorkspace from './SessionWorkspace.svelte';
    import TerminalRows from './TerminalRows.svelte';
    import ResumeQuestion from '$lib/views/shared/sessions/sections/ResumeQuestion.svelte';
    import {
        LIST_FOLD,
        OLDER_ROW,
        filterGroups,
        foldOfRow,
        listRows,
        saysEmpty,
        sessionsInFolder
    } from './session-list';
    import { useListRows } from './list-rows.svelte';
    import { useOlderBatches } from './older-batches.svelte';
    import { createSessionMarks } from './session-marks.svelte';
    import { useState } from '$lib/state/client/use';
    import { defaultAgent } from '$lib/state/shared/words/appearance';

    const {
        agents: { exportSession },
        fs: { roots, workspaces },
        layout: { instanceLayoutState, openView, restateInstance },
        selection: { select, selected, selectedTerminal },
        selectors: { sessionById, sessionsByWorkspace },
        clock: { minuteNow, startMinuteClock },
        ui: { instanceState, setInstanceState },
        terminals: {
            composeAt,
            composeIn,
            forkTerminal,
            moveToNewTab,
            openSession,
            resumeTerminal,
            sessionOfTerminal,
            showTerminal,
            stopTerminal
        },
        writes: { writeSession }
    } = useState();

    let { instance }: ViewProps = $props();

    const fold = usePaneFold();

    /** The session the selection names: its own id, or the session its terminal runs, if any. */
    const pickedSession = $derived.by(() => {
        const terminal = selectedTerminal();
        return terminal === null ? selected() : (sessionOfTerminal(terminal)?.id ?? null);
    });
    /** The session the sections under the fold show. */
    const followed = $derived(
        sessionById(followedSession(instanceLayoutState(instance.id), pickedSession))
    );
    keepShown({
        state: () => instanceLayoutState(instance.id),
        selected: () => pickedSession,
        shown: () => followed?.id ?? null,
        write: (state) => restateInstance(instance.id, state)
    });

    const marks = createSessionMarks({
        rows: () => sessionRows(sessionsByWorkspace(true)),
        write: writeSession
    });
    const { archived, top } = marks;
    let failure = $state('');
    let arming = $state('');
    /** The title field open in the tab, the list's or Details', and for which session. */
    let titleField = $state<TitleField>(null);
    /** The row whose title is typed in the list, and the empty string for none. */
    const renaming = $derived(titleField?.where === 'list' ? titleField.session : '');
    const fields: TitleFields = {
        get open() {
            return titleField;
        },
        set: (next: TitleField) => (titleField = next)
    };
    // A row's age moves between publishes, so the minute the page is in is read as state.
    $effect(startMinuteClock);
    const now = $derived(minuteNow());

    const filter = $derived(listFilterOf(instanceState(instance.id)));
    /** The folder a workbench limits this list to, and its absolute path; null when not served. */
    const folder = $derived(limitOf(instanceState(instance.id)));
    const dir = $derived(folder === null ? null : limitDir(roots(), folder));
    /** The agent New and Customizations take while none is chosen, or null before the settings. */
    const startAgent = $derived(defaultAgent());
    const tree = $derived(
        folder === null
            ? sessionsByWorkspace(true)
            : sessionsInFolder(sessionsByWorkspace(true), dir)
    );
    /** The older sessions: the Show older row, and the request the filter needs before it draws. */
    const batches = useOlderBatches({ filter: () => filter, now: () => now });
    /** The groups, the update tasks' group, the terminals and the rows the tree walks. */
    const rows = useListRows({
        tree: () => tree,
        filter: () => filter,
        archived,
        top,
        dir: () => dir,
        limited: () => folder !== null,
        open: fold.open,
        now: () => now,
        older: () => batches.shown
    });
    /** The rows the tree walks: the fold's head alone while the list says it is reading. */
    const keyRows = $derived(batches.reading ? listRows([], fold.open, false) : rows.keyRows);
    const filtered = $derived(
        filter.states.length > 0 ||
            filter.agents.length > 0 ||
            filter.active !== 'any' ||
            filter.query.trim() !== ''
    );
    /**
     * What the list says when it holds no row: the filter, a folder no root holds, or nothing; and
     * what it says while it reads the sessions, before the first scan and while the filter needs
     * older ones.
     */
    const emptyWords = $derived.by(() => {
        if (folder !== null && !servesRoot(workspaces(), folder.root)) {
            return t('sessions.folder_gone', folder.root);
        }
        if (batches.reading) return t('sessions.state_reading');
        return filtered ? t('sessions.filter_empty') : t('sessions.state_empty');
    });

    function write(next: Partial<ListFilter>): void {
        setInstanceState(instance.id, {
            ...instanceMap(instanceState(instance.id)),
            ...filter,
            ...next
        });
    }

    /** A pick in the filter menu: a state or an agent kept or let go, or the Last active choice. */
    function picked(id: string, group?: string): void {
        if (group === 'state') {
            const state = LIST_STATES.find((one) => one === id);
            if (state !== undefined) write({ states: toggled(filter.states, state) });
        } else if (group === 'agent') {
            const agent = LIST_AGENTS.find((one) => one === id);
            if (agent !== undefined) write({ agents: toggled(filter.agents, agent) });
        } else if (group === 'active') {
            const active = LIST_ACTIVE.find((one) => one === id);
            if (active !== undefined) write({ active });
        }
    }

    /**
     * Start a new session: the composer in the tab of the page on screen that holds a typed prompt,
     * else in its Terminal tab, which keeps the terminals it owns, or in a new Terminal tab in the
     * documents pane when the page has none. The workbench's `n` key does the same.
     */
    function newSession(): void {
        if (dir === null) composeIn(undefined, true);
        else if (startAgent !== null) {
            void composeAt({ cwd: dir, agent: startAgent, documents: true, asNew: true });
        }
    }

    /**
     * A press on a session: it is the selection, so the sections follow it, and it shows in the
     * page's Terminal tab, or in a new one in the documents pane when the page has none.
     */
    function pick(row: GroupedSession): void {
        select(row.id);
        openSession({ session: row.id, label: row.title, press: true, documents: true });
    }

    /** Take the folder away from this list: it lists every session again. */
    function clearFolder(): void {
        setInstanceState(instance.id, withLimit(instanceState(instance.id), null));
    }

    async function stop(entry: Terminal): Promise<void> {
        if (arming !== entry.id) {
            arming = entry.id;
            return;
        }
        arming = '';
        failure = '';
        const answer = await stopTerminal(entry.id);
        if (!answer.ok) failure = answer.error;
    }

    /** The session of Remote Control whose resume the reader is asked about, or null. */
    let moving = $state.raw<GroupedSession | null>(null);

    /** Resume a session, `end` once the reader agreed that Remote Control's program ends. */
    async function resume(row: GroupedSession, end = false): Promise<void> {
        failure = '';
        if (row.remote && !end) {
            moving = row;
            return;
        }
        const answer = await resumeTerminal(row.tool, row.id, end);
        if (!answer.ok) {
            failure = answer.error;
            return;
        }
        select(answer.id);
        showTerminal(answer.id);
    }

    async function fork(row: GroupedSession): Promise<void> {
        failure = '';
        const answer = await forkTerminal(row.tool, row.id);
        if (!answer.ok) {
            failure = answer.error;
            return;
        }
        select(answer.id);
        showTerminal(answer.id);
    }

    /** Flip one mark, and say so when its write did not land. */
    async function mark(
        row: GroupedSession,
        field: 'hidden' | 'top',
        next: boolean
    ): Promise<void> {
        failure = '';
        if (await marks.set(row, field, next)) return;
        failure = field === 'hidden' ? t('sessions.archive_failed') : t('sessions.top_failed');
    }

    /**
     * The list's title field closed: with the text Enter took, written as the title and an empty
     * one clearing it, or with null for Escape, which writes nothing.
     */
    async function renamed(row: GroupedSession, text: string | null): Promise<void> {
        titleField = null;
        const next = text === null ? null : titleToWrite(text, row.title);
        if (next === null) return;
        failure = '';
        const answer = await writeSession(row.id, { title: next });
        if (!answer.ok) failure = t('sessions.rename_failed');
    }

    function action(id: string, row: GroupedSession): void {
        if (id === 'top') void mark(row, 'top', !top(row));
        else if (id === 'archive') void mark(row, 'hidden', !archived(row));
        else if (id === 'fork') void fork(row);
        else if (id === 'export') {
            if (!exportSession(row.id)) failure = t('sessions.export_failed');
        } else if (id === 'pinned')
            openView('session-detail', { session: row.id, label: row.title }, undefined, {
                keep: true
            });
        else if (id === 'transcript') {
            select(row.id);
            openSession({ session: row.id, label: row.title });
        } else if (id === 'resume') void resume(row);
    }
</script>

{#snippet tools()}
    <Toolbar label={t('sessions.list_toolbar')} overflow>
        <ToolButton
            label={t('sessions.new_session')}
            title={t('sessions.new_session_title')}
            glyph="expand"
            compact
            bare
            onclick={newSession}
        />
        <span class="filter" data-list-filter>
            <Menu
                label={t('sessions.filter')}
                glyph="search"
                compact
                bare
                placement="down"
                align="right"
                items={[]}
                groups={filterGroups(filter)}
                onpick={(id: string, _event: MouseEvent, group?: string) => picked(id, group)}
            />
        </span>
    </Toolbar>
{/snippet}

{#snippet bar()}
    <Toolbar label={t('sessions.list_bar')}>
        <Search
            fill
            value={filter.query}
            placeholder={t('sessions.search')}
            oninput={(value: string) => write({ query: value })}
        />
        {#if folder !== null}
            <FolderLine
                text={folder.path === ''
                    ? t('sessions.in_root', folder.root)
                    : t('sessions.in_folder', folder.root, folder.path)}
                clear={t('sessions.clear_scope')}
                title={t('sessions.clear_scope_title')}
                onclear={clearFolder}
            />
        {/if}
    </Toolbar>
{/snippet}

<Pane title={t('sessions.rail_title')} toolbar={tools} {bar} tinted>
    <div class="list" data-instance={instance.id}>
        {#if failure !== '' || batches.failure !== ''}
            <div class="failure" data-list-failure>
                <Empty error message={failure !== '' ? failure : batches.failure} />
            </div>
        {/if}
        <TreeView
            label={t('sessions.rail_title')}
            rows={keyRows}
            ontoggle={(id: string) => fold.toggle(foldOfRow(id))}
        >
            {#snippet children(nav: TreeNav)}
                <TreeSection
                    label={t('sessions.rail_title')}
                    id={LIST_FOLD}
                    {nav}
                    count={rows.held}
                    open={fold.open(LIST_FOLD)}
                    ontoggle={() => fold.toggle(LIST_FOLD)}
                >
                    <li class="fold" role="none" tabindex="-1" data-session-fold>
                        {#if saysEmpty(batches.reading, rows.held === 0, batches.shown)}
                            <Empty message={emptyWords} glyph={t('sessions.empty_glyph')} />
                        {:else}
                            {#each rows.groups as group (group.key)}
                                <SessionWorkspace
                                    {group}
                                    nameOf={rows.nameOf(group)}
                                    {nav}
                                    {now}
                                    {renaming}
                                    isArchived={archived}
                                    topOf={top}
                                    onaction={action}
                                    onpick={pick}
                                    onrename={(row: GroupedSession) =>
                                        (titleField = { where: 'list', session: row.id })}
                                    onrenamed={(row: GroupedSession, text: string | null) =>
                                        void renamed(row, text)}
                                />
                            {/each}
                            <TerminalRows
                                entries={rows.panes}
                                {nav}
                                {now}
                                {arming}
                                onstop={stop}
                                onpinned={(entry: Terminal) => moveToNewTab(entry.id)}
                            />
                        {/if}
                        {#if !batches.reading && batches.shown}
                            <TreeItem
                                label={t('sessions.show_older')}
                                id={OLDER_ROW}
                                {nav}
                                level={2}
                                depth={1}
                                onclick={batches.more}
                            />
                        {/if}
                    </li>
                </TreeSection>
            {/snippet}
        </TreeView>
        <div class="divider" aria-hidden="true"></div>
        {#if followed !== null}
            <SessionSections owner={instance.id} record={followed} {fields} divided />
        {/if}
        {#if startAgent !== null}
            <Customizations owner={instance.id} divided={followed === null} {startAgent} />
        {/if}
    </div>
</Pane>

<ResumeQuestion
    session={moving}
    onconfirm={() => {
        const row = moving;
        moving = null;
        if (row !== null) void resume(row, true);
    }}
    oncancel={() => (moving = null)}
/>

<style>
    /* The pane scrolls the fold, the sections and Customizations together. */
    .list {
        display: flex;
        flex-direction: column;
        min-width: 0;
        font-size: var(--fs-sm);
    }

    /* At most ten rows tall, scrolling inside itself, and no Tab stop of its own: the tree is one.
       No row sticks to its top, so a row an arrow moves to is scrolled wholly into it. */
    .fold {
        max-height: calc(10 * var(--tree-row) * var(--text-scale, 1));
        overflow: auto;
    }

    /* The line between the list and the sections, across the whole width of the pane: through the
       side padding of the pane's body (ui/frame/Pane.svelte). The section head right after it
       draws no line of its own, so one line stands there; the heads after that keep theirs. */
    .divider {
        flex: none;
        height: 1px;
        margin: 0 -12px;
        background: var(--line);
    }

    .failure {
        flex: none;
        padding: 0 8px 4px;
    }

    .filter {
        display: inline-flex;
    }

    :global(body.rice:where(:not(.rice-sans))) .list {
        font-family: var(--font-mono);
    }
</style>
