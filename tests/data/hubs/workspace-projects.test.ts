// Layer 1, data tests. The records of a workspace and the hub each belongs to (G32): a record's
// `hub:` names its hub; else the nearest hub whose folder holds it; else the primary hub; with no
// primary, no hub. A `hub:` naming no hub of the workspace is a finding naming the file and the
// hub. Each manifest is one project, read once and matched by its real path, wherever the walks of
// the hubs and of the workspace folders meet it. The hubs, the folders and the state that opens the
// workspace are planted under the system temporary directory, and the workspace is read as the
// server's portfolio build reads it (`primaryConfig`, `readOtherHub`, `buildHubs`).
// @module-tag slow: each case plants a hub and reads the whole workspace.

import { symlinkSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect } from 'vitest';
import { readOtherHub } from '../../../src/lib/data/index.ts';
import { findingText } from '../../../src/lib/data/helpers/findings/finding-text.ts';
import { buildHubs } from '../../../src/lib/server/root/watch/build.ts';
import { engineDir, loadConfig, textCatalog } from '../../../src/lib/data/sources/config.ts';
import {
    checkDocument,
    createChecker,
    type Checker
} from '../../../src/lib/data/snapshot/schema/check.ts';
import { folderGlobs } from '../../../src/lib/data/sources/documents/folder-globs.ts';
import type { Snapshot } from '../../../src/lib/data/model/index.ts';
import { schemaFor, type SchemaSet } from '../../../src/lib/data/snapshot/schema/set.ts';
import { primaryConfig } from '../../../src/lib/server/files/roots.ts';
import type { OpenWorkspace } from '../../../src/lib/server/files/workspace/open.ts';
import { workspaceFindings } from '../../../src/lib/server/files/workspace/words.ts';
import { boardItems } from '../../../src/lib/state/boards/board/items.ts';
import { presetFor } from '../../../src/lib/state/boards/board/presets.ts';
import { it, plantFile, plantScratch, scratchDir } from '../../fixtures/scratch.ts';
import { plantHub, workspaceWith, type FolderSpec } from '../../fixtures/hubs/workspace.ts';

const CATALOG = textCatalog(loadConfig(engineDir()).config);

/** A manifest of the project `id` of this tier and title, with `extra` lines after it. */
const manifest = (id: string, title: string, tier: string, extra = ''): string =>
    `id: ${id}\ntitle: ${title}\ntier: ${tier}\nstage: exploring\n${extra}`;

/** The hub's own files: one project in `projects/ideas` and one in `side-projects`. */
const HUB_FILES: Record<string, string> = {
    'projects/ideas/spark/project.yml': manifest('spark', 'Spark', 'research'),
    'side-projects/site/.oculus/project.yml': manifest('site', 'Site', 'personal')
};

/** A hub's settings as the server keeps them, read from its own `.oculus/config.yml`. */
const settings = (hub: string): ReturnType<typeof loadConfig> => loadConfig(engineDir(), { hub });

/** What a workspace is read into: the snapshot of the build and the workspace it was read from. */
type Read = { snapshot: Snapshot; open: OpenWorkspace; schemas: SchemaSet };

/**
 * The portfolio of a workspace over `folders` in their order, each of `others` a second hub read
 * with its own settings, as the portfolio watcher builds it: the primary hub `hub` named `primary`
 * (the default `hub`), or none when `primary` is null. `checker` holds the compiled validators, a
 * new one by default.
 */
function read(
    hub: string,
    folders: FolderSpec[],
    others: FolderSpec[] = [],
    primary: string | null = 'hub',
    checker: Checker = createChecker()
): Read {
    const all = [{ name: 'hub', dir: hub }, ...others, ...folders];
    const open = workspaceWith(all, primary ?? undefined).open();
    const { config, from } = settings(hub);
    const portfolio = primaryConfig(config, open, from);
    const hubs = primary === null ? [{ name: 'hub', dir: hub }, ...others] : others;
    const read = hubs.map((one) =>
        readOtherHub({ key: one.name, dir: one.dir }, settings(one.dir), portfolio)
    );
    const order = all.map((one) => one.name);
    const held = primary === null ? null : { key: 'hub', dir: hub, portfolio, workspace: null };
    const built = buildHubs(
        { primary: held, others: read, config: portfolio, order, self: '' },
        0,
        checker,
        null,
        folderGlobs()
    );
    return { snapshot: built.snapshot, open, schemas: built.schemas };
}

/** The ids of the projects a read holds, sorted. */
const idsOf = (read: Read): string[] => Object.keys(read.snapshot.entities.projects).sort();

/** The manifest files a read holds, one per project. */
const filesOf = (read: Read): string[] =>
    Object.values(read.snapshot.entities.projects).map((one) => one.file);

