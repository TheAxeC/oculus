// Layer 2, client state. Reactive view badges over the latest portfolio and socket feed payload,
// drawn in the view catalogue and on pane tabs.
// The snapshot summary remains the starting and read-error fallback until a usable feed arrives.
//
// Beside the words a tab draws, the store answers the counts themselves, as numbers: the count
// each view draws (a registration's `countPart`), read from the same state the tab reads, so a
// tab and the rail never count one thing two ways. Whether a view's tabs draw its count and
// whether the rail sums it is the view's row of `counts` in config/defaults/layout.yml
// (`countFlags`): the rail sums the views whose row says `rail: true`, Talks & Events among them,
// and no list of views in code decides it.
//
// It also words the lines each view hands the Focus command center through its registration's
// `attention` hook (navigation/registry.ts `AttentionLine`), drawn under Needs attention or At a
// glance as the layout's `command_center:` places the view, read from the same stores its badges
// read, each in its view's catalog: a repository of the Repositories list with changed files or
// commits not pushed, a deposit mirror never among them; a deposit whose mark of the deposit checks
// counts changed files or commits not pushed, or that the deposit check found behind its code
// folder; a reproduction the reproduction check found behind its deposit; a session waiting for its
// reader's answer; an event of today not yet ended; the threads waiting on an answer or an action;
// the days since the last LinkedIn post past its cadence; and each venue carrying too many
// in-flight papers. A view with several items hands one line naming how many, which folds open to a
// line for each; a view with one names it on its line.

import { focusNumber } from '../../../data/sources/config/sections/focus.ts';
import type { Catalog } from '../../../data/sources/config/catalog/options.ts';
import type { EntitiesStore } from '../../shared/stores/shapes.ts';
import type { FeedsStore, FeedState } from '../../feeds/feeds.svelte.ts';
import { daysSince } from '../../feeds/feeds.ts';
import type { ProblemsStore } from '../../system/problems.svelte.ts';
import { depositsCount as depositsCountOf } from '../../system/deposit-words.ts';
import {
    shownChanges,
    untrackedChanges,
    type UntrackedChanges
} from '../../sources/repositories/changes/untracked.ts';
import { canPublish, repositoryLabels } from '../../sources/repositories/repositories.ts';
import type { CalendarStore } from '../../life/calendar.svelte.ts';
import { startTime } from '../../life/calendar.ts';
import type { HpcStore } from '../../system/machine/hpc/hpc.svelte.ts';
import type { InboxStore } from '../../feeds/inbox.svelte.ts';
import { newestFirst, threadAge, threadName } from '../../feeds/inbox.ts';
import { splitPosts } from '../../feeds/linkedin.ts';
import { needsInput, sessionRows } from '../../sessions/folds.ts';
import type { AttentionLine, AttentionPress, AttentionScope } from '../navigation/registry.ts';
import { plural, pluralOf, t } from '../../shared/words/text.ts';
import { recordField } from '../../shared/page/records.ts';
import { statusTone, toneOf } from '../../shared/words/tones.ts';
import { countRow, countText, leadsDue, linkedinOverdue, matchedEntries } from './rail-badges.ts';
import { railCount } from '../../../data/shapes/boards/categories.ts';
import { byKey } from '../../../data/helpers/guards.ts';
import type { BoardItem, BoardPreset } from '../../boards/board/index.ts';
import { stagedEntries } from '../../boards/focus/focus-lanes.ts';
import { venueLoad, venueWarn } from '../../boards/ticker.ts';
import { pageLookup, venuePage } from '../../forms/page-entry.ts';
import {
    REPRODUCTION_FINDINGS,
    type Collection,
    type DepositRow,
    type GitState,
    type RegistryWord
} from '../../../data/model/index.ts';
import { hasWord, recordWords, type WordsOf } from '../../../data/shapes/vocab-keys.ts';

