<script lang="ts">
    // Layer 3, partial of views/sources/search/Search.svelte. What a run answered: the count line,
    // and the hits under one heading per file, drawn as the rows of one tree (ui/tree/TreeView),
    // so the arrow keys walk the rows and the keys of the Search keymap act on the row in focus.
    //
    // A heading opens its file at its first hit and a row opens it at its own line, or its Replace
    // Preview while the replace row is shown, so the list is the way into the file rather than a
    // report about it. The match is emboldened from the hit's own column and length: the page never
    // matches the pattern a second time, which is the only way a regular-expression hit could be
    // marked at all. While the replace row is shown the match is struck through and the text that
    // replaces it follows it, read from the groups the run reported, so it follows the replace text
    // as it is typed.
    //
    // A row's controls are drawn beside it: Replace and Dismiss on a hit, Replace All and Dismiss
    // on a heading, Replace and Replace All only while the replace row is shown and none while a
    // replace is in flight. A heading and a hit are each one line of the tree's row height with the
    // words at the workbench size; a failed run is the message box with a control that runs the
    // same query again. While a run is under way a moving line is drawn across the top, named
    // Searching; under the system's reduce-motion setting it is drawn still. Until the first file
    // arrives the sentence under it says the search is running, and from then on the files found so
    // far are drawn under it, with the count of the hits found so far.
    //
    // The answer holds every hit, so the list draws only the rows in view
    // (ui/frame/list/VirtualRows.svelte), a heading and each hit one row of it, and keeps the rows
    // the tree keeps drawn wherever it is scrolled; a row the focus moves to after a replace or a
    // dismiss is scrolled into view first.

    import { tick } from 'svelte';
    import Empty from '$lib/ui/frame/Empty.svelte';
    import Progress from '$lib/ui/display/meters/Progress.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import TreeItem from '$lib/ui/tree/TreeItem.svelte';
    import TreeView from '$lib/ui/tree/TreeView.svelte';
    import VirtualRows from '$lib/ui/frame/list/VirtualRows.svelte';
    import type { Attachment } from 'svelte/attachments';
    import type { Chord, TreeNav } from '$lib/ui/tree/tree-keys';
    import { firstLine, hitParts } from '$lib/state/sources/search/search';
    import {
        fileKey,
        hitKey,
        replacementShown,
        resultRows,
        type Chosen,
        type ReplaceSettings
    } from '$lib/state/sources/search/hits';
    import { countLine, runningLine } from '$lib/state/sources/search/words';
    import { t } from '$lib/state/shared/words/text';
    import type { SearchAnswer, SearchFile, SearchHit } from '$lib/state/sources/search/search';

    type Props = {
        /** The last answer, and null for a tab that has not run one. */
        answer: SearchAnswer | null;
        running: boolean;
        /** What the last run failed with, or the empty string. */
        error: string;
        /** Whether the run was over every root, which is when a heading names the root it found. */
        all: boolean;
        /** Whether the replace row is shown. */
        replacing: boolean;
        /** Whether a replace is in flight, which is when Replace and Replace All wait. */
        busy: boolean;
        /**
         * What the last replace said, which takes the place of the count line until the next run
         * or edit of the query, or null for a tab whose count line is the count.
         */
        said: { text: string; refused: boolean } | null;
        /**
         * What the replace text and Preserve Case are, for the text a hit would be replaced with.
         */
        settings: ReplaceSettings;
        /** The keys of the rows and what each asks for. */
        keymap: readonly Chord[];
        /** A hit pressed: its Replace Preview while the replace row is shown, else its file. */
        onhit: (file: SearchFile, hit: SearchHit) => void;
        /** A heading pressed: its file at the first hit. */
        onfile: (file: SearchFile, line: number) => void;
        onreplace: (pick: Chosen) => void;
        ondismiss: (pick: Chosen) => void;
        /** A key of the keymap pressed on a row. */
        onkey: (action: string, id: string, event: KeyboardEvent) => boolean;
        /** Run the same query again, which is what the failed run's message box offers. */
        onretry: () => void;
    };

    let {
        answer,
        running,
        error,
        all,
        replacing,
        busy,
        said,
        settings,
        keymap,
        onhit,
        onfile,
        onreplace,
        ondismiss,
        onkey,
        onretry
    }: Props = $props();

    // A running search grows one list of files, so what is drawn follows the answer around the
    // list, which is a new one at each drawn frame that brought files.
    const drawn = $derived(answer);
    const listed = $derived({ files: drawn?.files ?? [] });
    const rows = $derived(resultRows(listed.files));

    /** One row the list draws: a file's heading, or one hit under it. */
    type Entry =
        | { kind: 'file'; id: string; file: SearchFile }
        | { kind: 'hit'; id: string; file: SearchFile; hit: SearchHit };

    const entries = $derived(
        listed.files.flatMap((file): Entry[] => [
            { kind: 'file', id: fileKey(file), file },
            ...file.hits.map((hit): Entry => ({ kind: 'hit', id: hitKey(file, hit), file, hit }))
        ])
    );
    const fileCount = $derived(listed.files.length);
    // The count the line says is the hits listed, which a dismiss or a replace takes down: every
    // entry that is not a file's heading.
    const hitCount = $derived(entries.length - fileCount);
    const places = $derived(new Map(entries.map((entry, at) => [entry.id, at])));

    let host: HTMLElement | undefined = $state();
    let list: { reveal: (id: string) => boolean } | undefined = $state();

    /**
     * Put the focus on a row once the rows drawn are the ones the last change left, scrolling it
     * into view first when the list has not drawn it.
     */
    export async function focusRow(id: string): Promise<void> {
        await tick();
        const row = Array.from(host?.querySelectorAll<HTMLElement>('[data-value]') ?? []).find(
            (one) => one.dataset.value === id
        );
        if (row === undefined) list?.reveal(id);
        else row.focus({ preventScroll: false });
    }

    function heading(file: SearchFile): string {
        return all ? t('search.file_in_root', file.path, file.root) : file.path;
    }

    function hitTitle(file: SearchFile, hit: SearchHit): string {
        return replacing
            ? t('search.preview_hit_title', file.path, String(hit.line))
            : t('search.hit_title', file.path, String(hit.line));
    }

    function hitLabel(file: SearchFile, hit: SearchHit): string {
        return `${file.path}:${String(hit.line)}`;
    }
