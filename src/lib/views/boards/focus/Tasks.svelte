<script lang="ts">
    // Layer 3, view partial of views/boards/focus/Focus.svelte. The tasks section: the work the
    // reader set down, the due follow-ups, the open subtasks and the open entries of the tasks
    // file, dated or not, and the records' undated lines, in the same two columns as the command
    // center above it and with the same buttons. A dated row carries how far off its date is as its
    // tail ("in 3d", "3d ago") and the tone of its days, as a command center row does.
    //
    // It counts nothing. The lines are state/boards/ticker.ts's `tasks` list, already in the order
    // the three groups are drawn in, the dated lines of each first, and `taskGroups` sorts them
    // into the groups; the rows, their buttons and what a button writes are
    // views/boards/focus/rows.ts, which the command center draws its own rows with. A group with no
    // line draws nothing. While the Focus filter line hides lines of the section, by its picks or
    // by an Overdue tasks or Tasks ahead window other than a new tab's, the heading row says how
    // many ("1 hidden"). A section with no line at all draws nothing: the last line of the command
    // center's At a glance then lists what the filter hides (CommandCenter.svelte), and only on a
    // board without the command center is the heading row drawn alone with the count.
    //
    // A task of the tasks file with open subtasks in the section is drawn in the Tasks group as a
    // heading row of the ticker (ui/display/ticker/Ticker.svelte `heading`) at its own place in the
    // group, with those subtasks as rows set in under it, each named by its own `do` alone since
    // the heading names the task. The heading is the task's row, with its buttons, tail and tone.
    // The Subtasks group holds the subtasks of every other record, and those of a task whose own
    // line the section does not hold.
    //
    // A task entry's Remove asks the card's Delete question under the groups (views/shared/forms/
    // entry/DeleteAsk.svelte), naming any file that refers to the entry; its yes deletes the entry
    // and the answer is said on the board's outcome line, its No closes it with nothing written. A
    // second Remove while it is open asks about the second entry alone.

    import RootChip from '$lib/views/shared/card/RootChip.svelte';
    import Glyph from '$lib/ui/display/Glyph.svelte';
    import Ticker from '$lib/ui/display/ticker/Ticker.svelte';
    import type { TickerRow } from '$lib/ui/display/ticker/ticker-rows';
    import { hasTasks, taskGroups, type TaskLine, type TickerItem } from '$lib/state/boards/ticker';
    import { t } from '$lib/state/shared/words/text';
    import FoldHead from '$lib/ui/controls/heads/FoldHead.svelte';
    import DeleteAsk from '../../shared/forms/entry/DeleteAsk.svelte';
    import {
        act,
        dateTail,
        fileBlock,
        openLine,
        removeAsked,
        rowMaker,
        type SectionProps,
        type TaskEntry
    } from './rows';
    import { useState } from '$lib/state/client/use';

    const client = useState();

    type Props = SectionProps & {
        /**
         * How many lines the Focus filter line hides from the section, said on its heading row; 0
         * while the command center lists them instead.
         */
        hidden: number;
    };

    let { week, now, open, ontoggle, onproject, onsaid, hidden }: Props = $props();

    /** The lines of each group, which state/boards/ticker.ts sorts into them. */
    const lines = $derived(taskGroups(week?.tasks ?? []));

    /** The three groups of rows, and the line each row came from, by the row's own id. */
    const view = $derived.by(() => {
        const { index, row, kept } = rowMaker('t', fileBlock(client));
        const rows = (group: TickerItem[]): TickerRow[] =>
            group.map((line) => row(line, dateTail(line)));
        /** A line of the Tasks group: a plain row, or a heading with its subtasks under it. */
        const task = ({ line, subtasks }: TaskLine): TickerRow[] => {
            const own = row(line, dateTail(line));
            if (subtasks.length === 0) return [own];
            return [
                { ...own, heading: true },
                ...subtasks.map((one) => ({
                    ...row(one, dateTail(one)),
                    label: one.subtaskDo ?? one.label,
                    under: true
                }))
            ];
        };
        return {
            index,
            kept,
            followups: rows(lines.followups),
            subtasks: rows(lines.subtasks),
            tasks: lines.tasks.flatMap(task)
        };
    });

    const anything = $derived(hasTasks(lines) || hidden > 0);

    /**
     * A line opens what it names (rows.ts `openLine`): a project's tab, or the page of the
     * collection entry it names, a task of the tasks file or the record of a follow-up or a
     * subtask.
     */
    function pick(id: string): void {
        const line = view.index[id];
        if (line !== undefined) {
            openLine(client, line, onproject);
        }
    }

    /** The task entry whose Remove asks its question under the section, null while none does. */
    let asking = $state<TaskEntry | null>(null);

    /**
     * One button on one line, and the one sentence the board says about what it wrote. A task
     * entry's Remove writes nothing: it opens the question for that entry, in place of any other.
     */
    async function run(id: string, action: string): Promise<void> {
        const asked = removeAsked(view.index[id], action);
        if (asked !== null) {
            asking = asked;
            return;
        }
        const said = await act(client, view.index[id], action, now);
        if (said !== null) onsaid(said);
    }
