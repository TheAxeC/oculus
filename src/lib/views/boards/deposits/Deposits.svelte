<script module lang="ts">
    // Layer 3, view registration. Deposits follows Repositories in the Explorer page's group: the
    // projects' public code deposits, read as repositories. Its badge, its count, is the number of
    // deposits the deposit checks found behind their code folder or with a reproduction to check,
    // none while `audit.deposit_freshness` is off; its row of `counts` says where it is drawn.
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
    // Layer 3, view. The deposits of every project, one at a time, laid out as the Repositories
    // view lays out the repositories: the list (DepositList.svelte), one row per project with a
    // deposit, and under it the deposit chosen (DepositRepo.svelte), its mirror drawn as a
    // repository with the Changes section of the deposit's own groups.
    //
    // Which deposit is shown, which sections are closed and which commit of the graph is open are
    // the instance's own state (state/system/deposit.svelte.ts `depositsViewOf`), so the view comes
    // back as it was left. A tab a workbench page made for a project is limited to that project's
    // deposit (`project`), with a line naming the project and the control that lists every deposit
    // again; a project card's Deposit row chooses its deposit (`chooseDeposit`).
    //
    // The toolbar holds Check Deposits, which fetches every mirror with a remote and runs the
    // deposit checks over every project, Snapshot, which replaces the remote with one commit of
    // what the code folder would ship, with the commit box's message, after its confirm, and the
    // `...` menu: Fetch, through the deposit route; Pull, through the git route, which aborts and
    // refuses a pull that would conflict; Push, or Publish to GitHub for a deposit with no
    // repository yet, through the deposit route's push with its manifest write; the three stashes;
    // Create Tag. Push Tags is left out: it sends the commits its tags point to past the deposit's
    // Push, and the git route refuses it on a mirror. A write of the deposit route is said on one
    // line with its Cancel while it runs, and what it answered on the line until the next one.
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
    import DepositList from './DepositList.svelte';
    import DepositRepo from './DepositRepo.svelte';
    import { toggleExpanded } from '$lib/state/sources/fs';
    import { pullWords, upstreamOf } from '$lib/state/sources/repositories/repositories';
    import { depositsViewOf, type DepositsView } from '$lib/state/system/deposit.svelte';
    import { t } from '$lib/state/shared/words/text';
    import { instanceMap } from '$lib/state/workbench/layout';
    import type { ViewProps } from '$lib/state/workbench/navigation/registry';
    import { useState } from '$lib/state/client/use';

    const {
        deposit: { rows: depositRows, mirror, reload, checking },
        repositories,
        selectors: { mirrorFor, projectOf },
        ui: { instanceState, setInstanceState },
        writes: { writeDeposit }
    } = useState();

    let { instance }: ViewProps = $props();

    const view = $derived(depositsViewOf(instanceState(instance.id)));
    const listed = $derived(depositRows());
    const every = $derived(listed.value ?? []);
    /** The rows this tab lists: the one project a workbench limits it to, else every deposit. */
    const rows = $derived(
        view.project === '' ? every : every.filter((row) => row.id === view.project)
    );
    const shown = $derived(
        rows.find((row) => row.id === view.chosen) ??
            rows.find((row) => row.id === view.project) ??
            rows.at(0)
    );
    const git = $derived(shown?.made === true ? mirrorFor(shown.mirror) : null);
    /** The mirror's state as the deposit route answers it: its remote and its branch. */
    const made = $derived(shown === undefined ? null : mirror(shown.id).value);

    let asking: Ask | null = $state(null);
    let prompting: PromptRequest | null = $state(null);
    /** Set while a write of the deposit route is in flight, so a second press waits. */
    let busy = $state(false);
    /** Set from this view's press of Check Deposits until its answer. */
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
     * One write of the deposit route on the deposit shown. `confirmed` is set by a caller that came
     * through a dialog, and by no other: the route refuses the confirmed actions without it.
     */
    async function run(
        action: string,
        fields: Record<string, unknown> = {},
        confirmed = false
    ): Promise<{ ok: boolean; output: string; error: string }> {
        const id = shown?.id ?? '';
        if (id === '' || busy) return { ok: false, output: '', error: '' };
        busy = true;
        outcome = '';
        const answer = await writeDeposit(
            action,
            id,
            confirmed ? { ...fields, confirm: true } : fields
        );
        busy = false;
        failed = !answer.ok;
        outcome = answer.ok ? t('deposits.done') : (answer.error ?? '');
        reload(id);
        return { ok: answer.ok, output: answer.output ?? '', error: answer.error ?? '' };
    }

    /** Check Deposits; what the checks found reaches the view on the `deposits` channel. */
    async function checkDeposits(): Promise<void> {
        if (pressed) return;
        pressed = true;
        const answer = await writeDeposit('check', '');
        pressed = false;
        failed = !answer.ok;
        outcome = answer.ok ? (answer.output ?? '') : (answer.error ?? '');
        reload(shown?.id ?? '');
    }

    function snapshot(): void {
        if (shown === undefined) return;
        const message = repositories.message(shown.mirror);
        if (message.trim() === '') {
            failed = true;
            outcome = t('deposits.snapshot_message');
            return;
        }
        ask(t('deposits.snapshot_confirm', shown.repo), t('deposits.snapshot_detail'), () => {
            void run('snapshot', { message }, true);
        });
    }

    /** The `...` menu, holding only what the deposit shown can do now. */
    const menu = $derived.by((): MenuGroup[] => {
        if (shown === undefined || git === null || made === null) return [];
        const remote: MenuItem[] = [{ id: 'fetch', label: t('deposits.fetch'), glyph: 'fetch' }];
        if (upstreamOf(git) !== '') {
            remote.push({ id: 'pull', label: t('repositories.pull'), glyph: 'pull' });
        }
        remote.push(
            made.remote === ''
                ? { id: 'publish', label: t('deposits.publish'), glyph: 'publish' }
                : { id: 'push', label: t('deposits.push'), glyph: 'push' }
        );
        return [
            { id: 'remote', heading: t('repositories.menu_remote'), items: remote },
            ...stashTagGroups(false)
        ];
    });

    function picked(id: string, _event: MouseEvent, group?: string): void {
        if (shown === undefined || git === null || made === null) return;
        const root = shown.mirror;
        if (pickedStashTag(root, id, group, { prompt, ask, repositories })) return;
        if (id === 'fetch') {
            void run('fetch');
        } else if (id === 'pull') {
            const words = pullWords(git);
            ask(words.message, words.detail, () => void repositories.pull(root));
        } else if (id === 'push' || id === 'publish') {
            ask(
                made.remote === ''
                    ? t('deposits.push_create_confirm', made.repo)
                    : t('deposits.push_confirm', made.branch, made.remote),
                t('deposits.push_detail'),
                () => void run('push', {}, true)
            );
        }
    }

    /** Create Deposit on a row of the list: the row is chosen, then its mirror made. */
    function create(id: string): void {
        patch({ chosen: id, commit: '' });
        void (async () => {
            busy = true;
            const answer = await writeDeposit('adopt', id);
            busy = false;
            failed = !answer.ok;
            outcome = answer.ok ? (answer.output ?? t('deposits.done')) : (answer.error ?? '');
            reload(id);
        })();
    }
