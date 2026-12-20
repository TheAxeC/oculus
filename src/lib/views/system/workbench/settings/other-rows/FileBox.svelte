<script lang="ts">
    // Layer 3, view partial. One file of the Settings list as one box (settings/List.svelte): a
    // file a subject heading draws from, and a row of the Catalogs, Schemas and Texts groups. The
    // box is drawn on a card's surface (ui/frame/card/Card.svelte: the card colour, the line colour
    // round it, the card's corners and shadow) and stands at the settings' left edge, where an
    // item's title starts, so the boxes and the settings under them form one column. Its one line
    // holds the place of the fold control of the description, drawn with the control where the
    // file has one and kept empty where it has none, so every box's title starts at the same
    // place; then the file's subject, the file's path after it in the code font and the muted
    // colour where the subject is not the path itself, the machine's tag where it is the machine's
    // file, and the file's buttons in words at the line's right end (`controls`: Show Defaults,
    // Show File, Open File).
    //
    // The description is folded under that line: it starts folded, and what the reader folds or
    // unfolds is kept in the tab's instance state under the file's name
    // (state/system/config/view/fold.ts, part `about`), so the box is as it was left after a tab
    // switch or a reload. A search with a word in the description opens it while the query stands.
    // The open findings of the file's line or row stand under the description and never fold, each
    // the line every finding of a place is drawn by
    // (views/shared/card/record/findings/FindingLine.svelte), in the description's size, with its
    // mute control drawn at all times.

    import type { Snippet } from 'svelte';
    import FoldControl from '$lib/ui/controls/heads/FoldControl.svelte';
    import Tag from '$lib/ui/controls/Tag.svelte';
    import CodeText from '$lib/ui/display/text/CodeText.svelte';
    import FindingLine from '$lib/views/shared/card/record/findings/FindingLine.svelte';
    import type { FindingRow } from '$lib/state/system/findings/findings.svelte';
    import { t } from '$lib/state/shared/words/text';
    import { settingsQuery } from '$lib/state/system/config/typed';
    import { foundInside, isFolded, withFold } from '$lib/state/system/config/view/fold';
    import { useState } from '$lib/state/client/use';

    const {
        ui: { instanceState, setInstanceState }
    } = useState();

    type Props = {
        /** The Settings tab's instance id, whose state keeps the fold. */
        id: string;
        /** The file's name, which the fold is kept under and `data-file` carries. */
        file: string;
        /** The file's subject; the path is drawn after it unless the subject is the path itself. */
        title: string;
        /** The file's path as the box shows it. */
        path: string;
        /** Whether the file is the machine's own, which the box tags. */
        local?: boolean;
        /** What the file holds, or the empty string for a file with no description. */
        description: string;
        /** The open findings of the file's line or row, drawn under the description. */
        findings?: FindingRow[];
        /** The file's buttons, after its title. */
        controls: Snippet;
    };

    let {
        id,
        file,
        title,
        path,
        local = false,
        description,
        findings = [],
        controls
    }: Props = $props();

    /** Whether the standing search has a word in the description. */
    const searched = $derived(foundInside(settingsQuery(instanceState(id)), [description]));

    const folded = $derived(isFolded(instanceState(id), file, 'about', 0, searched));

    function toggle(): void {
        setInstanceState(id, withFold(instanceState(id), file, 'about', !folded));
    }
</script>

<div class="box" data-file={file} data-folded={folded ? '' : undefined}>
    <div class="head">
        <span class="fold">
            {#if description !== ''}
                <FoldControl name={title} open={!folded} ontoggle={toggle} chevron />
            {/if}
        </span>
        <span class="title">{title}</span>
        {#if path !== title}
            <span class="path">{path}</span>
        {/if}
        {#if local}
            <Tag label={t('settings.local_tag')} />
        {/if}
        <span class="controls">{@render controls()}</span>
    </div>
    {#if description !== '' && !folded}
        <p class="about"><CodeText text={description} /></p>
    {/if}
    {#each findings as finding (finding.id)}
        <p class="found"><FindingLine row={finding} quiet /></p>
    {/each}
</div>

<style>
    /* The box on a card's surface, at the settings' left edge (the padding of an item,
       settings/Item.svelte). */
    .box {
        display: flex;
        flex-direction: column;
        gap: 2px;
        margin: 0 14px 6px;
        padding: 4px 8px;
        background: var(--card);
        border: 1px solid var(--line);
        border-radius: var(--input-radius);
        box-shadow: var(--shadow);
    }

    .head {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        min-height: 26px;
    }

    /* The fold control's place, the width of the bare control (ui/controls/tool-button), drawn
       empty for a file with nothing to fold. */
    .fold {
        display: inline-flex;
        flex: none;
        width: var(--bare-box, var(--tab-action));
    }

    .title {
        flex: none;
        font-size: var(--fs-md);
        font-weight: 600;
    }

    .path {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        color: var(--muted-txt, var(--muted));
        font-family: var(--font-mono);
        font-size: var(--fs-sm);
    }

    /* The buttons stand at the line's right end. */
    .controls {
        display: inline-flex;
        flex: none;
        gap: 4px;
        margin-left: auto;
    }

    .about {
        margin: 0 0 4px;
        padding-left: calc(var(--bare-box, var(--tab-action)) + 8px);
        color: var(--muted-txt, var(--muted));
        font-size: var(--fs-sm);
    }

    /* A finding of the file, in the description's size, under the title. */
    .found {
        margin: 0 0 4px;
        padding-left: calc(var(--bare-box, var(--tab-action)) + 8px);
        font-size: var(--fs-sm);
    }
</style>
