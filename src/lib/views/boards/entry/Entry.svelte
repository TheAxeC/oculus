<script module lang="ts">
    // Layer 3, view registration. An entry opens from the title of a card, from a tag that names
    // it, from the palette and from an Add, and is not listed in the view catalogue: opened bare it
    // can only report that it was opened for no entry.
    import type { ViewRegistration } from '$lib/state/workbench/navigation/registry';
    export const registration: ViewRegistration = {
        id: 'entry',
        label: 'views.entry',
        glyph: 'views.entry_glyph',
        group: '',
        order: 0,
        listed: false
    };
</script>

<script lang="ts">
    // Layer 3, view. One entry as its own tab: an entry of a collection file, or a lead or a Lit
    // Watch paper of a feed. The entry it is for is the `collection`, `hub` and `key` of its
    // instance state (state/forms/page-entry.ts's entryPageState), the three together making one
    // entry one tab, and the same key in two collections or two hubs two.
    //
    // The frame is views/shared/card/record/page/RecordPage.svelte, the frame of every record's
    // page. An entry of a collection shows its card, opened out, then the row of count buttons of
    // the projects that name it (views/shared/card/record/RecordCounts.svelte; none for an entry
    // no project names), and, when the entry is read from a folder of its own, the folder's
    // documents, files and sessions (EntryFolder.svelte). The people, the funding schemes and the
    // setting that name the entry are a line of tags on its card (state/forms/referrers.ts
    // `referrersOf`, its projects left to the row). A lead or a Lit Watch paper shows its card,
    // opened out, with no row: the card its feed's view draws (views/shared/card/feed/), with
    // every control it has there, its title as words. The page holds no form: the card's Edit
    // opens the editor beside it (views/boards/editor/Editor.svelte). Delete asks first, naming
    // the records that refer to the entry, and an entry that is gone says so; it is shown again
    // when Undo brings it back.
    //
    // An entry of a file with no `schema:` list that reads, which the page tells by `page.schema`,
    // draws the same card under a line saying the file has no schema. With nothing to build a form
    // from, that page offers no Status, Delete, Edit or other control that writes; what only reads
    // stays (Copy BibTeX, the row, the tags, the folder's blocks). The page hands the card no
    // statuses, so the Status submenu of such a file stays on the card of its collection view.
    //
    // The card of a venue, a dataset, a domain or a pillar line is the one its view draws
    // (views/shared/card/record/registry/RegistryPageCard.svelte). Every other card is
    // views/shared/forms/entry/card/EntryCard.svelte, the one the collection view draws, with every
    // control it has there (Start Agent on a task, Copy BibTeX on a Literature entry) and, since it
    // is handed neither a grip nor a title opener, with the long fields whole and the title as
    // words.
    //
    // A toolbar action opens the workbench of the entry's folder with this page in its documents
    // pane (state/workbench/layout/open/float/folder-opener.ts). The entry has a folder when it is
    // read from one, as the card decides it, so the blocks come and go with the record's folder.

    import Empty from '$lib/ui/frame/Empty.svelte';
    import Surface from '$lib/ui/frame/Surface.svelte';
    import Toolbar from '$lib/ui/frame/toolbar/Toolbar.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import EntryFolder from './EntryFolder.svelte';
    import LeadCard from '../../shared/card/feed/LeadCard.svelte';
    import RadarCard from '../../shared/card/feed/RadarCard.svelte';
    import DeleteAsk from '../../shared/forms/entry/DeleteAsk.svelte';
    import EntryCard from '../../shared/forms/entry/card/EntryCard.svelte';
    import { pageFault, pageFile } from '../../shared/forms/entry/edit/page-file';
    import RecordPage from '../../shared/card/record/page/RecordPage.svelte';
    import RegistryPageCard from '../../shared/card/record/registry/RegistryPageCard.svelte';
    import { taskCardActions } from '$lib/views/shared/forms/entry/task-card';
    import { literatureCardActions } from '$lib/views/shared/card/feed/literature-card';
    import { blockedBy } from '../../shared/forms/entry-file';
    import SourceButton from '../../shared/links/SourceButton.svelte';
    import { entryById, entrySpot, identityFaults, pageState } from '$lib/state/boards/collection';
    import { ownFolder } from '../../shared/forms/entry/entry-actions';
    import { entryPageState, revealState } from '$lib/state/forms/page-entry';
    import { findingAbout } from '$lib/state/system/findings/owner';
    import { isExpired, localDate } from '$lib/state/feeds/leads';
    import { isDismissed } from '$lib/state/feeds/radar';
    import { asText } from '$lib/state/forms/schema';
    import { referrersOf } from '$lib/state/forms/referrers';
    import { recordRow } from '$lib/state/boards/record-board';
    import { dirOf } from '$lib/state/sources/repositories/change-tree';
    import { keyOf, rootOf } from '$lib/state/shared/page/hubs';
    import { instanceText } from '$lib/state/workbench/layout/instance';
    import { stateRecord } from '$lib/state/shared/page/records';
    import { t } from '$lib/state/shared/words/text';
    import { registrationLabel, type ViewProps } from '$lib/state/workbench/navigation/registry';
    import type { TaskRef } from '$lib/state/sessions/terminals.svelte';
    import { useState } from '$lib/state/client/use';
    import { HUBS_REGISTRY } from '$lib/state/shared/page/hubs';
    import { hubRead } from '../../shared/forms/entry/card/hub-read';
    import { vocabOf } from '$lib/state/shared/words/tones';

    const client = useState();
    const {
        entities: { portfolio },
        feeds: { feed },
        folders,
        fs: { listing },
        layout: { openView, restateInstance },
        pages: { pageOf },
        selectors: { collectionsOfKey, configMap, hubVocabs, projects },
        source: { unsavedFile },
        terminals: { composeAt },
        writes: { writeToken }
    } = client;

    let { instance }: ViewProps = $props();

    /**
     * The collection (or feed) and the internal id of the entry this instance was opened for, the
     * id read from the hub and the key of the instance's state.
     */
    const collectionKey = $derived(instanceText(instance.state, 'collection'));
    const key = $derived(stateRecord(instance.state));
    /**
     * The entry as the editor sees it, or null while no file holds it and no write of this page
     * added it. The page carries the values the server took over the snapshot's.
     */
    const page = $derived(collectionKey === '' || key === '' ? null : pageOf(collectionKey, key));
    const held = $derived(collectionKey === '' ? [] : collectionsOfKey(collectionKey));
    /** The key the entry has now: a save that changed it moves the page to the new one. */
    const current = $derived(page === null ? key : page.key);
    /** The collection that holds the entry: the file of the hub the entry is of. */
    const collection = $derived(
        key === ''
            ? null
            : (held.find(
                  (one) => entryById(one, key) !== null || entryById(one, current) !== null
              ) ??
                  held.find((one) => page?.kind === 'collection' && rootOf(one) === page.root) ??
                  null)
    );
    /** The entry the snapshot holds under its old key or its new one, with the page's values. */
    const stored = $derived(entryById(collection, key) ?? entryById(collection, current));
    const entry = $derived(
        page === null || collection === null
            ? null
            : {
                  file: collection.file,
                  index: collection.entries.length,
                  ...(collection.root === undefined ? {} : { root: collection.root }),
                  ...stored,
                  id: page.key,
                  title: page.title,
                  fields: page.values
              }
    );
    const schema = $derived(page?.schema);
    /** The hub the entry is of, null while no collection entry is shown. */
    const hub = $derived(entry === null ? null : rootOf(entry));
    const file = $derived(page === null ? null : pageFile(client, page));
    const fault = $derived(page === null ? undefined : pageFault(client, page));
    const faults = $derived(
        identityFaults(
            collection?.entries ?? [],
            collection?.primary_key ?? null,
            collection?.key_fault
        )
    );
    const blocked = $derived(
        blockedBy(file, file !== null && unsavedFile(file.root, file.path), fault)
    );

    const snapshot = $derived(portfolio());
    /** The records other than projects that name the entry, which its card draws as tags. */
    const named = $derived(
        snapshot === null
            ? []
            : referrersOf(
                  snapshot,
                  configMap(),
                  collectionKey,
                  key,
                  hubVocabs()?.primary ?? null
              ).filter((one) => one.kind !== 'project')
    );
    /** The row of count buttons under the card of an entry of a collection: its projects. */
    const row = $derived(
        entry === null || page === null
            ? undefined
            : recordRow(
                  snapshot,
                  { kind: 'entry', collection: collectionKey, id: entry.id },
                  page.title,
                  configMap(),
                  vocabOf
              )
    );

    /** The entry's own folder as a root and a path in it, undefined for a row of its file. */
    const own = $derived(
        entry === null || hub === null ? undefined : ownFolder(entry, client.fs.hubs(), hub)
    );
    const folder = $derived(own?.path);
    /** True while the listing of the folder that holds the entry's folder is read. */
    const reading = $derived(own !== undefined && listing(own.root, dirOf(own.path)).loading);

    // A save that gave the entry a new key or a new title moves the tab to them, so the page and
    // the tab's title follow the saved words from the first frame.
    $effect(() => {
        if (page === null) return;
        if (page.key !== key || page.title !== instanceText(instance.state, 'label')) {
            restateInstance(instance.id, entryPageState(collectionKey, page.key, page.title));
        }
    });

    /** The lead or the paper a feed entry's page shows, with the page's values; null otherwise. */
    const feedEntry = $derived(page?.kind === 'feed' ? page.values : null);

    /** What the card's last write answered, the one outcome line this tab holds. */
    let said = $state('');
    /**
     * The entry's values the line was said over. A write's answer lands after the page took the
     * values the write sent (state/forms/settled.svelte.ts), so the push of those values keeps the
     * line, and values that differ (an undo, another tab, the disk) take it away.
     */
    const shownValues = $derived(JSON.stringify(page?.values ?? null));
    let saidOver = '';

    /** Say a write's answer on the tab's one outcome line. */
    function say(words: string): void {
        said = words;
        saidOver = shownValues;
    }

    $effect(() => {
        if (said !== '' && shownValues !== saidOver) said = '';
    });

    /** True while the question before a delete is open. */
    let deleting = $state(false);

    /** Open the composer on a task; a refusal is said on the line every write answers on. */
    async function startAgent(task: TaskRef): Promise<void> {
        const refused = await composeAt({ task });
        if (refused !== '') say(refused);
    }

    function title(): string {
        return page === null ? t('views.entry') : page.title;
    }

    /**
     * The words the entry's collection or feed is named by: the file's title, else the name of the
     * view registered under its key, else the key.
     */
    function collectionTitle(): string {
        if (collection !== null) return collection.title;
        const view = client.registry.viewFor(collectionKey);
        return view === undefined ? collectionKey : registrationLabel(view);
    }

    /** Open the workbench of the entry's folder, with this entry's page in its documents pane. */
    function openWorkbench(): void {
        if (entry === null || own === undefined) return;
        folders.open(
            { root: own.root, path: own.path },
            { label: title(), item: { view: 'entry', state: pageState(collectionKey, entry) } }
        );
    }
