# Step O228 refuter report (on .agents/worktrees/migration-O228, base da8f9c651)

A page this report cites (the rules file, a standard, a skill's text) is named with its section, never with a line number, since a page's lines move and a section's name does not. A finding in code keeps its `file:line`.

The report is written in the rules file's character set. A character outside it in a quoted line is written by its name in angle brackets, such as `<tab>` or `<em dash>`.

## Verification (rerun by the reviewer)

All from the worktree root. The file list is `git diff da8f9c651 --name-only` less `docs/diagrams/`, 33 files, run through bash so the list splits into words.

```
$ npx prettier --check $F
Checking formatting...
All matched files use Prettier code style!
prettier exit 0
$ npx eslint <the .ts and .svelte files of $F>
eslint exit 0
$ LC_ALL=C perl -ne '<the ASCII gate of spec.md>' $F .scratch/migration/agents/reviews/O228-report.md
ascii exit 0            (no line printed)
$ npm run check
1797514005511 COMPLETED 4807 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
$ sh utils/unused-exports.sh > <scratchpad>/o228-unused.txt; diff ../O228-base/unused-exports.txt <scratchpad>/o228-unused.txt
diff exit 0
$ nice -n 10 npx vitest run --maxWorkers=4 --reporter=dot <the brief's 14 paths, verbatim>
 Test Files  4 failed | 20 passed (24)
      Tests  4 failed | 429 passed | 9 skipped (442)
 FAIL tests/checks/source/catalog-file-keys.test.ts > ... has a reader for every top-level key of every catalog file   Error: Test timed out in 5000ms.
 FAIL tests/checks/source/comment-width.test.ts > ... ends by the hundredth column everywhere under src, tests and utils   Error: Test timed out in 5000ms.
 FAIL tests/checks/tree/boundaries.test.ts > layer boundaries > holds across src/lib   Error: Test timed out in 5000ms.
 FAIL tests/checks/tree/size.test.ts > 'runs utils/tree/size-check.sh, ...'   (timeout, in the combined run)
Each of the four run alone:
  comment-width.test.ts   Tests  2 passed (2)
  boundaries.test.ts      Tests  11 passed (11)
  size.test.ts            Tests  10 passed (10)
  catalog-file-keys.test.ts   Tests  1 failed (1)  Error: Test timed out in 5000ms.
  catalog-file-keys.test.ts --testTimeout=120000   Tests  1 passed (1), tests 11.22s
  catalog-file-keys.test.ts on a copy of the base tree (scratchpad, base src/tests/config/utils + base docs/templates.md), default timeout:
                          Tests  1 failed (1)  Error: Test timed out in 5000ms.  (tests 9.08s)
uptime during these runs: load averages 10.78 14.60 15.96, later 27.23 24.62 20.53
$ npm run diagrams       not run (it writes into the worktree; see Declined to judge)
```

The four failures are timeouts under machine load. Three pass alone. `catalog-file-keys.test.ts` times out alone at 5000 ms on the built tree and on the unchanged base tree alike, and passes with a longer timeout. The step did not cause it, and under the rules file's "Verify before you report" it is not a finding.

Commands the builder's report quotes, rerun: the builder's `built.case.test.ts`, copied from the report into the scratchpad with its relative imports made absolute and its temporary hub folder moved to the scratchpad, run under a scratchpad copy of its vitest config. Its output (C1 to C6, C4a to C4c, C11 to C14, `Tests  1 passed (1)`) matches the report's built run line for line; only the timestamps of the C6 close row differ.

On a copy of the base tree in the scratchpad (`diff -rq` of src against the base exit 0) with the built `tests/data/website/cv-fields.test.ts` copied in, `npx vitest run tests/data/website/cv-fields.test.ts --reporter=verbose --hookTimeout=120000 --testTimeout=120000` gives `Tests  8 failed | 22 passed (30)`, matching the report's red run. On the same base copy, the two edited rows "the rows of cv_lists say the lists read and their sections, ..." and "a period role left empty reads no period and a rows role left empty writes no rows" pass. See Proof 1.

```
$ grep -rn "cv_rank\|cv\.rank\|cv_fields\.rank\|CV place" src tests config docs README.md --exclude=local.yml
(nothing)
$ wc -l tests/data/hubs/website-files.test.ts ; grep -c "website-files\|cv-fields" utils/tree/size-allow.txt
854 ; 0
$ git diff da8f9c651 --stat | tail -1
39 files changed, 998 insertions(+), 308 deletions(-)
$ git status --short | wc -l     (before and after the review)
41
```

The history-word grep over the added lines gives the same three hits as the report (present-tense uses).

## Verdicts

Items of the brief's "What to build":

- 1: holds. `processes.ts:110` `groupName` takes the session title from `sessionOf`, then `terminalLabel`, then the id. `context.ts:432` hands `terminals.sessionOfTerminal`, which calls `terminalSession` (`open-session.ts:150-154`), the same function `terminalChoices` uses (`folds.ts:409`). C1 run.
- 2: holds, as amended by the cases ruling. `headOf`, `folded` and `split` at `processes.ts:121-161`; `isShell` and `shellNames` in `table.ts` read `/etc/shells`, which `live.ts` reads once; `ProcessRow.shell` a field; the fold closed at first, its state kept by group name; the count adds `group.fold.length`; Stop and its question name the head. Runs C2, C3, C4, C4a, C4b, C4c, C14. See Behaviour 1.
- 3: holds by reading. Command first; `.command-cell` width 100%, the `28em` cap moved to `.folder`; Folder last; the matched body uses the same `line` snippet. The drawn widths are left to the look.
- 4: holds. `pageGroups` and the `TreeSection` per group folded through `usePaneFold`; a group with no page left out; the rows keep the name, the rail key, the dirty mark, Rename, Reset and Close. `<li role="none">` around a level-2 `TreeItem` is the markup `TreeSection.svelte` asks of its children. C5 run.
- 5: holds. `Page.shown`, `stampShown` in `model.ts`, the stamp in `savePages` on a change of current and in `setLoaded`, `savedPageShape.shown`, `parseLayout` reading a non-empty text, and `shownText`. C6 run. See Behaviour 3.
- 6: holds. `order` option, help and choice, read leniently (`files.ts`, `CV_SECTION_LENIENT`); `byDate`, `byHand` and `weightOf` in `cv.ts`; the setting, its defaults, `CV_FIELD_ROLES` and the manifest field renamed; `publication.ts` no longer reads `rank`; the career index no longer places a row; students read without a section. C7 to C10 are rows of `tests/data/website/cv-fields.test.ts` rather than the named file (Spec 1). `src/lib/server/content/audit/website/site.ts` is outside the path list; it is the one line adding `'audit.msg_cv_weight'` to the `ProblemKey` union that the finding of the cases ruling needs, so item 6 asks for it. See Proof 1 and Behaviour 2.
- 7: holds. `groupEntries` and its use in `hubConfigSchema` (`engine.ts:215-260`), and `root:` in `config/options/layout.yml:347`, both in the brief's "Paths this step writes". C12 and C13 runs.
- 8: violated, Standards 1. `docs/templates.md`, `audit.yml` and the head comments of the touched modules are made true. The head comments of `pane-fold.ts` and `terminal-lists.ts` lie outside the path list; item 8 asks for both. The `terminal-lists.ts` rewrite is true; the `pane-fold.ts` rewrite adds a false sentence. The builder names `docs/data-map.md:161`, `:419` and `docs/HELP.md:528` as made false, the only such lines a grep of the changed names finds in those two pages.

Cases: C1, C2, C3, C4, C4a, C4b, C4c, C5, C6, C11, C12, C13 and C14 met by the rerun; C7, C8, C9 and C10 met, each row red on the base copy and green on the built tree.

## 1. Spec

- `tests/data/website/cv-fields.test.ts:520-683`: the brief put C7 to C10 in `tests/data/hubs/website-files.test.ts`; the builder wrote them in `cv-fields.test.ts` and said so. `agents/guarded.md` entry G139's Test line names "`tests/data/website/cv-fields.test.ts`, every row", so the rows are tests of G139. The named file is 854 lines and not on `utils/tree/size-allow.txt`, so about 145 added lines would take it past 900. Splitting `website-files.test.ts` by concern was not taken. The orchestrator's to accept. Failure scenario: a reader of the brief who looks for C7 to C10 in `website-files.test.ts` finds none; no test is lost. Verdict: none.

## 2. Proof

- `tests/data/website/cv-fields.test.ts:212-215` and `:338-341`: the report gives these two edited rows as resting on the new order ("The weights read highest first (2 before 0)"). On the base copy both pass, since the old index order gives the same result, and on the built tree the date rule alone gives it too. No failure is quoted for them, and none exists. No row of the step checks a career row's weight: C7 and C9 use collection entries only. Failure scenario: if `Cv.career()` (`cv.ts:502`) read the weight from the wrong field, or dropped it, every row would still pass, and the hub's career sections would print newest first in place of the weights written at landing. Verdict: none.
- Report section "The cases: first run on the unchanged tree": the final report quotes the first run's output but not its program's source, and the hand-back report it points to was replaced, so the first run cannot be rerun. Failure scenario: a reader checking the first-run lines of C1 to C6 and C11 to C14 must take them on trust. Verdict: none.

## 3. Standards

- `src/lib/views/shared/card/pane-fold.ts:9-10`: "and the section heads (ui/tree/TreeSection.svelte) of the Pages view's groups and the LaTeX Structure and Symbols sections". The LaTeX sections do not fold through `pane-fold.ts`: `Latex.svelte:57-65` keeps its own `closed` key through `layout.restateInstance`, and `grep -rln usePaneFold src/lib` lists no LaTeX file. Failure scenario: a maintainer changing how `usePaneFold` stores `folded` expects the LaTeX sections to follow. Verdict: item 8 violated.
- `src/lib/state/workbench/navigation/pages.ts:307`: `const month = t('sessions.tl_months').split(',')[date.getMonth()] ?? '';` repeats `format.ts:102` word for word; the fix belongs in `format.ts`. Failure scenario: a change of how month words are read is made in `format.ts`, and the Pages view keeps the old words. Verdict: none.
- `src/lib/server/content/audit/website/cv.ts:163`: `const OPEN_END = '9999-99-99';` repeats the open-end stand-in of `lastDay` in `src/lib/data/helpers/dates.ts:115`, not exported. Failure scenario: the stand-in changes in `dates.ts` and the CV's by_date order disagrees with the rest of the app on an open end. Verdict: none.
- `src/lib/views/system/machine/processes/Processes.svelte:24` ends at 81 columns inside a sentence with the next word fitting, and `docs/templates.md:477` ends at 48 columns inside the edited YAML comment paragraph; an edited comment is rewrapped as a whole paragraph at 100 columns. Failure scenario: a ragged paragraph, and the next rewrap mixes this fix into an unrelated diff. Verdict: none.

## 4. Behaviour

- `src/lib/views/system/machine/processes/Processes.svelte:71` and `:108`: the fold's open state is keyed by the group's name, as item 2 asks; the report does not state the empty, duplicated and colliding cases. Two terminals whose sessions share a title, or whose labels are the same, share one entry, so opening one fold opens both. A group whose name changes (a session sets its title, ends, is renamed, or the name falls back to the label) closes its fold. Names of groups that are gone stay in the pane's saved state. An empty name cannot occur. Verdict: none (the keying is the brief's).
- Report section "What the orchestrator must rewrite at landing": the rewrite listed does not keep today's order in two sections. A read-only simulation over the hub's `education.yml`, `events.yml`, `funding.yml`, `career.yml` and the manifests carrying `cv: rank:` gives:
  - News under `by_date`: "FLTA 2026" (`cv_rank: 1`, `when: '2026-10-27/2026-10-30'`) and "Modality-Specific Encoding with a Shared Backbone ..." (`cv_rank: 2`, `when: 2026`) swap; "FLLM 2025" (`cv_rank: 3`) and "FLTA 2025" (`cv_rank: 4`), both `when: 2025`, tie and keep the read order, FLTA 2025 first.
  - Projects: `oculus/.oculus/project.yml` and `side-projects/personal/finished/starcraft-rl-agent/project.yml` both carry `cv: rank: 9`; under by_hand one weight is broken newest first, so oculus goes before starcraft-rl-agent. Today's order between them was not settled.
  - Experience (8 career positions, no `cv_rank`) and education (degrees placed by index, one with `cv_rank: 8`) change order unless every career row gets a weight.
  - Academic, awards, extracurricular, grants, references and service keep their order with weight = (max rank + 1) - rank. Students was not simulated.
  Failure scenario: the listed rewrite applied, the news section prints in a different order, with oculus and starcraft-rl-agent possibly swapped. Verdict: none (a landing concern).
