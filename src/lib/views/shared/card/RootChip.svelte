<script lang="ts">
    // Layer 3, shared view partial. The mark on a card, a row or a page that names a hub or a
    // served root: a chip with the key of the hub a record is of, or the name of the workspace
    // folder a file is served under. A record carries its hub's key in `root`, and a record's chip
    // is drawn when its root is another than the one in view, the workspace's primary, so in a
    // workspace with no primary every record shows its hub (state/shared/page/hubs.ts,
    // `otherRoot`). An account row of a `local.yml` passes its hub as `hub`, which is drawn
    // whichever hub it is. The tooltip says the record is from that hub; a caller whose chip names
    // something else, such as a file under a folder that is no hub, gives its own words as `tip`.
    // In a line that gives way the chip keeps its words while the title beside it is cut, up to
    // half the line, so a narrow pane never cuts the root's name first.

    import Chip from '$lib/ui/controls/Chip.svelte';
    import Tooltip from '$lib/ui/menu/Tooltip.svelte';
    import { otherRoot } from '$lib/state/shared/page/hubs';
    import { t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';

    type Props = {
        /** The record the mark is for, drawn when its root is not the one in view. */
        record?: { root?: string };
        /** A hub named for itself, drawn whichever hub it is. */
        hub?: string;
        /** The tooltip's words for the root's name, the hub a record is from when not given. */
        tip?: (root: string) => string;
    };

    let { record, hub, tip = (root) => t('hubs.root_tip', root) }: Props = $props();

    const {
        fs: { primary }
    } = useState();

    const root = $derived(hub ?? otherRoot(record ?? {}, primary()));
</script>

{#if root !== ''}
    <span class="root-chip">
        <Tooltip text={tip(root)}>
            <Chip label={root} />
        </Tooltip>
    </span>
{/if}

<style>
    .root-chip {
        display: inline-flex;
        flex: 0 0 auto;
        min-width: 0;
        max-width: 50%;
    }
</style>
