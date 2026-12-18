// Layer 1, data. Raw source records and portfolio entities, with relations held as ids, and the
// notes of a hub's notes folder as the file browser reads them. This concern module keeps entity
// and source shapes together while data/model/index.ts is the facade.

export type Id = string;

/**
 * A record that says which hub it was read from: the name of the workspace folder that holds the
 * hub. Every record of the merged portfolio carries it, the primary hub's included; a record read
 * from one hub before the merge carries none (`rootOf` of data/helpers/hub-names.ts reads that as
 * the empty name). An audit finding uses it for the Files root its file is relative to
 * (`AuditFinding`).
 */
export type Rooted = { root?: string };

/** One problem in one file, reported and carried; never thrown, never repaired by a source. */
export type Finding = {
    /** Absolute path of the file the problem is in. */
    file: string;
    /** The key, entry or folder the problem is about; empty when it is about the whole file. */
    key: string;
    message: string;
    /** The line of the file the problem is on, counted from 1, when the check knows it. */
    line?: number;
};

/** The eight registries, one per file readRegistries is given. */
export type RegistryName =
    | 'venues'
    | 'datasets'
    | 'pillars'
    | 'domains'
    | 'funding'
    | 'people'
    | 'organisations'
    | 'resources';

/**
 * The eight hub-relative registry paths, one per registry. Declared here, used by
 * sources/registries.
 */
export type RegistryFiles = {
    venues: string;
    datasets: string;
    pillars: string;
    domains: string;
    funding: string;
    people: string;
    organisations: string;
    resources: string;
};

/** One entry of the `collections:` list in the layout config: a key and a hub-relative path. */
export type CollectionFile = {
    key: string;
    file: string;
};

/**
 * The three generated feed files the command center reads a count and a run date out of. They are
 * hub-relative like every other path in the config: the files of the `collections:` entries whose
 * `registry:` is `leads` and `radar`, whatever their key, oculus's entry of each when the list
 * names none, and `linkedin_dir`.
 */
export type FeedFiles = {
    leads: string;
    radar: string;
    linkedin: string;
};

/**
 * A project as it was read, from the project.yml of its folder or from a row of the projects
 * collection file, plus provenance. Every key the YAML held is present untouched, `tier` and
 * `stage` included, the provenance names below set by the reader; `id` is the record's own `id:`.
 */
export type RawManifest = {
    [key: string]: unknown;
    /** Absolute path of the project.yml, or of the projects file for a project that is a row. */
    file: string;
    /**
     * Last write of the project.yml in milliseconds, and absent when it could not be stat'ed. It
     * is `fileMtime` rather than `mtime` because the record spreads the manifest's own keys and a
     * key called `mtime` in a project.yml would then be read as provenance.
     */
    fileMtime?: number;
    /**
     * Folder of the project relative to the hub, `projects/manuscripts/clinical-hccnet`; for a
     * project of a workspace folder, its absolute path; the empty text for a project that is a row.
     */
    folder: string;
    /** The project's own `id:`. */
    id: Id;
    /**
     * Set on a project that is a row of the projects collection file: the file and the row's place
     * in its list. Such a project has no folder, so nothing is read from or written into one.
     */
    row?: { file: string; index: number };
    /**
     * Set on a project read from a workspace folder that is no hub: the name of that folder, the
     * project's own folder, which is where its `project.yml` and its documents and deck are read
     * from, and that folder's path inside the workspace folder ('' when it is the workspace folder
     * itself). A project of a hub's folder has none.
     */
    workspaceFolder?: { root: string; dir: string; path?: string };
    /** Set when the project's folder holds its code folder (`ProjectPlaces`): it has a deposit. */
    codeFolder?: true;
};

/**
 * One entry of one registry as it was read, plus provenance. `key` is the entry's identity, the
 * value of its file's primary key; the original field keeps its own name and value as well.
 */
