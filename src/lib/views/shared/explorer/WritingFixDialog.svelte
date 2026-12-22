<script lang="ts">
    // Layer 3, shared view partial, drawn by the explorer tree's views. The folder Fix All of the
    // writing rules (tree/control/fixing.svelte.ts holds its state): every file the server's plan
    // would change, drawn where it is in view in the list's own scroll box
    // (ui/frame/list/VirtualRows.svelte), each with a box and the number of fixes it makes, the
    // total of what is ticked, and the button that writes them, "Fix N Files". A file the page
    // holds with unsaved text, and a file the plan or the write refused, is listed with its box
    // locked and the sentence that says why. While the plan is read the dialog says so, and a
    // folder the plan refused shows the sentence of the refusal. Escape and a press on the ground
    // cancel.

    import type { Attachment } from 'svelte/attachments';
    import Modal from '$lib/ui/frame/Modal.svelte';
    import Checkbox from '$lib/ui/forms/Checkbox.svelte';
    import VirtualRows from '$lib/ui/frame/list/VirtualRows.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import { plural, t } from '$lib/state/shared/words/text';
    import { tickedRows, type FixView } from './tree/control/fixing.svelte';

    type Props = {
        view: FixView;
        ontick: (path: string, on: boolean) => void;
        onconfirm: () => void;
        oncancel: () => void;
    };

    let { view, ontick, onconfirm, oncancel }: Props = $props();

    const title = $derived(t('files.writing_fix_title', view.label));
    const ticked = $derived(tickedRows(view));
    const fixes = $derived(ticked.reduce((sum, one) => sum + one.file.count, 0));
    const button = $derived(
        plural('files.writing_fix_button', ticked.length, String(ticked.length))
    );
</script>

<Modal onclose={oncancel}>
    {#snippet children(props)}
        <div {...props} class="box" aria-label={title}>
            <p class="title">{title}</p>
            {#if view.phase === 'planning'}
                <p class="detail">{t('files.writing_fix_planning')}</p>
            {:else if view.phase === 'refused'}
                <p class="detail">{view.reason}</p>
            {:else if view.rows.length === 0}
                <p class="detail">{t('files.writing_fix_none')}</p>
            {:else}
                <ul class="files" data-fix-files aria-label={t('files.writing_fix_files')}>
                    <VirtualRows
                        count={view.rows.length}
                        key={(at: number) => view.rows[at].file.path}
                        scroller="[data-fix-files]"
                    >
                        {#snippet item(at: number, measured: Attachment<HTMLElement>)}
                            {@const row = view.rows[at]}
                            <li class="file" {@attach measured}>
                                <Checkbox
                                    checked={row.ticked}
                                    disabled={row.locked || view.writing}
                                    label={row.file.path}
                                    onchange={(on: boolean) => ontick(row.file.path, on)}
                                />
                                {#if row.note !== ''}
                                    <span class="note">{row.note}</span>
                                {:else}
                                    <span class="note">
                                        {plural(
                                            'files.writing_fix_count',
                                            row.file.count,
                                            String(row.file.count)
                                        )}
                                    </span>
                                {/if}
                            </li>
                        {/snippet}
                    </VirtualRows>
                </ul>
                <p class="detail">
                    {t('files.writing_fix_total', String(fixes), String(ticked.length))}
                </p>
                {#if view.reason !== ''}
                    <p class="detail">{view.reason}</p>
                {/if}
            {/if}
            <div class="row">
                <ToolButton label={t('ui.confirm_cancel')} onclick={oncancel} />
                {#if view.phase === 'ready' && view.rows.length > 0}
                    <div class="confirm">
                        <ToolButton
                            label={button}
                            primary
                            disabled={ticked.length === 0 || view.writing}
                            onclick={onconfirm}
                        />
                    </div>
                {/if}
            </div>
        </div>
    {/snippet}
</Modal>

<style>
    .box {
        position: relative;
        width: min(40rem, 90vw);
        max-height: 80vh;
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 14px 16px;
        border: 1px solid var(--line);
        border-radius: var(--radius-sm);
        background: var(--panel);
        color: var(--ink-txt, var(--ink));
        box-shadow: var(--shadow);
    }

    :global(body.wall) .box {
        background: color-mix(in srgb, var(--panel) var(--wall-popover), transparent);
        backdrop-filter: blur(var(--wall-blur));
    }

    .title {
        margin: 0;
        font-size: var(--fs-md);
    }

    .detail {
        margin: 0;
        color: var(--muted-txt, var(--muted));
        font-size: var(--fs-xs);
        overflow-wrap: anywhere;
    }

    /* The rows are drawn where they are in view, each measured, so the space between two rows is
       each row's own padding rather than a gap the list would add around its spacers. */
    .files {
        margin: 0;
        padding: 0;
        list-style: none;
        overflow-y: auto;
    }

    .file {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 12px;
        padding-bottom: 4px;
    }

    .note {
        flex: none;
        color: var(--muted-txt, var(--muted));
        font-size: var(--fs-xs);
    }

    .row {
        display: flex;
        justify-content: flex-end;
        gap: 8px;
        margin-top: 4px;
    }

    /* The confirm button is as wide as its words, beside Cancel, as a dialog's buttons are: the
       primary button fills its box, so its box takes the button's own width. */
    .confirm {
        flex: none;
    }
</style>
