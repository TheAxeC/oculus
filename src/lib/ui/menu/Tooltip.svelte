<script lang="ts">
    // Layer 3, primitive. The words a control shows after the pointer rests on it, or as soon as
    // the keyboard brings the focus to it. It wraps whatever it is given and knows nothing about
    // it: the caller passes the words, and a caller with none passes the empty string and gets a
    // plain wrapper.
    //
    // The browser's own `title` is what this replaces. That one waits about a second, cannot be
    // styled, and never appears for a control reached by keyboard; this waits 150 ms, paints in the
    // theme's tokens, and shows on keyboard focus as well.
    //
    // The bubble is bits-ui's Tooltip: the wrapper is its trigger, and the bubble is drawn on the
    // body through its Portal and placed by its floating positioning, which keeps it inside the
    // window, since both places it is most needed scroll and clip what they hold: the rail's list
    // of pages and the tab strip. The pointer's rest, the delay and the press that puts the bubble
    // away are bits-ui's: a press puts it away until the pointer has left the control and rested on
    // it again. A pointer that arrives with a button held is a drag passing over it, which opens no
    // words, as no hover opens during a drag in VS Code.
    //
    // Words taller than the window has room for scroll in the bubble (ui/menu/tip/TipWords.svelte),
    // by the wheel while the pointer is on it and by Page Up and Page Down while the control has
    // the focus. Such a bubble stays open while the pointer is on it or on its way to it; every
    // other closes as the pointer leaves the control.
    //
    // bits-ui's part is built on the first pointer event over the wrapper that its trigger answers,
    // or when the words are first opened from here (the keyboard's focus, a rest on `over`), and is
    // kept from then on; the wrapper is the same element before and after, its trigger handed in by
    // ui/menu/trigger/TriggerProps.svelte. Until then the wrapper holds the control and the hidden
    // copy of the words, and carries none of bits-ui's attributes.
    //
    // It draws bits-ui's Root alone: the Provider is ui/menu/TooltipGroup.svelte's, one for the
    // whole page, so a bubble opening closes the one that was open, and bits-ui refuses a tooltip
    // built outside the group.
    //
    // The focus is this wrapper's own, since the control the reader focuses is inside the trigger
    // and a focus there reaches the trigger only as `focusin`: focus shows the words only when the
    // browser draws the control's focus ring, which is its answer to whether the focus came from
    // the keyboard, and never for the focus the page gives through `focusQuietly` of
    // ui/frame/quiet-focus.ts: a closing menu's back to its opener, and a dialog's.
    //
    // The description is always on: the control carries `aria-describedby` naming a hidden copy of
    // the words kept in place under the page's own tooltip id (ui/menu/tip-ids.ts), so a screen
    // reader has the words whether or not the bubble is showing.

    import { Tooltip } from 'bits-ui';
    import { QUIET_FOCUS } from '$lib/ui/frame/quiet-focus';
    import { DELAY, describedBy, describedControl } from '$lib/ui/menu/tip/tooltip-rules';
    import { useTipIds } from '$lib/ui/menu/tip-ids';
    import type { Snippet } from 'svelte';
    import TipWords from './tip/TipWords.svelte';
    import TriggerProps from './trigger/TriggerProps.svelte';
    import { lazyTrigger } from './trigger/lazy-trigger.svelte';

    type PointerHandler = (event: PointerEvent) => void;

    type Props = {
        /** The words, already translated by the caller. The empty string draws no bubble at all. */
        text: string;
        /**
         * Under the control, beside it, or over it: the rail is narrow and has no room underneath,
         * and the status bar is the window's foot, with nothing under it.
         */
        placement?: 'below' | 'beside' | 'above';
        /**
         * Make the wrapper presentational, for a control whose parent owns it by role: a tab inside
         * a tablist is not a tab any more once a generic element sits between them. Such a wrapper
         * describes nothing, so it is for a tooltip that only repeats the control's own name.
         */
        presentational?: boolean;
        /**
         * Put a wrapper around non-control content in the tab order so its tooltip opens when the
         * keyboard brings the focus to it, which `:focus-visible` answers; a click on it opens
         * none.
         */
        focusable?: boolean;
        /** Fill the available width, for a control in the activity rail's fixed-width column. */
        block?: boolean;
        /**
         * The element the words describe, where it is not the control inside the wrapper: a tree
         * row, whose focus sits on the row around the button the wrapper holds.
         */
        describes?: HTMLElement;
        /**
         * The element a pointer resting on opens the words, where it is wider than the wrapper: a
         * tree row, whose line is what a reader points at and whose name is the wrapper. The
         * bubble is still laid out beside the wrapper, which is where the words belong.
         */
        over?: HTMLElement;
        /**
         * The bubble's lines, each drawn on one line and cut with an ellipsis at the bubble's
         * width, where a caller's lines must not wrap: a list of messages. The words `text` holds
         * stay what the control is described by.
         */
        lines?: string[];
        children: Snippet;
    };

    let {
        text,
        placement = 'below',
        presentational = false,
        focusable = false,
        block = false,
        describes,
        over,
        lines,
        children
    }: Props = $props();

    /** The gap between the control and the bubble; a bubble beside it has its arrow across it. */
    const GAP = 6;

    /** How near the window's edges the bubble may be laid out. */
    const MARGIN = 8;

    const id = useTipIds().nextTipId();

    let box: HTMLElement | undefined = $state();
    let open = $state(false);
    let timer: ReturnType<typeof setTimeout> | null = null;
    /** The words are taller than the bubble has room for, so the bubble scrolls. */
    let scrolls = $state(false);
    /** The box the words scroll in, while the bubble is drawn. */
    let words: HTMLElement | undefined = $state();

    const side = $derived(
        placement === 'beside' ? 'right' : placement === 'above' ? 'top' : 'bottom'
    );

    /**
     * The trigger's attributes as the wrapper takes them: a button's `type` means nothing on it,
     * its tab stop is `focusable`'s to say, and the description is the control's, not the
     * wrapper's, which a presentational wrapper would lose its role for carrying. A pointer
     * arriving with a button held is a drag and starts no rest. One leaving is not told to bits-ui
     * while the bubble scrolls, since bits-ui would close it before the pointer reaches it.
     */
    function wrapperOf(given: unknown): Record<string, unknown> {
        const props = given as Record<string, unknown>;
        const { type: _type, tabindex: _tabindex, 'aria-describedby': _described, ...rest } = props;
        const { onpointerenter, onpointerleave } = rest as Record<string, PointerHandler>;
        return {
            ...rest,
            onpointerenter: (event: PointerEvent): void => {
                if (event.buttons !== 0) return;
                if (open) stop();
                onpointerenter(event);
            },
            onpointerleave: (event: PointerEvent): void => {
                if (!scrolls) onpointerleave(event);
                else if (over === undefined) leaving();
            }
        };
    }

    /**
     * bits-ui's tooltip, built on the first pointer event its trigger answers, or when the words
     * are first opened from here, and kept from then on: a page draws many controls with words
     * and shows few of them.
     */
    const tip = lazyTrigger(wrapperOf);

    /**
     * A pointer event bits-ui's trigger answers, arriving before the tooltip is built. A pointer
     * arriving with a button held is a drag, which `dragging` answers alone there, so a drag
     * builds nothing.
     */
    function handed(name: string, event: PointerEvent, element: EventTarget | null): void {
        if (event.defaultPrevented) return;
        if (name !== 'onpointerdown' && event.buttons !== 0) {
            dragging(event);
            return;
        }
        tip.hand(name, event, element);
    }

    /** The wrapper's handlers before the tooltip is built: a pointer arriving, moving, pressing. */
    const early = {
        onpointerenter(this: HTMLElement, event: PointerEvent): void {
            handed('onpointerenter', event, this);
        },
        onpointermove(this: HTMLElement, event: PointerEvent): void {
            handed('onpointermove', event, this);
        },
        onpointerdown(this: HTMLElement, event: PointerEvent): void {
            handed('onpointerdown', event, this);
        }
    };

    const wrapper = $derived(tip.given === null ? early : wrapperOf(tip.given));

    function stop(): void {
        if (timer === null) return;
        clearTimeout(timer);
        timer = null;
    }

    function hide(): void {
        stop();
        open = false;
    }

    /**
     * The pointer leaving the control, or a bubble that scrolls. Such a bubble stays for as long as
     * a rest takes, in which the pointer crosses to the bubble or back; any other closes at once.
     */
    function leaving(): void {
        if (!scrolls) {
            hide();
            return;
        }
        stop();
        timer = setTimeout(hide, DELAY);
    }

    /** A pointer moving with a button held is a drag: the trigger's own rest is not started. */
    function dragging(event: PointerEvent): void {
        if (event.buttons !== 0) event.preventDefault();
    }

    /**
     * The trigger's own focus and blur are left out: the wrapper is not what takes the focus, and
     * the focus that does come is answered by `focused` and `left` below.
     */
    function passed(event: FocusEvent): void {
        event.preventDefault();
    }

    /**
     * Focus shows the words only when it came from the keyboard, which `:focus-visible` answers,
     * and only when the reader moved it: a focus the page gives, a closing menu's back to its
     * opener or a dialog's, is marked through `focusQuietly` and opens none.
     */
    function focused(event: FocusEvent): void {
        const target = event.target;
        if (!(target instanceof Element) || target.closest(`[${QUIET_FOCUS}]`) !== null) return;
        if (target.matches(':focus-visible')) {
            stop();
            tip.build();
            open = true;
        }
    }

    /** The focus leaving the wrapper puts the words away. */
    function left(event: FocusEvent): void {
        const next = event.relatedTarget;
        if (box !== undefined && next instanceof Node && box.contains(next)) return;
        hide();
    }

    /**
     * A bubble is shown while the pointer rests on its control, and an overlay opened by a keyboard
     * shortcut takes focus without moving the pointer; the bubble would then paint over it. Focus
     * landing anywhere outside this wrapper puts the bubble away, whatever opened it.
     */
    function elsewhere(event: FocusEvent): void {
        const target = event.target;
        if (box === undefined) return;
        if (target instanceof Node && box.contains(target)) return;
        hide();
    }

    /**
     * Escape puts the bubble away and goes on to whatever else answers it: the bubble is closed
     * before the key reaches bits-ui's own Escape layer, which would otherwise take the key and
     * keep it from the shell. Page Up and Page Down scroll a bubble whose words do not fit while
     * its control, or the row it describes, has the focus.
     */
    function pressed(event: KeyboardEvent): void {
        if (event.key === 'Escape') hide();
        if (event.key !== 'PageUp' && event.key !== 'PageDown') return;
        if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
        const active = document.activeElement;
        const held = [box, over, describes].some((one) => one?.contains(active) === true);
        if (!scrolls || !held || words === undefined) return;
        event.preventDefault();
        event.stopPropagation();
        words.scrollTop += event.key === 'PageDown' ? words.clientHeight : -words.clientHeight;
    }

    function later(event: PointerEvent): void {
        if (event.buttons !== 0) return;
        stop();
        timer = setTimeout(() => {
            timer = null;
            tip.build();
            open = true;
        }, DELAY);
    }

    $effect(() => {
        if (over === undefined || text === '') return;
        const source = over;
        source.addEventListener('pointerenter', later);
        source.addEventListener('pointerleave', leaving);
        source.addEventListener('pointerdown', hide);
        return () => {
            source.removeEventListener('pointerenter', later);
            source.removeEventListener('pointerleave', leaving);
            source.removeEventListener('pointerdown', hide);
        };
    });

    $effect(() => {
        if (!open || typeof document === 'undefined') return;
        document.addEventListener('focusin', elsewhere);
        document.addEventListener('keydown', pressed, true);
        return () => {
            document.removeEventListener('focusin', elsewhere);
            document.removeEventListener('keydown', pressed, true);
        };
    });

    $effect(() => stop);

    // The words' id goes on the control once it is in the document: the control is what the
    // reader focuses, so it is what the description hangs on.
    $effect(() => {
        const wanted = describedBy(id, text, presentational);
        const node = describes ?? (box === undefined ? null : describedControl(box, focusable));
        if (node === null) return;
        if (wanted === '') {
            node.removeAttribute('aria-describedby');
            return;
        }
        node.setAttribute('aria-describedby', wanted);
        return () => node.removeAttribute('aria-describedby');
    });
