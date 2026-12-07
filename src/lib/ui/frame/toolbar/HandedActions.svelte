<script lang="ts">
    // Layer 3, primitive. The icon actions a view's box handed up (pane-head.svelte.ts), drawn
    // where the pane draws them, inside the context the box was drawn in: every key the box read
    // is provided again here, so a component of the snippet reads the tab's copy of the client's
    // stores, whether the tab is shown and its instance, as it does in the box's header. The keys
    // in `keep` stay the drawing region's: a region that provides something for what is drawn in
    // it, such as the watch its menus report to, keeps it for the actions drawn in it.
    //
    // A region that lists the actions with no room in a menu of its own gives its `host`
    // (fold.svelte.ts), provided last, so the toolbar of the snippet hands that menu what its line
    // clips and the view's own `...` menu, and draws no `more` button.
    //
    // A context is read while a component is initialised, so one mount draws one hand-up; the
    // caller keys this on the object it is given.

    import { setContext, untrack } from 'svelte';
    import { provideFoldHost, type FoldHost } from './fold.svelte';
    import type { Handed } from './pane-head.svelte';

    type Props = {
        /** What the box handed up. */
        handed: Handed;
        /** The context keys the drawing region keeps for itself. */
        keep?: readonly unknown[];
        /** The menu of the drawing region the toolbar's clipped controls are listed in. */
        host?: FoldHost;
    };

    const { handed, keep = [], host }: Props = $props();

    const kept = untrack(() => keep);
    for (const [key, value] of untrack(() => handed.contexts)) {
        if (!kept.includes(key)) setContext(key, value);
    }
    const folds = untrack(() => host);
    if (folds !== undefined) provideFoldHost(folds);
</script>

{@render handed.toolbar()}
