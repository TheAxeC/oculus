// Layer 2, client state. The projects that name one entry of a collection (`namedProjects`), and
// those projects grouped by the rows of `categories:` as a project board files them into its
// sections, a row carrying `archival` left out unless the caller keeps it and the projects in no
// row last as "other": one strip for a funding scheme, an organisation, a resource and an entry's
// `related:` list, and one labelled strip per role for a person (`roleLinks`), both keeping the
// dead ends as a group of their own so a card counts what its page's row counts; the projects at
// one stage as one group (the Archival card's); and the live projects no funding scheme covers,
// which the Funding tab draws as one card. Pure joins of the snapshot, like the Pillars and Domains
// joins beside it, so they are checked without a browser. A project's category and chips, and a
// person's roles, are read under the words of their own hub when the caller gives them (`wordsOf`).
// A strip can be narrowed to the projects a predicate keeps (`keeps`), which a collection's
// Projects section in More gives (state/boards/collection/bar.ts). Each project of a strip carries
// its mark and the words of its states (`memberOf`), and each group the kinds of mark its projects
// carry, each once, and one line per marked project (`headOf`): the strip draws a project's mark
// inside the project's button, before its name, and a group's kinds of mark inside its head's
// button, before its count, while it is folded (views/shared/links/CrossLinks.svelte). The names a
// project's `waiting-on:` values are read against are a required argument (`StripNames`), so no
// caller can draw a strip whose waiting states lack them.

import { anyWord, hasWord, recordWords, type WordsOf } from '../../../data/shapes/vocab-keys.ts';
import { HUBS_REGISTRY, holdersOf, resolvedId, rootOf } from '../../../data/helpers/hub-names.ts';
import { listedWords } from '../../../data/shapes/project-facts.ts';
import { categoriesOf, categoryOf, type Category } from '../../../data/shapes/boards/categories.ts';
import { rolesOf } from '../../../data/shapes/boards/roles.ts';
import type {
    Collection,
    Entry,
    Id,
    Person,
    Project,
    Snapshot
} from '../../../data/model/index.ts';
import type { ReadMemo } from '../../shared/stores/shapes.ts';
import { t } from '../../shared/words/text.ts';
import { teamOf } from '../board/team.ts';
import { listWords } from '../collection/index.ts';
import { personNames } from '../person.ts';
import { waitedOn } from '../waiting.ts';

/**
 * The mark a project of a strip carries: `blocked` for a chip carrying the flag `blocked`, else
 * `waiting` for a `waiting-on:` that names someone, else `parked` for a chip carrying the flag
 * `parked`, and null for none of them.
 */
export type StripMark = 'blocked' | 'waiting' | 'parked' | null;

/**
 * One member of a cross-link group. Its project stage remains visible inside the broader group. Its
 * mark is drawn before its name and its states, one line each, after its name in its tooltip.
 */
type CrossMember = { id: string; label: string; stage: string; mark: StripMark; states: string[] };

/**
 * What the words of a strip's `waiting-on:` values are read against (state/boards/waiting.ts,
 * `waitedOn`): every person's name by id (state/boards/person.ts, `personNames`) and every project
 * of the snapshot by id.
 */
export type StripNames = { people: Record<Id, string>; projects: Record<Id, Project> };

/**
 * The names of a snapshot a strip reads its `waiting-on:` values against, none before the first
 * snapshot. With the client's memo (`reads`) they are read once per snapshot, since every card's
 * strip reads the same ones.
 */
export function stripNames(snapshot: Snapshot | null, reads?: ReadMemo): StripNames {
    if (snapshot === null) return { people: {}, projects: {} };
    const read = (): StripNames => ({
        people: personNames(snapshot),
        projects: snapshot.entities.projects
    });
    return reads === undefined ? read() : reads.held(snapshot, 'strip names', read);
}

/**
 * The row of `categories:` a group of type `category` holds: its key, its label and the label's
 * plural forms, and its colour, the empty text for a row that names none; the projects in no row
 * have the empty key, the words "other" and no forms.
 */
type CrossCategory = Pick<Category, 'key' | 'label' | 'labels' | 'color'>;

/**
 * One cross-link group: the projects of one row of `categories:` (`category`), or the projects at
 * one stage (`stage`), which the Archival card draws a group of per stage that carries a `dead`
 * number.
 */
