<script lang="ts">
    // Layer 3, shared view part. The commit box, as VS Code draws it above a repository's changes:
    // the message field in a box of its own with Suggest inside it at the right, and under it one
    // button that says what the repository needs next. That button is Commit while anything is
    // staged, changed, untracked or unmerged, or a merge or a rebase is in progress; Sync Changes,
    // with the behind and ahead counts, when nothing is to commit and the branch is ahead of or
    // behind its upstream; and Publish Branch when nothing is to commit and the branch has no
    // upstream (state/sources/repositories/repositories.ts's actionButton()). Commit carries the
    // list of Commit, Commit (Amend), Commit and Push and Commit and Sync at its right end, and
    // where it cannot be pressed its hover words say why. The Repositories view and the sessions
    // Changes panel both draw this one component, so there is one commit and one message per
    // repository whichever of them it is typed in.
    //
    // The message is state/sources/repositories/repositories.svelte.ts's, per root; the commit is
    // its too, and the confirm is this component's, since the server takes a commit only
    // confirmed. Sync Changes and Publish Branch ask the questions the view's `...` menu asks.
    // Ctrl or Cmd with Enter in the field commits as the button does. The field opens one line
    // high and grows with its lines to ten and then scrolls.
    //
    // While a message is being suggested for the root, Suggest turns its glyph and its accessible
    // name is the suggestion's running words, the ones the store's `busyWords` says for it, so one
    // running action carries one sentence; every commit box of the root turns together, since
    // which roots are being suggested for is the store's.
    //
    // While a merge or a cherry pick is in progress the field starts with the message git prepared
    // for it, takes git's new message when that changes while the field still holds the one offered
    // before, is emptied again when the operation ends and the field still holds that text, and the
    // commit waits until nothing is unmerged. An amend needs no staged path and no message: with an
    // empty field it keeps the last commit's message.
    //
    // With nothing staged, Commit, Commit and Push and Commit and Sync stay pressable while
    // anything is changed or untracked, and stage every change first: the confirm names how many
    // paths it stages, the untracked ones among them, and the branch, and a yes stages the changed
    // paths, then the untracked ones, through the store's Stage All, and commits once both took. A
    // stage that fails commits nothing, and what an earlier stage took stays staged. Suggest is
    // pressable on the same rule, and with nothing staged describes what such a commit would stage
    // (server/git/commit/git-message.ts).
    //
    // In a Repositories tab limited to a folder (`folder`, a folder of the repository; `git` then
    // holds the folder's changes alone), every count, the conflicts that block and the stage-first
    // rule are the folder's: the stage takes the changed and untracked paths the tab lists, read
    // once when the confirm is asked, so the confirm counts what is staged
    // (state/sources/repositories/changes/limited.ts `commitStage`), through the store's listed
    // writes; the commit is the store's commit of the folder, which takes the staged paths under it
    // alone, and Suggest describes those. The confirm says that a path staged outside the folder
    // stays staged. Such a commit waits while a merge or a cherry pick is in progress, and while a
    // change list of the folder is cut and no full read of it has landed.
    //
    // The button, its counts and its blocks read the state as `git.untracked_changes` shows it
    // (state/sources/repositories/changes/untracked.ts `shownChanges`); the stage of a commit with
    // nothing staged reads git's split of changed and untracked paths. Under hidden that stage
    // takes the changed paths alone, its confirm names no untracked one, Suggest describes the
    // changed paths alone, and new files alone leave nothing to commit.
    //
    // A caller whose commits go another way hands that way in (`way`), as the Deposits view does
    // for a deposit's mirror, whose commit is the deposit route's Commit. The box then draws Commit
    // alone, with no list of other commits and no Sync Changes or Publish Branch; a commit with
    // nothing staged is refused in the caller's sentence (`way.nothingStaged`) and stages nothing,
    // and Suggest waits for something staged; the confirm's question is the box's and its detail
    // the caller's, and a yes runs the caller's commit, which empties the field once it went
    // through. Such a box reads the state as sent, whatever `git.untracked_changes` says.

    import { untrack } from 'svelte';
    import AskConfirm from '$lib/views/shared/writes/AskConfirm.svelte';
    import type { Ask } from '$lib/views/shared/writes/ask';
    import Menu from '$lib/ui/menu/Menu.svelte';
    import type { MenuItem } from '$lib/ui/menu/menu-items';
    import TextArea from '$lib/ui/forms/TextArea.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import type { CommitHow } from '$lib/state/sources/repositories/repositories.svelte';
    import Glyph from '$lib/ui/display/Glyph.svelte';
    import {
        actionButton,
        checkedOutBranch,
        cutGroups,
        messageRows,
        preparedMessage,
        publishWords,
        syncWords,
        upstreamOf
    } from '$lib/state/sources/repositories/repositories';
    import { commitStage } from '$lib/state/sources/repositories/changes/limited';
    import {
        shownChanges,
        untrackedChanges
    } from '$lib/state/sources/repositories/changes/untracked';
    import type { GitState } from '$lib/state/client/selectors.svelte';
    import { plural, t } from '$lib/state/shared/words/text';
    import { followPrepared } from './prepared-message';
    import { useState } from '$lib/state/client/use';

    /** A commit made another way than the git route's: its action and its own words. */
    type CommitWay = {
        /** Commit what is staged with `message`; true once it went through. */
        commit: (message: string) => Promise<boolean>;
        /** Why a commit with nothing staged is refused. */
        nothingStaged: string;
        /** The words under the confirm's question. */
        detail: string;
    };

    type Props = {
        root: string;
        git: GitState;
        /** The folder of the repository a limited tab lists; empty for the whole repository. */
        folder?: string;
        way?: CommitWay;
    };

    let { root, git, folder = '', way }: Props = $props();

    const { repositories, selectors } = useState();

    /** `git.untracked_changes`, which a box committing another way does not read. */
    const listing = $derived(way === undefined ? untrackedChanges(selectors.configMap()) : null);
    /** The state as the change groups show it, which the button and its counts read. */
    const shown = $derived(shownChanges(git, listing));

    let asking: Ask | null = $state(null);
    /** The merge message already put in the field, so a cleared field is not filled again. */
    let offered = '';

    const message = $derived(repositories.message(root));
    const busy = $derived(repositories.busy(root));
    const suggesting = $derived(repositories.suggesting(root));
    const unmerged = $derived(git.conflicted.length);
    const upstream = $derived(upstreamOf(git));
    const tracked = $derived(git.upstream === true && upstream !== '');
    const action = $derived(way === undefined ? actionButton(shown) : 'commit');
    const branch = $derived(checkedOutBranch(git));
    const placeholder = $derived(
        branch === '' ? t('git.commit_placeholder_bare') : t('git.commit_placeholder', branch)
    );

    // A merge or a cherry pick in progress fills the field with git's prepared message and empties
    // it when the operation ends, while the field holds the message offered (prepared-message.ts).
    $effect(() => {
        const prepared = preparedMessage(git);
        const held = untrack(() => repositories.message(root));
        const followed = followPrepared(prepared, offered, held);
        if (followed.put !== null) repositories.setMessage(root, followed.put);
        offered = followed.offered;
    });

    /** Whether nothing is staged, so a commit stages every change first. */
    const unstaged = $derived(git.staged.length === 0);
    /** How many changed and untracked paths a commit with nothing staged stages. */
    const pending = $derived(shown.held.changes + shown.held.untracked);

    /** Why a commit made this way cannot be made now, or the empty string when it can. */
    function blocked(how: CommitHow): string {
        if (busy) return repositories.busyWords(root);
        if (unmerged > 0) return plural('git.commit_unmerged', unmerged, unmerged);
        if (folder !== '' && (git.sequence === 'merging' || git.sequence === 'cherry-picking')) {
            return t('git.commit_folder_sequence');
        }
        if (folder !== '' && cutGroups(shown).length > 0) return t('git.commit_folder_cut');
        if ((how === 'push' || how === 'sync') && !tracked) return t('git.push_none');
        if (how === 'amend') return git.log.length === 0 ? t('git.amend_none') : '';
        if (unstaged && way !== undefined) return way.nothingStaged;
        if (unstaged && pending === 0) return t('git.commit_none');
        if (message.trim() === '') return t('git.commit_empty');
        return '';
    }

    const choices = $derived<MenuItem[]>(
        (['commit', 'amend', 'push', 'sync'] as const).map((how) => ({
            id: how,
            label: wordsOf(how),
            title: blocked(how) === '' ? undefined : blocked(how)
        }))
    );

    /** The words of one way to commit. */
    function wordsOf(how: CommitHow): string {
        if (how === 'amend') return t('git.commit_amend');
        if (how === 'push') return t('git.commit_push');
        if (how === 'sync') return t('git.commit_sync');
        return t('git.commit');
    }

    /** Ask before the commit, in words naming what it will do. */
    function commit(how: CommitHow): void {
        if (blocked(how) !== '') return;
        const count = git.staged.length;
        if (way !== undefined) {
            asking = {
                message: plural('git.commit_confirm', count, count, git.branch),
                detail: way.detail,
                act: () => void committedWay(way)
            };
            return;
        }
        const staging = unstaged && how !== 'amend';
        const plan = commitStage(git, folder, listing);
        const changed = staging ? plan.changed : 0;
        const untracked = staging ? plan.untracked : 0;
        let question = plural('git.commit_confirm', count, count, git.branch);
        let detail = t('git.commit_detail');
        if (how === 'amend') {
            question = t('git.amend_confirm', git.branch);
            detail = message.trim() === '' ? t('git.amend_keep') : t('git.amend_detail');
        } else if (staging) {
            question = stageQuestion(how, changed, untracked);
        } else if (how === 'push') {
            question = plural('git.commit_push_confirm', count, count, git.branch, upstream);
        } else if (how === 'sync') {
            question = plural('git.commit_sync_confirm', count, count, git.branch, upstream);
        }
        asking = {
            message: question,
            detail: folder === '' ? detail : `${detail} ${t('git.commit_folder_detail', folder)}`,
            act: () => void stageAndCommit(how, changed, untracked, plan.paths)
        };
    }

    /**
     * The question of a commit with nothing staged: how many paths it stages, the untracked ones
     * among them, and the branch, with the upstream for a push or a sync.
     */
    function stageQuestion(how: CommitHow, changed: number, untracked: number): string {
        const all = changed + untracked;
        if (untracked === 0) {
            if (how === 'push') {
                return plural('git.commit_stage_push_confirm', all, all, git.branch, upstream);
            }
            if (how === 'sync') {
                return plural('git.commit_stage_sync_confirm', all, all, git.branch, upstream);
            }
            return plural('git.commit_stage_confirm', all, all, git.branch);
        }
        const args = [all, untracked, git.branch, upstream] as const;
        if (how === 'push') return plural('git.commit_stage_untracked_push_confirm', all, ...args);
        if (how === 'sync') return plural('git.commit_stage_untracked_sync_confirm', all, ...args);
        return plural('git.commit_stage_untracked_confirm', all, ...args);
    }

    /**
     * Stage what a commit with nothing staged takes, the changed paths and then the untracked ones,
     * each through the store's Stage All, or in a limited tab the `paths` read when the confirm was
     * asked, and commit once every stage took. A stage that fails commits nothing: the store says
     * its failure, and what an earlier stage took stays staged.
     */
    async function stageAndCommit(
        how: CommitHow,
        changed: number,
        untracked: number,
        paths: { changed: string[]; untracked: string[] } | null
    ): Promise<void> {
        if (changed > 0 && !(await stageGroup('changed', paths?.changed))) return;
        if (untracked > 0 && !(await stageGroup('untracked', paths?.untracked))) return;
        if (folder === '') await repositories.commit(root, how, message);
        else await repositories.commitFolder(root, folder, how, message);
    }

    /** Stage a group whole, or the paths `listed` of it, answering whether it took. */
    function stageGroup(group: 'changed' | 'untracked', listed?: string[]): Promise<boolean> {
        if (listed === undefined) return repositories.stageAll(root, group);
        return repositories.stageListed(root, group, folder, listed);
    }

    /** Suggest a message for what a commit made now would take, new files left out under hidden. */
    function suggest(): void {
        const untracked = listing !== 'hidden';
        if (folder === '') void repositories.suggest(root, untracked);
        else void repositories.suggestFolder(root, folder, untracked);
    }

    /** Commit the caller's way, and empty the field once the commit went through. */
    async function committedWay(held: CommitWay): Promise<void> {
        if (await held.commit(message)) repositories.setMessage(root, '');
    }

    /** Ask the question of a sync or a publish, then run the write on a yes. */
    function ask(words: { message: string; detail: string }, act: () => void): void {
        asking = { message: words.message, detail: words.detail, act };
    }

    /** Press the one button: the commit, the sync or the publish it stands for. */
    function pressed(): void {
        if (action === 'sync') ask(syncWords(git), () => void repositories.sync(root));
        else if (action === 'publish') {
            const remote = git.remotes[0];
            ask(publishWords(git, remote), () => void repositories.publish(root, remote));
        } else commit('commit');
    }

    /** Ctrl or Cmd with Enter commits, as it does in VS Code's box. */
    function keyed(event: KeyboardEvent): void {
        if (event.key !== 'Enter' || !(event.ctrlKey || event.metaKey)) return;
        event.preventDefault();
        commit('commit');
    }
