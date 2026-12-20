<script lang="ts">
    // Layer 3, view partial of Login.svelte. The account's own part of the Login node section of a
    // cluster in Live HPC, from the login node's reading of the last poll that answered for it
    // (server/machine/hpc/poll/login.ts): with `kind` set to `programs`, the account's programs
    // running on the login node, each its command line, its process id, how long it has run, its
    // CPU percent and the memory it holds; with `sessions`, its tmux and screen sessions, each its
    // name, whether it is tmux or screen, its windows where tmux counts them, whether a terminal is
    // attached to it, and when tmux started it. The rows are drawn as the other sections' rows are
    // (jobs/Shown.svelte): the table in a wide pane, the command or the session's name taking the
    // room the other columns leave, and in a narrow pane two lines per row, the name, then the
    // other fields. A reading with no row says so in the Empty primitive's words.
    //
    // Each row carries Stop, at a row's right end as a job's Cancel Job is (jobs/Shown.svelte), and
    // at the right end of the first line in a narrow pane. A press asks first in the Confirm
    // primitive, since a stopped program or session cannot be had back; on yes the server stops
    // it on the cluster and polls again (server/machine/hpc/poll/login.ts `loginStopCommand`), and
    // a stop that fails says why under the rows. Stop cannot be pressed while the cluster is not
    // answering.

    import Shown from '../jobs/Shown.svelte';
    import ToolButton from '$lib/ui/controls/tool-button/ToolButton.svelte';
    import Confirm from '$lib/ui/controls/confirm/Confirm.svelte';
    import { useState } from '$lib/state/client/use';
    import { type Column, cellText } from '$lib/ui/display/table/table-rows';
    import { localLabel } from '$lib/state/system/machine/hpc/hpc';
    import { sizeWords } from '$lib/state/system/machine/recover-words';
    import { plural, t } from '$lib/state/shared/words/text';
    import type { HpcLogin } from '$lib/state/system/machine/hpc/hpc';

    let {
        kind,
        login,
        narrow,
        resource,
        live
    }: {
        /** Which rows of the reading the part draws. */
        kind: 'programs' | 'sessions';
        login: HpcLogin;
        /** Whether the pane is narrower than its bound, which draws each row in two lines. */
        narrow: boolean;
        /** The key of the cluster whose login node the rows are on. */
        resource: string;
        /** Whether the cluster is answering, without which Stop cannot be pressed. */
        live: boolean;
    } = $props();

    const {
        hpc: { command }
    } = useState();

    /** What a Stop names to the server: a program by its id, or a terminal session. */
    type Target =
        | { kind: 'program'; pid: string }
        | { kind: 'tmux'; socket: string; name: string }
        | { kind: 'screen'; socket: string };

    /** One row as the table and the two lines draw it: its name, then its other fields. */
    type Row = { id: string; name: string; rest: string[]; ask: string; target: Target } & Record<
        string,
        unknown
    >;

    /** The row a Stop is asked about, or null. */
    let asking: Row | null = $state(null);
    /** Why the last Stop failed, or empty. */
    let outcome = $state('');

    /** Stop one row on the cluster, and say why when it fails. */
    async function stop(row: Row): Promise<void> {
        outcome = '';
        let answer: Record<string, unknown>;
        try {
            answer = await command({ action: 'stop_login', resource, target: row.target });
        } catch {
            answer = { status: 'error' };
        }
        if (answer.status !== 'ok') {
            const hint = typeof answer.hint === 'string' ? answer.hint : '';
            outcome = t('hpc.login_own_stop_failed', row.name, hint);
        }
    }

    const columns = $derived<Column[]>(
        kind === 'programs'
            ? [
                  { key: 'name', label: t('hpc.login_col_command') },
                  { key: 'pid', label: t('hpc.login_col_pid') },
                  { key: 'ran', label: t('hpc.login_col_ran') },
                  { key: 'cpu', label: t('hpc.login_col_cpu') },
                  { key: 'memory', label: t('hpc.login_col_memory') }
              ]
            : [
                  { key: 'name', label: t('hpc.login_col_session') },
                  { key: 'kind', label: t('hpc.login_col_kind') },
                  { key: 'windows', label: t('hpc.login_col_windows') },
                  { key: 'state', label: t('hpc.col_state') },
                  { key: 'made', label: t('hpc.login_col_made') }
              ]
    );

    const rows = $derived<Row[]>(
        kind === 'programs'
            ? login.programs.map((one) => {
                  const cpu = t('hpc.login_cpu', one.cpu.toFixed(1));
                  const memory = sizeWords(one.rssKib * 1024);
                  return {
                      id: one.pid,
                      ask: t('hpc.login_program_stop_confirm', one.command, one.pid),
                      target: { kind: 'program' as const, pid: one.pid },
                      name: one.command,
                      pid: one.pid,
                      ran: one.elapsed,
                      cpu,
                      memory,
                      rest: [t('hpc.login_pid', one.pid), one.elapsed, cpu, memory]
                  };
              })
            : login.sessions.map((one) => {
                  const windows = one.windows === null ? '' : String(one.windows);
                  const state = one.attached ? t('hpc.login_attached') : t('hpc.login_detached');
                  const made = one.created === null ? '' : localLabel(one.created);
                  return {
                      id: `${one.kind}:${one.socket}:${one.name}`,
                      ask: t('hpc.login_session_stop_confirm', one.kind, one.name),
                      target:
                          one.kind === 'tmux'
                              ? { kind: 'tmux' as const, socket: one.socket, name: one.name }
                              : { kind: 'screen' as const, socket: one.socket },
                      name: one.name,
                      kind: one.kind,
                      windows,
                      state,
                      made,
                      rest: [
                          one.kind,
                          ...(one.windows === null
                              ? []
                              : [plural('hpc.login_windows', one.windows, one.windows)]),
                          state,
                          ...(made === '' ? [] : [made])
                      ]
                  };
              })
    );
