// Layer 2, client state, pure. The Focus filter: which records the Focus board keeps under the
// picks of its filter line and its windows, the groups that line draws, and how many rows each
// section of the board hides. The board computes it once and hands each section the records it
// keeps, so every section counts over the same records.
//
// The picks and the windows are kept in the tab's instance state (focus/tab.ts). A group of the
// line keeps a record by the rule of every filter group of a board (state/boards/board/state.ts
// `facetKeeps`): none of the values it carries for the group's facet is excluded and, while any
// value is included, one of them is included. A group reads only the records that carry its fact,
// and keeps every other record: Role a record's role (`roleOf`, a role with no field never being
// one) while a person is marked as the user, a collection entry's only where its file's `schema:`
// declares a role field; Tier a project's tier; Pillar the pillars of a project and of a funding
// scheme (`pillarIds`) and an entry's `pillars` field, read in its own hub, where its file's
// `schema:` declares that field; Hub every record's `root`, and only while the workspace has more
// than one hub (`hubList` of state/shared/page/hubs.ts). Mine only keeps a record `isMine` keeps.
// The feed lines (a calendar, a lead, a refresh nudge) name no role and carry no hub of their own,
// so the filter never hides them. Mine only is offered, and applied, only while it would hide a row
// of the page the windows in force draw, read before the rest of the picks, as a project board
// reads it.
//
// A subtask or follow-up line that names people of its own (`lead`, `supervisors`,
// `collaborators`) is kept or hidden by Mine only and the Role group on those people, under the
// roles of its record's hub, whatever its record's people; a line that names nobody follows its
// record. The hub, tier and pillar rules read the line's record, since those are facts of the
// record and not of the line.
//
// The windows decide which dated lines the ticker lists (state/boards/ticker.ts). A row a window
// leaves out is counted hidden only while that window differs from its start (focus/tab.ts
// `countedWindows`), so a new tab's headings count what the filter hides and nothing else.

import type {
    Collection,
    Entry,
    Funding,
    Id,
    LinePeople,
    Pillar,
    Project,
    Snapshot
} from '../../../data/model/index.ts';
import { byKey, text as str } from '../../../data/helpers/guards.ts';
import {
    bareId,
    flaggedCollections,
    holdersOf,
    hubId,
    registryCollection,
    resolvedId,
    rootOf,
    type Holders
} from '../../../data/helpers/hub-names.ts';
import {
    entryPeople,
    isMine,
    isSelfByKey,
    roleFields,
    roleOf,
    rolesOf,
    type PeopleOf
} from '../../../data/shapes/boards/roles.ts';
import { projectPeople } from '../../../data/shapes/boards/takes.ts';
import { onNoLane } from '../../../data/shapes/boards/lanes.ts';
import { wordsShape } from '../../../data/shapes/boards/words.ts';
import { readAs } from '../../../data/shapes/shapes.ts';
import type { WordsOf } from '../../../data/shapes/vocab-keys.ts';
import { t } from '../../shared/words/text.ts';
import { z } from 'zod';
import { facetHeading, facetToneIn, type FilterGroup } from '../board/filter-menu.ts';
import { appliedFilters, facetKeeps, valueCounts } from '../board/state.ts';
import {
    FOCUS_FACETS,
    countedWindows,
    focusFilter,
    startWindows,
    type FocusFilter,
    type FocusWindows
} from './tab.ts';
import {
    AWAITING_ROWS,
    awaitedIds,
    deadlineMet,
    laneItems,
    lanes,
    tierWords,
    waiting,
    type AwaitingRow,
    type TierWord,
    type Waiting
} from '../focus.ts';
import { personNames } from '../person.ts';
import { ticker, type Ticker, type TickerItem, type TickerLists } from '../ticker.ts';
import { collectionLanes, stageItemCount, type Band } from './focus-lanes.ts';

export type { FocusFilter } from './tab.ts';

/** One value a group of the line offers: its id and its words. */
type Offered = { key: string; label: string };

