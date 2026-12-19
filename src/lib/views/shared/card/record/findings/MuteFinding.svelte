<script lang="ts">
    // Layer 3, shared view. The mute control of one finding's row, wherever the row is drawn: a
    // press writes the finding's signature into `audit_ignore:` of the open workspace file's
    // `settings:`, or takes it out for a muted finding (state/system/findings/findings.svelte.ts
    // `mute`). The watcher pushes the file back within a second, and the finding leaves every count
    // and every place but the muted group of Focus's findings section, or comes back to them. A
    // muted finding is true all the same; muting only says the reader has chosen to leave it.
    // While the write is in flight the control takes no second press, and a refused write says
    // why beside the control.

    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import { t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';
    import type { FindingRow } from '$lib/state/system/findings/findings.svelte';

    const { findings } = useState();

    let { row }: { row: Pick<FindingRow, 'signature' | 'muted'> } = $props();

    /** True while the write is in flight, so a second press sends no second write. */
    let busy = $state(false);
    /** The sentence of the last refusal, the empty text after a write the server took. */
    let failed = $state('');

    async function press(): Promise<void> {
        if (busy) return;
        busy = true;
        failed = await findings.mute(row.signature, !row.muted);
        busy = false;
    }
</script>

<span class="mute">
    <ToolButton
        compact
        label={row.muted ? t('audit.unmute') : t('audit.mute')}
        glyph={row.muted ? t('audit.unmute_glyph') : t('audit.mute_glyph')}
        title={row.muted ? t('audit.unmute_tip') : t('audit.mute_tip')}
        disabled={busy}
        onclick={() => void press()}
    />
    {#if failed !== ''}
        <span class="failed" role="alert">{failed}</span>
    {/if}
</span>

<style>
    .mute {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        min-width: 0;
    }

    .failed {
        font-size: var(--fs-xs);
        color: var(--c-red-txt);
    }
</style>
