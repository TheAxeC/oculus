<script lang="ts">
    // Layer 3, view partial of Usage.svelte and Account.svelte. The Remote Control section of one
    // Claude account: the folders in which Claude's apps can start sessions on this computer, drawn
    // as the account's live sessions are, a section nested one level in with its count (none while
    // it has no folder). It is a tree of its own (ui/tree/TreeView.svelte), so the keys walk its
    // rows and reach the controls of a row that nothing presses.
    //
    // With `adds`, for an account of the open workspace, the heading's Add folder opens a list of
    // the workspace's folders the account does not have yet, and "Other folder...", which opens the
    // system's folder panel. It is always drawn, since it adds to the section, and turns while a
    // folder is being added. A refused Add is said in the section above the rows, and the section
    // unfolds for it.
    //
    // A row is a folder: a dot and at the right the words of how it stands, both in the state's
    // colour (remote-words.ts), or why the last Disconnect was refused. Its hover words are the
    // folder's whole path, and under it the reason a folder is not connected or a Disconnect was
    // refused, which the row cuts at its own width. A press on a row whose Claude asks a question
    // shows Claude's screen as a terminal, where the reader answers it. Disconnect asks first when
    // it ends running sessions.

    import CloseQuestion from '$lib/ui/controls/confirm/CloseQuestion.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import Menu from '$lib/ui/menu/Menu.svelte';
    import type { MenuItem } from '$lib/ui/menu/menu-items';
    import TreeItem from '$lib/ui/tree/TreeItem.svelte';
    import TreeSection from '$lib/ui/tree/TreeSection.svelte';
    import TreeView from '$lib/ui/tree/TreeView.svelte';
    import type { TreeNav } from '$lib/ui/tree/tree-keys';
    import { useState } from '$lib/state/client/use';
    import { t } from '$lib/state/shared/words/text';
    import { nameOf } from '$lib/state/sources/explorer/file-type';
    import type { RemoteOwner } from '$lib/state/system/machine/usage/remote-folders.svelte';
    import type { RemoteFolder } from '$lib/state/system/machine/usage/usage';
    import {
        foldersLeft,
        remoteQuestion,
        remoteStanding
    } from '$lib/state/system/machine/usage/remote-words';

    type Props = {
        account: RemoteOwner;
        folders: RemoteFolder[];
        /** Draw Add folder, and why the last folder was not added. */
        adds?: boolean;
        open: boolean;
        ontoggle: () => void;
    };

    let { account, folders, adds = false, open, ontoggle }: Props = $props();

    const {
        fs,
        terminals: { showTerminal },
        usageRefresh: { remote }
    } = useState();

    /** The list's last choice, told apart from a folder's path, which starts with a slash. */
    const OTHER = 'other';

    const rows = $derived([
        { id: 'head', parent: null, open },
        ...(open ? folders.map((one) => ({ id: one.folder, parent: 'head' })) : [])
    ]);
    const left = $derived(foldersLeft(fs.workspaces().folders, folders));
    const choices = $derived<MenuItem[]>([
        ...left.map((one) => ({ id: one.dir, label: one.name ?? one.key, title: one.dir })),
        { id: OTHER, label: t('usage.remote_other'), rule: left.length > 0 }
    ]);
    const addRefused = $derived(adds ? remote.addRefusal(account) : '');

    /** The Disconnect the reader is asked about, or null. */
    let asked = $state.raw<{ terminal: string; message: string } | null>(null);

    /** A folder's name, or its path for the root, which has none. */
    function named(folder: string): string {
        return nameOf(folder) || folder;
    }

    async function add(choice: string): Promise<void> {
        const refused =
            choice === OTHER
                ? await remote.connectOther(account)
                : await remote.connect(account, choice);
        if (refused && !open) ontoggle();
    }

    function press(one: RemoteFolder): void {
        const message = remoteQuestion(one, named(one.folder));
        if (message === null) void remote.disconnect(account, one.terminal);
        else asked = { terminal: one.terminal, message };
    }

    function confirmed(): void {
        const held = asked;
        asked = null;
        if (held !== null) void remote.disconnect(account, held.terminal);
    }
</script>

{#snippet adder(tabindex: number)}
    <Menu
        label={t('usage.remote_add')}
        glyph="folder_add"
        compact
        placement="down"
        align="right"
        {tabindex}
        turning={remote.adding(account)}
        waiting={remote.adding(account)}
        items={choices}
        onpick={(choice: string) => void add(choice)}
    />
{/snippet}

<TreeView label={t('usage.remote')} {rows} ontoggle={() => ontoggle()}>
    {#snippet children(nav: TreeNav)}
        <TreeSection
            label={t('usage.remote')}
            id="head"
            {nav}
            depth={1}
            count={folders.length === 0 ? undefined : folders.length}
            actions={adds ? adder : undefined}
            showActions
            {open}
            {ontoggle}
            noTopLine
        >
            {#if addRefused !== ''}
                <li class="said" role="none">{addRefused}</li>
            {/if}
            {#each folders as one (one.folder)}
                {@const name = named(one.folder)}
                {@const refused = remote.endRefusal(account, one)}
                {@const standing = remoteStanding(one)}
                {@const said = refused === '' ? standing.words : refused}
                {@const reason = refused !== '' || one.state === 'ended'}
                {@const ending = remote.ending(one)}
                <li role="none" data-remote-folder={one.folder}>
                    <TreeItem
                        label={name}
                        name={`${name} ${said}`}
                        id={one.folder}
                        {nav}
                        level={2}
                        depth={2}
                        title={reason ? `${one.folder}\n${said}` : one.folder}
                        onclick={one.state === 'asking'
                            ? () => showTerminal(one.terminal, '', false)
                            : undefined}
                        showActions={ending}
                    >
                        {#snippet words()}
                            <span class="words">
                                <span class="dot" style={`--tone: var(--c-${standing.tone})`}
                                ></span>
                                <span class="name">{name}</span>
                            </span>
                        {/snippet}
                        {#snippet end()}
                            <span
                                class="state"
                                style={`color: var(--c-${refused === '' ? standing.tone : 'red'}-txt)`}
                                >{said}</span
                            >
                        {/snippet}
                        {#snippet actions(tabindex: number)}
                            <ToolButton
                                compact
                                label={t('usage.remote_disconnect')}
                                glyph="dismiss"
                                {tabindex}
                                waiting={ending}
                                onclick={() => press(one)}
                            />
                        {/snippet}
                    </TreeItem>
                </li>
            {/each}
        </TreeSection>
    {/snippet}
</TreeView>

<CloseQuestion
    message={asked?.message ?? null}
    onconfirm={confirmed}
    oncancel={() => (asked = null)}
/>

<style>
    .words {
        display: flex;
        align-items: center;
        min-width: 0;
    }

    .dot {
        flex: none;
        width: 8px;
        height: 8px;
        margin-right: 6px;
        border-radius: var(--radius-pill);
        background: var(--tone);
    }

    .name {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    /* The state keeps to three fifths of the pane, which holds each state but a long reason, so a
       reason leaves the folder's name its room; the hover words give the reason whole. */
    .state {
        display: block;
        max-width: 60cqw;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    /* Why the last folder was not added, at the indent of the section's rows, one step past the
       account's. */
    .said {
        padding: 2px 8px 4px
            calc(
                var(--usage-rows) + var(--tree-indent) * var(--text-scale, 1) + 2 *
                    var(--tree-guide-gap)
            );
        color: var(--c-red-d-txt);
        font-size: var(--fs-sm);
    }
</style>