/**
 * The values of the Role and the Tier groups under a hub's words: the roles of `roles:` that have a
 * field, a role with none standing under Mine only, and the words of `tiers:`.
 */
function filterLists(words: Record<string, unknown>): { roles: Offered[]; tiers: TierWord[] } {
    const roles = rolesOf(words)
        .filter((role) => role.field !== undefined)
        .map((role) => ({ key: role.key, label: role.label }));
    return { roles, tiers: tierWords(words) };
}

/**
 * The values of the Pillar group: every pillar of the workspace by id, labelled by its title, with
 * its hub's key after it while the Hub group names hubs (`hubs`, none while there is one).
 */
function pillarRows(pillars: Record<Id, Pillar>, hubs: readonly string[]): Offered[] {
    return Object.values(pillars).map((pillar) => ({
        key: pillar.id,
        label:
            hubs.length > 0
                ? t('focus.filter_pillar_in', pillar.title, rootOf(pillar))
                : pillar.title
    }));
}

/**
 * The groups of the filter line, in its order and in a project board's shapes: Role while a person
 * is marked as the user, Tier, Pillar while a pillar exists and Hub while the workspace has more
 * than one hub, each headed and drawn in the hue a board's group of its facet is. Each value is
 * counted over the projects of the workspace that carry it, as a board counts its own, and a value
 * the picks include or exclude that the group does not offer is listed at 0 after the rest, so it
 * can be taken out; a group with no value draws no button.
 */
export function focusGroups(
    snapshot: Snapshot | null,
    filter: FocusFilter,
    scope: FilterScope
): FilterGroup[] {
    const words = scope.wordsOf();
    const projects = Object.values(snapshot?.entities.projects ?? {});
    const named = scope.self.size > 0;
    const lists = filterLists(words);
    const roleValues = (project: Project): string[] => {
        const roles = rolesOf(scope.wordsOf(rootOf(project)));
        const role = roleOf(projectPeople(project), roles, (id) => scope.self.has(id));
        return role?.field === undefined ? [] : [role.key];
    };
    const offered: Record<(typeof FOCUS_FACETS)[number], Offered[] | null> = {
        role: named ? lists.roles : null,
        tier: lists.tiers,
        pillar: pillarRows(snapshot?.entities.pillars ?? {}, scope.hubs),
        hub: scope.hubs.length > 0 ? scope.hubs.map((hub) => ({ key: hub, label: hub })) : null
    };
    const valuesOf: Record<(typeof FOCUS_FACETS)[number], (project: Project) => string[]> = {
        role: roleValues,
        tier: (project) => ((project.tier ?? '') === '' ? [] : [project.tier ?? '']),
        pillar: (project) => project.pillarIds,
        hub: hubValues
    };
    return FOCUS_FACETS.flatMap((facet) => {
        const values = offered[facet];
        if (values === null) return [];
        const included = byKey(filter.filters, facet) ?? [];
        const excluded = byKey(filter.excluded, facet) ?? [];
        const gone = [...included, ...excluded]
            .filter((value) => !values.some((one) => one.key === value))
            .map((value) => ({ key: value, label: value }));
        const all = [...values, ...gone];
        if (all.length === 0) return [];
        const counts = valueCounts(projects, valuesOf[facet]);
        const tone = facetToneIn(facet, words);
        const items = all.map((one) => ({
            id: one.key,
            label: one.label,
            count: counts.get(one.key) ?? 0,
            active: included.includes(one.key),
            excluded: excluded.includes(one.key),
            tone
        }));
        return [{ id: facet, heading: facetHeading(facet), tone, items }];
    });
}

/**
 * What the filter is read against: the ids of the people marked `self: true`, the user (none when
 * no one is marked), the hubs the Hub group names (none while the workspace has one), and the words
 * of each hub, which give the roles a record of that hub is read under.
 */
export type FilterScope = {
    self: ReadonlySet<Id>;
    hubs: readonly string[];
    wordsOf: WordsOf;
    /**
     * The hubs' `collections:` lists and Oculus's own, which the ticker reads the registries by.
     */
    lists: TickerLists;
};

