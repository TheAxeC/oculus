// Layer 4, test helper. The synthetic hub, the deck file and the request every case of the write
// endpoint is made over.
//
// The hub is under the system temporary directory and every path is asserted to be inside it before
// anything is written, the overrides file, the reader's own bookmarks and the change log included,
// so no case of either suite reaches ~/.oculus or the checkout.
//
// It is its own file because the suites are made over it: tests/routes/edit/write.test.ts, which
// is what each write kind answers, tests/routes/edit/undo/undo.test.ts and folder-undo.test.ts,
// which are what taking one of them back writes (`made`, `undone`), and the Settings write suites,
// which read a scratch copy of the engine's config folder (`scratchEngine`) and write a saved
// workspace file under the synthetic hub (`configTarget`), never the checkout's.

import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { expect } from 'vitest';
import { readChanges } from '../../../src/lib/server/core/changes.ts';
import { fsWrites } from '../../../src/lib/server/core/json.ts';
import { mintToken } from '../../../src/lib/server/core/auth.ts';
import { portfolioConfigFrom } from '../../../src/lib/data/index.ts';
import { engineDir, loadConfig } from '../../../src/lib/data/sources/config.ts';
import { folderGlobs } from '../../../src/lib/data/sources/documents/folder-globs.ts';
import { hubPlaces } from '../../../src/lib/data/sources/documents/places.ts';
import type { PortfolioConfig, Project, ProjectPlaces } from '../../../src/lib/data/model/index.ts';
import { handleWrite } from '../../../src/lib/server/edit/writes.ts';
import type { Change, ChangeLog } from '../../../src/lib/server/core/changes.ts';
import type { PrimaryTarget, WriteTarget } from '../../../src/lib/server/edit/writes.ts';
import type { ConfigKeyOutcome } from '../../../src/lib/server/edit/writes/config/config-key.ts';
import { present } from '../../fixtures/present.ts';
import { scratchDir } from '../../fixtures/scratch.ts';
import { demoConfigCopy, engineConfigCopy, engineParses } from '../../fixtures/hubs/engine-load.ts';
import { careerRules } from '../../../src/lib/server/edit/writes/subtasks.ts';
import { fixtureProject } from '../../fixtures/entities-fixture.ts';
import {
    plantHub,
    plantHubRecord,
    plantSaved,
    workspaceWith
} from '../../fixtures/hubs/workspace.ts';
import { hubTargets, primaryConfig } from '../../../src/lib/server/files/roots.ts';

/** The folder of the synthetic hub a new project of the tier `research` is made in. */
export const IDEAS = 'projects/ideas';

export const MANIFEST =
    'id: alpha\ntier: research\nstage: exploring\ntitle: "A title"\nstatus:\n  line: "the line"\n';

/**
 * A collection file and a career file, at the hub paths config/defaults/sources.yml names. The
 * tasks, venues and data files are read with the schemas oculus ships for them: a task is keyed by
 * its `key`, here its title, and the tasks file adds the field `meta`.
 */
const TASKS =
    'title: Tasks\nschema:\n  - { field: meta, type: metalist }\nentries:\n  - key: "Review the draft"\n    title: "Review the draft"\n    status: todo\n    subtasks:\n      - { do: read it }\n\n  - key: "Another task"\n    title: "Another task"\n    status: todo\n';

const VENUES = 'title: Venues\nvenues:\n  - name: Existing Venue\n    id: existing\n';

const DATA =
    'title: Data\ndatasets:\n  - key: mimic-iv\n    retrieval:\n      - { kind: library, call: "curl" }\n';

const CAREER = [
    'title: Career',
    'schema:',
    '  - { field: title, type: text }',
    '  - { field: milestone, type: text }',
    'goal: "Assistant professor"',
    ''
].join('\n');
const RADAR =
    'meta: {}\nschema:\n  - { field: title, type: text, primary_key: true }\nentries:\n  - title: "Paper"\n';