export type RawRegistryEntry = {
    [key: string]: unknown;
    /**
     * Which registry the entry came from. Not `source`: a dataset entry's own `source` is its URL.
     */
    registry: RegistryName;
    /**
     * The entry's id, or the empty string when the file has no primary key or the entry holds no
     * text or number there.
     */
    key: Id;
    /** Absolute path of the registry file. */
    file: string;
};

/** The top-level keys of a registry file other than its entry list, returned untouched. */
export type RegistryMeta = Record<string, unknown>;

/**
 * One registry as read: its entries in file order, everything else the file held, and the field
 * its entries are keyed by, absent when the file has no primary key.
 */
export type RawRegistry = {
    entries: RawRegistryEntry[];
    meta: RegistryMeta;
    primaryKey?: string;
};

/**
 * One entry of one collection as it was read. Every key the YAML map held is present untouched; the
 * reader adds only `provenance`. The entry's identity, the value of its file's primary key, is left
 * where it was read and is derived by data/snapshot/normalise.ts, not here.
 */
export type RawEntry = {
    [key: string]: unknown;
    /**
     * Absolute path of the collection file, and the entry's position in the file's entry list; for
     * an entry read from its own folder, the absolute path of its `project.yml`, the index -1 and
     * `folder` (`RecordFolder`).
     */
    provenance: { file: string; index: number; folder?: RecordFolder };
};

/**
 * The folder a record is read from: the workspace folder it lies in by name (`root`), absent for
 * the hub's own folder, its path inside that folder, and its absolute place on disk (`dir`).
 */
export type RecordFolder = { root?: string; path: string; dir: string };

/**
 * One collection as read: the file it came from, its entries in file order, and every top-level key
 * other than its record list untouched as `meta` (`title` and `schema` are the ones the hub's
 * collection files carry). Of the five files carried as both entities and collections, data uses
 * the `datasets:` record list and the other four use `entries:`.
 */
export type RawCollection = {
    /** The key the caller asked for the file under, from the `collections:` list. */
    key: string;
    /** Absolute path of the collection file. */
    file: string;
    meta: Record<string, unknown>;
    entries: RawEntry[];
};

/**
 * Where one project keeps its code, its deck and its documents, each against the project folder:
 * the manifest's own `paths.code_dir`, `paths.deck_dir` and `paths.<label>` where it sets one that
 * reads, else the hub's `code_dir`, `deck_dir` and `project_docs`
 * (data/sources/documents/places.ts).
 */
export type ProjectPlaces = {
    codeDir: string;
    deckDir: string;
    /** The hub's `project_docs` rows in their order, each `name` the project's own. */
    docs: readonly { name: string; label: string }[];
};

/** Whether one of the hub's project documents is on disk, by existence only; nothing is read. */
export type DocPresence = {
    /** Folder-relative path, the project's place of a row of the hub's `project_docs`. */
    name: string;
    /** The label the document control draws, distinct from its file name. */
    label: string;
    /** Absolute path the document would sit at, whether or not it is there. */
    path: string;
    present: boolean;
    /** A NOTES or DIARY document reserved for human edits. */
    human: boolean;
    /** Last write of the file in milliseconds, and 0 for a document that is not there. */
    mtime: number;
};

/** A project chip: a word of the vocabulary's `chips`, given its label and glyph by the view. */
export type Chip = string;

/**
 * A row of a manifest's `code_availability.anonymize`: a word the Zenodo review copy replaces, and
 * what it is replaced by, `Anonymous` when `as` is absent. A row with no term keeps an empty one,
 * which the review press refuses by its row.
 */
export type AnonymizeRow = { term: string; as?: string };

/**
 * A project's code deposit, the `code_availability` map of a manifest. `status` is a word of the
 * list `deposit_statuses` of config/catalogs/vocab.yml, which the card's tag reads, and, with
 * `date`, `url` and `repo`, is the GitHub repository's; `doi`, `reviewLink` (the review copy's
 * share link), `zenodoStatus` and `zenodoDate` are the Zenodo deposit's, and `anonymize` the words
 * its review copy replaces. The manifest's remaining keys under that map (the repo's description,
 * homepage, topics and visibility) are the deposit tool's and no view reads them, so they are not
 * carried.
 */
