# Step O229 refuter report (on .agents/worktrees/migration-O229, base 16f162022)

A page this report cites (the rules file, a standard, a skill's text) is named with its section, never with a line number, since a page's lines move and a section's name does not. A finding in code keeps its `file:line`.

The report is written in the rules file's character set. A character outside it in a quoted line is written by its name in angle brackets, such as `<tab>` or `<em dash>`.

## Verification (rerun by the reviewer)

```
# Brief verify 1, from the worktree root, over the 288 changed or new paths (.scratch/ and the generated .dot/.svg left out of prettier, which has no parser for them)
npx prettier --check <files>
  Checking formatting...
  All matched files use Prettier code style!
npx eslint <the 212 changed .ts/.svelte/.js files>
  (no output) eslint exit 0
LC_ALL=C perl -ne '<the spec.md ASCII gate>' $(find src tests bin config -type f ! -name local.yml) | wc -l
  bfs: error: bin: No such file or directory.
         0
  (the same gate over README.md docs/HELP.md docs/apps.md docs/data-map.md docs/templates.md and the report: no output)
npm run check
  1797600264469 COMPLETED 4822 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
sh utils/unused-exports.sh   (no O229 base list exists under .agents/worktrees; compared with .agents/worktrees/O231-base/unused-exports.txt)
  Unused exports (222)
  diff: line 73 differs only in src/lib/server/edit/writes.ts (createIdea, newIdea gone; folderMoveWrite added); lines 151, 155, 172 differ in files this step does not change
npx vitest run tests/checks/ --maxWorkers=4 --reporter dot
  Test Files  7 failed | 16 passed (23)
       Tests  15 failed | 330 passed | 9 skipped (354)
  every failure is "Error: Test timed out in 5000ms." (diagrams, palette, cycles, order, catalog-file-keys, history, boundaries)
npx vitest run tests/checks/ --testTimeout 0 --hookTimeout 0 --maxWorkers=4 --reporter dot   (the timeouts of package.json test:checks)
  Test Files  23 passed (23)
       Tests  345 passed | 9 skipped (354)
related tests: grep -rlF "<module path>." tests for each of the 130 changed or new src/lib modules, plus every changed tests/**/*.test.ts, tests/checks left out: 223 files
npx vitest run <223 files> --maxWorkers=4 --testTimeout 20000 --reporter dot
  Test Files  223 passed (223)
       Tests  3522 passed (3522)
sh utils/tree/size-check.sh
  size exit 0

# Commands the report quotes as evidence
env -u TMPDIR nice -n 10 npx vitest run tests/data/sources/manifests tests/data/hubs/workspace-projects.test.ts tests/data/sources/collection-schema.test.ts tests/routes/hubs/hub-routing.test.ts tests/state/forms/new-entry.test.ts tests/state/shared/hubs.test.ts tests/routes/hubs/record-folders.test.ts tests/checks/config/integrity.test.ts
  Test Files  11 passed (11)
       Tests  175 passed | 7 skipped (182)        (report: same)
npx vitest run tests/routes/hubs/make.test.ts
  Tests  35 passed (35)                            (report: same)
npx vitest run tests/views/shared/forms/entry-add.test.ts tests/server/edit/writes.test.ts
  Tests  61 passed (61)                            (report: same)
npx vitest run tests/data/sources/config/settings/new-entry-folders.test.ts
  Tests  13 passed (13)
grep -n "section: New entries\|section: Inside a project's folder" config/options/sources.yml
  14, 180, 192, 198                                (report: same)
git show 16f162022:config/catalogs/vocab.yml | sed -n 160,175p
  170: declined:  { color: "#ea580c", lead_closed: true, lead_declined: true }   (report: same)
grep -rn "field: link\b" config/schemas/collections/
  config/schemas/collections/registries/venues.yml:20 only   (report: same)
grep -rn -i "manifest_fields\|new_project_dir\|manifest-schema\|manifest_schema" docs README.md src config tests --exclude=local.yml
  tests/data/sources/config/settings/new-entry-folders.test.ts:4 and :160 (the ruled "settings still hold scan:" case); report says "prints nothing"
sed -n 191,195p .scratch/migration/orchestrator-state.md
  the Open items heading, its rule paragraph, "## Closed items": no entry (report: same)
grep id_read_only / new_idea_tip in config/text
  server.yml:565 and projects.yml:55 as the report quotes
```

## Verdicts

Items of the brief's "What to build", in its numbering:

- 1: holds. `records/manifests.ts:364-433` (`recordOf`) gives `no_id`, `id_unusable`, `collection_unlisted`; `idClaims` gives `id_twice`; `id_not_folder` is gone (grep). `make.ts:284-296` writes `id:`; `make.test.ts` 35 passed. The ids Make Folder a Project writes are not checked: Behaviour 2.
- 2: holds. `scan.ts` deleted, `walked`/`walk` at `records/manifests.ts:134-153, 449-464`; manifests.test.ts rows pass.
- 3: violated. Projects keep a reader of their own beside the collection reader: Spec 1.
- 4: holds for the collections (G168 merge `vocab-keys.ts` `mergedSchemaRows`, `collection-schema.test.ts` passes; schemas found by registry word; subfolders `academic`, `literature`, `pillars`, `projects`, `registries` are the rail groups of `layout.yml`). The projects' added rows go through their own checker: Spec 1.
- 5: violated. `url` is still read as a hub path by EntryLink: Spec 2. The presented-event rule is written in code: Spec 3 (open item 956).
- 6: holds by reading (`folders.ts`, `entry-folder-rows.ts`, `NewEntryRows.svelte`, findings at `findings.yml:104-110`, `new-entry-folders.test.ts` 13 passed). Whether the Folder control is "the bookmark picker's": Declined to judge.
- 7: violated. The Board's New project and a collection's Add run two functions: Spec 4.
- 8: holds. `records/records.ts` and `record-undo.ts`; `record-folders.test.ts` passes (make, attach, detach, refusals `exists`, the link refusal, `unfit`, `key_taken`, template made).
- 9: holds by reading (`owned.ts`, `Files.svelte:281-296`, `Controls.svelte`, `files-view.ts` `points`); look at landing.
- 10: holds by reading. The report lists 33 GroupHead and 23 TreeSection importers; `grep -rln "import GroupHead\|<GroupHead"` and the same for TreeSection give 33 and 23, the same files. Whether each is drawn right is for the look.
- 11: holds by reading (`Processes.svelte` groups, `processes.ts` `sorts`, `groupKey`, `groupSize`, catalog `processes.group: '{0} | {1}'`, `other_title`); look at landing.
- 12: holds. `writes.ts:683-700` `folderMoveWrite`, `gate.ts:39,96`, `docs/apps.md` rows.
- 13: holds. Demo manifests carry `id:`, no `scan:` in tests (grep), integrity test passes.
- 14: holds. Listed in the report's "Data change", nothing written to hub data.
- 15: violated. HELP.md and data-map.md written against the brief: Spec 5; a data-map sentence made false: Standards 1.
- 16: violated. Edited comments left with short lines inside a sentence, and a history word: Standards 2, Standards 3.

Cases of the brief's "Cases":

- The demo hub with `scan:` removed: partial, the built run passes (integrity, workspace-projects), and the report says "Base: there was no case run for it": Spec 6.
- A `project.yml` with no `id:` / `id: x` in folder `y` / `collection: funding`: met, manifests.test.ts rows, base failure quoted.
- `funding/2026-x/` with rows `a`, `b`: met, manifests.test.ts row, base failure quoted.
- A record's folder inside another: met, row passes, base "failed with the other walk rows".
- A hub folder inside a workspace folder: met, as above.
- A workspace folder inside another: met, as above.
- A collection file's `schema:` adding `grant`, the project form, a hub's own collection: met, collection-schema.test.ts, base `TypeError: shippedSchema is not a function`.
- `new_entry_folders` funding place, Add on Funding ticked with Folder `research-hub` / `funding/<key>`: partial, new-entry-folders.test.ts row and the entry-add.test.ts row pass; no first run and no case run quoted: Spec 6.
- Add with the box clear: partial, record-folders.test.ts row passes; no first run quoted: Spec 6.
- Make Folder for Entry on a row, fields byte-equal: partial, record-folders.test.ts row passes; no first run quoted: Spec 6.
- Detach Folder: partial, as above: Spec 6.
- Attach on an owned folder not offered / on a free folder the grouped picker: not verifiable, no test and no case run (the pure `attachables` and `heldAttach` could be run by a case-run program); look at landing.
- Show What Points Here: not verifiable, no run of `ownedFolders` quoted; look at landing.
- A venue with `link: https://...`: met by reading (`venues.yml:20`, `VenueCard.svelte:118`).
- Processes with two terminals and a matched process: not verifiable, look at landing.
- Every view drawing GroupHead or TreeSection listed: met, counts above.
- Add with the box ticked: partial, record-folders.test.ts row passes; no first run: Spec 6.
- Attach on a free folder, an entry picked: partial, record-folders.test.ts row passes; no first run: Spec 6.
- A project only a row of `projects.yml`: partial, manifests.test.ts row "a row of the projects file as a project with no folder, on the board of its tier" passes; not in the report's case section: Spec 6.
- A row `x` in `projects.yml` and a folder with `id: x`: partial, the same: Spec 6.
- `collection: nosuch`: met, manifests.test.ts row named in the report.
- A hub file keyed `grants` with `registry: funding`: met, collection-schema.test.ts row.
- A hub row naming a shipped field: met, collection-schema.test.ts rows.
- An event with `role: present`, upcoming, no folder: met as a behaviour (row passes); the rule's place is Spec 3.
- Detach on a `project.yml` holding `repository:`: partial, record-folders.test.ts:405 passes; no first run: Spec 6.
- Make Folder for Entry on an existing path: partial, record-folders.test.ts:280 reason "hub/funding/ecf already exists"; no first run: Spec 6.
- A person's page: met by reading (`grep -n folder` over `person.ts` and `Person.svelte` prints nothing).
- Make Folder a Project writes `id:`: met, `make.test.ts` and record-folders.test.ts:301.
- A hub whose settings hold `scan:` or `new_project_dir`: partial, `new-entry-folders.test.ts:160` passes; no first run: Spec 6.
- H2 options-only row, and with `type: text`: met, collection-schema.test.ts, base output quoted.
- Two `tasks` collections in one hub / one: met, new-entry.test.ts and hubs.test.ts, base quoted.
- Which hub a record belongs to, the six cases: met, workspace-projects.test.ts and hub-routing.test.ts C16, base quoted.

## 1. Spec

- 1. `src/lib/data/sources/collections.ts:255`: "if (asked.registry === PROJECTS_TARGET) return;" with `src/lib/data/sources/records/manifests.ts:606` `readProjectRows` and `src/lib/data/sources/records/project-rows.ts:56` `projectRows`; what is wrong: the projects collection is skipped by `readCollections` and read by its own row reader (`readProjectRows`, its own id checks and claim) and its own schema checker (`projectRows`, with section, type, shape and foreign-key checks no other collection's rows get), while every other collection goes through `readCollection` plus `withFolderRecords`. Item 3 asks "the code is the same for every collection, projects included", and item 4 and ruling 936 (3) (a) one schema shape merged by one code. Failure scenario: a hub adds to `projects.yml` the row `{ field: grant, type: text, section: Misc }`; it is a finding and left out (no section `Misc`), while the same row in `funding.yml` is taken; a row of `projects.yml` with `id: 'a b:c'` and a funding row with the same key get different findings by different code; a change to the row rules has to be made twice. Verdict: item 3 violated, item 4 partial.
- 2. `src/lib/views/shared/forms/entry/card/EntryLink.svelte:36-40` (unchanged by the diff): "hubPathsOf({ link: value }).length > 0 && /^[^:]*\.html?$/i.test(value)" with `src/lib/state/boards/collection/index.ts:266` "const LINK_FIELDS = ['link', 'url'];"; what is wrong: a `url` value is still drawn as a hub path (opened in the document view, handed to a program, served through api/file by `hrefOf`). Item 5 and ruling 936 (6) (a): "`url` is a web address only ... `EntryLink.svelte` reads it so"; `git diff 16f162022 --stat -- .../EntryLink.svelte` prints nothing. Failure scenario: a funding entry with `url: calls/nwo.html` shows the folder glyph and opens the hub file `calls/nwo.html` in a document tab, the path behaviour the ruling removed. Verdict: item 5 violated.
- 3. `src/lib/data/sources/collections.ts:282` and `:301`: "const COMING = ['upcoming', 'planned'];" ... "if (role !== 'present' || !coming || entry.provenance.folder !== undefined) return;"; what is wrong: the presented-event rule's words (`present`, `upcoming`, `planned`) are written in code; the shipped `config/schemas/collections/academic/events.yml` states the rule only in its head comment. This is the item of ruling 956 (plan.md Rulings, Open item 956: the shipped events schema states the condition, such as `folder: { when: { role: present, status: [upcoming, planned] } }`, and the code reads it), booked for the repair round. Failure scenario: a hub sets the events status choices to `[confirmed, done]` through an options-only row (H2b); a talk with `role: present, status: confirmed` and no folder raises no finding, because the code compares with words the hub's list no longer holds. Verdict: item 5 violated.
- 4. `src/lib/views/shared/forms/entry/project-add.ts:75` `projectAsk` beside `src/lib/views/shared/forms/entry/entry-add.ts:254` `collectionAsk`; the hub-switch block is written twice, `project-add.ts:105-111` and `entry-add.ts:294-300` ("const carried = Object.fromEntries( questions .map(...)"); what is wrong: item 7 asks "the Board's New project and a collection's Add call the same code"; the Board calls `projectAsk`, a second form builder with its own field mapping (`schemaFieldOf`), its own submit and its own hub handling, sharing only helpers and the `newEntry` write. Failure scenario: a fix to how Add carries typed lines to another hub, or to which fields it asks, made in `collectionAsk` does not reach New project, and the two boxes drift. Verdict: item 7 violated.
- 5. `docs/HELP.md` (lines 129, 144, 207-208, 458, 516, 557) and `docs/data-map.md` (key block, 203, 363, 389-395, 399), and the report's first line: "The brief and the send-back disagree on one point ... I wrote them, as the send-back asks."; what is wrong: brief item 15 says these two pages are not written and the report gives their lines; spec.md "What every package obeys" allows a line there only for the step whose brief is to write them or a line Axel ruled into the brief, and spec.md "Read first" says a builder that finds a disagreement stops and reports it rather than picking a side. The send-back (`agents/briefs/O229-send-back.md` item 7) is the orchestrator's, and ruling 950 does not rule HELP or data-map lines. The builder also changed lines no item asks for (data-map's `deposit.shown_statuses` and the key counts, "which were wrong before this step"). Failure scenario: Axel's own pages change without his ruling, and the orchestrator, who brings such lines to him, receives them already written. Verdict: item 15 violated.
- 6. `.scratch/migration/agents/reviews/O229-report.md`, section "The cases' first run": "The demo hub with `scan:` removed / Base: there was no case run for it" and no entry at all for the cases of new_entry_folders on Funding, Add with the box clear, Add with the box ticked, Make Folder for Entry, Detach Folder, Attach (offered, not offered, picked), Show What Points Here, the venue link, Processes, the projects-row-only project, the row and folder of one id, Detach with `repository:`, Make Folder on an existing path, the person page, and settings holding `scan:`; what is wrong: the brief asks "the first run of every case above on the unchanged tree" and the report part "The cases' first run, every case by its name", and verify 2 "each case's run on the built tree, quoted, beside its first run". Failure scenario: the reviewer and the orchestrator cannot tell from the report whether these tests failed on the base, so a test that passes on both trees would not be seen. Verdict: the cases marked partial above.

## 2. Proof

- 1. Report, section "The cases' first run", and spec.md "What every package obeys" ("The report quotes, for each test the step adds or changes, its failing line on the unchanged tree"); what is wrong: no failing line on the unchanged tree is quoted for `tests/routes/hubs/record-folders.test.ts`, `tests/data/sources/config/settings/new-entry-folders.test.ts`, `tests/data/sources/manifests/hub-files.test.ts`, `tests/data/sources/manifests/project-fields.test.ts`, or the changed `entry-add.test.ts`, `writes.test.ts`, `make.test.ts` rows. Failure scenario: a guarded test that would pass with its behaviour absent is accepted without the run that shows it red. Verdict: Spec 6's cases partial.
- 2. Report, no section; spec.md "What every package obeys" ("The report lists every edit to an existing assertion, allow list or predicate with its before and after ... one row per changed line"); what is wrong: there is no such table; the report describes the edits in prose ("each expected field list gains the box and the Folder", "The expectation now holds the new `server.yml:565` words"). Failure scenario: a loosened expectation in one of the 40-odd changed test files is not visible to the orchestrator without reading every hunk.
- 3. Report, DONE row 13: "`grep -rn -i "manifest_fields\|new_project_dir\|manifest-schema\|manifest_schema" docs README.md src config tests` prints nothing"; the rerun prints `tests/data/sources/config/settings/new-entry-folders.test.ts:4` and `:160`. No decision rests on it (the hits are the ruled unknown-key case), but the quoted output is not what the command prints.

## 3. Standards

- 1. `docs/data-map.md:389`: "and so is an `id:` that is no text or holds `/` or `:`, and two records of one hub holding one id; none of them is read."; what is wrong: a sentence the diff makes false. `records/manifests.ts:321-361` (`idClaims`) reads the first record of a taken id and makes the second the finding, and the claim is per collection, not per hub (spec.md "What every package obeys", a sentence in a document that the change makes false is a defect). Failure scenario: a reader with a row `x` in `projects.yml` and a folder `id: x` expects neither to be read and looks for a missing project that is on the board.
- 2. Edited comments left with a short line inside a sentence (spec.md "What every package obeys", "A comment edited by the step is rewrapped as a whole paragraph at 100 columns"): `src/lib/views/sources/files/Files.svelte:25` "// control is drawn in every"; `src/lib/data/shapes/hub-keys.ts:32` " * leaves out, the folders a finished job's"; `src/lib/views/shared/explorer/tree/menu/row-menu.ts:333` " * a repository with project commands"; `src/lib/server/files/project/make.ts:22` "// its `id:` (`projectManifest`), and `repository` the chosen"; `src/lib/views/sources/files/header/Controls.svelte:8` "// listing toggles are the workspace header's". The report's row 16 says the comments are done and "comment-width check green". Failure scenario: the head comments read as broken paragraphs; the width check does not catch a short line, so they stay.
- 3. `src/lib/state/shared/page/hubs.ts:78`: "a hub holding one offers it alone, named by its hub as before."; what is wrong: "as before" is a history comparison (spec.md "No history in code or comments", the word list), and the report quotes no grep of the added comment lines for those words, which that rule asks for. Failure scenario: a reader asks before what.
- 4. Report, DONE rows "Last round, non-slow / slow / checks": "`npx vitest run --tagsFilter '!slow' --exclude 'tests/checks/**' --maxWorkers=4`", "the same with `--tagsFilter slow --testTimeout 20000` (package.json `test:slow`)", "(package.json `test:checks`)"; what is wrong: spec.md "Token discipline" says a whole-suite command (`npm test`, `npm run test:checks`, `npx vitest run` with no file named) is a finding and no one runs `npm run test:slow`; the brief's verify 1 names `tests/checks/` and the related files only. Failure scenario: three full-suite runs on a machine where several suites run at once, the cost the rule exists to avoid.
- 5. `src/lib/server/edit/writes.ts:264`: "    folderMoveWrite," in the re-export list; what is wrong: a new export with no importer (`grep -rn folderMoveWrite src tests` finds only its own file and `gate.ts`, which imports it from `bodies.ts`); spec.md "The principles every package is judged on" asks such an export removed or made local, and the brief asks the unused-exports list with no new line. Failure scenario: the unused-exports line of `writes.ts` now names a name the step added.
- 6. `src/lib/server/edit/records/records.ts:177`: "for (const key of ['title', 'name', 'id']) {"; what is wrong: the fields a record's title is taken from are written in code, where each collection's schema names them by `display:` (spec.md "What every package obeys", a value the configuration holds is read from it; the standard of hardcoding). Failure scenario: Make Folder for Entry inside a funding record whose title field is `display: 1` on `title` works, but for a hub's own collection whose display field is `label`, the refusal "{path} lies inside the folder of {title}" names the file path in place of the record.
- 7. `src/lib/server/edit/records/records.ts:446`: "if (into.bookmarks !== undefined && collection === 'bookmarks') {"; what is wrong: the literal beside the existing constants `OWN_BOOKMARKS` (`writes/hubs.ts:103`) and `BOOKMARKS` (`fs/collections.ts`); a rule written a second time (spec.md "The principles every package is judged on", DRY). Failure scenario: the bookmarks key is renamed in one constant and new bookmarks stop reaching the reader's own file.

## 4. Behaviour

- 1. `config/text/views/system/workbench.yml` (`title_manifest_schema: Project form` removed, `desc_projects` and 14 `desc_<kind>` added, `desc_config` and `desc_sources` rewritten), `config/text/server.yml:585-598` (`record_folders.owned`, `holds_record`, `not_folder`, `unwritable`, `unreadable`, `no_key`, `no_template`, `key_taken`), `config/text/findings.yml:15, 23, 96, 98, 104-110` (`shipped_field`, `event_no_folder`, `id_unusable`, `hub_unknown`, the `new_entry_folders_*` findings), `config/text/app.yml` (`task_target_title: 'Which collection takes the task {0}?'`, `task_add_which_collection`), `workbench.yml` (`settings_new_entry_root`, `settings_new_entry_path`, `settings_new_entry_path_none: its top`); what is wrong: reader-visible words and parts with no ruling and no before and after line in the report's "Visible changes" section: Settings' Schemas group loses "Project form" and lists fifteen shipped schema files; the descriptions of the hub settings and sources files change; eight refusal sentences and eleven finding sentences are new. spec.md "What every package obeys" counts the words of a refusal as visible and asks each change as a before and after line. Failure scenario: the look at landing ticks the ruled lines and never opens Settings' Schemas group or triggers these refusals, so their words land unread.
- 2. `src/lib/server/files/project/make.ts:284-296`: "const line = `id: ${renderScalar(basename(folder))}`;"; what is wrong: Make Folder a Project writes the folder's name as the id with no check that it is a usable id or a free one (spec.md "What every package obeys": every id a step introduces is checked empty, duplicated and colliding, and the report states what the code does). Failure scenario: Make Folder a Project on a folder named `notes:2026` writes `id: notes:2026`, and the reader then drops the project with "has the id ..., which is no text or holds a slash or a colon"; on a folder `tools/manuscript` when a project `manuscript` exists elsewhere, the new project is not read and the finding "both hold the id manuscript" appears, though the brief's case says the made folder "is read with no finding".

## Declined to judge

- The report's whole-suite tier runs (`--tagsFilter '!slow'`, `--tagsFilter slow`, `tests/checks`): not rerun as quoted, since spec.md "Token discipline" bars `npm test` and `test:slow`; `tests/checks` was rerun above.
- The first runs on the unchanged tree: no base copy of 16f162022 exists under `.agents/worktrees/`, and the report's route (`git archive`, a copy built from `git show`) needs commands outside the three this review may run.
- The unused-exports comparison against the exact base: no list for 16f162022 exists; compared with O231-base's list, whose other differences lie in files this step does not change.
- Whether the New entries Folder control (a Select of workspace folders and a TextInput) is "the bookmark picker's workspace folder and path" (ruling 936 (12)): no component of that name was found by grep; the orchestrator's or Axel's call at the look.
- The cost of the new walk: every hub's read walks every workspace folder (`records/manifests.ts:449-464`), and `takenKey`/`folderRecordOf` walk again on each new entry and move; no bench is configured and nothing was measured.
- The section heads' classification of each of the 56 views, the Processes groups, Show What Points Here, the Add box and the New entries rows: judged by reading only; they are for the look on 8790.
- The counts in `docs/data-map.md:203` ("ninety keys", "the other 63 keys"): not counted.
- The ruling 956 work itself (the schema key and its reader): booked for the repair round; only its absence is named, as Spec 3.

Reviewer usage: a4416055595b62d0d, claude-opus-5-5, 321353 tokens, 107 tool uses, 23 min 34 s.
