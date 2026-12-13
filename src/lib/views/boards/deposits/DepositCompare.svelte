<script lang="ts">
    // Layer 3, partial of views/boards/deposits/Deposits.svelte. The one diff surface of the
    // Deposits view. First the diff of the row of the Changes section last pressed (`opened`),
    // open, with its comparison as the row's group says it: the index against the code folder's
    // file for a Code Folder row, the index against the checkout's file for a Deposit Only row, and
    // HEAD against the index for a Staged row. Then how the mirror's current branch stands against
    // its upstream and against `origin/main`: the commits ahead of the upstream (left out when the
    // upstream is `origin/main`, whose count is said already), the ahead and behind counts against
    // `origin/main`, Fetch beside them, and the files the mirror's commits and `origin/main` differ
    // in, each opening its diff. Every diff is a DepositFile.svelte beside it. Before the mirror
    // knows `origin/main` it says to fetch. Fetch asks the parent to run the deposit route's
    // `fetch`, which writes the remote-tracking branches of the mirror and nothing else, so the
    // branch and the files are as they were.

    import DepositFile from './DepositFile.svelte';
    import Empty from '$lib/ui/frame/Empty.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import {
        REMOTE_MAIN,
        type DepositOpened,
        type MainComparison
    } from '$lib/state/system/deposit.svelte';
    import { t } from '$lib/state/shared/words/text';

    type Props = {
        id: string;
        /** The row of Changes last pressed, whose diff is drawn first, or null for none. */
        opened: DepositOpened | null;
        comparison: MainComparison;
        /** Commits the current branch is ahead of its upstream. */
        upstream: number;
        /** The current branch's upstream as git names it, or the empty name without one. */
        upstreamName: string;
        /** Whether a request is in flight, which disables Fetch. */
        busy: boolean;
        /** A name unique to the view instance, which names the diff editors' models. */
        model: string;
        onfetch: () => void;
    };

    let { id, opened, comparison, upstream, upstreamName, busy, model, onfetch }: Props = $props();

    /**
     * Whether the count against the upstream is said: not when the upstream is the branch the
     * comparison already counts against, which would say the same count twice.
     */
    const aheadSaid = $derived(upstream > 0 && !(comparison.known && upstreamName === REMOTE_MAIN));

    /**
     * Changes whenever the comparison does, which makes the file rows again with their diffs shut.
     */
    const stamp = $derived(
        `${comparison.known}|${comparison.ahead}|${comparison.behind}|${comparison.differ.join('\0')}`
    );
</script>

{#if opened !== null}
    <div class="grp" data-deposit-diff={opened.side}>
        <div class="grp-h">{t('deposits.diff_title', opened.path)}</div>
        {#key `${opened.side}|${opened.path}|${opened.pressed}`}
            <DepositFile
                {id}
                against={opened.side}
                path={opened.path}
                letters={opened.letter}
                model={`${model}:${opened.side}:${opened.path}`}
                start
            />
        {/key}
    </div>
{/if}
<div class="grp">
    <div class="grp-h line">
        <span>
            {comparison.known
                ? t('deposits.compared', comparison.ahead, comparison.behind)
                : t('deposits.compared_unknown')}
        </span>
        {#if aheadSaid}
            <span>{t('deposits.ahead', upstream)}</span>
        {/if}
        <ToolButton
            small
            label={t('deposits.fetch')}
            title={t('deposits.fetch_title')}
            disabled={busy}
            onclick={onfetch}
        />
    </div>
    {#if comparison.known}
        <div class="grp-h">{t('deposits.differ', comparison.differ.length)}</div>
        {#if comparison.differ.length === 0}
            <Empty message={t('deposits.differ_none')} />
        {:else}
            {#key stamp}
                {#each comparison.differ as path (path)}
                    <DepositFile {id} against="main" {path} model={`${model}:main:${path}`} />
                {/each}
            {/key}
        {/if}
    {/if}
</div>

<style>
    .grp {
        border: 1px solid var(--line);
        border-radius: var(--radius);
        padding: 6px 8px;
    }

    .grp-h {
        color: var(--muted-txt);
        font-size: var(--fs-xs);
        margin-bottom: 4px;
    }

    .line {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
    }
</style>