export type CodeAvailability = {
    status?: string;
    date?: string;
    url?: string;
    doi?: string;
    repo?: string;
    anonymize?: AnonymizeRow[];
    reviewLink?: string;
    zenodoStatus?: string;
    zenodoDate?: string;
};

/** A named address: a link of a publication record, printed with its name as the link's words. */
export type NamedLink = { name: string; url: string };

/**
 * One address of a person on the web, a row of `links:` of the people file: its name, the full
 * address, and the account name a CV prints in place of the address where it prints one.
 */
export type PersonLink = NamedLink & { handle?: string };

/**
 * A manifest's `publication:` record, the entry the website's publications list the project's paper
 * with. The three fields oculus itself works with are typed; any other key is held as the manifest
 * gives it, a null left out, and is written through as held by the rows of `website.paper_fields`
 * (server/content/audit/website/papers.ts).
 */
export type Publication = {
    /** The research lines, keys of the map `website.site_programs` names in the website's file. */
    program?: string[];
    /** The paper's other links, in the order the website prints them, the code link left out. */
    links?: NamedLink[];
    /** The place of the entry in its website section, lowest first. */
    rank?: number;
    /** Any other field of the record, as the manifest gives it. */
    [key: string]: unknown;
};

/**
 * A manifest's `cv:` record, the row the CV's projects list the project with. Every key the
 * manifest writes is held as written, since which of them the CV prints is the hub's setting;
 * `title` stands for the manifest's own title where the CV prints another.
 */
export type ProjectCv = {
    title?: string;
    /**
     * The row's weight in the CV's projects as the manifest writes it, which the CV reads as a
     * whole number, higher first; a value that is none is the CV's finding.
     */
    weight?: unknown;
    [key: string]: unknown;
};

/**
 * The roles of the hub's `website.cv_fields`, each a key of the hub list of its own: what a word of
 * that setting names among the fields of the hub's records and of the website's CV files.
 */
export const CV_FIELD_ROLES = [
    'period',
    'section',
    'weight',
    'record_key',
    'students',
    'student_person',
    'student_topic',
    'student_degree',
    'reference_person',
    'reference_reason',
    'reference_name',
    'reference_email',
    'funding',
    'funding_title',
    'funding_place',
    'funding_about',
    'records',
    'record_place',
    'period_text',
    'timestamp',
    'row_title',
    'row_place',
    'award_title',
    'award_place',
    'award_content',
    'rows',
    'person_block',
    'first_name',
    'last_name',
    'person_links',
    'link_email',
    'link_orcid',
    'link_place',
    'profiles',
    'profile_shared',
    'shared_place',
    'shared_email',
    'shared_links',
    'students_section',
    'projects_section'
] as const;

/** One role of `website.cv_fields`. */
export type CvFieldRole = (typeof CV_FIELD_ROLES)[number];

/**
 * A project's repository, the `repository:` map of a manifest: where the code lives on the remote
 * and where it is cloned to. `url` is the remote's address. `clones` are the absolute folders of
 * the repositories of the workspace whose `origin` is that address, in the order the repositories
 * are listed; the build fills them, so a snapshot read from a manifest alone holds none. A project
 * is cloned when it has one.
 */
export type RepositoryBlock = {
    url?: string;
    visibility?: string;
    description?: string;
    homepage?: string;
    topics?: string[];
    date?: string;
    clones: string[];
};

/**
 * Whether the pipeline was re-run to regenerate the committed numbers, the `reproduced` map of a
 * manifest: `status`, a word of the list `reproduced_statuses` of config/catalogs/vocab.yml, and
 * for a run when it was, the commit of the deposit it was run from and what it covered. A map with
 * no status, or an empty one, is no status, whatever its date.
 */
