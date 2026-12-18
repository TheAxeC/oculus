// Layer 1, data tests. The walk of a workspace for records (readHubRecords through buildHubs and
// buildOneHub) against a synthetic hub in a temporary directory, under G32. Nothing outside it is
// read or written. A record is any folder holding a project.yml at its top or a
// .oculus/project.yml, wherever it lies in the hub's folder or a workspace folder; its `id:` is its
// id, its `collection:` its collection (none for a project), and a project's own `tier` and
// `stage` say where it is shown. A project with no folder is a row of the projects file.
// @module-tag slow: its slowest case takes 664 ms in a run of its own, and its cases time out under
// the load of a full run.

import { symlinkSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect } from 'vitest';
import { readOtherHub } from '../../../../src/lib/data/index.ts';
import { buildHubs } from '../../../../src/lib/server/root/watch/build.ts';
import { engineDir, loadConfig, textCatalog } from '../../../../src/lib/data/sources/config.ts';
import { findingText } from '../../../../src/lib/data/helpers/finding-text.ts';
import { createChecker } from '../../../../src/lib/data/snapshot/schema/check.ts';
import { folderGlobs } from '../../../../src/lib/data/sources/documents/folder-globs.ts';
import type { Snapshot } from '../../../../src/lib/data/model/index.ts';
import type { OpenWorkspace } from '../../../../src/lib/server/files/workspace/open.ts';
import { primaryConfig } from '../../../../src/lib/server/files/roots.ts';
import { boardItems } from '../../../../src/lib/state/boards/board/items.ts';
import { presetFor } from '../../../../src/lib/state/boards/board/presets.ts';
import { it, plantFile, plantScratch } from '../../../fixtures/scratch.ts';
import { plantHub, workspaceWith, type FolderSpec } from '../../../fixtures/hubs/workspace.ts';

const MERGED = loadConfig(engineDir()).config;

/**
 * The portfolio the watcher builds over the primary `hub` of the workspace `open`, read with the
 * settings `merged`, and the second hub `lab` when there is one.
 */
function built(
    hub: string,
    merged: Record<string, unknown>,
    open: OpenWorkspace,
    lab: string | null
): Snapshot {
    const portfolio = primaryConfig(merged, open);
    const others =
        lab === null
            ? []
            : [
                  readOtherHub(
                      { key: 'lab', dir: lab },
                      loadConfig(engineDir(), { hub: lab }),
                      portfolio
                  )
              ];
    const order = open.folders.map((one) => one.name);
    const primary = { key: 'hub', dir: hub, portfolio, workspace: null };
    const read = { primary, others, config: portfolio, order, self: '' };
    return buildHubs(read, 0, createChecker(), null, folderGlobs()).snapshot;
}

/** A project's manifest: its id, tier and stage, and `extra` lines after them. */
const project = (id: string, tier = 'research', stage = 'nascent', extra = ''): string =>
    `id: ${id}\ntier: ${tier}\nstage: ${stage}\n${extra}`;

/** The hub every row is read over: two registries at oculus's own paths, and three projects. */
const HUB_FILES: Record<string, string> = {
    '.oculus/data/research/venues.yml':
        'entries:\n  - { id: jmlr, name: Journal of Machine Learning }\n',
    '.oculus/data/people/people.yml': 'entries:\n  - { key: rivera, name: Ana Rivera }\n',
    'projects/ideas/tensor-spark/project.yml': project(
        'tensor-spark',
        'research',
        'nascent',
        'title: Tensor spark\n'
    ),
    'projects/ideas/beta/project.yml': project('beta', 'research', 'nascent', 'title: Beta\n'),
    'projects/active/loewner/project.yml': project(
        'loewner',
        'research',
        'exploring',
        'title: Loewner layers\n'
    )
};

/** A workspace folder's manifest: a personal project with a venue, a collaborator and a link. */
const PERSONAL =
    'id: alpha\ntitle: Alpha\ntier: personal\nstage: building\nstatus:\n  chips: []\nlinks: [https://example.org]\nvenue: jmlr\ncollaborators: [rivera]\n';

const NESTED_FILE = '.oculus/project.yml';
const TOP_FILE = 'project.yml';

/** The projects file of a hub, at the path oculus's collections list gives it. */
const PROJECTS_FILE = '.oculus/data/projects/projects.yml';