- `src/lib/views/system/workbench/Pages.svelte:256`: `{@const when = shownText(page.shown, new Date())}` reads "now" when the row renders. Failure scenario: the Pages view left open across midnight with no page switch shows "23:10" for a page shown yesterday. Verdict: none.

## Declined to judge

- Whether news under `by_date` gives way to today's order or the other way round, and the tie at weight 9 between oculus and starcraft-rl-agent: the user's call, or the orchestrator's under automode.
- `npm run diagrams`: not run, since it writes. The `.dot` diffs change by +1 for `state/workbench` to `state/shared`, +1 for `views/system` to `views/shared` and +2 for `views/system` to `ui`, each matching an import the diff adds.
- The drawn Processes table, the Pages sections and the muted time, and the Settings row editor's `order` choice: the look on 8790.
- The shared regions with O231: O228's hunks are `config/options/behavior.yml` `@@ -266,6 +266,11 @@` and `@@ -308,10 +313,10 @@`, `config/defaults/behavior.yml` `@@ -55,7 +55,7 @@`, and `config/text/views/system/workbench.yml` `@@ -145,6 +145,11 @@`; O231's regions as the dispatch entry gives them do not overlap.
- The first-run outputs of C1 to C6 and C11 to C14 on the unchanged tree: their program's source is not in the final report.
- The order in which oculus's own manifest and the hub's manifests are read into the CV's projects.

