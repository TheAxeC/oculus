<script lang="ts">
    // Layer 3, view partial of Deposits.svelte. The controls on the DEPOSITS section's head, in a
    // tab that lists every deposit, after the section's name and count: New Deposit (a menu of
    // every project whose deposit is not made, a pick choosing its row; its one disabled item says
    // so when every deposit is made), Fetch All (turning while the view's press waits or a run of
    // the deposit checks is in flight, not pressable while the press waits), Toggle Filters (drawn
    // pressed while the filter bar shows, marked while any of its controls is set) and Show (the
    // status ticks and Needs attention, its label as its name and its hover). They sit on the
    // section's head, as the Explorer's folder section of VS Code and Oculus's Graph section draw
    // theirs, since each acts on the whole list: a head's control is compact, a menu compact and
    // bare, and each takes the tabindex the head hands it, so they are tab stops only while the
    // head row holds the focus. What they act on stays in the view's keeping, which hands each its
    // state and its press, so this keeps no state of its own.

    import Menu from '$lib/ui/menu/Menu.svelte';
    import type { MenuItem } from '$lib/ui/menu/menu-items';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import { t } from '$lib/state/shared/words/text';

    type Props = {
        /** The tabindex the section's head hands its controls. */
        reach: number;
        /** New Deposit's items: every project whose deposit is not made. */
        unmade: MenuItem[];
        /** A pick of New Deposit, by the project's id. */
        onnew: (id: string) => void;
        /** Whether Fetch All turns: the view's press waits or a run of the checks is in flight. */
        turning: boolean;
        /** Whether the view's press of Fetch All waits for its answer. */
        waiting: boolean;
        onfetch: () => void;
        /** Whether the filter bar shows. */
        filtersShown: boolean;
        /** Whether any control of the filter bar is set, shown or hidden. */
        filtersSet: boolean;
        ontoggle: () => void;
        /** Show's items, top to bottom. */
        shows: MenuItem[];
        /** A pick of Show, by its id. */
        onshow: (id: string) => void;
    };

    let {
        reach,
        unmade,
        onnew,
        turning,
        waiting,
        onfetch,
        filtersShown,
        filtersSet,
        ontoggle,
        shows,
        onshow
    }: Props = $props();
</script>

<Menu
    label={t('deposits.new_deposit')}
    glyph="add"
    compact
    bare
    placement="down"
    align="right"
    tabindex={reach}
    items={unmade.length > 0 ? unmade : [{ id: '', label: t('deposits.new_none'), disabled: true }]}
    onpick={(id: string) => {
        if (id !== '') onnew(id);
    }}
/>
<ToolButton
    label={t('deposits.fetch_all')}
    title={t('deposits.fetch_all_title')}
    glyph="fetch"
    compact
    tabindex={reach}
    {turning}
    disabled={waiting}
    onclick={onfetch}
/>
<ToolButton
    label={t('deposits.toggle_filters')}
    glyph="sliders"
    compact
    tabindex={reach}
    pressed={filtersShown}
    mark={filtersSet ? t('deposits.filters_set') : ''}
    onclick={ontoggle}
/>
<Menu
    label={t('deposits.show')}
    glyph="show_statuses"
    compact
    bare
    placement="down"
    align="right"
    tabindex={reach}
    items={shows}
    onpick={onshow}
/>
