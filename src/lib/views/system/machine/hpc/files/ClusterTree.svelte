<script lang="ts">
    // Layer 3, view partial of files/Files.svelte. The explorer tree of a cluster's Files section
    // in Live HPC: the Files view's own tree (RootedTree.svelte) over the model Files.svelte built,
    // its rows drawn two levels deeper than their own depth (ui/tree/row/depth-from.ts), so each
    // folder row of the cluster starts one level in under the Files heading, with the guides of the
    // cluster's heading and of the Files heading, as the rows under every other heading of the
    // cluster stand. A folder opened by Go to folder carries an x among its row's controls on hover
    // that closes it (`onclose`), the home none. A refusal of a pick, and a folder that failed to
    // list, are each said in one red line at the indent of the section's rows above the tree,
    // unless the section's note line already says the remote's words for the same failure.

    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import RootedTree from '$lib/views/shared/explorer/RootedTree.svelte';
    import type {
        RootedTree as Tree,
        readWorkspace
    } from '$lib/views/shared/explorer/rooted-tree.svelte';
    import { setDepthFrom } from '$lib/ui/tree/row/depth-from';
    import type { TreeRow } from '$lib/state/sources/fs';
    import { t } from '$lib/state/shared/words/text';

    let {
        tree,
        workspace,
        owner,
        home,
        said,
        onclose
    }: {
        tree: Tree;
        workspace: ReturnType<typeof readWorkspace>;
        /** The key of the record the tree keeps its state in. */
        owner: string;
        /** The key of the home's folder, which no x closes. */
        home: string;
        /** What the section's note line says, which a refusal of the same failure leaves alone. */
        said: string;
        /** Close a folder opened by Go to folder, by its path. */
        onclose: (folder: string) => void;
    } = $props();

    /** The cluster's heading and the Files heading stand above the tree's own rows. */
    setDepthFrom(2);

    /** The path of a folder opened by Go to folder, by its root's key. */
    function folderOf(root: string): string | undefined {
        return workspace.current.roots.find((one) => one.key === root)?.dir;
    }
</script>

{#if said === '' && tree.view.note !== ''}
    <p class="said">{tree.view.note}</p>
{/if}
<div class="scroll" data-scroll>
    <RootedTree {tree} {workspace} {owner} {rowActions} {failed} />
</div>

{#snippet failed(words: string)}
    {#if said === ''}
        <p class="said">{words}</p>
    {/if}
{/snippet}

{#snippet rowActions(row: TreeRow, reach: number)}
    {@const folder = folderOf(row.root)}
    {#if row.depth === 0 && row.path === '' && row.root !== home && folder !== undefined}
        <ToolButton
            label={t('hpc.files_close', folder)}
            glyph="dismiss"
            compact
            tabindex={reach}
            onclick={() => onclose(folder)}
        />
    {/if}
{/snippet}

<style>
    /* A failure: one line at the indent of the section's rows, in the failure tone, the form of
       every failure under Files (files/Files.svelte). */
    .said {
        margin: 0;
        padding: 2px 8px 4px var(--hpc-rows);
        color: var(--c-red-d-txt);
        font-size: var(--fs-sm);
        overflow-wrap: anywhere;
    }

    /* The tree scrolls inside the section, which is the box its rows are windowed against. */
    .scroll {
        max-height: calc(var(--tree-row) * var(--text-scale, 1) * 20);
        overflow: auto;
    }
</style>
