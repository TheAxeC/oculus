<script module lang="ts">
    // Layer 3, view registration. Deposits follows Repositories in the Explorer page's group: each
    // project's code folder and its deposit, read as repositories. Its count is the number of rows
    // with a tag among the projects whose status `deposit.shown_statuses` lists, none while
    // `audit.deposit_freshness` is off; its row of `counts` draws it on its tab and in the view
    // catalogue, and adds nothing to the Explorer rail badge. It hands the Focus
    // command center each deposit with work not pushed or behind its code folder, and each
    // reproduction behind its deposit.
    import type { ViewRegistration } from '$lib/state/workbench/navigation/registry';
    import { depositName } from './deposit-names';

    export const registration: ViewRegistration = {
        id: 'deposits',
        label: 'views.deposits',
        glyph: 'views.deposits_glyph',
        group: 'explorer',
        order: 2,
        badge: (client) => client.railBadges.depositsBadge(),
        countPart: (client) => ({ count: client.railBadges.depositsCount() }),
        attention: (client) =>
            client.railBadges.depositLines(client.deposit.rows().value ?? [], depositName)
    };
</script>

<script lang="ts">
    // Layer 3, view. The deposits of every project whose folder holds its code folder, one at a
    // time, as the Repositories view shows its repositories: the list (DepositList.svelte), one row
    // per project Show and the filter bar leave, and under it the deposit chosen
    // (DepositRepo.svelte), its mirror drawn as a repository whose working folder is the project's
    // code folder. A project is named everywhere by its short name, else its title
    // (deposit-names.ts beside it).
    //
    // Every write on a deposit goes through the Source Control store on the mirror's root. The
    // view hands its subtree a scope of the client's store of its own
    // (state/sources/repositories/repositories.svelte.ts `routed`, given through
    // state/client/use.ts `provideRepositories`) and routes each mirror's root there as the deposit
    // (state/system/deposit.svelte.ts `depositRoute`) while it is drawn, so the shared commit box,
    // change groups, Graph, menus and message line act on a deposit as they act on a repository,
    // the writes that make or send a commit going through the deposit route. A Repositories tab
    // over the same folder presses the client's own store, which routes nothing.
    //
    // Which deposit is shown, which sections are closed, which commit of the graph is open, how
    // Changes draws its files, the change rows selected, the rows closed, what Show ticks, the
    // filter bar's controls and whether the bar is shown (`filtersShown`, hidden while the state
    // holds none) are the instance's own state (`depositsViewOf`), so the view comes back as it was
    // left. A tab a workbench page or a project card made for a project is limited to that
    // project's row (`project`), with a line naming the project and the control that lists every
    // deposit again, and no New Deposit, no Toggle Filters, no Show and no filter bar.
    //
    // The toolbar is the Repositories view's (views/shared/changes/pane/ViewTools.svelte), in its
    // order: View as List or View as Tree, Reopen Closed Repositories while a row is closed, and
    // the `...` menu of the deposit shown, the Repositories view's but Clone
    // (views/shared/changes/refs/stash-tag.ts `repoMenuGroups`): Pull, Push, Fetch, Sync and
    // Publish Branch, the stashes, Create Tag and Push Tags, and Reopen Closed Repositories while a
    // row is closed. A tab limited to a project draws Fetch All before them. In a tab that lists
    // every deposit, the controls over the whole list sit on the DEPOSITS section's head
    // (DepositTools.svelte), drawn always: New Deposit, a menu of every project whose deposit is
    // not made, a pick choosing its row, shown whatever Show ticks, with Create Deposit; Fetch All,
    // which fetches every deposit with a remote and reads every row's tag again, turning while it
    // runs or a run of the deposit checks is in flight; Toggle Filters, which shows and hides the
    // filter bar, drawn pressed while the bar shows and marked with a dot while any of the bar's
    // controls is set (deposit-show.svelte.ts `set`), shown or hidden; and Show
    // (deposit-show.svelte.ts beside it), a tick per word of `deposit_statuses` and one for no
    // status, started from the primary hub's `deposit.shown_statuses`, then Needs attention. Once
    // the rows are read the section and its head are drawn whatever rows are left, the sentence
    // of a list with no row under the head. While Toggle Filters is pressed the project boards'
    // filter bar (views/shared/forms/bar/BoardBar.svelte) is drawn under the toolbar, its line 2
    // counting deposits; while it is hidden its controls narrow the list, and the sentence shown
    // when they leave no deposit says to press Toggle Filters. Showing the bar moves no focus; `/`
    // in a tab whose bar is hidden shows it as Toggle Filters does and puts the cursor in its
    // search box (deposit-show.svelte.ts `revealsSearch`).
    //
    // A row's menus (DepositList.svelte, their picks deposit-acts.ts beside it) open a shell in the
    // code folder, reveal the code folder, add a command over the project folder, close the row or
    // every other row in this tab, and run the deposit's own actions: Set HEAD as Reproduced
    // Commit, which, as Set as Reproduced Commit on a commit of the graph, opens the dialog of
    // reproduced-prompt.ts; Update GitHub Details; Publish to GitHub and Add Remote.... A reveal
    // the platform refused is said on one line over the list until the next one. A closed row
    // leaves this tab's list and is never the one shown; Reopen Closed Repositories asks which in
    // a quick pick (views/shared/changes/pane/ViewDialogs.svelte, with the view's confirm and
    // prompt), and with every row closed the view says so.
    import { askWith, type Ask } from '$lib/views/shared/writes/ask';
    import type { PromptRequest } from '$lib/ui/forms/prompt';
    import {
        pickedRemote,
        pickedStashTag,
        repoMenuGroups
    } from '$lib/views/shared/changes/refs/stash-tag';
    import { REOPEN_ALL } from '$lib/views/shared/changes/refs/repo-menu';
    import Empty from '$lib/ui/frame/Empty.svelte';
    import type { MenuItem } from '$lib/ui/menu/menu-items';
    import Pane from '$lib/ui/frame/Pane.svelte';
    import Toolbar from '$lib/ui/frame/toolbar/Toolbar.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import BoardBar from '$lib/views/shared/forms/bar/BoardBar.svelte';
    import FolderLine from '$lib/views/shared/links/FolderLine.svelte';
    import ViewDialogs from '$lib/views/shared/changes/pane/ViewDialogs.svelte';
    import ViewTools from '$lib/views/shared/changes/pane/ViewTools.svelte';
    import DepositList from './DepositList.svelte';
    import DepositRepo from './DepositRepo.svelte';
    import DepositTools from './DepositTools.svelte';
    import { createShow } from './deposit-show.svelte';
    import { depositActs } from './deposit-acts';
    import { toggleExpanded } from '$lib/state/sources/fs';
    import { dirOf, prunedCollapsed } from '$lib/state/sources/repositories/change-tree';
    import {
        shownChanges,
        untrackedChanges
    } from '$lib/state/sources/repositories/changes/untracked';
    import { repoShape, type GitGraphCommit } from '$lib/state/sources/repositories/repositories';
    import {
        depositGit,
        depositRoute,
        depositsViewOf,
        type DepositRow,
        type DepositsView
    } from '$lib/state/system/deposit.svelte';
    import { plural, t } from '$lib/state/shared/words/text';
    import { instanceMap } from '$lib/state/workbench/layout';
    import type { ViewProps } from '$lib/state/workbench/navigation/registry';
    import { provideRepositories, useState } from '$lib/state/client/use';

    const {
        commands,
        deposit: { rows: depositRows, reload, checking, changes },
        repositories: client,
        selectors: { configMap, mirrorFor, projectOf },
        ui: { instanceState, setInstanceState },
        writes
    } = useState();

    // The Source Control store of this view's subtree: a scope of the client's in which the
    // deposits' mirrors are routed, so the route never reaches a Repositories tab over the same
    // folder.
    const repositories = client.routed();
    provideRepositories(repositories);

    let { instance }: ViewProps = $props();

    const view = $derived(depositsViewOf(instanceState(instance.id)));
    const listed = $derived(depositRows());
    const every = $derived(listed.value ?? []);
    const show = createShow({ view: () => view, every: () => every, patch });
    /**
     * The rows this tab would list with none closed: the one project a workbench page or a card
     * limits it to, else the rows Show and the bar leave, and the row chosen whatever they keep.
     */
    const open = $derived(
        view.project === '' ? show.rows() : every.filter((row) => row.id === view.project)
    );
    /** The rows this tab lists: those it has not closed. */
    const rows = $derived(open.filter((row) => !view.closed.includes(row.id)));
    const shown = $derived(
        rows.find((row) => row.id === view.chosen) ??
            rows.find((row) => row.id === view.project) ??
            rows.at(0)
    );
    const git = $derived(shown?.made === true ? mirrorFor(shown.mirror) : null);
    const readable = $derived(
        shown !== undefined && git !== null && repoShape(shown.mirror, git) === 'readable'
    );
    /** The projects whose deposit is not made, which New Deposit... lists. */
    const unmade = $derived(every.filter((row) => !row.made));
    /** Each project's name, by its id, which the Reopen quick pick names a closed row by. */
    const names = $derived(Object.fromEntries(every.map((row) => [row.id, depositName(row)])));

    // Every deposit's mirror is routed as the deposit in this view's store while the view is
    // drawn, so a write the shared parts send on it goes as the deposit it is.
    $effect(() => {
        const ended = every.map((row) =>
            repositories.route(
                row.mirror,
                depositRoute(row, {
                    writes,
                    changes: () => changes(row.id).value?.code ?? [],
                    after: () => reload(row.id)
                })
            )
        );
        return () => {
            for (const end of ended) end();
        };
    });

    let asking: Ask | null = $state(null);
    let prompting: PromptRequest | null = $state(null);
    /** Set from this view's press of Fetch All until its answer. */
    let pressed = $state(false);
    /** Whether the Reopen Closed Repositories quick pick is open. */
    let reopening = $state(false);
    /** What the last reveal of a code folder was refused with, or the empty string. */
    let refused = $state('');
    /** The reveals asked so far, so an answer a later one superseded is dropped. */
    let reveals = 0;

    /** Write part of what this instance remembers, keeping the rest of it as it was. */
    function patch(part: Partial<DepositsView>): void {
        setInstanceState(instance.id, { ...instanceMap(instanceState(instance.id)), ...part });
    }

    const ask = askWith((one) => (asking = one));

    function prompt(request: PromptRequest | null): void {
        prompting = request;
    }

    /** The changes of the deposit shown as its groups show them, or null before they are read. */
    function shownState(): ReturnType<typeof shownChanges> | null {
        if (shown === undefined || git === null) return null;
        const held = depositGit(git, changes(shown.id).value?.code ?? null);
        return shownChanges(held, untrackedChanges(configMap()));
    }

    /**
     * Open or close one section, group or folder, dropping the closed folders that hold no change,
     * as the Repositories view drops them.
     */
    function toggled(id: string): void {
        const next = toggleExpanded(view.collapsed, id);
        const state = shownState();
        if (shown === undefined || state === null) {
            patch({ collapsed: next });
            return;
        }
        patch({ collapsed: prunedCollapsed(next, shown.mirror, state, view.commit) });
    }

    /** Show a row's deposit, and the open commit only while it is the one already shown. */
    function choose(id: string): void {
        patch({ chosen: id, commit: id === shown?.id ? view.commit : '' });
    }

    /** Show a deposit and ask it to open its Branches section with the focus on its head. */
    function showBranches(id: string): void {
        patch({
            chosen: id,
            commit: id === shown?.id ? view.commit : '',
            reveal: 'branches',
            collapsed: view.collapsed.filter((one) => one !== 'branches')
        });
    }

    /** Close a row in this tab; the view moves to the first one left if it was shown. */
    function close(id: string): void {
        if (!view.closed.includes(id)) patch({ closed: [...view.closed, id] });
    }

    /** Close every row but one, which the view then shows. */
    function closeOthers(id: string): void {
        const others = every.map((row) => row.id).filter((one) => one !== id);
        const closed = [...view.closed.filter((one) => one !== id), ...others];
        patch({ closed: [...new Set(closed)], chosen: id, commit: '' });
    }

    /** Reopen one closed row, or every one for the quick pick's last row. */
    function reopen(id: string): void {
        reopening = false;
        patch({ closed: id === REOPEN_ALL ? [] : view.closed.filter((one) => one !== id) });
    }

    /** The project folder of a row, the folder that holds its manifest; empty when unknown. */
    function folderOf(row: DepositRow): string {
        const file = projectOf(row.id)?.file ?? '';
        return file === '' ? '' : dirOf(file);
    }

    /** Fetch All; the tags and the checks it read reach the view on the `deposits` channel. */
    async function fetchAll(): Promise<void> {
        if (pressed) return;
        pressed = true;
        const answer = await writes.writeDeposit('fetchAll', '');
        pressed = false;
        if (shown !== undefined) {
            repositories.say(
                shown.mirror,
                answer.ok ? (answer.output ?? '') : (answer.error ?? '')
            );
        }
        reload(shown?.id ?? '');
    }

    /** New Deposit...'s menu: every project whose deposit is not made, by its name. */
    const newItems = $derived(
        unmade.map((row): MenuItem => ({ id: row.id, label: depositName(row) }))
    );

    /** The sentence the list's section draws while a tab of every deposit lists no row. */
    const none = $derived(
        every.length === 0
            ? { message: t('deposits.empty'), glyph: t('deposits.empty_glyph') }
            : open.length > 0
              ? { message: t('repositories.all_closed'), glyph: t('repositories.empty_glyph') }
              : view.filtersShown
                ? { message: t('deposits.none_shown'), glyph: t('deposits.empty_glyph') }
                : { message: t('deposits.none_shown_hidden'), glyph: t('deposits.empty_glyph') }
    );

    /** The name of the project `id`, read from the snapshot, for a tab limited to a project. */
    function projectName(id: string): string {
        const project = projectOf(id);
        return depositName({ id, title: project?.title ?? '', short: project?.short ?? '' });
    }

    /** The view's `...` menu: the Repositories view's but Clone, for the deposit shown. */
    const menu = $derived(repoMenuGroups(view.closed.length, readable ? git : null));

    function picked(id: string, _event: MouseEvent, group?: string): void {
        if (group === 'closed') {
            reopening = true;
            return;
        }
        if (shown === undefined || git === null || !readable) return;
        if (pickedStashTag(shown.mirror, id, group, git, { prompt, ask, repositories })) return;
        pickedRemote(shown.mirror, id, git, { ask, repositories });
    }

    async function reveal(path: string): Promise<void> {
        reveals += 1;
        const mine = reveals;
        refused = '';
        const answer = await writes.openFolder(path);
        if (mine !== reveals || answer.ok) return;
        refused = t('repositories.reveal_failed', answer.error ?? '');
    }

    /** The picks of a row's menus and Set as Reproduced Commit (deposit-acts.ts beside it). */
    const acts = depositActs({
        repositories,
        ask,
        prompt,
        reveal: (path: string) => void reveal(path),
        addCommand(row: DepositRow) {
            const folder = folderOf(row);
            if (folder !== '') commands.openForm(folder, null);
        },
        close,
        closeOthers,
        mirrorFor,
        noteOf: (id: string) => projectOf(id)?.reproduced?.note ?? ''
    });

    /** Create Deposit on a row of the list: the row is chosen, then its mirror made. */
    function create(id: string): void {
        const row = every.find((one) => one.id === id);
        if (row === undefined) return;
        patch({ chosen: id, commit: '' });
        void repositories.write(row.mirror, 'adopt');
    }