/** One coloured count drawn as a cell on a pane tab. `color` is a theme hue name. */
export type BadgeCell = { count: number; color: string; label: string };

/**
 * The count one view draws, as a number, and the tone its tab's badge has, a hue name from
 * state/shared/words/tones.ts: an urgency tone (red, amber, green) where the view or its `counts`
 * row's `tone:` sets one, else the hue of the statuses or the cell it counts, as the Funding
 * count's violet, or none. The rail sums it when the view's row says so.
 */
export type RailPart = { count: number; tone?: string };

/** Where a view's count is drawn: on its tabs and catalogue entry, and in the rail's sum. */
type CountFlags = { tab: boolean; rail: boolean };

/** A socket feed with readable entries that can supply a badge count. */
function available(feed: FeedState | null): feed is FeedState {
    return feed?.ok === true && feed.error === undefined && feed.missing !== true;
}

/** The glyph of the red mark a view badge draws when something it watches is past due. */
const OVERDUE_GLYPH = 'bang';

/** The hover text shared by a split strip and its compact badge. */
function cellsTitle(cells: BadgeCell[]): string {
    return cells
        .map((cell) => t('views.badge_cell', cell.label, cell.count))
        .join(t('views.badge_separator'));
}

/**
 * The cells of a tab summed into one part, in the tone of the first cell that counts anything, so
 * Live HPC's part takes the running tone while a job runs and the pending tone while jobs only
 * wait.
 */
function cellsPart(cells: BadgeCell[]): RailPart {
    const count = cells.reduce((sum, cell) => sum + cell.count, 0);
    const first = cells.find((cell) => cell.count > 0);
    return first === undefined ? { count } : { count, tone: first.color };
}

/**
 * The work of one repository not yet pushed: its changed files, each path counted once whatever
 * groups list it; its commits not pushed, none while the branch tracks nothing; and whether
 * Publish Branch is offered for a branch that holds a commit no remote-tracking branch holds
 * (`localCommits`), so a branch just made from a pushed one is no work.
 */
type GitWork = { changed: number; ahead: number; unpublished: boolean };

/**
 * The work of a repository's git state as its change groups show it under `how`, and null for a
 * root that is no repository or one with no such work.
 */
function gitWork(state: GitState | null, how: UntrackedChanges | null): GitWork | null {
    if (state?.repository !== true) return null;
    const shown = shownChanges(state, how);
    const lists = [shown.staged, shown.unstaged, shown.untracked, shown.conflicted];
    const paths = new Set(lists.flat().map((entry) => entry.path));
    const work = {
        changed: paths.size,
        ahead: state.upstream === true ? state.ahead : 0,
        unpublished: canPublish(state) && state.localCommits > 0
    };
    return work.changed + work.ahead === 0 && !work.unpublished ? null : work;
}

/**
 * The words of one repository's or deposit's work: its name, then its changed files, its commits
 * not pushed and Publish Branch where each applies ("oculus: 3 changed files, 2 commits not
 * pushed").
 */
function workWords(name: string, work: GitWork): string {
    const parts = [
        ...(work.changed > 0
            ? [plural('repositories.attention_changed', work.changed, work.changed)]
            : []),
        ...(work.ahead > 0
            ? [plural('repositories.attention_unpushed', work.ahead, work.ahead)]
            : []),
        ...(work.unpublished ? [t('repositories.publish')] : [])
    ];
    return t('repositories.attention_one', name, parts.join(t('repositories.attention_join')));
}

/**
 * A view's attention lines out of its items: none for none, the one item on its own line, and for
 * several one line in the words `many` gives their count, folding open to the items, whose press
 * opens the view `view`. `key` names the line among its view's.
 */
function gathered(
    items: AttentionLine[],
    glyph: string,
    many: (count: number) => string,
    view: string,
    key = 'all'
): AttentionLine[] {
    if (items.length <= 1) return items;
    return [{ key, glyph, label: many(items.length), press: { view }, items }];
}