/**
 * The picks as the rule applies them: Mine only, the values each group includes and excludes, a
 * group the line does not draw left out, and the hubs that hold each pillar's key, by which an
 * entry's `pillars` keys are read in its own hub.
 */
type Rule = {
    mine: boolean;
    filters: Record<string, string[]>;
    excluded: Record<string, string[]>;
    pillarHubs: Holders;
};

/**
 * The rule the picks give under a scope, Mine only taken as `mine`: no role is read while no `self`
 * is named, and no hub while the Hub group is not drawn (`appliedFilters`, as a board's bar applies
 * its own).
 */
function ruleOf(
    filter: FocusFilter,
    scope: FilterScope,
    mine: boolean,
    pillars: Record<Id, Pillar>
): Rule {
    const named = scope.self.size > 0;
    return {
        mine: named && mine,
        filters: appliedFilters(filter.filters, named, scope.hubs),
        excluded: appliedFilters(filter.excluded, named, scope.hubs),
        pillarHubs: holdersOf(Object.values(pillars))
    };
}

/** Whether a group of a rule includes or excludes a value. */
function picks(rule: Rule, facet: string): boolean {
    return (
        (byKey(rule.filters, facet) ?? []).length + (byKey(rule.excluded, facet) ?? []).length > 0
    );
}

/** Whether a rule hides anything at all. */
function hidesAny(rule: Rule): boolean {
    return rule.mine || FOCUS_FACETS.some((facet) => picks(rule, facet));
}

/** Whether the group of `facet` keeps a record that carries `values` for it (`facetKeeps`). */
function keeps(rule: Rule, facet: string, values: readonly string[]): boolean {
    if (!picks(rule, facet)) return true;
    return facetKeeps(values, byKey(rule.filters, facet) ?? [], byKey(rule.excluded, facet) ?? []);
}

/** The values a record carries for the Hub group: its hub, none for a record of none. */
function hubValues(record: { root?: string }): string[] {
    const root = rootOf(record);
    return root === '' ? [] : [root];
}

/**
 * The pillar ids an entry carries: the keys of its `pillars` field, each read in the entry's own
 * hub (`resolvedId`), a key that names no pillar left out; null where its file's `schema:` declares
 * no such field, so the Pillar group does not read it.
 */
function entryPillars(entry: Entry, collection: Collection, rule: Rule): Id[] | null {
    if (!(collection.schema ?? []).some((one) => one.field === 'pillars')) return null;
    const root = rootOf(entry);
    return (readAs(wordsShape, entry.fields.pillars) ?? []).flatMap((key) => {
        const id = resolvedId(rule.pillarHubs, root, key);
        return id === null ? [] : [id];
    });
}

/**
 * Whether the Pillar group keeps an entry of a hub's funding registry file: by the pillars of the
 * scheme the entry is (`pillarIds`, the pillars its projects name), so the band, which reads the
 * file's entries, draws no card of a scheme the group hides. An entry of any other file is kept.
 */
function schemeEntryKeeps(
    entry: Entry,
    collection: Collection,
    schemes: Record<Id, Funding>,
    rule: Rule
): boolean {
    if (!picks(rule, 'pillar') || collection.registry !== 'funding') return true;
    const scheme = byKey(schemes, hubId(rootOf(entry), bareId(entry)));
    return scheme === undefined || keeps(rule, 'pillar', scheme.pillarIds);
}

/**
 * Whether Mine only and the Role group keep a record, read under the roles of its hub: Mine only
 * keeps what `isMine` keeps, and the Role group reads the user's role on it, a role with no field
 * being none.
 */
function rolesKeep(
    people: PeopleOf,
    root: string,
    rule: Rule,
    scope: FilterScope,
    isSelf: (person: string) => boolean
): boolean {
    const roles = rolesOf(scope.wordsOf(root));
    if (rule.mine && !isMine(people, roles, isSelf)) return false;
    const role = roleOf(people, roles, isSelf);
    return keeps(rule, 'role', role?.field === undefined ? [] : [role.key]);
}

