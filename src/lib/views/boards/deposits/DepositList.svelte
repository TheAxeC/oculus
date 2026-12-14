<script lang="ts">
    // Layer 3, partial of Deposits.svelte. The list of the deposits, in the place and the row style
    // of the Repositories view's list (repositories/RepoList.svelte): one section per hub, the
    // primary hub's first as the deposit route orders them, each row a project whose folder holds
    // its code folder, named by the project's short name, else its title, the full title on hover
    // where the name is another (deposit-names.ts beside it). A row whose mirror is made draws at
    // its end the one tag the last run of the deposit checks read for it, when one applies
    // (state/system/deposit-words.ts `tagWords`), then the number of files its Changes lists as a
    // badge, as a repository row draws its changes, then its `...` menu of the remote actions:
    // Fetch, Pull and, with a remote, Push; Set HEAD as Reproduced Commit, disabled while the
    // mirror is on no commit; then, for a remote on github.com, Update GitHub Details, and with no
    // remote, Publish to GitHub and Add Remote.... Every item of the menu is disabled while a write
    // of the deposit route is in flight. A row with no mirror draws Create Deposit in place of the
    // tag. A press shows the deposit under the list.
    import TreeItem from '$lib/ui/tree/TreeItem.svelte';
    import TreeSection from '$lib/ui/tree/TreeSection.svelte';
    import TreeView from '$lib/ui/tree/TreeView.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import Menu from '$lib/ui/menu/Menu.svelte';
    import ContextMenu from '$lib/ui/menu/ContextMenu.svelte';
    import type { MenuItem } from '$lib/ui/menu/menu-items';
    import type { KeyRow, TreeNav } from '$lib/ui/tree/tree-keys';
    import type { DepositRow } from '$lib/state/system/deposit.svelte';
    import { tagWords } from '$lib/state/system/deposit-words';
    import { depositHover, depositName } from './deposit-names';
    import { plural, t } from '$lib/state/shared/words/text';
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
        /** A pick of a row's `...` menu. */
        onremote: (row: DepositRow, pick: string) => void;
        busy: boolean;
    };

    let { rows, chosen, collapsed, ontoggle, onpick, oncreate, onremote, busy }: Props = $props();

    const {
        deposit: { mark },
        selectors: { mirrorFor }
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

    /** The remote actions of a row's `...` menu and its right-click menu. */
    function remoteMenu(row: DepositRow): MenuItem[] {
        const item = (id: string, label: string, glyph: string): MenuItem => ({
            id,
            label,
            glyph,
            disabled: busy
        });
        const items = [
            item('fetch', t('deposits.fetch'), 'fetch'),
            item('pull', t('repositories.pull'), 'pull')
        ];
        if (row.remote) items.push(item('push', t('deposits.push'), 'push'));
        // Set HEAD as Reproduced Commit needs a commit the mirror is on.
        const head = mirrorFor(row.mirror)?.log.at(0);
        items.push({
            ...item('setReproducedHead', t('deposits.set_head_reproduced'), 'reproduced'),
            disabled: busy || head === undefined
        });
        if (row.remote) {
            if (row.github) items.push(item('githubDetails', t('deposits.github_details'), 'sync'));
        } else {
            items.push(item('githubCreate', t('deposits.push_github'), 'publish'));
            items.push(item('addRemote', t('deposits.add_remote'), 'add'));
        }
        return items;
    }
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
                        {@const held = row.made ? mark(row.id) : undefined}
                        {@const count = held?.changes ?? 0}
                        {@const items = row.made ? remoteMenu(row) : []}
                        <li role="none" data-deposit-row={row.id}>
                            <ContextMenu
                                label={depositName(row)}
                                {items}
                                onpick={(pick: string) => onremote(row, pick)}
                            >
                                <TreeItem
                                    label={depositName(row)}
                                    title={depositHover(row)}
                                    id={`deposit:${row.id}`}
                                    {nav}
                                    level={2}
                                    depth={1}
                                    glyph="published"
                                    current={row.id === chosen}
                                    count={count > 0 ? count : undefined}
                                    badge
                                    countTitle={plural('deposits.row_changes', count, count)}
                                    nameStyle="font-weight: 400"
                                    showActions
                                    yielding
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
                                        {:else if held !== undefined && held.tag !== null}
                                            <span class="tag" data-deposit-tag={held.tag}>
                                                {tagWords(held.tag)}
                                            </span>
                                        {/if}
                                    {/snippet}
                                    {#snippet after(reach: number)}
                                        {#if row.made}
                                            <Menu
                                                label={t('ui.row_menu')}
                                                glyph="more"
                                                compact
                                                bare
                                                placement="down"
                                                align="right"
                                                {items}
                                                tabindex={reach}
                                                onpick={(pick: string) => onremote(row, pick)}
                                            />
                                        {/if}
                                    {/snippet}
                                </TreeItem>
                            </ContextMenu>
                        </li>
                    {/each}
                </TreeSection>
            </div>
        {/each}
    {/snippet}
</TreeView>

<style>
    .tag {
        color: var(--c-amber-txt, var(--muted-txt));
        white-space: nowrap;
        font-size: calc(var(--tree-font) * var(--text-scale, 1) * 0.9);
    }
</style>