Usage: a43494951f84cd46c, claude-opus-5-5, 302331 tokens, 92 tool uses, 1433 s

## Repair round 1, refuted

All commands ran from the worktree root `/Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O228` unless a line says otherwise. `$F` is `git diff da8f9c651 --name-only` without `docs/diagrams/`, 35 files, written to the scratchpad.

```
$ xargs npx prettier --check < $F
Checking formatting...
All matched files use Prettier code style!
prettier exit 0
$ grep -E "\.(ts|svelte)$" $F | xargs npx eslint
eslint exit 0
$ LC_ALL=C perl -ne '<the ASCII gate of spec.md>' $(cat $F) .scratch/migration/agents/reviews/O228-report.md
ascii exit 0            (no line printed)
$ sh utils/unused-exports.sh > <scratchpad>/unused.txt; diff ../O228-base/unused-exports.txt <scratchpad>/unused.txt
unused exit 0
diff exit 0
$ nice -n 10 npm run check
1797517512895 COMPLETED 4807 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
$ (unset TMPDIR; nice -n 10 npx vitest run --maxWorkers=4 --reporter=dot --testTimeout 20000 <the brief's 14 paths, verbatim>)
 Test Files  24 passed (24)
      Tests  434 passed | 9 skipped (443)
vitest exit 0
$ (unset TMPDIR; nice -n 10 npx vitest run --maxWorkers=4 --reporter=dot --testTimeout 20000 tests/checks/diagrams/diagrams.test.ts)
 Test Files  1 passed (1)
      Tests  47 passed (47)
   (verbose: "<check mark> ... the committed diagrams > are what the source gives now, each file byte for byte 11304ms")
$ npm run diagrams          not run (it writes into the worktree); the diagrams test above stands in for it
load during the runs: load averages 7.22 9.17 11.45
```

