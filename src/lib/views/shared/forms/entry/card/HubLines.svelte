<script lang="ts">
    // Layer 3, shared view partial. What the card of a hub, a record of the hubs collection, draws
    // under its fields (EntryCard.svelte), each as a labelled line: Key, the hub's key ("main");
    // Folder, the workspace folder's name and the path inside it ("research-hub / hubs/main", the
    // name alone for a hub at the top of its workspace folder); Records, the records it holds in
    // each of its collections in the list's order, a tag per collection ("projects 41", "venues
    // 63"), a collection with none left out (state/boards/collection/hub-card.ts `hubCounts`). A
    // collection's tag is a press that opens its view on the hub's entries alone (`hubCountState`),
    // as a field's record tags open their record (EntryFields.svelte); the projects' tag is drawn
    // without a press, since the card's strip opens the projects by stage. On the card the lines are
    // drawn as the card's fields are (EntryFields.svelte): the label in small accent capitals and
    // the value beside it. On the hub's own page (`page`) each is a field of the page
    // (card/record/RecordField.svelte), the label over the value. The hub's findings are drawn by
    // the record's findings mark on its card and section on its page (hub-read.ts).

    import RecordField from '$lib/views/shared/card/record/RecordField.svelte';
    import PressBox from '$lib/views/shared/card/project/PressBox.svelte';
    import Tag from '$lib/ui/controls/Tag.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import { hubCountState, hubCounts, type HubCount } from '$lib/state/boards/collection/hub-card';
    import type { Entry } from '$lib/state/boards/collection';
    import { hubList, rootOf } from '$lib/state/shared/page/hubs';
    import { t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';
    import { hubRead } from './hub-read';

    const client = useState();
    const {
        entities: { portfolio },
        layout: { openView },
        fs: { primary, hubs: hubPlaces }
    } = client;

    type Props = {
        /** The hub's record. */
        entry: Entry;
        /** Drawn on the hub's own page, which lists the findings. */
        page?: boolean;
    };

    let { entry, page = false }: Props = $props();

    /** The hub's key, the key of its own record. */
    const key = $derived(rootOf(entry));
    const read = $derived(hubRead(client, key));

    const counts = $derived(
        hubCounts(
            key,
            read.listed,
            Object.values(portfolio()?.entities.collections ?? {}),
            Object.values(portfolio()?.entities.projects ?? {})
        )
    );

    /** The labelled lines: the key, and the folder when the workspace serves the hub. */
    const lines = $derived.by(() => {
        const at = read.at;
        const folder =
            at === null ? [] : [{ label: t('collection.hub_folder'), value: folderOf(at) }];
        return [{ label: t('collection.hub_key'), value: key }, ...folder];
    });

    /** The hubs of a collection view's Hub group, none while the workspace has one hub. */
    const hubs = $derived(hubList(hubPlaces(), primary()));

    /** Open the collection of a count on the hub's entries alone. */
    function openCount(one: HubCount): void {
        openView(one.key, { ...hubCountState(key, hubs), search: '' }, undefined, { keep: true });
    }

    /** The folder's words: the workspace folder's name, and the path inside it if there is one. */
    function folderOf(at: { root: string; path: string }): string {
        return at.path === '' ? at.root : t('collection.hub_folder_path', at.root, at.path);
    }
</script>

<!-- The records the hub holds: a tag per collection, a press on each but the projects'. -->
{#snippet held(shown: HubCount[])}
    <div class="tags">
        {#each shown as one (one.key)}
            {@const words = t('collection.hub_count', one.key, one.count)}
            {#if one.opens}
                <PressBox>
                    <ToolButton
                        plain
                        label={words}
                        title={t('collection.hub_count_tip', words, key)}
                        onclick={() => openCount(one)}
                    >
                        <Tag label={words} />
                    </ToolButton>
                </PressBox>
            {:else}
                <Tag label={words} titled />
            {/if}
        {/each}
    </div>
{/snippet}

{#if page}
    {#each lines as one (one.label)}
        <RecordField label={one.label}>
            <p class="prose">{one.value}</p>
        </RecordField>
    {/each}
    {#if counts.length > 0}
        <RecordField label={t('collection.hub_counts')}>
            <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
            {@render held(counts)}
        </RecordField>
    {/if}
{:else}
    {#each lines as one (one.label)}
        <div class="field">
            <span class="label">{one.label}</span>
            <span class="value">{one.value}</span>
        </div>
    {/each}
    {#if counts.length > 0}
        <div class="field">
            <span class="label">{t('collection.hub_counts')}</span>
            <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
            {@render held(counts)}
        </div>
    {/if}
{/if}

<style>
    /* A line of the card, as the card's fields are drawn (EntryFields.svelte `.field`). */
    .field {
        display: flex;
        align-items: baseline;
        gap: 6px;
        min-height: calc(var(--tree-row) * var(--text-scale, 1));
        margin-top: 6px;
    }

    .label {
        flex: 0 0 auto;
        font-size: var(--fs-xs);
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: var(--accent-txt, var(--accent));
    }

    .value {
        font-size: var(--fs-md);
        overflow-wrap: anywhere;
    }

    /* The records' tags, wrapped, as the tags of a field's records are (NamedBy.svelte). */
    .tags {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        min-width: 0;
    }

    /* A field's words on the page, as the page's fields draw their prose (EntryFields.svelte). */
    .prose {
        margin: 2px 0 0;
        font-size: var(--fs-md);
        overflow-wrap: anywhere;
    }
</style>
