<script lang="ts">
    // Layer 3, primitive. The list of choices a menu shows while it is open: its entries, the
    // submenu of a choice that holds a list of its own, and the headed groups. The two openers the
    // tree has draw it: Menu.svelte's button, on bits-ui's Dropdown Menu, and ContextMenu.svelte's
    // right-click on what it wraps, on bits-ui's Context Menu. Both share bits-ui's menu parts, so
    // the one list serves both.
    //
    // It is drawn inside the opener's bits-ui content, whose attributes it is handed as `list` and
    // hands on to ui/frame/list/FloatingList.svelte, which paints the box and the look its items
    // share with the icon dropdown's; what a menu item holds and how it answers the pointer is
    // here. The keys are bits-ui's: the arrows, Home and End, type-ahead on each label, ArrowRight
    // or Enter on a choice with a list of its own to open it to the side, and ArrowLeft or Escape
    // in that list to close it and give the keyboard back to its choice. Where the list is placed
    // is bits-ui's too; a list longer than the room it is given scrolls.
    //
    // What one choice shows inside its row, its label, its dot, its glyph or picture, its badge and
    // its keys, is MenuFace.svelte's; the row, its keys and its submenu are here.
    //
    // A choice carrying `mark`, a toolbar button's mark carried into the menu, draws the button's
    // dot at the top right of its glyph or picture, and its accessible name is its label followed
    // by the mark's words, as the button's is, both from the files the button takes them from
    // (ui/frame/toolbar/MarkDot.svelte, marked-name.ts); the type-ahead reads its label alone.
    //
    // A choice carrying `action` draws a button of its own at the end of its row, a menu item for
    // the keys that follows the row's own, which runs the action's callback and picks nothing. The
    // opener hands `onact` the callback to answer once its list is gone, as it does for a pick.
    //
    // A choice carrying `rule` draws bits-ui's separator above it, the line VS Code draws between
    // its menu groups; a separator is no choice, so the arrow keys and the type-ahead pass over
    // it, and the list's first choice draws none (menu-items.ts, `ruleAbove`).
    //
    // A group draws its heading above its choices; a group whose heading is empty draws none, and
    // after another group it draws the rule above it, so a run with no heading still reads apart. A
    // group with no choices, the heading over the groups of a menu that follow it, is a plain
    // heading row and no group, so assistive technology announces no empty group. The submenu of a
    // choice carrying `heading` is drawn as one such group under that heading.
    //
    // A choice carrying `warning` is drawn in the warning tone, the amber a status bar item that
    // needs attention takes, in every menu.
    //
    // A choice carrying `disabled` takes no press and is drawn faded, and one that holds a list of
    // its own opens it neither by the pointer, nor by a press, nor by a key, so a choice that waits
    // on a write cannot start a second one from its list.
    //
    // A long list draws only the choices in view and a few past them
    // (ui/frame/list/VirtualRows.svelte), each group's choices as one such list in the box that
    // scrolls, so a menu of hundreds of choices draws a screenful when it opens. The keys are
    // bits-ui's and read the drawn choices, so the list keeps drawn the choices a key can move to
    // (menu-items.ts, `keptChoices`): the first and the last, the neighbours of the choice the
    // keyboard is on, and, while a type-ahead runs, every choice whose label begins with its first
    // letter. The type-ahead's letters are followed here as bits-ui takes them (its DOMTypeahead,
    // which forgets them a second after the last), before bits-ui reads the choices.

    import { flushSync } from 'svelte';
    import type { Attachment } from 'svelte/attachments';
    import { DropdownMenu } from 'bits-ui';
    import {
        clickOf,
        keptChoices,
        marked,
        ruleAbove,
        type MenuGroup,
        type MenuItem
    } from '$lib/ui/menu/menu-items';
    import { markedName } from '../../frame/toolbar/marked-name';
    import Glyph from '../../display/Glyph.svelte';
    import FloatingList from '../../frame/list/FloatingList.svelte';
    import VirtualRows from '../../frame/list/VirtualRows.svelte';
    import MenuFace from './MenuFace.svelte';
    import MenuList from './MenuList.svelte';

    type Props = {
        /** The list's accessible name, which is its opener's words. */
        label: string;
        items: MenuItem[];
        /** Headed runs of choices drawn in place of `items`, or nothing for a flat list. */
        groups?: MenuGroup[];
        /** A pick, with the pointer event and, for a choice of a group, that group's id. */
        onpick: (id: string, event: MouseEvent, group?: string) => void;
        /** Answer a row action's callback: when the list is gone for an opener that holds picks. */
        onact?: (run: () => void) => void;
        /** The attributes bits-ui's content gives the box that holds the choices. */
        list?: Record<string, unknown>;
    };

    let { label, items, groups, onpick, onact = (run) => run(), list = {} }: Props = $props();

    /** How near the window's edges a list may be laid out. */
    const MARGIN = 8;

    /** How long bits-ui's type-ahead keeps its letters after the last (its DOMTypeahead). */
    const TYPE_AHEAD_MS = 1000;

    /** The trigger of each choice's submenu, by its place, to give the keyboard back to. */
    let subTriggers: Record<string, HTMLElement | null> = $state({});

    /** This list's mark on its box, which its rows find the box they scroll in by. */
    const mark = $props.id();
    const scroller = `[data-floating-scroll="${mark}"]`;
    /** Every choice in its order, the groups' one after another, and where each group starts. */
    const flat = $derived(groups === undefined ? items : groups.flatMap((group) => group.items));
    const starts = $derived(
        (groups ?? []).map((_, at) =>
            (groups ?? []).slice(0, at).reduce((sum, group) => sum + group.items.length, 0)
        )
    );
    /** The place in `flat` of the choice the keyboard is on, null before one took the focus. */
    let focused: number | null = $state(null);
    /** The letters of the type-ahead running, empty while none runs. */
    let typed = $state('');
    let forget: ReturnType<typeof setTimeout> | undefined;
    const kept = $derived(keptChoices(flat, focused, typed));

    /**
     * The kept choices of the group that starts at `start` and holds `count`, by their place in
     * it.
     */
    function keptIn(start: number, count: number): number[] {
        return kept.filter((at) => at >= start && at < start + count).map((at) => at - start);
    }

    /**
     * Follow a letter of the type-ahead, as bits-ui will take it, and draw the choices it can find
     * before bits-ui reads them: a key of one character with no modifier, the space excepted.
     */
    function typing(event: KeyboardEvent): void {
        const modified = event.ctrlKey || event.altKey || event.metaKey;
        if (event.key.length !== 1 || modified || event.code === 'Space') return;
        typed += event.key;
        clearTimeout(forget);
        forget = setTimeout(() => (typed = ''), TYPE_AHEAD_MS);
        flushSync();
    }

    $effect(() => () => clearTimeout(forget));

    /**
     * A marked item's accessible name, its label followed by the mark's words; undefined for any
     * other item, which its label names.
     */
    function spoken(item: MenuItem): string | undefined {
        return marked(item) ? markedName(item.label, item.mark ?? '') : undefined;
    }
