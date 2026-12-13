<script lang="ts">
    // Layer 3, partial of Deposits.svelte. The one deposit the view shows, laid out as the
    // Repositories view lays out its chosen repository (repositories/repo/Repo.svelte): a header
    // row with the deposit's repository name and its branch, the commit box, the line of the scan's
    // findings over what the index stages, then Changes (DepositChanges.svelte), Graph, Stashes,
    // Tags, Branches and Worktrees as one tree, and under it the diff section
    // (DepositCompare.svelte), the checks' verdicts (DepositChecks.svelte) and the Zenodo section
    // (DepositZenodo.svelte), which is drawn whether or not the mirror is made.
    //
    // The commit box commits through the deposit route (`way`), which scans the index and refuses a
    // finding; its Commit is disabled while nothing is staged. The Graph marks the commit the
    // project's `reproduced.commit` names, and when the mirror's `HEAD` reaches that commit beyond
    // the loaded pages, names it on a line with the control that reads on to it. The sections under
    // Changes are the ones the Repositories view draws (views/shared/changes/graph/ and refs/),
    // over the mirror's state on the `mirrors` channel: their actions post to the git route with
    // the mirror's folder as the root, which refuses a commit there and holds the deposit checks
    // off the mirror while the rest runs (server/git/deposit/mirror-root.ts). What the route
    // refuses is not offered: Cherry Pick, the merge back of a worktree, and the Graph head's Push
    // and Publish Branch are drawn disabled with the reason (`deposits.mirror_commit`) as their
    // hover words, and the view's menu holds no Push Tags.
    //
    // A deposit with no mirror says so, with Create Deposit. The file whose diff the diff section
    // shows is the row of Changes last pressed, kept here, so it closes when another deposit is
    // chosen.
    import TreeItem from '$lib/ui/tree/TreeItem.svelte';
    import TreeView from '$lib/ui/tree/TreeView.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import Empty from '$lib/ui/frame/Empty.svelte';
    import type { KeyRow, TreeNav } from '$lib/ui/tree/tree-keys';
    import Branches from '$lib/views/shared/changes/refs/Branches.svelte';
    import Graph from '$lib/views/shared/changes/graph/Graph.svelte';
    import Stashes from '$lib/views/shared/changes/refs/Stashes.svelte';
    import Tags from '$lib/views/shared/changes/refs/Tags.svelte';
    import Worktrees from '$lib/views/shared/changes/refs/Worktrees.svelte';
    import { sectionOf } from '$lib/views/shared/changes/refs/section';
    import { askNewBranch, askSwitch } from '$lib/views/shared/changes/refs/branch-asks';
    import RepoMessage from '$lib/views/shared/changes/RepoMessage.svelte';
    import CommitBox from '$lib/views/shared/changes/CommitBox.svelte';
    import DepositChanges from './DepositChanges.svelte';
    import DepositChecks from './DepositChecks.svelte';
    import DepositCompare from './DepositCompare.svelte';
    import DepositZenodo from './DepositZenodo.svelte';
    import { branchOf } from '$lib/views/shared/changes/branch-words';
    import { askBranchDelete, askTagDelete } from '$lib/views/shared/changes/graph/graph-menu';
    import { plannedPath } from '$lib/state/sources/repositories/worktrees';
    import type { WorktreeStart } from '$lib/state/sources/repositories/repositories.svelte';
    import type { AgentId } from '$lib/state/sessions/agents.svelte';
    import type { CheckedPath, DepositOpened, DepositRow } from '$lib/state/system/deposit.svelte';
    import { discardWords, findingWords, takeWords } from '$lib/state/system/deposit-words';
    import { t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';
    import {
        ROOT_IGNORE,
        depositGroups,
        depositKeyRows,
        findingsByPath,
        type AllAct,
        type ChangeAct,
        type DepositGroup
    } from './deposit-rows';

    /** What a write of the deposit route answered. */
    type Ran = { ok: boolean; output: string; error: string };
    /** The fields of a write of the deposit route beside its action. */
    type Fields = Record<string, unknown>;
    /** One write of the deposit route; `confirmed` only from the yes of a dialog. */
    type Run = (action: string, fields?: Fields, confirmed?: boolean) => Promise<Ran>;

    type Props = {
        row: DepositRow;
        /** The section ids the reader closed. */
        collapsed: string[];
        /** The commit of the graph whose files are open. */
        commit: string;
        ontoggle: (id: string) => void;
        oncommit: (hash: string) => void;
        ask: (message: string, detail: string, act: () => void, confirm?: string) => void;
        run: Run;
        /** Whether a write of the deposit route is in flight. */
        busy: boolean;
        /** A name unique to the view instance, which names the diff editors' models. */
        model: string;
    };

    let { row, collapsed, commit, ontoggle, oncommit, ask, run, busy, model }: Props = $props();

    const {
        deposit: { mirror, changes, checked },
        repositories,
        selectors: { mirrorFor, projectOf }
    } = useState();

    const git = $derived(row.made ? mirrorFor(row.mirror) : null);
    const held = $derived(mirror(row.id));
    const asked = $derived(changes(row.id));
    const groups = $derived(git === null ? [] : depositGroups(git, asked.value));
    const findings = $derived(asked.value?.findings ?? []);
    const project = $derived(projectOf(row.id));
    const reproduced = $derived(project?.reproduced?.commit ?? '');
    /** Whether the mirror's `HEAD`, the history the Graph reads, reaches the reproduced commit. */
    const reproducedHeld = $derived(held.value?.reproduced === true);
    const gitBusy = $derived(repositories.busy(row.mirror));

    let graphRows: KeyRow[] = $state([]);
    /** The row the tree is asked to scroll to and focus once it is among the rows (TreeView). */
    let revealing: { id: string; seq: number } | null = $state(null);
    /** The row of Changes last pressed, whose diff the diff section draws first. */
    let opened: DepositOpened | null = $state(null);

    const keyRows = $derived(git === null ? [] : depositKeyRows(git, groups, collapsed, graphRows));

    const way = {
        commit: async (message: string) => (await run('commit', { message }, true)).ok,
        nothingStaged: t('deposits.commit_nothing_staged'),
        detail: t('deposits.commit_detail')
    };

    /** The files of the Code Folder group Take All writes, the root `.gitignore` left out. */
    function takeable(): CheckedPath[] {
        const code = groups.find((group) => group.id === 'code')?.rows ?? [];
        return code.filter((one) => one.path !== ROOT_IGNORE);
    }

    /** The file `path` of the group `group`, as Changes lists it. */
    function fileOf(group: DepositGroup, path: string): CheckedPath | undefined {
        return groups.find((one) => one.id === group)?.rows.find((one) => one.path === path);
    }

    function acted(group: DepositGroup, act: ChangeAct, path: string, all?: AllAct): void {
        const letter = fileOf(group, path);
        if (act === 'open') {
            opened = { side: group, path, letter: letter?.letter ?? '', pressed: Date.now() };
        } else if (act === 'file') {
            repositories.openFile(row.code, path);
        } else if (act === 'stage') {
            void run('stage', { paths: [path], group: group === 'deposit' ? 'deposit' : 'code' });
        } else if (act === 'unstage') {
            void run('unstage', { paths: [path] });
        } else if (act === 'take' && letter !== undefined) {
            const words = takeWords([letter]);
            ask(words.message, words.detail, () => void run('take', { paths: [path] }, true));
        } else if (act === 'discard') {
            const words = discardWords([path]);
            ask(words.message, words.detail, () => void run('discard', { paths: [path] }, true));
        } else if (act === 'all') {
            allActed(group, all);
        }
    }

    /** Unstage All, Stage All or Take All. */
    function allActed(group: DepositGroup, all?: AllAct): void {
        if (group === 'staged') {
            void run('unstage', { all: true });
        } else if (all === 'stage') {
            void run('stage', { all: true, group: 'code' });
        } else if (all === 'take') {
            // The request names the files the confirm named, so a file listed later is not taken.
            const named = takeable();
            const words = takeWords(named);
            const paths = named.map((one) => one.path);
            ask(words.message, words.detail, () => void run('take', { paths }, true));
        }
    }

    function switchTo(name: string): void {
        askSwitch(row.mirror, name, { ask, repositories });
    }

    function newBranch(name: string): void {
        askNewBranch(row.mirror, name, { ask, repositories });
    }

    function createWorktree(name: string, start: WorktreeStart): void {
        if (git === null) return;
        const agent = start === 'claude' ? t('sessions.kind_claude') : t('sessions.kind_codex');
        const path = plannedPath(row.mirror, name, git.worktreesDir);
        ask(
            t('repositories.worktree_new_confirm', name),
            start === 'shell'
                ? t('repositories.worktree_new_detail', path)
                : t('repositories.worktree_new_agent_detail', path, agent),
            () => {
                void repositories.createWorktree(row.mirror, name, git.worktreesDir, start);
            }
        );
    }

    function removeWorktree(path: string, label: string): void {
        ask(t('repositories.remove_confirm', label), t('repositories.remove_detail'), () => {
            void repositories.removeWorktree(row.mirror, path);
        });
    }

    function deleteTag(name: string): void {
        askTagDelete(
            name,
            { ask, deleteTag: (tag: string) => void repositories.deleteTag(row.mirror, tag) },
            t
        );
    }

    function deleteBranch(name: string): void {
        askBranchDelete(
            name,
            {
                ask,
                deleteBranch: (branch: string) => repositories.deleteBranch(row.mirror, branch),
                deleteAnyway: (branch: string) =>
                    void repositories.deleteBranchAnyway(row.mirror, branch)
            },
            t
        );
    }

    /** Zenodo's two actions, each from the yes of the section's own dialog. */
    function zenodo(action: 'zenodoReview' | 'zenodoPublish'): Promise<Ran> {
        return run(action, {}, true);
    }
</script>

{#snippet branchWords()}
    {#if git !== null}
        <span class="branch">{branchOf(git)}</span>
    {/if}
{/snippet}

<section class="repo" data-deposit={row.id}>
    <div class="head" title={row.mirror}>
        <TreeItem
            label={row.repo}
            glyph="published"
            heading
            detail={git !== null && git.branch !== '' ? branchWords : undefined}
        />
    </div>
    {#if !row.made}
        <Empty message={t('deposits.no_mirror', row.repo)}>
            {#snippet action()}
                <ToolButton
                    small
                    label={t('deposits.create')}
                    title={t('deposits.create_title')}
                    glyph="add"
                    disabled={busy}
                    onclick={() => void run('adopt')}
                />
            {/snippet}
        </Empty>
    {:else if git === null}
        <Empty message={t('deposits.loading')} />
    {:else}
        <div class="commit">
            <CommitBox root={row.mirror} {git} {way} />
        </div>
        {#if findings.length > 0}
            <ul class="findings" data-findings>
                {#each findings as one (`${one.kind}:${one.path}`)}
                    <li>{findingWords(one)}</li>
                {/each}
            </ul>
        {/if}
        <TreeView label={t('views.deposits')} rows={keyRows} {ontoggle} reveal={revealing}>
            {#snippet children(nav: TreeNav)}
                <DepositChanges
                    {groups}
                    {nav}
                    {collapsed}
                    {ontoggle}
                    findings={findingsByPath(findings)}
                    folder={row.folder}
                    codeError={asked.error}
                    codeLoading={asked.loading}
                    {busy}
                    {opened}
                    onact={acted}
                />

                <Graph
                    root={row.mirror}
                    {git}
                    {nav}
                    {...sectionOf(collapsed, ontoggle, 'graph')}
                    {commit}
                    onpick={oncommit}
                    onrows={(rows: KeyRow[]) => (graphRows = rows)}
                    busy={gitBusy}
                    onswitch={switchTo}
                    ondeletetag={deleteTag}
                    {ask}
                    commitRefused={t('deposits.mirror_commit')}
                    onreveal={(id: string) => (revealing = { id, seq: (revealing?.seq ?? 0) + 1 })}
                    marked={reproduced === ''
                        ? undefined
                        : {
                              commit: reproduced,
                              word: t('deposits.reproduced'),
                              title: t('deposits.reproduced_title'),
                              held: reproducedHeld
                          }}
                />

                <Stashes
                    root={row.mirror}
                    {git}
                    {nav}
                    {...sectionOf(collapsed, ontoggle, 'stashes')}
                    {ask}
                />

                <Tags
                    root={row.mirror}
                    {git}
                    {nav}
                    {...sectionOf(collapsed, ontoggle, 'tags')}
                    {ask}
                />

                <Branches
                    {git}
                    {nav}
                    busy={gitBusy}
                    {...sectionOf(collapsed, ontoggle, 'branches')}
                    onswitch={switchTo}
                    ondelete={deleteBranch}
                    onbranch={newBranch}
                    reveal={false}
                    onrevealed={() => undefined}
                />

                <Worktrees
                    root={row.mirror}
                    {git}
                    {nav}
                    busy={gitBusy}
                    {...sectionOf(collapsed, ontoggle, 'worktrees')}
                    ondiff={repositories.openDiff}
                    onremove={removeWorktree}
                    onmerge={() => undefined}
                    onterminal={(path: string, label: string) =>
                        void repositories.shellIn(row.mirror, path, label)}
                    onagent={(path: string, agent: AgentId) =>
                        void repositories.agentIn(row.mirror, path, agent)}
                    oncreate={createWorktree}
                    commitRefused={t('deposits.mirror_commit')}
                />
            {/snippet}
        </TreeView>
        {#if held.value !== null}
            <DepositCompare
                id={row.id}
                {opened}
                comparison={held.value.main}
                upstream={held.value.ahead}
                upstreamName={held.value.upstream}
                {busy}
                {model}
                onfetch={() => void run('fetch')}
            />
        {/if}
    {/if}
    <DepositChecks check={checked(row.id)} commit={reproduced} />
    <DepositZenodo
        id={row.id}
        code={project?.codeAvailability}
        ready={held.zenodo}
        {busy}
        onpress={zenodo}
    />
    {#if row.made}
        <RepoMessage root={row.mirror} />
    {/if}
</section>

<style>
    .repo {
        display: flex;
        flex: 1 0 auto;
        flex-direction: column;
        gap: 6px;
        min-width: 0;
    }

    /* The header of the one deposit, drawn as the Repositories view draws its chosen
       repository's: a 1 px line above it and its name at the large text size in its own case. */
    .head {
        padding-top: 6px;
        border-top: 1px solid var(--line);
        --tree-heading-size: var(--fs-lg);
        --tree-heading-weight: 600;
        --tree-heading-case: none;
    }

    .commit {
        padding: 0 12px 0 11px;
    }

    /* The scan's findings over the staged files, under the commit box, in the error hue. */
    .findings {
        margin: 0;
        padding: 0 12px 0 27px;
        color: var(--c-red-txt, var(--muted-txt));
        font-size: var(--fs-md);
        overflow-wrap: anywhere;
    }
</style>
