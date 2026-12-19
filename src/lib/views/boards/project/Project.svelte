<script module lang="ts">
    // Layer 3, view registration. A project opens from a board card and is not listed in the view
    // catalogue.
    import type { ViewRegistration } from '$lib/state/workbench/navigation/registry';
    export const registration: ViewRegistration = {
        id: 'project',
        label: 'views.project',
        glyph: 'views.project_glyph',
        group: '',
        order: 0,
        listed: false
    };
</script>

<script lang="ts">
    // Layer 3, view. One project as its own tab: the card the board draws, opened out, then the
    // manuscript's main files, then the project's documents, then the sessions working in
    // its folder. One instance per project, and the project it is for is the `id` in its instance
    // state, exactly as the editor reads its own.
    //
    // The LaTeX panel is project/Latex.svelte, drawn for a project whose folder of mains holds a
    // main file, or whose read failed, and for no other: what it needs is the id, and everything
    // about the files it lists comes from api/latex rather than from the snapshot. A project of any
    // tier has the panel, over the folder of its `.tex` document (its `paths.<label>` of the `.tex`
    // row, else that row of its hub's `project_docs`) in its hub folder or, for a project read from
    // a repository, in the repository.
    //
    // The card is views/shared/card/project/ProjectCard.svelte, the one the board draws, with
    // `page` on: this tab's card draws its fields in two columns under the closed card and has no
    // Open project page action. The card carries the deposit control on every page that draws it
    // for a project whose folder holds its code folder (its `paths.code_dir`, else the hub's
    // `code_dir`), whatever its tier or placement; the deposit mirrors that folder. It is drawn
    // with `documents` off, since the documents section below is this tab's list of the project's
    // documents, and with no clamp state, so its ELI5 is drawn whole. That list draws a known
    // document the project has not got as the card's tag for it.
    // Everything else the card shows, the pin, the stale badge, the file finder and the subtasks
    // among it, is the board's card unchanged.
    //
    // The frame is views/shared/card/record/page/RecordPage.svelte, the frame of every record's
    // page: a board opens this view as a preview tab, and typing anywhere in it (a subtask, a
    // follow-up or any form of the card) keeps the tab.
    //
    // A document is fetched, not selected: the wire model keeps documents out of the snapshot, so
    // state/system/docs.svelte.ts asks api/docs for the chosen one and the shared Markdown partial
    // draws what comes back, as the doc and help views draw theirs: one sanitised draw, one set of
    // document styles and one press on a link to a heading for every document the page shows.
    //
    // Each session working in the folder is views/shared/sessions/SessionRow.svelte, the row the
    // entry page draws for the sessions in its folder too.
    //
    // Under the card is the row of count buttons of the projects this one is related to, its
    // `related:` both ways, by row of `categories:`, then the total
    // (views/shared/card/record/RecordCounts.svelte); a press opens a board of those projects, and
    // the card draws no strip of them at its foot. A project related to none draws no row.
    //
    // The LaTeX panel, the documents and the sessions are each drawn under a small label
    // (views/shared/card/record/RecordField.svelte), and none folds. Over a wallpaper the card is
    // its own surface, and the status line, the row and each block are read off a `Surface`, so a
    // document's code blocks paint no surface of their own there.

    import Tag from '$lib/ui/controls/Tag.svelte';
    import Empty from '$lib/ui/frame/Empty.svelte';
    import Surface from '$lib/ui/frame/Surface.svelte';
    import Segment from '$lib/ui/controls/segment/Segment.svelte';
    import type { SegmentItem } from '$lib/ui/controls/segment/segment-items';
    import Latex from './Latex.svelte';
    import ProjectCard from '../../shared/card/project/ProjectCard.svelte';
    import RecordField from '../../shared/card/record/RecordField.svelte';
    import RecordPage from '../../shared/card/record/page/RecordPage.svelte';
    import Markdown from '../../shared/prose/Markdown.svelte';
    import SessionRow from '../../shared/sessions/SessionRow.svelte';
    import { absentDocs, markdownDocNames } from '$lib/state/boards/board';
    import { recordRow } from '$lib/state/boards/record-board';
    import { folderOf } from '$lib/state/client/selectors.svelte';
    import {
        cardCursor,
        instanceChoice,
        withInstanceKey
    } from '$lib/state/workbench/layout/instance';
    import { stateRecord } from '$lib/state/shared/page/records';
    import { t } from '$lib/state/shared/words/text';
    import { vocabOf } from '$lib/state/shared/words/tones';
    import type { ViewProps } from '$lib/state/workbench/navigation/registry';
    import { useState } from '$lib/state/client/use';
    import { projectAbout } from '$lib/state/system/findings/owner';

    const {
        docs: { document: docFor },
        entities: { portfolio },
        selectors: { boardItemOf, configMap, sessionsForProject, staleLag },
        ui: { instanceState, setInstanceState }
    } = useState();

    let { instance }: ViewProps = $props();

    /** The project this instance was opened for, from the state the card handed openView. */
    const id = $derived(stateRecord(instance.state));
    const cursor = $derived(cardCursor(instance.state));
    const item = $derived(id === '' ? null : boardItemOf(id));
    const folder = $derived(item === null ? '' : folderOf(item.project));
    const rows = $derived(folder === '' ? [] : sessionsForProject(folder));
    /**
     * The Markdown this tab can draw: the fixed documents the folder holds. The project's deck is
     * opened from the card's presentation control.
     */
    const names = $derived(item === null ? [] : markdownDocNames(item.project));
    const chosen = $derived(instanceChoice(instanceState(instance.id), 'doc', names));
    const shown = $derived(chosen === '' ? null : docFor(id, chosen));
    const lag = $derived(staleLag());

    /** What the card's last write answered, which is the one outcome line this tab holds. */
    let said = $state('');

    /** Read once, so the stamps of one rendering all agree on what day it is. */
    const now = Date.now();

    /** Choose a document, every other key of the tab's state kept. */
    function choose(name: string): void {
        setInstanceState(instance.id, withInstanceKey(instanceState(instance.id), 'doc', name));
    }

    /** The row of count buttons under the card: the projects this one is related to. */
    const row = $derived(
        item === null
            ? undefined
            : recordRow(
                  portfolio(),
                  { kind: 'project', id: item.id },
                  item.project.title,
                  configMap(),
                  vocabOf
              )
    );

    const documents: SegmentItem[] = $derived(names.map((name) => ({ id: name, label: name })));

    /**
     * The known documents the project has not got, drawn as the tags the project card draws for
     * them, since this tab lists the documents in the card's place.
     */
    const absent = $derived(item === null ? [] : absentDocs(item.project));

    function title(): string {
        return item === null ? t('views.project') : item.project.title;
    }
