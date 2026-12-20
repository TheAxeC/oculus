// Layer 2, route tests. The writes that give a record a folder of its own and take it back
// (server/edit/records/records.ts and record-undo.ts): Add with the box "Give it a folder"
// ticked or clear, Make Folder for Entry, Attach Folder to Entry... and Detach Folder, each with
// the sentence it refuses with, and the undo of each, which puts both files back; and the delete
// of a hub's record (records/hub-delete.ts), which takes the workspace's `primary:` line with it
// when the line names the hub, and whose undo puts both back.
//
// The hub, its funding file and the change log are the fixture of tests/routes/edit/write-fixture
// .ts, all under the system temporary directory, so no case reaches ~/.oculus or the checkout. The
// case of oculus's own folder sets HOME to the hub's folder for its one write, so `~/.oculus` is
// the hub's own `.oculus` there. A detach is handed a Trash that removes the file and names it, so
// no case reaches the reader's own Trash.

import { existsSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { describe, expect, vi } from 'vitest';
import { parse } from 'yaml';
import { handleWrite } from '../../../src/lib/server/edit/writes.ts';
import type { PrimaryTarget } from '../../../src/lib/server/edit/writes.ts';
import { openWorkspace } from '../../../src/lib/server/files/workspace/open.ts';
import { changesOf, request, target, TOKEN, warmConfig } from '../edit/write-fixture.ts';
import { it, scratchDir, test } from '../../fixtures/scratch.ts';
import { plantSaved } from '../../fixtures/hubs/workspace.ts';
import { hubRecordIn } from '../../../src/lib/data/sources/records/hub-list.ts';

test.beforeAll(warmConfig);

/** The funding file of the hub, with one entry keyed `ecf`. */
const FUNDING_FILE = '.oculus/data/academic/funding.yml';
const FUNDING = [
    'title: Funding',
    'entries:',
    '  - key: ecf',
    '    title: "Early career fund"',
    '    status: submitted',
    '    note: "a note: kept as written"',
    '    tags: [one, two]',
    ''
].join('\n');

/** The funding file once its one row has left it. */
const EMPTIED = 'title: Funding\nentries:\n';

/** The fields of the funding row `ecf`, as the file holds them. */
const ROW = {
    key: 'ecf',
    title: 'Early career fund',
    status: 'submitted',
    note: 'a note: kept as written',
    tags: ['one', 'two']
};

/** A Trash that takes the file away and names it, standing in for the reader's own. */
function trashed(): { paths: string[]; trash: (path: string) => Promise<void> } {
    const paths: string[] = [];
    return {
        paths,
        trash: (path: string) => {
            paths.push(path);
            rmSync(path, { recursive: true, force: true });
            return Promise.resolve();
        }
    };
}

/** The target over the fixture's hub with its funding file and the funding place `place`. */
function fundingTarget(place = ''): PrimaryTarget {
    const into = target();
    const file = join(into.hub, FUNDING_FILE);
    expect(resolve(file).startsWith(resolve(into.hub) + sep)).toBe(true);
    writeFileSync(file, FUNDING);
    const folders = into.config.newEntryFolders;
    const funding = { place: { root: 'hub', path: place }, folderByDefault: true };
    return {
        ...into,
        config: {
            ...into.config,
            newEntryFolders: { ...folders, collections: { ...folders.collections, funding } }
        }
    };
}

/** One write through the route with a Trash of its own: its status and its answer. */
async function sent(
    into: PrimaryTarget,
    body: unknown,
    trash = trashed().trash
): Promise<{ status: number; answer: Record<string, unknown> }> {
    const response = await handleWrite(request(body), TOKEN, into, { trash });
    return { status: response.status, answer: (await response.json()) as Record<string, unknown> };
}

/** The undo of the newest change of the log, with a Trash of its own. */
async function undoNewest(
    into: PrimaryTarget,
    trash = trashed().trash
): Promise<{ status: number; answer: Record<string, unknown> }> {
    const [newest] = changesOf(into);
    return sent(into, { kind: 'undo', at: newest.at }, trash);
}

/** The text of a file of the hub, or null when it is not there. */
function textIn(into: PrimaryTarget, path: string): string | null {
    const file = join(into.hub, path);
    return existsSync(file) ? readFileSync(file, 'utf8') : null;
}

describe('Add with the box "Give it a folder" (G134)', () => {
    it('with the box clear writes a row of the projects file, made from its template', async () => {
        const into = target();
        const out = await sent(into, {
            kind: 'new-entry',
            collection: 'projects',
            fields: { id: 'row-idea', title: 'A row idea', tier: 'research', lead: ['me'] }
        });
        expect(out.status).toBe(200);
        expect(out.answer).toMatchObject({ ok: true, id: 'hub:row-idea', refused: [] });
        const text = textIn(into, '.oculus/data/projects/projects.yml') ?? '';
        const rows = (parse(text) as { entries: Record<string, unknown>[] }).entries;
        expect(rows).toEqual([
            {
                id: 'row-idea',
                title: 'A row idea',
                tier: 'research',
                lead: ['me'],
                stage: 'nascent',
                status: { chips: [], line: 'New idea: scope and novelty check open.' },
                next: 'Scope the idea; cited-novelty lit check; decide go/no-go.'
            }
        ]);
        expect(existsSync(join(into.hub, 'projects/ideas/row-idea'))).toBe(false);
    });

    it('with the box ticked makes the folder, its project.yml and README, and no row', async () => {
        const into = target();
        const out = await sent(into, {
            kind: 'new-entry',
            collection: 'projects',
            fields: { id: 'new-idea', title: 'A new idea', eli5: 'what it is', tier: 'research' },
            folder: { root: 'hub', path: 'projects/ideas/new-idea' }
        });
        expect(out.status).toBe(200);
        expect(out.answer).toMatchObject({ ok: true, id: 'hub:new-idea', refused: [] });
        expect(textIn(into, 'projects/ideas/new-idea/project.yml')).toBe(
            [
                'id: new-idea',
                'title: A new idea',
                'eli5: what it is',
                'tier: research',
                'stage: nascent',
                'status:',
                '  chips: []',
                '  line: "New idea: scope and novelty check open."',
                'next: Scope the idea; cited-novelty lit check; decide go/no-go.',
                ''
            ].join('\n')
        );
        expect(textIn(into, 'projects/ideas/new-idea/README.md')).toBe(
            '# A new idea\n\nwhat it is\n\n## Next\n\nScope the idea; cited-novelty lit check; decide go/no-go.\n'
        );
        expect(textIn(into, '.oculus/data/projects/projects.yml')).toBeNull();
    });

    it('refuses the new project when its README cannot be written, and takes its project.yml and folder away again', async () => {
        const base = target();
        const name = `${'r'.repeat(300)}.md`;
        const merged = { ...base.config.merged, project_docs: [{ name, label: 'Readme' }] };
        const into = { ...base, config: { ...base.config, merged } };
        const out = await sent(into, {
            kind: 'new-entry',
            collection: 'projects',
            fields: { id: 'new-idea', title: 'A new idea', tier: 'research' },
            folder: { root: 'hub', path: 'projects/ideas/new-idea' }
        });
        expect(out.answer).toMatchObject({
            refused: [
                {
                    field: 'folder',
                    reason: expect.stringMatching(
                        new RegExp(`^hub/projects/ideas/new-idea/${name} could not be written: `)
                    ) as unknown
                }
            ]
        });
        expect(existsSync(join(into.hub, 'projects/ideas/new-idea'))).toBe(false);
        expect(changesOf(into)).toEqual([]);
    });

    it('takes a new entry in a folder back: both files to the Trash and the folder made gone', async () => {
        const into = target();
        const body = {
            kind: 'new-entry',
            collection: 'funding',
            fields: { key: 'grant', title: 'A grant', status: 'planned' },
            folder: { root: 'hub', path: 'funding/grant' }
        };
        expect((await sent(into, body)).status).toBe(200);
        expect(textIn(into, 'funding/grant/project.yml')).toBe(
            'collection: funding\nid: grant\ntitle: A grant\nstatus: planned\n'
        );
        const bin = trashed();
        expect((await undoNewest(into, bin.trash)).status).toBe(200);
        expect(bin.paths).toEqual([join(into.hub, 'funding/grant/project.yml')]);
        expect(existsSync(join(into.hub, 'funding'))).toBe(false);
    });

    it.each([
        {
            name: 'a folder that is already there',
            plant: 'projects/ideas/taken',
            path: 'projects/ideas/taken',
            reason: 'hub/projects/ideas/taken already exists'
        },
        {
            name: "a folder inside a record's folder",
            plant: null,
            path: 'projects/manuscripts/alpha/inner',
            reason: 'hub/projects/manuscripts/alpha/inner lies inside the folder of A title, so a record there is never read'
        },
        {
            name: 'a folder under a dot folder',
            plant: null,
            path: '.hidden/idea',
            reason: 'hub/.hidden/idea lies under a folder whose name starts with a dot, where oculus never looks'
        },
        {
            name: 'a folder under node_modules',
            plant: null,
            path: 'node_modules/idea',
            reason: 'hub/node_modules/idea lies under node_modules, where oculus never looks'
        },
        {
            name: 'a folder of a workspace folder the workspace does not hold',
            plant: null,
            root: 'nowhere',
            path: 'idea',
            reason: "idea lies outside the workspace's folders"
        }
    ])('refuses $name and writes nothing', async (row) => {
        const into = target();
        if (row.plant !== null) mkdirSync(join(into.hub, row.plant), { recursive: true });
        const out = await sent(into, {
            kind: 'new-entry',
            collection: 'projects',
            fields: { id: 'taken', title: 'Taken', tier: 'research' },
            folder: { root: row.root ?? 'hub', path: row.path }
        });
        expect(out.status).toBe(200);
        expect(out.answer).toMatchObject({ refused: [{ field: 'folder', reason: row.reason }] });
        expect(changesOf(into)).toEqual([]);
    });

    it('refuses a folder reached through a link and writes nothing on either side', async () => {
        const into = target();
        const outside = scratchDir('oculus-outside-');
        symlinkSync(outside, join(into.hub, 'link'));
        const out = await sent(into, {
            kind: 'new-entry',
            collection: 'projects',
            fields: { id: 'linked', title: 'Linked', tier: 'research' },
            folder: { root: 'hub', path: 'link/linked' }
        });
        expect(out.answer).toMatchObject({
            refused: [
                {
                    field: 'folder',
                    reason: 'hub/link/linked passes a link, which oculus never follows'
                }
            ]
        });
        expect(existsSync(join(outside, 'linked'))).toBe(false);
    });

    it('refuses a new entry in a folder whose key holds a colon, and writes nothing', async () => {
        const into = fundingTarget('funding');
        const out = await sent(into, {
            kind: 'new-entry',
            collection: 'funding',
            fields: { key: 'nwo:2026', title: 'NWO' },
            folder: { root: 'hub', path: 'funding/nwo' }
        });
        expect(out.answer).toMatchObject({
            refused: [
                {
                    field: 'key',
                    reason: 'nwo:2026 holds a slash or a colon, which the id of an entry in a folder of its own never holds'
                }
            ]
        });
        expect(changesOf(into)).toEqual([]);
        expect(existsSync(join(into.hub, 'funding'))).toBe(false);
        expect(textIn(into, FUNDING_FILE)).toBe(FUNDING);
    });
});

describe('Make Folder for Entry (G8, G9)', () => {
    it('moves the row into the folder at the place followed by its key, its fields byte-equal', async () => {
        const into = fundingTarget('funding');
        const out = await sent(into, { kind: 'make-folder', collection: 'funding', id: 'hub:ecf' });
        expect(out.status).toBe(200);
        expect(out.answer).toMatchObject({ ok: true, id: 'hub:ecf', refused: [] });
        const written = textIn(into, 'funding/ecf/project.yml') ?? '';
        expect(parse(written)).toEqual({
            collection: 'funding',
            id: 'ecf',
            ...ROW,
            key: undefined
        });
        expect(written.startsWith('collection: funding\nid: ecf\n')).toBe(true);
        // The file keeps its list key with nothing under it, as a removal of its last entry does.
        expect(textIn(into, FUNDING_FILE)).toBe(EMPTIED);
        const records = changesOf(into);
        expect(records.map((one) => [one.kind, one.key, one.field])).toEqual([
            ['make-folder', 'ecf', 'entries'],
            ['make-folder', 'ecf', 'file']
        ]);
    });

    it('takes the make back: the row back byte for byte and the folder gone, then again', async () => {
        const into = fundingTarget('funding');
        await sent(into, { kind: 'make-folder', collection: 'funding', id: 'hub:ecf' });
        const bin = trashed();
        expect((await undoNewest(into, bin.trash)).status).toBe(200);
        expect(textIn(into, FUNDING_FILE)).toBe(FUNDING);
        expect(existsSync(join(into.hub, 'funding'))).toBe(false);
        expect(bin.paths).toEqual([join(into.hub, 'funding/ecf/project.yml')]);
        expect((await undoNewest(into)).status).toBe(200);
        expect(parse(textIn(into, 'funding/ecf/project.yml') ?? '')).toMatchObject({ id: 'ecf' });
    });

    it.each([
        {
            name: 'a folder that is already there',
            plant: 'funding/ecf',
            reason: 'hub/funding/ecf already exists'
        },
        {
            name: "a folder inside a record's folder",
            folder: { root: 'hub', path: 'projects/manuscripts/alpha/ecf' },
            reason: 'hub/projects/manuscripts/alpha/ecf lies inside the folder of A title, so a record there is never read'
        },
        {
            name: "a folder under the hub's .oculus folder",
            folder: { root: 'hub', path: '.oculus/ecf' },
            reason: 'hub/.oculus/ecf lies under a folder whose name starts with a dot, where oculus never looks'
        }
    ])('refuses $name and leaves the row', async (row) => {
        const into = fundingTarget('funding');
        if (row.plant !== undefined) mkdirSync(join(into.hub, row.plant), { recursive: true });
        const body = { kind: 'make-folder', collection: 'funding', id: 'hub:ecf' };
        const out = await sent(into, row.folder === undefined ? body : { ...body, ...row });
        expect(out.answer).toMatchObject({ refused: [{ field: 'folder', reason: row.reason }] });
        expect(textIn(into, FUNDING_FILE)).toBe(FUNDING);
    });

    it("refuses a folder in oculus's own folder ~/.oculus by that name, the home folder being the hub's here, and leaves the row", async () => {
        const into = fundingTarget('funding');
        vi.stubEnv('HOME', into.hub);
        try {
            const out = await sent(into, {
                kind: 'make-folder',
                collection: 'funding',
                id: 'hub:ecf',
                folder: { root: 'hub', path: '.oculus/ecf' }
            });
            expect(out.answer).toMatchObject({
                refused: [
                    {
                        field: 'folder',
                        reason: "hub/.oculus/ecf lies in oculus's own folder ~/.oculus"
                    }
                ]
            });
        } finally {
            vi.unstubAllEnvs();
        }
        expect(textIn(into, FUNDING_FILE)).toBe(FUNDING);
        expect(existsSync(join(into.hub, '.oculus/ecf'))).toBe(false);
    });

    it('refuses a row whose key holds a colon, a key a row may hold, and leaves the row', async () => {
        const into = fundingTarget('funding');
        const held = FUNDING.replace('key: ecf', 'key: "team:x"');
        writeFileSync(join(into.hub, FUNDING_FILE), held);
        const out = await sent(into, {
            kind: 'make-folder',
            collection: 'funding',
            id: 'hub:team:x'
        });
        expect(out.answer).toMatchObject({
            refused: [
                {
                    field: 'key',
                    reason: 'team:x holds a slash or a colon, which the id of an entry in a folder of its own never holds'
                }
            ]
        });
        expect(textIn(into, FUNDING_FILE)).toBe(held);
        expect(existsSync(join(into.hub, 'funding'))).toBe(false);
        expect(changesOf(into)).toEqual([]);
    });

    it("writes Make Folder a Project's id from the row's id", async () => {
        const into = target();
        await sent(into, {
            kind: 'new-entry',
            collection: 'projects',
            fields: { id: 'row-idea', title: 'A row idea', tier: 'research' }
        });
        const out = await sent(into, {
            kind: 'make-folder',
            collection: 'projects',
            id: 'hub:row-idea'
        });
        expect(out.answer).toMatchObject({ ok: true, refused: [] });
        const written = textIn(into, 'projects/ideas/row-idea/project.yml') ?? '';
        expect(written.startsWith('id: row-idea\n')).toBe(true);
        expect(written).not.toContain('collection:');
    });
});

describe('Attach Folder to Entry... (G8, G9)', () => {
    it('gives the row a folder that is there and holds no record', async () => {
        const into = fundingTarget();
        mkdirSync(join(into.hub, 'grants/ecf-folder'), { recursive: true });
        writeFileSync(join(into.hub, 'grants/ecf-folder/notes.md'), 'kept\n');
        const out = await sent(into, {
            kind: 'attach-folder',
            collection: 'funding',
            id: 'hub:ecf',
            folder: { root: 'hub', path: 'grants/ecf-folder' }
        });
        expect(out.answer).toMatchObject({ ok: true, refused: [] });
        expect(parse(textIn(into, 'grants/ecf-folder/project.yml') ?? '')).toMatchObject({
            collection: 'funding',
            id: 'ecf'
        });
        expect((await undoNewest(into)).status).toBe(200);
        expect(textIn(into, FUNDING_FILE)).toBe(FUNDING);
        expect(textIn(into, 'grants/ecf-folder/notes.md')).toBe('kept\n');
        expect(textIn(into, 'grants/ecf-folder/project.yml')).toBeNull();
    });

    it.each([
        {
            name: 'a folder a record owns',
            path: 'projects/manuscripts/alpha',
            reason: 'hub/projects/manuscripts/alpha is the folder of A title already'
        },
        {
            name: 'a folder that holds the folder of a record',
            path: 'projects',
            reason: 'hub/projects holds the folder of A title, which would then never be read'
        },
        {
            name: "a hub's folder",
            path: '',
            reason: "hub is a hub's folder"
        },
        {
            name: 'a folder that is not there',
            path: 'gone',
            reason: 'hub/gone is no folder'
        }
    ])('refuses $name', async (row) => {
        const into = fundingTarget();
        const out = await sent(into, {
            kind: 'attach-folder',
            collection: 'funding',
            id: 'hub:ecf',
            folder: { root: 'hub', path: row.path }
        });
        expect(out.answer).toMatchObject({ refused: [{ field: 'folder', reason: row.reason }] });
        expect(textIn(into, FUNDING_FILE)).toBe(FUNDING);
    });
});

describe('Detach Folder (G8, G9)', () => {
    /** The hub with the funding record `ecf` in a folder of its own and no row of it. */
    async function detached(): Promise<PrimaryTarget> {
        const into = fundingTarget('funding');
        await sent(into, { kind: 'make-folder', collection: 'funding', id: 'hub:ecf' });
        return into;
    }

    it('puts the entry back into the funding file and sends its project.yml to the Trash', async () => {
        const into = await detached();
        writeFileSync(join(into.hub, 'funding/ecf/notes.md'), 'kept\n');
        const bin = trashed();
        const out = await sent(
            into,
            { kind: 'detach-folder', collection: 'funding', id: 'hub:ecf' },
            bin.trash
        );
        expect(out.answer).toMatchObject({ ok: true, refused: [] });
        expect(bin.paths).toEqual([join(into.hub, 'funding/ecf/project.yml')]);
        const rows = (parse(textIn(into, FUNDING_FILE) ?? '') as { entries: unknown[] }).entries;
        expect(rows).toEqual([ROW]);
        expect(textIn(into, 'funding/ecf/notes.md')).toBe('kept\n');
        expect((await undoNewest(into)).status).toBe(200);
        expect(parse(textIn(into, 'funding/ecf/project.yml') ?? '')).toMatchObject({ id: 'ecf' });
        expect(textIn(into, FUNDING_FILE)).toBe(EMPTIED);
    });

    it('refuses a project.yml holding repository:, naming the field, and leaves both files', async () => {
        const into = await detached();
        const file = join(into.hub, 'funding/ecf/project.yml');
        const text = `${readFileSync(file, 'utf8')}repository: { url: x }\n`;
        writeFileSync(file, text);
        const out = await sent(into, {
            kind: 'detach-folder',
            collection: 'funding',
            id: 'hub:ecf'
        });
        expect(out.answer).toMatchObject({
            refused: [
                {
                    field: '',
                    reason: 'hub/funding/ecf/project.yml holds repository, which the funding file has no place for'
                }
            ]
        });
        expect(readFileSync(file, 'utf8')).toBe(text);
    });

    it('refuses a key the funding file holds already', async () => {
        const into = await detached();
        writeFileSync(join(into.hub, FUNDING_FILE), FUNDING);
        const out = await sent(into, {
            kind: 'detach-folder',
            collection: 'funding',
            id: 'hub:ecf'
        });
        expect(out.answer).toMatchObject({
            refused: [
                { field: 'key', reason: 'the funding file holds a row with the key ecf already' }
            ]
        });
        expect(textIn(into, FUNDING_FILE)).toBe(FUNDING);
        expect(textIn(into, 'funding/ecf/project.yml')).not.toBeNull();
    });

    it('makes a funding file that is not there from its template', async () => {
        const into = await detached();
        rmSync(join(into.hub, FUNDING_FILE));
        const out = await sent(into, {
            kind: 'detach-folder',
            collection: 'funding',
            id: 'hub:ecf'
        });
        expect(out.answer).toMatchObject({ ok: true, refused: [] });
        const rows = (parse(textIn(into, FUNDING_FILE) ?? '') as { entries: unknown[] }).entries;
        expect(rows).toEqual([ROW]);
    });
});

describe("Delete of a hub's record (G9)", () => {
    /** The fixture's hub opened as a saved workspace whose `primary:` line names `primary`. */
    function opened(primary: string): { into: PrimaryTarget; file: string } {
        const base = target();
        const saved = plantSaved(base.hub);
        writeFileSync(
            saved.file,
            readFileSync(saved.file, 'utf8').replace('primary: hub', `primary: ${primary}`)
        );
        return { into: { ...base, workspace: openWorkspace(saved.state) }, file: saved.file };
    }

    it.each([
        { name: 'the primary hub, whose primary line goes in the same write', primary: 'hub' },
        { name: 'a hub the primary line does not name, which keeps the line', primary: 'other' }
    ])('sends the record of $name to the Trash, and the undo puts both files back', async (row) => {
        const { into, file } = opened(row.primary);
        const record = hubRecordIn(into.hub)?.file ?? '';
        expect(record).not.toBe('');
        const before = {
            record: readFileSync(record, 'utf8'),
            workspace: readFileSync(file, 'utf8')
        };
        const bin = trashed();
        const body = { kind: 'delete-entry', collection: 'hubs', id: 'hub:hub' };
        const out = await sent(into, body, bin.trash);
        expect(out.answer).toMatchObject({ ok: true, refused: [] });
        expect(bin.paths).toEqual([record]);
        expect(readFileSync(file, 'utf8')).toBe(
            row.primary === 'hub'
                ? before.workspace.replace('primary: hub\n', '')
                : before.workspace
        );
        expect((await undoNewest(into)).status).toBe(200);
        expect(readFileSync(record, 'utf8')).toBe(before.record);
        expect(readFileSync(file, 'utf8')).toBe(before.workspace);
    });
});
