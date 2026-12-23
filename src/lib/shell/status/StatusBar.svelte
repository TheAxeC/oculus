<script lang="ts">
    // Layer 3, shell. The status bar along the foot of the window, drawn as VS Code's: 22 px high,
    // its items 12 px words after an icon, flush one against the next, in a left group and a right
    // group. Every item is a button that says more in its tooltip and opens what it names.
    //
    // Each item is made once as an entry (entries/entry.ts) by the module of its part of the bar:
    // the bar's own (entries/bar-entries.svelte.ts), the repository's (repo-entries.svelte.ts),
    // the source tab's (source-entries.svelte.ts), its language server's and linters'
    // (language-entries.svelte.ts) and the LaTeX build's (latex-entry.svelte.ts). What they say
    // comes from three places. The page hands in the words made from stores the shell's row of the
    // boundary table does not name (state/workbench/navigation/status.ts): the repository the bar
    // follows, the findings, the problems, the server connection with the machine it runs on, the
    // HPC poll, the usage accounts and the live sessions, with the git writes the branch and sync
    // items ask for. The source tab on screen publishes its own items' state to the editor status
    // store, which the shell reads; while a view tab of another pane is on screen the bar keeps the
    // items of the source tab on screen last, until that tab closes or is covered. The unsaved tabs
    // and the notifications are the shell's own, from the layout, ui and notices stores.
    //
    // The groups of the `status_groups` setting gather items into one item each, a menu of its
    // members (entries/GroupItem.svelte); where each group and each item stands, what a group says
    // and the right-click menu are entries/groups.ts. A write an item asks a confirm for is asked
    // here, on the body, and when it is answered the keyboard goes back to the item, or to the
    // group item the item is drawn in.
    //
    // While a debug session runs or is paused the whole bar is painted in the orange the theme
    // defines, with the ink derived for it.
    //
    // A right-click anywhere on the bar lists the groups and the items with their own place, each
    // with a check, and unchecking one hides it; a group's row opens Show <name> and its members.
    // The hidden set is the ui store's, saved with the appearance. The items apps add stand last in
    // the list, each named as `<name> (<app title>)` and kept hidden under `<view id>/<item id>`.
    //
    // The bar is one row and never wraps, and every item is drawn. When the items fit, the left
    // group stands at the bar's left edge and the right group at its right edge; when they do not,
    // the right group follows the left one and the bar scrolls sideways, opening at its left end.
    // A trackpad's sideways swipe scrolls it, a wheel's turn moves it sideways by the tab strip's
    // rule (ui/tabs/tab-strip.ts `horizontalWheelDelta`), and an item the Tab key focuses is
    // scrolled into view. No scrollbar is drawn, so the bar keeps its height, and a swipe that
    // reaches either end stops there rather than reaching the browser's back gesture. An item that
    // arrives or leaves keeps the scroll where it is, the browser clamping it to the new width.
    // Both groups are written in the order they are drawn, so the bell stands last at the right end
    // and the Tab key walks the bar from its left end to its right.
    // An item is at most 40 % of the window wide, a longer text ends in an ellipsis, and the
    // several buttons of the linter item share its width, each ending in an ellipsis. The usage
    // item is as wide as its words (entry.ts, `whole`), since a cut would hide an account.

    import { tick } from 'svelte';
    import { Portal } from 'bits-ui';
    import Confirm from '$lib/ui/controls/confirm/Confirm.svelte';
    import ContextMenu from '$lib/ui/menu/ContextMenu.svelte';
    import { focusQuietly } from '$lib/ui/frame/quiet-focus';
    import AppItems from './AppItems.svelte';
    import Bell from './notices/Bell.svelte';
    import EntryItem from './entries/EntryItem.svelte';
    import GroupItem from './entries/GroupItem.svelte';
    import { barEntries } from './entries/bar-entries.svelte';
    import { languageEntries } from './entries/language-entries.svelte';
    import { latexEntry } from './entries/latex-entry.svelte';
    import { repoEntries } from './entries/repo-entries.svelte';
    import { sourceEntries, type SourceInput } from './entries/source-entries.svelte';
    import type { Ask, StatusEntry } from './entries/entry';
    import { barSlots, groupKey, groupView, hideChoices, type Slot } from './entries/groups';
    import { horizontalWheelDelta } from '$lib/ui/tabs/tab-strip';
    import { sourceKept } from '$lib/state/workbench/navigation/editor-status.svelte';
    import {
        NO_GIT,
        statusGroups,
        type StatusGit,
        type StatusItem,
        type StatusWords
    } from '$lib/state/workbench/navigation/status';
    import { t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';

    const {
        appShell,
        debug,
        editorStatus: { statusOf },
        layout,
        selectors: { configMap },
        ui
    } = useState();
    const { setStatusHidden, statusHidden } = ui;
    const { activeInstance } = layout;

    type Props = {
        status: StatusWords;
        /** The git writes the branch and sync items ask the page for. */
        git?: StatusGit;
        /** Open the palette on a query, which the caret and language items do. */
        onpalette?: (prefill: string) => void;
        /** Open the palette as Go to Line, which the caret item does. */
        ongoto?: () => void;
    };

    let {
        status,
        git = NO_GIT,
        onpalette = () => undefined,
        ongoto = () => undefined
    }: Props = $props();

    const hidden = $derived(statusHidden());

    /** Whether an item or a group is hidden: every one is while no settings are installed. */
    function isHidden(key: string): boolean {
        return hidden === null || hidden.includes(key);
    }

    const groups = $derived(statusGroups(configMap()).groups);
    const slots = $derived(barSlots(groups));

    /** The group an item is a member of, or undefined for an item with its own place. */
    function groupOf(id: StatusItem): string | undefined {
        return groups.find((one) => one.members.includes(id))?.name;
    }

    /** Whether an item is shown: not hidden, and in no group or in a group that is shown. */
    function shown(id: StatusItem): boolean {
        const group = groupOf(id);
        return !isHidden(id) && (group === undefined || !isHidden(groupKey(group)));
    }

    /** The source tab on screen last, which the bar keeps while a view tab of another pane is. */
    let kept = $state<string | null>(null);
    $effect(() => {
        const tab = activeInstance();
        if (tab?.view === 'source') kept = tab.id;
    });

    /** The source tab whose items the bar draws, once it has said what it holds. */
    const source = $derived(
        sourceKept(activeInstance(), kept, layout.layout(layout.readerPage().id), statusOf)
    );
    const sourceInput = $derived<SourceInput | null>(
        source === null
            ? null
            : { instance: source.instance, status: source.status, onpalette, ongoto }
    );

    /** Whether the notification centre is open. */
    let bellOpen = $state(false);

    /** The write waiting on the reader's confirm, or null when none is. */
    let asking = $state<Ask | null>(null);

    const bar = barEntries(() => ({
        status,
        debugShown: shown('debug'),
        bellOpen,
        onbell: () => (bellOpen = !bellOpen)
    }));
    const repo = repoEntries(() => ({
        repo: status.repo,
        git,
        choices: status.choices,
        ask: (one: Ask) => (asking = one)
    }));
    const text = sourceEntries(() => sourceInput);
    const language = languageEntries(() => sourceInput);
    const latex = latexEntry(() => shown('latex'));

    /** Every item made, by its id. */
    const entries = $derived(
        new Map<StatusItem, StatusEntry>(
            [
                ...bar.entries,
                ...repo.entries,
                ...text.entries,
                ...language.entries,
                ...latex.entries
            ].map((entry) => [entry.id, entry])
        )
    );

    /** The right-click menu: the groups and the items in the bar's order, then the apps' items. */
    const choices = $derived(
        hideChoices(
            [...slots.left, ...slots.right],
            isHidden,
            (['left', 'right'] as const).flatMap((side) =>
                appShell.statusItems(side).map(({ key, appTitle, item }) => ({
                    id: key,
                    label: t(
                        'statusbar.item_app',
                        item.name === '' ? item.id : item.name,
                        appTitle
                    ),
                    active: !isHidden(key)
                }))
            )
        )
    );

    function toggled(id: string): void {
        setStatusHidden(id, !isHidden(id));
    }

    let footer = $state<HTMLElement | null>(null);

    /**
     * Give the keyboard to an item: its own button where it has its place, else the group item it
     * is drawn in.
     */
    function focusItem(id: StatusItem): void {
        const group = groupOf(id);
        const own =
            id === 'sync'
                ? '[data-status="sync"], [data-status="publish"]'
                : `[data-status="${id}"]`;
        const box =
            group === undefined
                ? footer?.querySelector(own)
                : footer?.querySelector(`[data-group-item="${CSS.escape(group)}"]`);
        const button = box?.querySelector('button');
        if (button instanceof HTMLElement) focusQuietly(button);
    }

    /** The confirm answered or put away: the write runs on a yes, and the keyboard goes back. */
    function settled(confirmed: boolean): void {
        const held = asking;
        asking = null;
        if (held === null) return;
        if (confirmed) held.act();
        void tick().then(() => focusItem(held.from));
    }

    /**
     * A wheel or a trackpad over the bar while its items do not fit: either axis of the gesture
     * moves the bar sideways, and the page neither scrolls nor goes back.
     */
    function wheeled(event: WheelEvent & { currentTarget: HTMLElement }): void {
        const box = event.currentTarget;
        if (box.scrollWidth <= box.clientWidth) return;
        const delta = horizontalWheelDelta(event.deltaX, event.deltaY);
        if (delta === 0) return;
        event.preventDefault();
        box.scrollLeft += delta;
    }

    /**
     * An item that takes the focus while the bar is scrolled past it is brought into view, the
     * least distance that shows it whole, since no scrollbar shows where it is.
     */
    function focused(event: FocusEvent): void {
        if (event.target instanceof HTMLElement) {
            event.target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        }
    }
</script>

{#snippet place(slot: Slot, side: 'left' | 'right')}
    {#if slot.kind === 'apps'}
        {#if hidden !== null}
            <AppItems {side} {hidden} />
        {/if}
    {:else if slot.kind === 'item'}
        {@const entry = entries.get(slot.id)}
        {#if entry !== undefined && !isHidden(slot.id)}
            <EntryItem {entry} />
        {/if}
    {:else if slot.kind === 'group'}
        {@const view = groupView(slot.group, entries, isHidden)}
        {#if view !== null}
            <GroupItem name={slot.group.name} glyph={slot.group.glyph} {view} />
        {/if}
    {/if}
{/snippet}

<ContextMenu label={t('statusbar.hide_menu')} items={choices} onpick={toggled}>
    <footer
        class="bar"
        class:debugging={debug.active() && debug.status() !== 'starting'}
        aria-label={t('statusbar.label')}
        data-status-bar
        onwheel={wheeled}
        onfocusin={focused}
        bind:this={footer}
    >
        <div class="group" data-status-group="left">
            {#each slots.left as slot, at (at)}
                <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                {@render place(slot, 'left')}
            {/each}
        </div>
        <div class="group" data-status-group="right">
            {#each slots.right as slot, at (at)}
                <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                {@render place(slot, 'right')}
            {/each}
        </div>
        <Bell bind:open={bellOpen} onclose={() => focusItem('bell')} />
    </footer>
</ContextMenu>
{#if asking !== null}
    <!-- On the body, through bits-ui's Portal: over a wallpaper the bar filters what it holds, and
         a dialog drawn inside it would be laid out in the bar's own box. -->
    <Portal>
        <Confirm
            message={asking.message}
            detail={asking.detail}
            confirm={asking.verb}
            cancel={t('ui.confirm_cancel')}
            onconfirm={() => settled(true)}
            oncancel={() => settled(false)}
        />
    </Portal>
{/if}

<style>
    /* VS Code's status bar (statusbarpart.css): one row the bar's height, a left group and a right
       group, the ground's colour with a line along its top. The bar scrolls sideways when its
       items do not fit, with no scrollbar drawn, so the focus brings an item into view. A swipe
       past either end stays in the bar (overscroll-behavior-x), and the scroll is not moved to
       follow an item when another arrives or leaves (overflow-anchor). The ground is the bar's
       own, so it fills the bar at any scroll position. */
    .bar {
        --status-item-max: 40vw;
        display: flex;
        flex: 0 0 auto;
        align-items: stretch;
        box-sizing: border-box;
        height: var(--status-height);
        min-width: 0;
        overflow-x: auto;
        overflow-y: hidden;
        overscroll-behavior-x: contain;
        overflow-anchor: none;
        scrollbar-width: none;
        border-top: 1px solid var(--line);
        background: var(--bg);
        color: var(--ink-txt, var(--ink));
        font-size: var(--status-text);
    }

    .bar::-webkit-scrollbar {
        display: none;
    }

    /* A group lays its items out on one row and never wraps, as wide as its items, in the order
       its markup writes them, so the Tab key walks the bar left to right. The right group stands
       at the bar's right edge while there is room (its left margin takes the room) and follows the
       left group when there is none. */
    .group {
        display: flex;
        flex: 0 0 auto;
        flex-wrap: nowrap;
        align-items: stretch;
    }

    .group[data-status-group='right'] {
        margin-left: auto;
    }

    .group > :global(*) {
        display: flex;
        flex: 0 0 auto;
        max-width: var(--status-item-max);
    }

    /* A session runs or is paused: the whole bar takes the orange and the ink derived for it. A
       hovered or open item takes the fill derived from the orange (themes/derive.ts), and an item
       in the warning tone, whose amber does not read on the orange, takes the bar's ink in bold;
       the status ToolButton and the status MenuOpener read both from these properties. A word with
       a colour of its own, a usage figure, takes the bar's ink too (GlyphWords.svelte). */
    .bar.debugging {
        background: var(--c-orange);
        color: var(--on-c-orange);
        --status-ink: var(--on-c-orange);
        --status-hover: var(--c-orange-hover);
        --status-warning: var(--on-c-orange);
        --status-warning-weight: 600;
    }

    :global(body.wall) .bar {
        background: color-mix(in srgb, var(--panel) var(--wall-panel), transparent);
        backdrop-filter: blur(var(--wall-blur));
    }

    :global(body.wall) .bar.debugging {
        background: var(--c-orange);
        backdrop-filter: none;
    }
</style>