/** The funding file of a hub, at the path oculus's collections list gives it. */
const FUNDING_FILE = '.oculus/data/academic/funding.yml';

/** The events file of a hub, at the path oculus's collections list gives it. */
const EVENTS_FILE = '.oculus/data/academic/events.yml';

/** The ids of the hub's own projects. */
const HUB_IDS = ['hub:beta', 'hub:loewner', 'hub:tensor-spark'];

/** Where a row's folders are. */
type Places = {
    /** The repository folder. */
    repo: string;
    /** The folder the repository folder lies in. */
    parent: string;
    hub: string;
    /** A symbolic link to the repository folder. */
    repoLink: string;
};

type Row = {
    name: string;
    /** The folders of the workspace besides the hub, which is its primary. */
    entries?: (at: Places) => FolderSpec[];
    /** The workspace folder's manifest, or null for a folder with none. */
    manifest?: string | null;
    /** Where the folder's manifest lies, `nested` (`.oculus/project.yml`) unless a row says. */
    placement?: 'top' | 'nested' | 'both';
    /** Files of the hub besides HUB_FILES. */
    hub?: Record<string, string>;
    /** Made after the folders are planted: a link, for a row about links. */
    setup?: (at: Places) => void;
    /** Whether the workspace lists a second hub `lab`, a copy of the hub's files. */
    second?: boolean;
    check: (read: Read) => void;
};

/** What a row is read into: the snapshot of the build and the places of the row. */
type Read = { snapshot: Snapshot; at: Places };

/** A `.git/config` in a folder whose `origin` is this address. */
function origin(dir: string, url: string): void {
    plantFile(dir, '.git/config', `[remote "origin"]\n\turl = ${url}\n`);
}

/** The folder `alpha` of the workspace, the repository. */
const entry = (at: Places): FolderSpec[] => [{ name: 'alpha', dir: at.repo }];

/** The ids of the projects a read holds. */
const idsOf = (read: Read): string[] => Object.keys(read.snapshot.entities.projects).sort();

/** The ids the hub holds besides these, sorted. */
const withHub = (...ids: string[]): string[] =>
    [...HUB_IDS, ...ids.map((id) => `hub:${id}`)].sort();

/** The messages of the findings on `key` of a file that ends with `file`. */
function findingsOn(read: Read, key: string, file = ''): string[] {
    return read.snapshot.findings
        .filter((one) => one.key === key && one.file.endsWith(file))
        .map((one) => one.message);
}

/** The sentence a finding of the reader says, with its placeholders filled. */
function said(key: string, ...values: (string | number)[]): string {
    return findingText(textCatalog(MERGED), `findings.manifests.${key}`, ...values);
}

/** The keys of the entries of a collection of a read, sorted. */
function entryKeys(read: Read, collection: string): string[] {
    const held = read.snapshot.entities.collections[`hub:${collection}`] as
        { entries: { fields: Record<string, unknown> }[] } | undefined;
    return (held?.entries ?? []).map((one) => String(one.fields.key)).sort();
}

/** A file of the hub written in a row. */
function plain(...files: [string, string][]): Record<string, string> {
    return Object.fromEntries(files);
}

