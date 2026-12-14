<script module lang="ts">
    // Layer 3, view registration. Deposits follows Repositories in the Explorer page's group: each
    // project's code folder and its deposit, read as repositories. Its count is the number of rows
    // with a tag among the projects whose status `deposit.shown_statuses` lists, none while
    // `audit.deposit_freshness` is off; its row of `counts` draws it on its tab and in the view
    // catalogue, and adds nothing to the Explorer rail badge.
    import type { ViewRegistration } from '$lib/state/workbench/navigation/registry';

    export const registration: ViewRegistration = {
        id: 'deposits',
        label: 'views.deposits',
        glyph: 'views.deposits_glyph',
        group: 'explorer',
        order: 2,
        badge: (client) => client.railBadges.depositsBadge(),
        countPart: (client) => ({ count: client.railBadges.depositsCount() })
    };
</script>

<script lang="ts">
    // Layer 3, view. The deposits of every project whose folder holds its code folder, one at a
    // time, laid out as the Repositories view lays out the repositories: the list
    // (DepositList.svelte), one row per project Show leaves, and under it the deposit chosen
    // (DepositRepo.svelte), its mirror drawn as a repository whose working folder is the project's
    // code folder. A project is named everywhere by its short name, else its title
    // (deposit-names.ts beside it).
    //
    // Which deposit is shown, which sections are closed, which commit of the graph is open, how
    // Changes draws its files and what Show ticks are the instance's own state
    // (state/system/deposit.svelte.ts `depositsViewOf`), so the view comes back as it was left. A
    // tab a workbench page or a project card made for a project is limited to that project's row
    // (`project`), with a line naming the project and the control that lists every deposit again.
    //
    // The toolbar holds New Deposit..., a menu of every project whose deposit is not made, a pick
    // choosing its row, shown whatever Show ticks, with Create Deposit; Fetch All, which fetches
    // every deposit with a remote and reads every row's tag again, turning while it runs; Show
    // (deposit-show.svelte.ts beside it), a tick per word of `deposit_statuses` and one for no
    // status, started from the primary hub's `deposit.shown_statuses`, then Needs attention, the
    // slices and the facets of the project boards; View as List or View as Tree, as the
    // Repositories view's; and the `...` menu of the deposit shown: its stashes and Create Tag.
    // Push Tags is left out: it sends the commits its tags point to past the deposit's Push, and
    // the git route refuses it on a mirror. A row's own `...` menu holds the remote actions: Fetch,
    // through the deposit route; Pull, through the git route, which aborts and refuses a pull that
    // would conflict; Push, Update GitHub Details, Publish to GitHub and Add Remote..., through the
    // deposit route; and Set HEAD as Reproduced Commit, which, as Set as Reproduced Commit on a
    // commit of the graph, opens the dialog of reproduced-prompt.ts beside it and writes through
    // the deposit route. A write of the deposit route is said on one line with its Cancel while it
    // runs, Cancel stopping the write of the deposit it acts on, whichever row it came from, and
    // what it answered on the line until the next one.
    import WriteDialogs from '$lib/views/shared/writes/WriteDialogs.svelte';
    import { askWith, type Ask } from '$lib/views/shared/writes/ask';
    import type { PromptRequest } from '$lib/ui/forms/prompt';
    import { pickedStashTag, stashTagGroups } from '$lib/views/shared/changes/refs/stash-tag';
    import Empty from '$lib/ui/frame/Empty.svelte';
    import Menu from '$lib/ui/menu/Menu.svelte';
    import type { MenuGroup, MenuItem } from '$lib/ui/menu/menu-items';
    import Pane from '$lib/ui/frame/Pane.svelte';
    import Toolbar from '$lib/ui/frame/toolbar/Toolbar.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import FolderLine from '$lib/views/shared/links/FolderLine.svelte';
    import ListTreeToggle from '$lib/views/shared/changes/groups/ListTreeToggle.svelte';
    import DepositList from './DepositList.svelte';
    import DepositRepo from './DepositRepo.svelte';
    import { createShow } from './deposit-show.svelte';
    import { headCommit, reproducedPrompt } from './reproduced-prompt';
    import { toggleExpanded } from '$lib/state/sources/fs';
    import { pullWords, type GitGraphCommit } from '$lib/state/sources/repositories/repositories';
    import {
        depositsViewOf,
        type DepositRow,
        type DepositsView
    } from '$lib/state/system/deposit.svelte';
    import { depositName } from './deposit-names';
    import { t } from '$lib/state/shared/words/text';
    import { instanceMap } from '$lib/state/workbench/layout';
    import type { ViewProps } from '$lib/state/workbench/navigation/registry';
    import { useState } from '$lib/state/client/use';

    const {
        deposit: { rows: depositRows, reload, checking },
        repositories,
        selectors: { mirrorFor, projectOf },
        ui: { instanceState, setInstanceState },
        writes: { writeDeposit }
    } = useState();

    let { instance }: ViewProps = $props();

    const view = $derived(depositsViewOf(instanceState(instance.id)));
    const listed = $derived(depositRows());
    const every = $derived(listed.value ?? []);
    const show = createShow({ view: () => view, every: () => every, patch });
    /**
     * The rows this tab lists: the one project a workbench page or a card limits it to, else the
     * rows Show leaves, and the row chosen whatever Show ticks.
     */
    const rows = $derived(
        view.project === '' ? show.rows() : every.filter((row) => row.id === view.project)
    );
    const shown = $derived(
        rows.find((row) => row.id === view.chosen) ??
            rows.find((row) => row.id === view.project) ??
            rows.at(0)
    );
    const git = $derived(shown?.made === true ? mirrorFor(shown.mirror) : null);
    /** The projects whose deposit is not made, which New Deposit... lists. */
    const unmade = $derived(every.filter((row) => !row.made));

    let asking: Ask | null = $state(null);
    let prompting: PromptRequest | null = $state(null);
    /**
     * The id of the deposit a write of the deposit route in flight acts on, the empty text for
     * none: a second press waits while it is set, and the busy line's Cancel cancels that
     * deposit's write, whichever row it came from.
     */
    let running = $state('');
    const busy = $derived(running !== '');
    /** Set from this view's press of Fetch All until its answer. */
    let pressed = $state(false);
    /** What the last write of the deposit route answered, shown until the next one. */
    let outcome = $state('');
    let failed = $state(false);

    /** Write part of what this instance remembers, keeping the rest of it as it was. */
    function patch(part: Partial<DepositsView>): void {
        setInstanceState(instance.id, { ...instanceMap(instanceState(instance.id)), ...part });
    }

    const ask = askWith((one) => (asking = one));

    function prompt(request: PromptRequest | null): void {
        prompting = request;
    }

    function toggled(id: string): void {
        patch({ collapsed: toggleExpanded(view.collapsed, id) });
    }

    /**
     * One write of the deposit route on the deposit `id`, the one shown unless named. `confirmed`
     * is set by a caller that came through a dialog, and by no other: the route refuses the
     * confirmed actions without it.
     */
    async function run(
        action: string,
        fields: Record<string, unknown> = {},
        confirmed = false,
        id = shown?.id ?? ''
    ): Promise<{ ok: boolean; output: string; error: string }> {
        if (id === '' || busy) return { ok: false, output: '', error: '' };
        running = id;
        outcome = '';
        const answer = await writeDeposit(
            action,
            id,
            confirmed ? { ...fields, confirm: true } : fields
        );
        running = '';
        failed = !answer.ok;
        outcome = answer.ok ? (answer.output ?? t('deposits.done')) : (answer.error ?? '');
        reload(id);
        return { ok: answer.ok, output: answer.output ?? '', error: answer.error ?? '' };
    }

    /** Fetch All; the tags and the checks it read reach the view on the `deposits` channel. */
    async function fetchAll(): Promise<void> {
        if (pressed) return;
        pressed = true;
        const answer = await writeDeposit('fetchAll', '');
        pressed = false;
        failed = !answer.ok;
        outcome = answer.ok ? (answer.output ?? '') : (answer.error ?? '');
        reload(shown?.id ?? '');
    }

    /** New Deposit...'s menu: every project whose deposit is not made, by its name. */
    const newItems = $derived(
        unmade.map((row): MenuItem => ({ id: row.id, label: depositName(row) }))
    );

    /** The name of the project `id`, read from the snapshot, for a tab limited to a project. */
    function projectName(id: string): string {
        const project = projectOf(id);
        return depositName({ id, title: project?.title ?? '', short: project?.short ?? '' });
    }

    /**
     * Set as Reproduced Commit on `commit` of the deposit of `row`: the dialog, then the write,
     * whose answer is said on the outcome line.
     */
    function reproduce(row: DepositRow, commit: { hash: string; short: string; message: string }) {
        const note = projectOf(row.id)?.reproduced?.note ?? '';
        prompt(
            reproducedPrompt(depositName(row), commit, note, (fields) => {
                prompt(null);
                void run('setReproduced', fields, false, row.id);
            })
        );
    }

    /** The view's `...` menu: the stashes and the tags of the deposit shown. */
    const menu = $derived.by((): MenuGroup[] => {
        if (shown === undefined || git === null) return [];
        return stashTagGroups(false);
    });

    function picked(id: string, _event: MouseEvent, group?: string): void {
        if (shown === undefined || git === null) return;
        pickedStashTag(shown.mirror, id, group, { prompt, ask, repositories });
    }

    /** One pick of a row's `...` menu: a remote action of that row's deposit. */
    function remote(row: DepositRow, pick: string): void {
        const title = depositName(row);
        if (pick === 'fetch') {
            void run('fetch', {}, false, row.id);
        } else if (pick === 'pull') {
            const held = mirrorFor(row.mirror);
            if (held === null) return;
            const words = pullWords(held);
            ask(words.message, words.detail, () => void repositories.pull(row.mirror));
        } else if (pick === 'push') {
            ask(t('deposits.push_confirm', title), t('deposits.push_detail'), () => {
                void run('push', {}, true, row.id);
            });
        } else if (pick === 'githubDetails') {
            ask(
                t('deposits.github_details_confirm', title),
                t('deposits.github_details_detail'),
                () => {
                    void run('githubDetails', {}, true, row.id);
                }
            );
        } else if (pick === 'githubCreate') {
            ask(t('deposits.push_github_confirm', title), t('deposits.push_github_detail'), () => {
                void run('githubCreate', {}, true, row.id);
            });
        } else if (pick === 'addRemote') {
            prompt({
                message: t('deposits.add_remote_title', title),
                fields: [{ label: t('deposits.add_remote_address'), value: '', required: true }],
                verb: t('deposits.add_remote'),
                act: ([address]) => {
                    prompt(null);
                    void run('addRemote', { address }, false, row.id);
                }
            });
        } else if (pick === 'setReproducedHead') {
            void reproduceHead(row);
        }
    }

    /** The presses of Set HEAD as Reproduced Commit; only the latest one's read opens a dialog. */
    let headAsked = 0;

    /**
     * Set HEAD as Reproduced Commit on the row `row`: the dialog on the commit its mirror is on,
     * whose whole message is read first; a read that fails is said on the outcome line. A read a
     * later press overtook opens nothing, and nor does one that answers while a write of the
     * deposit route is in flight, whose busy line is then shown.
     */
    async function reproduceHead(row: DepositRow): Promise<void> {
        const head = mirrorFor(row.mirror)?.log.at(0);
        if (head === undefined) return;
        headAsked += 1;
        const mine = headAsked;
        const read = await headCommit(row.mirror, head.hash);
        if (mine !== headAsked || busy) return;
        if (read.commit === null) {
            failed = true;
            outcome = read.failure;
            return;
        }
        reproduce(row, read.commit);
    }

    /** Create Deposit on a row of the list: the row is chosen, then its mirror made. */
    function create(id: string): void {
        patch({ chosen: id, commit: '' });
        void run('adopt', {}, false, id);
    }
