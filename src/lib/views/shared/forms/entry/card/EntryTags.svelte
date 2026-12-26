<script lang="ts">
    // Layer 3, view partial of EntryFields.svelte. The words of one list field of an entry on one
    // wrapping row of tags, alike on its card and on its page. The words of a free `tags` field
    // (state/boards/collection's `Drawn.pressed`) are the tags a project card's TAGS line draws, so
    // each is a press that opens the board of the projects that have the tag (card.ts `tagOpener`),
    // in the box every plain press of a card sits in (PressBox.svelte), its tip the whole tag and
    // what the press opens. The words of every other list field open nothing, and give the whole
    // word as their native title.

    import Tag from '$lib/ui/controls/Tag.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import PressBox from '../../../card/project/PressBox.svelte';
    import { tagOpener } from '../../../card/card';
    import type { Drawn } from '$lib/state/boards/collection';
    import { t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';

    const client = useState();

    let { drawn }: { drawn: Pick<Drawn, 'values' | 'pressed'> } = $props();

    /** What a press on one word does, and null for a word that is no press. */
    function press(words: string): (() => void) | null {
        return drawn.pressed === true ? tagOpener(client, words) : null;
    }
</script>

<div class="row">
    {#each drawn.values as one, at (`${at}:${one}`)}
        {@const onpress = press(one)}
        {#if onpress === null}
            <Tag label={one} titled />
        {:else}
            <PressBox>
                <ToolButton
                    plain
                    label={one}
                    title={t('project.card.tag_tip', one, t('project.card.open_projects_of_tag'))}
                    onclick={onpress}
                >
                    <Tag label={one} />
                </ToolButton>
            </PressBox>
        {/if}
    {/each}
</div>

<style>
    /* One row of the tree's height, as every line of labels and tags of an entry is
       (EntryFields.svelte); one that wraps grows by whole lines. */
    .row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        min-height: calc(var(--tree-row) * var(--text-scale, 1));
        margin-top: 6px;
    }
</style>
