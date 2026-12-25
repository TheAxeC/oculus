<script lang="ts">
    // Layer 3, view partial of graph/Graph.svelte. The Graph section head's actions: Go to Current
    // History Item while the repository has a commit, Fetch, and Pull and Push for a branch with an
    // upstream or Publish Branch for one that can be published, each write behind the question the
    // `...` menu's item asks and none offered while a write runs; Push at 0 commits ahead reads the
    // count again first, as the menu's does (refs/stash-tag.ts `askPush`). On a deposit's mirror
    // the Source Control store sends Push and Publish Branch through the deposit route, as the
    // view's `...` menu's are sent there (state/system/deposit.svelte.ts `depositRoute`).

    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import {
        canPublish,
        noCommitYet,
        upstreamOf
    } from '$lib/state/sources/repositories/repositories';
    import {
        publishRemotes,
        publishWords,
        pullWords,
        type Words
    } from '$lib/state/sources/repositories/questions';
    import { askPush } from '../refs/stash-tag';
    import type { GitState } from '$lib/state/client/selectors.svelte';
    import { t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';

    type Props = {
        root: string;
        git: GitState;
        /** Whether a write is in flight on the repository. */
        busy: boolean;
        /** The tab index the section head hands its actions. */
        reach: number;
        /** Ask a question, then run what it is about on a yes. */
        ask: (message: string, detail: string, act: () => void, confirm?: string) => void;
        /** Scroll HEAD's row into view and put the focus on it. */
        ongoto: () => void;
    };

    let { root, git, busy, reach, ask, ongoto }: Props = $props();

    const { repositories } = useState();

    /** The hover words of a write while one runs. */
    const sendTitle = $derived(busy ? repositories.busyWords(root) : undefined);

    /** Whether the branch has an upstream to pull from and push to. */
    const tracked = $derived(git.upstream === true && upstreamOf(git) !== '');

    /** Ask a question, then run the write it names. */
    function question(words: Words, act: () => void): void {
        ask(words.message, words.detail, act);
    }
</script>

{#if !noCommitYet(git)}
    <ToolButton
        label={t('repositories.goto_current')}
        glyph="goto_current"
        compact
        tabindex={reach}
        onclick={ongoto}
    />
{/if}
<ToolButton
    label={t('repositories.fetch')}
    title={busy ? repositories.busyWords(root) : undefined}
    glyph="fetch"
    compact
    tabindex={reach}
    disabled={busy}
    onclick={() => void repositories.fetch(root)}
/>
{#if tracked}
    <ToolButton
        label={t('repositories.pull')}
        title={busy ? repositories.busyWords(root) : undefined}
        glyph="pull"
        compact
        tabindex={reach}
        disabled={busy}
        onclick={() => question(pullWords(git), () => void repositories.pull(root))}
    />
    <ToolButton
        label={t('git.push')}
        title={sendTitle}
        glyph="push"
        compact
        tabindex={reach}
        disabled={busy}
        onclick={() => void askPush(root, git, { ask, repositories })}
    />
{:else if canPublish(git)}
    <ToolButton
        label={t('repositories.publish')}
        title={sendTitle}
        glyph="publish"
        compact
        tabindex={reach}
        disabled={busy}
        onclick={() => {
            const [remote] = publishRemotes(git);
            question(publishWords(git, remote), () => void repositories.publish(root, remote));
        }}
    />
{/if}
