<script lang="ts">
    // Layer 3, shared view partial, drawn by the Pillars view and, with `page`, by the line's page
    // (views/boards/entry/Entry.svelte). One registry line as the record card
    // (views/shared/card/record/RecordCard.svelte): the tag counting its projects, its portfolio
    // metrics, its registry prose, and the strip of its projects at the foot. Its projects are
    // every project that names it, dead ends included (state/boards/structure/lines.ts
    // `lineMembers`), which the tag, the total and the strip count, the dead ends a group of their
    // own as on the page's row; the in-flight count, the venue tiers and the dormant look read the
    // real ones among them. Its heading and the strip's Page open the line's page; the menu holds
    // Page, the Add run, Edit, Edit in File and Delete
    // (views/shared/forms/registry/registry-card.svelte.ts). On the page the heading is words, the
    // strip holds Edit, the goal, the funding and the blurb are the left of the two columns of a
    // record's page, each under its small label
    // (views/shared/card/record/page/RecordDetails.svelte), and the card draws no strip of
    // projects, which the row under the page's card counts. The metrics row is one Tooltip that
    // says what its counts count and then gives each venue tier's tag in whole words, one to a
    // line, since a tag longer than the card is cut; it is in the tab order so the keyboard
    // reaches the words as the pointer does. The tag counting the projects gives its whole words
    // as its native title.

    import Tag from '$lib/ui/controls/Tag.svelte';
    import Tooltip from '$lib/ui/menu/Tooltip.svelte';
    import Glyph from '$lib/ui/display/Glyph.svelte';
    import FieldMarkdown from '$lib/views/shared/card/text/FieldMarkdown.svelte';
    import RecordCard from '$lib/views/shared/card/record/RecordCard.svelte';
    import RecordField from '$lib/views/shared/card/record/RecordField.svelte';
    import { realProjects } from '$lib/state/sources/registries/venues';
    import {
        createRegistryCard,
        type RegistryCardProps
    } from '$lib/views/shared/forms/registry/registry-card.svelte';
    import { projectCount } from '$lib/views/shared/card/card';
    import { inlineMarkdown, useHtmlMemo } from '$lib/ui/html/html';
    import { createCardMath } from '$lib/views/shared/latex/card-math.svelte';
    import {
        inFlight,
        isDormant,
        tierStrip,
        type Pillar,
        type TierCount,
        type TierRow,
        type Venue
    } from '$lib/state/boards/structure/lines';
    import { paletteTone, toneOf, vocabOf } from '$lib/state/shared/words/tones';
    import { rootOf } from '$lib/state/shared/page/hubs';
    import { findingAbout } from '$lib/state/system/findings/owner';
    import { optionalText } from '$lib/data/shapes/shapes';
    import { t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';

    type Props = RegistryCardProps & {
        line: Pillar;
        venues: Venue[];
        tiers: TierRow[];
        muted?: boolean;
    };

    let {
        line,
        cursor,
        projects,
        venues,
        tiers,
        entry,
        schema,
        muted = false,
        file,
        fault,
        onsaid,
        page = false
    }: Props = $props();

    /** How this component's Markdown fields draw their formulas, once KaTeX is in. */
    const cardMath = createCardMath();
    const htmlMemo = useHtmlMemo();
    const client = useState();
    const {
        selectors: { configMap, registryKey }
    } = client;
    /** The line's real projects, which its in-flight and tier metrics and its dormant look read. */
    const real = $derived(realProjects(projects, configMap(), vocabOf));
    const flight = $derived(inFlight(real, configMap(), vocabOf));
    const strip = $derived(tierStrip(real, venues, tiers, configMap(), vocabOf));
    /** The metrics row's tip: what its counts count, then each venue tier's tag in whole words. */
    const countsTip = $derived([t('pillars.counts_tip'), ...strip.map(tierWords)].join('\n'));
    const funding = $derived(optionalText(entry?.fields.funding));
    const tone = $derived(
        line.color === undefined ? undefined : paletteTone(line.color, rootOf(line))
    );

    /** The key the line's hub gives the pillars registry, which its page and writes name. */
    const collection = $derived(registryKey('pillars', rootOf(line)));

    const card = createRegistryCard(client, () => ({
        file,
        entry,
        schema,
        fault,
        onsaid,
        collection,
        title: line.title,
        page
    }));

    /** The words of one venue tier's tag: its count and its label. */
    function tierWords(tier: TierCount): string {
        return `${String(tier.count)} ${tier.label}`;
    }
</script>

{#snippet meta()}
    <Tag label={projectCount(projects.length)} titled />
{/snippet}

{#snippet facts()}
    {#if !muted}
        <Tooltip text={countsTip} focusable>
            <div class="metrics">
                <strong>{flight.length} {t('pillars.in_flight')}</strong>
                <span class="total">{projects.length} {t('pillars.total')}</span>
                {#each strip as tier (tier.key)}
                    <Tag
                        label={tierWords(tier)}
                        tone={tier.color === undefined ? undefined : toneOf(tier.color)}
                    />
                {/each}
            </div>
        </Tooltip>
    {/if}
{/snippet}

{#snippet goal(words: string)}
    <div class="goal">
        <FieldMarkdown text={words} />
    </div>
{/snippet}

{#snippet fundingLine(words: string)}
    <p class="funding">
        <Glyph name="funding" />
        <!-- eslint-disable-next-line svelte/no-at-html-tags -- inline Markdown sanitises what it renders -->
        {@html inlineMarkdown(words, cardMath(words), htmlMemo)}
    </p>
{/snippet}

{#snippet blurb(words: string)}
    <div class="blurb">
        <FieldMarkdown text={words} />
    </div>
{/snippet}

{#snippet text()}
    {#if line.goal}
        <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
        {@render goal(line.goal)}
    {/if}
    {#if funding}
        <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
        {@render fundingLine(funding)}
    {/if}
    {#if line.blurb}
        <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
        {@render blurb(line.blurb)}
    {/if}
{/snippet}

{#snippet left()}
    {#if line.goal}
        <RecordField label={t('pillars.field_goal')}>
            <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
            {@render goal(line.goal)}
        </RecordField>
    {/if}
    {#if funding}
        <RecordField label={t('pillars.field_funding')}>
            <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
            {@render fundingLine(funding)}
        </RecordField>
    {/if}
    {#if line.blurb}
        <RecordField label={t('pillars.field_blurb')}>
            <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
            {@render blurb(line.blurb)}
        </RecordField>
    {/if}
{/snippet}

<div
    class="slot"
    class:dormant={isDormant(real, configMap(), vocabOf)}
    class:muted
    data-pillar={line.id}
>
    <RecordCard
        {...card.face}
        id={line.id}
        {cursor}
        title={line.title}
        titleHtml={inlineMarkdown(line.title, cardMath(line.title), htmlMemo)}
        {tone}
        record={line}
        findingsOf={findingAbout(collection, line)}
        actions={card.actions}
        {onsaid}
        {meta}
        {facts}
        {text}
        {left}
        {projects}
        archival
    />
</div>

<style>
    /* The slot fills its grid cell and the record card fills the slot, so the cards of one row are
       one height and no empty cell is left under a short one. */
    .slot {
        display: flex;
        flex-direction: column;
        min-width: 0;
    }

    /* An off-pillar line and a dormant line, one with no member at a stage on the map, are faded;
       while the pointer is over one or the keyboard focus is inside it the fade lifts, so the line
       being read is read at full strength. */
    .dormant,
    .muted {
        opacity: 0.62;
        transition: opacity 120ms ease;
    }

    .dormant:hover,
    .dormant:focus-within,
    .muted:hover,
    .muted:focus-within {
        opacity: 1;
    }

    @media (prefers-reduced-motion: reduce) {
        .dormant,
        .muted {
            transition: none;
        }
    }

    .metrics {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        min-height: calc(var(--tree-row) * var(--text-scale, 1));
    }

    .total,
    .funding,
    .blurb {
        color: var(--muted-txt, var(--muted));
    }

    .total {
        font-size: var(--fs-sm);
    }

    .goal,
    .funding,
    .blurb {
        margin: 8px 0 0;
    }
</style>
