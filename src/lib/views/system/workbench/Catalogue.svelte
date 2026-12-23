<script module lang="ts">
    // Layer 3, view registration. The Views catalogue follows Account setup in the System page's
    // group.
    import type { ViewRegistration } from '$lib/state/workbench/navigation/registry';
    export const registration: ViewRegistration = {
        id: 'catalogue',
        label: 'views.catalogue',
        glyph: 'views.catalogue_glyph',
        group: 'views',
        order: 2
    };
</script>

<script lang="ts">
    // Layer 3, view. Every view there is, every hub document of `docs:` and every document of
    // Oculus's own folder a rail page's arrangement shows, under the heading of the group each
    // belongs to (a rail page's, headed by its rail button's label, or Float, the group of
    // `nav_groups`, for the views of the shipped float), with the key that
    // opens it and its live badge. A press opens the entry on the page the reader was on before
    // this one, where a view lands there, and shows that page; a shift-press opens it in a pane
    // beside, on that same page. With no page before this one, which is a load straight onto it,
    // the entry opens on the first rail page. An entry that is a unique view a page or float holds
    // is shown where it is held by either press, whatever page that is, and no page is shown on the
    // way.
    //
    // An entry is also opened on the page the catalogue is on. Dragged onto a pane there it opens
    // where it was dropped, through the drag every tab takes, and each entry's right-click menu
    // offers Open on this page and Open beside on this page, which is the keyboard's way to the
    // same two places. A view the page does not hold yet never covers the catalogue: asked for in
    // its own pane, it opens in another pane of the page, or beside the catalogue when its pane is
    // the page's only one. A view the page already holds is shown where it is by the menu, its
    // place in its strip kept, in the catalogue's own pane too. A unique view another page or a
    // float holds is shown there by the menu, and a drop carries it to where it is dropped.
    //
    // The catalogue is one explorer tree (ui/tree/TreeView.svelte), drawn as the Pages view draws
    // its pages: each group a thin heading (ui/tree/TreeSection.svelte) with its glyph, its label
    // and its key chord at the line's right end, and each view, document and Add app from folder
    // one explorer row (ui/tree/TreeItem.svelte) with its glyph, its name, and right after the name
    // the key that opens it, muted, and its live badge. A group folds by its label under `folded`
    // of the pane's state, through the pane's folds (views/shared/card/pane-fold.ts), so two groups
    // of one label fold together. A view an app contributes is listed under the title of its
    // container, drawn as a heading of the same kind nested in its group over the run of views
    // that share it, folding under the group's label and the title.
    //
    // The sections and the keys are the fold of state/workbench/navigation/catalogue.ts, the same
    // one the shell's keyboard counts its chords over, so the key drawn beside an entry is the key
    // that opens it.
    //
    // An app's right-click menu also offers Disable, Disable (Workspace), Enable, Enable
    // (Workspace) and, for a machine app, Remove, each asking first when other apps or files are
    // involved. The Apps group starts with the Apps view (views/apps/Apps.svelte), which lists and
    // manages the apps with the same choices, and ends with Add app from folder, which is drawn
    // when the group has no app too.

    import ContextMenu from '$lib/ui/menu/ContextMenu.svelte';
    import Chip from '$lib/ui/controls/Chip.svelte';
    import type { MenuItem } from '$lib/ui/menu/menu-items';
    import Pane from '$lib/ui/frame/Pane.svelte';
    import TreeItem from '$lib/ui/tree/TreeItem.svelte';
    import TreeSection from '$lib/ui/tree/TreeSection.svelte';
    import TreeView from '$lib/ui/tree/TreeView.svelte';
    import type { TreeNav } from '$lib/ui/tree/tree-keys';
    import AskConfirm from '$lib/views/shared/writes/AskConfirm.svelte';
    import type { Ask } from '$lib/views/shared/writes/ask';
    import {
        APPS_GROUP,
        arrange,
        catalogueIds,
        catalogueRows,
        endsWithAdd,
        runKey,
        sectionRuns,
        docPick,
        docState,
        groupGlyph,
        heldDocState,
        keyOf,
        onCataloguePage,
        railOrder,
        readChord,
        listedViews,
        readGroups,
        type DocEntry,
        type Section
    } from '$lib/state/workbench/navigation/catalogue';
    import { chordDocs, railPages } from '$lib/state/workbench/navigation/rail';
    import { THRESHOLD, type Point } from '$lib/state/workbench/drag.svelte';
    import { t } from '$lib/state/shared/words/text';
    import {
        badgeOf,
        registrationGlyph,
        registrationLabel,
        type Registration,
        type ViewProps
    } from '$lib/state/workbench/navigation/registry';
    import { useState } from '$lib/state/client/use';
    import { usePaneFold } from '$lib/views/shared/card/pane-fold';

    const client = useState();
    const {
        apps,
        drag: { startView },
        entities: { config },
        layout: {
            currentPage,
            heldInstance,
            openAway,
            openBeside,
            openNextTo,
            openRailPage,
            openView,
            pageAround,
            previousPage,
            switchPage
        },
        registry: { views },
        selectors: { engineAtSettled }
    } = client;

    let { instance }: ViewProps = $props();

    /** The folds of the groups, by label, kept in the pane's state. */
    const fold = usePaneFold();

    /** The view a configured hub document opens in, one instance per path. */
    const DOC_VIEW = 'doc';

    const merged = $derived(config()?.config);
    const groups = $derived(readGroups(merged));
    /** The engine documents the rail pages' arrangements show, then the `docs:` entries. */
    const docs = $derived(chordDocs(merged));
    const listed = $derived(listedViews(views()));
    const sections = $derived(arrange(listed, groups, docs));
    const order = $derived(railOrder(listed, groups, readChord(merged?.direct_chord), docs));

    /**
     * The group the apps are listed under, and whether a section lists a view of it: an app's
     * view, or the Apps view the group starts with. A group no section lists is drawn below with
     * Add app from folder alone.
     */
    const appsGroup = $derived(groups.find((group) => group.id === APPS_GROUP));
    const appsListed = $derived(sections.some(endsWithAdd));
    let asked: Ask | null = $state(null);

    /** The ids of a group's head, a run's head, a view's row, a document's row and Add app's. */
    const { head: headId, run: runId, view: viewId, doc: docId, add: addId } = catalogueIds;

    /** The rows as the keyboard walks them: each head, then the rows under it while it is open. */
    const keyRows = $derived(
        catalogueRows(sections, fold.open, appsListed ? undefined : appsGroup?.label)
    );

    /** The hover words of one entry: its name and, when a chord reaches it, the key. */
    function hint(label: string, pick: string): string {
        const key = keyOf(order, pick);
        return key === '' ? label : t('workbench.catalogue_key', label, key);
    }

    /**
     * Show the page an entry opens on. From the System page, the page the reader was on
     * before it, or the first rail page, made from its arrangement when it is not made yet, when
     * there was none; from the System page in a float, the page on screen; from any other page the
     * catalogue was moved onto, that page itself. A page in a float is gone to in its float, and
     * the entry opens there. A unique view a page or float holds shows no target: opening it goes
     * to where it is held.
     */
    function showTarget(view: string): void {
        if (heldInstance(view) !== null) return;
        const page = pageAround(instance.id);
        if (!onCataloguePage(page.rail, railPages(merged), registration.id)) return;
        const screen = currentPage().id;
        const back = page.id === screen ? previousPage() : screen;
        if (back !== null) {
            switchPage(back);
            return;
        }
        const first = railPages(merged).at(0);
        if (first !== undefined) openRailPage(first.page, first.label, first.node);
    }

    /**
     * A plain press opens the view where a view lands on the target page; a shift-press opens it in
     * a pane beside there. A unique view a page or float holds is shown where it is held by either
     * press. A press that ends a drag is the drop's, not a click.
     */
    function open(view: string, state: unknown, event: MouseEvent): void {
        if (dragged(event)) return;
        showTarget(view);
        if (event.shiftKey) openBeside(view, state);
        else openView(view, state);
    }

    /**
     * A press on a document row shows the tab that any page or float already holds over the
     * document, by either press, and otherwise opens it as `open` does.
     */
    async function openDoc(entry: DocEntry, event: MouseEvent): Promise<void> {
        const held = heldDocState(
            entry,
            await engineAtSettled(entry.root ?? ''),
            (id) => heldInstance(DOC_VIEW, id) !== null
        );
        if (held === null) {
            open(DOC_VIEW, docState(entry), event);
        } else if (!dragged(event)) {
            openView(DOC_VIEW, held, undefined, { held: true });
        }
    }

    /** The two items of an entry's right-click menu. */
    const HERE = 'here';
    const BESIDE = 'beside';
    const hereItems: MenuItem[] = [
        { id: HERE, label: t('workbench.catalogue_open_here') },
        { id: BESIDE, label: t('workbench.catalogue_open_beside') }
    ];

    /** The items of an entry's menu: the two places it opens, and for an app its choices. */
    function itemsOf(view: string): MenuItem[] {
        const row = apps.rowOf(view);
        if (row === undefined) return hereItems;
        return [...hereItems, ...apps.choices(row).map(({ id, label }) => ({ id, label }))];
    }

    /** A pick of an entry's menu: where to open it, or a choice about the app. */
    function picked(view: string, pick: string): void {
        if (pick === HERE || pick === BESIDE) openHere(view, undefined, pick);
        else void apps.pick(view, pick, (question) => (asked = question));
    }

    /**
     * Open an entry on the page the catalogue is on: in a pane other than the catalogue's, or in a
     * new pane beside the catalogue.
     */
    function openHere(view: string, state: unknown, pick: string): void {
        const page = pageAround(instance.id).id;
        if (pick === BESIDE) openNextTo(view, state, page, instance.id);
        else openAway(view, state, page, instance.id);
    }

    /** Where the last press on an entry went down, which tells a click from a drag's release. */
    let pressedAt: Point | null = null;

    /**
     * A press on an entry may grow into a drag: the drag store arms it past the threshold, and a
     * pane it is then dropped on opens the view there.
     */
    function press(view: string, state: unknown, label: string, event: PointerEvent): void {
        if (event.button !== 0) return;
        pressedAt = { x: event.clientX, y: event.clientY };
        startView(view, state, label, pressedAt, instance.id);
    }

    /** Whether the click that follows a press was the end of a drag rather than a click. */
    function dragged(event: MouseEvent): boolean {
        const from = pressedAt;
        pressedAt = null;
        if (from === null || event.detail === 0) return false;
        return Math.hypot(event.clientX - from.x, event.clientY - from.y) >= THRESHOLD;
    }
