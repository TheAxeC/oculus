<script lang="ts">
    // Layer 3, primitive. The icon actions a view's box handed up (pane-head.svelte.ts), drawn
    // where the pane draws them, inside the context the box was drawn in: every key the box read
    // is provided again here, so a component of the snippet reads the tab's copy of the client's
    // stores, whether the tab is shown and its instance, as it does in the box's header. The keys
    // in `own` stay the drawing region's: a region that provides something for what is drawn in
    // it, such as the watch its menus report to, keeps it for the actions drawn in it.
    //
    // A context is read while a component is initialised, so one mount draws one hand-up; the
    // caller keys this on the object it is given.

    import { setContext, untrack } from 'svelte';
    import type { Handed } from './pane-head.svelte';

    type Props = {
        /** What the box handed up. */
        handed: Handed;
        /** The context keys the drawing region keeps for itself. */
        own?: readonly unknown[];
    };

    const { handed, own = [] }: Props = $props();

    const kept = untrack(() => own);
    for (const [key, value] of untrack(() => handed.contexts)) {
        if (!kept.includes(key)) setContext(key, value);
    }
</script>

{@render handed.toolbar()}