/**
 * Whether Mine only and the Role group keep a line by the people it names itself, read by key
 * (`isSelfByKey`) under the roles of the hub of its record (`root`).
 */
function lineKeeps(people: LinePeople, root: string, rule: Rule, scope: FilterScope): boolean {
    if (scope.self.size === 0) return true;
    return rolesKeep(entryPeople(people), root, rule, scope, isSelfByKey(scope.self));
}

/** Whether the filter keeps a project: by its hub, its tier, its pillars and the user's role. */
function keepsProject(project: Project, rule: Rule, scope: FilterScope): boolean {
    const root = rootOf(project);
    if (!keeps(rule, 'hub', hubValues(project))) return false;
    if (!keeps(rule, 'tier', (project.tier ?? '') === '' ? [] : [project.tier ?? ''])) return false;
    if (!keeps(rule, 'pillar', project.pillarIds)) return false;
    if (scope.self.size === 0) return true;
    return rolesKeep(projectPeople(project), root, rule, scope, (id) => scope.self.has(id));
}

/**
 * Whether the filter keeps an entry of a collection: by its hub, by its pillars where its file
 * declares them, and by the user's role on it where the collection's `schema:` declares a field of
 * a role of its hub.
 */
function keepsEntry(entry: Entry, collection: Collection, rule: Rule, scope: FilterScope): boolean {
    const root = rootOf(entry);
    if (!keeps(rule, 'hub', hubValues(entry))) return false;
    const pillars = picks(rule, 'pillar') ? entryPillars(entry, collection, rule) : null;
    if (pillars !== null && !keeps(rule, 'pillar', pillars)) return false;
    if (scope.self.size === 0) return true;
    const fields = roleFields(rolesOf(scope.wordsOf(root)));
    const declared = (collection.schema ?? []).some((one) => fields.includes(one.field));
    if (!declared) return true;
    return rolesKeep(entryPeople(entry.fields), root, rule, scope, isSelfByKey(scope.self));
}

/**
 * Whether the filter keeps a funding scheme: by its hub and its pillars (`pillarIds`, the pillars
 * its projects name), then as the entry of its hub's collection whose entry names the `funding`
 * registry that holds it, and by those alone where that collection holds no such entry.
 */
function keepsScheme(
    scheme: Funding,
    collections: Record<Id, Collection>,
    rule: Rule,
    scope: FilterScope
): boolean {
    const root = rootOf(scheme);
    if (!keeps(rule, 'hub', hubValues(scheme))) return false;
    if (!keeps(rule, 'pillar', scheme.pillarIds)) return false;
    const file = registryCollection(collections, 'funding', root);
    const entry = file?.entries.find((one) => bareId(one) === bareId(scheme));
    return file === undefined || entry === undefined || keepsEntry(entry, file, rule, scope);
}

/** The records of an id map a test keeps, in the map's order. */
function keptOf<T>(records: Record<Id, T>, keeps: (record: T) => boolean): Record<Id, T> {
    return Object.fromEntries(Object.entries(records).filter(([, record]) => keeps(record)));
}

/**
 * The snapshot with only the records a rule keeps: its projects, the entries of its collections and
 * its funding schemes, an entry of a funding registry file kept as its scheme is by the Pillar
 * list. The registries, the feeds and the career are kept whole, so a kept project reads its venue
 * and a feed line is never hidden.
 */
function keptSnapshot(snapshot: Snapshot, rule: Rule, scope: FilterScope): Snapshot {
    if (!hidesAny(rule)) return snapshot;
    const held = snapshot.entities;
    const kept = (entry: Entry, one: Collection): boolean =>
        keepsEntry(entry, one, rule, scope) && schemeEntryKeeps(entry, one, held.funding, rule);
    const collections = Object.fromEntries(
        Object.entries(held.collections).map(([id, one]) => [
            id,
            { ...one, entries: one.entries.filter((entry) => kept(entry, one)) }
        ])
    );
    return {
        ...snapshot,
        entities: {
            ...held,
            projects: keptOf(held.projects, (project) => keepsProject(project, rule, scope)),
            collections,
            funding: keptOf(held.funding, (scheme) =>
                keepsScheme(scheme, held.collections, rule, scope)
            )
        }
    };
}

