// What a collection entry write does over a hub of its own: one entry written, reordering and
// deleting entries.
//
// The hub here is a synthetic one under the system temporary directory, and every path this file
// writes is asserted to be inside it before it is written; nothing in this file opens the real hub
// for writing.
//
// A case that takes 100 ms or more in a run of its own, starts a process or waits on a timer is
// tagged slow.

import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect } from 'vitest';
import {
    createEntry,
    removeEntry,
    reorderCollection,
    writeEntry
} from '../../../src/lib/server/edit/writes.ts';
import { words } from '../../../src/lib/server/core/words.ts';
import { it } from '../../fixtures/scratch.ts';
import { configFor, plant, record, tasksPath, TASKS, wider, tasksOf } from './writes-fixture.ts';

describe('writing one collection entry', () => {
    // The first write of a run loads the modules of the entry writer; loading them here keeps the
    // time of the first case its own.
    it.beforeAll(() => {
        writeEntry(wider(), configFor(), 'tasks', 'Review the draft', { status: 'done' });
    });

    it('sets a field of the entry the id names', () => {
        const root = wider();
        const out = writeEntry(root, configFor(), 'tasks', 'Review the draft', {
            status: 'done'
        });
        expect(out).toEqual({
            found: true,
            id: 'Review the draft',
            changed: ['status'],
            refused: [],
            records: [record(tasksPath(root), 'Review the draft', 'status', 'todo', 'done')]
        });
        expect(tasksOf(root)).toBe(TASKS.replace('status: todo', 'status: done'));
    });
});

describe('reordering and deleting entries of a collection', () => {
    const TWO = TASKS.replace(
        'entries:\n',
        'entries:\n  - key: "Another task"\n    title: "Another task"\n    status: todo\n\n'
    );

    it('writes the entries in the order the identity values name', () => {
        const root = wider();
        writeFileSync(tasksPath(root), TWO);
        const out = reorderCollection(root, configFor(), 'tasks', [
            'Review the draft',
            'Another task'
        ]);
        expect(out.changed).toEqual(['entries']);
        const after = tasksOf(root);
        expect(after.indexOf('Review the draft')).toBeLessThan(after.indexOf('Another task'));
        expect(after).toContain('      - { do: read it }');
    });

    it('takes one entry out of its file, by the id the reader gave it', () => {
        const root = wider();
        writeFileSync(tasksPath(root), TWO);
        const out = removeEntry(root, configFor(), 'tasks', 'Another task');
        expect(out.changed).toEqual(['entries']);
        expect(tasksOf(root)).toBe(TASKS);
    });
});

/** An events file read with the shipped events schema, which holds `meta`. */
const EVENTS = [
    'title: Events',
    'events:',
    '  - key: e1',
    '    meta:',
    '      - { label: Where, value: Leuven }',
    ''
].join('\n');

/** The settings of the suite with one more collection, `key` at `file`, that carries no registry
 * word, so the schema its file writes is its whole schema; `primary` is its entry's primary_key. */
function unshipped(key: string, file: string, primary?: string): ReturnType<typeof configFor> {
    const config = configFor();
    const entry = { key, file, ...(primary === undefined ? {} : { primary_key: primary }) };
    return { ...config, collections: [...config.collections, entry] };
}

/** The file of the collection `sets`, which Oculus ships no schema for. */
const SETS_FILE = '.oculus/data/research/sets.yml';

/** A file of the collection `sets` whose `retrieval` is a map with a select inside it. */
const DATA = [
    'title: Sets',
    'schema:',
    '  - { field: key, type: text, primary_key: true }',
    '  - field: retrieval',
    '    type: records',
    '    fields:',
    '      - { field: method, type: select, options: [direct, physionet] }',
    '      - { field: notes, type: textarea }',
    '      - { field: priority_first, type: tags }',
    'datasets:',
    '  - key: mimic',
    '    retrieval:',
    '      method: physionet',
    '      manifest: "SHA256SUMS.txt"      # 33 files',
    '      priority_first:                 # fetch first',
    '        - hosp/patients.csv.gz',
    '        - hosp/omr.csv.gz',
    '      notes: >',
    '        Requires a completed DUA.',
    '        Resumable.',
    '  - key: second',
    '    retrieval:',
    '      method: physionet',
    ''
].join('\n');

/**
 * A venues file read with the shipped venues schema, whose primary key `id` is not the first field
 * an entry writes.
 */
