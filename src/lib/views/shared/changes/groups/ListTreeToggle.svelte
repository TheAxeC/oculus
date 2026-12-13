<script lang="ts">
    // Layer 3, shared view partial. The one button that switches the change groups between their
    // list and their tree, drawn by the Repositories view's and the Deposits view's toolbars and by
    // a session's Changes section: View as List while the tree is drawn, View as Tree while the
    // list is. A press hands the caller the other mode, which the caller keeps in its own state.

    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import { t } from '$lib/state/shared/words/text';

    type Props = {
        /** The mode drawn: the list or the tree. */
        mode: 'list' | 'tree';
        /** Draw the other mode. */
        onmode: (mode: 'list' | 'tree') => void;
        /** Drawn without a box, as a view's toolbar draws its buttons. */
        bare?: boolean;
        /** The tab order a section header's actions hand their buttons. */
        tabindex?: number;
    };

    let { mode, onmode, bare = false, tabindex }: Props = $props();
</script>

{#if mode === 'tree'}
    <ToolButton
        label={t('repositories.view_list')}
        glyph="list"
        compact
        {bare}
        {tabindex}
        onclick={() => onmode('list')}
    />
{:else}
    <ToolButton
        label={t('repositories.view_tree')}
        glyph="view_tree"
        compact
        {bare}
        {tabindex}
        onclick={() => onmode('tree')}
    />
{/if}