Commands the round section quotes as evidence, rerun:

```
Item 1, on a copy of the base tree in the scratchpad (../O228-base/src, config, tests, utils; diff -rq of src against the base copy exit 0; git show da8f9c651 of cv.ts and website-hub.ts identical to the base copy), the built cv-fields.test.ts copied in:
$ npx vitest run tests/data/website/cv-fields.test.ts -t "career row's weight" --reporter=verbose --hookTimeout=120000 --testTimeout=120000
 <multiplication sign> |unit| tests/data/website/cv-fields.test.ts > the order of a CV section's rows and the weight of a row > a career row's weight places it, highest first, against its place in the file and its date 10ms
AssertionError: expected [ 'First in the file, newer', <horizontal ellipsis>(1) ] to deeply equal [ 'Second in the file, older', <horizontal ellipsis>(1) ]
      Tests  1 failed | 30 skipped (31)
The same command on the built tree:
 <check mark> |unit| tests/data/website/cv-fields.test.ts > the order of a CV section's rows and the weight of a row > a career row's weight places it, highest first, against its place in the file and its date 4ms
      Tests  1 passed | 30 skipped (31)

round1.case.test.ts, copied from the report into the scratchpad, imports made absolute, run under a scratchpad copy of the builder's vitest config (.mts):
item 6 | group names: ["Fix deposits","Fix deposits","t3"]
item 6 | kept of ["Fix deposits","Gone group","t3"]: ["Fix deposits","t3"]
item 6 | kept of [] : []
item 3 | monthWord(16 Dec 2026): "Dec" | dayLine: "Tue 15 Dec"
item 3 | shownText 16 Dec this year: "16 Dec"
item 7 | shown 23:10 on 16 Dec, read at 23:59 the same day: "23:10" | read at 00:01 the next day: "16 Dec"
item 4 | OPEN_END: 9999-99-99
      Tests  1 passed (1)
(identical to the report's lines)

built.case.test.ts of the report, rerun the same way with its temporary hub moved to the scratchpad: 37 case lines and "Tests  1 passed (1)"; every line matches the report's built run except the wall-clock stamps of the "C6 close the current page" row.

$ grep -rn "tl_months" src/lib
src/lib/state/shared/words/format.ts:8:// month names (`sessions.tl_months`) and the templates that join ...
src/lib/state/shared/words/format.ts:100:    return t('sessions.tl_months').split(',')[date.getMonth()] ?? '';
$ grep -rn "9999-99-99" src tests --exclude=local.yml
src/lib/data/helpers/dates.ts:114:export const OPEN_END = '9999-99-99';
$ grep -rln usePaneFold src/lib      (22 files; Pages.svelte among them, no LaTeX file)
channels.dot, pos/bb/lp attributes stripped and sorted, base against worktree: the one added edge
>     "ch sessions" -> "views/system/machine" [];
and the port counts of "ch sessions" and "views/system/machine" grown by one.
history-word grep over the added lines of src, tests, config and docs/templates.md: three hits (processes.svelte.ts "before the first read", saved.ts "is still the one the viewer", Pages.svelte "before the close is pressed"), each present tense.
$ git status --short | wc -l      46 before and after the review
```

