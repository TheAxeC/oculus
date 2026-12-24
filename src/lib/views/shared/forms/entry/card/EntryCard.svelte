<script lang="ts">
    // Layer 3, shared view partial. One entry of one collection file as the record card
    // (views/shared/card/record/RecordCard.svelte): the Lead badge, the status chip, the fields the
    // file's own schema names, its subtasks and follow-up notes, and the strip of the projects that
    // name the entry at the foot: a scheme's, an organisation's, a resource's or the entry's
    // `related:` list's, and for a person one labelled strip per role
    // (state/boards/structure/cross-links.ts, `crossLinks` and `roleLinks`), grouped by the rows of
    // `categories:`. The collection view draws one per entry, its strip narrowed to the projects
    // the picks of its bar's Projects section keep (`keeps`), and the entry's page and a person's
    // page draw one open, so the card lives here and not under any of those views. The fields are
    // EntryFields.svelte, which says how each field is drawn. The status chip gives its whole words
    // in its tooltip (`project.card.chip_tip`), and the Lead badge and the not-in-list tag as their
    // native title, since the meta row cuts a chip or a tag longer than the card.
    //
    // Nothing here knows what a scheme or an event is. Every action is one call of the write path,
    // except the `extra` ones the collection passes in (Start Agent on a task's card).
    //
    // Every entry with a key has a page, and the card's title and the strip's Page open it through
    // `onpage`; a card handed none, an entry with no key among them, draws its title as words and
    // has no Page. The page holds the row of count buttons of the projects that name the entry
    // and, where its `link` names a folder of the hub, the folder's documents, files and sessions.
    // On that page the card is handed `page`: its strip holds Edit in Page's place, it draws no
    // strip of projects at its foot, and under the closed card its fields are the two columns of
    // every record's page (views/shared/card/record/page/RecordDetails.svelte), the prose on the
    // left and the rest on the right, where EntryFields.svelte adds the words of a person's rows,
    // the line of the records other than projects that name the entry follows (`named`,
    // NamedBy.svelte), then the subtasks, follow-ups and deadline form.
    //
    // The entry's fields are changed in its editor, which Edit opens beside the page
    // (views/boards/editor/Editor.svelte), in the file, which Edit in File opens at the entry, or
    // through the card's menu (entry-actions.ts): its Status submenu lists the statuses the card
    // may write, the schema's status options of a file with a schema and the lifecycle statuses of
    // a file with none, the one in force checked; its Add run adds a follow-up or a subtask and
    // changes the deadline where the schema has a `deadline` field. A status the schema's options
    // do not hold carries the words `settings.not_in_list` beside its chip. Delete asks first,
    // naming what refers to the entry. The actions that write are disabled, the words saying why as
    // their title, while the file has unsaved text in a source tab or the entry's identity cannot
    // address a write. An entry with no key has Edit disabled with the words of its fault.
    //
    // The entry's own folder, when it is read from one, is a row of the menu's Open run: it opens a
    // Files tab rooted at it and offers Open Workbench, the workbench of that folder. An entry that
    // is a row carries Make Folder for Entry, which moves it into a folder of its own, and one read
    // from its own folder Detach Folder, which moves it back into its row (FolderMoveAsk.svelte
    // asks first); a hub's record, which is always its folder, carries neither. The strip holds the
    // Workbench of that folder, and Page. An entry whose lead is the user carries the Lead badge
    // where the collection draws the roles (`lead`). A hub, an entry of the hubs collection,
    // carries the primary mark first in its meta row when it is the workspace's primary, counts
    // its own findings, those of its files (hub-read.ts), in the record's findings mark beside the
    // findings about its record, and draws its repository, its key, its folder and its counts
    // under its fields (HubRepository.svelte, HubLines.svelte).

    import { answerWords } from '../../answer-words';
    import type { WriteAnswer } from '$lib/state/client/writes.svelte';
    import Chip from '$lib/ui/controls/Chip.svelte';
    import Tag from '$lib/ui/controls/Tag.svelte';
    import Tooltip from '$lib/ui/menu/Tooltip.svelte';
    import RecordCard from '../../../card/record/RecordCard.svelte';
    import type { CardAction } from '../../../card/card';
    import {
        editorRows,
        entryActions,
        entryDated,
        ownWorkbench,
        showActions
    } from '../entry-actions';
    import { blockedBy, entryFile, fileNameOf, openEntry } from '../../entry-file';
    import EntryFields from './EntryFields.svelte';
    import FolderMoveAsk from '../FolderMoveAsk.svelte';
    import type { FolderMoveOf } from '../entry-folder';
    import NamedBy from './NamedBy.svelte';
    import HubLines from './HubLines.svelte';
    import HubRepository from './HubRepository.svelte';
    import { hubRead } from './hub-read';
    import type { Referrer } from '$lib/state/forms/referrers';
    import {
        entryStatus,
        isPinned,
        identityValue,
        optionKeys,
        optionLabel,
        pageState,
        type Entry,
        type IdentityFault,
        type Project,
        type SchemaField
    } from '$lib/state/boards/collection';
    import {
        crossLinks,
        roleLinks,
        stripNames,
        type Keeps
    } from '$lib/state/boards/structure/cross-links';
    import { HUBS_REGISTRY, rootOf } from '$lib/state/shared/page/hubs';
    import { findingAbout } from '$lib/state/system/findings/owner';
    import { entryWords } from '$lib/state/shared/page/idents';
    import type { ViewSource } from '$lib/state/sessions/view-source';
    import { statusTone, vocabOf } from '$lib/state/shared/words/tones';
    import { t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';

    const client = useState();
    const {
        entities: { portfolio },
        folders,
        fs: { primary },
        layout: { showFolderInFiles },
        selectors: { collectionsOfKey, configMap },
        source: { unsavedFile },
        writes: { writeEntry }
    } = client;

    type Props = {
        entry: Entry;
        /** Whether keyboard navigation has selected this entry. */
        cursor: boolean;
        /** The collection key: which file the entry is in, and which cross-link rule it follows. */
        collection: string;
        schema: SchemaField[] | undefined;
        /** Every project of the snapshot, for the cross-links. */
        projects: Project[];
        /**
         * The lifecycle statuses of a file with no schema, which its Status submenu lists. Empty
         * for every file that has a schema.
         */
        statuses: string[];
        /**
         * The collection file, which Edit in File opens for a row of it, an entry with a folder of
         * its own being in its own file; null when the configuration names none.
         */
        file: ViewSource | null;
        /** Why a write cannot address this entry, when the file's identities say so. */
        fault: IdentityFault | undefined;
        onsaid: (said: string) => void;
        /** Whether the long body fields are drawn whole rather than cut to their clamp. */
        more: boolean;
        /** Open or cut the long body fields; a card handed none draws them whole. */
        onmore?: () => void;
        /** Open the entry's page; a card handed none draws its title as words. */
        onpage?: () => void;
        /** Actions the collection adds to the card's own, after them. */
        extra?: CardAction[];
        /** Whether the card carries the Lead badge: the entry's lead is the user. */
        lead?: boolean;
        /** The projects the strip at the foot draws; a card handed none draws every one. */
        keeps?: Keeps;
        /**
         * Drawn on the entry's own page: Edit in the strip in Page's place, the fields in the two
         * columns of a record's page with what a page adds (EntryFields.svelte), and no strip of
         * projects at the foot, since the row under the page's card counts them.
         */
        page?: boolean;
        /** On the entry's page, the records other than projects that name it (NamedBy.svelte). */
        named?: Referrer[];
    };

    let {
        entry,
        cursor,
        collection,
        schema,
        projects,
        statuses,
        file: listed,
        fault,
        onsaid,
        more,
        onmore,
        onpage,
        extra = [],
        lead = false,
        keeps,
        page = false,
        named = []
    }: Props = $props();

    const status = $derived(entryStatus(entry));
    const pinned = $derived(isPinned(entry));
    const value = $derived(identityValue(entry));

    /** A card carries its writing actions only where the file has a schema to write by. */
    const addressable = $derived(schema !== undefined);

    /** The file the entry is written in: its own when it has a folder, else its collection's. */
    const file = $derived(entryFile(client, entry, listed));

    /** Why the actions that write are disabled, '' when they are not. */
    const blocked = $derived(
        blockedBy(file, file !== null && unsavedFile(file.root, file.path), fault)
    );

    /** The schema's status field, whose options the Status submenu lists. */
    const declared = $derived(schema?.find((one) => one.field === 'status'));

    /**
     * The statuses the Status submenu lists: the schema's options of a file with a schema, the
     * lifecycle statuses of a file with none.
     */
    const choices = $derived(
        schema === undefined
            ? statuses.map((id) => ({ id, label: id }))
            : optionKeys(declared).map((id) => ({ id, label: optionLabel(declared, id) }))
    );

    /** Whether the status is one the schema's options do not hold. */
    const stray = $derived(
        status !== undefined &&
            schema !== undefined &&
            choices.length > 0 &&
            !choices.some((one) => one.id === status)
    );

    /** True while the question before a delete is open. */
    let deleting = $state(false);
    /** The folder move asked from the menu, while its question is open. */
    let moving = $state<FolderMoveOf | null>(null);

    /** The root of the hub the entry is of, which a folder in the hub's own folder lies under. */
    const root = $derived(rootOf(entry));

    /** The collection of the entry's own hub holding it, whose entry says its cross-link rule. */
    const held = $derived(
        collectionsOfKey(collection).find((one) => rootOf(one) === rootOf(entry))
    );
    /** Whether the entry is a hub, a record of the hubs collection, whose card says more. */
    const hub = $derived(held?.registry === HUBS_REGISTRY);
    /** What the card's fields are drawn from; a hub's repository is drawn by HubRepository. */
    const fields = $derived({
        entry,
        collection,
        schema,
        root,
        onsaid,
        more,
        onmore,
        without: hub ? ['repository'] : []
    });
    const people = $derived(Object.values(portfolio()?.entities.people ?? {}));
    /** The names the strips' `waiting-on:` values are read against, once per snapshot. */
    const names = $derived(stripNames(portfolio(), client.entities.reads));
    /** A person's strips at the card's foot, one per role; null for an entry of any other kind. */
    const rows = $derived(roleLinks(entry, held, projects, configMap(), names, vocabOf, keeps));
    /** The projects that name any other entry, the one strip at the card's foot. */
    const groups = $derived(
        rows === null
            ? crossLinks(entry, held, projects, people, configMap(), names, vocabOf, keeps)
            : []
    );

    /**
     * Show in Files and Open Workbench of the entry's own folder (entry-actions.ts). They need no
     * identity to write by, so a card of a file with no schema carries them too.
     */
    const shows = $derived(
        showActions({
            entry,
            root,
            hubs: client.fs.hubs(),
            served: (at) => folders.served(at),
            onfiles: (path, at) => showFolderInFiles(path, at),
            onworkbench: (path, at) =>
                folders.open(
                    { root: at, path },
                    {
                        label: entryWords(entry) || entry.id,
                        item:
                            value === ''
                                ? undefined
                                : { view: 'entry', state: pageState(collection, entry) }
                    }
                )
        })
    );

    /** The card's actions, from what the card knows (entry-actions.ts). */
    const actions = $derived(
        entryActions({
            addressable,
            blocked,
            fileName: fileNameOf(file),
            status,
            statuses: choices,
            pinned,
            shows,
            extra,
            onpage,
            editor: editorRows(
                client,
                collection,
                entry.id,
                entryWords(entry) || entry.id,
                file,
                fault
            ),
            onstatus: setStatus,
            onpin: pin,
            onedit: () => openEntry(client, file, entry, schema, fault, onsaid),
            ondelete: () => (deleting = true),
            folder: entry.folder !== undefined,
            alwaysFolder: hub,
            onmove: (kind) => {
                moving = {
                    kind,
                    collection,
                    id: entry.id,
                    title: entryWords(entry) || entry.id,
                    hub: root,
                    ...(entry.folder === undefined ? {} : { folder: entry.folder.path })
                };
            }
        })
    );

    /** The strip: the Workbench of the folder the entry's page is for, then Page, or Edit there. */
    const strip = $derived([ownWorkbench(entry), page ? 'editor' : 'page']);

    /** The entry's subtasks, notes and deadline, which the card lists and its Add run writes. */
    const dated = $derived(entryDated(client, collection, entry, schema, blocked, true));

    function said(answer: WriteAnswer): void {
        onsaid(answerWords(answer));
    }

    /**
     * Float the card to the top of its list, or let it fall back into its place in the collection's
     * order.
     */
    async function pin(): Promise<void> {
        said(await writeEntry(collection, entry.id, { pin: pinned ? null : true }));
    }

    /** One of the statuses the Status submenu lists. */
    async function setStatus(next: string): Promise<void> {
        said(await writeEntry(collection, entry.id, { status: next }));
    }
</script>

{#snippet meta()}
    {#if hub && primary() === root}
        <Tooltip text={t('collection.hub_primary_tip')}>
            <Tag label={t('collection.hub_primary')} glyph="star" />
        </Tooltip>
    {/if}
    {#if lead}
        <Tag label={t('roles.lead')} glyph={t('roles.lead_glyph')} titled />
    {/if}
    {#if status !== undefined}
        <Tooltip text={t('project.card.chip_tip', status)}>
            <Chip label={status} tone={statusTone(status, root)} filled />
        </Tooltip>
    {/if}
    {#if stray}
        <Tag label={t('settings.not_in_list')} tone="amber" titled />
    {/if}
{/snippet}

{#snippet lines()}
    <EntryFields {...fields} />
    {#if hub}
        <HubRepository {entry} />
        <HubLines {entry} />
    {/if}
{/snippet}

{#snippet left()}
    <EntryFields {...fields} column="left" />
    {#if hub}
        <HubRepository {entry} column="left" />
    {/if}
{/snippet}

{#snippet right()}
    <EntryFields {...fields} column="right" />
    {#if hub}
        <HubRepository {entry} column="right" />
        <HubLines {entry} page />
    {/if}
    <NamedBy {named} />
{/snippet}

<div class="slot" data-entry={entry.id} data-ident={value} role="listitem">
    <RecordCard
        id={value}
        {cursor}
        title={entryWords(entry) || entry.id}
        ontitle={onpage}
        tone={status === undefined ? undefined : statusTone(status, root)}
        {pinned}
        record={entry}
        findingsOf={findingAbout(collection, entry)}
        findingsAlso={hub ? hubRead(client, root).found : []}
        {actions}
        {strip}
        {dated}
        {onsaid}
        {meta}
        {lines}
        {left}
        {right}
        {page}
        {groups}
        rows={rows ?? undefined}
        deleting={deleting
            ? { collection, id: entry.id, onclose: () => (deleting = false) }
            : undefined}
    />
</div>

<FolderMoveAsk move={moving} {onsaid} onclose={() => (moving = null)} />

<style>
    /* The slot fills its grid cell and the record card fills the slot, so the cards of one row are
       one height and no empty cell is left under a short one. */
    .slot {
        display: flex;
        flex-direction: column;
        min-width: 0;
    }
</style>
