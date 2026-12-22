// Layer 1, data tests. The schema a collection is read with, under G168: the fields Oculus ships
// for the registry word its collections entry carries, then the fields its hub file's `schema:`
// adds; a collection Oculus ships nothing for keeps its file's `schema:` alone; the project form is
// the shipped projects schema with the rows of the projects file. The projects file is read by the
// same reader as every collection file: the same added row and the same unusable id give
// projects.yml and funding.yml the same schema and the same finding, and a key holding a colon is
// read in both with no finding. The `folder:` of a collection's schema, Oculus's for the events or
// a hub's own collection's, gives the finding of an entry it asks a folder of and has none, and a
// hub file of a shipped collection does not override Oculus's. Every file lies in a temporary
// directory, and nothing outside it is read or written.

import { describe, expect } from 'vitest';
import type { CollectionEntry } from '../../../src/lib/data/model/index.ts';
import { folderFindings, readCollections } from '../../../src/lib/data/sources/collections.ts';
import { engineDir, loadConfig, textCatalog } from '../../../src/lib/data/sources/config.ts';
import { findingText } from '../../../src/lib/data/helpers/findings/finding-text.ts';
import { projectForm, shippedSchema } from '../../../src/lib/data/shapes/vocab-keys.ts';
import { it, plantScratch } from '../../fixtures/scratch.ts';

/** Oculus's own merged configuration. */
const OWN = loadConfig(engineDir()).config;

/** The catalog the findings are worded from. */
const CATALOG = textCatalog(OWN);

/** The rows Oculus ships for a registry word. */
const shipped = (word: string | undefined): readonly unknown[] | undefined =>
    shippedSchema(OWN, word)?.schema;

/** The field names of a list of schema rows, in order. */
function namesOf(rows: unknown): string[] {
    return (rows as { field: string }[]).map((one) => one.field);
}

/** The shipped funding fields, by name. */
const FUNDING = namesOf(shipped('funding'));

/** One collection read from the file `text`, listed by `entry`, with the findings of the read. */
function readOne(
    entry: CollectionEntry,
    text: string
): {
    schema: unknown;
    entries: Record<string, unknown>[];
    findings: { key: string; message: string }[];
} {
    const hub = plantScratch('oculus-collection-schema-', { [entry.file]: text });
    const read = readCollections(
        hub,
        [entry],
        CATALOG,
        () => false,
        (word) => shippedSchema(OWN, word)
    );
    const held = read.collections[entry.key];
    return {
        schema: held.meta.schema,
        entries: held.entries.map(({ provenance: _at, ...fields }) => fields),
        findings: read.findings.map((one) => ({ key: one.key, message: one.message }))
    };
}

/** The funding collection of a hub, at Oculus's path. */
const FUNDING_ENTRY: CollectionEntry = {
    key: 'funding',
    file: '.oculus/data/academic/funding.yml',
    registry: 'funding'
};

/** The finding of a hub row that names a shipped field. */
const clash = (field: string): string =>
    findingText(CATALOG, 'findings.collections.shipped_field', FUNDING_ENTRY.file, field);

type Row = { name: string; check: () => void };

