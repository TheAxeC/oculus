<script lang="ts">
    // Layer 3, shared view. The section "Findings" of a page, under its card, drawn as the page's
    // own fields are (RecordField.svelte, page/RecordDetails.svelte): its label in the field
    // labels' small accent capitals with the warning glyph the status bar's findings item draws in
    // front, then one line per finding in the field values' size and ink colour (FindingLine.svelte
    // beside it, with no glyph of its own, since the label carries it), each cut at its end and
    // whole on hover, its place a link that opens the file at the finding's line, its mute control
    // drawn while the line is under the pointer or holds the focus. A red left edge marks the
    // section, with no other border and no ground, so it reads as part of the page. A record's page
    // hands the open findings about its record (page/RecordPage.svelte), the Career pane the
    // findings of the website's data; with none the section is not drawn.

    import Glyph from '$lib/ui/display/Glyph.svelte';
    import Surface from '$lib/ui/frame/Surface.svelte';
    import FindingLine from './FindingLine.svelte';
    import { t } from '$lib/state/shared/words/text';
    import type { FindingRow } from '$lib/state/system/findings/findings.svelte';

    let { rows }: { rows: FindingRow[] } = $props();
</script>

{#if rows.length > 0}
    <Surface>
        <section class="findings" data-page-findings>
            <p class="heading"><Glyph name="warn" />{t('finding.page_heading')}</p>
            <ul>
                {#each rows as row (row.id)}
                    <li><FindingLine {row} glyph={false} reveal /></li>
                {/each}
            </ul>
        </section>
    </Surface>
{/if}

<style>
    .findings {
        display: flex;
        flex-direction: column;
        gap: 2px;
        padding: 2px 10px;
        border-left: 3px solid var(--c-red);
    }

    /* The field labels' rule (RecordField.svelte), the glyph at the words' size. */
    .heading {
        --glyph-size: calc(12px * var(--text-scale, 1));

        display: flex;
        align-items: center;
        gap: 4px;
        margin: 0;
        font-size: var(--fs-xs);
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: var(--accent-txt, var(--accent));
    }

    /* The lines in the field values' size (project/CardDetails.svelte `.value`). */
    ul {
        display: flex;
        flex-direction: column;
        gap: 2px;
        margin: 0;
        padding: 0;
        list-style: none;
        font-size: var(--fs-md);
    }
</style>