const LEADS = `meta: {}
schema:
  - { field: title, type: text, primary_key: true }
  - { field: status, type: select, options: [open, applied, closed, dismissed, declined] }
  - { field: date, type: date }
  - { field: fit, type: textarea }
entries:
  - title: "Lead"
    status: open
`;
export const TOKEN = mintToken();
const HOST = '127.0.0.1:8791';
const URL_ = `http://${HOST}/api/write`;

/** A new folder `name` inside `parent`, asserted to be inside it before it is made. */
function folderIn(parent: string, name: string): string {
    const dir = join(parent, name);
    expect(resolve(dir).startsWith(resolve(parent) + sep)).toBe(true);
    mkdirSync(dir);
    return dir;
}

/**
 * The write target over a synthetic hub holding the project `alpha`, the registries and a LinkedIn
 * idea: a scratch directory of its own, or the folder `hub` of `parent` when one is given.
 */
export function target(parent?: string): PrimaryTarget {
    const dir = parent === undefined ? scratchDir('oculus-route-') : folderIn(parent, 'hub');
    const folder = join(dir, 'projects', 'manuscripts', 'alpha');
    expect(resolve(folder).startsWith(resolve(dir) + sep)).toBe(true);
    mkdirSync(folder, { recursive: true });
    writeFileSync(join(folder, 'project.yml'), MANIFEST);
    for (const [path, body] of [
        ['.oculus/data/academic/tasks.yml', TASKS],
        ['.oculus/data/research/venues.yml', VENUES],
        ['.oculus/data/research/data.yml', DATA],
        ['.oculus/data/academic/career.yml', CAREER],
        ['.oculus/data/literature/radar.yml', RADAR],
        ['.oculus/data/academic/leads.yml', LEADS]
    ]) {
        const file = join(dir, path);
        expect(resolve(file).startsWith(resolve(dir) + sep)).toBe(true);
        mkdirSync(join(file, '..'), { recursive: true });
        writeFileSync(file, body);
    }
    const linkedin = join(dir, 'theaxec.github.io', '_linkedin');
    expect(resolve(linkedin).startsWith(resolve(dir) + sep)).toBe(true);
    mkdirSync(linkedin, { recursive: true });
    writeFileSync(
        join(linkedin, 'xx-route-idea.md'),
        '---\ntitle: "Route idea"\ncategory: research\ndate: 2026-09-12\n---\n\n'
    );
    // The overrides file is inside the same temporary directory, so a session write in this suite
    // can never reach ~/.oculus/sessions.json.
    const overrides = join(dir, 'sessions.json');
    expect(resolve(overrides).startsWith(resolve(dir) + sep)).toBe(true);
    // The bookmarks file is inside it too, so a collection write in this suite can never reach
    // ~/.oculus/bookmarks.yml.
    const bookmarks = join(dir, 'bookmarks.yml');
    expect(resolve(bookmarks).startsWith(resolve(dir) + sep)).toBe(true);
    // The change log is inside the same temporary directory, so no write of this suite can reach
    // ~/.oculus/changes.jsonl.
    const changes = join(dir, 'changes.jsonl');
    expect(resolve(changes).startsWith(resolve(dir) + sep)).toBe(true);
    return targetOver(dir, { overrides, bookmarks, changes });
}

/**
 * Takes a copy of the engine's configuration. The configuration is loaded when engine-load.ts is
 * first imported, which this file does, so the first load of a process, which costs about twice a
 * later one, is the import's and not the first case's; a file that registers this as a hook has
 * that load made before its first case.
 */
export function warmConfig(): void {
    engineConfigCopy();
}

/**
 * The write target over a synthetic hub whose overrides file, bookmarks and change log were
 * checked to be inside it, over the engine's own configuration with the hub as the one folder of
 * its workspace and the place a new project of the tier `research` is made in. The folder gets its
 * hubs record of the key `hub`, which makes it a hub.
 */
