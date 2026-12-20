<script lang="ts">
    // Layer 3, view partial. The box on the Finished heading of each cluster of Live HPC: "last [n]
    // days", the accounting window `slurm.days` the poll asks the scheduler for finished jobs over,
    // the one setting every cluster's box shows, as its hover words say. The box shows the value in
    // force; Enter writes the typed value as the Settings row of `slurm.days` writes it, checked by
    // that option's own entry (state/system/machine/hpc/one-option.ts), into the open workspace
    // file's `settings:` (the write `writeConfigKey` makes), and the poll asks again for the new
    // window. A value the option refuses writes nothing, and its reason, or the write's refusal,
    // worded as the Settings view words it (views/shared/writes/said.ts), is handed to the cluster
    // (`onsaid`), which says it under the heading; leaving the box puts the value in force back. A
    // press in the box stays in it, so it does not fold the heading it stands on. The box is the
    // tree row's own (ui/tree/row/RowField.svelte), so it stands inside the heading's band.

    import RowField from '$lib/ui/tree/row/RowField.svelte';
    import { t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';
    import { numberInForce, typedNumber } from '$lib/state/system/machine/hpc/one-option';
    import { answered } from '$lib/state/system/config/scopes/write';
    import { said as worded } from '$lib/views/shared/writes/said';

    /** The defaults file and the key of the window. */
    const FILE = 'behavior.yml';
    const KEY = 'slurm.days';

    let { onsaid }: { onsaid: (words: string) => void } = $props();

    const {
        selectors: { configMap },
        writes: { writeConfigKey }
    } = useState();

    /** The window in force, the empty text before the config is read. */
    const inForce = $derived(String(numberInForce(configMap(), FILE, KEY) ?? ''));
    /** The text typed and not yet written, null while the box shows the value in force. */
    let typed: string | null = $state(null);

    /** Write the typed window, or say why it is not one. */
    async function write(text: string): Promise<void> {
        const made = typedNumber(configMap(), FILE, KEY, text);
        if (!made.write) {
            const said = 'said' in made ? made.said : undefined;
            onsaid(said === undefined ? '' : worded(said));
            return;
        }
        const answer = await writeConfigKey(FILE, KEY, made.value);
        const refused = answered(answer, FILE);
        onsaid(refused === null ? '' : worded(refused));
        if (refused === null) typed = null;
    }

    /** A press or a key in the box stays in it, so the heading under it does not fold. */
    function kept(event: Event): void {
        event.stopPropagation();
    }
</script>

<span class="days" title={t('hpc.days_title')} role="presentation" onclick={kept} onkeydown={kept}>
    <span>{t('hpc.days_before')}</span>
    <span class="box">
        <RowField
            value={typed ?? inForce}
            label={t('hpc.days_label')}
            inputmode="decimal"
            oninput={(value: string) => (typed = value)}
            onenter={(value: string) => void write(value)}
            onblur={() => (typed = null)}
        />
    </span>
    <span>{t('hpc.days_after')}</span>
</span>

<style>
    /* The words and the box on the heading's line, inside its band, in the interface face and the
       tree's size and weight rather than the count slot's figures or the heading's capitals. */
    .days {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        height: 100%;
        font-family: var(--font-ui);
        font-size: calc(var(--tree-font) * var(--text-scale, 1));
        text-transform: none;
        font-weight: normal;
    }

    /* The box is as wide as four digits. */
    .box {
        width: calc(5ch + 8px);
    }
</style>
