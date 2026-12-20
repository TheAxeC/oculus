<script lang="ts">
    // Layer 3, partial of tree/Tree.svelte. One row of the explorer tree as VS Code's Explorer
    // draws it: a folder (or a file with other files nested under it) with its twistie, a file with
    // its Seti icon, the name in the colour git gives the file and the status letter at the row's
    // right, the name of a folder chain as its segments joined by slashes, and the letters a fuzzy
    // filter matched marked. A file holding errors or warnings draws their count before the letter,
    // as `9+` from ten and in the colour of the worst, and the name takes that colour in place of
    // git's; a folder holding some draws a dot in the worst colour at 40% opacity. A row's star and
    // its new-tab control show on hover; a cluster's row has no star.
    //
    // In a tree that draws no arrows (`arrowsHidden`) the twistie is not drawn, so a folder shows
    // whether it is open by its icon: the icon theme's open and closed folders when the theme has
    // an open folder of its own for the name, and otherwise the glyph `folder` for a closed folder
    // and `folder_open` for an open one.
    //
    // The apps' file decorations join git's: their badges follow git's letter, the two together at
    // most two characters, their tooltips are the row's hover words one to a line, and the colour
    // of the name is git's when git gives one and the apps' otherwise. A folder an app's decoration
    // propagates to takes the colour alone.
    //
    // A tree that gives its rows controls of their own (`more`, the New Note and New Folder of a
    // notes group) has them drawn after the row's own, in the same row of controls. While the
    // Files view's Show What Points Here is on, a folder that is a record's own folder draws the
    // name of that record's collection muted after its name (`points`), "Project" for a project.
    //
    // A press on the row is handed up with the event, so the tree reads the modifiers, and with the
    // path of the segment it landed on when the row is a chain of folders: each segment is a target
    // of its own, marked `data-fs-seg`, for a press, the menu and a drop.

    import type { Snippet } from 'svelte';
    import TreeItem from '$lib/ui/tree/TreeItem.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import type { TreeNav } from '$lib/ui/tree/tree-keys';
    import { ownOpenFolder } from '$lib/ui/display/icon-theme/held.svelte';
    import {
        clusterOfRoot,
        namePartsOf,
        rowKey,
        rowOpens,
        type Decoration,
        problemWords,
        type ProblemMark,
        type TreeRow
    } from '$lib/state/sources/fs';
    import type { RowDecoration } from '$lib/state/system/apps/tools/decorations.svelte';
    import { t } from '$lib/state/shared/words/text';

    /** The colour token a problem mark of each hue is drawn in. */
    const PROBLEM_TOKEN = { error: '--c-red-txt', warning: '--c-amber-txt' } as const;

    type Props = {
        row: TreeRow;
        nav: TreeNav;
        /** Whether the tree draws no arrows, so an open folder shows by its icon. */
        arrowsHidden: boolean;
        selected: boolean;
        /** Whether a bookmark of the reader's own names the row. */
        marked: boolean;
        /** What git says of the row, or null. */
        decoration: Decoration | null;
        /** What the Problems view counts for the row, or null. */
        problem: ProblemMark | null;
        /** What the apps' decoration providers say of the row, or null. */
        apps: RowDecoration | null;
        /**
         * A press on the row, with the segment of a folder chain it landed on (or null) and whether
         * it landed on the twistie.
         */
        onpress: (
            row: TreeRow,
            event: MouseEvent,
            hit: { segment: string | null; twisty: boolean }
        ) => void;
        /**
         * The row opened as a tab that stays. A pointer press passes its time, and the tab then
         * takes the keyboard.
         */
        onkeep: (row: TreeRow, pressedAt?: number) => void;
        onbookmark: (row: TreeRow) => void;
        /** Controls of the caller's, drawn after the row's own. */
        more?: Snippet<[TreeRow, number]>;
        /**
         * The words of the record whose own folder the row is, drawn muted after its name while
         * Show What Points Here is on; null for none.
         */
        points?: string | null;
    };

    let {
        row,
        nav,
        arrowsHidden,
        selected,
        marked,
        decoration,
        problem,
        apps,
        onpress,
        onkeep,
        onbookmark,
        more,
        points = null
    }: Props = $props();

    const opens = $derived(rowOpens(row));
    /**
     * Whether a folder draws the icon theme's folders: always while the arrows show, and with them
     * hidden only when the theme has an open folder of its own, so open and closed differ.
     */
    const themed = $derived(row.kind === 'dir' && (!arrowsHidden || ownOpenFolder(row.name)));
    /** A folder's glyph, the open one for an open folder of a tree with no arrows. */
    const folderGlyph = $derived(
        arrowsHidden && opens && row.open ? t('files.folder_open_glyph') : t('files.folder_glyph')
    );
    const parts = $derived(namePartsOf(row.name, row.hits));
    /** The letters git and the apps give, two at most. */
    const letters = $derived(`${decoration?.mark ?? ''}${apps?.badge ?? ''}`.slice(0, 2));
    const lettered = $derived(letters !== '');

    /** The inline colour of the status letter: the decoration's token. */
    const letterTone = $derived(
        decoration === null ? undefined : `--tone-txt: var(--c-scm-${decoration.tone}-txt)`
    );
    /** The colour of a problem mark, which is also the name's: the problem wins over git's. */
    const problemTone = $derived(
        problem === null ? undefined : `--tone-txt: var(${PROBLEM_TOKEN[problem.tone]})`
    );
    /** The colour the apps give, used where git gives none. */
    const appTone = $derived(
        apps?.property == null ? undefined : `--tone-txt: var(${apps.property})`
    );
    const tone = $derived(problemTone ?? letterTone ?? appTone);
    const counted = $derived(problem === null || problem.dot ? null : problemWords(problem));

    function titleOf(): string {
        if (row.kind !== 'dir') return t('files.open_title', row.name);
        return row.open ? t('files.collapse_title', row.name) : t('files.expand_title', row.name);
    }

    /** What a press landed on: a segment of a folder chain, and the twistie. */
    function hitOf(event: MouseEvent): { segment: string | null; twisty: boolean } {
        const at = event.target instanceof Element ? event.target : null;
        return {
            segment: at?.closest<HTMLElement>('[data-fs-seg]')?.dataset.fsSeg ?? null,
            twisty: at?.closest('.twisty') != null
        };
    }