export function targetOver(
    dir: string,
    files: { overrides: string; bookmarks: string; changes: string },
    keep = 500
): PrimaryTarget {
    plantHubRecord(dir, 'hub');
    // The hub reads its leads and radar registries as feeds, as its settings file names them.
    const merged = { ...engineConfigCopy(), feed_registries: ['leads', 'radar'] };
    const real = portfolioConfigFrom(merged);
    return {
        hub: dir,
        primary: 'hub',
        config: {
            ...real,
            workspaceFolders: [{ key: 'hub', dir }],
            hubs: [{ key: 'hub', dir, root: 'hub', path: '' }],
            hubKey: 'hub',
            primaryHub: 'hub',
            newEntryFolders: {
                collections: {},
                projects: { research: { place: { path: IDEAS }, folderByDefault: true } }
            },
            // The hub names its LinkedIn ideas by the prefix `xx-`, as its settings file sets it.
            layout: { ...real.layout, linkedinIdeaPrefix: 'xx-' }
        },
        engine: engineDir(),
        engineConfig: engineConfigCopy,
        career: careerRules(demoConfigCopy()),
        overrides: files.overrides,
        projects: () => [],
        bookmarks: files.bookmarks,
        glyphs: [],
        changes: { file: files.changes, keep, writes: fsWrites() },
        deckGlobs: folderGlobs()
    };
}

/** The change log of a target, which an undo case addresses a change of. */
function logOf(into: WriteTarget): ChangeLog {
    const log = into.changes;
    if (log === undefined) throw new Error('the target carries no change log');
    return log;
}

/** The log of a target, newest first. */
export function changesOf(into: WriteTarget): Change[] {
    return readChanges(logOf(into));
}

/** What the overrides file holds, or null when nothing has written it yet. */
export function overridesOf(into: WriteTarget): unknown {
    const path = present(into.overrides, 'overrides file for the target');
    if (!existsSync(path)) return null;
    return JSON.parse(readFileSync(path, 'utf8'));
}

/** A request as the page makes it, with whatever headers and body a case wants instead. */
export function request(body: unknown, headers: Record<string, string> = {}): Request {
    return new Request(URL_, {
        method: 'POST',
        headers: {
            host: HOST,
            origin: `http://${HOST}`,
            'sec-fetch-site': 'same-origin',
            'content-type': 'application/json',
            'x-oculus-token': TOKEN,
            ...headers
        },
        body: typeof body === 'string' ? body : JSON.stringify(body)
    });
}

export const GOOD = { kind: 'manifest', id: 'hub:alpha', fields: { 'status.line': 'a new line' } };

/** An absolute area to pin a session to. It is never opened: the overrides file only names it. */
export const AREA = '/hub/projects/manuscripts/alpha';

/** The tasks collection file of a target, which the undo cases read back. */
export function tasksOf(into: PrimaryTarget): string {
    return readFileSync(join(into.hub, '.oculus', 'data', 'academic', 'tasks.yml'), 'utf8');
}

/** The manifest of a target, which the manifest cases read back and replace. */
function manifestFile(into: PrimaryTarget): string {
    return join(into.hub, 'projects', 'manuscripts', 'alpha', 'project.yml');
}

export function manifestOf(into: PrimaryTarget): string {
    return readFileSync(manifestFile(into), 'utf8');
}

/** The answer of the undo route for one change. */
export function undone(into: WriteTarget, change: Change): Promise<Response> {
    return handleWrite(request({ kind: 'undo', at: change.at }), TOKEN, into);
}

/** One write, and the change it left at the head of the log; `row` names the case it fails. */
export async function made(into: PrimaryTarget, body: unknown, row = ''): Promise<Change> {
    expect((await handleWrite(request(body), TOKEN, into)).status, row).toBe(200);
    const [change] = changesOf(into);
    expect(change).toBeDefined();
    return change;
}

/**
 * Undo a change and prove the file is back to `before` byte for byte and the log holds the undo
 * above the change; answers the undo's record.
 */
export async function undoneBack(
    into: PrimaryTarget,
    change: Change,
    file: string,
    before: string
): Promise<Change> {
    const response = await undone(into, change);
    expect(response.status).toBe(200);
    expect(readFileSync(file, 'utf8')).toBe(before);
    const [back, first] = changesOf(into);
    expect(first.at).toBe(change.at);
    return back;
}

