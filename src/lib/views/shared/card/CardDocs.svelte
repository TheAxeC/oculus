<script lang="ts">
    // Layer 3, shared view. Project document and file rows live here because file browsing changes
    // independently of the project-card frame.
    //
    // A file row is one of three things, decided by its name. A name READABLE matches (a Markdown
    // file, a script, a LaTeX source) opens in the document view. A name whose extension
    // `open.program_ext` of config/defaults/behavior.yml names an application for (a `.docx`, an
    // `.xlsx`) is `shared/links/ProgramButton.svelte`, which hands the file to that application,
    // since a link to it would only download it; a refused or failed open is said through the
    // card's own message line. Every other file is a link the browser opens or downloads.
    //
    // The files of the project are the Files view's tree rooted at the project's folder
    // (shared/explorer/ProjectTree.svelte), under a finder box. While the box holds text the
    // matching files of the whole project, every one of them, are listed flat, most recent first,
    // with their sizes, drawn only as far as they are in view (ui/frame/list/VirtualRows.svelte),
    // and the project's file listing is asked for only then. The text lives in the card's tree
    // record (state/sources/explorer/view/card-tree.ts), so a card keeps what was typed across a
    // tab switch.
    //
    // The documents and the files are each a field of the project page's right column, under its
    // small label (record/RecordField.svelte). The list of the project's documents is left out
    // where the view drawing the card draws the documents itself
    // (views/boards/project/Project.svelte), so a reader meets one Documents label.

    import type { Attachment } from 'svelte/attachments';
    import Empty from '$lib/ui/frame/Empty.svelte';
    import VirtualRows from '$lib/ui/frame/list/VirtualRows.svelte';
    import Tag from '$lib/ui/controls/Tag.svelte';
    import Search from '$lib/ui/controls/text/Search.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import ProjectTree from '../explorer/ProjectTree.svelte';
    import { openPage } from '../explorer/opening';
    import { humanSize, type BoardItem } from '$lib/state/boards/board';
    import {
        cardTreeKey,
        filesViewOf,
        opensInProgram,
        patchedFilesView
    } from '$lib/state/sources/fs';
    import { placeOf } from '$lib/state/shared/page/hubs';
    import { matchingFiles } from '$lib/state/sources/files.svelte';
    import { t } from '$lib/state/shared/words/text';
    import { below, nameOf, openDocument, subOf, urlOf } from './card';
    import ProgramButton from '../links/ProgramButton.svelte';
    import RecordField from './record/RecordField.svelte';
    import { useState } from '$lib/state/client/use';
    import { useInstance } from '$lib/state/client/instance-context';

    const client = useState();

    const {
        files: { files },
        selectors: { programApps },
        ui: { instanceState, setInstanceState }
    } = client;
    const instance = useInstance();

    type Props = {
        /** The joined board item whose documents and files are listed. */
        item: BoardItem;
        /** Show a refused or failed open in the owning board. */
        onsaid: (said: string) => void;
        /** Whether the project's documents are listed above its files. */
        documents: boolean;
    };
    let { item, onsaid, documents }: Props = $props();

    /** Extensions the document view can render as text. */
    const READABLE = /\.(html?|md|txt|ya?ml|py|sh|slurm|tex|bib|json|csv|r|m|cpp|h|ts|js|css)$/i;
    /** Where the project's folder is, and the key of the Files root that holds it. */
    const place = $derived(placeOf(item.project));
    const hub = $derived(place.root);
    /** The key of the record this card keeps its tree and its finder text under. */
    const owner = $derived(cardTreeKey(instance?.() ?? '', item.id));
    /** The current file-name or path filter. */
    const filter = $derived(filesViewOf(instanceState(owner)).filter);
    /** Whether the finder box holds text, which is when the flat list replaces the tree. */
    const finding = $derived(filter.trim() !== '');
    /** The file listing and its loading state for this project, asked for only while finding. */
    const held = $derived(finding ? files(item.id) : null);
    const rows = $derived(held === null ? [] : matchingFiles(held.rows, filter));

    /** Keep the finder text in the card's record, leaving the rest of the record as it is. */
    function find(value: string): void {
        setInstanceState(owner, patchedFilesView(instanceState(owner), { filter: value }));
    }

    /** Open a readable row from the file listing. */
    function openReadable(path: string): void {
        openPage(client, {
            root: hub,
            path: below(held?.folder ?? '', path),
            label: nameOf(path)
        });
    }

    /** Explain a document's human-only marker when it has one. */
    function docTip(doc: { human: boolean }): string | undefined {
        return doc.human ? t('project.helper.doc_human_tip') : undefined;
    }