export type CrossGroup = {
    type: 'category' | 'stage';
    count: number;
    members: CrossMember[];
    /**
     * The marks of the group's head: each kind of mark its members carry, once, in the order
     * `blocked`, `waiting`, `parked`, and none when no member is marked.
     */
    marks: NonNullable<StripMark>[];
    /**
     * The head's tooltip, one line per marked member in the members' order: its name, its states.
     */
    lines: string[];
    /** The row a group of type `category` holds. */
    category?: CrossCategory;
    /** The stage a group of type `stage` holds: its word, and the label and glyph drawn for it. */
    stage?: { word: string; label: string; glyph: string };
};

/** Whether a strip draws a project; a strip handed none draws every project it names. */
export type Keeps = (project: Project) => boolean;

/** The predicate that keeps every project. */
const KEEPS_ALL: Keeps = () => true;

/** The key one group is told apart by: its type, and its row's key or its stage's word. */
export function groupKey(group: CrossGroup): string {
    return `${group.type}:${group.stage?.word ?? group.category?.key ?? ''}`;
}

/**
 * The chips of a project that carry `flag` in `chips` of the words `words`, compared as written
 * (`anyWord`), each once and in the project's order.
 */
function flaggedChips(
    words: Record<string, unknown>,
    flag: 'blocked' | 'parked',
    chips: readonly string[]
): string[] {
    return [...new Set(chips.filter((chip) => anyWord(words, 'chips', flag, [chip])))];
}

/**
 * A project as a member of a strip's group, filed under `stage` and named by its short name or else
 * its title. Its states are the words of each chip carrying `blocked`, then "waiting on" with the
 * names of its `waiting-on:` (`waitedOn`, a value empty after trimming naming no one), then the
 * words of each chip carrying `parked`, each once; its mark is that of the first of the three it
 * has. The chips are read under `words`, the words of the project's own hub.
 */
function memberOf(
    project: Project,
    stage: string,
    words: Record<string, unknown>,
    names: StripNames
): CrossMember {
    const blocked = flaggedChips(words, 'blocked', project.chips);
    const waited = waitedOn(project.waitingOn, names.people, names.projects);
    const parked = flaggedChips(words, 'parked', project.chips);
    const named = waited.map((one) => one.label).join(t('project.card.strip_join'));
    const states = [
        ...blocked.map((chip) => listedWords(words, 'chips', chip)),
        ...(waited.length === 0 ? [] : [t('project.card.waiting_names', named)]),
        ...parked.map((chip) => listedWords(words, 'chips', chip))
    ];
    const mark: StripMark =
        blocked.length > 0
            ? 'blocked'
            : waited.length > 0
              ? 'waiting'
              : parked.length > 0
                ? 'parked'
                : null;
    const short = project.short?.trim() ?? '';
    return {
        id: project.id,
        label: short === '' ? project.title : short,
        stage,
        mark,
        states: [...new Set(states)]
    };
}

/** The order a group's head draws its kinds of mark in, the order `memberOf` ranks them in. */
const HEAD_MARKS: readonly NonNullable<StripMark>[] = ['blocked', 'waiting', 'parked'];

/**
 * The marks of a group's head and its tooltip's lines, from its members: each kind of mark the
 * members carry, once, in the order of `HEAD_MARKS`, so the head shows only marks its members'
 * buttons show, and one line per marked member, in their order, with its name and its states.
 */
function headOf(members: readonly CrossMember[]): Pick<CrossGroup, 'marks' | 'lines'> {
    const marked = members.filter((member) => member.mark !== null);
    const join = t('project.card.strip_join');
    return {
        marks: HEAD_MARKS.filter((kind) => marked.some((member) => member.mark === kind)),
        lines: marked.map((member) =>
            t('project.card.strip_head_line', member.label, member.states.join(join))
        )
    };
}

/**
 * The projects at one stage as one group, in the order the snapshot gives them, each named by its
 * short name or else its title and marked as `memberOf` marks it, its chips read under its own
 * hub's words when `wordsOf` gives them and under `config` otherwise; the stage's label and glyph
 * are the caller's, read in the words it draws them in.
 */
export function stageGroup(
    stage: { word: string; label: string; glyph: string },
    projects: Project[],
    config: Record<string, unknown>,
    names: StripNames,
    wordsOf?: WordsOf
): CrossGroup {
    const members = projects.map((project) =>
        memberOf(project, stage.word, recordWords(config, wordsOf, project), names)
    );
    return { type: 'stage', count: members.length, members, ...headOf(members), stage };
}

