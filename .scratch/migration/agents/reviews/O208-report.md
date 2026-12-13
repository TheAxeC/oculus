Everything in the brief is done, with one departure from its order: the first run on the unchanged tree of the nine cases that are no test was taken from the base copy (`migration-O208-base`) after the code was built, not before it; the seven (test) cases had their first run on the unchanged tree before the code changed. The three (look) cases are the orchestrator's looks.

# O208 report: a workbench's Repositories view limited to its folder's changes, and the hub's changes grouped by owner

## Open items of the state file (verbatim)

```
## Open items (only what Axel must rule on; every report tells him these in plain words, decisions first, until he has ruled)


An entry leaves this list for the closed log the moment Axel rules on it. What a review or a look found and no brief covered is not an open item: it is folded into an existing step in `plan.md` (Z468), never booked as a step of its own.
```

The list holds no entry.

## The cases' first run

### The seven (test) cases, run on the unchanged tree before any code change

Command: `unset TMPDIR; nice -n 10 npx vitest run tests/server/git/folder.test.ts --testTimeout 20000 --maxWorkers 4 --reporter verbose`. Output as printed (`<multiplication sign>` is the failure mark, `<horizontal ellipsis>` vitest's own shortening):

```
 <multiplication sign> |unit| tests/server/git/folder.test.ts > the changes under a folder > reads every change under the folder past 200 a group, and none of another folder's 441ms
   -> expected 400 to be 200 // Object.is equality
 <multiplication sign> |unit| tests/server/git/folder.test.ts > the writes of a group over the paths a folder lists > stages the listed paths as literal names and nothing outside them 160ms
   -> expected [ ' M outside.txt', <horizontal ellipsis>(4) ] to deeply equal [ ' M projects/alpha/kept.txt', <horizontal ellipsis>(4) ]
 <multiplication sign> |unit| tests/server/git/folder.test.ts > the writes of a group over the paths a folder lists > unstages and discards the listed paths and sends the listed untracked ones to the Trash 196ms
   -> expected [ ' M outside.txt', <horizontal ellipsis>(1) ] to deeply equal [ ' M projects/alpha/kept.txt', <horizontal ellipsis>(1) ]
 <multiplication sign> |unit| tests/server/git/folder.test.ts > the commit limited to a folder > commits the folder's staged paths and leaves a path staged outside it staged 210ms
   -> expected [ 'outside.txt', <horizontal ellipsis>(1) ] to deeply equal [ 'projects/alpha/kept.txt' ]
 <multiplication sign> |unit| tests/server/git/folder.test.ts > the commit limited to a folder > holds with a post-commit hook that amends the commit 20002ms
 <check mark> |unit| tests/server/git/folder.test.ts > the commit limited to a folder > commits the version a partially staged file holds in the index 189ms
 <multiplication sign> |unit| tests/server/git/folder.test.ts > the commit limited to a folder > commits a staged rename from inside the folder to outside it whole 185ms
   -> expected [ 'moved.txt', 'outside.txt' ] to deeply equal [ 'projects/alpha/kept.txt', <horizontal ellipsis>(1) ]
 <multiplication sign> |unit| tests/server/git/folder.test.ts > the commit limited to a folder > refuses a commit limited to a folder while a merge is in progress 254ms
   -> expected { Object (error) } to deeply equal { Object (error) }
      Tests  7 failed | 1 passed (8)
```

Edits to the tests after that run, each checked by reading against git's behaviour and the base code, with the second run on the unchanged tree where the edit changed what the test proves:

- The hook test's post-commit hook amends only while its commit message lacks `AMENDED`, so it ends; the base timed out because the hook re-ran on its own amend.
- The partial-stage test also stages `outside.txt`, so the unchanged tree's whole-index commit shows. Second run on the unchanged tree, `unset TMPDIR; nice -n 10 npx vitest run tests/server/git/folder.test.ts tests/routes/git/git.test.ts --testTimeout 20000 --maxWorkers 4 -t "post-commit|partially|limited to a folder that"`:

```
     <multiplication sign> holds with a post-commit hook that amends the commit 475ms
     <multiplication sign> commits the version a partially staged file holds in the index 192ms
AssertionError: expected [ 'outside.txt', <horizontal ellipsis>(1) ] to deeply equal [ 'projects/alpha/kept.txt' ]
AssertionError: expected [ 'outside.txt', <horizontal ellipsis>(1) ] to deeply equal [ 'projects/alpha/kept.txt' ]
      Tests  2 failed | 1 passed | 11 skipped (14)
```

  The one test passed there is the G6 confirm test of `tests/routes/git/git.test.ts`, which is an audit (see the tests section).
- The expected porcelain lines are in git's path order, `committed()` reads `git show --format= --name-only --no-renames HEAD`, and the rename test expects `['moved.txt', 'projects/alpha/kept.txt']`. By reading `git-index.ts:128-150` of the base copy, the corrected Stage test still fails there: the base Stage All of changes runs `add -u -- .` over the whole repository and stages `outside.txt`.

### The nine cases that are no test, on the unchanged tree (base copy)

- Commit with nothing staged under the folder. Command: the program `base.test.ts` (source below) through the base copy's git route, `env -u TMPDIR nice -n 10 npx vitest run --config .agents/scratch/cases.config.ts .agents/scratch/base.test.ts --testTimeout 300000`. It sends what the new commit box sends (Stage All of the listed changed paths, of the listed untracked paths, then the commit, each with `folder`). Output: the base ignores `folder` and `paths` and commits every change, the staged `README.md` and the outside paths included.

```
porcelain before:
 M CLAUDE.md
M  README.md
 M projects/active/alpha/notes.md
?? projects/active/alpha/admin/form.txt
?? teaching/slides.md
stageAll 200 {"ok":true,"output":""}
stageAll 200 {"ok":true,"output":""}
commit 200 {"ok":true,"output":"[main e529b47] Alpha only\n 5 files changed, 5 insertions(+), 3 deletions(-)\n create mode 100644 projects/active/alpha/admin/form.txt\n create mode 100644 teaching/slides.md\n"}
git show --stat --format=%s HEAD:
Alpha only

 CLAUDE.md                            | 2 +-
 README.md                            | 2 +-
 projects/active/alpha/admin/form.txt | 1 +
 projects/active/alpha/notes.md       | 2 +-
 teaching/slides.md                   | 1 +
 5 files changed, 5 insertions(+), 3 deletions(-)
porcelain after:
```

- The owner grouping, the deeper record, the second hub's folder, the project that is its own repository, the entry links, the deleted `project.yml`, the plain repository's toggle, and the 600 by 1,600 timing: read on the base copy. `grep -rn "owner" ../migration-O208-base/src/lib/views/sources/repositories/changes/Changes.svelte ../migration-O208-base/src/lib/views/shared/changes/groups/GroupList.svelte` prints nothing (exit 1), and `ls ../migration-O208-base/src/lib/state/sources/repositories/changes` prints `No such file or directory`: the unchanged tree has no Group by Owner, no toggle and no grouping, so every one of these cases gives ungrouped rows there, and there is nothing to time.

### The same nine cases on the built tree

Command: `env -u TMPDIR nice -n 10 npx vitest run --config .agents/scratch/cases.config.ts .agents/scratch/cases.test.ts --testTimeout 300000`, `Test Files  1 passed (1)`. The program builds hub "two" at `ws/outer`, hub "one" at `ws/outer/inner` served through the symbolic link `ws/one-link`, the project gamma as its own repository inside hub one, and a plain repository; it reads each repository's changes with the server's uncut read (`changesUnder`), groups them through `ownerInput`, `ownerRecords`, `ownerIndex` and `groupByOwner` with the real view registry and catalogue, and sends the commit box's requests through the route. Output as printed (`<A with ring>` and `<o with diaeresis>` are the letters of the title `<A with ring>ngstr<o with diaeresis>m job`):

```
CASE owner grouping (hub one, Changes and Untracked merged in one list here):
  repository outer/inner leftover=Hub hub=one:
    [Projects]
      Alpha: projects/active/alpha/notes.md
      beta: projects/active/beta/new.txt
    [Position Leads]
      leads.yml: .oculus/data/academic/leads.yml
    [Funding]
      Budget: funding/budget.xlsx
      funding.yml: .oculus/data/academic/funding.yml
      Shared grant (two): shared/thing.md
      Veni: funding/2026-veni/plan.md
    [Education & Service]
      Course A: teaching/course-a/slides.md
    [Applications]
      Alpha admin: projects/active/alpha/admin/form.txt
      <A with ring>ngstr<o with diaeresis>m job: applications/angstrom/cv.md
      zeta job: applications/zeta/cv.md
    [Hub]
      - .oculus/config.yml
      - .oculus/data/academic/career.yml
      - CLAUDE.md
      - README.md
      - docs/guide.md
      - funding/budget-notes.md
      - projects/active/gone/notes.md
      - projects/active/gone/project.yml
  repository outer/inner/projects/active/gamma leftover=gamma hub=one:
    [Projects]
      Gamma: results.md
  repository outer leftover=Hub hub=two:
    [Hub]
      - notes.md
  repository plain: index null (toggle hidden)
CASE rows of the Changes group, hub one, list mode:
  owner:unstaged:projects count=1
    owner:unstaged:projects:project:one:alpha count=1
      change:unstaged:projects/active/alpha/notes.md
  owner:unstaged:leads count=1
    owner:unstaged:leads:collection:one:leads count=1
      change:unstaged:.oculus/data/academic/leads.yml
  owner:unstaged:funding count=2
    owner:unstaged:funding:entry:one:funding:one:budget count=1
      change:unstaged:funding/budget.xlsx
    owner:unstaged:funding:collection:one:funding count=1
      change:unstaged:.oculus/data/academic/funding.yml
  owner:unstaged: count=8
    change:unstaged:.oculus/config.yml
    change:unstaged:.oculus/data/academic/career.yml
    change:unstaged:CLAUDE.md
    change:unstaged:README.md
    change:unstaged:docs/guide.md
    change:unstaged:funding/budget-notes.md
    change:unstaged:projects/active/gone/notes.md
    change:unstaged:projects/active/gone/project.yml
CASE limiting of a tab (repositoryFolder and limitedGit):
  limitDir(one-link, projects/active/alpha) = outer/inner/projects/active/alpha
  folder in hub one's repository: "projects/active/alpha"
  folder in gamma's repository: ""
  a limit at hub one's root: ""
  limit projects/active over gamma's repository: ""
  limited lists: changes=projects/active/alpha/notes.md | untracked=projects/active/alpha/admin/form.txt
CASE commit with nothing staged under the folder:
  porcelain before:
     M .oculus/config.yml
     M .oculus/data/academic/career.yml
     M .oculus/data/academic/funding.yml
     M .oculus/data/academic/leads.yml
     M CLAUDE.md
    M  README.md
     M docs/guide.md
     M funding/budget-notes.md
     M funding/budget.xlsx
     M projects/active/alpha/notes.md
     M projects/active/gone/notes.md
     D projects/active/gone/project.yml
    ?? applications/angstrom/cv.md
    ?? applications/zeta/cv.md
    ?? funding/2026-veni/plan.md
    ?? projects/active/alpha/admin/form.txt
    ?? projects/active/beta/new.txt
    ?? shared/thing.md
    ?? teaching/course-a/slides.md
  the tab lists: staged=0 changes=projects/active/alpha/notes.md untracked=projects/active/alpha/admin/form.txt
  stageAll 200 {"ok":true,"output":""}
  stageAll 200 {"ok":true,"output":""}
  commit 200 {"ok":true,"output":"[main 881086a] Alpha only\n 2 files changed, 2 insertions(+), 1 deletion(-)\n create mode 100644 projects/active/alpha/admin/form.txt\n"}
  git show --stat --format=%s HEAD:
    Alpha only
    
     projects/active/alpha/admin/form.txt | 1 +
     projects/active/alpha/notes.md       | 2 +-
     2 files changed, 2 insertions(+), 1 deletion(-)
  porcelain after:
     M .oculus/config.yml
     M .oculus/data/academic/career.yml
     M .oculus/data/academic/funding.yml
     M .oculus/data/academic/leads.yml
     M CLAUDE.md
    M  README.md
     M docs/guide.md
     M funding/budget-notes.md
     M funding/budget.xlsx
     M projects/active/gone/notes.md
     D projects/active/gone/project.yml
    ?? applications/angstrom/cv.md
    ?? applications/zeta/cv.md
    ?? funding/2026-veni/plan.md
    ?? projects/active/beta/new.txt
    ?? shared/thing.md
    ?? teaching/course-a/slides.md
CASE 600 paths against 1,600 records:
  records=1600 rows=1404
  ms per build of records, index and tree rows, five runs: 6.2, 4.7, 4.3, 4.6, 4.1
```

How each case reads in that output:

- Commit with nothing staged under the folder: only `projects/active/alpha/notes.md` and `projects/active/alpha/admin/form.txt` are committed; `README.md`, staged outside the folder, stays staged (`M  README.md` after).
- Owner grouping: alpha and beta under Projects; the funding entries Veni and Budget under Funding, Course A under Education & Service, the application entries under Applications; `leads.yml` under the Leads view's catalogue name, Position Leads; `CLAUDE.md`, `README.md`, `docs/guide.md`, `career.yml` and `.oculus/config.yml` under Hub. The collection's own file `funding.yml` is its own record row under Funding. Records under a kind are sorted by title with case and accents ignored (Alpha admin, <A with ring>ngstr<o with diaeresis>m job, zeta job).
- Deeper record: `projects/active/alpha/admin/form.txt` goes to the Applications entry Alpha admin, whose folder lies inside the project alpha.
- Second hub: hub two's entry `folder: inner/shared` names a folder of hub one; `shared/thing.md` goes to hub one's repository as "Shared grant (two)".
- Own repository: gamma's `results.md` goes to Projects > Gamma in gamma's repository; hub one's repository does not list gamma.
- Entry links: Web grant (`https://example.org/x`), Up grant (`../x`) and Absolute grant (`/etc/hosts`) own nothing and draw no row; Budget's link names `funding/budget.xlsx`, which it owns, and `funding/budget-notes.md` beside it goes to Hub.
- Deleted `project.yml`: `projects/active/gone/notes.md` and the deleted manifest go to Hub.
- Plain repository: `ownerIndex` is null, which `Repo.svelte` reads as `ownable = !limited && records.index !== null`, so the toggle is not drawn.
- Timing: 1,600 records and 600 paths, records, index and tree rows built in 4.1 to 6.2 ms per run.

No case of the brief was found wrong by its own rules.

### The case-run program's source

`.agents/scratch/cases.config.ts`:

```ts
// The case-run program's runner: the worktree's own vite configuration with one project whose one
// file is the case program beside this file.
import { fileURLToPath } from 'node:url';
import base from '../../vite.config.ts';

const root = fileURLToPath(new URL('../..', import.meta.url));

export default async (env: { command: 'serve' | 'build'; mode: string }) => {
    const made = typeof base === 'function' ? await base(env) : base;
    made.root = root;
    made.test = {
        ...made.test,
        projects: [
            {
                extends: true,
                test: { name: 'cases', environment: 'node', include: ['.agents/scratch/*.test.ts'] }
            }
        ]
    };
    return made;
};
```

`.agents/scratch/cases.test.ts` (the one non-ASCII title is written by its letters' names):

```ts
// The case-run program of step O208: builds a synthetic workspace under .agents/scratch/ws (hub
// "two" at outer/, holding hub "one" at outer/inner/, served through the link one-link, a project
// gamma that is its own repository, and a plain repository), reads each repository's changes with
// the server's own uncut read, groups them by owner as the Repositories view does, and prints what
// each case shows. It also runs the commit limited to a folder with nothing staged under it, the
// limiting of a tab's lists, and the timing of 600 paths against 1,600 records.
import { execFileSync } from 'node:child_process';
import { mkdirSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';
import { portfolioConfigFrom } from '../../src/lib/data/index.ts';
import { collectionFiles } from '../../src/lib/data/helpers/hub-names.ts';
import { collectionViews } from '../../src/lib/data/snapshot/normalise.ts';
import { mergeHubs } from '../../src/lib/data/snapshot/hubs/merge.ts';
import {
    engineDir,
    loadConfig,
    textCatalog,
    unplacedGroup
} from '../../src/lib/data/sources/config.ts';
import type { GitEntry, GitState, HubVocabs } from '../../src/lib/data/model/index.ts';
import { changesUnder } from '../../src/lib/server/git/commit/folder-changes.ts';
import { handleGit, type GitOptions } from '../../src/lib/server/git/git-routes.ts';
import { mintToken } from '../../src/lib/server/core/auth.ts';
import { folderOf } from '../../src/lib/state/client/selectors.svelte.ts';
import { setCatalog, t } from '../../src/lib/state/shared/words/text.ts';
import { ownerInput, realHubs } from '../../src/lib/views/sources/repositories/changes/owner-input.ts';
import {
    groupByOwner,
    ownerIndex,
    ownerRecords,
    type OwnerIndex,
    type Owners
} from '../../src/lib/state/sources/repositories/changes/owners.ts';
import { groupRows } from '../../src/lib/state/sources/repositories/changes/owner-rows.ts';
import { entryPaths, limitedGit, repositoryFolder } from '../../src/lib/state/sources/repositories/changes/limited.ts';
import { limitDir } from '../../src/lib/state/sources/explorer/view/limit.ts';
import { registerAll, registerCollections } from '../../src/routes/views.ts';
import { buildOneHub } from '../../tests/fixtures/hubs/hub-build.ts';
import { createClientState } from '../../tests/fixtures/client.ts';
import { noCredentials } from '../../tests/fixtures/doubles.ts';
import { gitPost } from '../../tests/routes/git/request.ts';

const here = dirname(fileURLToPath(import.meta.url));
const ws = join(here, 'ws');
const ENV = {
    ...process.env,
    TMPDIR: here,
    GIT_CEILING_DIRECTORIES: here,
    GIT_CONFIG_GLOBAL: '/dev/null',
    GIT_CONFIG_SYSTEM: '/dev/null'
};
process.env.GIT_CONFIG_GLOBAL = '/dev/null';
process.env.GIT_CONFIG_SYSTEM = '/dev/null';
process.env.GIT_CEILING_DIRECTORIES = here;

/** The printed lines, written to cases.out beside this file at the end of the run. */
const lines: string[] = [];
function log(line: string): void {
    lines.push(line);
}

function git(dir: string, ...args: string[]): string {
    return execFileSync('git', args, { cwd: dir, env: ENV, encoding: 'utf8' });
}
function put(dir: string, path: string, body: string): void {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), body);
}
function repo(dir: string): void {
    mkdirSync(dir, { recursive: true });
    git(dir, 'init', '-q', '-b', 'main');
    git(dir, 'config', 'user.email', 'nobody@example.invalid');
    git(dir, 'config', 'user.name', 'Nobody');
    git(dir, 'config', 'commit.gpgsign', 'false');
}
function commitAll(dir: string): void {
    git(dir, 'add', '-A');
    git(dir, 'commit', '-q', '-m', 'Base');
}

const SCHEMA = `schema:
  - { field: key, type: text, primary_key: true, required: true }
  - { field: title, type: text, display: 1, required: true }
  - { field: folder, type: text }
  - { field: link, type: text }
`;
const project = (id: string, title: string): string =>
    `id: ${id}\nstage: in-prep\ntier: research\ntitle: ${title}\n`;

/** Hub one: projects, three collections with entries, the leads feed, the hub's own files. */
function plantOne(dir: string): void {
    repo(dir);
    put(
        dir,
        '.oculus/config.yml',
        `scan:
  - { dir: projects/active }
collections:
  - { key: funding, file: ".oculus/data/academic/funding.yml", registry: funding, group: academic, order: 0, label: views.funding, glyph: views.funding_glyph }
  - { key: education, file: ".oculus/data/academic/education.yml", group: academic, order: 2, label: views.education, glyph: views.education_glyph }
  - { key: applications, file: ".oculus/data/academic/applications.yml", group: academic, order: 3, label: views.applications, glyph: views.applications_glyph }
  - { key: leads, file: ".oculus/data/academic/leads.yml", registry: leads, primary_key: title }
feed_registries: [leads, radar]
`
    );
    put(
        dir,
        '.oculus/data/academic/funding.yml',
        `title: Funding\n${SCHEMA}entries:
  - { key: veni, title: Veni, folder: funding/2026-veni }
  - { key: web, title: Web grant, link: "https://example.org/x" }
  - { key: up, title: Up grant, link: "../x" }
  - { key: abs, title: Absolute grant, link: "/etc/hosts" }
  - { key: budget, title: Budget, link: "funding/budget.xlsx" }
`
    );
    put(
        dir,
        '.oculus/data/academic/education.yml',
        `title: Education\n${SCHEMA}entries:\n  - { key: course, title: Course A, folder: teaching/course-a }\n`
    );
    put(
        dir,
        '.oculus/data/academic/applications.yml',
        `title: Applications\n${SCHEMA}entries:
  - { key: zeta, title: zeta job, folder: applications/zeta }
  - { key: angstrom, title: "<A with ring>ngstr<o with diaeresis>m job", folder: applications/angstrom }
  - { key: admin, title: Alpha admin, folder: projects/active/alpha/admin }
`
    );
    put(dir, '.oculus/data/academic/leads.yml', 'entries: []\n');
    put(dir, '.oculus/data/academic/career.yml', 'entries: []\n');
    put(dir, 'CLAUDE.md', 'one\n');
    put(dir, 'README.md', 'one\n');
    put(dir, 'docs/guide.md', 'one\n');
    put(dir, 'projects/active/alpha/project.yml', project('alpha', 'Alpha'));
    put(dir, 'projects/active/alpha/notes.md', 'one\n');
    put(dir, 'projects/active/beta/project.yml', project('beta', 'beta'));
    put(dir, 'projects/active/gone/project.yml', project('gone', 'Gone'));
    put(dir, 'projects/active/gone/notes.md', 'one\n');
    put(dir, 'funding/budget.xlsx', 'one\n');
    put(dir, 'funding/budget-notes.md', 'one\n');
    put(dir, '.gitignore', 'projects/active/gamma/\n');
    commitAll(dir);
    // gamma: a project that is its own repository.
    const gamma = join(dir, 'projects/active/gamma');
    repo(gamma);
    put(gamma, 'project.yml', project('gamma', 'Gamma'));
    commitAll(gamma);
}

/** Hub two: one funding entry naming a folder of hub one. */
function plantTwo(dir: string): void {
    repo(dir);
    put(
        dir,
        '.oculus/config.yml',
        `scan: []
collections:
  - { key: funding, file: ".oculus/data/academic/funding.yml", registry: funding, group: academic, order: 0, label: views.funding, glyph: views.funding_glyph }
`
    );
    put(
        dir,
        '.oculus/data/academic/funding.yml',
        `title: Funding\n${SCHEMA}entries:\n  - { key: shared, title: Shared grant, folder: inner/shared }\n`
    );
    put(dir, '.gitignore', 'inner/\n');
    commitAll(dir);
}

/** The changes every case reads. */
function change(one: string, gamma: string, outer: string, plain: string): void {
    put(one, 'projects/active/alpha/notes.md', 'two\n');
    put(one, 'projects/active/alpha/admin/form.txt', 'new\n');
    put(one, 'projects/active/beta/new.txt', 'new\n');
    rmSync(join(one, 'projects/active/gone/project.yml'));
    put(one, 'projects/active/gone/notes.md', 'two\n');
    put(one, 'funding/2026-veni/plan.md', 'new\n');
    put(one, 'funding/budget.xlsx', 'two\n');
    put(one, 'funding/budget-notes.md', 'two\n');
    put(one, 'teaching/course-a/slides.md', 'new\n');
    put(one, 'applications/zeta/cv.md', 'new\n');
    put(one, 'applications/angstrom/cv.md', 'new\n');
    put(one, '.oculus/data/academic/leads.yml', 'entries: [{ title: x }]\n');
    appendTo(one, '.oculus/data/academic/funding.yml', '# touched\n');
    put(one, '.oculus/data/academic/career.yml', 'entries: [x]\n');
    appendTo(one, '.oculus/config.yml', '# touched\n');
    put(one, 'CLAUDE.md', 'two\n');
    put(one, 'README.md', 'two\n');
    put(one, 'docs/guide.md', 'two\n');
    put(one, 'shared/thing.md', 'new\n');
    put(gamma, 'results.md', 'new\n');
    put(outer, 'notes.md', 'new\n');
    put(plain, 'b.txt', 'new\n');
}

/** Append to a file. */
function appendTo(dir: string, path: string, body: string): void {
    writeFileSync(join(dir, path), body, { flag: 'a' });
}

function print(label: string, owned: ReturnType<typeof groupByOwner>): void {
    log(`  ${label}:`);
    for (const kind of owned) {
        log(`    [${kind.kind.label}]`);
        for (const record of kind.records) {
            const detail = record.detail === '' ? '' : ` (${record.detail})`;
            log(`      ${record.record.title}${detail}: ${record.entries.map((e) => e.path).join(', ')}`);
        }
        for (const loose of kind.loose) log(`      - ${loose.path}`);
    }
}

it('runs the cases of O208', async () => {
    rmSync(ws, { recursive: true, force: true });
    const outer = join(ws, 'outer');
    const one = join(outer, 'inner');
    const plain = join(ws, 'plain');
    plantTwo(outer);
    plantOne(one);
    repo(plain);
    put(plain, 'a.txt', 'a\n');
    commitAll(plain);
    const link = join(ws, 'one-link');
    symlinkSync(one, link);
    const gamma = join(one, 'projects/active/gamma');
    change(one, gamma, outer, plain);

    const mergedOne = loadConfig(engineDir(), { hub: link }).config;
    const mergedTwo = loadConfig(engineDir(), { hub: outer }).config;
    setCatalog(textCatalog(mergedOne));
    const cfgOne = portfolioConfigFrom(mergedOne);
    const cfgTwo = portfolioConfigFrom(mergedTwo);
    const snapOne = buildOneHub(link, cfgOne, 1, [], undefined, null, 'one').snapshot;
    const snapTwo = buildOneHub(outer, cfgTwo, 1, [], undefined, null, 'two').snapshot;
    const all = mergeHubs(
        [
            { key: 'one', snapshot: snapOne, files: cfgOne.registries },
            { key: 'two', snapshot: snapTwo, files: cfgTwo.registries }
        ],
        textCatalog(mergedOne),
        0
    );
    const client = createClientState();
    registerAll(client.registry);
    registerCollections(client.registry, collectionViews(mergedOne, unplacedGroup(mergedOne)));
    const vocab = (merged: Record<string, unknown>) =>
        ({ collections: collectionFiles(merged.collections) }) as HubVocabs['lists'][string];
    const vocabs = {
        primary: 'one',
        lists: { one: vocab(mergedOne), two: vocab(mergedTwo) },
        order: ['one', 'two'],
        own: {},
        ownCollections: []
    } as HubVocabs;
    const folders = [
        { key: 'one', dir: link, real: realpathSync(one), hub: true as const },
        { key: 'two', dir: outer, real: realpathSync(outer), hub: true as const },
        { key: 'plain', dir: plain, real: realpathSync(plain) }
    ];
    const owners: Owners = ownerRecords(
        ownerInput({
            projects: Object.values(all.entities.projects),
            collections: Object.values(all.entities.collections),
            folderOf,
            folders,
            views: client.registry.views(),
            config: mergedOne,
            vocabs
        })
    );
    const tops = [one, gamma, outer, plain].map((dir) => realpathSync(dir));
    const hubs = realHubs(folders);
    const text = textCatalog(mergedOne);
    const read = async (top: string): Promise<GitEntry[][]> => {
        const lists = await changesUnder(noCredentials(), top, '', text, [top]);
        if (!lists.ok) throw new Error(lists.error);
        return [lists.value.staged, lists.value.unstaged, lists.value.untracked];
    };

    log('CASE owner grouping (hub one, Changes and Untracked merged in one list here):');
    for (const top of tops) {
        const index = ownerIndex(owners, top, tops, hubs, 'one');
        const name = top.slice(ws.length + 1) || top;
        if (index === null) {
            log(`  repository ${top.slice(realpathSync(ws).length + 1)}: index null (toggle hidden)`);
            continue;
        }
        const [, unstaged, untracked] = await read(top);
        print(`repository ${top.slice(realpathSync(ws).length + 1)} leftover=${index.leftover} hub=${index.hub}`, groupByOwner(index, [...unstaged, ...untracked]));
        void name;
    }

    log('CASE rows of the Changes group, hub one, list mode:');
    {
        const index = ownerIndex(owners, tops[0], tops, hubs, 'one') as OwnerIndex;
        const [, unstaged] = await read(tops[0]);
        const folds = { group: (g: string) => g, folder: (g: string, p: string) => `${g}:${p}`, folded: () => false };
        for (const row of groupRows('unstaged', unstaged, { root: tops[0], mode: 'list', folds, owners: index })) {
            const count = row.owner === undefined ? '' : ` count=${row.owner.count}${row.owner.detail === '' ? '' : ` detail=${row.owner.detail}`}`;
            log(`  ${'  '.repeat(row.row.depth)}${row.id}${count}`);
        }
    }

    log('CASE limiting of a tab (repositoryFolder and limitedGit):');
    {
        const dir = limitDir(folders, { root: 'one', path: 'projects/active/alpha' });
        log(`  limitDir(one-link, projects/active/alpha) = ${dir?.slice(realpathSync(ws).length + 1)}`);
        log(`  folder in hub one's repository: "${repositoryFolder(tops[0], dir)}"`);
        log(`  folder in gamma's repository: "${repositoryFolder(tops[1], dir)}"`);
        const atRoot = limitDir(folders, { root: 'one', path: '' });
        log(`  a limit at hub one's root: "${repositoryFolder(tops[0], atRoot)}"`);
        const gammaFolder = limitDir(folders, { root: 'one', path: 'projects/active' });
        log(`  limit projects/active over gamma's repository: "${repositoryFolder(tops[1], gammaFolder)}"`);
        const [staged, unstaged, untracked] = await read(tops[0]);
        const state = { staged, unstaged, untracked, conflicted: [], held: { staged: staged.length, unstaged: unstaged.length, untracked: untracked.length, conflicted: 0 } } as unknown as GitState;
        const limited = limitedGit(state, repositoryFolder(tops[0], dir), null);
        log(`  limited lists: changes=${limited.unstaged.map((e) => e.path).join(', ')} | untracked=${limited.untracked.map((e) => e.path).join(', ')}`);
    }

    log('CASE commit with nothing staged under the folder:');
    {
        const top = tops[0];
        git(top, 'add', 'README.md');
        log('  porcelain before:');
        log(git(top, 'status', '--porcelain', '--untracked-files=all').replace(/^/gm, '    ').trimEnd());
        const token = mintToken();
        const { config } = loadConfig(engineDir());
        const options: GitOptions = {
            config,
            claudeBin: 'claude',
            rootsFor: () => [top],
            credentials: noCredentials(),
            trash: () => Promise.resolve()
        };
        // What the commit box of a tab limited to projects/active/alpha sends with nothing staged
        // under the folder (CommitBox.svelte `stageAndCommit`): Stage All of the changed paths it
        // lists, of the untracked paths it lists, then the commit of the folder.
        const folder = 'projects/active/alpha';
        const send = async (body: Record<string, unknown>): Promise<string> => {
            const sent = { root: top, confirm: true, folder, ...body };
            const answer = await handleGit(gitPost(token, sent), token, options);
            return `${String(body.action)} ${answer.status} ${await answer.text()}`;
        };
        const [staged, unstaged, untracked] = await read(top);
        const lists = { staged, unstaged, untracked, conflicted: [], held: { staged: 0, changes: 0, untracked: 0, merge: 0 } } as unknown as GitState;
        const shown = limitedGit(lists, folder, lists);
        log(`  the tab lists: staged=${shown.staged.length} changes=${entryPaths(shown.unstaged).join(', ')} untracked=${entryPaths(shown.untracked).join(', ')}`);
        log(`  ${await send({ action: 'stageAll', group: 'changed', paths: entryPaths(shown.unstaged) })}`);
        log(`  ${await send({ action: 'stageAll', group: 'untracked', paths: entryPaths(shown.untracked) })}`);
        log(`  ${await send({ action: 'commit', how: 'commit', message: 'Alpha only' })}`);
        log('  git show --stat --format=%s HEAD:');
        log(git(top, 'show', '--stat', '--format=%s', 'HEAD').replace(/^/gm, '    ').trimEnd());
        log('  porcelain after:');
        log(git(top, 'status', '--porcelain', '--untracked-files=all').replace(/^/gm, '    ').trimEnd());
    }

    log('CASE 600 paths against 1,600 records:');
    {
        const base = '/w/hub';
        const projects = Array.from({ length: 400 }, (_, at) => ({ id: `h:p${at}`, root: 'h', title: `Project ${at}`, file: `${base}/projects/p${at}/project.yml` }));
        const entries = Array.from({ length: 1199 }, (_, at) => ({ id: `h:e${at}`, root: 'h', title: `Entry ${at}`, fields: { folder: `funding/e${at}` } }));
        const collections = [{ id: 'h:funding', root: 'h', title: 'Funding', file: `${base}/.oculus/data/academic/funding.yml`, entries }];
        const input = {
            projects: projects as never,
            collections: collections as never,
            folderOf,
            folders: [{ key: 'h', dir: base, hub: true as const }],
            views: client.registry.views(),
            config: mergedOne,
            vocabs: null
        };
        const paths: GitEntry[] = Array.from({ length: 600 }, (_, at) => ({
            path: at % 3 === 0 ? `projects/p${at % 400}/deep/a/b/file${at}.md` : at % 3 === 1 ? `funding/e${at}/plan${at}.md` : `docs/other${at}.md`,
            status: 'M',
            added: 1,
            deleted: 0
        }));
        const folds = { group: (g: string) => g, folder: (g: string, p: string) => `${g}:${p}`, folded: () => false };
        const runs: number[] = [];
        let made = 0;
        for (let round = 0; round < 5; round += 1) {
            const start = performance.now();
            const ownersBig = ownerRecords(ownerInput(input));
            const index = ownerIndex(ownersBig, base, [base], [{ key: 'h', dir: base }], 'h') as OwnerIndex;
            const rows = groupRows('unstaged', paths, { root: base, mode: 'tree', folds, owners: index });
            runs.push(performance.now() - start);
            made = rows.length + ownersBig.records.length * 0;
            if (round === 0) log(`  records=${ownersBig.records.length} rows=${rows.length}`);
        }
        log(`  ms per build of records, index and tree rows, five runs: ${runs.map((ms) => ms.toFixed(1)).join(', ')}`);
        void made;
    }
    void t;
    writeFileSync(join(here, 'cases.out'), `${lines.join('\n')}\n`);
    expect(lines.length).toBeGreaterThan(0);
});
```

`.agents/scratch/base.test.ts` (the base copy of `src` and `config` was copied to `.agents/scratch/base/` for it):

```ts
// The first run on the unchanged tree of the case "Commit with nothing staged under the folder":
// the same synthetic repository and the same requests as cases.test.ts sends, through the git
// route of the base copy (base/, copied from migration-O208-base: src and config).
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';
import { engineDir, loadConfig } from './base/src/lib/data/sources/config.ts';
import { handleGit, type GitOptions } from './base/src/lib/server/git/git-routes.ts';
import { mintToken } from './base/src/lib/server/core/auth.ts';
import { noCredentials } from '../../tests/fixtures/doubles.ts';
import { gitPost } from '../../tests/routes/git/request.ts';