export type Reproduced = {
    status?: string;
    date?: string;
    /**
     * `reproduced.commit` as text: a value written as a YAML number is its digits, which the
     * reproduction check reads as no commit hash.
     */
    commit?: string;
    note?: string;
};

/**
 * One of the hub's project documents (`project_docs`), by presence only. The absolute path of
 * DocPresence is not carried: a view shows which documents a project has and asks the server for
 * one by name.
 */
export type DocFlag = {
    name: string;
    label: string;
    present: boolean;
    human: boolean;
    /** Last write of the file in milliseconds, absent for a document that is not there. */
    mtime?: number;
};

/**
 * One run of a document of oculus's own as api/docs answers it: HTML to draw as prose, or one
 * diagram of `docs/diagrams/` by its file name without `.svg`, with the alternative text the
 * document gives it.
 */
export type DocPart =
    { kind: 'html'; html: string } | { kind: 'diagram'; name: string; alt: string };

/**
 * One heading of a rendered Markdown document, in document order: its level (1 to 6), its words as
 * the author wrote them, and the id the render gave it, which a link to the heading names.
 */
export type RenderedHeading = { level: number; text: string; id: string };

/**
 * The people a dated line names, by person key, in the three fields the roles of `roles:` read
 * (config/catalogs/vocab.yml). A field the line leaves out, or names nobody in, is absent; a key
 * written as one string reads as a list of one.
 */
export type LinePeople = {
    lead?: string[];
    supervisors?: string[];
    collaborators?: string[];
};

/**
 * One standing "do this later" note, a line of the `followup:` list of a manifest or a collection
 * entry. `key` is what the note is addressed by: its position in the list, or its own key in a map
 * of notes. `after` is an ISO date the note is hidden until; a note without one is always due. A
 * note marked `done` stays in the list, struck through, until it is deleted.
 */
export type Followup = LinePeople & {
    key: string;
    do: string;
    after?: string;
    done: boolean;
};

/**
 * One line of a checklist, the `subtasks:` of a manifest or of a collection entry. `key` is what
 * the line is addressed by: the key of the map the manifest writes, or the position in the list
 * for a manifest that writes a list.
 */
export type Subtask = LinePeople & {
    key: string;
    do: string;
    deadline?: string;
    done: boolean;
    snooze?: string;
};

/**
 * A project. The relation fields hold ids; data/snapshot/normalise.ts fills them from the
 * manifest's `venue`, `funding`, `datasets`, `pillars`, `domain`, `lead`, `collaborators` and
 * `supervisors` keys, and leaves them empty when it has none.
 */
