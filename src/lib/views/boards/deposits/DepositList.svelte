<script lang="ts">
    // Layer 3, partial of Deposits.svelte. The list of the deposits, in the place and the row style
    // of the Repositories view's list (repositories/RepoList.svelte): one section per hub, the
    // primary hub's first as the deposit route orders them, each row a project with a deposit,
    // named by the project's title with its deposit repository as the hover words. The few words
    // at a row's end say what the deposit checks found (state/system/deposit-words.ts `rowWords`),
    // in their hue: no mirror, behind the code folder, a reproduction to check, not checked. A row
    // with no mirror offers Create Deposit under the pointer. A press shows the deposit under the
    // list.
    import TreeItem from '$lib/ui/tree/TreeItem.svelte';
    import TreeSection from '$lib/ui/tree/TreeSection.svelte';
    import TreeView from '$lib/ui/tree/TreeView.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import type { KeyRow, TreeNav } from '$lib/ui/tree/tree-keys';
    import type { DepositRow } from '$lib/state/system/deposit.svelte';
    import { rowWords } from '$lib/state/system/deposit-words';
    import { t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';

    type Props = {
        rows: readonly DepositRow[];
        /** The project whose deposit is shown. */
        chosen: string;
        collapsed: string[];
        ontoggle: (id: string) => void;
        onpick: (id: string) => void;
        /** Create Deposit on a row with no mirror. */
        oncreate: (id: string) => void;
        busy: boolean;
    };

    let { rows, chosen, collapsed, ontoggle, onpick, oncreate, busy }: Props = $props();

    const {
        deposit: { checked },
        selectors: { projectOf }
    } = useState();

    /** The rows by hub, in the order the route lists them. */
    const hubs = $derived(
        [...new Set(rows.map((row) => row.hub))].map((hub) => ({
            hub,
            rows: rows.filter((row) => row.hub === hub)
        }))
    );

    const keyRows = $derived.by((): KeyRow[] => {
        const made: KeyRow[] = [];
        for (const one of hubs) {
            const id = `hub:${one.hub}`;
            const open = !collapsed.includes(id);
            made.push({ id, parent: null, open });
            if (!open) continue;
            for (const row of one.rows) made.push({ id: `deposit:${row.id}`, parent: id });
        }
        return made;
    });
</script>

<TreeView label={t('deposits.list')} rows={keyRows} {ontoggle}>
    {#snippet children(nav: TreeNav)}
        {#each hubs as one (one.hub)}
            <div data-group={`hub:${one.hub}`}>
                <TreeSection
                    label={hubs.length > 1 ? one.hub : t('deposits.list')}
                    id={`hub:${one.hub}`}
                    {nav}
                    count={one.rows.length}
                    open={!collapsed.includes(`hub:${one.hub}`)}
                    ontoggle={() => ontoggle(`hub:${one.hub}`)}
                >
                    {#each one.rows as row (row.id)}
                        {@const said = rowWords(row, checked(row.id))}
                        <li role="none" data-deposit-row={row.id}>
                            <TreeItem
                                label={projectOf(row.id)?.title ?? row.repo}
                                id={`deposit:${row.id}`}
                                {nav}
                                level={2}
                                depth={1}
                                glyph="published"
                                title={row.repo}
                                current={row.id === chosen}
                                nameStyle="font-weight: 400"
                                showActions={!row.made}
                                onclick={() => onpick(row.id)}
                            >
                                {#snippet actions(reach: number)}
                                    {#if !row.made}
                                        <ToolButton
                                            label={t('deposits.create')}
                                            title={t('deposits.create_title')}
                                            glyph="add"
                                            compact
                                            tabindex={reach}
                                            disabled={busy}
                                            onclick={() => oncreate(row.id)}
                                        />
                                    {/if}
                                {/snippet}
                                {#snippet end()}
                                    {#if said.words !== ''}
                                        <span
                                            class="said"
                                            style={`--tone-txt: var(--c-${said.tone}-txt)`}
                                        >
                                            {said.words}
                                        </span>
                                    {/if}
                                {/snippet}
                            </TreeItem>
                        </li>
                    {/each}
                </TreeSection>
            </div>
        {/each}
    {/snippet}
</TreeView>

<style>
    .said {
        color: var(--tone-txt, var(--muted-txt));
        white-space: nowrap;
    }
</style>