const VENUES = [
    'title: Venues',
    'venues:',
    '  - name: Existing Venue',
    '    id: existing',
    ''
].join('\n');

/** A file of the collection `sets` whose entries `body` gives, each line after the list's key. */
const setsWith = (body: string[]): string =>
    [
        'title: Sets',
        'schema:',
        '  - { field: key, type: text, primary_key: true }',
        '  - { field: title, type: text }',
        '  - { field: note, type: text }',
        '  - { field: extra, type: text }',
        '  - { field: meta, type: metalist }',
        '  - { field: source, type: records, fields: [{ field: visibility, type: text }] }',
        'datasets:',
        ...body,
        ''
    ].join('\n');

/** An entry between braces over several lines, a comment beside each field. */
const LINED = setsWith([
    '  - {',
    '      key: a, # the key',
    '      title: T, # the title',
    '      # about the note',
    '      note: n # the note',
    '    }'
]);

/** An entry between braces with a map and a list of rows inside, both over several lines. */
const NESTED = setsWith([
    '  - { key: a, source: { url: "https://x.org/a", # the remote',
    '        visibility: private, order: "a, b" }, meta: [',
    '      { label: Where, value: Leuven }, # why there',
    '      { label: Who, value: me } # why me',
    '    ] } # the entry'
]);

/** Fields written into an entry between braces: the file, the fields, and the text then held. */
const BRACED_ROWS = [
    {
        name: 'one value of a map',
        holds: NESTED,
        fields: { source: { url: 'https://x.org/a', visibility: 'public', order: 'a, b' } },
        left: NESTED.replace('private', 'public')
    },
    {
        name: 'one value of a list of rows',
        holds: NESTED,
        fields: {
            meta: [
                { label: 'Where', value: 'Ghent' },
                { label: 'Who', value: 'me' }
            ]
        },
        left: NESTED.replace('Leuven', 'Ghent')
    },
    {
        name: 'a row taken out of a list of rows',
        holds: NESTED,
        fields: { meta: [{ label: 'Where', value: 'Leuven' }] },
        left: NESTED.replace('      { label: Who, value: me } # why me\n', '').replace(
            'Leuven },',
            'Leuven }'
        )
    },
    {
        name: 'a field on lines of its own taken out',
        holds: LINED,
        fields: { title: null },
        left: LINED.replace('      title: T, # the title\n', '')
    },
    {
        name: 'the last field taken out',
        holds: LINED,
        fields: { note: null },
        left: LINED.replace('      note: n # the note\n', '').replace('title: T,', 'title: T')
    },
    {
        name: 'a field added over several lines',
        holds: LINED,
        fields: { extra: 'x' },
        left: LINED.replace('note: n # the note\n', 'note: n, # the note\n      extra: x\n')
    },
    {
        name: 'rows added on one line',
        holds: setsWith(['  - { key: a, title: T } # the entry']),
        fields: { meta: [{ label: 'Where', value: 'Leuven' }] },
        left: setsWith([
            '  - { key: a, title: T, meta: [{ label: Where, value: "Leuven" }] } # the entry'
        ])
    }
];

