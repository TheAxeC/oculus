<script lang="ts">
    // Layer 3, shared view part of views/sources/repositories/Repositories.svelte and
    // views/boards/deposits/Deposits.svelte. The end of the view's toolbar, in the order VS Code's
    // Source Control title bar draws it: View as List or View as Tree
    // (groups/ListTreeToggle.svelte), Reopen Closed Repositories while the tab has closed any, then
    // the view's `...` menu with the groups the view hands (`groups`), drawn while it holds any,
    // whose pick the view runs.

    import Menu from '$lib/ui/menu/Menu.svelte';
    import type { MenuGroup } from '$lib/ui/menu/menu-items';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import ListTreeToggle from '$lib/views/shared/changes/groups/ListTreeToggle.svelte';
    import { t } from '$lib/state/shared/words/text';

    type Props = {
        /** Whether the change groups are lists or folders. */
        mode: 'list' | 'tree';
        onmode: (mode: 'list' | 'tree') => void;
        /** How many rows the tab closed. */
        closed: number;
        /** Reopen Closed Repositories was pressed. */
        onreopen: () => void;
        /** The accessible name of the `...` menu. */
        label: string;
        /** The groups of the `...` menu. */
        groups: MenuGroup[];
        onpick: (id: string, event: MouseEvent, group?: string) => void;
    };

    let { mode, onmode, closed, onreopen, label, groups, onpick }: Props = $props();
</script>

<ListTreeToggle {mode} bare {onmode} />
{#if closed > 0}
    <ToolButton
        label={t('repositories.reopen_closed')}
        glyph="repositories"
        compact
        bare
        onclick={onreopen}
    />
{/if}
{#if groups.length > 0}
    <span data-repo-menu>
        <Menu
            {label}
            glyph="more"
            compact
            bare
            placement="down"
            align="right"
            items={[]}
            {groups}
            {onpick}
            own
        />
    </span>
{/if}
