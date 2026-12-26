<script module lang="ts">
    // Layer 3, view registration. One board component draws every project board view: the page
    // reads the views out of the merged config's `boards:` (state/boards/board/presets.ts
    // `boardViews`) and registers them with this component (routes/views.ts `registerBoards`),
    // which gives each its count hooks here. A board's tab counts its cards and, in the row's tone,
    // its cards in each row of `categories` in config/catalogs/vocab.yml that holds one; the rail,
    // where the board's row of `counts` says `rail: true`, gets the count of its cards in the rows
    // carrying `rail: true`, in the colour `rail_color` of vocab.yml gives, and 0 when none is in
    // such a row.
    //
    // The Awaiting box's board, a record's board and a tag's board are the component's own views,
    // registered once like any module's: a name of the Focus board's Awaiting box opens the first
    // for that name, a count button of a record's page the second for that record and a press on a
    // tag of a card the third for that tag, so none is listed in the view catalogue or has count
    // hooks, and the page keeps the three registered through every push of `boards:`
    // (routes/views.ts `registerBoards`).
    import { AWAITING_VIEW, RECORD_VIEW, TAG_VIEW, type BoardView } from '$lib/state/boards/board';
    import type { ViewRegistration } from '$lib/state/workbench/navigation/registry';

    export const registration: ViewRegistration[] = [
        {
            id: AWAITING_VIEW,
            label: 'views.awaiting_board',
            glyph: 'views.awaiting_board_glyph',
            group: '',
            order: 0,
            listed: false
        },
        {
            id: RECORD_VIEW,
            label: 'views.record_board',
            glyph: 'views.record_board_glyph',
            group: '',
            order: 0,
            listed: false
        },
        {
            id: TAG_VIEW,
            label: 'views.tag_board',
            glyph: 'views.tag_board_glyph',
            group: '',
            order: 0,
            listed: false
        }
    ];

    /** The registrations of the board views given, each with its count hooks. */
    export function boardRegistration(views: readonly BoardView[]): ViewRegistration[] {
        return views.map((view) => ({
            ...view,
            badge: (client) => client.railBadges.boardBadge(view.id),
            badgeTitle: (client) => client.railBadges.boardBadgeTitle(view.id),
            badgeCells: (client) => client.railBadges.boardCells(view.id),
            countPart: (client) => client.railBadges.boardRail(view.id)
        }));
    }
</script>

