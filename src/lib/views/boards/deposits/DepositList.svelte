<script lang="ts">
    // Layer 3, partial of Deposits.svelte. The list of the deposits, the Repositories view's list
    // (views/sources/repositories/RepoList.svelte) in one section whatever the number of hubs, each
    // row a project whose folder holds its code folder, drawn by the row the Repositories list
    // draws (views/shared/changes/refs/RepoRow.svelte) over the deposit's mirror: the repositories
    // glyph, the project's name, its short name else its title, the full title on hover where the
    // name is another (deposit-names.ts beside it), the moving line of an action running on it, the
    // Branch control, the Sync control or Publish Branch, the number of files its Changes lists as
    // a badge, then the one tag the last run of the deposit checks read for it, when one applies
    // (state/system/deposit-words.ts `tagWords`), and its `...` menu. In a narrow side bar the tag
    // gives way before the name: it is cut with an ellipsis down to the width of 3 characters while
    // the name is drawn whole, and the name is cut only once the tag is at that least
    // (RepoRow.svelte `gives`). The tag's whole words are a line of the row's hover words, under
    // the full title where the row shows one, so a pointer on the tag opens the row's one tooltip
    // and no second one. While the section is folded the moving line lies under the section's name,
    // as in the Repositories list.
    //
    // In a tab that lists every deposit the section's head draws, after its name and the count of
    // rows, the controls the view hands it (DepositTools.svelte beside it), always and at full
    // strength, open or folded; in a tab limited to one project it draws none. While no row is
    // listed, the open section draws the sentence the view hands it under its head in place of the
    // rows, and the count reads 0.
    //
    // A row's right-click menu and its `...` menu hold the Repositories row's items
    // (views/shared/changes/refs/repo-menu.ts `repoRowMenu`): a shell in the project's code folder
    // and Reveal in Finder (Open Containing Folder off macOS) of the code folder, both left out, as
    // a Repositories row leaves them out for a missing folder, while the code folder is not on disk
    // (for the chosen row by the Changes read the pane draws from, else by the snapshot); Add
    // Command... over the project folder, left out with them and while the project folder is
    // unknown; Close Repository and, while more than one row is listed, Close Other Repositories;
    // then Set HEAD as Reproduced Commit, disabled while the mirror is on no commit, Update GitHub
    // Details for a remote on github.com, and, with no remote, Publish to GitHub and Add Remote....
    // A row with no mirror draws Create Deposit whole in place of the tag, the name keeping the
    // same least as a made row's, and its right-click menu holds Close Repository, Close Other
    // Repositories and Create Deposit. A press shows the deposit under the list.

    import type { Snippet } from 'svelte';
    import Empty from '$lib/ui/frame/Empty.svelte';
    import TreeSection from '$lib/ui/tree/TreeSection.svelte';
    import TreeView from '$lib/ui/tree/TreeView.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import { grouped, type MenuItem } from '$lib/ui/menu/menu-items';
    import type { KeyRow, TreeNav } from '$lib/ui/tree/tree-keys';
    import RepoRow from '$lib/views/shared/changes/refs/RepoRow.svelte';
    import RunningName from '$lib/views/shared/changes/refs/RunningName.svelte';
    import { repoRowMenu } from '$lib/views/shared/changes/refs/repo-menu';
    import { repoShape } from '$lib/state/sources/repositories/repositories';
    import type { RunningAction } from '$lib/state/sources/repositories/repositories.svelte';
    import type { DepositRow } from '$lib/state/system/deposit.svelte';
    import { tagWords } from '$lib/state/system/deposit-words';
    import { depositHover, depositName } from './deposit-names';
    import { plural, t } from '$lib/state/shared/words/text';
    import { useState } from '$lib/state/client/use';

    type Props = {
        rows: readonly DepositRow[];
        /** The project whose deposit is shown. */
        chosen: string;
        collapsed: string[];
        ontoggle: (id: string) => void;
        onpick: (id: string) => void;
        /** Create Deposit on a row with no mirror. */
        oncreate: (id: string) => void;
        /** A pick of a row's right-click or `...` menu, by the pick's id. */
        onmenu: (row: DepositRow, pick: string) => void;
        /** The Branch control of a row: show that deposit and open its Branches section. */
        onbranch: (id: string) => void;
        /** Ask a question, then run what it is about on a yes. */
        ask: (message: string, detail: string, act: () => void) => void;
        /** The controls of the section's head, handed the tabindex they take; none for none. */
        tools?: Snippet<[number]>;
        /** The sentence drawn in the open section while it lists no row, with its glyph. */
        empty?: { message: string; glyph: string };
    };

    let {
        rows,
        chosen,
        collapsed,
        ontoggle,
        onpick,
        oncreate,
        onmenu,
        onbranch,
        ask,
        tools,
        empty
    }: Props = $props();

    const {
        deposit: { changes, mark },
        repositories,
        selectors: { mirrorFor, projectOf }
    } = useState();

    /** The id of the one section, the Repositories list's. */
    const SECTION = 'repos';

    const keyRows = $derived.by((): KeyRow[] => {
        const open = !collapsed.includes(SECTION);
        const made: KeyRow[] = [{ id: SECTION, parent: null, open }];
        if (open) for (const row of rows) made.push({ id: `deposit:${row.id}`, parent: SECTION });
        return made;
    });

    /** The action with words of its own running on a deposit's mirror, or null. */
    function runningOn(row: DepositRow): RunningAction | null {
        return row.made ? repositories.running([row.mirror]) : null;
    }

    /** The action the folded section's head shows: the first listed deposit's that runs one. */
    const folded = $derived(
        collapsed.includes(SECTION)
            ? (rows.map(runningOn).find((one) => one !== null) ?? null)
            : null
    );

    /**
     * The Repositories row's items of a deposit's row: its shell, Reveal and Add Command... only
     * while the deposit's code folder is on disk, and Add Command... only while the project folder,
     * which commands are added over, is known. For the chosen row that is what the Changes read
     * said once it answered, the fact the pane's sentence draws from, as a Repositories row and its
     * pane read one state; for every other row, and before that read answers, the snapshot the list
     * itself is read from (data/shapes/project-facts.ts `hasDeposit`).
     */
    function rowMenu(row: DepositRow): MenuItem[] {
        const project = projectOf(row.id);
        const said = row.id === chosen ? changes(row.id).value?.folder : undefined;
        const present = said ?? project?.codeFolder === true;
        return repoRowMenu(present, rows.length, t, (project?.file ?? '') !== '');
    }

    /** The items of a made row's menus: the Repositories row's, then the deposit's own. */
    function madeMenu(row: DepositRow): MenuItem[] {
        const busy = repositories.busy(row.mirror);
        const item = (id: string, label: string, glyph: string): MenuItem => ({
            id,
            label,
            glyph,
            disabled: busy
        });
        const head = mirrorFor(row.mirror)?.log.at(0);
        const own: MenuItem[] = [
            {
                ...item('setReproducedHead', t('deposits.set_head_reproduced'), 'reproduced'),
                disabled: busy || head === undefined
            }
        ];
        if (row.remote) {
            if (row.github) own.push(item('githubDetails', t('deposits.github_details'), 'sync'));
        } else {
            own.push(item('githubCreate', t('deposits.push_github'), 'publish'));
            own.push(item('addRemote', t('deposits.add_remote'), 'add'));
        }
        return grouped([rowMenu(row), own]);
    }

    /** The items of an unmade row's menu: Close Repository, Close Other Repositories, Create. */
    function unmadeMenu(): MenuItem[] {
        const create: MenuItem = { id: 'create', label: t('deposits.create'), glyph: 'add' };
        return grouped([repoRowMenu(false, rows.length, t), [create]]);
    }

    function picked(row: DepositRow, pick: string): void {
        if (pick === 'create') oncreate(row.id);
        else onmenu(row, pick);
    }