/** The word a cross-link member is filed under: the project's own `stage:`, else the empty word. */
function stageOf(project: Project): string {
    return project.stage ?? '';
}

/**
 * The projects whose team (state/boards/board/team.ts: `lead:`, `collaborators:` and
 * `supervisors:`) holds a person whose `affiliations` hold the organisation `organisation`, each
 * project once however many of its people the organisation holds.
 */
function affiliatedTo(
    organisation: Id,
    projects: Project[],
    people: readonly Pick<Person, 'id' | 'affiliations'>[]
): Project[] {
    const members = new Set(
        people.filter((one) => one.affiliations.includes(organisation)).map((one) => one.id)
    );
    return projects.filter((project) => teamOf(project).some((id) => members.has(id)));
}

/**
 * The projects that name one entry, every one of them, a project in a row carrying `archival`
 * included.
 *
 * Which projects those are is the collection's own question and has five answers: an entry of the
 * collection whose entry names the `funding` registry is a scheme, named by the manifests'
 * `funding:` tags; an entry of the `organisations` registry is an organisation, named by the
 * projects whose team holds a person affiliated to it (`affiliatedTo`, among `people`, the people
 * of the snapshot); an entry of the `hubs` registry is a hub, whose projects are those read in it;
 * an entry of the `resources` registry is a resource, named by the manifests' `compute:`; and
 * every other collection has no project-side inverse, so it is the entry's own
 * `related:` list of keys. `collection` is the collection of the entry's own hub that holds it,
 * none when the snapshot holds no such collection. An entry of a registry has the id of its record,
 * which every reference of a manifest is resolved to. A key of the entry's `related:` names the
 * project its hub resolves it to, the entry's own hub first, then the one other hub that holds it
 * (`resolvedId`), and one no project of the snapshot resolves is left out rather than drawn as a
 * dead link. Two keys that resolve to one project, its key and its hub-qualified id, name it once,
 * so a card's strip, the page's row and the record's board count it once.
 */
export function namedProjects(
    entry: Entry,
    collection: Pick<Collection, 'registry'> | undefined,
    projects: Project[],
    people: readonly Pick<Person, 'id' | 'affiliations'>[]
): Project[] {
    if (collection?.registry === 'funding') {
        return projects.filter((project) => project.fundingIds.includes(entry.id));
    }
    if (collection?.registry === 'organisations') return affiliatedTo(entry.id, projects, people);
    if (collection?.registry === HUBS_REGISTRY) {
        return projects.filter((project) => rootOf(project) === rootOf(entry));
    }
    if (collection?.registry === 'resources') {
        return projects.filter((project) => project.resourceIds.includes(entry.id));
    }
    const held = holdersOf(projects);
    const ids = listWords(entry.fields.related).map((key) => resolvedId(held, rootOf(entry), key));
    return [...new Set(ids)]
        .map((id) => projects.find((project) => project.id === id))
        .filter((project): project is Project => project !== undefined);
}

/**
 * The projects that name one entry (`namedProjects`) grouped as the strip at a card's foot draws
 * them, each project under its own hub's words when `wordsOf` gives them (`groupProjects`), the
 * dead ends a group of their own as on the entry's page, and only the projects `keeps` keeps, each
 * marked against `names`. A person's projects are drawn one strip per role (`roleLinks`).
 */
export function crossLinks(
    entry: Entry,
    collection: Pick<Collection, 'registry'> | undefined,
    projects: Project[],
    people: readonly Pick<Person, 'id' | 'affiliations'>[],
    config: Record<string, unknown>,
    names: StripNames,
    wordsOf?: WordsOf,
    keeps: Keeps = KEEPS_ALL
): CrossGroup[] {
    const named = namedProjects(entry, collection, projects, people);
    return groupProjects(named.filter(keeps), config, names, wordsOf, true);
}

/** The lists of a manifest that hold person ids, each the `field` of a row of `roles:`. */
const ROLE_FIELDS = ['lead', 'supervisors', 'collaborators'] as const;

/** One of the lists of a manifest that hold person ids. */
type RoleField = (typeof ROLE_FIELDS)[number];

/** The manifest list a role's `field` names, or null for a field that is none of them. */
function roleField(field: string | undefined): RoleField | null {
    return ROLE_FIELDS.find((one) => one === field) ?? null;
}

/** One labelled strip: the key it is told apart by, the words it is headed by, and its groups. */
export type StripRow = { key: string; label: string; groups: CrossGroup[] };

