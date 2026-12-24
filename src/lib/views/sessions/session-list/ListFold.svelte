<script lang="ts">
    // Layer 3, partial. One fold of the Sessions tab's list, Sessions or Terminals: a section head
    // with the count of its own rows, and under it the caller's rows in a box at most ten rows
    // tall that scrolls inside itself.
    import type { Snippet } from 'svelte';
    import TreeSection from '$lib/ui/tree/TreeSection.svelte';
    import type { TreeNav } from '$lib/ui/tree/tree-keys';

    type Props = {
        /** The fold's name, already translated. */
        label: string;
        /** The fold's key, the id of its head in the tree (session-list.ts). */
        id: string;
        nav: TreeNav;
        /** How many rows it holds. */
        count: number;
        open: boolean;
        ontoggle: () => void;
        children: Snippet;
    };
    const { label, id, nav, count, open, ontoggle, children }: Props = $props();
</script>

<TreeSection {label} {id} {nav} {count} {open} {ontoggle}>
    <li class="fold" role="none" tabindex="-1" data-list-fold={id}>
        {@render children()}
    </li>
</TreeSection>

<style>
    /* It scrolls inside itself and is no Tab stop of its own: the tree is one. No row sticks to
       its top, so a row an arrow moves to is scrolled wholly into it. */
    .fold {
        max-height: calc(10 * var(--tree-row) * var(--text-scale, 1));
        overflow: auto;
    }
</style>
