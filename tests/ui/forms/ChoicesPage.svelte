<script lang="ts">
    // Layer 4, test component. A field of several choices (ui/forms/choice/MultiSelect.svelte) with
    // the page's tooltip group around it, holding what is picked as a form does.

    import MultiSelect from '../../../src/lib/ui/forms/choice/MultiSelect.svelte';
    import TooltipGroup from '../../../src/lib/ui/menu/TooltipGroup.svelte';
    import { createTipIds, provideTipIds } from '../../../src/lib/ui/menu/tip-ids.ts';

    let { choices }: { choices: { id: string; label: string }[] } = $props();

    provideTipIds(createTipIds());

    let values = $state<string[]>([]);
</script>

<TooltipGroup>
    <MultiSelect
        {values}
        label="People"
        {choices}
        onchange={(next) => (values = next)}
        search="Search"
        remove="Remove"
        removeGlyph="close"
        none="No choices"
    />
</TooltipGroup>
