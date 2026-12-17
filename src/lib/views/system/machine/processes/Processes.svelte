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
    // Layer 3, view. The processes oculus started in tmux, grouped under their terminal, each group
    // named as the Sessions view names it and headed by the program it runs with its shells folded
    // under it, the open folds kept by group name in the pane's state, which drops the name of a
    // group a good read does not draw; and the local processes whose program the
    // `processes.patterns` list names. The read comes from the `processes` channel every ten
    // seconds while a page is open; a failed read keeps the rows of the last good one under its
    // sentence. Stop ends an oculus terminal, behind a question, and the view signals no process
    // itself. Above them are the programs the apps run (their hosts), from the `app-hosts` channel:
    // each row opens the output the program wrote and has Stop behind a question that names the
    // app, and Restart; the server ends the program, not this view.
    import Pane from '$lib/ui/frame/Pane.svelte';
    import Empty from '$lib/ui/frame/Empty.svelte';
    import AskConfirm from '$lib/views/shared/writes/AskConfirm.svelte';
    import type { Ask } from '$lib/views/shared/writes/ask';
    import type { AppHostRow } from '$lib/state/system/apps/apps.svelte';
    import { t } from '$lib/state/shared/words/text';
    import { clock } from '$lib/state/shared/words/format';
    import type { ViewProps } from '$lib/state/workbench/navigation/registry';
    import { useState } from '$lib/state/client/use';
    import { withInstanceKey } from '$lib/state/workbench/layout/instance';
    import {
        keptShells,
        parseProcessesState,
        pressed,
        toggledShells,
        type ProcessGroup,
        type ProcessesSort
    } from '$lib/state/system/machine/processes/processes';
    import AppHosts from './AppHosts.svelte';
    import ProcessTable from './ProcessTable.svelte';

    const {
        apps,
        entities: { sessions },
        processes,
        ui: { instanceState, setInstanceState }
    } = useState();
    let { instance }: ViewProps = $props();
    const data = $derived(processes.read());
    const arranged = $derived(processes.arranged());
    /** The sort and the open folds as this pane holds them; they go when the tab closes. */
    const held = $derived(parseProcessesState(instanceState(instance.id)));
    const sort = $derived(held.sort);
    let asking: Ask | null = $state(null);

    /** Sort by a column, every other key of the pane's state (the app hosts' fold) kept. */
    function sortBy(key: ProcessesSort['key']): void {
        const next = pressed(sort, key);
        setInstanceState(instance.id, withInstanceKey(instanceState(instance.id), 'sort', next));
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
    <div class="processes" data-instance={instance.id}>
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
                <div class="scroll">
                    <ProcessTable
                        {arranged}
                        {sort}
                        onsort={sortBy}
                        onstop={(group: ProcessGroup) => (asking = processes.stopAsk(group))}
                        open={(group: ProcessGroup) => held.shells.includes(group.name)}
                        ontoggle={toggleShells}
                    />
                </div>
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

    /* A table wider than the pane scrolls inside its own box. */
    .scroll {
        min-width: 0;
        overflow-x: auto;
    }

    footer {
        color: var(--muted-txt, var(--muted));
        font-size: var(--fs-sm);
    }
</style>