export type Project = Rooted & {
    id: Id;
    /**
     * The manifest's `tier`, the kind of project, a word of the vocabulary's `tiers`; absent when
     * it names none, and the project is then on no board that names a tier.
     */
    tier?: string;
    /** The manifest's `stage`, a key of the vocabulary's `stages`. */
    stage?: string;
    /** The manifest's `form`, the form of the output, a key of the vocabulary's `forms`. */
    form?: string;
    title: string;
    short?: string;
    /** The year the manifest's `year` period starts in. */
    year?: number;
    /** The manifest's `year` as written, a period or any text, which the form shows and edits. */
    yearWritten?: string | number;
    /** `pin: true` floats the card to the top of its board. False and absent are both no pin. */
    pin?: boolean;
    /**
     * Whole days the newest of the project's documents is ahead of its own project.yml, so the
     * manifest is behind what the folder says. Absent when the manifest is the newer of the two,
     * which is a project with nothing to report. The threshold a badge is drawn at is
     * `stale_lag_days` under `focus:` of config/defaults/behavior.yml and is applied by the board.
     */
    staleDays?: number;
    chips: Chip[];
    statusLine?: string;
    eli5?: string;
    next?: string;
    latest?: string;
    results: string[];
    ideas: string[];
    deadline?: string;
    /**
     * The manifest's `submitted:`, the day the paper was last submitted to the venue that holds it
     * now, as written; a card reads it as a day only when it is written `YYYY-MM-DD`.
     */
    submitted?: string;
    /**
     * What the project waits for before it moves, the manifest's `waiting-on:`, each value read
     * trimmed and once, an empty one left out. An entry is the internal id of the person or the
     * project it names, or its words as written when it names neither, which validate reports;
     * the Focus strip draws each by the name it resolves to.
     */
    waitingOn: Id[];
    /**
     * The `followup:` notes, a list of `{ do, after, done }` maps with the people each names, done
     * notes included; a done note is off the Focus board.
     */
    followups: Followup[];
    /** An ISO date the project's own dates are hidden from the Focus ticker until. */
    snooze?: string;
    /**
     * The `subtasks:` checklist, done lines included; what is still open is the board's question.
     */
    subtasks: Subtask[];
    doi?: string;
    outcome?: string;
    /**
     * The keys of `compute:` that the resources registry holds, in the manifest's order, each key
     * once. A key the registry lacks is a finding and is left out.
     */
    resourceIds: Id[];
    codeAvailability?: CodeAvailability;
    /** The entry the website's publications list the paper with, absent when it lists none. */
    publication?: Publication;
    /** The row the CV's projects list the project with, absent when it lists none. */
    cv?: ProjectCv;
    repository?: RepositoryBlock;
    reproduced?: Reproduced;
    /** Ids of other projects this one is related to. */
    relatedIds: Id[];
    venueId?: Id;
    fundingIds: Id[];
    datasetIds: Id[];
    pillarIds: Id[];
    domainIds: Id[];
    /**
     * The people who lead the project, the manifest's `lead:`, several for co-first authors: ids of
     * the people registry in the manifest's order, each once. A key the registry lacks is a finding
     * and is left out. The `projectPerson` table holds the same pairs from the other side, with the
     * collaborators'.
     */
    lead: Id[];
    /**
     * Ids of the people registry, the manifest's `collaborators:`; the `projectPerson` table holds
     * the same pairs from the other side. With `lead` and `supervisors` they are the project's
     * team.
     */
    collaborators: Id[];
    /**
     * Ids of the people registry, the manifest's `supervisors:`, the people who supervise the
     * work; the `projectPerson` table holds the same pairs from the other side.
     */
    supervisors: Id[];
    /** The project's documents, in the order the hub's `project_docs` lists them, presence only. */
    docs: DocFlag[];
    /**
     * Where the project keeps its code, deck and documents. Set on every project the build reads
     * from its hub's manifests; absent on a project made from a manifest alone (the deck facts').
     */
    places?: ProjectPlaces;
    /**
     * The project's own deck: the path of its deck folder (`places.deckDir`) relative to the Files
     * root that holds the project (the hub, or the repository's root), present when that folder
     * holds a `present.yml`. Absent for a project with no deck, which is most of the hub, so the
     * wire carries the key only where there is something to open.
     */
    deck?: string;
    /** Set when the project's folder holds its code folder (`places.codeDir`): it has a deposit. */
    codeFolder?: true;
    /**
     * The `tag.class` of every `kind: project` slide of the project's deck, each once, which the
     * Settings view offers as the classes a tag tone can be given to.
     */
    deckTags?: string[];
    /**
     * Folder relative to the hub, except for a project of a workspace folder, whose folder is its
     * absolute path, and the empty text for a project that is a row of the projects file; and the
     * manifest's absolute path, or the projects file's for a row.
     */
    folder: string;
    file: string;
    /** Set on a project that is a row of the projects file: its place in the file's list. */
    row?: { index: number };
    /**
     * Where the project's folder is when it lies in a workspace folder that is no hub: the
     * workspace folder's key, the project's absolute folder and its path inside the workspace
     * folder ('' at its top). A project of a hub folder has none.
     */
    workspaceFolder?: { root: string; dir: string; path?: string };
    /** The web addresses or paths the manifest's `links:` lists. */
    links?: string[];
    /** The words the manifest's `tags:` lists, which the board search reads. */
    tags?: string[];
};

