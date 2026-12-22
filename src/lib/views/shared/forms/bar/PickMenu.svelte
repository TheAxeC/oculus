<script lang="ts">
    // Layer 3, shared view partial of the bar FilterBar.svelte and SliceLine.svelte draw for the
    // project boards, the collection views and the Map, and of the Map's Show button
    // (views/structure/map/Map.svelte). A button of that bar that opens a list of values to pick: a
    // group button of line 1 (one facet), the More button (several facets, each headed by its
    // name), the "+<n>" button at the end of line 2 (the slices folded off the line, each category
    // headed by its name) and the Map's Show button (the kinds of node it draws). The list has a
    // search field at its top, then the values, each with a dot in its hue, its words and its
    // count; an included value is ticked and its words are drawn filled in its hue, and the Venue
    // list draws behind each count a bar as long as the count is against the largest count of the
    // list. A list handed a `section` draws one heading over the run of its groups the section
    // names (a collection's Projects section in More), above the first of them, each group of the
    // run keeping its own heading under it.
    //
    // Typing filters the values by their words, over every heading; the arrows move; a press or
    // Enter on a row is the row press, which includes an off value, turns an included one off and
    // includes an excluded one, and the list stays open, so several are picked in one go. Given
    // `onexclude`, each row carries at its end a minus button, drawn while the pointer is over the
    // row, on the row the keyboard is on and always on an excluded row, whose press is the "not"
    // press (excludes an off or an included value, turns an excluded one off), as Shift+Enter on
    // the keyboard's row is; its click never reaches the row's own press, and Shift+Enter is kept
    // from bits-ui's Enter, so the row press does not also run. A list given none (the Map's Show
    // button) draws no minus button, and Shift+Enter there is the row press, as Enter is. A list of
    // single choices (`single`: a window of the Focus view's line) has no search field, no dot and
    // no count; it ticks the one value in force, drawn as plain words, and closes on a pick. An
    // excluded row draws its words struck through on a red chip with the minus glyph in place of
    // the tick, and a screen reader hears its words then "excluded". Escape closes it and gives the
    // focus back to the button without opening its tip, as a menu does (ui/menu/menu-items.ts
    // `menuClosing`); a press outside or Tab closes it and leaves the focus where it went.
    //
    // It is bits-ui's Popover holding bits-ui's Command, as the toolbar's popover and the palette
    // are: the opening, the closing, the focus going back, the keys and the selection are theirs,
    // and the filtering is done here over the words alone (`shouldFilter` off), so a value's id
    // never matches what was typed. The button is ui/menu/trigger/MenuOpener.svelte, handed the
    // popover's trigger, and the box is ui/frame/list/FloatingList.svelte, so the list looks as a
    // menu's list does, its rows in MenuList.svelte's tokens and its dots and badges in
    // MenuFace.svelte's. The words, the counts and the hues are the caller's, in the shapes of
    // state/boards/board/filter-menu.ts (`FilterGroup`, `FilterChoice`). Beside the button it draws
    // the red badge and the amber mark of the counts a group carries (`badge`, `warning`).

    import { Command, Popover } from 'bits-ui';
    import Chip from '$lib/ui/controls/Chip.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import Unseen from '$lib/ui/display/text/Unseen.svelte';
    import Search from '$lib/ui/controls/text/Search.svelte';
    import Glyph from '$lib/ui/display/Glyph.svelte';
    import FloatingList from '$lib/ui/frame/list/FloatingList.svelte';
    import { menuClosing } from '$lib/ui/menu/menu-items';
    import MenuOpener from '$lib/ui/menu/trigger/MenuOpener.svelte';
    import type { FilterChoice, FilterGroup } from '$lib/state/boards/board';
    import { t } from '$lib/state/shared/words/text';

    type Props = {
        /** The button's words, which carry the picks ("Form: journal article +1"). */
        label: string;
        /** The groups of values the list holds. */
        groups: FilterGroup[];
        /** Whether each group is headed by its name, for a list of several. */
        headed?: boolean;
        /** The row press on one value of one group. */
        onpick: (group: string, value: string) => void;
        /**
         * The "not" press on one value of one group; with none the rows draw no minus button and
         * Shift+Enter is the row press.
         */
        onexclude?: (group: string, value: string) => void;
        /** A red badge beside the button ("2 blocked"), or the empty string for none. */
        badge?: string;
        /** The words of an amber mark beside the button, its tip, or the empty string for none. */
        warning?: string;
        /** One heading over the run of groups `ids` names, for a headed list; none for none. */
        section?: { heading: string; ids: readonly string[] };
        /** Whether the list is of single choices: no search, dot or count, closed by a pick. */
        single?: boolean;
    };

    let {
        label,
        groups,
        headed = false,
        onpick,
        onexclude,
        badge = '',
        warning = '',
        section,
        single = false
    }: Props = $props();

    /** Whether the list is open, and what is typed in its search field. */
    let open = $state(false);
    let query = $state('');

    /** The values whose words hold what is typed, each group with none left out. */
    const shown = $derived.by(() => {
        const needle = query.trim().toLowerCase();
        return groups
            .map((group) => ({
                ...group,
                items: group.items.filter((one) => one.label.toLowerCase().includes(needle))
            }))
            .filter((group) => group.items.length > 0);
    });

    /** The id of the first group shown of the section's run, which the section heading is over. */
    const sectionStart = $derived(shown.find((group) => section?.ids.includes(group.id))?.id);

    /** The value of a row in the list, which bits-ui's Command names the selected row by. */
    function rowValue(group: FilterGroup, choice: FilterChoice): string {
        return `${group.id}\n${choice.id}`;
    }

    /** The row the keyboard is on, by its value, kept by bits-ui's Command. */
    let selected = $state('');

    /** Each row shown by its value, as the group and the value its presses hand back. */
    const rows = $derived(
        new Map(
            shown.flatMap((group) =>
                group.items.map((choice): [string, [string, string]] => [
                    rowValue(group, choice),
                    [group.id, choice.id]
                ])
            )
        )
    );

    /**
     * Shift+Enter is the "not" press on the keyboard's row where the list has one, and cancels
     * bits-ui's Enter, which runs after this handler only while the event is not cancelled, so the
     * row press does not run too. In a list with none it cancels nothing, and bits-ui's Enter makes
     * it the row press.
     */
    function shiftEnter(event: KeyboardEvent): void {
        if (onexclude === undefined) return;
        if (event.key !== 'Enter' || !event.shiftKey || event.isComposing) return;
        event.preventDefault();
        const row = rows.get(selected);
        if (row !== undefined) onexclude(row[0], row[1]);
    }

    /** The minus button's press: the "not" press alone, its click kept from the row. */
    function notPress(event: MouseEvent, group: FilterGroup, choice: FilterChoice): void {
        event.stopPropagation();
        onexclude?.(group.id, choice.id);
    }

    /** The element around the button, which holds the button the focus goes back to. */
    let pick = $state<HTMLElement | null>(null);

    /**
     * How the list closes, as a menu's does: Escape gives the focus back to the button quietly, so
     * its tip does not open over the bar under it, and a press outside or Tab leaves the focus
     * where the reader put it.
     */
    const closing = menuClosing(() => pick?.querySelector('button'));

    /** The search starts empty each time the list opens. */
    function changed(next: boolean): void {
        if (next) query = '';
        closing.changed(next);
    }

    /** The row press, which closes a list of single choices, the focus going back to its button. */
    function picked(group: FilterGroup, choice: FilterChoice): void {
        onpick(group.id, choice.id);
        if (single) open = false;
    }

    /** The hue of a value's dot, its bar and its fill while picked, as inline custom properties. */
    function toneStyle(choice: FilterChoice): string {
        return `--tone: var(--c-${choice.tone}); --on-tone: var(--on-c-${choice.tone})`;
    }

    /** The hue of a group's heading, and none for a group that has none (the "other" slices). */
    function headingStyle(group: FilterGroup): string | undefined {
        return group.tone === '' ? undefined : `--tone: var(--c-${group.tone}-txt)`;
    }