</script>

<RecordPage
    title={title()}
    {instance}
    said={item === null ? '' : said}
    findingsOf={item === null ? undefined : projectAbout(item.project)}
    {row}
    data-project={id}
>
    {#snippet card()}
        {#if id === ''}
            <Empty message={t('project.none')} glyph={t('project.none_glyph')} />
        {:else if item === null}
            <Empty message={t('project.unknown', id)} glyph={t('project.none_glyph')} />
        {:else}
            <ProjectCard
                {item}
                {now}
                cursor={cursor === item.id}
                page
                documents={false}
                label={item.project.title}
                tab={item.project.title}
                staleLag={lag}
                onsaid={(answer: string) => (said = answer)}
            />
        {/if}
    {/snippet}

    {#if item !== null}
        <Latex {id} />

        <Surface>
            <RecordField data-block="documents" label={t('project.documents')}>
                {#if absent.length > 0}
                    <div class="absent" data-absent-docs>
                        {#each absent as doc (doc.name)}
                            <Tag label={doc.label} />
                        {/each}
                    </div>
                {/if}
                {#if shown === null}
                    <Empty message={t('project.no_documents')} glyph={t('project.none_glyph')} />
                {:else}
                    <Segment
                        label={t('project.documents')}
                        items={documents}
                        value={chosen}
                        onchange={(name: string) => choose(name)}
                    />
                    <Markdown
                        doc={shown}
                        loading={t('project.doc_loading')}
                        failed={t('project.doc_failed', shown.error)}
                    />
                {/if}
            </RecordField>
        </Surface>

        <Surface>
            <RecordField data-block="sessions" label={t('project.sessions')}>
                {#if rows.length === 0}
                    <Empty message={t('project.no_sessions')} glyph={t('project.none_glyph')} />
                {:else}
                    {#each rows as entry (entry.id)}
                        <SessionRow {entry} {now} />
                    {/each}
                {/if}
            </RecordField>
        </Surface>
    {/if}
</RecordPage>

<style>
    .absent {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
        margin-bottom: 6px;
    }
</style>