<script lang="ts">
    // Layer 3, view. The project board: cards or a list, under a bar of two lines and a header. It
    // is registered once per key of `boards:`, and reads which board it is from the instance it was
    // mounted as, so every board tab is one component here, titled by the name its registration
    // carries. A board holds every project its keys in `boards:` meet, so one project may be on
    // several.
    //
    // The Awaiting box's board is the same component under a view of its own: one tab per name of
    // the box, its state the row, the name, the title (`label`) and the Focus filter of the press
    // (state/boards/focus/filter.ts `AwaitingTab`), holding exactly the projects the name counts
    // under that filter, worked out from the live portfolio each time it is drawn (`awaitingTake`,
    // `awaitingPreset`), so a project that stops waiting leaves it. It offers no New project, and a
    // tab opened with no such state says so.
    //
    // A record's board is the same component under a view of its own: one tab per record and kind
    // of board, its state the record, the kind of board and the title (`label`,
    // state/boards/record-board.ts `RecordTab`), holding exactly the record's projects, or a
    // person's projects waiting on them, worked out from the live portfolio each time it is drawn
    // (`recordIds`, `recordPreset`). It offers no New project, and a tab opened with no record, or
    // for a record that is gone, says the record is gone.
    //
    // A tag's board is the same component under a view of its own: one tab per tag, its state the
    // tag and the title (`label`, state/boards/structure/tag-board.ts `TagTab`), holding every
    // project of every hub that has the tag, finished ones included, worked out from the live
    // portfolio each time it is drawn (`tagIds`, `tagPreset`). It offers no New project. A tag no
    // project has is said by its title, and a tab opened with no tag says how one is opened.
    //
    // The header holds New project, Cards and List (views/shared/forms/bar/ModeButtons.svelte), the
    // one in force pressed, Full titles, pressed while the board draws full titles, and, in list
    // mode, Columns, a menu that shows or hides each cell of the list, Project always shown. A
    // board offers New project, written with its tier and its `role:` keys, only when its rule
    // takes the project that write makes (state/boards/board/new-project.ts), so Archive, which
    // takes done work, offers none with the shipped boards. The bar is the shared board bar
    // (views/shared/forms/bar/BoardBar.svelte), which the Present view draws too. Line 1 of the bar
    // is the search, the stale, deadline and waiting toggles, and the group buttons, those of
    // `LINE_FACETS` on the line and the rest, Tier among them, in More; line 2 the slices, each the
    // projects of one category at one stage or form, how many projects are shown, and Clear all.
    // While a person is marked as the user, the bar draws the Role group and Mine only, and a card
    // whose lead is the user carries the Lead badge; Mine only, on by default, is applied only
    // where one of the board's projects is one it does not keep, and drawn disabled elsewhere.
    // Without a `self` it draws none of them. While the workspace has more than one hub, line 1
    // draws the Hub group after Venue and Waiting on, a project's hub being its `root`; with one
    // hub it draws none, and a hub picked earlier narrows nothing.
    //
    // Every card is drawn closed; its title, its Open project page action and Enter on the
    // keyboard cursor open the project page beside the board (ProjectCard.svelte).
    //
    // The cards and the list are laid out in sections, one per row of `categories` holding a
    // project, in the list's order, and an "other" section last for the projects in no row, each
    // headed by the category's label in its colour with its count
    // (ui/controls/heads/GroupHead.svelte), which draws the section, its heading that stays at the
    // top of the pane while the section scrolls under it, and its fold; a press on the fold control
    // folds the section, which the board remembers under `folded` of its state, written with the
    // rest of that state through the folds of state/shared/page/folds.ts (`stateFolds`). A
    // section's cards go pinned first, then by its row's `sort:`, as `cardSections` orders them, on
    // a board and on the Awaiting box's tab alike. A board whose `cards:` says `grid` draws its
    // cards and its list as one section with no heading, in the board's order. The cards are drawn
    // in the shared card grid (views/shared/card/record/CardGrid.svelte), the list as one table per
    // section (views/boards/projects/BoardList.svelte).
    //
    // It joins nothing and counts nothing itself: the projects come from the board selector already
    // joined, the bar's filter (the saved state as read, the facets, the slices, the groups and the
    // projects shown) is one pure function, state/boards/board/filter-menu.ts `boardFilter`, and
    // the counts on the controls and the columns are the other pure functions of
    // state/boards/board/; each facet's counts are taken over the projects the search, the toggles
    // and the other facets leave, and the counts on the controls over the board's projects before
    // any filter. New project opens a collection's Add (`collectionAsk` of
    // views/shared/forms/entry/entry-add.ts) over the projects collection of each hub the board
    // offers it in, asking the projects schema's fields with the board's tier and the user in the
    // board's role given, then "Give it a folder" and the Folder. The card is
    // views/shared/card/project/ProjectCard.svelte, since views/boards/project/Project.svelte draws
    // the same one.

    import Menu from '$lib/ui/menu/Menu.svelte';
    import Pane from '$lib/ui/frame/Pane.svelte';
    import Surface from '$lib/ui/frame/Surface.svelte';
    import Toolbar from '$lib/ui/frame/toolbar/Toolbar.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import GroupHead from '$lib/ui/controls/heads/GroupHead.svelte';
    import Card from '../../shared/card/project/ProjectCard.svelte';
    import CardGrid from '../../shared/card/record/CardGrid.svelte';
    import SaidBody from '../../shared/writes/SaidBody.svelte';
    import BoardBar from '../../shared/forms/bar/BoardBar.svelte';
    import ModeButtons from '../../shared/forms/bar/ModeButtons.svelte';
    import BoardList from './BoardList.svelte';
    import AddAsk from '../../shared/forms/entry/AddAsk.svelte';
    import { collectionAsk, type Ask } from '../../shared/forms/entry/entry-add';
    import {
        boardFilter,
        cardSections,
        listCells,
        newProjectTier,
        pickCell,
        searchWords,
        tagWords,
        type BoardItem,
        type BoardMode,
        type BoardState
    } from '$lib/state/boards/board';
    import { awaitingTabOf, awaitingTake } from '$lib/state/boards/focus/filter';
    import { recordIds, recordTabOf } from '$lib/state/boards/record-board';
    import { tagIds, tagTabOf } from '$lib/state/boards/structure/tag-board';
    import { stateFolds } from '$lib/state/shared/page/folds';
    import { cardCursor, storedState } from '$lib/state/workbench/layout/instance';
    import { hubList } from '$lib/state/shared/page/hubs';
    import { projectHolders, projectsKeyOf } from '$lib/state/shared/page/hub-lists';
    import { t } from '$lib/state/shared/words/text';
    import { toneOf, vocabOf } from '$lib/state/shared/words/tones';
    import { registrationLabel, type ViewProps } from '$lib/state/workbench/navigation/registry';
    import { useState } from '$lib/state/client/use';

    const client = useState();
    const {
        clock: { minuteNow, startMinuteClock },
        entities: { portfolio },
        fs: { primary, hubs: hubPlaces },
        registry,
        selectors: {
            board,
            boardPreset,
            boardStats,
            configMap,
            hubVocabs,
            idsBoardPreset,
            offersNewProject,
            projectSchema,
            selfNamed,
            selfPeople,
            staleLag
        },
        ui: { instanceState, setInstanceState }
    } = client;

    let { instance }: ViewProps = $props();

    /** Whether this tab is the Awaiting box's board, and the name it was opened for, if any. */
    const transient = $derived(instance.view === AWAITING_VIEW);
    const awaiting = $derived(transient ? awaitingTabOf(instance.state) : null);
    /** The hubs the Hub group lists, none while the workspace has one hub. */
    const hubs = $derived(hubList(hubPlaces(), primary()));

    // The Awaiting box's board counts its projects with the minute clock, as the Focus page does.
    $effect(() => (transient ? startMinuteClock() : undefined));

    /** The projects the Awaiting box's name counts now, none for a tab opened for no name. */
    const awaited = $derived.by(() => {
        const snapshot = portfolio();
        if (awaiting === null || snapshot === null) return [];
        const scope = { self: selfPeople(), hubs, wordsOf: vocabOf, lists: hubVocabs() };
        return awaitingTake(snapshot, configMap(), minuteNow(), awaiting, scope);
    });
    /** Whether this tab is a record's board, and the record it was opened for, if any. */
    const recordView = $derived(instance.view === RECORD_VIEW);
    const record = $derived(recordView ? recordTabOf(instance.state) : null);
    /** The projects the record's tab holds now, null for no record or for one that is gone. */
    const recorded = $derived.by(() => {
        const snapshot = portfolio();
        return record === null || snapshot === null ? null : recordIds(snapshot, record);
    });
    /** Whether this tab is a tag's board, and the tag it was opened for, if any. */
    const tagView = $derived(instance.view === TAG_VIEW);
    const tag = $derived(tagView ? tagTabOf(instance.state) : null);
    /** The projects that have the tab's tag now, null for no tag or with no portfolio yet. */
    const tagged = $derived.by(() => {
        const snapshot = portfolio();
        return tag === null || snapshot === null ? null : tagIds(snapshot, tag);
    });
    const preset = $derived.by(() => {
        if (transient) return idsBoardPreset(AWAITING_VIEW, awaited);
        if (recordView) return idsBoardPreset(RECORD_VIEW, recorded ?? []);
        if (tagView) return idsBoardPreset(TAG_VIEW, tagged ?? []);
        return boardPreset(instance.view);
    });
    const cursor = $derived(cardCursor(instance.state));
    const items = $derived(board(preset));
    const lag = $derived(staleLag());
    /** The bar's filter over the board's projects, read from the saved state. */
    const filter = $derived.by(() => {
        const saved = instanceState(instance.id);
        return boardFilter(items, preset, selfNamed(), hubs, saved, lag, tagWords(portfolio()));
    });
    const held = $derived(filter.held);
    const shown = $derived(filter.shown);
    const grid = $derived(preset.cards === 'grid');
    const sections = $derived(cardSections(shown, preset));
    const folded = $derived(new Set(held.folded));
    /** The presses that fold and unfold a section, by its category's key. */
    const folds = stateFolds(
        () => held.folded,
        (folded) => write({ folded })
    );
    const cells = $derived(listCells(preset.columns, held.columns));
    /** The counts on the controls, over the board's projects before any filter. */
    const strip = $derived(boardStats(items));

    /** What the last write on this board answered, shown under the toolbar until the next one. */
    let said = $state('');

    /** The Add box of New project while it is open. */
    let asking = $state<Ask | null>(null);
    /** Whether the board takes the project its New project writes, so it draws the button. */
    const offersNew = $derived(offersNewProject(preset));

    /**
     * The Add of New project: over the hubs whose words the board's rule takes the project in,
     * with the board's tier in each and its roles.
     */
    function newProjectAsk(): Ask {
        const hubs = hubPlaces()
            .map((one) => one.key)
            .filter((key) => offersNewProject(preset, key));
        const vocabs = hubVocabs();
        const held = projectHolders(vocabs, hubs, (hub) => projectSchema(hub));
        const key = projectsKeyOf(vocabs, primary() ?? '');
        return collectionAsk(client, key, undefined, t('board.new_project_ask'), {
            held,
            message: t('board.new_project_ask'),
            board: {
                tierOf: (hub: string) =>
                    newProjectTier(preset.rule, preset.words(hub === '' ? undefined : hub).config),
                roles: preset.rule.roles
            }
        });
    }

    /**
     * Today, for the deadline badge. It is read when the board is opened and not again, so a page
     * left open across midnight counts the day it was opened on until it is reloaded.
     */
    const now = Date.now();

    function write(next: Partial<BoardState>): void {
        setInstanceState(instance.id, storedState({ ...held, ...next }, ['more']));
    }

    /** Draw the cards or the list; a press on the mode in force changes nothing. */
    function setMode(mode: BoardMode): void {
        if (held.mode !== mode) write({ mode });
    }

    /** Draw one card's long description whole, or cut it to its clamp again. */
    function toggleMore(id: string): void {
        const open = held.more.includes(id);
        write({ more: open ? held.more.filter((one) => one !== id) : [...held.more, id] });
    }

    /**
     * The board's own name, the one its registration carries, read from its `label:`; the name of
     * an Awaiting box's, a record's or a tag's board is the title its state carries.
     */
    function title(): string {
        if (awaiting !== null) return awaiting.label;
        if (record !== null) return record.label;
        if (tag !== null) return tag.label;
        const registered = registry.viewFor(instance.view);
        return registered === undefined ? instance.view : registrationLabel(registered);
    }

    /** The label a card and a row carry: the short handle in short mode, else the full title. */
    function label(item: BoardItem): string {
        const short = item.project.short;
        if (held.labels === 'full' || short === undefined || short === '') {
            return item.project.title;
        }
        return short;
    }

    /**
     * What the project's own tab is called in the strip: the short handle whenever there is one.
     */
    function tabLabel(item: BoardItem): string {
        const short = item.project.short;
        return short === undefined || short === '' ? item.project.title : short;
    }

    /**
     * What an empty board says: an Awaiting tab opened for no name, a record's tab for no record or
     * one that is gone, a tag's tab for no tag or one no project has, and every other board, a
     * filter that leaves none among them, that it holds no project.
     */
    function emptyWords(): string {
        if (transient && awaiting === null) return t('board.awaiting_none');
        if (recordView && recorded === null) return t('board.record_gone');
        if (tagView && tag === null) return t('board.tag_none');
        if (tag !== null && tagged?.length === 0) return t('board.tag_empty', tag.label);
        return t('board.empty');
    }

    /** A section's words: its category's label, or "other" for the projects in no category. */
    function sectionTitle(key: string, words: string): string {
        return key === '' ? t('board.section_other') : words;
    }
