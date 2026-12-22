// Layer 3, view-helper tests of New project and of a Lit Watch paper's Idea, which are the Add of
// a collection (`collectionAsk` of views/shared/forms/entry/entry-add.ts) over the projects
// collection of each hub (`projectHolders` of state/shared/page/hub-lists.ts): the box asks the
// fields of the projects schema Oculus ships, read by the reader of every collection's schema, less
// those the Add gives (the stage the hub's words mark `new_idea`, read from the schema's
// `foreign_key`, the tier a board writes and the user in the field of the board's roles), then the
// hub when more than one could take the project, then "Give it a folder" and the Folder; answered
// with another hub it hands back the Add of that hub, its typed lines carried; the write names the
// key the hub lists its projects under, `work` for a hub whose projects entry is keyed so, and its
// answer opens the Project view. The client is a stub whose writes record the call; the words are
// Oculus's own.

import { describe, expect, it } from 'vitest';
import { engineDir, loadConfig, textCatalog } from '../../../../src/lib/data/sources/config.ts';
import type { HubVocabs, ListedCollection } from '../../../../src/lib/data/model/index.ts';
import type { ClientState } from '../../../../src/lib/state/client/context.ts';
import { projectSchema } from '../../../../src/lib/state/forms/schema.ts';
import {
    entryFolderRows,
    type EntryFolderRow
} from '../../../../src/lib/state/system/config/other-rows/entry-folder-rows.ts';
import {
    collectionsIn,
    projectHolders,
    projectsKeyOf
} from '../../../../src/lib/state/shared/page/hub-lists.ts';
import { setVocab } from '../../../../src/lib/state/shared/words/tones.ts';
import { setCatalog, t } from '../../../../src/lib/state/shared/words/text.ts';
import { collectionAsk, type Ask } from '../../../../src/lib/views/shared/forms/entry/entry-add.ts';

/** Oculus's own merged configuration, whose words every hub of the stub holds. */
const OWN = loadConfig(engineDir()).config;
setCatalog(textCatalog(OWN));

/** The primary hub's key, and a second hub. */
const PRIMARY = 'main';
const LAB = 'lab';

/** The collections each hub lists: the primary's projects keyed `work`, the lab's `projects`. */
const LISTED: Record<string, ListedCollection[]> = {
    [PRIMARY]: [
        { key: 'work', file: '.oculus/data/projects/work.yml', registry: 'projects' },
        { key: 'tasks', file: '.oculus/data/academic/tasks.yml', registry: 'tasks' }
    ],
    [LAB]: [{ key: 'projects', file: '.oculus/data/projects/projects.yml', registry: 'projects' }]
};

/** The hub vocabularies of the stub: each hub's list, Oculus's words and no folder setting. */
const VOCABS = {
    primary: PRIMARY,
    order: [PRIMARY, LAB],
    own: OWN,
    ownCollections: [],
    lists: Object.fromEntries(
        Object.entries(LISTED).map(([hub, collections]) => [
            hub,
            {
                collections,
                words: OWN,
                domains: {},
                feeds: [],
                new_entry_folders: { collections: {}, projects: {} }
            }
        ])
    )
} as unknown as HubVocabs;

setVocab(VOCABS);

/** One write the stub was asked to make. */
type Sent = { what: string; fields: unknown; root: string | undefined };

/** The board's roles the stub was asked the person of, and the hub. */
type Asked = { roles: readonly string[] | null; hub: string | undefined };

/**
 * A client of the two hubs whose user is `axel`, named in the field `lead` for any roles asked,
 * whose field choices are none, whose writes record what they were asked and answer the project
 * written in the hub asked, and whose layout records the views it opens.
 */
function clientOf(sent: Sent[], asked: Asked[], opened: unknown[]): ClientState {
    const client = {
        fs: {
            primary: () => PRIMARY,
            roots: () => [PRIMARY, LAB].map((key) => ({ key, hub: true })),
            hubs: () => [PRIMARY, LAB].map((key) => ({ key, root: key, path: '' }))
        },
        entities: { config: () => null },
        selectors: {
            hubVocabs: () => VOCABS,
            fieldChoices: () => [],
            selfPeople: () => new Set([`${PRIMARY}:axel`]),
            newProjectPerson: (roles: readonly string[] | null, hub?: string) => {
                asked.push({ roles, hub });
                return { role_field: 'lead', self: 'axel' };
            }
        },
        writes: {
            newEntry: (what: string, fields: unknown, root?: string) => {
                sent.push({ what, fields, root });
                const id = (fields as { id?: string }).id ?? '';
                return Promise.resolve({ ok: true, id: `${root}:${id}`, refused: [] });
            }
        },
        layout: {
            openView: (view: string, state: unknown) => {
                opened.push([view, state]);
                return Promise.resolve();
            }
        }
    };
    return client as unknown as ClientState;
}

/** The projects schema of a hub: Oculus's, the hubs of the stub adding no row. */
const schemaOf = () => projectSchema(OWN);

/** The Add of New project of a board writing the tier `research` and naming `role: [lead]`. */
function boardAsk(client: ClientState, hubs: string[]): Ask {
    return collectionAsk(
        client,
        projectsKeyOf(VOCABS, PRIMARY),
        undefined,
        t('board.new_project_ask'),
        {
            held: projectHolders(VOCABS, hubs, schemaOf),
            message: t('board.new_project_ask'),
            board: { tierOf: () => 'research', roles: ['lead'] }
        }
    );
}

