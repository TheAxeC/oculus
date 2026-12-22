<script lang="ts">
    // Layer 3, view partial. One table of the Processes view, with its own column heads and its
    // own sort: for an Oculus terminal (`group`), the program it runs first and bold, the
    // terminal's other processes under it, and its shells with what they started in a fold under
    // them, closed until opened, its row saying how many processes it holds; for the processes
    // matched by name (`group` null), those rows. A press on a column head sorts this table alone,
    // within the rows and within the fold, the program staying first. The terminal's name and Stop
    // are on its group's strip (Processes.svelte). The command is the first column and takes the
    // width the others leave, the folder is last. The table primitive draws one sorted body, so
    // this draws its own body and takes its ordering from the primitive's `order`.
    //
    // A command is drawn on one line, cut at its end, as the words that say what runs
    // (state/system/machine/processes/command.ts), its whole line its hover words, and a sort by
    // Command goes by the words drawn. A process that has ended says in place of its command whose
    // collection of its result it waits for, its row in the muted text colour. A press on a process
    // opens its whole command line under it, over as many lines as it takes, and a second press
    // closes it: in the table a row across every column, one step in. The command is the row's one
    // stop for the keyboard, and the whole row takes the pointer's press.
    //
    // Where Processes.svelte finds the table does not fit its pane (`narrow`), each process is
    // drawn as the Login node of Live HPC draws a program (../hpc/login/Own.svelte): its command on
    // the first line and under it, small and muted, its PID, when it started, its CPU and its
    // memory. A press on the process opens its Command, whole, and its Parent, User and Folder
    // under it as label and value rows, as a finished job of Live HPC opens its details
    // (../hpc/jobs/JobLine.svelte). The rows keep the order of the sort last chosen, the program
    // first and bold, and the fold of shells as in the table.
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import RowButton from '$lib/ui/controls/RowButton.svelte';
    import FoldControl from '$lib/ui/controls/heads/FoldControl.svelte';
    import { order } from '$lib/ui/display/table/table-rows';
    import { humanSize } from '$lib/state/boards/board';
    import { stamp } from '$lib/state/shared/words/format';
    import { plural, t } from '$lib/state/shared/words/text';
    import {
        commandWords,
        type ProcessGroup,
        type ProcessRow,
        type ProcessesSort
    } from '$lib/state/system/machine/processes/processes';

    type Props = {
        /** The terminal the table is of, or null for the processes matched by name. */
        group: ProcessGroup | null;
        /** Whether the pane is narrower than its bound, which draws each process as lines. */
        narrow?: boolean;
        /** The processes matched by name, the rows of a table of no terminal. */
        matched?: ProcessRow[];
        sort: ProcessesSort;
        onsort: (key: ProcessesSort['key']) => void;
        /** Whether the terminal's fold of shells is open, and the press on its fold row. */
        open?: boolean;
        ontoggle?: () => void;
    };
    let {
        group,
        narrow = false,
        matched = [],
        sort,
        onsort,
        open = false,
        ontoggle
    }: Props = $props();

    /** The processes whose whole command is open, by PID; they close with the view. */
    let opened: number[] = $state([]);

    /** Open or close a process's whole command, and in a narrow pane its details with it. */
    function toggleDetails(pid: number): void {
        opened = opened.includes(pid) ? opened.filter((one) => one !== pid) : [...opened, pid];
    }

    /**
     * A pointer's press on a row of the table outside its command, whose own press is the button's.
     * A press that ends a selection of the row's text is none.
     */
    function pressedRow(event: MouseEvent, pid: number): void {
        if (event.target instanceof Element && event.target.closest('button') !== null) return;
        if (window.getSelection()?.isCollapsed === false) return;
        toggleDetails(pid);
    }

    /** A process's facts in a narrow pane's details besides its command, those it has. */
    function details(row: ProcessRow, listed: boolean): { label: string; value: string }[] {
        return [
            ...(listed && row.ppid > 0
                ? [{ label: t('processes.col_parent'), value: String(row.ppid) }]
                : []),
            { label: t('processes.col_user'), value: row.user },
            ...(row.folder === '' ? [] : [{ label: t('processes.col_folder'), value: row.folder }])
        ];
    }

    /** What a narrow pane's second line says of a process, the facts it has. */
    function facts(row: ProcessRow, listed: boolean): string[] {
        return [
            t('processes.line_pid', row.pid),
            stamp(row.started),
            ...(listed ? [`${row.cpu.toFixed(1)}%`] : []),
            ...(listed && row.memory > 0 ? [humanSize(row.memory)] : [])
        ];
    }

    const columns: { key: ProcessesSort['key']; label: string; numeric?: boolean }[] = [
        { key: 'command', label: t('processes.col_command') },
        { key: 'pid', label: t('processes.col_pid'), numeric: true },
        { key: 'ppid', label: t('processes.col_parent'), numeric: true },
        { key: 'user', label: t('processes.col_user') },
        { key: 'started', label: t('processes.col_started') },
        { key: 'cpu', label: t('processes.col_cpu'), numeric: true },
        { key: 'memory', label: t('processes.col_memory'), numeric: true },
        { key: 'folder', label: t('processes.col_folder') }
    ];

    /** The rows ordered by the sort in force, by the words drawn for a sort by Command. */
    function sorted(rows: ProcessRow[]): ProcessRow[] {
        if (sort.key !== 'command') return order(rows, sort) as ProcessRow[];
        const drawn = rows.map((row) => ({ row, command: commandWords(row) }));
        return order(drawn, sort).map(({ row }) => row as ProcessRow);
    }

    function ariaSort(key: string): 'ascending' | 'descending' | 'none' {
        if (sort.key !== key) return 'none';
        return sort.direction === 'asc' ? 'ascending' : 'descending';
    }
