<script lang="ts">
    // Layer 3, shared view partial, drawn by the Pillars view and at the top of the set's page
    // (views/boards/listing/Listing.svelte). Non-real work as the record card
    // (views/shared/card/record/RecordCard.svelte), grouped by the words of `stages` that carry a
    // `dead` number, in the order of those numbers. The groups are the project strip at its foot
    // (views/shared/links/CrossLinks.svelte), each headed by its stage's label and glyph with its
    // count and opening to its project links in the snapshot's order, one stage open at a time,
    // each project and each folded group marked as every strip marks them, under the project's own
    // hub's words. Its title opens the set's page (`ontitle`), and on that page, which lists the
    // projects, the card is drawn with no strip. The card has no action, so no menu of its own.

    import Tag from '$lib/ui/controls/Tag.svelte';
    import Glyph from '$lib/ui/display/Glyph.svelte';
    import RecordCard from '$lib/views/shared/card/record/RecordCard.svelte';
    import { wordGlyph } from '$lib/views/shared/card/card';
    import { archivedCount, type ArchiveGroup } from '$lib/state/boards/structure/lines';
    import { stageGroup, stripNames } from '$lib/state/boards/structure/cross-links';
    import { chipGlyphName, chipLabel, vocabOf } from '$lib/state/shared/words/tones';
    import { inlineMarkdown, useHtmlMemo } from '$lib/ui/html/html';
    import { t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';

    const {
        entities: { portfolio, reads },
        selectors: { configMap }
    } = useState();

    type Props = {
        id: string;
        cursor: boolean;
        groups: ArchiveGroup[];
        /** Open the set's page; none draws the title as words. */
        ontitle?: () => void;
        /** Whether the foot draws the project strip. */
        listed?: boolean;
    };
    let { id, cursor, groups, ontitle, listed = true }: Props = $props();
    const count = $derived(archivedCount(groups));
    const htmlMemo = useHtmlMemo();

    /**
     * One strip group per stage, headed by the stage's label and glyph, each project marked under
     * its own hub's words.
     */
    const strip = $derived.by(() => {
        const names = stripNames(portfolio(), reads);
        return groups.map((group) =>
            stageGroup(
                {
                    word: group.stage,
                    label: chipLabel(group.stage),
                    glyph: wordGlyph(chipGlyphName(group.stage))
                },
                group.projects,
                configMap(),
                names,
                vocabOf
            )
        );
    });
</script>

{#snippet meta()}
    <Glyph name="archived" />
    <Tag label={t('pillars.not_active', count)} titled />
{/snippet}

{#snippet text()}
    <!-- eslint-disable-next-line svelte/no-at-html-tags -- inline Markdown sanitises what it renders -->
    <p>{@html inlineMarkdown(t('pillars.archival_blurb'), null, htmlMemo)}</p>
{/snippet}

<div class="muted" data-pillar-archival>
    <RecordCard
        {id}
        {cursor}
        title={t('pillars.archival')}
        {ontitle}
        {meta}
        {text}
        groups={listed ? strip : []}
        oneOpen
    />
</div>

<style>
    /* The archival card is faded as archival; while the pointer is over it or the keyboard focus
       is inside it the fade lifts, so it is read at full strength. */
    .muted {
        display: flex;
        flex-direction: column;
        min-width: 0;
        opacity: 0.62;
        transition: opacity 120ms ease;
    }

    .muted:hover,
    .muted:focus-within {
        opacity: 1;
    }

    @media (prefers-reduced-motion: reduce) {
        .muted {
            transition: none;
        }
    }

    p {
        margin: 0;
        color: var(--muted-txt, var(--muted));
    }
</style>