const ROWS: Row[] = [
    {
        name: 'a funding file adding the field grant: the shipped fields, then grant',
        check: () => {
            const read = readOne(
                FUNDING_ENTRY,
                'schema:\n  - { field: grant, type: text, section: Core }\nentries: []\n'
            );
            expect(namesOf(read.schema)).toEqual([...FUNDING, 'grant']);
            expect(read.findings).toEqual([]);
        }
    },
    {
        name: 'a file keyed grants with registry funding: the funding schema',
        check: () => {
            const read = readOne(
                { key: 'grants', file: 'lists/grants.yml', registry: 'funding' },
                'entries: []\n'
            );
            expect(namesOf(read.schema)).toEqual(FUNDING);
        }
    },
    {
        name: "a hub's own collection Oculus ships nothing for: its file's schema alone",
        check: () => {
            const own =
                'schema:\n  - { field: key, type: text, primary_key: true }\n  - { field: note, type: textarea }\nentries: []\n';
            const read = readOne({ key: 'notebook', file: 'lists/notebook.yml' }, own);
            expect(read.schema).toEqual([
                { field: 'key', type: 'text', primary_key: true },
                { field: 'note', type: 'textarea' }
            ]);
            expect(read.findings).toEqual([]);
        }
    },
    {
        name: 'a hub row setting the choice list of the shipped select status: those choices',
        check: () => {
            const read = readOne(
                FUNDING_ENTRY,
                'schema:\n  - { field: status, options: [a, b] }\nentries: []\n'
            );
            const status = (read.schema as { field: string; options?: unknown }[]).find(
                (one) => one.field === 'status'
            );
            expect(status).toMatchObject({ field: 'status', type: 'select', options: ['a', 'b'] });
            expect(read.findings).toEqual([]);
        }
    },
    {
        name: 'the same row with type text: a finding naming the file and the field, and the shipped status stands',
        check: () => {
            const read = readOne(
                FUNDING_ENTRY,
                'schema:\n  - { field: status, type: text, options: [a, b] }\nentries: []\n'
            );
            const rows = read.schema as Record<string, unknown>[];
            expect(rows.find((one) => one.field === 'status')).toEqual(
                (shipped('funding') as Record<string, unknown>[]).find(
                    (one) => one.field === 'status'
                )
            );
            expect(namesOf(read.schema)).toEqual(FUNDING);
            expect(read.findings).toEqual([{ key: 'schema[0]', message: clash('status') }]);
        }
    },
    {
        name: 'a hub row restating a shipped field that is no select: a finding, and the shipped field stands',
        check: () => {
            const read = readOne(
                FUNDING_ENTRY,
                'schema:\n  - { field: grant, type: text }\n  - { field: title, type: textarea }\nentries: []\n'
            );
            expect(namesOf(read.schema)).toEqual([...FUNDING, 'grant']);
            expect(read.findings).toEqual([{ key: 'schema[1]', message: clash('title') }]);
        }
    },
    {
        name: 'the project form: the shipped projects schema with the rows of projects.yml',
        check: () => {
            const form = projectForm(OWN, [{ field: 'grant_id', type: 'text', section: 'Core' }]);
            const own = namesOf(shipped('projects'));
            expect(Object.keys(form?.fields ?? {}).sort()).toEqual([...own, 'grant_id'].sort());
        }
    }
];

describe("a collection schema is the shipped fields and the hub file's added fields (G168)", () => {
    it.each(ROWS)('reads $name', (row) => {
        row.check();
    });
});

/** The projects collection of a hub, at Oculus's path. */
const PROJECTS_ENTRY: CollectionEntry = {
    key: 'projects',
    file: '.oculus/data/projects/projects.yml',
    registry: 'projects'
};

/** The shipped projects fields, by name. */
const PROJECTS = namesOf(shipped('projects'));

describe('the projects file is read as every collection file is', () => {
    it.each([
        { name: 'projects.yml', entry: PROJECTS_ENTRY, own: PROJECTS },
        { name: 'funding.yml', entry: FUNDING_ENTRY, own: FUNDING }
    ])('takes the added row grant into the schema of $name, with no finding', (row) => {
        const read = readOne(
            row.entry,
            'schema:\n  - { field: grant, type: text, section: Misc }\nentries: []\n'
        );
        expect(namesOf(read.schema)).toEqual([...row.own, 'grant']);
        expect(read.findings).toEqual([]);
    });

    it.each([
        { name: 'projects.yml', entry: PROJECTS_ENTRY, row: '{ id: [a], title: A }' },
        { name: 'funding.yml', entry: FUNDING_ENTRY, row: '{ key: [a], title: A }' }
    ])('gives the id [a] of $name the one finding of an unusable id', (row) => {
        const read = readOne(row.entry, `entries:\n  - ${row.row}\n`);
        const place = `${row.entry.file} entries[0]`;
        expect(read.findings).toEqual([
            {
                key: 'entries[0]',
                message: findingText(CATALOG, 'findings.manifests.row_id_unusable', place, '["a"]')
            }
        ]);
        expect(read.entries).toEqual([]);
    });

    it.each([
        {
            name: 'projects.yml',
            entry: PROJECTS_ENTRY,
            row: '{ id: "team:x", title: A }',
            key: 'id'
        },
        {
            name: 'funding.yml',
            entry: FUNDING_ENTRY,
            row: '{ key: "team:x", title: A }',
            key: 'key'
        }
    ])('reads the row team:x of $name, a key holding a colon, with no finding', (row) => {
        const read = readOne(row.entry, `entries:\n  - ${row.row}\n`);
        expect(read.findings).toEqual([]);
        expect(read.entries.map((one) => one[row.key])).toEqual(['team:x']);
    });
});

