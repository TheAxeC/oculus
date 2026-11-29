# Step O197 refuter report (on /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O197, base 5f58b51e6)

A page this report cites (the rules file, a standard, a skill's text) is named with its section, never with a line number, since a page's lines move and a section's name does not. A finding in code keeps its `file:line`.

The report is written in the rules file's character set. A character outside it in a quoted line is written by its name in angle brackets, such as `<tab>` or `<em dash>`.

## Verification (rerun by the reviewer)

All commands were run from the worktree root. The changed-file list is `git status --short` rows marked `M`, excluding `docs/diagrams/*`: 46 files, 35 of them `.ts`/`.svelte` and 8 YAML.

```
ls docs/adr
ls: docs/adr: No such file or directory

1. env -u TMPDIR nice -n 10 npx vitest run --maxWorkers 4 --reporter=dot <the 53 files the report lists>
 Test Files  53 passed (53)
      Tests  1067 passed | 9 skipped (1076)
   (the 9 skipped: "integrity: the cases over a real hub skipped, since OCULUS_TEST_HUB is not set")
   A grep of tests/ for importers of every changed src module found no importer outside the 53, except
   tests/routes/git/deposit.test.ts, which imports deposit-routes.ts (the caller of Push). Run alone:
   env -u TMPDIR nice -n 10 npx vitest run --maxWorkers 4 --reporter=dot tests/routes/git/deposit.test.ts
 Test Files  1 passed (1)
      Tests  10 passed (10)

The red file the report names, run once alone:
env -u TMPDIR nice -n 10 npx vitest run --maxWorkers 4 --reporter=dot tests/server/root/watch/deck-folders.test.ts
 Test Files  1 passed (1)
      Tests  11 passed (11)

2. xargs -0 nice -n 10 npx prettier --check <46 files>
All matched files use Prettier code style!
   xargs -0 nice -n 10 npx eslint <35 .ts/.svelte files>
eslint exit 0

3. LC_ALL=C perl -ne '<the rules file's ASCII gate>' $(find src tests bin config -type f ! -name local.yml)
(no output; find prints "bfs: error: bin: No such file or directory."; there is no bin folder)
ascii exit 0
   LC_ALL=C grep -c '[^ -~]' docs/decks.md docs/data-map.md docs/templates.md .scratch/migration/agents/reviews/O197-report.md
0 / 0 / 0 / 0

4. python3 -c "import yaml,sys; [yaml.safe_load(open(f)) for f in sys.argv[1:]]" <8 YAML files>
yaml exit 0

5. nice -n 10 npm run check
COMPLETED 4690 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS

6. sh utils/unused-exports.sh > <scratchpad>/unused.txt; diff .agents/worktrees/migration-O197-base/unused-exports.txt <scratchpad>/unused.txt
script exit 0
diff exit 0

7. git grep -n -E "['\"](deposited|review-anon|pending|legacy|none|reproduced|0|1)['\"]|code_pending|code_anon|code_deposited|repro_yes|REPRODUCED_VALUES|CODE_VALUES" -- <the 25 changed src files>
src/lib/data/shapes/project-facts.ts:63:    | 'reproduced'
src/lib/state/boards/board/facets.ts:170:    if (facet === 'code' || facet === 'reproduced') {
src/lib/state/boards/board/filter-menu.ts:100:    if (facet === 'reproduced') return t('board.facet_reproduced');
src/lib/state/boards/board/filter-menu.ts:153:    if (facet === 'reproduced') return t('board.repro_no');
src/lib/state/boards/board/filter-menu.ts:166:    if (facet === 'reproduced') return reproducedLabel(value.value);
src/lib/state/boards/board/presets.ts:323:    'reproduced',
src/lib/state/boards/board/presets.ts:370:export const SESSIONS_NONE = 'none';
src/lib/state/boards/board/state.ts:79:        case 'reproduced':
(the same 8 lines the report quotes; every hit is a facet key, a FactProject field name or the Sessions value. Reading every changed line found no deposit or reproduced status word written in code.)

The case-run program of the report: its source was extracted verbatim from the report to .agents/scratch/O197/after.case.ts, with a config .agents/scratch/O197/vitest.cases.config.ts (extends vite.config.ts, root the worktree, one project `cases`, requireAssertions false):
env -u TMPDIR nice -n 10 npx vitest run --config .agents/scratch/O197/vitest.cases.config.ts --maxWorkers 1
 Test Files  1 passed (1)
68 `case` lines; diff of them against the report's 68 printed lines: diff exit 0 (identical).

A second reviewer case-run program (.agents/scratch/O197/review.case.ts, same config) printed:
review own words keys hold the lists: [true,true]
review hub words of an overriding hub: [{"deposited":{...,"push":"public","shipped":true},"review-anon":{...,"push":"private","shipped":true},"pending":{"label":"pending in A"},"legacy":{...,"unmarked":true},"none":{...,"unmarked":true}},{"reproduced":{"label":"reproduced","dated":true},"legacy":{...,"unmarked":true}}]
review labels through setVocab: hub one / own (hub nobody): ["pending in A","pending","none","not applicable",null,"none",null]
review role pick lead, all lead: [["lead",2],["supervisor",0],["collaborator",0],["other",0]]
review role exclude other, all lead: [["lead",2],["supervisor",0],["collaborator",0],["other",0]]
review hub pick one, all of hub one: [["one",2],["two",0]]
review reproduced pick none-value, all none: [["__none__",2]]
review sessions pick none, all none: [["none",2]]
review map stage pick exploring, all exploring: [["exploring",2]]
review map stage exclude exploring, all exploring: [["exploring",2]]
review map tier pick research, all research: [["research",2]]
review map groups, no pick: []
review collection groups no pick: []
review collection category pick __none__: ["project_category"]
review collection tier pick research: ["project_tier"]
review audit, date and no status, deposit before the date: []
review items reproduced, date and no status: [["d",""],["e",""]]
review reproduced group, date-only and none: [["reproduced",1],["__none__",1]]
 Test Files  1 passed (1)
rm -rf .agents/scratch; ls -a .agents  ->  . .. plan.yaml

The report's other quoted commands:
git diff 5f58b51e6 -- tests   (for the report's `git diff -U0 -- tests`): the same 11 hunks the report lists.
grep -rnE "code_pending|code_anon|code_deposited|repro_yes|REPRODUCED_VALUES|CODE_VALUES|board\.code_|board\.repro_" src tests config docs README.md   (for the report's git grep)
src/lib/state/boards/board/filter-menu.ts:152:    if (facet === 'code') return t('board.code_none');
src/lib/state/boards/board/filter-menu.ts:153:    if (facet === 'reproduced') return t('board.repro_no');
grep -rnE "catalog: (config\.text|textCatalog|CATALOG)" src tests | grep -i fact   ->  (no output), exit 1
xargs -0 wc -l <46 files>: largest source files deposit.ts 831 and model-entities.ts 859, every component under 520; the counts match the report's table.
```

## Verdicts

Items of the brief's "What to build", in its numbering:

- 1: holds. `config/catalogs/vocab.yml` has both maps with the brief's rows, labels and flag comments, and its head comment names both keys. The options rows are in `config/options/catalogs/vocab.yml`. `VOCAB_SHAPES` has both as `MAP` (`in-place.ts:110-111`). `pushFindings` (`sections/vocab.ts`) gives `push_twice` and `push_none` (case 10 and case 28 lines). `push_detail` is rewritten. The removed keys are gone (the rename grep). The `repro_tip` text change is Spec 2.
- 2: holds. Case 18 shows the form fields. The diff carries `normalise.ts:227-231`, `Reproduced.status` and `fieldValues['reproduced.status']`. Cases 19 and 20 read a map with no status as no status.
- 3: holds. Every reader in the diff reads the lists: facts, items, facets, `valueLabel`/`noneWords`, `codeTag`/`reproducedTag`, the `CardDetails` `reproducedWords`, Push `deposit.ts:493-495` and the audit `projects.ts:251-276` with `rules.ts`. The comments at `tones.ts:26-29`, `noneWords` and `facetValues` are rewritten. The cases' lines agree. A status `__none__` is stated in the report and reproduced: it is counted under 'missing code'.
- 4: holds by behaviour. Cases 1, 5 to 9, 21, 25, 27 and 30 hold, and so do the reviewer's pick probes: a pick on Role, Hub, Reproduced, Sessions, Map Stage, Map Tier, collection Category and Tier keeps its group drawn. The mechanism differs from the brief's named shape (Spec 1). The comment at `collection/bar.ts:28` breaks the wrap rule (Standards 1).
- 5: holds. `docs/decks.md:385-386`, `docs/data-map.md:385,387` and `docs/templates.md:1270,1291-1292` are rewritten. The extra hub-template block at `docs/templates.md:679-697` is needed by `templates.test.ts` and is named in the report.
- 6: holds. These inputs moved: `reproduced: ''`, `pending` fixtures, `status: reproduced`. Only one assertion changed (the `config-folder.test.ts` expected keys). No test was added or deleted. The proof gap is Proof 1.
- 7: holds for what the builder owes: the look section names views and states for all ten cases (1, 5, 6, 9, 13, 14, 21, 24, 25, 30), and says what the data rewrite needs. The rewrite itself is the orchestrator's.

Cases of the brief's "Cases", as restated by the ruling:

- 1: met. `case 1 groups: []`; the card tags are `null` (the program rerun). What is drawn is for the look.
- 2: met. `case 2 code group`: 'deposited', 'pending', 'missing code', 1 each.
- 3: met. Both `case 3` include lines give `["a"]`.
- 4: met. `case 4 exclude legacy: shown: ["b"]`.
- 5: met. Projects board `groups: []`. Coauthor input with roles collaborator and other gives `groups: ["role"]`.
- 6: met. The include draws the group, `[["legacy","legacy (will not be deposited)",2]]`. With no pick, "no group".
- 7: met. `case 7 tier on some`: the group is drawn.
- 8: met. `case 8`: no `sessions` among the groups.
- 9: met. The Map shows `["stage"]` with no code group. The collection half (ruling 3) draws no `project_tier` with one tier and draws it with two.
- 10: met. The `case 10` lines give the oculus words `deposited`/`review-anon`; a hub adding `archived` with push public gets the `push_twice` finding and no status. `deposit.ts:493-495` writes `url` and `date` always, and `tests/server/git/deposit.test.ts:203` (`block.status` `deposited`) passes.
- 11: met. Raised for `deposited` and `review-anon` only.
- 12: met. `r` gets `msg_reproduced_undated`; `legacy` with no date gets nothing.
- 13: met by the helpers (`case 13` line) and by reading `CardDetails.svelte:68-79`. The drawn field is for the look.
- 14: met. `case 14 card tags`.
- 15: met. 'anon'; the date; the `legacy` label; `[]`.
- 16: met as ruled. The `no_key` sentence, the tag `depositd`, and the filter lists it before 'missing code'.
- 17: met. `legacy` is gone from the merged list, the choices and the flags; a manifest at `legacy` is drawn as itself.
- 18: met. The five and the three words by label; `reproduced.status` comes before `reproduced.date`.
- 19: met. No facts. The item's reproduced is `''`, the facet `__none__`, and there is no tag. The reviewer probe shows the audit gives nothing for a deposit dated before such a map.
- 20: met. `case 20` gives `["","",["__none__"],["__none__"]]`.
- 21: met for the search, Mine only, another group's pick and the Map's Stage pick.
- 22: met as ruled. 'deposited', 'archived', 'missing code'.
- 23: met. `pending` is raised when it carries `shipped`; a `legacy` that carries `dated` gets the undated finding.
- 24: met. The `pending` card has no tag; the `none` card draws 'no deposit (not applicable)'.
- 25: met. One hub of two gives `[]`; both hubs draw the Hub group. The Present view reaches the rule through `boardFilter` (`filter.svelte.ts:107`, read).
- 26: met. 'pending in A' / 'pending in B'; the group shows the primary's label once. The reviewer probe confirms the real path (`hubVocabOf` to `hubWords` to `setVocab`) carries both lists, for a hub and for oculus's own words.
- 27: met. `["status"]`.
- 28: met. `push_none` for `private`, and for `public` with `publc`; no status is written.
- 29: met. `date: soon` gets the undated finding.
- 30: met. The Map gives `[]` and the collection gives `[]`.
- Implied inputs: met. ` pending` and `constructor` are drawn as themselves. `__none__` is drawn as itself on a card and counted under 'missing code' in the filter, as the report states. With no public word, Push writes no status.

## 1. Spec

- `src/lib/state/boards/board/filter-menu.ts:313`: "groups: filterGroups(counted, held, preset, named, hubs, oneValueFacets(items))".
  - What is wrong: the brief's item 4 names a shape: "Each caller hands `filterGroups` those projects' facets counted with no filter and with the workspace's hubs, beside the counted ones it has". The diff hands it a set computed per project by `facetValues` (`state.ts:116 oneValueFacets`), and adds `oneValueHeld` for the Stage and Category groups. The report lists this as judgment call 1. Reading `facets.ts` `countValues`, which also counts through `facetValues`, the two agree on every input checked.
  - Failure scenario: none in behaviour on the inputs run. A reader of brief item 4 who looks for unfiltered facets with hubs at each caller finds a different argument, so the departure needs the orchestrator's yes.
  - Verdict: none.
- `config/text/views/boards/project.yml:124`: "repro_tip: 'Reproduced: {0}'".
  - What is wrong: item 3 says "The tags keep their glyphs and tooltips (`project.card.code_tip`, `project.card.repro_tip`)". The step rewords the tooltip, in a path outside the write list. That is a user-visible text change the brief did not name. The report gives the reason under "Files outside the brief's path list", but does not list it among the judgment calls.
  - Failure scenario: a card at `reproduced` gets the tooltip 'Reproduced: reproduced' over the tag 'reproduced'. Before, the tooltip read 'Reproduced'. The redundant wording reaches every reproduced card without a ruling.
  - Verdict: none.

## 2. Proof

- `tests/checks/config/config-folder.test.ts:205-206`: "+            'deposit_statuses',\n+            'reproduced_statuses',".
  - What is wrong: this edits an assertion for a behaviour the change adds (two new keys of `catalogs/vocab.yml`). Brief verify 9 and the Proof rule ask for the changed test's failing run on the unchanged tree. The report quotes instead the base version of the test on a base copy: "`config-folder.test.ts` with `integrity.test.ts` on the base tree, `Test Files  2 passed (2)`". No failure of the changed assertion is quoted.
  - Failure scenario: the orchestrator reads the row as proof that the changed test was seen red without the change. It was not, and the reviewer cannot run it on an unchanged tree (no base copy of the tree exists; `.agents/worktrees/migration-O197-base` holds only `unused-exports.txt`).
  - Verdict: item 6, proof only.
- `.scratch/migration/agents/reviews/O197-report.md`, first line and the "Verify 1, tests" row: "Everything in the brief is done. One red line in the last round ... `tests/server/root/watch/deck-folders.test.ts` ... `Error: Test timed out in 5000ms.`" and "52 of 53 files green".
  - What is wrong (first part): the rules file's Report section says "a row whose run is red or missing is NOT DONE, and then the first line is not 'Everything in the brief is done'". The report pairs that first line with a red row.
  - What is wrong (second part): the red is not reproduced. The reviewer's 53-file run gives `Test Files  53 passed (53)`, and the file run alone gives `Tests  11 passed (11)`. The landing decision rests on whether verify 1 is green.
  - Failure scenario: the orchestrator reads "everything is done" over a red row. Or the orchestrator holds the landing for a red the tree does not give.
  - Verdict: none.

## 3. Standards

- `src/lib/state/boards/collection/bar.ts:28`: "// another, is not drawn, as on a board's bar. A project pick, included or".
  - What is wrong: the rules file ("What every package obeys") says "A comment edited by the step is rewrapped as a whole paragraph at 100 columns, so no line inside a sentence ends short". This line is 74 columns, and the next word `excluded,` (9 characters) fits on it.
  - Failure scenario: the head comment keeps a short line inside a sentence, which the landing's read rejects.
  - Verdict: item 4 (comment form only).
- `.scratch/migration/agents/reviews/O197-report.md`, whole report: the report lacks four parts the rules file asks for:
  - the history-word grep of the comment lines it added or changed, quoted with each hit judged ("What every package obeys"). The reviewer's own grep of the added comment lines for before/used to/no longer/still/always/previously/now found only descriptive uses ("before any filter", "dated before");
  - the 'still true' / 'rewritten' list of every head comment, doc comment and doc paragraph the change touches ("After changing what code does...");
  - the reuse grep for each new helper (`wordsValued`, `oneWordValued`, `oneValueHeld`, `oneValueFacets`, `listedWords`, `isDatedRun`, `statusTag`, `codeTag`, `reproducedTag`, `datedRun`) ("The principles every package is judged on");
  - the empty, duplicate and colliding check of the new keys `deposit_statuses`, `reproduced_statuses`, `findings.config.push_twice`, `findings.config.push_none` and `audit.msg_reproduced_undated`.
  - Failure scenario: the orchestrator cannot see that these checks ran. For example, `docs/data-map.md:80-105` lists the vocab keys a hub sets and lacks the two new keys. The rules file asks the builder to name such a line in the report, and the report does not.
  - Verdict: none.
- `.scratch/migration/agents/reviews/O197-report.md`, "Test commands run": "(a `git archive 5f58b51e6` copy in `.agents/scratch/O197/base`, node_modules linked, now removed)" and "The brief's test list mid-work: once, 43 files".
  - What is wrong: the rules file ("Where you work") allows the builder `git status`, `git diff` and `git show` only, and `git archive` is none of them. "Token discipline" says the brief's list "is never run as a whole before the last round". The builder states both. The base copy the rules file presumes holds no tree here.
  - Failure scenario: a builder that writes a tree with an unapproved git command sets the precedent the rule exists to stop. The extra whole-list run spends a full round of tokens the plan does not budget.
  - Verdict: none.

## 4. Behaviour

- `src/lib/views/shared/card/project/CardDetails.svelte:144-152`: "{#if item.reproduced !== ''}" with `reproducedWords(item.reproduced, ...)`.
  - What is wrong: after the landing's hub rewrite (ruling 793), the 43 software, personal, umbrella and coauthor cards at reproduced `none` gain a REPRODUCED field 'not applicable' in their details. The 28 archive cards gain 'legacy (will not be reproduced)'. Before, none of them drew that field. The report's look section (case 13) names only `legacy`-with-note and `reproduced`.
  - Failure scenario: at the look, the orchestrator does not expect the new field on about 71 cards and reads it as a defect, or misses checking it.
  - Verdict: none (ruled by 795 and brief item 3; only the statement is missing).
- `config/options/catalogs/vocab.yml:299-329`: the new `deposit_statuses` and `reproduced_statuses` rows under "heading: boards, section: Vocabulary".
  - What is wrong: the Settings view gains two vocabulary editors (label, a push choice, shipped, dated and unmarked toggles). The report's "Host- and user-visible changes" section does not name them.
  - Failure scenario: the look on landing does not open Settings, Vocabulary, so the new controls are never seen before booking.
  - Verdict: none.
- `src/lib/data/shapes/project-facts.ts:187-191`: "reproduced: run === '' ? [] : [...]".
  - What is wrong: a deck's `{{project.reproduced}}` over a project whose map has a date and no status gives no value, where before it gave the date. That raises the placeholder finding "holds no value for the project ...; it is filled with nothing". `{{project.code}}` for `none` reads 'no deposit (not applicable)' where it read 'pending'. The report states the data rewrite but not these deck before/after lines.
  - Failure scenario: a hub deck using `{{project.reproduced}}` shows new placeholder findings until the hub's maps gain `status:`. Nobody looks for them at landing.
  - Verdict: none.

## Declined to judge

- The drawn parts of cases 1, 5, 6, 9, 13, 14, 21, 24, 25 and 30 (tags, tooltips, the details field, groups on screen): only a page shows them, so they are left to the look at landing.
- Item 7's landing work (the research hub's manifests, `~/.oculus/views.json`): it is the orchestrator's, and the reviewer never touches the hub or `~/.oculus`.
- The report's first run on the unchanged tree (the cases table) and its base-tree run of `config-folder.test.ts` and `integrity.test.ts`: both need a tree at 5f58b51e6. No base copy holds one, and the reviewer's git is limited to `git diff`, `git status --short` and `git show`.
- The report's `git grep` commands (verify 1's importer list, verify 7, the rename grep): verify 7 was run as the brief writes it. The other two were run as `grep -rn` with the same patterns, and gave the same output.
- `docs/data-map.md:80-105` (the hub's vocab key list lacks `deposit_statuses` and `reproduced_statuses`) and `docs/HELP.md:105` ("it and Role are drawn only while a person has `self: true`", now also hidden where every project holds one role): the rules file bars the reviewer from raising a missing or unchanged line of these pages. They are named here for the orchestrator to bring to Axel.
- Whether 'Reproduced: {0}' is the wording wanted (Spec 2): that is Axel's call on a user-visible string.
- The deck route (`server/content/deck/read.ts`) reads facts with the deck hub's words. `decks.ts:91` (`ofHub`) keeps only that hub's projects, so each project is read under its own hub's words. Not checked for a deck that reaches another hub's project by any other path.
- The 9 skipped tests (real-hub cases): they skip without `OCULUS_TEST_HUB`, which is unset here, so they were not run.

Reviewer usage: adbffa1a7d144a8fd, claude-opus-5-5, 292752 tokens, 93 tool uses, 862 s.

## Repair round 1, refuted

Every command ran from the worktree root `/Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O197`. The round's delta is the `diff -u` of each `files.txt` path against `/Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O197-round-1/`, plus `git diff 5f58b51e6 -- docs/HELP.md`. Five snapshot paths differ, and every changed line in them is a `//` comment line except the two lines added to `docs/data-map.md`: `docs/data-map.md` (lines 97-98 added), the head comments of `src/lib/data/shapes/vocab-keys.ts`, `src/lib/server/content/audit/projects.ts` and `src/lib/state/boards/board/filter-menu.ts`, and the rewrap of `src/lib/state/boards/collection/bar.ts` (head comment). `docs/HELP.md` gains one line, 127. The changed-file list is the `M` rows of `git status --short` without `docs/diagrams/*`: 47 files, of which 35 are `.ts`/`.svelte`, 8 are YAML and 25 are under `src`.

```
1. env -u TMPDIR nice -n 10 npx vitest run --maxWorkers 4 --reporter=dot <the 57 files the report names: its 53 plus tests/checks/source/history.test.ts, tests/routes/docs/docs.test.ts, tests/views/shared/prose/doc-link.test.ts, tests/routes/git/deposit.test.ts>
 FAIL  |unit| tests/checks/source/history.test.ts > no history in code > names no package id, date or session in any comment
Error: Test timed out in 5000ms.
 Test Files  1 failed | 56 passed (57)
      Tests  1 failed | 1097 passed | 9 skipped (1107)

The red file, run once alone:
env -u TMPDIR nice -n 10 npx vitest run --maxWorkers 4 --reporter=dot tests/checks/source/history.test.ts
 FAIL  |unit| tests/checks/source/history.test.ts > no history in code > names no package id, date or session in any comment
Error: Test timed out in 5000ms.
 Test Files  1 failed (1)
      Tests  1 failed | 5 passed (6)
uptime: load averages: 6.87 5.88 5.25

A reviewer probe (vitest, testTimeout 120000, in .agents/scratch/O197, now removed): it applied the test's own HISTORY pattern, proseLines rule and treeFiles walk over src, tests, utils and config, the same as commentHits:
probe files read: 2916
probe ms: 6228
probe hits: 0

2. nice -n 10 npx prettier --check <47 files>
All matched files use Prettier code style!
   nice -n 10 npx eslint <35 .ts/.svelte files>
eslint exit 0

3. LC_ALL=C perl -ne '<the rules file's ASCII gate>' $(find src tests bin config -type f ! -name local.yml)
ascii exit 0   (no output)
   the same perl test, without the config exception, over docs/HELP.md docs/data-map.md docs/decks.md docs/templates.md and the builder's report
docs ascii exit 0   (no output)

4. python3 -c "import yaml,sys; [yaml.safe_load(open(f)) for f in sys.argv[1:]]" <8 YAML files>
yaml exit 0

5. nice -n 10 npm run check
COMPLETED 4690 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS

6. sh utils/unused-exports.sh > <scratch>/unused.txt; diff ../migration-O197-base/unused-exports.txt <scratch>/unused.txt
script exit 0
diff exit 0

7. grep -n -E "['\"](deposited|review-anon|pending|legacy|none|reproduced|0|1)['\"]|code_pending|code_anon|code_deposited|repro_yes|REPRODUCED_VALUES|CODE_VALUES" <the 25 changed src files>
src/lib/data/shapes/project-facts.ts:63:    | 'reproduced'
src/lib/state/boards/board/filter-menu.ts:101:    if (facet === 'reproduced') return t('board.facet_reproduced');
src/lib/state/boards/board/filter-menu.ts:154:    if (facet === 'reproduced') return t('board.repro_no');
src/lib/state/boards/board/filter-menu.ts:167:    if (facet === 'reproduced') return reproducedLabel(value.value);
src/lib/state/boards/board/facets.ts:170:    if (facet === 'code' || facet === 'reproduced') {
src/lib/state/boards/board/state.ts:79:        case 'reproduced':
src/lib/state/boards/board/presets.ts:323:    'reproduced',
src/lib/state/boards/board/presets.ts:370:export const SESSIONS_NONE = 'none';
(the report's 8 hits, the same; each is a facet key, a FactProject field name or the Sessions value)

The report's case-run program, taken verbatim from the report into .agents/scratch/O197/after.case.ts and run under a scratch vitest project config:
 Test Files  1 passed (1)
68 `case` lines; diff against the report's 68 printed lines: diff exit 0

Ruling 5, bar.ts rewrap: python textwrap at 97 (100 less "// "), code spans kept whole, over bar.ts:19-37 -> same
Ruling 6 (c), the reuse grep: grep -rn -w -E "wordsValued|oneWordValued|oneValueHeld|oneValueFacets|listedWords|isDatedRun|statusTag|codeTag|reproducedTag|datedRun" src
  the definition and caller lines match the report's (vocab-keys.ts:125,144,150; state.ts:95,116,118; filter-menu.ts:314; collection/bar.ts:322,387; map-bar.ts:158,199; project-facts.ts:97,108,117,121,137,162; tones.ts:377,378,385,399,400,408,409; deposit.ts:493; sections/vocab.ts:101; CardFacts.svelte:83-84; CardDetails.svelte:75)
Ruling 6 (d), the keys: grep -rn -E "^(deposit_statuses|reproduced_statuses):" config
config/catalogs/vocab.yml:267:deposit_statuses:
config/catalogs/vocab.yml:278:reproduced_statuses:
  grep -rn -E "^\s+(push_twice|push_none|msg_reproduced_undated):" config/text
  findings.yml:221 push_twice, findings.yml:222 push_none, audit.yml:40 msg_reproduced_undated, and views/sessions/changes.yml:72 push_none under another path
  yaml load: deposit_statuses has five words, reproduced_statuses has three, and every label is non-empty
Ruling 6 (a), the history words: git diff -U0 5f58b51e6 -- src config tests | grep added comment lines
  247 lines; grep -i -w of "used to|no longer|still|previously|formerly|anymore|now|as before|always has been|always had|the step adds" finds only "A word a hub's values no longer give" in the two vocab.yml head comments, which describes a word that the merge at run time removes
HELP probe (scratch, removed), board 'projects', two projects, no session running, a = recent, b = none:
probe sessions, no session running, a recent and b none: items: [["a","recent"],["b","none"]]
probe sessions, no session running: groups: ["sessions"]
probe sessions, a session running in every folder: groups: []
probe map, no stage pick, m3 published: groups: [["stage",[["exploring",2],["published",1]]],["code",[["pending",2]]]]
rm -rf .agents/scratch; ls -a .agents -> . .. plan.yaml
```

### Verdicts

Items of the brief's "What to build", for the whole diff since the base:

- 1: holds. The yaml load shows both lists with the brief's words and labels. The `case 10` and `case 28` lines give `push_twice` and `push_none`, and `case 18 vocab choices` gives the labels. The round changed none of this.
- 2: holds. `case 18 form fields` gives `reproduced.status` before `reproduced.date`. `case 19` and `case 20` read a map with no status as no status.
- 3: holds. The case lines 13 to 16, 19, 20, 24 and 26 are identical to the report's. Verify 7 gives only facet keys. Ruling 6 (b) rewrote the head comment of `vocab-keys.ts`, and it is true of `wordsValued` (`vocab-keys.ts:125-135`). The audit head comment is true of `gaps` (`audit/projects.ts:252-270`).
- 4: holds. Cases 1, 5 to 9, 21, 25, 27 and 30 give their results (68 lines identical). The `collection/bar.ts:19-37` comment now passes the wrap check (first refuter's Standards 1, closed). The `filter-menu.ts` head comment states the rule and is true of `filterGroups:232`.
- 5: holds. The first refuter checked the `docs/decks.md`, `docs/data-map.md` and `docs/templates.md` lines. The round added `docs/data-map.md:97-98` in the form of their neighbours (comment column 27, `(by word)`).
- 6: holds. No test file is among the round's diffs, so the tests and fixtures are as the first refuter found them.
- 7: holds. The look section names views and states for cases 1, 5, 6, 9, 13, 14, 21, 24, 25 and 30, and now gives the three behaviour changes of ruling 8. One of its bullets repeats the false Sessions example (Standards 1 below).

Cases of the brief's "Cases", as the cases ruling states them. The evidence is the report's 68 lines, which the reviewer's run of its program reproduced (`diff exit 0`):

- 1: met. `case 1 groups: []`, and both cards' tags are `null`. The drawn part is for the look.
- 2: met. 'deposited', 'pending' and 'missing code', 1 each.
- 3: met. Both include lines give `["a"]`.
- 4: met. `["b"]`.
- 5: met. On the Projects board `groups` holds no Role group. The Coauthor input (collaborator and other) draws `role`.
- 6: met. The include draws the Code group with its row. With no pick, "no group".
- 7: met. The Tier group is drawn.
- 8: met. `case 8 sessions none: groups: ["code"]`.
- 9: met as ruled. The Map gives `["stage"]` and no Code group. The collection draws no `project_tier` with one tier and draws it with two.
- 10: met. `deposited` and `review-anon`. A hub that adds `archived` gets `push_twice` and no status.
- 11: met. Raised for `deposited` and `review-anon` only.
- 12: met. `r` gets `msg_reproduced_undated`. `legacy` gets nothing.
- 13: met by the helpers and by reading `CardDetails.svelte:68-79`. The drawn field is for the look.
- 14: met.
- 15: met.
- 16: met as ruled. The `no_key` sentence, the tag `depositd`, and the word listed before 'missing code'.
- 17: met.
- 18: met.
- 19: met. No facts, the facet value `__none__`, no tag.
- 20: met.
- 21: met for the search, Mine only, another group's pick and the Map's Stage pick.
- 22: met as ruled. 'deposited', 'archived', 'missing code'.
- 23: met.
- 24: met.
- 25: met. One hub of two gives `[]`, both hubs draw the group, and the Present view reaches the rule through `boardFilter` (`filter.svelte.ts:107`, read).
- 26: met.
- 27: met. `["status"]`.
- 28: met.
- 29: met.
- 30: met. Map `[]`, collection `[]`.
- Implied inputs: met. ` pending`, `constructor` and `__none__` are drawn as themselves. `__none__` is counted under 'missing code'. With no public word, Push writes no status.

### Findings

#### 1. Spec

- `docs/HELP.md:127`: "A filter group whose one value every project of the bar holds, before any filter, is not drawn while none of its values is included or excluded: Role on a board where you lead every project, Tier on a board of one tier, Sessions while no session runs. The Present view, the Map and a collection page's Projects section draw their groups by the same rule."
  - What is wrong: ruling 6 asked for the Mine only sentence at `docs/HELP.md:105` to be rewritten. The ruling's premise is wrong. Line 105 is in the Focus section, and the Focus Filter list does not use the rule: `src/lib/state/boards/focus/filter.ts` imports neither `filterGroups` nor `oneValueHeld`, and `FocusFilter.svelte:77` and `:93` draw Mine only under `named` and Role under `named && roles.length > 0`. None of these files is in the diff, so line 105 is still true. The builder did not stop on the wrong premise. It added a new bullet to the Project boards section, a line no ruling names. The rules file ("After changing a name...") allows a step to add to `docs/HELP.md` only a line Axel ruled into its brief. The builder states the deviation plainly in its second paragraph and in Round 1, ruling 6.
  - Failure scenario: HELP ships a bullet nobody ruled, and one of its three examples is false (Standards 1).
  - Verdict: none.

#### 2. Proof

- `tests/checks/source/history.test.ts:159`, verify 1: "names no package id, date or session in any comment", `Error: Test timed out in 5000ms.`
  - What is wrong: verify 1 is red. The reviewer reproduced it in the 57-file run and in a run of the file alone (`Tests  1 failed | 5 passed (6)`). The report's claim of this red reproduces, and its first line says NOT DONE, as the rules file's Report section asks. The reviewer's probe settles the content: the test's own pattern over the same 2916 files gives `probe hits: 0` and takes `probe ms: 6228`, over the 5000 ms limit. The step adds no file under `src`, `tests`, `utils` or `config` (`git status --short` shows only `M` rows there). In the reviewer's judgment, the red is the walk's run time at load average 6.87, and no line the step wrote causes it. Whether the base tree also times out is not verified.
  - Decision that rests on it: whether the step lands with this red verify line, or takes the exception round for a red verification command.
  - Failure scenario: the landing's `npm run test:quick` runs this file. If it times out there too, the landing is red with no hit in the tree to fix.
  - Verdict: none.

#### 3. Standards

- `docs/HELP.md:127`: "Sessions while no session runs".
  - What is wrong: the example is false. The Sessions facet has three values (`selectors.svelte.ts:456-460`): `live` (a session running in the folder now), `recent` (a session in the payload's two-day window, none running) and `none`. A board where no session runs, but where a project had a session in the window, holds `recent` and `none`, and its Sessions group is drawn (`probe sessions, no session running: groups: ["sessions"]`). A board where a session runs in every project's folder holds `live` alone, and no Sessions group is drawn (`probe sessions, a session running in every folder: groups: []`). The rule hides the group when every project holds one Sessions value, as case 8 states it. The other examples and the closing sentence hold:
    - Role on a board you lead: case 5.
    - Tier on a one-tier board: case 1.
    - The Present view: `filter.svelte.ts:107` calls `boardFilter`.
    - The Map: `map-bar.ts:158`, `:199`.
    - A collection's Projects section: `collection/bar.ts:322`, `:387`.
  - Failure scenario: a reader who worked in one project's folder yesterday opens a board, sees a Sessions group although no session runs, and reads it as a defect or a stale bar. The report's look bullet "Across every board: ... (for example Sessions while no session runs, ...)" carries the same example. At the look, the orchestrator expects no Sessions group, and a correct bar then reads as a failure.
  - Verdict: none.
- `src/lib/data/shapes/vocab-keys.ts:6`: "// `blocked: true`, and a field with a text narrows a map to the words whose row holds that text,".
  - What is wrong: the rules file ("What every package obeys") says a comment the step edits is rewrapped as a whole paragraph at 100 columns. This line is 97 columns, and the next word `so` fits on it at 100. A rewrap that keeps code spans whole gives "...holds that text, so". The round rewrote this paragraph under ruling 6 (b).
  - Failure scenario: the head comment keeps a line that ends short inside a sentence, which is the same defect the round closed in `collection/bar.ts`.
  - Verdict: none.
- `.scratch/migration/agents/reviews/O197-report.md`, "Round 1", ruling 7: "the git commands run are `git status`, `git diff`, `git show`, `git grep` and `git rev-parse --short HEAD` (reading only). The round's lists and outputs ... were written to the session scratchpad `/private/tmp/claude-502/.../scratchpad`, outside the worktree".
  - What is wrong: the rules file ("Where you work") names `rev-parse` among the git commands a builder never runs, and says "You write nothing outside your worktree: not the main checkout, not the user's data, not the session scratchpad." Both breaches happened in this round, after ruling 7 had noted the first build's `git archive`. `git grep` is the brief's own verify 1 and verify 7 form, so it is no breach. The report states both breaches openly.
  - Failure scenario: a builder writes outside the worktree, where the orchestrator's diff and the scratch removal do not reach. Thirteen files stood in a folder no step owns until the builder removed them, and their removal rests on the report alone.
  - Verdict: none.

#### 4. Behaviour

- none. The three changes the first refuter named (the REPRODUCED field on `none` and `legacy` projects, the two Settings, Vocabulary editors, and the deck placeholders) are now in "Host- and user-visible changes, for the look", each with its before and after (read). The `repro_tip` change is there too (ruling 2).

Closure claims of the round, each against the reviewer's own run or read:

- Rulings 1 and 2: accepted as built, and the code is unchanged (`diff -u` shows only comment lines).
- Ruling 3: the Verify 9 row now says that the base-copy run was of the unchanged test (read).
- Ruling 4: closed. The red reproduces (Proof 1), and the first line and the row say NOT DONE.
- Ruling 5: closed (the wrap check gives same).
- Ruling 6:
  - (a), (c) and (d) reproduce.
  - (b): the data-map lines are added. The three head comments are rewritten and true, with `vocab-keys.ts:6` short (Standards 2). The HELP half is Spec 1 and Standards 1.
- Ruling 7: no `git archive` and no mid-work run of the list are claimed. Standards 3 covers the new breaches.
- Ruling 8: closed (read).
- No finding was closed by removing a check.

### Declined to judge

- Whether the round's ruling 6, written by the orchestrator, counts as "a line Axel ruled into a step's brief" under the rules file: that is the orchestrator's and Axel's call. It decides whether any `docs/HELP.md` edit of this step ships, or comes to Axel as Doc text.
- The Map's start view. `oneValueFacets(items)` reads every Map item, including the terminal-stage projects the Map hides while no stage is included (`HELP.md:420`). The probe shows a Code group with the one row `pending` (2) when a hidden published project is `deposited`. This follows brief item 4 ("every project of the Map (its items, before the Stage picks)"). Whether the default terminal rule should count as a filter for the group rule is the user's call.
- Whether `tests/checks/source/history.test.ts` times out on the base tree: settling it needs a run on a tree at 5f58b51e6. No base copy holds one, and the reviewer's git is limited to three commands.
- Whether the 13 files in the session scratchpad are gone: the report gives the path cut with "...", so the reviewer cannot list it.
- `docs/data-map.md:64` ("may set these 69 keys"), which is unchanged and now further from the block's line count. The rules file bars a reviewer from raising an unchanged line of that page. The builder named it for the orchestrator to book.
- `tests/checks/diagrams/diagrams.test.ts`, which compares the committed `docs/diagrams` with the source: it is not in the brief's verify 1 list and was not run. The round changed no import, since its source changes are comment lines.
- The drawn parts of cases 1, 5, 6, 9, 13, 14, 21, 24, 25 and 30: only a page shows them, so they are left to the look at landing.
- Item 7's landing work (the research hub's manifests and `~/.oculus/views.json`): it is the orchestrator's, and the reviewer touches neither.
- The 9 skipped tests (real-hub cases): they skip without `OCULUS_TEST_HUB`, which is unset here.

Reviewer usage: ab6d4cead9164a14d, claude-opus-5-5, 242081 tokens, 61 tool uses, 709 s.

## Closed

Each finding of the first review and of the review over round 1, with how it ended.

First review:

- Spec 1 (the argument `filterGroups` takes): accepted as built, round 1 ruling 1.
- Spec 2 (`repro_tip` 'Reproduced: {0}'): accepted as built, round 1 ruling 2, with its before and after in the report.
- Proof 1 (the `config-folder.test.ts` expected keys): judged by reading, round 1 ruling 3.
- Proof 2 (the report's first line over a red row): closed in round 1, ruling 4; the report's first line now follows its run.
- Standards 1 (`collection/bar.ts` head comment wrap): closed in round 1, ruling 5.
- Standards 2 (four missing report parts): closed in round 1, ruling 6.
- Standards 3 (`git archive` and the mid-work run of the whole list): noted at landing, round 1 ruling 7.
- Behaviour 1 to 3: closed in round 1, ruling 8, each in the report's "Host- and user-visible changes".

Review over round 1:

- Spec 1 (the `docs/HELP.md` bullet no ruling of Axel's names): taken out at landing, since `agents/spec.md` lets a step write `docs/HELP.md` only for a line Axel ruled; the two lines the round added to `docs/data-map.md` (the vocab key list) are taken out for the same reason. Both texts are raised to Axel as open item 796.
- Proof 1 (`tests/checks/source/history.test.ts` timed out): the landing gate ran it; every file of the gate that failed passed on its rerun (`agents/reviews/O197-landing.md`, Verification).
- Standards 1 (the false Sessions example): the bullet is out of the landing; the text raised in open item 796 drops the example.
- Standards 2 (`vocab-keys.ts:6` ends short): rewrapped at landing as one paragraph at 100 columns, the code span `blocked: true` kept whole.
- Standards 3 (`git rev-parse` and the session scratchpad in round 1): noted in the booking; nothing written there is used.
- Declined to judge, the Map's start view counting the terminal projects it hides: raised to Axel as open item 798.
- Declined to judge, `docs/data-map.md:64` ('69 keys'): raised to Axel as open item 797.