</script>

{#if documents && item.project.docs.length > 0}
    <RecordField label={t('project.card.documents')}>
        <div class="docs">
            {#each item.project.docs as doc (doc.name)}
                {#if doc.present}
                    <span class="doc" class:human={doc.human}>
                        <ToolButton
                            label={doc.label}
                            title={docTip(doc)}
                            onclick={() => openDocument(client, place.path, doc.name, hub)}
                        />
                    </span>
                {:else}
                    <Tag label={doc.label} titled />
                {/if}
            {/each}
        </div>
    </RecordField>
{/if}

<RecordField
    label={finding && held !== null
        ? t('project.card.files_hdr', held.rows.length)
        : t('project.card.files_title')}
>
    <Search value={filter} placeholder={t('project.card.files_ph')} oninput={find} />
    {#if held === null}
        <ProjectTree {item} {owner} />
    {:else if held.loading}
        <Empty message={t('project.card.files_loading')} />
    {:else if held.error !== ''}
        <Empty
            error
            message={t('project.card.files_error', held.error)}
            glyph={t('board.warn_glyph')}
        />
    {:else if held.rows.length === 0}
        <Empty message={t('project.card.files_none')} />
    {:else}
        <div class="files" data-card-files={owner}>
            <VirtualRows
                tag="div"
                count={rows.length}
                key={(at: number) => rows[at].path}
                scroller={`[data-card-files="${owner}"]`}
            >
                {#snippet item(at: number, measured: Attachment<HTMLElement>)}
                    {@const row = rows[at]}
                    <div class="frow" {@attach measured}>
                        {#if READABLE.test(row.path)}
                            <ToolButton
                                small
                                label={nameOf(row.path)}
                                onclick={() => openReadable(row.path)}
                            />
                        {:else if opensInProgram(row.path, programApps())}
                            <ProgramButton
                                root={hub}
                                path={below(held.folder, row.path)}
                                label={nameOf(row.path)}
                                {onsaid}
                            />
                        {:else}
                            <!-- eslint-disable svelte/no-navigation-without-resolve -- the address is data, an external link or the api/file endpoint, rather than a route id resolve() takes -->
                            <a
                                class="fname"
                                href={urlOf(held.folder, row.path, hub)}
                                target="_blank"
                                rel="noopener"
                            >
                                {nameOf(row.path)}
                            </a>
                            <!-- eslint-enable svelte/no-navigation-without-resolve -->
                        {/if}
                        <span class="fsub">{subOf(row.path)}</span>
                        <span class="fsize">{humanSize(row.size)}</span>
                    </div>
                {/snippet}
            </VirtualRows>
        </div>
    {/if}
</RecordField>

<style>
    .docs {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        margin-top: 6px;
    }

    .doc.human :global(.tool) {
        border-color: var(--c-amber);
    }

    .files {
        display: flex;
        flex-direction: column;
        margin-top: 4px;
        max-height: 220px;
        overflow: auto;
    }

    /* A file is one row of the tree's height, its name in the main size and its folder and size
       beside it in the secondary one. The space under it is its own padding, so the height the
       long list measures a row at holds it. */
    .frow {
        display: flex;
        flex: none;
        align-items: center;
        gap: 6px;
        min-height: calc(var(--tree-row) * var(--text-scale, 1));
        padding-bottom: 2px;
        font-size: var(--fs-md);
    }

    .fname {
        color: var(--accent-txt, var(--accent));
    }

    .fsub {
        color: var(--muted-txt, var(--muted));
        font-family: var(--font-mono);
        font-size: var(--fs-sm);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .fsize {
        margin-left: auto;
        color: var(--muted-txt, var(--muted));
        font-size: var(--fs-sm);
        white-space: nowrap;
    }
</style>
