<script lang="ts">
    // Layer 3, view partial of Usage.svelte. One Claude or Codex account of the Usage view, drawn
    // as Live HPC draws a cluster: a section with the explorer heading (AccountSection.svelte)
    // holding the account's name after a dot in its refresher's colour (green after a good
    // refresh, amber while one runs or Claude asks a question in it, red while the refresher is
    // down, none for an account with no refresher), and at the right its plan, or how long its
    // refresher has been down, or, while Claude asks a question, words that say so and open
    // Claude's screen in a terminal tab when pressed. A Claude account's heading carries Refresh
    // among its controls, drawn under the pointer or the focus and held drawn, turning, from the
    // reader's press until that press's answer (the usage-refresh store's `refreshing`).
    //
    // Under it each window of the account is one row in columns, the same on every row: its name,
    // a bar of one width in the window's colour, the share used, and at the right the time until
    // it resets in brackets, its hover words saying it is the reset (usage-words.ts
    // `windowReset`); a window with no known reset shows no time, and a five-hour window no session
    // opened shows a dash for its share, its hover words saying no window is open.
    // The "Account" row opens under it, as a job's row of Live HPC opens its details
    // (views/system/machine/hpc/jobs/JobLine.svelte), the account's facts as label and value rows:
    // the tool, the hub, the e-mail, the organisation, the plan, the billing and what the
    // refresher last said, each where the account has it; a refused press of Refresh opens it, so
    // the refusal is read where the refresher's words stand. The folders a Claude account serves to
    // Remote Control are a section nested one level in (RemoteFolders.svelte), drawn with no folder
    // as well, since its heading adds the first one. Its live sessions are another, with its count,
    // one row per session: the model, the context used and the cost, and at the right the session's
    // short id and its folder's name. Each section folds by its key under `folded` of the pane's
    // state (views/shared/card/pane-fold.ts): the account by `account:<tool>:<account>`, the remote
    // folders by `remote:<tool>:<account>` and the live sessions by `live:<tool>:<account>`;
    // whether the Account row is open is the row's own while the pane is drawn.

    import TreeSection from '$lib/ui/tree/TreeSection.svelte';
    import Tooltip from '$lib/ui/menu/Tooltip.svelte';
    import TreeItem from '$lib/ui/tree/TreeItem.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import Empty from '$lib/ui/frame/Empty.svelte';
    import AccountSection from './AccountSection.svelte';
    import RemoteFolders from './RemoteFolders.svelte';
    import { nameOf } from '$lib/state/sources/explorer/file-type';
    import { t } from '$lib/state/shared/words/text';
    import {
        hasUsageStatus,
        orderedWindows,
        type UsageAccount
    } from '$lib/state/system/machine/usage/usage';
    import {
        accountFacts,
        downWords,
        refresherTone,
        windowLabel,
        windowReset,
        windowTone
    } from '$lib/state/system/machine/usage/usage-words';
    import { useState } from '$lib/state/client/use';
    import type { PaneFold } from '$lib/views/shared/card/pane-fold';

    type Props = {
        account: UsageAccount;
        /** When the payload was built, which the windows' resets and the down time count from. */
        builtAt: string;
        /** What the refresher last said, in words, or empty for an account with no refresher. */
        refresher: string;
        /** Whether the reader's last press of Refresh was refused, which opens the Account row. */
        refused: boolean;
        fold: PaneFold;
    };

    let { account, builtAt, refresher, refused, fold }: Props = $props();

    const {
        usageRefresh: { refreshing, refreshUsageAccount },
        terminals: { showTerminal }
    } = useState();

    /** The account's key, which its sections fold by. */
    const key = $derived(`${account.tool}:${account.label}`);
    const windows = $derived(orderedWindows(account.windows));
    const tone = $derived(refresherTone(account.refresher));
    const facts = $derived(accountFacts(account, refresher));
    /** Whether the Account row's facts are open. */
    let open = $state(false);

    // A refused press says why in the refresher's fact, so the row opens to show it.
    $effect(() => {
        if (refused) open = true;
    });

    /** A fact's name in the muted colour, the row's words at the left. */
    const MUTED = '--tone-txt: var(--muted-txt, var(--muted))';
</script>

<AccountSection
    {key}
    label={account.label}
    {fold}
    {tone}
    showActions={refreshing(account.label)}
    actions={account.tool === 'claude' ? refresh : undefined}
    end={plan}