/** The findings of a read on a file that lies in `dir`, and the workspace's findings. */
function findingsIn(read: Read, dir: string): unknown[] {
    return [
        ...read.snapshot.findings.filter((one) => one.file.startsWith(dir)),
        ...workspaceFindings(read.open, CATALOG)
    ];
}

/** A hub with HUB_FILES and `files` planted. */
function plantedHub(files: Record<string, string> = {}): string {
    return plantHub(plantScratch('oculus-workspace-projects-', { ...HUB_FILES, ...files }));
}

/** A folder outside every hub holding the manifest of the project `id`, with `extra` lines. */
function plantedFolder(id: string, extra = ''): string {
    return plantScratch('oculus-workspace-folder-', {
        'project.yml': manifest(id, id, 'research', extra)
    });
}

describe('which hub a record belongs to', () => {
    it("is the hub whose folder holds it, for a project in the hub's folder at any depth", () => {
        const hub = plantedHub({
            'work/deep/p1/project.yml': manifest('p1', 'P1', 'research')
        });
        const got = read(hub, []);

        expect(idsOf(got)).toEqual(['hub:p1', 'hub:site', 'hub:spark']);
        expect(got.snapshot.entities.projects['hub:p1'].folder).toBe('work/deep/p1');
        expect(findingsIn(got, hub)).toEqual([]);
    });

    it('is the primary hub for a project outside every hub', () => {
        const hub = plantedHub();
        const dir = plantedFolder('tool');
        const got = read(hub, [{ name: 'tool', dir }]);

        expect(idsOf(got)).toEqual(['hub:site', 'hub:spark', 'hub:tool']);
        expect(got.snapshot.entities.projects['hub:tool'].workspaceFolder).toMatchObject({
            root: 'tool',
            dir
        });
        expect(findingsIn(got, dir)).toEqual([]);
    });

    it('names a project deeper in a workspace folder than its top by its own folder, so projects beside a hub inside that folder share no name, and two folders of one name still do', () => {
        const repo = plantScratch('oculus-workspace-repo-', {
            'projects/ideas/alpha/project.yml': manifest('alpha', 'Alpha', 'research'),
            'projects/ideas/beta/project.yml': manifest('beta', 'Beta', 'research'),
            'projects/active/twin/project.yml': manifest('twin-a', 'Twin A', 'research'),
            'projects/archive/twin/project.yml': manifest('twin-b', 'Twin B', 'research')
        });
        const hub = plantHub(join(repo, 'hubs', 'main'), undefined, 'hub');
        const got = read(hub, [{ name: 'repo', dir: repo }]);
        const shared = got.snapshot.findings
            .filter((one) => one.key === 'folder')
            .map((one) => [one.file.slice(repo.length + 1), one.message]);

        expect(shared).toEqual([
            [
                'projects/active/twin/project.yml',
                findingText(CATALOG, 'findings.validate.folder_shared', 2, 'twin')
            ],
            [
                'projects/archive/twin/project.yml',
                findingText(CATALOG, 'findings.validate.folder_shared', 2, 'twin')
            ]
        ]);
    });

    it("reads a portfolio deck placed in the workspace folder beside its hub's folder under that workspace folder, with no finding", () => {
        const repo = plantScratch('oculus-workspace-deck-', {
            'deck/present.yml':
                "deck:\n    title: 'Projects'\ngroups:\n    projects:\n        find: { folders: [projects/**/present], tiers: [research] }\norder:\n    - title.md\n    - { slides: projects }\n",
            'deck/title.md': '# Projects\n',
            'projects/ideas/alpha/project.yml': manifest('alpha', 'Alpha', 'research')
        });
        const hub = plantHub(
            join(repo, 'hubs', 'main'),
            'portfolio_deck: { root: repo, path: deck }\n',
            'hub'
        );
        const got = read(hub, [{ name: 'repo', dir: repo }]);

        expect(
            got.snapshot.findings.filter((one) => one.file.startsWith(join(repo, 'deck')))
        ).toEqual([]);
    });

    it("governs the manifest of each project read outside its hub's folder by the project form, by its path in its workspace folder", () => {
        const repo = plantScratch('oculus-workspace-manifests-', {
            'projects/ideas/alpha/project.yml': manifest('alpha', 'Alpha', 'research'),
            'tools/beta/.oculus/project.yml': manifest('beta', 'Beta', 'research')
        });
        const got = read(plantedHub(), [{ name: 'repo', dir: repo }]);
        const rule = got.schemas.rules.find((one) => one.name === 'manifest');

        expect(rule?.roots?.repo).toEqual(
            expect.arrayContaining([
                'projects/ideas/alpha/project.yml',
                'tools/beta/.oculus/project.yml'
            ])
        );
    });

    it('is the hub its hub: names, for a project outside every hub', () => {
        const hub = plantedHub();
        const other = plantHub(plantScratch('oculus-workspace-other-', {}));
        const dir = plantedFolder('named', 'hub: other\n');
        const got = read(hub, [{ name: 'named', dir }], [{ name: 'other', dir: other }]);

        expect(idsOf(got)).toEqual(['hub:site', 'hub:spark', 'other:named']);
        expect(findingsIn(got, dir)).toEqual([]);
    });

    it('is no hub, with a finding naming the file and the hub, for a hub: naming no hub', () => {
        const hub = plantedHub();
        const dir = plantedFolder('wrong', 'hub: nosuch\n');
        const got = read(hub, [{ name: 'wrong', dir }]);
        const file = join(dir, 'project.yml');

        expect(idsOf(got)).toEqual(['hub:site', 'hub:spark']);
        expect(got.snapshot.findings.filter((one) => one.file === file)).toEqual([
            {
                file,
                key: 'hub',
                message: findingText(CATALOG, 'findings.manifests.hub_unknown', file, 'nosuch')
            }
        ]);
    });

    it('is the inner hub for a project with no hub: in the folder of a hub inside a hub', () => {
        const hub = plantedHub();
        const inner = plantHub(join(hub, 'inner'));
        plantFile(inner, 'work/q/project.yml', manifest('q', 'Q', 'research'));
        const got = read(hub, [], [{ name: 'inner', dir: inner }]);

        expect(idsOf(got)).toEqual(['hub:site', 'hub:spark', 'inner:q']);
        expect(got.snapshot.entities.projects['inner:q'].folder).toBe('work/q');
        expect(findingsIn(got, inner)).toEqual([]);
    });

    it('is no hub with no primary, for a project outside every hub', () => {
        const hub = plantedHub();
        const dir = plantedFolder('tool');
        const got = read(hub, [{ name: 'tool', dir }], [], null);

        expect(idsOf(got)).toEqual(['hub:site', 'hub:spark', 'tool:tool']);
        expect(got.snapshot.entities.projects['tool:tool'].file).toBe(join(dir, 'project.yml'));
    });
});

