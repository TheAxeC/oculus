<script lang="ts">
    // Layer 3, shared view partial of the project boards and the Present view, through the shared
    // board bar (BoardBar.svelte), the collection views
    // (views/boards/collection/Collection.svelte), the Map (views/structure/map/Map.svelte) and the
    // Focus view (its FocusBar.svelte). Line 1 of their bar: the search, drawn when the caller
    // gives `onsearch`; the caller's toggles (`toggles`: a board's stale, deadline and waiting
    // toggles, the Map's Show button and nothing on a collection); Mine only, drawn when the caller
    // gives `onmine` while a person is marked as the user (`named`) and drawn disabled, its tip
    // saying every project here is the user's, where it would change nothing (`mine`); then one
    // group button per group `line` names, in that order, each reading its included and excluded
    // values ("Situation: blocked, not paused +2") and opening its values (PickMenu.svelte); then
    // More, which holds the groups `line` does not name as headed sections. A group button carries
    // the red badge and the amber mark the caller gives it by its id (`badges`: a board's Situation
    // and Venue). A caller's `section` names a run of the groups More holds, which More lists last
    // under one heading over their own (a collection's Projects section). After More, a caller may
    // draw groups of single choices (`single`: the Focus view's windows), each a button reading the
    // one value in force ("Deadlines: 90 days") whose list ticks that value and closes on a pick,
    // handed back through `onchoose`; and at the line's end its own controls (`end`: the Focus
    // view's Clear all and Quick add). Neither ever folds.
    //
    // The line is one line wherever the controls that never fold fit in it: the group buttons that
    // do not fit beside the controls before them and after them go into More, last in, first out,
    // the search keeping `SEARCH_MIN`; More then holds their sections first, and carries the badge
    // and the mark of a group it holds. In a pane too narrow for the search, the toggles, Mine
    // only, More, the single choices and the end together (the Present view beside the editor),
    // every group is in More and the line wraps (`cramped`), the run of the single choices and the
    // end wrapping inside its own width, so each of them stays in reach. The folding is
    // ui/frame/toolbar/FoldRun.svelte's, which line 2 (SliceLine.svelte) folds by too; a render
    // with no layout draws every group button. The project boards, the collection views and the Map
    // give no single choices and no end: their line is the search, the toggles, Mine only, the
    // group buttons and More.
    //
    // It holds no state of its caller and works nothing out: the search, the groups and the counts
    // are the caller's, computed by pure functions of state/boards/, and every press is handed back
    // through `onsearch`, `onmine`, `ontoggle` (the row press on a value) or `onexclude` (the "not"
    // press on a value: the minus button at its row's end, or Shift+Enter on its row), which write
    // the caller's instance state. `onexclude` is required, so every bar that draws this line
    // excludes.

    import type { Snippet } from 'svelte';
    import Chip from '$lib/ui/controls/Chip.svelte';
    import Search from '$lib/ui/controls/text/Search.svelte';
    import FoldRun from '$lib/ui/frame/toolbar/FoldRun.svelte';
    import PickMenu from './PickMenu.svelte';
    import { groupWords, moreWords, type FilterGroup } from '$lib/state/boards/board';
    import { t } from '$lib/state/shared/words/text';

    /** The red badge and the amber mark of one group button, each the empty string for none. */
    type Badge = { badge?: string; warning?: string };

    type Props = {
        /** The line's accessible name, already translated. */
        label: string;
        /** What is typed in the search box, and its placeholder, already translated. */
        search?: string;
        placeholder?: string;
        /** What the search box hands each change to; with none the line draws no search box. */
        onsearch?: (value: string) => void;
        /** The caller's toggles, drawn after the search and never folded. */
        toggles?: Snippet;
        /** Whether a person is marked as the user, which draws Mine only. */
        named?: boolean;
        /** Whether Mine only changes what is shown, which is where it is pressable and applied. */
        mine?: boolean;
        /** Whether Mine only is on. */
        pressed?: boolean;
        /** What a press of Mine only calls; with none the line draws no Mine only. */
        onmine?: () => void;
        /** Every group of the bar, one per facet with its counts. */
        groups: FilterGroup[];
        /** The ids of the groups line 1 draws as buttons, in their order. */
        line: readonly string[];
        /** The badge and the mark of a group button, by its group's id. */
        badges?: Partial<Record<string, Badge>>;
        /** The row press on one value of one group, a click or Enter on its row. */
        ontoggle: (group: string, value: string) => void;
        /** The "not" press on one value of one group: it excludes it or turns its exclude off. */
        onexclude: (group: string, value: string) => void;
        /** One heading More draws over the groups `ids` names, which it lists last. */
        section?: { heading: string; ids: readonly string[] };
        /** The groups of single choices drawn after More, each value ticked alone. */
        single?: FilterGroup[];
        /** The pick of one value of one group of single choices. */
        onchoose?: (group: string, value: string) => void;
        /** The caller's controls at the line's end, never folded. */
        end?: Snippet;
    };

    let {
        label,
        search = '',
        placeholder = '',
        onsearch,
        toggles: callerToggles,
        named = false,
        mine = false,
        pressed = false,
        onmine,
        groups,
        line: lineIds,
        badges = {},
        ontoggle,
        onexclude,
        section,
        single = [],
        onchoose,
        end: callerEnd
    }: Props = $props();

    /** The narrowest the search box is drawn while group buttons are folded into More. */
    const SEARCH_MIN = 120;

    /** How wide More is taken to be before it is first drawn. */
    const MORE_GUESS = 64;

    const lineGroups = $derived(lineIds.flatMap((id) => groups.find((one) => one.id === id) ?? []));
    const ownGroups = $derived(groups.filter((one) => !lineIds.includes(one.id)));

    /** How many group buttons line 1 draws, and null while it draws all of them. */
    let shown: number | null = $state(null);

    let line = $state<HTMLElement | null>(null);
    let toggles = $state<HTMLElement | null>(null);
    let moreBox = $state<HTMLElement | null>(null);
    /** The single choices and the end, drawn only while the caller gives either. */
    let after = $state<HTMLElement | null>(null);
    /** The width More was last drawn at. */
    let moreWidth = MORE_GUESS;
    /** Whether the controls that never fold pass the line's width, which wraps the line. */
    let cramped = $state(false);

    const folded = $derived(shown === null ? [] : lineGroups.slice(shown));
    /** Whether a group is of the section's run, which More lists after the rest. */
    const inSection = (group: FilterGroup): boolean => section?.ids.includes(group.id) ?? false;
    const moreGroups = $derived([
        ...folded,
        ...ownGroups.filter((group) => !inSection(group)),
        ...ownGroups.filter(inSection)
    ]);

    /** The first badge, or the first mark, of the folded groups that carry one, for More. */
    function foldedMark(kind: keyof Badge): string {
        return folded.map((one) => badges[one.id]?.[kind] ?? '').find((one) => one !== '') ?? '';
    }

    /**
     * The room the group buttons have: the line less the search at its narrowest where it is
     * drawn, the toggles, where More holds groups of its own, More, and the single choices and the
     * end where they are drawn, each with a gap before the next; More is the opener only while it
     * holds nothing else.
     */
    function room(gap: number): { room: number; opener: number } | null {
        if (line === null || toggles === null) return null;
        if (moreBox !== null) moreWidth = moreBox.getBoundingClientRect().width;
        const always = ownGroups.length > 0;
        const searched = onsearch !== undefined;
        const tail = after === null ? 0 : after.getBoundingClientRect().width + gap;
        const fixed =
            (searched ? SEARCH_MIN : 0) +
            toggles.getBoundingClientRect().width +
            gap * ((always ? 2 : 1) + (searched ? 1 : 0)) +
            (always ? moreWidth : 0) +
            tail;
        const width = line.getBoundingClientRect().width;
        // More is drawn beside the fixed controls once a group folds, so it counts here too.
        cramped = fixed + (always ? 0 : gap + moreWidth) > width;
        return { room: width - fixed, opener: always ? 0 : moreWidth };
    }