const ROWS: Row[] = [
    {
        name: "projects anywhere in the hub's folder, each with its own tier and stage",
        hub: plain(
            ['projects/x/a/project.yml', project('a', 'research', 'nascent', 'title: A\n')],
            ['projects/b/project.yml', project('b', 'research', 'published', 'title: B\n')],
            [
                'side-projects/c/project.yml',
                project('c', 'personal', 'building', 'title: C\nstatus:\n  chips: []\n')
            ]
        ),
        check: (read) => {
            const { projects } = read.snapshot.entities;
            expect(idsOf(read)).toEqual(withHub('a', 'b', 'c'));
            expect(projects['hub:a']).toMatchObject({
                tier: 'research',
                stage: 'nascent',
                folder: 'projects/x/a',
                file: join(read.at.hub, 'projects/x/a/project.yml')
            });
            expect(projects['hub:b']).toMatchObject({ tier: 'research', stage: 'published' });
            expect(projects['hub:c']).toMatchObject({
                tier: 'personal',
                stage: 'building',
                chips: []
            });
        }
    },
    {
        name: 'a folder with no manifest as a folder with no record of its own, and a project below it',
        hub: plain(['projects/ideas/d/e/project.yml', project('e')]),
        check: (read) => {
            expect(idsOf(read)).toEqual(withHub('e'));
            expect(read.snapshot.entities.projects['hub:e'].folder).toBe('projects/ideas/d/e');
        }
    },
    {
        name: "a record's folder inside another record's folder as no record, and a link to a project folder not entered",
        hub: plain(
            ['projects/active/f/project.yml', project('f')],
            ['projects/active/f/code/project.yml', project('g')],
            ['projects/active/f/sub/project.yml', project('h')]
        ),
        setup: (at) => {
            symlinkSync(join(at.hub, 'projects/ideas/beta'), join(at.hub, 'projects/ideas/linked'));
        },
        check: (read) => {
            expect(idsOf(read)).toEqual(withHub('f'));
        }
    },
    {
        name: 'a dot folder and node_modules as folders the walk does not enter',
        hub: plain(
            ['projects/ideas/.hidden/project.yml', project('hidden')],
            ['projects/ideas/node_modules/pkg/project.yml', project('pkg')]
        ),
        check: (read) => {
            expect(idsOf(read)).toEqual(withHub());
        }
    },
    {
        name: 'two folders holding one id as one project, the first the walk meets, and one finding naming both files',
        hub: plain(
            [
                'projects/archive/old/z/project.yml',
                project('z', 'research', 'stopped', 'title: First\n')
            ],
            ['projects/ideas/z/project.yml', project('z', 'research', 'nascent', 'title: Second\n')]
        ),
        check: (read) => {
            expect(idsOf(read)).toEqual(withHub('z'));
            expect(read.snapshot.entities.projects['hub:z'].title).toBe('First');
            expect(findingsOn(read, 'id')).toEqual([
                said(
                    'id_twice',
                    'projects/archive/old/z/project.yml',
                    'projects/ideas/z/project.yml',
                    'z'
                )
            ]);
            expect(findingsOn(read, 'id', 'projects/ideas/z/project.yml')).toHaveLength(1);
        }
    },
    {
        name: 'a project.yml with no id as no record and the finding that it has no id',
        hub: plain(['projects/ideas/n/project.yml', 'tier: research\nstage: nascent\ntitle: N\n']),
        check: (read) => {
            expect(idsOf(read)).toEqual(withHub());
            expect(findingsOn(read, 'id', 'projects/ideas/n/project.yml')).toEqual([
                said('no_id', 'projects/ideas/n/project.yml')
            ]);
        }
    },
    {
        name: 'a project.yml whose id holds a slash as no record and a finding naming the id',
        hub: plain(['projects/ideas/s/project.yml', project('a/b')]),
        check: (read) => {
            expect(idsOf(read)).toEqual(withHub());
            expect(findingsOn(read, 'id', 'projects/ideas/s/project.yml')).toEqual([
                said('id_unusable', 'projects/ideas/s/project.yml', '"a/b"')
            ]);
        }
    },
    {
        name: 'a project.yml whose id is the number 2026 as no record and a finding naming the id',
        hub: plain(['projects/ideas/m/project.yml', project('2026')]),
        check: (read) => {
            expect(idsOf(read)).toEqual(withHub());
            expect(findingsOn(read, 'id', 'projects/ideas/m/project.yml')).toEqual([
                said('id_unusable', 'projects/ideas/m/project.yml', '2026')
            ]);
        }
    },
    {
        name: 'a project.yml whose id is not its folder name as the record of its id, with no finding',
        hub: plain([
            'projects/ideas/y/project.yml',
            project('x', 'research', 'nascent', 'title: X\n')
        ]),
        check: (read) => {
            expect(idsOf(read)).toEqual(withHub('x'));
            expect(read.snapshot.entities.projects['hub:x'].folder).toBe('projects/ideas/y');
            expect(read.snapshot.findings.filter((one) => one.file.includes('/y/'))).toEqual([]);
        }
    },
    {
        name: 'a funding folder naming its collection as an entry of the funding collection beside its rows',
        hub: plain(
            [
                FUNDING_FILE,
                'entries:\n  - { key: a, title: A, status: planned }\n  - { key: b, title: B, status: planned }\n'
            ],
            [
                'funding/2026-x/project.yml',
                'id: x\ncollection: funding\ntitle: X\nstatus: planned\n'
            ],
            [
                'funding/2026-y/project.yml',
                'id: y\ncollection: funding\ntitle: Y\nstatus: planned\n'
            ]
        ),
        check: (read) => {
            expect(entryKeys(read, 'funding')).toEqual(['a', 'b', 'x', 'y']);
            expect(idsOf(read)).toEqual(withHub());
            expect(read.snapshot.findings.filter((one) => one.file.includes('/funding/'))).toEqual(
                []
            );
        }
    },
    {
        name: 'an event to present with no folder as a finding, and one with a folder as none',
        hub: plain(
            [
                EVENTS_FILE,
                'entries:\n  - { key: talk, title: Talk, role: present, status: upcoming }\n  - { key: went, title: Went, role: present, status: completed }\n  - { key: seen, title: Seen, role: attend, status: planned }\n'
            ],
            [
                'talks/poster/project.yml',
                'id: poster\ncollection: events\ntitle: Poster\nrole: present\nstatus: planned\n'
            ]
        ),
        check: (read) => {
            expect(entryKeys(read, 'events')).toEqual(['poster', 'seen', 'talk', 'went']);
            expect(findingsOn(read, 'entries[0]', EVENTS_FILE)).toEqual([
                findingText(textCatalog(MERGED), 'findings.collections.entry_no_folder', 'talk')
            ]);
            expect(
                read.snapshot.findings.filter(
                    (one) => one.file.endsWith(EVENTS_FILE) || one.file.includes('/talks/')
                )
            ).toHaveLength(1);
        }
    },
    {
        name: 'a folder naming a collection the hub does not list as no record and a finding naming it',
        hub: plain(['grants/g/project.yml', 'id: g\ncollection: nosuch\ntitle: G\n']),
        check: (read) => {
            expect(idsOf(read)).toEqual(withHub());
            expect(findingsOn(read, 'collection', 'grants/g/project.yml')).toEqual([
                said('collection_unlisted', 'grants/g/project.yml', 'nosuch')
            ]);
        }
    },
    {
        name: 'a row of the projects file as a project with no folder, on the board of its tier',
        hub: plain([
            PROJECTS_FILE,
            `entries:\n  - { id: rowed, title: Rowed, tier: personal, stage: building }\n`
        ]),
        check: (read) => {
            const rowed = read.snapshot.entities.projects['hub:rowed'];
            expect(idsOf(read)).toEqual(withHub('rowed'));
            expect(rowed).toMatchObject({ title: 'Rowed', tier: 'personal', stage: 'building' });
            const board = boardItems(read.snapshot, presetFor('personal', MERGED));
            expect(board.map((one) => one.id)).toContain('hub:rowed');
            expect(
                read.snapshot.findings.filter((one) => one.file.endsWith(PROJECTS_FILE))
            ).toEqual([]);
        }
    },
    {
        name: 'a row of the projects file and a folder of its id as the row, with the finding on the folder',
        hub: plain([
            PROJECTS_FILE,
            'entries:\n  - { id: beta, title: Row beta, tier: research, stage: nascent }\n'
        ]),
        check: (read) => {
            expect(idsOf(read)).toEqual(withHub());
            expect(read.snapshot.entities.projects['hub:beta'].title).toBe('Row beta');
            expect(findingsOn(read, 'id', 'projects/ideas/beta/project.yml')).toEqual([
                said(
                    'id_twice',
                    `${PROJECTS_FILE} entries[0]`,
                    'projects/ideas/beta/project.yml',
                    'beta'
                )
            ]);
        }
    },
    {
        name: 'a manifest whose tier is no word of tiers as a project with no tier and a finding naming the word',
        hub: plain([
            'projects/ideas/u/project.yml',
            project('u', 'projects', 'nascent', 'title: U\n')
        ]),
        check: (read) => {
            expect(read.snapshot.entities.projects['hub:u'].tier).toBeUndefined();
            const found = findingsOn(read, 'tier', 'projects/ideas/u/project.yml');
            expect(found).toHaveLength(1);
            expect(found[0]).toContain('projects');
        }
    },
    {
        name: 'a manifest with no tier as a project with no tier and a finding on the key',
        hub: plain(['projects/ideas/n/project.yml', 'id: n\nstage: nascent\ntitle: N\n']),
        check: (read) => {
            expect(read.snapshot.entities.projects['hub:n'].tier).toBeUndefined();
            expect(findingsOn(read, 'tier', 'projects/ideas/n/project.yml')).toHaveLength(1);
        }
    },
    {
        name: 'a repository whose manifest says personal as a personal project of the primary hub, with its links',
        entries: entry,
        manifest: PERSONAL,
        check: (read) => {
            const alpha = read.snapshot.entities.projects['hub:alpha'];
            expect(alpha).toMatchObject({
                id: 'hub:alpha',
                tier: 'personal',
                stage: 'building',
                chips: [],
                links: ['https://example.org'],
                folder: read.at.repo,
                workspaceFolder: { root: 'alpha', dir: read.at.repo },
                deck: 'present',
                venueId: 'hub:jmlr',
                collaborators: ['hub:rivera']
            });
            expect(alpha.root).toBe('hub');
            expect(alpha.file).toBe(join(read.at.repo, NESTED_FILE));
            expect(idsOf(read)).toEqual(withHub('alpha'));
        }
    },
    {
        name: 'a repository whose manifest says software as a software project',
        entries: entry,
        manifest: project('alpha', 'software', 'in-prep', 'title: Alpha\n'),
        check: (read) => {
            expect(read.snapshot.entities.projects['hub:alpha']).toMatchObject({
                tier: 'software',
                stage: 'in-prep',
                workspaceFolder: { root: 'alpha', dir: read.at.repo }
            });
        }
    },
    {
        name: 'a top project.yml in one folder and a .oculus/project.yml in another as two projects with no finding',
        hub: plain(
            ['side-projects/a/project.yml', project('a', 'personal', 'nascent', 'title: A\n')],
            [
                'side-projects/b/.oculus/project.yml',
                project('b', 'personal', 'nascent', 'title: B\n')
            ]
        ),
        check: (read) => {
            const { projects } = read.snapshot.entities;
            expect(idsOf(read)).toEqual(withHub('a', 'b'));
            expect(projects['hub:a'].file).toBe(join(read.at.hub, 'side-projects/a', TOP_FILE));
            expect(projects['hub:b'].file).toBe(join(read.at.hub, 'side-projects/b', NESTED_FILE));
            expect(projects['hub:b'].folder).toBe('side-projects/b');
            expect(
                read.snapshot.findings.filter((one) => one.file.includes('side-projects'))
            ).toEqual([]);
        }
    },
    {
        name: 'a workspace folder holding only a top project.yml as the project of its id',
        entries: entry,
        manifest: PERSONAL,
        placement: 'top',
        check: (read) => {
            const alpha = read.snapshot.entities.projects['hub:alpha'];
            expect(alpha).toMatchObject({
                id: 'hub:alpha',
                tier: 'personal',
                workspaceFolder: { root: 'alpha', dir: read.at.repo }
            });
            expect(alpha.file).toBe(join(read.at.repo, TOP_FILE));
            expect(findingsOn(read, '', 'alpha/project.yml')).toEqual([]);
        }
    },
    {
        name: 'a workspace folder holding both files as the project of its top file, with one finding naming both',
        entries: entry,
        manifest: PERSONAL,
        placement: 'both',
        check: (read) => {
            const alpha = read.snapshot.entities.projects['hub:alpha'];
            const top = join(read.at.repo, TOP_FILE);
            const nested = join(read.at.repo, NESTED_FILE);
            expect(alpha.title).toBe('Alpha');
            expect(alpha.file).toBe(top);
            expect(findingsOn(read, '', nested)).toEqual([said('both_files', top, nested)]);
            expect(read.snapshot.findings.filter((one) => one.file === top)).toEqual([]);
        }
    },
    {
        name: "a hub's own .oculus/project.yml as no project, with the projects below it read",
        hub: plain([
            '.oculus/project.yml',
            project('the-hub', 'research', 'nascent', 'title: The hub\n')
        ]),
        check: (read) => {
            expect(idsOf(read)).toEqual(withHub());
            expect(
                Object.values(read.snapshot.entities.projects).map((one) => one.title)
            ).not.toContain('The hub');
        }
    },
    {
        name: 'a folder with no manifest, and one whose directory is not on this machine, as no project and no finding',
        entries: (at) => [
            { name: 'alpha', dir: at.repo },
            { name: 'gone', dir: join(at.repo, 'nowhere') }
        ],
        manifest: null,
        check: (read) => {
            expect(idsOf(read)).toEqual(withHub());
            expect(findingsOn(read, 'alpha')).toEqual([]);
            expect(findingsOn(read, 'gone')).toEqual([]);
        }
    },
    {
        name: 'a folder outside every hub as a project of the primary hub alone, never of a second hub',
        entries: entry,
        manifest: PERSONAL,
        second: true,
        check: (read) => {
            const labs = HUB_IDS.map((id) => id.replace('hub:', 'lab:'));
            expect(idsOf(read)).toEqual([...HUB_IDS, 'hub:alpha', ...labs].sort());
        }
    },
    {
        name: 'one directory under two names, or under a name and a link, as one project read under the first name',
        entries: (at) => [
            { name: 'alpha', dir: at.repo },
            { name: 'alpha2', dir: at.repo },
            { name: 'alpha3', dir: at.repoLink }
        ],
        manifest: PERSONAL,
        check: (read) => {
            expect(idsOf(read)).toEqual(withHub('alpha'));
        }
    },
    {
        name: 'a workspace folder inside another as its records read once',
        entries: (at) => [
            { name: 'outer', dir: at.parent },
            { name: 'alpha', dir: at.repo }
        ],
        manifest: PERSONAL,
        check: (read) => {
            expect(idsOf(read)).toEqual(withHub('alpha'));
            expect(read.snapshot.findings.filter((one) => one.key === 'id')).toEqual([]);
        }
    },
    {
        name: 'a folder holding .oculus/config.yml inside a workspace folder as a folder walked through, its records found',
        entries: (at) => [{ name: 'outer', dir: at.parent }],
        manifest: null,
        setup: (at) => {
            plantFile(at.parent, 'inner-hub/.oculus/config.yml', '{}\n');
            plantFile(at.parent, 'inner-hub/work/p/project.yml', project('p'));
        },
        check: (read) => {
            expect(idsOf(read)).toEqual(withHub('p'));
            expect(read.snapshot.entities.projects['hub:p'].file).toBe(
                join(read.at.parent, 'inner-hub/work/p/project.yml')
            );
        }
    },
    {
        name: "a workspace folder holding the id of a hub project as the hub's project, with one finding naming both manifests",
        entries: entry,
        manifest: PERSONAL,
        hub: plain([
            'projects/ideas/alpha/project.yml',
            project('alpha', 'research', 'nascent', 'title: Hub alpha\n')
        ]),
        check: (read) => {
            const alpha = read.snapshot.entities.projects['hub:alpha'];
            expect(alpha.workspaceFolder).toBeUndefined();
            expect(alpha.folder).toBe('projects/ideas/alpha');
            expect(findingsOn(read, 'id', join(read.at.repo, NESTED_FILE))).toEqual([
                said(
                    'id_twice',
                    'projects/ideas/alpha/project.yml',
                    join(read.at.repo, NESTED_FILE),
                    'alpha'
                )
            ]);
        }
    },
    {
        name: 'a hub project that names the repository in related and waiting-on without a finding',
        entries: entry,
        manifest: PERSONAL,
        hub: plain([
            'projects/active/loewner/project.yml',
            project(
                'loewner',
                'research',
                'exploring',
                'title: Loewner layers\nrelated: [alpha]\nwaiting-on: [alpha]\n'
            )
        ]),
        check: (read) => {
            expect(findingsOn(read, 'related')).toEqual([]);
            expect(findingsOn(read, 'waiting-on')).toEqual([]);
            expect(read.snapshot.entities.projects['hub:loewner']).toMatchObject({
                relatedIds: ['hub:alpha'],
                waitingOn: ['hub:alpha']
            });
        }
    },
    {
        name: 'a project folder that holds a code folder as having a code folder, and one that holds a file named code or nothing as having none',
        hub: plain(
            ['side-projects/p/project.yml', project('p', 'personal', 'exploring')],
            ['side-projects/p/code/main.py', 'print(1)\n'],
            ['side-projects/q/project.yml', project('q', 'personal', 'exploring')],
            ['side-projects/q/code', 'a file, not a folder\n'],
            ['side-projects/r/project.yml', project('r', 'personal', 'exploring')]
        ),
        check: (read) => {
            const { 'hub:p': p, 'hub:q': q, 'hub:r': r } = read.snapshot.entities.projects;
            expect(p.codeFolder).toBe(true);
            expect(q.codeFolder).toBeUndefined();
            expect(r.codeFolder).toBeUndefined();
        }
    },
    {
        name: "a workspace folder whose repository's origin is a hub project's repository url, as that project's clone: one project, the hub's, and no finding",
        entries: entry,
        placement: 'top',
        hub: plain([
            'side-projects/p/project.yml',
            project(
                'p',
                'personal',
                'exploring',
                'repository:\n  url: https://github.com/theaxec/p\n'
            )
        ]),
        setup: (at) => origin(at.repo, 'git@github.com:TheAxeC/p.git'),
        check: (read) => {
            expect(idsOf(read)).toEqual(withHub('p'));
            expect(read.snapshot.entities.projects['hub:p'].folder).toBe('side-projects/p');
            expect(read.snapshot.findings.filter((one) => one.file.includes('alpha'))).toEqual([]);
            expect(read.snapshot.findings.filter((one) => one.key === 'id')).toEqual([]);
        }
    },
    {
        name: "a workspace folder whose repository's origin is no project's url, as a project of its own",
        entries: entry,
        placement: 'top',
        hub: plain([
            'side-projects/p/project.yml',
            project(
                'p',
                'personal',
                'exploring',
                'repository:\n  url: https://github.com/theaxec/p\n'
            )
        ]),
        setup: (at) => origin(at.repo, 'https://github.com/theaxec/other'),
        check: (read) => {
            expect(idsOf(read)).toEqual(withHub('alpha', 'p'));
        }
    },
    {
        name: "a folder whose repository's origin is another project's url, as that project's clone",
        hub: plain(
            [
                'side-projects/p/project.yml',
                project(
                    'p',
                    'personal',
                    'exploring',
                    'repository:\n  url: ssh://git@github.com/theaxec/p\n'
                )
            ],
            ['side-projects/c/project.yml', project('c', 'personal', 'exploring')],
            [
                'side-projects/c/.git/config',
                '[remote "origin"]\n\turl = https://github.com/TheAxeC/p.git\n'
            ]
        ),
        check: (read) => {
            expect(idsOf(read)).toEqual(withHub('p'));
            expect(read.snapshot.findings.filter((one) => one.file.includes('/c/'))).toEqual([]);
        }
    },
    {
        name: 'two folders that are clones of each other as one project, the first',
        hub: plain(
            [
                'side-projects/a/project.yml',
                project(
                    'a',
                    'personal',
                    'exploring',
                    'repository:\n  url: https://example.org/o/r\n'
                )
            ],
            ['side-projects/a/.git/config', '[remote "origin"]\n\turl = https://example.org/o/r\n'],
            [
                'side-projects/b/project.yml',
                project(
                    'b',
                    'personal',
                    'exploring',
                    'repository:\n  url: https://example.org/o/r.git\n'
                )
            ],
            ['side-projects/b/.git/config', '[remote "origin"]\n\turl = https://example.org/o/r\n']
        ),
        check: (read) => {
            expect(idsOf(read)).toEqual(withHub('a'));
        }
    },
    {
        name: 'two folders, one a linked worktree of the repository of the other, as one project read from the main checkout',
        hub: plain(
            [
                'side-projects/early/project.yml',
                project(
                    'early',
                    'personal',
                    'exploring',
                    'repository:\n  url: https://example.org/o/p\n'
                )
            ],
            [
                'side-projects/late/project.yml',
                project(
                    'late',
                    'personal',
                    'exploring',
                    'repository:\n  url: https://example.org/o/p\n'
                )
            ],
            [
                'side-projects/late/.git/config',
                '[remote "origin"]\n\turl = https://example.org/o/p\n'
            ],
            ['side-projects/late/.git/worktrees/early/commondir', '../..\n']
        ),
        // The worktree the walk meets first names its folder under the main checkout's .git by
        // its absolute path, as `git worktree add` writes it.
        setup: (at) => {
            const named = join(at.hub, 'side-projects/late/.git/worktrees/early');
            plantFile(at.hub, 'side-projects/early/.git', `gitdir: ${named}\n`);
        },
        check: (read) => {
            expect(idsOf(read)).toEqual(withHub('late'));
            expect(read.snapshot.entities.projects['hub:late'].file).toBe(
                join(read.at.hub, 'side-projects/late/project.yml')
            );
        }
    },
    {
        name: 'a project folder that is not a clone of anything with a repository block, as cloned nowhere until the watcher lists repositories',
        hub: plain([
            'side-projects/q/project.yml',
            project('q', 'personal', 'exploring', 'repository:\n  url: https://example.org/q\n')
        ]),
        check: (read) => {
            expect(read.snapshot.entities.projects['hub:q'].repository).toEqual({
                url: 'https://example.org/q',
                clones: []
            });
        }
    }
];

