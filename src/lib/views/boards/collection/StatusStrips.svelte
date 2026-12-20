<script lang="ts" generics="T">
    // Layer 3, view partial of views/boards/collection/Collection.svelte. The entries of a
    // collection whose schema has a status field, in one folding strip per status
    // (state/boards/collection/status-strips.ts `statusStrips`): the heading every group of cards
    // or tiles is drawn with (ui/controls/heads/GroupHead.svelte), headed by the status word and
    // its count in the status's hue (`statusTone`), the hue the bar's slice and the cards' chip
    // give the same word, then the entries with no status under "No status" in the muted colour.
    // While the bar keeps the No funding card (views/shared/card/record/sets/NoFundingCard.svelte),
    // a strip of its own comes last, headed by the bar's No funding slice word and the count of the
    // card's projects in that slice's colour, the muted one, holding the card in Cards mode and in
    // List mode the card's projects as the list's rows (NoFundingRows.svelte). What a status strip
    // holds is drawn by the collection's own `drawn`, the cards or the list's rows, so a strip
    // draws its entries as the view does in the mode it is in. Each strip folds under
    // `status:<word>` in the tab's `folded`, which the collection writes; the palette's reveal of
    // an entry in a folded strip unfolds it, so the card or row it shows is on screen.

    import { untrack, type Snippet } from 'svelte';
    import GroupHead from '$lib/ui/controls/heads/GroupHead.svelte';
    import CardGrid from '$lib/views/shared/card/record/CardGrid.svelte';
    import NoFundingCard from '$lib/views/shared/card/record/sets/NoFundingCard.svelte';
    import NoFundingRows from './NoFundingRows.svelte';
    import { NO_FUNDING, type Project } from '$lib/state/boards/collection';
    import type { StatusStrip } from '$lib/state/boards/collection/status-strips';
    import { stateFolds } from '$lib/state/shared/page/folds';
    import { t } from '$lib/state/shared/words/text';
    import { statusTone } from '$lib/state/shared/words/tones';

    type Props = {
        strips: StatusStrip<T>[];
        /** The keys the tab's state holds folded. */
        folded: readonly string[];
        /** Keep the folded keys in the tab's state. */
        onfolded: (folded: string[]) => void;
        /** The entry the palette asked the tab to show, or none. */
        reveal: string | undefined;
        /** The id of the entry an item is. */
        idOf: (item: T) => string;
        /** The items of one strip as the view draws them. */
        drawn: Snippet<[T[], boolean]>;
        /** The No funding card's props while the bar keeps it, which the last strip holds. */
        noFunding?: { unfunded: Project[]; cursor: boolean; ontitle?: () => void };
        /**
         * Whether the view is in List mode, where the last strip holds the card's projects as rows.
         */
        list: boolean;
    };

    let { strips, folded, onfolded, reveal, idOf, drawn, noFunding, list }: Props = $props();

    /** The key a status strip is folded under in the tab's state. */
    const keyOf = (status: string): string => `status:${status}`;

    const folds = stateFolds(
        () => folded,
        (next) => onfolded(next)
    );

    $effect(() => {
        const wanted = reveal ?? '';
        if (wanted === '') return;
        const strip = strips.find((one) => one.items.some((item) => idOf(item) === wanted));
        if (strip !== undefined) untrack(() => folds.open(keyOf(strip.status)));
    });
</script>

{#each strips as strip (strip.status)}
    <GroupHead
        data-status-strip={strip.status}
        label={strip.label ?? t('collection.no_status')}
        tone={strip.status === '' ? undefined : statusTone(strip.status)}
        count={strip.items.length}
        open={!folded.includes(keyOf(strip.status))}
        ontoggle={() => folds.toggle(keyOf(strip.status))}
    >
        {@render drawn(strip.items, false)}
    </GroupHead>
{/each}
{#if noFunding !== undefined}
    <GroupHead
        data-status-strip={NO_FUNDING}
        label={t('collection.no_funding')}
        count={noFunding.unfunded.length}
        open={!folded.includes(keyOf(NO_FUNDING))}
        ontoggle={() => folds.toggle(keyOf(NO_FUNDING))}
    >
        {#if list}
            <NoFundingRows unfunded={noFunding.unfunded} />
        {:else}
            <CardGrid role="list">
                <NoFundingCard {...noFunding} />
            </CardGrid>
        {/if}
    </GroupHead>
{/if}