</script>

{#snippet line(row: ProcessRow, listed: boolean, head: boolean, inFold: boolean)}
    {@const shown = opened.includes(row.pid)}
    <!-- The command's button is what the keyboard and a screen reader press. -->
    <tr
        class="line"
        class:head
        class:ended={row.ended}
        class:shown
        data-pid={row.pid}
        onclick={(event) => pressedRow(event, row.pid)}
    >
        <td class="command-cell" class:folded={inFold}>
            <span class="press">
                <RowButton expanded={shown} onclick={() => toggleDetails(row.pid)}>
                    <span class="command" title={row.command}>{commandWords(row)}</span>
                </RowButton>
            </span>
        </td>
        <td class="numeric">{row.pid}</td>
        <td class="numeric">{listed && row.ppid > 0 ? row.ppid : ''}</td>
        <td>{row.user}</td>
        <td>{stamp(row.started)}</td>
        <td class="numeric">{listed ? `${row.cpu.toFixed(1)}%` : ''}</td>
        <td class="numeric">{listed && row.memory > 0 ? humanSize(row.memory) : ''}</td>
        <td class="folder"><span class="command" title={row.folder}>{row.folder}</span></td>
    </tr>
    {#if shown}
        <tr data-whole={row.pid}>
            <td class="whole" class:folded={inFold} colspan="8">{row.command}</td>
        </tr>
    {/if}
{/snippet}

{#snippet lines(row: ProcessRow, listed: boolean, head: boolean, inFold: boolean)}
    {@const shown = opened.includes(row.pid)}
    <div
        class="process"
        class:head
        class:ended={row.ended}
        class:folded={inFold}
        data-pid={row.pid}
    >
        <RowButton expanded={shown} onclick={() => toggleDetails(row.pid)}>
            <span class="command" title={row.command}>{commandWords(row)}</span>
            <span class="second">
                {#each facts(row, listed) as word, at (at)}
                    <span>{word}</span>
                {/each}
            </span>
        </RowButton>
        {#if shown}
            <span class="fact">
                <span class="label">{t('processes.col_command')}</span>
                <span class="value broken">{row.command}</span>
            </span>
            {#each details(row, listed) as one (one.label)}
                <span class="fact" title={one.value}>
                    <span class="label">{one.label}</span>
                    <span class="value">{one.value}</span>
                </span>
            {/each}
        {/if}
    </div>
{/snippet}

{#snippet shellsFold(target: ProcessGroup)}
    {@const shells = plural('processes.shells', target.fold.length, target.fold.length)}
    <span class="fold-line">
        <FoldControl name={shells} {open} ontoggle={() => ontoggle?.()} chevron />
        <span>{shells}</span>
    </span>
{/snippet}

{#if narrow}
    <div class="narrow" data-terminal={group?.terminal}>
        {#if group === null}
            {#each sorted(matched) as row (row.pid)}
                <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                {@render lines(row, true, false, false)}
            {/each}
        {:else}
            {#if group.head.pid > 0}
                <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                {@render lines(group.head, group.listed, true, false)}
            {/if}
            {#each sorted(group.rows) as row (row.pid)}
                <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                {@render lines(row, true, false, false)}
            {/each}
            {#if group.fold.length > 0}
                <div class="process fold" data-fold={group.terminal}>
                    <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                    {@render shellsFold(group)}
                </div>
                {#if open}
                    {#each sorted(group.fold) as row (row.pid)}
                        <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                        {@render lines(row, true, false, true)}
                    {/each}
                {/if}
            {/if}
        {/if}
    </div>
{:else}
    <table>
        <thead>
            <tr>
                {#each columns as column (column.key)}
                    <th
                        scope="col"
                        class:numeric={column.numeric === true}
                        class:command-cell={column.key === 'command'}
                        aria-sort={ariaSort(column.key)}
                    >
                        <ToolButton plain label={column.label} onclick={() => onsort(column.key)} />
                    </th>
                {/each}
            </tr>
        </thead>
        {#if group === null}
            <tbody>
                {#each sorted(matched) as row (row.pid)}
                    <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                    {@render line(row, true, false, false)}
                {/each}
            </tbody>
        {:else}
            <tbody data-terminal={group.terminal}>
                {#if group.head.pid > 0}
                    <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                    {@render line(group.head, group.listed, true, false)}
                {/if}
                {#each sorted(group.rows) as row (row.pid)}
                    <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                    {@render line(row, true, false, false)}
                {/each}
                {#if group.fold.length > 0}
                    <tr class="fold" data-fold={group.terminal}>
                        <td colspan="8">
                            <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                            {@render shellsFold(group)}
                        </td>
                    </tr>
                    {#if open}
                        {#each sorted(group.fold) as row (row.pid)}
                            <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                            {@render line(row, true, false, true)}
                        {/each}
                    {/if}
                {/if}
            </tbody>
        {/if}
    </table>
{/if}

<style>
    table {
        width: 100%;
        border-collapse: collapse;
        color: var(--ink-txt, var(--ink));
    }

    /* The heading stays put while the body scrolls: the scroller is the view's. */
    thead th {
        position: sticky;
        top: 0;
        z-index: 1;
        background: var(--panel);
        border-bottom: 1px solid var(--line);
        padding: 3px 8px 2px;
        line-height: calc(var(--button-line) * var(--text-scale, 1));
        text-align: left;
        font-size: var(--fs-xs);
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: var(--muted-txt, var(--muted));
        white-space: nowrap;
    }

    /* Over a wallpaper the heading paints nothing: the box that scrolls the table sideways never
       scrolls up or down, so the heading scrolls away with its rows and is read off the tinted
       box as they are. */
    :global(body.wall) thead th {
        background: transparent;
    }

    :global(body.rice) thead th {
        text-transform: none;
    }

    thead th:hover {
        color: var(--accent-txt, var(--accent));
    }

    td {
        padding: 3px 8px 2px;
        line-height: calc(var(--button-line) * var(--text-scale, 1));
        border-bottom: 1px solid var(--line);
        vertical-align: top;
        white-space: nowrap;
    }

    :global(body.rice) td {
        border-bottom-style: dotted;
    }

    /* The program the terminal runs, first and bold. */
    .head td {
        font-weight: 700;
    }

    .line {
        cursor: pointer;
    }

    /* A process that has ended, in the muted text colour of the fold's row. */
    .ended td,
    .ended .command {
        color: var(--muted-txt, var(--muted));
    }

    .line:hover .command-cell .command {
        color: var(--accent-txt, var(--accent));
    }

    /* The whole command of the row above it: one step in, as the fold's rows stand, over as many
       lines as it takes. It asks for no width, so it never widens the table. */
    .shown td {
        border-bottom: 0;
    }

    .whole {
        max-width: 0;
        padding-left: calc(8px + 1.25em);
        overflow-wrap: anywhere;
        white-space: normal;
    }

    .whole.folded {
        padding-left: calc(8px + 2.5em);
    }

    /* The fold's row: its control and its count, in the muted text colour. */
    .fold td {
        color: var(--muted-txt, var(--muted));
    }

    .fold-line {
        display: inline-flex;
        align-items: center;
        gap: 4px;
    }

    .numeric {
        text-align: right;
        font-family: var(--font-num);
        font-variant-numeric: tabular-nums;
    }

    /* The command takes the width the other columns leave, and no less than 12em, below which the
       table scrolls sideways; the other columns are as wide as their values. A command in the fold
       stands one step in, under the fold's control. */
    .command-cell {
        width: 100%;
        min-width: 12em;
        max-width: 0;
    }

    /* The command's button has 6px of its own at each side, so its words stand under the head's. */
    td.command-cell {
        padding-left: 2px;
        padding-right: 2px;
    }

    td.command-cell.folded {
        padding-left: calc(2px + 1.25em);
    }

    /* The button takes the cell's width, and its command is cut there. */
    .press {
        display: flex;
        min-width: 0;
    }

    /* A long folder is cut with an ellipsis at a width of its own; its title holds it whole. */
    .folder {
        max-width: 28em;
    }

    /* A narrow pane's process: the table row's padding, line height and hairline, its command on
       the first line and its facts small and muted on the second, as a program of the Login node
       of Live HPC is drawn. */
    .process {
        display: flex;
        flex-direction: column;
        padding: 3px 8px 2px 2px;
        border-bottom: 1px solid var(--line);
        line-height: calc(var(--button-line) * var(--text-scale, 1));
        color: var(--ink-txt, var(--ink));
    }

    :global(body.rice) .process {
        border-bottom-style: dotted;
    }

    .process.folded {
        padding-left: calc(8px + 1.25em);
    }

    .process.fold {
        color: var(--muted-txt, var(--muted));
    }

    .process:hover .command {
        color: var(--accent-txt, var(--accent));
    }

    .head .command {
        font-weight: 700;
    }

    .second {
        display: flex;
        flex-wrap: wrap;
        column-gap: 8px;
        font-family: var(--font-num);
        font-variant-numeric: tabular-nums;
        font-size: var(--fs-sm);
        color: var(--muted-txt, var(--muted));
    }

    /* A detail: the label muted at the left, the value at the right, cut at its end when the pane
       is narrower than it; its title holds it whole. */
    .fact {
        display: flex;
        gap: 8px;
        padding-left: 6px;
        font-size: var(--fs-sm);
    }

    .fact .label {
        flex: none;
        color: var(--muted-txt, var(--muted));
    }

    .fact .value {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        text-align: right;
    }

    /* The whole command, over as many lines as it takes. */
    .fact .value.broken {
        overflow-wrap: anywhere;
        white-space: normal;
        text-align: left;
    }

    /* A long command line or folder is cut with an ellipsis; its title holds it whole. */
    .command {
        display: block;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
</style>