</script>

{#snippet button(group: FilterGroup)}
    <PickMenu
        label={groupWords(group)}
        groups={[group]}
        onpick={ontoggle}
        {onexclude}
        badge={badges[group.id]?.badge ?? ''}
        warning={badges[group.id]?.warning ?? ''}
    />
{/snippet}

<div class="line" class:cramped role="toolbar" aria-label={label} bind:this={line}>
    {#if onsearch !== undefined}
        <span class="search">
            <Search fill value={search} {placeholder} oninput={onsearch} />
        </span>
    {/if}
    <span class="toggles" bind:this={toggles}>
        {@render callerToggles?.()}
        {#if named && onmine !== undefined}
            <Chip
                label={t('roles.mine')}
                title={mine ? t('roles.mine_tip') : t('board.mine_all')}
                {pressed}
                disabled={!mine}
                onclick={onmine}
            />
        {/if}
    </span>
    <FoldRun
        items={lineGroups}
        key={(group: FilterGroup) => group.id}
        item={button}
        box={line}
        {room}
        bind:shown
    />
    {#if moreGroups.length > 0}
        <span class="more" bind:this={moreBox}>
            <PickMenu
                label={moreWords(moreGroups)}
                groups={moreGroups}
                headed
                {section}
                onpick={ontoggle}
                {onexclude}
                badge={foldedMark('badge')}
                warning={foldedMark('warning')}
            />
        </span>
    {/if}
    {#if single.length > 0 || callerEnd !== undefined}
        <span class="after" bind:this={after}>
            {#each single as group (group.id)}
                <PickMenu
                    label={groupWords(group)}
                    groups={[group]}
                    single
                    onpick={(id: string, value: string) => onchoose?.(id, value)}
                />
            {/each}
            {@render callerEnd?.()}
        </span>
    {/if}
</div>

<style>
    /* One line: the search takes what the controls leave, down to its minimum, and the group
       buttons past the line's room are folded into More. Until the first measure the line clips
       what passes its width rather than scrolling the bar sideways; a line too narrow for the
       controls that never fold wraps (.cramped). */
    .line {
        display: flex;
        flex: 1 0 100%;
        align-items: center;
        gap: 6px;
        min-width: 0;
        overflow: hidden;
    }

    .line.cramped {
        flex-wrap: wrap;
    }

    .search {
        display: flex;
        flex: 1 1 0;
        min-width: 120px;
    }

    .toggles {
        display: inline-flex;
        flex: none;
        align-items: center;
        gap: 6px;
    }

    .more {
        display: inline-flex;
        flex: none;
    }

    .after {
        display: inline-flex;
        flex: none;
        align-items: center;
        gap: 6px;
    }

    /* The single choices and the end wrap once they are wider than the whole line. The box is then
       as wide as the line, which `room` reads as too wide to stand beside the rest, so a measure of
       the wrapped line leaves it wrapped. */
    .line.cramped .after {
        flex-wrap: wrap;
        max-width: 100%;
    }
</style>