Round delta: `files.txt` lists 39 paths; 8 differ from the snapshot (`docs/templates.md`, `cv.ts`, `processes.ts`, `pages.ts`, `pane-fold.ts`, `Processes.svelte`, `Pages.svelte`, `cv-fields.test.ts`). Four paths changed since then that `files.txt` does not list: `src/lib/data/helpers/dates.ts`, `src/lib/state/shared/words/format.ts`, `docs/diagrams/channels.dot`, `docs/diagrams/channels.svg`.

### Verdicts

The brief's "What to build", over the whole diff since da8f9c651:

- 1: holds. `processes.ts:221-226` `groupName` takes the session title, then `terminalLabel`, then the id. `context.ts:432` passes `terminals.sessionOfTerminal`, which calls `terminalSession` (`open-session.ts:150-154`). C1 rerun.
- 2 (as replaced by `O228-cases.md`): holds. `headOf`, `folded` and `split` are at `processes.ts:232-272`. `isShell` and `shellNames` are in `table.ts`, and `/etc/shells` is read once in `live.ts`. The `ProcessRow.shell` field exists. The fold is closed at first and kept by group name, and the count adds `fold.length`. C2, C3, C4, C4a, C4b, C4c and C14 rerun. Behaviour 1 is about the round's pruning of the saved folds.
- 3: holds by reading. Command is first, `.command-cell` is `width: 100%`, the `28em` cap is on `.folder`, Folder is last, and the matched body uses the same `line` snippet.
- 4: holds. `pageGroups` (`pages.ts:265-285`) and one `TreeSection` per group fold through `usePaneFold`. C5 rerun.
- 5: holds. `Page.shown`, `stampShown`, the stamp in `savePages` and `setLoaded`, `savedPageShape.shown`, `parseLayout` and `shownText`, now read against the minute clock. C6 rerun. See Behaviour 2.
- 6: holds. The `order` option, `byDate`, `byHand` and `weightOf` exist; the setting and manifest field are renamed; students are read without a section. The open-end stand-in now comes from `dates.ts`. C7 to C10 are rows of `cv-fields.test.ts` (the Spec 1 of the first review, accepted by the orchestrator). The new career row fails on the base copy and passes on the built tree.
- 7: holds. `groupEntries` is in `engine.ts:215-260`, and `root:` is in `config/options/layout.yml:347`. C12 and C13 rerun.
- 8: holds. The false sentence of `pane-fold.ts` is gone, and `grep -rln usePaneFold src/lib` lists no LaTeX file. The head comments of `format.ts`, `processes.ts`, `Processes.svelte` and `Pages.svelte` describe what the round changed. `grep -rn "monthWord\|keptShells\|OPEN_END\|minuteNow\|startMinuteClock" docs README.md` prints nothing.

