# O222 report: a collection's own data file drawn directly under its group in Changes with Group by Owner

Everything in the brief and in repair round 1 is done.

## Open items of the state file

`sed -n 176,190p .scratch/migration/orchestrator-state.md` shows the "Open items" heading with no item under it: none.

## The cases' first run (unchanged tree)

No case of the brief's rules was found wrong on the first run; no code was changed before it ran, and no ruling was needed.

The case-run program ran under vitest with a config of its own in `.agents/scratch/`. Both files are deleted (`ls .agents` prints `plan.yaml` alone). The config, `.agents/scratch/vitest.cases.config.ts`, in full:

```ts
// The config the case-run program of O222 runs under: the repository's own config, for its Svelte
// and SvelteKit plugins, with its one file in node.
import { defineConfig } from 'vitest/config';
import base from '../../vite.config.ts';

export default defineConfig(async (env) => {
    const config = await (base as (e: typeof env) => Promise<Record<string, unknown>>)(env);
    return {
        ...config,
        test: { include: ['.agents/scratch/cases.run.ts'], environment: 'node' }
    };
});
```

The program, `.agents/scratch/cases.run.ts`, in full:

```ts
// Case-run program for cases 1 to 16 of O222: the records, the grouping and the rows of Group by
// Owner over the fixture hub of tests/views/sources/repositories/owner-records.test.ts. It prints
// what each case gives and asserts nothing.

import { it } from 'vitest';
import type { Collection, GitEntry } from '../../src/lib/data/model/index.ts';
import { engineDir, loadConfig, textCatalog } from '../../src/lib/data/sources/config.ts';
import { setCatalog } from '../../src/lib/state/shared/words/text.ts';
import {
    changeGroups,
    collapsedFolds,
    prunedCollapsed
} from '../../src/lib/state/sources/repositories/change-tree.ts';
import {
    groupRows,
    ownerChangeRows,
    ownerFoldIds
} from '../../src/lib/state/sources/repositories/changes/owner-rows.ts';
import {
    groupByOwner,
    ownerIndex,
    ownerRecords,
    type OwnerIndex
} from '../../src/lib/state/sources/repositories/changes/owners.ts';
import { ownerInput } from '../../src/lib/views/sources/repositories/changes/owner-input.ts';
import { fixtureProject } from '../../tests/fixtures/entities-fixture.ts';
import { git } from '../../tests/fixtures/sessions-fixture.ts';

setCatalog(textCatalog(loadConfig(engineDir()).config));

const HUB = '/w/hub';
const OTHER = '/w/hub/vendor/other';
const DATA = '.oculus/data/academic/education.yml';
const LEADS = '.oculus/data/feeds/leads.yml';

function changed(path: string): GitEntry {
    return { path, status: 'M', added: 1, deleted: 0 };
}

/** A collection keyed education of the hub `root` at `dir`, its file `file` under `dir`. */
function education(root: string, dir: string, file: string, link: string): Collection {
    return {
        id: `${root}:education`,
        root,
        title: 'Education',
        file: `${dir}/${file}`,
        entries: [
            {
                id: 'one',
                root,
                title: 'The courses',
                fields: { link },
                file: `${dir}/${file}`,
                index: 0
            }
        ]
    };
}

type Setup = { collections?: Collection[]; other?: boolean };

function index(setup: Setup = {}): OwnerIndex {
    const folders = [
        { key: 'hub', dir: HUB, hub: true as const },
        ...(setup.other ? [{ key: 'other', dir: OTHER, hub: true as const }] : [])
    ];
    const records = ownerRecords(
        ownerInput({
            projects: [fixtureProject({ id: 'hub:alpha', root: 'hub', title: 'alpha' })],
            collections: setup.collections ?? [education('hub', HUB, DATA, 'education/courses/x')],
            folderOf: (project) => `${HUB}/projects/${project.id.slice('hub:'.length)}`,
            folders,
            views: [],
            config: undefined,
            vocabs: {
                lists: {
                    hub: {
                        collections: [
                            { key: 'education', file: DATA },
                            { key: 'leads', file: LEADS }
                        ]
                    }
                }
            }
        })
    );
    const hubs = folders.map((one) => ({ key: one.key, dir: one.dir }));
    const found = ownerIndex(records, HUB, [HUB], hubs, 'hub');
    if (found === null) throw new Error('no record');
    return found;
}

function grouping(owners: OwnerIndex, paths: string[]): string {
    return groupByOwner(owners, paths.map(changed))
        .map(
            (kind) =>
                `  kind ${kind.kind.id} (${kind.kind.label}) records=[${kind.records
                    .map(
                        (one) =>
                            `${one.record.id} "${one.record.title}" detail="${one.detail}" {${one.entries.map((e) => e.path).join(', ')}}`
                    )
                    .join('; ')}] loose=[${kind.loose.map((e) => e.path).join(', ')}]`
        )
        .join('\n');
}

function rows(
    owners: OwnerIndex | null,
    group: string,
    paths: string[],
    mode: 'list' | 'tree',
    closed: string[] = []
): string {
    return groupRows(group, paths.map(changed), {
        root: HUB,
        mode,
        folds: collapsedFolds(closed, HUB),
        owners
    })
        .map(
            (one) =>
                `  ${'  '.repeat(one.row.depth)}[d${one.row.depth} ${one.row.kind}] ${one.row.name}` +
                (one.owner ? ` count=${one.owner.count} detail="${one.owner.detail}"` : '') +
                ` id=${one.id}` +
                (one.fold ? ` fold=${one.fold}` : '')
        )
        .join('\n');
}

const say = (title: string, body: string): void => {
    console.log(`=== ${title}\n${body}`);
};

it('prints the cases', () => {
    const plain = index();
    const one = [DATA];
    const two = [DATA, 'education/courses/x/README.md'];

    say('case 1 grouping', grouping(plain, one));
    say('case 1 rows list', rows(plain, 'changed', one, 'list'));

    say('case 2 grouping', grouping(plain, two));
    say('case 2 rows list', rows(plain, 'changed', two, 'list'));

    say('case 3 grouping', grouping(plain, [LEADS]));
    say('case 3 rows list', rows(plain, 'changed', [LEADS], 'list'));

    const proj = ['projects/alpha/project.yml', 'projects/alpha/README.md'];
    say('case 4 grouping', grouping(plain, proj));

    say('case 5 grouping', grouping(plain, ['notes.txt']));
    say('case 5 rows list', rows(plain, 'changed', ['notes.txt'], 'list'));

    say('case 6 rows tree', rows(plain, 'changed', one, 'tree'));

    const self = index({ collections: [education('hub', HUB, DATA, DATA)] });
    const naming = ownerRecords(
        ownerInput({
            projects: [],
            collections: [education('hub', HUB, DATA, DATA)],
            folderOf: () => '',
            folders: [{ key: 'hub', dir: HUB, hub: true }],
            views: [],
            config: undefined,
            vocabs: null
        })
    ).records.filter((one) => one.places.includes(`${HUB}/${DATA}`));
    say('case 7 records naming the data file', `  ${naming.map((one) => one.id).join(', ')}`);
    say('case 7 grouping', grouping(self, one));
    say('case 7 rows list', rows(self, 'changed', one, 'list'));

    const state2 = git({ unstaged: two.map(changed) });
    const fold2 = ownerFoldIds(HUB, state2, plain) ?? new Set<string>();
    say('case 8 ownerFoldIds', [...fold2].map((id) => `  ${id}`).join('\n'));
    const old = `owner:${HUB}:changed:collection:education:collection:hub:education`;
    say(
        'case 8 prunedCollapsed of [old record id, kind id]',
        `  ${JSON.stringify(prunedCollapsed([old, `owner:${HUB}:changed:collection:education`], HUB, state2, '', fold2))}`
    );

    const keys = ownerChangeRows(state2, 'repo', {
        root: HUB,
        mode: 'list',
        folds: collapsedFolds([], HUB),
        owners: plain
    });
    say('case 9 ownerChangeRows', keys.map((k) => `  ${k.id} parent=${k.parent}`).join('\n'));

    const otherData = `vendor/other/${DATA}`;
    const both = index({
        other: true,
        collections: [
            education('hub', HUB, DATA, 'education/courses/x'),
            education('other', OTHER, DATA, 'courses/y')
        ]
    });
    say('case 10 grouping', grouping(both, [otherData]));
    say('case 10 rows list', rows(both, 'changed', [otherData], 'list'));

    const state11 = git({
        staged: [changed(DATA)],
        unstaged: [changed(DATA)],
        untracked: [{ path: LEADS, status: '?', added: 0, deleted: 0 }]
    });
    for (const group of changeGroups(state11)) {
        say(
            `case 11 group ${group.id} rows list`,
            rows(
                plain,
                group.id,
                group.entries.map((e) => e.path),
                'list'
            )
        );
    }

    say('case 12 merge rows (list and tree)', rows(plain, 'merge', one, 'list'));
    say('case 12 merge rows tree', rows(plain, 'merge', one, 'tree'));

    const kindId = `owner:${HUB}:changed:collection:education`;
    say('case 13 rows list, kind closed', rows(plain, 'changed', two, 'list', [kindId]));
    say('case 13 rows tree, kind closed', rows(plain, 'changed', two, 'tree', [kindId]));
    say('case 13 ownerFoldIds', [...fold2].map((id) => `  ${id}`).join('\n'));

    say('case 14 grouping', grouping(both, [DATA, otherData]));
    say('case 14 rows list', rows(both, 'changed', [DATA, otherData], 'list'));
    say('case 14 rows tree', rows(both, 'changed', [DATA, otherData], 'tree'));

    const inProject = index({
        collections: [education('hub', `${HUB}/projects/alpha`, DATA, 'education/courses/x')]
    });
    const path15 = `projects/alpha/${DATA}`;
    say('case 15 grouping', grouping(inProject, [path15, 'projects/alpha/README.md']));
    say('case 15 rows list', rows(inProject, 'changed', [path15, 'projects/alpha/README.md'], 'list'));

    say('case 16 rows list', rows(null, 'changed', two, 'list'));
    say('case 16 rows tree', rows(null, 'changed', two, 'tree'));
});
```