</script>

<!-- The wrapper normally takes no focus because the control inside it is focused and described; the
     description is put on that control on mount and the wrapper carries none. With focusable it
     wraps non-control content such as a Chip and enters the tab order, and is described itself. -->
<!-- The wrapper and the control it holds are drawn once, whatever the words: a control whose words
     empty and fill again as it is pressed, a disclosure's head among them, stays the same element
     and keeps the focus. With words, the wrapper is bits-ui's trigger once the tooltip is built,
     the same element before and after. It touches the tooltip after it, and the trigger touches
     the portal: a space between them is a text node drawn after the control, which in a line of
     words is a space before the word that follows it. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<span
    {...text === '' ? {} : wrapper}
    class="tip"
    class:block
    role={presentational ? 'presentation' : undefined}
    tabindex={focusable ? 0 : undefined}
    bind:this={box}
    onfocusin={text === '' ? undefined : focused}
    onfocusout={text === '' ? undefined : left}
>
    {@render children()}
    {#if text !== ''}
        <span {id} class="words" hidden>{text}</span>
    {/if}
</span>{#if text !== '' && tip.built}
    <Tooltip.Root bind:open>
        <Tooltip.Trigger onpointermove={dragging} onfocus={passed} onblur={passed}>
            {#snippet child({ props })}
                <TriggerProps {props} take={tip.take} />
            {/snippet}
        </Tooltip.Trigger><Tooltip.Portal>
            <Tooltip.Content
                {side}
                align={placement === 'beside' ? 'center' : 'start'}
                sideOffset={placement === 'beside' ? 0 : GAP}
                collisionPadding={MARGIN}
                strategy="fixed"
            >
                {#snippet child({ wrapperProps, props })}
                    <div {...wrapperProps}>
                        <div
                            {...props}
                            class="bubble"
                            class:beside={placement === 'beside'}
                            style:--length={lines === undefined ? text.length : 0}
                            role="tooltip"
                        >
                            <TipWords
                                {text}
                                {lines}
                                bind:scrolls
                                bind:box={words}
                                onarrive={stop}
                                onleave={leaving}
                            />
                            {#if placement === 'beside'}
                                <Tooltip.Arrow>
                                    {#snippet child({ props: arrow })}
                                        <span {...arrow} class="arrow"></span>
                                    {/snippet}
                                </Tooltip.Arrow>
                            {/if}
                        </div>
                    </div>
                {/snippet}
            </Tooltip.Content>
        </Tooltip.Portal>
    </Tooltip.Root>
{/if}

<style>
    .tip {
        display: inline-flex;
        min-width: 0;
    }

    .tip.block {
        display: flex;
        width: 100%;
    }

    /* The control fills the wrapper, so a wrapped button is exactly as wide as the unwrapped one
       was wherever its parent stretches it: the rail's column is the case that shows it. */
    .tip > :global(*:first-child) {
        flex: 1 1 auto;
        min-width: 0;
    }

    /* A status bar button gives way to the room its item has, which the several buttons of the
       linter item share (shell/status/StatusBar.svelte): its wrapper is as wide as the room it is
       given, the button fills the wrapper and ends its words in an ellipsis, and the wrapper draws
       nothing outside its own box, so no button is drawn over its neighbour. */
    .tip:has(> :global(.status)) {
        overflow: clip;
    }

    .tip:has(> :global(.status)) > :global(.status) {
        max-width: 100%;
    }

    .bubble {
        position: relative;
        /* Drawn on the body, so it orders against the overlays rather than inside the one whose
           control it describes: above the tray, the confirm box and the palette. */
        z-index: 80;
        /* Long words widen the bubble by what they add, so a whole line of a note or a whole error
           stays about 30 lines high, up to the window's width less `MARGIN` on each side; a word
           wider than the bubble breaks. */
        max-width: min(max(280px, calc(var(--length) * 0.2px)), calc(100vw - 16px));
        overflow-wrap: break-word;
        /* The room bits-ui measures between the control and the window's edge, less `MARGIN`. */
        display: flex;
        flex-direction: column;
        max-height: var(--bits-floating-available-height);
        border: 1px solid var(--line);
        border-radius: var(--radius-sm);
        background: var(--panel);
        color: var(--ink-txt, var(--ink));
        font-size: var(--fs-xs);
        line-height: 1.3;
        /* A caller's line break is a line of the words: a path and what a press opens, a list. */
        white-space: pre-line;
        pointer-events: none;
    }

    /* A bubble beside its control points at it, as VS Code's hover beside an activity item does:
       bits-ui's arrow, drawn as a triangle across the gap pointing down and turned by bits-ui to
       face the control, its outline in the bubble's border and its inside in the bubble's fill,
       one pixel in so the border between them does not show. */
    .arrow {
        width: 12px;
        height: 6px;
    }

    .arrow::before,
    .arrow::after {
        content: '';
        position: absolute;
        left: 0;
        width: 0;
        height: 0;
        border: 6px solid transparent;
        border-bottom: 0;
    }

    .arrow::before {
        top: 0;
        border-top-color: var(--line);
    }

    .arrow::after {
        top: -1px;
        border-top-color: var(--panel);
    }

    /* The bubble floats over whatever it explains, so it keeps more of its colour than the pane
       does. */
    :global(body.wall) .bubble {
        background: color-mix(in srgb, var(--panel) var(--wall-popover), transparent);
        backdrop-filter: blur(var(--wall-blur));
    }

    /* The terminal shape: a square corner, and the same face as the rest of the theme, which is
       the monospace face while the option `rice.monospace` is on. */
    :global(body.rice) .bubble {
        border-radius: 0;
    }

    :global(body.rice:where(:not(.rice-sans))) .bubble {
        font-family: var(--font-mono);
    }
</style>