Cases:

- C1, C2, C3, C4, C4a, C4b, C4c, C14: met, by the rerun of `built.case.test.ts` ("C2 | ... head: claude --resume x | rows: caffeinate -i -t 300 | fold: 5 shell processes: ...", "C4b | ... head: claude | rows: npm run dev | fold: 1 shell process: /bin/zsh", "C14 | ... fold: 2 shell processes: /bin/zsh -c source snapshot, bash code/hpc/test_run_all.sh", "C4c | count: 7 | stop question: End the terminal 'Fix deposits' (claude --resume x, pid 101)? ...").
- C5: met, "C5 | rail: Research, Sources, Old rail | workbenches: oculus | own: Alpha notes, Zeta notes" and "C5 no workbench | own".
- C6: met, the rerun lines "14:05", "16 Dec", "16 Dec 2025", "" for no time and for not a time, set on load, new page, switch and close, kept through save and read back, and an older page read with no conversion. The minute clock's run is the round's item 7 line. G29's tests pass in the vitest run.
- C7, C8, C9, C10: met, the rows of `tests/data/website/cv-fields.test.ts` pass in the vitest run. Their red run on the base copy was reproduced in the first review.
- C11: met, "C11 setting | ... key website.cv_fields.rank is not one the hub's settings file takes; it is not applied" and "C11 manifest | ... key cv.rank is not declared by the schema of this file".
- C12: met, "C12 hub three parts | []" and "C12 hub other part | [[3,"literature.prefer.other", ...]]".
- C13: met, "C13 workspace root | []".

The round brief's items:

- 1 (Proof 1): holds. The row at `cv-fields.test.ts:663-678` fails on the base copy with the quoted AssertionError and passes on the built tree. Read without the career weight, both rows carry no weight, so `by_hand` would order them newest first ("First in the file, newer" first), and the row would fail. It does test the behaviour.
- 2 (Standards 1): holds. `pane-fold.ts:9-10` names "the section heads (ui/tree/TreeSection.svelte) of the Pages view's groups" alone, and the paragraph is rewrapped with no short line.
- 3 (Standards 2): holds. `format.ts:98-101` exports `monthWord`; `dayLine` (`format.ts:107`) and `pages.ts:307` call it. `tl_months` is looked up at `format.ts:100` only.
- 4 (Standards 3): holds. `dates.ts:114` exports `OPEN_END`, `lastDay` uses it, and `cv.ts:42` imports it with no local copy.
- 5 (Standards 4): holds. `Processes.svelte:21-30` and `docs/templates.md:464-497` have no line inside a sentence where the next word fits by column 100 (`Processes.svelte:24` is 81 columns and the next word is 20 characters). Standards 1 below names other step-edited comments with the same defect.
- 6 (Behaviour 1): holds. `keptShells` (`processes.ts:251-254`) runs in an effect at `Processes.svelte:84-88` after an `ok` read once the sessions payload has come. The report states the three cases of keying by name. See Behaviour 1.
- 7 (Behaviour 3): holds. `Pages.svelte:86-88` runs `startMinuteClock` and derives `now` from `minuteNow()`, `Pages.svelte:262` passes `now` to `shownText`, and the head comment says so. See Behaviour 2.

No finding is closed by removing a check. The round reaches four paths outside `files.txt`, and each one is accounted for: items 3 and 4 name `dates.ts` and `format.ts`, and the diagrams change by the one edge the new `entities.sessions` read in `Processes.svelte` adds.

### 1. Spec

none

### 2. Proof

none

### 3. Standards

