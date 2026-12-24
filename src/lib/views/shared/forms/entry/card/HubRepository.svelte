<script lang="ts">
    // Layer 3, shared view partial. The repository of a hub, a record of the hubs collection, as
    // its card and its page draw it (EntryCard.svelte), in the place its `repository:` record has.
    // On the card it is one labelled line: a lock after the label when the repository is private,
    // whose tip says so, and the address with the glyph of repositories, as a project card draws
    // its code line (card/project/CardAddresses.svelte). On the page the left column holds the
    // description, which is prose, and the right one the address with its visibility in words, the
    // homepage, the topics and the date it was created, each under its label where the record has
    // it. An address is a link only when views/shared/card/feed/posting.ts says it names a web
    // page. A hub whose record lists several repositories draws each in turn
    // (state/boards/collection/hub-card.ts `hubRepositories`).

    import Glyph from '$lib/ui/display/Glyph.svelte';
    import Tag from '$lib/ui/controls/Tag.svelte';
    import FieldMarkdown from '$lib/views/shared/card/text/FieldMarkdown.svelte';
    import RecordField from '$lib/views/shared/card/record/RecordField.svelte';
    import { posting } from '$lib/views/shared/card/feed/posting';
    import { hubRepositories } from '$lib/state/boards/collection/hub-card';
    import type { Entry } from '$lib/state/boards/collection';
    import { t } from '$lib/state/shared/words/text';

    type Props = {
        /** The hub's record. */
        entry: Entry;
        /** The column of the hub's own page this draws; the card's line when absent. */
        column?: 'left' | 'right';
    };

    let { entry, column }: Props = $props();

    const repositories = $derived(hubRepositories(entry.fields.repository));
</script>

{#snippet address(url: string, glyph: string)}
    {@const href = posting(url)}
    {#if href !== undefined}
        <!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- the address is data, an external web page, and no route id resolve() takes -->
        <a {href} target="_blank" rel="noreferrer">
            <Glyph name={glyph} />
            <span>{url}</span>
        </a>
    {:else}
        <span class="words">
            <Glyph name={glyph} />
            <span>{url}</span>
        </span>
    {/if}
{/snippet}

{#each repositories as one, at (`${at}:${one.url}`)}
    {@const closed = one.visibility === 'private'}
    {#if column === undefined}
        {#if one.url !== '' || closed}
            <div class="row">
                <span class="label">{t('collection.hub_repository')}</span>
                {#if closed}
                    <Tag
                        label=""
                        glyph={t('collection.hub_repository_private_glyph')}
                        glyphTip={one.visibility}
                    />
                {/if}
                {#if one.url !== ''}
                    <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                    {@render address(one.url, 'repositories')}
                {/if}
            </div>
        {/if}
    {:else if column === 'left'}
        {#if one.description !== ''}
            <RecordField label={t('collection.hub_repository_description')}>
                <div class="prose"><FieldMarkdown text={one.description} /></div>
            </RecordField>
        {/if}
    {:else}
        {#if one.url !== '' || one.visibility !== ''}
            <RecordField label={t('collection.hub_repository')}>
                <div class="row">
                    {#if one.url !== ''}
                        <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                        {@render address(one.url, 'repositories')}
                    {/if}
                    {#if one.visibility !== ''}
                        <Tag
                            label={one.visibility}
                            glyph={closed ? t('collection.hub_repository_private_glyph') : ''}
                            titled
                        />
                    {/if}
                </div>
            </RecordField>
        {/if}
        {#if one.homepage !== ''}
            <RecordField label={t('collection.hub_repository_homepage')}>
                <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                <div class="row">{@render address(one.homepage, 'link')}</div>
            </RecordField>
        {/if}
        {#if one.topics.length > 0}
            <RecordField label={t('collection.hub_repository_topics')}>
                <div class="row">
                    {#each one.topics as topic, index (`${index}:${topic}`)}
                        <Tag label={topic} titled />
                    {/each}
                </div>
            </RecordField>
        {/if}
        {#if one.date !== ''}
            <RecordField label={t('collection.hub_repository_date')}>
                <p class="prose">{one.date}</p>
            </RecordField>
        {/if}
    {/if}
{/each}

<style>
    /* The card's line and a page's row of tags, as the entry's other rows are (EntryFields.svelte
       `.row` and `.label`). */
    .row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        min-height: calc(var(--tree-row) * var(--text-scale, 1));
        min-width: 0;
        margin-top: 6px;
        overflow-wrap: anywhere;
    }

    .label {
        flex: 0 0 auto;
        font-size: var(--fs-xs);
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: var(--accent-txt, var(--accent));
    }

    a,
    .words {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        min-width: 0;
        font-size: var(--fs-md);
    }

    a {
        color: var(--accent-txt, var(--accent));
    }

    .prose {
        margin: 2px 0 0;
        font-size: var(--fs-md);
        overflow-wrap: anywhere;
    }
</style>
