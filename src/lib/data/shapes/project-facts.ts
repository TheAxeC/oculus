// Layer 1, data, pure. The facts of a project that the Present view's strip draws and that a
// slide's `{{project.<field>}}` is filled from: sixteen fields, each with the words the project
// card gives it, worked out from the project's ids, the records they name and the words of the hub
// the deck is read under. The one module a deck is read through (sources/documents/decks.ts) makes
// them here for the deck route, from the merged snapshot's projects, and for the snapshot build,
// from the projects as the merge makes them (snapshot/hubs/deck-facts.ts), every reference
// resolved in its own hub and then in the other hubs of the workspace, so the two reads give every
// field of every project the same words and raise the same findings.
//
// The word rules the card and the strip share are here too, and the card reads them from here: a
// person by the name of their record, else the key; a pillar and a domain by their title, else the
// key; the venue by its short name, else its name; a word of a vocabulary list by its row's
// `label`, else the word, a deposit status of `deposit_statuses` and a reproduced status of
// `reproduced_statuses` among them. A reference no record answers is left out, as the merge leaves
// it out of the snapshot.

import { byKey, isMap, str } from '../helpers/guards.ts';
import { keyOf } from '../helpers/hub-names.ts';
import { FACT_FIELDS, type FactField, type Project, type ProjectFact } from '../model/index.ts';
import { hasWord } from './vocab-keys.ts';

/** The registries whose records a project's facts name. */
export type FactRecordKind =
    'people' | 'pillars' | 'datasets' | 'funding' | 'venues' | 'resources' | 'domains';

/** The records of one hub that a project's facts name, by kind and by their key in the hub. */
export type FactRecords = Record<FactRecordKind, Readonly<Record<string, object>>>;

/** What a project's ids are read against: the hub's records and its words. */
export type FactWords = {
    /** The record of a registry by the id a project names it by, nothing for one it lacks. */
    record: (kind: FactRecordKind, id: string) => Record<string, unknown> | undefined;
    /**
     * The merged config of the hub, whose `stages`, `forms`, `chips`, `tiers`, `deposit_statuses`
     * and `reproduced_statuses` give words.
     */
    vocab: Record<string, unknown>;
};

/** The vocabulary list of the words a manifest's `code_availability.status` takes. */
export const DEPOSIT_STATUSES = 'deposit_statuses';

/**
 * Whether a project has a deposit, leaving aside whether its mirror is made: its folder holds its
 * code folder (its `paths.code_dir`, else the hub's `code_dir`), which the build marks as
 * `codeFolder` (data/sources/documents/places.ts). The Deposits view's list
 * (server/git/deposit/deposit.ts), the workbench page's Deposits tab
 * (state/workbench/layout/open/float/folder-opener.ts) and a project card's Deposit item read it.
 */
export function hasDeposit(project: { codeFolder?: boolean }): boolean {
    return project.codeFolder === true;
}

/** The vocabulary list of the words a manifest's `reproduced.status` takes. */
export const REPRODUCED_STATUSES = 'reproduced_statuses';

/** The fields of a project its facts are read from. */
export type FactProject = Pick<
    Project,
    | 'form'
    | 'stage'
    | 'chips'
    | 'domainIds'
    | 'pillarIds'
    | 'datasetIds'
    | 'lead'
    | 'supervisors'
    | 'collaborators'
    | 'yearWritten'
    | 'venueId'
    | 'fundingIds'
    | 'resourceIds'
    | 'codeAvailability'
    | 'reproduced'
    | 'tier'
>;

/** A person's words: the name of their record, and their key for a record with no name. */
export function personWords(name: string, key: string): string {
    return name === '' ? key : name;
}

/** A pillar's or a domain's words: its title, and its key for a record with no title. */
export function titleWords(title: string | undefined, key: string): string {
    return title === undefined || title === '' ? key : title;
}

/** A venue's words: its short name, and its name for a venue with no short name. */
export function venueWords(short: string | undefined, name: string): string {
    return short !== undefined && short !== '' ? short : name;
}

/**
 * A word of a vocabulary list (`stages`, `forms`, `chips`, `tiers`, `deposit_statuses`,
 * `reproduced_statuses`) as it is drawn: the `label` of its row when the row is a map holding one
 * as text, else the word itself.
 */
export function vocabWords(row: unknown, word: string): string {
    const label = isMap(row) ? str(row.label) : undefined;
    return label ?? word;
}

/**
 * A word of the vocabulary list `list` of the words `words` as it is drawn (`vocabWords`): a word
 * the list holds by its row's label, and a word it lacks, one named like a key every object has
 * (`constructor`) among them, as itself. A project strip's states read a chip's words through it
 * (state/boards/structure/cross-links.ts).
 */
