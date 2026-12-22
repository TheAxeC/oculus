<script lang="ts">
    // Layer 3, shared view part of views/sources/repositories/repo/Repo.svelte,
    // views/boards/deposits/DepositRepo.svelte and the Session view's Changes section
    // (views/shared/sessions/sections/changes/ChangesRepository.svelte), drawn by RepoBody.svelte
    // beside it. The rows a repository pane draws between its header and its sections, one under
    // the other: the row of the commands of the folder `bar`
    // (views/shared/sessions/CommandBar.svelte) when the view hands one, the commit box
    // (views/shared/changes/CommitBox.svelte), the line saying the last fetch failed, and the line
    // of a merge, a rebase or a cherry pick in progress, with how many files are in conflict, Abort
    // and, for a rebase with none in conflict, Continue. Abort and Continue ask first in the view's
    // dialog and press the Source Control store, and wait while a write runs on the root. A
    // session's section hands, as `listed`, the paths its commit box commits under the session
    // scope (`sessions.ch_scope_session`), and, as `hidden`, how many staged files the filter
    // hides, which the box's button counts the listed files by.
    //
    // The rows are the pane's own children, with no box of their own round them, so the pane's gap
    // spaces them as it spaces its sections.

    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import Tooltip from '$lib/ui/menu/Tooltip.svelte';
    import CommandBar from '$lib/views/shared/sessions/CommandBar.svelte';
    import CommitBox from '$lib/views/shared/changes/CommitBox.svelte';
    import type { GitState } from '$lib/state/client/selectors.svelte';
    import { plural, t } from '$lib/state/shared/words/text';
    import { fetchFailureWords } from '$lib/state/workbench/navigation/status';
    import { useState } from '$lib/state/client/use';

    type Props = {
        root: string;
        git: GitState;
        /** The folder whose commands the row of commands draws; empty to draw no such row. */
        bar: string;
        /** The folder of the repository a limited tab lists; empty for the whole repository. */
        folder?: string;
        /** Why nothing can be pressed in the commit box now; empty for none. */
        held?: string;
        /** The paths the commit box commits alone; absent to commit as the repository does. */
        listed?: readonly string[];
        /** How many staged files the caller's filter hides from the box. */
        hidden?: number;
        ask: (message: string, detail: string, act: () => void, confirm?: string) => void;
    };

    let { root, git, bar, folder = '', held = '', listed, hidden = 0, ask }: Props = $props();

    const { repositories } = useState();

    const busy = $derived(repositories.busy(root));

    function abort(): void {
        const picking = git.sequence === 'cherry-picking';
        ask(
            picking ? t('repositories.abort_cherry_confirm') : t('repositories.abort_confirm'),
            picking ? t('repositories.abort_cherry_detail') : t('repositories.abort_detail'),
            () => {
                void repositories.abortMerge(root);
            }
        );
    }

    function carryOn(): void {
        ask(t('repositories.continue_confirm'), t('repositories.continue_detail'), () => {
            void repositories.continueRebase(root);
        });
    }

    /** The line that says which operation is in progress, with how many files are in conflict. */
    function sequenceWords(held: GitState): string {
        const count = held.conflicted.length;
        if (held.sequence === 'merging') return plural('repositories.merging', count, count);
        if (held.sequence === 'cherry-picking') {
            return plural('repositories.cherry_picking', count, count);
        }
        return plural('repositories.rebasing', count, count);
    }
</script>

{#if bar !== ''}
    <div class="commands">
        <CommandBar repo={bar} />
    </div>
{/if}
<div class="commit">
    <CommitBox {root} {git} {folder} {held} {listed} {hidden} />
</div>
{#if git.fetchFailure !== undefined}
    <!-- The line ssh or git wrote, whole, as the hover words. -->
    <div class="fetch-failed" data-fetch-failure>
        <Tooltip text={git.fetchFailure.line} block>
            <span>{fetchFailureWords(git.fetchFailure)}</span>
        </Tooltip>
    </div>
{/if}
{#if git.sequence !== ''}
    <div class="sequence" data-sequence={git.sequence}>
        <span class="said">
            {sequenceWords(git)}
        </span>
        {#if git.sequence === 'rebasing' && git.conflicted.length === 0}
            <ToolButton
                label={t('repositories.continue')}
                glyph="goto"
                disabled={busy}
                onclick={carryOn}
            />
        {/if}
        <ToolButton label={t('repositories.abort')} glyph="cross" disabled={busy} onclick={abort} />
    </div>
{/if}

<style>
    /* The message box and its button, 11px in from the left of the row and 12px from its right. */
    .commit {
        padding: 0 12px 0 11px;
    }

    /* The row of project commands, in line with the message box beneath it. */
    .commands {
        padding: 0 12px 0 11px;
        margin-bottom: 4px;
    }

    .sequence {
        display: flex;
        align-items: center;
        gap: 6px;
        color: var(--c-scm-conflict-txt);
        font-size: var(--fs-md);
    }

    .sequence .said {
        margin-right: auto;
    }

    /* The last failed fetch, in line with the message box above it, in the warning hue. */
    .fetch-failed {
        margin: 0;
        padding: 0 12px 0 11px;
        color: var(--c-amber-txt, var(--muted));
        font-size: var(--fs-md);
        overflow-wrap: anywhere;
    }
</style>
