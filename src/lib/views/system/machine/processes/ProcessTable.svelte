<script lang="ts">
    // Layer 3, view partial. One table of the Processes view, with its own column heads and its
    // own sort: for an oculus terminal (`group`), the program it runs first and bold, the
    // terminal's other processes under it, and its shells with what they started in a fold under
    // them, closed until opened, its row saying how many processes it holds; for the processes
    // matched by name (`group` null), those rows. A press on a column head sorts this table alone,
    // within the rows and within the fold, the program staying first. The terminal's name and Stop
    // are on its group's strip (Processes.svelte). The command is the first column and takes the
    // width the others leave, the folder is last. The table primitive draws one sorted body, so
    // this draws its own body and takes its ordering from the primitive's `order`.
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import FoldControl from '$lib/ui/controls/heads/FoldControl.svelte';
    import { order } from '$lib/ui/display/table/table-rows';
    import { humanSize } from '$lib/state/boards/board';
    import { stamp } from '$lib/state/shared/words/format';
    import { plural, t } from '$lib/state/shared/words/text';
    import type {
        ProcessGroup,
        ProcessRow,
        ProcessesSort
    } from '$lib/state/system/machine/processes/processes';

    type Props = {
        /** The terminal the table is of, or null for the processes matched by name. */
        group: ProcessGroup | null;
        /** The processes matched by name, the rows of a table of no terminal. */
        matched?: ProcessRow[];
        sort: ProcessesSort;
        onsort: (key: ProcessesSort['key']) => void;
        /** Whether the terminal's fold of shells is open, and the press on its fold row. */
        open?: boolean;
        ontoggle?: () => void;
    };
    let { group, matched = [], sort, onsort, open = false, ontoggle }: Props = $props();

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

    /** The rows ordered by the sort in force. */
    function sorted(rows: ProcessRow[]): ProcessRow[] {
        return order(rows, sort) as ProcessRow[];
    }

    function ariaSort(key: string): 'ascending' | 'descending' | 'none' {
        if (sort.key !== key) return 'none';
        return sort.direction === 'asc' ? 'ascending' : 'descending';
    }
</script>

{#snippet line(row: ProcessRow, listed: boolean, head: boolean, inFold: boolean)}
    <tr class:head data-pid={row.pid}>
        <td class="command-cell" class:folded={inFold}>
            <span class="command" title={row.command}>{row.command}</span>
        </td>
        <td class="numeric">{row.pid}</td>
        <td class="numeric">{listed && row.ppid > 0 ? row.ppid : ''}</td>
        <td>{row.user}</td>
        <td>{stamp(row.started)}</td>
        <td class="numeric">{listed ? `${row.cpu.toFixed(1)}%` : ''}</td>
        <td class="numeric">{listed && row.memory > 0 ? humanSize(row.memory) : ''}</td>
        <td class="folder"><span class="command" title={row.folder}>{row.folder}</span></td>
    </tr>
{/snippet}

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
        {@const shells = plural('processes.shells', group.fold.length, group.fold.length)}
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
                        <span class="fold-line">
                            <FoldControl
                                name={shells}
                                {open}
                                ontoggle={() => ontoggle?.()}
                                chevron
                            />
                            <span>{shells}</span>
                        </span>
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

    .command-cell.folded {
        padding-left: calc(8px + 1.25em);
    }

    /* A long folder is cut with an ellipsis at a width of its own; its title holds it whole. */
    .folder {
        max-width: 28em;
    }

    /* A long command line or folder is cut with an ellipsis; its title holds it whole. */
    .command {
        display: block;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
</style>