</script>

{#snippet tools()}
    <Toolbar label={t('entry.toolbar')} overflow>
        {#if page !== null}
            <ToolButton
                bare
                label={t('entry.open_collection', collectionTitle())}
                glyph="cards"
                title={t('entry.open_collection_tip', collectionTitle())}
                onclick={() => openView(collectionKey, revealState(collectionKey, key))}
            />
        {/if}
        {#if own !== undefined && folders.served(own.root)}
            <ToolButton
                bare
                label={t('entry.open_workbench')}
                glyph="app_view"
                title={t('entry.open_workbench_tip', own.path)}
                onclick={openWorkbench}
            />
        {/if}
        {#if page?.schema !== undefined}
            <ToolButton
                bare
                label={t('entry_form.delete')}
                glyph={t('entry_form.delete_glyph')}
                title={blocked === '' ? t('entry.delete_tip', page.title) : blocked}
                disabled={blocked !== ''}
                onclick={() => (deleting = true)}
            />
        {/if}
        {#if file !== null}
            <SourceButton {file} />
        {/if}
    </Toolbar>
{/snippet}

<RecordPage
    title={title()}
    {instance}
    toolbar={tools}
    said={page === null ? '' : said}
    findingsOf={page === null
        ? undefined
        : findingAbout(collectionKey, { id: key, root: page.root })}
    findingsAlso={collection?.registry === HUBS_REGISTRY && page !== null
        ? hubRead(client, page.root).found
        : []}
    {row}
    data-entry={key}
    data-collection={collectionKey}
>
    {#snippet card()}
        {#if page !== null && page.schema === undefined}
            <Empty message={t('entry.no_schema')} />
        {/if}
        {#if collectionKey === '' || key === ''}
            <Surface>
                <Empty message={t('entry.none')} glyph={t('entry.none_glyph')} />
            </Surface>
        {:else if page === null}
            <Surface>
                <Empty
                    message={t('entry.unknown', collectionKey, keyOf(key))}
                    glyph={t('entry.none_glyph')}
                />
            </Surface>
        {:else if entry !== null && collection !== null}
            <RegistryPageCard {collection} {entry} {schema} {file} {fault} onsaid={say}>
                <EntryCard
                    {entry}
                    cursor={false}
                    collection={collectionKey}
                    {schema}
                    projects={projects()}
                    statuses={[]}
                    {file}
                    fault={faults.get(entrySpot(entry))}
                    onsaid={say}
                    more
                    page
                    {named}
                    extra={taskCardActions(collection, entry, configMap(), startAgent).concat(
                        literatureCardActions(collection, entry, writeToken, say)
                    )}
                />
            </RegistryPageCard>
        {:else if feedEntry !== null && collectionKey === 'leads'}
            <LeadCard
                entry={feedEntry}
                id={key}
                cursor={false}
                expired={isExpired(configMap(), feedEntry, localDate(Date.now()), vocabOf)}
                onsaid={say}
                beside={instance.id}
                page
                {blocked}
            />
        {:else if feedEntry !== null && collectionKey === 'radar'}
            <RadarCard
                entry={feedEntry}
                id={key}
                cursor={false}
                lastRun={asText(feed('radar')?.meta.last_run)}
                projects={snapshot?.entities.projects ?? {}}
                dismissed={isDismissed(feedEntry)}
                page
                onsaid={say}
            />
        {/if}
    {/snippet}

    {#if page !== null && own !== undefined}
        <EntryFolder instance={instance.id} root={own.root} {folder} {reading} />
    {/if}
</RecordPage>

{#if deleting && page !== null}
    <DeleteAsk
        collection={collectionKey}
        id={key}
        onsaid={say}
        onclose={() => (deleting = false)}
    />
{/if}
