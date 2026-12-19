<script module lang="ts">
    // Layer 3, view registration. Usage is a tab beside Live HPC in the float docked at the right
    // edge that config/defaults/layout.yml ships, and the second entry of the catalogue's Float
    // group, which `w` then `2` opens.
    import type { ViewRegistration } from '$lib/state/workbench/navigation/registry';
    import type { ViewProps } from '$lib/state/workbench/navigation/registry';

    export const registration: ViewRegistration = {
        id: 'usage',
        label: 'views.usage',
        glyph: 'views.usage_glyph',
        group: 'float',
        order: 1,
        unique: true
    };
</script>

<script lang="ts">
    // Layer 3, view. Show each configured Claude or Codex subscription, its current windows, live
    // Claude sessions and seven-day token totals.
    //
    // A healthy refresher's line names its last refresh and its next one. The next is the last plus
    // `usage_refresh_min` of config/defaults/behavior.yml (its default when the file's value is
    // refused), read off the config channel the page already holds, so the refresher's payload
    // carries no time it can be computed from. A refresher whose Claude Code session is not logged
    // in says since when, and that Claude Code is not logged in; it sends no `/usage` until a
    // login.
    //
    // A Claude account's card carries Refresh, whose glyph turns from the reader's press until that
    // press's answer (the usage-refresh store's `refreshing`); a refresh on the refresher's own
    // cadence turns nothing. The card draws its controls only under the pointer or the focus, so
    // while a press waits the control is held drawn on its card, turning, until the answer. On a
    // screen that hovers the control lies over the card's top right corner in every state, so its
    // row of tags never grows for it.
    //
    // An account's live sessions and the history are each the group every grouping of a view is
    // drawn as (ui/controls/heads/GroupHead.svelte), folded under `folded` of the pane's state
    // through the pane's folds (views/shared/card/pane-fold.ts), the live sessions by
    // `live:<tool>:<account>` and the history by `history`.
    //
    // Over a wallpaper each account's card is its own surface, and the history's body is read off a
    // `Surface`; its table's header row scrolls with the table and paints nothing.

    import Card from '$lib/ui/frame/card/Card.svelte';
    import GroupHead from '$lib/ui/controls/heads/GroupHead.svelte';
    import Surface from '$lib/ui/frame/Surface.svelte';
    import Tag from '$lib/ui/controls/Tag.svelte';
    import RootChip from '../../../shared/card/RootChip.svelte';
    import Empty from '$lib/ui/frame/Empty.svelte';
    import Meter from '$lib/ui/display/meters/Meter.svelte';
    import Pane from '$lib/ui/frame/Pane.svelte';
    import Table from '$lib/ui/display/table/Table.svelte';
    import type { Column } from '$lib/ui/display/table/table-rows';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import { clock } from '$lib/state/shared/words/format';
    import { nameOf } from '$lib/state/sources/explorer/file-type';
    import { cardCursor } from '$lib/state/workbench/layout/instance';
    import { t } from '$lib/state/shared/words/text';
    import {
        hasUsageStatus,
        nextRefresh,
        orderedWindows,
        refreshCadence,
        usageRows,
        type UsageAccount,
        type UsageWindow
    } from '$lib/state/system/machine/usage/usage';
    import { useState } from '$lib/state/client/use';
    import { usePaneFold } from '$lib/views/shared/card/pane-fold';

    const {
        entities: { config, usage },
        usageRefresh: { refreshRefusal, refreshing, refreshUsageAccount }
    } = useState();

    let { instance }: ViewProps = $props();
    const data = $derived(usage());
    const cursor = $derived(cardCursor(instance.state));

    /** The folds of the groups, by key, kept in the pane's state. */
    const fold = usePaneFold();
    /** Minutes between two refreshes, and 0 until the config channel has delivered the cadence. */
    const cadence = $derived(refreshCadence(config()?.config));

    const columns: Column[] = [
        { key: 'day', label: t('usage.col_day') },
        { key: 'tool', label: t('usage.col_tool') },
        { key: 'account', label: t('usage.col_account') },
        { key: 'model', label: t('usage.col_model') },
        { key: 'input', label: t('usage.col_input'), numeric: true },
        { key: 'output', label: t('usage.col_output'), numeric: true },
        { key: 'cacheRead', label: t('usage.col_cache_read'), numeric: true },
        { key: 'cacheCreation', label: t('usage.col_cache_creation'), numeric: true }
    ];

    function tone(window: UsageWindow): string {
        if (window.severity === 'critical') return 'red';
        if (window.severity === 'warning') return 'amber';
        if (window.severity === 'normal') return 'green';
        return window.usedPercent >= 90 ? 'red' : window.usedPercent >= 75 ? 'amber' : 'green';
    }

    function duration(resetsAt: number, builtAt: string): string {
        const minutes = Math.max(0, Math.ceil((resetsAt * 1000 - Date.parse(builtAt)) / 60000));
        const days = Math.floor(minutes / 1440);
        const hours = Math.floor((minutes % 1440) / 60);
        if (days > 0) return t('usage.duration_days_hours', days, hours);
        if (hours > 0) return t('usage.duration_hours_minutes', hours, minutes % 60);
        return t('usage.duration_minutes', minutes);
    }

    function windowLabel(window: UsageWindow): string {
        if (window.name === 'five_hour') return t('usage.five_hour');
        if (window.name === 'seven_day') return t('usage.seven_day');
        if (window.name === 'weekly_model') return t('usage.weekly_model', window.model ?? '');
        if (window.name === 'primary') return t('usage.primary');
        return t('usage.secondary');
    }

    function windowText(window: UsageWindow, builtAt: string): string {
        if (window.name === 'five_hour' && window.observedAt === '' && window.resetsAt === 0) {
            return t('usage.no_window');
        }
        return t(
            'usage.window_text',
            Math.round(window.usedPercent),
            t('usage.resets_in', duration(window.resetsAt, builtAt))
        );
    }

    function hasStatus(account: UsageAccount): boolean {
        return hasUsageStatus(account);
    }

    function accountId(account: UsageAccount): string {
        return `${account.tool}:${account.label}`;
    }

    function refresherReason(reason: string): string {
        if (reason === 'login_required') return t('usage.refresher_login_required');
        if (reason === 'usage_limit') return t('usage.refresher_usage_limit');
        if (reason === 'offline') return t('usage.refresher_offline');
        if (reason === 'prompt_missing') return t('usage.refresher_prompt_missing');
        if (reason === 'start_failed') return t('usage.refresher_start_failed');
        return t('usage.refresher_refresh_failed');
    }

    function refresherText(account: UsageAccount): string {
        const refusal = refreshRefusal(account.label);
        if (refusal !== '') return refusal;
        const refresher = account.refresher;
        if (refresher === undefined) return '';
        if (refresher.state === 'down') {
            return t(
                'usage.refresher',
                t('usage.refresher_down', clock(refresher.since), refresherReason(refresher.reason))
            );
        }
        if (refresher.state === 'logged_out') {
            return t('usage.refresher', t('usage.refresher_logged_out', clock(refresher.since)));
        }
        if (refresher.state === 'refreshing') {
            return t('usage.refresher', t('usage.refresher_refreshing'));
        }
        // A refresh inside Claude Code's five-minute window changes no figure; the card says so.
        const stale = !refresher.renewed && account.fetchedAt !== undefined;
        return t(
            'usage.refresher',
            stale
                ? t('usage.refresher_stale', clock(account.fetchedAt ?? ''))
                : healthyText(refresher.lastRefresh)
        );
    }

    /**
     * A healthy refresher's words: the last refresh and the next one, the last alone while the
     * cadence is not known yet, and the bare word before the first refresh has a time.
     */
    function healthyText(lastRefresh: string): string {
        const last = clock(lastRefresh);
        if (last === '') return t('usage.refresher_ok_bare');
        const next = nextRefresh(lastRefresh, cadence);
        if (next === '') return t('usage.refresher_ok_last', last);
        return t('usage.refresher_ok', last, clock(next));
    }
