<script lang="ts">
    // Layer 3, view partial of jobs/Jobs.svelte and jobs/Finished.svelte. A job's Log button: the
    // text button with the log glyph and its word, which reads the job's log into the cluster's
    // Log section, disabled with the reason as its hover words while the queue on screen is not
    // the last poll's.

    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import { t } from '$lib/state/shared/words/text';

    let {
        live,
        tabindex,
        onclick
    }: {
        /** Whether the queue on screen is this poll's, so the button asks the cluster. */
        live: boolean;
        /** The button's place in the focus order, the row's. */
        tabindex?: number;
        onclick: () => void;
    } = $props();
</script>

<ToolButton
    label={t('hpc.log')}
    glyph="job_log"
    disabled={!live}
    {tabindex}
    title={live ? undefined : t('hpc.controls_offline')}
    {onclick}
/>