/** What the board's sections are drawn from: the ticker, the awaiting box, the band, the lanes. */
type FocusSections = {
    week: Ticker;
    strip: Waiting;
    band: Band;
    /** The projects on each lane of the board, by lane key. */
    lanes: Record<string, Project[]>;
};

/**
 * What each section hides: how many rows of the command center, the awaiting box, each lane and
 * each column of the band, and the task lines themselves, in the ticker's order.
 */
type FocusHidden = {
    command: number;
    tasks: TickerItem[];
    awaiting: number;
    lanes: Record<string, number>;
    band: { funding: number; jobs: number; teaching: number };
};

/** What the board draws: the sections over the kept records, what each hides, and Mine only. */
export type FocusPage = {
    /** The portfolio with only the records the filter keeps, its registries and feeds whole. */
    snapshot: Snapshot;
    sections: FocusSections;
    hidden: FocusHidden;
    /** Whether Mine only would hide a row the windows in force draw, else it is drawn disabled. */
    mineHides: boolean;
};

/**
 * The sections of a snapshot, the ticker's dated lines listed by `windows`, its projects named in
 * the awaiting box from `known`.
 */
function sectionsOf(
    snapshot: Snapshot,
    config: Record<string, unknown>,
    now: number,
    windows: FocusWindows,
    scope: FilterScope,
    known: Record<Id, Project>
): FocusSections {
    const wordsOf = scope.wordsOf;
    const board = lanes(wordsOf());
    return {
        week: ticker(snapshot, config, now, windows, wordsOf, scope.lists),
        strip: waiting(snapshot, config, personNames(snapshot), wordsOf, known),
        band: collectionLanes(snapshot, config, wordsOf),
        lanes: laneItems(Object.values(snapshot.entities.projects), board, config, wordsOf)
    };
}

/**
 * The ticker without the lines of a hub the Hub group hides: a venue's call is a line of the venues
 * registry, kept whole in the snapshot, so it is taken out here. A line of no record (a lead)
 * stays.
 */
function hubLines(week: Ticker, rule: Rule): Ticker {
    if (!picks(rule, 'hub')) return week;
    const kept = (line: TickerItem): boolean =>
        (line.id === undefined && line.entry === undefined) || keeps(rule, 'hub', hubValues(line));
    return {
        ...week,
        overdue: week.overdue.filter(kept),
        deadlines: week.deadlines.filter(kept),
        tasks: week.tasks.filter(kept),
        snoozed: week.snoozed.filter(kept)
    };
}

/** What makes a ticker line the same line in two tickers; a paper's folded venue is left out. */
function lineKey(line: TickerItem): string {
    const target = line.target;
    return JSON.stringify([
        line.kind,
        line.label,
        line.id ?? '',
        line.entry ?? '',
        line.root ?? '',
        line.days,
        line.months ?? null,
        line.snoozed,
        target?.kind ?? '',
        target?.id ?? '',
        target?.collection ?? '',
        target?.subtask ?? '',
        target?.note ?? ''
    ]);
}

/**
 * A test that matches a line to a line of `kept` of the same key, each kept line matching one: it
 * answers true for a line while a kept line of its key is left unmatched, and false after.
 */
function matcher<T>(kept: readonly T[], key: (one: T) => string): (one: T) => boolean {
    const left = new Map<string, number>();
    for (const one of kept) left.set(key(one), (left.get(key(one)) ?? 0) + 1);
    return (one) => {
        const held = left.get(key(one)) ?? 0;
        if (held === 0) return false;
        left.set(key(one), held - 1);
        return true;
    };
}

/** The lines of `whole` with no line of `kept` to match, each kept line matching one. */
function missing<T>(whole: readonly T[], kept: readonly T[], key: (one: T) => string): T[] {
    const matched = matcher(kept, key);
    return whole.filter((one) => !matched(one));
}