describe('a folder of the workspace that holds a project manifest', () => {
    it('is a project on the board its tier names when it lies inside the hub', () => {
        const hub = plantedHub({
            'tools/oculus/.oculus/project.yml': manifest('oculus', 'Oculus', 'personal')
        });
        const dir = join(hub, 'tools', 'oculus');
        const got = read(hub, [{ name: 'oculus', dir }]);

        expect(idsOf(got)).toEqual(['hub:oculus', 'hub:site', 'hub:spark']);
        expect(got.snapshot.entities.projects['hub:oculus']).toMatchObject({
            title: 'Oculus',
            tier: 'personal',
            file: join(dir, '.oculus', 'project.yml'),
            folder: 'tools/oculus'
        });
        const board = boardItems(got.snapshot, presetFor('personal', settings(hub).config));
        expect(board.map((one) => one.id).sort()).toEqual(['hub:oculus', 'hub:site']);
        expect(findingsIn(got, dir)).toEqual([]);
    });

    it.each([
        ['named directly', false],
        ['named through a link', true]
    ])(
        "is the hub's one project, read once, when the hub's walk meets it first, the folder %s",
        (_name, linked) => {
            const hub = plantedHub();
            const dir = join(hub, 'side-projects', 'site');
            const link = join(scratchDir('oculus-workspace-link-'), 'site-link');
            symlinkSync(dir, link);
            const got = read(hub, [{ name: 'website', dir: linked ? link : dir }]);

            expect(idsOf(got)).toEqual(['hub:site', 'hub:spark']);
            expect(got.snapshot.entities.projects['hub:site'].workspaceFolder).toBeUndefined();
            expect(got.snapshot.entities.projects['hub:site'].folder).toBe('side-projects/site');
            expect(got.open.roots.map((one) => one.key)).toEqual(['hub', 'website']);
            expect(findingsIn(got, dir)).toEqual([]);
        }
    );

    it("is a project when it holds the hub and a manifest at its top, and the hub's projects are each read once", () => {
        const holder = plantScratch('oculus-workspace-holder-', {
            'project.yml': manifest('holder', 'Holder', 'personal'),
            ...Object.fromEntries(
                Object.entries(HUB_FILES).map(([path, text]) => [`hub/${path}`, text])
            )
        });
        const hub = plantHub(join(holder, 'hub'));
        const got = read(hub, [{ name: 'holder', dir: holder }]);

        expect(idsOf(got)).toEqual(['hub:holder', 'hub:site', 'hub:spark']);
        expect(got.snapshot.entities.projects['hub:holder']).toMatchObject({
            file: join(holder, 'project.yml'),
            workspaceFolder: { root: 'holder', dir: holder }
        });
        expect(new Set(filesOf(got)).size).toBe(filesOf(got).length);
        expect(findingsIn(got, holder)).toEqual([]);
    });

    it("is the second hub's project alone when it lies in that hub's folder", () => {
        const hub = plantedHub();
        const lab = plantHub(
            plantScratch('oculus-workspace-lab-', {
                'side-projects/kit/.oculus/project.yml': manifest('kit', 'Kit', 'personal')
            })
        );
        const dir = join(lab, 'side-projects', 'kit');
        const got = read(hub, [{ name: 'kit-folder', dir }], [{ name: 'lab', dir: lab }]);

        expect(idsOf(got)).toEqual(['hub:site', 'hub:spark', 'lab:kit']);
        expect(got.snapshot.entities.projects['lab:kit'].workspaceFolder).toBeUndefined();
        expect(findingsIn(got, dir)).toEqual([]);
    });
});

