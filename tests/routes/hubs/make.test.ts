// Layer 2, route tests. POST /api/folders/make (server/files/project/make.ts), the make items of
// the Files view (Make Folder a Hub..., Make Folder a Project, Make Folder a Git Repository and
// Add Repository Configuration...): the token (G1), a folder outside the served roots (G2), what a
// folder offers, and the files a make writes, refuses and records in the change log (G9). The git
// make runs the real git in a planted folder. Make Folder a Project writes the folder's name as the
// project's id only when it is an id the reader takes and no project of the folder's hub holds it,
// in a folder or as a row of the projects file (`hubWorld`).
//
// Each case plants its folders under the system temporary directory and a home folder of its own,
// so the walk up for a hub above a folder never reaches the machine's home folder. The templates
// are oculus's own docs/templates.md, read and never written. A make that is refused is checked
// to have written nothing by listing the planted folder before and after it.
//
// What the Files view holds of a folder before its menu opens is read through the server's own
// answers: the listing of each folder above it (fs.ts, `listShown`) and the workspaces answer
// (`workspacesAnswer`), read as the page reads them, and the offer the page builds from them
// (data/helpers/hub-names.ts, `offerAlong`) is the route's offer of the same folder.

import {
    lstatSync,
    readFileSync,
    readdirSync,
    readlinkSync,
    realpathSync,
    statSync,
    symlinkSync
} from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { describe, expect } from 'vitest';
import { readChanges, type ChangeLog } from '../../../src/lib/server/core/changes.ts';
import { fsWrites } from '../../../src/lib/server/core/json.ts';
import { engineDir } from '../../../src/lib/data/sources/config.ts';
import {
    handleMake,
    markedBy,
    type MakeTarget
} from '../../../src/lib/server/files/project/make.ts';
import { listShown, workspacesAnswer } from '../../../src/lib/server/files/fs.ts';
import { cloneGit, LOCAL_TIMEOUT_MS } from '../../../src/lib/server/git/clone/clone-git.ts';
import { openWorkspace } from '../../../src/lib/server/files/workspace/open.ts';
import {
    offerAlong,
    type FolderMarks,
    type MakeItems
} from '../../../src/lib/data/helpers/hub-names.ts';
import { portfolioConfigFrom } from '../../../src/lib/data/index.ts';
import type { PortfolioConfig } from '../../../src/lib/data/model/index.ts';
import { walkedRecords } from '../../../src/lib/data/sources/records/hub.ts';
import { engineConfigCopy } from '../../fixtures/hubs/engine-load.ts';
import { noCredentials } from '../../fixtures/doubles.ts';
import { pageWorkspaces, plantState } from '../../fixtures/hubs/workspace.ts';
import { it, plantScratch, scratchDir } from '../../fixtures/scratch.ts';

const TOKEN = 'a-make-token';

/** Oculus's own settings, whose text catalog the refusals are worded from. */
const ENGINE = portfolioConfigFrom(engineConfigCopy());

/** What a make's target names of the hubs while the workspace holds none: no hub, no primary. */
const NO_HUBS: Pick<MakeTarget, 'hubs' | 'primary' | 'text'> = {
    hubs: () => [],
    primary: null,
    text: ENGINE.text
};

/** The git credentials of a server signed in nowhere, which every git of these cases runs with. */
const NONE = noCredentials();

/** `git init -q` in a folder by the real git, as the route hands it in. */
function initGit(folder: string) {
    return cloneGit(NONE)(['-C', folder, 'init', '-q'], LOCAL_TIMEOUT_MS);
}

/** A planted folder by its real path, so the paths the route answers compare with it. */
function planted(files: Record<string, string> = {}, folders: string[] = []): string {
    return realpathSync(plantScratch('oculus-make-', files, folders));
}

