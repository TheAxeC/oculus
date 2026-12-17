<script lang="ts">
    // Layer 3, shared view part of views/sources/repositories/repo/Repo.svelte,
    // views/boards/deposits/DepositRepo.svelte and the Session view's Changes section
    // (views/shared/sessions/sections/changes/ChangesRepository.svelte), drawn by RepoBody.svelte
    // beside it. What is changed in one repository, as the Changes section: a head that opens and
    // closes with the count of every changed path as a badge, and under it the change groups (Merge
    // Changes, Staged, Changed and Untracked) one step in, drawn by
    // views/shared/changes/groups/GroupList.svelte. The section, its groups and the folders of the
    // tree mode close by their ids in the instance's list of closed rows: the section by
    // `changes`, a group by its own id and a folder by its folder id
    // (state/sources/repositories/change-tree.ts `collapsedFolds`).
    //
    // A session's section draws the groups alone, with no head of their own (`bare`), at the level
    // and the indent of the rows under its repository's row, folded by the ids its tab keeps; its
    // own head carries the count, the list and folders control and Group by Owner. Its rows open
    // their diffs as the session's (`session`), carry its mark of a file another live session holds
    // open (`mark`) and its note of the agents that changed the file (`note`), and under "Only this
    // session" the group heads write the listed paths alone (`listed`).
    //
    // In a tab limited to a folder `git` holds the folder's changes alone and `folder` names the
    // folder, which the groups' writes take. The head carries Group by Owner, a toggle the view
    // keeps in its instance state, drawn while the repository holds a record and the tab is limited
    // to no folder (`ownable`); while it is on, the groups draw their rows under the kinds and
    // records of `owners`. A failed read of the change lists (`failure`: the Repositories view's
    // uncut read, views/sources/repositories/changes/uncut-reads.svelte.ts, or the read of a
    // deposit's Changes) is said on one row under the head in the error hue, and the groups keep
    // the last lists read, else the channel's. A folder whose files the groups list that is not on
    // disk (`missing`, a deposit's code folder) is said on one such row in the muted hue. While a
    // list of the folder is cut and not yet read uncut, the head and that group draw no count
    // (state/sources/repositories/changes/limited.ts `listedCount`). The head's count is that of
    // the changes as `git.untracked_changes` shows them (`shown`); the groups get git's split
    // (`git`), which their writes read.

    import type { Snippet } from 'svelte';
    import TreeSection from '$lib/ui/tree/TreeSection.svelte';
    import TreeItem from '$lib/ui/tree/TreeItem.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import type { TreeNav } from '$lib/ui/tree/tree-keys';
    import GroupList from '$lib/views/shared/changes/groups/GroupList.svelte';
    import { listedCount } from '$lib/state/sources/repositories/changes/limited';
    import { collapsedFolds, type GroupFolds } from '$lib/state/sources/repositories/change-tree';
    import type { OwnerIndex } from '$lib/state/sources/repositories/changes/owners';
    import type { GitEntry, GitState } from '$lib/state/client/selectors.svelte';
    import { t } from '$lib/state/shared/words/text';

    type Props = {
        root: string;
        git: GitState;
        /** `git` as the groups show it, the new files placed by `git.untracked_changes`. */
        shown: GitState;
        nav: TreeNav;
        /** The section, group and folder ids the reader closed. */
        collapsed: string[];
        ontoggle: (id: string) => void;
        /** Ask before a write that loses work, in the view's own dialog. */
        ask: (message: string, detail: string, act: () => void, confirm?: string) => void;
        /** Whether the groups list their files or draw them as folders. */
        mode?: 'list' | 'tree';
        /** The ids of the rows the reader selected, which the rows' controls act on together. */
        picked: readonly string[];
        /** A press on a row: true when it only changed the selection, so the row does not open. */
        onpress: (id: string, event: MouseEvent) => boolean;
        /** The folder of the repository the tab lists; empty for the whole repository. */
        folder?: string;
        /** Whether the head offers Group by Owner. */
        ownable?: boolean;
        /** Whether Group by Owner is on. */
        owner?: boolean;
        /** Group by Owner was pressed. */
        onowner?: () => void;
        /** The repository's records while Group by Owner is on, else null. */
        owners?: OwnerIndex | null;
        /** Why the change lists could not be read, or the empty string. */
        failure?: string;
        /** That the folder whose files the groups list is not on disk, or the empty string. */
        missing?: string;
        /**
         * The groups drawn with no head of their own, at this level and indent, folded by these
         * ids and toggled through this call; absent for the section with its head.
         */
        bare?: {
            level: number;
            depth: number;
            folds: GroupFolds;
            ontoggle: (id: string) => void;
        };
        /** The session whose rows these are, whose diffs they open as its own. */
        session?: string;
        /** Drawn beside a row's path: the caller's mark of the file. */
        mark?: Snippet<[GitEntry]>;
        /** The last line of a row's tooltip: the caller's note of the file, empty for none. */
        note?: (entry: GitEntry) => string;
        /** Whether `git` holds chosen paths, which the group heads write alone. */
        listed?: boolean;
    };

    let {
        root,
        git,
        shown,
        nav,
        collapsed,
        ontoggle,
        ask,
        mode = 'list',
        picked,
        onpress,
        folder = '',
        ownable = false,
        owner = false,
        onowner,
        owners = null,
        failure = '',
        missing = '',
        bare,
        session,
        mark,
        note,
        listed = false
    }: Props = $props();

    /** The count of the head: none while a list of the folder is cut and not yet read uncut. */
    const total = $derived(listedCount(shown, folder) ?? undefined);
    const folds = $derived(collapsedFolds(collapsed, root));
</script>

{#snippet head(reach: number)}
    <ToolButton
        label={t('repositories.group_by_owner')}
        glyph="author"
        compact
        pressed={owner}
        tabindex={reach}
        onclick={() => onowner?.()}
    />
{/snippet}

{#if bare !== undefined}
    <GroupList
        {root}
        {git}
        {nav}
        level={bare.level}
        depth={bare.depth}
        {mode}
        folds={bare.folds}
        ontoggle={bare.ontoggle}
        {ask}
        {picked}
        {onpress}
        {session}
        {mark}
        {note}
        {folder}
        {listed}
        {owners}
    />
{:else}
    <div data-group="changes">
        <TreeSection
            label={t('repositories.changes')}
            id="changes"
            {nav}
            count={total}
            badge
            open={!collapsed.includes('changes')}
            ontoggle={() => ontoggle('changes')}
            actions={ownable ? head : undefined}
        >
            {#if failure !== ''}
                <li role="none" data-changes-failed>
                    <TreeItem label={failure} tone="error" depth={1} />
                </li>
            {:else if missing !== ''}
                <li role="none" data-changes-missing>
                    <TreeItem label={missing} tone="muted" depth={1} />
                </li>
            {/if}
            <GroupList
                {root}
                {git}
                {nav}
                level={2}
                depth={1}
                {mode}
                {folds}
                {ontoggle}
                {ask}
                {picked}
                {onpress}
                {folder}
                {owners}
            />
        </TreeSection>
    </div>
{/if}
