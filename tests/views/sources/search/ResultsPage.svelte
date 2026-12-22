<script lang="ts">
    // Layer 4, test component. The results of a Search tab (views/sources/search/Results.svelte) in
    // the scroll box of its pane, read from a search store as the Search view reads them, with the
    // page's tooltip group around them.

    import type { SearchStore } from '../../../../src/lib/state/sources/search/search.svelte.ts';
    import { createTipIds, provideTipIds } from '../../../../src/lib/ui/menu/tip-ids.ts';
    import TooltipGroup from '../../../../src/lib/ui/menu/TooltipGroup.svelte';
    import Results from '../../../../src/lib/views/sources/search/Results.svelte';

    type Props = { store: SearchStore; id: string };

    let { store, id }: Props = $props();

    provideTipIds(createTipIds());

    const held = $derived(store.searchState(id));
    const none = (): undefined => undefined;
</script>

<TooltipGroup>
    <div data-search-scroll>
        <Results
            answer={held.answer}
            running={store.searchRunning(id)}
            error={held.error}
            all={false}
            replacing={held.replacing}
            busy={false}
            said={null}
            settings={held}
            keymap={[]}
            onhit={none}
            onfile={none}
            onreplace={none}
            ondismiss={none}
            onkey={() => false}
            onretry={none}
        />
    </div>
</TooltipGroup>
