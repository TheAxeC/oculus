<script lang="ts">
    // Layer 3, primitive. The menu a right-click opens on what it wraps, on bits-ui's Context Menu:
    // the list MenuList.svelte draws, on the body through bits-ui's Portal, at the pointer. The
    // keyboard opens the same list with the context menu key or Shift+F10 on the focused control
    // inside, at that control's right edge, so every item a right-click offers is reached without
    // a pointer. It holds only where the list opens from and whether it is open (`open`, closed at
    // first), which a caller may bind to know when the list is open: what the items are and what a
    // pick means are the caller's, and the keys, the placing, the submenus and the closing are
    // bits-ui's.
    //
    // bits-ui's menu is built on the first event over the wrapper that its trigger answers (a
    // right-click, the menu key or Shift+F10, the press of a touch or a pen that starts a long
    // press), which is then handed to it, and is kept from then on; the wrapper is the same element
    // before and after, its trigger handed in by ui/menu/trigger/TriggerProps.svelte. Until then
    // the wrapper carries none of bits-ui's attributes.
    //
    // The wrapper takes no box of its own, so what it wraps is laid out as if it were not there.
    // With no items a right-click opens nothing. The list closes on a pick, on Escape and on a
    // press outside it, and the focus goes back to the control the menu was opened on, without
    // opening that control's tooltip. A pick is answered once the focus is back, so a dialog the
    // pick raises keeps the focus it takes.
    //
    // Choices that arrive after the list opened (`lead`) are drawn at its top.
    //
    // A menu whose choices fall in runs passes `groups` in place of `items`, drawn by
    // MenuList.svelte as a Menu.svelte list draws them: each run under its heading, a run with no
    // heading after a rule, and a pick naming the run it came from.
    //
    // A menu whose items depend on the moment of the right-click (what is selected, what is under
    // the pointer) reads them from the right-click itself, through `read`, as it arrives. Such a
    // menu does not open on bits-ui's long press of a touch or a pen, which opens the list with no
    // right-click, so it would show nothing or the last right-click's items; a menu with `items` or
    // `groups` keeps its long press. A menu that is `own` keeps its right-click from every menu
    // around it, so a text box inside a row opens the box's menu and not the row's as well; the
    // menu key and Shift+F10 open only the innermost menu around the control either way.

    import { ContextMenu } from 'bits-ui';
    import type { Snippet } from 'svelte';
    import { menuClosing, type MenuGroup, type MenuItem } from '$lib/ui/menu/menu-items';
    import MenuList from './list/MenuList.svelte';
    import TriggerProps from './trigger/TriggerProps.svelte';
    import { lazyTrigger } from './trigger/lazy-trigger.svelte';

    type Props = {
        /** The list's accessible name. */
        label: string;
        /** The items, when they are known before the right-click. */
        items?: MenuItem[];
        /** Runs of choices drawn in place of `items`, each under its heading where it has one. */
        groups?: MenuGroup[];
        /** The items read from the right-click as it arrives, in place of `items`. */
        read?: (event: MouseEvent) => MenuItem[];
        /**
         * Choices a caller learns only after the right-click, drawn first, above the rest and a
         * rule. They are state: choices that arrive while the list is open appear at its top.
         */
        lead?: MenuItem[];
        /** Keep the right-click from the menus around this one. */
        own?: boolean;
        /**
         * A pick, with the pointer event, so a caller can read its modifiers, and, for a choice of
         * a run of `groups`, that run's id.
         */
        onpick: (id: string, event: MouseEvent, group?: string) => void;
        children: Snippet;
        /** Whether the list is open; a caller binds it to know, and it starts closed. */
        open?: boolean;
    };

    let {
        label,
        items = [],
        groups,
        read,
        lead = [],
        onpick,
        children,
        own = false,
        open = $bindable(false)
    }: Props = $props();

    /** What the last right-click read, for a menu that reads its items then. */
    let heard: MenuItem[] = $state([]);
    const rest = $derived(read === undefined ? items : heard);
    const shown = $derived(
        lead.length === 0 || rest.length === 0
            ? [...lead, ...rest]
            : [...lead, ...rest.map((item, at) => (at === 0 ? { ...item, rule: true } : item))]
    );
    /** Whether a right-click has anything to list: a choice of the list or of one of the runs. */
    const offered = $derived(
        groups === undefined ? shown.length > 0 : groups.some((one) => one.items.length > 0)
    );

    /** The control the menu was opened on, which takes the focus back when it closes. */
    let origin: HTMLElement | null = null;

    const closing = menuClosing(() => origin);

    /** The control a right-click or a key landed on: the button it is in, or the element itself. */
    function controlOf(target: EventTarget | null): HTMLElement | null {
        if (!(target instanceof HTMLElement)) return null;
        return target.closest<HTMLElement>('button') ?? target;
    }

    /**
     * Open the list at the right edge of the control the keyboard is on, by raising the right-click
     * bits-ui's trigger opens at, at that point.
     */
    function openAtEdge(target: EventTarget | null): void {
        if (!(target instanceof Element)) return;
        const rect = target.getBoundingClientRect();
        target.dispatchEvent(
            new MouseEvent('contextmenu', {
                bubbles: true,
                cancelable: true,
                clientX: rect.right,
                clientY: rect.top
            })
        );
    }

    /**
     * A right-click, or the context menu a browser raises for a key it answers itself, at no
     * point: that one is raised again at the control's edge. With no items the browser's own menu
     * is kept away and nothing opens.
     */
    function pointed(event: MouseEvent): void {
        if (own) event.stopPropagation();
        if (read !== undefined) heard = read(event);
        if (!offered) {
            event.preventDefault();
            return;
        }
        origin = controlOf(event.target);
        if (event.isTrusted && event.clientX === 0 && event.clientY === 0) {
            event.preventDefault();
            openAtEdge(event.target);
        }
    }

    /** Whether a key is the menu key or Shift+F10. */
    function menuKey(event: KeyboardEvent): boolean {
        return event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10');
    }

    /**
     * The menu key or Shift+F10 on a control inside. A key a menu nested inside this one already
     * answered is left alone, so only the innermost menu around the control opens.
     */
    function keys(event: KeyboardEvent): void {
        if (!menuKey(event)) return;
        if (event.defaultPrevented) return;
        event.preventDefault();
        if (read === undefined && (groups === undefined ? items.length === 0 : !offered)) return;
        openAtEdge(event.target);
    }

    /** A pick, answered once the list has closed; a choice of `items` names no run. */
    function pick(id: string, event: MouseEvent, group?: string): void {
        closing.hold(() => onpick(id, event, group));
    }

    /**
     * The trigger's attributes on the wrapper, less a focus stop a wrapper with no box cannot be.
     * A menu with `read` also goes without bits-ui's press handler, the one that starts a long
     * press. It takes the handler away and cancels nothing, since a cancelled press of a touch or a
     * pen raises no mouse events on the control under it.
     */
    function wrapperOf(given: unknown): Record<string, unknown> {
        const props = given as Record<string, unknown>;
        const { tabindex: _tabindex, onpointerdown, ...rest } = props;
        return read === undefined ? { ...rest, onpointerdown } : rest;
    }

    /**
     * bits-ui's menu, built on the first event its trigger answers and kept from then on: a card
     * list draws many wrappers and opens few menus.
     */
    const menu = lazyTrigger(wrapperOf);

    /**
     * The wrapper before the menu is built: the handlers of a right-click, the menu keys and a long
     * press, and the pointer's events kept on what it wraps, which bits-ui's trigger sets on it
     * (`pointer-events: auto`) so the cards stay in reach of the pointer while a menu is open.
     */
    const early = {
        style: 'pointer-events: auto;',
        oncontextmenu(this: HTMLElement, event: MouseEvent): void {
            menu.hand('oncontextmenu', event, this);
        },
        onkeydown(this: HTMLElement, event: KeyboardEvent): void {
            if (menuKey(event)) menu.hand('onkeydown', event, this);
        },
        onpointerdown(this: HTMLElement, event: PointerEvent): void {
            if (read === undefined && event.pointerType !== 'mouse') {
                menu.hand('onpointerdown', event, this);
            }
        }
    };

    const wrapper = $derived(menu.given === null ? early : wrapperOf(menu.given));
</script>

<!-- The wrapper only hears the right-click and the menu keys of the controls inside it, which are
     the controls; it is not one itself. One space follows it, built or not, and the menu's parts
     touch, so building the menu adds no text node beside what it wraps. -->
<div {...wrapper} class="context">
    {@render children()}
</div>
{#if menu.built || open}
    <ContextMenu.Root
        bind:open
        onOpenChange={closing.changed}
        onOpenChangeComplete={closing.completed}
    >
        <ContextMenu.Trigger oncontextmenu={pointed} onkeydown={keys}>
            {#snippet child({ props })}
                <TriggerProps {props} take={menu.take} />
            {/snippet}
        </ContextMenu.Trigger><ContextMenu.Portal>
            <ContextMenu.Content sideOffset={0} {...closing.content}>
                {#snippet child({ wrapperProps, props })}
                    <div {...wrapperProps}>
                        <MenuList {label} items={shown} {groups} onpick={pick} list={props} />
                    </div>
                {/snippet}
            </ContextMenu.Content>
        </ContextMenu.Portal>
    </ContextMenu.Root>
{/if}

<style>
    .context {
        display: contents;
    }
</style>
