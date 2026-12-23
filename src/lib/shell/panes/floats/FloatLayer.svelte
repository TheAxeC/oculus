<script lang="ts">
    // Layer 3, shell. The floats over every page. A docked float is a strip along the window's
    // left, right or bottom edge, placed in the grid the workbench body lays out (float-geometry's
    // bodyTracks), with a sash on its inner edge that sets its size. A free float is drawn at its
    // fractions of the window, so it scales with the window and never leaves it, above the panes
    // and below the drag layer, the palette and every menu; a press on it brings it in front of the
    // other free floats, and so does every way that goes to it (the layout store's `floatStack`).
    // A float's layout is drawn by WorkbenchView, with the float's id as its page, so its splits,
    // its strips, the menus, the keyboard and the drops work as a page's do.
    //
    // A float placed in a window of the desktop app is left out: that window's page draws it. So is
    // a float docked on an edge whose toggle in the window's title bar strip hides it (the layout
    // store's `shownFloats`); its views are unmounted until the edge shows again. A free float is
    // drawn below the strip, whatever its fractions say, so the strip stays whole above it.
    //
    // One keyed block draws every float and its place is a class and a style, so docking or
    // freeing a float changes the class and mounts no PaneView again. This is mounted once, outside
    // the block the workbench keys by the page, so a switch of page never mounts a float's views
    // again, and it is drawn whether or not a pane of the page is maximised. The tree of a page is
    // not touched by anything here.
    //
    // A free float moves by a drag of the empty part of a tab strip in it and resizes by its edges
    // and corners (float-gesture.ts, on interactjs, attached while the float is free). While a
    // gesture runs the float follows the pointer from a draft held here; the store is written once,
    // when the gesture ends. A float dragged over a docked one joins it at the pane under the
    // pointer, on the side the drawn rectangle shows, and one let go with its pointer within
    // SNAP_PX of the area's left, right or bottom edge docks there (landing.ts).

    import { SvelteMap } from 'svelte/reactivity';
    import Sash from '$lib/ui/frame/sash/Sash.svelte';
    import { mayDock, START_DOCK, tabsOf, type DockEdge } from '$lib/state/workbench/layout';
    import type { Rect } from '$lib/state/workbench/drag.svelte';
    import { t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';
    import PageLeaf from '../leaf/PageLeaf.svelte';
    import WorkbenchView from '../leaf/WorkbenchView.svelte';
    import DropTarget from './DropTarget.svelte';
    import { gesture, type Gesture } from './float-gesture';
    import { landingAt, type DrawnDock, type Landing } from './landing';
    import {
        depthOf,
        dockedSize,
        dragDepth,
        floatStyle,
        takenRect,
        type DrawnFloat,
        type FreePlace
    } from './float-geometry';

    const {
        layout: { dockFloat, floats, floatStack, joinFloat, placeFloat, raiseFloat, shownFloats }
    } = useState();

    type Props = {
        /**
         * The area of the workbench, whose left, right and bottom edges a released float docks on.
         */
        area?: HTMLElement;
        /** Open the palette with a prefill, as a pane's strip menu opens it. */
        onpalette?: (prefill: string) => void;
    };

    let { area, onpalette = () => undefined }: Props = $props();

    /** The floats this layer draws: every one shown and not placed in a window of the app. */
    const drawn = $derived(
        shownFloats().filter((one): one is DrawnFloat => one.place.kind !== 'window')
    );

    /**
     * The place a running gesture has reached, for the one float it is on, and the space of a
     * docked float it would take were it let go there.
     */
    let draft: { id: string; place: FreePlace; target: Rect | null } | null = $state(null);

    /** The free floats from the rearmost to the front. */
    const stack = $derived(floatStack());

    /** The elements of the drawn floats, by id, which a dragged float finds a docked one by. */
    const elements = new SvelteMap<string, Element>();

    /** The docked floats drawn, as a dragged float finds them. */
    function docks(): DrawnDock[] {
        return drawn.flatMap(({ id, place }) => {
            const element = elements.get(id);
            return place.kind === 'dock' && element !== undefined
                ? [{ element, edge: place.edge }]
                : [];
        });
    }

    /**
     * Where a float lands at a point. One with no tab has nothing to join a docked float with, so
     * it stays free on a pane of one and at an edge that has one (`mayDock`).
     */
    function landingOf(float: DrawnFloat, point: { x: number; y: number }): Landing | null {
        const landing = landingAt(point, docks(), area);
        if (landing === null) return null;
        const lands =
            landing.kind === 'pane'
                ? tabsOf(float.workbench.root).length > 0
                : mayDock(floats(), float, landing.edge);
        return lands ? landing : null;
    }

    function style(float: DrawnFloat): string {
        const place = draft?.id === float.id ? draft.place : float.place;
        if (place.kind === 'dock') return floatStyle(place);
        return `${floatStyle(place)}; z-index: ${depthOf(stack, float.id)}`;
    }

    /**
     * A gesture on a free float: what it reads and where it reports. It is made from the float's id
     * alone and reads the float as it is drawn at each call, so a change of the float while it is
     * dragged, such as the press making another of its panes the active one, does not end the drag.
     */
    function gestureOf(id: string): Gesture {
        const now = () => drawn.find((one) => one.id === id);
        const landingNow = (point: { x: number; y: number } | null) => {
            const float = now();
            return point === null || float === undefined ? null : landingOf(float, point);
        };
        return {
            place: () => {
                const place = now()?.place;
                return place?.kind === 'free' ? place : null;
            },
            raise: () => raiseFloat(id),
            follow: (reached: FreePlace | null, point: { x: number; y: number } | null) => {
                const landing = landingNow(point);
                const target =
                    landing?.kind === 'pane' ? takenRect(landing.body, landing.side) : null;
                draft = reached === null ? null : { id, place: reached, target };
            },
            done: (reached: FreePlace, point: { x: number; y: number } | null) => {
                const landing = landingNow(point);
                if (landing === null) placeFloat(id, reached);
                else if (landing.kind === 'dock') dockFloat(id, landing.edge);
                else joinFloat(id, landing.into, landing.path, landing.side);
            }
        };
    }

    /** Hold a float's element while it is drawn. */
    function held(id: string) {
        return (element: Element) => {
            elements.set(id, element);
            return () => elements.delete(id);
        };
    }

    /** The window's extent a dock's size is a fraction of: its height for the bottom edge. */
    function extent(edge: DockEdge): number {
        return edge === 'bottom' ? window.innerHeight : window.innerWidth;
    }

    function sized(float: DrawnFloat, delta: number): void {
        const place = float.place;
        if (place.kind !== 'dock') return;
        const size = dockedSize(place.edge, place.size, delta, extent(place.edge));
        placeFloat(float.id, { kind: 'dock', edge: place.edge, size });
    }

    function reset(float: DrawnFloat): void {
        const place = float.place;
        if (place.kind === 'dock') {
            placeFloat(float.id, { kind: 'dock', edge: place.edge, size: START_DOCK });
        }
    }
</script>

{#snippet leafOf(nested: string, path: number[], of: string)}
    <PageLeaf {nested} {path} host={of} {onpalette} />
{/snippet}

{#if draft !== null && draft.target !== null}
    <DropTarget area={draft.target} depth={dragDepth(stack.length)} />
{/if}

{#each drawn as float (float.id)}
    {@const place = float.place}
    {@const id = float.id}
    {@const free = place.kind === 'free'}
    {@const moved = gesture(gestureOf(id))}
    <!-- The press only brings a free float in front of the others; the float is no control. -->
    <div
        class={place.kind === 'dock' ? `float dock ${place.edge}` : 'float free'}
        role="group"
        aria-label={t('ui.float_label')}
        data-float={float.id}
        data-surface={place.kind === 'free' ? '' : undefined}
        style={style(float)}
        onpointerdowncapture={() => raiseFloat(float.id)}
        {@attach held(float.id)}
        {@attach free ? moved : null}
    >
        {#if place.kind === 'dock'}
            <Sash
                dir={place.edge === 'bottom' ? 'col' : 'row'}
                share={place.size}
                onresize={(delta: number) => sized(float, delta)}
                onreset={() => reset(float)}
            />
        {/if}
        <WorkbenchView host={float.id} leaf={leafOf} {onpalette} />
    </div>
{/each}

<style>
    .float {
        display: flex;
        min-width: 0;
        min-height: 0;
        box-sizing: border-box;
        overflow: hidden;
    }

    .dock {
        background: var(--panel);
    }

    /* A docked float takes the track the body's grid gives it: the left and right ones beside the
       area, the bottom one under it and across, as workbench's .body places them. The layout fills
       what the sash leaves, and the sash sits on the inner edge of the strip: before the layout for
       the right and bottom docks, after it for the left one, whose row is reversed. */
    .dock.left {
        grid-column: 2;
        grid-row: 1;
        flex-direction: row-reverse;
    }

    .dock.right {
        grid-column: 4;
        grid-row: 1;
        flex-direction: row;
    }

    .dock.bottom {
        grid-column: 2 / -1;
        grid-row: 2;
        flex-direction: column;
    }

    .free {
        position: fixed;
        background: var(--panel);
        border-radius: var(--radius);
        overflow: hidden;
    }

    /* Over a wallpaper the text of a view in a float is read off one layer. A docked float lies
       beside the area over nothing but the picture, so it paints nothing, as the shell's pane box
       does, and the view inside is that layer: its tinted box, or its cards and surfaces. A free
       float covers the page it floats over, so its fill is that layer, at the popover's firmer
       share so the page does not read through the text; it carries `data-surface`, so the view
       inside, its tinted box, its cards and its surfaces paint nothing, and so does the tab strip
       on its top edge. */
    :global(body.wall) .dock {
        background: transparent;
    }

    :global(body.wall) .free {
        background: color-mix(in srgb, var(--panel) var(--wall-popover), transparent);
    }

    :global(body.wall) .free :global([data-tab-strip]) {
        background: transparent;
        backdrop-filter: none;
    }

    /* A move starts on the strip, which a touch screen would otherwise scroll and a mouse would
       otherwise select the text of the float from. */
    .free :global([data-tab-strip]) {
        touch-action: none;
        -webkit-user-select: none;
        user-select: none;
    }
</style>
