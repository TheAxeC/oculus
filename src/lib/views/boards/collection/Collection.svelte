<script module lang="ts">
    // Layer 3, view registration. The generic collection component registers each collection view
    // the page is given at the place its `collections:` entry names, with its label and glyph
    // (registration.ts).
    import { registration } from './registration';

    export { registration };
</script>

<script lang="ts">
    // Layer 3, view. One collection file as its own tab: the bar under the header (a project
    // board's two lines, drawn by views/shared/forms/bar/FilterBar.svelte and SliceLine.svelte), an
    // Add that asks the new entry's fields and opens its page, and its entries as one card each in
    // the shared card grid (views/shared/card/record/CardGrid.svelte) or, with List pressed in the
    // toolbar (the Cards and List buttons of views/shared/forms/bar/ModeButtons.svelte), as one
    // table (EntryList.svelte) whose columns the toolbar's Columns menu shows and hides. The pane
    // draws no title line (`titled: false`), since the tab's label names the view. Each hub's
    // entries are drawn in their collection's order (state/boards/collection/ `cardOrder`): the
    // pinned ones first, then by the `sort:` of that hub's `collections:` entry, then in the file's
    // order; a write that changes a sorted field moves the card to its place. The title of a card
    // or row with a key opens its page, the `entry` view's tab, where the entry is deleted and
    // whose Edit opens the editor.
    //
    // A collection whose schema has a status field draws its entries, the cards or the list's rows,
    // in one folding strip per status (StatusStrips.svelte over state/boards/collection/
    // status-strips.ts `statusStrips`): the strips of the field's options in their order, a strip
    // per status no option names after them, and the entries with no status last under "No status".
    // A strip none of the entries the bar keeps falls into is not drawn. The No funding card is a
    // last strip of its own, headed by the bar's No funding slice word with the count of its
    // projects, holding the card in the cards mode and the card's projects as rows in the list mode
    // (NoFundingRows.svelte). A collection with no status field draws one grid or one table, the
    // card the grid's last in the cards mode and above the table in the list mode.
    //
    // It is registered once per collection view the page is given and reads which collection it is
    // from the id of the instance it was mounted as, exactly as Projects.svelte reads which board
    // it is. Nothing here knows what an event or a scheme is: the fields a card draws and their
    // order come from the file's own `schema:`, through the pure functions of
    // state/boards/collection/.
    //
    // Each hub's file of the key is read by the registry that hub's own entry of the key names
    // (state/boards/collection/joined.ts `joinedRegistries`). The files whose entry names the
    // `funding` registry carry one thing of their own, joined to the projects rather than a second
    // view: the card of the projects of those hubs none of their schemes covers, whose title opens
    // the set's page, the `listing` view's tab. The files whose entry names the `literature`
    // registry carry three: Add asks a DOI or an address, looks the paper up and saves it into one
    // of those hubs, their cards copy their BibTeX, and the toolbar copies the BibTeX of their
    // entries shown. An entry's page opens by its own hub's registry.
    //
    // Line 1 of the bar is the search, Mine only and the group buttons, folding into More: the Role
    // group, the Hub group while the workspace has more than one hub, then one group per schema
    // field marked `filter: true`. Line 2 is the status field's slices with their counts, the No
    // funding slice after them for the files whose entry names the `funding` registry while
    // projects have no scheme, how many entries are shown, and Clear all. An included value keeps
    // the entries that hold it, none included keeps every entry, and an excluded value hides the
    // entries that hold it, an exclude winning, and each count is taken over what the other filters
    // leave, as on a project board; an excluded No funding slice hides the No funding card. The
    // rules are state/boards/collection/bar.ts's, the included and the excluded values the tab's
    // instance state beside the search. A view whose cards draw a project strip holds in More a
    // Projects section (Category, Stage, Form, Tier, Role and Pillar, the projects read as the Map
    // reads them, as items of its preset): an include or an exclude there narrows each card's
    // strip, the No funding card's too, and hides a card it leaves with no project, in list mode
    // the row; a card that draws no project is hidden by an include there and kept by an exclude
    // alone.
    //
    // A collection whose `schema:` declares a field a row of `roles:` is read from (`lead`,
    // `collaborators`, `supervisors`) draws, while a person is marked as the user, the Mine only
    // toggle, on by default, keeping the entries that name the user in one of those fields and
    // those that name no one; the Role group, every row of `roles:` with its count; and the Lead
    // badge on an entry whose lead is the user. The rule is data/shapes/boards/roles.ts's, the one
    // the project boards read. The line a write answered and the empty message are
    // views/shared/writes/SaidBody.svelte's, as on the project boards. Above them, while the audit
    // finds a hub's file of the collection missing, that finding is a line drawn as the outcome
    // line is, in its size and its muted colour, after a small warning glyph in the error colour,
    // with its place as a link and its mute control
    // (views/shared/card/record/findings/FindingLine.svelte).

    import Menu from '$lib/ui/menu/Menu.svelte';
    import Pane from '$lib/ui/frame/Pane.svelte';
    import Surface from '$lib/ui/frame/Surface.svelte';
    import Toolbar from '$lib/ui/frame/toolbar/Toolbar.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import EntryCard from '../../shared/forms/entry/card/EntryCard.svelte';
    import { taskCardActions } from '$lib/views/shared/forms/entry/task-card';
    import AddAsk from '../../shared/forms/entry/AddAsk.svelte';
    import FilterBar from '../../shared/forms/bar/FilterBar.svelte';
    import SliceLine from '../../shared/forms/bar/SliceLine.svelte';
    import ModeButtons from '../../shared/forms/bar/ModeButtons.svelte';
    import EntryList from './EntryList.svelte';
    import StatusStrips from './StatusStrips.svelte';
    import NoFundingCard from '../../shared/card/record/sets/NoFundingCard.svelte';
    import { openListing } from '../../shared/card/record/sets/listing';
    import { copyBibtex, literatureCardActions } from '$lib/views/shared/card/feed/literature-card';
    import AddButton from '../../shared/forms/AddButton.svelte';
    import { collectionAsk, literatureAsk, type Ask } from '../../shared/forms/entry/entry-add';
    import CardGrid from '../../shared/card/record/CardGrid.svelte';
    import Reveal from '../../shared/card/Reveal.svelte';
    import SaidBody from '../../shared/writes/SaidBody.svelte';
    import SourceButton from '../../shared/links/SourceButton.svelte';
    import FindingLine from '../../shared/card/record/findings/FindingLine.svelte';
    import { missingCollection } from '$lib/state/system/findings/places';
    import {
        NO_FUNDING,
        TITLE_COLUMN,
        entryColumns,
        entrySpot,
        identityFaults,
        identityValue,
        joinedRegistries,
        offeredStatuses,
        parseCollectionState,
        pickColumn,
        statusFacets,
        type CollectionMode,
        type CollectionState,
        type Entry,
        type Project
    } from '$lib/state/boards/collection';
    import {
        STATUS_FACET,
        collectionBar,
        entryCountWords,
        type Strips
    } from '$lib/state/boards/collection/bar';
    import { cardOrder } from '$lib/state/boards/collection/card-order';
    import { statusStrips } from '$lib/state/boards/collection/status-strips';
    import { mapPreset, withExclude, withPick, type BoardItem } from '$lib/state/boards/board';
    import {
        drawnProjects,
        stripNames,
        stripProjects,
        unfundedBy
    } from '$lib/state/boards/structure/cross-links';
    import { pageView } from '$lib/state/forms/page-entry';
    import { cardCursor, storedState } from '$lib/state/workbench/layout/instance';
    import { t } from '$lib/state/shared/words/text';
    import { vocabOf } from '$lib/state/shared/words/tones';
    import { viewSourceFile } from '$lib/state/sessions/view-source';
    import { fileUnder, hubList, rootOf } from '$lib/state/shared/page/hubs';
    import { registrationLabel, type ViewProps } from '$lib/state/workbench/navigation/registry';
    import { useState } from '$lib/state/client/use';
    import type { TaskRef } from '$lib/state/sessions/terminals.svelte';

    const client = useState();
    const {
        entities: { portfolio },
        layout: { openBeside, openView },
        terminals: { composeAt },
        fs: { primary, primaryHub, roots, hubs: hubPlaces },
        selectors: { board, collectionOf, collectionsOfKey, configMap, projects, selfPeople },
        ui: { instanceState, setInstanceState },
        writes: { writeToken }
    } = client;

    let { instance }: ViewProps = $props();

    /** The collection key, which is the id the view was registered under. */
    const key = $derived(instance.view);

    const collection = $derived(collectionOf(key));
    /** Each hub's file of the key read by the registry its own entry names. */
    const joined = $derived(joinedRegistries(collectionsOfKey(key)));
    const schema = $derived(collection?.schema);
    const held = $derived(parseCollectionState(instanceState(instance.id)));
    const cursor = $derived(cardCursor(instance.state));

    /**
     * Whether a write removed the entry and the snapshot still shows it: its card and row go as
     * soon as the removal is answered (state/forms/settled.svelte.ts).
     */
    function gone(entry: Entry): boolean {
        return client.pages.removed(key, entry.id);
    }

    /**
     * The file of the collection in each hub that holds one, the primary hub's first, with the
     * entries a write removed left out: the cards of a hub other than the primary are written by
     * that hub's own file, schema and identities.
     */
    const parts = $derived(
        collectionsOfKey(key).map((one) => ({
            collection: { ...one, entries: one.entries.filter((entry) => !gone(entry)) },
            schema: one.schema,
            file:
                rootOf(one) === primary()
                    ? viewSourceFile('collection', configMap(), primaryHub(), key)
                    : fileUnder(one.file, roots(), primaryHub()),
            faults: identityFaults(one.entries, one.primary_key ?? null, one.key_fault)
        }))
    );
    /** Every hub's entries, each hub's in its collection's order, the parts in the hubs' order. */
    const entries = $derived(
        parts.flatMap((part) =>
            cardOrder(part.collection.entries, part.collection.sort, part.schema)
        )
    );
    const schemas = $derived(parts.map((part) => part.schema));
    /** The hubs of the Hub group, none while the workspace has one hub. */
    const hubs = $derived(hubList(hubPlaces(), primary()));
    /** The open findings that a hub's file of this collection is missing, drawn at the top. */
    const missing = $derived(
        missingCollection(
            client.findings.open(),
            key,
            collectionsOfKey(key).map((one) => ({ hub: rootOf(one), file: one.file }))
        )
    );
    const lifecycle = $derived(offeredStatuses(schema, statusFacets(entries)));

    /** The collection file this view is drawn from, offered once the file has been read. */
    const source = $derived(
        collection === null ? null : viewSourceFile('collection', configMap(), primaryHub(), key)
    );

    const all = $derived(projects());
    const unfunded = $derived(
        joined.funded.length > 0
            ? unfundedBy(joined.fundedProjects(all), joined.funded, configMap(), vocabOf)
            : []
    );
    /** The Map's preset, made once per config and hub words, so its board is joined once each. */
    const mapped = $derived(mapPreset(configMap(), vocabOf));
    /** The projects each card draws at its foot, as items of the Map's preset, every project's. */
    const strips = $derived.by((): Strips => {
        const preset = mapped;
        const items = new Map(board(preset).map((item) => [item.id, item]));
        const people = Object.values(portfolio()?.entities.people ?? {});
        const names = stripNames(portfolio(), client.entities.reads);
        const itemsOf = (some: Project[]): BoardItem[] =>
            some.flatMap((one) => items.get(one.id) ?? []);
        const drawn = new Map(
            parts.flatMap((part) =>
                part.collection.entries.map((entry): [Entry, BoardItem[]] => [
                    entry,
                    itemsOf(
                        stripProjects(
                            entry,
                            part.collection,
                            all,
                            people,
                            configMap(),
                            names,
                            vocabOf
                        )
                    )
                ])
            )
        );
        return {
            of: (entry) => drawn.get(entry) ?? [],
            unfunded: itemsOf(drawnProjects(unfunded, configMap(), names, vocabOf)),
            preset
        };
    });
    /** The bar's groups and slices with their counts, and what it keeps. */
    const filtered = $derived(
        collectionBar({
            entries,
            schemas,
            filters: held.filters,
            excluded: held.excluded,
            search: held.search,
            mine: held.mine,
            config: configMap(),
            self: selfPeople(),
            hubs,
            noFunding: unfunded.length,
            strips
        })
    );
    /** The No funding card's projects the picks of the Projects section leave. */
    const unfundedShown = $derived(unfunded.filter(filtered.strip));
    const shown = $derived(
        parts.flatMap((part) =>
            cardOrder(part.collection.entries, part.collection.sort, part.schema)
                .filter(filtered.keeps)
                .map((entry) => ({ entry, part }))
        )
    );
    /** One entry drawn, with the hub's part of the collection it is read from. */
    type Shown = (typeof shown)[number];
    /** The entries shown in one strip per status, or null for a collection with no status field. */
    const byStatus = $derived(statusStrips(shown, (one) => one.entry, schemas));
    const columns = $derived(entryColumns(schemas, held.columns));
    /** The entries shown of the files whose entry names the `literature` registry. */
    const shownPapers = $derived(
        shown.filter((one) => one.part.collection.registry === 'literature').map((one) => one.entry)
    );

    let said = $state('');

    /** Open the composer on a task; a refusal is said on the line every write answers on. */
    async function startAgent(task: TaskRef): Promise<void> {
        const refused = await composeAt({ task });
        if (refused !== '') said = refused;
    }

    function write(next: Partial<CollectionState>): void {
        setInstanceState(instance.id, storedState({ ...held, ...next }, ['more']));
    }

    /** The Add box while it is open: it asks the new entry's name and opens the entry's page. */
    let asking = $state<Ask | null>(null);

    /** What opens one entry's page from its title; none for an entry with no key to name it by. */
    function pageOpener(entry: Entry): (() => void) | undefined {
        const label = entry.title === '' ? entry.id : entry.title;
        const page = pageView(key, entry.id, label, joined.registryOf(entry));
        return identityValue(entry) === '' ? undefined : () => openView(page.view, page.state);
    }

    /** The props of the No funding card, which both modes draw. */
    const noFunding = $derived({
        unfunded: unfundedShown,
        cursor: cursor === NO_FUNDING,
        ontitle: () => openListing(openBeside, 'no_funding', t('collection.no_funding'))
    });

    /** The row press on one value of one group, in a group's list. */
    function toggleFilter(group: string, value: string): void {
        write(withPick(held, group, value));
    }

    /** The "not" press on one value of one group, in a group's list or on a slice. */
    function excludeFilter(group: string, value: string): void {
        write(withExclude(held, group, value));
    }

    /** Draw the cards or the list; a press on the mode in force changes nothing. */
    function setMode(mode: CollectionMode): void {
        if (held.mode !== mode) write({ mode });
    }

    /**
     * The Add of this collection: a DOI or an address saved into a hub whose entry names the
     * `literature` registry while one does, the key for any other.
     */
    function addAsk(): Ask {
        const plain = (chosen?: string): Ask =>
            collectionAsk(client, key, schema, title(), { chosen });
        return joined.literature.length > 0
            ? literatureAsk(client, plain, joined.literature)
            : plain();
    }

    /**
     * Copy the BibTeX of the entries the search and the filters leave of the files whose entry
     * names the `literature` registry, in the view's order.
     */
    async function copyShown(): Promise<void> {
        said = await copyBibtex(shownPapers, writeToken());
    }

    /** Draw one entry's long text whole, or cut it to its clamp again. */
    function toggleMore(id: string): void {
        write({
            more: held.more.includes(id)
                ? held.more.filter((one) => one !== id)
                : [...held.more, id]
        });
    }

    /**
     * The pane's words: the file's own title, and the view's registered name before it arrives,
     * else its key.
     */
    function title(): string {
        if (collection !== null) return collection.title;
        const view = client.registry.viewFor(instance.view);
        return view === undefined ? instance.view : registrationLabel(view);
    }
