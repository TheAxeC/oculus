<script lang="ts">
    // Layer 3, primitive. The list of choices a menu shows while it is open: its entries, the
    // submenu of a choice that holds a list of its own, and the headed groups. The two openers the
    // tree has draw it: Menu.svelte's button, on bits-ui's Dropdown Menu, and ContextMenu.svelte's
    // right-click on what it wraps, on bits-ui's Context Menu. Both share bits-ui's menu parts, so
    // the one list serves both.
    //
    // It is drawn inside the opener's bits-ui content, whose attributes it is handed as `list` and
    // hands on to ui/frame/FloatingList.svelte, which paints the box and the look its items share
    // with the icon dropdown's; what a menu item holds and how it answers the pointer is here. The
    // keys are bits-ui's: the arrows, Home and End, type-ahead on each label, ArrowRight or Enter
    // on a choice with a list of its own to open it to the side, and ArrowLeft or Escape in that
    // list to close it and give the keyboard back to its choice. Where the list is placed is
    // bits-ui's too; a list longer than the room it is given scrolls.
    //
    // Each entry holds its label first and draws its dot and its glyph, or its picture, before it
    // by the flex order, so the text of an entry begins with its label, which is what bits-ui's
    // type-ahead reads.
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
    // after another group it draws the rule above it, so a run with no heading still reads apart.
    // A group with no choices, the heading over the groups of a menu that follow it, is a plain
    // heading row and no group, so assistive technology announces no empty group.

    import { DropdownMenu } from 'bits-ui';
    import { clickOf, ruleAbove, type MenuGroup, type MenuItem } from '$lib/ui/menu/menu-items';
    import MarkDot from '../frame/toolbar/MarkDot.svelte';
    import { markedName } from '../frame/toolbar/marked-name';
    import Glyph from '../display/Glyph.svelte';
    import FloatingList from '../frame/FloatingList.svelte';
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

    /** The trigger of each choice's submenu, by its place, to give the keyboard back to. */
    let subTriggers: Record<string, HTMLElement | null> = $state({});

    /** The hue of one item's dot, as the one inline style this primitive writes. */
    function dotStyle(tone: string): string {
        return `--tone: var(--c-${tone})`;
    }

    /** Whether one item carries a mark, drawn as a dot on its glyph or picture. */
    function marked(item: MenuItem): boolean {
        return (item.mark ?? '') !== '';
    }

    /**
     * A marked item's accessible name, its label followed by the mark's words; undefined for any
     * other item, which its label names.
     */
    function spoken(item: MenuItem): string | undefined {
        return marked(item) ? markedName(item.label, item.mark ?? '') : undefined;
    }

    /** The status pair for one item's badge. */
    function badgeStyle(tone: string | undefined): string | undefined {
        return tone === undefined
            ? undefined
            : `--badge-bg: var(--c-${tone}); --badge-fg: var(--on-c-${tone})`;
    }
</script>

{#snippet face(item: MenuItem)}
    <span class="label">{item.label}</span>
    {#if item.checked !== undefined}
        <span class="check" aria-hidden="true">
            {#if item.checked}
                <Glyph name="check" />
            {/if}
        </span>
    {/if}
    {#if item.tone !== undefined}
        <span class="dot" style={dotStyle(item.tone)}></span>
    {/if}
    {#if item.glyph !== undefined}
        <span class="lead">
            <Glyph name={item.glyph} turning={item.turning === true} />
            {#if marked(item)}
                <MarkDot />
            {/if}
        </span>
    {:else if item.picture !== undefined}
        <span class="lead">
            <img class="picture" src={item.picture} alt="" />
            {#if marked(item)}
                <MarkDot />
            {/if}
        </span>
    {/if}
    <!-- Hidden from the accessible name: the item keeps its label, and a mark's words, as its
         name, which is what a menuitem lookup by name relies on. The two forms are written out
         because a block inside the span would put the renderer's markers between the span and its
         count, which every reader of a count badge takes as one text node. -->
    {#if (item.badgeGlyph ?? '') !== ''}
        <span
            class="item-badge"
            style={badgeStyle(item.badgeTone)}
            title={item.badgeTitle}
            aria-hidden="true"
        >
            <Glyph name={item.badgeGlyph ?? ''} />{item.badge}
        </span>
    {:else if item.badge}
        <span
            class="item-badge"
            style={badgeStyle(item.badgeTone)}
            title={item.badgeTitle}
            aria-hidden="true"
        >
            {item.badge}
        </span>
    {/if}
    {#if item.hint !== undefined && item.hint !== ''}
        <span class="hint">{item.hint}</span>
    {/if}
    {#if item.items !== undefined}
        <span class="more" aria-hidden="true">
            <Glyph name="chevron" />
        </span>
    {/if}
{/snippet}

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
                aria-current={item.active === true}
                aria-label={spoken(item)}
                title={item.title}
            >
                <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                {@render face(item)}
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
                        aria-current={item.active === true}
                        aria-label={spoken(item)}
                        title={item.title}
                    >
                        <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                        {@render face(item)}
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

<FloatingList {label} {list} shape={groups === undefined ? 'menu' : 'grouped'}>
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
                            {#each group.items as item, index (item.id)}
                                {#if ruleAbove(group.items, index)}
                                    <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                                    {@render separator()}
                                {/if}
                                <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                                {@render entry(item, `${g}:${index}`, group)}
                            {/each}
                        </div>
                    {/snippet}
                </DropdownMenu.Group>
            {/if}
        {/each}
    {:else}
        {#each items as item, index (item.id)}
            {#if ruleAbove(items, index)}
                <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                {@render separator()}
            {/if}
            <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
            {@render entry(item, `${index}`)}
        {/each}
    {/if}
</FloatingList>

<style>
    .group {
        display: flex;
        flex-direction: column;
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

    .item .dot {
        order: -1;
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: var(--tone);
        flex: none;
    }

    /* A choice's glyph or picture is the box its mark's dot (MarkDot.svelte) is placed in. */
    .lead {
        position: relative;
    }

    /* A choice's picture takes the glyph's box, as a ToolButton's does (ToolFace.svelte). */
    .picture {
        flex: none;
        width: calc(var(--icon-box) * var(--text-scale, 1));
        height: calc(var(--icon-box) * var(--text-scale, 1));
        object-fit: contain;
    }

    /* The check mark of the chosen one of a set, in a box of the icon's size before the words. */
    .check {
        order: -2;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        width: 1em;
        height: 1em;
    }

    .item-badge {
        margin-left: auto;
        padding: 0 4px;
        border-radius: var(--radius-pill);
        background: var(--badge-bg, var(--chip));
        color: var(--badge-fg, var(--accent-txt, var(--accent)));
        font-family: var(--font-num);
        font-size: var(--fs-xs);
    }

    /* The keys of a choice sit at the end of its line, in the muted colour. */
    .hint {
        margin-left: auto;
        padding-left: 16px;
        color: var(--muted-txt, var(--muted));
        font-size: var(--fs-sm);
    }

    .more {
        display: inline-flex;
        margin-left: auto;
        color: var(--muted-txt, var(--muted));
    }

    .item-badge + .more {
        margin-left: 0;
    }

    /* A choice whose own list is open keeps the fill the pointer gave it while the list shows. */
    .item:hover,
    .item[data-state='open'] {
        background: var(--chip);
    }

    .item.current {
        color: var(--accent-txt, var(--accent));
    }

    .item[data-disabled] {
        opacity: 0.5;
    }

    .item:focus-visible {
        outline: 1px solid var(--accent);
        outline-offset: -1px;
    }
</style>
