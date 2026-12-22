<script lang="ts">
    // Layer 3, Recover view partial. Every line of the dataset's log on the target, each with its
    // time, drawn where it is in view (ui/frame/list/LineRows.svelte): on this Mac
    // `~/.oculus/recover/<hub>/<key>.log`, on the cluster `recover.log` in the dataset's folder.
    // The log is the record of every request, command and result; nothing is written back to the
    // registry. Its heading is the sub-heading every view draws (ui/controls/heads/SubHead.svelte),
    // whose 8px inset the box's lines take too, so the heading stands flush with the lines it
    // heads.
    import Empty from '$lib/ui/frame/Empty.svelte';
    import SubHead from '$lib/ui/controls/heads/SubHead.svelte';
    import LineRows from '$lib/ui/frame/list/LineRows.svelte';
    import { t } from '$lib/state/shared/words/text';

    let { lines }: { lines: string[] } = $props();
</script>

<section class="log" aria-label={t('recover.log')}>
    <SubHead label={t('recover.log')} />
    {#if lines.length === 0}
        <Empty message={t('recover.log_empty')} />
    {:else}
        <LineRows {lines} label={t('recover.log')} />
    {/if}
</section>

<style>
    .log {
        border: 1px solid var(--line);
        border-radius: var(--radius);
        padding: 6px 0;
        min-width: 0;
    }
</style>