/**
 * The portfolio deck's file, a deck file with comments the edit must keep: three groups, and an
 * order of a file and the slides of two of them.
 */
export const DECK = `deck:
    title: A deck

groups:
    # the pillars
    pillars:
        find: { folders: projects/*/*/present, tiers: [research] }
        slides:
            - alpha
    # the rest
    more:
        find: { folders: projects/*/*/present }
        slides: []
    ideas:
        find: { folders: projects/*/*/present, tiers: [personal] }
        slides:
            - gamma

# what is shown
order:
    - intro.md
    - { slides: pillars }
    # the rest follows
    - { slides: more }
`;

/** The order's tokens in that file, as the write names them. */
export const DECK_ORDER = ['intro.md', 'slides:pillars', 'slides:more'];

/** The hub folder of the portfolio deck the deck target holds. */
const DECK_FOLDER = 'deck';

/**
 * One project of the hub `hub` that holds a deck of one slide, at the tier it is found by, with the
 * places `places` a manifest with no `paths` gets from the build.
 */
function deckProject(id: string, tier: string, places: ProjectPlaces): Project {
    return fixtureProject({
        id: `hub:${id}`,
        root: 'hub',
        tier,
        stage: tier === 'research' ? 'exploring' : 'published',
        title: id,
        folder: `projects/${tier}/${id}`,
        file: `projects/${tier}/${id}/project.yml`,
        places
    });
}

/**
 * A target over a hub in a temporary directory that holds the portfolio deck and the decks of three
 * projects: `alpha` is named by the group `pillars`, `beta` is found by it and waits as a
 * candidate, and `gamma` is a personal project, so the group `pillars`, whose `tiers:` do not find
 * it, offers it no place; the group `more` finds every project and `ideas` the personal ones.
 */
export function deckTarget(): PrimaryTarget {
    const dir = scratchDir('oculus-deck-');
    const file = join(dir, DECK_FOLDER, 'present.yml');
    expect(resolve(file).startsWith(resolve(dir) + sep)).toBe(true);
    mkdirSync(join(dir, DECK_FOLDER), { recursive: true });
    writeFileSync(file, DECK);
    writeFileSync(join(dir, DECK_FOLDER, 'intro.md'), '# Intro\n');
    const real = portfolioConfigFrom(engineConfigCopy());
    const places = hubPlaces(real.layout, real.merged);
    const projects = [
        deckProject('alpha', 'research', places),
        deckProject('beta', 'research', places),
        deckProject('gamma', 'personal', places)
    ];
    for (const project of projects) {
        const folder = join(dir, project.folder, places.deckDir);
        mkdirSync(folder, { recursive: true });
        writeFileSync(join(folder, 'present.yml'), 'order: [main.md]\n');
        writeFileSync(join(folder, 'main.md'), `# ${project.title}\n`);
    }
    const changes = join(dir, 'changes.jsonl');
    expect(resolve(changes).startsWith(resolve(dir) + sep)).toBe(true);
    return {
        hub: dir,
        primary: 'hub',
        config: { ...real, portfolioDeck: DECK_FOLDER },
        engine: engineDir(),
        engineConfig: engineConfigCopy,
        career: careerRules(demoConfigCopy()),
        projects: () => projects,
        files: { roots: () => [{ key: 'hub', dir }] },
        bookmarks: join(dir, 'bookmarks.yml'),
        glyphs: [],
        changes: { file: changes, keep: 500, writes: fsWrites() },
        deckGlobs: folderGlobs()
    };
}

/**
 * The manifest of the personal project `id` that `plantPersonal` plants: its id, then
 * `PERSONAL_MANIFEST`.
 */
export function personalManifest(id: string): string {
    return `id: ${id}\n${PERSONAL_MANIFEST}`;
}

/**
 * The keys of each personal project `plantPersonal` plants after its id, with the research keys a
 * write takes.
 */