</script>

<div class="commit" data-commit-box={root}>
    <div class="box">
        <div class="field">
            <TextArea
                value={message}
                label={t('git.commit_label')}
                {placeholder}
                rows={messageRows(message)}
                size="tree"
                grow={{ min: 1, max: 10 }}
                bare
                oninput={(next: string) => repositories.setMessage(root, next)}
                onkeydown={keyed}
            />
        </div>
        <div class="tools">
            <ToolButton
                label={suggesting ? t('git.running_suggest') : t('git.suggest')}
                title={t('git.suggest')}
                glyph="spark"
                turning={suggesting}
                compact
                bare
                disabled={busy || suggesting || (unstaged && (way !== undefined || pending === 0))}
                onclick={suggest}
            />
        </div>
    </div>
    <div class="acts">
        {#if action === 'sync'}
            <ToolButton
                label={t('repositories.sync_changes')}
                title={busy ? repositories.busyWords(root) : undefined}
                glyph="sync"
                primary
                disabled={busy}
                onclick={pressed}
            >
                {t('repositories.sync_changes')}
                {#if git.behind > 0}
                    <span class="count"><Glyph name="behind" />{git.behind}</span>
                {/if}
                {#if git.ahead > 0}
                    <span class="count"><Glyph name="ahead" />{git.ahead}</span>
                {/if}
            </ToolButton>
        {:else if action === 'publish'}
            <ToolButton
                label={t('repositories.publish')}
                title={busy ? repositories.busyWords(root) : undefined}
                glyph="publish"
                primary
                disabled={busy}
                onclick={pressed}
            />
        {:else}
            <ToolButton
                label={t('git.commit')}
                title={blocked('commit') === '' ? t('git.commit_title') : blocked('commit')}
                glyph="check"
                primary
                joined={way === undefined}
                disabled={blocked('commit') !== ''}
                onclick={pressed}
            />
            {#if way === undefined}
                <Menu
                    label={t('git.commit_more')}
                    glyph="disclosure"
                    compact
                    primary
                    placement="down"
                    align="right"
                    items={choices}
                    onpick={(id: string) => commit(id as CommitHow)}
                />
            {/if}
        {/if}
    </div>
</div>

<AskConfirm {asking} onclose={() => (asking = null)} />

<style>
    .commit {
        display: flex;
        flex-direction: column;
        gap: 4px;
        min-width: 0;
    }

    .box {
        display: flex;
        align-items: flex-start;
        min-width: 0;
        border: 1px solid var(--line);
        border-radius: var(--input-radius);
        background: var(--panel);
    }

    :global(body.wall) .box {
        background: transparent;
    }

    .box:focus-within {
        border-color: var(--accent);
    }

    /* Under body.rice the box is the terminal form of a field, as TextArea draws one: a line at
       its left, no radius, no fill. The field in it is TextArea's bare one, which takes the mono
       font there while the option `rice.monospace` is on. The line takes the accent while the
       field holds the focus. */
    :global(body.rice) .box {
        border: 0;
        border-left: 1px solid var(--line);
        border-radius: 0;
        background: none;
    }

    :global(body.rice) .box:focus-within {
        border-left-color: var(--accent);
    }

    .field {
        flex: 1 1 auto;
        min-width: 0;
        padding: 3px 0 3px 6px;
    }

    .tools {
        display: flex;
        flex: none;
        padding: 1px 3px 1px 1px;
    }

    /* The button takes the box's width less its dropdown part, which keeps its own: the button's
       wrapper is as wide as its column, and a lone button (Sync Changes, Publish Branch) has the
       whole row. */
    .acts {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        align-items: stretch;
        min-width: 0;
    }

    /* Top-aligned in the label's line, so the counts add nothing to the button's 16px line. */
    .count {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        margin-left: 4px;
        vertical-align: top;
    }
</style>