Fixture notes: the brief's fixture shape is followed (hub `/w/hub`, collection keyed `education` with its file at `/w/hub/.oculus/data/academic/education.yml` and one entry whose `link` is `education/courses/x`, feed `leads` at `.oculus/data/feeds/leads.yml` from the hub's `collections:` list, project `alpha` at `/w/hub/projects/alpha`). The other hub of cases 10 and 14 is a hub folder `/w/hub/vendor/other` inside the hub's repository, which is not a repository of its own, so its collection's data file lies in this repository. No view catalogue is given (`views: []`), so the kinds are labelled by the collection's title (`Education`) or, for the feed, by its key (`leads`). The fixture path in the program's two `tests/fixtures` imports was set once with `sed -i ''` on the program file; that is the one inline edit of the step, on `.agents/scratch/cases.run.ts` alone, which is deleted.

Command, from the worktree's root: `(unset TMPDIR; nice -n 10 npx vitest run --config .agents/scratch/vitest.cases.config.ts --root . --silent=false --reporter=verbose)`. Output on the unchanged tree, as printed (the vitest header removed):

```
=== case 1 grouping
  kind collection:education (Education) records=[collection:hub:education "education.yml" detail="" {.oculus/data/academic/education.yml}] loose=[]
=== case 1 rows list
  [d0 folder] Education count=1 detail="" id=owner:/w/hub:changed:collection:education fold=owner:/w/hub:changed:collection:education
    [d1 folder] education.yml count=1 detail="" id=owner:/w/hub:changed:collection:education:collection:hub:education fold=owner:/w/hub:changed:collection:education:collection:hub:education
      [d2 file] education.yml id=change:changed:.oculus/data/academic/education.yml
=== case 2 grouping
  kind collection:education (Education) records=[collection:hub:education "education.yml" detail="" {.oculus/data/academic/education.yml}; entry:hub:education:one "The courses" detail="" {education/courses/x/README.md}] loose=[]
=== case 2 rows list
  [d0 folder] Education count=2 detail="" id=owner:/w/hub:changed:collection:education fold=owner:/w/hub:changed:collection:education
    [d1 folder] education.yml count=1 detail="" id=owner:/w/hub:changed:collection:education:collection:hub:education fold=owner:/w/hub:changed:collection:education:collection:hub:education
      [d2 file] education.yml id=change:changed:.oculus/data/academic/education.yml
    [d1 folder] The courses count=1 detail="" id=owner:/w/hub:changed:collection:education:entry:hub:education:one fold=owner:/w/hub:changed:collection:education:entry:hub:education:one
      [d2 file] README.md id=change:changed:education/courses/x/README.md
=== case 3 grouping
  kind collection:leads (leads) records=[collection:hub:leads "leads.yml" detail="" {.oculus/data/feeds/leads.yml}] loose=[]
=== case 3 rows list
  [d0 folder] leads count=1 detail="" id=owner:/w/hub:changed:collection:leads fold=owner:/w/hub:changed:collection:leads
    [d1 folder] leads.yml count=1 detail="" id=owner:/w/hub:changed:collection:leads:collection:hub:leads fold=owner:/w/hub:changed:collection:leads:collection:hub:leads
      [d2 file] leads.yml id=change:changed:.oculus/data/feeds/leads.yml
=== case 4 grouping
  kind projects (Projects) records=[project:hub:alpha "alpha" detail="" {projects/alpha/project.yml, projects/alpha/README.md}] loose=[]
=== case 5 grouping
  kind  (Hub) records=[] loose=[notes.txt]
=== case 5 rows list
  [d0 folder] Hub count=1 detail="" id=owner:/w/hub:changed: fold=owner:/w/hub:changed:
    [d1 file] notes.txt id=change:changed:notes.txt
=== case 6 rows tree
  [d0 folder] Education count=1 detail="" id=owner:/w/hub:changed:collection:education fold=owner:/w/hub:changed:collection:education
    [d1 folder] education.yml count=1 detail="" id=owner:/w/hub:changed:collection:education:collection:hub:education fold=owner:/w/hub:changed:collection:education:collection:hub:education
      [d2 folder] .oculus/data/academic id=owner:/w/hub:changed:collection:education:collection:hub:education:dir:.oculus/data/academic fold=owner:/w/hub:changed:collection:education:collection:hub:education:dir:.oculus/data/academic
        [d3 file] education.yml id=change:changed:.oculus/data/academic/education.yml
=== case 7 records naming the data file
  collection:hub:education, entry:hub:education:one
=== case 7 grouping
  kind collection:education (Education) records=[collection:hub:education "education.yml" detail="" {.oculus/data/academic/education.yml}] loose=[]
=== case 7 rows list
  [d0 folder] Education count=1 detail="" id=owner:/w/hub:changed:collection:education fold=owner:/w/hub:changed:collection:education
    [d1 folder] education.yml count=1 detail="" id=owner:/w/hub:changed:collection:education:collection:hub:education fold=owner:/w/hub:changed:collection:education:collection:hub:education
      [d2 file] education.yml id=change:changed:.oculus/data/academic/education.yml
=== case 8 ownerFoldIds
  owner:/w/hub:changed:collection:education
  owner:/w/hub:changed:collection:education:collection:hub:education
  owner:/w/hub:changed:collection:education:collection:hub:education:dir:.oculus/data/academic
  owner:/w/hub:changed:collection:education:entry:hub:education:one
  owner:/w/hub:changed:collection:education:entry:hub:education:one:dir:education/courses/x
=== case 8 prunedCollapsed of [old record id, kind id]
  ["owner:/w/hub:changed:collection:education:collection:hub:education","owner:/w/hub:changed:collection:education"]
=== case 9 ownerChangeRows
  group:changed parent=repo
  owner:/w/hub:changed:collection:education parent=group:changed
  owner:/w/hub:changed:collection:education:collection:hub:education parent=owner:/w/hub:changed:collection:education
  change:changed:.oculus/data/academic/education.yml parent=owner:/w/hub:changed:collection:education:collection:hub:education
  owner:/w/hub:changed:collection:education:entry:hub:education:one parent=owner:/w/hub:changed:collection:education
  change:changed:education/courses/x/README.md parent=owner:/w/hub:changed:collection:education:entry:hub:education:one
=== case 10 grouping
  kind collection:education (Education) records=[collection:other:education "education.yml" detail="other" {vendor/other/.oculus/data/academic/education.yml}] loose=[]
=== case 10 rows list
  [d0 folder] Education count=1 detail="" id=owner:/w/hub:changed:collection:education fold=owner:/w/hub:changed:collection:education
    [d1 folder] education.yml count=1 detail="other" id=owner:/w/hub:changed:collection:education:collection:other:education fold=owner:/w/hub:changed:collection:education:collection:other:education
      [d2 file] education.yml id=change:changed:vendor/other/.oculus/data/academic/education.yml
=== case 11 group staged rows list
  [d0 folder] Education count=1 detail="" id=owner:/w/hub:staged:collection:education fold=owner:/w/hub:staged:collection:education
    [d1 folder] education.yml count=1 detail="" id=owner:/w/hub:staged:collection:education:collection:hub:education fold=owner:/w/hub:staged:collection:education:collection:hub:education
      [d2 file] education.yml id=change:staged:.oculus/data/academic/education.yml
=== case 11 group changed rows list
  [d0 folder] Education count=1 detail="" id=owner:/w/hub:changed:collection:education fold=owner:/w/hub:changed:collection:education
    [d1 folder] education.yml count=1 detail="" id=owner:/w/hub:changed:collection:education:collection:hub:education fold=owner:/w/hub:changed:collection:education:collection:hub:education
      [d2 file] education.yml id=change:changed:.oculus/data/academic/education.yml
=== case 11 group untracked rows list
  [d0 folder] leads count=1 detail="" id=owner:/w/hub:untracked:collection:leads fold=owner:/w/hub:untracked:collection:leads
    [d1 folder] leads.yml count=1 detail="" id=owner:/w/hub:untracked:collection:leads:collection:hub:leads fold=owner:/w/hub:untracked:collection:leads:collection:hub:leads
      [d2 file] leads.yml id=change:untracked:.oculus/data/feeds/leads.yml
=== case 12 merge rows (list and tree)
  [d0 file] education.yml id=change:merge:.oculus/data/academic/education.yml
=== case 12 merge rows tree
  [d0 file] education.yml id=change:merge:.oculus/data/academic/education.yml
=== case 13 rows list, kind closed
  [d0 folder] Education count=2 detail="" id=owner:/w/hub:changed:collection:education fold=owner:/w/hub:changed:collection:education
=== case 13 rows tree, kind closed
  [d0 folder] Education count=2 detail="" id=owner:/w/hub:changed:collection:education fold=owner:/w/hub:changed:collection:education
=== case 13 ownerFoldIds
  owner:/w/hub:changed:collection:education
  owner:/w/hub:changed:collection:education:collection:hub:education
  owner:/w/hub:changed:collection:education:collection:hub:education:dir:.oculus/data/academic
  owner:/w/hub:changed:collection:education:entry:hub:education:one
  owner:/w/hub:changed:collection:education:entry:hub:education:one:dir:education/courses/x
=== case 14 grouping
  kind collection:education (Education) records=[collection:hub:education "education.yml" detail="" {.oculus/data/academic/education.yml}; collection:other:education "education.yml" detail="other" {vendor/other/.oculus/data/academic/education.yml}] loose=[]
=== case 14 rows list
  [d0 folder] Education count=2 detail="" id=owner:/w/hub:changed:collection:education fold=owner:/w/hub:changed:collection:education
    [d1 folder] education.yml count=1 detail="" id=owner:/w/hub:changed:collection:education:collection:hub:education fold=owner:/w/hub:changed:collection:education:collection:hub:education
      [d2 file] education.yml id=change:changed:.oculus/data/academic/education.yml
    [d1 folder] education.yml count=1 detail="other" id=owner:/w/hub:changed:collection:education:collection:other:education fold=owner:/w/hub:changed:collection:education:collection:other:education
      [d2 file] education.yml id=change:changed:vendor/other/.oculus/data/academic/education.yml
=== case 14 rows tree
  [d0 folder] Education count=2 detail="" id=owner:/w/hub:changed:collection:education fold=owner:/w/hub:changed:collection:education
    [d1 folder] education.yml count=1 detail="" id=owner:/w/hub:changed:collection:education:collection:hub:education fold=owner:/w/hub:changed:collection:education:collection:hub:education
      [d2 folder] .oculus/data/academic id=owner:/w/hub:changed:collection:education:collection:hub:education:dir:.oculus/data/academic fold=owner:/w/hub:changed:collection:education:collection:hub:education:dir:.oculus/data/academic
        [d3 file] education.yml id=change:changed:.oculus/data/academic/education.yml
    [d1 folder] education.yml count=1 detail="other" id=owner:/w/hub:changed:collection:education:collection:other:education fold=owner:/w/hub:changed:collection:education:collection:other:education
      [d2 folder] vendor/other/.oculus/data/academic id=owner:/w/hub:changed:collection:education:collection:other:education:dir:vendor/other/.oculus/data/academic fold=owner:/w/hub:changed:collection:education:collection:other:education:dir:vendor/other/.oculus/data/academic
        [d3 file] education.yml id=change:changed:vendor/other/.oculus/data/academic/education.yml
=== case 15 grouping
  kind projects (Projects) records=[project:hub:alpha "alpha" detail="" {projects/alpha/README.md}] loose=[]
  kind collection:education (Education) records=[collection:hub:education "education.yml" detail="" {projects/alpha/.oculus/data/academic/education.yml}] loose=[]
=== case 15 rows list
  [d0 folder] Projects count=1 detail="" id=owner:/w/hub:changed:projects fold=owner:/w/hub:changed:projects
    [d1 folder] alpha count=1 detail="" id=owner:/w/hub:changed:projects:project:hub:alpha fold=owner:/w/hub:changed:projects:project:hub:alpha
      [d2 file] README.md id=change:changed:projects/alpha/README.md
  [d0 folder] Education count=1 detail="" id=owner:/w/hub:changed:collection:education fold=owner:/w/hub:changed:collection:education
    [d1 folder] education.yml count=1 detail="" id=owner:/w/hub:changed:collection:education:collection:hub:education fold=owner:/w/hub:changed:collection:education:collection:hub:education
      [d2 file] education.yml id=change:changed:projects/alpha/.oculus/data/academic/education.yml
=== case 16 rows list
  [d0 file] education.yml id=change:changed:.oculus/data/academic/education.yml
  [d0 file] README.md id=change:changed:education/courses/x/README.md
=== case 16 rows tree
  [d0 folder] .oculus/data/academic id=dir:/w/hub:changed:.oculus/data/academic fold=dir:/w/hub:changed:.oculus/data/academic
    [d1 file] education.yml id=change:changed:.oculus/data/academic/education.yml
  [d0 folder] education/courses/x id=dir:/w/hub:changed:education/courses/x fold=dir:/w/hub:changed:education/courses/x
    [d1 file] README.md id=change:changed:education/courses/x/README.md

 Test Files  1 passed (1)
      Tests  1 passed (1)
```

