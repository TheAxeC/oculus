<script lang="ts">
    // Layer 3, shell. The actions at the end of a pane's top row (strip/PaneStrip.svelte), or of
    // the window's title bar strip the pane hands them up to: the icon actions the active tab's
    // view hands up, the lock mark of a locked pane, the Split Right button and the strip's one
    // `...`.
    //
    // The view's actions are drawn in the context the view's box is in
    // (ui/frame/toolbar/HandedActions.svelte), except the menu watch, which is the strip's, and
    // measured by their Toolbar against the room span beside them. They take the room the line
    // leaves them, so they fold before the tabs lose their least width (`--tabs-least`) and fold
    // whole when the line is narrower than that. Each control says the Toolbar its item form, and
    // the Toolbar hands this strip's host (ui/frame/toolbar/fold.svelte.ts) the ones with no room
    // and the view's own `...` menu, drawing neither itself.
    //
    // The one `...` lists, when it opens (strip-list.ts): the view's controls with no room, the
    // view's own menu's groups, a rule and the pane's items. Under `editor_actions: hidden` it
    // holds the view's part alone and is drawn only while that part has anything. The list is read
    // once as it opens, so a pane resized while it is open keeps it, and it closes when the view's
    // toolbar goes, so no pick runs for a view that is gone.

    import { untrack } from 'svelte';
    import Menu from '$lib/ui/menu/Menu.svelte';
    import { MENU_WATCH } from '$lib/ui/menu/menu-watch';
    import type { MenuItem } from '$lib/ui/menu/menu-items';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import HandedActions from '$lib/ui/frame/toolbar/HandedActions.svelte';
    import { FoldHost } from '$lib/ui/frame/toolbar/fold.svelte';
    import type { Handed } from '$lib/ui/frame/toolbar/pane-head.svelte';
    import { stripList, type StripList } from './strip-list';
    import { t } from '$lib/state/shared/words/text';

    type Props = {
        /** The icon actions the active tab's view handed up, drawn first. */
        viewActions?: Handed;
        /** Whether the lock mark of a locked pane is drawn. */
        lock: boolean;
        /** Whether the pane's own actions are drawn: Split Right and the pane's items. */
        actions: boolean;
        /** Whether Split Right is offered. */
        canSplit: boolean;
        /** The pane menu's items. */
        items: MenuItem[];
        /** The width the path and the file tab's actions take beside a single tab. */
        pathNeed: number;
        /** Whether the room keeps the tabs' two scroll controls: 0 beside a path, else 1. */
        scrolls: number;
        onsplit: () => void;
        onunlock: () => void;
        onpick: (id: string) => void;
    };

    const {
        viewActions,
        lock,
        actions,
        canSplit,
        items,
        pathNeed,
        scrolls,
        onsplit,
        onunlock,
        onpick
    }: Props = $props();

    /** The `...` button, which a folded control's own list is placed against. */
    let opener = $state<HTMLButtonElement | undefined>();
    /** Whether the `...` list is open, and the list as it was read when it opened. */
    let open = $state(false);
    let list = $state.raw<StripList>({ items: [], pick: () => undefined });

    /**
     * The host of the view's toolbar. The `...` is out of the toolbar's room whenever it is drawn
     * whatever folds: with the pane's actions, or with a menu of the view's own.
     */
    const folds: FoldHost<MenuItem> = new FoldHost<MenuItem>(
        () => opener ?? null,
        (): boolean => actions || folds.owns
    );

    /** How many of the strip's own buttons the line draws after the view's: lock, split, `...`. */
    const owned = $derived(Number(lock) + (actions ? Number(canSplit) + 1 : Number(folds.owns)));

    /** The list opening is read once, here; closing keeps it until it opens again. */
    function opening(next: boolean): void {
        if (next && !open) list = stripList(folds.read(), actions ? items : [], onpick);
        open = next;
    }

    // The view's toolbar coming or going (another tab shown, the tab closed) closes the list.
    $effect(() => {
        // eslint-disable-next-line @typescript-eslint/no-unused-expressions -- the read is the dependency
        folds.lines.length;
        untrack(() => {
            open = false;
        });
    });
</script>

{#snippet more(label: string)}
    <Menu
        {label}
        glyph={t('ui.pane_more_glyph')}
        compact
        bare
        placement="down"
        align="right"
        items={list.items}
        groups={list.groups}
        onpick={list.pick}
        bind:open={() => open, opening}
        bind:button={opener}
    />
{/snippet}

{#if viewActions !== undefined}
    <div
        class="view-actions"
        style:--owned={owned}
        style:--path-need="{pathNeed}px"
        style:--scrolls={scrolls}
    >
        <span class="room" data-toolbar-room aria-hidden="true"></span>
        {#key viewActions}
            <HandedActions handed={viewActions} keep={[MENU_WATCH]} host={folds} />
        {/key}
    </div>
{/if}
{#if lock}
    <ToolButton
        label={t('ui.strip_unlock')}
        glyph={t('ui.strip_lock_glyph')}
        compact
        bare
        tabindex={-1}
        onclick={onunlock}
    />
{/if}
{#if actions}
    {#if canSplit}
        <ToolButton
            label={t('ui.split_right')}
            glyph={t('ui.split_right_glyph')}
            compact
            bare
            tabindex={-1}
            onclick={onsplit}
        />
    {/if}
    <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
    {@render more(folds.has ? t('ui.toolbar_more') : t('ui.pane_menu'))}
{:else if folds.has || open}
    <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
    {@render more(t('ui.toolbar_more'))}
{/if}

<style>
    /* The view's icon actions, in the strip's boxes of `--tab-action`, measured by their Toolbar
       against the room span beside them as a pane header's are: the pane's width (the size
       container of PaneView.svelte) less the least the tabs keep (ui/tabs/Tabs.svelte), the path
       and the file tab's actions beside the tab (`--path-need`), the tabs' two scroll controls
       (`--scrolls`, kept whether they show or not, since the actions' width decides whether the
       tabs overflow), the strip's own buttons (`--owned`) and the row's two ends; so the actions
       with no room go to the `...` list rather than cut the path or the tabs' least width, and all
       of them go there when the line is narrower than that. The span is the pane's and the path's
       width alone, so the toolbar cannot change it. */
    .view-actions {
        --bare-box: var(--tab-action);
        position: relative;
        display: flex;
        align-items: center;
        min-width: 0;
    }

    .room {
        position: absolute;
        top: 0;
        right: 0;
        width: max(
            0px,
            calc(
                100cqw - var(--tabs-least) - var(--path-need) - var(--scrolls) * 2 *
                    (var(--tab-action) + 2 * var(--tab-action-gap)) - var(--owned) *
                    (var(--tab-action) + var(--tab-action-gap)) - 2 * var(--tab-action-gap)
            )
        );
        height: 0;
        visibility: hidden;
        pointer-events: none;
    }
</style>