/** The reactive view badges of one client. */
export type RailBadgesStore = {
    /** Where one view's count is drawn, from its row of `counts`; nowhere for a view with none. */
    countFlags: (view: string) => CountFlags;
    boardBadge: (view: string) => string;
    /**
     * The count a board gives the rail: its projects in the rows of `categories` carrying
     * `rail: true`, in the tone of the colour `rail_color` gives, and 0 when it has none there.
     */
    boardRail: (view: string) => RailPart;
    collectionCount: (key: string) => number;
    inboxCount: () => number;
    /** The open entries of the collection `key`, one flagged `open_badge`. */
    openCount: (key: string) => number;
    problemsCount: () => number;
    repositoriesCount: () => number;
    /**
     * The rows of the Deposits view with a tag among the projects whose status
     * `deposit.shown_statuses` lists, none while `audit.deposit_freshness` is off
     * (state/system/deposit-words.ts).
     */
    depositsCount: () => number;
    /** The sessions the Session list draws as needing input, an archived one left out. */
    sessionInputCount: () => number;
    /** The Position Leads due inside the `days` of their `counts` row, the Leads tab's count. */
    leadsCount: () => number;
    /** Today's events that have not ended, in the tone of the Calendar tab's cell. */
    calendarPart: () => RailPart;
    /** The running and pending jobs Live HPC's tab draws, summed, by `cellsPart`. */
    queuePart: () => RailPart;
    collectionBadge: (key: string) => string;
    collectionBadgeTone: (key: string) => string;
    collectionBadgeTitle: (key: string) => string;
    inboxBadge: () => string;
    leadsBadge: () => string;
    linkedinBadgeGlyph: () => string;
    /** The count of `openCount` as the badge draws it. */
    openBadge: (key: string) => string;
    problemsBadge: () => string;
    problemsBadgeTitle: () => string;
    repositoriesBadge: () => string;
    depositsBadge: () => string;
    boardCells: (view: string) => BadgeCell[];
    queueCells: () => BadgeCell[];
    calendarCells: () => BadgeCell[];
    boardBadgeTitle: (view: string) => string;
    queueBadgeTitle: () => string;
    calendarBadgeTitle: () => string;
    /** The Repositories view's attention lines: each repository with work not pushed. */
    repositoryLines: () => AttentionLine[];
    /**
     * The Deposits view's attention lines: each deposit of `rows` whose mirror has work not pushed
     * or that the deposit check found behind its code folder, then each whose reproduction is
     * behind it, named by `name`, the Deposits view's name of a project.
     */
    depositLines: (
        rows: readonly DepositRow[],
        name: (row: DepositRow) => string
    ) => AttentionLine[];
    /** The Sessions view's attention lines: each session that waits for its reader's answer. */
    sessionLines: () => AttentionLine[];
    /** The Calendar's attention lines: each event of today not yet ended. */
    calendarLines: () => AttentionLine[];
    /** The Inbox's attention line: the threads waiting on an answer or an action. */
    inboxLines: (scope: AttentionScope) => AttentionLine[];
    /** LinkedIn's attention line: the days since the last post, once past the cadence. */
    linkedinLines: (scope: AttentionScope) => AttentionLine[];
    /** The Venues view's attention lines: each venue carrying too many in-flight papers. */
    venueLines: (scope: AttentionScope) => AttentionLine[];
};

/**
 * What the badges read of the selectors: the configuration, one board by its preset, one
 * collection, the collections of one key with the words of each hub, the key a hub gives a
 * registry, and the repositories of the list with their states. The selectors store in
 * state/client, the folder above this one, satisfies it.
 */