Per case on the unchanged tree:

1. The data file is a record row `education.yml` at depth 1 with the file at depth 2; `loose` empty.
2. Two record rows, `education.yml` before `The courses` (by title); `loose` empty.
3. The feed file is a record row `leads.yml`.
4. Projects, one record `alpha` with both files (the expected result of the brief).
5. Hub, no record, `loose` = [`notes.txt`] (the expected result of the brief).
6. Tree mode: kind row, record row `education.yml` (depth 1), folder row `.oculus/data/academic` at depth 2 under the record's id, file at depth 3.
7. Both the collection's record and the entry's record name the data file (`case 7 records naming the data file`); the collection's own record wins by `before` and draws a record row titled `education.yml`, as the brief says.
8. `ownerFoldIds` holds the old record id `owner:/w/hub:changed:collection:education:collection:hub:education`, so `prunedCollapsed` keeps it.
9. The data file's keyboard parent is the record row.
10. The other hub's data file is a record row carrying the hub name `other`.
11. Staged, Changed and New each draw the data file or the feed file as a record row.
12. Merge Changes: a plain list, no kind row, in both modes.
13. The closed kind draws its row with count 2 and nothing under it.
14. Two record rows both titled `education.yml`, the second carrying `other`.
15. The collection's record is the deeper place and wins over the project: the file is under Education, as a record row.
16. No kind rows, the plain list or tree.