</script>

<Pane title={t('views.usage')}>
    <div class="usage" data-instance={instance.id}>
        {#if data?.accounts.length}
            <div class="accounts">
                {#each data.accounts as account (`${account.tool}:${account.label}`)}
                    {@const windows = orderedWindows(account.windows)}
                    <Card
                        id={accountId(account)}
                        cursor={cursor === accountId(account)}
                        title={account.label}
                        level={3}
                    >
                        {#snippet meta()}
                            <Tag label={account.tool} />
                            <RootChip hub={account.hub} />
                            {#if account.email}
                                <Tag label={account.email} />
                            {/if}
                            {#if account.organisation}
                                <Tag label={account.organisation} />
                            {/if}
                            {#if account.tierLabel}
                                <Tag label={account.tierLabel} tone="teal" />
                            {/if}
                            {#if account.billing}
                                <Tag label={account.billing} />
                            {/if}
                            {#if account.tool === 'claude'}
                                <span class="act" class:held={refreshing(account.label)}>
                                    <ToolButton
                                        compact
                                        label={t('usage.refresh')}
                                        glyph="refresh"
                                        turning={refreshing(account.label)}
                                        onclick={() => refreshUsageAccount(account.label)}
                                    />
                                </span>
                            {/if}
                        {/snippet}
                        {#if hasStatus(account)}
                            {#if windows.length}
                                <div class="windows">
                                    {#each windows as window (`${window.name}:${window.model ?? ''}`)}
                                        <div class="window">
                                            <span class="window-name">{windowLabel(window)}</span>
                                            <Meter
                                                value={window.usedPercent / 100}
                                                tone={tone(window)}
                                                label={windowLabel(window)}
                                                text={windowText(window, data.builtAt)}
                                            />
                                        </div>
                                    {/each}
                                </div>
                            {/if}
                            {#if account.live.length}
                                {@const live = `live:${accountId(account)}`}
                                <GroupHead
                                    data-live
                                    label={t('usage.live')}
                                    count={account.live.length}
                                    open={fold.open(live)}
                                    ontoggle={() => fold.toggle(live)}
                                >
                                    {#each account.live as session (session.sessionId)}
                                        <div class="live-row">
                                            <span>{session.model}</span>
                                            {#if session.contextPercent !== null}
                                                <span
                                                    >{t(
                                                        'usage.context',
                                                        Math.round(session.contextPercent)
                                                    )}</span
                                                >
                                            {/if}
                                            {#if session.costUsd !== null}
                                                <span
                                                    >{t(
                                                        'usage.cost',
                                                        session.costUsd.toFixed(2)
                                                    )}</span
                                                >
                                            {/if}
                                            <span class="session"
                                                >{t(
                                                    'usage.session',
                                                    session.sessionId.slice(0, 8)
                                                )}</span
                                            >
                                            <span>{nameOf(session.cwd)}</span>
                                        </div>
                                    {/each}
                                </GroupHead>
                            {/if}
                        {:else if account.tool === 'claude'}
                            <Empty message={t('usage.no_line')} glyph="circle_empty" />
                        {:else}
                            <Empty message={t('usage.no_data')} glyph="circle_empty" />
                        {/if}
                        {#if account.tool === 'claude' && (account.refresher !== undefined || refreshRefusal(account.label) !== '')}
                            <p class="refresher">{refresherText(account)}</p>
                        {/if}
                    </Card>
                {/each}
            </div>
        {:else if data}
            <Empty message={t('usage.no_accounts')} glyph="circle_empty" />
        {/if}
        {#if data}
            <GroupHead
                data-history
                label={t('usage.history')}
                open={fold.open('history')}
                ontoggle={() => fold.toggle('history')}
            >
                <Surface>
                    {#if data.days.length}
                        <div class="scroller">
                            <Table
                                {columns}
                                rows={usageRows(data.days, t('usage.total'))}
                                rowKey="rowKey"
                            />
                        </div>
                    {:else}
                        <Empty message={t('usage.no_history')} glyph="circle_empty" />
                    {/if}
                </Surface>
            </GroupHead>
        {/if}
    </div>
</Pane>

<style>
    .usage {
        display: flex;
        flex-direction: column;
        gap: 14px;
        min-width: 0;
    }

    .accounts {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(280px, 100%), 1fr));
        gap: 10px;
    }

    .windows {
        display: grid;
        gap: 8px;
    }

    /* The live sessions' group stands 10 px under the windows. */
    .windows + :global([data-live]) {
        margin-top: 10px;
    }

    .window {
        display: grid;
        grid-template-columns: 72px minmax(0, 1fr);
        align-items: center;
        gap: 8px;
    }

    .window-name {
        font-size: var(--fs-xs);
    }

    .refresher {
        margin: 6px 0 0;
        color: var(--muted-txt, var(--muted));
        font-size: var(--fs-sm);
    }

    /* A live session is a row of facts: one line of the tree's row height, growing by whole lines
       when its words wrap. */
    .live-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0 10px;
        min-height: calc(var(--tree-row) * var(--text-scale, 1));
        border-top: 1px solid var(--line);
        font-size: var(--fs-sm);
    }

    .session {
        color: var(--muted-txt, var(--muted));
        font-family: var(--font-num);
    }

    /* The refresh control is drawn as its card says, ui/frame/card/Card.svelte's `--card-at-rest`:
       under the pointer, with the focus inside the card, or always where nothing hovers. At rest it
       is not drawn and takes no room, except while a press of it waits for its answer: then it is
       held drawn, turning, whatever the pointer and the focus do, and goes back to the card's rule
       once the answer comes. */
    .act {
        display: var(--card-at-rest, inline-flex);
        /* Drawn, the 20px controls take 2px less than a line of text, less than the chips and
           words beside them, so a line they share stays as tall as it was at rest; on a line of
           their own, where nothing hovers, they reach no further than the gap between the lines.
           Over the card the same margin places them as a row with no chip draws them. */
        margin-block: min(0px, calc((1lh - 22px) / 2));
        margin-left: auto;
    }

    .act.held {
        display: inline-flex;
    }

    /* Out of the flow against the card's face, at the place of ui/frame/card/Card.svelte's row of
       controls and painted solid as they are, so the row of tags keeps its lines and the card its
       height. The row always holds a tag, so that rule does not place it and it places itself. A
       screen that does not hover draws it at rest, where lying over the title would cover its words
       for good. */
    @media (hover: hover) {
        .act {
            position: absolute;
            top: 8px;
            right: 12px;
            background: var(--card);
        }
    }

    /* The table scrolls inside this box, so a narrow pane scrolls the table and not itself. A box
       that scrolls sideways is the box the header row sticks in, and it never scrolls up or down,
       so the header row stands at its top: offset by the group's heading strip, as Table.svelte
       offsets it in the view's own scroller, it would sit over the first row of the history. */
    .scroller {
        --group-strip: 0px;
        min-width: 0;
        overflow-x: auto;
    }
</style>
