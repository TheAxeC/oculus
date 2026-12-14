<script module lang="ts">
    // Layer 3, view registration. Repositories follows the file browser in the Explorer page's
    // group: the same roots, read as repositories rather than as folders. Its badge, its count, is
    // the number of changes over every repository of its list, each counted once; its row of
    // `counts` says where it is drawn.
    import type { ViewRegistration } from '$lib/state/workbench/navigation/registry';

    export const registration: ViewRegistration = {
        id: 'repositories',
        label: 'views.repositories',
        glyph: 'views.repositories_glyph',
        group: 'explorer',
        order: 1,
        badge: (client) => client.railBadges.repositoriesBadge(),
        countPart: (client) => ({ count: client.railBadges.repositoriesCount() })
    };
</script>

<script lang="ts">
    // Layer 3, view. VS Code's Source Control, one repository at a time: the Repositories section
    // listing the repositories of the workspace, each named by the last folder of its top or, where
    // two share it, by its last two, and under it the one chosen, with its commit box, its changes,
    // its graph, its stashes, its tags, its branches and its worktrees.
    //
    // The list holds repositories only, one row each: the folders of the workspace that are
    // repositories, the repositories found below them and the folders projects are cloned into.
    // Roots of the `git` channel that lie in one repository (a folder of the workspace inside the
    // hub's repository) are that repository's row, shown by the root that is its top folder. A
    // folder that is no repository or is gone has no row, and neither has a session's workspace (an
    // agent's worktree of a listed repository shows in that repository's Worktrees section). A
    // repository whose read failed keeps its row, and each row carries the few words and tone its
    // state comes to (views/shared/changes/repo-shape.ts). A repository that went quiet is a fact
    // about that repository, so the view neither drops it from the list nor hands itself to another
    // one, and repositories/repo/Repo.svelte draws the one sentence that state comes to in place of
    // the sections.
    //
    // Which repository is shown, which sections and folders are closed, which commit of the graph
    // is open, the mode and the request the Branch control of a row makes for the Branches section
    // to open are the instance's own state, so the view comes back as it was left after a tab
    // switch, and a repository the list no longer offers hands the view to the first one it does.
    //
    // The header holds, whatever the state, a toggle between the list and the tree mode of the
    // changes (View as Tree, View as List; the list is the start) before its `...` menu (in the
    // pane strip, groups of the strip's one `...`), which holds what VS Code's does: Pull, Push,
    // Fetch, Sync and Publish Branch; the three stashes; Create Tag and Push Tags. What asks first
    // is asked here, in the one confirm dialog or, for what needs words typed, in the prompt, and a
    // yes presses through state/sources/repositories/repositories.svelte.ts, which holds which
    // roots have a write in flight and what the last write on each answered.
    //
    // The state is the channel's, pushed, so nothing here polls: a commit made in a terminal moves
    // the sections within the watcher's two seconds. A diff, a page of the graph and a commit's
    // files are text rather than state and are read when a pane or a section asks for them.
    //
    // A repository row's right-click menu starts a shell in the repository through the store, as a
    // worktree's terminal control does, reveals its folder in Finder, or in the file manager off
    // macOS, through the open endpoint, and closes it or every other one. A reveal the platform's
    // program refused is said on one line over the list until the next one.
    //
    // A tab a workbench limited to a folder lists the repositories inside the folder and the one
    // that holds it, so a project folder of the hub lists the hub's repository, with the line "In
    // root/folder" and the control that lists every repository again. Of a repository that holds
    // the folder it lists only the changes under the folder (state/sources/repositories/changes/
    // limited.ts), in its Changes, its counts and its row's count, and the Changes section's
    // writes and the commit box act on those alone. The Changes of the repository shown, and of
    // each one limited to the folder, cover every changed path: where the channel cut a change
    // list at 200, the tab reads the lists uncut (changes/uncut-reads.svelte.ts). The rail's badge
    // stays the count of the whole workspace. Group by Owner, in the head of the Changes section,
    // is the instance's state too (`owner`). A row's count and the folds the tab keeps are those of
    // the changes as `git.untracked_changes` shows them
    // (state/sources/repositories/changes/untracked.ts).
    //
    // The source controls the apps' hosts created (`oculus.scm.createSourceControl`) are rows of
    // the same list, after the repositories, with the count their host gives as a badge; the one
    // pressed is shown in place of the repository (apps/AppSource.svelte), and the count of every
    // control is added to the view's count. Which control is shown is the instance's state too.
    //
    // A repository closed in this tab leaves its list and is never the one shown; it is a filter on
    // what this tab draws, kept in the instance's state, and the channel still carries it. Reopen
    // Closed Repositories, in the title bar and in the `...` menu while any is closed, asks which
    // in a quick pick (ui/forms/choice/QuickPick.svelte), with All Repositories after the rule
    // when more than one is closed. With every repository closed the view says so and offers the
    // same control.

    import WriteDialogs from '$lib/views/shared/writes/WriteDialogs.svelte';
    import { askWith, type Ask } from '$lib/views/shared/writes/ask';
    import type { PromptRequest } from '$lib/ui/forms/prompt';
    import { pickedStashTag } from '$lib/views/shared/changes/refs/stash-tag';
    import { askNewBranch, askSwitch } from '$lib/views/shared/changes/refs/branch-asks';
    import Empty from '$lib/ui/frame/Empty.svelte';
    import Menu from '$lib/ui/menu/Menu.svelte';
    import Pane from '$lib/ui/frame/Pane.svelte';
    import Toolbar from '$lib/ui/frame/toolbar/Toolbar.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import ListTreeToggle from '$lib/views/shared/changes/groups/ListTreeToggle.svelte';
    import FolderLine from '$lib/views/shared/links/FolderLine.svelte';
    import Repo from './repo/Repo.svelte';
    import RepoList from './RepoList.svelte';
    import AppSource from './apps/AppSource.svelte';
    import QuickPick from '$lib/ui/forms/choice/QuickPick.svelte';
    import { closedChoices } from '$lib/views/shared/changes/refs/repo-menu';
    import { viewMenu } from './menus/view-menu';
    import { toggleExpanded } from '$lib/state/sources/fs';
    import {
        limitDir,
        limitOf,
        limitedRepositories,
        withLimit
    } from '$lib/state/sources/explorer/view/limit';
    import { repositoryFolder } from '$lib/state/sources/repositories/changes/limited';
    import { ownerFoldIds } from '$lib/state/sources/repositories/changes/owner-rows';
    import {
        shownChanges,
        untrackedChanges
    } from '$lib/state/sources/repositories/changes/untracked';
    import { UncutReads } from './changes/uncut-reads.svelte';
    import { useOwnerIndex } from './changes/owner-index.svelte';
    import { repoAsks } from './repo/repo-asks';
    import type { GitState } from '$lib/state/client/selectors.svelte';
    import { servesRoot } from '$lib/state/sources/fs-transport';
    import { scmKey } from '$lib/state/system/apps/tools/scm.svelte';
    import { prunedCollapsed } from '$lib/state/sources/repositories/change-tree';
    import {
        closeOthers,
        closeRepository,
        listedView,
        publishWords,
        pullWords,
        pushWords,
        repoShape,
        repositoriesViewOf,
        reopenRepositories,
        repositoryLabels,
        shownRoot,
        syncWords,
        visibleRoots,
        type RepositoriesView
    } from '$lib/state/sources/repositories/repositories';
    import type { WorktreeStart } from '$lib/state/sources/repositories/repositories.svelte';
    import type { AgentId } from '$lib/state/sessions/agents.svelte';
    import { t } from '$lib/state/shared/words/text';
    import { instanceMap } from '$lib/state/workbench/layout';
    import type { ViewProps } from '$lib/state/workbench/navigation/registry';
    import { useState } from '$lib/state/client/use';

    const {
        fs: { roots: fsRoots, workspaces },
        repositories,
        appTools,
        selectors: { configMap, gitFor, repositories: repositoryList },
        ui: { instanceState, requestPalette, setInstanceState },
        writes: { openFolder }
    } = useState();

    let { instance }: ViewProps = $props();

    /** The folder a workbench limits this tab to, or null for a tab limited to none. */
    const folder = $derived(limitOf(instanceState(instance.id)));
    /**
     * The repositories of the list, one each; a root of one repository inside another is not a
     * second.
     */
    const groups = $derived(repositoryList());
    const every = $derived(limitedRepositories(groups, fsRoots(), folder));
    /** What the instance state keeps, each root it names as the root of its repository's row. */
    const view = $derived(listedView(repositoriesViewOf(instanceState(instance.id)), groups));
    /** The source controls the apps' hosts created, and the one this tab shows, if it still is. */
    const sources = $derived(appTools.scm.sources());
    const appSource = $derived(sources.find((one) => scmKey(one.app, one.id) === view.source));
    const roots = $derived(visibleRoots(every, view.closed));
    const labels = $derived(repositoryLabels(every, gitFor));
    const shown = $derived(shownRoot(roots, view.root));
    /** The tab's folder as a real path, which each repository's folder is read against. */
    const dir = $derived(folder === null ? null : limitDir(fsRoots(), folder));

    /** The folder of a repository the tab lists the changes of; empty for all of them. */
    function listedFolder(root: string): string {
        return repositoryFolder(gitFor(root)?.top ?? '', dir);
    }

    /** The change lists as the tab lists them, uncut for the one shown and each one limited. */
    const uncut = new UncutReads({
        roots: () => roots,
        shown: () => shown,
        gitFor,
        folderOf: listedFolder,
        get: (url: string) => fetch(url)
    });

    /** A repository's git state as the tab lists it: its folder's changes, uncut once read. */
    function stateOf(root: string): GitState | null {
        return uncut.stateOf(root);
    }

    /** Where the change groups list the files git does not track. */
    const how = $derived(untrackedChanges(configMap()));

    /** A repository's git state as its groups show it, by `git.untracked_changes`. */
    function shownOf(root: string): GitState | null {
        const state = stateOf(root);
        return state === null ? null : shownChanges(state, how);
    }

    const held = $derived(stateOf(shown));
    /** The records of the repository shown, which Group by Owner groups its changes under. */
    const records = useOwnerIndex(() => held?.top ?? '');
    const readable = $derived(held !== null && repoShape(shown, held) === 'readable');
    let asking: Ask | null = $state(null);
    let prompting: PromptRequest | null = $state(null);
    /** Whether the Reopen Closed Repositories quick pick is open. */
    let reopening = $state(false);
    /** What the last reveal of a repository's folder was refused with, or the empty string. */
    let refused = $state('');
    /** The reveals asked so far, so an answer a later one superseded is dropped. */
    let reveals = 0;

    /** Write part of what this instance remembers, keeping the rest of it as it was. */
    function patch(part: Partial<RepositoriesView>): void {
        setInstanceState(instance.id, { ...instanceMap(instanceState(instance.id)), ...part });
    }

    /** Take the folder away from this tab: it lists every repository again. */
    function clearFolder(): void {
        setInstanceState(instance.id, withLimit(instanceState(instance.id), null));
    }

    const ask = askWith((one) => (asking = one));

    /** Close a repository in this tab; the view moves to the first one left if it was shown. */
    function closeRoot(root: string): void {
        patch({ closed: closeRepository(view, root).closed });
    }

    /** Close every repository but one, which the view then shows. */
    function closeAllBut(root: string): void {
        patch({ closed: closeOthers(view, every, root).closed, root, commit: '' });
    }

    /** Reopen one closed repository, or every one for the quick pick's last row. */
    function reopen(root: string): void {
        reopening = false;
        patch({ closed: reopenRepositories(view, root).closed });
    }

    /** Ask a question given as the words it is worded in. */
    function question(words: { message: string; detail: string }, act: () => void): void {
        ask(words.message, words.detail, act);
    }

    /**
     * Open or close one section, group, folder, kind or record, dropping the closed folders, kinds
     * and records that hold no change.
     */
    function toggled(id: string): void {
        const next = toggleExpanded(view.collapsed, id);
        if (held === null) {
            patch({ collapsed: next });
            return;
        }
        const listed = shownChanges(held, how);
        const owned = ownerFoldIds(shown, listed, records.index);
        patch({ collapsed: prunedCollapsed(next, shown, listed, view.commit, owned) });
    }

    /**
     * Show a repository and ask it to open its Branches section with the focus on its head. The
     * open commit of the graph stays while the repository is the one already shown.
     */
    function showBranches(root: string): void {
        const commit = root === shown ? view.commit : '';
        const opened = view.collapsed.filter((id) => id !== 'branches');
        const target = gitFor(root);
        patch({
            root,
            commit,
            source: '',
            reveal: 'branches',
            collapsed:
                target === null
                    ? opened
                    : prunedCollapsed(opened, root, shownChanges(target, how), commit)
        });
    }

    /** The `...` menu, in VS Code's groups, holding only what the repository can do now. */
    const menu = $derived(viewMenu(view.closed.length, readable ? held : null));

    function picked(id: string, _event: MouseEvent, group?: string): void {
        if (group === 'clone') {
            requestPalette(':clone ');
            return;
        }
        if (group === 'closed') {
            reopening = true;
            return;
        }
        if (held === null) return;
        const root = shown;
        const git = held;
        if (pickedStashTag(root, id, group, { prompt, ask, repositories })) return;
        if (id === 'fetch') {
            void repositories.fetch(root);
        } else if (id === 'pull') {
            question(pullWords(git), () => void repositories.pull(root));
        } else if (id === 'push') {
            question(pushWords(git), () => void repositories.push(root));
        } else if (id === 'sync') {
            question(syncWords(git), () => void repositories.sync(root));
        } else if (id.startsWith('publish:')) {
            const remote = id.slice('publish:'.length);
            question(publishWords(git, remote), () => void repositories.publish(root, remote));
        }
    }

    function prompt(request: PromptRequest | null): void {
        prompting = request;
    }

    /** The questions asked before a worktree write or a merge back (repo/repo-asks.ts). */
    const asks = repoAsks({ ask, repositories });

    async function reveal(root: string): Promise<void> {
        reveals += 1;
        const mine = reveals;
        refused = '';
        const answer = await openFolder(root);
        if (mine !== reveals || answer.ok) return;
        refused = t('repositories.reveal_failed', answer.error ?? '');
    }