## DONE / NOT DONE

| Item | State | Proof (command and its last line, after the last change) |
| --- | --- | --- |
| 1. `own?: true` on `OwnerRecord` with a doc comment, set on the collection's data-file record and the feed record, absent on project and entry records; `groupByOwner` reads the field and puts such an entry into its kind's `loose` | DONE | `owners.ts:66-71` (the field and its doc), `:181` and `:202` (set), `:316-319` (read); the case-run program after the change, cases 1, 2, 3 (`records=[] loose=[.oculus/data/academic/education.yml]` and so on, below) |
| 1. The id prefix is not parsed | DONE | `grep -n "collection:'\|'collection:\|startsWith" src/lib/state/sources/repositories/changes/owners.ts`: no output, exit 1 (the ids are built by template literals and never compared); `groupByOwner` tests `record.own === true` (`owners.ts:316`) |
| 1. Projects, entries and the repository's own kind as before; rank and label as before | DONE | cases 4, 5 and 15 after the change (Projects `alpha`, Hub `notes.txt`, entry `The courses` unchanged) |
| 1. Loose files after the entry rows | DONE | case 2 after the change: kind row, `The courses` (d1), `README.md` (d2), `education.yml` (d1) |
| 2. Deepest place and `before` unchanged | DONE | case 7 (collection record wins, file loose) and case 15 (deeper collection place wins over the project) after the change |
| 3. A kind whose only changed file is its data file keeps its kind row and count | DONE | case 1 after the change: `[d0 folder] Education count=1` then `[d1 file] education.yml` |
| 4. Comments rewritten and rewrapped at 100 columns | DONE | `git diff` of the three files; `nice -n 10 npx vitest run tests/checks/source/comment-width.test.ts tests/checks/tree/size.test.ts`: `Test Files  2 passed (2)`, `Tests  12 passed (12)` |
| 5. `owner-rows.ts` needs no code change | DONE | `git diff --numstat`: `4 3 src/lib/state/sources/repositories/changes/owner-rows.ts`, all in lines 1-8 of its head comment; cases 6, 8, 9 and 13 after the change give the brief's expected ids and parents with the code of `owner-rows.ts` unchanged |
| 6. No other file changes; `owners.ts` under 880 lines | DONE | `git status --short`: ` M .../owner-rows.ts`, ` M .../owners.ts`, ` M .../GroupList.svelte` (its comment, widened by repair round 1), and this report; `wc -l`: `337 owners.ts` |
| Round 1, St 3.1 | DONE | `git diff` of `owner-rows.ts` lines 4-8 and `GroupList.svelte` lines 61-68 (quoted under "Repair round 1") |
| Round 1, B 4.1 | DONE | "Before and after, for the look", the controls of states 1 and 3, each read from the file and line it names |
| Verify 1 | DONE | `nice -n 10 npx vitest run --maxWorkers 4 tests/state/sources/repositories/changes/owner-rows.test.ts tests/views/sources/repositories/owner-records.test.ts`: `Test Files  2 passed (2)`, `Tests  5 passed (5)` |
| Verify 2 | DONE | `npx prettier --check src/lib/state/sources/repositories/changes/owners.ts src/lib/state/sources/repositories/changes/owner-rows.ts src/lib/views/shared/changes/groups/GroupList.svelte`: `All matched files use Prettier code style!`, exit 0 |
| Verify 3 | DONE | `npx eslint src/lib/state/sources/repositories/changes/owners.ts src/lib/state/sources/repositories/changes/owner-rows.ts src/lib/views/shared/changes/groups/GroupList.svelte`: no output, exit 0 |
| Verify 4 | DONE | `LC_ALL=C perl -ne 'print "$ARGV:$.:$_" if /[^\x20-\x7E\n]/; close ARGV if eof' src/lib/state/sources/repositories/changes/owners.ts src/lib/state/sources/repositories/changes/owner-rows.ts src/lib/views/shared/changes/groups/GroupList.svelte .scratch/migration/agents/reviews/O222-report.md`: no output, exit 0 (run after this report's last edit) |
| Verify 5 | DONE | `nice -n 10 npx vitest run tests/checks/source/comment-width.test.ts tests/checks/tree/size.test.ts`: `Test Files  2 passed (2)`, `Tests  12 passed (12)` |
| Verify 6 | DONE | `npm run check`: `COMPLETED 4801 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| Verify 7 | DONE | `sh utils/unused-exports.sh` before any change: 330 lines; after the step's code change: 330 lines; `diff` of the two lists: no output, exit 0. The step adds no line; repair round 1 changed comments alone. |
| Diagrams | DONE | `npm run diagrams`: exit 0; `git status --short` after it lists only the step's source files, so no diagram changed (the step changes no import) |

## The cases after the change

Same program and command, after the last change. Output, as printed (the vitest header removed):

```
=== case 1 grouping
  kind collection:education (Education) records=[] loose=[.oculus/data/academic/education.yml]
=== case 1 rows list
  [d0 folder] Education count=1 detail="" id=owner:/w/hub:changed:collection:education fold=owner:/w/hub:changed:collection:education
    [d1 file] education.yml id=change:changed:.oculus/data/academic/education.yml
=== case 2 grouping
  kind collection:education (Education) records=[entry:hub:education:one "The courses" detail="" {education/courses/x/README.md}] loose=[.oculus/data/academic/education.yml]
=== case 2 rows list
  [d0 folder] Education count=2 detail="" id=owner:/w/hub:changed:collection:education fold=owner:/w/hub:changed:collection:education
    [d1 folder] The courses count=1 detail="" id=owner:/w/hub:changed:collection:education:entry:hub:education:one fold=owner:/w/hub:changed:collection:education:entry:hub:education:one
      [d2 file] README.md id=change:changed:education/courses/x/README.md
    [d1 file] education.yml id=change:changed:.oculus/data/academic/education.yml
=== case 3 grouping
  kind collection:leads (leads) records=[] loose=[.oculus/data/feeds/leads.yml]
=== case 3 rows list
  [d0 folder] leads count=1 detail="" id=owner:/w/hub:changed:collection:leads fold=owner:/w/hub:changed:collection:leads
    [d1 file] leads.yml id=change:changed:.oculus/data/feeds/leads.yml
=== case 4 grouping
  kind projects (Projects) records=[project:hub:alpha "alpha" detail="" {projects/alpha/project.yml, projects/alpha/README.md}] loose=[]
=== case 5 grouping
  kind  (Hub) records=[] loose=[notes.txt]
=== case 5 rows list
  [d0 folder] Hub count=1 detail="" id=owner:/w/hub:changed: fold=owner:/w/hub:changed:
    [d1 file] notes.txt id=change:changed:notes.txt
=== case 6 rows tree
  [d0 folder] Education count=1 detail="" id=owner:/w/hub:changed:collection:education fold=owner:/w/hub:changed:collection:education
    [d1 folder] .oculus/data/academic id=owner:/w/hub:changed:collection:education:dir:.oculus/data/academic fold=owner:/w/hub:changed:collection:education:dir:.oculus/data/academic
      [d2 file] education.yml id=change:changed:.oculus/data/academic/education.yml
=== case 7 records naming the data file
  collection:hub:education, entry:hub:education:one
=== case 7 grouping
  kind collection:education (Education) records=[] loose=[.oculus/data/academic/education.yml]
=== case 7 rows list
  [d0 folder] Education count=1 detail="" id=owner:/w/hub:changed:collection:education fold=owner:/w/hub:changed:collection:education
    [d1 file] education.yml id=change:changed:.oculus/data/academic/education.yml
=== case 8 ownerFoldIds
  owner:/w/hub:changed:collection:education
  owner:/w/hub:changed:collection:education:dir:.oculus/data/academic
  owner:/w/hub:changed:collection:education:entry:hub:education:one
  owner:/w/hub:changed:collection:education:entry:hub:education:one:dir:education/courses/x
=== case 8 prunedCollapsed of [old record id, kind id]
  ["owner:/w/hub:changed:collection:education"]
=== case 9 ownerChangeRows
  group:changed parent=repo
  owner:/w/hub:changed:collection:education parent=group:changed
  owner:/w/hub:changed:collection:education:entry:hub:education:one parent=owner:/w/hub:changed:collection:education
  change:changed:education/courses/x/README.md parent=owner:/w/hub:changed:collection:education:entry:hub:education:one
  change:changed:.oculus/data/academic/education.yml parent=owner:/w/hub:changed:collection:education
=== case 10 grouping
  kind collection:education (Education) records=[] loose=[vendor/other/.oculus/data/academic/education.yml]
=== case 10 rows list
  [d0 folder] Education count=1 detail="" id=owner:/w/hub:changed:collection:education fold=owner:/w/hub:changed:collection:education
    [d1 file] education.yml id=change:changed:vendor/other/.oculus/data/academic/education.yml
=== case 11 group staged rows list
  [d0 folder] Education count=1 detail="" id=owner:/w/hub:staged:collection:education fold=owner:/w/hub:staged:collection:education
    [d1 file] education.yml id=change:staged:.oculus/data/academic/education.yml
=== case 11 group changed rows list
  [d0 folder] Education count=1 detail="" id=owner:/w/hub:changed:collection:education fold=owner:/w/hub:changed:collection:education
    [d1 file] education.yml id=change:changed:.oculus/data/academic/education.yml
=== case 11 group untracked rows list
  [d0 folder] leads count=1 detail="" id=owner:/w/hub:untracked:collection:leads fold=owner:/w/hub:untracked:collection:leads
    [d1 file] leads.yml id=change:untracked:.oculus/data/feeds/leads.yml
=== case 12 merge rows (list and tree)
  [d0 file] education.yml id=change:merge:.oculus/data/academic/education.yml
=== case 12 merge rows tree
  [d0 file] education.yml id=change:merge:.oculus/data/academic/education.yml
=== case 13 rows list, kind closed
  [d0 folder] Education count=2 detail="" id=owner:/w/hub:changed:collection:education fold=owner:/w/hub:changed:collection:education
=== case 13 rows tree, kind closed
  [d0 folder] Education count=2 detail="" id=owner:/w/hub:changed:collection:education fold=owner:/w/hub:changed:collection:education
=== case 13 ownerFoldIds
  owner:/w/hub:changed:collection:education
  owner:/w/hub:changed:collection:education:dir:.oculus/data/academic
  owner:/w/hub:changed:collection:education:entry:hub:education:one
  owner:/w/hub:changed:collection:education:entry:hub:education:one:dir:education/courses/x
=== case 14 grouping
  kind collection:education (Education) records=[] loose=[.oculus/data/academic/education.yml, vendor/other/.oculus/data/academic/education.yml]
=== case 14 rows list
  [d0 folder] Education count=2 detail="" id=owner:/w/hub:changed:collection:education fold=owner:/w/hub:changed:collection:education
    [d1 file] education.yml id=change:changed:.oculus/data/academic/education.yml
    [d1 file] education.yml id=change:changed:vendor/other/.oculus/data/academic/education.yml
=== case 14 rows tree
  [d0 folder] Education count=2 detail="" id=owner:/w/hub:changed:collection:education fold=owner:/w/hub:changed:collection:education
    [d1 folder] .oculus/data/academic id=owner:/w/hub:changed:collection:education:dir:.oculus/data/academic fold=owner:/w/hub:changed:collection:education:dir:.oculus/data/academic
      [d2 file] education.yml id=change:changed:.oculus/data/academic/education.yml
    [d1 folder] vendor/other/.oculus/data/academic id=owner:/w/hub:changed:collection:education:dir:vendor/other/.oculus/data/academic fold=owner:/w/hub:changed:collection:education:dir:vendor/other/.oculus/data/academic
      [d2 file] education.yml id=change:changed:vendor/other/.oculus/data/academic/education.yml
=== case 15 grouping
  kind projects (Projects) records=[project:hub:alpha "alpha" detail="" {projects/alpha/README.md}] loose=[]
  kind collection:education (Education) records=[] loose=[projects/alpha/.oculus/data/academic/education.yml]
=== case 15 rows list
  [d0 folder] Projects count=1 detail="" id=owner:/w/hub:changed:projects fold=owner:/w/hub:changed:projects
    [d1 folder] alpha count=1 detail="" id=owner:/w/hub:changed:projects:project:hub:alpha fold=owner:/w/hub:changed:projects:project:hub:alpha
      [d2 file] README.md id=change:changed:projects/alpha/README.md
  [d0 folder] Education count=1 detail="" id=owner:/w/hub:changed:collection:education fold=owner:/w/hub:changed:collection:education
    [d1 file] education.yml id=change:changed:projects/alpha/.oculus/data/academic/education.yml
=== case 16 rows list
  [d0 file] education.yml id=change:changed:.oculus/data/academic/education.yml
  [d0 file] README.md id=change:changed:education/courses/x/README.md
=== case 16 rows tree
  [d0 folder] .oculus/data/academic id=dir:/w/hub:changed:.oculus/data/academic fold=dir:/w/hub:changed:.oculus/data/academic
    [d1 file] education.yml id=change:changed:.oculus/data/academic/education.yml
  [d0 folder] education/courses/x id=dir:/w/hub:changed:education/courses/x fold=dir:/w/hub:changed:education/courses/x
    [d1 file] README.md id=change:changed:education/courses/x/README.md

 Test Files  1 passed (1)
      Tests  1 passed (1)
```

Each case against the brief's expected result: 1 to 16 hold as written. Case 6 gives the folder row id and fold `owner:/w/hub:changed:collection:education:dir:.oculus/data/academic` at depth 1 and the file `change:changed:.oculus/data/academic/education.yml` at depth 2. Case 8 holds the four ids the brief names and no `...:collection:hub:education` id, and `prunedCollapsed` drops that old id from a closed list. Case 9 gives the data file's parent as the kind row's id. Case 13 holds the kind id and the loose folder id `...:collection:education:dir:.oculus/data/academic`. Case 14 gives two loose `education.yml` rows in the group's order, and in Tree mode each under its own folder row.

## Files

`git diff --numstat` and `wc -l`, after the last change:

| File | Lines | Change | In the write list |
| --- | --- | --- | --- |
| `src/lib/state/sources/repositories/changes/owners.ts` | 337 | +59 -28 | yes |
| `src/lib/state/sources/repositories/changes/owner-rows.ts` | 246 | +4 -3, lines 4-8 of its head comment | yes (lines 1-7 at the base; the paragraph is one line longer) |
| `src/lib/views/shared/changes/groups/GroupList.svelte` | 458 | +6 -3, lines 61-68 of its head comment | yes, widened by repair round 1 (lines 56-66 at the base; the paragraph is three lines longer) |
| `.scratch/migration/agents/reviews/O222-report.md` | this file | new | yes |

## Grep of the names

`grep -rn "OwnerRecord\b\|OwnedKind\|groupByOwner\|\.loose\b\|loose:" src tests config docs README.md --exclude=local.yml`, the hits of this code (the other hits are other modules' own `loose` lists: `ui/forms/choice/choices.ts`, `Select.svelte`, `ArgumentRows.svelte`, `open-view.svelte.ts`, `change-menu.ts:476-477`, `capabilities.ts`, `payloads.ts` and three tests of theme rows and html sites, none of them this grouping):

- `owners.ts:51`, `:78`, `:156`, `:211`, `:220-221`, `:238`, `:260`, `:272`, `:280`, `:283`, `:298-317`: the type, its uses and the code changed; true after the change.
- `owner-rows.ts:35`, `:91`, `:94`, `:185`, `:187`, `:199`: the import, the fold ids and the rows over `loose`; true, unchanged code (case 8, 9, 13 after the change).
- `tests/views/sources/repositories/owner-records.test.ts:15`, `:70`: the test's call; passes unchanged (Verify 1).

`own`, scoped to this code: `grep -rnw "own" src/lib/state/sources/repositories src/lib/views/sources/repositories src/lib/views/shared/changes tests/state/sources/repositories tests/views/sources/repositories`. The field is declared at `owners.ts:71`, set at `:181` and `:202`, and read at `:316` alone; every other hit is the word in a comment or another module's own name (`root-routes.svelte.ts:28` `own: (action)`, `repositories.svelte.ts:516`, `:657-658`, `subject.ts:138-140`, `repositories.ts:361-364`, `graph-rows.ts:79-80`, `owners.ts:249-255` the local `own` hub of `ownerIndex`), none of which the change makes false. `OwnerRecord` is not exported, so no file outside `owners.ts` can read the field.

The grep for an existing field or helper before adding `own`: `git show HEAD:src/lib/state/sources/repositories/changes/owners.ts | grep -n "own?\|own:"` printed only `240:        hub: own?.key ?? primary` (the local hub of `ownerIndex`, no field of a record). `grep -rn "kindOfRecord\|function kindOf\b" -r src tests` before adding `kindOfRecord` printed other modules' `kindOf` functions alone (`ChoiceRows.svelte`, `papers.ts`, `block-source.ts`, `sessions.ts`, `watch.ts`, `tasks.mjs`, `inbox.ts`, `symbols.ts`, `collection/index.ts`), none over an `OwnerIndex`. `kindOfRecord` is the fallback kind that `groupByOwner` built inline, moved into a function so both the loose and the record branch use one; it is local to `owners.ts`.

## Comments and docs, still true or rewritten

- `owners.ts` head comment: rewritten (the `own` mark in the places paragraph; the loose paths of a kind; the order of a kind's loose paths; the hub name said of a record drawn as a row, a project or an entry, and a collection's own file drawn as a file row with no hub name).
- `OwnerRecord` doc (`owners.ts:47-50`): rewritten ("where it is and what it is named"; a record marked `own` draws no row of its own).
- `OwnerRecord.own` doc (`owners.ts:66-70`): new.
- `fileName` doc (`owners.ts:145`): rewritten ("which names a collection's own record, drawn as its file row").
- `ownerRecords` doc (`owners.ts:150-154`): rewritten (the feed record, and the `own` mark on both).
- `OwnedKind` doc (`owners.ts:274-279`): rewritten (loose entries of the repository's own kind and of a collection's kind).
- `kindOfRecord` doc (`owners.ts:282`): new.
- `groupByOwner` doc (`owners.ts:293-297`): rewritten (the three places an entry goes).
- `OwnerRecord.id`, `kind`, `full`, `hub`, `places` docs, `OwnerKind`, `Owners`, `OwnerInput`, `collectionKind`, `entryTitle`, `kindsOf`, `OwnerIndex`, `before`, `ownerIndex`, `ownerOf`, `OwnedRecord` docs: still true.
- `owner-rows.ts` head comment lines 1-8: rewritten (a row per project or entry that owns a change, and the kind's loose files drawn directly under it with no record row). Its second paragraph (ids, folds, `ownerFoldIds`): still true. `GroupRow`, `ownerFoldIds`, `filesUnder`, `headRow`, `underOwner`, `groupRows`, `groupKeyRows`, `ownerChangeRows`, `rowsUnder` docs: still true.
- `owner-input.ts` head comment: still true (it says what the owners read; the data files are still read as records).
- `change-tree.ts:186-191` (`prunedCollapsed`): still true.
- `GroupList.svelte:61-68`: rewritten in repair round 1 (a row per kind and under it a row per project or entry, the kind's loose files directly under it, and the kind and record rows drawn by FolderRow.svelte).
- `FolderRow.svelte:11-16`, `Changes.svelte:12-16`, `Repo.svelte:46-50`, `owner-index.svelte.ts:1-8`, `Repositories.svelte:69-70`, `change-menu.ts:14-15`, `:212`, `:566`: still true (they describe the kind and record rows and point at `owner-rows.ts`; a kind or record row's paths still include its loose files, `owner-rows.ts:187`).
- `config/text/views/sources/repositories.yml:114`, `:195-199` (the toggle's name, Hub, Projects and the kind row's control titles): still true.
- `docs/HELP.md:223`: made false for a data file; not edited (the spec keeps `docs/HELP.md` out of a step); the replacement is under "Doc text".

## History-word grep

`git diff -U0 -- src | grep '^+' | grep -v '^+++' | grep -E "^\+\s*(//|\*|/\*\*)" | grep -inE "before|used to|no longer|still|always has been|always had|as before|previously|the step adds|after this package lands"`: no output, exit 1. The step adds no test, so no test title.

Over the comment lines repair round 1 changed, `git diff -U0 -- src/lib/state/sources/repositories/changes/owner-rows.ts src/lib/views/shared/changes/groups/GroupList.svelte | grep '^+' | grep -v '^+++' | grep -E "^\+\s*(//|\*|/\*\*)" | grep -inE "before|used to|no longer|still|always has been|always had|as before|previously|the step adds|after this package lands"`: no output, exit 1.

## Judgment calls the brief left open

1. `kindOfRecord`, a local function of `owners.ts`, holds the fallback kind (`{ id: record.kind, label: record.kind, rank: index.kinds.size }`) that `groupByOwner` built inline, so the record branch and the new loose branch take the kind one way. Internal, reversible.
2. The head comment of `owners.ts` now says the kind's loose paths keep the group's order (true of `groupByOwner`, which pushes them in entry order; case 14 shows it). Internal wording.
3. The case-run program used a hub folder nested inside the hub's repository (`/w/hub/vendor/other`) for cases 10 and 14, the one way a second hub's data file lies in this repository with the index's `tops` as the tests give them.

## Limitations and sharp edges

- In Tree mode a collection's kind that holds both entry rows and its data file draws the data file's folder row (`.oculus/data/academic`) at depth 1 beside the entry rows, after them. Both are drawn by the same folder row; the entry row carries a count at its right edge and the folder row does not. This is how the Hub kind's loose folders already sit, and the approved screen list asks for it; at the look the two kinds of depth-1 row should be checked to read apart.
- A closed list saved with the old data-file record row id (`owner:<root>:<group>:collection:<key>:collection:<hub>:<key>`) loses that id at the next prune (case 8 after the change). The data file then shows open under its kind. No code converts or keeps the old id, as the brief says.
- A data file of another hub's collection loses the hub name its record row carried (case 10); the dimmed folder of the file row is what tells two hubs' files apart. Axel's workspace holds one hub (the brief's premise, not run again by me).
- `own` records keep `title: fileName(...)`; nothing draws that title now, and `before` does not read it. It stays because every record carries a title, as the brief says.
- No test is added (the brief's decision 3); the grouping is covered by the case-run program above and by the look.

## Before and after, for the look

View: Repositories, the hub's repository, Changes section, Group by Owner on.

1. State: a changed collection data file (for example `.oculus/data/academic/education.yml`), and no changed file under any of its entries. List mode. Before: the group row Education & Service (count 1), under it a row `education.yml` with a count of 1, and under that the file row `education.yml`. After: the group row Education & Service (count 1), and directly under it the file row `education.yml` drawn as any changed file is: its icon, its name, its folder `.oculus/data/academic` dimmed, the added and removed line counts and the status letter. No row with a count is named `education.yml`.
2. Same state, Tree mode. Before: group row, record row `education.yml`, folder row `.oculus/data/academic`, file row. After: group row, folder row `.oculus/data/academic` directly under it, file row `education.yml` under that.
3. State: the data file changed and a changed file under one of its entries (an entry whose `link`, `url` or `folder` names a hub path). List mode. Before: group row (count 2), record row `education.yml` (count 1) with its file, the entry's row (count 1) with its file, in title order. After: group row (count 2), the entry's row (count 1) with its file under it, then the data file's file row directly under the group row at the entry row's depth.
4. Same state, Tree mode: after the entry's row and its folders and files, the folder row `.oculus/data/academic` at the entry row's depth, and the data file under it.
5. A changed feed file (leads or radar): its group row, then its file row `leads.yml` directly under it (Tree mode: under its folder row `.oculus/data/feeds`).
6. The same file staged: the same shape in the Staged group; a new feed file: the same shape in the New group.
7. Keyboard: with the data file's row focused in list mode, Left moves to the group row (its parent is the kind row).
8. Unchanged: Projects (a row per project with its files), the Hub group (its files with no record row), Merge Changes (a plain list), and Group by Owner off.

The controls in states 1 and 3, List mode, in the Changes group, read from the code (an owner row is a FolderRow, `GroupList.svelte:348-363`; a file row is a ChangeRow, `GroupList.svelte:365-382`):

- Before, the record row `education.yml` (count 1) is a FolderRow with `owner` set. Its hover controls (`FolderRow.svelte:168-200`) are Discard, titled "Throw away every change of this group of records" (`FolderRow.svelte:169-179`, `titleOf` at `:122-136`, `repositories.yml:195`), and Stage, titled "Stage every change of this group of records" (`FolderRow.svelte:190-199`, `repositories.yml:198`); in Staged it has Unstage, titled "Unstage every change of this group of records" (`FolderRow.svelte:180-189`, `repositories.yml:199`). They act on the row's paths, the data file. Its menu (`FolderRow.svelte:149-152`, `folderMenu` at `change-menu.ts:215-233` with `ignore` false) holds Stage Changes and Discard Changes, and in Staged Unstage Changes; no Add to .gitignore. Its Discard asks (`askDiscardFolder`, `change-menu.ts:568-581`, into `askDiscardParted` at `:335-369` with `named` the row's path, which for an owner row is its title, `owner-rows.ts:153`) "Throw away the change to 1 path in education.yml?" (`repositories.folder_discard_confirm`, `repositories.yml:103-105`) with the detail "Every tracked path goes back to what is staged, or to what is committed when nothing is. Untracked files are kept. There is no undo." (`git.discard_all_detail`, `changes.yml:82`). The file row `education.yml` under it had the controls listed for After.
- After, no record row stands over the data file; only its file row acts on it. Its hover controls (`ChangeRow.svelte:241-309`) are Open File (`:251-257`), Discard, titled "Throw away the worktree change to this path" (`:268-277`, `git.discard_title`, `changes.yml:96`), and Stage, titled "Stage this path" (`:299-308`, `changes.yml:108`); in Staged, Unstage (`:279-288`). Its menu (`ChangeRow.svelte:183-203`, `changeMenu` at `change-menu.ts:143-180`) holds, in this order, for a tracked data file (status `M`): Open Changes, Open File (HEAD), Open File (Index), Open File; Stage Changes, Discard Changes, Add to .gitignore; Reveal in Explorer View; and Compare with Workspace on a linked worktree. In Staged its writes are Unstage Changes alone. Its Discard asks (`askDiscardParted` with no `named`, `change-menu.ts:361-367`) "Throw away the change to .oculus/data/academic/education.yml?" (`git.discard_confirm` with the path, `changes.yml:83`) with the detail "The worktree goes back to what is staged, or to what is committed when nothing is. There is no undo." (`git.discard_detail`, `changes.yml:84`).
- The kind row (Education & Service) is a FolderRow too, with the same controls and menu as a record row, titled "... of this group of records". Its paths are every entry of its records and its `loose` list (`owner-rows.ts:186-189`, `headRow` at `:144-157` over `all`). Before, the data file was among them as the entries of its record row; after, as a loose entry; so in both states its Stage and Discard act on the same paths: in state 1 the data file, in state 3 the data file and the entry's file. Its Discard asks "Throw away the change to 1 path in Education & Service?" in state 1 and "Throw away the changes to 2 paths in Education & Service?" in state 3, before and after (`named` the kind's label).
- In state 3 the entry's row and its file row keep their controls; nothing changes for them.

## Wrong or impossible in the brief

Nothing. Every premise the step rests on reproduced: `owner-rows.ts` needed no code change (cases 6, 8, 9 and 13 after the change give the brief's ids and parents with its code unchanged), and the line counts of the brief (`owners.ts` 306, `owner-rows.ts` 245 at the base; 330 lines of unused exports) match the base (`git diff --numstat` against those counts; `sh utils/unused-exports.sh | wc -l` on the unchanged worktree printed 330).

## Doc text

`grep -n "then under the project, entry or data file" docs/HELP.md`:

```
223:- Group by Owner, in the head of Changes, sorts the change groups under Projects, the collections in the order of the view catalogue, and Hub (the repository's folder name in a repository that is no hub), then under the project, entry or data file that holds each path; a project is named as its card names it. A record of another hub carries that hub's name. It is not offered on a workbench, nor for a repository that holds no record.
```

Replacement:

```
- Group by Owner, in the head of Changes, sorts the change groups under Projects, the collections in the order of the view catalogue, and Hub (the repository's folder name in a repository that is no hub), then under the project or entry that holds each path; a collection's own data file, and the file of a feed, is drawn directly under its collection's group after the entry rows, and a path no record holds directly under Hub. A project is named as its card names it. A project or entry of another hub carries that hub's name. It is not offered on a workbench, nor for a repository that holds no record.
```

## Runs

- The last round of checks ran once. Its items 2, 3 and 4 were run a second time within that round because the first form passed the two file paths as one argument (`$F` in zsh is not split), so prettier, eslint and perl read no file; the second form names the two paths, and its output is what the table quotes.
- `npm run diagrams` ran once, right before the last round.
- No whole-suite command ran: no `npm run test:quick`, `npm test`, `npm run test:checks`, `npm run test:landing`, `npm run test:slow`, and no `npx vitest run` without a file named.
- The case-run program ran three times: on the unchanged tree, once more on the unchanged tree after adding the `case 7 records naming the data file` line, and once after the change.
- Repair round 1 ran its checks 1, 2, 3, 5, 6 and 7 once after its last code-file change, and its check 4 once after this report's last edit; each file path named as its own argument. No whole-suite command ran in the round.

## Repair round 1

The round's brief is `.scratch/migration/agents/briefs/O222-round-1.md`. Every file edit of the round was made with the editor's edit tool; no `sed -i` or other script changed a file.

**St 3.1, two comments said every record that owns a change draws a row.** Closed by rewording both:

- `src/lib/state/sources/repositories/changes/owner-rows.ts` lines 4-8 now read: "With it, a staged, changed or untracked group draws a row per kind of record (owners.ts), under it a row per project or entry that owns a change, and under each such row its files in the current List or Tree mode; then, directly under the kind with no record row, the kind's loose files: under the repository's own kind the paths no record holds, and under a collection's kind its data file or a feed's file. Merge Changes stays a plain list."
- `src/lib/views/shared/changes/groups/GroupList.svelte` lines 61-68 now read: "`owners` is the repository's records while Group by Owner is on: the staged, changed and untracked groups then draw their rows under a row per kind of record and under it a row per project or entry, and directly under a kind, with no record row, its loose files: under the repository's own kind the paths no record holds, and under a collection's kind its data file or a feed's file. The rows are laid out by state/sources/repositories/changes/owner-rows.ts, and the kind and record rows are drawn by FolderRow.svelte with their count and their controls over their paths. A kind, a record or a folder that closes with the focus on a row it hides takes the focus."
- Both paragraphs are wrapped greedily at 100 columns. The line of `GroupList.svelte` that ends "or a feed's file. The rows are laid out by" stops at 89 columns because the next word, the 50-character path `state/sources/repositories/changes/owner-rows.ts`, does not fit on it; `tests/checks/source/comment-width.test.ts` passes (Verify 5).
- The grep for the same claim elsewhere: `grep -rn -i "row per record\|a row per kind\|per record that owns\|under each record\|kind or record row\|kind or a record row\|record row" src/lib/views/shared/changes src/lib/state/sources/repositories` and `grep -rn -i "kinds and records\|records that own\|under the records\|each record\|every record\|its records" src/lib/views/shared/changes src/lib/state/sources/repositories`. Each hit outside the two rewritten paragraphs, judged:
  - `change-menu.ts:29`, `:212`, `:252`, `:309`, `:551`, `:564-566`: still true (they say what a kind or record row offers or acts on; none says every record draws one).
  - `GroupList.svelte:49`, `:205`, `:216`, `FolderRow.svelte:11-16`, `:65`, `:121`: still true (the controls and folds of the kind and record rows that are drawn; `:205` "under the rows of their kinds and records" holds, a loose file being under its kind's row).
  - `owner-rows.ts:13`, `:17`, `:65`: still true (the ids and paths of the record rows that are drawn).
  - `owners.ts:21`, `:69`, `:276`: the step's own sentences, true.
  - `repositories.ts:201` ("Whether the change groups are drawn under the records that own their paths"): still true of the toggle; a loose file is drawn under its collection's kind.
  - `Changes.svelte:15-16` ("the groups draw their rows under the kinds and records of `owners`"): still true for the same reason.

**B 4.1, the look list left out that the data file's controls change.** Closed by the controls paragraph added under "Before and after, for the look": the record row's hover Discard, Stage and Unstage, its menu (Stage Changes and Discard Changes, or Unstage Changes, with no Add to .gitignore) and its Discard question "Throw away the change to 1 path in education.yml?" before; the file row's hover Open File, Discard, Stage or Unstage, its menu with every item (Add to .gitignore among them) and its Discard question "Throw away the change to .oculus/data/academic/education.yml?" after; and the kind row, whose paths include the data file before and after, so its controls act on the same paths. Each is cited by file and line.

**Not sent, with the ruling, carried here as the round's brief gives them:** Spec 1.1 (the brief's `ls -d ~/workspace/*/.oculus/data` premise) is corrected by the orchestrator at landing, and the one-hub conclusion stands; Spec 1.2 (`sed -i ''` on the deleted case-run program) needs no action.