export const PERSONAL_MANIFEST = [
    'tier: personal',
    'stage: nascent',
    'title: "An idea"',
    'status:',
    '  chips: []',
    '  line: "New project."',
    'eli5: "what it is"',
    'snooze: 2026-11-01',
    'subtasks:',
    '  - { do: read it }',
    ''
].join('\n');

/** The folder of the synthetic hub that holds its personal projects. */
export const PERSONAL_FOLDER = 'side-projects';

/**
 * The name of the folder `personalTarget` adds to the workspace, which is also the id of its
 * project.
 */
export const PERSONAL_ROOT = 'r';

/** What `plantPersonal` plants: the served root and the manifest file of each project by its id. */
export type PlantedPersonal = {
    /** The served root that holds the second project's `.oculus/project.yml`. */
    served: string;
    /** The manifest file of the hub project `idea` and of the repository project `r`. */
    files: Record<'idea' | 'r', string>;
};

/**
 * Two personal projects planted, each holding `personalManifest` of its id: `idea` in the
 * `side-projects/` folder of `hubDir`, and `r` at `.oculus/project.yml` of a served root under
 * the system temporary directory. Every path is asserted to be inside the folder it is planted in.
 */
export function plantPersonal(hubDir: string): PlantedPersonal {
    const served = scratchDir('oculus-served-');
    const files = {
        idea: join(hubDir, PERSONAL_FOLDER, 'idea', 'project.yml'),
        r: join(served, '.oculus', 'project.yml')
    };
    for (const [id, file] of Object.entries(files)) {
        const inside = id === 'r' ? served : hubDir;
        expect(resolve(file).startsWith(resolve(inside) + sep)).toBe(true);
        mkdirSync(join(file, '..'), { recursive: true });
        writeFileSync(file, personalManifest(id));
    }
    return { served, files };
}

/**
 * The configuration of a target with one more folder of the workspace, no hub: the folder joins
 * the workspace's folders the walk for records goes through, and the repositories.
 */
function withRoot(base: PrimaryTarget, entry: { key: string; dir: string }): PortfolioConfig {
    return {
        ...base.config,
        repositories: [...base.config.repositories, entry],
        workspaceFolders: [...base.config.workspaceFolders, entry]
    };
}

/** What `personalTarget` plants: the target, and the manifest file of each project by its id. */
type PersonalTarget = { into: PrimaryTarget; files: PlantedPersonal['files'] };

/**
 * The target with the two personal projects of `plantPersonal` planted, the served folder `r`
 * among the workspace's folders.
 */
export function personalTarget(base: PrimaryTarget = target()): PersonalTarget {
    const { served, files } = plantPersonal(base.hub);
    const rooted = withRoot(base, { key: PERSONAL_ROOT, dir: served });
    return { into: { ...base, config: rooted }, files };
}

/**
 * The target with a personal project of a second hub, the hub `two`, added to the two of
 * `personalTarget`: its manifest is planted at `side-projects/idea/project.yml` of a folder of its
 * own under the system temporary directory, and the target names the hub, whose project is
 * `two:idea`.
 */
export function secondHubPersonal(
    base: PrimaryTarget = target()
): PersonalTarget & { second: string } {
    const first = personalTarget(base);
    const second = scratchDir('oculus-second-');
    const file = join(second, 'side-projects', 'idea', 'project.yml');
    expect(resolve(file).startsWith(resolve(second) + sep)).toBe(true);
    mkdirSync(join(file, '..'), { recursive: true });
    writeFileSync(file, personalManifest('idea'));
    const config: PortfolioConfig = {
        ...first.into.config,
        repositories: [],
        workspaceFolders: [{ key: 'two', dir: second }],
        hubs: [{ key: 'two', dir: second, root: 'two', path: '' }],
        hubKey: 'two',
        primaryHub: 'two'
    };
    return {
        into: { ...first.into, hubs: [{ key: 'two', hub: second, config }] },
        files: first.files,
        second: file
    };
}

/** The id of the project `repositoryTarget` plants. */
export const REPOSITORY_ID = 'gamma';

