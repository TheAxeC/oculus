<script lang="ts">
    // Layer 3, view partial of Cluster.svelte. The Files section of a cluster of Live HPC, drawn as
    // the Files view's explorer over the cluster account's folders: its heading is the section's
    // explorer heading one level in under the cluster, as Pending and Finished are, holding the box
    // "Go to folder" (files/GoTo.svelte, the caller's `end`) and, while the pointer is over it or
    // the focus is in it, the explorer's own title actions
    // (shared/explorer/control/ExplorerActions.svelte): New File..., New Folder..., Refresh
    // Explorer, which lists every folder of the section again since nothing watches the cluster,
    // Collapse Folders in Explorer, and the `...` menu with Show Hidden Files and File Nesting.
    // Show Ignored Files is not among them, since a cluster's folders carry no git marks. The
    // actions keep their whole width when the heading is short of room, and the box gives way.
    // Under the heading is one explorer tree (files/ClusterTree.svelte) whose folders are the
    // account's home, drawn as `~`, and each folder opened by Go to folder, each a top-level folder
    // row as the Files view draws each folder of a workspace; a folder opened by Go to folder
    // carries an x among its controls on hover that closes it. Above the tree stand, each in one
    // red line at the indent of the section's rows, why Go to folder opened nothing and the
    // remote's words for the last request that failed.
    //
    // The tree is the Files view's (shared/explorer/rooted-tree.svelte.ts over RootedTree.svelte),
    // built over a client whose file and explorer stores are the cluster's (ClusterFiles, made by
    // the cluster), whose terminal start logs in on the cluster and whose change log is empty,
    // provided to every part below through the client's context, so the tree reads and writes the
    // cluster, with the Files view's rows, menus, keys, drags and name boxes, and the Files view
    // keeps the page's own. It draws no git mark, no problem mark and no bookmark star (`bare`),
    // takes no folder off and moves none, and opens at the home.

    import { setContext, untrack, type Snippet } from 'svelte';
    import TreeSection from '$lib/ui/tree/TreeSection.svelte';
    import ExplorerActions from '$lib/views/shared/explorer/control/ExplorerActions.svelte';
    import ClusterTree from './ClusterTree.svelte';
    import { createRootedTree } from '$lib/views/shared/explorer/rooted-tree.svelte';
    import type { ClientState } from '$lib/state/client/context';
    import type { TerminalAnswer } from '$lib/state/sessions/terminal/pty/pty-io';
    import type { ClusterFiles } from '$lib/state/sources/fs-parts/cluster-files.svelte';
    import { clusterTreeKey } from '$lib/state/sources/explorer/view/card-tree';
    import { treeKey, type FsRoot } from '$lib/state/sources/fs';
    import { t } from '$lib/state/shared/words/text';
    import { STATE_KEY, useState } from '$lib/state/client/use';

    let {
        tab,
        resource,
        files,
        roots,
        open,
        ontoggle,
        said,
        end,
        onclose
    }: {
        /** The Live HPC tab's id, under which the tree keeps its record. */
        tab: string;
        /** The cluster's key, which the heading's id names. */
        resource: string;
        files: ClusterFiles;
        /** The cluster's home first, then each folder opened by Go to folder. */
        roots: FsRoot[];
        /** Whether the section is open, and its fold. */
        open: boolean;
        ontoggle: () => void;
        /** Why Go to folder opened nothing, or the empty string. */
        said: string;
        /** The box "Go to folder" on the heading. */
        end: Snippet;
        /** Close a folder opened by Go to folder. */
        onclose: (folder: string) => void;
    } = $props();

    const client = useState();

    /**
     * Open in Integrated Terminal on a cluster's row: a shell of the page, started in the first
     * folder of the workspace, runs the ssh line the cluster route answers for the row's folder.
     */
    async function startTerminal(
        kind: Parameters<ClientState['terminals']['startTerminal']>[0],
        cwd: string
    ): Promise<TerminalAnswer> {
        const got = await files.terminalLine(cwd);
        if ('error' in got) return { ok: false, id: '', error: got.error };
        const started = await client.terminals.startTerminal(
            kind,
            client.fs.roots().at(0)?.dir ?? ''
        );
        if (started.ok) client.terminals.sendInput(started.id, `${got.line}\r`);
        return started;
    }

    const cluster = untrack((): ClientState => ({
        ...client,
        fs: files.fs,
        explorer: files.explorer,
        terminals: { ...client.terminals, startTerminal },
        changes: {
            ...client.changes,
            latest: () => Promise.resolve([]),
            reload: () => undefined
        }
    }));
    setContext(STATE_KEY, cluster);

    /** The home's key, which the tree's record is kept under and which opens on its first draw. */
    const home = $derived(roots[0].key);
    const owner = $derived(clusterTreeKey(tab, home));
    const workspace = {
        get saved() {
            return client.fs.workspaces();
        },
        get current() {
            return { name: '', roots };
        }
    };
    const tree = createRootedTree(cluster, {
        workspace,
        owner: () => owner,
        roots: () => roots,
        top: () => null,
        up: () => null,
        following: () => true,
        unsaved: () => [treeKey(home, '')],
        bare: true
    });
</script>

<li class="part" role="none" data-section="files">
    <TreeSection
        label={t('hpc.files_title')}
        id={`hpc:${resource}:files`}
        level={2}
        depth={1}
        {open}
        {ontoggle}
        {end}
        noTopLine
        keptActions
    >
        {#snippet actions(reach: number)}
            <ExplorerActions
                {reach}
                hidden={tree.listed.hidden}
                nesting={tree.view.nesting}
                onnewfile={() => tree.tab.newItem('file')}
                onnewfolder={() => tree.tab.newItem('folder')}
                onrefresh={() => void files.refresh()}
                oncollapse={tree.tab.collapseAll}
                onflip={tree.tab.flip}
            />
        {/snippet}
        {#if said !== ''}
            <li class="said" role="none">{said}</li>
        {/if}
        {#if files.said() !== ''}
            <li class="said" role="none">{t('hpc.files_failed', files.said())}</li>
        {/if}
        <li role="none">
            <ClusterTree {tree} {workspace} {owner} {home} said={files.said()} {onclose} />
        </li>
    </TreeSection>
</li>

<style>
    .part {
        min-width: 0;
    }

    /* A failure: one line at the indent of the section's rows, in the failure tone, as every
       failure under a heading of the cluster is said (Cluster.svelte). */
    .said {
        padding: 2px 8px 4px var(--hpc-rows);
        color: var(--c-red-d-txt);
        font-size: var(--fs-sm);
        overflow-wrap: anywhere;
    }
</style>