</script>

{#snippet stopOf(row: Row, tabindex = 0)}
    <ToolButton
        label={t('hpc.login_stop')}
        glyph="job_cancel"
        title={t('hpc.login_own_stop_title', row.name)}
        disabled={!live}
        {tabindex}
        onclick={() => (asking = row)}
    />
{/snippet}

{#snippet cell(row: Record<string, unknown>, column: Column)}
    {cellText(row[column.key])}
{/snippet}

{#snippet rowControls(row: Record<string, unknown>)}
    <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
    {@render stopOf(row as Row)}
{/snippet}

{#snippet line(row: Row)}
    <li class="row" role="none">
        <span class="first">
            <span class="name">{row.name}</span>
            <span class="stop">
                <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
                {@render stopOf(row)}
            </span>
        </span>
        <span class="second">
            {#each row.rest as word, at (at)}
                <span>{word}</span>
            {/each}
        </span>
    </li>
{/snippet}

<Shown
    {rows}
    empty={kind === 'programs' ? t('hpc.login_programs_none') : t('hpc.login_sessions_none')}
    {narrow}
    {columns}
    tableRows={rows}
    {cell}
    controls={rowControls}
    {line}
/>
{#if outcome !== ''}
    <li class="outcome" role="none">{outcome}</li>
{/if}

{#if asking}
    <Confirm
        message={asking.ask}
        confirm={t('hpc.login_stop')}
        cancel={t('ui.confirm_cancel')}
        onconfirm={() => {
            const one = asking;
            asking = null;
            if (one !== null) void stop(one);
        }}
        oncancel={() => (asking = null)}
    />
{/if}

<style>
    /* A narrow row: the table row's padding, line height and hairline, its second line small, as
       a Recover session's two lines are drawn (login/Login.svelte). */
    .row {
        display: flex;
        flex-direction: column;
        margin-left: var(--hpc-rows);
        padding: var(--table-cell-pad, 3px 8px 2px);
        border-bottom: 1px solid var(--line);
        line-height: calc(var(--button-line) * var(--text-scale, 1));
        font-size: var(--fs-md);
        color: var(--ink-txt, var(--ink));
    }

    /* Line 1: the name breaks inside itself only where it is longer than the room beside Stop,
       which keeps its width at the line's right end. */
    .first {
        display: flex;
        align-items: flex-start;
        gap: 6px;
    }

    .name {
        flex: 1 1 auto;
        min-width: 0;
        overflow-wrap: anywhere;
    }

    .stop {
        display: inline-flex;
        flex: none;
    }

    .outcome {
        color: var(--ink-txt);
        font-size: var(--fs-md);
        padding: 4px 8px 0 var(--hpc-rows);
    }

    .second {
        display: flex;
        flex-wrap: wrap;
        column-gap: 8px;
        font-size: var(--fs-sm);
        color: var(--muted-txt, var(--muted));
    }
</style>
