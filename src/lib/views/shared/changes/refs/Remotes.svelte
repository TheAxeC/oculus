<script lang="ts">
    // Layer 3, a section drawn by pane/RepoSections.svelte for the Repositories, Deposits and
    // Session views. The Remotes section: one row per remote of the repository with its address,
    // and after it the addresses it is pushed to where they are others, in the forms the server
    // makes, which hold no password or token (data/places/git-address.ts). A row offers Copy URL,
    // which copies the address as git takes it, Open in Browser for a remote with a web address,
    // and Remove Remote, which asks first. A remote git has no address for is its name alone,
    // with Remove Remote only.
    //
    // The last row adds a remote through a form of the view, which asks for its name, `origin` to
    // begin with while there is no remote, and its address; nothing is fetched from it. Removing
    // and adding wait while a write runs on the repository, with its running words as their hover
    // words. A pane that may not change the remotes hands no `edits` and draws neither: a deposit's
    // remote is set by the Deposits view's own Add Remote....

    import { onDestroy } from 'svelte';
    import TreeItem from '$lib/ui/tree/TreeItem.svelte';
    import TreeSection from '$lib/ui/tree/TreeSection.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import { webAddress, type GitRemote } from '$lib/state/sources/repositories/repositories';
    import { t } from '$lib/state/shared/words/text';
    import type { RefSectionProps, RemoteEdits } from './section';
    import { useState } from '$lib/state/client/use';

    /** How long Copy URL says that it copied, in milliseconds. */
    const COPIED_MS = 1300;

    type Props = RefSectionProps & {
        /** What Add Remote takes from the view; absent for a pane that may not change remotes. */
        edits?: RemoteEdits;
    };

    let { root, git, nav, open, ontoggle, ask, level = 1, edits }: Props = $props();

    const { repositories } = useState();

    const busy = $derived(repositories.busy(root));
    /** The hover words of a control that waits for the write running, and none while none runs. */
    const waiting = $derived(busy ? repositories.busyWords(root) : undefined);

    /** The remote whose address was copied last, while its button says so. */
    let copied = $state('');
    let copyTimer: ReturnType<typeof setTimeout> | undefined;
    onDestroy(() => clearTimeout(copyTimer));

    /** The addresses a row shows after the name: the one fetched from, and those pushed to. */
    function addresses({ address, push }: GitRemote): string {
        const pushed = push.join(', ');
        if (address === '' || pushed === '') return address + pushed;
        return t('repositories.remote_pushes', address, pushed);
    }

    /** A row's hover words: the name and every address whole, since the row cuts a long one. */
    function whole(remote: GitRemote): string {
        return [remote.name, addresses(remote)].filter((line) => line !== '').join('\n');
    }

    /** Put a remote's address on the clipboard; a refusal is said on the message line. */
    async function copy({ name, copy: address }: GitRemote): Promise<void> {
        try {
            await navigator.clipboard.writeText(address);
        } catch {
            repositories.say(root, t('repositories.remote_copy_refused'));
            return;
        }
        copied = name;
        clearTimeout(copyTimer);
        copyTimer = setTimeout(() => (copied = ''), COPIED_MS);
    }

    function remove({ name }: GitRemote): void {
        ask(
            t('repositories.remote_remove_confirm', name),
            t('repositories.remote_remove_detail'),
            () => void repositories.removeRemote(root, name)
        );
    }

    /** Open the form that asks a new remote's name and address, then adds it. */
    function add({ name: repository, prompt }: RemoteEdits): void {
        prompt({
            message: t('repositories.remote_add_title', repository),
            fields: [
                {
                    label: t('repositories.remote_name'),
                    value: git.remotes.length === 0 ? 'origin' : '',
                    required: true
                },
                { label: t('repositories.remote_address'), value: '', required: true }
            ],
            verb: t('repositories.remote_add'),
            act: ([name, address]) => {
                prompt(null);
                void repositories.addRemote(root, name.trim(), address.trim());
            }
        });
    }
</script>

<div data-group="remotes">
    <TreeSection
        label={t('repositories.remotes')}
        id="remotes"
        {nav}
        {level}
        count={git.remotes.length}
        badge
        {open}
        {ontoggle}
    >
        {#if git.remotes.length === 0}
            <li role="none">
                <TreeItem label={t('repositories.remotes_empty')} depth={1} tone="muted" />
            </li>
        {/if}
        {#each git.remotes as remote (remote.name)}
            {@const web = webAddress(remote.web)}
            <li role="none" data-remote={remote.name}>
                <TreeItem
                    label={remote.name}
                    id={`remote:${remote.name}`}
                    {nav}
                    level={level + 1}
                    depth={1}
                    glyph="remote_branch"
                    title={whole(remote)}
                >
                    {#snippet detail()}
                        {addresses(remote)}
                    {/snippet}
                    {#snippet actions(reach: number)}
                        {#if remote.copy !== ''}
                            <ToolButton
                                label={copied === remote.name
                                    ? t('repositories.remote_copied')
                                    : t('repositories.remote_copy')}
                                glyph="copy"
                                compact
                                tabindex={reach}
                                onclick={() => void copy(remote)}
                            />
                        {/if}
                        {#if web !== null}
                            <ToolButton
                                label={t('repositories.remote_open')}
                                glyph="launch"
                                compact
                                tabindex={reach}
                                onclick={() =>
                                    void window.open(web, '_blank', 'noopener,noreferrer')}
                            />
                        {/if}
                        {#if edits !== undefined}
                            <ToolButton
                                label={t('repositories.remote_remove')}
                                title={waiting}
                                glyph="trash"
                                compact
                                tabindex={reach}
                                disabled={busy}
                                onclick={() => remove(remote)}
                            />
                        {/if}
                    {/snippet}
                </TreeItem>
            </li>
        {/each}
        {#if edits !== undefined}
            <li role="none" data-form="remote">
                <TreeItem
                    label={t('repositories.remote_add')}
                    depth={1}
                    glyph="add"
                    tone={busy ? 'muted' : undefined}
                    title={waiting}
                    onclick={busy ? undefined : () => add(edits)}
                />
            </li>
        {/if}
    </TreeSection>
</div>