describe('the rules a folder file is checked by', () => {
    /** The keys the editor marks in the file `path` of the hub when it holds `text`. */
    const marked = (got: Read, path: string, text: string): string[] => {
        const name = schemaFor(got.schemas, 'hub', path) ?? '';
        const doc = { name, file: path, text };
        expect(Object.keys(got.schemas.texts)).toContain(name);
        return checkDocument(doc, got.schemas.texts, createChecker(), CATALOG).map(
            (one) => one.key
        );
    };
    const got = (): Read => read(plantedHub(), []);

    it.each([
        {
            row: 'a hub, with its repository',
            text:
                'collection: hubs\nid: hub\ntitle: Hub\nnote: Mine\n' +
                'repository: { url: https://a.org/b, visibility: private, topics: [x] }\n',
            keys: []
        },
        {
            row: 'a hub with a key of a project',
            text: 'collection: hubs\nid: hub\ntitle: Hub\nstage: idea\n',
            keys: ['stage']
        },
        {
            row: 'an entry of a registry, keyed by id',
            text: 'collection: organisations\nid: ut\nname: UT\nkind: university\nhub: hub\n',
            keys: []
        },
        {
            row: 'an entry that leaves out a field its collection requires',
            text: 'collection: organisations\nid: ut\nname: UT\n',
            keys: ['kind']
        },
        {
            row: 'a project that names its collection',
            text: `collection: projects\n${manifest('p', 'P', 'research')}`,
            keys: []
        },
        {
            row: 'a project that names none and has no stage',
            text: 'id: p\ntitle: P\ntier: research\n',
            keys: ['stage']
        },
        {
            row: 'a collection the hub does not list',
            text: 'collection: nowhere\nid: p\n',
            keys: ['collection']
        }
    ])('are those of the record it says it is: $row', ({ text, keys }) => {
        expect(marked(got(), 'any/project.yml', text)).toEqual(keys);
    });

    it('reach an entry of the hub whose folder lies outside the hub', () => {
        const folder = plantScratch('oculus-workspace-entry-', {
            'ut/project.yml': 'collection: organisations\nid: ut\nname: UT\n'
        });
        const held = read(plantedHub(), [{ name: 'network', dir: folder }]);
        expect(schemaFor(held.schemas, 'network', 'ut/project.yml')).toBe('manifest');
        const found = held.snapshot.findings.filter((one) => one.file.startsWith(folder));
        expect(found.map((one) => one.key)).toEqual(['kind']);
    });
});

describe('the validators the hubs of a workspace share', () => {
    /** A checker that notes each validator it answers, by schema text, in `answered`. */
    function noted(answered: Map<string, unknown>): Checker {
        const checker = createChecker();
        return {
            validator(text) {
                const validate = checker.validator(text);
                answered.set(text, validate);
                return validate;
            },
            dropUnused: () => {
                checker.dropUnused();
            }
        };
    }

    it('are compiled once while no schema changes, and dropped once no hub uses them', () => {
        const hub = plantedHub();
        const other = plantHub(
            plantScratch('oculus-workspace-second-', {
                'projects/lone/project.yml': manifest('lone', 'Lone', 'research')
            })
        );
        const answered = new Map<string, unknown>();
        const checker = noted(answered);
        const both = (): Map<string, unknown> => {
            answered.clear();
            read(hub, [], [{ name: 'other', dir: other }], 'hub', checker);
            return new Map(answered);
        };
        const alone = (): Map<string, unknown> => {
            answered.clear();
            read(hub, [], [], 'hub', checker);
            return new Map(answered);
        };

        const first = both();
        const second = both();
        const single = alone();
        const own = [...first.keys()].filter((text) => !single.has(text));
        expect(own.length).toBeGreaterThan(0);
        expect([...second.keys()]).toEqual([...first.keys()]);
        for (const [text, validate] of second) expect(validate).toBe(first.get(text));

        const again = both();
        for (const text of own) expect(again.get(text)).not.toBe(first.get(text));
    });
});