</script>

{#snippet tools()}
    <Toolbar label={t('collection.toolbar')} overflow>
        {#if schema !== undefined}
            <AddButton onclick={() => (asking = addAsk())} />
        {/if}
        <ModeButtons mode={held.mode} onmode={setMode} />
        {#if held.mode === 'list'}
            <Menu
                label={t('board.columns')}
                glyph="sliders"
                compact
                bare
                placement="down"
                align="right"
                items={columns.map((one) => ({
                    id: one.key,
                    label: one.label,
                    checked: one.shown,
                    disabled: one.key === TITLE_COLUMN,
                    title:
                        one.key === TITLE_COLUMN ? t('board.columns_always', one.label) : one.label
                }))}
                onpick={(column: string) =>
                    write({ columns: pickColumn(schemas, held.columns, column) })}
            />
        {/if}
        {#if joined.literature.length > 0}
            <ToolButton
                bare
                label={t('literature.bibtex_shown')}
                title={t('literature.bibtex_shown_tip')}
                glyph="copy"
                disabled={shownPapers.length === 0}
                onclick={copyShown}
            />
        {/if}
        {#if source !== null}
            <SourceButton file={source} />
        {/if}
    </Toolbar>
{/snippet}

{#snippet bar()}
    <FilterBar
        label={t('collection.filters')}
        search={held.search}
        placeholder={t('collection.search', title())}
        onsearch={(value: string) => write({ search: value })}
        named={filtered.named}
        mine
        pressed={held.mine}
        onmine={() => write({ mine: !held.mine })}
        groups={filtered.groups}
        line={filtered.line}
        section={filtered.section}
        ontoggle={toggleFilter}
        onexclude={excludeFilter}
    />
    <SliceLine
        label={t('collection.slices')}
        groups={filtered.slices}
        facet={STATUS_FACET}
        counted={filtered.counted}
        filters={held.filters}
        excluded={held.excluded}
        shown={filtered.shown}
        total={filtered.total}
        words={entryCountWords}
        onfilters={write}
        onexclude={excludeFilter}
    />
{/snippet}

<AddAsk ask={asking} onclose={() => (asking = null)} />

<!-- `list` as the mode draws it: a table, or a card grid ending in No funding if `withCard`. -->
{#snippet drawn(list: Shown[], withCard: boolean)}
    {#if held.mode === 'list'}
        <EntryList
            rows={list.map((one) => ({ entry: one.entry, schema: one.part.schema }))}
            {columns}
            onpage={pageOpener}
            reveal={held.reveal}
            onrevealed={() => write({ reveal: '' })}
        />
    {:else}
        <CardGrid role="list">
            {#each list as { entry, part } (entrySpot(entry))}
                <Reveal id={entry.id} wanted={held.reveal} onrevealed={() => write({ reveal: '' })}>
                    <EntryCard
                        {entry}
                        cursor={cursor === identityValue(entry)}
                        collection={key}
                        schema={part.schema}
                        projects={all}
                        statuses={lifecycle}
                        file={part.file}
                        fault={part.faults.get(entrySpot(entry))}
                        onsaid={(words: string) => (said = words)}
                        lead={filtered.lead(entry)}
                        keeps={filtered.strip}
                        more={held.more.includes(entry.id)}
                        onmore={() => toggleMore(entry.id)}
                        onpage={pageOpener(entry)}
                        extra={taskCardActions(
                            part.collection,
                            entry,
                            configMap(),
                            startAgent
                        ).concat(
                            literatureCardActions(part.collection, entry, writeToken, (words) => {
                                said = words;
                            })
                        )}
                    />
                </Reveal>
            {/each}
            {#if withCard && filtered.card}
                <NoFundingCard {...noFunding} />
            {/if}
        </CardGrid>
    {/if}
{/snippet}

<Pane title={title()} titled={false} toolbar={tools} {bar}>
    <div class="collection" data-instance={instance.id} data-collection={instance.view}>
        {#each missing as row (row.id)}
            <Surface>
                <p class="missing"><FindingLine {row} quiet /></p>
            </Surface>
        {/each}
        <SaidBody
            {said}
            empty={shown.length === 0 && !filtered.card}
            message={t('collection.empty')}
        >
            {#if byStatus === null}
                {#if held.mode === 'list' && filtered.card}
                    <CardGrid role="list">
                        <NoFundingCard {...noFunding} />
                    </CardGrid>
                {/if}
                <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                {@render drawn(shown, true)}
            {:else}
                <StatusStrips
                    strips={byStatus}
                    folded={held.folded}
                    onfolded={(folded: string[]) => write({ folded })}
                    reveal={held.reveal}
                    idOf={(one: Shown) => one.entry.id}
                    {drawn}
                    noFunding={filtered.card ? noFunding : undefined}
                    list={held.mode === 'list'}
                />
            {/if}
        </SaidBody>
    </div>
</Pane>

<style>
    /* A missing file's finding, drawn as the board's outcome line under it is
       (views/shared/writes/SaidBody.svelte): its size, its muted colour and the room under it. */
    .missing {
        margin: 0 0 8px;
        font-size: var(--fs-md);
    }
</style>
