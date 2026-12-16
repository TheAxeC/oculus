<script lang="ts">
    // Layer 3, partial of ../SessionSections.svelte. The Changes section of a session, headed with
    // the count of the changes its groups list: two group rows of its tree, The repository over the
    // repository it works in (ChangesRepository.svelte), whose change groups are the Repositories
    // view's own (views/shared/changes/groups/GroupList.svelte), selected by the same piece
    // (change-picks.svelte.ts there), and last "Touched, no change now" over the files the session
    // edited that hold no change now (ChangesUnchanged.svelte), drawn only when there is one. The
    // section is one stop of the focus order: the arrows walk its group rows and their rows, Left
    // and Right fold them, and the switch, the branch menu, the new-branch field and the commit box
    // are reached by Tab.
    //
    // The switch on The repository's row says which changes the groups list: under "Only this
    // session" the changes of the files the session edited, with a muted line counting the others,
    // and under "All changes" every change of the repository (session-changes.svelte.ts). The head
    // carries the control that draws the change groups as lists or as folders and, while the
    // repository holds a record, Group by Owner, both the Repositories view's own. The mode, the
    // selected change rows, the switch and Group by Owner are kept in the tab's view state (`mode`,
    // `picked`, `scope`, `owner`, ../session-sections.ts) and the group rows' folds in its folds
    // (changes-folds.ts), so each tab keeps its own and a reload keeps them. Cmd+Enter on a tracked
    // row opens its diff as the session's, beside the pane, and on an untracked row its file beside
    // the pane, a new file's row in Changes under `git.untracked_changes` mixed among them. The
    // rows the arrows walk are those of the state as that setting shows it
    // (state/sources/repositories/changes/untracked.ts `shownChanges`).

    import ListTreeToggle from '$lib/views/shared/changes/groups/ListTreeToggle.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import type { TreeNav } from '$lib/ui/tree/tree-keys';
    import type { SectionMove } from '$lib/views/shared/explorer/sections/list-drag.svelte';
    import { usePaneFold } from '$lib/views/shared/card/pane-fold';
    import { createChangePicks } from '$lib/views/shared/changes/groups/change-picks.svelte';
    import { pathGroup } from '$lib/state/sources/repositories/changes/untracked';
    import type { GroupedSession } from '$lib/state/client/selectors.svelte';
    import { t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';
    import SessionSection from '../SessionSection.svelte';
    import { changesViewOf, withChangesView, type ChangesView } from '../session-sections';
    import ChangesRepository from './ChangesRepository.svelte';
    import ChangesUnchanged from './ChangesUnchanged.svelte';
    import { useSessionChanges } from './session-changes.svelte';
    import {
        changesFolds,
        changesRows,
        foldOfRow,
        repositoryOpen,
        unchangedOpen,
        REPOSITORY_ROW,
        UNCHANGED_ROW
    } from './changes-folds';

    const {
        repositories,
        ui: { instanceState, setInstanceState }
    } = useState();

    type Props = {
        /** The tab whose state keeps the mode and the selection. */
        owner: string;
        record: GroupedSession;
        open: boolean;
        ontoggle: () => void;
        move?: SectionMove;
        /** Leave out the line across the head's top edge, for the section right under a divider. */
        noTopLine?: boolean;
    };

    let { owner, record, open, ontoggle, move, noTopLine = false }: Props = $props();

    const fold = usePaneFold();
    const folded = (id: string): boolean => !fold.open(id);

    const view = $derived(changesViewOf(instanceState(owner)));
    const changes = useSessionChanges({
        record: () => record,
        scope: () => view.scope,
        owner: () => view.owner
    });
    const workspace = $derived(record.workspace);
    const unchanged = $derived(changes.unchanged);

    const rows = $derived(
        changesRows({
            unchanged: unchanged.map((file) => file.path),
            git: changes.shown,
            root: workspace,
            mode: view.mode,
            folded,
            owners: changes.owners
        })
    );

    const picks = createChangePicks({
        rows: () => rows,
        picked: () => view.picked,
        onpicked: (ids: string[]) => keep({ picked: ids }),
        openSide: (group: string, path: string) => {
            const shown = changes.shown;
            const acts = shown === null ? group : pathGroup(shown, group, path);
            if (acts === 'untracked') repositories.openChangeBeside(workspace, acts, path);
            else repositories.openChange(workspace, acts, path, record.id);
        }
    });

    function keep(part: Partial<ChangesView>): void {
        setInstanceState(owner, withChangesView(instanceState(owner), part));
    }

    function folding(id: string): void {
        const key = foldOfRow(id, workspace);
        if (key !== null) fold.toggle(key);
    }
</script>

{#snippet modes(reach: number)}
    <ListTreeToggle
        mode={view.mode}
        tabindex={reach}
        onmode={(mode: 'list' | 'tree') => keep({ mode })}
    />
    {#if changes.ownable}
        <ToolButton
            label={t('repositories.group_by_owner')}
            glyph="author"
            compact
            pressed={view.owner}
            tabindex={reach}
            onclick={() => keep({ owner: !view.owner })}
        />
    {/if}
{/snippet}

<SessionSection
    id="changes"
    label={t('sessions.section_changes')}
    count={changes.count}
    {rows}
    {open}
    {ontoggle}
    onfold={folding}
    {move}
    more={modes}
    keymap={picks.keymap}
    onkey={picks.keyed}
    {noTopLine}
>
    {#snippet body(tree: TreeNav)}
        {@const nav = picks.keep(tree)}
        <ChangesRepository
            {record}
            {changes}
            scope={view.scope}
            onscope={(scope: 'session' | 'all') => keep({ scope })}
            {nav}
            open={repositoryOpen(folded)}
            ontoggle={() => folding(REPOSITORY_ROW)}
            mode={view.mode}
            folds={changesFolds(folded)}
            onfold={(id: string) => fold.toggle(id)}
            picked={picks.live}
            onpress={picks.pressed}
        />
        {#if unchanged.length > 0}
            <ChangesUnchanged
                recordId={record.id}
                files={unchanged}
                {workspace}
                {nav}
                open={unchangedOpen(folded)}
                ontoggle={() => folding(UNCHANGED_ROW)}
            />
        {/if}
    {/snippet}
</SessionSection>