/** One world: a served root `ws` over a planted folder, a home folder and a change log. */
function world(files: Record<string, string> = {}, folders: string[] = []) {
    const ws = planted(files, folders);
    const log: ChangeLog = {
        file: join(scratchDir('oculus-make-log-'), 'changes.jsonl'),
        keep: 100,
        writes: fsWrites()
    };
    const target: MakeTarget = {
        roots: [{ key: 'ws', dir: ws }],
        engine: engineDir(),
        writes: fsWrites(),
        changes: log,
        home: planted(),
        initGit,
        ...NO_HUBS
    };
    return { ws, log, target };
}

/**
 * A world whose served root `ws` is the workspace's one hub and its primary, with oculus's own
 * settings, holding the project `manuscript` in the folder `papers/manuscript` and the project
 * `row-one` as a row of its projects file.
 */
function hubWorld(folders: string[] = []) {
    const w = world(
        {
            '.oculus/config.yml': '{}\n',
            '.oculus/project.yml': 'collection: hubs\nid: ws\ntitle: ws\n',
            'papers/manuscript/project.yml': 'id: manuscript\ntier: research\n',
            '.oculus/data/projects/projects.yml': 'entries:\n  - id: row-one\n    tier: research\n'
        },
        folders
    );
    const config: PortfolioConfig = {
        ...ENGINE,
        workspaceFolders: [{ key: 'ws', dir: w.ws }],
        hubs: [{ key: 'ws', dir: w.ws, root: 'ws', path: '' }],
        hubKey: 'ws',
        primaryHub: 'ws'
    };
    w.target.hubs = () => [{ key: 'ws', hub: w.ws, config }];
    w.target.primary = 'ws';
    return { ...w, config };
}

/** Post one body to the route, with the token unless the case names other headers. */
async function post(
    target: MakeTarget,
    body: unknown,
    headers: Record<string, string> = { 'x-oculus-token': TOKEN }
): Promise<{ status: number; body: Record<string, unknown> }> {
    const request = new Request('http://localhost/api/folders/make', {
        method: 'POST',
        headers: { 'content-type': 'application/json', ...headers },
        body: JSON.stringify(body)
    });
    const response = await handleMake(request, TOKEN, target);
    return { status: response.status, body: (await response.json()) as Record<string, unknown> };
}

/** Every path under a folder, files and folders, relative to it and sorted. */
function tree(dir: string): string[] {
    return readdirSync(dir, { recursive: true, encoding: 'utf8' }).sort();
}

describe('the request', () => {
    it('refuses a request without the token and one with a wrong token with a 403, before it reads the folder, and writes nothing (G1)', async () => {
        const w = world({}, ['empty']);
        const before = tree(w.ws);
        const refused: Record<string, string>[] = [{}, { 'x-oculus-token': 'a-wrong-token' }];
        for (const headers of refused) {
            for (const body of [
                { action: 'hub', root: 'ws', path: 'empty', keys: ['venues'] },
                { action: 'project', root: 'nowhere', path: 'empty' }
            ]) {
                expect(await post(w.target, body, headers)).toEqual({
                    status: 403,
                    body: { error: 'token' }
                });
            }
        }
        expect(tree(w.ws)).toEqual(before);
        expect(readChanges(w.log)).toEqual([]);
    });

    it('refuses a path that climbs out of the root and a root nothing serves as outside, and writes nothing (G2)', async () => {
        const w = world({}, ['empty']);
        const before = tree(w.ws);
        for (const [root, path] of [
            ['ws', '../..'],
            ['ws', '../outside'],
            ['nowhere', 'empty'],
            ['', 'empty']
        ]) {
            for (const action of ['offer', 'hub', 'project']) {
                const answer = await post(w.target, { action, root, path, keys: [] });
                expect({ root, path, action, answer }).toEqual({
                    root,
                    path,
                    action,
                    answer: { status: 403, body: { error: 'outside' } }
                });
            }
        }
        expect(tree(w.ws)).toEqual(before);
    });
});

/**
 * One folder the offer is asked of: what is planted, what it is offered, and the marks its row
 * carries in the listing of the folder above it.
 */
type OfferRow = {
    name: string;
    files: Record<string, string>;
    folders: string[];
    offer: { hub: boolean; project: boolean };
    marks: { hub?: true; project?: true } | undefined;
};