/**
 * The ticker with Mine only and the Role list read on a line's own people. A line that names people
 * (`people`, only a subtask's or a follow-up's) is kept when those people are, under the roles of
 * its record's hub, whether or not its record is; a line that names nobody is kept when its record
 * is, which is when the ticker over the kept records (`kept`) holds it. The lines are read off the
 * ticker of the records the hub, tier and pillar rules alone keep, since those decide a line by its
 * record. A line with people is only ever a line of the tasks section or a snoozed one, so the
 * other lists are the kept ticker's.
 */
function linePeopleRule(
    kept: Ticker,
    snapshot: Snapshot,
    config: Record<string, unknown>,
    now: number,
    windows: FocusWindows,
    rule: Rule,
    scope: FilterScope
): Ticker {
    if (scope.self.size === 0 || (!rule.mine && !picks(rule, 'role'))) return kept;
    const noRole = (map: Record<string, string[]>): Record<string, string[]> =>
        Object.fromEntries(Object.entries(map).filter(([facet]) => facet !== 'role'));
    const facts: Rule = {
        ...rule,
        mine: false,
        filters: noRole(rule.filters),
        excluded: noRole(rule.excluded)
    };
    const held = keptSnapshot(snapshot, facts, scope);
    const wide = ticker(held, config, now, windows, scope.wordsOf, scope.lists);
    const pick = (lines: TickerItem[], ofKept: TickerItem[]): TickerItem[] => {
        const matched = matcher(ofKept, lineKey);
        return lines.filter((line) =>
            line.people === undefined
                ? matched(line)
                : lineKeeps(line.people, line.root ?? '', rule, scope)
        );
    };
    return {
        ...kept,
        tasks: pick(wide.tasks, kept.tasks),
        snoozed: pick(wide.snoozed, kept.snoozed)
    };
}

/** How many names the awaiting box lists, each tally by its count and the blocked by theirs. */
function awaitingTotal(strip: Waiting): number {
    const sum = (tallies: Waiting['people']): number =>
        tallies.reduce((total, one) => total + one.count, 0);
    return (
        sum(strip.people) +
        sum(strip.venues) +
        strip.blocked.length +
        strip.grants.length +
        strip.applications.length
    );
}

/**
 * What the kept sections lack against the whole ones. The command center counts its overdue, dated
 * and snoozed lines and its venue-load rows; the tasks section gives its lines, dated or not, since
 * the command center lists them while the filter hides every one; the awaiting box counts the names
 * it lists; each lane and each column of the band its cards.
 */
function hiddenOf(whole: FocusSections, kept: FocusSections): FocusHidden {
    const lines = (pick: (week: Ticker) => TickerItem[]): TickerItem[] =>
        missing(pick(whole.week), pick(kept.week), lineKey);
    const load = missing(whole.week.venueLoad, kept.week.venueLoad, (one) => one.id ?? one.label);
    const command =
        lines((week) => week.overdue).length +
        lines((week) => week.deadlines).length +
        lines((week) => week.snoozed).length +
        load.length;
    const laneHidden = Object.fromEntries(
        Object.entries(whole.lanes).map(([key, held]) => [
            key,
            held.length - (kept.lanes[key] ?? []).length
        ])
    );
    return {
        command,
        tasks: lines((week) => week.tasks),
        awaiting: awaitingTotal(whole.strip) - awaitingTotal(kept.strip),
        lanes: laneHidden,
        band: {
            funding: stageItemCount(whole.band.funding) - stageItemCount(kept.band.funding),
            jobs: stageItemCount(whole.band.applications) - stageItemCount(kept.band.applications),
            teaching: stageItemCount(whole.band.education) - stageItemCount(kept.band.education)
        }
    };
}

/** The entry of a collection a row names: its collection's key, its hub and its id. */
function entryAt(
    collections: Record<Id, Collection>,
    key: string,
    root: string,
    id: string
): { entry: Entry; collection: Collection } | null {
    for (const collection of Object.values(collections)) {
        if (bareId(collection) !== key || rootOf(collection) !== root) continue;
        const entry = collection.entries.find((one) => one.id === id);
        if (entry !== undefined) return { entry, collection };
    }
    return null;
}

