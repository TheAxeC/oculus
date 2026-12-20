<script lang="ts">
    // Layer 3, view partial. The box of one cluster's Log section in Live HPC, in every width: the
    // selected job's log under its name and the controls that read its tail again or close it,
    // with its loading, output, empty and failure states. The tail carries the refresh glyph, which
    // turns while the log is read (`status` is `loading`), from the press until the read answers; a
    // read in flight when the cluster stops answering turns until its answer, the control disabled.
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import { t } from '$lib/state/shared/words/text';
    let {
        id,
        status,
        output,
        live,
        onrefresh,
        onclose
    }: {
        id: string;
        status: string;
        output: string;
        /**
         * Whether the cluster is answering; the tail runs an ssh command, so it waits until it is.
         */
        live: boolean;
        onrefresh: () => void;
        onclose: () => void;
    } = $props();
    const body = $derived(
        status === 'loading'
            ? t('hpc.loading')
            : status === 'error' || status === 'timeout'
              ? t('hpc.fetch_failed')
              : output || t('hpc.no_output')
    );
</script>

<li class="box" role="none">
    <header>
        <b>{t('hpc.log_job', id)}</b>
        <span>
            <ToolButton
                label={t('hpc.tail')}
                glyph="refresh"
                turning={status === 'loading'}
                disabled={!live}
                title={live ? undefined : t('hpc.controls_offline')}
                onclick={onrefresh}
            />
            <ToolButton label={t('hpc.close')} onclick={onclose} />
        </span>
    </header>
    <pre>{body}</pre>
</li>

<style>
    /* The box stands at the indent of the section's rows. */
    .box {
        border: 1px solid var(--line);
        margin: 4px 8px 6px var(--hpc-rows);
    }
    header {
        display: flex;
        justify-content: space-between;
        padding: 6px;
        font-size: var(--fs-sm);
    }
    header span {
        display: flex;
        gap: 4px;
    }
    pre {
        max-height: 24em;
        overflow: auto;
        margin: 0;
        padding: 8px;
        background: var(--bg);
        color: var(--ink-txt, var(--ink));
        font-family: var(--font-mono);
        font-size: var(--fs-sm);
    }
</style>