</script>

{#snippet row(group: FilterGroup, choice: FilterChoice)}
    <Command.Item value={rowValue(group, choice)} onSelect={() => picked(group, choice)}>
        {#snippet child({ props })}
            <div
                {...props}
                class="item"
                class:current={choice.active && !single}
                class:excluded={choice.excluded}
                title={choice.title}
                style={toneStyle(choice)}
            >
                <span class="label">{choice.label}</span>
                {#if choice.excluded}
                    <Unseen>{t('board.excluded_state')}</Unseen>
                {/if}
                <span class="check" aria-hidden="true">
                    {#if choice.excluded}
                        <Glyph name="exclude" />
                    {:else if choice.active}
                        <Glyph name="check" />
                    {/if}
                </span>
                {#if !single}
                    <span class="dot"></span>
                    <span class="count">{choice.count}</span>
                {/if}
                {#if choice.share !== undefined}
                    <span class="bar" style={`--share: ${choice.share}`}></span>
                {/if}
                {#if onexclude !== undefined}
                    <span class="not">
                        <ToolButton
                            small
                            bare
                            glyph="exclude"
                            label={choice.excluded
                                ? t('board.exclude_stop', choice.label)
                                : t('board.exclude', choice.label)}
                            tabindex={-1}
                            onclick={(event: MouseEvent) => notPress(event, group, choice)}
                        />
                    </span>
                {/if}
            </div>
        {/snippet}
    </Command.Item>
{/snippet}

<span class="pick" bind:this={pick}>
    <Popover.Root bind:open onOpenChange={changed}>
        <Popover.Trigger>
            {#snippet child({ props })}
                <MenuOpener
                    small
                    {label}
                    title={warning === '' ? label : warning}
                    trigger={props}
                />
            {/snippet}
        </Popover.Trigger>
        <Popover.Portal>
            <Popover.Content
                side="bottom"
                align="start"
                sideOffset={4}
                collisionPadding={8}
                onInteractOutside={closing.content.onInteractOutside}
                onkeydown={closing.content.onkeydown}
                onCloseAutoFocus={closing.content.onCloseAutoFocus}
            >
                {#snippet child({ wrapperProps, props })}
                    <div {...wrapperProps}>
                        <FloatingList {label} list={props} shape="grouped">
                            <Command.Root
                                shouldFilter={false}
                                loop
                                vimBindings={false}
                                {label}
                                bind:value={selected}
                                onkeydown={shiftEnter}
                            >
                                {#if !single}
                                    <Command.Input>
                                        {#snippet child({ props: input })}
                                            <Search
                                                value={query}
                                                placeholder={t('board.pick_search')}
                                                field={input}
                                                oninput={(value: string) => (query = value)}
                                            />
                                        {/snippet}
                                    </Command.Input>
                                {/if}
                                <Command.List>
                                    {#snippet child({ props: list })}
                                        <div {...list} class="values">
                                            {#each shown as group (group.id)}
                                                {#if headed && group.id === sectionStart}
                                                    <span class="section">{section?.heading}</span>
                                                {/if}
                                                {#if headed}
                                                    <Command.Group value={`group:${group.id}`}>
                                                        <Command.GroupHeading>
                                                            {#snippet child({ props: heading })}
                                                                <span
                                                                    {...heading}
                                                                    class="heading"
                                                                    style={headingStyle(group)}
                                                                >
                                                                    {group.heading}
                                                                </span>
                                                            {/snippet}
                                                        </Command.GroupHeading>
                                                        <Command.GroupItems>
                                                            {#each group.items as choice (choice.id)}
                                                                <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                                                                {@render row(group, choice)}
                                                            {/each}
                                                        </Command.GroupItems>
                                                    </Command.Group>
                                                {:else}
                                                    {#each group.items as choice (choice.id)}
                                                        <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                                                        {@render row(group, choice)}
                                                    {/each}
                                                {/if}
                                            {/each}
                                            {#if shown.length === 0}
                                                <p class="empty">{t('board.empty')}</p>
                                            {/if}
                                        </div>
                                    {/snippet}
                                </Command.List>
                            </Command.Root>
                        </FloatingList>
                    </div>
                {/snippet}
            </Popover.Content>
        </Popover.Portal>
    </Popover.Root>
    {#if badge !== ''}
        <Chip label={badge} tone="red" filled />
    {/if}
    {#if warning !== ''}
        <span class="warning" aria-hidden="true">
            <Glyph name={t('board.warn_glyph')} />
        </span>
    {/if}
</span>

<style>
    /* The button with its badge and its mark: one piece of the bar that does not wrap. */
    .pick {
        display: inline-flex;
        flex: none;
        align-items: center;
        gap: 4px;
    }

    .warning {
        display: inline-flex;
        color: var(--c-amber-txt);
    }

    .values {
        display: flex;
        flex-direction: column;
        margin-top: 4px;
    }

    /* A group's heading, as a menu's group heading is drawn, in its facet's or category's hue. */
    .heading {
        display: block;
        padding: 6px 6px 2px;
        font-size: var(--fs-xs);
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: var(--tone, var(--muted-txt, var(--muted)));
    }

    /* The heading over a run of groups: a rule above it parts the run from the groups before it,
       and its words are drawn in the ink colour at a group heading's size, so it reads as the
       heading of the group headings under it. */
    .section {
        display: block;
        margin-top: 4px;
        padding: 8px 6px 0;
        border-top: 1px solid var(--line);
        font-size: var(--fs-xs);
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: var(--ink-txt, var(--ink));
    }

    /* A value's row in a menu's look: the words first for the reader of a row's text, then the
       tick, the dot before them by the flex order, the count at the end as a menu item's badge,
       and the Venue list's bar after the count. */
    .item[data-selected] {
        background: var(--chip);
    }

    .label {
        min-width: 0;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
    }

    /* A picked value's words are drawn as a chip filled in its hue, the pair of tokens a filled
       Chip.svelte paints, so a pick reads in its own colour. */
    .item.current .label {
        padding: 0 6px;
        border-radius: var(--radius-pill);
        background: var(--tone);
        color: var(--on-tone);
    }

    /* An excluded value's words are struck through on a chip filled in the red, the pair of tokens
       a filled red Chip.svelte paints, whatever the value's own hue. */
    .item.excluded .label {
        padding: 0 6px;
        border-radius: var(--radius-pill);
        background: var(--c-red);
        color: var(--on-c-red);
        text-decoration: line-through;
    }

    /* The minus button at the row's end keeps its room on every row, so the counts stay in one
       column, and is drawn on the row under the pointer, the row the keyboard is on and an
       excluded row. */
    .not {
        display: inline-flex;
        flex: none;
        visibility: hidden;
    }

    .item:hover .not,
    .item[data-selected] .not,
    .item.excluded .not {
        visibility: visible;
    }

    .check {
        order: -2;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        width: 1em;
        height: 1em;
    }

    .dot {
        order: -1;
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: var(--tone);
        flex: none;
    }

    .count {
        margin-left: auto;
        padding: 0 4px;
        border-radius: var(--radius-pill);
        background: var(--chip);
        color: var(--accent-txt, var(--accent));
        font-family: var(--font-num);
        font-size: var(--fs-xs);
    }

    .bar {
        flex: none;
        width: calc(var(--share) * 48px);
        min-width: 2px;
        height: 6px;
        border-radius: var(--radius-pill);
        background: var(--tone);
    }

    .empty {
        margin: 4px 6px;
        font-size: var(--fs-sm);
        color: var(--muted-txt, var(--muted));
    }
</style>