</script>

{#snippet words()}
    {#if row.chain !== undefined}
        {#each row.chain as step, at (step.path)}
            {#if at > 0}<span class="sep" aria-hidden="true"> / </span>{/if}<span
                class="seg"
                data-fs-seg={step.path}>{step.name}</span
            >
        {/each}
    {:else}
        {#each parts as part, at (at)}
            {#if part.hit}<mark>{part.text}</mark>{:else}{part.text}{/if}
        {/each}
    {/if}
{/snippet}

{#snippet end()}
    {#if problem?.dot === true}
        <span class="dot" style={problemTone} data-problem-dot></span>
    {:else if problem !== null}
        <span class="letter" style={problemTone} title={counted?.title} data-problem-count>
            {counted?.count}
        </span>
    {/if}
    {#if lettered}
        {#if problem !== null && !problem.dot}<span class="letter joint" aria-hidden="true"
                >{t('files.problem_join')}</span
            >{/if}
        <span class="letter" style={letterTone ?? appTone}>{letters}</span>
    {/if}
{/snippet}

{#snippet owner()}
    {points}
{/snippet}

{#snippet actions(reach: number)}
    {#if row.up !== true && clusterOfRoot(row.root) === null}
        <ToolButton
            label={marked ? t('files.menu_remove_bookmark') : t('files.menu_add_bookmark')}
            title={marked
                ? t('files.row_unbookmark_title', row.name)
                : t('files.row_bookmark_title', row.name)}
            glyph={t('files.bookmark_glyph')}
            compact
            active={marked}
            tabindex={reach}
            onclick={() => onbookmark(row)}
        />
    {/if}
    {#if row.kind === 'file'}
        <ToolButton
            label={t('files.row_open_tab')}
            title={t('files.row_open_tab_title', row.name)}
            glyph="launch"
            compact
            tabindex={reach}
            onclick={(event: MouseEvent) => onkeep(row, event.timeStamp)}
        />
    {/if}
    {@render more?.(row, reach)}
{/snippet}

<TreeItem
    label={row.name}
    id={rowKey(row)}
    {nav}
    level={row.depth + 1}
    file={row.kind === 'file' ? row.name : undefined}
    folder={themed ? row.name : undefined}
    glyph={row.kind === 'dir' ? folderGlyph : undefined}
    depth={row.depth}
    expanded={opens ? row.open : undefined}
    {selected}
    title={apps?.tooltip ? `${titleOf()}\n${apps.tooltip}` : titleOf()}
    tone={row.ignored === true ? 'muted' : undefined}
    nameStyle={tone}
    words={row.chain !== undefined || row.hits !== undefined ? words : undefined}
    end={lettered || problem !== null ? end : undefined}
    detail={points === null ? undefined : owner}
    onclick={(event: MouseEvent) => onpress(row, event, hitOf(event))}
    onpressagain={row.kind === 'file'
        ? (event: MouseEvent) => onkeep(row, event.timeStamp)
        : undefined}
    {actions}
/>

<style>
    /* The status letter: 90% of the row's size, weight 600, a little faded, in the colour of the
       name. */
    .letter {
        display: inline-block;
        margin-left: 5px;
        color: var(--tone-txt, var(--muted-txt));
        font-family: var(--font-ui);
        font-size: 90%;
        font-weight: 600;
        opacity: 0.75;
        text-align: center;
    }

    /* The comma between a problem count and the status letter takes the letter's own margin away,
       so the two read as one run. */
    .joint {
        margin-left: 0;
        margin-right: 3px;
        color: var(--muted-txt, var(--muted));
    }

    /* The mark of a folder holding a problem: a dot in the worst colour, drawn faint. */
    .dot {
        display: inline-block;
        width: 6px;
        height: 6px;
        margin-left: 5px;
        border-radius: 50%;
        background: var(--tone-txt, var(--muted-txt));
        opacity: 0.4;
    }

    .sep {
        color: var(--muted-txt, var(--muted));
    }

    mark {
        background: transparent;
        color: var(--accent-txt, var(--accent));
        font-weight: 700;
    }
</style>