describe('what a folder offers', () => {
    it.each<OfferRow>([
        {
            name: 'an empty folder offers both controls',
            files: {},
            folders: ['f'],
            offer: { hub: true, project: true },
            marks: undefined
        },
        {
            name: 'a hub, a folder holding its hubs record, offers neither and is marked a hub alone',
            files: { 'f/.oculus/project.yml': 'collection: hubs\nid: f\n' },
            folders: [],
            offer: { hub: false, project: false },
            marks: { hub: true }
        },
        {
            name: 'a folder holding .oculus/config.yml and no hubs record offers both',
            files: { 'f/.oculus/config.yml': '' },
            folders: [],
            offer: { hub: true, project: true },
            marks: undefined
        },
        {
            name: 'a folder inside a hub, one with its settings file, offers both',
            files: {
                '.oculus/config.yml': '',
                '.oculus/project.yml': 'collection: hubs\nid: ws\n'
            },
            folders: ['f'],
            offer: { hub: true, project: true },
            marks: undefined
        },
        {
            name: 'a folder holding .oculus/project.yml offers neither',
            files: { 'f/.oculus/project.yml': 'tier: research\n' },
            folders: [],
            offer: { hub: false, project: false },
            marks: { project: true }
        },
        {
            name: 'a folder holding project.yml offers neither',
            files: { 'f/project.yml': 'tier: research\n' },
            folders: [],
            offer: { hub: false, project: false },
            marks: { project: true }
        }
    ])('$name', async ({ files, folders, offer, marks }) => {
        const w = world(files, folders);
        const listed = await listShown(w.target.roots, 'ws', '', NONE, []);
        const row = 'entries' in listed ? listed.entries.find((one) => one.name === 'f') : null;
        expect(row?.marks).toEqual(marks);
        const answer = await post(w.target, { action: 'offer', root: 'ws', path: 'f' });
        expect(answer.status).toBe(200);
        expect({ hub: answer.body.hub, project: answer.body.project }).toEqual(offer);
        const keys = (answer.body.collections as { key: string }[]).map((one) => one.key);
        expect(keys).toEqual(expect.arrayContaining(['literature', 'venues']));
    });

    it("offers both controls on a folder under a home folder whose .oculus holds config.yml, and neither on the home folder itself, since the home folder's .oculus is oculus's own", async () => {
        const home = planted({ '.oculus/config.yml': '' }, ['work/f']);
        const target: MakeTarget = {
            roots: [{ key: 'home', dir: home }],
            engine: engineDir(),
            writes: fsWrites(),
            home,
            initGit,
            ...NO_HUBS
        };
        const under = await post(target, { action: 'offer', root: 'home', path: 'work/f' });
        expect({ hub: under.body.hub, project: under.body.project }).toEqual({
            hub: true,
            project: true
        });
        const itself = await post(target, { action: 'offer', root: 'home', path: '' });
        expect({ hub: itself.body.hub, project: itself.body.project }).toEqual({
            hub: false,
            project: false
        });
    });
});

