<script lang="ts">
    // Layer 3, partial of views/sources/repositories/Repositories.svelte. VS Code's Source Control
    // Repositories section: one row per root of the `git` channel, the chosen one drawn as the one
    // in force. Pressing a row chooses it, which the view keeps as its instance state. The section
    // folds like every other, and its rows stand one step in from its head.
    //
    // A row is views/shared/changes/refs/RepoRow.svelte, the row the Deposits view's list draws
    // too: the Branch control, the Sync control or Publish Branch, the number of changed paths as a
    // badge and the `...` menu of a readable repository, the moving line of a running action under
    // its name, and the words of a root that is no repository, is gone or whose read failed.
    //
    // While an action that says words of its own runs on any root of the repository, the row draws
    // the moving line under its name. While the section is folded the line lies the same way under
    // the word Repositories on the section's head (views/shared/changes/refs/RunningName.svelte),
    // for the first listed repository with such an action, and the head's accessible name says the
    // words. For the repository shown, the pane's message line
    // (views/shared/changes/pane/RepoMessage.svelte) says them too.
    //
    // The badge counts the changes the tab lists (`stateOf`), as `git.untracked_changes` shows
    // them, so a new file counts only where a group lists it; in a tab limited to a folder
    // (`folderOf`) a repository draws none while a change list of the folder is cut and not yet
    // read uncut (state/sources/repositories/changes/limited.ts `listedCount`).
    //
    // A row opens a right-click menu (views/shared/changes/refs/repo-menu.ts) of a shell in the
    // repository and Reveal in Finder, Open Containing Folder off macOS, then Add Command... (each
    // for a folder that is there), then Close Repository and, while more than one is listed, Close
    // Other Repositories.
    // Add Command... opens the commands store's form for a new command of the repository, the form
    // the commands bar opens; the view answers the rest: a closed repository leaves this list for
    // the tab and comes back through Reopen Closed Repositories. A readable row draws the same
    // items under its `...` control.
    //
    // The source controls of the apps' hosts follow the repositories, one row each
    // (apps/AppSourceItem.svelte); pressing one shows it in place of a repository.

    import AppSourceItem from './apps/AppSourceItem.svelte';
    import RepoRow from '$lib/views/shared/changes/refs/RepoRow.svelte';
    import RunningName from '$lib/views/shared/changes/refs/RunningName.svelte';
    import { repoPick, repoRowMenu } from '$lib/views/shared/changes/refs/repo-menu';
    import TreeSection from '$lib/ui/tree/TreeSection.svelte';
    import TreeView from '$lib/ui/tree/TreeView.svelte';
    import type { TreeNav } from '$lib/ui/tree/tree-keys';
    import { repoShape } from '$lib/state/sources/repositories/repositories';
    import { repoListRows } from '$lib/state/sources/repositories/change-tree';
    import { listedCount } from '$lib/state/sources/repositories/changes/limited';
    import type { RunningAction } from '$lib/state/sources/repositories/repositories.svelte';
    import type { GitState } from '$lib/state/client/selectors.svelte';
    import { scmKey } from '$lib/state/system/apps/tools/scm.svelte';
    import type { AppScmState } from '$lib/state/system/apps/tools/scm.svelte';
    import { plural, t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';

    type Props = {
        roots: string[];
        labels: Record<string, string>;
        shown: string;
        /** A repository's state as its change groups show it, or null before git read it. */
        stateOf: (root: string) => GitState | null;
        /** The folder of a repository the tab lists the changes of; empty for all of them. */
        folderOf: (root: string) => string;
        collapsed: string[];
        ontoggle: (id: string) => void;
        onpick: (root: string) => void;
        /** The Branch control of a row: show that repository and open its Branches section. */
        onbranch: (root: string) => void;
        /** Ask a question, then run what it is about on a yes. */
        ask: (message: string, detail: string, act: () => void) => void;
        /** A shell started in a repository's folder. */
        onterminal: (root: string) => void;
        /** A repository's folder revealed in Finder, or in the file manager off macOS. */
        onreveal: (root: string) => void;
        /** A repository closed in this tab. */
        onclose: (root: string) => void;
        /** Every other repository closed in this tab. */
        oncloseothers: (root: string) => void;
        /** The source controls the apps' hosts created, listed after the repositories. */
        sources: AppScmState[];
        /** The key of the source control the view shows, or the empty string. */
        source: string;
        /** A source control was pressed: show it in place of a repository. */
        onsource: (key: string) => void;
    };

    let {
        roots,
        labels,
        shown,
        stateOf,
        folderOf,
        collapsed,
        ontoggle,
        onpick,
        onbranch,
        ask,
        onterminal,
        onreveal,
        onclose,
        oncloseothers,
        sources,
        source,
        onsource
    }: Props = $props();

    const { commands, repositories, selectors } = useState();

    /** A pick from a repository row's menu. */
    function picked(root: string, pick: string): void {
        const asked = repoPick(pick);
        if (asked === 'terminal') onterminal(root);
        else if (asked === 'reveal') onreveal(root);
        else if (asked === 'add-command') commands.openForm(root, null);
        else if (asked === 'close') onclose(root);
        else if (asked === 'close-others') oncloseothers(root);
    }

    const rows = $derived(
        repoListRows(
            roots,
            collapsed,
            sources.map((one) => scmKey(one.app, one.id))
        )
    );

    /** The action with words of its own running on a repository, with any of its roots. */
    function runningOn(root: string): RunningAction | null {
        return repositories.running(selectors.rootsOfRepository(root));
    }

    /** The action the folded section's head shows: the first listed repository's that runs one. */
    const folded = $derived(
        collapsed.includes('repos')
            ? (roots.map(runningOn).find((one) => one !== null) ?? null)
            : null
    );
</script>

<TreeView label={t('repositories.list')} {rows} {ontoggle}>
    {#snippet children(nav: TreeNav)}
        <div data-group="repos">
            <TreeSection
                label={t('repositories.list')}
                name={folded === null
                    ? undefined
                    : t('repositories.row_running', t('repositories.list'), folded.words)}
                id="repos"
                {nav}
                count={roots.length + sources.length}
                open={!collapsed.includes('repos')}
                ontoggle={() => ontoggle('repos')}
            >
                {#snippet words()}
                    <RunningName text={t('repositories.list')} running={folded} />
                {/snippet}
                {#each roots as root (root)}
                    {@const git = stateOf(root)}
                    {@const shape = repoShape(root, git)}
                    {@const readable = shape === 'readable' && git !== null}
                    {@const count =
                        git === null || !readable ? 0 : listedCount(git, folderOf(root))}
                    <RepoRow
                        {root}
                        id={`repo:${root}`}
                        label={labels[root] ?? root}
                        title={root}
                        {nav}
                        {git}
                        {shape}
                        count={count ?? 0}
                        countTitle={plural('repositories.list_changes', count ?? 0, count ?? 0)}
                        current={root === shown}
                        running={runningOn(root)}
                        menu={repoRowMenu(
                            shape !== 'missing' && shape !== 'unplaced',
                            roots.length,
                            t
                        )}
                        more={repoRowMenu(true, roots.length, t)}
                        onpick={() => onpick(root)}
                        onmenu={(pick: string) => picked(root, pick)}
                        onbranch={() => onbranch(root)}
                        {ask}
                    />
                {/each}
                {#each sources as one (scmKey(one.app, one.id))}
                    <AppSourceItem
                        control={one}
                        {nav}
                        current={source === scmKey(one.app, one.id)}
                        onpick={() => onsource(scmKey(one.app, one.id))}
                    />
                {/each}
            </TreeSection>
        </div>
    {/snippet}
</TreeView>
