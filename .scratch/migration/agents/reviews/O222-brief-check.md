# Brief check of O222

I read the tree on main at ac3767972 (`git log --oneline -3`, first line "ac3767972 Record O221 among the landed steps in queue.md"). I changed nothing: `git status --short` prints the same four lines after my work as before it (the orchestrator's `orchestrator-state.md`, `plan.md` and `queue.md`, and the untracked brief).

## Names

The step changes these names: `OwnerRecord` (a new field), what `groupByOwner` and `OwnedKind.loose` mean, and the head comments of `owners.ts` and `owner-rows.ts`. I ran three greps with `--exclude=local.yml` over src, tests, config, docs and README.md.

1. `grep -rn "OwnerRecord\b\|OwnedKind\|OwnedRecord" src tests config docs README.md --exclude=local.yml | grep -v "changes/owners.ts"` printed nothing (exit 1). These types have no reader outside `owners.ts`.
2. `grep -rn "groupByOwner" ... | grep -v changes/owners.ts` found `owner-rows.ts:34,90,184` and `tests/views/sources/repositories/owner-records.test.ts:15,70`. Each hit is in the write list or is a test that only reads `records[].record.title` and `kind.id/label` (lines 83-84, 93-100). Neither test compares a whole record with `toEqual`, so a new field on `OwnerRecord` leaves them true.
3. The uses of `.loose` are `owner-rows.ts:93,186,198`, all in the write file. Lines 1-7 are in the write list, and the code lines are unchanged by item 5. Nothing is made false.
4. I grepped for wording about Group by Owner, records and data files outside the write list. Each hit, with whether the change makes it false:
   - `docs/HELP.md:223`, "then under the project, entry or data file that holds each path": made false. The brief handles it under "Doc text" (see Cases and checks, finding 1, on who applies it).
   - `docs/HELP.md:223`, "A record of another hub carries that hub's name": still literally true, because a data file is no longer drawn as a record.
   - `src/lib/views/shared/changes/groups/FolderRow.svelte:11-16`: still true.
   - `src/lib/views/shared/changes/groups/change-menu.ts:15,212,566`: still true. Line 566 says a kind row's question "names its one file or counts its files", which now covers a kind holding only a data file.
   - `src/lib/views/shared/changes/groups/GroupList.svelte:61-64` and `:202`: still true. The Hub kind already draws files with no record row.
   - `src/lib/state/sources/repositories/change-tree.ts:186-192`: still true.
   - `src/lib/state/sources/repositories/repositories.ts:186`: still true.
   - `src/lib/views/sources/repositories/changes/owner-input.ts:1-11`: still true.
   - `src/lib/views/sources/repositories/changes/owner-index.svelte.ts:1-8`: still true.
   - The head comments of `tests/views/sources/repositories/owner-records.test.ts:1-8` and `tests/state/sources/repositories/changes/owner-rows.test.ts:1-7`: still true.
   - `config/text/views/sources/repositories.yml:195-199`: still true.
5. Several lines inside the write file `owners.ts` become false or doubtful, and item 4 does not name them:
   - `owners.ts:29-30`, head comment: "A record of a hub other than the repository's own carries that hub's name as the workspace names it." After the change a collection's or feed's own record of another hub carries no drawn name (case 10).
   - `owners.ts:132`, the doc of `fileName`: "which a collection's own record is titled by." After the change the `title` of an own record is set but never drawn or read. `groupByOwner` reads `record.title` only to sort `records` (lines 299-303), and own records no longer enter `records`. The brief does not say whether the own records keep `title: fileName(...)` (lines 164 and 184), which would leave an unread value under the standards page's YAGNI rule.
   - `owners.ts:43`, the doc of `OwnerRecord`: "One record that can own changes: where it is and how its row is named." An own record has no row after the change.
   - `owners.ts:256` (`OwnedRecord`) and `owners.ts:137-141` (`ownerRecords`): still true.
6. `owner-rows.ts:4-6`, "a row per record that owns a change, and under each record its files", becomes false: a collection's own record owns a change and draws no row. Item 4 asks lines 1-7 to "say the same" about `loose`. It should also say that this clause is the one to reword.

## The step line

1. The step line (`plan.md:1913`) and the ruling lines `plan.md:4049` (Open item 891) and `4050` (O222 screen list) map to "What to build" as follows:
   - "a collection's own data file (... every other collection's data file ...) is drawn directly under its collection's group": item 1 (the mark, then `loose` of the record's kind) and item 5 (`groupRows` draws `loose` at depth 1). Cases 1, 2 and 6.
   - "and each feed file a hub's `collections:` list names": item 1 (the feed record carries the mark). Case 3.
   - "with no row above it named after the same file": item 1 ("no record row is made for it"). Cases 1, 7 and 8.
   - "as the Hub group's files no record holds are drawn": item 5. Case 6 for tree mode.
   - "the project rows with their files ... stay as they are": item 1 ("Every other record ... is grouped as now"). Case 4.
   - "the entry rows with their files ... stay as they are": item 1. Case 2.
   - "the Hub group's loose files stay as they are": no item states it outright; it rests on the `LEFTOVER` branch (`owners.ts:280-282`) being left alone. Case 5.
   - Ruling 4050, "the data file after the entry rows": item 5, through the existing order at `owner-rows.ts:191-198`. Case 2 checks the order. No numbered item states it.
2. The screen list maps to the items as follows:
   - Line 26 (group row name and count): item 3. `owner-rows.ts:186` counts `loose`.
   - Line 27 (entry rows): item 1.
   - Line 28 (data file row, list and tree): items 1 and 5.
   - Line 29 (feed files): item 1.
   - Line 30 (Projects and Hub unchanged): item 1.
   - Line 31 is the model, not a part.
   - The file row's look ("its icon, its name, its folder dimmed, the added and removed line counts and the status letter") is the existing `ChangeRow.svelte`, whose folder shows at lines 143-144 and 233-234. No item changes it, and the look proves it.
3. Parts with no requirement behind them: item 2 (`before` unchanged), item 6 (file size) and brief decision 2 (the hub name dropped for another hub's data file, case 10). Decision 2 is a visible consequence that no ruling names. The screen list's "drawn as any changed file is" covers it only by implication.

## Premises

1. Line 11. `wc -l src/lib/state/sources/repositories/changes/owners.ts` prints 306, which holds. Reading lines 142-191 confirms the four record shapes as described: project 149-156, collection 161-168, entry 171-176 and feed 178-189. Lines 204-209 hold `before`.
2. Line 12. Holds. `OwnedKind` is at `owners.ts:263`, and its doc at 259-262 says `loose` is "for the repository's own kind". `groupByOwner` runs 265-306 and puts an entry with no owner into `kindOf(LEFTOVER, leftover).loose` (line 281). `LEFTOVER` is defined at line 41.
3. Line 13. `wc -l owner-rows.ts` prints 245, which holds. `groupRows` runs 169-201 (the brief says 169-200, one line short). `loose` is drawn by `filesUnder(group, owned.loose, 1, tree, underOwner(kindId), folded)` at line 198, after the record rows (191-197). Holds.
4. Line 14. Holds:
   - `ownerFoldIds` is at 81-102 (the brief says 81-100) and adds the kind id, the folder ids of `loose` (line 93), the record ids and their folder ids.
   - `prunedCollapsed` (`change-tree.ts:193-212`) drops an `owner:<root>:` id not in `owned`.
   - `groupKeyRows` (207-215) gives a depth-1 row `above[0]`, the kind row, as its parent.
5. Line 15. `grep -rln "groupByOwner\|groupRows\|ownerIndex\|ownerRecords" src tests` prints eight files. The brief names five of them. It does not name `src/lib/views/sources/repositories/changes/owner-index.svelte.ts`, which calls `ownerRecords` and `ownerIndex` and is unaffected, or `src/lib/views/sources/repositories/apps/AppSourceGroup.svelte`, which imports `groupRows` from `source-rows` at line 18 and is unaffected. `grep -n groupByOwner src/lib/state/system/apps/tools/source-rows.ts` prints nothing (exit 1), which holds. `GroupList.svelte:206` calls `groupRows(group.id, group.entries, { root, mode, folds, owners })`, which holds.
6. Line 16. `wc -l` prints 123 and 102, which holds. The fixtures change no data file: owner-records' data files are `/w/hub/data/<key>.yml` and its changed paths are `projects/...` and `listed/x/b.txt`, and owner-rows has `collections: []`. Holds. `grep -n "owner-rows.test\|owner-records.test" .scratch/migration/agents/guarded.md` prints nothing (exit 1), which holds. `grep -n "owners.ts\|owner-rows.ts\|owner-input\|change-tree.ts" .scratch/migration/agents/guarded.md` also prints nothing, so no entry's Code line covers the changed files.
7. Line 17. `docs/HELP.md:223` is as quoted, which holds. The `agents/spec.md:74` part is covered in Cases and checks, finding 1.
8. Line 18. `ls docs/adr` prints "ls: docs/adr: No such file or directory". `grep -n adr .agents/plan.yaml` prints nothing (exit 1). Holds.
9. Line 19. `.agents/plan.yaml` has `standards: [../.scratch/migration/agents/spec.md]`, and `orchestrator-state.md:11` has `standards: [.scratch/migration/agents/spec.md]`. Holds.
10. Line 20. `nice -n 10 sh utils/unused-exports.sh | wc -l` prints 330, which holds.
11. A premise the brief does not state but case 6 and the screen list rest on. `changeTree` (`change-tree.ts:87-92`) folds a chain of single-child folders into one row. I ran a program in my scratchpad that imports `change-tree.ts` (`node --experimental-strip-types`). For `[{ path: '.oculus/data/academic/education.yml' }]` it printed `[["folder",".oculus/data/academic",".oculus/data/academic",0],["file","education.yml",".oculus/data/academic/education.yml",1]]`. Tree mode therefore draws one folder row named `.oculus/data/academic`, not three rows.

## Cases and checks

1. Rule clash on `docs/HELP.md`. The brief, line 17, says "the report gives the replacement line under 'Doc text' and the orchestrator applies it at landing". `agents/spec.md:74` says such a sentence "is named in the report with its file and line, and the orchestrator brings the change to Axel". Applying the line at landing without bringing it to Axel departs from the rules file.
2. Case 6's expected result is left open: "(or compressed as the tree mode compresses single-child folders today, whatever `changeTree` does ...)". On the code after the change, `filesUnder(group, loose, 1, true, underOwner(kindId), folded)` draws:
   - one folder row named `.oculus/data/academic` at depth 1, with id and fold `owner:/w/hub:changed:collection:education:dir:.oculus/data/academic`;
   - then the file row `change:changed:.oculus/data/academic/education.yml` at depth 2.

   The case should state that result. As written, any output passes it.
3. Case 8 is correct on the code after the change. The old id is `ownerRecordId(root, 'changed', 'collection:education', 'collection:hub:education')` = `owner:<root>:changed:collection:education:collection:hub:education` with the fixture's `id: hub:<key>`. It is absent from `ownerFoldIds`, so `prunedCollapsed` drops it. The case says "folder ids" without naming them. For case 2 they are `owner:<root>:changed:collection:education:dir:.oculus/data/academic` (from `loose`, `owner-rows.ts:93`) and `owner:<root>:changed:collection:education:entry:hub:education:one:dir:education/courses/x` (the entry's id, `owners.ts:174`).
4. Case 9 is correct: the `education.yml` row at depth 1 gets `above[0]`, which is the kind row's id (`owner-rows.ts:210`).
5. Case 7 is correct on the tie:
   - Both records sit at kind rank equal, and `'collection:hub:education' < 'entry:hub:education:one'` holds (`owners.ts:208`). The collection record is pushed first (line 161) and keeps the place, since `before(entry, collection)` is false.
   - The entry's `link` reaches `pathsOf`: `.oculus/...` matches neither `ADDRESSED` nor `HOSTED` (`src/lib/data/places/hub-address.ts:22,30,36-38`), because `HOSTED` needs a character before the first segment's dot.
   - "On the unchanged tree ... a record row titled `education.yml`" holds (`owners.ts:164`).
6. Cases 1 to 5 and 10 are consistent with the code after the described change and with the rules file.
7. Case 3 checks `groupByOwner` alone. That suffices only because the drawing of `loose` is shared. This is a note, not a defect.
8. Cases that ask the builder to check a place the step does not change:
   - Case 6 (`changeTree` and `underOwner` in `owner-rows.ts`, unchanged code), case 8 (`prunedCollapsed`, `change-tree.ts`, unchanged) and case 9 (`groupKeyRows`, unchanged).
   - Item 5 asks for a confirmation that `owner-rows.ts` needs no code change.
   - All of these read unchanged code that the changed function's output flows through. They are fair consequence checks, not work outside the step.
   - The brief's "Read" list omits `src/lib/state/sources/repositories/change-tree.ts`, which case 6 and case 8 depend on.
9. Item 1 is ambiguous: "a boolean on `OwnerRecord` ... set at those two places and nowhere else". A required boolean has to be written as `false` at the project (149-156) and entry (175) records, which breaks "nowhere else". An optional field (`own?: true`) does not. The brief should say which.
10. The brief's Report section leaves out parts the rules file requires. A builder following the brief's order may drop them:
    - the grep of changed names with each hit (`spec.md:74`);
    - each touched doc comment and head comment listed as "still true" or "rewritten" (`spec.md:74`);
    - the history-word grep over changed comment lines (`spec.md:44`);
    - the grep for an existing helper before writing one (`spec.md:91`);
    - "every limitation, sharp edge or compromise" (`spec.md:86`).
11. The case-run program cannot run under plain `node`: `owners.ts` imports `t` from `text.ts`, which imports `generation.svelte.ts`, which uses `$state` (line 23). The program needs vitest under its own config, because the unit project's `include` is `tests/**/*.test.ts` (`vite.config.ts:521-525`). The O221 builder did this (`agents/reviews/O221-report.md:343-346`). The brief does not say so. This is a note, not a defect.

## The question

The goal: a collection's own data file is drawn directly under its group with no record row, and everything else is unchanged.

1. Case 1: no, it could not pass without the goal. On the unchanged tree `records` holds the data-file record and `loose` is empty, and the expected result asks the reverse plus no record row in `groupRows`.
2. Case 2: no. The order kind / entry / `README.md` / `education.yml` at depth 1 fails on the unchanged tree, which puts `education.yml` at depth 2 under its own record row.
3. Case 3: no, for the feed's half of the goal. It fails on the unchanged tree.
4. Cases 4 and 5: yes, they pass on the unchanged tree. They are non-regression cases and are not meant to prove the goal.
5. Case 6: as written, yes. Its hedged expected result accepts any folder rows. Fixed as in Cases and checks, finding 2, the answer becomes no.
6. Case 7: no. The unchanged tree draws the `education.yml` record row.
7. Case 8: no. The old record id is in `ownerFoldIds` on the unchanged tree.
8. Case 9: no. On the unchanged tree the parent is the record row.
9. Case 10: no. The unchanged tree draws a record row with the hub name.
10. The step-line check, the look on 8790: no, as long as the look draws a changed collection data file in List and Tree mode. `GroupList.svelte:206` draws `groupRows` directly. In Tree mode the look sees one `.oculus/data/academic` row (see Dictated text, finding 4).
11. Item 1: no. It states the behaviour that is the goal.
12. Item 2: yes, it passes untouched. It is a constraint.
13. Item 3: yes, it holds on the unchanged tree. It is a constraint.
14. Item 4: yes. Comments can be edited without the code.
15. Item 5: yes, it passes trivially. It is a constraint.
16. Item 6: yes, it passes trivially.

The goal therefore rests on item 1 and cases 1-3 and 6-10. That is adequate once case 6 is fixed.

## Implied inputs

These are inputs the step implies but never states, each with its expected result on the code after the change. All but item 9 are missing from Cases.

1. The Staged and Untracked (New) groups. Missing. Expected: a staged or untracked data file is loose under its collection's kind in that group, exactly as in Changes. A file both staged and modified is loose in both groups. `ownerFoldIds` adds the loose folder ids for each of `TREE_GROUPS` (`owner-rows.ts:88-93`).
2. The Merge Changes group with a conflicted data file. Missing. Expected: unchanged, a plain list at depth 0 (`owner-rows.ts:176-181`).
3. A closed kind. Missing. Expected: the kind row with its count, no data-file row (`owner-rows.ts:190`), no keyboard row for the file, and `ownerFoldIds` still holding the kind id and the loose folder ids. The kind row's Stage and Discard act on the file, and the Discard question names its one file (`change-menu.ts:564-566`).
4. A kind whose files are all loose: covered by cases 1, 3 and 6.
5. Two loose files under one kind. Examples: case 10 with both hubs' data files changed, or a feed key equal to another hub's collection key, since the kind id is `collection:<bare key>` (`owners.ts:94-96,159`). Missing. Expected:
   - List mode: two `education.yml` rows in the group's entry order. `loose` is not sorted, unlike `records` (`owners.ts:298-304`). They are told apart only by the dimmed folder.
   - Tree mode: sorted under their folders by `changeTree`.
6. A repository that is not a hub. Missing. Expected:
   - The leftover kind is named by the folder (`owners.ts:239`).
   - A data file inside a repository nested in a hub is indexed only in the deepest repository (`owners.ts:226`) and drawn loose under its kind there.
   - No change to a non-hub repository that holds no data file.
7. A data file under a project's folder, or under an entry's `folder`. Missing. Expected: the data file's own place is deeper, so the own record wins (`ownerOf`, `owners.ts:245-254`). The file is loose under the collection kind, and the project or entry row does not hold it.
8. Group by Owner off, or a cut list (`wantsUncut`). Missing. Expected: unchanged. The `owners === null` path draws a plain list, and `ownerFoldIds` returns undefined.
9. The apps tool's own rows. No case is needed. `src/lib/state/system/apps/tools/source-rows.ts` has its own `groupRows`, and `grep -n groupByOwner` on it prints nothing.
10. A renamed or deleted data file (status `R`, `D`). Missing, and low risk. Expected: loose like any status. The entry's `path` decides.

## ADRs

1. `ls docs/adr` prints "ls: docs/adr: No such file or directory".
2. `grep -n adr .agents/plan.yaml` prints nothing (exit 1). The configuration names no ADR folder.
3. The brief's line 18 says the same. No ADR applies.

## Dictated text

The dictated block is the screen list, brief lines 26-31. `diff` of `plan.md` lines 4051-4056 (indent stripped) against brief lines 26-31 printed nothing, so the block is word for word the approved one. `LC_ALL=C perl -ne 'print "$.:$_" if /[^\x20-\x7E\n]/' .scratch/migration/agents/briefs/O222.md` printed nothing (exit 0), so the whole brief is ASCII. I checked each line against the rules file: ASCII, no dashes, no quips, no "not X but Y", and `spec.md:61` (a visible part never named by a file or component name, nor put in brackets or an aside).

1. `grep -n "A collection's group row"` prints line 26. It holds on the prose rules. It puts the example group names in brackets, "(Education & Service, Venues, Data, ...)". These are examples of the visible name, not a visible part in its own right. I judge it holds.
2. `grep -n "Under it, first, a row per entry"` prints line 27. Holds. The bracket is a definition of which entries count, not a visible part.
3. `grep -n "Then, directly under the group row"` prints line 28. It breaks `spec.md:61` in "In Tree mode it stands under its folders (`.oculus`, `data`, `academic`)", where visible folder rows are named in brackets. It is also wrong on the code: Premises, finding 11, shows one row named `.oculus/data/academic`. Its closing clause, "as the Hub group's files no record holds stand under theirs", is right. "(for example `education.yml`)" is the visible text of the row, not a file name standing in for a part, and holds.
4. Line 28, cont. Because line 28 is approved text and the look ticks the list item by item, the look will see one compressed folder row where the list names three. The orchestrator should bring this to Axel at the look or before dispatch. The builder cannot change approved text.
5. `grep -n "The same for each feed file"` prints line 29. Holds. "(the leads, the radar)" are examples.
6. `grep -n "Projects (a row per project"` prints line 30. It breaks `spec.md:61`: "(a row per project with its files under it)" and "(its files with no record row)" describe visible parts inside brackets.
7. `grep -n "Model: the Hub group"` prints line 31. Holds.

## Declined to judge

1. Whether dropping the hub name for another hub's data file (brief decision 2, case 10) needs Axel's ruling as a visible change. The screen list's "drawn as any changed file is" implies it but does not say it.
2. The brief's claim that case 10 "does not occur in Axel's workspace, where each hub is its own repository". It is not verified, since I may not read `config/local.yml`, and the brief cites no command for it.
3. The two existing test files have no entry in `agents/guarded.md` (Premises, finding 6), against `spec.md:60`'s "A test exists only as the test of one entry". This is a state of main before this step and outside its scope.

Usage: aaf75fb94a57f87cc, claude-opus-5-5, 165915 tokens, 36 tool uses, 5m 6s.

## Closed

- Names 5 and 6: closed in "What to build" item 4, which now names `owners.ts` lines 29-30 (the hub name, said of a record drawn as a row), the doc of `OwnerRecord` (line 43) and of `fileName` (line 132), and `owner-rows.ts` lines 4-6 as the clause to reword. An own record keeps `title: fileName(...)`, since every record keeps a title, and its doc says a record marked `own` is drawn as its file row (item 4).
- The step line 1: item 1 now says the repository's own kind keeps its loose files as now, and that loose files are drawn after the entry rows under Axel's ruling on the screen list.
- The step line 3 and Declined to judge 1 and 2: decision 2 now gives its ground (the screen list draws the data file as any changed file is drawn, and a file row carries no hub name) and the command for the case not occurring: `ls -d ~/workspace/*/.oculus/data` prints nothing and only `~/workspace/research-hub/.oculus/` holds `data`, added under "What is on the tree".
- Premises 3 and 4 (line ranges): corrected to 169-201 and 81-102.
- Premises 11 and Dictated text 3 and 4: the Tree mode clause of the approved screen list names three folders where Tree mode draws one joined row. Open item 892, closed in automode with (a): the approved list stays word for word, and a note under it says the folders are drawn as the one row `.oculus/data/academic`, its clause "as the Hub group's files no record holds stand under theirs" deciding; no change to how Tree mode joins folders. (b), changing Tree mode to draw single folders under a kind, was not chosen: it widens the step to every group's folders and is no part of Axel's ruling. The premise is added under "What is on the tree".
- Dictated text 6: the brackets of line 30 describe visible parts in plain words inside Axel's approved text, which the brief carries word for word; no change.
- Cases and checks 1: the brief now says the report names `docs/HELP.md:223` with a replacement under "Doc text" and the orchestrator brings the change to Axel, as `agents/spec.md` says.
- Cases and checks 2 and The question 5: case 6 now states its result: one folder row `.oculus/data/academic` at depth 1 with its id and fold, then the file row at depth 2.
- Cases and checks 3: case 8 now names both folder ids.
- Cases and checks 8: `change-tree.ts` lines 80-100 and 186-212 added to the Read list.
- Cases and checks 9: item 1 now asks for an optional field, `own?: true`, absent on project and entry records.
- Cases and checks 10: the Report section now asks for the grep of changed names and the helper grep, the doc and head comments listed as still true or rewritten, the history-word grep, and every limitation.
- Cases and checks 11: the Cases section now says the case-run program runs under vitest with a config of its own in `.agents/scratch/`, setting the text catalog as the two test files do.
- Implied inputs 1, 2, 3, 5, 7 and 8: added as cases 11 to 16. Implied input 6 (a repository that is not a hub) is covered by the existing `LEFTOVER` naming, which the step does not change, and by case 5; implied input 10 (a renamed or deleted file) changes nothing in the grouping, which reads the path alone.
- Declined to judge 3 (the existing tests outside `agents/guarded.md`): a state of main outside this step; no change.