describe('a make', () => {
    it('makes a hub of two collections: its project.yml, .oculus/config.yml listing them and their two data files, recorded as one create of project.yml and the .oculus folder', async () => {
        const w = world({}, ['f']);
        const answer = await post(w.target, {
            action: 'hub',
            root: 'ws',
            path: 'f',
            key: 'f',
            keys: ['funding', 'tasks']
        });
        expect(answer).toEqual({
            status: 200,
            body: {
                ok: true,
                written: [
                    'project.yml',
                    '.oculus/config.yml',
                    '.oculus/data/academic/funding.yml',
                    '.oculus/data/academic/tasks.yml'
                ]
            }
        });
        const folder = join(w.ws, 'f');
        expect(parse(readFileSync(join(folder, 'project.yml'), 'utf8'))).toEqual({
            collection: 'hubs',
            id: 'f',
            title: 'f'
        });
        const config = parse(readFileSync(join(folder, '.oculus/config.yml'), 'utf8')) as {
            collections: Record<string, unknown>[];
        };
        // Each entry as the template line writes it, its registry, flags, ticker, sort and words,
        // with its file a place in the workspace folder `ws` under the hub's folder `f`.
        expect(config.collections).toEqual([
            {
                key: 'funding',
                file: { root: 'ws', path: 'f/.oculus/data/academic/funding.yml' },
                registry: 'funding',
                ticker: { category: 'funding' },
                sort: ['status', 'when', 'deadline'],
                group: 'academic',
                order: 0,
                label: 'views.funding',
                glyph: 'views.funding_glyph',
                about: 'files.make_collection_line_funding'
            },
            {
                key: 'tasks',
                file: { root: 'ws', path: 'f/.oculus/data/academic/tasks.yml' },
                registry: 'tasks',
                tasks: true,
                ticker: { category: 'task', undated: true },
                sort: ['status', 'deadline'],
                group: 'academic',
                order: 5,
                label: 'views.tasks',
                glyph: 'views.tasks_glyph',
                about: 'files.make_collection_line_tasks'
            }
        ]);
        for (const file of [
            '.oculus/data/academic/funding.yml',
            '.oculus/data/academic/tasks.yml'
        ]) {
            expect(parse(readFileSync(join(folder, file), 'utf8'))).toHaveProperty('entries');
        }
        const records = readChanges(w.log);
        expect(records).toHaveLength(1);
        expect(records[0]).toMatchObject({
            kind: 'files',
            field: 'create',
            before: [],
            after: [
                { path: join(folder, 'project.yml'), kind: 'file' },
                { path: join(folder, '.oculus'), kind: 'dir' }
            ]
        });
    });

    it('makes a hub with the projects file, its rows under entries:, the list every collection file is read from', async () => {
        const w = world({}, ['f']);
        const answer = await post(w.target, {
            action: 'hub',
            root: 'ws',
            path: 'f',
            key: 'f',
            keys: ['projects']
        });
        expect(answer).toEqual({
            status: 200,
            body: {
                ok: true,
                written: ['project.yml', '.oculus/config.yml', '.oculus/data/projects/projects.yml']
            }
        });
        const file = join(w.ws, 'f', '.oculus/data/projects/projects.yml');
        const data = parse(readFileSync(file, 'utf8')) as Record<string, unknown>;
        expect(Object.keys(data).sort()).toEqual(['entries', 'schema', 'title']);
    });

    it('refuses a hub make as exists, naming the path, when one of its files is there, and writes nothing', async () => {
        const w = world({ 'f/.oculus/data/literature/literature.yml': 'mine\n' });
        const before = tree(w.ws);
        expect(
            await post(w.target, {
                action: 'hub',
                root: 'ws',
                path: 'f',
                key: 'f',
                keys: ['venues', 'literature']
            })
        ).toEqual({
            status: 409,
            body: { error: 'exists', path: '.oculus/data/literature/literature.yml' }
        });
        expect(tree(w.ws)).toEqual(before);
        expect(readFileSync(join(w.ws, 'f/.oculus/data/literature/literature.yml'), 'utf8')).toBe(
            'mine\n'
        );
        expect(readChanges(w.log)).toEqual([]);
    });

    it('refuses a hub make with a key no template offers, and writes nothing', async () => {
        const w = world({}, ['f']);
        const before = tree(w.ws);
        expect(
            await post(w.target, {
                action: 'hub',
                root: 'ws',
                path: 'f',
                key: 'f',
                keys: ['venues', 'no-such-collection']
            })
        ).toEqual({
            status: 400,
            body: { error: 'unknown-collection', key: 'no-such-collection' }
        });
        expect(tree(w.ws)).toEqual(before);
        expect(readChanges(w.log)).toEqual([]);
    });

    it("refuses a hub make whose key is empty, holds / or :, or is another hub's key, saying why, and writes nothing", async () => {
        const w = hubWorld(['f']);
        const before = tree(w.ws);
        for (const [key, said] of [
            ['  ', 'A hub needs a key; type one'],
            ['a/b', '"a/b" cannot be the key of a hub: a key holds no / and no :'],
            ['a:b', '"a:b" cannot be the key of a hub: a key holds no / and no :'],
            ['ws', 'ws is the key of another hub of the workspace already']
        ]) {
            const answer = await post(w.target, {
                action: 'hub',
                root: 'ws',
                path: 'f',
                key,
                keys: []
            });
            expect({ key, answer }).toEqual({
                key,
                answer: { status: 409, body: { error: 'key', said } }
            });
        }
        expect(tree(w.ws)).toEqual(before);
        expect(readChanges(w.log)).toEqual([]);
    });

    it('makes a folder that holds .oculus/config.yml a hub by its hubs record alone, the settings file left as it is', async () => {
        const w = world({ 'f/.oculus/config.yml': 'port: 1\n' });
        expect(
            await post(w.target, {
                action: 'hub',
                root: 'ws',
                path: 'f',
                key: 'lab',
                keys: ['venues'],
                files: ['local']
            })
        ).toEqual({ status: 200, body: { ok: true, written: ['project.yml'] } });
        expect(parse(readFileSync(join(w.ws, 'f/project.yml'), 'utf8'))).toEqual({
            collection: 'hubs',
            id: 'lab',
            title: 'lab'
        });
        expect(readFileSync(join(w.ws, 'f/.oculus/config.yml'), 'utf8')).toBe('port: 1\n');
        expect(tree(join(w.ws, 'f'))).toEqual(['.oculus', '.oculus/config.yml', 'project.yml']);
    });

    it('makes a project: .oculus/project.yml from the template, recorded as one create of the .oculus folder', async () => {
        const w = world({}, ['f']);
        expect(await post(w.target, { action: 'project', root: 'ws', path: 'f' })).toEqual({
            status: 200,
            body: { ok: true, written: ['.oculus/project.yml'] }
        });
        const manifest = parse(readFileSync(join(w.ws, 'f/.oculus/project.yml'), 'utf8')) as {
            id?: unknown;
            tier?: unknown;
        };
        expect(manifest.id).toBe('f');
        expect(manifest).toHaveProperty('tier');
        expect(readChanges(w.log)).toEqual([
            expect.objectContaining({
                kind: 'files',
                field: 'create',
                before: [],
                after: [expect.objectContaining({ path: join(w.ws, 'f/.oculus'), kind: 'dir' })]
            })
        ]);
    });

    it('records only the paths a make brings into being, so an undo of the make never takes a file or a link it found (G9)', async () => {
        const kept = world({ 'f/.oculus/notes.md': 'mine\n' });
        expect(await post(kept.target, { action: 'project', root: 'ws', path: 'f' })).toEqual({
            status: 200,
            body: { ok: true, written: ['.oculus/project.yml'] }
        });
        expect(readFileSync(join(kept.ws, 'f/.oculus/notes.md'), 'utf8')).toBe('mine\n');
        expect(readChanges(kept.log)).toEqual([
            expect.objectContaining({
                kind: 'files',
                field: 'create',
                before: [],
                after: [
                    expect.objectContaining({
                        path: join(kept.ws, 'f/.oculus/project.yml'),
                        kind: 'file'
                    })
                ]
            })
        ]);

        const dangling = world({}, ['f']);
        const link = join(dangling.ws, 'f/.oculus');
        symlinkSync(join(dangling.ws, 'gone'), link);
        const answer = await post(dangling.target, { action: 'project', root: 'ws', path: 'f' });
        expect(answer).toEqual({ status: 500, body: { error: 'failed', written: '' } });
        expect(lstatSync(link).isSymbolicLink()).toBe(true);
        expect(readlinkSync(link)).toBe(join(dangling.ws, 'gone'));
        expect(tree(dangling.ws)).toEqual(['f', join('f', '.oculus')]);
        expect(readChanges(dangling.log)).toEqual([]);
    });

    it('refuses to make the folder notes:2026 a project, since its name is no usable id, and writes nothing', async () => {
        const w = world({}, ['notes:2026']);
        const before = tree(w.ws);
        expect(await post(w.target, { action: 'project', root: 'ws', path: 'notes:2026' })).toEqual(
            {
                status: 409,
                body: {
                    error: 'id',
                    said: '"notes:2026" cannot be the id of a project: an id holds no / and no :, so the folder is not made a project'
                }
            }
        );
        expect(tree(w.ws)).toEqual(before);
        expect(readChanges(w.log)).toEqual([]);
    });

    it("refuses to make a folder a project when a project of the folder's hub holds its name, in a folder or as a row, and writes nothing", async () => {
        const w = hubWorld(['drafts/manuscript', 'drafts/row-one']);
        const before = tree(w.ws);
        for (const [path, id] of [
            ['drafts/manuscript', 'manuscript'],
            ['drafts/row-one', 'row-one']
        ]) {
            expect(await post(w.target, { action: 'project', root: 'ws', path })).toEqual({
                status: 409,
                body: {
                    error: 'id',
                    said: `the project ${id} is in ws already, so the folder is not made a project`
                }
            });
        }
        expect(tree(w.ws)).toEqual(before);
        expect(readChanges(w.log)).toEqual([]);
    });

    it("makes a folder with a free name a project, which the hub's reader then reads with no finding", async () => {
        const w = hubWorld(['drafts/fresh']);
        expect(
            await post(w.target, { action: 'project', root: 'ws', path: 'drafts/fresh' })
        ).toEqual({ status: 200, body: { ok: true, written: ['.oculus/project.yml'] } });
        const read = walkedRecords(w.ws, w.config, []);
        expect(read.findings).toEqual([]);
        expect(read.manifests.map((one) => one.id).sort()).toEqual(['fresh', 'manuscript']);
    });

    it('refuses a make the folder does not offer as not-offered, and writes nothing', async () => {
        const w = world(
            {
                'f/project.yml': 'tier: research\n',
                '.oculus/config.yml': '',
                '.oculus/project.yml': 'collection: hubs\nid: ws\ntitle: ws\n'
            },
            ['g']
        );
        const before = tree(w.ws);
        for (const [action, path] of [
            ['hub', 'f'],
            ['project', 'f'],
            ['hub', ''],
            ['project', '']
        ]) {
            const answer = await post(w.target, { action, root: 'ws', path, keys: [] });
            expect({ action, path, answer }).toEqual({
                action,
                path,
                answer: { status: 409, body: { error: 'not-offered' } }
            });
        }
        expect(tree(w.ws)).toEqual(before);
        expect(readChanges(w.log)).toEqual([]);
    });
});