/** The manifest of the repository `repositoryTarget` plants. */
const REPOSITORY_MANIFEST = [
    `id: ${REPOSITORY_ID}`,
    'tier: personal',
    'stage: building',
    'title: "A repository"',
    'status:',
    '  chips: []',
    '  line: "the line"',
    'snooze: 2026-11-01',
    'subtasks:',
    '  - { do: read it }',
    ''
].join('\n');

/** What `repositoryTarget` plants: the target, the repository's folder and its manifest file. */
type RepositoryTarget = { into: PrimaryTarget; dir: string; file: string };

/**
 * The target with a repository planted as a project: a folder under the system temporary directory
 * holding a README and, unless `manifest` is false, `.oculus/project.yml`, a folder of the
 * workspace. The target's published projects stay empty, so a write finds the repository by reading
 * the roots in force, as the server's writers do.
 */
export function repositoryTarget(
    base: PrimaryTarget = target(),
    manifest = true
): RepositoryTarget {
    const dir = scratchDir('oculus-repository-');
    const file = join(dir, '.oculus', 'project.yml');
    expect(resolve(file).startsWith(resolve(dir) + sep)).toBe(true);
    mkdirSync(join(dir, '.oculus'), { recursive: true });
    if (manifest) writeFileSync(file, REPOSITORY_MANIFEST);
    writeFileSync(join(dir, 'README.md'), '# A repository\n');
    return { into: { ...base, config: withRoot(base, { key: REPOSITORY_ID, dir }) }, dir, file };
}

/**
 * The manifest of the folder `insideHubTarget` plants: the repository's, with an open follow-up and
 * a done one that names people.
 */
const INSIDE_MANIFEST = `${REPOSITORY_MANIFEST}followup:\n  - { do: ask about the tool }\n  - { do: chase the reply, done: true, lead: [ann], supervisors: [ann] }\n`;

/**
 * The target with a folder of the workspace inside a hub, holding `.oculus/project.yml`, as
 * oculus's own folder lies in a hub, its record the hub's: `tools/oculus` of the primary hub,
 * or with `second` of a second hub `two` of the workspace, listed under the name REPOSITORY_ID
 * after the hubs. The folders the target reads as projects, and the other hubs, are the ones
 * `primaryConfig` and `hubTargets` read from that workspace, as the server's writes do.
 */
export function insideHubTarget(base: PrimaryTarget = target(), second = false): RepositoryTarget {
    const two = second ? plantHub(scratchDir('oculus-second-')) : null;
    const holder = two ?? base.hub;
    const dir = join(holder, 'tools', 'oculus');
    const file = join(dir, '.oculus', 'project.yml');
    expect(resolve(file).startsWith(resolve(holder) + sep)).toBe(true);
    mkdirSync(join(dir, '.oculus'), { recursive: true });
    writeFileSync(file, INSIDE_MANIFEST);
    plantHub(base.hub);
    const folders = [
        { name: 'hub', dir: base.hub },
        ...(two === null ? [] : [{ name: 'two', dir: two }]),
        { name: REPOSITORY_ID, dir }
    ];
    const open = workspaceWith(folders, 'hub').open();
    const settings = (hub: string): ReturnType<typeof loadConfig> =>
        loadConfig(engineDir(), { hub, parses: engineParses() });
    const read = primaryConfig(engineConfigCopy(), open);
    const config = { ...base.config, repositories: read.repositories };
    config.workspaceFolders = read.workspaceFolders;
    return { into: { ...base, config, hubs: hubTargets(open, settings) }, dir, file };
}

/** The path of the portfolio deck's file under the hub of a deck target. */
export const DECK_PATH = `${DECK_FOLDER}/present.yml`;

/** What the portfolio deck's file of a target holds now. */
export function deckOf(into: PrimaryTarget): string {
    return readFileSync(join(into.hub, DECK_PATH), 'utf8');
}

/**
 * A scratch engine holding a copy of this checkout's tracked config/, which is what a case of the
 * config-key write is made over, so a case can prove oculus's own files are left as they were.
 */