</script>

{#snippet marked(text: string)}
    <RootChip record={{ root: text }} />
{/snippet}

{#snippet gone()}
    <span class="hidden">{t('focus.hidden', hidden)}</span>
{/snippet}

{#snippet group(label: string, glyph: string, rows: TickerRow[])}
    {#if rows.length > 0}
        <div class="grp">
            <p class="lbl">
                {#if glyph !== ''}
                    <Glyph name={glyph} />
                {/if}
                {label}
            </p>
            <Ticker {rows} onpick={pick} onaction={run} reveal kept={view.kept} {marked} />
        </div>
    {/if}
{/snippet}

{#if anything}
    <section class="tasks" data-surface>
        <FoldHead
            glyph={t('focus.tasks.heading_glyph')}
            title={t('focus.tasks.heading')}
            name={t('focus.tasks.heading')}
            {open}
            {ontoggle}
            end={hidden > 0 ? gone : undefined}
        />
        {#if open}
            <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
            {@render group(
                t('focus.tasks.grp_followups_label'),
                t('focus.command.grp_followups_glyph'),
                view.followups
            )}
            <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
            {@render group(
                t('focus.tasks.grp_subtasks_label'),
                t('focus.command.grp_subtask_glyph'),
                view.subtasks
            )}
            <!-- eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- a render tag has no statement position -->
            {@render group(t('focus.tasks.grp_tasks_label'), '', view.tasks)}
            {#if asking !== null}
                {#key `${asking.collection}:${asking.id}`}
                    <div class="ask">
                        <DeleteAsk
                            collection={asking.collection}
                            id={asking.id}
                            {onsaid}
                            onclose={() => (asking = null)}
                        />
                    </div>
                {/key}
            {/if}
        {/if}
    </section>
{/if}

<style>
    .tasks {
        padding: 4px 8px;
        border: 1px solid var(--line);
        border-left: 3px solid var(--c-teal);
        border-radius: var(--input-radius);
        background: var(--chip);
        columns: 2 22em;
        column-gap: 16px;
    }

    /* Over a wallpaper the section is the one translucent layer under its rows, so it carries
       `data-surface`; drawn inside a surface already (a free float's fill) it paints nothing. */
    :global(body.wall) .tasks {
        background: var(--chip-on-wall);
        backdrop-filter: blur(var(--wall-blur));
    }

    :global(body.wall [data-surface]) .tasks {
        background: transparent;
        backdrop-filter: none;
    }
    /* How many lines the Focus filter line hides, at the end of the heading row in small muted
       words. */
    .hidden {
        font-size: var(--fs-xs);
        color: var(--muted-txt, var(--muted));
    }

    .grp {
        margin-top: 4px;
        break-inside: avoid;
    }

    /* The question a task's Remove asks spans both columns, under the groups. */
    .ask {
        column-span: all;
        margin-top: 4px;
    }
    .lbl {
        display: flex;
        align-items: center;
        gap: 6px;
        margin: 0 0 2px;
        font-size: var(--fs-xs);
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: var(--accent-txt, var(--accent));
    }
</style>