/**
 * The strips of a person's card: one per row of `roles:` whose `field` is `lead`, `supervisors` or
 * `collaborators`, in the order of `roles:`, each holding the projects whose list of that name
 * holds the person and `keeps` keeps, grouped as `groupProjects` groups them with the dead ends a
 * group of their own, each marked against `names`, and headed by the role's `label`. The roles are
 * read under the words of the person's hub when `wordsOf` gives them. A role whose field is none of
 * the three draws no strip, since no other field of a manifest holds person ids, and a role with no
 * project in any group draws none; a person on two lists of one project is in both strips. Null for
 * an entry of a collection whose entry names no `people` registry, whose card draws the one strip
 * of `crossLinks`.
 */
export function roleLinks(
    entry: Entry,
    collection: Pick<Collection, 'registry'> | undefined,
    projects: Project[],
    config: Record<string, unknown>,
    names: StripNames,
    wordsOf?: WordsOf,
    keeps: Keeps = KEEPS_ALL
): StripRow[] | null {
    if (collection?.registry !== 'people') return null;
    const rows: StripRow[] = [];
    for (const role of rolesOf(wordsOf?.(rootOf(entry)) ?? config)) {
        const field = roleField(role.field);
        if (field === null) continue;
        const named = projects.filter(
            (project) => project[field].includes(entry.id) && keeps(project)
        );
        const groups = groupProjects(named, config, names, wordsOf, true);
        if (groups.length > 0) rows.push({ key: role.key, label: role.label, groups });
    }
    return rows;
}

/**
 * The projects an entry's card draws at its foot, each once: those of a person's strips, one per
 * role (`roleLinks`), or those of the one strip of any other entry (`crossLinks`), the dead ends
 * among them.
 */
export function stripProjects(
    entry: Entry,
    collection: Pick<Collection, 'registry'> | undefined,
    projects: Project[],
    people: readonly Pick<Person, 'id' | 'affiliations'>[],
    config: Record<string, unknown>,
    names: StripNames,
    wordsOf?: WordsOf
): Project[] {
    const rows = roleLinks(entry, collection, projects, config, names, wordsOf);
    const groups =
        rows === null
            ? crossLinks(entry, collection, projects, people, config, names, wordsOf)
            : rows.flatMap((row) => row.groups);
    return membersOf(groups, projects);
}

/**
 * The projects a strip of `projects` draws, each once: the No funding card's, whose strip is the
 * record card's grouping of the projects it is handed (`groupProjects`).
 */
export function drawnProjects(
    projects: Project[],
    config: Record<string, unknown>,
    names: StripNames,
    wordsOf?: WordsOf
): Project[] {
    return membersOf(groupProjects(projects, config, names, wordsOf), projects);
}

/** The projects of `projects` that are members of `groups`, in the order of `projects`. */
function membersOf(groups: readonly CrossGroup[], projects: readonly Project[]): Project[] {
    const drawn = new Set(groups.flatMap((group) => group.members.map((member) => member.id)));
    return projects.filter((project) => drawn.has(project.id));
}

/** The projects of one group as they are drawn, each with its mark and its states. */
type HeldGroup = { row: CrossCategory; members: CrossMember[] };

/** The rows of `categories:` each set of words holds, read once for one grouping. */
type RowsRead = Map<Record<string, unknown>, Category[]>;

/**
 * The rows of `categories:` that `words` holds. Every card's strip is grouped under the same
 * words, which a new config message replaces with new ones, so with the client's memo (`reads`)
 * the rows of a set of words are read once for it and let go with it; without one they are read
 * once for this grouping (`local`).
 */
function rowsOf(
    words: Record<string, unknown>,
    reads: ReadMemo | undefined,
    local: RowsRead
): Category[] {
    if (reads !== undefined) return reads.held(words, 'category rows', () => categoriesOf(words));
    const rows = local.get(words) ?? categoriesOf(words);
    local.set(words, rows);
    return rows;
}

/**
 * The rows a strip's groups stand in the order of: the rows of the projects' hub when they are all
 * of one hub, and with projects of several hubs the rows of every hub's words (`wordsOf` with no
 * hub, their union), as a project board's sections stand.
 */
function rowOrder(
    projects: readonly Project[],
    config: Record<string, unknown>,
    wordsOf: WordsOf | undefined,
    read: (words: Record<string, unknown>) => Category[]
): Category[] {
    const hubs = new Set(projects.map((project) => rootOf(project)));
    const first = projects.at(0);
    if (hubs.size > 1) return read(wordsOf?.() ?? config);
    if (first === undefined) return [];
    return read(wordsOf?.(rootOf(first)) ?? config);
}

