<script lang="ts">
    // Layer 3, a section drawn by pane/RepoSections.svelte for the Repositories view and the
    // Deposits view. VS Code's Source Control Graph: one row per commit of the history of the
    // checked-out branch and its upstream together, each commit once, with its lanes drawn from its
    // parents, the names on it as pills (the first whole, the rest as glyphs grouped by kind, a
    // head pill on HEAD's commit, and a pill of the caller's words on the commit it marks,
    // `marked`) and the head's subject in bold, fifty at a time with a Load More row after them. A
    // marked commit the caller knows the history holds (`held`) and the loaded pages do not reach
    // is named by its short hash on a line at the top of the section, with Load Until Shown, which
    // reads the next pages until its row and pill show (GraphHead.svelte). A repository with no
    // more pages, or a mark the caller does not know to be held, draws no line. On a repository
    // that takes no commit Cherry Pick makes (`commitRefused`, a deposit's mirror), Cherry Pick is
    // drawn disabled with that reason.
    //
    // While the section is open its head carries, on hover, Go to Current (HEAD's row scrolled into
    // view with the focus on it; not drawn for a repository with no commit), Fetch, Pull and Push
    // when the branch has an upstream, and Publish Branch when it has none and a remote to go to.
    // Fetch acts at once; Pull, Push and Publish ask the question the view's `...` menu asks. All
    // but Go to Current wait while a write is in flight on the repository.
    //
    // A commit only the upstream holds is incoming and one only HEAD holds outgoing, each drawn in
    // its lane of the one graph with the dashed circle of its side. Incoming Changes and Outgoing
    // Changes are one entry each, with the number of commits of their side, above the first
    // commit of that side (graph/GraphHead.svelte); a press on one opens under it the files
    // changed over its whole range, from the merge base of HEAD and the upstream to the upstream's
    // commit or HEAD's, each opening that range's diff of the file. Every row of the section, its
    // lanes included, stands one step in from the section head, and a commit's files one step
    // under their commit.
    //
    // Pressing a commit opens its changed files under it, each of which opens that commit's diff of
    // the file, with the lanes that pass beside them. A commit's menu and its names' menus are
    // graph/CommitRow.svelte's, and the section head's actions graph/GraphActions.svelte's. The
    // commit whose files are open is the view's instance state, so the blame of the source tab can
    // open a commit here: one the loaded pages do not reach is drawn above them, with its files,
    // rather than paged for.
    //
    // The picks of a commit's menu that write or compare are answered by GraphPicks.svelte:
    // Checkout (Detached), Cherry Pick and Delete Branch behind a question, Create Branch and
    // Create Tag in a prompt that asks for the name, and for a tag its message, the new ref
    // starting at the commit, and the compare items opening a diff pane. Compare with Remote names
    // the checked-out branch's upstream, Compare with Merge Base the base the first page of the
    // history carries, and Compare with... asks for any ref in a quick pick over the refs git
    // lists.
    //
    // The history is not on the `git` channel, which carries twenty commits for a glance: it is
    // read from GET /api/git a page at a time, again from the first page whenever the branch's
    // head, its distance from the upstream or its names move (a hidden tab reads once, when it is
    // shown), and the rows drawn are handed up for the keyboard's order, the open commit's files
    // under the commit. A commit row opens and closes by a press or by the blame, never by a key,
    // so it is handed up held as it is drawn. A repository with no commit yet has no history to
    // read, so the section says so without asking git, whose log refuses such a branch.
    //
    // The loaded commits grow a page at a time with no cap, so they are drawn through
    // ui/tree/list/VirtualRows.svelte, which draws only the commits in view of the pane and holds
    // the height of the rest, each commit one item with its files when it is the open one. The open
    // commit stays drawn wherever the list is scrolled, so its files are read once; a key moving to
    // a commit not drawn has it scrolled in first, and the type-ahead reads every commit's subject.

    import { untrack } from 'svelte';
    import TreeItem from '$lib/ui/tree/TreeItem.svelte';
    import TreeSection from '$lib/ui/tree/TreeSection.svelte';
    import VirtualRows from '$lib/ui/tree/list/VirtualRows.svelte';
    import type { BranchFacts, GraphPick, HeadFacts } from './graph-menu';
    import GraphPicks from './GraphPicks.svelte';
    import type { CommitMark } from './pills';
    import type { KeyRow, TreeNav } from '$lib/ui/tree/tree-keys';
    import type { Attachment } from 'svelte/attachments';
    import CommitRow from './CommitRow.svelte';
    import CommitFiles from './CommitFiles.svelte';
    import { graphRows, itemOf, keptItems, markFurther, type GraphRowsOf } from './graph-rows';
    import GraphHead from './GraphHead.svelte';
    import GraphActions from './GraphActions.svelte';
    import { readJson } from '$lib/data/shapes/shapes';
    import { graphPageOf } from '$lib/state/sources/repositories/answers';
    import {
        entryPlaces,
        entryRow,
        laneRows,
        lanesBelow,
        type GraphSide,
        type LaneRow
    } from '$lib/state/sources/repositories/graph-lanes';
    import {
        graphUrl,
        noCommitYet,
        upstreamOf,
        type GitGraphCommit,
        type GitGraphRange
    } from '$lib/state/sources/repositories/repositories';
    import type { GitState } from '$lib/state/client/selectors.svelte';
    import { t } from '$lib/state/shared/words/text';
    import { shownGate, useShown, useState } from '$lib/state/client/use';

    type Props = {
        root: string;
        git: GitState;
        nav: TreeNav;
        open: boolean;
        ontoggle: () => void;
        /** The commit whose files are open, the empty string for none. */
        commit: string;
        onpick: (hash: string) => void;
        /** Handed the rows drawn under the section, in order, for the keyboard. */
        onrows: (rows: KeyRow[]) => void;
        /** Whether a write is in flight on the repository, which offers no checkout or removal. */
        busy: boolean;
        /** Check a local branch out, through the Branches section's question. */
        onswitch: (name: string) => void;
        /** Delete a tag, through the Tags section's question. */
        ondeletetag: (name: string) => void;
        /** Ask a question, then run what it is about on a yes. */
        ask: (message: string, detail: string, act: () => void, confirm?: string) => void;
        /** Whether the open commit's files are listed or drawn as a tree. */
        mode?: 'list' | 'tree';
        /** The ids of the folders and sections the reader closed. */
        collapsed?: readonly string[];
        /** Open or close a folder of the open commit's files. */
        onfolder?: (id: string) => void;
        /**
         * The lists the component starts with, before its read replaces them. A render that runs
         * no effect, as a server rendering does not, draws these.
         */
        seed?: {
            commits?: GitGraphCommit[];
            incoming?: GitGraphCommit[];
            outgoing?: GitGraphCommit[];
        };
        /** A commit marked with a pill of the caller's words (pills.ts `CommitMark`). */
        marked?: CommitMark;
        /** Why the repository takes no commit Cherry Pick makes, the empty string for none. */
        commitRefused?: string;
        /** Set as Reproduced Commit on a commit (CommitRow.svelte), the Deposits view's alone. */
        onreproduce?: (commit: GitGraphCommit) => void;
        /**
         * Scroll the row `id` into view and focus it once it is drawn, through the tree's reveal;
         * the focus of a drawn row without it.
         */
        onreveal?: (id: string) => void;
    };

    let {
        root,
        git,
        nav,
        open,
        ontoggle,
        commit,
        onpick,
        onrows,
        busy,
        onswitch,
        ondeletetag,
        ask,
        mode = 'list',
        collapsed = [],
        onfolder = () => undefined,
        seed = {},
        marked,
        commitRefused = '',
        onreproduce,
        onreveal = (id: string) => nav.focus(id)
    }: Props = $props();

    const { repositories } = useState();
    const gate = shownGate(useShown());

    // The seed is the lists the component starts with; the read below replaces them.
    let commits: GitGraphCommit[] = $state(untrack(() => seed.commits ?? []));
    let incoming: GitGraphCommit[] = $state(untrack(() => seed.incoming ?? []));
    let outgoing: GitGraphCommit[] = $state(untrack(() => seed.outgoing ?? []));
    let more = $state(false);
    /** The open commit's file and folder rows, which follow that commit's row. */
    let fileRows: Partial<Record<string, KeyRow[]>> = $state({});
    let failure = $state('');
    /** The merge base the first page named for the checked-out branch, or the empty string. */
    let base = $state('');
    /** The span either side of the upstream the first page named, or null with no upstream. */
    let range: GitGraphRange | null = $state(null);
    /** The entry whose range's files are open, or the empty string for none. */
    let ranged: GraphSide | '' = $state('');
    /** The answers of a commit's menu, which hold its prompt and its quick pick. */
    let picks: { picked: (pick: GraphPick, hash: string) => void } | null = $state(null);
    let reading = $state(false);
    /** Each read takes the next number, and only the newest may write what it read. */
    let asked = 0;

    /** The lanes of the history, laid out over its commits. */
    const lanes = $derived(laneRows(commits));
    /** The commits on each side of the upstream. */
    const sides = $derived<Record<GraphSide, Set<string>>>({
        incoming: new Set(incoming.map((one) => one.hash)),
        outgoing: new Set(outgoing.map((one) => one.hash))
    });
    /** The entries drawn above each commit, by the commit's index. */
    const places = $derived(entryPlaces(commits, sides));
    const missing = $derived(commit !== '' && !commits.some((one) => one.hash === commit));
    const further = $derived(markFurther(marked, commits, more, failure));
    /** What moves the history: the head, the distance from the upstream, the names on commits. */
    const moved = $derived(
        [
            root,
            git.log.at(0)?.hash ?? '',
            git.branch,
            git.ahead,
            git.behind,
            git.tags.map((tag) => tag.name).join(','),
            git.branches.map((branch) => branch.name).join(',')
        ].join('|')
    );

    $effect(() => {
        if (moved === '') return;
        if (untrack(() => noCommitYet(git))) {
            asked += 1;
            commits = [];
            incoming = [];
            outgoing = [];
            range = null;
            more = false;
            failure = '';
            gate.clear();
            return;
        }
        if (gate.due([moved])) void load(0);
    });

    /** What the keyboard's rows and the list's items are read from. */
    const shape = $derived<GraphRowsOf>({
        commits,
        places,
        commit,
        ranged,
        missing,
        further,
        more,
        files: fileRows
    });

    $effect(() => {
        onrows(graphRows(shape));
    });

    /** The commits kept drawn wherever the list is scrolled, so their files are read once. */
    const opened = $derived(keptItems(shape));

    /** The words a file of an entry's range is named by, and the two commits of the range. */
    function rangeFor(kind: GraphSide): { from: string; to: string; label: string } | null {
        if (range === null) return null;
        const to = kind === 'incoming' ? range.incoming : range.outgoing;
        const label = kind === 'incoming' ? t('repositories.incoming') : t('repositories.outgoing');
        return { from: range.base, to, label };
    }

    /** The subject of a loaded commit by its row id, for the type-ahead. */
    function subjectOf(id: string): string | undefined {
        if (!id.startsWith('commit:')) return undefined;
        const hash = id.slice('commit:'.length);
        return commits.find((one) => one.hash === hash)?.subject;
    }

    async function load(skip: number): Promise<void> {
        asked += 1;
        const mine = asked;
        reading = true;
        try {
            const response = await fetch(graphUrl(root, skip));
            const read = graphPageOf(response.ok, await readJson(response));
            if (mine !== asked) return;
            if (read.page === null) {
                failure = read.failure;
                return;
            }
            failure = '';
            const page = read.page;
            commits = skip === 0 ? page.commits : [...commits, ...page.commits];
            if (skip === 0) {
                incoming = page.incoming;
                outgoing = page.outgoing;
                range = page.range ?? null;
                base = page.base ?? '';
                if (range === null) ranged = '';
            }
            more = page.more;
        } catch {
            if (mine === asked) failure = t('repositories.graph_failed');
        } finally {
            if (mine === asked) reading = false;
        }
    }

    /** The local branches a name on a commit is read against. */
    const branches = $derived<BranchFacts>({
        local: git.branches.map((branch) => branch.name),
        current: git.detached ? '' : git.branch,
        remotes: git.remotes
    });

    /** The refs the compare items name: the upstream and the merge base. */
    const compare = $derived({ upstream: upstreamOf(git), base });

    /** What HEAD says of a commit: every commit but an incoming one is HEAD's own. */
    function hereOf(hash: string): HeadFacts {
        return { contained: !sides.incoming.has(hash), detached: git.detached };
    }

    /** The side of the upstream a commit is on, when only one of HEAD and the upstream holds it. */
    function sideOf(hash: string): GraphSide | undefined {
        if (sides.incoming.has(hash)) return 'incoming';
        return sides.outgoing.has(hash) ? 'outgoing' : undefined;
    }

    /** Scroll HEAD's row into view and put the focus on it. */
    function gotoCurrent(): void {
        const head = commits.find((one) => one.head) ?? commits.at(0);
        if (head !== undefined) nav.focus(`commit:${head.hash}`);
    }