</script>

{#snippet scope()}
    <Toolbar label={t('deposits.project_bar')}>
        <FolderLine
            text={t('deposits.in_project', projectName(view.project))}
            clear={t('deposits.clear_scope')}
            title={t('deposits.clear_scope_title')}
            onclear={() => patch({ project: '' })}
        />
    </Toolbar>
{/snippet}

{#snippet filter()}
    {@const bar = show.bar()}
    <div class="bar" data-deposit-bar={instance.id}>
        <BoardBar
            filter={bar.filter}
            stats={bar.stats}
            placeholder={bar.placeholder}
            write={bar.write}
            count={(total: number) => plural('deposits.count', total, total)}
        />
    </div>
{/snippet}

{#snippet headTools(reach: number)}
    <DepositTools
        {reach}
        unmade={newItems}
        onnew={(id: string) => patch({ chosen: id, commit: '' })}
        turning={pressed || checking()}
        waiting={pressed}
        onfetch={() => void fetchAll()}
        filtersShown={view.filtersShown}
        filtersSet={show.set()}
        ontoggle={() => patch({ filtersShown: !view.filtersShown })}
        shows={show.items()}
        onshow={show.picked}
    />
{/snippet}

{#snippet tools()}
    <Toolbar label={t('views.deposits')} overflow>
        {#if view.project !== ''}
            <ToolButton
                label={t('deposits.fetch_all')}
                title={t('deposits.fetch_all_title')}
                glyph="fetch"
                small
                turning={pressed || checking()}
                disabled={pressed}
                onclick={() => void fetchAll()}
            />
        {/if}
        <ViewTools
            mode={view.mode}
            onmode={(mode: 'list' | 'tree') => patch({ mode })}
            closed={view.closed.length}
            onreopen={() => (reopening = true)}
            label={t('deposits.menu')}
            groups={menu}
            onpick={picked}
        />
    </Toolbar>
{/snippet}

<Pane
    title={t('views.deposits')}
    toolbar={tools}
    bar={view.project !== '' ? scope : view.filtersShown ? filter : undefined}
    tinted
>
    <div
        class="deposits"
        data-instance={instance.id}
        data-view="deposits"
        {...show.revealMark()}
        {@attach show.revealsSearch}
    >
        {#if listed.error !== ''}
            <Empty error message={listed.error}>
                {#snippet action()}
                    <ToolButton small label={t('deposits.retry')} onclick={() => reload('')} />
                {/snippet}
            </Empty>
        {:else if listed.value === null}
            <Empty message={t('deposits.loading')} />
        {:else if view.project !== '' && open.length === 0}
            <Empty
                message={t('deposits.project_gone', projectName(view.project))}
                glyph={t('deposits.empty_glyph')}
            />
        {:else if view.project !== '' && rows.length === 0}
            <Empty message={t('repositories.all_closed')} glyph={t('repositories.empty_glyph')} />
        {:else}
            {#if refused !== ''}
                <Empty error message={refused} />
            {/if}
            <DepositList
                {rows}
                chosen={shown?.id ?? ''}
                collapsed={view.collapsed}
                ontoggle={toggled}
                onpick={choose}
                oncreate={create}
                onmenu={acts.picked}
                onbranch={showBranches}
                {ask}
                tools={view.project === '' ? headTools : undefined}
                empty={none}
            />
            {#if shown !== undefined}
                {#key shown.id}
                    <DepositRepo
                        row={shown}
                        folder={folderOf(shown)}
                        collapsed={view.collapsed}
                        commit={view.commit}
                        mode={view.mode}
                        ontoggle={toggled}
                        oncommit={(hash: string) => patch({ commit: hash })}
                        reveal={view.reveal}
                        onrevealed={() => patch({ reveal: '' })}
                        {ask}
                        picked={view.picked}
                        onpicked={(ids: string[]) => patch({ picked: ids })}
                        onreproduce={(commit: GitGraphCommit) => acts.reproduce(shown, commit)}
                    />
                {/key}
            {/if}
        {/if}
    </div>
</Pane>

<ViewDialogs
    {reopening}
    closed={view.closed}
    {names}
    onreopen={reopen}
    oncancel={() => (reopening = false)}
    {asking}
    {prompting}
    onask={() => (asking = null)}
    onprompt={() => (prompting = null)}
/>

<style>
    /* The rows draw their controls and counts as the Repositories view's do, and the view fills
       the pane, so the deposit's message line (views/shared/changes/pane/RepoMessage.svelte) sits
       at the pane's foot. */
    .deposits {
        --tree-end-inset: 12px;
        --action-pad: 1px;
        display: flex;
        flex-direction: column;
        gap: 6px;
        min-width: 0;
        min-height: 100%;
    }

    /* The bar's box, marked with the tab's id for the `/` key (deposit-show.svelte.ts), draws no
       box of its own, so the bar lies in the pane's bar row as it would unwrapped. */
    .bar {
        display: contents;
    }
</style>