/**
 * The groups of a strip: one per row of `categories:` that holds one of `projects`, then one last
 * group, "other", for the projects in no row, as a project board's sections are. A project's row is
 * the first whose `stages:` and `forms:` blocks it meets (data/shapes/boards/categories.ts,
 * `categoryOf`), read under its own hub's words when `wordsOf` gives them and under `config`
 * otherwise; a project in a row carrying `archival: true` is no real work and is left out, unless
 * `archival` is true, which keeps that row as a group of its own (the row of count buttons of a
 * record's page, views/shared/card/record/RecordCounts.svelte). The groups stand in the rows' order
 * (`rowOrder`) and carry those rows' labels and colours; a row a project's own hub holds and that
 * order does not stands after the rows it names. The members of a group are sorted by project id,
 * each marked as `memberOf` marks it under its own hub's words and against `names`, and a group
 * carries the marks of its head and its tooltip's lines (`headOf`). The rows of each set of words
 * are read once (`rowsOf`): for the client while `reads`, its memo, is given, else for this
 * grouping.
 */
export function groupProjects(
    projects: Project[],
    config: Record<string, unknown>,
    names: StripNames,
    wordsOf?: WordsOf,
    archival = false,
    reads?: ReadMemo
): CrossGroup[] {
    const local: RowsRead = new Map();
    const read = (words: Record<string, unknown>): Category[] => rowsOf(words, reads, local);
    const held = new Map<string, HeldGroup>();
    for (const project of [...projects].sort((a, b) => a.id.localeCompare(b.id))) {
        const words = recordWords(config, wordsOf, project);
        const row = categoryOf(project, read(words), words);
        if (row?.archival === true && !archival) continue;
        const key = row?.key ?? '';
        const group = held.get(key) ?? {
            row: row ?? { key, label: t('board.section_other'), labels: {}, color: '' },
            members: []
        };
        group.members.push(memberOf(project, stageOf(project), words, names));
        held.set(key, group);
    }
    const order = rowOrder(projects, config, wordsOf, read);
    const listed = (key: string): boolean => order.some((row) => row.key === key);
    const otherGroup = held.get('');
    const groups = [
        ...order.flatMap((row) => held.get(row.key) ?? []),
        ...[...held].flatMap(([key, group]) => (key === '' || listed(key) ? [] : [group])),
        ...(otherGroup === undefined ? [] : [otherGroup])
    ];
    return groups.map((group) => {
        const row = order.find((one) => one.key === group.row.key) ?? group.row;
        return {
            type: 'category',
            count: group.members.length,
            members: group.members,
            ...headOf(group.members),
            category: { key: row.key, label: row.label, labels: row.labels, color: row.color }
        };
    });
}

/**
 * The projects whose stage carries `live` in `stages` (the work in flight) no funding scheme of
 * the file covers, which is the Funding tab's one synthetic card. A project naming a scheme the
 * file does not hold is not covered by it, so the schemes are the file's own keys rather than
 * whatever a manifest happens to name. A project's stage is read under its own hub's words when
 * `wordsOf` gives them.
 */
function noFunding(
    projects: Project[],
    schemes: string[],
    config: Record<string, unknown>,
    wordsOf?: WordsOf
): Project[] {
    return projects.filter(
        (project) =>
            hasWord(wordsOf?.(rootOf(project)) ?? config, 'stages', 'live', project.stage) &&
            !project.fundingIds.some((id) => schemes.includes(id))
    );
}

/** The live projects no entry of the funding file covers, the file's entries handed in whole. */
export function unfundedBy(
    projects: Project[],
    entries: readonly Entry[],
    config: Record<string, unknown>,
    wordsOf?: WordsOf
): Project[] {
    return noFunding(
        projects,
        entries.map((entry) => entry.id),
        config,
        wordsOf
    );
}

/** One cross-link group's members by their own project stage, in the order the members are in. */
export function membersByStage(
    group: CrossGroup
): { stage: string; members: CrossGroup['members'] }[] {
    const held = new Map<string, CrossGroup['members']>();
    for (const member of group.members) {
        const found = held.get(member.stage);
        if (found === undefined) held.set(member.stage, [member]);
        else found.push(member);
    }
    return [...held].map(([stage, members]) => ({ stage, members }));
}