/**
 * Whether Mine only would hide a row of the page the windows in force draw (`whole`), read before
 * any other choice of the filter, as a project board reads its own before any filter: whether a
 * record the page's sections draw is one Mine only does not keep. The records are each lane card's
 * project, each ticker line's project, entry or funding scheme, each band card's entry, and the
 * grants and applications the Awaiting box lists, and the projects no lane takes
 * (data/shapes/boards/lanes.ts `onNoLane`), since every live project the venue-load rows count is
 * on a lane or is one of those. The Awaiting box's other rows count lane projects. A record is read
 * under its own hub's roles, and a ticker line that names people of its own by those people, as
 * `linePeopleRule` reads it.
 */
function mineWouldHide(
    snapshot: Snapshot,
    config: Record<string, unknown>,
    whole: FocusSections,
    scope: FilterScope
): boolean {
    if (scope.self.size === 0) return false;
    const rule: Rule = { mine: true, filters: {}, excluded: {}, pillarHubs: new Map() };
    const held = snapshot.entities;
    const project = (one: Project | undefined): boolean =>
        one !== undefined && !keepsProject(one, rule, scope);
    const entry = (key: string, root: string, id: string): boolean => {
        const found = entryAt(held.collections, key, root, id);
        return found !== null && !keepsEntry(found.entry, found.collection, rule, scope);
    };
    const scheme = (one: Funding | undefined): boolean =>
        one !== undefined && !keepsScheme(one, held.collections, rule, scope);
    const projects = Object.values(held.projects);
    if (Object.values(whole.lanes).some((lane) => lane.some(project))) return true;
    const noLane = (one: Project): boolean => onNoLane(one, scope.wordsOf(rootOf(one)));
    if (projects.filter(noLane).some(project)) return true;
    const week = whole.week;
    const lines = [...week.overdue, ...week.deadlines, ...week.tasks, ...week.snoozed];
    // A scheme's follow-up names the collection of its hub whose entry names the funding registry.
    const ofFunding = (collection: string, root: string): boolean =>
        byKey(held.collections, hubId(root, collection))?.registry === 'funding';
    const hidesLine = (line: TickerItem): boolean => {
        if (line.people !== undefined) return !lineKeeps(line.people, line.root ?? '', rule, scope);
        const target = line.target;
        if (target?.kind === 'funding') return scheme(byKey(held.funding, target.id));
        if (
            target?.kind === 'followup' &&
            target.collection !== undefined &&
            ofFunding(target.collection, line.root ?? '')
        ) {
            return scheme(byKey(held.funding, target.id));
        }
        if (target?.collection !== undefined) {
            return entry(target.collection, line.root ?? '', target.id);
        }
        return line.id !== undefined && project(byKey(held.projects, line.id));
    };
    if (lines.some(hidesLine)) return true;
    const band = whole.band;
    const cards = [...band.funding, ...band.applications, ...band.education].flatMap(
        (stage) => stage.items
    );
    if (cards.some((card) => entry(card.entry, card.root ?? '', card.id))) return true;
    const at = (record: { root?: string }): Record<string, unknown> =>
        scope.wordsOf(rootOf(record));
    const grants = Object.values(held.funding).filter((one) =>
        deadlineMet(at(one), one.status ?? '')
    );
    if (grants.some(scheme)) return true;
    return flaggedCollections(held.collections, 'awaiting').some((collection) =>
        collection.entries
            .filter((one) => deadlineMet(at(one), str(one.fields.status)))
            .some((one) => entry(bareId(collection), rootOf(one), one.id))
    );
}

/** Whether two sets of windows are the same. */
function sameWindows(one: FocusWindows, two: FocusWindows): boolean {
    return (
        one.deadlines === two.deadlines &&
        one.leads === two.leads &&
        one.calls === two.calls &&
        one.overdue === two.overdue &&
        one.ahead === two.ahead
    );
}