</script>

{#snippet again()}
    <ToolButton small label={t('search.retry')} onclick={onretry} />
{/snippet}

{#if running && fileCount === 0}
    <div class="running">
        <Progress percent={null} label={t('search.running')} />
    </div>
    <Empty message={t('search.running')} glyph={t('search.empty_glyph')} />
{:else if error !== ''}
    <Empty error message={error} action={again} />
{:else if answer === null}
    <Empty message={t('search.empty')} glyph={t('search.empty_glyph')} />
{:else if fileCount === 0 && said === null}
    <Empty message={t('search.none')} glyph={t('search.empty_glyph')} />
{:else}
    {#if running}
        <div class="running">
            <Progress percent={null} label={t('search.running')} />
        </div>
    {/if}
    {#if said !== null}
        <p
            class="count"
            class:refused={said.refused}
            role={said.refused ? 'alert' : 'status'}
            data-search-count
        >
            {said.text}
        </p>
    {:else}
        <p class="count" data-search-count>
            {running
                ? runningLine(hitCount, fileCount)
                : countLine(hitCount, fileCount, answer.ms, replacing)}
        </p>
    {/if}
    {#each answer.failed as one (one.root)}
        <p class="count" data-search-failed>{t('search.root_failed', one.root)}</p>
    {/each}
    <div class="results" bind:this={host}>
        <TreeView label={t('search.results')} {rows} {keymap} {onkey}>
            {#snippet children(nav: TreeNav)}
                <ul class="files" role="none">
                    <VirtualRows
                        bind:this={list}
                        count={entries.length}
                        key={(at: number) => entries[at].id}
                        {nav}
                        scroller="[data-search-scroll]"
                        owns={(id: string) => places.get(id) ?? -1}
                        label={(id: string) => {
                            const at = places.get(id);
                            if (at === undefined) return undefined;
                            const entry = entries[at];
                            return entry.kind === 'file'
                                ? heading(entry.file)
                                : hitLabel(entry.file, entry.hit);
                        }}
                    >
                        {#snippet item(at: number, measure: Attachment<HTMLElement>)}
                            {@const entry = entries[at]}
                            {#if entry.kind === 'hit'}
                                <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                                {@render hitRow(entry.file, entry.hit, nav, measure)}
                            {:else}
                                <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                                {@render fileRow(entry.file, nav, measure)}
                            {/if}
                        {/snippet}
                    </VirtualRows>
                </ul>
            {/snippet}
        </TreeView>
    </div>
{/if}

{#snippet fileRow(file: SearchFile, nav: TreeNav, measure: Attachment<HTMLElement>)}
    <li class="file" role="none" data-search-file={`${file.root}:${file.path}`} {@attach measure}>
        <TreeItem
            label={heading(file)}
            id={fileKey(file)}
            {nav}
            level={1}
            glyph={t('search.file_glyph')}
            title={t('search.file_title', file.path)}
            onclick={() => onfile(file, firstLine(file))}
        >
            {#snippet actions(reach: number)}
                {#if replacing}
                    <ToolButton
                        label={t('search.replace_all')}
                        glyph={t('search.replace_all_glyph')}
                        title={t('search.replace_file_title')}
                        compact
                        disabled={busy}
                        tabindex={reach}
                        onclick={() => onreplace({ kind: 'file', file })}
                    />
                {/if}
                <ToolButton
                    label={t('search.dismiss')}
                    glyph={t('search.dismiss_glyph')}
                    title={t('search.dismiss_file_title', file.path)}
                    compact
                    tabindex={reach}
                    onclick={() => ondismiss({ kind: 'file', file })}
                />
            {/snippet}
        </TreeItem>
        {#if file.rereadFailed === true}
            <p class="count" data-search-reread-failed>
                {t('search.reread_failed')}
            </p>
        {/if}
    </li>
{/snippet}

{#snippet hitRow(file: SearchFile, hit: SearchHit, nav: TreeNav, measure: Attachment<HTMLElement>)}
    {@const parts = hitParts(hit)}
    {@const replacement = replacing ? replacementShown(hit, settings) : null}
    <li class="hit" role="none" data-search-hit={`${file.path}:${hit.line}`} {@attach measure}>
        <TreeItem
            label={hitLabel(file, hit)}
            id={hitKey(file, hit)}
            {nav}
            level={2}
            depth={1}
            title={hitTitle(file, hit)}
            onclick={() => onhit(file, hit)}
        >
            {#snippet words()}
                <span class="line">{hit.line}</span>
                <span class="text"
                    >{parts.before}{#if replacing}<span class="struck" data-search-struck
                            >{parts.match}</span
                        >{#if replacement !== null}<span class="with" data-search-with
                                >{replacement}</span
                            >{/if}{:else}<strong class="match">{parts.match}</strong
                        >{/if}{parts.after}</span
                >
            {/snippet}
            {#snippet actions(reach: number)}
                {#if replacing}
                    <ToolButton
                        label={t('search.replace_hit')}
                        glyph={t('search.replace_glyph')}
                        title={t('search.replace_hit_title')}
                        compact
                        disabled={busy}
                        tabindex={reach}
                        onclick={() => onreplace({ kind: 'hit', file, hit })}
                    />
                {/if}
                <ToolButton
                    label={t('search.dismiss')}
                    glyph={t('search.dismiss_glyph')}
                    title={t('search.dismiss_hit_title')}
                    compact
                    tabindex={reach}
                    onclick={() => ondismiss({ kind: 'hit', file, hit })}
                />
            {/snippet}
        </TreeItem>
    </li>
{/snippet}

<style>
    .running {
        display: flex;
    }

    .count {
        margin: 0 0 6px;
        color: var(--muted-txt, var(--muted));
        font-size: var(--fs-sm);
    }

    .count.refused {
        color: var(--c-red-txt);
    }

    .files {
        display: flex;
        flex-direction: column;
        margin: 0;
        padding: 0;
        list-style: none;
        min-width: 0;
    }

    .line {
        flex: 0 0 auto;
        margin-right: 6px;
        color: var(--muted-txt, var(--muted));
        font-family: var(--font-num);
        font-size: var(--fs-sm);
    }

    .text {
        min-width: 0;
        color: var(--ink-txt, var(--ink));
        font-family: var(--font-mono);
        white-space: pre;
    }

    .match {
        color: var(--accent-txt, var(--accent));
        font-weight: 700;
    }

    /* The match a replace would take out, then the text that replaces it. */
    .struck {
        color: var(--c-red-txt);
        text-decoration: line-through;
    }

    .with {
        color: var(--c-green-txt);
    }
</style>
