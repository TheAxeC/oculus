<script lang="ts">
    // Layer 3, shared view part of views/sources/repositories/repo/Repo.svelte and the Session
    // view's Changes section (views/shared/sessions/sections/changes/ChangesRepository.svelte). The
    // row that names one repository: the repositories glyph, its name and, whenever a branch is
    // known, the branch muted after it in the words the Repositories view's Branch control draws
    // it with (views/shared/changes/branch-words.ts `branchOf`, the first 8 characters of the
    // commit for a detached HEAD), with the repository's path as its hover words. The Repositories
    // view draws it as the heading of the repository it shows, styled by its own header; the
    // session draws it as a row of its section's tree that folds (`row`), with the controls it
    // hands (`actions`) at its right at full strength and no count, the count being on the
    // section's head.

    import type { Snippet } from 'svelte';
    import TreeItem from '$lib/ui/tree/TreeItem.svelte';
    import type { TreeNav } from '$lib/ui/tree/tree-keys';
    import type { GitState } from '$lib/state/client/selectors.svelte';
    import { branchOf } from '$lib/views/shared/changes/branch-words';

    /** What makes the head a row of the caller's tree: its id, place, whether open, its toggle. */
    type HeadRow = {
        id: string;
        nav: TreeNav;
        level: number;
        depth: number;
        expanded: boolean;
        onclick: () => void;
    };

    type Props = {
        /** The name the Repositories view's list draws for the repository. */
        name: string;
        /** The repository's state, whose branch the head names; null while there is none. */
        git: GitState | null;
        /** The repository's path, the head's hover words; absent where the caller carries them. */
        title?: string;
        /** The row of the caller's tree the head is; absent for the heading of a pane. */
        row?: HeadRow;
        /** The caller's controls at the head's right, handed the tabindex they take. */
        actions?: Snippet<[number]>;
    };

    let { name, git, title, row, actions }: Props = $props();

    const named = $derived(git !== null && (git.detached || git.branch !== ''));
</script>

{#snippet branchWords()}
    {#if git !== null}
        <span class="branch" data-repo-branch>
            {branchOf(git)}
        </span>
    {/if}
{/snippet}

{#if row === undefined}
    <TreeItem
        label={name}
        glyph="repositories"
        heading
        {title}
        detail={named ? branchWords : undefined}
    />
{:else}
    <TreeItem
        label={name}
        glyph="repositories"
        id={row.id}
        nav={row.nav}
        level={row.level}
        depth={row.depth}
        expanded={row.expanded}
        {title}
        onclick={row.onclick}
        detail={named ? branchWords : undefined}
        {actions}
        showActions={actions !== undefined}
    />
{/if}