</script>

{#snippet bar()}
    <Toolbar label={t('repositories.folder_bar')}>
        <FolderLine
            text={t('repositories.in_folder', folder?.root ?? '', folder?.path ?? '')}
            clear={t('repositories.clear_scope')}
            title={t('repositories.clear_scope_title')}
            onclear={clearFolder}
        />
    </Toolbar>
{/snippet}

{#snippet tools()}
    <Toolbar label={t('views.repositories')} overflow>
        <ListTreeToggle mode={view.mode} bare onmode={(mode: 'list' | 'tree') => patch({ mode })} />
        {#if view.closed.length > 0}
            <ToolButton
                label={t('repositories.reopen_closed')}
                glyph="repositories"
                compact
                bare
                onclick={() => (reopening = true)}
            />
        {/if}
        {#if menu.length > 0}
            <span data-repo-menu>
                <Menu
                    label={t('repositories.menu')}
                    glyph="more"
                    compact
                    bare
                    placement="down"
                    align="right"
                    items={[]}
                    groups={menu}
                    onpick={picked}
                    own
                />
            </span>
        {/if}
    </Toolbar>
{/snippet}

<Pane
    title={t('views.repositories')}
    toolbar={tools}
    bar={folder !== null && folder.path !== '' ? bar : undefined}
    tinted
>
    <div class="repos" data-instance={instance.id} data-view="repositories">
        {#if every.length === 0 && sources.length === 0}
            <Empty
                message={folder !== null && !servesRoot(workspaces(), folder.root)
                    ? t('repositories.folder_gone', folder.root)
                    : t('repositories.empty')}
                glyph={t('repositories.empty_glyph')}
            />
        {:else if roots.length === 0 && sources.length === 0}
            <Empty message={t('repositories.all_closed')} glyph={t('repositories.empty_glyph')} />
        {:else}
            {#if refused !== ''}
                <Empty error message={refused} />
            {/if}
            <RepoList
                {roots}
                {labels}
                {shown}
                stateOf={shownOf}
                folderOf={listedFolder}
                collapsed={view.collapsed}
                ontoggle={toggled}
                onpick={(root: string) => patch({ root, commit: '', source: '' })}
                onbranch={showBranches}
                {ask}
                onterminal={(root: string) =>
                    void repositories.shellIn(root, root, labels[root] ?? root)}
                onreveal={(root: string) => void reveal(root)}
                onclose={closeRoot}
                oncloseothers={closeAllBut}
                {sources}
                source={view.source}
                onsource={(key: string) => patch({ source: key })}
            />
            {#if appSource !== undefined}
                {#key view.source}
                    <AppSource
                        control={appSource}
                        collapsed={view.collapsed}
                        ontoggle={toggled}
                        mode={view.mode}
                    />
                {/key}
            {:else if held !== null}
                {#key shown}
                    <Repo
                        root={shown}
                        name={labels[shown] ?? shown}
                        git={held}
                        collapsed={view.collapsed}
                        commit={view.commit}
                        ontoggle={toggled}
                        oncommit={(hash: string) => patch({ commit: hash })}
                        mode={view.mode}
                        reveal={view.reveal}
                        onrevealed={() => patch({ reveal: '' })}
                        {ask}
                        picked={view.picked}
                        onpicked={(ids: string[]) => patch({ picked: ids })}
                        onswitch={(name: string) => askSwitch(shown, name, { ask, repositories })}
                        onbranch={(name: string) =>
                            askNewBranch(shown, name, { ask, repositories })}
                        onworktree={(name: string, start: WorktreeStart) =>
                            asks.createWorktree(shown, held.worktreesDir, name, start)}
                        onremove={(path: string, label: string) =>
                            asks.removeWorktree(shown, path, label)}
                        onmerge={(branch: string, onto: string) =>
                            asks.mergeBack(shown, branch, onto)}
                        onterminal={(path: string, label: string) =>
                            void repositories.shellIn(shown, path, label)}
                        onagent={(path: string, agent: AgentId) =>
                            void repositories.agentIn(shown, path, agent)}
                        folder={listedFolder(shown)}
                        limited={folder !== null}
                        owner={view.owner}
                        onowner={() => patch({ owner: !view.owner })}
                        records={records.index}
                        failure={uncut.failure(shown)}
                    />
                {/key}
            {/if}
        {/if}
    </div>
</Pane>

{#if reopening}
    <QuickPick
        title={t('repositories.reopen_title')}
        placeholder={t('repositories.reopen_placeholder')}
        choices={closedChoices(view.closed, labels, t)}
        onpick={reopen}
        onclose={() => (reopening = false)}
    />
{/if}

<WriteDialogs
    {asking}
    {prompting}
    onask={() => (asking = null)}
    onprompt={() => (prompting = null)}
/>

<style>
    /* The icon controls of the rows draw 1px of padding round the 16px icon, and are a 20px box
       because the compact control's min-width and height are `--header-action`, with no border;
       the last part of a row (its count or status letter) sits 12px from the row's edge. The view
       fills the pane, so the repository's message line (views/shared/changes/RepoMessage.svelte)
       sits at the pane's foot. */
    .repos {
        --tree-end-inset: 12px;
        --action-pad: 1px;
        display: flex;
        flex-direction: column;
        gap: 6px;
        min-width: 0;
        min-height: 100%;
    }
</style>