</script>

{#snippet bar()}
    <Toolbar label={t('deposits.project_bar')}>
        <FolderLine
            text={t('deposits.in_project', projectOf(view.project)?.title ?? view.project)}
            clear={t('deposits.clear_scope')}
            title={t('deposits.clear_scope_title')}
            onclear={() => patch({ project: '' })}
        />
    </Toolbar>
{/snippet}

{#snippet tools()}
    <Toolbar label={t('views.deposits')} overflow>
        <ToolButton
            label={t('deposits.check')}
            title={t('deposits.check_title')}
            glyph="fetch"
            compact
            bare
            turning={pressed || checking()}
            disabled={pressed}
            onclick={() => void checkDeposits()}
        />
        {#if git !== null}
            <ToolButton
                label={t('deposits.snapshot')}
                title={t('deposits.snapshot_title')}
                glyph="save"
                compact
                bare
                disabled={busy}
                onclick={snapshot}
            />
        {/if}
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
                message={view.project === ''
                    ? t('deposits.empty')
                    : t('deposits.project_gone', view.project)}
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
                            onclick={() => void writeDeposit('cancel', shown?.id ?? '')}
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
                        ontoggle={toggled}
                        oncommit={(hash: string) => patch({ commit: hash })}
                        {ask}
                        {run}
                        {busy}
                        model={instance.id}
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
