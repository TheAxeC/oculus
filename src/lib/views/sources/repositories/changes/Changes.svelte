<script lang="ts">
    // Layer 3, partial of views/sources/repositories/Repositories.svelte. What is changed in one
    // repository, as the Changes section: a head that opens and closes with the count of every
    // changed path as a badge, and under it the change groups (Merge Changes, Staged, Changed and
    // Untracked) one step in, drawn by views/shared/changes/groups/GroupList.svelte, the part a
    // session's Changes section draws too. The section, its groups and the folders of the tree
    // mode close by their ids in the instance's list of closed rows: the section by `changes`, a
    // group by its own id and a folder by its folder id (state/sources/repositories/change-tree.ts
    // `collapsedFolds`).
    //
    // In a tab limited to a folder `git` holds the folder's changes alone and `folder` names the
    // folder, which the groups' writes take. The head carries Group by Owner, a toggle the view
    // keeps in its instance state, drawn while the repository holds a record and the tab is limited
    // to no folder (`ownable`); while it is on, the groups draw their rows under the kinds and
    // records of `owners`. A failed read of the uncut change lists (uncut-reads.svelte.ts beside
    // this file) is said on one row under the head, and the groups keep the last lists read, else
    // the channel's. While a list of the folder is cut and not yet read uncut, the head and that
    // group draw no count (state/sources/repositories/changes/limited.ts `listedCount`). The head's
    // count is that of the changes as `git.untracked_changes` shows them (`shown`); the groups get
    // git's split (`git`), which their writes read.

    import TreeSection from '$lib/ui/tree/TreeSection.svelte';
    import TreeItem from '$lib/ui/tree/TreeItem.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import type { TreeNav } from '$lib/ui/tree/tree-keys';
    import GroupList from '$lib/views/shared/changes/groups/GroupList.svelte';
    import { listedCount } from '$lib/state/sources/repositories/changes/limited';
    import { collapsedFolds } from '$lib/state/sources/repositories/change-tree';
    import type { OwnerIndex } from '$lib/state/sources/repositories/changes/owners';
    import type { GitState } from '$lib/state/client/selectors.svelte';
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
        /** Why the uncut change lists could not be read, or the empty string. */
        failure?: string;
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
        failure = ''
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
