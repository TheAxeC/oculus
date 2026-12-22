<script lang="ts">
    // Layer 3, partial of ChangesSection.svelte beside it. The files the session and its agents
    // edited that hold no change in its repository now (committed since, outside the repository,
    // or changed and undone; an agent's file only when it is in the repository and there now,
    // changes-folds.ts `sessionEdits`), as the last group row of the Changes section, headed with
    // the words of `sessions.ch_unchanged`: a row of the section's tree that folds, closed at
    // first, with the number of files as a badge, and under it while it is open one row per file
    // one step further in, every one, drawing only the rows on screen
    // (ui/frame/list/VirtualRows.svelte). The section draws none of it when there is no such file.
    //
    // A file's row (ids from rowKey) says the file's name first with the mark of a file another
    // live session holds open before it, then the file's folder after it, muted and cut at its end
    // before the name is, and at the right edge the tool's verb and the count. The whole path is
    // the tooltip of the name, and a press opens the file in the view its kind needs.

    import type { Attachment } from 'svelte/attachments';
    import TreeItem from '$lib/ui/tree/TreeItem.svelte';
    import VirtualRows from '$lib/ui/frame/list/VirtualRows.svelte';
    import type { TreeNav } from '$lib/ui/tree/tree-keys';
    import { relativeTo } from '$lib/state/shared/words/format';
    import { pathUnder } from '$lib/state/sources/fs';
    import { dirOf, leafOf } from '$lib/state/sources/repositories/change-tree';
    import type { SessionFile } from '$lib/state/client/selectors.svelte';
    import { t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';
    import SharedMark from './SharedMark.svelte';
    import { rowKey } from '../session-sections';
    import { UNCHANGED_ROW } from './changes-folds';

    const {
        repositories,
        selectors: { touchers }
    } = useState();

    type Props = {
        recordId: string;
        files: SessionFile[];
        workspace: string;
        nav: TreeNav;
        /** Whether the group row is open. */
        open: boolean;
        ontoggle: () => void;
    };
    let { recordId, files, workspace, nav, open, ontoggle }: Props = $props();

    /** The index of each file's row, by the row's id. */
    const indexOf = $derived(new Map(files.map((file, at) => [rowKey('file', file.path), at])));

    /** A path as the row says it: the file's name, then the folder it is in. */
    function split(path: string): { name: string; dir: string } {
        const shown = relativeTo(path, workspace);
        return { name: leafOf(shown), dir: dirOf(shown) };
    }

    /** Other live sessions holding one path open, by title. */
    function shared(path: string): string[] {
        return path === '' ? [] : touchers(path, recordId).map((session) => session.title);
    }

    /**
     * Open the file through the served root that holds it, named under the workspace when it is in
     * it, so a file no served root holds is said on the workspace's line of answers.
     */
    function openFile(path: string): void {
        const inside = workspace === '' ? null : pathUnder(workspace, path);
        if (inside !== null && inside !== '') repositories.openFile(workspace, inside);
        else repositories.openFile(dirOf(path), leafOf(path));
    }
</script>

{#if files.length > 0}
    <li role="none" data-unchanged>
        <TreeItem
            label={t('sessions.ch_unchanged')}
            id={UNCHANGED_ROW}
            {nav}
            level={2}
            depth={1}
            count={files.length}
            badge
            expanded={open}
            onclick={ontoggle}
        />
    </li>
{/if}
{#if open}
    <VirtualRows
        count={files.length}
        key={(at: number) => files[at].path}
        {nav}
        owns={(id: string) => indexOf.get(id) ?? -1}
        label={(id: string) => {
            const at = indexOf.get(id);
            return at === undefined ? undefined : split(files[at].path).name;
        }}
    >
        {#snippet item(at: number, measure: Attachment<HTMLElement>)}
            {@const file = files[at]}
            {@const also = shared(file.path)}
            {@const parts = split(file.path)}
            <li role="none" {@attach measure}>
                <TreeItem
                    label={parts.name}
                    name={file.path}
                    id={rowKey('file', file.path)}
                    {nav}
                    level={3}
                    depth={2}
                    onclick={() => openFile(file.path)}
                >
                    {#snippet words()}
                        {#if also.length > 0}
                            <span class="lead">
                                <SharedMark {also} />
                            </span>
                        {/if}
                        <span title={file.path}>{parts.name}</span>
                    {/snippet}
                    {#snippet detail()}
                        {parts.dir}
                    {/snippet}
                    {#snippet end()}
                        {file.tool} {t('sessions.ch_times', file.count)}
                    {/snippet}
                </TreeItem>
            </li>
        {/snippet}
    </VirtualRows>
{/if}

<style>
    .lead {
        margin-right: 6px;
    }
</style>