</script>

<!-- The box every view has; this one draws its rows straight into it, so it asks for the tint. -->
<Pane title={t('views.catalogue')} tinted>
    <div class="view" data-instance={instance.id} data-catalogue>
        <p class="hint">{t('workbench.catalogue_hint')}</p>
        <TreeView label={t('views.catalogue')} rows={keyRows}>
            {#snippet children(nav: TreeNav)}
                <!-- Keyed by position: two config groups may carry the same label. -->
                {#each sections as section, at (at)}
                    {#if section.label === null}
                        <ul class="top" role="none">
                            <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                            {@render entries(section, at, nav, null)}
                        </ul>
                    {:else}
                        {@const label = section.label}
                        <TreeSection
                            {label}
                            id={headId(at)}
                            {nav}
                            glyph={groupGlyph(section)}
                            open={fold.open(label)}
                            ontoggle={() => fold.toggle(label)}
                            showActions
                        >
                            <!-- The group's key chord, words rather than a control, drawn always
                                 at the head's right end. -->
                            {#snippet actions()}
                                {#if section.chord !== undefined}
                                    <span class="key" data-group-chord>{section.chord}</span>
                                {/if}
                            {/snippet}
                            <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                            {@render entries(section, at, nav, label)}
                        </TreeSection>
                    {/if}
                {/each}
                {#if !appsListed && appsGroup !== undefined}
                    <TreeSection
                        label={appsGroup.label}
                        id={headId(sections.length)}
                        {nav}
                        glyph={appsGroup.glyph}
                        open={fold.open(appsGroup.label)}
                        ontoggle={() => fold.toggle(appsGroup.label)}
                    >
                        <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                        {@render addApp(sections.length, nav, 2)}
                    </TreeSection>
                {/if}
            {/snippet}
        </TreeView>
    </div>
</Pane>
<AskConfirm asking={asked} onclose={() => (asked = null)} />

<!-- The rows of one section: its views, each run sharing a container's title under a heading of
     its own, then its documents, then Add app from folder for the Apps group. `label` is the
     group's, null for the views no group heads, whose rows stand at the tree's top. -->
{#snippet entries(section: Section, at: number, nav: TreeNav, label: string | null)}
    {@const level = label === null ? 1 : 2}
    {#each sectionRuns(section) as run, place (place)}
        {#if run.title === ''}
            {#each run.items as view (view.id)}
                <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                {@render viewRow(view, at, nav, level)}
            {/each}
        {:else}
            {@const key = runKey(label ?? '', run.title)}
            <li class="run" role="none">
                <TreeSection
                    label={run.title}
                    id={runId(at, place)}
                    {nav}
                    {level}
                    noTopLine
                    open={fold.open(key)}
                    ontoggle={() => fold.toggle(key)}
                >
                    {#each run.items as view (view.id)}
                        <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                        {@render viewRow(view, at, nav, level + 1)}
                    {/each}
                </TreeSection>
            </li>
        {/if}
    {/each}
    {#each section.docs as entry (docPick(entry))}
        {@const key = keyOf(order, docPick(entry))}
        {@const state = docState(entry)}
        {#snippet keyed()}
            <span class="key">{key}</span>
        {/snippet}
        <li
            class="entry"
            role="none"
            data-doc={entry.path}
            onpointerdown={(event) => press(DOC_VIEW, state, entry.label, event)}
        >
            <ContextMenu
                label={entry.label}
                items={hereItems}
                onpick={(pick: string) => openHere(DOC_VIEW, state, pick)}
            >
                <TreeItem
                    label={entry.label}
                    glyph={t('views.doc_glyph')}
                    id={docId(at, entry)}
                    {nav}
                    {level}
                    depth={level - 2}
                    title={hint(entry.label, docPick(entry))}
                    detail={key === '' ? undefined : keyed}
                    onclick={(event: MouseEvent) => void openDoc(entry, event)}
                />
            </ContextMenu>
        </li>
    {/each}
    {#if endsWithAdd(section)}
        <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
        {@render addApp(at, nav, level)}
    {/if}
{/snippet}

<!-- One view's row: its glyph and name, then the key that opens it muted and its live badge, both
     right after the name. A drag starts on the row; a press on it opens the view. -->
{#snippet viewRow(view: Registration, at: number, nav: TreeNav, level: number)}
    {@const badge = badgeOf(view, client)}
    {@const key = keyOf(order, view.id)}
    {@const label = registrationLabel(view)}
    {@const badged = badge.glyph !== '' || badge.text !== ''}
    {#snippet keyed()}
        <span class="after">
            {#if key !== ''}
                <span class="key">{key}</span>
            {/if}
            {#if badged}
                <span class="badge" title={badge.title} aria-hidden="true">
                    <Chip label={badge.text} glyph={badge.glyph} tone={badge.tone} filled />
                </span>
            {/if}
        </span>
    {/snippet}
    <li
        class="entry"
        role="none"
        data-view={view.id}
        onpointerdown={(event) => press(view.id, undefined, label, event)}
    >
        <ContextMenu
            {label}
            items={itemsOf(view.id)}
            onpick={(pick: string) => picked(view.id, pick)}
        >
            <TreeItem
                {label}
                glyph={registrationGlyph(view)}
                id={viewId(at, view.id)}
                {nav}
                {level}
                depth={level - 2}
                title={hint(label, view.id)}
                detail={key === '' && !badged ? undefined : keyed}
                onclick={(event: MouseEvent) => open(view.id, undefined, event)}
            />
        </ContextMenu>
    </li>
{/snippet}

{#snippet addApp(at: number, nav: TreeNav, level: number)}
    <li class="entry" role="none" data-view="add-app">
        <TreeItem
            label={t('apps.menu_add')}
            glyph={t('apps.add_glyph')}
            id={addId(at)}
            {nav}
            {level}
            depth={level - 2}
            onclick={() => void apps.addFromPanel()}
        />
    </li>
{/snippet}

<style>
    /* The view grows with what it holds and the pane body scrolls it, as the Pages view's does. */
    .view {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 8px 12px 16px;
    }

    .hint {
        margin: 0;
        color: var(--muted-txt, var(--muted));
        font-size: var(--fs-sm);
    }

    /* The key that opens an entry and a group's chord, muted in the number font. */
    .key {
        font-family: var(--font-num);
        font-size: var(--fs-xs);
        color: var(--muted-txt, var(--muted));
    }

    /* A row's own space is where a drag starts, so the pointer says it can be carried. */
    .entry {
        cursor: grab;
        user-select: none;
    }

    .run {
        min-width: 0;
    }

    /* The rows of the views no group heads, at the tree's top. */
    .top {
        margin: 0;
        padding: 0;
        list-style: none;
    }

    /* The key and the badge stand together right after the name, as the catalogue's entries draw
       them, 4px apart. */
    .after {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        min-width: 0;
    }

    .badge {
        display: inline-flex;
    }
</style>
