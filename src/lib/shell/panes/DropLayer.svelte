<script lang="ts">
    // Layer 3, shell. What a drag looks like: the label of the tab being dragged beside the pointer
    // (of the view being opened, for a view carried out of the catalogue), and a rectangle over the
    // space the drop would take. It is rendered once, over the whole window, and it takes no
    // pointer events, so the pane under it still reports where the pointer is; it is drawn from the
    // drag store and holds nothing of its own.
    //
    // A drop on a strip is not drawn here. The strip draws its own insertion mark, which is at the
    // place between two tabs that this layer would have to cover them to show.
    //
    // The layer is drawn above the front free float, so a float never covers a drag's ghost or the
    // rectangle of a drop.
    //
    // A tab dragged with Alt held lands nowhere in particular: it becomes a float at the pointer,
    // so the layer draws the outline of that float there in place of the rectangle of a drop, below
    // the title bar strip as the float will be drawn.
    //
    // What the pointer is over may be a place the thing being dragged cannot land: a page already
    // drawn on the screen, or one that would draw the page it is over. Then no rectangle is drawn
    // and the ghost says so, which is the one place a refusal is put into words.
    //
    // Files dragged in from Finder draw the rectangle alone: the system draws their icons beside
    // the pointer, and the page is told no name of a dragged file until the drop.

    import Glyph from '$lib/ui/display/Glyph.svelte';
    import type { Rect } from '$lib/state/workbench/drag.svelte';
    import { carriesOutsideFiles } from '$lib/state/workbench/layout';
    import DropTarget from './floats/DropTarget.svelte';
    import { dragDepth, outlineAt, takenRect } from './floats/float-geometry';
    import { t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';

    const {
        drag: { dragging, filesOver },
        layout: { floats }
    } = useState();

    // Files dragged in from outside the page are carried from the moment they enter the window
    // until they leave it or are dropped, wherever in it they are, so every frame takes no pointer
    // and the drag reaches the pane under it. A pane's body reports where they would land. The
    // window is entered once more than it is left while they are over it, since an element is
    // entered before the one it replaces is left, so the count of the two finds the drag leaving
    // the window. Files let go where no part of the page takes them are refused, so the browser
    // does not open them in place of the page.
    $effect(() => {
        let inside = 0;
        const carries = (event: DragEvent): boolean =>
            carriesOutsideFiles([...(event.dataTransfer?.types ?? [])]);
        const entered = (event: DragEvent): void => {
            if (!carries(event)) return;
            inside += 1;
            if (dragging() === null) filesOver({ x: event.clientX, y: event.clientY });
        };
        const left = (event: DragEvent): void => {
            if (!carries(event)) return;
            inside = Math.max(0, inside - 1);
            if (inside === 0 && dragging()?.kind === 'outside') filesOver(null);
        };
        const refused = (event: DragEvent): void => {
            if (!carries(event) || event.defaultPrevented) return;
            event.preventDefault();
            if (event.dataTransfer !== null) event.dataTransfer.dropEffect = 'none';
        };
        const ended = (): void => {
            inside = 0;
            if (dragging()?.kind === 'outside') filesOver(null);
        };
        window.addEventListener('dragenter', entered, true);
        window.addEventListener('dragleave', left, true);
        window.addEventListener('dragover', refused);
        window.addEventListener('drop', ended, true);
        window.addEventListener('drop', refused);
        return () => {
            window.removeEventListener('dragenter', entered, true);
            window.removeEventListener('dragleave', left, true);
            window.removeEventListener('dragover', refused);
            window.removeEventListener('drop', ended, true);
            window.removeEventListener('drop', refused);
        };
    });

    const held = $derived(dragging());
    const drop = $derived(held?.drop ?? null);
    const rect = $derived(held?.rect ?? null);
    const refused = $derived(held?.refused === true);
    const floating = $derived(held?.kind === 'tab' && held.alt);

    /** Above the front free float, whatever the number of them. */
    const depth = $derived(dragDepth(floats().filter((one) => one.place.kind === 'free').length));

    /** How far from the pointer the ghost sits, so the pointer itself is never under it. */
    const OFFSET = 12;

    /** The foot of the window's title bar strip, which no float is drawn above. */
    function stripFoot(): number {
        return document.querySelector('[data-titlebar]')?.getBoundingClientRect().bottom ?? 0;
    }

    /** The half of the body a new pane on this edge would take, or the whole of it for a centre. */
    function indicator(): Rect | null {
        if (held !== null && floating) {
            const view = { width: window.innerWidth, height: window.innerHeight };
            return outlineAt(held.point, view, stripFoot());
        }
        if (rect === null || drop === null) return null;
        if (drop.kind === 'centre') return takenRect(rect, 'middle');
        return drop.kind === 'edge' ? takenRect(rect, drop.edge) : null;
    }

    const area = $derived(indicator());
</script>

{#if held !== null}
    <div class="layer" aria-hidden="true" style="z-index: {depth}">
        {#if area !== null}
            <DropTarget {area} />
        {/if}
        {#if held.kind !== 'outside'}
            <div
                class="ghost"
                class:refused
                style="left: {held.point.x + OFFSET}px; top: {held.point.y + OFFSET}px"
            >
                {#if floating}
                    {t('ui.drag_float', held.label)}
                {:else if refused}
                    <Glyph name={t('ui.embed_refused_glyph')} />
                    {t('ui.embed_refused', held.label)}
                {:else if held.kind === 'view'}
                    {t('ui.drag_open', held.label)}
                {:else}
                    {t('ui.drag_hint', held.label)}
                {/if}
            </div>
        {/if}
    </div>
{/if}

<style>
    .layer {
        position: fixed;
        inset: 0;
        pointer-events: none;
    }

    /* A refusal reads as one line on the filled red chip, with its glyph before the words. */
    .ghost.refused {
        background: var(--c-red);
        color: var(--on-c-red);
    }

    .ghost {
        position: fixed;
        max-width: 40ch;
        padding: 2px 6px;
        border-radius: var(--radius-sm);
        background: var(--line);
        color: var(--on-line);
        font-size: var(--fs-sm);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }
</style>
