# O229 builder report

NOT done: nothing of items 1 to 16 is built. The first run of the cases shows a case the brief's rules get wrong (the project form from the shipped projects schema), and item 4 cannot be built as written for three collections of oculus's own list, so the step stops here, before any code change, as the brief's Cases section and the builder prompt require. Two decisions are handed back below (H1, H2), with a numbering clash in `agents/guarded.md` (H3). No file of the step's write list was changed.

## Open items of the state file, verbatim

`.scratch/migration/orchestrator-state.md` lines 191-194, the section "Open items", holds no item:

> An entry leaves this list for the closed log the moment Axel rules on it. What a review or a look found and no brief covered is not an open item: it is folded into an existing step in `plan.md` (Z468), never booked as a step of its own.

## Handed back

### H1. A shipped schema cannot be found by a registry or a flag for `statements`, `events` and `projects` (item 4, ruling 936 (4) (a), G131)

The brief, item 4: "A shipped schema is found by the registry or flag its collection's `collections:` entry carries, never by the collection's key (936 (4) (a), guarded G131)", and "oculus ships the schema of every collection it knows, projects included (921 (c))". Three collections of oculus's own list carry no registry word and no flag that names them alone:

- `statements`: `config/defaults/sources.yml:34` is `{ key: statements, file: ".oculus/data/research/statements.yml", sort: [status, title], group: registries, order: 3, label: ..., glyph: ..., about: ... }`, no `registry:` and no flag.
- `events`: `config/defaults/sources.yml:39` carries one flag, `dissemination: true`, which `education` (line 40) and `applications` (line 41) carry too; a schema found by `dissemination` would reach all three, so the events fields (`role` among them) cannot be shipped to events alone. Ruling 936 (9) (a), "a presented upcoming or planned event has a folder", needs the same handle to know which collection holds events.
- `projects`: item 3 adds `{ key: projects, file: .oculus/data/projects/projects.yml }` to the list with no registry; `REGISTRY_WORDS` (`src/lib/data/model/model-collections.ts:12-24`) is `datasets, venues, pillars, domains, funding, people, organisations, resources, literature, leads, radar`, and `COLLECTION_FLAGS` (lines 34-42) is `band_positions, band_teaching, awaiting, open_badge, lead_applications, dissemination, tasks`. Neither list has a word for projects.

The case this breaks (brief, Cases): "A collection file's `schema:` adding a field `grant`: ... the project form is the shipped projects schema and the `schema:` of `projects.yml`". Under the brief's rule the projects entry has no registry or flag, so no shipped projects schema is found and the project form is the `schema:` of `projects.yml` alone. The ruling's own text names "events" as a registry or flag ("(funding, events, tasks ...)"), which the tree does not hold.

Every option adds a user-visible shape (a word of a `collections:` entry) or departs from ruling 936 (4) (a), so the choice is not the builder's:

- (a) A registry word for each collection oculus ships a schema for and that has none: `statements`, `events`, `education`, `applications`, `tasks` and `projects` join `REGISTRY_WORDS`, oculus's list (`config/defaults/sources.yml`) and the test hubs' lists carry them, and each shipped schema file is named by exactly one registry word; the flags keep naming features only. Pro: one handle per shipped schema, no merge rule between schemas, G131 kept, the events rule of 936 (9) reads `registry: events`. Con: six new words in the `registry:` vocabulary, and "one registry word on two entries is a finding" then holds for them (a hub with two event files has its second one a finding); the demo hub's own list gets the words, and a hub that names no list follows oculus's (whether the research hub names one is not verified here; the brief check says it does not, `agents/reviews/O229-brief-check.md`, item (e)).
- (b) Shipped schemas by registry and by flag, merged: a collection gets every shipped schema its registry and its flags name, plus a shipped base schema of the fields oculus reads in every collection (title, status, when, deadline, pin, snooze, subtasks, followup); statements then get the base alone, events the base and the `dissemination` fields, and projects still need a registry word `projects`. Pro: no new word but `projects`. Con: a merge rule between shipped schemas, the events fields reach education and applications, and the 936 (9) rule still has no handle for events.
- (c) The collection's key for the three collections that carry none. Pro: no new word. Con: breaks G131 and ruling 936 (4) (a) for them; a hub that keys its events file `talks` gets no events schema.

Recommended (a): it is the only option that keeps G131 for every shipped schema and gives 936 (9) its handle. Lazy: (c).

### H2. The options of a shipped select field, `status` above all (item 4, 932 (7) (a), 936 (5) withdrawn)

