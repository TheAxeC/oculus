<script lang="ts">
    // Layer 3, partial of ChangesSection.svelte beside it. The files the session and its agents
    // edited that hold no change in its repository now (committed since, outside the repository,
    // or changed and undone; an agent's file only when it is in the repository and there now,
    // changes-folds.ts `sessionEdits`), as the last group row of the Changes section, headed with
    // the words of `sessions.ch_unchanged`: a row of the section's tree that folds, closed at
    // first, with the number of files as a badge, and under it while it is open one row per file
    // one step further in, then, muted and walked by no key, the line of `sessions.ch_not_listed`,
    // which counts the edited files the section lists nowhere (session-changes.svelte.ts
    // `notListed`: those with no change the client's cap of the edited files leaves out, and those
    // the server's caps left out of the records). The group row is drawn while there is such a
    // file or such a count, with no badge when it lists no file; the section draws none of it when
    // there is neither.
    //
    // A file's row (ids from rowKey) says the file's name first with the mark of a file another
    // live session holds open before it, then the file's folder after it, muted and cut at its end
    // before the name is, and at the right edge the tool's verb and the count. The whole path is
    // the tooltip of the name, and a press opens the file in the view its kind needs.

    import TreeItem from '$lib/ui/tree/TreeItem.svelte';
    import type { TreeNav } from '$lib/ui/tree/tree-keys';
    import { relativeTo } from '$lib/state/shared/words/format';
    import { pathUnder } from '$lib/state/sources/fs';
    import { dirOf, leafOf } from '$lib/state/sources/repositories/change-tree';
    import type { SessionFile } from '$lib/state/client/selectors.svelte';
    import { plural, t } from '$lib/state/shared/words/text';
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
        /** How many such files the cap of the edited files leaves out. */
        notListed: number;
    };
    let { recordId, files, workspace, nav, open, ontoggle, notListed }: Props = $props();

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

{#if files.length > 0 || notListed > 0}
    <li role="none" data-unchanged>
        <TreeItem
            label={t('sessions.ch_unchanged')}
            id={UNCHANGED_ROW}
            {nav}
            level={2}
            depth={1}
            count={files.length > 0 ? files.length : undefined}
            badge
            expanded={open}
            onclick={ontoggle}
        />
    </li>
{/if}
{#if open}
    {#each files as file (file.path)}
        {@const also = shared(file.path)}
        {@const parts = split(file.path)}
        <li role="none">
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
    {/each}
    {#if notListed > 0}
        <li role="none" data-unchanged-past>
            <TreeItem
                label={plural('sessions.ch_not_listed', notListed, notListed)}
                tone="muted"
                depth={2}
            />
        </li>
    {/if}
{/if}

<style>
    .lead {
        margin-right: 6px;
    }
</style>