/**
 * The Focus page under the picks and the windows: each section over the records the filter keeps
 * and the dated lines the windows list, how many rows each hides, and whether Mine only would hide
 * a row of the page the windows in force draw (`mineWouldHide`). Mine only applies, with the rest
 * of the picks, only while it would. The whole page is built once, under the windows a row is
 * counted hidden against (`countedWindows`), and its ticker once more under the windows in force
 * when a window differs from its start; the page under the picks is built only when they hide
 * something. While Mine only or the Role group applies, the ticker is built once more, over the
 * records the other rules keep, for the lines that name people of their own (`linePeopleRule`).
 * With no windows given, the page is read at a new tab's.
 */
export function focusPage(
    snapshot: Snapshot,
    config: Record<string, unknown>,
    now: number,
    filter: FocusFilter,
    scope: FilterScope,
    windows: FocusWindows = startWindows()
): FocusPage {
    const known = snapshot.entities.projects;
    const counted = countedWindows(windows);
    const whole = sectionsOf(snapshot, config, now, counted, scope, known);
    const shown = sameWindows(counted, windows)
        ? whole
        : { ...whole, week: ticker(snapshot, config, now, windows, scope.wordsOf, scope.lists) };
    const mineHides = mineWouldHide(snapshot, config, shown, scope);
    const rule = ruleOf(filter, scope, filter.mine && mineHides, snapshot.entities.pillars);
    if (!hidesAny(rule)) {
        return { snapshot, sections: shown, hidden: hiddenOf(whole, shown), mineHides };
    }
    const held = keptSnapshot(snapshot, rule, scope);
    const made = sectionsOf(held, config, now, windows, scope, known);
    const week = linePeopleRule(made.week, snapshot, config, now, windows, rule, scope);
    const sections = { ...made, week: hubLines(week, rule) };
    return { snapshot: held, sections, hidden: hiddenOf(whole, sections), mineHides };
}

/**
 * The state of a tab of the Awaiting box's board: the row of the box (`review`, `people` or
 * `blocked`), the name pressed in it as `waiting` keys its tally (the empty text for Blocked and
 * for the projects with no venue), the tab's title as `label`, which is what names a tab, the
 * picks of the Focus filter line in force at the press under the key a Focus tab keeps them under
 * (`picks`), its windows left out, and the tab's identity `<row>:<name>`, so a second press on one
 * name brings its tab forward with the picks of that press.
 */
export type AwaitingTab = {
    id: string;
    row: AwaitingRow;
    name: string;
    label: string;
    picks: FocusFilter;
};

/** The fields of a saved tab state of the board; its `picks` are read by `focusFilter`. */
const awaitingTabShape = z.object({
    row: z.enum(AWAITING_ROWS),
    name: z.string(),
    label: z.string()
});

/** The tab state a press on a name of the box opens the board with. */
export function awaitingTab(
    row: AwaitingRow,
    name: string,
    label: string,
    picks: FocusFilter
): AwaitingTab {
    return { id: `${row}:${name}`, row, name, label, picks };
}

/**
 * The tab state a tab of the board holds, and null for a tab opened with none or with one that
 * does not parse (from the palette, or a saved layout), which takes no project.
 */
export function awaitingTabOf(state: unknown): AwaitingTab | null {
    const held = readAs(awaitingTabShape, state);
    return held === null ? null : awaitingTab(held.row, held.name, held.label, focusFilter(state));
}

/**
 * The projects a tab of the board takes: the ids the name it was opened for counts
 * (`awaitedIds`), over the Focus page under the picks the tab carries (`focusPage`), so the board
 * holds what the name counts and, computed from the live portfolio each time, follows it. The
 * windows decide no row of the awaiting box, so the page is read at a new tab's.
 */
export function awaitingTake(
    snapshot: Snapshot,
    config: Record<string, unknown>,
    now: number,
    tab: AwaitingTab,
    scope: FilterScope
): Id[] {
    const strip = focusPage(snapshot, config, now, tab.picks, scope).sections.strip;
    return awaitedIds(strip, tab.row, tab.name);
}