export function listedWords(words: Record<string, unknown>, list: string, word: string): string {
    const rows = byKey(words, list);
    return vocabWords(isMap(rows) ? byKey(rows, word) : undefined, word);
}

/**
 * The words of a deposit status in the words `words` of the project's hub: its row's label in
 * `deposit_statuses`, the status itself for a word the list lacks. A project with no status has no
 * words here; the Code group names it with the catalog's words for none.
 */
export function codeWords(status: string, words: Record<string, unknown>): string {
    return listedWords(words, DEPOSIT_STATUSES, status);
}

/**
 * The words of a reproduced status in the words `words` of the project's hub: its row's label in
 * `reproduced_statuses`, the status itself for a word the list lacks. A project with no status has
 * no words here; the Reproduced group names it with the catalog's words for none.
 */
export function reproducedWords(status: string, words: Record<string, unknown>): string {
    return listedWords(words, REPRODUCED_STATUSES, status);
}

/** Whether a reproduced status, compared as written, carries `dated` in the words `words`. */
export function isDatedRun(status: string, words: Record<string, unknown>): boolean {
    return hasWord(words, REPRODUCED_STATUSES, 'dated', status);
}

/** The fields whose facts carry their keys, for a hue or a glyph. */
const KEYED: ReadonlySet<FactField> = new Set(['form', 'stage', 'chips', 'domain', 'compute']);

/** One word with the key it is drawn by. */
type Word = { word: string; key: string };

/**
 * The facts of one project: each of the sixteen fields that holds a value, in the strip's order.
 * A word that comes out empty is left out, and a field left with no word is not given.
 */
export function projectFacts(project: FactProject, words: FactWords): ProjectFact[] {
    const listed = (list: string, word: string): Word => ({
        word: listedWords(words.vocab, list, word),
        key: word
    });
    const held = (
        kind: FactRecordKind,
        ids: readonly string[],
        word: (record: Record<string, unknown>, id: string) => Word
    ): Word[] =>
        ids.flatMap((id) => {
            const record = words.record(kind, id);
            return record === undefined ? [] : [word(record, id)];
        });
    const byId = (id: string): Word => ({ word: keyOf(id), key: id });
    const person = (record: Record<string, unknown>, id: string): Word => ({
        word: personWords(str(record.name) ?? '', keyOf(id)),
        key: id
    });
    const titled = (record: Record<string, unknown>, id: string): Word => ({
        word: titleWords(str(record.title), keyOf(id)),
        key: id
    });
    const year = project.yearWritten === undefined ? '' : String(project.yearWritten);
    const status = project.codeAvailability?.status ?? '';
    const run = project.reproduced?.status ?? '';
    // A run whose word carries `dated` reads as its date, and as its word's label with none.
    const date = isDatedRun(run, words.vocab) ? (project.reproduced?.date ?? '') : '';
    const fields: Record<FactField, Word[]> = {
        form: project.form === undefined ? [] : [listed('forms', project.form)],
        stage: project.stage === undefined ? [] : [listed('stages', project.stage)],
        chips: project.chips.map((chip) => listed('chips', chip)),
        domain: held('domains', project.domainIds.slice(0, 1), titled),
        pillars: held('pillars', project.pillarIds, titled),
        datasets: held('datasets', project.datasetIds, (_, id) => byId(id)),
        lead: held('people', project.lead, person),
        supervisors: held('people', project.supervisors, person),
        collaborators: held('people', project.collaborators, person),
        year: [{ word: year, key: year }],
        venue: held(
            'venues',
            project.venueId === undefined ? [] : [project.venueId],
            (record, id) => ({
                word: venueWords(str(record.short), str(record.name) ?? ''),
                key: id
            })
        ),
        funding: held('funding', project.fundingIds, (_, id) => byId(id)),
        compute: held('resources', project.resourceIds, (record) => ({
            word: str(record.name) ?? '',
            key: str(record.kind) ?? ''
        })),
        code: status === '' ? [] : [{ word: codeWords(status, words.vocab), key: status }],
        reproduced:
            run === ''
                ? []
                : [{ word: date === '' ? reproducedWords(run, words.vocab) : date, key: '' }],
        tier: project.tier === undefined ? [] : [listed('tiers', project.tier)]
    };
    return FACT_FIELDS.flatMap((field) => {
        const kept = fields[field].filter((one) => one.word !== '');
        if (kept.length === 0) return [];
        const fact: ProjectFact = { field, words: kept.map((one) => one.word) };
        if (KEYED.has(field)) fact.keys = kept.map((one) => one.key);
        return [fact];
    });
}

/** Whether a name is one of the sixteen fields, as written. */
export function isFactField(name: string): name is FactField {
    return (FACT_FIELDS as readonly string[]).includes(name);
}
