/**
 * Layer 3, view helper. Whether Live HPC (hpc/Hpc.svelte) and Processes
 * (processes/Processes.svelte) draw each row as lines in place of a table row: while the pane is
 * narrower than 40em of the view's text (`--fs-md`, 520 px at the normal text size), and while it
 * is narrower than the width a table of the view took the last time one did not fit, so no table
 * scrolls sideways. A box that holds a table carries `data-fit`; while the tables are drawn the
 * view calls `measure`, which finds how far the widest table runs past its box and keeps the pane
 * width that would hold it.
 *
 * The width measured is the pane's, not the window's, since the room a view has is its pane's:
 * the border box of the body the view is drawn in, which spans the pane from edge to edge
 * (ui/frame/Pane.svelte), its padding and its scroll bar counted. The bound is read off a box 1em
 * wide set in the view's text, so a larger text scale moves it with the text. The view binds its
 * own box to `box` and the 1em box's content rectangle to `em`; it is made while the view is set
 * up, since it watches the pane from then on.
 */

/** The width, in the view's text, below which the pane draws its narrow form. */
const NARROW_EM = 40;

export class PaneWidth {
    /** The view's box, whose parent is the pane's body. */
    box: HTMLElement | undefined = $state();
    /** The pane's width, 0 before it is measured and while its tab is hidden. */
    width = $state(0);
    /** The box 1em wide in the view's text, fractional so the bound is exact at every scale. */
    em: DOMRectReadOnly | undefined = $state();
    /** The pane width the widest table took when it last did not fit, 0 while every one fits. */
    needed = $state(0);
    /**
     * Whether the rows are drawn as lines: the pane narrower than the bound or than a table
     * needed; an unmeasured pane draws the tables.
     */
    readonly narrow = $derived(
        this.width > 0 &&
            ((this.em !== undefined && this.width < NARROW_EM * this.em.width) ||
                this.width < this.needed)
    );

    /**
     * While the tables are drawn, keep the pane width that would hold the widest of the boxes
     * marked `data-fit`, when one runs past its box.
     */
    measure(): void {
        if (this.narrow || this.box === undefined) return;
        const over = Math.max(
            0,
            ...[...this.box.querySelectorAll<HTMLElement>('[data-fit]')].map(
                (one) => one.scrollWidth - one.clientWidth
            )
        );
        if (over > 0) this.needed = this.width + over + 1;
    }

    constructor() {
        $effect(() => {
            const body = this.box?.parentElement;
            if (body === null || body === undefined) return;
            const watcher = new ResizeObserver(([entry]) => {
                this.width = entry.borderBoxSize[0]?.inlineSize ?? 0;
            });
            watcher.observe(body);
            return () => watcher.disconnect();
        });
    }
}
