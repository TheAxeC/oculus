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
    // Layer 3, view. Show each configured Claude or Codex subscription, its current windows, the
    // folders a Claude one serves to Remote Control, live Claude sessions and seven-day token
    // totals, drawn as Live HPC draws its clusters: each account a section with the explorer
    // heading (Account.svelte), and the last seven days a section of the same kind under them,
    // holding the table of the day rows and their total.
    //
    // A folder stays connected to Remote Control whichever workspace is open, so between the two
    // stands a section for each account the workspace does not have while it has a connected
    // folder: the same heading, and under it those folders alone, with no Add folder, since a
    // folder is connected by the label of an account the settings hold. Such an account may have
    // the label of one of the workspace, so its folds are kept by its label and its folder.
    //
    // What an account's refresher last said is read here, with the refusal of the reader's last
    // press of its Refresh: a healthy refresher's words name its last refresh and its next one, the
    // next being the last plus `usage_refresh_min` of config/defaults/behavior.yml (its default
    // when the file's value is refused), read off the config channel the page already holds, so the
    // refresher's payload carries no time it can be computed from. A refresher whose Claude Code
    // session is not logged in says since when, and that Claude Code is not logged in; it sends no
    // `/usage` until a login.
    //
    // Each section folds under `folded` of the pane's state through the pane's folds
    // (views/shared/card/pane-fold.ts); the last seven days by `history`.

    import Empty from '$lib/ui/frame/Empty.svelte';
    import Pane from '$lib/ui/frame/Pane.svelte';
    import Table from '$lib/ui/display/table/Table.svelte';
    import TreeSection from '$lib/ui/tree/TreeSection.svelte';
    import type { Column } from '$lib/ui/display/table/table-rows';
    import Account from './Account.svelte';
    import AccountSection from './AccountSection.svelte';
    import RemoteFolders from './RemoteFolders.svelte';
    import { t } from '$lib/state/shared/words/text';
    import { refreshCadence, usageRows } from '$lib/state/system/machine/usage/usage';
    import { refresherWords } from '$lib/state/system/machine/usage/usage-words';
    import { useState } from '$lib/state/client/use';
    import { usePaneFold } from '$lib/views/shared/card/pane-fold';

    const {
        entities: { config, usage },
        usageRefresh: { refreshRefusal }
    } = useState();

    let { instance }: ViewProps = $props();
    const data = $derived(usage());

    /** The folds of the sections, by key, kept in the pane's state. */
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
</script>

<Pane title={t('views.usage')} tinted>
    <div class="usage" data-instance={instance.id}>
        {#if data}
            {#each data.accounts as account (`${account.tool}:${account.label}`)}
                <Account
                    {account}
                    builtAt={data.builtAt}
                    refresher={account.tool === 'claude'
                        ? refresherWords(account, refreshRefusal(account.label), cadence)
                        : ''}
                    refused={account.tool === 'claude' && refreshRefusal(account.label) !== ''}
                    {fold}
                />
            {/each}
            {#each data.remote as account (account.dir)}
                {@const key = `claude:${account.label}:${account.dir}`}
                <AccountSection {key} label={account.label} {fold}>
                    <li role="none" data-remote>
                        <RemoteFolders
                            {account}
                            folders={account.folders}
                            open={fold.open(`remote:${key}`)}
                            ontoggle={() => fold.toggle(`remote:${key}`)}
                        />
                    </li>
                </AccountSection>
            {/each}
            {#if data.accounts.length === 0 && data.remote.length === 0}
                <Empty message={t('usage.no_accounts')} glyph="circle_empty" />
            {/if}
            <section class="history" data-history aria-label={t('usage.history')}>
                <TreeSection
                    label={t('usage.history')}
                    id="usage:history"
                    open={fold.open('history')}
                    ontoggle={() => fold.toggle('history')}
                    plain
                >
                    {#if data.days.length}
                        <div class="scroller">
                            <Table
                                {columns}
                                rows={usageRows(data.days, t('usage.total'))}
                                rowKey="rowKey"
                            />
                        </div>
                    {:else}
                        <div class="body">
                            <Empty message={t('usage.no_history')} glyph="circle_empty" />
                        </div>
                    {/if}
                </TreeSection>
            </section>
        {/if}
    </div>
</Pane>

<style>
    /* Where the words of a row start under an account's heading (`--usage-rows`): past the
       heading's indent and the arrow slot, as an explorer row places its name, which Account.svelte
       reads for what a section holds that is no row. */
    .usage {
        --usage-rows: calc(
            var(--icon-box) * var(--text-scale, 1) + 12px + var(--tree-indent) *
                var(--text-scale, 1) + 2 * var(--tree-guide-gap)
        );
        display: flex;
        flex-direction: column;
        gap: 18px;
        min-width: 0;
    }

    .history {
        display: flex;
        flex-direction: column;
        min-width: 0;
    }

    .body {
        padding: 0 8px 4px var(--usage-rows);
    }

    /* The table scrolls inside this box, so a narrow pane scrolls the table and not itself. A box
       that scrolls sideways is the box the header row sticks in, and it never scrolls up or down,
       so the header row stands at its top. */
    .scroller {
        --group-strip: 0px;
        min-width: 0;
        margin: 0 8px 4px var(--usage-rows);
        overflow-x: auto;
    }
</style>
