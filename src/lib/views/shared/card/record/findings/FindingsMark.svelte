<script lang="ts">
    // Layer 3, shared view. The mark a record's card draws in its head's meta row when findings are
    // open about the record (state/system/findings/findings.svelte.ts `ofRecord`), drawn as the hub
    // chip beside it is (../RootChip.svelte, a ui/controls/Chip.svelte in its tooltip): the same
    // capsule, size and border, holding the warning glyph the status bar's findings item draws and
    // the count, in the error colour on the error colour's tint. Its hover is the card's ordinary
    // tooltip: "1 finding" or "3 findings", then each message with its place in brackets on a line
    // of its own (`finding.card_line`), cut with an ellipsis at the tooltip's width so no message
    // wraps (ui/menu/Tooltip.svelte `lines`). A muted finding is not counted, and a record with no
    // open finding draws nothing. The card hands the record it draws (RecordCard.svelte
    // `findingsOf`) and, for a hub's card, the hub's own findings by their files (`also`, each
    // counted once beside the findings about the record); a card about no record draws no mark.

    import Chip from '$lib/ui/controls/Chip.svelte';
    import Tooltip from '$lib/ui/menu/Tooltip.svelte';
    import { plural, t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';
    import type { FindingRecord, FindingRow } from '$lib/state/system/findings/findings.svelte';
    import { withRows } from './rows';

    const { findings } = useState();

    let { about, also = [] }: { about: FindingRecord; also?: FindingRow[] } = $props();

    /** A message on one line of the hover, its white space run together. */
    function line(message: string): string {
        return message.replace(/\s+/g, ' ').trim();
    }

    const rows = $derived(withRows(findings.ofRecord(about), also));
    const lines = $derived([
        plural('finding.card_count', rows.length, rows.length),
        ...rows.map((row) => t('finding.card_line', line(row.message), row.place))
    ]);
    const tip = $derived(lines.join('\n'));
</script>

{#if rows.length > 0}
    <span class="mark" data-findings={rows.length}>
        <Tooltip text={tip} {lines}>
            <Chip label={String(rows.length)} glyph="warn" tone="red" />
        </Tooltip>
    </span>
{/if}

<style>
    /* The chip's ground is the error colour's tint, given as the surface the chip paints, so the
       chip keeps its own shape, size and border and draws its words in its tone. */
    .mark {
        --chip: var(--c-red-bg);

        display: inline-flex;
        flex: 0 0 auto;
    }
</style>