- Comment lines the step wrote end short inside a sentence: the next word fits by column 100 (`tests/checks/source/comment-width.test.ts:21` `WIDTH = 100`, inclusive at `:35`). Each place, with the line's length and the next word:
  - `src/lib/state/system/machine/processes/processes.ts:10` (96, "the"): "// process whose nearest ancestor in the group that is a shell or the head is a shell other than"
  - `src/lib/server/content/audit/website/cv.ts:12` (96, "end"), `:15` (96, "the"), `:555` (93, "leaves")
  - `src/lib/server/machine/processes/read.ts:3` (92, "process")
  - `src/lib/server/machine/processes/table.ts:71` (93, "whose")
  - `src/lib/state/workbench/layout/model.ts:138` (94, "since")
  - `src/lib/state/workbench/layout/saved/saved.ts:15` (89, "UNREAD_KEY")
  - `src/lib/state/workbench/navigation/pages.ts:270` (93, "rail's"), `:298` (95, "and")
  - `src/lib/views/system/workbench/Pages.svelte:267` (95, "mark"), `:300` (94, "row's")
  - `tests/data/website/cv-fields.test.ts:8` (93, "weight")

  Every one is in a paragraph the step added or rewrapped (each line appears as a `+` line of `git diff da8f9c651 -U0`). None is in text the round itself wrote. What is wrong: spec.md "What every package obeys", "A comment edited by the step is rewrapped as a whole paragraph at 100 columns, so no line inside a sentence ends short". The round fixed the two places the first review named and left these 13 places with the same defect. Failure scenario: ragged paragraphs, and the next edit that rewraps one of them mixes the rewrap into an unrelated diff. Verdict: none (a comment rewrap, the size of a fix at landing).

### 4. Behaviour

- `src/lib/views/system/machine/processes/Processes.svelte:84-88`:
  ```
  $effect(() => {
      if (data?.status !== 'ok' || sessions() === null) return;
      const kept = keptShells(held.shells, arranged.groups);
      if (kept.length !== held.shells.length) writeShells(kept);
  });
  ```
  What is wrong: `listPanes` (`src/lib/server/machine/pty/panes/listing.ts:190-195`) returns `[]` when the tmux listing fails. `readProcesses` then gives an `ok` read with a non-empty table and no own rows (`read.ts:70-85`), so `arranged.groups` is empty and the effect drops every open fold from the pane's saved state. The report's item 6 states three cases of the keying by name and not this one. Failure scenario: on a loaded machine one `tmux list-panes` run fails; that read draws no terminal groups and forgets every open fold. The next read draws the groups again with every fold closed, and the reader has to open them again. Verdict: none (round item 6 is built as written; the brief's "a group is gone" does not tell a failed pane listing from a terminal that ended).
- `src/lib/views/system/workbench/Pages.svelte:86-88` with `shownText` (`pages.ts:302-311`): "const now = $derived(new Date(minuteNow()));". What is wrong: the minute clock's held moment lags the real time by up to 60 s (`clock.svelte.ts:31-35`, an interval not aligned to the minute), while `shown` is stamped with `new Date()` when the page becomes current. A page shown in the first minute after midnight therefore has a stamp on a later local day than `now`, and draws "17 Dec" in place of "00:00" until the next tick. The report does not state it. Failure scenario: at 00:00:20 the reader switches to a page; for up to a minute its row reads "17 Dec" (on 1 January, "1 Jan 2027"), then "00:00". Verdict: none.

### Declined to judge

- `npm run diagrams`: not run, since it writes into the worktree. `tests/checks/diagrams/diagrams.test.ts` "are what the source gives now, each file byte for byte" passes, and the stripped `channels.dot` comparison shows the one added edge.
- Behaviour that needs a DOM, left to the look on 8790:
  - the pruning effect writing the pane's state in a mounted Processes view;
  - the Pages view redrawing on the minute tick;
  - the drawn Processes table, the fold row and its widths;
  - the Pages sections and the muted time;
  - the Settings row editor's `order` choice.
- The first review's Proof 2 (the source of the first run's program): the round brief books it at landing.
- The rewrite of the research hub's CV order and of oculus's `.oculus/project.yml`: not in this diff; the round brief assigns it to the landing.
- Whether the 13 short comment lines are fixed at landing or sent back: the orchestrator's call.

Reviewer usage: a3940db73e084d37d, claude-opus-5-5, 247593 tokens, 69 tool uses, 581 s.
