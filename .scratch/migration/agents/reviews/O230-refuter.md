# Step O230 refuter report (on .agents/worktrees/migration-O230, base cae5cf79f)

A page this report cites (the rules file, a standard, a skill's text) is named with its section, never with a line number. A finding in code keeps its `file:line`.

## Verification (rerun by the reviewer)

All runs are from the worktree, under `nice -n 10`. vitest ran with `env -u TMPDIR` and `--maxWorkers 2 --testTimeout 0 --hookTimeout 0`. The changed-file list comes from `git status --short` (324 paths; svg, dot and `.scratch` left out for prettier).

```
npx prettier --check <309 changed files>
  All matched files use Prettier code style!
npx eslint <289 changed .ts/.svelte/.mjs files>        exit 0, no output
npx eslint .                                           exit 0, no output (the builder's form)
ASCII gate of spec.md (the perl form, over src tests bin config, local.yml excluded)
  printed nothing ("bfs: error: bin: No such file or directory", there is no bin/)
the same perl test over the changed files outside src/tests/config   printed nothing
npm run check
  COMPLETED 4835 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
sh utils/unused-exports.sh, then diff against migration-O230-base/unused-exports.txt
  329 lines, diff exit 0 (no new line)
npm run diagrams (docs/diagrams copied aside first)
  diff -rq against the copy: no difference; md5 -q docs/diagrams/* | md5 = 28c19adeb90d2b8ea318bde968963b8f (the builder's figure)
npx vitest run tests/checks/
  Test Files 23 passed (23); Tests 345 passed | 9 skipped (354)
related tests: 276 test files that name a changed or deleted src module (grep -rlF of each module path under tests/; the builder's count), plus 14 that import a changed fixture, 290 in all, in two runs:
  run 1: Test Files 145 passed (145); Tests 2316 passed (2316)
  run 2: Test Files 1 failed | 144 passed (145); Tests 1 failed | 2037 passed (2038)
    FAIL tests/server/machine/apps/tools/languages.test.ts > several servers of one language > join their answers ... "Test timed out in 40000ms" (a per-test timeout written in the file, :276; load average 8.05)
  that file alone: Test Files 1 passed (1); Tests 15 passed (15)
size: no changed .ts over 880 lines and no .svelte over 520; no folder of a changed file over 10 items
verbose run of hub-folders, make, config-save, per-oculus, wallpaper and config-key:
  Test Files 6 passed (6); Tests 143 passed (143). Every case title the report cites from these files is present.
```

The timeout in `languages.test.ts` happened under load. The file imports only a type from a changed module, and it passes alone. It is not counted against the step (spec.md, "Verify before you report").

The commands the report quotes, compared:
- The diagrams hash, `npm run check`, unused exports, prettier, `eslint .`, the sizes and the related-file count (276) reproduce.
- The report's "Test Files 299 passed (299), Tests 4576 passed | 9 skipped" was taken over 299 files. My 313 files (23 checks plus 290) gave 4699 tests, the one timeout above among them. No decision rests on the difference.
- The first-run case program (`node .agents/scratch/cases-before.ts`) cannot be run again. Its source is not quoted and the file is removed (Proof 1).

## Design against the views around it

1. **The Hubs view's entry in the views catalogue and on the rail.**
   - Where: `config/text/views/boards/collection.yml:80-81` (`hubs: Hubs`, `hubs_glyph: folder`) and `config/defaults/sources.yml:45` (group `registries`, order 7).
   - Neighbours: the other registries views in `config/defaults/sources.yml:34-37`, each with a glyph of its own (`collection.yml:84-91`), and the Workbenches view, `config/text/views/system/workbench.yml:10-11`, `workbenches_glyph: folder`.
   - Matches: the label style and the group.
   - Does not match: two views in one catalogue now draw the same folder icon. Every other view's glyph is its own.
   - Verdict: violated (Behaviour 5).
2. **The Hubs view's body.**
   - Where: drawn by `src/lib/views/boards/collection/Collection.svelte` with `EntryCard.svelte`, the one card code.
   - Neighbours: every collection view.
   - Verdict: holds.
3. **The hub card's primary mark.**
   - Where: `src/lib/views/shared/forms/entry/card/EntryCard.svelte:317-321`, a `Tag` "primary" with glyph `star`, first in the meta row, hover through `Tooltip`.
   - Neighbours: the Lead badge `Tag` at `EntryCard.svelte:322-324` and the status `Chip` with its `Tooltip` at `:325-329`, in the same row.
   - Matches: size, weight and capsule are the Tag primitive's. A tooltip hover is what the status chip uses.
   - Verdict: holds.
4. **The hub card's lines "key: main", "folder: research-hub / hubs/main" and "projects 41 | ...".**
   - Where: `src/lib/views/shared/forms/entry/card/HubLines.svelte:91-100`. CSS at `:128-140`: `font-size: var(--fs-sm)`, `gap: 2px`, a plain `.line` span. The labels are lowercase words inside the catalog strings (`collection.yml:63-65`, `'key: {0}'`, `'folder: {0} / {1}'`).
   - Neighbours: the card's own field lines directly above them, `EntryFields.svelte:313-319` (markup) and `:449-470` (CSS). Each is a `.field` row of `min-height: var(--tree-row)` with `margin-top: 6px`. Its label is `.label`: fs-xs, weight 700, uppercase, letter-spacing, accent colour. Its value is `.value` at `--fs-md`.
   - Does not match:
     - The hub lines are smaller (fs-sm against fs-md).
     - They are packed at 2 px against rows of tree-row height 6 px apart.
     - Their labels are lowercase ink words inside the text, not the uppercase accent labels.
   - How it looks: under a "NOTE ..." field drawn as every card draws it, three cramped small lines follow in a different type.
   - Verdict: violated (Behaviour 1).
5. **The hub card's findings count.**
   - Where: `HubLines.svelte:116-124`, a `Tag` with label "2 findings", glyph `warn` and tone red, placed at the foot of the card's lines.
   - Neighbours: no card on the base tree draws a findings count. The record cards' count that O232 builds (open item 942, ruled "in the error colour in its head") is `src/lib/views/shared/card/record/findings/FindingsMark.svelte` in the O232 worktree: a `Chip` holding the count, the warn glyph and the red tint, in the card head's meta row, with a hover headed "2 findings" and then the messages cut to one line each.
   - Does not match:
     - The place differs: the foot of the lines against the head's meta row.
     - The primitive differs: Tag with words against a Chip with a number.
     - The hover differs: the full messages joined by newlines, uncut, with no count line.
   - How it looks: once O232 lands, a project's card shows a red chip in its head and a hub's card shows a red tag at its foot for the same fact. A hub record's card may show both.
   - Verdict: violated (Behaviour 2).
6. **The hub's page: the key, folder and counts lines and the findings list.**
   - Where: `HubLines.svelte:101-115`. The heading is `.head` at `:142-145` (fs-xs, accent, neither bold nor uppercase). Each finding is a `RowButton` whose message is wholly in `--c-red-txt` (`:153-155`), at fs-sm.
   - Neighbours:
     - Every other part of the page's right column is a `RecordField` (`views/shared/card/record/RecordField.svelte:24-51`: uppercase bold accent label over its content). `NamedBy.svelte:82-103` sits right below the hub lines and is drawn that way.
     - O232's page "Findings" section (`findings/FindingsSection.svelte` in the O232 worktree) has the RecordField label with the warn glyph. Its lines are in the field values' size and the ink colour, marked only by a red left edge. It was rebuilt in O232's round 2 because a red block was refused at the look.
   - Does not match:
     - The heading is a bespoke style, not RecordField's.
     - The key, folder and counts have no labels on the page.
     - Every message is red text.
   - How it looks: the right column ends in a block of red sentences under a pale heading, beside fields headed in uppercase accent capitals.
   - Verdict: violated (Behaviour 3).
7. **The hub page's "no finding" sentence.**
   - Where: `HubLines.svelte:103-104`, "The hub's settings, data files and website files hold no finding."
   - Neighbours: O232's findings section, which is not drawn when there is no finding (`FindingsSection.svelte`, `{#if rows.length > 0}`), and every RecordField part, none of which draws a "none" line.
   - Verdict: violated (Behaviour 3).
8. **Add in the Hubs view, "Give it a folder" ticked and not clearable.**
   - Where: `src/lib/ui/forms/Prompt.svelte:92-96`, `disabled={field.locked === true}` on the Checkbox primitive.
   - Neighbours: the other fields of the same Prompt.
   - Verdict: holds.
9. **The Make Folder a Hub dialog: the Key box and its refusal.**
   - Where: `src/lib/views/shared/explorer/tree/make/MakeDialog.svelte:47-62`. CSS at `:119-130`: the `.key` label is fs-xs in ink colour, and `.refused` uses `color: var(--c-red)`.
   - Neighbours:
     - The same dialog's make refusal, `MakeDialog.svelte:68-70`, drawn as `.detail` (muted, fs-xs).
     - The group headings of `MakeGroup.svelte` (`.heading`, fs-sm 600).
     - The labelled fields of the other dialog primitive, `Prompt.svelte` (`.field` and `.name`, muted fs-xs, `:216-227`).
     - Every other refusal line in the tree uses `--c-red-txt`: 38 places by `grep -rn "color: var(--c-red-txt)" src | wc -l`. `MakeDialog.svelte:128` is the only text coloured `var(--c-red)` (`grep -rn "color: var(--c-red);" src`).
   - Does not match:
     - The two refusals of one dialog are drawn two ways, one red and one muted.
     - The key refusal takes the border token rather than the text token.
     - The Key label is ink where Prompt's field names are muted.
     - The ruled sketch (949) has "Key  [ teaching ]" on one line. The build puts the label above the box, as Prompt does.
   - Verdict: violated (Behaviour 4).
10. **The dialog's new "record" row.**
    - Where: drawn by `MakeGroup.svelte` as the fixed `config` row is, with its "always" state, its line and its path.
    - Verdict: holds.
11. **The folder menu entries (Make Folder a Hub offered inside a hub and on a folder holding config.yml).**
    - The wording is unchanged and only the offer changes (`hub-names.ts:643-652`).
    - Verdict: holds.
12. **The Settings place row: a pick list, a path box and Choose....**
    - Where: `src/lib/views/system/workbench/editors/PlaceControl.svelte:141-204`, inside Control's `.box` (420 px, `Control.svelte:173-176`).
    - Neighbours: a text or suggest row drawn by `FieldControl.svelte:422-432`, whose refusal is `.refused` red-txt fs-sm at `:463-465` and `:505-510`.
    - Matches: the box width, the input primitives, and the refusal line's colour and size.
    - Not a mismatch of look: the Select may take 40% of the 420 px box and Choose... about 70 px, so the path box keeps about 170 px. A path like `side-projects/theaxec.github.io/_linkedin` is cut where every neighbouring text row gives the full 420 px.
    - Verdict: holds.
13. **A place inside a list or a family card (`docs[].path`, `collections[].file`, the audit `folders` lists).**
    - Where: drawn by `FieldControl.svelte:422-432` as one `SuggestInput`, typed `lab/projects` (help text at `config/options/layout.yml:126` and `config/options/behavior.yml` for the `folders` fields).
    - Neighbours: the place row of item 12 on the same Settings page.
    - Does not match: one kind of value is drawn two ways on one page. The single box is the form ruling 963 named as the lazy option (b).
    - Verdict: violated (Spec 1, Behaviour 7).
14. **The New entries rows.**
    - Where: `src/lib/views/system/workbench/settings/other-rows/NewEntryRows.svelte:90-113`, a Select and a TextInput with no Choose.
    - Neighbours: the place rows of item 12, which draw Choose... in the app.
    - Verdict: violated (Spec 3).
15. **The Settings Workspace scope's folder rows: name box, path box, Choose....**
    - Where: `WorkspaceRows.svelte:137-185`, CSS at `:222-242`.
    - Neighbours: the primary row above (`:124-136`, `.box` 420 px) and the Settings rows' refusal line.
    - Matches: the TextInput primitive, the refusal line (red-txt fs-sm, as FieldControl's) and the title and description styles. The wider line (180 px name plus a path box of up to 480 px) is within what Settings draws for wide controls (`.box.wide` 720 px).
    - Verdict: holds. What the path box shows is case 21 (Behaviour 8).
16. **The Workspace heading "Folders" and the primary row listing keys.**
    - The same title style and Select as before.
    - Verdict: holds.
17. **The Notes section group names, hub chips, the Hub groups and the scope picker, now naming a hub by its key.**
    - These are words only, in the same parts.
    - Verdict: holds on look. The change is unstated (Behaviour 9).
18. **The collection view's Source button, newly shown.**
    - Drawn by the view's existing code.
    - Verdict: holds on look (Spec 5).
19. **The new finding lines and the place findings.**
    - Drawn by the existing findings views.
    - Verdict: holds.
20. **The Settings help texts rewritten with `{ root: <folder>, path: <path> }`.**
    - The same help-line style as the neighbouring help that names keys.
    - Verdict: holds on look. Several sentences are false (Standards 1).

## Verdicts

Items of the brief's "What to build":

- 1: holds. Evidence: `hub-list.ts` `workspaceHubs`, `hubRecordIn` and `isHubFolder` read the hubs record, and the hub-folders tests for depth, an unusable key, a second key and settings with no record are green. One second walk of the workspace (Standards 6).
- 2: holds. The `workspace-projects.test.ts` rows at :129, :139, :155 and :166 are green.
- 3: holds. The hub-folders primary rows and the config-save rename row are green, and `folders.ts` `primaryKept` reads as asked.
- 4: holds. The schema `config/schemas/collections/registries/hubs.yml`, the entry at `config/defaults/sources.yml:45` and the help at `config/options/sources.yml:40`. The view's glyph is Behaviour 5.
- 5: violated. The card's and the page's parts are drawn unlike their neighbours (Behaviour 1, 2, 3).
- 6: violated. The record is written at `.oculus/project.yml`, not the folder's `project.yml` the item and case 19 name (Spec 2). The Key refusal is drawn unlike its neighbours (Behaviour 4).
- 7: violated.
  - Places inside list and family cards are one box, not the ruled pick list, path box and Choose (Spec 1).
  - The New entries rows lack Choose (Spec 3).
  - The defaults' comments and help still describe the old forms (Standards 1, 2).
- 8: holds. `folders.ts:321` and `:492` write `pathAsWritten`.
- 9: holds for the refusals and the save (the config-save path table is green). What the box shows is case 21 (Behaviour 8).
- 10: violated.
  - Line 2 of the list writes `hubs/main/.oculus/project.yml` where the item names `hubs/main/project.yml` (Spec 2).
  - Line 1's exceptions rest on a hand-back that does not reproduce (Proof 3).
- 11: holds by reading of `roots.ts` `hubRepositories`, `hubStartFolder` and `git.ts:696`. No test runs the watch over a nested hub.
- 12: holds. The demo hub's `tests/fixtures/hubs/demo/.oculus/project.yml` has `id: demo`, and the fixtures plant hubs records.
- 13: violated. The catalog and docs files are done, but sentences of `config/defaults/*.yml` and `config/options/*.yml` are made false (Standards 1, 2).

Cases of the brief's "Cases":

1. `main`, one hub: met (hub-folders primary row; manifests row).
2. `ws/hubs/main`: met. The hub-folders depth test and the changes-file and commands rows cover it. The switcher (`open.ts:135-150` `availableIn`) and the `local.yml` read at start are met by reading.
3. A hubs record with no config.yml: met (config-key row "lab whose settings file is gone, its hubs record kept: the file is made").
4. Ids `""`, `a:b`, `a/b`: met (hub-folders unusable-key row; the make key-refusal test).
5. config.yml with no record: met (hub-folders row; the make test).
6. Records with and without a primary: met (`workspace-projects.test.ts:166` and the primary row).
7. An inner hub: met (`workspace-projects.test.ts:155`).
8. `hub: teaching` and `hub: nope`: met (`:129`, `:139`).
9. Two records `id: main`: met (hub-folders second-key row).
10. Primary by key, the save and the rename: met.
11. `website.folder` forms: met by the cited sessions/website and audit rows (green in my related runs).
12. `audit.stage_folders` places: met by the cited audit rows (green).
13. The default `new_entry_folders` place: met (new-entry-folders and entry-add rows, green).
14. `status_bar.repository`: not verifiable. No test names the key. Settled by the look on 8790: the status bar showing research-hub's branch, and the picker writing `{ root: research-hub, path: "" }`.
15. `bookmarks: ~/x.yml` and `wallpaper.image: main/a.jpg`: met (per-oculus and wallpaper rows).
16. The Settings place row: met by reading for Portfolio deck. `place.ts:126-140` `pickedPlace` takes the innermost folder through `setting-place.ts:170-184`, and a pick outside every folder is refused at `PlaceControl.svelte:132-135`. The look shows the rest.
17. Renaming `research-hub` to `hub`: met (config-save row).
18. Removing the folder holding the primary: met (roots row).
19. Make Folder a Hub: partial. It writes `~/x/teaching/.oculus/project.yml`, not `~/x/teaching/project.yml` (Spec 2). The refusals and the offers are met (make tests).
20. The hub card: met by reading of the logic (`hub-card.ts` `hubFiles` and `hubFindings`). Its drawing is under item 5.
21. The Settings folder row: partial. The refusals, Choose cancelled and "inside allowed" are met (config-save table). The box shows the absolute path, not `~/workspace/cathedra` (Behaviour 8).
22. The git watch: met by reading. No run.
23. The Hubs view: met by reading. Add is locked by `entry-add.ts:354` `always`. The glyph is Behaviour 5.

## 1. Spec

1. **Places inside list and family cards are one text box.**
   - Where: `src/lib/views/system/workbench/editors/FieldControl.svelte:422-432`; the help at `config/options/layout.yml:126`.
   - Quoted: `{:else if control === 'folder' || control === 'file'} <SuggestInput value={boxText} ...` and "typed as the folder's name and the path after it (`lab/docs/guide.md`) and written { root: <folder>, path: <path> }". The same holds for `collections[].file` and the audit `folders` lists (`items: place`).
   - What is wrong: ruling 963 (1) (a) and item 7 say a place's Settings row is a pick list of the workspace's folders, a path box and Choose. Option (b), "one path box split by oculus", was named the lazy option and rejected. The builder built (b) for every place inside a list or family card: `docs[].path`, `collections[].file`, `audit.required_files[].folders`, `audit.required_sections[].folders`, `audit.stage_folders[].folders` (judgment call 15). This takes a decision Axel ruled the other way.
   - Failure scenario: Axel edits a document entry of `docs:` in Settings and gets one box where he types `research-hub/side-projects/x.md`. There is no folder list and no Choose, and the `lab/` prefix must be typed by hand, against what he ruled.
   - Verdict: item 7 violated.
2. **The hubs record is written at `.oculus/project.yml`.**
   - Where: `src/lib/data/helpers/hub-names.ts:570-571` and `src/lib/views/shared/explorer/tree/control/making.svelte.ts` `hubGroups`.
   - Quoted: `export const HUB_RECORD = \`${ROOT_FOLDER}/${MANIFEST}\`;`
   - What is wrong: item 6 ("Make writes the folder's `project.yml`"), case 19 ("writes `~/x/teaching/project.yml`") and item 10 (`hubs/main/project.yml`) name the file at the folder's top. The builder writes `.oculus/project.yml` and lists the brief as wrong. It is not wrong or impossible: either place is read as a record (item 1), and writing the top file is one constant. The builder's reason, that Make Folder a Project writes `.oculus/project.yml` (README line 93), is a design argument for the orchestrator, not an impossibility.
   - Failure scenario: Axel reads `hubs/main/project.yml` in the brief and the data change, finds the record at `hubs/main/.oculus/project.yml`, and data change line 2 moves it there.
   - Verdict: item 6 and item 10 violated, case 19 partial.
3. **The New entries rows have no Choose.**
   - Where: `src/lib/views/system/workbench/settings/other-rows/NewEntryRows.svelte:94-107`.
   - Quoted: `<Select ... /> <TextInput value={line.place.path} ... />`
   - What is wrong: item 7 lists `new_entry_folders.*.place` among the places whose row is "a pick list ..., then a text box ..., then Choose". These rows have no Choose.
   - Failure scenario: in the app, Axel sets where new Talks go and has no folder panel, where every other place row of the page has one.
   - Verdict: item 7 violated.
4. **Scripts no ruling approves.**
   - What the report states: "Two edits were made with `sed -i` (an import rename in `portfolio.ts` and the `export` on `workspaceFoldersOf` in `roots.ts`)", "one Python script writing `make.ts.new` (removed)", "heredocs (`cat >> config-save.ts`...)".
   - What is wrong: spec.md "What every package obeys" makes each a script needing approval, and none was given. The heredoc's file is not named by path: `config-save.ts` could be `src/lib/data/shapes/config-save.ts` or the test.
   - My own checks over the resulting files pass: prettier, eslint, `npm run check`, and the related tests including `config-save.test.ts`. Under standing ruling 937 (a) the scripts are recorded, and nothing they printed is used as evidence.
   - Failure scenario: none in the diff found by reading. The record needs the heredoc's file named.
5. **A change no item asks for: the collection view's Source button.**
   - Where: `src/lib/views/boards/collection/Collection.svelte:165-166` and `:183`.
   - Quoted: `viewSourceFile('collection', configMap(), primaryHub(), key)`
   - What is wrong: no item asks for it. The base passed `key` as the primary (`git show cae5cf79f`'s `view-source.ts:76-92` signature), so the Source button was never shown. The step's signature change fixes it, and every collection view now shows Source. The report states the before and after, but it is outside the brief's visible lines (spec.md "Visible changes").
   - Failure scenario: the look at landing does not check the new button unless it is added to the step's screen list.
6. **`docs/palette.md` is outside the write list.**
   - What the report states: "`docs/palette.md` was regenerated by `npm run docs:palette` for the new Hubs view, a path outside the brief's write list".
   - What is wrong: the path is outside the brief's paths. `tests/checks/diagrams/palette.test.ts` needs it.
   - Failure scenario: none if the orchestrator widens the path list at landing.

## 2. Proof

1. **The case program's source is not quoted.**
   - What the report states: "The first run was a scratch program over the unchanged tree (`... node .agents/scratch/cases-before.ts`) ... Its output, verbatim".
   - What is wrong: spec.md "What every package obeys" requires a case-run program's source and output quoted "so the reviewer can run it again". Only the output is quoted and the file is removed, so no case's first run can be reproduced. The decision that rests on it is which cases were defects on the base tree (the report's paragraph after the first run).
   - Failure scenario: the orchestrator cannot check that case 11's "TypeError ERR_INVALID_ARG_TYPE" or case 19's `hub: false` came from the input the brief names.
2. **No new or changed test was run on the unchanged tree.**
   - What the report states: "By reading the assertion against the first run above (the changed tests were not run on the unchanged tree one by one; the base copy has no `node_modules` ...)".
   - What is wrong: spec.md requires each new or changed test's failing line on the unchanged tree. None is quoted. This covers the hub-folders new rows, the make key-refusal and config-only tests, the config-save rename and path tables, the per-oculus place rows, the wallpaper describe, config-key, changes-file and commands.
   - Failure scenario: a new row that would also pass on the base tree (a test that checks nothing the change adds) is not caught by a run.
3. **The hand-back on item 10 does not reproduce for this hub.**
   - What the report states: "the repository files `settings.yml`, `commands.yml`, `launch.yml` and `cpp.yml` are read from the repository's top ..., so they stay at `research-hub/.oculus/`; moving them would make research-hub's repository lose its settings".
   - What the rerun shows: `ls ~/workspace/research-hub/.oculus/` lists `apps bookmarks.yml config.yml data local.yml memories notes tasks wallpaper workspaces`. There is none of the four files, and no `schedules.yml`, which data-change line 1 lists as moving. The brief's whole move is right for research-hub.
   - The decision that rests on it: data change line 1, which the orchestrator carries out at landing.
   - Failure scenario: the orchestrator plans a partial move with exceptions that do not exist.
4. **The ASCII gate was run in the wrong form.**
   - What the report states: "`grep -nP '[^\x00-\x7F]'` over the changed files: no line printed".
   - What is wrong: spec.md's ASCII gate paragraph says the perl form replaces the grep form wherever a check names it. My perl gate printed nothing, so no defect hides behind it.
   - Failure scenario: none this time. The quoted proof is not the gate.
5. **The list of related test files is not quoted.**
   - What the report states: "`vitest run tests/checks/` plus 276 related test files".
   - What is wrong: the brief's "Verify before you report" item 1 asks for the list quoted. My grep reproduces 276, and 14 more files import a changed fixture.
   - Failure scenario: a reader cannot tell which files the last round ran.

## 3. Standards

1. **Sentences in the config files that the change makes false.**
   - `config/defaults/sources.yml:77`: "a hub sets it in its .oculus/config.yml, relative to the hub".
   - `sources.yml:85`, `:88` and `:94`: "relative to the hub and inside it".
   - `sources.yml:88` also names `wallpaper.image` as `<hub name>/<file path>`, which is now the hub's key.
   - `sources.yml:91`: "relative to the hub".
   - `sources.yml:97`: "under the home folder for a value of ~ or one starting with ~/, or an absolute path". Item 7 ended those forms.
   - `sources.yml:21`: "a `file`, its path from the hub root".
   - `sources.yml:17`.
   - `config/defaults/behavior.yml:38`: "its folder relative to the hub (folder)".
   - `config/defaults/layout.yml:348`: "`path` is relative to the hub".
   - `config/options/layout.yml:122`: "An entry that is not three non-empty strings is dropped". The path is now a map.
   - `config/options/layout.yml:126`: "oculus's own entries name a path in the hub". oculus ships none (`docs: []`, `layout.yml:349`), and `catalogue.ts` `docEntryShape` refuses an entry with no root.
   - The rule: spec.md, the grep rule of "What every package obeys", and item 13.
   - Failure scenario: Axel opens Show Defaults or reads the help, writes `linkedin_dir: side-projects/x` as the comment says, and gets the finding "a path with no root".
2. **The controls paragraph is false for fields in cards.**
   - Where: `config/options/appearance.yml`, the controls paragraph.
   - Quoted: "folder and file (a place ... drawn as a pick list of the workspace's folders, a path box and, in the desktop app, Choose ...)".
   - What is wrong: this is false for every folder or file field inside a list or family card (`FieldControl.svelte:422-432`).
   - Failure scenario: a reader of the options catalog expects the pick list on `collections[].file` and finds one box.
3. **Rewrapped comments with short lines inside a paragraph** (spec.md "A comment edited by the step is rewrapped as a whole paragraph at 100 columns").
   - `src/lib/data/shapes/config-save.ts:13`: "// `path`); in the primary hub's".
   - `src/lib/data/sources/config/catalog/options.ts:94`: " * text field with".
   - `src/lib/data/sources/config/settings/files.ts:479`.
   - `src/lib/data/helpers/hub-names.ts:612`: "(`.oculus/project.yml` or `project.yml`),".
   - `src/lib/state/sources/explorer/notes/note-tree.ts:8`: "named by the hub's key. A".
   - `src/lib/views/boards/entry/EntryFolder.svelte:7`.
   - `src/lib/views/shared/explorer/tree/control/making.svelte.ts:24`.
   - Failure scenario: a reader meets a sentence broken mid-line, the comment-width tell the rule exists to stop.
4. **Whole-suite runs.**
   - What the report states: "Whole-suite runs, a finding of the review: five (`npx vitest run` with no file named ...)", and after the second last round a further prettier, eslint, gate, check and unused-exports run "with no file of the tree changed".
   - The rule: spec.md "Token discipline". Each whole-suite run is a finding, and the last round runs once more only after a red line.
   - Failure scenario: machine time is spent while other suites run, which is the load that timed out `languages.test.ts` here.
5. **Parts spec.md requires in the report are missing.**
   - The grep for the history words over added comments and test titles, with each hit judged ("What every package obeys").
   - The "still true" or "rewritten" list of head comments and docs paragraphs.
   - The grep of each changed name across `src`, `tests`, `config`, `docs` and `README.md`.
   - The table of every edit to an existing assertion, with its before and after.
   - The reuse grep before a new helper ("The principles every package is judged on").
   - The brief's "Verify before you report" item 3, each new comment and catalog sentence read against the rules.
   - My own read of the added comments for the history words found only sequence words ("before the sheet answers", "before anything is written"), none naming history.
   - Failure scenario: the false sentences of Standards 1 and 2 are what that grep exists to catch.
6. **One word, two new constants; and a second workspace walk.**
   - Where: `src/lib/data/sources/records/hub-list.ts:27-28` and `src/lib/data/model/model-collections.ts:38-42`.
   - Quoted: `export const HUBS = 'hubs';` and `export const HUBS_REGISTRY: RegistryWord = 'hubs';`. Both say "the key/registry word of the hubs collection". `HUBS_TARGET` at `hub-names.ts:379` is a third, older one.
   - `workspaceHubs` also adds a second walk of every workspace folder to any depth beside the records walk of `manifests.ts`. Item 1 says "The walk that finds records finds the hubs records too".
   - The rule: spec.md "The principles every package is judged on": a rule exists once and is reused.
   - Failure scenario: a later change to the collection's word, or to the walk's skip rules, is made in one place and not the other.

## 4. Behaviour

1. **The hub card's key, folder and counts lines.**
   - Where: `HubLines.svelte:91-100` and `:128-140`.
   - Quoted: `<span class="line">{t('collection.hub_key', key)}</span>` with `.hub { gap: 2px; font-size: var(--fs-sm); }`.
   - What a user sees: under the fields drawn with uppercase accent labels at tree-row height, three small cramped lines with lowercase "key:" and "folder:" inside their text (Design 4).
   - Failure scenario: the look refuses the card as drawn unlike its fields, as O232's look refused its parts.
   - Verdict: item 5.
2. **The hub card's findings count.**
   - Where: `HubLines.svelte:116-124`.
   - Quoted: `<Tag label={plural('collection.hub_findings', ...)} glyph="warn" tone="red" />`, at the foot.
   - What a user sees: a red tag at the card's foot. O232's record cards show a red count chip in the head, and a hub record's card may show both (Design 5).
   - Verdict: item 5.
3. **The hub page's findings list.**
   - Where: `HubLines.svelte:101-115`, `:142-145` and `:153-155`.
   - Quoted: `.message { color: var(--c-red-txt); }` and `.head { font-size: var(--fs-xs); color: var(--accent); }`.
   - What a user sees: a red block of sentences under a heading in no page's style, the key, folder and counts unlabelled, and a "no finding" sentence where other sections draw nothing (Design 6 and 7).
   - Verdict: item 5.
4. **The Make dialog's two refusal styles.**
   - Where: `MakeDialog.svelte:59-61` and `:126-130`.
   - Quoted: `.refused { color: var(--c-red); font-size: var(--fs-xs); }`.
   - What a user sees: the key refusal in the border red and the make refusal muted, two styles in one dialog. The Key label sits above the box, where the ruled sketch has it inline (Design 9).
   - Verdict: item 6.
5. **The Hubs view's icon.**
   - Where: `config/text/views/boards/collection.yml:81`.
   - Quoted: `hubs_glyph: folder`, the Workbenches view's glyph (`workbench.yml:11`).
   - What a user sees: two catalogue entries with one icon. The report's line "'Hubs' with the folder glyph" does not say it duplicates Workbenches.
6. **The hub's name across views changes from the folder name to the key, mostly unstated.**
   - Where: e.g. `note-tree.ts:150` (`name: hub.hub`) and `scope.ts` `hubsOf`.
   - What a user sees: after the data change every place that names a hub shows "main" where it showed "research-hub". That covers the hub chips on cards (RootChip), the Hub groups of Projects and Focus, the Settings scope picker, the Notes section's group heading, the workspace switcher's hub label and the Memories tiles' hub words.
   - The report states only Group by Owner and the primary row.
   - Failure scenario: the look's screen list misses these surfaces, and Axel meets "main" unannounced.
7. **Places inside list cards are one box.**
   - See Spec 1 and Design 13. Not stated as a visible change with its before and after.
8. **The folder path box shows the absolute path (case 21).**
   - Where: `WorkspaceRows.svelte:164`.
   - Quoted: `value={pathOf(folder.key, folder.dir)}`. `folder.dir` is the expanded directory: `folders.ts:174` and `:193` (`dir = expandHome(path)`), sent as `dir: one.dir` by `fs.ts:462` and kept by `fs-transport.ts:268`.
   - What a user sees: `/Users/axelfaes/workspace/cathedra`, where case 21 says `~/workspace/cathedra`. The answer carries the written form as `path` (`fs.ts:461`), and the transport drops it.
   - Failure scenario: Axel sees a home-expanded path in Settings while the workspace file holds the `~` form, and typing the `~` form of the same path stages a change.
   - Verdict: case 21 partial.
9. **The hub card's menu offers Detach Folder and Delete.**
   - Where: `src/lib/views/shared/forms/entry/entry-actions.ts:353-361`.
   - Quoted: `id: 'detach-folder'`, offered on every record read from its own folder, a hub record included.
   - What a user sees: Detach Folder on a hub's card. For the hubs collection, which has no file, the server's `rowFile` (`src/lib/server/edit/records/records.ts:717-721`) joins the hub folder with `''`, finds it there and answers "unreadable". This is by reading and not verified by a run.
   - Delete trashes the record, the folder stops being a hub (judgment call 21), and a `primary:` naming it is left dangling.
   - Not stated in the report.
   - Failure scenario: Axel presses Detach Folder on a hub and gets a refusal naming the hub's folder as an unreadable collection file.

## Declined to judge

- Whether `hubCounts` counts the registries (venues, people, organisations, funding, datasets) that the ruled sketch shows. They are read as `registries` beside `collections` (`data/index.ts:379-405`, `normalise.ts:686-717`), and whether they appear in `portfolio.entities.collections` needs a run of the snapshot over a real hub or the look on 8790.
- How long the second whole-workspace walk (`hub-list.ts` `workspaceHubs`) takes on the research hub needs a timing over the real tree. Not run.
- What the git ignore rules and the tree after staging say of the new untracked files (`config/schemas/collections/registries/hubs.yml`, `tests/fixtures/hubs/demo/.oculus/project.yml`) would need `git check-ignore` or `git add --dry-run`, which this review does not run.
- The look itself (cases 14, 16, 20, 21 and 23 and every Design entry) is the landing's look on 8790.
- The builder's other judgment calls (1 to 34) are design choices the orchestrator may reverse. Those that change what a user sees are under Spec and Behaviour above. The rest I read as internal.
- The builder's listed breaches, judged:
  - The two `sed -i` edits, the Python program and the heredoc append are unapproved scripts (Spec 4).
  - The writes under `/tmp` broke spec.md "Where you work". `ls -d /tmp/x /tmp/notes-folder /tmp/hub-link` shows none left, and the test now uses `scratchDir` (`config-save.test.ts:309-313`), so nothing remains.
  - The `grep -c` over `config/options/local.yml` breaks no rule of spec.md or the brief: the brief bars writing that file, and it is the options catalog, not `config/local.yml`. No finding.
  - The five whole-suite runs are Standards 4.
- The builder's three hand-backs, judged:
  - Item 10's whole move is right for research-hub (Proof 3).
  - Item 6's `project.yml` is not wrong or impossible (Spec 2).
  - Item 7's `docs[].path` default is vacuous, since oculus ships `docs: []`, so the brief is not wrong. The help text left behind is false (Standards 1).

Usage: a287389c0295f051f, claude-opus-5-5, 378678 tokens (context at the end, from its transcript; the completion notice was not kept), 148 tool uses, 1463 s

No file was written outside the scratch folder `/private/tmp/claude-502/s/422489677454/scratchpad/O230-review`, which is removed. The worktree's `git status --short` count is unchanged at 324. No process of this review is left running.