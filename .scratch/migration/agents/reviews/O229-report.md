# O229 report, repair round 1

Every item of `agents/briefs/O229-round-1.md` (1 to 17) is built, and every command of its "Before you report" passes on the last tree. Nothing is left undone.

## Open items of the state file

`grep -n "^## Open items\|^## Closed items" .scratch/migration/orchestrator-state.md` (the worktree's copy) prints line 191 "## Open items (only what Axel must rule on; ...)" and line 195 "## Closed items"; `sed -n 192,194p` prints one paragraph of rule text and no entry. This round raises none. Three judgment calls are listed under "Judgment calls" below.

## Rows per item

| Item | State | Proof |
|---|---|---|
| 1 Projects through the shared collection reader | done | `grep -rn "readProjectRows\|projectRows\b\|project-rows" src tests` finds only `projectRows` of `tests/checks/config/integrity.test.ts:173`, the check's own count of the demo's rows; `ls src/lib/data/sources/records/` prints `hub.ts manifests.ts`. `readCollections` reads the projects file like every file: `rowRead` (`src/lib/data/sources/collections.ts:199`) is the one row checker, `collectionSchema` the one G168 merge. `tests/data/sources/collection-schema.test.ts`, describe "the projects file is read as every collection file is": the added row `grant` taken in projects.yml and funding.yml, the bad id `[a]` given the one finding `row_id_unusable` in both, the key `team:x` read in both with no finding: 17 passed. Tier boards and `newProjectPerson` (`src/lib/state/boards/board/new-project.ts:46`) read the projects schema and the settings; `new-project-add.test.ts` 5 passed |
| 2 `url` is a web address only | done | `linkHrefOf` and `namesHubFile` (`src/lib/state/boards/collection/index.ts:577`, `:587`); `tests/state/boards/collection-fields.test.ts` "draws url calls/nwo.html as a link line that names no hub file and goes to the web, and link calls/nwo.html as the hub file": passes, fails on base ("TypeError: namesHubFile is not a function") |
| 3 the events rule as `folder: { when }` | done | `config/schemas/collections/academic/events.yml:7` `folder: { when: { role: present, status: [upcoming, planned] } }`; `grep -rn "role: present\|'present'\|upcoming" src/lib/data` prints only `model-recover.ts:45`, a recover state word, and `grep -rn "COMING\b" src/lib/data` prints nothing. Tests in `tests/data/sources/collection-schema.test.ts`: the shipped rule (`:262`, a talk to present still to come gets the finding, one given or attended none), a hub's own collection with its own `folder.when` (`:276`), a collection with no `folder:` (`:284`), and a hub file that does not override the shipped key (`:292`) |
| 4 one form builder | done | `grep -rn "projectAsk\|PROJECTS_TARGET\|=== 'projects'" src/lib/views/shared/forms` prints nothing; `project-add.ts` is gone (`ls src/lib/views/shared/forms/entry/`). New project and a Lit Watch Idea call `collectionAsk`; `new-project-add.test.ts` and `entry-add.test.ts` run against it: 5 and 19 passed |
| 5 docs | done | section "Doc lines written"; the counts below |
| 6 first runs on a base copy | done | section "First runs" |
| 7 changed expectations | done | section "Changed expectations" |
| 8 the quoted grep | done | section "Item 8" |
| 9 comments | done | section "Item 9"; `tests/checks/source/comment-width.test.ts` passes in the checks run |
| 10 `folderMoveWrite` | done | `grep -c folderMoveWrite src/lib/server/edit/writes.ts` prints 2 (the import and its one call at `:682`), and it is not in the re-export list; `sh utils/unused-exports.sh` differs from the base's list in one line, `src/lib/server/edit/writes.ts`, which loses `createIdea` and `newIdea` |
| 11 a record's title from `display:` | done | `titleIn` (`src/lib/server/edit/records/records.ts:193`, the title at `:207`) takes `entryTitleOf(data, collectionSchema(rows), 'id')`; the record-folders refusals "lies inside the folder of A title" pass |
| 12 the bookmarks constant | done | `records.ts:72` imports `BOOKMARKS`, used at `:495`; `grep -n "'bookmarks'" src/lib/server/edit/records/records.ts` prints nothing |
| 13 Visible changes | done | section "Visible changes" |
| 14 `make.ts` checks the project id | done | `idRefusal` (`src/lib/server/files/project/make.ts:315`); `tests/routes/hubs/make.test.ts` "refuses to make the folder notes:2026 a project...", "refuses to make a folder a project when a project of the folder's hub holds its name...", "makes a folder with a free name a project, which the hub's reader then reads with no finding": pass on the built tree, fail on base (quoted below) |
| 15 four refusal keys | done | `config/text/server.yml:594-597` (`server.record_folders`), the four sentences word for word: `dot_folder: '{0} lies under a folder whose name starts with a dot, where oculus never looks'`, `packages: '{0} lies under node_modules, where oculus never looks'`, `link: '{0} passes a link, which oculus never follows'`, `own_folder: "{0} lies in oculus's own folder {1}"`; `{1}` comes from `ROOT_FOLDER`. `record-folders.test.ts` rows "refuses 'a folder under a dot folder'", "'a folder under node_modules'", "refuses a folder reached through a link...", "refuses a folder in oculus's own folder ~/.oculus..." pass |
| 16 the client reads the hub's projects entry key | done | `new-project-add.test.ts` describe "a hub whose projects entry is keyed work": New project writes `what: 'work'`, and the Settings New entries rows read "work, research" and "work, personal". `PROJECTS_TARGET` in `src/lib/state/forms/schema.ts:435` is the entity kind of a field's `foreign_key:` target (a field that takes project ids), not a hub's file key, and is left. `grep -rn "PROJECTS_TARGET" src/lib` outside `src/lib/data/` and `src/lib/server/` prints the other client uses, and none is a file key: `hub-lists.ts:102` is the registry word of an `AddHolder` (its `id` built from `projectsKeyOf` at `:100`), `making.svelte.ts:301` `railName(PROJECTS_TARGET)` is the rail name of the Projects view, and `hubs.ts:28` and `schema.ts:49` are a re-export and an import. The places the brief names read the hub's key through `projectsKeyOf` (`src/lib/state/shared/page/hub-lists.ts:56`): `ProjectCard.svelte:246`, `NewEntryRows.svelte:51`, and New project through `collectionAsk` |
| 17 small defects | done | `readmeRecord` returns null only on `EEXIST` (`records.ts:471`), any other failure the `unwritable` words, tested by "refuses the new project when its README cannot be written..."; `server.project_files.no_folder` (`server.yml:567`) used at `project-files.ts:163`; `src/lib/data/index.ts:121` is the export, below the last import block (`:104-119`); `schema-findings.ts:42` builds its pattern from `literal(word)` |

**The counts of item 5.** `node --experimental-strip-types -e "import('./src/lib/data/shapes/hub-keys.ts')..."` printed "hub keys 153 own 63 primary only 90 cv_fields 40", and the comparison of the doc's key block with HUB_LIST printed "doc 50 code 50, in doc not code [], in code not doc []". So `data-map.md:64` "153 keys", `:203` "ninety keys" and "the other 63 keys" are the counts the code gives.

## First runs

**The base copy.** `git archive 16f162022 | tar -x --exclude config/local.yml` into `.agents/scratch/base`, `node_modules` linked to the worktree's, the built tree's `tests/` copied in with `rsync -a --delete`, then `svelte-kit sync`. The fifteen files run on both trees with `env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=4 --testTimeout 20000 --reporter verbose`: record-folders, new-entry-folders, hub-files, project-fields, entry-add, writes, make, collection-fields, new-project-add, project-files, collection-schema, manifests, schema-rules, hub-portfolio and choices.

- Base: "Test Files 15 failed (15)", "Tests 113 failed | 70 passed (183)".
- Built: "Test Files 15 passed (15)", "Tests 302 passed (302)". Per file: hub-portfolio 16, schema-rules 57, collection-schema 17, new-entry-folders 13, hub-files 5, manifests 37, project-fields 8, project-files 3, make 39, record-folders 28, writes 42, collection-fields 2, choices 11, entry-add 19, new-project-add 5, every one passing.

**The failing lines on base**, each test with its first error line, as the base run printed them (vitest's ellipsis character written `...`); on the built tree every one of them passes.

**data/snapshot/schema-rules.test.ts**: the file does not load: "TypeError: Cannot read properties of undefined (reading 'projects')".

**data/sources/collection-schema.test.ts**: the file does not load: "TypeError: shippedSchema is not a function".

**data/sources/manifests/project-fields.test.ts**: the file does not load: "Error: Cannot find module '../../../../src/lib/data/sources/records/hub.ts'".

**views/shared/forms/entry-add.test.ts**: the file does not load: "Error: text key not in the text catalog (config/text/): entry_form.give_folder".

**views/shared/forms/new-project-add.test.ts**: the file does not load: "Error: Cannot find module '../../../../src/lib/state/system/config/other-rows/entry-folder-rows.ts'".

**data/sources/config/settings/new-entry-folders.test.ts**: the file does not load: "Error: Cannot find module '../../../../../src/lib/data/sources/config/settings/folders.ts'".

**data/hubs/hub-portfolio.test.ts** (12)
- is the primary hub as it is built alone...: "TypeError: The "path" argument must be of type string. Received undefined"
- reports the findings each hub gives, the second hub own naming its files: "AssertionError: expected [ [ ...(3) ], ...(62) ] to deeply equal [ [ ...(3) ], ...(63) ]"
- resolves a reference of the second hub in the primary hub when the primary alone holds the key: "AssertionError: expected undefined to be defined"
- reads a field of a second-hub entry that names a record as the key its file holds (G32): "AssertionError: expected [] to include 'hub:rivera-lab'"
- resolves a value its hub cannot resolve in the primary hub that holds it... (G32): "AssertionError: expected undefined to be defined"
- reads no primary-hub project whose id holds a colon...: "AssertionError: expected [] to deeply equal [ StringContaining{...} ]"
- gives a key two hubs hold two records... (C1): "AssertionError: expected undefined to match object { id: 'hub:nature', root: 'hub' }"
- resolves a key its own hub does not hold in the one other hub that holds it... (C2, C4): "TypeError: Cannot read properties of undefined (reading 'collaborators')"
- names each hub's project by its hub's folder, and a project outside every hub by its workspace folder... (C3): "AssertionError: expected [ 'c:c' ] to deeply equal ArrayContaining{...}"
- gives a reference one finding naming the key and both hubs... (C5): "AssertionError: expected [] to have a length of 1 but got +0"
- finds the page of an entry of the one hub that holds it... (C6): "AssertionError: expected null to match object { root: 'lab', writeId: 'lab:x' }"
- keeps a key that begins with another hub's key and a colon as a record of its own hub, with no finding (C13): "AssertionError: expected undefined to match object { root: 'lab' }"

**routes/hubs/make.test.ts** (6)
- makes a hub of two collections...: "AssertionError: expected [ { key: 'funding', ...(9) }, ...(1) ] to deeply equal [ { key: 'funding', ...(9) }, ...(1) ]"
- makes a hub with the projects file, its rows under entries:, the list every collection file is read from: "AssertionError: expected { status: 400, body: { ...(2) } } to deeply equal { status: 200, ...(1) }"
- makes a project: .oculus/project.yml from the template...: "AssertionError: expected undefined to be 'f'"
- refuses to make the folder notes:2026 a project...: "AssertionError: expected { status: 200, ...(1) } to deeply equal { status: 409, body: { ...(2) } }"
- refuses to make a folder a project when a project of the folder's hub holds its name...: "AssertionError: expected { status: 200, ...(1) } to deeply equal { status: 409, body: { ...(2) } }"
- makes a folder with a free name a project, which the hub's reader then reads with no finding: "AssertionError: expected [ { ...(3) } ] to deeply equal []"

**routes/hubs/record-folders.test.ts** (28)
- Add, with the box clear writes a row of the projects file, made from its template: "AssertionError: expected 404 to be 200"
- Add, with the box ticked makes the folder, its project.yml and README, and no row: "AssertionError: expected 404 to be 200"
- Add, refuses the new project when its README cannot be written...: "AssertionError: expected { error: 'no collection projects' } to match object { refused: [ { ...(2) } ] }"
- Add, takes a new entry in a folder back...: "AssertionError: expected 404 to be 200"
- Add, refuses 'a folder that is already there', 'a folder inside a record's folder', 'a folder under a dot folder', 'a folder under node_modules', 'a folder of a workspace folder the workspace does not hold' (five rows): each "AssertionError: expected 404 to be 200"
- Add, refuses a folder reached through a link...: "AssertionError: expected { error: 'no collection projects' } to match object { refused: [ { ...(2) } ] }"
- Add, refuses a new entry in a folder whose key holds a colon, and writes nothing: "AssertionError: expected { ok: true, changed: [], ...(1) } to match object { refused: [ { field: 'key', ...(1) } ] }"
- Make Folder, moves the row into the folder at the place followed by its key...: "AssertionError: expected 400 to be 200"
- Make Folder, takes the make back...: "TypeError: Cannot read properties of undefined (reading 'at')"
- Make Folder, refuses 'a folder that is already there', 'a folder inside a record's folder', 'a folder under the hub's .oculus folder' (three rows), and refuses a folder in oculus's own folder ~/.oculus...: each "AssertionError: expected { Object (error) } to match object { refused: [ { ...(2) } ] }"
- Make Folder, refuses a row whose key holds a colon, a key a row may hold, and leaves the row: "AssertionError: expected { Object (error) } to match object { refused: [ { field: 'key', ...(1) } ] }"
- Make Folder, writes Make Folder a Project's id from the row's id: "AssertionError: expected { Object (error) } to match object { ok: true, refused: [] }"
- Attach, gives the row a folder that is there and holds no record: "AssertionError: expected { Object (error) } to match object { ok: true, refused: [] }"
- Attach, refuses 'a folder a record owns', 'a folder that holds the folder of a record', 'a hub's folder', 'a folder that is not there' (four rows): each "AssertionError: expected { Object (error) } to match object { refused: [ { ...(2) } ] }"
- Detach, puts the entry back into the funding file...: "Error: ENOENT: no such file or directory, open '/tmp/oculus-route-.../funding/ecf/notes.md'"
- Detach, refuses a project.yml holding repository:...: "Error: ENOENT: no such file or directory, open '/tmp/oculus-route-.../funding/ecf/project.yml'"
- Detach, refuses a key the funding file holds already: "AssertionError: expected { Object (error) } to match object { refused: [ { field: 'key', ...(1) } ] }"
- Detach, makes a funding file that is not there from its template: "AssertionError: expected { Object (error) } to match object { ok: true, refused: [] }"

**routes/files/project-files.test.ts** (1)
- answers 404 in the catalog words for a project that is a row of the projects file, which has no folder: "AssertionError: expected 'no project with the id hub:row-one' to be 'the project hub:row-one has no folder'"

**server/edit/writes.test.ts** (25)
- the file itself, writes the changed field and nothing else, rows "a research project: a status line", "idea: a snooze set", "idea: a snooze woken", "idea: a latest line set": each "AssertionError: expected { found: false, changed: [], ...(1) } to deeply equal { found: true, ...(3) }"
- the same, rows "idea: a field outside the manifest schema" and "idea: the id, which no write sets": "AssertionError: expected { found: false, changed: [], ...(1) } to deeply equal { found: true, changed: [], ...(2) }"
- the same, row "r: the id, which no write sets": "AssertionError: expected { found: true, changed: [], ...(2) } to deeply equal { found: true, changed: [], ...(2) }"
- a field a hub adds to the project form, writes the hub's added field...: "TypeError: projectsEntry is not a function"
- adding an entry, 'writes the key and nothing else': "AssertionError: expected { found: true, changed: [], ...(1) } to match object { found: true, id: 'review-x' }"
- adding an entry, 'writes under an `entries:` that holds...': "AssertionError: expected [] to deeply equal [ 'entries' ]"
- adding an entry, 'refuses a held key' and 'refuses an empty key': "AssertionError: expected [ { field: 'schema', ...(1) } ] to deeply equal [ { field: 'key', ...(1) } ]"
- adding an entry, 'writes a key that begins with the name...': "AssertionError: expected { found: true, changed: [], ...(1) } to match object { found: true, id: 'second:thing' }"
- adding an entry, 'refuses a venue with an empty id': "AssertionError: expected [ { field: 'schema', ...(1) } ] to deeply equal [ { field: 'id', ...(1) } ]"
- adding an entry, 'writes a venue from its name and its ...': "AssertionError: expected [] to deeply equal [ 'venues' ]"
- adding an entry, appends a new entry rendered in the order of the shipped schema: "AssertionError: expected { found: true, changed: [], ...(1) } to deeply equal { found: true, id: 'new-task', ...(3) }"
- what a new project starts with, nine rows ('the stage scoping', 'no stage', 'no stage when two stages carry it', a tier with no next word, a stage, status and next the form names, three refusals): each "TypeError: projectStart is not a function"
- what a new project starts with, names the README by project_docs... (G13): "TypeError: projectReadme is not a function"

**state/boards/collection-fields.test.ts** (1)
- draws url calls/nwo.html as a link line that names no hub file and goes to the web...: "TypeError: namesHubFile is not a function"

**state/forms/choices.test.ts** (4)
- shows a venue by its short, one with no short by its name... (G132): "AssertionError: expected [] to deeply equal [ { id: 'jbi', label: 'JBI' }, ...(1) ]"
- offers the same venues when the hub keys the venues collection journals (G132): the same line
- offers the projects for a key naming projects, and nothing of a collection keyed projects (G132): "AssertionError: expected [] to deeply equal [ { id: 'alpha', label: 'Alpha' } ]"
- offers the people of two hubs that key the people registry people and persons... (G132): "AssertionError: expected [] to deeply equal [ { id: 'ada', ...(1) }, ...(1) ]"

**data/sources/manifests/hub-files.test.ts** (3)
- reads a feed from the collections entry that names it...; reads Literature from the engine's path when its list names none and it holds the file there; ... and it holds none: each "TypeError: The "path" argument must be of type string. Received undefined"

**data/sources/manifests/manifests.test.ts** (33)
- the walk rows 'projects anywhere in the hub's folder', 'a folder with no manifest as a folder...', 'a record's folder inside another record's folder', 'a dot folder and node_modules...', 'two folders holding one id...', 'a project.yml with no id...', 'a project.yml whose id holds a slash...', 'a project.yml whose id is not its folder name...', 'a folder naming a collection the hub does not list', 'a row of the projects file as a project', 'a row of the projects file and a folder of its id', 'a top project.yml in one folder and a ...', 'a hub's own .oculus/project.yml as no record', 'a folder with no manifest, and one wh...', 'a folder holding .oculus/config.yml in...', 'a folder whose repository's origin is...', 'two folders that are clones of each other', 'two folders, one a linked worktree of...', and 'raises no finding for a registry, collection or deck it inherits': each "AssertionError: expected [] to deeply equal [ 'hub:...', ... ]"
- 'a funding folder naming its collection...': "AssertionError: expected [ 'a', 'b' ] to deeply equal [ 'a', 'b', 'x', 'y' ]"
- 'an event to present with no folder as a finding...': "AssertionError: expected [ 'seen', 'talk', 'went' ] to deeply equal [ 'poster', 'seen', 'talk', 'went' ]"
- 'a manifest whose tier is no word of tiers' and 'a manifest with no tier...': "TypeError: Cannot read properties of undefined (reading 'tier')"
- 'a repository whose manifest says personal...': "AssertionError: expected { id: 'hub:alpha', ...(26) } to match object { id: 'hub:alpha', ...(9) }"
- 'a folder outside every hub as a project...': "TypeError: settings is not a function"
- 'one directory under two names...', 'a workspace folder inside another as ...', and the two 'a workspace folder whose repository's...' rows: "AssertionError: expected [ 'hub:alpha' ] to deeply equal [ 'hub:alpha', 'hub:beta', ... ]"
- 'a workspace folder holding the id of ...': "AssertionError: expected { root: 'alpha', ...(1) } to be undefined"
- 'a hub project that names the repository...': "AssertionError: expected undefined to match object { relatedIds: [ 'hub:alpha' ], ...(1) }"
- 'a project folder that holds a code folder': "TypeError: Cannot read properties of undefined (reading 'codeFolder')"
- 'a project folder that is not a clone ...': "TypeError: Cannot read properties of undefined (reading 'repository')"

**The pure functions** behind Attach, Show What Points Here and the Processes groups, run by a scratch program `node --experimental-strip-types --no-warnings .agents/scratch/cases.mts <tree>` that imports each from the tree given:

Built tree:
```
Show What Points Here, ownedFolders:
[["hub:funding/ecf","Funding"],["hub:projects/tool","Project"]]
Attach, the grouped picker on a free folder, attachables (leads kept out as a feed):
[{"collection":"funding","id":"nwo","title":"NWO call","group":"Funding"},{"collection":"projects","id":"hub:row-one","title":"Row one","group":"Projects"}]
Attach, heldAttach:
  (the hub folder): false
  free: true
  funding/ecf: false
  funding/ecf/inner: false
  missing/x: null
Processes, two terminals and a matched process:
  build: groupKey "terminal:build", groupSize 3
  agent: groupKey "terminal:agent", groupSize 0
  the matched table's key: "other"
```

Base tree:
```
import src/lib/state/sources/explorer/view/owned.ts: Cannot find module '.../.agents/scratch/base/src/lib/state/sources/explorer/view/owned.ts'
Show What Points Here, ownedFolders:
ownedFolders is not exported
Attach, the grouped picker on a free folder, attachables (leads kept out as a feed):
"attachables is not exported"
Attach, heldAttach:
  (the hub folder): "heldAttach is not exported"
  free: "heldAttach is not exported"
  funding/ecf: "heldAttach is not exported"
  funding/ecf/inner: "heldAttach is not exported"
  missing/x: "heldAttach is not exported"
Processes, two terminals and a matched process:
  build: groupKey "groupKey is not exported", groupSize "groupSize is not exported"
  agent: groupKey "groupKey is not exported", groupSize "groupSize is not exported"
  the matched table's key: "OTHER_GROUP is not exported"
```

## Changed expectations

One row per removed or changed assertion, allow-list or predicate line of an existing test file, from `git diff -U0 16f162022 -- tests`, the deleted `manifest-fields.test.ts` and `scan.test.ts` included, plus the allow-list and predicate lines. "after" is the assertion lines that hunk adds. New test files (record-folders, collection-schema, new-entry-folders, hub-files, project-fields, new-project-add) have no before.

| file:line (base) | before | after | why |
|---|---|---|---|
| checks/config/config-folder.test.ts:738 | `for (const key of OPTION_KEYS) expect(seen[key]).toBe(undefined);` | `for (const key of [...OPTION_KEYS, SHIPPED_KEY]) expect(seen[key]).toBe(undefined);` | `collection_schemas` (`SHIPPED_KEY`, line 264) is a key of the merged map filled from the folder `config/schemas/collections/`, as the option keys are filled from the options folder, so no single config file may hold it as its own key. |
| checks/config/config.test.ts:100 | `expect(sourceFile(engine, engine, loadConfig(engine).from, 'scan')).toBe(` | `expect(sourceFile(engine, engine, loadConfig(engine).from, 'code_dir')).toBe(` | `scan:` is removed (open item 920 (a)); `code_dir` is a sources key the defaults set, so the row checks which file a key comes from with a key that exists. |
| checks/config/config.test.ts:314 | `expect(config.scan).toEqual([{ dir: 'work' }]);` | `expect(config.project_docs).toEqual([{ name: 'README.md', label: 'README' }]);` | `scan:` is removed; the row checks a list-valued sources key, and `project_docs` is the list the defaults set. |
| checks/config/templates.test.ts:79 | `.filter(([, field]) => field.type !== 'readonly')` | `.filter((row) => row.type !== 'readonly' \|\| row.field === 'id')` / `expect(held).toContain('id');` | The template check left out every `readonly` field; `id` is `type: readonly` in the shipped projects schema (`config/schemas/collections/projects/projects.yml:41`) and the template writes it (`id: my-project`), so it is kept and asserted. |
| checks/config/integrity.test.ts:156 (new predicate) | the count summed `manifestFolders` over the folders of `config.scan`, every folder holding a `project.yml` counted, and the personal list took each folder's `basename` | `if ([...held.keys()].some((outer) => folder.startsWith(`${outer}/`))) continue;` with the lines that read `id:` and skip a `collection:` other than projects | The second count of the demo's projects (`projectIds`) counts records as the reader does: by `id:`, a folder inside another record's folder left out, entries of other collections left out. |
| checks/config/integrity.test.ts:203 (new predicate) | `counts.collections` counted every collections entry | `counts.collections = config.collections.filter((one) => one.registry !== 'projects').length;` | The projects file is listed in `collections:` but is read as projects, not as a collection, so the collection count leaves it out and the project count adds its rows (`projectRows`, line 173). |
| checks/tree/layer-rows.ts:329 (allow list) | the state row did not list `data/snapshot/schema/field` | `'data/snapshot/schema/field',` with its reason at lines 234-237 | `projectSchema` (`src/lib/state/forms/schema.ts:166`) reads the project form by `fieldsOf`, the reader of every collection's schema (item 1); the module is a pure parser with no reader and no I/O. See "Judgment calls". |
| data/hubs/hub-portfolio.test.ts:78 | `expect(declared).not.toBe(text);` | `expect(planted).not.toBe(text);` | The funding `lead` field is in the shipped funding schema (open item 921 (c)), so the helper plants no `schema:` row and asserts only the planted lead. |
| data/hubs/hub-portfolio.test.ts:79 | `expect(planted).not.toBe(declared);` | as the row above | as the row above |
| data/hubs/hub-portfolio.test.ts:219 | `expect(declared).not.toBe(schema);` | (none: the line is removed) | The events `related` field takes `foreign_key: projects` in the shipped events schema, so the test plants nothing in the schema, and the check that the plant changed the file goes with it. |
| data/hubs/hub-portfolio.test.ts:312 | `const named = merged.findings.filter((one) => one.file === join(folder, 'project.yml'));` | `const named = merged.findings.filter((one) => one.file === file);` / `expect(named.map((one) => one.message)).toEqual([` `expect.stringContaining('has the id "lab:x", which is neither a text nor a number, or holds a slash or a colon')` / `expect(merged.entities.projects['hub:lab:x']).toBeUndefined();` / `expect(merged.entities.projects['lab:x']).toBeUndefined();` | A `project.yml` whose `id:` holds `/` or `:` is a finding and no record (brief item 1). The test plants `id: "lab:x"` and expects the one `id_unusable` finding in the catalog's words (`findings.yml:91`) and no project under either key. |
| data/hubs/hub-portfolio.test.ts:313 | `expect(named.some((one) => one.message.includes('lab:x'))).toBe(false);` | as the row above | as the row above |
| data/hubs/hub-portfolio.test.ts:314 | `expect(merged.entities.projects['hub:lab:x']).toMatchObject({ root: 'hub' });` | as the row above | as the row above |
| data/hubs/hub-portfolio.test.ts:416 | `expect(bareId(snapshot.entities.projects['c:c'])).toBe('c');` | `expect(bareId(snapshot.entities.projects['c:alpha'])).toBe('alpha');` | A project's id is its `id:`, never its folder's name (brief item 1), so the project outside every hub is `c:alpha`, not `c:c`. |
| data/real-hub.probe.ts:60 | `` console.log(`  ${tier}: ${manifests.filter((m) => m.tier === tier).length}`); `` | `` console.log(`  ${tier}: ${manifests.filter((one) => String(one.tier) === tier).length}`); `` | A probe no tier runs; the raw manifest's `tier` is `unknown` in the new type, and `String()` keeps the line type-correct. |
| data/sources/collections.test.ts:372 | `expect(findingsOf(list)).toEqual([` | `expect(findingsOf(list)).toEqual([]);` / `expect(collectionFiles(list, WORDS).map((one) => one.tasks)).toEqual([true, true]);` | Two `tasks` collections in one hub are both read with no finding (the cases ruling on two writing collections); `flag_twice` is removed. |
| data/sources/collections.test.ts:378 | `expect(collectionFiles(list, WORDS).map((one) => one.tasks)).toEqual([true, undefined]);` | as the row above | as the row above |
| data/sources/collections.test.ts:516 | `expect(findingsOf(list)).toEqual([` | `expect(findingsOf(list)).toEqual([]);` | The same ruling for two `lead_applications` collections: both read, no finding. |
| data/sources/config/layers/hub-vocab.test.ts:447 | `expect(said(workspace)).toEqual([hubKey('stages'), hubKey('manifest_fields')]);` | `expect(said(workspace)).toEqual([hubKey('stages'), hubKey('new_entry_folders')]);` | `manifest_fields` is removed (open item 921 (c)); `new_entry_folders` is the hub key that takes its place in the list the row checks. |
| data/sources/config/layers/hub-vocab.test.ts:456 | `expect(read.config.manifest_fields).toEqual([]);` | (none: the line is removed) | `manifest_fields` is removed; the added fields are tested in `project-fields.test.ts`. |
| data/sources/config/layers/manifest-fields.test.ts:31 | `.filter((one) => one.file === file && one.key.startsWith(key))` | (none: the file is deleted) | The file goes with `manifest_fields`. Each of its six cases is carried into `tests/data/sources/manifests/project-fields.test.ts` against the projects file's `schema:`: "draws the added field...", "reads the added key...", "words a row restating a shipped field or an earlier row, and a type no widget is, as for any collection's file" (the old "words each row the form cannot take"), "words a row whose foreign_key names no collection...", "adds a select whose foreign_key names the people...", "holds a foreign_key to the vocab lists...". |
| data/sources/config/layers/manifest-fields.test.ts:38 | `expect(read.findings).toEqual([]);` | as the row above | as the row above |
| data/sources/config/layers/manifest-fields.test.ts:41 | `expect(own.some((field) => field.field === 'grant_id')).toBe(false);` | as the row above | as the row above |
| data/sources/config/layers/manifest-fields.test.ts:42 | `const core = own.filter((field) => field.section === 'Core').map((field) => field.field);` | as the row above | as the row above |
| data/sources/config/layers/manifest-fields.test.ts:43 | `const labCore = lab.filter((field) => field.section === 'Core').map((field) => field.field);` | as the row above | as the row above |
| data/sources/config/layers/manifest-fields.test.ts:44 | `expect(labCore).toEqual([...core, 'grant_id']);` | as the row above | as the row above |
| data/sources/config/layers/manifest-fields.test.ts:45 | `expect(lab.find((field) => field.field === 'grant_id')).toMatchObject({` | as the row above | as the row above |
| data/sources/config/layers/manifest-fields.test.ts:50 | `expect(lab.filter((field) => field.field !== 'grant_id')).toEqual(own);` | as the row above | as the row above |
| data/sources/config/layers/manifest-fields.test.ts:55 | `` expect(manifestSaid(`manifest_fields:\n${GRANT}`, manifest, 'grant_id')).toEqual([]); `` | as the row above | as the row above |
| data/sources/config/layers/manifest-fields.test.ts:57 | `expect(home).toHaveLength(1);` | as the row above | as the row above |
| data/sources/config/layers/manifest-fields.test.ts:58 | `expect(home[0]).toContain('grant_id');` | as the row above | as the row above |
| data/sources/config/layers/manifest-fields.test.ts:74 | `` expect(read.findings.map((one) => `${one.file} \| ${one.key} \| ${one.message}`)).toEqual([ `` | as the row above | as the row above |
| data/sources/config/layers/manifest-fields.test.ts:81 | `expect(read.config.manifest_fields).toEqual([` | as the row above | as the row above |
| data/sources/config/layers/manifest-fields.test.ts:104 | `` expect(read.findings.map((one) => `${one.file} \| ${one.key} \| ${one.message}`)).toEqual([ `` | as the row above | as the row above |
| data/sources/config/layers/manifest-fields.test.ts:109 | `expect(taken.map((row) => row.field)).toEqual(['c', 'd', 'e']);` | as the row above | as the row above |
| data/sources/config/layers/manifest-fields.test.ts:121 | `` expect(read.findings.map((one) => `${one.file} \| ${one.key}`)).toEqual([ `` | as the row above | as the row above |
| data/sources/config/layers/manifest-fields.test.ts:125 | `expect(fields.find((field) => field.field === 'advisor')).toMatchObject({` | as the row above | as the row above |
| data/sources/config/layers/manifest-fields.test.ts:129 | `expect(fields.some((field) => field.field === 'mentor')).toBe(false);` | as the row above | as the row above |
| data/sources/config/layers/manifest-fields.test.ts:159 | `` expect(read.findings.map((one) => `${one.file} \| ${one.key} \| ${one.message}`)).toEqual( `` | as the row above | as the row above |
| data/sources/config/layers/manifest-fields.test.ts:163 | `expect(fields.map((row) => row.field)).toEqual(taken);` | as the row above | as the row above |
| data/sources/manifests/manifests.test.ts:167 | `expect(read.snapshot.entities).not.toHaveProperty('personal');` | (none: the line is removed) | The snapshot holds no `personal` map, since the projects of every tier are one map; the row keeps its tier and stage checks. |
| data/sources/manifests/manifests.test.ts:216 | `expect(findingsOn(read, 'id')).toEqual([said('id_twice', 'z', first, second)]);` | `expect(findingsOn(read, 'id')).toEqual([` `said('id_twice', 'projects/archive/old/z/project.yml', 'projects/ideas/z/project.yml', 'z')` / `expect(findingsOn(read, 'id', 'projects/ideas/z/project.yml')).toHaveLength(1);` | The `id_twice` finding names both files relative to the hub and the id last ("{0} and {1} both hold the id {2}; {1} is not read"), and the record not read is the second one the walk meets. |
| data/sources/manifests/manifests.test.ts:217 | `expect(findingsOn(read, 'id', second)).toHaveLength(1);` | as the row above | as the row above |
| data/sources/manifests/manifests.test.ts:228 | `expect(idsOf(read)).toEqual(['hub:x']);` | the rows that take its place: `expect(entryKeys(read, 'events')).toEqual(['poster', 'seen', 'talk', 'went']);`, `expect(findingsOn(read, 'entries[0]', EVENTS_FILE)).toEqual([`, `expect(idsOf(read)).toEqual(withHub());`, `expect(findingsOn(read, 'collection', 'grants/g/project.yml')).toEqual([`, `expect(idsOf(read)).toEqual(withHub('rowed'));`, `expect(rowed).toMatchObject({ title: 'Rowed', tier: 'personal', stage: 'building' });`, `expect(board.map((one) => one.id)).toContain('hub:rowed');` and a filter of the projects file's findings `.toEqual([])` | The row "a scan entry on a project folder" tested `scan:`, which is removed; the rows in its place test the events `folder:` rule, a folder naming an unlisted collection and a row of the projects file. |
| data/sources/manifests/manifests.test.ts:236 | `expect(findingsOn(read, 'id')).toEqual([]);` | `expect(read.snapshot.entities.projects['hub:beta'].title).toBe('Row beta');` / `expect(findingsOn(read, 'id', 'projects/ideas/beta/project.yml')).toEqual([` | The row "a scan entry above another one" tested `scan:`; it is replaced by "a row of the projects file and a folder of its id", where the row is read and the folder gets the `id_twice` finding. |
| data/sources/manifests/manifests.test.ts:261 | `expect(read.snapshot.entities.projects['hub:p']).toMatchObject({` | (none: the row is removed) | The row "a manifest with the tier personal inside the ideas folder" goes: the first row reads a personal-tier project in the hub's folder (`side-projects/c`), and with `scan:` gone a folder's place says nothing about its tier. |
| data/sources/manifests/manifests.test.ts:288 | `expect(read.snapshot.entities).not.toHaveProperty('personal');` | (none: the line is removed) | As line 167. |
| data/sources/manifests/manifests.test.ts:312 | `expect(Object.keys(projects).sort()).toEqual(['hub:a', 'hub:b']);` | `expect(idsOf(read)).toEqual(withHub('a', 'b'));` | The fixture's own projects carry ids now, and `withHub` adds them to the expected list. |
| data/sources/manifests/manifests.test.ts:358 | `expect(ids).toEqual(expect.arrayContaining(HUB_IDS));` | `expect(idsOf(read)).toEqual(withHub());` | The ids are the exact list: a repository's id is its `id:`, so the check that no id is the hub folder's name has no subject. |
| data/sources/manifests/manifests.test.ts:359 | `expect(ids).not.toContain(basename(read.at.hub));` | as the row above | as the row above |
| data/sources/manifests/manifests.test.ts:427 | `expect(read.snapshot.entities.projects['hub:alpha']).toBeDefined();` | (none: the row is removed) | The row "a manifest whose id is another" tested `findings.manifests.id_not_folder`, which brief item 1 removes; an id other than the folder's name is that record's id with no finding (row "a project.yml whose id is not its folder name"). |
| data/sources/manifests/manifests.test.ts:428 | `expect(findingsOn(read, 'id', join(read.at.repo, NESTED_FILE))).toEqual([` | as the row above | as the row above |
| data/sources/manifests/manifests.test.ts:478 | `expect(idsOf(read)).toEqual(['hub:p']);` | `expect(idsOf(read)).toEqual(withHub('p'));` | As line 312. |
| data/sources/manifests/manifests.test.ts:495 | `expect(idsOf(read)).toEqual(['hub:alpha', 'hub:p']);` | `expect(idsOf(read)).toEqual(withHub('alpha', 'p'));` | As line 312. |
| data/sources/manifests/manifests.test.ts:513 | `expect(idsOf(read)).toEqual(['hub:p']);` | `expect(idsOf(read)).toEqual(withHub('p'));` | As line 312. |
| data/sources/manifests/manifests.test.ts:533 | `expect(idsOf(read)).toEqual(['hub:a']);` | `expect(idsOf(read)).toEqual(withHub('a'));` | As line 312. |
| data/sources/manifests/manifests.test.ts:561 | `expect(idsOf(read)).toEqual(['hub:late']);` | `expect(idsOf(read)).toEqual(withHub('late'));` | As line 312. |
| data/sources/manifests/manifests.test.ts:697 | `expect(named.registries.venues).toBe('elsewhere/venues.yml');` | moved to `tests/data/sources/manifests/hub-files.test.ts` | The hub-files rows move unchanged into `hub-files.test.ts` (lines 26, 42, 46, 106 there hold these assertions), since manifests.test.ts would pass 880 lines. |
| data/sources/manifests/manifests.test.ts:698 | `expect(named.registries.people).toBe(own.registries.people);` | as the row above | as the row above |
| data/sources/manifests/manifests.test.ts:699 | `expect(named.registries.funding).toBe(own.registries.funding);` | as the row above | as the row above |
| data/sources/manifests/manifests.test.ts:700 | `expect(named.unnamed?.registries).toContain('people');` | as the row above | as the row above |
| data/sources/manifests/manifests.test.ts:701 | `expect(named.unnamed?.registries).not.toContain('venues');` | as the row above | as the row above |
| data/sources/manifests/manifests.test.ts:712 | `expect(portfolio.feeds.radar).toBe('elsewhere/radar.yml');` | as the row above | as the row above |
| data/sources/manifests/manifests.test.ts:713 | `expect(portfolio.feeds.leads).toBe('gone/leads.yml');` | as the row above | as the row above |
| data/sources/manifests/manifests.test.ts:714 | `expect(portfolio.unnamed?.feeds).toEqual([]);` | as the row above | as the row above |
| data/sources/manifests/manifests.test.ts:716 | `expect(Object.keys(built.snapshot.entities.collections)).toEqual([]);` | as the row above | as the row above |
| data/sources/manifests/manifests.test.ts:717 | `expect(built.snapshot.entities.feeds.radar).toEqual({ lastRun: 'the last pass' });` | as the row above | as the row above |
| data/sources/manifests/manifests.test.ts:718 | `const missing = built.snapshot.findings.filter(` | as the row above | as the row above |
| data/sources/manifests/manifests.test.ts:721 | `expect(missing.map((one) => one.message)).toEqual([` | as the row above | as the row above |
| data/sources/manifests/manifests.test.ts:748 | `expect({` | as the row above | as the row above |
| data/sources/manifests/manifests.test.ts:751 | `listed: hubVocabOf(hub, portfolio).collections.some(` | as the row above | as the row above |
| data/sources/manifests/manifests.test.ts:754 | `findings: built.snapshot.findings.filter((one) =>` | as the row above | as the row above |
| data/sources/manifests/manifests.test.ts:757 | `}).toEqual(` | as the row above | as the row above |
| data/sources/manifests/manifests.test.ts:777 | `expect(portfolio.registries.venues).toBe('one.yml');` | as the row above | as the row above |
| data/sources/manifests/manifests.test.ts:779 | `expect(read.findings.filter((one) => one.key === 'venues').map((one) => one.file)).toEqual([` | as the row above | as the row above |
| data/sources/scan.test.ts:117 | `expect(read.manifests.map((one) => one.id)).toEqual(row.ids);` | (none: the file is deleted) | The file goes with `scan:` and `new_project_dir:`; the findings of `new_entry_folders:`, which replaces them, are tested in `tests/data/sources/config/settings/new-entry-folders.test.ts`. |
| data/sources/scan.test.ts:118 | `expect(all.map((one) => one.key)).toEqual(row.findings.map((one) => one.key));` | as the row above | as the row above |
| data/sources/scan.test.ts:120 | `for (const word of one.words) expect(all[at].message).toContain(word);` | as the row above | as the row above |
| data/sources/scan.test.ts:124 | `expect(all[at].file).toBe(file);` | as the row above | as the row above |
| routes/edit/undo/undo.test.ts:454 | `expect([status.field, title.field]).toEqual(['status', 'title']);` | `expect([status.field, key.field]).toEqual(['status', 'key']);` | The tasks schema is shipped (open item 921 (c)) with the primary key `key`, so the undo test edits `key` where it edited `title`. |
| routes/edit/undo/undo.test.ts:456 | `expect.soft((await undone(into, title)).status).toBe(200);` | `expect.soft((await undone(into, key)).status).toBe(200);` | As line 454. |
| routes/edit/write-fixture.ts:393 | `* directory. Every path is asserted to be inside the folder it is planted in.` | `* the system temporary directory. Every path is asserted to be inside the folder it is planted in.` | A comment line, rewrapped; no assertion changes. |
| routes/edit/write.test.ts:74 | `expect(readFileSync(planted.files.idea, 'utf8')).toBe(PERSONAL_MANIFEST);` | `expect(readFileSync(planted.files.idea, 'utf8')).toBe(personalManifest('idea'));` / `expect(readFileSync(planted.files.r, 'utf8')).toBe(personalManifest('r'));` | Every `project.yml` holds `id:` (brief item 1), so the fixture's text is `personalManifest(id)`. |
| routes/edit/write.test.ts:75 | `expect(readFileSync(planted.files.r, 'utf8')).toBe(PERSONAL_MANIFEST);` | as the row above | as the row above |
| routes/hubs/make.test.ts:272 | `expect(parse(readFileSync(join(folder, file), 'utf8'))).toHaveProperty('schema');` | `expect(parse(readFileSync(join(folder, file), 'utf8'))).toHaveProperty('entries');` | A collection template that adds no field to the shipped schema writes no `schema:`; `entries` is the key every made collection file holds. |
| server/core/changes.test.ts:233 | `expect(rows[0].before).toMatchObject({ title: 'A third task' });` | `expect(rows[0].before).toMatchObject({ key: 'A third task', title: 'A third task' });` | The shipped tasks schema's primary key is `key`, so a task row carries it. |
| server/core/changes.test.ts:238 | `expect(rows[3]).toMatchObject({ key: 'Review the draft', before: 'open', after: 'done' });` | `expect(rows[3]).toMatchObject({ key: 'Review the draft', before: 'todo', after: 'done' });` | The shipped tasks statuses are doing, todo, done and dropped (`config/schemas/collections/academic/tasks.yml:10`); `open` is none of them. |
| server/core/changes.test.ts:246 | `expect.soft(emptied[0].after).toEqual({ title: 'A fourth task' });` | `.toEqual({ key: 'A fourth task', title: 'A fourth task', status: 'todo' });` | As lines 233 and 238. |
| server/core/changes.test.ts:463 | `expect(rows[0]).toMatchObject({` | `expect(rows).toHaveLength(2);` / `expect(rows.map((row) => [row.kind, row.file, row.key, row.before, row.undo])).toEqual([` / `expect(actWith(logOf(into), rows[0])).toEqual([rows[1], rows[0]]);` / `expect(rows[1].after).toMatchObject({ id: 'fresh-idea', tier: 'research' });` | New project is the `new-entry` write of the projects collection (brief item 7); its act has two records, the `project.yml` and the README, each asserted. |
| server/edit/config-value.test.ts:299 | `expect(refusalOf(outcome, 'sources.yml:scan')).toBe(why('local'));` | `expect(refusalOf(outcome, 'sources.yml:project_docs')).toBe(why('local'));` | `scan` is removed; `project_docs` is a list key of the same sources file. |
| server/edit/config-value.test.ts:418 | `expect(stored).toEqual([` | (none: the row is replaced) | The row that wrote a `scan` list is replaced by a row that writes a funding place into `new_entry_folders`. |
| server/edit/config-value.test.ts:427 | `holds: (stored) => expect(stored).toEqual([{ dir: 'pictures' }])` | `expect(stored).toMatchObject({` | As line 418: its `holds` checks the stored `new_entry_folders` value, which keeps the other collections' settings beside the one written, so `toMatchObject`. |
| server/edit/config-value.test.ts:479 | `expect(refusalOf(stale, 'sources.yml:scan')).toBe(why('changed'));` | `` expect(refusalOf(stale, `sources.yml:${key}`)).toBe(why('changed')); `` / `` expect(refusalOf(broken, `sources.yml:${key}`)).toBe(why('not_parsed')); `` / `` expect(readFileSync(join(made.lab, '.oculus', 'config.yml'), 'utf8')).toBe(`${key}: [\n`); `` | The stale and unparsed rows run over `project_docs` (`const key = 'project_docs'`, line 468), a list key of the same file, where they used `scan`. |
| server/edit/config-value.test.ts:482 | `expect(refusalOf(broken, 'sources.yml:scan')).toBe(why('not_parsed'));` | as the row above | as the row above |
| server/edit/config-value.test.ts:483 | `expect(readFileSync(join(made.lab, '.oculus', 'config.yml'), 'utf8')).toBe('scan: [\n');` | as the row above | as the row above |
| server/edit/writes-collection.test.ts:43 | `expect(tasksOf(root)).toBe(TASKS.replace('status: open', 'status: done'));` | `expect(tasksOf(root)).toBe(TASKS.replace('status: todo', 'status: done'));` | As changes.test.ts:238. |
| server/edit/writes-collection.test.ts:222 | `expect(readFileSync(join(root, '.oculus/data/research/data.yml'), 'utf8')).toBe(before);` | `expect(readFileSync(join(root, SETS_FILE), 'utf8')).toBe(before);` | The same file, by the `SETS_FILE` constant. |
| server/edit/writes.test.ts:507 | `` expect(tasksOf(root)).toBe(`${TASKS}\n  - title: A new task\n    status: open\n`); `` | `` expect(tasksOf(root)).toBe(`${TASKS}${added}`); `` | A task added under the shipped tasks schema carries `key` and `status: todo`, in the schema's order. |
| server/edit/writes.test.ts:575 | `expect(out.changed).toEqual([` | the `projectStart` and `projectReadme` rows: `expect(out).toEqual({`, `expect(out).toEqual({ fields: { ...FORM, ...named, tier: 'research' } });`, `expect(projectReadme(own, fields)).toEqual({`, `expect(projectReadme(shipped, { id: 'bare' })).toEqual({`, `expect(projectReadme(none, fields)).toBeNull();` | `createIdea` is removed (brief item 7); what it wrote is now `projectStart` (the fields) and `projectReadme` (the README), each tested on its own; the folder writes are tested in `record-folders.test.ts`. |
| server/edit/writes.test.ts:580 | `expect(readFileSync(join(folder, 'project.yml'), 'utf8')).toBe(row.manifest);` | as the row above | as the row above |
| server/edit/writes.test.ts:581 | `expect(readFileSync(join(folder, 'README.md'), 'utf8')).toBe(row.readme);` | as the row above | as the row above |
| server/edit/writes.test.ts:602 | `expect([named.changed, none.changed]).toEqual([` | as the row above | as the row above |
| server/edit/writes.test.ts:606 | `expect(readFileSync(join(root, 'projects/ideas/named-idea/NOTES.md'), 'utf8')).toBe(` | as the row above | as the row above |
| server/edit/writes.test.ts:609 | `expect(existsSync(join(root, 'projects/ideas/bare-idea/README.md'))).toBe(false);` | as the row above | as the row above |
| server/edit/writes.test.ts:636 | `expect(out.refused).toEqual([]);` | `expect(out).toEqual({` | As line 575: the start of a project is `projectStart`, asserted whole. |
| server/edit/writes.test.ts:638 | `expect(readFileSync(file, 'utf8')).toBe(` | as the row above | as the row above |
| server/edit/writes.test.ts:713 | `expect(out.changed).toEqual([]);` | `expect(out).toEqual({` | The refusals of `createIdea` that were about its folder (a taken folder, a folder through a link, a folder outside the hub) are the folder refusals of `new-entry` with a folder, tested in `record-folders.test.ts`; here the `projectStart` refusal is asserted whole. |
| server/edit/writes.test.ts:714 | `expect(out.refused).toEqual([{ field: row.field, reason: row.reason }]);` | as the row above | as the row above |
| server/edit/writes.test.ts:715 | `expect(listing()).toEqual(before);` | as the row above | as the row above |
| server/edit/writes.test.ts:735 | `expect(out.changed).toEqual([]);` | as the row above | as the row above |
| server/edit/writes.test.ts:736 | `expect(out.refused).toEqual([` | as the row above | as the row above |
| server/edit/writes.test.ts:742 | `expect({ hub: listing(root), outside: listing(outside) }).toEqual(before);` | as the row above | as the row above |
| server/edit/writes.test.ts:756 | `expect(out.changed).toEqual([]);` | as the row above | as the row above |
| server/edit/writes.test.ts:757 | `expect(out.refused).toEqual([` | as the row above | as the row above |
| server/edit/writes.test.ts:763 | `expect(listing()).toEqual(before);` | (none: the line is removed) | As line 713. |
| state/boards/board/board-new-project.test.ts:216 | `expect(out.refused).toEqual([]);` | `expect(out).toMatchObject({ fields: { id: 'new-idea', stage: 'shelved' } });` | The start of a new project is `projectStart`; the shelved stage is asserted on its fields. |
| state/boards/board/board-new-project.test.ts:218 | `expect(written).toContain('\nstage: shelved\n');` | as the row above | as the row above |
| state/forms/choices.test.ts:135 | `expect(offered(at, 'venues')).toEqual([` | `expect(offered(at, 'journals')).toEqual([` | Venues have a shipped schema, so the G132 case of a hub collection with its own display field moves to a plain collection `journals`. |
| state/forms/new-entry.test.ts:280 | `expect(added).toEqual({ id: 'research:review-it', label: 'Review it', said: '' });` | `expect(added).toEqual({` (with `collection`) | `addTask` answers with the collection it wrote to (the cases ruling on two tasks collections). |
| state/forms/new-entry.test.ts:294 | `expect(added).toEqual({ id: '', label: '', said: t(words) });` | `expect(added).toEqual({ id: '', label: '', collection: '', said: t(words) });` | As line 280. |
| state/forms/new-entry.test.ts:301 | `expect(added).toEqual({ id: '', label: '', said: 'the file does not parse' });` | `expect(added).toEqual({` (with `collection`) | As line 280. |
| views/shared/forms/entry-add.test.ts:166 | `expect(ask.fields.map((one) => one.label)).toEqual(['title']);` | `expect(ask.fields.map((one) => one.label)).toEqual(['title', ...FOLDER_LABELS]);` / `expect(await ask.submit(['A course', '', ''])).toBe('');` | Every Add asks the box "Give it a folder" and the Folder after the schema's fields (brief item 7), so the field list and the submitted values carry them. |
| views/shared/forms/entry-add.test.ts:167 | `expect(await ask.submit(['A course'])).toBe('');` | as the row above | as the row above |
| views/shared/forms/entry-add.test.ts:208 | `expect(await plain.submit(['A paper', 'lab'])).toBe('');` | `expect(await plain.submit(['A paper', 'lab', '', ''])).toBe('');` | As line 166. |
| views/shared/forms/entry-add.test.ts:470 | `expect(await ask.submit(['NeuroImage', 'neuroimage'])).toBe('');` | `expect(await ask.submit(['NeuroImage', 'neuroimage', '', ''])).toBe('');` | As line 166. |
| views/shared/forms/entry-add.test.ts:498 | `expect(await ask.submit(['A Journal', 'a-journal'])).toBe('');` | `expect(await ask.submit(['A Journal', 'a-journal', '', ''])).toBe('');` | As line 166. |
| checks/tree/allow-styling.ts:35 | the entry for `views/shared/forms/NewIdeaForm.svelte` styling `.text` | (none: the entry is removed) | `NewIdeaForm.svelte` is deleted (brief item 7), so the allowance has no file. |

## Item 8

`grep -rn -i "manifest_fields\|new_project_dir\|manifest-schema\|manifest_schema" docs README.md src config tests --exclude=local.yml` prints:

```
tests/data/sources/config/settings/new-entry-folders.test.ts:4:// the value is; a hub settings file that holds `scan:` or `new_project_dir:` has each named as a
tests/data/sources/config/settings/new-entry-folders.test.ts:160:    it.each(['scan', 'new_project_dir'])(
```

Both stay. They are the case of the cases ruling "settings still hold scan:": a hub settings file that still holds `scan:` or `new_project_dir:` gets each key named as a finding of that file, and line 160 is that test, line 4 its head comment.

## Item 9

The rewrapped comments are those the brief lists (`src/lib/views/sources/files/Files.svelte:25`, `src/lib/data/shapes/hub-keys.ts:32`, `src/lib/views/shared/explorer/tree/menu/row-menu.ts:333`, `src/lib/server/files/project/make.ts:22`, `src/lib/views/sources/files/header/Controls.svelte:8`) and every comment of the step with a short line inside a sentence; `hubs.ts:78` says what the code does with no "as before" (`grep -n "as before" src/lib/state/shared/page/hubs.ts` prints nothing). `tests/checks/source/comment-width.test.ts` passes in the checks run.

The history grep. The comment lines the step added (`git diff -U0 16f162022 -- src tests config | grep -E '^\+\s*(//|\*|/\*|#|<!--)'`) and the comment lines of the new files (`git ls-files --others --exclude-standard -- src tests config | xargs grep -h -E '^\s*(//|\*|/\*|#|<!--)'`), 2405 lines in all, grepped with `grep -n -E -i 'before|used to|no longer|still|always has been|always had|as before|previously|the step adds|after this package lands|\bO[0-9]{3}\b|\b20[0-9]{2}-[0-9]{2}-[0-9]{2}\b'`, print 31 lines. Each is an order inside the code's own run or file, or a state of the data; none is history:

```
242:+ * section and after the rows before it of that section, in the hub's order, and a section the
253:+ * its file, the index of its row there, which a write addresses it by, even when a row before it
373:+ * present that is still to come, since its slides and notes live in its folder; a hub's own
473:+ * project folder among them) is no row, so its name is refused too. readDoc splits the front
549:+// (for a workspace folder) checks the resolved path again before the write. The fields a write may
553:+// manifest's value back before it writes.
664:+// (glob-drop.ts) at the event, before the debounce; a project folder made, moved or removed under
730:+    // or not. A title that makes no task is refused before any hub is asked.
889:+ * hub's name before it when more than one hub is offered.
937:+    // while it is ticked; a place is a pick of a workspace folder before its typed path, and a
956:+ * them before its text, `root` the id picked to begin with, a place as a workspace folder and a
1194:+    /** Run once the entry is written, before its page opens. */
1225:+    // tree. The toolbar is drawn in every state the view is in: while the roots are still being
1306:+        // one still reads the key. The hub's settings file has one of its own.
1361:+# A talk still to give has a folder of its own for its slides and notes: the poster's entry is the project.yml of talks/poster-robust-embeddings-under-shift/.
1377:+     * done note set, that note deleted, and the first note deleted, which the undo puts back before
1436:+ * folder's file it read; a `project.yml` holds `id:` before it, the name of the folder it lies in
1671:// The rows of every file are claimed before the walk, so a row wins over a folder holding the same
1745:// comes before the workspace folders'.
1801: * A folder found by a walk and read, before its hub is decided and its id claimed. `findings` are
1823: * row of a collection file (`entries[3]`): true when no record read before holds the id in that
1831: * are told apart. The collection files' rows are claimed before the walk, so a row wins over a
1890:// `[a]` padding one value mixes, the comments between items and the blank lines before them are the
1906:// the file is read back by the caller before anything is written.
1964:/** Whether only blanks stand before an offset on its line. */
1975:// of a new project), each of the field `file` with the file's text before and after in `replaced`,
1982:// back from the text its record keeps before the row is taken out. A collection file the act made
2043: * before and after in `replaced`; a row of a collection file is recorded under `entries`.
2179:/** The vocabularies of every hub, as the selectors give them, null before the snapshot. */
2217: * The entries Attach Folder to Entry... offers, each collection's after the one before in the
2239:    // Layer 3, shared view partial. The question a card or a page asks before it moves an entry
```

- "before" in every line but 373, 473, 1225, 1306 and 1361 is an order in a list, a file or a run, or the text a change log keeps from ahead of a write.
- Line 473 matches "used to" inside "ref**used to**o"; it says what the code refuses.
- Lines 373 and 1361: "still to come" and "still to give" are the state of an event, a talk not yet given.
- Line 1225: "while the roots are still being" read is a state during a load.
- Line 1306: "one still reads the key" is the state of a clone that holds the key.

## Doc lines written

Every line written in `docs/HELP.md`, `docs/data-map.md` and `docs/templates.md`, and in `README.md` and `docs/apps.md`, by `git diff -U0 16f162022` (a `-` line is before, a `+` line after).

**README.md and docs/HELP.md, docs/apps.md, docs/data-map.md**

~~~diff
=== README.md
@@ -93 +93 @@
-3. Make a project: right-click a folder and choose Make Folder a Project. Oculus writes the folder's `.oculus/project.yml`.
+3. Make a project: right-click a folder and choose Make Folder a Project. Oculus writes the folder's `.oculus/project.yml`, whose `id:` is the folder's name; the project is named by that id from then on, and renaming the folder does not change it.
=== docs/HELP.md
@@ -129 +129 @@
-- New project writes the project's manifest, `<folder>/<id>/project.yml`, with a README, the board's tier and you in the field of the board's role, in the folder `new_project_dir` gives for the tier. It is on the boards whose rule takes the project it writes.
+- New project opens the Add box of a project: the fields of the projects schema, the hub when the board takes projects of more than one, then the box "Give it a folder" and the Folder. The box is ticked at first when the tier's row of the hub's `new_entry_folders` says so, and the Folder starts at that row's place followed by the id typed. Ticked, it writes the project's `project.yml` with a README in that folder; clear, it writes the project as a row of the hub's projects file. Either way it writes the board's tier, the stage carrying `new_idea`, and you in the field of the board's role. It is on the boards whose rule takes the project it writes.
@@ -144 +144 @@
-- It has one control per field of the file's `schema:` (for a project, of `manifest-schema.yml` and the hub's `manifest_fields`), grouped by the `section:` of each field.
+- It has one control per field of the record's schema: the fields oculus ships for its collection with the fields the `schema:` of its file adds (for a project, the projects schema oculus ships with the rows of the hub's projects file), grouped by the `section:` of each field.
@@ -206 +206,3 @@
-- Make Folder a Hub..., Make Folder a Project, Make Folder a Git Repository and Add Repository Configuration..., in a folder's menu, write the files the [Data map](data-map.md#the-files) names, from their templates. Make Folder a Hub... writes nothing when a file it would write is there already, and names that file.
+- Make Folder a Hub..., Make Folder a Project, Make Folder a Git Repository and Add Repository Configuration..., in a folder's menu, write the files the [Data map](data-map.md#the-files) names, from their templates. Make Folder a Hub... writes nothing when a file it would write is there already, and names that file. Make Folder a Project writes the folder's name as the project's id, and writes nothing when the name holds `/` or `:` or a project of the folder's hub holds that id already.
+- Attach Folder to Entry..., in the menu of a folder no record owns, picks an entry that is a row of its collection file, grouped under each collection's name as the rail shows it, and gives it the folder: the folder's `project.yml` takes the row's fields and the row leaves the file. It is not offered on a hub's folder or a folder inside a record's folder.
+- Show What Points Here, on the toolbar, shows beside each folder a record owns the name of its collection as the rail shows it, or Project for a project, muted. It is kept per tab.
@@ -456 +458 @@
-The page of a person, laid out as a project's page. The row counts the projects whose `lead:`, `collaborators:` or `supervisors:` name them, then "<n> waiting on <name>" for the projects whose `waiting-on:` names them. A student's supervision folder is its block.
+The page of a person, laid out as a project's page. The row counts the projects whose `lead:`, `collaborators:` or `supervisors:` name them, then "<n> waiting on <name>" for the projects whose `waiting-on:` names them.
@@ -513,0 +516 @@
+- New entries, in a hub's sources, has one row per collection the hub lists, its feeds left out, and for the projects one per tier ("Projects, research"), each with the place its Folder starts at and the box "Give it a folder", which ticks that box in Add at first: the hub's `new_entry_folders`.
@@ -553,0 +557,2 @@
+- App programs come first, then one group per terminal, its head "<terminal> | <n> processes" with Stop, then Other processes. Each group has its own table and sort, and folds; a fold is kept per tab.
+
=== docs/apps.md
@@ -458 +458 @@
-| `new-entry` | `{ kind, collection, fields, root? }`; `root` names the hub, which for an app is the primary hub alone | no |
+| `new-entry` | `{ kind, collection, fields, root?, folder? }`; a project is the entry of the collection `projects`, `fields.id` its id; `root` names the hub, which for an app is the primary hub alone; `folder` is `{ root?, path }`, a folder of its own at `path` inside the workspace folder `root` names (the hub's own folder when absent), which holds the entry's `project.yml`, and without it the entry is a row of the collection's file | no |
@@ -467 +467,3 @@
-| `new-idea` | `{ kind, fields, root? }`; `fields.id`, and `fields.tier` (the tier of `tiers` carrying `default: true` when absent, and refused when no tier carries it or two do), `fields.folder`, `fields.title`, `fields.short`, `fields.domain`, `fields.eli5`, and `fields.role_field` with `fields.self` (a field of `roles` and the person key written into it) optional; `root` names the hub, which for an app is the primary hub alone | yes, no undo |
+| `make-folder` | `{ kind, collection, id, folder? }`; gives the entry `id` of `collection`, a row of its file, a folder of its own: `folder` is `{ root?, path }`, and when it is absent the folder is the collection's place for new entries followed by the entry's key; the folder's `project.yml` takes the row's fields and the row leaves the file | yes |
+| `attach-folder` | `{ kind, collection, id, folder }`; gives the entry `id` of `collection`, a row of its file, the folder `folder` (`{ root?, path }`) that is there already: its `project.yml` takes the row's fields and the row leaves the file | yes |
+| `detach-folder` | `{ kind, collection, id }`; puts the entry `id` of `collection`, which has a folder of its own, back into the collection's file as a row; the folder and its files stay, and its `project.yml` goes to the Trash | yes |
@@ -469 +471,2 @@
-- An `id`, a `target.id` and each id of `order` is the record's id, `<hub>:<key>`, a feed entry's included: its key is the title of a lead or a Lit Watch paper and the file's name of a LinkedIn idea. An id with no hub part is refused with 400, and an id whose hub part no workspace folder carries with 404. For an app the hub of a write that makes a record is the primary hub alone, so with no primary hub such a write (`new-entry`, `lead-add`, `radar-add`, `linkedin-idea`, `new-idea`) is refused with 409.
+- An `id`, a `target.id` and each id of `order` is the record's id, `<hub>:<key>`, a feed entry's included: its key is the title of a lead or a Lit Watch paper and the file's name of a LinkedIn idea. An id with no hub part is refused with 400, and an id whose hub part no workspace folder carries with 404. In a workspace with no primary hub, a record of a workspace folder outside every hub belongs to no hub, and a write to it is refused with 409 naming the record and its folder. For an app the hub of a write that makes a record is the primary hub alone, so with no primary hub such a write (`new-entry`, `lead-add`, `radar-add`, `linkedin-idea`) is refused with 409.
+- `new-entry` with a `folder`, `make-folder` and `attach-folder` refuse a folder that is there already (`make-folder` and `new-entry` only), one inside the folder of a record, where a record is never read, a hub's folder, one under a dot folder or `node_modules`, one reached through a link, one in oculus's own folder `~/.oculus`, and one outside the workspace's folders; they also refuse an entry whose key holds `/` or `:`, which a row may hold and the `id:` of a `project.yml` never does. `detach-folder` refuses an entry whose `project.yml` holds a field the collection's file has no place for, naming the fields, and one whose key the collection's file already holds as a row.
@@ -471 +474 @@
-- Every write is in the change log with the app's id, and History undoes it, except the three marked.
+- Every write is in the change log with the app's id, and History undoes it, except the two marked.
=== docs/data-map.md
@@ -58 +58 @@
-- Make Folder a Project writes `.oculus/project.yml`.
+- Make Folder a Project writes `.oculus/project.yml` with the folder's name as its `id:`. It writes nothing when that name holds `/` or `:`, or when a project of the hub the folder belongs to holds that id already, and says which.
@@ -67 +66,0 @@
-scan:                     # the folders projects are found in
@@ -77 +76 @@
-new_project_dir:          # the folder a new project is made in, per tier
+new_entry_folders:        # where the folder of a new entry of each collection is made, and whether Add gives it one at first (by collection; for projects, by tier)
@@ -124 +122,0 @@
-manifest_fields:          # the fields the hub adds to the form of its own projects (by row)
@@ -178,0 +177 @@
+deposit.shown_statuses:   # the deposit statuses the Deposits view's Show ticks when a tab opens
@@ -204 +203 @@
-Oculus reads eighty-four keys from the primary hub's file alone: `portfolio_deck`, `career_file`, `bookmarks`, `schedules`, `apps_dir`, `app_settings`, `wallpaper.image`, `docs`, `counts`, `slurm.resource`, `clusters.key_type`, `clusters.key_file`, `connections.failures`, `sign_in`, `recover.node_download`, `lint.writing_skip`, `lint.writing_glyphs`, `literature.sources`, `literature.prefer`, `website.folder`, `website.cv`, `website.kinds`, `website.paper_fields`, `website.paper_list`, `website.code_link_name`, `website.author_places.lead`, `website.author_places.supervisor`, `website.author_places.collaborator`, `website.code_statuses.deposited`, `website.code_statuses.review_copy`, `website.doi_origin`, `website.file_header`, `website.site_programs`, `website.cv_sections`, `website.cv_lists`, `website.cv_entry_fields`, the forty keys of `website.cv_fields`, `website.cv_words.months`, `website.cv_words.open_end`, `website.cv_words.award_time`, `website.files.site`, `website.files.cv`, `website.files.papers`, `website.files.industry` and `links`. When another hub sets one of them, the primary's value stands and the key is a finding of that hub's file. Oculus reads the other 42 keys from each hub's own file, and a path among them resolves against the folder of that hub.
+Oculus reads ninety keys from the primary hub's file alone: `portfolio_deck`, `career_file`, `bookmarks`, `schedules`, `apps_dir`, `app_settings`, `wallpaper.image`, `docs`, `counts`, `slurm.resource`, `slurm.log_dirs`, `slurm.scratch_roots`, `clusters.key_type`, `clusters.key_file`, `connections.failures`, `sign_in`, `recover.node_download`, `recover.data_dir`, `recover.partitions`, `lint.writing_skip`, `lint.writing_glyphs`, `literature.sources`, `literature.prefer`, `deposit.shown_statuses`, `website.folder`, `website.cv`, `website.kinds`, `website.paper_fields`, `website.paper_list`, `website.code_link_name`, `website.author_places.lead`, `website.author_places.supervisor`, `website.author_places.collaborator`, `website.code_statuses.deposited`, `website.code_statuses.review_copy`, `website.doi_origin`, `website.schema_section`, `website.file_header`, `website.site_programs`, `website.cv_sections`, `website.cv_lists`, `website.cv_entry_fields`, the forty keys of `website.cv_fields`, `website.cv_words.months`, `website.cv_words.open_end`, `website.cv_words.award_time`, `website.files.site`, `website.files.cv`, `website.files.papers`, `website.files.industry` and `links`. When another hub sets one of them, the primary's value stands and the key is a finding of that hub's file. Oculus reads the other 63 keys from each hub's own file, and a path among them resolves against the folder of that hub.
@@ -330 +329 @@
-A duplicate or empty primary key is a finding. So is a file whose schema does one of these:
+A duplicate or empty primary key is a finding, and so is one that is neither a text nor a number; such a row is not read. A row's key may hold `/` and `:`, and such a row stays a row: Add with "Give it a folder", Make Folder for Entry and Attach Folder to Entry... refuse it, since the `id:` of a `project.yml` holds neither. A file whose schema does one of these is a finding too:
@@ -339 +338 @@
-A schema is a list of fields, each a map with `field` and `type`. Any other type is read as `text`.
+A schema is a list of fields, each a map with `field` and `type`. A type outside this table is a finding, and the field's value is read as `text`.
@@ -342,0 +342 @@
+| `readonly` | any value, shown and not edited |
@@ -344,0 +345 @@
+| `lines` | a list of strings, edited one per line |
@@ -345,0 +347 @@
+| `chips` | a list of strings, edited as `tags` |
@@ -349,0 +352,2 @@
+| `keymap` | a map of names to values, shown and not edited |
+| `rows` | a list of maps whose text fields `fields` names, each edited as a card |
@@ -364 +368 @@
-| `section` | the group of the editor the field is drawn in, on a top-level row: a name of `manifest_schema.sections` in the order of that list, any other name after them, and a row with no section under Other, last. A card leaves out the rows of the section `Website`, and the entry's page draws them as one group after its fields |
+| `section` | the group of the editor the field is drawn in, on a top-level row: a name of the `sections:` list of the projects schema oculus ships (`config/schemas/collections/projects/projects.yml`) in the order of that list, any other name after them, and a row with no section under Other, last. A card leaves out the rows of the section `Website`, and the entry's page draws them as one group after its fields |
@@ -371,0 +376,4 @@
+A file whose `collections:` entry names a `registry:` oculus ships a schema for, in `config/schemas/collections/`, is read with that schema, and the rows of its own `schema:` add fields after it, the projects file's among them. A row naming a field of oculus's schema is a finding and oculus's field stands, save a row of `field` and `options` alone naming a `select` field, which sets that field's choices. A row naming a field an earlier row of the file adds is a finding too, "{file} adds the field {field} a second time; the later row is left out and the earlier one stands".
+
+A schema may set `folder: { when: { <field>: <a word or a list of words> } }`. An entry whose fields hold, for each field it names, one of the words given is to have a folder of its own, and such an entry that is a row of the file is a finding naming Make Folder for Entry. A collection file of a hub may set `folder:` the same way. When oculus's schema of the collection sets `folder:`, a `folder:` of the hub's file is a finding and oculus's stands.
+
@@ -377 +385 @@
-- `events`: `link` is required when `role: present` and `status` is `upcoming` or `planned`.
+- `events`: an event with `role: present` and a `status` of `upcoming` or `planned` keeps its slides and notes in a folder of its own, by the `folder:` of oculus's events schema; one that is a row of the file is a finding.
@@ -390 +398,3 @@
-Oculus finds the manifests by walking the folders of `scan:`. The walk stops at a project and skips a dot folder, `node_modules` and a symbolic link. A project is named by its folder name, its `id`, or for a repository by the name of its workspace folder.
+Oculus finds the manifests by walking the hub's own folder and every folder of the workspace, to any depth. The walk stops at a record's folder, walks through a hub's folder, and skips a dot folder, `node_modules` and a symbolic link. A record is named by its `id:` key, never by its folder's name: a `project.yml` with no `id:` is a finding, "{file} has no id", and so is an `id:` that is neither a text nor a number, or holds `/` or `:`; neither is read. Within one collection an id names one record: the first record of the id is read, the rows of the collection file before the folders the walk finds, and a second record of that id in the same collection is the finding, "{first} and {second} both hold the id {id}; {second} is not read", and is not read. Two collections may each hold a record of one id.
+
+A `project.yml` that holds `collection:` is the folder of an entry of that collection, a key of the hub's `collections:` list; one naming no collection of the list is a finding. A `project.yml` with no `collection:` is a project. Any other entry is a row of its collection file, and Make Folder for Entry, Attach Folder to Entry... and Detach Folder move an entry between its row and a folder of its own.
@@ -392 +402 @@
-Any other record is an entry of a collection file. An entry whose work sits in a folder, such as an application's, names that folder in `link:`.
+A record belongs to the hub its `hub:` key names; else to the nearest hub whose folder holds its folder; else to the workspace's primary hub. With no primary hub it belongs to no hub, and a write to it is refused naming the record. A `hub:` naming no hub of the workspace is a finding.
@@ -394 +404 @@
-The keys of `project.yml` are the fields of `config/schemas/manifest-schema.yml` and the hub's `manifest_fields`. The editor marks any other key, and the key is a finding.
+The keys of a project's `project.yml` are the fields of the projects schema oculus ships, `config/schemas/collections/projects/projects.yml`, and the fields the `schema:` of the hub's projects file, `.oculus/data/projects/projects.yml`, adds. The keys of an entry's `project.yml` are the fields of its collection's schema. The editor marks any other key, and the key is a finding.
@@ -398 +408 @@
-| `id` | the folder's name, read-only |
+| `id` | the project's id, written once when the project is made, read-only |
~~~

**docs/templates.md**, hunk by hunk. A hunk that only removes `schema:` rows is named with the fields of the rows it removes; every other hunk is given whole.

- @@ -40 +40,3 @@
~~~diff
-The hub's own settings. A key of oculus's `config/catalogs/vocab.yml` set here is laid over oculus's value by its shape: a map word by word, `categories` row by row by `key`, and a list whose order is its meaning whole. `manifest_fields` adds fields to the form of this hub's projects. Any other key set here replaces oculus's value for this hub. A key not shown here is a finding.
+The hub's own settings. A key of oculus's `config/catalogs/vocab.yml` set here is laid over oculus's value by its shape: a map word by word, `categories` row by row by `key`, and a list whose order is its meaning whole. Any other key set here replaces oculus's value for this hub. A key not shown here is a finding. The fields the hub adds to the form of its projects are the `schema:` rows of its projects file (`.oculus/data/projects/projects.yml`).
+
+oculus finds the hub's records by walking every folder of the workspace: a folder holding `project.yml`, or `.oculus/project.yml`, is a record's folder, at any depth; the walk skips dot folders, `node_modules` and links, and never enters them. A record's folder is never walked further, so a record inside another record's folder is never read.
~~~
- @@ -43,4 +45,9 @@
~~~diff
-# Where projects are found: folders relative to the hub. A project is a folder holding project.yml
-# or .oculus/project.yml, at any depth below a dir. `optional: true` means a missing folder is fine.
-# oculus names none, so a hub with no rule has no projects.
-# scan: []
+# Where a new entry of each collection goes, keyed by the collection's key: `place`, the folder its
+# own folder is made in, a workspace folder by its name (`root`, none for the hub's own folder) and
+# a path inside it (`path`); and `folder_by_default`, whether the Add form's box "Give it a folder"
+# starts ticked. With the box ticked, Add makes `<place>/<key>/project.yml` holding the entry; with
+# it clear, Add writes a row of the collection's file. The projects have one setting per tier. A
+# place outside the workspace's folders, inside a record's folder or under a dot folder is a
+# finding, and the default is used: the hub's own folder, the box ticked for the projects and
+# clear for every other collection.
+# new_entry_folders: { projects: { research: { place: { path: "" }, folder_by_default: true }, personal: { place: { path: "" }, folder_by_default: true }, software: { place: { path: "" }, folder_by_default: true } } }
~~~
- @@ -48,12 +55,4 @@
~~~diff
-#   - { dir: projects/ideas }
-#   - { dir: side-projects, optional: true }
-#   - { dir: projects/active }
-#   - { dir: projects/manuscripts }
-#   - { dir: projects/software, optional: true }
-#   - { dir: projects/coauthor }
-#   - { dir: projects/archive }
-
-# The folder a new project is made in, per tier (research, personal, software).
-# Each folder is a scan folder or lies under one.
-# new_project_dir: {}
-#   example: { research: projects/ideas, personal: side-projects }
+#   projects:
+#     research: { place: { path: projects/ideas }, folder_by_default: true }
+#     personal: { place: { path: side-projects }, folder_by_default: true }
+#   funding: { place: { root: research-hub, path: funding }, folder_by_default: true }
~~~
- @@ -90 +89 @@
~~~diff
-#   - { key: statements, file: ".oculus/data/research/statements.yml", sort: [status, title], group: registries, order: 3, label: views.statements, glyph: views.statements_glyph, about: files.make_collection_line_statements }
+#   - { key: statements, file: ".oculus/data/research/statements.yml", registry: statements, sort: [status, title], group: registries, order: 3, label: views.statements, glyph: views.statements_glyph, about: files.make_collection_line_statements }
~~~
- @@ -95,4 +94,4 @@
~~~diff
-#   - { key: events, file: ".oculus/data/academic/events.yml", dissemination: true, dissemination_skip: { role: attend }, ticker: { category: event }, sort: [status, when], group: academic, order: 1, label: views.events, glyph: views.events_glyph, about: files.make_collection_line_events }
-#   - { key: education, file: ".oculus/data/academic/education.yml", band_teaching: true, dissemination: true, ticker: { category: teaching }, sort: [status, when], group: academic, order: 2, label: views.education, glyph: views.education_glyph, about: files.make_collection_line_education }
-#   - { key: applications, file: ".oculus/data/academic/applications.yml", band_positions: true, awaiting: true, open_badge: true, lead_applications: true, dissemination: true, ticker: { category: position }, sort: [status, deadline, when], group: academic, order: 3, label: views.applications, glyph: views.applications_glyph, about: files.make_collection_line_applications }
-#   - { key: tasks, file: ".oculus/data/academic/tasks.yml", tasks: true, ticker: { category: task, undated: true }, sort: [status, deadline], group: academic, order: 5, label: views.tasks, glyph: views.tasks_glyph, about: files.make_collection_line_tasks }
+#   - { key: events, file: ".oculus/data/academic/events.yml", registry: events, dissemination: true, dissemination_skip: { role: attend }, ticker: { category: event }, sort: [status, when], group: academic, order: 1, label: views.events, glyph: views.events_glyph, about: files.make_collection_line_events }
+#   - { key: education, file: ".oculus/data/academic/education.yml", registry: education, band_teaching: true, dissemination: true, ticker: { category: teaching }, sort: [status, when], group: academic, order: 2, label: views.education, glyph: views.education_glyph, about: files.make_collection_line_education }
+#   - { key: applications, file: ".oculus/data/academic/applications.yml", registry: applications, band_positions: true, awaiting: true, open_badge: true, lead_applications: true, dissemination: true, ticker: { category: position }, sort: [status, deadline, when], group: academic, order: 3, label: views.applications, glyph: views.applications_glyph, about: files.make_collection_line_applications }
+#   - { key: tasks, file: ".oculus/data/academic/tasks.yml", registry: tasks, tasks: true, ticker: { category: task, undated: true }, sort: [status, deadline], group: academic, order: 5, label: views.tasks, glyph: views.tasks_glyph, about: files.make_collection_line_tasks }
~~~
- @@ -101,0 +101 @@
~~~diff
+#   - { key: projects, file: ".oculus/data/projects/projects.yml", registry: projects, about: files.make_collection_line_projects }
~~~
- @@ -886,12 +885,0 @@
~~~diff
-
-# The fields this hub adds to the form of its own projects. A row is a field of the form with
-# `field:`, the key of project.yml it adds, beside its `label`, `type`, `section`, `help` and, where
-# its widget takes them, `foreign_key`, `options` and `required`. The field is drawn after oculus's
-# fields of its section, in this order, and is a known key of this hub's manifests only. A row with
-# no field, naming a field the form already has or an earlier row names, a section the form lacks,
-# a type the form does not draw or a `foreign_key` that names no collection of the hub, `projects`
-# or vocab list is a finding, and the row is left out.
-# manifest_fields: []
-#   example:
-#   manifest_fields:
-#     - { field: grant_id, label: Grant, type: text, section: Core, help: "The grant number." }
~~~
- @@ -1028 +1016 @@
~~~diff
-# wallpaper image, the scan folders and the other hub settings) is set there and not here.
+# wallpaper image, the places of new entries and the other hub settings) is set there and not here.
~~~
- @@ -1242 +1230 @@
~~~diff
-One project. `tier` and `stage` are required, and a project naming no `lead` is an Audit finding. Every other key is optional.
+One project, or one record of another collection. `id`, `tier` and `stage` are required, and a project naming no `lead` is an Audit finding. Every other key is optional. A record of another collection names it in `collection:`, by the key of the hub's collections list, and holds that collection's fields, its primary key's value in `id`; the fields below are a project's.
~~~
- @@ -1245,0 +1234,6 @@
~~~diff
+id: my-project          # the record's id, which every other record names it by: any text without
+                        # `/` or `:`; two records with one id are a finding, and the second is
+                        # not read
+# hub: my-hub           # the hub the record belongs to, by its name in the workspace file; with
+                        # none, the nearest hub whose folder holds this folder, else the primary
+# collection: funding   # the collection of a record that is no project, by its key
~~~
- @@ -1325,2 +1319,2 @@
~~~diff
-                        # and needs a row in the hub's manifest_fields, since the manifest schema
-                        # does not name it)
+                        # and needs a row in the schema: of the hub's projects file, since the
+                        # projects schema does not name it)
~~~
- @@ -1351 +1345 @@
~~~diff
-`id` is the folder's name and is never written. `subtasks` and `snooze` are written by the card.
+`id` is written once, when the record is made, and no edit changes it. `subtasks` and `snooze` are written by the card.
~~~
- @@ -1453 +1447 @@
~~~diff
-Every data file has the same shape: an optional `title:`, a `schema:` that lists its fields, and the entries. The one field of the schema flagged `primary_key: true` is the one an entry is found by: every entry holds a value there, no two entries hold the same one, and a reference to the entry from another file stores it. A schema that flags no field, or two, is a finding, and its entries are drawn but take no edit, Add or remove. The fields carrying `display:` ranks are what a card heading and a reference to the entry show: the filled field of the lowest rank, else the primary key. Each template ends with one entry, commented, holding every field; uncomment it and fill it in.
+Every data file has the same shape: an optional `title:`, a `schema:` that lists its fields, and the entries. The schema of a file whose `collections:` entry carries a registry word oculus ships a schema for is that shipped schema (config/schemas/collections/), with the rows of the file's own `schema:` added after it: the file's own rows hold only the fields the hub adds, and a row naming a shipped field is a finding, but for a row of `field` and `options` alone, which sets the choices of a shipped select field. The templates below hold only such added rows; the commented entry of each lists every field it takes. The one field of the schema flagged `primary_key: true` is the one an entry is found by: every entry holds a value there, no two entries hold the same one, and a reference to the entry from another file stores it. A schema that flags no field, or two, is a finding, and its entries are drawn but take no edit, Add or remove. The fields carrying `display:` ranks are what a card heading and a reference to the entry show: the filled field of the lowest rank, else the primary key. A record of a collection can also live in a folder of its own, its `project.yml` naming the collection in `collection:` (the project.yml template above). Each template ends with one entry, commented, holding every field; uncomment it and fill it in.
~~~
- @@ -1480,12 +1473,0 @@ 12 lines removed: the schema rows of name, id, short, category, jif, quartile, tier, wos, scopus, format, free, wants. These fields are in the schema oculus ships for the collection.
- @@ -1493,7 +1474,0 @@ 7 lines removed: the schema rows of link, timing, deadline, deadline_month, held_month, call, email. These fields are in the schema oculus ships for the collection.
- @@ -1530,3 +1504,0 @@ 3 lines removed: the schema rows of key, name, modality. These fields are in the schema oculus ships for the collection.
- @@ -1534,47 +1505,0 @@ 47 lines removed: the schema rows of description, size, path, access, source, notes, retrieval, kind, project, version, archive, throttle, record, collection, article, files, dandiset, assets, repo, patterns, druid, accession, dataset, series, ids, urls, url, sha256, md5, name, call, contact, from, script, into, unpack, strip, folder. These fields are in the schema oculus ships for the collection.
- @@ -1609,8 +1533,0 @@ 8 lines removed: the `schema:` key and the schema rows of key, title, kind, goal, color, funding, blurb. These fields are in the schema oculus ships for the collection.
- @@ -1631,6 +1547,0 @@ 6 lines removed: the `schema:` key and the schema rows of key, title, blurb, color, expects_datasets. These fields are in the schema oculus ships for the collection.
- @@ -1651,20 +1561,0 @@ 20 lines removed: the `schema:` key and the schema rows of key, name, family, affiliations, role, orcid, email, links, name, url, handle, work, tags, note, folder. These fields are in the schema oculus ships for the collection.
- @@ -1680,0 +1572 @@
~~~diff
+#    work: ""
~~~
- @@ -1683 +1574,0 @@
~~~diff
-#    folder: ""                   # a student's supervision folder
~~~
- @@ -1690,6 +1580,0 @@ 6 lines removed: the `schema:` key and the schema rows of key, name, kind, country, links. These fields are in the schema oculus ships for the collection.
- @@ -1708,7 +1592,0 @@ 7 lines removed: the `schema:` key and the schema rows of key, name, kind, host, access, links. These fields are in the schema oculus ships for the collection.
- @@ -1728,7 +1605,0 @@ 7 lines removed: the `schema:` key and the schema rows of key, title, status, tags, note, statement. These fields are in the schema oculus ships for the collection.
- @@ -1748,28 +1618,0 @@ 28 lines removed: the `schema:` key and the schema rows of key, title, sub, funder, award, status, when, deadline, meta, tags, note, statement, link, url, followup, lead, collaborators, supervisors, cv_section, cv_weight, cv_title, cv_url, cv_status, role, location, about, hide. These fields are in the schema oculus ships for the collection.
- @@ -1791 +1633,0 @@
~~~diff
-#    link: funding/2026-my-call   # a path in the hub
~~~
- @@ -1803,24 +1645,2 @@: the events template's `schema:` key and its 23 rows (key, title, sub, role, status, when, deadline, meta, tags, note, link, related, followup, lead, collaborators, supervisors, cv_section, cv_weight, cv_title, cv_url, location, about, hide) are removed, the fields being in the shipped events schema; the `link` row's `required: { when: { role: present, status: [upcoming, planned] } }` is the rule the shipped schema's `folder:` now states. The two lines added:
~~~diff
+# A talk you present that is upcoming or planned has a folder of its own for its slides and notes
+# (Make Folder for Entry gives it one); without one it is a finding.
~~~
- @@ -1839 +1658,0 @@
~~~diff
-#    link: network/my-talk        # required when role is present
~~~
- @@ -1851,33 +1669,0 @@ 33 lines removed: the `schema:` key and the schema rows of key, title, sub, status, when, deadline, meta, tags, note, link, related, followup, lead, collaborators, supervisors, cv_section, cv_weight, cv_title, cv_url, location, about, hide, students, person, topic, degree, when. These fields are in the schema oculus ships for the collection.
- @@ -1894 +1679,0 @@
~~~diff
-#    link: education/courses/ml   # a path in the hub
~~~
- @@ -1906,17 +1690,0 @@ 17 lines removed: the `schema:` key and the schema rows of key, title, sub, status, when, meta, tags, note, link, url, related, deadline, followup, lead, collaborators, supervisors. These fields are in the schema oculus ships for the collection.
- @@ -1933 +1700,0 @@
~~~diff
-#    link: applications/my-postdoc
~~~
- @@ -1947,12 +1713,0 @@ 12 lines removed: the `schema:` key and the schema rows of key, title, status, deadline, kind, note, tags, followup, lead, collaborators, supervisors. These fields are in the schema oculus ships for the collection.
- @@ -1979,14 +1733,0 @@ 14 lines removed: the `schema:` key and the schema rows of key, title, authors, venue, year, doi, url, abstract, keywords, projects, source, added, note. These fields are in the schema oculus ships for the collection.
- @@ -2008,0 +1750,17 @@
~~~diff
+### .oculus/data/projects/projects.yml
+
+The projects that have no folder of their own, one row each under `entries:`. A project with a folder keeps its fields in the folder's `project.yml` (the project.yml template above), which takes the same fields; Make Folder for Entry moves a row into a folder, and Detach Folder moves it back. The file's `schema:` holds the fields the hub adds to every project, wherever it lives.
+
+```yaml
+title: Projects
+schema: []                        # the fields the hub adds to a project, one row each
+entries:
+#  - id: my-idea                  # required; what every other record names it by
+#    tier: research               # required: research, personal or software
+#    stage: nascent               # required
+#    title: "My idea"
+#    status: { chips: [], line: "" }
+#    lead: [my-key]               # people keys
+#    next: ""
+```
+
~~~

The projects file block lists its rows under `entries:`, the list key the reader reads every collection file by. Make Folder a Hub writes this block (`src/lib/data/sources/documents/templates.ts`); `tests/routes/hubs/make.test.ts` "makes a hub with the projects file, its rows under entries:, the list every collection file is read from" posts a hub of the key `projects` and expects the written file's keys `['entries', 'schema', 'title']`, and `record-folders.test.ts` "with the box clear writes a row of the projects file, made from its template" reads the new row back under `entries`. Both pass.

## Visible changes

Each line: where it is, before, after. "Before" is the base 16f162022.

**Settings**
- Settings, the file rows: before, a row "Project form" (`schemas/manifest-schema.yml`, `title_manifest_schema`) with the description "The project.yml edit form as data: ...". After: no such row (`src/lib/state/system/config/groups.ts` FILES).
- Settings, the Schemas group: before, `cpp-schema.yml`, `deck-schema.yml` and `manifest-schema.yml`. After: `cpp-schema.yml`, `deck-schema.yml` and the fifteen files of `config/schemas/collections/`: `academic/applications.yml`, `academic/education.yml`, `academic/events.yml`, `academic/funding.yml`, `academic/tasks.yml`, `literature/literature.yml`, `pillars/domains.yml`, `pillars/pillars.yml`, `projects/projects.yml`, `registries/data.yml`, `registries/organisations.yml`, `registries/people.yml`, `registries/resources.yml`, `registries/statements.yml`, `registries/venues.yml`, each with the description of its name.
- Settings, the description of `projects.yml` (`desc_projects`): before, none. After: "The fields of every project, in its folder's project.yml or as a row of the hub's projects file: its sections, its fields, the widget each field is edited by, where a widget takes its choices from, and the rule the editor checks each field by. A hub adds its own fields in its projects file's `schema:`."
- Settings, the descriptions of the other fourteen files (`desc_applications`, `desc_education`, `desc_events`, `desc_funding`, `desc_tasks`, `desc_literature`, `desc_domains`, `desc_pillars`, `desc_data`, `desc_organisations`, `desc_people`, `desc_resources`, `desc_statements`, `desc_venues`): before, none. After: "The fields of every collection of <kind>, whatever its key, as oculus's code reads them. A hub adds its own fields in its file's `schema:`.", the kind being job applications, teaching and service, events, funding, tasks, literature, research domains, research pillars, datasets, organisations, people, resources, statements and venues.
- Settings, the description of a hub's `config.yml` (`desc_config`): before "...kept in its .oculus/config.yml: the scan folders, the files of its records, collections and feeds, the picture folders, ..., the values of its apps' settings, its words and colours and the fields it adds to the project form. ...". After "...kept in its .oculus/config.yml: the files of its records, collections and feeds, where the folder of a new entry of each collection is made, the picture folders, ..., the values of its apps' settings, and its words and colours. ..."; the rest is unchanged.
- Settings, the description of `sources.yml` (`desc_sources`): before "What the portfolio reads: the scan paths, the registry and collection files, the feeds, ...". After "What the portfolio reads: the registry and collection files, the projects file, where the folder of a new entry of each collection is made, what a project's folder holds, the feeds, ..."; the rest is unchanged.
- Settings, Sources sections: before, a section "Project scan" holding `scan`, `new_project_dir`, `project_docs`, `code_dir` and `deck_dir`, and a section "Project form" holding `manifest_fields`. After: a section "New entries" holding `new_entry_folders`, and a section "Inside a project's folder" holding `project_docs`, `code_dir` and `deck_dir`.
- Settings, the New entries rows: before, none. After: one row per collection and, for the projects, one per tier, labelled "{collection}, {tier}" (`settings_new_entry_tier`, as "Projects, research" or "work, research"), each with "The workspace folder of a new entry of {0}" (`settings_new_entry_root`), "The path of a new entry of {0} in its workspace folder" (`settings_new_entry_path`), the empty path shown as "its top" (`settings_new_entry_path_none`), and the box "Give it a folder".

**Add, New project and the moves**
- Every collection's Add: before, the schema's fields. After: the schema's fields, then the box "Give it a folder" (`entry_form.give_folder`) and "Folder" (`entry_form.folder`, its empty path "its top").
- Board, New project: before, its own form with "project id", "title", "short handle", "in one line", "domain", "folder", "hub", "(pick a hub)", "save", "cancel" (`new_idea_*`) and the tip "scaffold a new idea manifest". After: the Add box headed "Add a project" (`new_project_ask`), the tip "Add a project, as a row of the projects file or in a folder of its own".
- Palette, Add Task with two tasks collections in one hub: before, the first collection was taken. After: the question "Which collection takes the task {0}?" (`task_target_title`), and the note "The hub {0} holds two tasks collections, so pick the one to add the task to." (`task_add_which_collection`).
- Card and page menus: after, "Make Folder for Entry" with the question "Make Folder for {0}" and the verb "Create", and "Detach Folder" with "Detach the folder {0} from {1}? The entry goes back into {2}; the folder and its files stay, and its project.yml goes to the Trash." and the verb "Detach". Before: none.
- Files, a folder's menu: after, "Attach Folder to Entry...", its picker titled "Attach Folder to Entry: {0}", the placeholder "Pick the entry to give this folder", and "Every entry has a folder" when there is none. Before: none.
- Files toolbar: after, the toggle "Show What Points Here", and beside a record's folder its collection's rail name or "Project". Before: none.
- Files, Make Folder a Hub's list of files: after, the projects file with the line "The projects that have no folder of their own, and the fields the hub adds to every project." (`make_collection_line_projects`). Before: none.
- History: before, the kind "idea scaffolded". After: "entry given a folder", "folder attached to an entry", "folder detached from an entry".
- Apps panel: before, `new-idea` "Create an idea project, asking you first." / "create an idea project". After: `make-folder` "Move an entry of a collection into a new folder of its own, asking you first." / "move an entry into a new folder of its own", `attach-folder` "Move an entry of a collection into a folder that is there, asking you first." / "move an entry into a folder that is there", `detach-folder` "Move an entry out of its folder back into its collection file, asking you first." / "move an entry out of its folder back into its collection file".

**Refusals (server.yml)**
- Make Folder a Project, a folder name that is no usable id: before, the project was written and then dropped by the reader. After: "{0} cannot be the id of a project: an id holds no / and no :, so the folder is not made a project" (`make.id_unusable`), status 409, nothing written.
- Make Folder a Project, a name a project of the folder's hub holds: before, written. After: "the project {0} is in {1} already, so the folder is not made a project" (`make.id_taken`), status 409, nothing written.
- The project files route, a project that is a row: before "no project with the id hub:row-one". After "the project {0} has no folder" (`project_files.no_folder`).
- The id field of the project form (`id_read_only`): before "the id is the name of the folder, or for a repository the name of its workspace folder; rename that to change it". After "the id is the key every link to the project names; the form does not change it".
- New project's refusals `idea_exists`, `idea_folder_empty`, `idea_folder_in_project`, `idea_folder_outside`, `idea_id_taken`, `idea_no_folder`, `idea_role`, `idea_unparsed`: removed; a new project in a folder is refused by the record-folder sentences below.
- The record-folder refusals (`server.record_folders.*`), all new: "{0} already exists" (`exists`); "{0} lies inside the folder of {1}, so a record there is never read" (`in_record`, `{1}` the record's title from its schema's `display:`); "{0} is a hub's folder" (`hub_folder`); "{0} lies under a folder whose name starts with a dot, where oculus never looks" (`dot_folder`); "{0} lies under node_modules, where oculus never looks" (`packages`); "{0} passes a link, which oculus never follows" (`link`); "{0} lies in oculus's own folder {1}" (`own_folder`); "{0} lies outside the workspace's folders" (`outside`); "{0} is the folder of {1} already" (`owned`); "{0} holds the folder of {1}, which would then never be read" (`holds_record`); "{0} is no folder" (`not_folder`); "{0} could not be written: {1}" (`unwritable`, also the README that cannot be written for a reason other than a file of its name being there); "{0} does not read, so no row can be written into it" (`unreadable`); "{0} has no primary key, so its entries cannot be moved between a row and a folder" (`no_key`); "{0} holds {1}, which the {2} file has no place for" (`unfit`); "the {0} file holds a row with the key {1} already" (`key_taken`); "{0} holds a slash or a colon, which the id of an entry in a folder of its own never holds" (`id_unusable`, this round); "the {0} file is not there, and oculus has no template to make it from" (`no_template`).
- A write to a record that belongs to no hub (`server.workspace.record_no_hub`): before, none. After: "{0} in the folder {1} belongs to no hub, since it lies outside every hub and the workspace has no primary hub, so it is not written; name a hub as primary in the workspace file, or give its project.yml a hub: key".

**Findings (findings.yml)**
- Removed: `flag_twice` ("{0} is already set on the entry {1}; that entry is the one read"), `id_not_folder` ("id {0} is not the folder name {1}"), `scan_missing`, `scan_not_a_list`, `scan_no_dir`, `scan_key`, the four `new_project_dir_*`, the eight `manifest_field_*`, `duplicate_key` ("two entries share the key {0}") and the old `id_twice` ("the id {0} is held by {1}; this project.yml in {2} is not read").
- `reserved_key`: before "...a foreign_key target of its own, the project manifests or a vocab list; ...". After "...a foreign_key target of its own, the project manifests, the hubs or a vocab list; ...".
- New: `shipped_field` "{0} adds the field {1}, which oculus's schema for this collection already has; the row is left out and oculus's field stands"; `field_repeated` "{0} adds the field {1} a second time; the later row is left out and the earlier one stands"; `shipped_folder` "{0} sets folder:, which oculus's schema for this collection already sets; oculus's folder: stands"; `event_no_folder` "the entry {0} is one its collection's folder: asks a folder of, and it has none; Make Folder for Entry gives it one"; `no_id` "{0} has no id"; `id_unusable` "{0} has the id {1}, which is neither a text nor a number, or holds a slash or a colon; the record is not read" (a `project.yml`); `row_id_unusable` "{0} has the id {1}, which is neither a text nor a number; the row is not read" (a row, this round); `collection_unlisted` "{0} names the collection {1}, which this hub does not list"; `hub_unknown` "{0} names the hub {1}, which is no hub of the workspace; the record belongs to no hub"; `id_twice` "{0} and {1} both hold the id {2}; {1} is not read"; `new_entry_folders_not_a_map` "new_entry_folders is not a map of collections to settings; every collection keeps its default"; `new_entry_folders_value` "the setting {0} of new_entry_folders is not a place with a path and an optional folder_by_default; its default is used"; `new_entry_folders_tier` "new_entry_folders names the tier {0}, which is none of {1}; the setting is not used"; `new_entry_folders_collection` "new_entry_folders names {0}, which is no collection the hub lists; the setting is not used"; `new_entry_folders_outside` "the place of {0} in new_entry_folders lies outside the workspace's folders"; `new_entry_folders_dot` "the place of {0} in new_entry_folders lies under a dot folder or node_modules"; `new_entry_folders_record` "the place of {0} in new_entry_folders lies inside a record's folder".
- Audit: "link path missing: {0}" (`msg_entry_link`) removed.

**Cards and pages**
- An entry's `url` field: before, a value such as `calls/nwo.html` was drawn as a hub file with Show in Files. After: a `url` is drawn as a web link only; a `link` value that names a hub file keeps its hub-file link (`linkHrefOf`, `namesHubFile`).
- Entry page and card: before, Show in Files and Open Workbench for every path in `link`, `url` or `folder` (a file's tip "select {0} in the Files view", `collection.show_in_files_tip`, removed). After (`showActions`, `src/lib/views/shared/forms/entry/entry-actions.ts:293`): one of each, for the entry's own folder only.
- Person page: before, a block "Supervision folder ({0})". After: none.
- Processes: before, "App programs" and then every other process in one table. After: "App programs", then one group per terminal headed "{0} | {1}" ("build | 3 processes", with "{0} process" for one) with Stop, then "Other processes" (`config/text/views/system/machine/processes.yml`).

**A row whose key holds `/` or `:`** (this round). Before, at base, such a row of any collection other than the projects was read, and there was no Make Folder for Entry. After: it is read in every collection file, the projects file included, with no finding; Add with "Give it a folder", Make Folder for Entry and Attach Folder to Entry... refuse it with the `id_unusable` sentence of `record_folders` above and write nothing.

## Judgment calls

- **A row's key and a folder's id.** Item 1 makes one row checker for every collection, and lets a check of the projects rows go where no other collection had it. At base, a row of any other collection with a key holding `:` was read (the ruled case C13, `tests/data/hubs/hub-portfolio.test.ts:490`, unchanged by the step: venue `team:x` of the hub lab is the record `lab:team:x` with no finding). The one checker therefore takes the rule every collection had: `rowRead` reads a row's key by `rowIdOf` (`src/lib/data/model/model-collections.ts:203`), a text or a number with something in it; `recordIdOf` (`:213`) adds the folder file's rule, no `/` and no `:`, for a `project.yml`'s `id:` (brief item 1). A row with such a key cannot be given a folder, since the folder's `project.yml` would then hold an `id:` the reader refuses: `newEntryInFolder` and `rowIntoFolder` (`records.ts:562`, `:629`, the refusals at `:579` and `:642`) refuse it with `server.record_folders.id_unusable`, and `docs/data-map.md:329` and `docs/apps.md:472` say so. Tests: `collection-schema.test.ts` "reads the row team:x of $name, a key holding a colon, with no finding" (projects.yml and funding.yml), `record-folders.test.ts` "refuses a new entry in a folder whose key holds a colon, and writes nothing" and "refuses a row whose key holds a colon, a key a row may hold, and leaves the row". The other choice, refusing such a key in every collection, would change the ruled case C13 and drop rows the hubs hold today.
- **A hub list with no projects entry.** `claimed` and `hubRecordsOf` (`src/lib/data/sources/records/hub.ts:108` and `:178`) take the hub's projects file from the entry carrying `registry: projects` (`projectsEntry`), so a hub whose own list names a collection keyed `projects` with no registry reads it as any other collection; `state/forms/choices.test.ts` "offers the projects for a key naming projects, and nothing of a collection keyed projects (G132)" holds that, unchanged from base.
- **The layer table.** `tests/checks/tree/layer-rows.ts:329` lets the state layer import `data/snapshot/schema/field`, so `projectSchema` reads the project form by `fieldsOf`, the reader of every collection's schema, with its reason written above the table as every entry's is. The other choice was a second reader of schema rows in the state layer, which is the duplication item 1 removes.

## Data change (research hub and the repositories; not applied)

- Each `project.yml` with no `id:` gets `id: <its folder name>`.
- `scan:` and `new_project_dir` in `.oculus/config.yml` are replaced by `new_entry_folders`: projects research, personal and software at their present places; funding at `funding/` with `folder_by_default: true`.
- Each `link:` that names a folder moves: the folder gets a `project.yml` with `id:`, `collection:` and the entry's fields, and the row leaves the collection file.
- The five people lose `folder:`.
- Each collection file's `schema:` keeps only the fields its hub adds, plus the options-only rows.
- `.oculus/data/projects/projects.yml` is made, its rows under `entries:`, with the rows of `manifest_fields` as its `schema:`.
- `tools/manuscript` gets a `project.yml` with `tier: software`.
- The bioinformatics runs are split per open item 932 (2).
- ENW-XS gets `funding/2026-nwo-enw-xs/` (932 D3).
- Each upcoming or planned event with `role: present` gets a folder, or else it raises the finding `event_no_folder`.

## Before you report

All run from the worktree root on the last tree.

The changed files are `git diff --name-only --diff-filter=AMR 16f162022 -- src tests config docs README.md` with the untracked files of `src tests config docs`, `config/local.yml` left out: 293 files, of which 279 have a prettier parser (`docs/diagrams/` left out, its `.dot` and `.svg` having none) and 222 are `.ts`, `.js`, `.mjs`, `.cjs` or `.svelte`.

- `xargs npx prettier --check` over the 279: "Checking formatting...", "All matched files use Prettier code style!"
- `xargs npx eslint` over the 222: no output, "eslint exit 0".
- `npm run check`: "COMPLETED 4821 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS".
- The ASCII gate of `agents/spec.md` over `src`, `tests` and `config`, piped to `wc -l`: 0. The same test over `docs/HELP.md`, `docs/data-map.md`, `docs/templates.md` and `docs/apps.md`: 0.
- `sh utils/tree/size-check.sh`: no output, exit 0. The largest changed sources by `wc -l`: `src/lib/data/index.ts` 879, `src/lib/state/client/selectors.svelte.ts` 865, `src/lib/server/edit/records/records.ts` 833.
- `sh utils/unused-exports.sh`: exit 0, "Unused exports (222)", "Unused exported types (105)". `diff` against the same script's output in the base copy prints one changed line, `src/lib/server/edit/writes.ts`, whose list loses `createIdea` and `newIdea`; no name the step added is listed.
- `npm run diagrams`: exit 0; it rewrites the ten files `docs/diagrams/layer-{data,server,shell,state,views}.{dot,svg}`.
- The related tests: `grep -rlF` over `tests/` for each changed `src/lib` module, plus every changed or new test file, `tests/checks/` left out (run below): the 234 files listed below, run with `xargs env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=4 --testTimeout 20000`: "Test Files 234 passed (234)", "Tests 3646 passed (3646)", exit 0. The same grep run again on the final tree names five more files, run with the same command: `tests/data/helpers/files/nesting.test.ts`, `tests/routes/git/clone.test.ts`, `tests/routes/git/deposit.test.ts`, `tests/routes/replace/replace-undo.test.ts`, `tests/server/machine/hpc/clusters/cluster-row.test.ts`: "Test Files 5 passed (5)", "Tests 49 passed (49)".
- `env -u TMPDIR nice -n 10 npx vitest run tests/checks/ --testTimeout 0 --hookTimeout 0 --maxWorkers=4`: "Test Files 23 passed (23)", "Tests 345 passed | 9 skipped (354)", exit 0.

**The 234 related test files**, under `tests/`: data/helpers/files/languages-join.test.ts data/helpers/hub-names.test.ts data/hubs/connection-keys.test.ts data/hubs/deck-globs.test.ts data/hubs/decks.test.ts data/hubs/hub-folders.test.ts data/hubs/hub-portfolio.test.ts data/hubs/self.test.ts data/hubs/website-files.test.ts data/hubs/workspace-findings.test.ts data/hubs/workspace-projects.test.ts data/run-chain.test.ts data/shapes/catalog-files/vocab.test.ts data/snapshot/cluster-folder.test.ts data/snapshot/normalise.test.ts data/snapshot/references.test.ts data/snapshot/relation-shapes.test.ts data/snapshot/rename.test.ts data/snapshot/resources.test.ts data/snapshot/schema-rules.test.ts data/snapshot/tier-stage.test.ts data/sources/career.test.ts data/sources/collection-schema.test.ts data/sources/collections.test.ts data/sources/config/boards.test.ts data/sources/config/catalog/options-schema.test.ts data/sources/config/layers/hub-vocab.test.ts data/sources/config/settings/new-entry-folders.test.ts data/sources/config/settings/shown-statuses.test.ts data/sources/documents/docs.test.ts data/sources/documents/places.test.ts data/sources/feeds.test.ts data/sources/manifests/clones.test.ts data/sources/manifests/hub-files.test.ts data/sources/manifests/manifests.test.ts data/sources/manifests/project-fields.test.ts data/sources/present.test.ts data/sources/registries.test.ts data/website/cv-fields.test.ts data/website/paper-fields.test.ts routes/apps/app-document.test.ts routes/docs/audit.test.ts routes/docs/deck.test.ts routes/docs/docs.test.ts routes/docs/primary-key.test.ts routes/docs/wallpaper.test.ts routes/edit/apps/app-gate.test.ts routes/edit/apps/app-setting.test.ts routes/edit/audit-mute.test.ts routes/edit/config-key.test.ts routes/edit/config-value.test.ts routes/edit/deck-slides.test.ts routes/edit/rail.test.ts routes/edit/roots.test.ts routes/edit/undo/config-save.test.ts routes/edit/undo/folder-undo.test.ts routes/edit/undo/hub-settings.test.ts routes/edit/undo/undo.test.ts routes/edit/undo/user-key.test.ts routes/edit/write.test.ts routes/files/file-undo.test.ts routes/files/history.test.ts routes/files/project-files.test.ts routes/git/credentials.test.ts routes/git/zenodo.test.ts routes/hubs/hub-deck-writes.test.ts routes/hubs/hub-routing.test.ts routes/hubs/hub-secrets.test.ts routes/hubs/hub-undo.test.ts routes/hubs/hub-writes.test.ts routes/hubs/make.test.ts routes/hubs/record-folders.test.ts routes/hubs/settings-secrets.test.ts routes/machine/commands.test.ts routes/machine/hpc.test.ts routes/machine/recover.test.ts routes/replace/ops-replace.test.ts routes/sessions/compose.test.ts routes/sessions/latex-approvals.test.ts routes/sessions/latex.test.ts routes/sessions/terminal-actions.test.ts routes/sessions/terminal-chat.test.ts routes/sessions/terminal-edit.test.ts routes/sessions/terminal.test.ts routes/sessions/website.test.ts server/accounts/connect/account-rows.test.ts server/accounts/connect/git/routes.test.ts server/accounts/connect/oauth.test.ts server/accounts/mail/routes.test.ts server/core/changes.test.ts server/core/credentials.test.ts server/core/reader/reader.test.ts server/edit/app-store.test.ts server/edit/config-key.test.ts server/edit/config-value.test.ts server/edit/deck/deck-acts.test.ts server/edit/deck/deck-globs.test.ts server/edit/feeds.test.ts server/edit/lines.test.ts server/edit/literature.test.ts server/edit/writes-collection.test.ts server/edit/writes.test.ts server/files/workspace/folder-settings.test.ts server/files/workspace/workspaces.test.ts server/git/clone-exclude.test.ts server/git/deposit/compare/check-runs.test.ts server/git/deposit/compare/checks.test.ts server/git/deposit/compare/code-tree.test.ts server/git/deposit/deposit-commit.test.ts server/git/deposit/deposit-compare.test.ts server/git/deposit/deposit-index.test.ts server/git/deposit/deposit-remote.test.ts server/git/deposit/deposit-rows.test.ts server/git/deposit/deposit.test.ts server/git/deposit/reproduced.test.ts server/git/deposit/zenodo-copy.test.ts server/git/git-scan-depth.test.ts server/machine/apps/host-manager.test.ts server/machine/apps/tools/language-features.test.ts server/machine/apps/tools/languages.test.ts server/machine/apps/tools/tasks.test.ts server/machine/apps/tools/terminals/terminals-page.test.ts server/machine/debug/channel.test.ts server/machine/hpc/clusters/setup.test.ts server/machine/hpc/submit.test.ts server/machine/lsp/adapters/hub-keys.test.ts server/machine/lsp/adapters/markdown-created.test.ts server/machine/lsp/choices.test.ts server/machine/pty/agent-pane.test.ts server/machine/pty/channel-resize.test.ts server/machine/pty/channel.test.ts server/machine/pty/ended.test.ts server/machine/runs/commands/placeholders.test.ts server/machine/runs/commands/run.test.ts server/machine/runs/recover/access.test.ts server/machine/runs/recover/plan.test.ts server/machine/runs/recover/runs.test.ts server/machine/runs/recover/safety.test.ts server/machine/runs/recover/sources.test.ts server/machine/runs/schedules/approval.test.ts server/machine/runs/schedules/commands.test.ts server/machine/runs/schedules/file.test.ts server/machine/runs/schedules/record.test.ts server/machine/runs/schedules/run.test.ts server/machine/runs/schedules/waiting.test.ts server/machine/runs/schedules/watch.test.ts server/root/hooks-server.test.ts server/root/no-workspace.test.ts server/root/process/config-cache.test.ts server/root/watch/deck-folders.test.ts server/root/watch/glob-drop.test.ts server/root/watch/settings-watch.test.ts server/root/watch/website-watch.test.ts server/root/workspace-follow.test.ts server/sessions/hooks.test.ts server/sessions/transcript-routes.test.ts shell/commands/debug/debug-toolbar.test.ts shell/keys/clone-rows.test.ts shell/rail/schedule-dialog.test.ts state/boards/board/board-new-project.test.ts state/boards/board/board-rules.test.ts state/boards/board/exclude.test.ts state/boards/board/items.test.ts state/boards/collection-fields.test.ts state/client/created-ids.test.ts state/client/held-unsaved.test.ts state/client/socket.test.ts state/client/terminal/terminal-close.test.ts state/feeds/literature-merge.test.ts state/feeds/radar-words.test.ts state/forms/choices.test.ts state/forms/entry-save.test.ts state/forms/form-draft.test.ts state/forms/new-entry.test.ts state/forms/page-entry.test.ts state/forms/record-values.test.ts state/forms/referrers.test.ts state/sessions/list-order.test.ts state/sessions/served-roots.client.test.ts state/sessions/source/draft-entry.test.ts state/sessions/source/website-store.test.ts state/sessions/terminal/chain-marker.client.test.ts state/sessions/terminal/ending.client.test.ts state/sessions/terminal/grid-size.test.ts state/sessions/terminal/matchers.client.test.ts state/sessions/terminal/reading-tab.test.ts state/shared/hub-words.test.ts state/shared/hubs.test.ts state/sources/clone-after.test.ts state/sources/clone.test.ts state/sources/fs-root-left.client.test.ts state/sources/notes-folder.test.ts state/sources/registries/browser.test.ts state/sources/registries/venue-words.test.ts state/sources/repositories/changes/limited.test.ts state/sources/repositories/changes/owner-rows.test.ts state/sources/repositories/changes/untracked.test.ts state/sources/settings-readers.test.ts state/sources/workspaces-real.test.ts state/system/apps-tools/decorations.client.test.ts state/system/apps-tools/languages.client.test.ts state/system/apps-tools/scm.client.test.ts state/system/apps/app-keys.test.ts state/system/apps/contributions.test.ts state/system/apps/document.test.ts state/system/apps/flows.test.ts state/system/apps/methods.test.ts state/system/apps/page-commands.client.test.ts state/system/apps/shell.test.ts state/system/apps/store-cache.test.ts state/system/config/sparse-card.test.ts state/system/deposit-route.test.ts state/system/entry-forms.test.ts state/system/lsp/edits.test.ts state/system/schedule-lines.test.ts state/system/settings/cluster-rows.test.ts state/system/settings/hub-scope.test.ts state/system/settings/machine-section.test.ts state/system/settings/row-writer.test.ts state/system/settings/theme-groups.test.ts state/workbench/layout/folder-opener.test.ts state/workbench/navigation/notice-sources.test.ts state/workbench/navigation/registry-glyphs.test.ts state/workbench/options-pages.test.ts ui/html.dom.test.ts views/boards/focus/rows.test.ts views/shared/changes/discard-untracked.test.ts views/shared/changes/untracked-writes.test.ts views/shared/explorer/add-app.test.ts views/shared/explorer/opening-apps.test.ts views/shared/forms/entry-add.test.ts views/shared/forms/new-project-add.test.ts views/sources/repositories/diff/diff-read.test.ts views/system/workbench/scopes.client.test.ts