>
    {#if hasUsageStatus(account)}
        {#each windows as window (`${window.name}:${window.model ?? ''}`)}
            {@const shown = windowReset(window, builtAt)}
            <li role="none" data-window={window.name}>
                <TreeItem label={windowLabel(window)} depth={1} whole>
                    {#snippet words()}
                        <span class="window">
                            <span class="label" title={windowLabel(window)}
                                >{windowLabel(window)}</span
                            >
                            <span class="bar" aria-hidden="true">
                                <i
                                    style:width={`${String(Math.min(100, Math.max(0, window.usedPercent)))}%`}
                                    style:background={`var(--c-${windowTone(window)})`}
                                ></i>
                            </span>
                            <span class="share">
                                {#if shown.reset === ''}
                                    <Tooltip text={shown.title}>{shown.share}</Tooltip>
                                {:else}
                                    {shown.share}
                                {/if}
                            </span>
                        </span>
                    {/snippet}
                    {#snippet end()}
                        {#if shown.reset !== ''}
                            <Tooltip text={shown.title}>{shown.reset}</Tooltip>
                        {/if}
                    {/snippet}
                </TreeItem>
            </li>
        {/each}
    {:else}
        <li class="body" role="none">
            <Empty
                message={account.tool === 'claude' ? t('usage.no_line') : t('usage.no_data')}
                glyph="circle_empty"
            />
        </li>
    {/if}
    <li role="none" data-details>
        <TreeItem
            label={t('usage.account')}
            depth={1}
            expanded={open}
            onclick={() => (open = !open)}
        />
    </li>
    {#if open}
        {#each facts as one (one.key)}
            <li role="none" data-fact={one.key} title={one.value}>
                <TreeItem
                    label={one.label}
                    name={`${one.label} ${one.value}`}
                    depth={2}
                    nameStyle={MUTED}
                >
                    {#snippet detail()}
                        <span class="value">{one.value}</span>
                    {/snippet}
                </TreeItem>
            </li>
        {/each}
    {/if}
    {#if account.tool === 'claude'}
        <li role="none" data-remote>
            <RemoteFolders
                {account}
                folders={account.remote ?? []}
                adds
                open={fold.open(`remote:${key}`)}
                ontoggle={() => fold.toggle(`remote:${key}`)}
            />
        </li>
    {/if}
    {#if account.live.length > 0}
        <li role="none" data-live>
            <TreeSection
                label={t('usage.live')}
                id={`usage:${key}:live`}
                level={2}
                depth={1}
                count={account.live.length}
                open={fold.open(`live:${key}`)}
                ontoggle={() => fold.toggle(`live:${key}`)}
                noTopLine
            >
                {#each account.live as session (session.sessionId)}
                    <li role="none" data-session={session.sessionId}>
                        <TreeItem label={session.model} depth={2}>
                            {#snippet detail()}
                                <span class="facts">
                                    {#if session.contextPercent !== null}
                                        <span
                                            >{t(
                                                'usage.context',
                                                Math.round(session.contextPercent)
                                            )}</span
                                        >
                                    {/if}
                                    {#if session.costUsd !== null}
                                        <span>{t('usage.cost', session.costUsd.toFixed(2))}</span>
                                    {/if}
                                </span>
                            {/snippet}
                            {#snippet end()}
                                {t('usage.session', session.sessionId.slice(0, 8))}
                                {nameOf(session.cwd)}
                            {/snippet}
                        </TreeItem>
                    </li>
                {/each}
            </TreeSection>
        </li>
    {/if}
</AccountSection>

{#snippet plan(tabindex: number)}
    {@const terminal = account.refresher?.terminal}
    {#if terminal === undefined}
        <span class="plan" class:down={account.refresher?.state === 'down'}>
            {account.refresher?.state === 'down'
                ? downWords(account.refresher.since, builtAt)
                : account.tierLabel}
        </span>
    {:else}
        <span class="plan asking">
            <ToolButton
                plain
                cut
                label={t('usage.asking')}
                title={t('usage.asking')}
                {tabindex}
                onclick={() => showTerminal(terminal, '', false)}
            />
        </span>
    {/if}
{/snippet}

{#snippet refresh(tabindex: number)}
    <ToolButton
        compact
        label={t('usage.refresh')}
        glyph="refresh"
        {tabindex}
        turning={refreshing(account.label)}
        onclick={() => refreshUsageAccount(account.label)}
    />
{/snippet}

<style>
    /* The plan in the heading's count face and colour, the time the refresher has been down in the
       failure tone, and the words of a question in the dot's amber, in the interface's case rather
       than the heading's capitals. */
    .plan {
        text-transform: none;
        font-weight: normal;
    }

    .plan.down {
        color: var(--c-red-txt);
    }

    /* The room above, below and beside the words holds the button's focus ring, which the heading
       cuts at the edge of what it draws at its right. */
    .plan.asking {
        display: flex;
        min-width: 0;
        padding: 2px;
        color: var(--c-amber-txt);
    }

    /* A window's columns are the same on every row: the name, a bar of one width, the share. In a
       narrow pane the reset words at the row's end give way first, cut with an ellipsis (the row's
       `whole`), then the name and the bar, down to a few characters and a short bar, and the
       share keeps its width. */
    .window {
        display: grid;
        grid-template-columns: minmax(4ch, 12ch) minmax(2em, 8em) 5ch;
        align-items: center;
        gap: 8px;
        min-width: 0;
    }

    .label {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .bar {
        display: flex;
        height: 8px;
        overflow: hidden;
        border-radius: var(--radius-pill);
        background: var(--chip);
    }

    .share {
        text-align: right;
        font-family: var(--font-num);
        font-size: var(--fs-sm);
    }

    .facts {
        display: flex;
        gap: 10px;
        min-width: 0;
        overflow: hidden;
        color: var(--muted-txt, var(--muted));
        font-size: var(--fs-sm);
    }

    /* What the section holds that is no row stands at the indent of its rows. */
    .body {
        padding: 0 8px 4px var(--usage-rows);
    }

    /* The value stands at the row's right edge in the row's own ink, cut at its end when the pane
       is narrower than it; the label keeps its width. */
    .value {
        display: block;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        text-align: right;
        padding-right: var(--tree-end-inset);
        color: var(--ink-txt, var(--ink));
    }
</style>