/** The events collection of a hub, at Oculus's path. */
const EVENTS_ENTRY: CollectionEntry = {
    key: 'events',
    file: '.oculus/data/academic/events.yml',
    registry: 'events'
};

/** A hub's own collection Oculus ships nothing for. */
const NOTEBOOK_ENTRY: CollectionEntry = { key: 'notebook', file: 'lists/notebook.yml' };

/** The schema of the notebook file: its key and a kind. */
const NOTEBOOK_SCHEMA =
    'schema:\n  - { field: key, type: text, primary_key: true }\n  - { field: kind, type: text }\n';

/** The findings `folderFindings` gives a collection read from `text`, by key and words. */
function folderSaid(entry: CollectionEntry, text: string): { key: string; message: string }[] {
    const hub = plantScratch('oculus-collection-folder-', { [entry.file]: text });
    const read = readCollections(
        hub,
        [entry],
        CATALOG,
        () => false,
        (word) => shippedSchema(OWN, word)
    );
    return folderFindings(read.collections, CATALOG).map((one) => ({
        key: one.key,
        message: one.message
    }));
}

/** The finding of an entry with no folder of its own that its collection's `folder:` asks. */
const noFolder = (id: string): string =>
    findingText(CATALOG, 'findings.collections.entry_no_folder', id);

describe("an entry that its collection's folder: asks a folder of", () => {
    it('gives the finding to a talk to present that is still to come, by the shipped events schema, and none to a talk given or one attended', () => {
        const said = folderSaid(
            EVENTS_ENTRY,
            [
                'entries:',
                '  - { key: talk, title: Talk, role: present, status: upcoming }',
                '  - { key: went, title: Went, role: present, status: completed }',
                '  - { key: seen, title: Seen, role: attend, status: planned }',
                ''
            ].join('\n')
        );
        expect(said).toEqual([{ key: 'entries[0]', message: noFolder('talk') }]);
    });

    it("gives the finding by a hub's own collection's folder: to a matching entry and to no other", () => {
        const said = folderSaid(
            NOTEBOOK_ENTRY,
            `${NOTEBOOK_SCHEMA}folder: { when: { kind: draft } }\nentries:\n  - { key: a, kind: final }\n  - { key: b, kind: draft }\n`
        );
        expect(said).toEqual([{ key: 'entries[1]', message: noFolder('b') }]);
    });

    it("files the finding at the row under the file's own list name, datasets for the datasets registry", () => {
        const said = folderSaid(
            { key: 'data', file: '.oculus/data/research/data.yml', registry: 'datasets' },
            'folder: { when: { modality: eeg } }\ndatasets:\n  - { key: a, name: A, modality: ecg }\n  - { key: b, name: B, modality: eeg }\n'
        );
        expect(said).toEqual([{ key: 'datasets[1]', message: noFolder('b') }]);
    });

    it('gives no finding to a collection with no folder:', () => {
        const said = folderSaid(
            NOTEBOOK_ENTRY,
            `${NOTEBOOK_SCHEMA}entries:\n  - { key: a, kind: draft }\n`
        );
        expect(said).toEqual([]);
    });

    it("keeps Oculus's folder: of the events against a hub file setting its own, with a finding naming the file", () => {
        const text = [
            'folder: { when: { role: attend } }',
            'entries:',
            '  - { key: talk, title: Talk, role: present, status: planned }',
            '  - { key: seen, title: Seen, role: attend, status: planned }',
            ''
        ].join('\n');
        expect(readOne(EVENTS_ENTRY, text).findings).toEqual([
            {
                key: 'folder',
                message: findingText(
                    CATALOG,
                    'findings.collections.shipped_folder',
                    EVENTS_ENTRY.file
                )
            }
        ]);
        expect(folderSaid(EVENTS_ENTRY, text)).toEqual([
            { key: 'entries[0]', message: noFolder('talk') }
        ]);
    });
});