export type BadgeSelectors = {
    configMap: () => Record<string, unknown>;
    /** The options catalog of the merged config, read once per `config` message. */
    catalog: () => Catalog;
    boardPreset: (view: string) => BoardPreset;
    board: (preset: BoardPreset) => BoardItem[];
    collectionOf: (key: string) => Collection | null;
    /** The collections of one key across the hubs, the primary hub's first. */
    collectionsOfKey: (key: string) => Collection[];
    /** The words a record of a hub is read under, and every hub's words for none. */
    vocabOf: WordsOf;
    /** The key the hub `hub` gives the registry `registry`, the empty text for none. */
    registryKey: (registry: RegistryWord, hub?: string) => string;
    /**
     * The repositories of the Repositories list, each with the root that shows it and its top
     * folder.
     */
    repositories: () => readonly { shown: string; top: string }[];
    gitFor: (workspace: string) => GitState | null;
    /** The changes the apps' source controls count, summed. */
    appSourceCount: () => number;
};

export function createRailBadges(
    entities: EntitiesStore,
    feeds: FeedsStore,
    hpc: HpcStore,
    calendar: CalendarStore,
    inbox: InboxStore,
    problems: Pick<ProblemsStore, 'total'>,
    selectors: BadgeSelectors
): RailBadgesStore {
    /** Where one view's count is drawn: its `counts` row's `tab` and `rail`, false without one. */
    function countFlags(view: string): CountFlags {
        const row = countRow(selectors.configMap(), view);
        return { tab: row?.tab ?? false, rail: row?.rail ?? false };
    }

    /** The number of cards on one of the project boards. */
    function boardCount(view: string): number {
        return selectors.board(selectors.boardPreset(view)).length;
    }

    /**
     * The count a board gives the rail: its projects in the rows of `categories` of their own hub's
     * words carrying `rail: true` (`railCount`), in the tone of the colour `rail_color` gives: in
     * the words of the board's hub for a board naming `hub:`, whose projects are all of that hub,
     * and in the merged config otherwise; 0, drawn as no count, when none of its projects is in
     * such a row.
     */
    function boardRail(view: string): RailPart {
        const preset = selectors.boardPreset(view);
        const projects = selectors.board(preset).map((item) => item.project);
        const hub = preset.rule.hub;
        const rail = railCount(
            projects,
            preset.categories,
            hub === null ? preset.config : preset.words(hub).config,
            (root) => preset.words(root).config
        );
        return rail.color === ''
            ? { count: rail.count }
            : { count: rail.count, tone: toneOf(rail.color) };
    }

    /** The number of entries of one collection whose status is one of its `counts` row's match. */
    function collectionCount(key: string): number {
        const collection = selectors.collectionOf(key);
        const match = countRow(selectors.configMap(), key)?.match ?? [];
        return matchedEntries(collection?.entries ?? [], match);
    }

    function collectionBadge(key: string): string {
        return countText(collectionCount(key));
    }

    /** The row's urgency tone, or the vocabulary tone of the first status the row counts. */
    function collectionBadgeTone(key: string): string {
        const row = countRow(selectors.configMap(), key);
        if (row !== null && row.tone !== '') return row.tone;
        return statusTone(row?.match[0] ?? '');
    }

    /** A collection's count followed by the label its `counts` row gives. */
    function collectionBadgeTitle(key: string): string {
        const label = countRow(selectors.configMap(), key)?.label ?? '';
        return t('views.badge_title', collectionBadge(key), label);
    }

    /** Threads of the live plate awaiting an answer or an action, from the `inbox` channel. */
    function inboxBadge(): string {
        return countText(inbox.actionable());
    }

    /**
     * The sessions of the Session list in its "needs input" state, which the list draws for a live
     * session whose latest hook is a permission prompt (sessions/folds.ts `needsInput`); a session
     * that only finished its turn waits on nobody and is left out, and an archived session is drawn
     * as archived and left out. The archived mark is the channel's: between an Archive press and
     * the channel's answer the list draws the press while this count reads the channel, and once
     * the channel gives the row the mark the list and the count agree.
     */
    function sessionInputCount(): number {
        const rows = sessionRows(entities.sessions()?.workspaces ?? []);
        return new Set(rows.filter((row) => needsInput(row) && !row.hidden).map((row) => row.id))
            .size;
    }

    /**
     * Position Leads due inside the `days` of the `leads` row of `counts`, from the socket feed
     * with the summary as fallback; none without the row or its days.
     */
    function leadsCount(): number {
        const fetched = feeds.feed('leads');
        const entries = available(fetched)
            ? fetched.entries
            : (entities.portfolio()?.entities.feeds.leads ?? []);
        return leadsDue(
            selectors.configMap(),
            entries as Record<string, unknown>[],
            countRow(selectors.configMap(), 'leads')?.days ?? null,
            Date.now()
        );
    }

    /**
     * The glyph name of a red mark when the newest LinkedIn post is beyond `linkedin_cadence_days`.
     */
    function linkedinBadgeGlyph(): string {
        const fetched = feeds.feed('linkedin');
        const lastPost = available(fetched)
            ? (splitPosts(fetched.entries).posts[0]?.date ?? null)
            : (entities.portfolio()?.entities.feeds.linkedin?.lastPost ?? null);
        return linkedinOverdue(
            lastPost,
            focusNumber(selectors.configMap(), 'linkedin_cadence_days', selectors.catalog()),
            Date.now()
        )
            ? OVERDUE_GLYPH
            : '';
    }

    /**
     * The entries of the collection `key` of every hub, one flagged `open_badge`, that a stage of
     * `position_stages` holds, read by each hub's own words as the Focus band's positions column
     * reads them (`stagedEntries`), which are urgent rather than a count of a `counts` row's
     * `match`. An entry two stages hold is counted once, and the Focus filter narrows nothing here.
     */
    function openCount(key: string): number {
        const stages = stagedEntries(
            selectors.collectionsOfKey(key),
            'position_stages',
            selectors.configMap(),
            selectors.vocabOf
        );
        return new Set(stages.flatMap((stage) => stage.held.map((one) => one.entry))).size;
    }

    /** Every problem of every source, as VS Code's Problems view counts them for its badge. */
    function problemsCount(): number {
        const { errors, warnings, infos } = problems.total();
        return errors + warnings + infos;
    }

    function problemsBadge(): string {
        return countText(problemsCount());
    }

    function problemsBadgeTitle(): string {
        return t('problems.badge_title', problemsCount());
    }

    /**
     * The changes of every repository the Repositories list holds, as VS Code's git.countBadge
     * "all" counts them: the merge, staged, changes and untracked lists' lengths summed, so a file
     * in two groups counts twice. A repository counts once however many roots of the `git` channel
     * lie in it, a root that is no repository adds nothing, and a repository a Repositories tab
     * closed still counts, since the closed list is that tab's own. The counts the apps' source
     * controls give are added. The untracked count is added only where `git.untracked_changes`
     * lists the new files in a group (mixed or separate).
     */
    function repositoriesCount(): number {
        let total = selectors.appSourceCount();
        const how = untrackedChanges(selectors.configMap());
        for (const { shown } of selectors.repositories()) {
            const state = selectors.gitFor(shown);
            if (!state?.repository) continue;
            const lists = shownChanges(state, how);
            total +=
                lists.conflicted.length +
                lists.staged.length +
                lists.unstaged.length +
                lists.untracked.length;
        }
        return total;
    }

    function depositsCount(): number {
        const projects = entities.portfolio()?.entities.projects ?? {};
        return depositsCountOf(
            entities.deposits(),
            selectors.configMap(),
            (id) => byKey(projects, id)?.codeAvailability?.status ?? ''
        );
    }

    /**
     * The cells of a board's tab: the count of each row of `categories` that holds at least one of
     * its cards, in the list's order, in the row's tone, named by the row's label in the form of
     * the count.
     */
    function boardCells(view: string): BadgeCell[] {
        const preset = selectors.boardPreset(view);
        const items = selectors.board(preset);
        return preset.categories.flatMap((category) => {
            const count = items.filter((item) => item.category === category.key).length;
            const label = pluralOf(category.labels, count) ?? category.label;
            return count === 0 ? [] : [{ count, label, color: toneOf(category.color) }];
        });
    }

    /** The running and pending queue cells, using the matching vocabulary status colours. */
    function queueCells(): BadgeCell[] {
        const queue = hpc.counts();
        return [
            {
                count: queue.running,
                color: statusTone('active'),
                label: t('hpc.badge_running')
            },
            {
                count: queue.pending,
                color: statusTone('pending'),
                label: t('hpc.badge_pending')
            }
        ];
    }

    /** The one count the Calendar badge carries: today's events that have not ended. */
    function calendarCells(): BadgeCell[] {
        return [
            {
                count: calendar.remaining(),
                color: statusTone('active'),
                label: t('calendar.badge_today')
            }
        ];
    }

    /** Hover words for one board's split counts. */
    function boardBadgeTitle(view: string): string {
        return cellsTitle(boardCells(view));
    }

    /** Hover words for the running and pending queue counts. */
    function queueBadgeTitle(): string {
        return cellsTitle(queueCells());
    }

    /** Hover words for today's remaining events. */
    function calendarBadgeTitle(): string {
        return cellsTitle(calendarCells());
    }

    /**
     * Each repository of the Repositories list with work not pushed (`gitWork`), named as the view
     * names it (`repositoryLabels`); a press opens the view showing it, through the root the view
     * keeps for the repository it shows. A repository that is a deposit mirror, or lies in one, is
     * the Deposits view's.
     */
    function repositoryLines(): AttentionLine[] {
        const how = untrackedChanges(selectors.configMap());
        const mirrors = Object.keys(entities.mirrors() ?? {});
        const mirrored = (path: string): boolean =>
            mirrors.some((dir) => path === dir || path.startsWith(`${dir}/`));
        const groups = selectors.repositories();
        const labels = repositoryLabels(
            groups.map((group) => group.shown),
            selectors.gitFor
        );
        const glyph = t('repositories.attention_glyph');
        const items = groups.flatMap((group): AttentionLine[] => {
            if (mirrored(group.top) || mirrored(group.shown)) return [];
            const work = gitWork(selectors.gitFor(group.shown), how);
            if (work === null) return [];
            const press = { view: 'repositories', set: { root: group.shown } };
            return [
                { key: group.shown, glyph, label: workWords(labels[group.shown], work), press }
            ];
        });
        const many = (count: number): string => plural('repositories.attention_many', count, count);
        return gathered(items, glyph, many, 'repositories');
    }

    /**
     * Each deposit of `rows` with work not pushed, read from the mark the Deposits view tags its
     * row by (`DepositMark` on the `deposits` channel), so Focus and the view count one thing one
     * way: the files its Changes list (`changes`), the code folder's edits not yet synced into the
     * mirror among them, and its commits not pushed (`ahead`), each said when it is not zero. A
     * deposit with neither draws a line only when the deposit check found it behind, by the number
     * of files it differs in: a deposit whose remote holds commits this machine lacks. So every
     * deposit the audit finds behind has its line. The reproductions behind their deposit follow on
     * a line of their own, by the verdicts the view's reproduction behind tag is drawn for
     * (`REPRODUCTION_FINDINGS`), each while the manifest still names the commit the check read. A
     * press opens the Deposits view with that deposit chosen.
     */
    function depositLines(
        rows: readonly DepositRow[],
        name: (row: DepositRow) => string
    ): AttentionLine[] {
        const payload = entities.deposits();
        const pressOf = (row: DepositRow): AttentionPress => ({
            view: 'deposits',
            set: { chosen: row.id }
        });
        const glyph = t('deposits.attention_glyph');
        const items = rows.flatMap((row): AttentionLine[] => {
            const mark = byKey(payload?.marks ?? {}, row.id);
            const found = byKey(payload?.checks ?? {}, row.id)?.deposit;
            const line = (label: string): AttentionLine[] => [
                { key: row.id, glyph, label, press: pressOf(row) }
            ];
            if (mark !== undefined && mark.changes + mark.ahead > 0) {
                const work = { changed: mark.changes, ahead: mark.ahead, unpublished: false };
                return line(workWords(name(row), work));
            }
            if (found?.state !== 'behind') return [];
            const count = found.paths.length;
            return line(plural('deposits.attention_behind', count, name(row), count));
        });
        const projects = entities.portfolio()?.entities.projects ?? {};
        const runGlyph = t('deposits.attention_reproduction_glyph');
        const runs = rows.flatMap((row): AttentionLine[] => {
            const check = byKey(payload?.checks ?? {}, row.id);
            const state = check?.reproduction?.state ?? '';
            if (!REPRODUCTION_FINDINGS.includes(state)) return [];
            if ((byKey(projects, row.id)?.reproduced?.commit ?? '') !== check?.commit) return [];
            const label = t('deposits.attention_reproduction', name(row));
            return [{ key: `reproduction:${row.id}`, glyph: runGlyph, label, press: pressOf(row) }];
        });
        const many = (count: number): string => plural('deposits.attention_many', count, count);
        const manyRuns = (count: number): string =>
            plural('deposits.attention_reproductions', count, count);
        return [
            ...gathered(items, glyph, many, 'deposits'),
            ...gathered(runs, runGlyph, manyRuns, 'deposits', 'reproductions')
        ];
    }

    /**
     * Each session the Session list draws as needing input, an archived one left out, as
     * `sessionInputCount` counts them; a press opens it.
     */
    function sessionLines(): AttentionLine[] {
        const rows = sessionRows(entities.sessions()?.workspaces ?? []);
        const glyph = t('sessions.attention_glyph');
        const seen = new Set<string>();
        const items = rows.flatMap((row): AttentionLine[] => {
            if (!needsInput(row) || row.hidden || seen.has(row.id)) return [];
            seen.add(row.id);
            const press = { session: row.id, label: row.title };
            return [{ key: row.id, glyph, label: t('sessions.attention_one', row.title), press }];
        });
        const many = (count: number): string => plural('sessions.attention_many', count, count);
        return gathered(items, glyph, many, 'session-list');
    }

    /**
     * Each event of today that has not ended, as the Calendar's badge counts them, named by its
     * start's time and its title, or as an all-day one; a press opens the Calendar.
     */
    function calendarLines(): AttentionLine[] {
        const glyph = t('calendar.attention_glyph');
        const items = calendar.left().map((event): AttentionLine => ({
            key: event.id,
            glyph,
            label: event.allDay
                ? t('calendar.attention_all_day', event.title)
                : t('calendar.attention_at', startTime(event), event.title),
            press: { view: 'calendar' }
        }));
        const many = (count: number): string => plural('calendar.attention_many', count, count);
        return gathered(items, glyph, many, 'calendar');
    }

    /** The press that opens a view with a record revealed in it, its search emptied. */
    function revealPress(view: string, id: string): AttentionPress {
        return { view, set: { reveal: recordField(id), search: '' } };
    }

    /**
     * The threads of the live plate waiting on an answer or an action, counted on one line that
     * opens the Inbox and folds open to every thread of the plate, the newest first, named and
     * dated as the Inbox's cards name and date them; a thread opens the Inbox at its card.
     */
    function inboxLines(scope: AttentionScope): AttentionLine[] {
        const count = inbox.actionable();
        if (count === 0) return [];
        const { replies, actions, unsorted } = inbox.split();
        const items = newestFirst([...replies, ...actions, ...unsorted]).map(
            (thread): AttentionLine => {
                const name = threadName(thread);
                return {
                    key: thread.id,
                    glyph: '',
                    label: name,
                    detail: name === thread.subject ? '' : thread.subject,
                    tail: threadAge(thread, scope.now),
                    whole: true,
                    press: revealPress('inbox', thread.id)
                };
            }
        );
        return [
            {
                key: 'emails',
                glyph: t('inbox.attention_glyph'),
                label: String(count),
                tail: t('inbox.attention_emails'),
                press: { view: 'inbox' },
                items
            }
        ];
    }

    /**
     * The days since the newest LinkedIn post of the portfolio, once past `linkedin_cadence_days`,
     * in red; a press opens LinkedIn. Before the page holds the settings there is no cadence and no
     * line.
     */
    function linkedinLines(scope: AttentionScope): AttentionLine[] {
        const lastPost = scope.snapshot.entities.feeds.linkedin?.lastPost ?? null;
        const since = daysSince(lastPost, scope.now);
        const cadence = focusNumber(
            selectors.configMap(),
            'linkedin_cadence_days',
            selectors.catalog()
        );
        if (since === null || cadence === null || since <= cadence) return [];
        return [
            {
                key: 'linkedin',
                glyph: t('linkedin.attention_glyph'),
                label: t('linkedin.attention_days', since),
                tail: t('linkedin.attention_since'),
                tone: 'red',
                press: { view: 'linkedin' }
            }
        ];
    }

    /**
     * Each venue carrying `venue_conc_warn` or more of the in-flight projects of the portfolio the
     * Focus filter keeps, a project in flight by the `stages` of its own hub, the most-loaded
     * first, in amber; a press opens the venue's page, and reveals it in the Venues view when no
     * registry venue has its id. Before the page holds the settings there is no count and no line.
     */
    function venueLines(scope: AttentionScope): AttentionLine[] {
        const config = selectors.configMap();
        const warn = venueWarn(config);
        const projects = Object.values(scope.snapshot.entities.projects).filter((project) =>
            hasWord(
                recordWords(config, selectors.vocabOf, project),
                'stages',
                'live',
                project.stage
            )
        );
        const lookup = pageLookup({ selectors, entities });
        return venueLoad(projects, scope.snapshot.entities.venues, warn).map((one) => {
            const page = venuePage(one.id ?? '', lookup);
            return {
                key: one.id ?? one.label,
                glyph: t('venues.attention_glyph'),
                label: t('venues.attention_count', one.label, one.count),
                // A line is raised only under a warning count, so `warn` is a number here.
                tail: warn === null ? '' : t('venues.attention_tail', warn),
                tone: 'amber',
                press:
                    page === null
                        ? revealPress('venues', one.id ?? '')
                        : { view: page.view, state: page.state }
            };
        });
    }

    return {
        countFlags,
        boardBadge: (view) => String(boardCount(view)),
        boardRail,
        collectionCount,
        inboxCount: () => inbox.actionable(),
        openCount,
        problemsCount,
        repositoriesCount,
        depositsCount,
        sessionInputCount,
        leadsCount,
        calendarPart: () => cellsPart(calendarCells()),
        queuePart: () => cellsPart(queueCells()),
        collectionBadge,
        collectionBadgeTone,
        collectionBadgeTitle,
        inboxBadge,
        leadsBadge: () => countText(leadsCount()),
        linkedinBadgeGlyph,
        openBadge: (key) => countText(openCount(key)),
        problemsBadge,
        problemsBadgeTitle,
        repositoriesBadge: () => countText(repositoriesCount()),
        depositsBadge: () => countText(depositsCount()),
        boardCells,
        queueCells,
        calendarCells,
        boardBadgeTitle,
        queueBadgeTitle,
        calendarBadgeTitle,
        repositoryLines,
        depositLines,
        sessionLines,
        calendarLines,
        inboxLines,
        linkedinLines,
        venueLines
    };
}