</script>

{#snippet bar()}
    <Toolbar label={t('deposits.project_bar')}>
        <FolderLine
            text={t('deposits.in_project', projectName(view.project))}
            clear={t('deposits.clear_scope')}
            title={t('deposits.clear_scope_title')}
            onclear={() => patch({ project: '' })}
        />
    </Toolbar>
{/snippet}

{#snippet tools()}
    <Toolbar label={t('views.deposits')} overflow>
        {#if view.project === ''}
            <Menu
                label={t('deposits.new_deposit')}
                glyph="add"
                compact
                bare
                placement="down"
                align="right"
                items={newItems.length > 0
                    ? newItems
                    : [{ id: '', label: t('deposits.new_none'), disabled: true }]}
                onpick={(id: string) => {
                    if (id !== '') patch({ chosen: id, commit: '' });
                }}
            />
        {/if}
        <ToolButton
            label={t('deposits.fetch_all')}
            title={t('deposits.fetch_all_title')}
            glyph="fetch"
            small
            turning={pressed || checking()}
            disabled={pressed}
            onclick={() => void fetchAll()}
        />
        {#if view.project === ''}
            <Menu
                label={t('deposits.show')}
                title={t('deposits.show_title')}
                small
                bare
                placement="down"
                align="right"
                items={show.items()}
                onpick={show.picked}
            />
        {/if}
        <ListTreeToggle mode={view.mode} bare onmode={(mode: 'list' | 'tree') => patch({ mode })} />
        {#if menu.length > 0}
            <Menu
                label={t('deposits.menu')}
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
        {/if}
    </Toolbar>
{/snippet}

<Pane
    title={t('views.deposits')}
    toolbar={tools}
    bar={view.project === '' ? undefined : bar}
    tinted
>
    <div class="deposits" data-instance={instance.id} data-view="deposits">
        {#if listed.error !== ''}
            <Empty error message={listed.error}>
                {#snippet action()}
                    <ToolButton small label={t('deposits.retry')} onclick={() => reload('')} />
                {/snippet}
            </Empty>
        {:else if listed.value === null}
            <Empty message={t('deposits.loading')} />
        {:else if rows.length === 0}
            <Empty
                message={view.project !== ''
                    ? t('deposits.project_gone', projectName(view.project))
                    : every.length === 0
                      ? t('deposits.empty')
                      : t('deposits.none_shown')}
                glyph={t('deposits.empty_glyph')}
            />
        {:else}
            <DepositList
                {rows}
                chosen={shown?.id ?? ''}
                collapsed={view.collapsed}
                ontoggle={toggled}
                onpick={(id: string) => patch({ chosen: id, commit: '' })}
                oncreate={create}
                onremote={remote}
                {busy}
            />
            {#if busy || outcome !== ''}
                <div class="said" data-deposit-outcome>
                    {#if busy}
                        <span class="line">{t('deposits.busy')}</span>
                        <ToolButton
                            small
                            label={t('deposits.cancel')}
                            title={t('deposits.cancel_title')}
                            onclick={() => void writeDeposit('cancel', running)}
                        />
                    {:else}
                        <span class="line" class:failed>
                            {outcome}
                        </span>
                    {/if}
                </div>
            {/if}
            {#if shown !== undefined}
                {#key shown.id}
                    <DepositRepo
                        row={shown}
                        collapsed={view.collapsed}
                        commit={view.commit}
                        mode={view.mode}
                        ontoggle={toggled}
                        oncommit={(hash: string) => patch({ commit: hash })}
                        onreproduce={(commit: GitGraphCommit) => reproduce(shown, commit)}
                        {ask}
                        {run}
                        {busy}
                    />
                {/key}
            {/if}
        {/if}
    </div>
</Pane>

<WriteDialogs
    {asking}
    {prompting}
    onask={() => (asking = null)}
    onprompt={() => (prompting = null)}
/>

<style>
    /* The rows draw their controls and counts as the Repositories view's do. */
    .deposits {
        --tree-end-inset: 12px;
        --action-pad: 1px;
        display: flex;
        flex-direction: column;
        gap: 6px;
        min-width: 0;
        min-height: 100%;
    }

    .said {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 0 12px 0 11px;
    }

    .line {
        color: var(--muted-txt);
        font-size: var(--fs-md);
        overflow-wrap: anywhere;
    }

    .line.failed {
        color: var(--c-red-txt, var(--muted-txt));
    }
</style>