describe('writing the fields an entry editor posts', () => {
    it('refuses a number in a list of texts', () => {
        const root = wider();
        const file = plant(root, SETS_FILE, LINED);
        const out = writeEntry(root, unshipped('sets', SETS_FILE), 'sets', 'a', { extra: [2025] });
        expect(out.changed).toEqual([]);
        expect(out.refused.map((one) => one.field)).toEqual(['extra']);
        expect(readFileSync(file, 'utf8')).toBe(LINED);
    });

    it.each(BRACED_ROWS)(
        'changes what differs of an entry between braces and nothing else',
        (row) => {
            const root = wider();
            const file = plant(root, SETS_FILE, row.holds);
            const out = writeEntry(root, unshipped('sets', SETS_FILE), 'sets', 'a', row.fields);
            expect(out.changed, row.name).toEqual(Object.keys(row.fields));
            expect(out.refused, row.name).toEqual([]);
            expect(readFileSync(file, 'utf8'), row.name).toBe(row.left);
        }
    );

    it('adds one row of a metalist and writes that field alone', () => {
        const root = wider();
        const file = plant(root, '.oculus/data/academic/events.yml', EVENTS);
        const out = writeEntry(root, configFor(), 'events', 'e1', {
            meta: [
                { label: 'Where', value: 'Leuven' },
                { label: 'Who', value: 'me' }
            ]
        });
        expect(out.changed).toEqual(['meta']);
        expect(readFileSync(file, 'utf8')).toBe(
            EVENTS.replace(
                '      - { label: Where, value: Leuven }\n',
                '      - { label: Where, value: Leuven }\n      - { label: Who, value: me }\n'
            )
        );
    });

    it('changes one sub-field of a nested map and keeps the folded text, the comments and the rest', () => {
        const root = wider();
        const file = plant(root, SETS_FILE, DATA);
        const out = writeEntry(root, unshipped('sets', SETS_FILE), 'sets', 'mimic', {
            retrieval: {
                method: 'direct',
                manifest: 'SHA256SUMS.txt',
                priority_first: ['hosp/patients.csv.gz', 'hosp/omr.csv.gz'],
                notes: 'Requires a completed DUA. Resumable.\n'
            }
        });
        expect(out.changed).toEqual(['retrieval']);
        expect(readFileSync(file, 'utf8')).toBe(
            DATA.replace('method: physionet\n      manifest', 'method: direct\n      manifest')
        );
    });

    it('keeps the lines of a sub-field untouched while another is replaced', () => {
        const root = wider();
        const file = plant(root, SETS_FILE, DATA);
        writeEntry(root, unshipped('sets', SETS_FILE), 'sets', 'mimic', {
            retrieval: {
                method: 'physionet',
                manifest: 'SHA256SUMS.txt',
                priority_first: ['hosp/patients.csv.gz', 'hosp/omr.csv.gz'],
                notes: 'New notes.\n'
            }
        });
        const after = readFileSync(file, 'utf8');
        expect(after).toContain('manifest: "SHA256SUMS.txt"      # 33 files');
        expect(after).toContain('priority_first:                 # fetch first');
        expect(after).toContain('        - hosp/omr.csv.gz\n');
        expect(after).not.toContain('Requires a completed DUA');
        expect(after).toContain('New notes.');
    });

    it('addresses a venue by its id and writes the short name alone', () => {
        const root = wider();
        const file = plant(root, '.oculus/data/research/venues.yml', VENUES);
        const out = writeEntry(root, configFor(), 'venues', 'existing', { short: 'EV' });
        expect(out.changed).toEqual(['short']);
        expect(readFileSync(file, 'utf8')).toBe(`${VENUES}    short: EV\n`);
    });

    it('renames a venue through its name and leaves its id', () => {
        const root = wider();
        const file = plant(root, '.oculus/data/research/venues.yml', VENUES);
        const out = writeEntry(root, configFor(), 'venues', 'existing', { name: 'Renamed Venue' });
        expect(out.changed).toEqual(['name']);
        expect(out.id).toBe('existing');
        expect(out.records).toEqual([
            expect.objectContaining({ key: 'existing', field: 'name', undo: 'field' })
        ]);
        expect(out.records?.[0]).not.toHaveProperty('was');
        expect(readFileSync(file, 'utf8')).toBe(VENUES.replace('Existing Venue', 'Renamed Venue'));
    });

    it('refuses a select value that is none of its options and leaves the file', () => {
        const root = wider();
        plant(root, SETS_FILE, DATA);
        const before = readFileSync(join(root, SETS_FILE), 'utf8');
        const out = writeEntry(root, unshipped('sets', SETS_FILE), 'sets', 'mimic', {
            retrieval: { method: 'carrier pigeon' }
        });
        expect(out.changed).toEqual([]);
        expect(out.refused).toEqual([
            {
                field: 'retrieval',
                reason: words(
                    unshipped('sets', SETS_FILE).text,
                    'server.entries.type_options',
                    'method',
                    'direct, physionet'
                )
            }
        ]);
        expect(readFileSync(join(root, SETS_FILE), 'utf8')).toBe(before);
    });
});