/** A venue from the venues registry. Its id field in the file is `id`, not `key`. */
export type Venue = Rooted & {
    id: Id;
    name: string;
    short?: string;
    tier?: string;
    category?: string;
    /** Text, not a number: the registry writes "5.9" and "~1.8" alike. */
    jif?: string;
    quartile?: string;
    /**
     * Indexing and cost are prose in the registry ("free (subscription)"), never flags. An indexing
     * field that opens with a check or a cross mark carries the rest of its words here and the mark
     * as `wosMark` or `scopusMark`, read by data/snapshot/indexing.ts.
     */
    wos?: string;
    wosMark?: 'yes' | 'no';
    scopus?: string;
    scopusMark?: 'yes' | 'no';
    free?: string;
    /** The venue's ISSNs, print and electronic, in the order the entry lists them. */
    issn?: string[];
    /** The article fee as the journal browser words it, read from the browser into the entry. */
    fee?: string;
    /** The open-access status as the journal browser words it, read as `fee` is. */
    openAccess?: string;
    /** True when the venue's hub names a journal browser (`venues.browser`) that asks by ISSN. */
    browsable?: true;
    format?: string;
    wants?: string;
    link?: string;
    /** A conference's next call, as an ISO date; a journal carries none. */
    deadline?: string;
    /** A conference's usual deadline month ("Sep"), for a call whose exact date is not out yet. */
    deadlineMonth?: string;
    /** A conference's usual event month ("Sep"). */
    heldMonth?: string;
    /** Free text describing the submission and event timing. */
    timing?: string;
    /** The current call-for-papers URL. */
    call?: string;
    /** The venue's contact address. */
    email?: string;
    /** The venue registry's own theme words (`core-ml`, `clinical`), which are not domain keys. */
    themes: string[];
};

/** The kinds of a dataset's sources the card states, which no row of `recover.sources` reads. */
const STATED_KINDS = ['library', 'request', 'derived'] as const;

/** Whether a kind is one the card states. */
export function statedKind(kind: string): boolean {
    return (STATED_KINDS as readonly string[]).includes(kind);
}

/**
 * Where a source's files land and what follows their check: `into` a folder below the dataset's
 * folder (the folder itself when absent), `unpack` its archives after the check into the archive's
 * folder, taking only the contents of `folder` when the source names one, a folder inside each
 * archive, and dropping `strip` leading folders of every path, counted below `folder`.
 */
type SourcePlace = { into?: string; unpack?: true; strip?: number; folder?: string };

/**
 * One source of a dataset's `retrieval` list: its `kind`, the place its files land, and its other
 * fields as the registry writes them. A fetched kind is the `key` of a row of its hub's
 * `recover.sources`, whose holes the fields fill: a word, a list of words, a list of maps of words
 * (a `url` source's files) or a flag. A stated kind holds its own fields: `library` a `call`,
 * `request` a `contact`, `derived` the sets it is built `from` and its `script`.
 */
export type RecoverSource = SourcePlace & { kind: string; [field: string]: unknown };