</script>

{#snippet card(item: BoardItem)}
    <Card
        {item}
        {now}
        cursor={cursor === item.id}
        more={held.more.includes(item.id)}
        onmore={() => toggleMore(item.id)}
        label={label(item)}
        tab={tabLabel(item)}
        staleLag={lag}
        onsaid={(answer: string) => (said = answer)}
    />
{/snippet}

{#snippet projects(part: BoardItem[])}
    {#if held.mode === 'list'}
        <Surface>
            <BoardList items={part} {cells} {label} />
        </Surface>
    {:else}
        <CardGrid>
            {#each part as item (item.id)}
                <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                {@render card(item)}
            {/each}
        </CardGrid>
    {/if}
{/snippet}

{#snippet tools()}
    <Toolbar label={t('board.toolbar')} overflow>
        {#if offersNew}
            <ToolButton
                bare
                glyph="add"
                label={t('board.new_idea')}
                title={t('board.new_idea_tip')}
                active={asking !== null}
                onclick={() => (asking = newProjectAsk())}
            />
        {/if}
        <ModeButtons mode={held.mode} onmode={setMode} />
        <ToolButton
            bare
            glyph="full_titles"
            label={t('board.full_titles')}
            pressed={held.labels === 'full'}
            onclick={() => write({ labels: held.labels === 'full' ? 'short' : 'full' })}
        />
        {#if held.mode === 'list'}
            <Menu
                label={t('board.columns')}
                glyph="sliders"
                compact
                bare
                placement="down"
                align="right"
                items={cells.map((cell) => ({
                    id: cell.key,
                    label: cell.label,
                    checked: cell.shown,
                    disabled: cell.key === 'title',
                    title: cell.key === 'title' ? t('board.columns_always', cell.label) : cell.label
                }))}
                onpick={(key: string) =>
                    write({ columns: pickCell(preset.columns, held.columns, key) })}
            />
        {/if}
    </Toolbar>
{/snippet}

{#snippet bar()}
    <BoardBar {filter} stats={strip} placeholder={searchWords(preset)} {write} />
{/snippet}

<Pane title={title()} toolbar={tools} {bar}>
    <div class="board" data-instance={instance.id} data-board={preset.id}>
        <SaidBody
            {said}
            empty={shown.length === 0}
            message={emptyWords()}
            glyph={t('board.empty_glyph')}
        >
            {#if grid}
                <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                {@render projects(shown)}
            {:else}
                <div class="sections">
                    {#each sections as section (section.key)}
                        <GroupHead
                            data-category={section.key}
                            label={sectionTitle(section.key, section.label)}
                            open={!folded.has(section.key)}
                            ontoggle={() => folds.toggle(section.key)}
                            tone={section.color === '' ? undefined : toneOf(section.color)}
                            count={section.items.length}
                        >
                            <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                            {@render projects(section.items)}
                        </GroupHead>
                    {/each}
                </div>
            {/if}
        </SaidBody>
    </div>
</Pane>

<AddAsk ask={asking} onclose={() => (asking = null)} />

<style>
    /* The sections of the cards or the list, one per category, 14px apart. */
    .sections {
        display: flex;
        flex-direction: column;
        gap: 14px;
    }

    /* The terminal shape: the folder's name is the only monospace text in a card by default, so
       under the rice themes the whole card follows it rather than mixing two faces. */
    :global(body.rice:where(:not(.rice-sans))) .board {
        font-family: var(--font-mono);
    }
</style>