oculus's code reads `status` by name in every collection (`src/lib/state/boards/focus.ts:780`, `src/lib/state/boards/ticker.ts:336`), and orders cards by the order of the status field's options (`src/lib/state/boards/collection/card-order.ts:3`, `:53`; `config/defaults/sources.yml:25`, "The status field goes in the order of its options"). Today each hub file sets its own list (the demo hub's funding `[in-prep, planned, submitted, awarded, rejected]`, its events `[upcoming, planned, completed, cancelled, not-attending]`). Item 4 makes `status` a shipped field and "a hub row naming a field oculus ships is a finding, and the shipped field stands", so the hub can no longer set the list. No ruling says where the options of a shipped select come from; whichever is built changes what every collection editor's status select offers and the order of the cards, which no before and after line names.

- (a) The shipped `status` names no options and takes the words of the `statuses` vocabulary (`foreign_key: vocab.statuses`, `config/catalogs/vocab.yml:112`). Pro: no list per collection; 936 (5)'s withdrawal text already relies on every funding status being a word of `statuses`. Con: every status select offers all 46 words of `statuses` (`awk` over `config/catalogs/vocab.yml` lines 113-168 counts 46), and the cards of a collection sort by the vocabulary's order.
- (b) Each shipped schema lists its own options, oculus's lists. Pro: a short select per collection. Con: a hub cannot add a status word to one collection.
- (c) A hub file's `schema:` may hold a row `{ field: status, options: [...] }` that sets only the options of the shipped field; any other key on such a row is a finding. Pro: each hub keeps its lists and its card order, nothing visible changes. Con: an exception to "a hub row naming a shipped field is a finding".

Recommended (c): nothing a reader sees changes, and the field oculus reads stays oculus's. Lazy: (a).

### H3. G162 is taken twice in `agents/guarded.md`

The brief names the schema merge "guarded G162", and ruling 936 (11) numbered it G162. `grep -n "^- G162\." .scratch/migration/agents/guarded.md` prints two entries, line 249 (the Stage and Discard writes under `git.untracked_changes`) and line 503 (the schema merge). The orchestrator renumbers one of them; no builder edits the ledger.

## The cases' first run, on the unchanged tree

Run: `TMPDIR=$PWD/.agents/scratch GIT_CEILING_DIRECTORIES=$PWD/.agents/scratch node .agents/scratch/cases-base.ts` from the worktree root at base 16f162022 (source below, removed with `.agents/scratch/` before this report). Output:

```
1 demo with scan: ["bench-suite","demo-toolkit","early-benchmark","failed-quantization","graph-bandits","graph-transfer","online-clustering","robust-embeddings","sparse-attention","spectral-clustering-collab","streaming-anomaly","tensor-sketch","tensorkit-tensor-decomposition-toolkit"]
1 demo scan removed: []
2 records: [{"id":"noid","file":"/p/noid/project.yml"},{"id":"y","file":"/p/y/project.yml"},{"id":"z","file":"/p/z/project.yml"}]
2 findings: ["/p/y/project.yml id \"x\" is not the folder name y","/p/z/project.yml id \"x2\" is not the folder name z"]
3 funding entries: ["a","b"]
4 records: ["outer"]
5 records from the workspace folder: []
6 records: ["inner"]
7 schema of funding: ["grant"]
7 schema of grants: ["grant"]
7 schema of mine: ["key","colour"]
7 project form has grant_id: true
7 projects.yml schema read: "no reader of .oculus/data/projects/projects.yml in src"
8/Y findings on the hub settings: ["new_entry_folders: key new_entry_folders is not one the hub's settings file takes; it is not applied"]
17/18 projects: ["x"]
19 records: ["n"]
19 findings: ["key collection is not declared by the schema of this file"]
22 findings on events.yml: []
```

Every case by its name:

- The demo hub with `scan:` removed: no project (`1 demo scan removed: []`); with `scan:` the 13 projects, the two manifests with no `id:` named by their folders.
- A `project.yml` with no `id:`: read as the record `noid` (its folder's name), no finding. `id: x` in folder `y`: the record `y` and the finding "id "x" is not the folder name y". The same with `collection: funding`: read as the project `z`, the finding on the id, `collection:` not read.
- `funding/2026-x/` with `collection: funding`, rows `a` and `b`: the funding collection holds `a` and `b`.
- A record's folder inside another record's folder: only `outer` is read.
- A hub folder inside a workspace folder: no record of it is found (a workspace folder is read for its own top manifest only).
- A workspace folder inside another: `inner` read once, as its own workspace folder; the outer folder's `deep/q` is not read.
- A collection file's `schema:` adding `grant`: the schema is the file's rows alone (`["grant"]`); the project form takes `manifest_fields` (`grant_id` is in it); no `projects.yml` is read; a hub's own collection: its file's schema alone.
- `new_entry_folders: { funding: ... }`: the finding "key new_entry_folders is not one the hub's settings file takes; it is not applied"; the Add form has no box (`grep -rlF "Give it a folder" src config` lists 0 files).
- Add with the box clear: no box exists; the collection's Add writes one row (`src/lib/views/shared/forms/entry/entry-add.ts:242`, `collectionAsk`).
- Make Folder for Entry on a row: not in the tree (`grep -rlF "Make Folder for" src config`: 0 files).
- Detach Folder: not in the tree (`grep -rlF "Detach Folder" src config`: 0 files).
- Attach Folder to Entry...: not in the tree (`grep -rlF "Attach Folder to Entry" src config`: 0 files).
- Show What Points Here: not in the tree (`grep -rlF "Show What Points Here" src config`: 0 files).
- A venue with `link: https://...`: drawn as the site link (`src/lib/views/shared/card/record/registry/VenueCard.svelte:18-22`, a `link` told a path from an address by the collection cards' rule).
- Processes with two terminals and a matched process: one table, each terminal a bold row, the matched processes after the last terminal with no heading (`src/lib/views/system/machine/processes/Processes.svelte:21`, `:120`); "Other processes" is in no file (`grep -rlF "Other processes" src config`: 0 files).
- Every view drawing GroupHead or TreeSection: 33 files name GroupHead under `src/lib/views` and 25 name TreeSection under `src/lib/views` and `src/lib/ui` (`grep -rl GroupHead src/lib/views`, `grep -rl TreeSection src/lib/views src/lib/ui`); not checked against the rule, the step having stopped.
- Add with the box ticked: no box exists.
- Attach on a free folder, an entry picked: not in the tree.
- A project that is only a row of `projects.yml`: not read (`17/18 projects: ["x"]`, the `x` being the folder's).
- A row `x` in `projects.yml` and a folder with `id: x`: one project `x`, read from the folder; the row is not read, no finding.
- `collection: nosuch`: read as the project `n`, with the finding "key collection is not declared by the schema of this file".
- A hub file keyed `grants` with `registry: funding`: its file's schema alone (`["grant"]`).
- A hub row naming a shipped field: no shipped collection schema exists (`ls config/schemas`: `cpp-schema.yml deck-schema.yml manifest-schema.yml`).
- An event with `role: present`, status upcoming, no folder: no finding in the demo hub (its events schema sets no `required` on `link`).
- Detach on a `project.yml` holding `repository:`: not in the tree.
- Make Folder for Entry on an existing path: not in the tree.
- A person's page: `state/boards/person.ts` reads `folder` (`:38`, `:115`), and `views/boards/person/Person.svelte` draws the folder block (`:39-43`).
- Make Folder a Project: writes `.oculus/project.yml` from the `## project.yml` template of `docs/templates.md` (`:1240` on), which holds no `id:` line.
- A hub whose settings hold `scan:` or `new_project_dir`: no finding (`8/Y` lists only `new_entry_folders`).

Source of the program, `.agents/scratch/cases-base.ts`:

```ts
// Case-run program for O229, first run on the unchanged tree. Prints one result per case; writes
// only inside .agents/scratch/.
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { engineDir, loadConfig } from '../../src/lib/data/sources/config.ts';
import { portfolioConfigFrom } from '../../src/lib/data/index.ts';
import { readHubManifests } from '../../src/lib/data/sources/manifests.ts';
import { readCollections } from '../../src/lib/data/sources/collections.ts';
import { fieldsOf } from '../../src/lib/data/snapshot/schema/field.ts';
import { buildOneHub } from '../../tests/fixtures/hubs/hub-build.ts';

const SCRATCH = join(process.cwd(), '.agents/scratch');
const tmp = (name: string): string => mkdtempSync(join(SCRATCH, `${name}-`));
const put = (dir: string, rel: string, text: string): void => {
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    writeFileSync(join(dir, rel), text);
};
const config = (hub: string) => {
    const l = loadConfig(engineDir(), { hub });
    return { ...l, portfolio: portfolioConfigFrom(l.config, l.from) };
};
const projectIds = (hub: string): string[] => {
    const b = buildOneHub(hub, config(hub).portfolio);
    return Object.values(b.snapshot.entities.projects).map((p) => p.id).sort();
};
const show = (name: string, value: unknown): void => console.log(`${name}: ${JSON.stringify(value)}`);
const text = config(join(process.cwd(), 'tests/fixtures/hubs/demo')).portfolio.text;

// 1. The demo hub with and without scan:.
const demo = tmp('demo');
cpSync('tests/fixtures/hubs/demo', demo, { recursive: true });
show('1 demo with scan', projectIds(demo));
const settings = readFileSync(join(demo, '.oculus/config.yml'), 'utf8');
writeFileSync(join(demo, '.oculus/config.yml'), settings.replace(/^scan:\n(  - .*\n)+/m, ''));
show('1 demo scan removed', projectIds(demo));

// 2. A project.yml with no id, one with id x in folder y, and one with collection: funding.
const scanned = 'scan:\n  - { dir: p }\n';
const two = tmp('ids');
put(two, '.oculus/config.yml', scanned);
put(two, 'p/noid/project.yml', 'title: No id\ntier: research\nstage: nascent\n');
put(two, 'p/y/project.yml', 'id: x\ntitle: Y\ntier: research\nstage: nascent\n');
put(two, 'p/z/project.yml', 'id: x2\ncollection: funding\ntitle: Z\n');
const read2 = readHubManifests(two, config(two).portfolio.scan, [], text);
show('2 records', read2.manifests.map((m) => ({ id: m.id, file: m.file.slice(two.length) })));
show('2 findings', read2.findings.map((f) => `${f.file.slice(two.length)} ${f.message}`));

// 3. funding/2026-x/project.yml with collection: funding, the funding file holding a and b.
const three = tmp('funding');
put(three, '.oculus/config.yml', scanned);
put(three, '.oculus/data/academic/funding.yml', 'schema:\n  - { field: key, type: text, primary_key: true }\n  - { field: title, type: text }\nentries:\n  - { key: a, title: A }\n  - { key: b, title: B }\n');
put(three, 'funding/2026-x/project.yml', 'collection: funding\nid: x\ntitle: X\n');
const c3 = config(three).portfolio;
const read3 = readCollections(three, c3.collections.filter((one) => one.key === 'funding'), text);
show('3 funding entries', read3.collections.funding.entries.map((e) => e.key));

// 4. A record folder inside another.
const four = tmp('nested');
put(four, '.oculus/config.yml', scanned);
put(four, 'p/outer/project.yml', 'id: outer\ntier: research\nstage: nascent\n');
put(four, 'p/outer/inner/project.yml', 'id: inner\ntier: research\nstage: nascent\n');
show('4 records', readHubManifests(four, config(four).portfolio.scan, [], text).manifests.map((m) => m.id));

// 5. A hub folder inside a workspace folder (the workspace folder is no hub).
const five = tmp('ws');
put(five, 'lab/.oculus/config.yml', '');
put(five, 'lab/work/a/project.yml', 'id: a\ntier: research\nstage: nascent\n');
const r5 = readHubManifests('', [], [{ key: 'ws', dir: five }], text);
show('5 records from the workspace folder', r5.manifests.map((m) => m.id));

// 6. A workspace folder inside another.
const six = tmp('ws2');
put(six, 'inner/project.yml', 'id: inner\ntier: research\nstage: nascent\n');
put(six, 'deep/q/project.yml', 'id: q\ntier: research\nstage: nascent\n');
const r6 = readHubManifests('', [], [{ key: 'outer', dir: six }, { key: 'inner', dir: join(six, 'inner') }], text);
show('6 records', r6.manifests.map((m) => m.id));

// 7. A collection file's schema adding grant; the project form; a hub's own collection.
const seven = tmp('schema');
put(seven, '.oculus/config.yml', 'collections:\n  - { key: funding, file: f.yml, registry: funding }\n  - { key: grants, file: g.yml, registry: funding }\n  - { key: mine, file: m.yml }\nmanifest_fields:\n  - { field: grant_id, label: Grant, type: text, section: Core, help: "x" }\n');
put(seven, 'f.yml', 'schema:\n  - { field: grant, type: text }\nentries: []\n');
put(seven, 'g.yml', 'schema:\n  - { field: grant, type: text }\nentries: []\n');
put(seven, 'm.yml', 'schema:\n  - { field: key, type: text, primary_key: true }\n  - { field: colour, type: text }\nentries: []\n');
const c7 = config(seven).portfolio;
const r7 = readCollections(seven, c7.collections, text);
for (const key of ['funding', 'grants', 'mine']) {
    show(`7 schema of ${key}`, (fieldsOf(r7.collections[key]?.meta.schema) ?? []).map((f) => f.field));
}
const form = c7.schema as { fields?: Record<string, unknown> };
show('7 project form has grant_id', Object.hasOwn(form.fields ?? {}, 'grant_id'));
show('7 projects.yml schema read', 'no reader of .oculus/data/projects/projects.yml in src');

// 8 and Y. A hub's settings holding new_entry_folders, scan and new_project_dir.
const eight = tmp('settings');
put(eight, '.oculus/config.yml', 'new_entry_folders:\n  funding: { place: { root: research-hub, path: funding }, folder_by_default: true }\nscan: []\nnew_project_dir: {}\n');
show('8/Y findings on the hub settings', config(eight).findings.map((f) => `${f.key}: ${f.message}`));

// 17. A project row in projects.yml, and a row x with a folder id x.
const nine = tmp('rows');
put(nine, '.oculus/config.yml', scanned);
put(nine, '.oculus/data/projects/projects.yml', 'entries:\n  - { id: x, title: Row X, tier: research, stage: nascent }\n');
put(nine, 'p/x/project.yml', 'id: x\ntier: research\nstage: nascent\n');
show('17/18 projects', projectIds(nine));

// 19. collection: nosuch.
const ten = tmp('nosuch');
put(ten, '.oculus/config.yml', scanned);
put(ten, 'p/n/project.yml', 'id: n\ncollection: nosuch\ntier: research\nstage: nascent\n');
const b10 = buildOneHub(ten, config(ten).portfolio);
show('19 records', Object.values(b10.snapshot.entities.projects).map((p) => p.id));
show('19 findings', b10.snapshot.findings.filter((f) => f.file.includes('p/n')).map((f) => f.message));

// 22. An event with role present, status upcoming, and no link or folder, in the demo hub's schema.
const eleven = tmp('event');
cpSync('tests/fixtures/hubs/demo', eleven, { recursive: true });
const events = join(eleven, '.oculus/data/academic/events.yml');
const eventText = readFileSync(events, 'utf8').replace(/^entries:\n/m, 'entries:\n  - { key: talk, title: Talk, role: present, status: upcoming }\n');
writeFileSync(events, eventText);
const b11 = buildOneHub(eleven, config(eleven).portfolio);
show('22 findings on events.yml', b11.snapshot.findings.filter((f) => f.file.endsWith('events.yml')).map((f) => `${f.key}: ${f.message}`));
```

## DONE / NOT DONE

| Item | State | Proof |
|---|---|---|
| First run of every case on the unchanged tree | DONE | the run above, 18 lines of output, and the greps named per case |
| 1 to 16 | NOT DONE | stopped before any code change on H1 and H2; `git status --short` prints only `?? .scratch/migration/agents/reviews/O229-report.md` |
| Verify list (prettier, eslint, ASCII gate, `npm run check`, `utils/unused-exports.sh`, `tests/checks/`, the importing tests, `npm run diagrams`) | NOT RUN | no file changed; the last round of checks ran 0 times; no whole-suite command was run |

## Files

None of the step's write list changed. `git status --short` in the worktree prints one line, `?? .scratch/migration/agents/reviews/O229-report.md`, this report; `.agents/scratch/` (git-ignored) is removed.

Two edits of this report were made with `sed -i ''` rather than the Edit tool (the status count in H2 and the line above); the spec counts that as a script, and it changed this report alone.

## Data change

Not written: it depends on H1 (the registry words a hub's list carries) and H2 (what a hub file's `schema:` keeps of a shipped field).

## Doc text

Not written, no code changed.

## The section heads

Not checked; the 33 GroupHead and 25 TreeSection files are listed in the first run above.

## Judgment calls the brief left open

H1 and H2, handed back above with options and a recommendation each; no other choice was taken.

## Host- or user-visible changes

None.

## Wrong or impossible in the brief

- Item 4 and ruling 936 (4) (a): `statements`, `events` and `projects` carry no registry word or flag that names them alone (H1), proven by `config/defaults/sources.yml:34`, `:39-41` and `src/lib/data/model/model-collections.ts:12-42`.
- Item 4: the options of a shipped select field have no ruling (H2).
- "Guarded G162" names two entries of `agents/guarded.md` (lines 249 and 503) (H3).
