<script lang="ts">
    // Two controls with words, for tests/ui/menu/tooltip.client.test.ts: a button, and a row whose
    // whole line opens the words of the name in it.

    import Tooltip from '../../../src/lib/ui/menu/Tooltip.svelte';
    import TooltipGroup from '../../../src/lib/ui/menu/TooltipGroup.svelte';

    let row: HTMLElement | undefined = $state();
</script>

<TooltipGroup>
    <Tooltip text="words of the button"><button id="button">Button</button></Tooltip>
    <div id="row" tabindex="-1" bind:this={row}>
        <Tooltip text="words of the row" over={row} describes={row}>
            <span id="name">Name</span>
        </Tooltip>
    </div>
</TooltipGroup>
