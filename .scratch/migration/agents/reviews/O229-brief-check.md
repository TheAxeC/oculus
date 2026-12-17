Brief check of O229 (brief `.scratch/migration/agents/briefs/O229.md`, main at 133e7aa90). Nothing was changed. The only file I wrote is a read-only walk script at `/private/tmp/claude-502/s/422489677454/scratchpad/walk.py`, with its output in `walk.out` in the same folder.

The brief is not ready to dispatch. Five things block it:
- It points to an open item that does not exist (936).
- Its schema folder breaks the ten-item folder rule.
- It leaves the projects collection file out of the hubs' collection lists and data files.
- It leaves out the app write API (`new-idea` / `new-entry`) and `docs/apps.md`.
- Its test plan sends the builder into a stop partway through the build (a new `guarded.md` entry needs Axel's yes).

Each is detailed below.

## Names

Command: `grep -rlE 'new_project_dir|readManifests|readHubManifests|scannedFiles|ScanRule|\bscan:|id_not_folder|manifest_fields|PATH_FIELDS|HUB_ONLY_FIELDS|hubPathsOf|linkFolder|Project scan|menu_make_project|Make Folder a Project|Make Folder a Hub|manifest-schema' . --exclude=local.yml --exclude-dir={node_modules,.git,.agents,.scratch,build,.svelte-kit}`, filtered to paths outside the write list. It prints `README.md`, `docs/data-map.md` and `docs/HELP.md`. The ordo repository is out of scope.

**`README.md:92-93`** ("Make Folder a Hub...", "Make Folder a Project ... writes the folder's `.oculus/project.yml`"):
- Still true in words.
- The template it writes has no `id:` (`docs/templates.md:1240-1260`, no id line). After item 1, such a file is the finding "has no id" and its record is not read. The README stays true, but the behaviour behind it breaks. See Implied inputs (h).

**`docs/HELP.md`**, each line made false:
- `:66`: Open Workbench "on ... a collection card whose `link` is a folder ... and a person's folder block".
- `:129`: New project "in the folder `new_project_dir` gives".
- `:144`: "`manifest-schema.yml` and the hub's `manifest_fields`".
- `:382`: Add asks only "the primary key and the fields its schema marks required".

**`docs/data-map.md`**, each line made false:
- `:27`: the manifest row's reader is `scan`.
- `:67`: `scan:`.
- `:77`: `new_project_dir:`.
- `:124`: `manifest_fields:`.
- `:377`: "`events`: `link` is required when `role: present` ...". This rule disappears with `link`, and the brief names no replacement.
- `:390`: the walk of `scan:` and "named by its folder name".
- `:392`: "names that folder in `link:`".
- `:394`: `manifest-schema.yml` and `manifest_fields`.
- `:512`: the Audit reports a missing path for the `link` of four files. Its reader is `server/content/audit/projects.ts:594`.

Item 14 already sends these two pages to the report's "Doc text" section.

**Missing from the brief:**
- `docs/apps.md:451` (`manifest`), `:458` (`new-entry`) and the `new-idea` row (`fields.folder`, the tier rules). The option help at `config/options/sources.yml` ("an app's new-project write with no folder uses it") shows that `new_project_dir` reaches the app write API.
- `spec.md` says: "A step writes what an app builder meets into the Apps guide `docs/apps.md`." The brief neither lists `docs/apps.md` among its paths nor says what `new-idea` and `new-entry` become.

**Readers the brief's list leaves out:**
- `src/lib/views/shared/forms/entry/card/EntryLink.svelte` (`grep -rln hubPathsOf src`).
- `url` in `PATH_FIELDS` (`collection/index.ts:567`) still offers Show in Files for a `url` holding a hub path. The brief does not say whether `url` stays a path field.

**Text in `.scratch` the change makes false (the orchestrator's files):**
- `guarded.md` G13 names `scanRules` and `newProjectDirs`.
- G32 names "the scan".
- G83 names `config/schemas/manifest-schema.yml`.
- G124 names `new-project.ts`.
- G128 is wholly about `manifest_fields`.
- `spec.md:38` names "one scan folder".

## The step line

The step line at `plan.md:1935` (it appears twice, at 1935 and 1936), part by part:

| Part of the step line | Item(s) of the brief |
|---|---|
| 918: id in `project.yml` | 1 |
| 918: row or folder with `collection:` | 1 and 3 |
| `.oculus/data/projects/projects.yml` (924 (1)(a)) | 3 |
| One Add with a folder tick and place | 7 |
| Hub setting replacing `new_project_dir` | 6 |
| The three folder actions | 8 |
| Every collection may own folders | 3 |
| `link:` removed except venues (932 (10)) | 5 |
| People `folder` removed (932 D1) | 5 |
| 921 (c) | 4 |
| 920 decision 3 (a) | 2 |
| 919 (a) switch | 9 |
| 919 (a) `tools/manuscript` `project.yml` | 13 (done by the orchestrator at landing) |
| 933 rule | 10 |
| 933 Processes | 11 |

Requirements that are short or missing:
- **932 (3) defaults not carried.** The ruling says "oculus's defaults: projects checked, every other collection unchecked at the hub's top". Item 6 does not say what `config/defaults` ships for `new_entry_folders:`, or how a default can name "the hub's top" when a default cannot know the hub's workspace folder name.
- **932 (3) shape unclear.** "for projects it is keyed by tier" can be read as `projects: { research: { place, folder_by_default } }` or as `projects: { place: { research: ... }, folder_by_default }`. This is a config shape a hub writes. The Settings line ("one row ... per tier ... and the box") suggests a box per tier, but the brief does not fix it.
- **Item 6 cites a ruling that does not exist.** It moves `project_docs`, `code_dir` and `deck_dir` "to the section open item 936 names". There is no open item 936:
  - `grep -n 936 .scratch/migration/orchestrator-state.md .scratch/migration/plan.md` finds only Z936 and agent hashes.
  - The state file's Open items list is empty (lines 190-192).
  
  This is a visible move with no ruling.
- **Parts with no requirement in the step line:** item 11's "'App programs' stays first" is backed by the 934 lines. Item 15 is a standing rule. None of the brief's other items lacks a source.

## Premises

| Premise | Command | Result |
|---|---|---|
| `manifests.ts` 484 lines; `reachedBy` 343, `scanned` 368, `basename(dir)` 382, `workspaceFound` 432, `isHubFolder` 68 | `wc -l`; `grep -n` | holds |
| "`readManifests`, `readHubManifests` and `scannedFiles` are its exports" | `grep -n "^export"` | Incomplete. The file also exports `isHubFolder` (68), `ProjectFile` (73), `projectFileIn` (80), `holdsProject` (136) and `manifestDir` (479). |
| `id_not_folder` "id {0} is not the folder name {1}" at `findings.yml:87` | `grep -n` | holds |
| `scan: []` at `config/defaults/sources.yml:9-10`; settings row `config/options/sources.yml:14` | `grep -n` | `scan: []` is line 10 (9 is its comment). `scan:` is line 13, its `section:` line 14. Holds. |
| Five rows in "Project scan": 14, 26, 187, 199, 205 | the brief's `awk` | holds |
| 26 files name `new_project_dir` | `grep -rln new_project_dir src config tests docs --exclude=local.yml \| wc -l` | 26, holds |
| 16 collections at `sources.yml:29-45` | `grep -c "^  - { key"` | 16, holds |
| `PATH_FIELDS` at `collection/index.ts:567`, `HUB_ONLY_FIELDS` | `grep -n` | 567 and 575, holds |
| Files menu items at `row-menu.ts:358-360`; `files.yml:153-154` | `sed -n` | Holds (358-361). The menu also holds Make Folder a Git Repository and Add Repository Configuration... |
| `QuickPick.svelte` exists | `ls src/lib/ui/forms/choice/` | Holds. That folder holds exactly 10 items, so a new file there would break the folder rule. |
| GroupHead in 34 view files, TreeSection in 25 | the brief's two `grep -rln ... \| wc -l` | 34 and 25, holds |
| Processes 162 / 261 / 186 lines; terminal name a bold row; matched rows with no heading | `wc -l`; `ProcessTable.svelte` read | Holds. Stop sits today on the group's program row. |
| Demo hub: 13 project folders, `scan:` at `config.yml:8`, no `new_project_dir`, 0 link/folder | `find ... -name project.yml`; `grep` | Holds. Not stated: two of the 13 have no `id:`, `projects/software/bench-suite/project.yml` and `projects/software/tensorkit-tensor-decomposition-toolkit/project.yml`. |
| "127 files ..., 62 of them tests" | the brief's `grep -rlE` over `src config tests docs README.md` | Does not reproduce: it prints 133, of which 66 are under `tests/`. |
| No glossary; `standards` names only `spec.md` | state file line 11 | holds |
| `docs/adr` missing | `ls docs/adr` | "No such file or directory", holds |

## Cases and checks

Against `spec.md`:

1. **"... are entries of `agents/guarded.md` or are added there as the rules file says."**
   - `spec.md` says: "A step that needs a new entry stops and asks Axel for it, and writes no test until he has ruled." It also says the builder never edits `.scratch/`.
   - Mapping: the walk and the collection reader fall under G32, the three folder writes under G8, and Add under G134. The schema merge has no entry; G128 is the `manifest_fields` entry this step makes obsolete.
   - As written, the builder must stop partway through. The brief should name the entries and get Axel's yes on the schema-merge entry before dispatch.
2. **`spec.md`: "You never write ... a `project.yml`" unless the brief names the path.**
   - Item 12 asks for `id:` in every demo `project.yml` (two lack it).
   - The write list says only `tests/**` and does not name these files.
3. **`spec.md`: "At most ten tracked items in a folder under ... `config`".**
   - Decision 1 puts one file per collection in `config/schemas/collections/`: 16 collections plus `projects` is 17 files.
   - `utils/tree/folder-check.sh:40` refuses a count over 10.
4. **Verify item 1 runs `npx vitest run tests/checks/`.**
   - `tests/checks/config/integrity.test.ts:175` loops `config.scan`. It skips without `OCULUS_TEST_HUB` (`tests/fixtures/hubs/real-hub.ts:34-40`), so it does not turn red in the builder's run.
   - It must still be rewritten, and `spec.md:38` is made false. This is no blocker.
5. **Cases that check a place the step does not change:**
   - "A hub whose settings still hold `scan:` ... unknown key" passes through the existing hub-layer unknown-key rule. It becomes true only by removing the key from the hub key list. That is acceptable.
   - Item 10's listing of Live HPC is a read only. No other case asks for a check outside the step's change.

## The question

**The cases.** Could each pass without the goal being reached?

| Case | Could it pass without the goal? |
|---|---|
| Demo walk, 13 ids | Yes. The demo ids equal the folder names once two are added, and a projects-only walker kept apart from the collection reader passes it. |
| No id / id x in folder y | Yes, if only projects take this path. It needs the same row for a `collection: funding` folder. |
| Funding folder plus rows | Yes, with a funding-only special case. It needs a twin for projects: a `projects.yml` row and a project folder read by the same function. |
| Nested record | No. |
| Hub inside a workspace folder | No. |
| Workspace inside workspace | No. |
| Schema merge | Yes. It has no projects row, so the project form could still come from the old `manifest_schema` plus `manifest_fields` path. |
| `new_entry_folders` funding | Yes. Only the form's start state is checked; nothing is made. |
| Add with the box clear | No for the row. There is no case for Add with the box ticked (folder and `project.yml` made, no row), which item 7 requires. |
| Make Folder for Entry | No. |
| Detach | No. |
| Attach | Yes. Only the offer and the picker are checked, not the write (`project.yml` written, row removed). |
| Show What Points Here | No. |
| Venue link | No. |
| Person page | Yes, with `person.folder` still read in `state/boards/person.ts:115`. A grep of the removed names would settle it. |
| Processes | No. |
| GroupHead over a tree "(if any)" | Yes. It passes with nothing checked. |
| Removed keys | No. |
| (missing) | There is no case for a project that is only a row of `projects.yml` reaching the boards. |

**The step line's check.** The line names no check. Its gate is the before and after lines, which a look reads.

**The items of "What to build":**
- Items 3 and 7 could pass with a shared wrapper over two code paths: the manifest write `new-project` and the collection `new-entry`. "The same code" is judged only by reading, and no case forces it.
- Item 4 could pass with the file moved and its shape unchanged:
  - The manifest schema is a map of dotted fields with types `readonly|lines|chips|rows|keymap`, plus `sections:` and `groups:` (`config/schemas/manifest-schema.yml:6-20, 130-135`).
  - A collection `schema:` is a list with types `text|select|metalist|records|raw` (`docs/templates.md:1457-1472`).
  - "Read together for every collection" needs one shape, and the brief does not name it. This is a config vocabulary, a user-visible shape.
- Item 10 could pass with an empty list.
- Item 13 leaves the goal unreached on the real hub until the orchestrator's data change. That is intended.

The other items have no way to pass without their part of the goal.

## Implied inputs

Inputs the brief implies but never states, each with its expected result:

- **(a) Two records with one id in one collection.** A `projects.yml` row `x` and a folder `id: x`, or a funding row `x` and a funding folder `x`. Expected: one finding naming both files, one read. The brief should name which one wins. Today's `claimer` reads the first and files the finding on the second (`manifests.ts:221-238`). The real hub has no duplicate today: a basename/id check of the 120 records found by the walk plus the 7 repositories printed nothing.
- **(b) A `project.yml` whose `collection:` names no collection of the hub**, or names a feed (`leads`, `radar`). Expected: a finding and no record. Also `collection: projects` written explicitly: expected the same as no key.
- **(c) An `id:` that is empty, not a string (`id: 2024`), or holds `/` or `:`.** Ids form `<hub>:<key>`, per `docs/apps.md:469`. Expected: a finding and no record.
- **(d) A folder holding both `project.yml` and `.oculus/project.yml`.** Today the top file is read and the finding `both_files` raised. The brief says "as today", which covers it. It should add what happens when the two files' `collection:` keys differ.
- **(e) The projects collection file in the hubs:**
  - Research-hub names no `collections:` list (`.oculus/config.yml:3`) and holds `.oculus/data/`. Adding `projects` to the defaults therefore makes the finding "collection file does not exist" (`findings.yml:11`) until `.oculus/data/projects/projects.yml` exists. Item 13 does not list that file.
  - The demo hub names its own `collections:` list. `projects` will be absent from it unless added, and the brief does not say whether folder projects are read when a hub's list lacks `projects`.
  - `docs/templates.md` has no `projects.yml` data-file template for Make Folder a Hub.
- **(f) Shipped schemas known by collection key.**
  - Guarded entry G131 says features read a collection "by a flag or a registry, never by the collection's key: a hub keys its files as it likes".
  - A hub that keys its funding file `grants` gets no shipped schema.
  - A hub's own collection keyed `tasks` gets oculus's tasks schema.
  - This is a clash between decision 1 and G131, to raise.
- **(g) A hub `schema:` row repeating a shipped field.** Today every research-hub file does, until cut. A hub may also change the `options` of a shipped select, such as `status`. Expected: a rule for which wins, or a finding. Cutting a hub's file loses any options it customised.
- **(h) Make Folder a Project writes `.oculus/project.yml` from a template with no `id:`.** Expected: it writes the id (the folder's name, or asks). Otherwise the folder it makes is the finding "has no id" at once.
- **(i) Make Folder for Entry, Add with the box ticked, or Attach on a folder that cannot be read as a record:**
  - inside another record's folder (932 (1)(a) means it is never read);
  - a hub folder;
  - a folder under a dot folder, `node_modules` or a symbolic link;
  - `~/.oculus`.
  
  Expected: refused or not offered. Otherwise the entry leaves its row and is read nowhere. Only "a folder a record already owns" is handled.
- **(j) Make Folder for Entry on a path that exists.**
  - If it holds a `project.yml`: refused.
  - If it is empty or plain: refused, or treated as Attach.
  
  The refusal words are unnamed.
- **(k) Detach in three situations:**
  - When the `project.yml` holds keys the collection file's schema lacks (a project's `repository:` or `paths:` blocks) or comments. Expected: refused naming the keys, or written with findings.
  - When the collection file does not exist (no hub has `projects.yml` today). Expected: the file made from its template.
  - When the row key is taken in the file. Expected: refused.
- **(l) A write while the file watcher reloads.**
  - The three moves are two file writes.
  - A reload between them sees the entry twice (the duplicate-id finding) or not at all.
  - A failure after the first write loses or duplicates the entry.
  
  Expected: the `project.yml` created first and the row removed second, as one History record whose Undo takes back both (G9).
- **(m) A `new_entry_folders` place outside the workspace's folders, inside a record's folder, or under a dot folder.** Expected: a finding, as `new_project_dir_outside` is today (`scan.ts:145`).
- **(n) A record found under a non-hub workspace folder** (any of the seven repositories' subfolders). The brief does not say its hub or its `folder` form (hub-relative or absolute with `workspaceFolder`). Expected: as today's workspace record, until O230.
- **(o) Walk cost over every workspace folder.** My walk script (`walk.py` in the scratchpad) found:
  - research-hub: 120 records, 398 folders, 0.1 s;
  - `~/.claude`: 1058 folders, 0 records, 0.2 s;
  - `~/.oculus`: 197 folders, 0 records;
  - every record research-hub's walk finds lies under a current scan folder (filter printed nothing).
  
  No input to add. Also measured:
  - 26 of the 120 research-hub records and all 7 repository manifests, plus `theaxec.github.io`'s, lack `id:`. Item 13 covers them.
  - 57 `link:` values are folders and 1 is a file (ENW-XS, D3). `education/courses/bioinformatics` is linked twice (932 (2)). No linked folder is nested in another or in a project.
- **(p) The app API.** The `new-idea` and `new-entry` write kinds, and whether apps get the three folder writes, are a public API shape (see Names).

## Visible parts

Parts a reader sees that neither the before and after lines nor a ruling names in words:

1. **Where `project_docs`, `code_dir` and `deck_dir` go.** Item 6 sends them to the section of "open item 936", which does not exist.
2. **The Make Folder for Entry box:** its title, the field's label, the refusal words (path exists, folder not readable as a record). "Create" is named.
3. **The Attach picker:** its placeholder, its group headings (which collection names), its empty state, its refusal on an owned folder.
4. **Show What Points Here:**
   - The switch's glyph, tooltip and pressed state are unnamed.
   - The label text is ambiguous: the ruling's example is "Education", while the collection's name is "Education & Service" (`config/text/views/boards/collection.yml:63`; `education.yml` `title: Education & Service`).
5. **The "New entries" rows:**
   - the Folder control (a workspace-folder pick plus a path);
   - the row labels per tier;
   - whether feeds and the registries drawn by their own views (data, venues, pillars, domains, leads, radar) get rows.
6. **Problems:**
   - The full sentence of "has no id".
   - New findings with no words: `collection:` naming no collection, a bad `id:`, a bad place, a duplicate id across a row and a folder.
7. **Processes:**
   - the count's words on the strip;
   - whether the column header row is repeated per table or drawn once;
   - whether the terminal groups and "Other processes" fold, and where the fold is kept;
   - whether the program row stays first and bold, and whether the shells fold row ("3 shell processes") stays;
   - whether the sort applies across the tables.
8. **Person page.** The page draws a whole folder block (`Person.svelte:297-310`, FolderFiles with the folder's files and its controls), not just a line. The ruled line says only "the line 'Folder: {path}'" goes.
9. **The entry page and card:**
   - The folder documents block (`Entry.svelte:25, 373`), Open Workbench (`:282`) and Show in Files (`entry-actions.ts:284-290`) all read `link` today.
   - The brief does not say whether they now follow the record's own folder (no visible change) or disappear (a visible change with no line).
10. **The one Add form:**
    - whether the Board still pre-fills the tier and the user in the role field, as New project does today (G124);
    - the hub question when several hubs list the collection (G134);
    - where the box and the Folder field sit.
11. **Make Folder a Project:** whether it asks for or writes the id (see Implied inputs (h)).

## ADRs

`ls docs/adr` prints "No such file or directory". No ADR touches the step.

## Dictated text

`LC_ALL=C grep -n '[^ -~]'` over the brief prints nothing, so the brief is ASCII. Each line below is found by `grep -n` on the brief:

| Line | Text | Result |
|---|---|---|
| 31 | Board, New project before/after | holds |
| 32 | A collection view, Add | holds |
| 33 | Settings, Sources with "New entries" and "Give it a folder" | Holds. The brief substitutes ruling 934 (2)(a) for "as (2)". |
| 34 | Files view, a folder's menu | holds |
| 35 | Attach Folder to Entry... | holds |
| 36 | Files view toolbar, "Show What Points Here", "Education", "Project" | Holds the ASCII and prose rules. It substitutes 934 (3)(c). The example "Education" is not the collection's name (see Visible parts 4). |
| 37 | A record's card menu and page | holds |
| 38 | Make Folder for Entry | Holds the rules. It shortens the ruled 934 (4)(a) text: "of the new setting" and "holding the entry" are dropped, while the brief claims the lines are word for word. |
| 39 | Detach question | Matches ruling 934 (5). |
| 40 | A person's page | holds |
| 41 | Problems, "has no id" | holds |
| 42 | Processes view, "Other processes" | Holds. It substitutes 934 (1)(a). |
| 43 | Section heads line | Holds. It is reworded from the ruled line. |

`diff` of `plan.md:1957-1967` against brief lines 31-43 shows only the substitutions above.

## Declined to judge

- Whether `url` should stay a hub-path field. No ruling names it, and the choice is Axel's.
- Whether the shipped schema should follow the manifest shape or the collection `schema:` shape. This is a design choice for Axel, not a fact about the brief.
- Which views break ruling 933's head rule. The ruling hands that to the builder, and judging all 59 view files is the builder's work.
- Whether O229 may change `GroupHead.svelte`'s or `TreeSection.svelte`'s interface while O233's in-flight views use `GroupHead`. Nothing on the tree shows either way. The brief does not forbid it, and a props change would collide at O233's landing.

Usage: a33c6d1a6ad1c6444, claude-opus-5-5, 240451 tokens, 66 tool uses, 7 min 55 s.

## Closed

Closed in `agents/briefs/O229.md` by the session, with ruling 936 booked in `plan.md`'s Rulings:

- Names, `README.md:92-93` and Implied inputs (h): item 1 has Make Folder a Project write `id:`; `README.md` lines 92-93 added to the paths.
- Names, `docs/HELP.md` and `docs/data-map.md`: item 15 sends every such line to the report's "Doc text" section; the events rule of `data-map.md:377` is ruled by 936 (9) and stated in item 5.
- Names, `docs/apps.md` and `new-idea`: ruling 936 (10); item 12 added, `docs/apps.md` added to the paths.
- Names, `EntryLink.svelte` and `url` in `PATH_FIELDS`: ruling 936 (6); item 5.
- Names, G13, G32, G83, G124, G128: ruling 936 (11); the session rewrites them at landing, named under "What is on the tree". `spec.md:38`'s "one scan folder" describes the skip of `integrity.test.ts`, which this step changes; the session rewrites that sentence at landing to the new skip condition.
- The step line, 932 (3) defaults and shape: ruling 936 (2); item 6.
- The step line, item 6 citing open item 936: ruling 936 (1); item 6.
- Premises, the exports of `manifests.ts`, `QuickPick.svelte`'s folder at ten, the two demo manifests without `id:`, 133 and 66: corrected under "What is on the tree".
- Cases and checks 1, the guarded entries: ruling 936 (11); G162 added to `agents/guarded.md`; the Cases name G32, G8, G134 and G162.
- Cases and checks 2, the demo `project.yml` files: named in item 13 and the paths.
- Cases and checks 3, ten items in a folder: item 4 splits `config/schemas/collections/` into subfolders; Decisions 5.
- Cases and checks 4 and 5: no change needed; `tests/**` is in the paths.
- The question, the cases: cases added for a funding folder without an id, a `projects.yml` row on the boards, the projects schema merge, Add with the box ticked, Attach's write, the person page's `person.ts`, and every GroupHead or TreeSection view listed.
- The question, items 3 and 7: item 7 requires one function for the Board's New project and a collection's Add.
- The question, item 4: ruling 936 (3); item 4.
- Implied inputs (a) to (d): item 1, with the words of the duplicate-id and unknown-collection findings.
- Implied inputs (e): item 3 adds `projects` to the test hubs' lists and its template; item 14 makes the research hub's `projects.yml`.
- Implied inputs (f): ruling 936 (4); item 4.
- Implied inputs (g): ruling 936 (13) and item 4: a hub row naming a shipped field is a finding.
- Implied inputs (i) to (m): items 6 and 8 with the refusals, the order of writes and the findings for a bad place.
- Implied inputs (n): item 1, a record under a workspace folder that is not a hub is read as today.
- Implied inputs (p): ruling 936 (10); item 12.
- Visible parts 1 to 11: ruling 936 (1), (2), (7), (8) and (12); items 5 to 9 and 11 carry the words.
- Dictated text, line 38: the Make Folder for Entry line restored to ruling 934 (4) (a)'s words.
- Dictated text, line 36: the label example now reads as the rail name, ruling 936 (12).
- Declined to judge, `GroupHead` and O233: item 10 says this step changes no prop of `GroupHead.svelte` or `TreeSection.svelte`.

