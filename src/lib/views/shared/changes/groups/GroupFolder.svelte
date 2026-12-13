<script lang="ts">
    // Layer 3, shared view partial. One folder row of a change group in the tree mode, drawn under
    // the group's header row: a level below the header and one more for each folder above it, the
    // indent to match, open unless the view's closed list names its id, a press opening or closing
    // it. The Deposits view's Changes groups (views/boards/deposits/DepositChanges.svelte) and an
    // app's source groups (views/sources/repositories/apps/AppSourceGroup.svelte) draw their
    // folders with it and hand it the controls their own route runs.

    import type { Snippet } from 'svelte';
    import TreeItem from '$lib/ui/tree/TreeItem.svelte';
    import type { TreeNav } from '$lib/ui/tree/tree-keys';
    import type { FolderRow } from '$lib/state/sources/repositories/change-tree';

    type Props = {
        row: FolderRow;
        /** The row's id in the tree, which the closed list names. */
        id: string;
        nav: TreeNav;
        /** The ids of the folders the view keeps closed. */
        collapsed: readonly string[];
        /** Open or close the folder, handed its id. */
        ontoggle: (id: string) => void;
        /** The row's accessible name, when it says more than the folder's name. */
        name?: string;
        /** The folder's name for the icon theme, when the row draws the theme's folder icon. */
        folder?: string;
        /** The row's controls, handed the tabindex they take. */
        actions: Snippet<[number]>;
    };

    let { row, id, nav, collapsed, ontoggle, name, folder, actions }: Props = $props();
</script>

<TreeItem
    label={row.name}
    {name}
    {folder}
    {id}
    {nav}
    level={3 + row.depth}
    depth={2 + row.depth}
    expanded={!collapsed.includes(id)}
    onclick={() => ontoggle(id)}
    {actions}
/>