describe('the hub files, a git repository and the repository configuration', () => {
    it('makes a hub with every hub file ticked: project.yml, config.yml, local.yml written mode 600, the .gitignore that keeps it out of git, schedules.yml and the collections, recorded as one create of project.yml and the .oculus folder (G9)', async () => {
        const w = world({}, ['f']);
        const answer = await post(w.target, {
            action: 'hub',
            root: 'ws',
            path: 'f',
            key: 'f',
            keys: ['venues'],
            files: ['local', 'schedules']
        });
        expect(answer).toEqual({
            status: 200,
            body: {
                ok: true,
                written: [
                    'project.yml',
                    '.oculus/config.yml',
                    '.oculus/local.yml',
                    '.oculus/.gitignore',
                    '.oculus/schedules.yml',
                    '.oculus/data/research/venues.yml'
                ]
            }
        });
        const folder = join(w.ws, 'f');
        expect(statSync(join(folder, '.oculus/local.yml')).mode & 0o777).toBe(0o600);
        expect(parse(readFileSync(join(folder, '.oculus/local.yml'), 'utf8'))).toBeNull();
        expect(readFileSync(join(folder, '.oculus/.gitignore'), 'utf8').split('\n')).toContain(
            'local.yml'
        );
        expect(parse(readFileSync(join(folder, '.oculus/schedules.yml'), 'utf8'))).toBeNull();
        expect(readChanges(w.log)).toEqual([
            expect.objectContaining({
                kind: 'files',
                field: 'create',
                after: [
                    expect.objectContaining({ path: join(folder, 'project.yml'), kind: 'file' }),
                    expect.objectContaining({ path: join(folder, '.oculus'), kind: 'dir' })
                ]
            })
        ]);
    });

    it('writes neither local.yml nor its .gitignore when local.yml is unticked', async () => {
        const w = world({}, ['f']);
        const answer = await post(w.target, {
            action: 'hub',
            root: 'ws',
            path: 'f',
            key: 'f',
            keys: [],
            files: ['schedules']
        });
        expect(answer).toEqual({
            status: 200,
            body: {
                ok: true,
                written: ['project.yml', '.oculus/config.yml', '.oculus/schedules.yml']
            }
        });
        expect(tree(join(w.ws, 'f'))).toEqual([
            '.oculus',
            '.oculus/config.yml',
            '.oculus/schedules.yml',
            'project.yml'
        ]);
    });

    it('refuses a hub make as exists when the folder holds local.yml already, and writes nothing', async () => {
        const w = world({ 'f/.oculus/local.yml': 'port: 1\n' });
        const before = tree(w.ws);
        expect(
            await post(w.target, {
                action: 'hub',
                root: 'ws',
                path: 'f',
                key: 'f',
                keys: [],
                files: ['local', 'schedules']
            })
        ).toEqual({ status: 409, body: { error: 'exists', path: '.oculus/local.yml' } });
        expect(tree(w.ws)).toEqual(before);
        expect(readFileSync(join(w.ws, 'f/.oculus/local.yml'), 'utf8')).toBe('port: 1\n');
        expect(readChanges(w.log)).toEqual([]);
    });

    it('makes a folder with no .git a git repository by running git init there, recorded as one create of the .git folder, and refuses a folder that has one (G9)', async () => {
        const w = world({}, ['f']);
        expect(await post(w.target, { action: 'git', root: 'ws', path: 'f' })).toEqual({
            status: 200,
            body: { ok: true, written: ['.git'] }
        });
        expect(statSync(join(w.ws, 'f/.git/HEAD')).isFile()).toBe(true);
        expect(readChanges(w.log)).toEqual([
            expect.objectContaining({
                kind: 'files',
                field: 'create',
                after: [expect.objectContaining({ path: join(w.ws, 'f/.git'), kind: 'dir' })]
            })
        ]);
        const before = tree(w.ws);
        expect(await post(w.target, { action: 'git', root: 'ws', path: 'f' })).toEqual({
            status: 409,
            body: { error: 'not-offered' }
        });
        expect(tree(w.ws)).toEqual(before);
    });

    it('writes the ticked repository files a repository lacks from their templates, refuses one that is there, and records the make (G9)', async () => {
        const w = world({
            'f/.git/HEAD': 'ref: refs/heads/main\n',
            'f/.oculus/commands.yml': 'commands: []\n'
        });
        const before = tree(w.ws);
        expect(
            await post(w.target, {
                action: 'repository',
                root: 'ws',
                path: 'f',
                files: ['settings', 'commands']
            })
        ).toEqual({ status: 409, body: { error: 'exists', path: '.oculus/commands.yml' } });
        expect(tree(w.ws)).toEqual(before);
        expect(
            await post(w.target, {
                action: 'repository',
                root: 'ws',
                path: 'f',
                files: ['settings', 'launch', 'cpp']
            })
        ).toEqual({
            status: 200,
            body: {
                ok: true,
                written: ['.oculus/settings.yml', '.oculus/launch.yml', '.oculus/cpp.yml']
            }
        });
        expect(readChanges(w.log)).toEqual([
            expect.objectContaining({
                kind: 'files',
                field: 'create',
                after: [
                    expect.objectContaining({ path: join(w.ws, 'f/.oculus/settings.yml') }),
                    expect.objectContaining({ path: join(w.ws, 'f/.oculus/launch.yml') }),
                    expect.objectContaining({ path: join(w.ws, 'f/.oculus/cpp.yml') })
                ]
            })
        ]);
    });
});

