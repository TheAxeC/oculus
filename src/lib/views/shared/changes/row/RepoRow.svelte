<script lang="ts">
    // Layer 3, shared view part. One row of a list of repositories, VS Code's Source Control
    // Repositories section, which the Repositories view's list (views/sources/repositories/
    // RepoList.svelte) and the Deposits view's list draw: the repositories glyph, the name, the
    // chosen row drawn as the one in force, and a press choosing it.
    //
    // A readable repository's row carries, always drawn and at its right, the Branch control (the
    // branch's glyph and name, or for a detached HEAD the first 8 characters of HEAD's commit, cut
    // when the row is narrow, the whole name as its hover words), then the Sync control (the sync
    // glyph, the behind count and the ahead count, each with its arrow when above 0, and the
    // distance as its hover words) or, for a branch with no upstream that can be published, Publish
    // Branch, then the number of changed paths as a badge, then the words the caller gives that
    // give way (`gives`, the Deposits view's tag), then what the caller adds that keeps its room
    // (`tail`, the Deposits view's Create Deposit), and last the `...` menu of the row (`more`).
    // The branch name and the sync counts are drawn at 0.9 of the row's text size and the three
    // controls' icons at 14 px, each control in its 20 px box. In a narrow row the caller's words
    // that give way are cut first, with an ellipsis, down to the width of 3 characters, while the
    // name is drawn whole; then the name gives way, down to the least a row's name keeps; then the
    // branch name is cut with an ellipsis, down to its first letters; then Sync or Publish drops
    // whole. The badge, `tail` and the `...` keep their room (ui/tree/TreeItem.svelte `gives` and
    // `after`). Sync and Publish ask the question the view's `...` menu asks and press through the
    // same store call, which sends a deposit's through the deposit route; the Branch control asks
    // the view to show the repository and open its Branches section. Branch, Sync and Publish are
    // disabled while a write runs on the repository, and say what runs as their hover words: the
    // words of the action, or Working for an action that says none.
    //
    // While an action that says words of its own runs on the repository (`running`), a moving line
    // lies along the foot of the row under its name (RunningName.svelte beside it), drawn still
    // under the system's reduce-motion setting, and the row's accessible name says the name and the
    // running words, since the line lies inside the row's button, whose children a screen reader
    // does not reach.
    //
    // A root that is no repository, that is gone or whose read failed keeps its row, with the few
    // words and the tone of repo-shape.ts beside it at its end and git's reason, whole, under the
    // row's own hover words, so a reader sees why a root has nothing to show before choosing it; a
    // root with nothing to read (`shape` null, a deposit whose mirror is not made) draws none of
    // them. The row opens a right-click menu of the caller's items (`menu`).

    import type { Snippet } from 'svelte';
    import TreeItem from '$lib/ui/tree/TreeItem.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import Glyph from '$lib/ui/display/Glyph.svelte';
    import ContextMenu from '$lib/ui/menu/ContextMenu.svelte';
    import Menu from '$lib/ui/menu/Menu.svelte';
    import type { MenuItem } from '$lib/ui/menu/menu-items';
    import type { TreeNav } from '$lib/ui/tree/tree-keys';
    import RunningName from './RunningName.svelte';
    import {
        publishRemotes,
        publishWords,
        syncWords
    } from '$lib/state/sources/repositories/questions';
    import {
        canPublish,
        tracksUpstream,
        type RepoShape
    } from '$lib/state/sources/repositories/repositories';
    import type { RunningAction } from '$lib/state/sources/repositories/repositories.svelte';
    import type { GitState } from '$lib/state/client/selectors.svelte';
    import { t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';
    import { branchOf, branchTitle } from '$lib/views/shared/changes/branch-words';
    import { branchState } from './branch-state';
    import { shapeBadge, shapeBadgeTone } from './repo-shape';

    type Props = {
        /** The root the row's controls write on. */
        root: string;
        /** The tree row id. */
        id: string;
        label: string;
        /** The row's hover words. */
        title: string;
        nav: TreeNav;
        /** The repository's state, or null before git read it. */
        git: GitState | null;
        /**
         * What git read of the root, or null for a root with nothing to read, a deposit not made.
         */
        shape: RepoShape | null;
        /** The count of the badge; none drawn for 0. */
        count: number;
        countTitle: string;
        current: boolean;
        /** The action with words of its own running on the repository, or null. */
        running: RunningAction | null;
        /** The right-click menu's items. */
        menu: MenuItem[];
        /** The `...` menu's items, drawn for a readable row; null for no `...`. */
        more: MenuItem[] | null;
        onpick: () => void;
        /** A pick of the right-click or the `...` menu. */
        onmenu: (pick: string) => void;
        /** The Branch control: show the repository and open its Branches section. */
        onbranch: () => void;
        /** Ask a question, then run what it is about on a yes. */
        ask: (message: string, detail: string, act: () => void) => void;
        /** Words drawn after the badge that give way before the name, always shown. */
        gives?: Snippet;
        /** Drawn after the badge and `gives` and before the `...`, always shown. */
        tail?: Snippet<[number]>;
    };

    let {
        root,
        id,
        label,
        title,
        nav,
        git,
        shape,
        count,
        countTitle,
        current,
        running,
        menu,
        more,
        onpick,
        onmenu,
        onbranch,
        ask,
        gives,
        tail
    }: Props = $props();

    const { repositories } = useState();

    const readable = $derived(shape === 'readable' && git !== null);
    /** git's reason for a root it did not read, or null. */
    const reason = $derived(shape === null || readable ? null : (git?.error ?? null));
    const working = $derived(repositories.busy(root));
    const busyWords = $derived(working ? repositories.busyWords(root) : '');

    function sync(held: GitState): void {
        const words = syncWords(held);
        ask(words.message, words.detail, () => void repositories.sync(root));
    }

    function publish(held: GitState): void {
        const [remote] = publishRemotes(held);
        const words = publishWords(held, remote);
        ask(words.message, words.detail, () => void repositories.publish(root, remote));
    }
</script>

<li role="none">
    <ContextMenu {label} items={menu} onpick={onmenu}>
        <TreeItem
            {label}
            name={running === null
                ? undefined
                : t('repositories.row_running', label, running.words)}
            {id}
            {nav}
            level={2}
            depth={1}
            glyph="repositories"
            title={reason === null ? title : `${title}\n${reason}`}
            {current}
            count={count > 0 ? count : undefined}
            badge
            {countTitle}
            nameStyle="font-weight: 400"
            showActions={readable || tail !== undefined || gives !== undefined}
            yielding={readable}
            {gives}
            onclick={onpick}
        >
            {#snippet words()}
                <RunningName text={label} {running} />
            {/snippet}
            {#snippet actions(reach: number)}
                {#if git !== null && readable}
                    <span class="branch">
                        <ToolButton
                            label={branchOf(git)}
                            title={working ? busyWords : branchTitle(git)}
                            glyph="branch"
                            small
                            cut
                            tabindex={reach}
                            disabled={working}
                            onclick={onbranch}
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
                                onclick={() => sync(git)}
                            >
                                {#if git.behind > 0}
                                    <span class="steps">{git.behind}<Glyph name="behind" /></span>
                                {/if}
                                {#if git.ahead > 0}
                                    <span class="steps">{git.ahead}<Glyph name="ahead" /></span>
                                {/if}
                            </ToolButton>
                        </span>
                    {:else if canPublish(git)}
                        <span class="sync">
                            <ToolButton
                                label={t('repositories.publish')}
                                title={working ? busyWords : t('repositories.publish')}
                                glyph="publish"
                                compact
                                tabindex={reach}
                                disabled={working}
                                onclick={() => publish(git)}
                            />
                        </span>
                    {/if}
                {/if}
            {/snippet}
            {#snippet after(reach: number)}
                {#if tail !== undefined}
                    {@render tail(reach)}
                {/if}
                {#if readable && more !== null}
                    <Menu
                        label={t('ui.row_menu')}
                        glyph="more"
                        compact
                        bare
                        placement="down"
                        align="right"
                        items={more}
                        tabindex={reach}
                        onpick={onmenu}
                    />
                {/if}
            {/snippet}
            {#snippet end()}
                {#if shape !== null && !readable}
                    <span
                        class="shape"
                        style={`--tone-txt: var(--c-${shapeBadgeTone(shape) ?? 'grey'}-txt)`}
                        >{shapeBadge(shape)}</span
                    >
                {/if}
            {/snippet}
        </TreeItem>
    </ContextMenu>
</li>

<style>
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
