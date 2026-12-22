<script module lang="ts">
    // Layer 3, view registration. The Processes view is the last view of the System page's group,
    // after History, inside the nine a chord reaches. Its badge is how many programs it lists as
    // running, the rows its table draws and the app hosts above the table that are running or
    // starting; its row of `counts` says where the count is drawn.
    import type { ViewRegistration } from '$lib/state/workbench/navigation/registry';
    import { countText } from '$lib/state/workbench/rail-badges/rail-badges';
    export const registration: ViewRegistration = {
        id: 'processes',
        label: 'views.processes',
        glyph: 'views.processes_glyph',
        group: 'views',
        order: 7,
        unique: true,
        badge: (client) => countText(client.processes.count()),
        countPart: (client) => ({ count: client.processes.count() })
    };
</script>

<script lang="ts">
    // Layer 3, view. Three kinds of group, each a section with the explorer heading
    // (ui/tree/TreeSection.svelte) over what it holds, the heading staying at the top of the pane
    // while its rows scroll and its controls drawn under the pointer or the focus, its words in
    // their own letter case, and its folded body kept in the page, hidden until found. The
    // section's words and its table stand under the heading's name. First "App programs", the
    // programs the apps run (their hosts), from the `app-hosts` channel: each row opens the output
    // the program wrote and has Stop behind a question that names the app, and Restart; the server
    // ends the program, not this view. Then one group per terminal Oculus started in tmux, its
    // heading reading "{terminal} | {n} processes" with the terminal named as the Sessions view
    // names it and Stop among its controls, which ends the terminal behind a question; it holds its
    // own table, the program it runs first and bold, with its shells folded under it, the open
    // folds of shells kept by group name in the pane's state, which drops the name of a group a
    // good read does not draw. Last the group "Other processes", the local processes whose program
    // the `processes.patterns` list names. Every group folds, its fold kept in the pane's state as
    // the app hosts' is (views/shared/card/pane-fold.ts), and every table keeps a sort of its own
    // there (`sorts`, state/system/machine/processes/ processes.ts). A table is drawn only where it
    // fits: in a pane narrower than the bound of ../narrow.svelte.ts, or narrower than a table took
    // when it last ran past its box, each process is drawn as lines (ProcessTable.svelte), so no
    // table scrolls sideways. The read comes from the `processes` channel every ten seconds while a
    // page is open; a failed read keeps the rows of the last good one under its sentence. The view
    // signals no process itself.
    import Pane from '$lib/ui/frame/Pane.svelte';
    import Empty from '$lib/ui/frame/Empty.svelte';
    import AskConfirm from '$lib/views/shared/writes/AskConfirm.svelte';
    import type { Ask } from '$lib/views/shared/writes/ask';
    import type { AppHostRow } from '$lib/state/system/apps/apps.svelte';
    import { plural, t } from '$lib/state/shared/words/text';
    import { clock } from '$lib/state/shared/words/format';
    import type { ViewProps } from '$lib/state/workbench/navigation/registry';
    import { useState } from '$lib/state/client/use';
    import { withInstanceKey } from '$lib/state/workbench/layout/instance';
    import {
        OTHER_GROUP,
        groupKey,
        groupSize,
        keptShells,
        parseProcessesState,
        pressed,
        sortOf,
        toggledShells,
        type ProcessGroup,
        type ProcessesSort
    } from '$lib/state/system/machine/processes/processes';
    import TreeSection from '$lib/ui/tree/TreeSection.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import { usePaneFold } from '$lib/views/shared/card/pane-fold';
    import AppHosts from './AppHosts.svelte';
    import ProcessTable from './ProcessTable.svelte';
    import { PaneWidth } from '../narrow.svelte';

    const {
        apps,
        entities: { sessions },
        processes,
        ui: { instanceState, setInstanceState }
    } = useState();
    let { instance }: ViewProps = $props();
    const data = $derived(processes.read());
    const arranged = $derived(processes.arranged());
    /** The sorts and the open folds as this pane holds them; they go when the tab closes. */
    const held = $derived(parseProcessesState(instanceState(instance.id)));
    /** Whether each group is open, kept in the pane's state. */
    const fold = usePaneFold();
    let asking: Ask | null = $state(null);
    /** The pane's width and whether it is narrower than its bound (../narrow.svelte.ts). */
    const pane = new PaneWidth();
    /**
     * While the tables are drawn, find whether one runs past its box (../narrow.svelte.ts); it runs
     * again whenever the rows, the folds or the sorts change.
     */
    $effect(() => {
        const drawn = [arranged.groups, arranged.matched, held.shells, held.sorts];
        if (drawn.length > 0) pane.measure();
    });

    /**
     * Sort the table under `table` by a column, the other tables' sorts and every other key of the
     * pane's state (the groups' folds) kept.
     */
    function sortBy(table: string, key: ProcessesSort['key']): void {
        const sorts = { ...held.sorts, [table]: pressed(sortOf(held, table), key) };
        setInstanceState(instance.id, withInstanceKey(instanceState(instance.id), 'sorts', sorts));
    }

    /** How many processes a terminal's group holds, in words. */
    function groupCount(group: ProcessGroup): string {
        const size = groupSize(group);
        return plural('processes.group_count', size, size);
    }

    /** Open or close a group's fold of shells, kept by the group's name with the pane's state. */
    function toggleShells(group: ProcessGroup): void {
        writeShells(toggledShells(held.shells, group.name));
    }

    /** Keep the names of the open folds with the pane's state, its other keys kept. */
    function writeShells(next: string[]): void {
        setInstanceState(instance.id, withInstanceKey(instanceState(instance.id), 'shells', next));
    }

    // The saved open folds hold only the names of groups a good read draws. They are compared only
    // after a read that listed the panes, so a failed pane list, which leaves the read with no
    // group, drops no fold, and once the sessions payload has come, which holds the terminals and
    // the session titles the groups are named by, so a group named by its id drops no fold.
    $effect(() => {
        if (data?.status !== 'ok' || !data.panes || sessions() === null) return;
        const kept = keptShells(held.shells, arranged.groups);
        if (kept.length !== held.shells.length) writeShells(kept);
    });
