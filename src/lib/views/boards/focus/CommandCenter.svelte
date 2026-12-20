<script lang="ts">
    // Layer 3, view partial of views/boards/focus/Focus.svelte. The command center: the dates the
    // records hold (a paper's or a grant's deadline, a call, a lead's closing day, a dated entry),
    // overdue or ahead, with the snoozed, attention and refresh lines, in two columns under one
    // heading, with the buttons each line can be acted on by. The follow-ups, the subtasks and the
    // tasks file's entries are the tasks section's, dated or not.
    //
    // It counts nothing. The groups are the ticker the board hands it and state/feeds/feeds.ts's
    // refresh lines over the portfolio the board hands it, both of the records the Focus filter
    // keeps, and the heading row says how many rows the filter hides; what is here is the markup,
    // the words, the writes and the opening controls. A line says its category and what it can be
    // written to (`kind` and `target`), and this file turns the two into a sentence through the
    // text catalog, the sentence chosen by what the line was read from (its target's kind) and the
    // noun by its category's word of `ticker_categories`; the target also becomes buttons, and what
    // one writes, in views/boards/focus/rows.ts, which the tasks section draws its rows with too. A
    // line naming a project opens its tab, and a line naming a collection entry (a funding scheme,
    // a dated entry, a conference call's venue) the entry's page, as a card's title does (rows.ts
    // `openLine`), the collection's view when that page cannot be found; a lead line reveals the
    // lead in the Leads view; refresh lines ask the shell for the Update tray through the ui store.
    //
    // The lines of Needs attention and At a glance are the views' own, each handed by its
    // registration's `attention` hook over the portfolio the Focus filter keeps, already worded,
    // and gathered in the order of the group's list of the layout's `command_center:`
    // (state/boards/focus/fix.ts `commandCenter`, command-lines.ts). The lines of To fix are the
    // audit's open findings of the kinds its list names, read from the open rows of the findings
    // store (state/system/findings/findings.svelte.ts), over the projects the Focus filter keeps
    // (fix.ts `fixItems`), each naming its project by the board's label mode and saying the
    // finding's sentence. A press on a line opens what the line names: a view, a record revealed
    // in it or the tab state it is opened with, or a session; a line of To fix opens the view where
    // its finding is set right. A line that covers several items (the threads of the plate, the
    // repositories with work not pushed) folds open to them, closed until the reader opens it, the
    // fold kept in the tab's state by the board; a thread's sender and subject are drawn as the
    // characters they hold, since a mail header is not Markdown.
    //
    // The right of the heading row holds one button per usage account with a window read, its label
    // and its windows' use (command-lines.ts `usageButtons`), a click on it opening the Usage view;
    // then the live HPC pill: the running and pending counts from
    // state/system/machine/hpc/hpc.svelte.ts, summed over the clusters whose queue is current and
    // drawn only while that sum is not empty, and a click on it opens the Live HPC view.

    import type { TickerRow } from '$lib/ui/display/ticker/ticker-rows';
    import {
        deadlinesByCategory,
        tickerCategories,
        type TickerItem
    } from '$lib/state/boards/ticker';
    import { focusLabel, type FoldKey, type Snapshot } from '$lib/state/boards/focus';
    import { commandCenter, fixItems } from '$lib/state/boards/focus/fix';
    import { refresh } from '$lib/state/feeds/feeds';
    import { t } from '$lib/state/shared/words/text';
    import { instanceMap, recordField } from '$lib/state/workbench/layout';
    import { openFocusFindings } from '$lib/state/workbench/navigation/status';
    import { act, fileBlock, openLine, rowMaker, type SectionProps } from './rows';
    import { attentionRun, fixRun, usageButtons, type CommandPress } from './command-lines';
    import CommandCenterView from './CommandCenterView.svelte';
    import { useState } from '$lib/state/client/use';
    import { vocabOf } from '$lib/state/shared/words/tones';

    const client = useState();

    const {
        entities: { usage },
        findings,
        inbox: { state: inboxState },
        layout: { openView },
        registry,
        schedule: { offered, taskLabel },
        selectors: { configMap },
        terminals: { openSession },
        ui: { instanceState, requestUpdateTray, setInstanceState }
    } = client;

    type Props = SectionProps & {
        /**
         * The portfolio with the records the Focus filter keeps, which the views' lines of Needs
         * attention are counted over.
         */
        snapshot: Snapshot | null;
        /** How many rows the Focus filter hides from the command center. */
        hidden: number;
        /** Whether a fold of a line of Needs attention is open, and the press that turns it. */
        isOpen: (key: FoldKey) => boolean;
        onfold: (key: FoldKey) => void;
    };

    let { week, now, open, ontoggle, onproject, onsaid, snapshot, hidden, isOpen, onfold }: Props =
        $props();

    const nudges = $derived(
        snapshot === null ? [] : refresh(snapshot, now, inboxState()?.notesRun ?? null, offered())
    );

    /** The deadline categories of every hub's words, in the order the groups are drawn. */
    const categories = $derived(tickerCategories(vocabOf()));

    /**
     * The noun a line of an entry or a lead is named by, the overdue noun once overdue, as the
     * line's category word names them; the empty text for a word that names none.
     */
    function noun(line: TickerItem, overdue: boolean): string {
        const category = categories.find((one) => one.key === line.kind);
        const key = overdue ? category?.overdueNoun : category?.noun;
        return key === undefined ? '' : t(key);
    }

    /**
     * An overdue line's sentence, by what it was read from: a project's deadline, a funding
     * scheme's, or an entry's, named by its category's overdue noun.
     */
    function overdueTail(line: TickerItem): string {
        const days = -(line.days ?? 0);
        const source = line.target?.kind;
        if (source === 'manifest') return t('focus.command.overdue_deadline', days);
        if (source === 'funding') return t('focus.command.overdue_funding', days);
        return t('focus.command.overdue_generic', noun(line, true), days);
    }

    /**
     * A dated line's sentence, by what it was read from: a project's deadline, a funding scheme's,
     * a venue's call by its date or its usual month, or a lead's or an entry's date, named by its
     * category's noun.
     */
    function deadlineTail(line: TickerItem): string {
        const days = line.days ?? 0;
        const source = line.target?.kind;
        if (source === 'manifest') return t('focus.command.submission_deadline', days);
        if (source === 'funding') return t('focus.command.funding_deadline', days);
        if (source === 'venue') {
            if (line.days !== null) return t('focus.command.conference_call', days);
            return t('focus.command.conference_call_approx', monthWords(line.months ?? 0));
        }
        return t('focus.command.generic_in', noun(line, false), days);
    }

    function monthWords(months: number): string {
        if (months === 0) return t('focus.command.this_month');
        if (months === 1) return t('focus.command.next_month');
        return t('focus.command.in_months', months);
    }

    /** The glyph one refresh nudge is drawn with. */
    function refreshGlyph(feed: string): string {
        if (feed === 'inbox') return t('focus.command.inbox_glyph');
        if (feed === 'scout') return t('focus.command.scout_glyph');
        return t('focus.command.radar_glyph');
    }

    /** Everything the strip draws, and the line each row came from, by the row's own id. */
    const view = $derived.by(() => {
        const { index, row, kept } = rowMaker('r', fileBlock(client));
        const groups = deadlinesByCategory(week?.deadlines ?? [], categories).map((one) => ({
            category: one.category.key,
            label: t(one.category.label ?? 'focus.command.kind_other'),
            rows: one.lines.map((line) => row(line, deadlineTail(line)))
        }));
        return {
            index,
            kept,
            overdue: (week?.overdue ?? []).map((line) => row(line, overdueTail(line))),
            categories: groups,
            snoozed: (week?.snoozed ?? []).map((line) => row(line, ''))
        };
    });

    /** The words of the three listed groups in drawing order, by the layout's `command_center:`. */
    const lists = $derived(commandCenter(configMap()).groups);

    /**
     * The lines of Needs attention, To fix and At a glance over the portfolio the Focus filter
     * keeps, each with what its rows open and which of them fold.
     */
    const attention = $derived.by(() => {
        if (snapshot === null) return null;
        const scope = { snapshot, now };
        const projects = Object.values(snapshot.entities.projects);
        const mode = configMap().focus_label_mode;
        return {
            needs: attentionRun(lists.needs_attention, registry, client, scope, isOpen),
            fix: fixRun(fixItems(lists.to_fix, findings.open(), projects), (project) =>
                focusLabel(project, mode)
            ),
            glance: attentionRun(lists.at_a_glance, registry, client, scope, isOpen)
        };
    });

    /** The press of one row of the three listed groups, by the row's id. */
    function pressOf(id: string): CommandPress | undefined {
        return (
            attention?.needs.presses.get(id) ??
            attention?.fix.presses.get(id) ??
            attention?.glance.presses.get(id)
        );
    }

    /** The buttons of the heading row for the usage accounts, by account. */
    const usageRow = $derived(usageButtons(usage()?.accounts ?? []));

    /**
     * The "refresh live data" rows: what is stale, how stale, and the command that refreshes it.
     */
    const refreshView = $derived.by(() => {
        const index: Record<string, (typeof nudges)[number] | undefined> = {};
        const rows = nudges.map((one, at): TickerRow => {
            const id = `refresh:${one.feed}:${at}`;
            index[id] = one;
            const task = taskLabel(one.task);
            const label =
                one.feed === 'inbox'
                    ? t('focus.command.refresh_inbox_plain', one.days ?? 0, task)
                    : one.feed === 'scout'
                      ? t('focus.command.refresh_scout_plain', task, one.days ?? 0)
                      : t(
                            'focus.command.refresh_radar_plain',
                            task,
                            one.days === null
                                ? t('focus.command.never_run')
                                : t('focus.command.last_refreshed', one.days)
                        );
            return { id, glyph: refreshGlyph(one.feed), label };
        });
        return { index, rows };
    });

    /**
     * Reveal a lead in the Leads view, its closed leads open: transient reveal state on the
     * instance that was activated, never in layout identity.
     */
    function revealLead(item: string): void {
        const id = openView('leads');
        setInstanceState(id, {
            ...instanceMap(instanceState(id)),
            reveal: recordField(item),
            expiredOpen: true,
            search: ''
        });
    }

    /**
     * A ticker line opens what it names: a lead revealed in the Leads view, and any other line as
     * `openLine` opens it, a project's tab or the page of the collection entry it names.
     */
    function pick(id: string): void {
        const line = view.index[id];
        if (line === undefined) return;
        if (line.target?.kind === 'lead') revealLead(line.target.id);
        else openLine(client, line, onproject);
    }

    /**
     * Open what one line of the command center names: a session in the page's Terminal tab, the
     * board's own Findings section opened and scrolled into view, or a view, opened with the tab
     * state the line gives and with the fields it sets written over the state of the tab it lands
     * on.
     */
    function pickAttention(id: string): void {
        const press = pressOf(id);
        if (press === undefined) return;
        if ('findings' in press) {
            openFocusFindings(openView, { instanceState, setInstanceState });
            return;
        }
        if ('session' in press) {
            openSession({
                session: press.session,
                label: press.label,
                press: true,
                documents: true
            });
            return;
        }
        const tab = openView(press.view, press.state);
        if (press.set !== undefined) {
            setInstanceState(tab, { ...instanceMap(instanceState(tab)), ...press.set });
        }
    }

    /** The press of the fold control of a line of Needs attention, by the line's row. */
    function foldAttention(id: string): void {
        const key = attention?.needs.folds.get(id) ?? attention?.glance.folds.get(id);
        if (key !== undefined) onfold(key);
    }

    /** Open the shell-owned Update tray for a nudge that still belongs to the rendered rows. */
    function pickRefresh(id: string): void {
        if (refreshView.index[id] !== undefined) requestUpdateTray();
    }

    /** One button on one line, and the one sentence the board says about what it wrote. */
    async function run(id: string, action: string): Promise<void> {
        const said = await act(client, view.index[id], action, now);
        if (said !== null) onsaid(said);
    }
</script>

<CommandCenterView
    {view}
    {open}
    {hidden}
    {ontoggle}
    attentionRows={attention?.needs.rows ?? []}
    fixRows={attention?.fix.rows ?? []}
    glanceRows={attention?.glance.rows ?? []}
    onfold={foldAttention}
    {usageRow}
    refreshRows={refreshView.rows}
    onpick={pick}
    onaction={run}
    onattention={pickAttention}
    onrefresh={pickRefresh}
/>