</script>

{#snippet separator()}
    <DropdownMenu.Separator>
        {#snippet child({ props })}
            <div {...props} class="rule"></div>
        {/snippet}
    </DropdownMenu.Separator>
{/snippet}

{#snippet pickable(item: MenuItem, group?: MenuGroup)}
    <DropdownMenu.Item disabled={item.disabled === true} onclick={clickOf(item, onpick, group?.id)}>
        {#snippet child({ props })}
            <div
                {...props}
                class="item"
                class:current={item.active === true}
                class:warning={item.warning === true}
                aria-current={item.active === true}
                aria-label={spoken(item)}
                title={item.title}
            >
                <MenuFace {item} />
            </div>
        {/snippet}
    </DropdownMenu.Item>
{/snippet}

{#snippet entry(item: MenuItem, at: string, group?: MenuGroup)}
    {#if item.items === undefined}
        {@const action = item.action}
        {#if action === undefined}
            <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
            {@render pickable(item, group)}
        {:else}
            <div class="split">
                <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                {@render pickable(item, group)}
                <DropdownMenu.Item
                    disabled={item.disabled === true}
                    onclick={() => onact(action.run)}
                >
                    {#snippet child({ props })}
                        <button
                            {...props}
                            type="button"
                            class="action"
                            aria-label={action.label}
                            title={action.label}
                        >
                            <Glyph name={action.glyph} />
                        </button>
                    {/snippet}
                </DropdownMenu.Item>
            </div>
        {/if}
    {:else}
        {@const inner = item.items}
        <DropdownMenu.Sub>
            <!-- bits-ui's `ref` falls back to null and refuses a binding that reads undefined,
                 which an entry not yet drawn is in the record, so the binding reads null for
                 it. -->
            <DropdownMenu.SubTrigger
                disabled={item.disabled === true}
                bind:ref={
                    () => subTriggers[at] ?? null,
                    (node: HTMLElement | null) => (subTriggers[at] = node)
                }
            >
                {#snippet child({ props })}
                    <div
                        {...props}
                        class="item"
                        class:current={item.active === true}
                        class:warning={item.warning === true}
                        aria-current={item.active === true}
                        aria-label={spoken(item)}
                        title={item.title}
                    >
                        <MenuFace {item} />
                    </div>
                {/snippet}
            </DropdownMenu.SubTrigger>
            <DropdownMenu.Portal>
                <DropdownMenu.SubContent
                    collisionPadding={MARGIN}
                    strategy="fixed"
                    escapeKeydownBehavior="close"
                    onEscapeKeydown={() => subTriggers[at]?.focus()}
                >
                    {#snippet child({ wrapperProps, props })}
                        <div {...wrapperProps}>
                            <MenuList
                                label={item.label}
                                items={inner}
                                groups={item.heading === undefined
                                    ? undefined
                                    : [{ id: item.id, heading: item.heading, items: inner }]}
                                onpick={(id: string, event: MouseEvent) =>
                                    onpick(id, event, group?.id)}
                                {onact}
                                list={props}
                            />
                        </div>
                    {/snippet}
                </DropdownMenu.SubContent>
            </DropdownMenu.Portal>
        </DropdownMenu.Sub>
    {/if}
{/snippet}

{#snippet row(
    choices: MenuItem[],
    index: number,
    start: number,
    measured: Attachment<HTMLElement>,
    group?: MenuGroup,
    g?: number
)}
    <div class="row" role="none" {@attach measured} onfocusin={() => (focused = start + index)}>
        {#if ruleAbove(choices, index)}
            <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
            {@render separator()}
        {/if}
        <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
        {@render entry(choices[index], g === undefined ? `${index}` : `${g}:${index}`, group)}
    </div>
{/snippet}

<FloatingList
    {label}
    list={{ ...list, 'data-floating-scroll': mark, onkeydowncapture: typing }}
    shape={groups === undefined ? 'menu' : 'grouped'}
>
    {#if groups !== undefined}
        {#each groups as group, g (group.id)}
            {#if g > 0 && group.heading === ''}
                <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                {@render separator()}
            {/if}
            {#if group.items.length === 0}
                <span class="heading" role="presentation">{group.heading}</span>
            {:else}
                <DropdownMenu.Group>
                    {#snippet child({ props })}
                        <div {...props} class="group">
                            {#if group.heading !== ''}
                                <DropdownMenu.GroupHeading>
                                    {#snippet child({ props: heading })}
                                        <span {...heading} class="heading">{group.heading}</span>
                                    {/snippet}
                                </DropdownMenu.GroupHeading>
                            {/if}
                            <VirtualRows
                                tag="div"
                                count={group.items.length}
                                key={(index: number) => group.items[index].id}
                                {scroller}
                                keep={keptIn(starts[g], group.items.length)}
                            >
                                {#snippet item(index: number, measured: Attachment<HTMLElement>)}
                                    <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                                    {@render row(group.items, index, starts[g], measured, group, g)}
                                {/snippet}
                            </VirtualRows>
                        </div>
                    {/snippet}
                </DropdownMenu.Group>
            {/if}
        {/each}
    {:else}
        <VirtualRows
            tag="div"
            count={items.length}
            key={(index: number) => items[index].id}
            {scroller}
            keep={kept}
        >
            {#snippet item(index: number, measured: Attachment<HTMLElement>)}
                <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                {@render row(items, index, 0, measured)}
            {/snippet}
        </VirtualRows>
    {/if}
</FloatingList>

<style>
    /* A group, and the box one choice is drawn in with the rule above it: a column, as the list's
       own box is, so a choice and its rule sit as they do in the list. */
    .group,
    .row {
        display: flex;
        flex-direction: column;
    }

    .row {
        flex: none;
    }

    .heading {
        padding: 6px 6px 2px;
        font-size: var(--fs-xs);
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: var(--muted-txt, var(--muted));
    }

    /* The line between two groups: one pixel of the border colour, clear of the choices above and
       below it by the list's own padding. */
    /* A rule keeps its line in a list that scrolls, whose column would shrink it to nothing. */
    .rule {
        flex: none;
        height: 1px;
        margin: 4px 0;
        background: var(--line);
    }

    /* A choice with an action of its own: the pick takes the row's width and the action sits at its
       end, in the box of an icon. */
    .split {
        display: flex;
        flex: none;
        align-items: stretch;
    }

    .split .item {
        flex: 1 1 auto;
        min-width: 0;
    }

    .action {
        display: inline-flex;
        flex: none;
        align-items: center;
        justify-content: center;
        padding: 4px 6px;
        border: 0;
        border-radius: var(--radius-sm);
        background: transparent;
        color: var(--muted-txt, var(--muted));
        font-size: var(--fs-sm);
        cursor: pointer;
        outline: none;
    }

    .action:hover,
    .action[data-highlighted] {
        background: var(--chip);
        color: var(--ink-txt, var(--ink));
    }

    .action:focus-visible {
        outline: 1px solid var(--accent);
        outline-offset: -1px;
    }

    /* A choice whose own list is open keeps the fill the pointer gave it while the list shows. */
    .item:hover,
    .item[data-state='open'] {
        background: var(--chip);
    }

    .item.current {
        color: var(--accent-txt, var(--accent));
    }

    /* The warning tone, the amber a status bar item that needs attention is drawn in. */
    .item.warning {
        color: var(--c-amber-txt);
    }

    .item[data-disabled] {
        opacity: 0.5;
    }

    .item:focus-visible {
        outline: 1px solid var(--accent);
        outline-offset: -1px;
    }
</style>
