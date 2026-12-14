<script lang="ts">
    // Layer 3, partial of views/sources/repositories/Repositories.svelte. VS Code's Source Control
    // Repositories section: one row per root of the `git` channel, the chosen one drawn as the one
    // in force. Pressing a row chooses it, which the view keeps as its instance state. The section
    // folds like every other, and its rows stand one step in from its head.
    //
    // A readable repository's row carries, always drawn and at its right, the Branch control (the
    // branch's glyph and name, or for a detached HEAD the first 8 characters of HEAD's commit, cut
    // when the row is narrow, the whole name as its hover words), then the Sync control (the sync
    // glyph, the behind count and the ahead count, each with its arrow when above 0, and the
    // distance as its hover words) or, for a branch with no upstream that can be published, Publish
    // Branch, then the number of changed paths as a badge, and last the `...` menu of the row (the
    // items of its right-click menu). The branch name and the sync counts are drawn at 0.9 of the
    // row's text size and the three controls' icons at 14 px, each control in its 20 px box. In a
    // narrow row the repository's name gives way first, down to the least a row's name keeps;
    // then the branch name is cut with an ellipsis, down to its first letters; then Sync or
    // Publish drops whole. The badge and the `...` keep their room. Sync and Publish ask the
    // question the view's `...` menu asks and press through the same store call; the Branch control
    // asks the view to show the repository and open its Branches section. Branch, Sync and Publish
    // are disabled while a write runs on the repository, and say what runs as their hover words:
    // the words of the action, or Working for an action that says none.
    //
    // While an action that says words of its own runs on any root of the repository, a moving line
    // is laid along the foot of the row under the repository's name, from the name's left edge to
    // the right edge of the part of it drawn, so never under the Branch, Sync or Publish controls.
    // The row draws its name itself (`TreeItem`'s `words`) with the line inside the name's box, so
    // the width is the layout's and nothing is measured; the name's box is the row's height, so its
    // foot is the row's. The line takes no room, so nothing moves when it shows or clears, passes
    // the pointer through to the row and is drawn still under the system's reduce-motion setting.
    // It lies inside the row's button, whose children a screen reader does not reach, so the row's
    // own accessible name says the repository's name and the running words. While the section is
    // folded the line lies the same way under the word Repositories on the section's head, for the
    // first listed repository with such an action, and the head's accessible name says the words.
    // For the repository shown, the pane's message line (views/shared/changes/RepoMessage.svelte)
    // says them too.
    //
    // A root that is no repository, that is gone or whose read failed keeps its row, with the few
    // words and the tone of views/shared/changes/repo-shape.ts at its end and git's reason as
    // their hover words, so a reader sees why a root has nothing to show before choosing it.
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

    import TreeItem from '$lib/ui/tree/TreeItem.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import Glyph from '$lib/ui/display/Glyph.svelte';
    import ContextMenu from '$lib/ui/menu/ContextMenu.svelte';
    import Menu from '$lib/ui/menu/Menu.svelte';
    import Progress from '$lib/ui/display/meters/Progress.svelte';
    import AppSourceItem from './apps/AppSourceItem.svelte';
    import { repoPick, repoRowMenu } from '$lib/views/shared/changes/refs/repo-menu';
    import TreeSection from '$lib/ui/tree/TreeSection.svelte';
    import TreeView from '$lib/ui/tree/TreeView.svelte';
    import type { TreeNav } from '$lib/ui/tree/tree-keys';
    import {
        canPublish,
        publishWords,
        repoShape,
        syncWords,
        tracksUpstream
    } from '$lib/state/sources/repositories/repositories';
    import { repoListRows } from '$lib/state/sources/repositories/change-tree';
    import { listedCount } from '$lib/state/sources/repositories/changes/limited';
    import type { RunningAction } from '$lib/state/sources/repositories/repositories.svelte';
    import type { GitState } from '$lib/state/client/selectors.svelte';
    import { scmKey } from '$lib/state/system/apps/tools/scm.svelte';
    import type { AppScmState } from '$lib/state/system/apps/tools/scm.svelte';
    import { plural, t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';
    import { branchState } from '$lib/views/shared/changes/branch-state';
    import { branchOf, branchTitle } from '$lib/views/shared/changes/branch-words';
    import { shapeBadge, shapeBadgeTone } from '$lib/views/shared/changes/repo-shape';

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

    /** A row's accessible name: its own name, and the running words while an action runs. */
    function accessibleName(label: string, running: RunningAction | null): string | undefined {
        return running === null ? undefined : t('repositories.row_running', label, running.words);
    }

    function sync(root: string, git: GitState): void {
        const words = syncWords(git);
        ask(words.message, words.detail, () => void repositories.sync(root));
    }

    function publish(root: string, git: GitState): void {
        const remote = git.remotes[0];
        const words = publishWords(git, remote);
        ask(words.message, words.detail, () => void repositories.publish(root, remote));
    }
</script>

<!-- A name as a row or the section's head draws it, with the moving line of a running action
     along the foot of its box. -->
{#snippet named(text: string, running: RunningAction | null)}
    <span class="named"
        >{text}{#if running !== null}<span class="running"
                ><Progress percent={null} label={running.words} /></span
            >{/if}</span
    >
{/snippet}

<TreeView label={t('repositories.list')} {rows} {ontoggle}>
    {#snippet children(nav: TreeNav)}
        <div data-group="repos">
            <TreeSection
                label={t('repositories.list')}
                name={accessibleName(t('repositories.list'), folded)}
                id="repos"
                {nav}
                count={roots.length + sources.length}
                open={!collapsed.includes('repos')}
                ontoggle={() => ontoggle('repos')}
            >
                {#snippet words()}
                    <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                    {@render named(t('repositories.list'), folded)}
                {/snippet}
                {#each roots as root (root)}
                    {@const git = stateOf(root)}
                    {@const shape = repoShape(root, git)}
                    {@const readable = shape === 'readable' && git !== null}
                    {@const count =
                        git === null || !readable ? 0 : listedCount(git, folderOf(root))}
                    {@const running = runningOn(root)}
                    <li role="none">
                        <ContextMenu
                            label={labels[root] ?? root}
                            items={repoRowMenu(
                                shape !== 'missing' && shape !== 'unplaced',
                                roots.length,
                                t
                            )}
                            onpick={(pick: string) => picked(root, pick)}
                        >
                            <TreeItem
                                label={labels[root] ?? root}
                                name={accessibleName(labels[root] ?? root, running)}
                                id={`repo:${root}`}
                                {nav}
                                level={2}
                                depth={1}
                                glyph="repositories"
                                title={root}
                                current={root === shown}
                                count={count !== null && count > 0 ? count : undefined}
                                badge
                                countTitle={plural(
                                    'repositories.list_changes',
                                    count ?? 0,
                                    count ?? 0
                                )}
                                nameStyle="font-weight: 400"
                                showActions={readable}
                                yielding={readable}
                                onclick={() => onpick(root)}
                            >
                                {#snippet words()}
                                    <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                                    {@render named(labels[root] ?? root, running)}
                                {/snippet}
                                {#snippet actions(reach: number)}
                                    {#if git !== null && readable}
                                        {@const working = repositories.busy(root)}
                                        {@const busyWords = working
                                            ? repositories.busyWords(root)
                                            : ''}
                                        <span class="branch">
                                            <ToolButton
                                                label={branchOf(git)}
                                                title={working ? busyWords : branchTitle(git)}
                                                glyph="branch"
                                                small
                                                cut
                                                tabindex={reach}
                                                disabled={working}
                                                onclick={() => onbranch(root)}
                                            />
                                        </span>
                                        {#if tracksUpstream(git)}
                                            <span class="sync">
                                                <ToolButton
                                                    label={branchState(git)}
                                                    title={working ? busyWords : branchState(git)}
                                                    glyph="sync"
                                                    small
                                                    tabindex={reach}
                                                    disabled={working}
                                                    onclick={() => sync(root, git)}
                                                >
                                                    {#if git.behind > 0}
                                                        <span class="steps"
                                                            >{git.behind}<Glyph
                                                                name="behind"
                                                            /></span
                                                        >
                                                    {/if}
                                                    {#if git.ahead > 0}
                                                        <span class="steps"
                                                            >{git.ahead}<Glyph name="ahead" /></span
                                                        >
                                                    {/if}
                                                </ToolButton>
                                            </span>
                                        {:else if canPublish(git)}
                                            <span class="sync">
                                                <ToolButton
                                                    label={t('repositories.publish')}
                                                    title={working
                                                        ? busyWords
                                                        : t('repositories.publish')}
                                                    glyph="publish"
                                                    compact
                                                    tabindex={reach}
                                                    disabled={working}
                                                    onclick={() => publish(root, git)}
                                                />
                                            </span>
                                        {/if}
                                    {/if}
                                {/snippet}
                                {#snippet after(reach: number)}
                                    {#if git !== null && readable}
                                        <Menu
                                            label={t('ui.row_menu')}
                                            glyph="more"
                                            compact
                                            bare
                                            placement="down"
                                            align="right"
                                            items={repoRowMenu(true, roots.length, t)}
                                            tabindex={reach}
                                            onpick={(pick: string) => picked(root, pick)}
                                        />
                                    {/if}
                                {/snippet}
                                {#snippet end()}
                                    {#if !readable}
                                        <span
                                            class="shape"
                                            style={`--tone-txt: var(--c-${shapeBadgeTone(shape) ?? 'grey'}-txt)`}
                                            title={git?.error ?? undefined}
                                            >{shapeBadge(shape)}</span
                                        >
                                    {/if}
                                {/snippet}
                            </TreeItem>
                        </ContextMenu>
                    </li>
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

<style>
    /* A name the row's height tall, its words centred on the row's line as the row centres them,
       so the foot of its box is the row's foot. Its words are cut with an ellipsis here, the box
       that holds them, and the moving line is laid along that foot, as wide as the name drawn. */
    .named {
        display: block;
        position: relative;
        overflow: hidden;
        text-overflow: ellipsis;
        line-height: calc(var(--tree-row) * var(--text-scale, 1));
    }

    .running {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        display: flex;
        line-height: 0;
        pointer-events: none;
    }

    .shape {
        color: var(--tone-txt, var(--muted-txt));
    }

    /* A control of a readable row draws its icons at 14 px (the 16 px icon box times 0.875) and
       its words at 0.9 of the row's text size, in the 20 px box row/TreeActions.svelte gives it. */
    .branch,
    .sync {
        display: flex;
        min-width: 0;
        --glyph-size: calc(var(--icon-box) * var(--text-scale, 1) * 0.875);
        --tool-small-font: calc(var(--tree-font) * var(--text-scale, 1) * 0.9);
    }

    /* The Branch control is laid out at its least, its 4 px gap, its 20 px icon box and its first
       letters, and grows into the room the line has up to its whole name, so the name is cut
       before Sync or Publish, which keeps its whole box, has no room and wraps away. */
    .branch {
        flex: 1 1 calc(4px + var(--header-action) + 3ch);
        max-width: max-content;
    }

    /* Sync or Publish drawn as its icon alone keeps the whole 20 px box, as the Branch control
       does, rather than the icon and the small button's 1 px padding. */
    .sync {
        flex: none;
        --tool-small-box: var(--header-action);
    }

    .steps {
        display: inline-flex;
        align-items: center;
        gap: 1px;
        margin-left: 4px;
    }
</style>