</script>

<Pane title={t('views.processes')} tinted>
    <div class="processes" data-instance={instance.id} bind:this={pane.box}>
        <span class="em" aria-hidden="true" bind:contentRect={pane.em}></span>
        {#if processes.hosts().length > 0}
            <AppHosts
                rows={processes.hosts()}
                onstop={(row: AppHostRow) =>
                    (asking = {
                        message: t('processes.host_stop_question', row.title),
                        detail: '',
                        act: () => void apps.stopHost(row.app)
                    })}
                onrestart={(row: AppHostRow) => void apps.restartHost(row.app)}
                onapprove={(row: AppHostRow) => apps.review(row.app)}
                onoutput={(app: string) => apps.hostOutput(app)}
            />
        {/if}
        {#if data === null}
            <Empty message={t('processes.reading')} />
        {:else}
            {#if data.updated !== ''}
                <p class="headline">{processes.head()}</p>
            {/if}
            {#if data.status === 'failed'}
                <Empty error message={t('processes.failed', data.error ?? '')} />
            {/if}
            {#if data.rows.length > 0}
                {#each arranged.groups as group (group.terminal)}
                    {@const key = groupKey(group)}
                    {#snippet stop(tabindex: number)}
                        <ToolButton
                            small
                            label={t('processes.stop')}
                            {tabindex}
                            onclick={() => (asking = processes.stopAsk(group))}
                        />
                    {/snippet}
                    <div class="group" data-terminal-group={group.terminal}>
                        <TreeSection
                            id={`terminal:${group.terminal}`}
                            label={t('processes.group', group.name, groupCount(group))}
                            name={group.name}
                            open={fold.open(key)}
                            ontoggle={() => fold.toggle(key)}
                            actions={group.stoppable ? stop : undefined}
                            showActions
                            sticky
                            keep
                            plain
                            headingCase="none"
                        >
                            <div class="scroll" class:narrow={pane.narrow} data-fit>
                                <ProcessTable
                                    {group}
                                    narrow={pane.narrow}
                                    sort={sortOf(held, key)}
                                    onsort={(column: ProcessesSort['key']) => sortBy(key, column)}
                                    open={held.shells.includes(group.name)}
                                    ontoggle={() => toggleShells(group)}
                                />
                            </div>
                        </TreeSection>
                    </div>
                {/each}
                {#if arranged.matched.length > 0}
                    <div class="group" data-other-processes>
                        <TreeSection
                            id="other-processes"
                            label={t('processes.other_title')}
                            count={arranged.matched.length}
                            open={fold.open(OTHER_GROUP)}
                            ontoggle={() => fold.toggle(OTHER_GROUP)}
                            sticky
                            keep
                            plain
                            headingCase="none"
                        >
                            <div class="scroll" class:narrow={pane.narrow} data-fit>
                                <ProcessTable
                                    group={null}
                                    narrow={pane.narrow}
                                    matched={arranged.matched}
                                    sort={sortOf(held, OTHER_GROUP)}
                                    onsort={(column: ProcessesSort['key']) =>
                                        sortBy(OTHER_GROUP, column)}
                                />
                            </div>
                        </TreeSection>
                    </div>
                {/if}
            {:else if data.status === 'ok'}
                <Empty message={t('processes.empty')} />
            {/if}
            {#if data.updated !== ''}
                <footer>{t('processes.read_at', clock(data.updated))}</footer>
            {/if}
        {/if}
    </div>
</Pane>
<AskConfirm {asking} onclose={() => (asking = null)} />

<style>
    .processes {
        display: flex;
        flex-direction: column;
        gap: 10px;
        min-width: 0;
    }

    .headline {
        margin: 0;
    }

    /* A group's table stands under its heading's name; a table wider than the pane scrolls inside
       its own box. */
    .scroll {
        min-width: 0;
        overflow-x: auto;
        padding: 4px 0 0 calc(var(--icon-box) * var(--text-scale, 1) + 12px);
    }

    /* In a narrow pane a process's lines wrap or are cut at their end, and scroll nowhere. */
    .scroll.narrow {
        overflow-x: visible;
    }

    /* The measure of 1em in the view's text: out of the flow, so it takes no gap, and drawn
       nowhere. */
    .em {
        position: absolute;
        width: 1em;
        height: 0;
        visibility: hidden;
        pointer-events: none;
        font-size: var(--fs-md);
    }

    footer {
        color: var(--muted-txt, var(--muted));
        font-size: var(--fs-sm);
    }
</style>