/** A dataset from the dataset registry, whose entry list is under `datasets`. */
export type Dataset = Rooted & {
    id: Id;
    name: string;
    modality?: string;
    description?: string;
    size?: string;
    access?: string;
    source?: string;
    /** How the dataset comes back: its sources, each parsed by its kind, in the file's order. */
    retrieval: RecoverSource[];
    /**
     * The dataset's folder, the same on this Mac and on the cluster (`~/<data_dir>/<folder>`, the
     * folder of `recover.data_dir`).
     */
    path?: string;
    /** Free text about where the set lives and how it is used, the entry's `notes:`. */
    notes?: string;
    /**
     * True when the set has sources and every one is of a kind a row of its hub's
     * `recover.sources` reads, which gives its card the Recover control.
     */
    recover: boolean;
    /**
     * The kinds of its sources that are neither stated nor read by a row of its hub's
     * `recover.sources`, each once in the file's order; absent when there are none.
     */
    unread?: string[];
    /** The dataset registry's own theme words (`ecg`, `single-cell`), which are not domain keys. */
    themes: string[];
    /**
     * Projects that name this dataset; data/snapshot/normalise.ts fills it from the other side of
     * the relation.
     */
    projectIds: Id[];
};

/** A pillar from the pillars registry. */
export type Pillar = Rooted & {
    id: Id;
    title: string;
    color?: string;
    kind?: string;
    goal?: string;
    blurb?: string;
    /**
     * Funding schemes reached through the projects on this line; pillars.yml holds no funding key.
     */
    fundingIds: Id[];
    projectIds: Id[];
};

/** How a domain's `color` is written: `#` and six hexadecimal digits. */
const DOMAIN_COLOR = /^#[0-9a-fA-F]{6}$/;

/**
 * The colour a domains registry entry is drawn in: its `color` when it is written `#rrggbb`, and
 * undefined for any other value, which draws the domain in the neutral tone. The snapshot's domain
 * records, each hub's vocabulary and the finding on a bad colour (snapshot/validate.ts) read it.
 */
export function domainColorOf(entry: Record<string, unknown>): string | undefined {
    return typeof entry.color === 'string' && DOMAIN_COLOR.test(entry.color)
        ? entry.color
        : undefined;
}

/** A domain from the domains registry. */
export type Domain = Rooted & {
    id: Id;
    title: string;
    blurb?: string;
    /** The entry's `color` written `#rrggbb`, which a project card of the domain wears. */
    color?: string;
    /** The entry's `expects_datasets: true`: an active project of the domain lists a dataset. */
    expectsDatasets?: boolean;
    projectIds: Id[];
};

/**
 * One human, from the people registry. It is the entity a manifest's `lead:`, `collaborators:` and
 * `supervisors:` and a `waiting-on:` value name, so a person's name is written once and every
 * surface that draws one reads it here.
 *
 * `affiliations` are keys of the organisation registry rather than the organisations themselves,
 * which is what keeps the pair JSON-safe: a person points at organisations and an organisation
 * lists its people, and neither holds the other resolved. A person holds more than one because a
 * clinician belongs to the university and to the hospital alike, and the first is the one a single
 * line draws.
 */
export type Person = Rooted & {
    id: Id;
    name: string;
    /** The family name, the end of `name`. */
    family?: string;
    /** Keys of organisations.yml entries, the primary first, and empty for a person with none. */
    affiliations: Id[];
    /** What the person is to this hub in its own words: co-supervisor, co-author, student. */
    role?: string;
    orcid?: string;
    email?: string;
    /** The person's addresses on the web, in the file's order. */
    links: PersonLink[];
    /**
     * True on the user, the person the key `self` of the primary hub's `local.yml` names
     * (data/snapshot/hubs/self.ts); absent on every other.
     */
    self?: boolean;
    /**
     * Absolute path of the people file of the hub the person was read from, set by the merge of the
     * hubs. The Person view opens it under that hub's root for a person of a hub other than the
     * primary, and the file of the configuration's `collections:` entry whose `registry:` is
     * `people` for a person of the primary.
     */
    file?: string;
    /**
     * Projects whose `lead:`, `collaborators:` or `supervisors:` name this person, the projects of
     * whose team the person is; filled from the other side of the relation.
     */
    projectIds: Id[];
};

/**
 * One organisation, from the organisations registry. A person's `affiliations:` and a funding
 * scheme's `funder:` are keys into it, so a university, a hospital or a funder is named once and
 * spelled the same way wherever it is drawn.
 */