export function scratchEngine(): string {
    const engine = scratchDir('oculus-engine-');
    expect(resolve(engine).startsWith(resolve(tmpdir()) + sep)).toBe(true);
    cpSync(join(engineDir(), 'config'), join(engine, 'config'), { recursive: true });
    return engine;
}

/** One file of a scratch engine's config folder, by its path under config/. */
export function engineFile(engine: string, name: string): string {
    const file = join(engine, 'config', name);
    expect(resolve(file).startsWith(resolve(tmpdir()) + sep)).toBe(true);
    return file;
}

/** One defaults file of a scratch engine, by its name (`behavior.yml`). */
export function defaultsFile(engine: string, name: string): string {
    return engineFile(engine, `defaults/${name}`);
}

/**
 * The write target of a scratch engine: the synthetic hub and change log of `target()` (made in
 * `parent` when one is given), over an engine that is not the checkout, with the saved workspace
 * `<hub>/.oculus/workspaces/main.yml` open (its `settings:` block `settings`, or none), so a
 * Settings write lands in that file.
 */
export function configTarget(
    engine: string = scratchEngine(),
    settings = '',
    parent?: string
): PrimaryTarget {
    const base = target(parent);
    return { ...base, engine, workspace: plantSaved(base.hub, settings).open };
}

/** The key of the hub other than the primary that `labTarget` adds to the workspace. */
export const LAB = 'lab';

/** What `labTarget` makes: the target, and the folders of the primary hub and of `lab`. */
export type LabTarget = { into: WriteTarget; hub: string; lab: string };

/** Lab's settings file unless a case gives another: a comment and one key, which a map holds. */
export const LAB_SETTINGS = '# the lab\nwallpaper_dir: { root: lab, path: pictures }\n';

/**
 * The config target of a scratch engine with a second hub, `lab`, holding `.oculus/config.yml`
 * (`settings`), its hubs record of the key `lab` and a folder `pictures` of its own. The primary
 * hub and lab are the workspace folders `hub` and `lab`, two folders of one scratch directory of
 * their own, so `<hub>/..` is that directory and never the
 * shared temporary directory, and a case can prove nothing was written beside the hubs. With
 * `primary` false the workspace has no primary, and the target lists both hubs as its other hubs,
 * the primary's folder under the name `hub`.
 */
export function labTarget(settings = LAB_SETTINGS, primary = true): LabTarget {
    const pair = scratchDir('oculus-lab-');
    const base = configTarget(scratchEngine(), '', pair);
    const lab = folderIn(pair, 'lab');
    for (const folder of ['.oculus', 'pictures']) {
        expect(resolve(join(lab, folder)).startsWith(resolve(lab) + sep)).toBe(true);
        mkdirSync(join(lab, folder), { recursive: true });
    }
    writeFileSync(join(lab, '.oculus', 'config.yml'), settings);
    plantHubRecord(lab, LAB);
    const config = {
        ...base.config,
        workspaceFolders: [...base.config.workspaceFolders, { key: LAB, dir: lab }]
    };
    const second = { key: LAB, hub: lab, config };
    if (primary) return { into: { ...base, config, hubs: [second] }, hub: base.hub, lab };
    const first = { key: base.primary, hub: base.hub, config };
    return {
        into: { ...base, config, hub: null, primary: null, hubs: [first, second] },
        hub: base.hub,
        lab
    };
}

/** The open workspace file of a target, which a Settings write of a non-hub option lands in. */
export function workspaceFileOf(into: PrimaryTarget): string {
    const file = into.workspace?.file ?? null;
    if (file === null) throw new Error('the target has no workspace file open');
    return file;
}

/** The one refusal an outcome carries, with the proof that it changed and recorded nothing. */
export function refusalOf(outcome: ConfigKeyOutcome, field: string): string | undefined {
    expect(outcome.changed).toEqual([]);
    expect(outcome.records).toBeUndefined();
    expect(outcome.refused.map((one) => one.field)).toEqual([field]);
    return outcome.refused[0]?.reason;
}