</script>

{#snippet side(kind: GraphSide, below: LaneRow | undefined)}
    {@const span = rangeFor(kind)}
    <GraphHead
        {kind}
        {nav}
        count={kind === 'incoming' ? git.behind : git.ahead}
        lane={entryRow(below)}
        open={ranged === kind}
        onpress={span === null ? undefined : () => (ranged = ranged === kind ? '' : kind)}
    />
    {#if ranged === kind && span !== null}
        <CommitFiles
            {root}
            hash={span.to}
            short={span.to.slice(0, 7)}
            range={span}
            place={kind}
            {nav}
            passing={below === undefined ? [] : lanesBelow(entryRow(below))}
            open={below === undefined ? -1 : below.lane}
            {mode}
            {collapsed}
            {onfolder}
            onrows={(rows: KeyRow[]) => (fileRows[kind] = rows)}
        />
    {/if}
{/snippet}

{#snippet entry(one: GitGraphCommit, id: string, place: string, lane: LaneRow | undefined)}
    <CommitRow
        commit={one}
        {id}
        {nav}
        {lane}
        side={sideOf(one.hash)}
        open={commit === one.hash}
        {branches}
        {compare}
        here={hereOf(one.hash)}
        {marked}
        {commitRefused}
        {onreproduce}
        {busy}
        {onpick}
        {onswitch}
        {ondeletetag}
        ongraph={(pick: GraphPick, hash: string) => picks?.picked(pick, hash)}
    />
    {#if commit === one.hash}
        <CommitFiles
            {root}
            hash={one.hash}
            short={one.short}
            {place}
            {nav}
            passing={lane === undefined ? [] : lanesBelow(lane)}
            open={lane === undefined ? -1 : lane.lane}
            {mode}
            {collapsed}
            {onfolder}
            onrows={(rows: KeyRow[]) => (fileRows[place] = rows)}
        />
    {/if}
{/snippet}

{#snippet headActions(reach: number)}
    {#if open}
        <GraphActions {root} {git} {busy} {reach} {ask} ongoto={gotoCurrent} />
    {/if}
{/snippet}

<div data-group="graph">
    <TreeSection
        label={t('repositories.graph')}
        id="graph"
        {nav}
        {open}
        {ontoggle}
        actions={headActions}
    >
        {#if failure !== ''}
            <li role="none">
                <TreeItem label={failure} depth={1} tone="error" />
            </li>
        {/if}
        {#if further && marked !== undefined}
            <GraphHead
                kind="further"
                {nav}
                further={{
                    mark: marked,
                    commits: () => commits,
                    more: () => more,
                    reading,
                    onload: () => load(commits.length),
                    onfound: onreveal
                }}
            />
        {/if}
        {#if missing}
            <li role="none" data-commit={commit}>
                <TreeItem
                    label={t('repositories.commit_outside', commit.slice(0, 7))}
                    id={`commit:${commit}`}
                    {nav}
                    level={2}
                    depth={1}
                    glyph="commit"
                    expanded
                    onclick={() => onpick('')}
                />
            </li>
            <CommitFiles
                {root}
                hash={commit}
                short={commit.slice(0, 7)}
                place="outside"
                {nav}
                passing={[]}
                open={-1}
                {mode}
                {collapsed}
                {onfolder}
                onrows={(rows: KeyRow[]) => (fileRows.outside = rows)}
            />
        {/if}
        {#if commits.length === 0}
            {#each places.get(0) ?? [] as kind (kind)}
                <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                {@render side(kind, undefined)}
            {/each}
        {/if}
        {#if commits.length === 0 && failure === ''}
            <li role="none">
                <TreeItem
                    label={reading ? t('repositories.graph_pending') : t('repositories.log_empty')}
                    depth={1}
                    tone="muted"
                />
            </li>
        {/if}
        <VirtualRows
            count={commits.length}
            key={(at: number) => commits[at].hash}
            {nav}
            owns={(id: string) => itemOf(shape, id)}
            label={subjectOf}
            keep={opened}
        >
            {#snippet item(at: number, measure: Attachment<HTMLElement>)}
                <li role="none" class="entry" {@attach measure}>
                    <ul class="entry-rows" role="none">
                        {#each places.get(at) ?? [] as kind (kind)}
                            <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                            {@render side(kind, lanes[at])}
                        {/each}
                        <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                        {@render entry(commits[at], `commit:${commits[at].hash}`, 'log', lanes[at])}
                    </ul>
                </li>
            {/snippet}
        </VirtualRows>
        {#if more}
            <GraphHead kind="more" {nav} onmore={() => void load(commits.length)} />
        {/if}
    </TreeSection>
</div>

<GraphPicks
    bind:this={picks}
    {root}
    onto={git.detached ? 'HEAD' : git.branch}
    {compare}
    {ask}
    {repositories}
    onfailure={(sentence: string) => (failure = sentence)}
/>

<style>
    /* One commit of the list and its files when it is the open one, measured as one item. */
    .entry {
        min-width: 0;
    }

    .entry-rows {
        display: flex;
        flex-direction: column;
        margin: 0;
        padding: 0;
        list-style: none;
        min-width: 0;
    }
</style>
