# Step O231 refuter report (on /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O231, base ff66b24fe)

A page this report cites (the rules file, a standard, a skill's text) is named with its section, never with a line number, since a page's lines move and a section's name does not. A finding in code keeps its `file:line`.

The report is written in the rules file's character set. A character outside it in a quoted line is written by its name in angle brackets, such as `<tab>` or `<em dash>`.

## Verification (rerun by the reviewer)

Every command ran from the worktree root. F is the 42 paths `git status --short` lists, minus `.scratch/`, `docs/diagrams/` and the deleted `FocusFilter.svelte`. Word splitting went through `bash -c`.

```
nice -n 10 npx prettier --check $F
Checking formatting...
All matched files use Prettier code style!
prettier exit 0

nice -n 10 npx eslint <the .ts and .svelte files of F>
eslint exit 0

LC_ALL=C perl -ne '<the spec.md ASCII gate>' $F
ascii exit 0            (printed nothing)

nice -n 10 npm run check
1797516879878 COMPLETED 4809 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS

diff ../O231-base/unused-exports.txt <(sh utils/unused-exports.sh)
123c123
< src/lib/state/boards/board/filter-menu.ts: facetHeading, valueLabel
---
> src/lib/state/boards/board/filter-menu.ts: valueLabel
diff exit 1             (one export moved off the list, no export added to it)

env -u TMPDIR nice -n 10 npx vitest run tests/checks/config/ tests/checks/imports/ tests/checks/tree/boundaries.test.ts tests/checks/tree/size.test.ts tests/checks/source/comment-width.test.ts tests/checks/source/keys.test.ts tests/checks/source/catalog-file-keys.test.ts tests/checks/source/html-sites.test.ts tests/data/sources/collections.test.ts tests/state/boards/board/board-new-project.test.ts tests/state/boards/board/board-rules.test.ts tests/state/system/deposit-route.test.ts tests/state/workbench/layout/saved/layout-unread.test.ts tests/state/workbench/navigation/registry-glyphs.test.ts tests/views/boards/focus/rows.test.ts tests/views/system/workbench/app-badges.test.ts tests/state/workbench/count-row.test.ts tests/checks/diagrams/diagrams.test.ts --maxWorkers 4 --reporter=dot
 Test Files  5 failed | 21 passed (26)
      Tests  12 failed | 505 passed | 9 skipped (526)
(load averages 10.63 11.70 12.87. The same command rerun to list the failures printed 14 FAIL lines in augments, cycles, order (7), catalog-file-keys, boundaries and diagrams (3), and 9 lines "Error: Test timed out in 5000ms.")

Each failing file alone, with the timeout raised for the load:
env -u TMPDIR nice -n 10 npx vitest run tests/checks/diagrams/diagrams.test.ts --testTimeout 60000
 Test Files  1 passed (1)
      Tests  47 passed (47)
tests/checks/imports/augments.test.ts --testTimeout 60000          Tests  9 passed (9)
tests/checks/imports/cycles.test.ts --testTimeout 60000            Tests  7 passed (7)
tests/checks/imports/order.test.ts --testTimeout 60000             Tests  13 passed (13)
tests/checks/source/catalog-file-keys.test.ts --testTimeout 60000  Tests  1 passed (1)
tests/checks/tree/boundaries.test.ts --testTimeout 60000           Tests  11 passed (11)

The slow-tagged importers:
env -u TMPDIR nice -n 10 npx vitest run tests/data/shapes/catalog-files/vocab.test.ts tests/server/desktop/app-theme-start.test.ts tests/server/git/deposit/compare/checks.test.ts --testTimeout 20000 --maxWorkers 2 --reporter=dot
 Test Files  3 passed (3)
      Tests  57 passed (57)
```

I did not run `npm run diagrams` because it writes `docs/diagrams/`. In its place I ran `tests/checks/diagrams/diagrams.test.ts`, whose test "are what the source gives now, each file byte for byte" passed (above).

Commands the builder's report quotes as evidence, rerun:

```
grep -rn --exclude=local.yml "deadline_horizon_days\|leads_horizon_days\|conf_horizon_months" src config
exit 1 (prints nothing)
grep -n -B2 "section: Thresholds and horizons" config/options/behavior.yml | grep "^[0-9]*-    [a-z]"
595-    focus.venue_conc_warn:
600-    focus.venue_card_warn:
605-    focus.linkedin_cadence_days:
grep -n "export function attention" src/lib/state/feeds/feeds.ts         exit 1
ls src/lib/views/boards/focus     Band.svelte command-lines.ts CommandCenter.svelte CommandCenterView.svelte Focus.svelte FocusBar.svelte lanes QuickAdd.svelte rows.ts Tasks.svelte (10)
ls src/lib/state/boards/focus | wc -l     3
wc -l: focus.ts 823, focus/filter.ts 799, ticker.ts 751, rail-badges.svelte.ts 744, Deposits.svelte 514, SessionList.svelte 512 (matches the report)
grep -rl "rail-fixture" tests      exit 1
grep -rn remainingToday src tests config docs README.md     no hit
grep -rn "filter_clear\|usage()" ../O231-base/src/lib/views/boards/focus/     exit 1
grep -n "t(key)\|t(one.category.label ??" src/lib/views/boards/focus/CommandCenter.svelte
95:        return key === undefined ? '' : t(key);
145:            label: t(one.category.label ?? 'focus.command.kind_other'),
ls .agents      plan.yaml
```

The builder's case-run command (`npx vitest run --config .agents/scratch/cases.config.ts ...`) cannot be rerun in the same form: its config and programs were removed before the report, and I may not create files. In its place I ran the pure functions of `tab.ts` and `board/state.ts` under node, with `$state` and `$derived` stubbed in memory, writing no file:

```
node --input-type=module -e "<imports src/lib/state/boards/focus/tab.ts and board/state.ts>"
C2 picks {"mine":true,"filters":{},"excluded":{}}
C2 windows {"deadlines":90,"leads":21,"calls":1,"overdue":null,"ahead":null}
C2 set false
C8 set before true
C8 after {"closed":["tasks"],"filter":{"mine":false,"roles":["lead"],"tiers":["software"],"pillars":[],"hubs":[]},"picks":{"mine":true,"filters":{},"excluded":{}},"windows":{"deadlines":90,"leads":21,"calls":1,"overdue":null,"ahead":null}} false
frozen START_WINDOWS false same object in state true
exclude A of [A,B] keeps false
include research, tierless keeps false
```

## Verdicts

Items of the brief's "What to build", in its numbering:

- 1: holds. `FocusBar.svelte` draws the shared `FilterBar` with Mine only and the groups from `focusGroups` (`filter.ts`). Role is offered only while `named`, Pillar only while the group has a value, and Hub only while `scope.hubs` is non-empty. `keeps` applies `facetKeeps` to projects, entries, schemes, ticker lines and lanes. `FocusFilter.svelte` and its eight keys are removed (diff of `config/text/views/boards/focus.yml`), and `focus.filter_pillar_in` stays. `AwaitingTab` carries `picks`. `board-new-project.test.ts` changes only the literals of the type. An old state reads as a new tab's (rerun above). Unstated parts: Spec 1 (the saved keys) and Behaviour 1 (excluding a pillar of a multi-pillar record).
- 2: holds. `FilterBar` takes `single`, `onchoose` and `end` as optional props, and `PickMenu` takes `single`. The board callers pass neither, so they draw as before. `START_WINDOWS` is one constant in `tab.ts`. The windows are kept under `windows`, apart from `picks`. The ticker reads `windows.deadlines`, `calls` and `leads`; `inside` now reads null as any (`ticker.ts`, `limit === null || ahead <= limit`); the tasks are filtered by `listed`. `countedWindows` counts a hidden row only while its window is off its start. `clearedTab` and `tabSet` draw and work Clear all. Defects: Proof 1 (a shared unfrozen constant goes into tab state) and Proof 2 (a judgment call of the report the code does not bear out).
- 3: holds. The three keys are gone from both files (C10 grep). `guards.ts:76`, `sections/focus.ts:4`, `layer-rows.ts:137`, `workbench.yml:15` and `defaults/behavior.yml:3,105,112` are rewritten.
- 4: holds, as ruled in O231-cases.md. `registry.ts` adds `AttentionLine`, `AttentionPress`, `AttentionScope` and `Registration.attention`, built only from types it may import (the order test passes). Seven registrations call the hooks of the rail badges store. `command-lines.ts` reads `BEFORE` then `AFTER`. `CommandCenterView.svelte` draws `BEFORE`, then `behind()`, then `AFTER`. `attention()` of `feeds.ts` is removed. The keys.test pins stand, and the keys test passes.
- 5: holds. `usageButtons` in `command-lines.ts` covers `five_hour` and `seven_day` for claude and `primary` and `secondary` for codex, rounded, and skips an account with no window read. The buttons are `ToolButton`s placed before HPC in the `end` snippet, and `ended` counts them.
- 6: holds. The changed head comments read true by my greps of the renamed names (none left in src, tests, config or docs outside `docs/HELP.md:104-105`, which the report names). The report does not carry the parts listed in Standards 3, and Standards 1 and 2 are wording defects in comments the step edited.
- 7: holds. No file is over its limit, `src/lib/views/boards/focus` holds 10 items and `src/lib/state/boards/focus` holds 3.

Cases of the brief's "Cases":

- C1: met. The node rerun reads START_WINDOWS as 90, 21, 1, null, null. `tabSet` is false for a new tab by reading. The window words come from the catalog keys `window_days`, `window_months` and `window_any`.
- C2: met. Node rerun: an old `filter` state reads as `{"mine":true,"filters":{},"excluded":{}}` with the windows at their start, and `tabSet` is false.
- C3: met by reading. `inside(days, horizon)` with `horizon = windows.deadlines` covers the dated lines and the exact-date call (`ticker.ts:398`). The hidden count follows `countedWindows`. The builder's quoted run could not be repeated.
- C4: met by reading. `inside(ahead, months)` covers the month-only call, and null shows it.
- C5: met by reading. `listed` applies `inside(-line.days, windows.overdue)`; an undated line is always listed; `asleep` is untouched.
- C6: met by reading. `listed` applies `inside(line.days, windows.ahead)`.
- C7: met by reading. `withFocusFilter` and `withWindows` write `picks` and `windows`, and `awaitingTab` returns `picks` with no windows. See Spec 1.
- C8: met. Node rerun: Clear all is drawn before (true), and after `clearedTab` it is not drawn (false), with the picks and windows at their start.
- C9: met. `facetKeeps` with include and exclude, by reading and the node rerun. See Behaviour 1 for how a multi-pillar record is read.
- C10: met. The grep is rerun above.
- C11: met by reading `repositoryLines`, `depositLines`, `sessionLines`, `calendarLines` and `gathered`. A mirror is skipped by `mirrored`, and `row.hidden` and `leftToday` drop the hidden session and the ended event.
- C12: met by reading. `gitWork` returns null for a clean root, and `gathered([])` returns [].
- C13: met by reading. The words move unchanged from `focus.command.*` to each view's catalog (catalog diff). The presses match the base `reveal` and `venuePage` paths. The venue line counts over `scope.snapshot`, the snapshot the filter keeps.
- C14: met, as ruled. `BEFORE = ['inbox', 'linkedin', 'venues']`, `AFTER = ['repositories', 'deposits', 'session-list', 'calendar']`, and the `after` snippet draws `behind()` before `laterRows`.
- C15: met by reading `usageButtons` and `named`.
- C16: met by reading `gitWork` (`ahead` is 0 while `upstream !== true`; `unpublished` is `canPublish`) and `workWords` (`t('repositories.publish')`). See Behaviour 2.

## 1. Spec

- `src/lib/state/boards/focus/tab.ts:95` and `:165`, `filter.ts` `AwaitingTab`: `const PICKS = 'picks';`, `const KEPT_WINDOWS = 'windows';`, `picks: FocusFilter;`. What is wrong: the step introduces new keys in a saved record under `~/.oculus` (the Focus tab's instance state and the awaiting board's tab state) and renames the awaiting tab's `filter` key to `picks`. The brief names none of these keys. The rules file ("No silent design decisions") requires such a key to be reported as a decision the orchestrator may reverse. The report's "Judgment calls" names only the fold key `attention:<view>:<line>`; `picks`, `windows` and the rename appear only inside case output. Failure scenario: the orchestrator lands it unaware that an awaiting board tab saved before the step (state `{ row, name, label, filter: {...} }`) now reads with a new tab's picks (Mine only on, nothing excluded), so a "BSPC" tab opened under "Tier: not software" shows software projects after a reload. Older Focus tabs also keep their dead `filter` key forever: the node rerun shows `clearedTab` keeping `"filter":{...}` beside `picks`. Verdict: item 1 holds; the finding is a missing report entry.

## 2. Proof

- `src/lib/state/boards/focus/tab.ts:92`, `:147-153` and `:281`: `const START_FILTER: FocusFilter = { mine: true, filters: {}, excluded: {} };`, `export const START_WINDOWS: FocusWindows = {...}`, `return withWindows(withFocusFilter(state, START_FILTER), START_WINDOWS);`. What is wrong: a file-scope mutable object is handed into callers' saved state. The node rerun prints `frozen START_WINDOWS false same object in state true`, and `focusPage`'s default parameter hands the same object to the ticker. The rules file ("The principles every package is judged on") requires that a shared fallback object handed to callers is frozen or built per call. Failure scenario: any write that mutates the `windows` or `picks` object of a cleared tab in place (for example `state.windows.deadlines = 30`) changes the start of every later new tab and Clear all, and `tabSet` then compares against the mutated start. Verdict: item 2 holds with this defect.
- `.scratch/migration/agents/reviews/O231-report.md`, Judgment calls: "'Mine only hides something' (the dot beside Mine only, `mineHides`) is read over the page with the windows applied, so it says what the reader sees." What is wrong: `filter.ts` `focusPage` computes `const whole = sectionsOf(snapshot, config, now, counted, scope, known); const mineHides = mineWouldHide(snapshot, config, whole, scope);`. So `mineHides` is read under `countedWindows`, which is any for every window off its start, not under the windows in force. Failure scenario: with Deadlines at 30 days, the only line not the user's is a deadline 45 days ahead; Mine only is drawn pressable and applied although it hides no row the reader sees. Either the code or the report sentence is wrong; the orchestrator's acceptance of the call rests on the sentence. Verdict: item 2 holds; the finding is an unreproduced claim.
- `tests/state/boards/board/board-new-project.test.ts:228,313,335`: `const EVERY: FocusFilter = { mine: false, filters: {}, excluded: {} };` and `filter: { ...EVERY, excluded: { tier: ['software'] } }`. What is wrong: the rules file ("What every package obeys") requires the report to quote, for each test the step changes, its failing line on the unchanged tree. The report says only "its assertions are unchanged" and gives no failing line, nor a statement that the literal change is a type follow with nothing to quote. Failure scenario: a reader of the report cannot tell whether the two venue tests were checked to exercise the new `excluded` field rather than passing vacuously. By my reading they do exercise it: `excluded.tier` drives `keeps(rule, 'tier', ...)`. Verdict: none beyond the report gap.

## 3. Standards

- `src/lib/views/shared/forms/bar/FilterBar.svelte` head comment (added lines): "The project boards, the collection views and the Map give no single choices and no end, and their line is drawn as it was." What is wrong: "as it was" compares with an earlier state, which the rules file ("No history in code or comments", the list naming "as before") forbids in a comment. Failure scenario: a reader of the component a year on cannot know which "was" is meant. Verdict: item 6, wording defect.
- `src/lib/state/system/deposit.svelte.ts:12`: "// Deposits tab open. `?reproduction` is asked at a press of Publish alone. The answers'" (88 columns). What is wrong: the paragraph was edited but not rewrapped. The next word "shapes" fits within 100 columns, so a line inside a sentence ends short; the rules file ("A comment edited by the step is rewrapped as a whole paragraph at 100 columns") forbids this. Failure scenario: none at run time; it is the wrap defect the rule names. Verdict: item 6, wording defect.
- `.scratch/migration/agents/reviews/O231-report.md`, whole: the report lacks parts the rules file requires. These are the grep of added comment lines and test titles for the history words with each hit judged, the grep of each changed name (`FocusFilter`, `attention`, `emailsOpen`, `remainingToday`, the three keys, `filter` to `picks`) across src, tests, config, docs and README.md, the list of touched head and doc comments as "still true" or "rewritten", the grep before each new helper or type (`gitWork`, `gathered`, `leftToday`, `startTime`, `countsOf`, `usageButtons`), and the brief's verify item 3 (each new or changed comment and catalog sentence read against spec.md). Failure scenario: the orchestrator's landing read has no record that the FilterBar "as it was" hit above was checked. My own greps found no other stale sentence outside `docs/HELP.md`. Verdict: item 6, report shape.

## 4. Behaviour

- `src/lib/state/boards/focus/filter.ts` `keepsProject` and `keepsScheme`: `if (!keeps(rule, 'pillar', project.pillarIds)) return false;`, with `facetKeeps` refusing a record that carries any excluded value. What is wrong: before the step, unticking pillar A kept a project of pillars A and B (base `pillarsKeep`: `ids.length === 0 || ids.some((id) => !rule.pillars.has(id))`). After it, excluding A hides that project (node rerun: `exclude A of [A,B] keeps false`). Likewise, including a pillar or a tier now hides a record carrying none (`include research, tierless keeps false`). This is the boards' rule the brief asks for. The report's "Judgment calls" says only that "Role, Pillar and Hub read the facts the old checklists read" and gives no before and after for this change. Failure scenario: a reader who excluded "Teaching" to hide teaching-only work loses every mixed research and teaching project from the lanes and the command center, and the report never told the orchestrator to look for it. Verdict: item 1 holds; the change is unstated.
- `src/lib/state/workbench/rail-badges/rail-badges.svelte.ts` `gitWork`: `return work.changed + work.ahead === 0 && !work.unpublished ? null : work;`. What is wrong: a repository or a deposit mirror whose branch has a remote but no upstream draws a Needs attention line ("new: Publish Branch") even with no changed file and no commit of its own, for example a branch just made from main. The brief's line covers a repository "with work not committed or not pushed". C16 covers only a branch with 2 local commits, and the report states neither this case nor its before and after. Failure scenario: every local branch made with `git switch -c` in a workspace repository raises a line on Focus until it is pushed. Verdict: none (C16 met); unstated.
- `config/text/views/boards/deposits.yml`, `repositories.yml`, `session-list.yml`, `calendar.yml` (`attention_glyph: published`, `repositories`, `waiting`, `calendar`), and `CommandCenterView.svelte` `glyph={t('views.usage_glyph')}`. What is wrong: each new line and each usage button draws a glyph that "What changes on screen" does not name. The report names the usage glyph and the glyph-less fold items, but not the glyphs of the four new kinds of line. Failure scenario: the look ticks the lines' words and misses the glyphs, which no ruling chose. Verdict: none; unstated visible parts.

## Declined to judge

- How the filter line, its single-choice lists (focus after a pick, the tick of the chosen value), Clear all, the folds of Needs attention, the `AFTER` rows (drawn by a second `Ticker` inside the group's `after` snippet, so their columns may not align with the `BEFORE` run) and the usage buttons are drawn: these need the DOM and are left to the look on 8790.
- The builder's case-run program could not be rerun in its quoted form. Its config and source under `.agents/scratch/` were removed, and recreating them would mean writing files, which this review may not do. C3 to C6 and C11 to C16 are judged by reading, and C2 and C8 by the node rerun above.
- Who staged the deletion of `FocusFilter.svelte` (`git status --short` prints `D  src/lib/views/boards/focus/FocusFilter.svelte`) and marked the new files intent-to-add (` A`). Only the builder's and the orchestrator's transcripts settle it; no read-only git command allowed here does.
- Whether a Focus tab now asking `GET /api/deposit?list=1` on every render of the command center costs anything noticeable. `depositRows` runs one `git config` read per made mirror (`server/git/deposit/deposit.ts` `depositRows`); I measured nothing.

Reviewer usage: a3d718cf17d3e051c, claude-opus-5-5, 276008 tokens, 77 tool uses, 901 s.

## Repair round 1, refuted

All commands ran from the worktree root, `.agents/worktrees/migration-O231`. F is the 47 paths that `git status --short` lists, without `.scratch/`, `docs/diagrams/` and the deleted `FocusFilter.svelte`. Word splitting ran through `bash -c`.

```
nice -n 10 npx prettier --check $F
Checking formatting...
All matched files use Prettier code style!
prettier exit 0

nice -n 10 npx eslint <the .ts and .svelte files of F>
eslint exit 0

LC_ALL=C perl -ne '<the spec.md ASCII gate>' $F .scratch/migration/agents/reviews/O231-report.md
ascii exit 0            (printed nothing)

nice -n 10 npm run check
1797521014650 COMPLETED 4809 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS

diff ../O231-base/unused-exports.txt <(sh utils/unused-exports.sh)
123c123
< src/lib/state/boards/board/filter-menu.ts: facetHeading, valueLabel
---
> src/lib/state/boards/board/filter-menu.ts: valueLabel
diff exit 1             (one export left the list; no line added)

env -u TMPDIR nice -n 10 npx vitest run <the brief's check files, tests/checks/diagrams/diagrams.test.ts, and every test file not tagged slow that imports a changed module or one of sessions-fixture.ts, context-fixture.ts, rail-fixture.ts, terminal-fixture.ts: 44 paths> --maxWorkers 4 --reporter=dot
 Test Files  9 failed | 42 passed (51)
      Tests  17 failed | 850 passed | 9 skipped (876)
(load averages 15.09 11.31 13.40. Every failure is "Error: Test timed out in 5000ms." (12 blocks); grep -cE "AssertionError|TypeError|ReferenceError|expected " over the output prints 0. The failing files were diagrams, augments, cycles, order, catalog-file-keys, comment-width, keys, boundaries and size.)

Each failing file rerun alone: env -u TMPDIR nice -n 10 npx vitest run <file> --maxWorkers=2 --testTimeout 60000 --reporter=dot
tests/checks/diagrams/diagrams.test.ts         Test Files  1 passed (1)  Tests  47 passed (47)
tests/checks/imports/augments.test.ts          Test Files  1 passed (1)  Tests  9 passed (9)
tests/checks/imports/cycles.test.ts            Test Files  1 passed (1)  Tests  7 passed (7)
tests/checks/imports/order.test.ts             Test Files  1 passed (1)  Tests  13 passed (13)
tests/checks/source/catalog-file-keys.test.ts  Test Files  1 passed (1)  Tests  1 passed (1)
tests/checks/source/comment-width.test.ts      Test Files  1 passed (1)  Tests  2 passed (2)
tests/checks/source/keys.test.ts               Test Files  1 passed (1)  Tests  11 passed (11)
tests/checks/tree/boundaries.test.ts           Test Files  1 passed (1)  Tests  11 passed (11)
tests/checks/tree/size.test.ts                 Test Files  1 passed (1)  Tests  10 passed (10)

The slow-tagged importers, plus three fast files that reach readState:
env -u TMPDIR nice -n 10 npx vitest run <14 files tagged slow> tests/server/git/git-scan-depth.test.ts tests/state/sources/clone-after.test.ts tests/routes/edit/roots.test.ts --testTimeout 20000 --maxWorkers 2 --reporter=dot
 Test Files  1 failed | 16 passed (17)
      Tests  1 failed | 238 passed (239)
(The one failure is "Error: Test timed out in 20000ms." in checks.test.ts, G156.)
env -u TMPDIR nice -n 10 npx vitest run tests/server/git/deposit/compare/checks.test.ts --maxWorkers=2 --testTimeout 60000 --reporter=dot
 Test Files  1 passed (1)
      Tests  7 passed (7)
```

`npm run diagrams` was not run, since it writes `docs/diagrams/`; `diagrams.test.ts` "are what the source gives now, each file byte for byte" passed in its place.

Commands the round 1 report quotes as evidence, rerun:

```
ls .agents                                         plan.yaml
nice -n 10 npx vitest run tests/state/boards/board/board-new-project.test.ts --reporter=verbose
 ... a venue name counts and holds only the projects the Focus filter keeps 6ms
 Test Files  1 passed (1)
      Tests  31 passed (31)
diff ../O231-base/tests/state/boards/board/board-new-project.test.ts tests/state/boards/board/board-new-project.test.ts
  228c228, 313c313, 335c335, the same three hunks the report quotes
git diff -U0 ff66b24fe -- src tests config | <added comment lines and test titles> | grep -iE "<the history words>" | wc -l
  17          (the same 17 lines the report quotes; each judgment agreed: every one is an order at run time or a place in a list)
grep -rnE --exclude=local.yml "<name>" src tests config docs/*.md README.md
  FocusFilter\.svelte 0; emailsOpen 0; onemails 0; remainingToday 0; AttentionItem|[^a-zA-Z.]attention\( 0
  the three horizon keys: 1 hit, docs/HELP.md:104
  START_FILTER|START_WINDOWS: 5 hits, all in tab.ts (:152, :162, :186, :261, :282)
  localCommits: 7 hits, state.ts:88,289,504, rail-badges.svelte.ts:107,126, model-sessions.ts:638, sessions-fixture.ts:156 (the report's list)
grep -rn "function <name>\b\|const <name>\b" ../O231-base/src ../O231-base/tests
  0 for gitWork, gathered, leftToday, startTime, usageButtons, startWindows, startFilter, followMirrors, localCommits, valueCounts; countsOf 3; clock 30 (as quoted)
grep -rlE "life/calendar|words/format" tests       tests/checks/tree/layer-rows.ts (as quoted)
awk 'length($0)>100' <the round's 11 source files>   prints nothing (as quoted)
git diff ff66b24fe --stat -- docs | tail -1        8 files changed, 1068 insertions(+), 1047 deletions(-) (as quoted)
```

The round's case-run program was removed. What it runs for items 1, 2 and 6 was run as `node --input-type=module -e` over the same functions, with `$state` and `$derived` stubbed in memory and no file written:

```
windows shared false picks shared false startWindows shared false
new tab after write [{"mine":true,"filters":{},"excluded":{}},{"deadlines":90,"leads":21,"calls":1,"overdue":null,"ahead":null}]
tabSet new false
later cleared {"picks":{"mine":true,"filters":{},"excluded":{}},"windows":{"deadlines":90,"leads":21,"calls":1,"overdue":null,"ahead":null}}
old focus tab cleared {"closed":["tasks"],"filter":{"mine":false},"picks":{...start...},"windows":{...start...}}
facetKeeps false true false true
awaiting old {"id":"review:BSPC","row":"review","name":"BSPC","label":"x","picks":{"mine":true,"filters":{},"excluded":{}}}
valueCounts [["a",1],["b",2]]
ahead null tasks [] mineHides true hidden.tasks 1
ahead 14 tasks [] mineHides false hidden.tasks 1
C2 {"mine":true,"filters":{},"excluded":{}} {"deadlines":90,"leads":21,"calls":1,"overdue":null,"ahead":null} false
C8 before true
C8 after {"picks":{...start...},"windows":{...start...}} false
```

Every value matches the report's item 1, 2 and 6 lines. Item 3's run was not repeated (see "Declined to judge").

### The round's delta

The 51 paths of `files.txt` were each compared with `diff -u` against the snapshot. Since the snapshot, these changed: `focus/filter.ts`, `focus/tab.ts`, `life/calendar.ts`, `system/deposit.svelte.ts`, `rail-badges.svelte.ts`, `FilterBar.svelte`, and four diagram files. Changed now but not in `files.txt`: `data/model/model-sessions.ts`, `server/core/git/state.ts`, `state/boards/board/state.ts`, `state/boards/collection/bar.ts`, `tests/fixtures/sessions-fixture.ts`, and the untracked `.scratch/.../O231-round-1.md`.

The round's changes outside its write list, judged one by one:
- `model-sessions.ts`, `server/core/git/state.ts`, `sessions-fixture.ts`: needed by round item 3, which asked for the count "where the repository's state is read". `GitState.localCommits` is filled in `state()` at `state.ts:289`, only when `remotes` is non-empty, and `remotes` is read only for a branch with no upstream that is not detached. Mirrors are read by the same `readState` (`server/root/watch/repos/mirrors.ts:89`), so deposit lines get the field too. No zod shape re-reads `GitState` on the client, so the field reaches `gitWork`. The fixture change is a type follow. Justified.
- `board/state.ts` and `collection/bar.ts`: `valueCounts` replaces two copies of the same count; `collection/bar.ts` `countsOf` is now a one-line adapter over it. This follows the rules file's "a fold or a rule exists once and is reused". `exclude.test.ts`, `hub-facets.test.ts` and `collections.test.ts` passed in the run above. Justified.
- `calendar.ts` `timeRange` and `startTime` now use `format.ts` `clock`, the same parse and format as the removed local helpers, and `timeRange` still returns early on NaN. Justified.

No first-review finding was closed by removing a check. Proof 1 was closed by `startFilter()` and a frozen, unexported `START_WINDOWS` with `startWindows()` copies. Proof 2 was closed by reading `mineWouldHide` over `shown`. Behaviour 2 was closed by `localCommits`. Item 4 is backed by the query client (`queries.svelte.ts:9-10` `staleTime: Infinity`; `read` at `:205-214`) plus `followMirrors` (`deposit.svelte.ts:315-331`), a closure inside `createDeposit`, not file scope.

### Verdicts

Items of the brief's "What to build":

- 1: holds. The awaiting tab carries `picks`; `facetKeeps` prints `false true false true` for exclude A of [A,B], include A of [A,B], include A of none, exclude A of none; `board-new-project.test.ts` changes only its three literals and passes 31 of 31. Spec 1 and Behaviour 1 of the first review are now stated with before and after in the report's round section.
- 2: holds. `START_WINDOWS` is frozen and not exported (`tab.ts:152`), `startFilter()` and `startWindows()` build per call, and `clearedTab` and `focusPage`'s default use them (`tab.ts:291`, `filter.ts:708`). `mineHides` is read over `shown` (`filter.ts:713-716`).
- 3: holds. The C10 grep exits 1, and the section lists only `venue_conc_warn`, `venue_card_warn` and `linkedin_cadence_days`.
- 4: holds, as ruled in O231-cases.md. `BEFORE` and `AFTER` are at `command-lines.ts:32,35`, and seven registrations carry `attention:`. `gitWork` raises Publish Branch only for `localCommits > 0` (`rail-badges.svelte.ts:126`). The deposit rows go through `queries.read`, fetched once and again only on a mark by a Deposits write or a change in the set of mirror folders.
- 5: holds. `usageButtons` and `named` (`command-lines.ts:94-133`) are unchanged since the first review.
- 6: holds. The FilterBar "as it was" sentence is replaced; `docs/HELP.md:104` is named in the report; the touched-comment list, the name greps and the helper greps are in the report, and the reruns match them. Standards 1 below is a wrap defect in edited comments.
- 7: holds. `wc -l` gives focus.ts 823, filter.ts 785, tab.ts 292, model-sessions.ts 868, Deposits.svelte 514, SessionList.svelte 512, Focus.svelte 473. `src/lib/views/boards/focus` holds 10 items and `src/lib/state/boards/focus` holds 3.

Cases:

- C1: met. `focusWindows({})` reads 90, 21, 1, null, null, and `tabSet` is false.
- C2: met. An old state with `filter:{mine:false, roles:['lead'], tiers:['software'], ...}` reads with a new tab's picks and windows, and `tabSet` is false.
- C3: met by reading. `ticker.ts` is unchanged in the round.
- C4: met by reading, as C3.
- C5: met by reading. `listed` in `ticker.ts` is unchanged in the round.
- C6: met. Tasks ahead 14 hides a subtask 20 days ahead and counts it; "any" shows it by reading `listed`.
- C7: met. `awaitingTabOf` returns `picks` and no windows; `withFocusFilter` and `withWindows` write `picks` and `windows`.
- C8: met. Before true; after `clearedTab` both at their start and the result false.
- C9: met. `facetKeeps`, and the first review's run of `focusPage` over Tier include and exclude.
- C10: met. Grep above.
- C11: met by reading. The round changed only `gitWork`'s `unpublished`.
- C12: met by reading. `gitWork` returns null for a clean root, including a clean branch with no upstream and no commit of its own.
- C13: met by reading. Unchanged in the round.
- C14: met, as ruled.
- C15: met by reading `usageButtons` and `named`.
- C16: met by reading. With `localCommits` 2, `unpublished` is true and the line uses `repositories.publish`.

### 1. Spec

none

### 2. Proof

- `.scratch/migration/agents/reviews/O231-report.md`, "Repair round 1", "The checks of the round": the brief's "Verify before you report" item 1 asks the report to give the number of runs of the last round of checks; the round section gives none, and says the case runs ran on a tree before the last change (the calendar's `clock`). Failure scenario: the orchestrator cannot tell whether the round's checks ran once or were repeated after a red line. The reruns above are green, so no decision rests on it. Verdict: none (report shape).

### 3. Standards

- `src/lib/state/system/deposit.svelte.ts:10`: "// every write the view makes. The rows are read by the Deposits view's attention lines on the" (94 columns; the next word "Focus" would end at column 100). Round item 5 asked for this paragraph to be rewrapped whole at 100 columns, and the report claims it was; a line inside a sentence still ends short, which the rules file ("What every package obeys", the rule on a comment edited by the step) forbids. The same defect in the round's other rewritten comments: `src/lib/state/boards/focus/filter.ts:612`, `:613`, `:615`, `:617` (the `mineWouldHide` doc comment); `src/lib/views/shared/forms/bar/FilterBar.svelte:28`; `src/lib/data/model/model-sessions.ts:635`. Added lines of the whole step with the same defect: `tab.ts:12,59,82,255,272`, `filter.ts:100,111,210,442`, `ticker.ts:563`, `feeds.ts:2,4`, `lists.ts:3`, `registry.ts:223`, `rail-badges.svelte.ts:17,217`, `CommandCenter.svelte:25,31,226`, `Focus.svelte:31,33,36`, `FocusBar.svelte:6`, `data/sources/config/sections/focus.ts:9`. Failure scenario: a reader meets the ragged wrap the rule exists to prevent, and the round's closure claim for item 5 does not reproduce. Comment-only, a rewrap at landing. Verdict: none (item 6 still holds).

### 4. Behaviour

none. The round's two behaviour changes are stated in the report with before and after: item 3 (a branch with no upstream and no commit of its own raises no line, with the "just made from main" and "two commits later" rows), and item 4 (the deposit rows are asked again when the set of mirror folders changes). `deposit.svelte.ts` `rows()` returns `data ?? pending(null)` and exposes no `refreshing` state, so the Deposits view draws no new refresh state.

### Declined to judge

- Round item 3's case run (a real clone of a bare remote, read through `readState`): it runs git through the product's code on a clone, which this review may not run. Read instead: `state()` and `localCommits` (`state.ts:279-289,498-507`), `canPublish` (`repositories.ts:588-600`), `gitWork` (`rail-badges.svelte.ts:116-129`); by reading, the report's three rows hold, but the run is not reproduced.
- The round's case-run programs `round1.cases.ts` and `clock.cases.ts`: removed; items 1, 2 and 6 rerun with node as above; `clock` judged by reading `format.ts:26-30,107-111`.
- `npm run diagrams`: writes `docs/diagrams/`; `diagrams.test.ts` passed byte for byte in its place.
- The cost of the extra `git rev-list` per state read for a branch with no upstream in a repository with a remote, and of the deposits list fetched again on each change of the mirror folder set: no measurement asked for, none taken.
- How the filter line, the single-choice lists, Clear all, the Needs attention folds, the `AFTER` rows' columns and the usage buttons are drawn: left to the look on landing, as the round brief rules.
- Who staged the deletion of `FocusFilter.svelte` (`D ` in `git status --short`): no allowed read-only git command settles it.

Reviewer usage: a9d0bd4844594166f, claude-opus-5-5, 231187 tokens, 64 tool uses, 1144 s.