/** The labels of the fields a box asks. */
const labelsOf = (ask: Ask): string[] => ask.fields.map((one) => one.label);

/** The labels of the box "Give it a folder" and the Folder, the last two of every Add. */
const FOLDER = [t('entry_form.give_folder'), t('entry_form.folder')];

describe('New project is the Add of the projects collection', () => {
    it("asks the projects schema's id and people less the lead the board's role gives, then the hub and the folder, and writes the tier, the new_idea stage and the user into the primary's work", async () => {
        const sent: Sent[] = [];
        const asked: Asked[] = [];
        const opened: unknown[] = [];
        const ask = boardAsk(clientOf(sent, asked, opened), [PRIMARY, LAB]);
        expect(ask.message).toBe(t('board.new_project_ask'));
        expect(labelsOf(ask)).toEqual([
            'id',
            'Collaborators',
            'Supervisors',
            t('entry_form.add_hub'),
            ...FOLDER
        ]);
        expect(asked).toEqual([{ roles: ['lead'], hub: PRIMARY }]);
        expect(await ask.submit(['p1', '', '', PRIMARY, '', ''])).toBe('');
        expect(sent).toEqual([
            {
                what: 'work',
                fields: { tier: 'research', stage: 'nascent', lead: ['axel'], id: 'p1' },
                root: PRIMARY
            }
        ]);
        expect(opened).toEqual([['project', { hub: PRIMARY, key: 'p1', label: 'p1' }]]);
    });

    it('hands back the Add of the hub answered, the id carried, and writes into that hub under its own key', async () => {
        const sent: Sent[] = [];
        const ask = boardAsk(clientOf(sent, [], []), [PRIMARY, LAB]);
        const back = await ask.submit(['p2', '', '', LAB, '', '']);
        if (typeof back === 'string') throw new Error(`expected an Add, got "${back}"`);
        expect(sent).toEqual([]);
        expect(back.fields.map((one) => [one.label, one.value])).toEqual([
            ['id', 'p2'],
            ['Collaborators', ''],
            ['Supervisors', ''],
            [t('entry_form.add_hub'), LAB],
            [FOLDER[0], 'true'],
            [FOLDER[1], '']
        ]);
        expect(await back.submit(['p2', '', '', LAB, '', ''])).toBe('');
        expect(sent.map((one) => [one.what, one.root])).toEqual([['projects', LAB]]);
    });

    it('asks no hub when one hub could take the project, and writes there', async () => {
        const sent: Sent[] = [];
        const ask = boardAsk(clientOf(sent, [], []), [LAB]);
        expect(labelsOf(ask)).toEqual(['id', 'Collaborators', 'Supervisors', ...FOLDER]);
        expect(await ask.submit(['p3', '', '', '', ''])).toBe('');
        expect(sent.map((one) => [one.what, one.root])).toEqual([['projects', LAB]]);
    });
});

describe("a Lit Watch paper's Idea is the same Add", () => {
    it("asks the id typed from the paper and the tier, writes the paper's title and words, the stage and the user as lead, and runs the opener's step before the page opens", async () => {
        const sent: Sent[] = [];
        const asked: Asked[] = [];
        const opened: unknown[] = [];
        const ran: string[] = [];
        const client = clientOf(sent, asked, opened);
        const ask = collectionAsk(
            client,
            projectsKeyOf(VOCABS, PRIMARY),
            undefined,
            t('board.new_project_ask'),
            {
                held: projectHolders(VOCABS, [PRIMARY], schemaOf),
                message: t('board.new_project_ask'),
                board: { roles: null },
                typed: { id: 'spark' },
                given: { title: 'A paper', eli5: 'Its words.' },
                oncreated: () => {
                    ran.push(`created, ${opened.length} opened`);
                }
            }
        );
        expect(ask.fields.map((one) => [one.label, one.value])).toEqual([
            ['id', 'spark'],
            ['Tier', ''],
            ['Collaborators', ''],
            ['Supervisors', ''],
            [FOLDER[0], 'true'],
            [FOLDER[1], '']
        ]);
        expect(asked).toEqual([{ roles: null, hub: PRIMARY }]);
        expect(await ask.submit(['spark', 'research', '', '', '', ''])).toBe('');
        expect(sent).toEqual([
            {
                what: 'work',
                fields: {
                    title: 'A paper',
                    eli5: 'Its words.',
                    stage: 'nascent',
                    lead: ['axel'],
                    id: 'spark',
                    tier: 'research'
                },
                root: PRIMARY
            }
        ]);
        expect(ran).toEqual(['created, 0 opened']);
        expect(opened).toEqual([['project', { hub: PRIMARY, key: 'spark', label: 'spark' }]]);
    });
});

describe('a hub whose projects entry is keyed work', () => {
    it('names work in its Settings New entries rows, one per tier', () => {
        const rows: EntryFolderRow[] = entryFolderRows(
            {},
            {
                collections: collectionsIn(VOCABS, PRIMARY).map((one) => ({
                    key: one.key,
                    label: one.key
                })),
                projects: projectsKeyOf(VOCABS, PRIMARY),
                tiers: ['research', 'personal'],
                tierLabel: (projects, tier) => `${projects}, ${tier}`,
                own: { root: PRIMARY, path: '' }
            }
        );
        expect(rows.map((one) => [one.collection, one.tier, one.label])).toEqual([
            ['work', 'research', 'work, research'],
            ['work', 'personal', 'work, personal'],
            ['tasks', undefined, 'tasks']
        ]);
    });
});