/** The hub, the repository and the link of a row planted. */
function plant(row: Row): Places {
    const hub = plantScratch('oculus-repository-hub-', { ...HUB_FILES, ...row.hub });
    const manifest = row.manifest === undefined ? PERSONAL : row.manifest;
    const placed: Record<string, string> =
        row.placement === 'top'
            ? { [`alpha/${TOP_FILE}`]: manifest ?? '' }
            : row.placement === 'both'
              ? {
                    [`alpha/${TOP_FILE}`]: manifest ?? '',
                    [`alpha/${NESTED_FILE}`]: project(
                        'alpha',
                        'personal',
                        'nascent',
                        'title: Nested alpha\n'
                    )
                }
              : { [`alpha/${NESTED_FILE}`]: manifest ?? '' };
    const parent = plantScratch(
        'oculus-repository-',
        manifest === null
            ? { 'alpha/README.md': '# alpha\n' }
            : {
                  ...placed,
                  'alpha/present/present.yml': 'slides: []\n',
                  'alpha/README.md': '# alpha\n'
              }
    );
    const at = { repo: join(parent, 'alpha'), parent, hub, repoLink: join(parent, 'repo-link') };
    symlinkSync(at.repo, at.repoLink);
    row.setup?.(at);
    return at;
}

/** A row read the way the watcher reads it: the workspace opened, the folders chosen, the build. */
function read(row: Row): Read {
    const at = plant(row);
    plantHub(at.hub);
    const lab =
        row.second === true ? plantHub(plantScratch('oculus-repository-lab-', HUB_FILES)) : null;
    const folders: FolderSpec[] = [
        { name: 'hub', dir: at.hub },
        ...(lab === null ? [] : [{ name: 'lab', dir: lab }]),
        ...(row.entries?.(at) ?? [])
    ];
    const open = workspaceWith(folders, 'hub').open();
    return { snapshot: built(at.hub, MERGED, open, lab), at };
}

