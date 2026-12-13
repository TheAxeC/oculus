<script lang="ts">
    // Layer 3, partial of DepositCompare.svelte beside it. One file whose diff the Deposits view
    // shows: a row of the Changes section (the index against the code folder's file, against the
    // checkout's file, or HEAD against the index) or a file the mirror's commits and `origin/main`
    // differ in. Its path (with git's letter for a row of Changes) is a control that opens the
    // file's diff below it, in the diff editor (ui/controls/editor/diff/DiffEditor.svelte) over the
    // two texts the deposit route serves. The texts are asked for when the diff is opened and not
    // again until the row is made again; the parent makes its rows again whenever the row pressed
    // or the comparison changes, so an open diff never shows texts older than what it was opened
    // from.

    import { untrack } from 'svelte';
    import DiffEditor from '$lib/ui/controls/editor/diff/DiffEditor.svelte';
    import Empty from '$lib/ui/frame/Empty.svelte';
    import RowButton from '$lib/ui/controls/RowButton.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import { CONTEXT } from '$lib/state/sources/repositories/diff/diff-hunks';
    import { languageOf } from '$lib/state/sources/fs';
    import type { DepositSide, FileTexts } from '$lib/state/system/deposit.svelte';
    import { t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';

    const {
        deposit: { texts },
        selectors: { languages },
        ui: { codeTheme, editorLook }
    } = useState();

    type Props = {
        /** The project the deposit is of. */
        id: string;
        /** The comparison the texts are of (state/system/deposit.svelte.ts `DepositSide`). */
        against: DepositSide;
        path: string;
        /** git's letter for a row of the Changes section, empty for the other list. */
        letters?: string;
        /** A name unique to the view instance, which names the editor's models. */
        model: string;
        /** Whether the diff is open when the row is made: a row pressed in Changes opens it. */
        start?: boolean;
    };

    let { id, against, path, letters = '', model, start = false }: Props = $props();

    let open = $state(false);
    /** The texts once asked for, or null until then. */
    let held = $state<FileTexts | null>(null);
    const look = $derived(editorLook());

    /** Open or close the diff, asking the route for the texts the first time it opens. */
    async function toggle(): Promise<void> {
        open = !open;
        if (!open || held !== null) return;
        held = await texts(id, against, path);
    }

    // A row made open asks for its texts once, as a press of its control does.
    $effect(() => {
        if (untrack(() => start && !open)) void toggle();
    });
</script>

<div class="file">
    <div class="fl">
        {#if letters !== ''}
            <span class="st">{letters}</span>
        {/if}
        <RowButton
            title={open ? t('deposits.diff_close', path) : t('deposits.diff_open', path)}
            onclick={() => void toggle()}
        >
            <span class="pa">{path}</span>
        </RowButton>
    </div>
    {#if open}
        <div class="diff">
            {#if held === null}
                <p class="none">{t('deposits.diff_loading')}</p>
            {:else if !held.ok}
                <Empty error message={held.error}>
                    {#snippet action()}
                        <ToolButton
                            small
                            label={t('deposits.retry')}
                            onclick={async () => {
                                held = null;
                                held = await texts(id, against, path);
                            }}
                        />
                    {/snippet}
                </Empty>
            {:else}
                <DiffEditor
                    original={held.original}
                    modified={held.modified}
                    language={languageOf(path, languages())}
                    {model}
                    {path}
                    mode="side"
                    context={CONTEXT}
                    hideUnchanged
                    {look}
                    codeTheme={codeTheme()}
                    sized
                />
            {/if}
        </div>
    {/if}
</div>

<style>
    .file {
        display: flex;
        flex-direction: column;
    }

    /* A file is one line of the tree's row height, its words the main words of a row. */
    .fl {
        display: flex;
        gap: 8px;
        align-items: center;
        min-height: calc(var(--tree-row) * var(--text-scale, 1));
        font-size: var(--fs-md);
    }

    .st {
        color: var(--muted-txt);
        font-family: var(--font-mono);
        white-space: pre;
    }

    .pa {
        font-family: var(--font-mono);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .diff {
        border: 1px solid var(--line);
        border-radius: var(--radius);
        overflow: hidden;
    }

    .none {
        margin: 0;
        padding: 6px 8px;
        color: var(--muted-txt);
        font-size: var(--fs-md);
    }
</style>
