<script lang="ts">
    // Layer 3, Recover view partial. The last lines of the dataset's log on the target, each with
    // its time: on this Mac `~/.oculus/recover/<hub>/<key>.log`, on the cluster `recover.log` in
    // the dataset's folder. The log is the record of every request, command and result; nothing is
    // written back to the registry. Its heading is the sub-heading every view draws
    // (ui/controls/heads/SubHead.svelte), whose 8px inset the box's lines take too, so the heading
    // stands flush with the lines it heads.
    import Empty from '$lib/ui/frame/Empty.svelte';
    import SubHead from '$lib/ui/controls/heads/SubHead.svelte';
    import { t } from '$lib/state/shared/words/text';

    let { lines }: { lines: string[] } = $props();
</script>

<section class="log" aria-label={t('recover.log')}>
    <SubHead label={t('recover.log')} />
    {#if lines.length === 0}
        <Empty message={t('recover.log_empty')} />
    {:else}
        <pre>{lines.join('\n')}</pre>
    {/if}
</section>

<style>
    .log {
        border: 1px solid var(--line);
        border-radius: var(--radius);
        padding: 6px 0;
        min-width: 0;
    }

    pre {
        margin: 0;
        padding: 0 8px;
        max-height: 240px;
        overflow: auto;
        font-family: var(--font-mono);
        font-size: var(--fs-sm);
        white-space: pre-wrap;
        overflow-wrap: anywhere;
    }
</style>