</script>

<TreeView label={t('deposits.list')} rows={keyRows} {ontoggle}>
    {#snippet children(nav: TreeNav)}
        <div data-group={SECTION}>
            <TreeSection
                label={t('deposits.list')}
                name={folded === null
                    ? undefined
                    : t('repositories.row_running', t('deposits.list'), folded.words)}
                id={SECTION}
                {nav}
                count={rows.length}
                open={!collapsed.includes(SECTION)}
                ontoggle={() => ontoggle(SECTION)}
                actions={tools}
                showActions={tools !== undefined}
            >
                {#snippet words()}
                    <RunningName text={t('deposits.list')} running={folded} />
                {/snippet}
                {#if rows.length === 0 && empty !== undefined}
                    <li role="none">
                        <Empty message={empty.message} glyph={empty.glyph} />
                    </li>
                {/if}
                {#each rows as row (row.id)}
                    {@const git = row.made ? mirrorFor(row.mirror) : null}
                    {@const held = row.made ? mark(row.id) : undefined}
                    {@const count = held?.changes ?? 0}
                    {@const menu = row.made ? madeMenu(row) : unmadeMenu()}
                    {@const tag = held?.tag ?? null}
                    {@const hover = [depositHover(row), tag === null ? '' : tagWords(tag)]
                        .filter((line) => line !== '')
                        .join('\n')}
                    {#snippet tagged()}
                        {#if tag !== null}
                            <span class="tag" data-deposit-tag={tag}>{tagWords(tag)}</span>
                        {/if}
                    {/snippet}
                    <RepoRow
                        root={row.mirror}
                        id={`deposit:${row.id}`}
                        label={depositName(row)}
                        title={hover}
                        {nav}
                        {git}
                        shape={row.made ? repoShape(row.mirror, git) : null}
                        {count}
                        countTitle={plural('deposits.row_changes', count, count)}
                        current={row.id === chosen}
                        running={runningOn(row)}
                        {menu}
                        more={row.made ? menu : null}
                        onpick={() => onpick(row.id)}
                        onmenu={(pick: string) => picked(row, pick)}
                        onbranch={() => onbranch(row.id)}
                        {ask}
                        gives={row.made && tag !== null ? tagged : undefined}
                    >
                        {#snippet tail(reach: number)}
                            {#if !row.made}
                                <ToolButton
                                    label={t('deposits.create')}
                                    title={t('deposits.create_title')}
                                    glyph="add"
                                    compact
                                    tabindex={reach}
                                    disabled={repositories.busy(row.mirror)}
                                    onclick={() => oncreate(row.id)}
                                />
                            {/if}
                        {/snippet}
                    </RepoRow>
                {/each}
            </TreeSection>
        </div>
    {/snippet}
</TreeView>

<style>
    .tag {
        color: var(--c-amber-txt, var(--muted-txt));
        white-space: nowrap;
        font-size: calc(var(--tree-font) * var(--text-scale, 1) * 0.9);
    }
</style>
