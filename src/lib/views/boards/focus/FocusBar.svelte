<script lang="ts">
    // Layer 3, view partial of views/boards/focus/Focus.svelte. The Focus view's filter line, under
    // its header: the project boards' first line (views/shared/forms/bar/FilterBar.svelte) with
    // Mine only and the Role group while a person is marked as the user, the Tier group, the Pillar
    // group while a pillar exists and the Hub group while the workspace has more than one hub, each
    // with the boards' include press and "not" press and their button words ("Tier: not software");
    // then the five windows, each a button reading the choice in force ("Deadlines: 90 days") whose
    // list ticks it and closes on a pick; then Clear all, the boards' button with their words,
    // drawn while a pick or a window differs from a new tab's start; then Quick add, always drawn
    // and always last, whose list names what it adds: a follow-up, a subtask or a deadline.
    //
    // It holds no state: the groups and the counts are the board's (state/boards/focus/filter.ts
    // `focusGroups`), the windows' groups and Clear all's rule state/boards/focus/tab.ts's, and
    // every press hands the new picks or windows back to the board, which keeps them in the tab's
    // instance state. A pick of Quick add is handed back too, and the board opens the form.

    import Menu from '$lib/ui/menu/Menu.svelte';
    import type { MenuItem } from '$lib/ui/menu/menu-items';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import FilterBar from '$lib/views/shared/forms/bar/FilterBar.svelte';
    import type { DatedKind } from '$lib/views/shared/card/record/record-menu';
    import { withExclude, withPick, type FilterGroup } from '$lib/state/boards/board';
    import {
        tabSet,
        windowGroups,
        withWindow,
        type FocusFilter,
        type FocusWindows
    } from '$lib/state/boards/focus/tab';
    import { t } from '$lib/state/shared/words/text';

    type Props = {
        /** The picks in force, and the windows. */
        filter: FocusFilter;
        windows: FocusWindows;
        /** Whether a person is marked as the user, which draws Mine only. */
        named: boolean;
        /** Whether Mine only would hide a row of the page, where it is pressable. */
        mineHides: boolean;
        /** The groups of the line, in its order. */
        groups: FilterGroup[];
        /** Keep new picks, new windows, or a new tab's of both. */
        onfilter: (filter: FocusFilter) => void;
        onwindows: (windows: FocusWindows) => void;
        onclear: () => void;
        /** Open the form that adds one of a kind. */
        onadd: (kind: DatedKind) => void;
    };

    let { filter, windows, named, mineHides, groups, onfilter, onwindows, onclear, onadd }: Props =
        $props();

    const ids = $derived(groups.map((group) => group.id));
    const single = $derived(windowGroups(windows));
    const set = $derived(tabSet(filter, windows, named, ids));

    /** The kinds Quick add lists, each with its words. */
    const kinds: (MenuItem & { id: DatedKind })[] = $derived([
        { id: 'followup', label: t('focus.add_followup') },
        { id: 'subtask', label: t('focus.add_subtask') },
        { id: 'deadline', label: t('focus.add_deadline') }
    ]);

    function add(id: string): void {
        const picked = kinds.find((one) => one.id === id);
        if (picked !== undefined) onadd(picked.id);
    }
</script>

{#snippet end()}
    {#if set}
        <ToolButton small glyph="clear_all" label={t('board.filter_clear')} onclick={onclear} />
    {/if}
    <Menu label={t('focus.quick_add')} items={kinds} small placement="down" onpick={add} />
{/snippet}

<FilterBar
    label={t('focus.toolbar')}
    {named}
    mine={mineHides}
    pressed={filter.mine}
    onmine={() => onfilter({ ...filter, mine: !filter.mine })}
    {groups}
    line={ids}
    ontoggle={(facet: string, value: string) =>
        onfilter({ ...filter, ...withPick(filter, facet, value) })}
    onexclude={(facet: string, value: string) =>
        onfilter({ ...filter, ...withExclude(filter, facet, value) })}
    {single}
    onchoose={(group: string, value: string) => onwindows(withWindow(windows, group, value))}
    {end}
/>