describe('what the Files view holds of a folder before its menu opens', () => {
    it('carries the marks of each folder in its listing and of each folder of the workspace in the workspaces answer, and the offer they give each folder is the route offer (G32)', async () => {
        const free = planted(
            {
                'p/project.yml': 'tier: research\n',
                'q/.oculus/project.yml': 'tier: research\n',
                'c/.oculus/config.yml': '',
                'h/.oculus/project.yml': 'collection: hubs\nid: h\n',
                'h/.oculus/config.yml': ''
            },
            ['a/b', 'h/in']
        );
        const top = planted({ '.oculus/project.yml': 'collection: hubs\nid: top\n' }, ['inside/x']);
        const open = openWorkspace(
            plantState([
                { name: 'free', dir: free },
                { name: 'inside', dir: join(top, 'inside') }
            ])
        );
        const answer = workspacesAnswer(
            open,
            engineDir(),
            { set: [], defaults: {}, values: {}, hubs: {}, portRefused: null },
            () => 'secrets',
            () => '.oculus/notes'
        );
        const roots = (await pageWorkspaces(answer)).folders;
        expect(roots.map((one) => [one.key, one.marks])).toEqual([
            ['free', undefined],
            ['inside', undefined]
        ]);
        const listed = await listShown(open.roots, 'free', '', NONE, []);
        expect(
            'entries' in listed ? listed.entries.map((one) => [one.name, one.marks]) : listed
        ).toEqual([
            ['a', undefined],
            ['c', undefined],
            ['h', { hub: true }],
            ['p', { project: true }],
            ['q', { project: true }]
        ]);
        const target: MakeTarget = {
            roots: open.roots,
            engine: engineDir(),
            writes: fsWrites(),
            initGit,
            ...NO_HUBS
        };
        const items = (hub: boolean, project: boolean, repository: boolean): MakeItems => ({
            hub,
            project,
            git: true,
            repository
        });
        const rows: [string, string, MakeItems][] = [
            ['free', '', items(true, true, true)],
            ['free', 'a', items(true, true, false)],
            ['free', 'a/b', items(true, true, false)],
            ['free', 'p', items(false, false, false)],
            ['free', 'q', items(false, false, false)],
            ['free', 'c', items(true, true, false)],
            ['free', 'h', items(false, false, false)],
            ['free', 'h/in', items(true, true, false)],
            ['inside', '', items(true, true, true)],
            ['inside', 'x', items(true, true, false)]
        ];
        for (const [key, path, offer] of rows) {
            const root = roots.find((one) => one.key === key);
            const names = path === '' ? [] : path.split('/');
            const below: FolderMarks[] = [];
            for (let at = 0; at < names.length; at += 1) {
                const above = names.slice(0, at).join('/');
                const found = await listShown(open.roots, key, above, NONE, []);
                const entries = JSON.parse(
                    JSON.stringify('entries' in found ? found.entries : [])
                ) as { name: string; marks?: FolderMarks }[];
                below.push(entries.find((one) => one.name === names[at])?.marks ?? {});
            }
            const page = offerAlong(root?.marks ?? {}, below);
            const route = await post(target, { action: 'offer', root: key, path });
            expect({
                key,
                path,
                page,
                route: {
                    hub: route.body.hub,
                    project: route.body.project,
                    git: route.body.git,
                    repository: route.body.repository
                }
            }).toEqual({ key, path, page: offer, route: offer });
        }
    });

    it.each<[string, string | null]>([
        ['a/project.yml', 'a'],
        ['a/.oculus', 'a'],
        ['a/.oculus/config.yml', 'a'],
        ['a/.oculus/project.yml', 'a'],
        ['a\\b\\.oculus\\config.yml', 'a/b'],
        ['project.yml', ''],
        ['.oculus/config.yml', ''],
        ['a/notes.md', null],
        ['a/.oculus/notes/one.md', null],
        ['a/.oculus/project.yml.tmp', null],
        ['a/.git', 'a'],
        ['.git', ''],
        ['a/.oculus/commands.yml', 'a'],
        ['a/.oculus/cpp.yml', 'a'],
        ['a/.git/index', null]
    ])(
        'names, for a write at %s, the folder whose marks it may change: %s (G32)',
        (path, owner) => {
            expect(markedBy(path)).toBe(owner);
        }
    );
});