const here = dirname(fileURLToPath(import.meta.url));
const ENV = {
    ...process.env,
    TMPDIR: here,
    GIT_CEILING_DIRECTORIES: here,
    GIT_CONFIG_GLOBAL: '/dev/null',
    GIT_CONFIG_SYSTEM: '/dev/null'
};
process.env.GIT_CONFIG_GLOBAL = '/dev/null';
process.env.GIT_CONFIG_SYSTEM = '/dev/null';
process.env.GIT_CEILING_DIRECTORIES = here;
const lines: string[] = [];
const log = (line: string): void => void lines.push(line);
const git = (dir: string, ...args: string[]): string =>
    execFileSync('git', args, { cwd: dir, env: ENV, encoding: 'utf8' });
function put(dir: string, path: string, body: string): void {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), body);
}

it('runs the commit case on the unchanged tree', async () => {
    const top = join(here, 'ws-base');
    rmSync(top, { recursive: true, force: true });
    mkdirSync(top, { recursive: true });
    git(top, 'init', '-q', '-b', 'main');
    git(top, 'config', 'user.email', 'nobody@example.invalid');
    git(top, 'config', 'user.name', 'Nobody');
    git(top, 'config', 'commit.gpgsign', 'false');
    put(top, 'README.md', 'one\n');
    put(top, 'CLAUDE.md', 'one\n');
    put(top, 'projects/active/alpha/notes.md', 'one\n');
    git(top, 'add', '-A');
    git(top, 'commit', '-q', '-m', 'Base');
    put(top, 'README.md', 'two\n');
    put(top, 'CLAUDE.md', 'two\n');
    put(top, 'projects/active/alpha/notes.md', 'two\n');
    put(top, 'projects/active/alpha/admin/form.txt', 'new\n');
    put(top, 'teaching/slides.md', 'new\n');
    git(top, 'add', 'README.md');
    log('porcelain before:');
    log(git(top, 'status', '--porcelain', '--untracked-files=all').trimEnd());
    const token = mintToken();
    const options: GitOptions = {
        config: loadConfig(engineDir()).config,
        claudeBin: 'claude',
        rootsFor: () => [top],
        credentials: noCredentials(),
        trash: () => Promise.resolve()
    };
    const folder = 'projects/active/alpha';
    const send = async (body: Record<string, unknown>): Promise<string> => {
        const sent = { root: top, confirm: true, folder, ...body };
        const answer = await handleGit(gitPost(token, sent), token, options);
        return `${String(body.action)} ${answer.status} ${await answer.text()}`;
    };
    log(await send({ action: 'stageAll', group: 'changed', paths: ['projects/active/alpha/notes.md'] }));
    log(await send({ action: 'stageAll', group: 'untracked', paths: ['projects/active/alpha/admin/form.txt'] }));
    log(await send({ action: 'commit', how: 'commit', message: 'Alpha only' }));
    log('git show --stat --format=%s HEAD:');
    log(git(top, 'show', '--stat', '--format=%s', 'HEAD').trimEnd());
    log('porcelain after:');
    log(git(top, 'status', '--porcelain', '--untracked-files=all').trimEnd());
    writeFileSync(join(here, 'base.out'), `${lines.join('\n')}\n`);
    expect(lines.length).toBeGreaterThan(0);
});
```

`.agents/scratch/` is removed before this report; see the row in the table.

## DONE / NOT DONE

The last round ran twice. Its first run was red on `tests/checks/imports/order.test.ts` (the owners modules in `state/sources` imported `state/workbench` and `state/boards`, which stand above it) and on `tests/checks/diagrams/diagrams.test.ts` (two arrows of `layer-state` running along each other, drawn from those imports); `owner-input.ts` now sits in the view folder and hands `hubPathsOf` to `owners.ts`, and the second run, after that last change and `npm run diagrams`, is the one quoted below.

| Item | State | Command and output |
| --- | --- | --- |
| Git tests of the changed files (G33, G6 and the existing git tests) | DONE | `env -u TMPDIR nice -n 10 npx vitest run --maxWorkers 4 --testTimeout 20000 --hookTimeout 60000 --reporter verbose tests/server/git/folder.test.ts tests/routes/git/git.test.ts tests/routes/git/untracked.test.ts tests/server/git/git-write.test.ts tests/server/git/git-ops.test.ts tests/server/git/refs tests/server/git/untracked tests/server/accounts/connect/git/routes.test.ts tests/server/core/git-failure.test.ts`: ` Test Files  12 passed (12)` / `      Tests  94 passed (94)` / exit 0 |
| Other tests of the changed files | DONE | `env -u TMPDIR nice -n 10 npx vitest run --maxWorkers 4 tests/views/sources/repositories tests/state/sources/repositories tests/views/shared/changes tests/data/helpers/hub-names.test.ts tests/routes/docs/wallpaper.test.ts tests/state/client/held-unsaved.test.ts tests/state/system/refactor-preview.test.ts`: ` Test Files  10 passed (10)` / `      Tests  105 passed (105)` / exit 0 |
| Tree checks the change touches | DONE | `env -u TMPDIR nice -n 10 npx vitest run --maxWorkers 4 --testTimeout 0 --hookTimeout 0 tests/checks/source/keys.test.ts tests/checks/source/catalog-file-keys.test.ts tests/checks/source/comment-width.test.ts tests/checks/source/history.test.ts tests/checks/tree/boundaries.test.ts tests/checks/tree/size.test.ts tests/checks/tree/duplication.test.ts tests/checks/diagrams/diagrams.test.ts tests/checks/imports/order.test.ts tests/checks/imports/cycles.test.ts`: ` Test Files  10 passed (10)` / `      Tests  126 passed (126)` / exit 0 |
| Prettier | DONE | `tr '\n' '\0' < changed.txt \| xargs -0 npx prettier --check` over the 40 changed files: `Checking formatting...` / `All matched files use Prettier code style!` / exit 0 |
| ESLint | DONE | `grep -v "\.yml$" changed.txt \| tr '\n' '\0' \| xargs -0 npx eslint`: no output, exit 0 |
| ASCII gate | DONE | `printf '%s\0' $(cat changed.txt) \| xargs -0 sh -c 'LC_ALL=C perl -ne '"'"'my $l = $_; $l =~ s/\xC3[\x80-\xBF]//g if $ARGV =~ m{^config/}; print "$ARGV:$.:$_" if $l =~ /[^\x20-\x7E\n]/; close ARGV if eof'"'"' "$@"' _`: no output, exit 0. The tree-wide form of `tests/tiers/run.mjs` `ASCII_GATE` (`find src tests bin config -type f ! -name local.yml`): no output, exit 0 |
| npm run check | DONE | `nice -n 10 npm run check`: `COMPLETED 4736 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`, exit 0 |
| npm run diagrams | DONE | `nice -n 10 npm run diagrams`, exit 0; `git status --short docs` lists `channels`, `layer-server`, `layer-state`, `layer-views` and `layers` (`.dot` and `.svg` each), the import counts the step changes (for example `"folder server/git to folder server/core" [label="72"` from 63) |
| Unused exports | DONE | `sh utils/unused-exports.sh` (336 lines, header `Unused exports (226)`) against the base's 336: `diff` prints only the move of `git-message.ts`: `> src/lib/server/git/commit/git-message.ts: TIMEOUT_MS` / `< src/lib/server/git/git-message.ts: TIMEOUT_MS` / `> src/lib/server/git/commit/git-message.ts: Ask` / `< src/lib/server/git/git-message.ts: Ask`; both lines are on the base list under the old path. No line is added |
| Each new test run on the unchanged tree and after | DONE | see the first run above and the tests section |
| History-word grep | DONE | see "History words" below |
| Name grep after the moves | DONE | `grep -rn "git/git-message\|repositories/replace-preview\|server/git/git-message" src tests config docs README.md --exclude=local.yml`: no output |
| Case program | DONE | the two runs quoted above |
| `.agents/scratch/` removed | DONE | `rm -rf .agents/scratch; ls -A .agents; ls .agents/scratch`: `plan.yaml` / `ls: .agents/scratch: No such file or directory` |
| Folder counts | DONE | `ls -A <folder> \| wc -l`: `server/git` 10, `server/git/commit` 3, `state/sources/repositories` 10, `.../repositories/changes` 3, `.../repositories/diff` 8, `views/sources/repositories` 10, `.../changes` 4, `.../repo` 4, `views/shared/changes` 6, `.../groups` 6, `tests/server/git` 10 |
| Sizes | DONE | `wc -l`: `git-write.ts` 870 (limit 880), `Repositories.svelte` 500, `Repo.svelte` 457, `GroupList.svelte` 386, `CommitBox.svelte` 394 (limit 520 for Svelte) |
| The three looks | not mine | the orchestrator's; what each should show is under "Before and after" |

### History words

`grep -E "\b(before|used to|no longer|still|always has been|always had|as before|previously|the step adds|after this package lands)\b"` over the comment lines and test titles the step adds (`diff <base> <file> \| grep '^>'` per changed file) prints eleven lines; each "before" says the order of two operations, not history:

- `folder-changes.ts`: ` * before git runs; a status read that fails is answered with git's reason.`
- `git-message.ts`: ` * the commit box stages before it commits.` and ` * is refused before the CLI is started,` (the moved file's own lines)
- `folder-commit.ts`: `// refused before anything runs,` and ` * folder are each refused before the temporary index is made;`
- `git-index.ts`: ` * names, with no time limit and ended by Cancel. An empty list is refused before git runs.`
- `git-refs.ts`: ` * refused before anything runs: \`git worktree remove\` would refuse it too,` (moved from git-write.ts)
- `GroupList.svelte`: `/** Ask before throwing away every change Changes lists, naming how many paths it lists. */`
- `Repositories.svelte`: `/** The questions asked before a write on the repository shown (repo/repo-asks.ts). */`
- `owner-input.ts`: `* before the config payload.`
- `repo-asks.ts`: `// asks before a write on the repository it shows:`

## Tests for G33 and G6

G33 (each git action does only what it names), `tests/server/git/folder.test.ts`, tagged slow:

- `the changes under a folder` > `reads every change under the folder past 200 a group, and none of another folder's` (proof; unchanged tree: `expected 400 to be 200`)
- `the writes of a group over the paths a folder lists` > `stages the listed paths as literal names and nothing outside them` (proof; porcelain before and after are its assertions: after is `' M outside.txt'`, `'M  projects/alpha/kept.txt'`, `'A  "projects/alpha/with space.txt"'`, `'A  projects/alpha/x[1].txt'`, `'?? projects/alpha/x1.txt'`)
- `the writes of a group over the paths a folder lists` > `unstages and discards the listed paths and sends the listed untracked ones to the Trash` (proof)
- `the commit limited to a folder` > `commits the folder's staged paths and leaves a path staged outside it staged` (proof)
- `the commit limited to a folder` > `holds with a post-commit hook that amends the commit` (proof; the hook is the case's own `core.hooksPath`)
- `the commit limited to a folder` > `commits the version a partially staged file holds in the index` (proof)
- `the commit limited to a folder` > `commits a staged rename from inside the folder to outside it whole` (proof)

G6 (the confirms):

- `tests/routes/git/git.test.ts` > `the git endpoint` > `refuses a commit limited to a folder that the page did not confirm` (audit: `commit` is in the route's `CONFIRMED` on the unchanged tree, and the test passed there)
- `tests/server/git/folder.test.ts` > `the commit limited to a folder` > `refuses a commit limited to a folder while a merge is in progress` (proof; unchanged tree: `expected { Object (error) } to deeply equal { Object (error) }`)

After the change all nine pass (`--reporter verbose`, the `<check mark>` lines of each). Changed existing test: `tests/server/git/git-write.test.ts` imports `createWorktree` and `removeWorktree` from `git-refs.ts`, where they moved; no assertion changed (`diff` prints only the import lines).

Code lines: G33 `src/lib/server/git/git-index.ts`, `src/lib/server/git/git-write.ts`, `src/lib/server/git/commit/folder-commit.ts`, `src/lib/server/git/commit/folder-changes.ts`, `src/lib/server/git/git-routes.ts`, `src/lib/server/git/git-reads.ts`; G6 `src/lib/server/git/git-routes.ts`, `src/lib/server/git/commit/folder-commit.ts`.

## What is on the tree

- `docs/HELP.md:64` (Repositories limited to the workbench's folder): still true, and now true of the changes too.
- `docs/HELP.md:215` (the time limits and Cancel): made incomplete; the group actions of a workbench's tab and the limited commit have no time limit and Cancel stops them. Replacement in "Doc text".
- The Repositories section of `docs/HELP.md:207-218`: made incomplete; it names neither the limited Changes nor Group by Owner. Replacement in "Doc text".
- `docs/data-map.md`: `grep -n -i "repositories\b\|owner\|in_folder" docs/data-map.md` prints lines 33, 78, 204, 254, 390, 522 and 524, none about the Repositories view's changes; still true.
- CommitBox's head comment (`:30-36` on the base): rewritten (`CommitBox.svelte:38-45`, the folder's stage-first rule, the confirm's sentence, the waits).
- `git-diffs.ts:10`: rewritten (the git-message path, and `commitDiff` with a folder).
- Head comments of `git-write.ts`, `git-index.ts`, `git-routes.ts`, `git-reads.ts`, `git-refs.ts`, `Repositories.svelte`, `Repo.svelte`, `Changes.svelte`, `GroupList.svelte`, `FolderRow.svelte`, `change-menu.ts`, `diff-read.ts`, `diff/subject.ts`, `change-tree.ts`, `repositories.ts`, `repositories.svelte.ts`: rewritten where the step changed what they describe; the rest of each still true.
- `config/text/views/sources/repositories.yml` `in_folder: In {0}/{1}`: kept, as item 4 says.

## Files

| File | Lines before | Lines after |
| --- | --- | --- |
| src/lib/data/helpers/files/paths.ts | 257 | 273 |
| src/lib/server/core/git/parse.ts | 839 | 839 |
| src/lib/server/git/commit/folder-changes.ts | new | 59 |
| src/lib/server/git/commit/folder-commit.ts | new | 160 |
| src/lib/server/git/commit/git-message.ts | moved from src/lib/server/git/git-message.ts (161) | 171 |
| src/lib/server/git/git-diffs.ts | 322 | 332 |
| src/lib/server/git/git-index.ts | 592 | 632 |
| src/lib/server/git/git-reads.ts | 333 | 342 |
| src/lib/server/git/git-refs.ts | 213 | 305 |
| src/lib/server/git/git-routes.ts | 535 | 557 |
| src/lib/server/git/git-write.ts | 879 | 870 |
| src/lib/state/sources/explorer/view/limit.ts | 74 | 77 |
| src/lib/state/sources/repositories/change-tree.ts | 378 | 382 |
| src/lib/state/sources/repositories/changes/limited.ts | new | 127 |
| src/lib/state/sources/repositories/changes/owner-rows.ts | new | 205 |
| src/lib/state/sources/repositories/changes/owners.ts | new | 296 |
| src/lib/state/sources/repositories/diff/replace-preview.ts | moved from src/lib/state/sources/repositories/replace-preview.ts (75) | 75 |
| src/lib/state/sources/repositories/diff/subject.ts | 212 | 225 |
| src/lib/state/sources/repositories/repositories.svelte.ts | 654 | 700 |
| src/lib/state/sources/repositories/repositories.ts | 682 | 699 |
| src/lib/state/sources/search/search.svelte.ts | 555 | 555 |
| src/lib/views/shared/changes/CommitBox.svelte | 361 | 394 |
| src/lib/views/shared/changes/groups/FolderRow.svelte | 123 | 184 |
| src/lib/views/shared/changes/groups/GroupList.svelte | 365 | 386 |
| src/lib/views/shared/changes/groups/change-menu.ts | 300 | 311 |
| src/lib/views/sources/repositories/Repositories.svelte | 520 | 500 |
| src/lib/views/sources/repositories/changes/Changes.svelte | 76 | 123 |
| src/lib/views/sources/repositories/changes/owner-index.svelte.ts | new | 57 |
| src/lib/views/sources/repositories/changes/owner-input.ts | new | 81 |
| src/lib/views/sources/repositories/changes/uncut-reads.svelte.ts | new | 88 |
| src/lib/views/sources/repositories/diff/diff-read.ts | 207 | 242 |
| src/lib/views/sources/repositories/repo/Repo.svelte | 407 | 457 |
| src/lib/views/sources/repositories/repo/repo-asks.ts | new | 105 |
| src/routes/api/(git)/git/+server.ts | 38 | 38 |
| tests/routes/git/git.test.ts | 157 | 179 |
| tests/server/git/folder.test.ts | new | 249 |
| tests/server/git/git-write.test.ts | 447 | 445 |
| config/text/server.yml | 654 | 656 |
| config/text/views/sessions/changes.yml | 139 | 142 |
| config/text/views/sources/repositories.yml | 357 | 364 |
| docs/diagrams/channels, layer-server, layer-state, layer-views, layers (.dot, .svg) | regenerated | regenerated |

Command: `wc -l` on each file of the worktree and of `migration-O208-base`; the list is `diff -rq <base copy> <worktree>` over `src`, `tests` and `config` (`utils` has no difference, `diff -rq` exit 0).

Files outside the brief's path list, each needed by the change:

- `git-write.ts`: the one call site of `read-tree`, `ls-files -s`, `update-index` and the commit with `GIT_INDEX_FILE`, as its rule of one call site per subcommand asks; `add` and `restore` take literal paths.
- `git-refs.ts`: the worktree section moved here from `git-write.ts`, which was at 879 of 880 lines.
- `git-reads.ts`: `GET /api/git?status=<root>&folder=` for the uncut read.
- `server/core/git/parse.ts`: `QUIET` and `UNMERGED` exported for `folder-commit.ts` (no line count change).
- `data/helpers/files/paths.ts`: `changeUnder`, the one rule for "a change under a folder" (either side of a rename), read by the server and the client.
- `routes/api/(git)/git/+server.ts`, `state/sources/search/search.svelte.ts`: import paths of the two moved files.
- `views/sources/repositories/diff/diff-read.ts`, `state/sources/repositories/diff/subject.ts`: Open Changes of a limited tab reads the folder's paths (`DiffSubject.folder`).

## Judgment calls

1. Folder limits: `git-message.ts` moved into the new `server/git/commit/` beside the folder commit; the new client modules are in `state/sources/repositories/changes/`; `replace-preview.ts` moved into `state/sources/repositories/diff/`; the worktree section of `git-write.ts` moved to `git-refs.ts`.
2. A limited write is the existing action with a non-empty `folder` field and the `paths` the tab lists (`stageAll`, `unstageAll`, `discardAll`, `commit`, `suggest`); an empty folder runs the action as before the step.
3. In a limited tab whose group the channel cut at 200, the head writes, the commit box's button and Open Changes wait until the uncut lists arrive (`GroupList.svelte` `stuck`, `commit_folder_cut`), so no write acts on a cut list.
4. The uncut lists are read again each time the channel pushes a new state of the repository (object identity), and only for a repository the tab shows or limits.
5. The Open Changes pane of a cut group reads the group uncut in every Changes section, a session's included, so it covers every path; a session's rows and buttons are unchanged.
6. Owner kinds are keyed by the collection's key, so a hub's and another hub's funding share one Funding kind; a record of another hub carries that hub's name in muted words.
7. The feed files (`leads`, `radar`) have no collection in the snapshot; they are owned as their collection's record through the hubs' `collections:` lists of the config payload, and their kind is named as the view catalogue names the view: "Position Leads", where the brief says "Leads".
8. A collection no catalogue view lists is drawn after the catalogued ones, ordered by title.
9. The leftover kind's row id is `owner:<group>:` (its kind id is the empty string); a folder row under an owner row has the id `<owner row id>:dir:<path>`.
10. A record of a hub the workspace does not name owns nothing.
11. Kind and record rows offer Stage, Unstage and Discard with its confirm, not Add to .gitignore, and their hover words are their own (`owner_stage_title`, `owner_unstage_title`, `owner_discard_title`).
12. `add` and `restore` take every path as a literal name for every caller (`GIT_LITERAL_PATHSPECS=1`), so the existing folder row and path actions (Stage, Unstage, Discard, resolve's add) also take a name with `[` or `*` as that one path.
13. Suggest of a limited tab describes the folder's staged diff; the outside side of a staged rename into the folder is not in it.
14. The limited commit's confirm carries one more sentence (`commit_folder_detail`); Discard All's count in an unlimited tab is unchanged.
15. `owner-input.ts` is in the view folder, since the view catalogue (`state/workbench`) and `hubPathsOf` (`state/boards`) stand above `state/sources` in the folder order; it hands `hubPathsOf` to `owners.ts` as `pathsOf`.

## Before and after, for the looks

- A project tab (Open Workbench on a project of the research hub, Repositories): before, Changes lists every change of the hub's repository, first 200 a group; after, only the paths under the project folder, with the group counts, the Repositories badge of RepoList and the row count matching; the rail badge stays the whole workspace's.
- Its Stage All, Unstage All, Discard All and Discard All Untracked: after, act on the folder's listed paths only, the confirms counting those.
- Its Commit: after, commits only what is staged under the folder; with nothing staged there, stages the folder's changed and new files first; the confirm says "Only the paths under {0} are committed; a path staged outside it stays staged."; refused with "A commit of one folder waits until the merge or cherry pick in progress is finished." during a merge or cherry pick.
- Its Open Changes: after, opens the folder's files only.
- The hub's tab (no limit): a Group by Owner button (glyph `author`) in the Changes head, off by default; on, Staged, Changes and Untracked show Projects, the collections in catalogue order, then Hub, each with its count, and record rows under them; Merge stays plain. List and Tree are kept on toggling, and the toggle survives a reload (`owner` in the instance state).
- A record row's menu: Stage, Unstage, Discard (with its confirm) over that record's paths alone.
- A record of another hub: its row carries that hub's name, muted.
- A project tab: no Group by Owner button; a plain repository with no record: no button.
- A session's Changes section: the same rows and buttons as before.

## Wrong or impossible in the brief

- Nothing impossible. The brief names the Leads kind "Leads"; the catalogue names that view "Position Leads", which item 8's rule ("named ... as the catalogue does") gives (case output above).

## Doc text

`grep -n "has no time limit and Cancel stops it" docs/HELP.md`:

```
215:- A write that runs the repository's hooks, and Stage All's add of new files, has no time limit and Cancel stops it. Other git commands time out after 10 seconds (60 for Fetch).
```

Replacement:

```
- A write that runs the repository's hooks, Stage All's add of new files, and each group action of a workbench's Repositories has no time limit and Cancel stops it. Other git commands time out after 10 seconds (60 for Fetch).
```

`grep -n "Oculus keeps the repositories below a hub" docs/HELP.md`:

```
218:- Oculus keeps the repositories below a hub out of the hub's git, as the [Data map](data-map.md#repositories-below-a-hub) says.
```

Two lines to add after line 218:

```
- On a workbench, Changes lists the paths under the folder alone, and its counts, Stage All, Unstage All, Discard All, Open Changes, Suggest and Commit act on those paths. Commit commits what is staged under the folder and leaves a path staged outside it staged; with nothing staged there it first stages the folder's changed and new files. It is refused during a merge or a cherry pick.
- Group by Owner, in the head of Changes, sorts Staged, Changes and Untracked under Projects, the collections in the order of the view catalogue, and Hub (the repository's folder name in a repository that is no hub), then under the project, entry or data file that holds each path. A record of another hub carries that hub's name. It is not offered on a workbench, nor for a repository that holds no record.
```

`docs/data-map.md`: no line made false or incomplete (`grep -n -i "repositories\b\|owner\|in_folder" docs/data-map.md`, lines 33, 78, 204, 254, 390, 522, 524).

# Repair round 1

The 17 items of `.scratch/migration/agents/briefs/O208-round-1.md` are all fixed; nothing of the round is left undone, and every check below is green. The rulings' widened path list was used for `repo-asks.ts` and `paths.ts`, and two more files outside the round-1 list are changed because a ruling needs them: `RepoList.svelte` (item 4: RepoList draws no count for a pending limited read) and `ProjectCards.svelte` (item 6: the cards and the owner rows read one label function).

## Open items

None. No item of the round needs a ruling of Axel's.

## The items

1. B1. A session's Changes section is as on the base. `groupSubject(root, group, folder, session)` (`change-menu.ts`) adds `folder` to the diff subject only when no session is given, and `diff-read.ts` `groupList` returns the listed paths when `folder === undefined`, or when the folder is `''` and the state cut no group. A session's pane therefore names no folder and reads the paths its session lists; the Repositories view's pane names its folder (`''` for the whole repository) and reads uncut where the channel cut. `subject.ts` keys the pane `group@<group>` with no folder and `group@<group>@<folder>` with one, so the Repositories pane of the whole repository (`group@changed@`) and a session's pane (`group@changed`) are two panes. Test: `tests/views/sources/repositories/diff/diff-read.test.ts` "reads the paths a session lists, never the group uncut" (fetch is stubbed; it reads `a.txt`, `b.txt` and no `status=` URL) and "reads the Repositories view's group uncut where the channel cut it" (`status=` first, then a, b and c).
2. B2. `commitStage(listed, folder)` (`limited.ts`) is read once, when the confirm is asked (`CommitBox.svelte` `const plan = commitStage(git, folder)`), from the tab's uncut lists: the counts the confirm says and the changed and untracked paths `stageAndCommit` stages through `stageListed` (`stageAll` with `folder` and `paths`) before the commit with `folder`. A tab limited to none keeps the held counts and stages each whole group (`paths: null`). Tests: `limited.test.ts` "stages every changed and untracked path of the folder the read gave, past 200" and "stages each whole group in a tab limited to none, counting what the channel held"; `folder.test.ts` "commits every changed and untracked path of the folder past 200 a commit with nothing staged takes". That test reads the uncut lists through the route, builds a channel state cut at 199 untracked, and sends the three bodies the commit box sends. `[stage.changed, stage.untracked]` is `[1, 230]`, 231 paths are committed, all under the folder, and the porcelain after is `[' M outside.txt', '?? loose.txt']`.
3. B3. `statusIn(at, visit, how)` (`git-write.ts`) takes `{ untracked?: 'normal'; renames?: true }`; `folder-commit.ts` reads with `{ untracked: 'normal', renames: true }`, so the status read passes `--renames`. Stage All's untracked read (`git-index.ts`) passes `{ untracked: 'normal' }`. Test: `folder.test.ts` "commits a rename from inside the folder to outside it whole with renames off in the configuration" sets `status.renames false` and `diff.renames false` in the synthetic repository.
4. B5. A limited tab keeps the last uncut lists of the same repository and folder while a read runs (`uncutStarted`), takes the new lists when a read lands and keeps the last ones with the failure when it fails (`uncutLanded`); `uncut-reads.svelte.ts` holds them per root. `listedCount(listed, folder)` is `null` for a limited tab whose list is still cut (before the first read lands, or after the first read failed), and then `Changes.svelte` and the group head draw no count and `RepoList.svelte` draws no badge for that repository. The failure row stays (`failure={uncut.failure(shown)}`). On the last lists the group heads and the commit box are enabled, since `limitedGit` over held lists cuts no group. Tests: `limited.test.ts`, eight cases (pending first read, landed and kept while the next runs, a later failure keeping the lists, a first failure with no count, another folder, a tab limited to none, and the two `commitStage` cases above).
5. B6. Kind and record row ids are `owner:<root>:<group>:<kind>[:<record>]` (`owner-rows.ts` `ownerKindId`, `ownerRecordId`). `ownerFoldIds(root, git, owners)` gives every kind, record and `:dir:` id the repository draws; `prunedCollapsed(collapsed, root, git, commit, owned)` (`change-tree.ts`) drops an `owner:<root>:` id not in `owned`, and leaves another root's ids. `Repositories.svelte` prunes with `ownerFoldIds(shown, held, records.index)`. The `owner:` prefix of decision 3 is kept. Test: `owner-rows.test.ts`, two cases (the ids of two repositories differ; the prune keeps the live ids, drops the dead record, its folder id and the kind of another group, keeps another root's id, drops all of the root's with no owners, and leaves the list as it is with no `owned`).
6. S5. A project's row is titled and ordered by `labelOf` of `state/boards/focus` (`short` when set, else `title`). `owner-input.ts` hands it to `owners.ts` as `OwnerInput.labelOf`, and `ProjectCards.svelte` calls the same function in place of its local copy, which is removed. Test: `owner-records.test.ts` "titles and orders a project's row by its card's label, the short handle where it has one" (`['Alpha', 'Beta']` for a project titled Zeta with short Alpha, and one titled Beta).
7. T6. A collection kind is keyed `collection:<key>` (`owners.ts` `collectionKind`), and the Projects kind stays `projects`. Test: `owner-records.test.ts` "keeps a collection keyed projects a kind apart from Projects" gives `[['projects', 'Projects'], ['collection:projects', 'Project list']]`.
8. T5. `deepestTop` is removed; `owners.ts` uses `deepestHolding` of `data/helpers/files/paths.ts` for the hub top and for the hub (`deepestHolding(tops, (one) => one, place)?.item`, `deepestHolding(hubs, (hub) => hub.dir, top)?.item`). `grep -rn "shortOf\|deepestTop" src tests config docs README.md --exclude=local.yml`: no output, exit 1.
9. P2. Test `tests/views/shared/changes/discard-untracked.test.ts`: in a tab limited to `projects/alpha`, the paths GroupList hands to `askTrash` (`entryPaths(listed.untracked)`) are `projects/alpha/new.txt` and `projects/alpha/deep/more.txt`, not `projects/alphabet/near.txt` or `loose.txt`, and the confirm asked is `git.trash_confirm_many(2)`. GroupList's `discardUntracked` takes `entryPaths(git.untracked)` of the limited state.
10. P3. The hook test (`folder.test.ts` "holds with a post-commit hook that amends the commit") writes a post-commit hook that appends `${AMENDED:-first}` to `.git/hook-runs`, exits when `$AMENDED` is set, and otherwise runs `AMENDED=1 git commit --amend --no-verify -C HEAD -q`. The hook tests `$AMENDED`: the first run amends, and the amend's own run ends there. The test asserts the marker reads `first\n1\n`, the reflog's last two entries are `commit (amend): Hooked` and `commit: Hooked`, the commit holds the folder's path alone, and `outside.txt` stays staged.
11. P4. Test `tests/server/git/git-write.test.ts` "stages, unstages and discards a path whose name holds brackets, and not the path they match": with `x[1].txt` and `x1.txt` both changed, Stage of `x[1].txt` leaves `' M x1.txt'`, Unstage leaves `'M  x1.txt'` staged, and Discard restores `x[1].txt` and leaves `x1.txt` with its change. Its base run is quoted below.
12. T1. `src/lib/data/helpers/worktrees.ts:4` and `:51` name `server/git/git-refs.ts` for the worktree write and `worktreeRefusal`.
13. T2. The head comment of `src/lib/server/core/git/parse.ts` names every status reader: `core/git/state.ts`, and under `server/git` `git-write.ts`, `git-refs.ts`, `git-index.ts`, `git-diffs.ts`, `deposit/deposit.ts` through `deposit/deposit-git.ts`, `commit/folder-commit.ts` and `commit/folder-changes.ts`. It names both users of `statusCollector`: `core/git/state.ts` and `commit/folder-changes.ts`.
14. T3. The head paragraph of `diff-read.ts` is rewrapped as a whole, as is every comment the round edited.
15. T4. `GroupRow`, `GroupLayout` (`owner-rows.ts`), `OwnedKind` (`owners.ts`), `UncutWant`, `UncutDeps` (`uncut-reads.svelte.ts`) and `OwnerSources` (`owner-input.ts`) are local types. `grep -n "^type"` in those files prints each without `export`.
16. S4. Under "Host- and user-visible changes" below.
17. B4. Under "Before and after" below.

## Host- and user-visible changes

- The diff pane's saved state (`subject.ts` `heldDiffShape`) has a key `folder: z.string().optional()`. A pane the Repositories view opens from a group head carries it (`''` for the whole repository, else the folder the tab is limited to) and reads the group under that folder, uncut where the channel cut it. A saved pane without it, such as a pane saved before the step or one a session opens, reads the group as the git state lists it: the paths a session lists, and for a cut group the first 200 paths of the channel. The pane's id gains the folder (`group@changed@<folder>`), so a saved Repositories pane and a session's pane of the same group are two panes.

## Before and after

- Every caller of `add` and `restore` takes its paths as literal names (`GIT_LITERAL_PATHSPECS=1` in `addTo` and `restore`, `git-write.ts`). Before, a row's Stage, Unstage or Discard of `x[1].txt` (the `stage`, `unstage` and `discard` actions, and the folder rows and menus that send them) also acted on `x1.txt`, which the glob `x[1].txt` matches; after, it acts on that path alone. The same holds for Complete Merge (`resolveMerge`) and Mark Resolved (`markResolved`), which stage one named path, and for the limited group actions. Stage All's untracked add was literal on the base already (`git-index.ts:179` on the base). Stage All's `add -u -- .` and Unstage All's and Discard All's `restore .` name the root, which a literal `.` names too.

## Corrections to round-1 judgment calls

- Call 5 is reversed by item 1: a session's Open Changes reads the paths its session lists, as on the base; only the Repositories view's pane reads a cut group uncut.
- Call 6 is changed by item 7: a collection kind is keyed `collection:<key>`, so a collection keyed `projects` is its own kind. Collections of two hubs with the same key still share one kind.
- Call 9 is changed by item 5: row ids carry the repository root, `owner:<root>:<group>:<kind>[:<record>]`; the leftover kind's row id is `owner:<root>:<group>:`.

## The new tests on the unchanged tree

Command: the new and changed test files copied over a copy of `migration-O208-base`'s src, config and tests under `.agents/scratch/base/`, run with a vitest configuration that extends the worktree's and resolves every `$lib/` import to the copy: `env -u TMPDIR nice -n 10 npx vitest run --config .agents/scratch/base.config.ts --maxWorkers 4 --testTimeout 60000 --hookTimeout 120000 --reporter verbose ...`. Result: `Test Files  9 failed (9)` / `Tests  15 failed | 23 passed (38)`, exit 1. Two scratch variants ran beside the real files, since the real files import functions the base lacks: `folder-base.test.ts` (folder.test.ts without the past-200 commit test and its imports) and `diff-read-base.test.ts` (diff-read.test.ts with the subject written out in place of `groupSubject`).

| Test | Kind | Unchanged tree |
| --- | --- | --- |
| `limited.test.ts`, all | proof (item 4, item 2) | `Error: Cannot find module '../../../../../src/lib/state/sources/repositories/changes/limited.ts'`: the base keeps no uncut lists and draws the cut count |
| `owner-rows.test.ts`, both | proof (item 5) | `Cannot find module '.../changes/owner-rows.ts'` |
| `owner-records.test.ts`, both | proof (items 6, 7) | `Cannot find module '.../changes/owners.ts'` |
| `discard-untracked.test.ts` | proof (item 9) | `Cannot find module '.../changes/limited.ts'` |
| `folder.test.ts` past-200 commit | proof (item 2) | the file fails at import: `Cannot find module '../../../src/lib/state/sources/repositories/changes/limited.ts'` |
| `folder.test.ts` hook test | proof (item 10) | `expected [ 'outside.txt', <horizontal ellipsis>(1) ] to deeply equal [ 'projects/alpha/kept.txt' ]` |
| `folder.test.ts` renames off | proof (item 3) | `expected [ 'moved.txt', 'outside.txt', <horizontal ellipsis>(1) ] to deeply equal [ 'moved.txt', <horizontal ellipsis>(1) ]` |
| `git-write.test.ts` brackets | proof (item 11) | `expected [ 'M  x1.txt', 'M  x[1].txt' ] to deeply equal [ ' M x1.txt', 'M  x[1].txt' ]` |
| `diff-read.test.ts` Repositories pane | proof (item 1) | `expected '/api/git?diff=%2Fw%2Fhub&path=a.txt&s<horizontal ellipsis>' to contain 'status='` |
| `diff-read.test.ts` session pane | audit (item 1, preserved behaviour) | passes: `<check mark> ... reads the paths a session lists, never the group uncut 18ms` |

The other `folder.test.ts` tests fail on the base as quoted in the first round. `git-write.test.ts`'s two worktree tests fail there with `createWorktree is not a function` and `removeWorktree is not a function`: the test imports them from `git-refs.ts`, where the step moved them, and no assertion of theirs changed.

After the change all of them pass (the runs below).

## DONE / NOT DONE

The last round ran three times. The first was red on `tests/checks/source/comment-width.test.ts` (three comment lines of 101 columns: `owner-rows.ts:75` and line 1 of `limited.test.ts` and `owner-records.test.ts`), which are now rewrapped as whole paragraphs. The past-200 commit test now sends `folder` with its two stages and its commit, as the commit box does. The third run, after `npm run diagrams`, is the one quoted.

| Item | State | Command and output |
| --- | --- | --- |
| Git tests of the changed files | DONE | `env -u TMPDIR nice -n 10 npx vitest run --maxWorkers 4 --testTimeout 60000 --hookTimeout 120000 --reporter verbose tests/server/git/folder.test.ts tests/routes/git/git.test.ts tests/routes/git/untracked.test.ts tests/server/git/git-write.test.ts tests/server/git/git-ops.test.ts tests/server/git/refs tests/server/git/untracked tests/server/accounts/connect/git/routes.test.ts tests/server/core/git-failure.test.ts`: `Test Files  12 passed (12)` / `Tests  97 passed (97)`, exit 0 |
| Other tests of the changed files | DONE | `env -u TMPDIR nice -n 10 npx vitest run --maxWorkers 4 --reporter verbose tests/views/sources/repositories tests/state/sources/repositories tests/views/shared/changes tests/data/helpers/hub-names.test.ts tests/data/helpers/worktrees.test.ts tests/routes/docs/wallpaper.test.ts tests/state/client/held-unsaved.test.ts tests/state/system/refactor-preview.test.ts tests/views/boards/focus/rows.test.ts tests/state/boards/board/board-rules.test.ts tests/state/boards/board/board-new-project.test.ts`: `Test Files  18 passed (18)` / `Tests  254 passed (254)`, exit 0 |
| Tree checks | DONE | `env -u TMPDIR nice -n 10 npx vitest run --maxWorkers 4 --testTimeout 0 --hookTimeout 0` over `tests/checks/source/{keys,catalog-file-keys,comment-width,history}.test.ts`, `tests/checks/tree/{boundaries,size,duplication}.test.ts`, `tests/checks/diagrams/diagrams.test.ts`, `tests/checks/imports/{order,cycles}.test.ts`: `Test Files  10 passed (10)` / `Tests  126 passed (126)`, exit 0 |
| Prettier | DONE | `tr '\n' '\0' < changed.txt \| xargs -0 npx prettier --check` over the 48 changed files (`diff -rq` of src, tests and config against the base, `--exclude=local.yml`): `All matched files use Prettier code style!`, exit 0 |
| ESLint | DONE | `grep -v "\.yml$" changed.txt \| tr '\n' '\0' \| xargs -0 npx eslint`: no output, exit 0 |
| ASCII gate | DONE | the printf/perl form of the first round over the 48 files: no output, exit 0; over `find src tests config -type f ! -name local.yml`: 0 lines |
| npm run check | DONE | `nice -n 10 npm run check`: `COMPLETED 4740 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| npm run diagrams | DONE | `nice -n 10 npm run diagrams`, exit 0; `git status --short docs` lists the same 10 files as the first round (`channels`, `layer-server`, `layer-state`, `layer-views`, `layers`, `.dot` and `.svg`) |
| Unused exports | DONE | `sh utils/unused-exports.sh`: 335 lines, header `Unused exports (225)`, against the base's 336 and 226. `diff` prints the move of `git-message.ts` (`TIMEOUT_MS`, `Ask`, each under the new path in place of the old) and one removed line, `< src/lib/state/sources/repositories/change-tree.ts: TREE_GROUPS, folderPathsOf`, which `owner-rows.ts` now imports. No line is added |
| New tests on the unchanged tree | DONE | the table above |
| History-word grep | DONE | below |
| Name grep | DONE | `grep -rn "shortOf\|deepestTop" src tests config docs README.md --exclude=local.yml`: no output; the six types of item 15 occur only in their own files, unexported |
| Sizes | DONE | `wc -l`: `git-write.ts` 872 (limit 880), `Repositories.svelte` 506, `Repo.svelte` 458, `RepoList.svelte` 412, `GroupList.svelte` 388, `CommitBox.svelte` 398 (limit 520) |
| Folder counts | DONE | `ls -A <folder> \| wc -l`: `server/git` 10, `server/git/commit` 3, `state/sources/repositories` 10, `.../changes` 3, `.../diff` 8, `views/sources/repositories` 10, `.../changes` 4, `.../repo` 4, `views/shared/changes` 6, `.../groups` 6, `tests/server/git` 10, `tests/state/sources/repositories` 2, `.../changes` 2, `tests/views/sources/repositories` 5, `tests/views/shared/changes` 2 |
| `.agents/scratch/` removed | DONE | `rm -rf .agents/scratch; ls -A .agents`: `plan.yaml`; `ls .agents/scratch`: `No such file or directory` |
| The looks | not mine | the orchestrator's |

### History words

The grep of the first round, over the comment lines and test titles the step adds (each changed file diffed against the base, new files whole), prints 14 lines. Each "before" says the order of two operations, not history: `folder-changes.ts` ("refused before git runs"), `folder-commit.ts` (twice, "refused before anything runs", "refused before the temporary index is made"), `git-index.ts` ("refused before git runs"), `git-refs.ts` ("refused before anything runs"), `limited.ts` ("landed before it", "the state the tab lists before its first write", "null before one landed"), `GroupList.svelte` (twice, "Ask before"), `owner-input.ts` ("before the config payload"), `repo-asks.ts` and `Repositories.svelte` ("asks before a write"), and `folder.test.ts` ("read before the first write").

## Files of the round

| File | Lines (base, now) |
| --- | --- |
| src/lib/data/helpers/worktrees.ts | 74, 73 |
| src/lib/server/core/git/parse.ts | 839, 841 |
| src/lib/server/git/commit/folder-commit.ts | new, 162 |
| src/lib/server/git/git-index.ts | 592, 632 |
| src/lib/server/git/git-write.ts | 879, 872 |
| src/lib/state/sources/repositories/change-tree.ts | 378, 388 |
| src/lib/state/sources/repositories/changes/limited.ts | new, 195 |
| src/lib/state/sources/repositories/changes/owner-rows.ts | new, 238 |
| src/lib/state/sources/repositories/changes/owners.ts | new, 296 |
| src/lib/state/sources/repositories/diff/subject.ts | 212, 226 |
| src/lib/views/shared/card/record/sets/ProjectCards.svelte | 77, 73 |
| src/lib/views/shared/changes/CommitBox.svelte | 361, 398 |
| src/lib/views/shared/changes/groups/GroupList.svelte | 365, 388 |
| src/lib/views/shared/changes/groups/change-menu.ts | 300, 330 |
| src/lib/views/sources/repositories/RepoList.svelte | 400, 412 |
| src/lib/views/sources/repositories/Repositories.svelte | 520, 506 |
| src/lib/views/sources/repositories/changes/Changes.svelte | 76, 126 |
| src/lib/views/sources/repositories/changes/owner-input.ts | new, 84 |
| src/lib/views/sources/repositories/changes/uncut-reads.svelte.ts | new, 117 |
| src/lib/views/sources/repositories/diff/diff-read.ts | 207, 246 |
| src/lib/views/sources/repositories/repo/Repo.svelte | 407, 458 |
| tests/server/git/folder.test.ts | new, 307 |
| tests/server/git/git-write.test.ts | 447, 472 |
| tests/state/sources/repositories/changes/limited.test.ts | new, 128 |
| tests/state/sources/repositories/changes/owner-rows.test.ts | new, 110 |
| tests/views/shared/changes/discard-untracked.test.ts | new, 54 |
| tests/views/sources/repositories/diff/diff-read.test.ts | 55, 126 |
| tests/views/sources/repositories/owner-records.test.ts | new, 102 |

Command: `wc -l` on each file of the worktree and of `migration-O208-base`.

## Doc text of the round

The Group by Owner line proposed for `docs/HELP.md` under "Doc text" above gains the name of a project's row:

```
- Group by Owner, in the head of Changes, sorts Staged, Changes and Untracked under Projects, the collections in the order of the view catalogue, and Hub (the repository's folder name in a repository that is no hub), then under the project, entry or data file that holds each path; a project is named as its card names it. A record of another hub carries that hub's name. It is not offered on a workbench, nor for a repository that holds no record.
```

`docs/HELP.md` and `docs/data-map.md` are not edited.