describe("the walk for records and the manifest's own tier and stage", () => {
    it.each(ROWS)('reads $name', (row) => {
        row.check(read(row));
    });
});

/** The snapshot of a build joined with a second hub whose own `.oculus/config.yml` is this text. */
function joinedWith(
    sources: string,
    files: Record<string, string>
): { snapshot: Snapshot; lab: string } {
    const hub = plantScratch('oculus-unnamed-primary-', HUB_FILES);
    plantHub(hub);
    const lab = plantScratch('oculus-unnamed-lab-', {
        '.oculus/config.yml': sources,
        ...files
    });
    const open = workspaceWith(
        [
            { name: 'hub', dir: hub },
            { name: 'lab', dir: lab }
        ],
        'hub'
    ).open();
    return { snapshot: built(hub, MERGED, open, lab), lab };
}

describe('a hub reports only the files its own configuration names', () => {
    const PROJECTS = {
        'one/project.yml': project('one', 'personal', 'exploring', 'title: One\n'),
        'two/project.yml': project('two', 'personal', 'exploring', 'title: Two\n')
    };

    it('raises no finding for a registry, collection or deck it inherits and does not hold', () => {
        const { snapshot, lab } = joinedWith('{}\n', PROJECTS);
        expect(Object.keys(snapshot.entities.projects).sort()).toEqual(
            [...HUB_IDS, 'lab:one', 'lab:two'].sort()
        );
        expect(snapshot.findings.filter((one) => one.file.startsWith(lab))).toEqual([]);
    });

    it('raises the finding for a registry its own collections list names and does not hold', () => {
        const { snapshot, lab } = joinedWith(
            'collections:\n  - { key: venues, file: lists/venues.yml, registry: venues }\n',
            PROJECTS
        );
        expect(
            snapshot.findings
                .filter((one) => one.file.startsWith(lab))
                .map((one) => [one.file.slice(lab.length), one.message])
        ).toEqual([
            ['/lists/venues.yml', 'registry file does not exist'],
            ['/lists/venues.yml', 'collection file does not exist']
        ]);
    });
});