describe('a file with two entries of one identity', () => {
    const TWICE = ['title: Tasks', 'entries:', '  - key: a', '  - key: a', ''].join('\n');
    const sentence = words(configFor().text, 'server.entries.shared_identity', 'key', 'a');

    it('refuses a write, an add and a delete with the shared-identity sentence and leaves the file', () => {
        const root = wider();
        const file = plant(root, '.oculus/data/academic/tasks.yml', TWICE);
        const outs = [
            writeEntry(root, configFor(), 'tasks', 'a', { key: 'a' }),
            createEntry(root, configFor(), 'tasks', { key: 'b' }),
            removeEntry(root, configFor(), 'tasks', 'a')
        ];
        expect(outs.map((one) => one.refused)).toEqual([
            [{ field: 'key', reason: sentence }],
            [{ field: 'key', reason: sentence }],
            [{ field: 'key', reason: sentence }]
        ]);
        expect(readFileSync(file, 'utf8')).toBe(TWICE);
    });
});

describe('the primary key a write addresses an entry by (G8)', () => {
    it('edits a venue by its id when the hub keys the venues collection journals', () => {
        const root = wider();
        const file = plant(root, '.oculus/data/research/venues.yml', VENUES);
        const config = configFor();
        const collections = config.collections.map((one) =>
            one.key === 'venues' ? { ...one, key: 'journals' } : one
        );
        const out = writeEntry(root, { ...config, collections }, 'journals', 'existing', {
            short: 'EV'
        });
        expect(out.changed).toEqual(['short']);
        expect(readFileSync(file, 'utf8')).toBe(`${VENUES}    short: EV\n`);
    });

    it('adds, renames and removes a bookmark by its label, the primary key of its scaffold', () => {
        const root = wider();
        const own = join(root, 'bookmarks.yml');
        const config = configFor();
        const fields = { label: 'Notes', root: 'hub', path: 'notes' };
        const added = createEntry(root, config, 'bookmarks', fields, own);
        const renamed = writeEntry(root, config, 'bookmarks', 'Notes', { label: 'Mine' }, own);
        const after = readFileSync(own, 'utf8');
        const removed = removeEntry(root, config, 'bookmarks', 'Mine', own);
        expect([added, renamed, removed].map((one) => one.refused)).toEqual([[], [], []]);
        expect(renamed.changed).toEqual(['label']);
        expect(after).toContain('  - label: Mine\n    root: hub\n    path: notes\n');
        expect(readFileSync(own, 'utf8')).not.toContain('label: Mine');
    });

    it('removes a venue by its id, the primary key that is not its first field', () => {
        const root = wider();
        const second = '  - name: Second Venue\n    id: second\n';
        const file = plant(root, '.oculus/data/research/venues.yml', `${VENUES}${second}`);
        const out = removeEntry(root, configFor(), 'venues', 'existing');
        expect(out.changed).toEqual(['venues']);
        const first = '  - name: Existing Venue\n    id: existing\n';
        expect(readFileSync(file, 'utf8')).toBe(VENUES.replace(first, second));
    });

    it('refuses a cleared primary key and writes the other fields of the edit', () => {
        const root = wider();
        const file = plant(root, '.oculus/data/research/venues.yml', VENUES);
        const out = writeEntry(root, configFor(), 'venues', 'existing', { id: ' ', short: 'EV' });
        expect(out.changed).toEqual(['short']);
        expect(out.refused).toEqual([
            { field: 'id', reason: words(configFor().text, 'server.entries.key_empty', 'id') }
        ]);
        expect(readFileSync(file, 'utf8')).toBe(`${VENUES}    short: EV\n`);
    });

    /** A people file read with the shipped people schema: keyed by `key`, shown by its name. */
    const PEOPLE = [
        'title: People',
        'people:',
        '  - name: Alan Turing',
        '    key: alan',
        '  - name: Ada Lovelace',
        '    key: ada',
        '    role: lead',
        ''
    ].join('\n');

    /**
     * A file of the collection `contacts`, which Oculus ships no schema for, so its own `schema:`
     * decides its primary key: the cases below take that key away each in its own way.
     */
    const CONTACTS_FILE = '.oculus/data/people/contacts.yml';
    const CONTACTS = [
        'title: Contacts',
        'schema:',
        '  - { field: name, type: text, display: 1 }',
        '  - { field: key, type: text, primary_key: true }',
        '  - { field: role, type: text }',
        'contacts:',
        '  - name: Alan Turing',
        '    key: alan',
        '  - name: Ada Lovelace',
        '    key: ada',
        '    role: lead',
        ''
    ].join('\n');

    it('edits and removes a person by key, whose display is the name', () => {
        const root = wider();
        const file = plant(root, '.oculus/data/people/people.yml', PEOPLE);
        const edited = writeEntry(root, configFor(), 'people', 'ada', { role: 'adviser' });
        expect(edited).toMatchObject({ found: true, id: 'ada', changed: ['role'] });
        const removed = removeEntry(root, configFor(), 'people', 'alan');
        expect(removed.changed).toEqual(['people']);
        expect(readFileSync(file, 'utf8')).toBe(
            PEOPLE.replace('role: lead', 'role: adviser').replace(
                '  - name: Alan Turing\n    key: alan\n',
                ''
            )
        );
    });

    /** The settings with the collection `contacts`, naming no primary key in its entry. */
    function contacts(): ReturnType<typeof configFor> {
        return unshipped('contacts', CONTACTS_FILE);
    }

    /** The settings with the collection `contacts`, its entry naming `key` as its primary key. */
    function namingKey(): ReturnType<typeof configFor> {
        return unshipped('contacts', CONTACTS_FILE, 'key');
    }

    it('refuses an edit, a reorder, an Add and a remove of a file with no primary key', () => {
        const root = wider();
        const body = CONTACTS.replace(', primary_key: true', '');
        const file = plant(root, CONTACTS_FILE, body);
        const config = contacts();
        const sentence = words(config.text, 'server.entries.no_primary_key_none', CONTACTS_FILE);
        const outs = [
            writeEntry(root, config, 'contacts', 'ada', { role: 'adviser' }),
            reorderCollection(root, config, 'contacts', ['alan', 'ada']),
            createEntry(root, config, 'contacts', { key: 'grace', name: 'Grace Hopper' }),
            removeEntry(root, config, 'contacts', 'alan')
        ];
        expect(outs.map((one) => one.refused)).toEqual(
            outs.map(() => [{ field: 'schema', reason: sentence }])
        );
        expect(readFileSync(file, 'utf8')).toBe(body);
    });

    type Catalog = Record<string, string>;
    it.each<[string, string, () => ReturnType<typeof configFor>, (text: Catalog) => string]>([
        [
            'two flagged fields',
            CONTACTS.replace(
                '{ field: name, type: text, display: 1 }',
                '{ field: name, type: text, display: 1, primary_key: true }'
            ),
            contacts,
            (text) => words(text, 'server.entries.no_primary_key_two', CONTACTS_FILE, 'name, key')
        ],
        [
            'a flag on a tags field',
            CONTACTS.replace(', primary_key: true', '').replace(
                '{ field: role, type: text }',
                '{ field: role, type: tags, primary_key: true }'
            ),
            contacts,
            (text) =>
                words(text, 'server.entries.no_primary_key_unkeyed', CONTACTS_FILE, 'role', 'tags')
        ],
        [
            'a primary_key that is not true',
            CONTACTS.replace('primary_key: true', 'primary_key: "yes"'),
            contacts,
            (text) => words(text, 'server.entries.no_primary_key_none', CONTACTS_FILE)
        ],
        [
            "an entry's primary_key beside the schema's flag",
            CONTACTS,
            namingKey,
            (text) =>
                words(text, 'server.entries.no_primary_key_beside', CONTACTS_FILE, 'key', 'key')
        ],
        [
            'a schema that does not read, though it flags key',
            CONTACTS.replace('{ field: role, type: text }', '{ field: role, typ: text }'),
            contacts,
            (text) => words(text, 'server.entries.no_primary_key_unread', CONTACTS_FILE)
        ],
        [
            'no flag in its schema and a primary_key named by its entry',
            CONTACTS.replace(', primary_key: true', ''),
            namingKey,
            (text) => words(text, 'server.entries.no_primary_key_named', CONTACTS_FILE, 'key')
        ],
        [
            'no schema and no primary_key named by its entry',
            CONTACTS.replace(/schema:\n(?: {2}- .*\n)+/, ''),
            contacts,
            (text) => words(text, 'server.entries.no_primary_key_missing', CONTACTS_FILE)
        ]
    ])(
        'refuses every write to a file with %s, naming the cause (G8)',
        (_name, body, settings, reason) => {
            const root = wider();
            const file = plant(root, CONTACTS_FILE, body);
            const config = settings();
            const out = writeEntry(root, config, 'contacts', 'ada', { role: 'adviser' });
            expect(out.refused).toEqual([{ field: 'schema', reason: reason(config.text) }]);
            expect(readFileSync(file, 'utf8')).toBe(body);
        }
    );
});