export type Organisation = Rooted & {
    id: Id;
    name: string;
    /** One of `university`, `hospital`, `funder`, `company` and `other`; validate checks it. */
    kind?: string;
    country?: string;
    links: string[];
    /** People whose `affiliations:` name this key. */
    personIds: Id[];
    /** Funding schemes whose `funder:` is this key. */
    fundingIds: Id[];
};

/**
 * One resource, from the resources registry: a cluster, a machine or a storage a project runs on.
 * A manifest's `compute:` and the list `slurm.resource` of behavior.yml are keys into it. `host` is
 * what ssh connects to for a cluster or a remote machine: an ssh alias, a DNS name or an address.
 */
export type Resource = Rooted & {
    id: Id;
    name: string;
    kind: 'cluster' | 'machine' | 'storage';
    host?: string;
    /** How it is reached: the network, the VPN, the login rules. */
    access?: string;
    links: string[];
    /** The entry's position among the kept entries of the file, which orders two equal names. */
    order: number;
};

/**
 * A funding scheme from the funding registry. Its `key` is optional in that file by design, where
 * it is the cross-link anchor manifests name; an entry without one has no relations to resolve.
 */
export type Funding = Rooted & {
    id: Id;
    title: string;
    sub?: string;
    status?: string;
    /** The scheme's period as its `when:` writes it, a year read as its text. */
    when?: string;
    deadline?: string;
    note?: string;
    /** The verbatim funder acknowledgment a manuscript pastes. */
    statement?: string;
    /** Key of an organisations.yml entry: who funds the scheme. */
    funder?: Id;
    /** The funder's number of the award, which a Zenodo deposit names with the scheme's title. */
    award?: string;
    link?: string;
    url?: string;
    /** An ISO date the scheme's own deadline is hidden from the Focus ticker until. */
    snooze?: string;
    /** The `followup:` notes of the scheme's entry, in the list a manifest writes them in. */
    followups: Followup[];
    /** The `subtasks:` checklist of the scheme's entry. */
    subtasks: Subtask[];
    tags: string[];
    projectIds: Id[];
    pillarIds: Id[];
};

/**
 * A directory a repository's manifest is read from: the key a Files root is served under and where
 * it is as an absolute path. The readers take the roots they are handed as they come; the server
 * decides which roots of the file browser are handed to them. It has the shape of the file
 * browser's root, which the data layer cannot import.
 */
export type RepositoryRoot = { key: string; dir: string };

/** A folder of the workspace by its name, marked when it is a hub. */
export type WorkspaceRoot = RepositoryRoot & { hub?: true };

// ------------------------------------------------------------------ notes
/** One link of a note to another file of its notes folder: the file, the line and its text. */
export type NoteLinkRow = { to: string; line: number; text: string };

/** One place a note carries a tag: the tag's words and the line, counted from zero. */
type NoteTagRow = { tag: string; line: number };

/**
 * One file or folder of a hub's notes folder, by its path inside the folder: when it was written,
 * and for a note the files its links and embeds find and its tags.
 */
export type NoteEntry = {
    path: string;
    kind: 'file' | 'dir';
    modified: number;
    links?: NoteLinkRow[];
    tags?: NoteTagRow[];
};

/**
 * One hub's notes, as GET /api/fs?notes=1 answers them: the hub's workspace name, whether it is the
 * primary, and its notes folder, its path under the hub (`folder`, the hub's `notes_dir`), which is
 * read (`ok`), not there yet (`none`), a link out of the hub (`refused`) or unreadable
 * (`unreadable`, with the reason). The entries are in the order the Notes section lists them, each
 * folder's together: its folders by name, then its notes the order file does not name, newest
 * first, then the ones it names in its order, then its other files.
 */
export type HubNotes = {
    root: string;
    primary: boolean;
    folder: string;
    state: 'ok' | 'none' | 'refused' | 'unreadable';
    error: string;
    entries: NoteEntry[];
};
