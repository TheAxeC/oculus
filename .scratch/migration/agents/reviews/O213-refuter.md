# Step O213 refuter report (on the worktree, base a5b67a0f6)

## Verification (rerun by the reviewer)

All commands ran from `/Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O213`.

Deposit tests of G6, G79, G156, G160 and G164 (all of them slow-tagged, run alone):
```
$ nice -n 10 npx vitest run --maxWorkers 4 --testTimeout 20000 tests/server/git/deposit/reproduced.test.ts tests/server/git/deposit/deposit-remote.test.ts tests/server/git/deposit/deposit-index.test.ts tests/server/git/deposit/deposit.test.ts tests/server/git/deposit/deposit-compare.test.ts tests/server/git/deposit/compare/checks.test.ts tests/server/git/deposit/deposit-rows.test.ts tests/routes/git/deposit.test.ts
 Test Files  8 passed (8)
      Tests  84 passed (84)
```
G164 test, verbose (vitest cuts long titles with <horizontal ellipsis>):
```
$ nice -n 10 npx vitest run --reporter=verbose --testTimeout 20000 tests/server/git/deposit/reproduced.test.ts
 <check mark> ... Set as Reproduced Commit (G164) > 'a commit held, written as its full ha<horizontal ellipsis>' 34ms
 <check mark> ... > 'a short hash, written as the full hash' 23ms
 <check mark> ... > 'a short hash several commits begin wi<horizontal ellipsis>' 37ms
 <check mark> ... > 'a commit the mirror does not hold, re<horizontal ellipsis>' 27ms
 <check mark> ... > 'a date not written as YYYY-MM-DD, ref<horizontal ellipsis>' 5ms
 <check mark> ... > 'a date of that shape that is no day o<horizontal ellipsis>' 5ms
 <check mark> ... > 'a vocabulary with no word carrying da<horizontal ellipsis>' 4ms
 <check mark> ... > 'a vocabulary with two words carrying <horizontal ellipsis>' 4ms
 <check mark> ... > 'a note of several lines, read back wi<horizontal ellipsis>' 28ms
 <check mark> ... > 'a note with spaces at its ends, writt<horizontal ellipsis>' 24ms
 <check mark> ... > 'an empty note, the key removed' 27ms
 <check mark> ... > 'a manifest with no reproduced block, <horizontal ellipsis>' 31ms
 <check mark> ... > 'a manifest with other keys and commen<horizontal ellipsis>' 34ms
 <check mark> ... > runs the project's checks again after a write that went through, and not after a refusal 51ms
 Test Files  1 passed (1)
      Tests  14 passed (14)
```
G28, G134, G160 (shown-statuses), owner tests and the manifest writer (G8):
```
$ nice -n 10 npx vitest run --maxWorkers 4 tests/state/client/held-unsaved.test.ts tests/views/shared/forms/entry-add.test.ts tests/data/sources/config/settings/shown-statuses.test.ts tests/state/sources/repositories/changes/owner-rows.test.ts tests/views/sources/repositories/owner-records.test.ts tests/server/edit/writes.test.ts tests/server/edit/lines.test.ts tests/routes/edit/write.test.ts
 Test Files  8 passed (8)
      Tests  126 passed (126)
$ nice -n 10 npx vitest run --reporter=verbose tests/state/client/held-unsaved.test.ts -t "the file a deposit action writes"
 <check mark> |unit| tests/state/client/held-unsaved.test.ts > the file a deposit action writes > answers for setReproduced the project's manifest, or no file for an action of the mirror 0ms
      Tests  8 passed | 25 skipped (33)
```
The rest of the builder's batch:
```
$ nice -n 10 npx vitest run --maxWorkers 4 --testTimeout 20000 tests/state/system/config/sparse-card.test.ts tests/server/git/deposit/zenodo-copy.test.ts tests/server/edit/writes.test.ts tests/server/edit/lines.test.ts
 Test Files  4 passed (4)
      Tests  101 passed (101)
$ nice -n 10 npx vitest run --maxWorkers 4 --testTimeout 0 tests/checks/imports tests/checks/source tests/checks/tree tests/checks/diagrams tests/checks/config/config.test.ts tests/checks/config/integrity.test.ts tests/checks/config/glyph-config.test.ts
 Test Files  17 passed (17)
      Tests  211 passed | 7 skipped (218)
```
Type check:
```
$ nice -n 10 npm run check
COMPLETED 4772 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
```
Prettier, eslint and ASCII over the 40 changed paths. The `.dot` files are left out of prettier because it has no parser for them. BSD grep has no `-P`, so perl takes its place:
```
$ ... | xargs -0 npx prettier --check     (40 paths without the .dot files)
All matched files use Prettier code style!
$ ... | xargs -0 npx eslint ; echo "eslint exit $?"
eslint exit 0
$ ... | xargs -0 perl -ne 'print "$ARGV:$.:$_" if /[^\x00-\x7F]/; close ARGV if eof'   (the 40 paths and the report)
ascii exit 0          (nothing printed)
$ LC_ALL=C perl -ne '...spec gate...' $(find src tests bin config -type f ! -name local.yml)
bfs: error: bin: No such file or directory.      (the tree has no bin folder; nothing else printed)
```
Diagrams, palette and the docs status. I recorded the docs' shasums before the run and compared them after:
```
$ nice -n 10 npm run diagrams ; echo "diagrams exit $?"
diagrams exit 0
$ nice -n 10 npm run docs:palette ; echo "palette exit $?"
palette exit 0
docs unchanged by the rerun
$ git status --short docs
 M docs/HELP.md
 M docs/diagrams/layer-server.dot
 M docs/diagrams/layer-server.svg
 M docs/diagrams/layer-state.dot
 M docs/diagrams/layer-state.svg
 M docs/diagrams/layer-views.dot
 M docs/diagrams/layer-views.svg
 M docs/diagrams/layers.dot
 M docs/diagrams/layers.svg
```
`git diff a5b67a0f6 -- 'docs/diagrams/*.dot'`: only count labels change, and no edge is added or removed. For example `"folder server/git to folder server/edit" [label="4"` becomes `[label="5"`, and `"views to state" [label="1663"` becomes `[label="1671"`.

Unused exports:
```
$ sh utils/unused-exports.sh > o213-unused.txt; diff <base>/unused-exports.txt o213-unused.txt
125c125
< src/lib/state/boards/board/index.ts: FACETS, NONE, venueText, facetHeading, valueLabel, facetValues
---
> src/lib/state/boards/board/index.ts: NONE, venueText, facetHeading, valueLabel, facetValues
```
Sizes and folders:
```
$ wc -l (largest changed sources)   849 writes.svelte.ts, 819 manifest.ts, 718 deposit-git.ts; components: 510 Graph.svelte, 436 Deposits.svelte, 395 DepositRepo.svelte
$ ls -A | wc -l   src/lib/views/boards/deposits 10, src/lib/server/git/deposit 10, tests/server/git/deposit 8, src/lib/ui/forms 10
$ sh utils/tree/folder-check.sh; echo $?   ->  folder-check exit 0
```
The commit menu, rerun by a case-run program of my own (in the session scratchpad; it imports `graph-menu.ts` through jiti and writes nothing):
```
Deposits graph: open-changes, copy-id, copy-message, detach, set-reproduced, create-branch, create-tag, cherry-pick, compare-with
Repositories graph: open-changes, copy-id, copy-message, detach, create-branch, create-tag, cherry-pick, compare-with
Deposits graph, git busy: open-changes, copy-id, copy-message, compare-with
```
The builder's lists leave out cherry-pick because it passed facts in which HEAD contains the commit. The order is the same.

The history-word grep over the added lines and the new files gives 9 hits. All are fixture dates (`2026-12-14`, `2025-01-02`, `2026-02-30`, `2026-13-01`), the variable `before`, and "made before the file is touched", which states an order of steps. None is history.

G164's text in the report is identical to the brief's. A shell comparison of the two lines printed "G164 text identical".

## Verdicts

Items of "What to build":
1. One name per project across the Deposits view: holds. `deposit-names.ts` `depositName` = `labelOf(row) || row.id`, and `depositHover` is the title where it is not empty and differs from the name. Every place on the brief's list uses it, `DepositZenodo` included, and its prop comment says so.
2. Full title on the Repositories view's project groups: holds. `owners.ts:145-153` sets `full`, `owner-rows.ts` carries it, and `FolderRow.svelte:158` passes `title={owner?.full}`. Collections and entries get `full: ''`.
3. Set as Reproduced Commit in the Deposits graph: holds. The menu run above shows the item right after Checkout (Detached), absent from the Repositories graph, and not offered while a git write is in flight. `DepositRepo.svelte:298` drops it while a deposit-route write is in flight.
4. Set HEAD as Reproduced Commit on a row: holds. `DepositList.svelte:81-88` places it after Push, or after Pull, and draws it disabled on `busy || head === undefined`.
5. The dialog: violated in one case (Behaviour 1). The rest holds: the title, the Date field as a required typed line holding `localDate(new Date())`, the Note box of several lines, Set and Cancel. `PromptField.lines` is the only change to the prompt.
6. The write: violated in one case (Spec 1). Everything else holds: the refusals and their order, `RECHECKED`, `MANIFEST_ACTIONS`, the status word read from the vocabulary, the writer's `quoted`, and the answers from the catalog.
7. The boards' filter in Show: holds by reading (`deposit-show.svelte.ts`). The look is owed.
8. The tab's count is unchanged: holds. `depositsCount` is untouched; the diff of `deposit-words.ts` changes only its head comment and adds the `localDate` re-export.
9. Words and the Help page: holds. Every new word is a catalog key, the integrity test passes, and the HELP lines match ruling 846 (3) word for word. Spec 2 covers two changed words that are not on the screen list.
10. Sizes and folders: holds (numbers above).

Cases:
- short bttd: met by reading (look owed).
- Short name equal to the title, no hover: met by reading. `depositHover` returns '' when the title equals the name; `owners.ts` sets `full: ''` when `project.title === title`.
- No short name, the title drawn with no hover: met by reading.
- Neither name, the id drawn: met by reading.
- Group by Owner: met by reading.
- The Deposits graph menu: met (menu run, and `DepositRepo.svelte:298`).
- The row menu, with and without a remote, an unmade row, disabled states: met by reading.
- Dialog for a commit whose message has three lines: partial (Behaviour 1).
- Two-line note, Set on 2026-12-14: met (G164 rows 1 and 9; the dialog by reading).
- "14-12-2026" and "2026-02-30": met (G164 rows 5 and 6).
- 7-character hash: met (row 2).
- A hash the mirror does not hold, and an ambiguous short hash: met (rows 3 and 4).
- No dated word, and two dated words: met (rows 7 and 8).
- Empty note, and "  done  ": met (rows 10 and 11).
- No `reproduced:` block, and other keys and comments: met (rows 12 and 13).
- Unsaved text of the project's `project.yml`: met (G28 row).
- Set HEAD on a commit `origin/main` lacks: met. The write is tested (the fixture mirror has no `origin/main`); the check's verdict is read in `reproduction.ts:148-153` (`isAncestor` exit 1 gives `not_held`).
- After Set, the tag and the graph mark follow: not verifiable here (the look on 8790).
- Needs attention, a Form value, and the counts: met by reading. The counts are `boardFilter` over `board(mapped)` limited to the projects of the rows the status ticks keep (`deposit-show.svelte.ts:109-114`).
- A person marked as the user, fresh tab: met by reading. `{ mine: false, ...reads.view().filter }` overrides `boardStateShape`'s `mine: z.boolean().catch(true)`. The Role submenu is drawn only when `filter.named`.
- Fresh tab: met by reading (`attention` catches to false, `filter` to `{}`).
- A row with no board item: met by reading (`:131`).
- A saved Form value no row holds: met by reading (`filterGroups` `gone` values at count 0, `filter-menu.ts:229-232`).
- Filter against mode: met by reading (separate tab keys).
- The tab's count: met by reading.

## 1. Spec

1. `src/lib/server/core/files/yaml/yaml-edit.ts:549-550` breaks screen list item 7 and item 6 ("written double quoted whether the key is new or held") in one case.
   ```
           if (sameValue(value, current)) continue;
           const out = applyOne(text, path, value, quoted.includes(field) ? QUOTE_DOUBLE : undefined);
   ```
   A field named in `quoted` whose held value already reads as the same text is skipped, so its quoting is never changed. Failure: a `project.yml` holding `commit: 3f2a...` (the full hash, unquoted) gets Set on that same commit. Status, date and note are written, and `commit` stays unquoted, against "the commit's full hash in quotes". The builder reports this as a sharp edge.
   - Reading the YAML core schema: a plain hash that would not read as text (all digits, or digits with one `e`) is not `sameValue`, so it is rewritten in quotes. The text that is left unquoted still reads as text, so G164's "written as text" holds and only the visible quoting falls short.
   - Fix: for a field in `quoted`, also write it when the held node is not a `QUOTE_DOUBLE` scalar.
   - Test: a G164 row "a manifest holding the same full hash unquoted: written double quoted".
2. Visible parts that are not on the approved screen list. The report discloses each of them; none is on items 1 to 9.
   - `config/text/views/boards/deposits.yml:42`: `none_shown: No deposit is left by what Show ticks. Tick more statuses in Show, or fewer of its other ticks.`
   - `:61`: `show_title: The rows the list shows, by their deposit status, whether they need attention, and the slices and facets of the project boards`
   - The Slices submenu is left out when the projects have no slice (`deposit-show.svelte.ts:179-182`), while item 8 lists "a submenu Slices" unconditionally.
   - Mine only is drawn disabled where every project is the user's (`:137-143`).
   - The new row item carries the glyph `done` (`DepositList.svelte:85`).

   The first two are needed, because the old sentences would be false once Show narrows by more than status. Each still needs the orchestrator's ruling at the look under the screen-list rule.
3. An unapproved script. The report says: "I made the owners.ts edit (adding the `full` field to its four record pushes) with a short python replace script rather than the Edit tool." The brief says "No script is written for this step other than the test named", and the spec counts an inline program that changes a file as a script that needs approval. I read the resulting hunks of `src/lib/state/sources/repositories/changes/owners.ts` (lines 47-54, 145-153, 162-185) whole. They add `full` to the type and to the four record pushes, and nothing else. This falls under the standing ruling "Unapproved builder scripts".
4. The commit-menu case-run program is quoted by its output alone ("with jiti, scratch script since removed"). The spec asks for "its source and its output quoted in the report, so the reviewer can run it again". My own run (above) reproduces the order.
5. The report does not state the asynchronous paths of the new action, which the spec asks for ("every asynchronous path in flight, after close, and superseded"). The dialog's yes calls `prompt(null)` and then `run(...)`, which returns `{ ok: false, output: '', error: '' }` with no words while `running` is set (`Deposits.svelte:149`). Failure: the dialog is answered while a write of this tab is in flight; it closes, the typed note is lost and no line says why. Within one tab the modal makes this hard to reach, but the report should say what the code does.
6. Paths outside the write list. The report names each with a reason, so this is for the landing's information:
   - `src/lib/server/git/deposit/compare/reproduction.ts` gains the exported `heldCommit` and `COMMIT_HASH`, so the check and the write resolve a hash one way. It is G156's code, and G156's test passes.
   - `tests/fixtures/hubs/deposit-world.ts` gains `writeCommit`, moved out of `tests/server/git/deposit/compare/checks.test.ts` because of the duplication check.
   - `docs/diagrams/*`: count labels only (Verification above).

   The brief's verify check 3 ("shows only `docs/HELP.md`") could not hold, because any added import changes the count labels. That is a wrong check in the brief, not a defect of the step.

## 2. Proof

1. `tests/server/git/deposit/compare/checks.test.ts` changed (an import replaces a local helper), but the report quotes no run of it on the unchanged tree. The spec asks for one: "a test of a behaviour the change preserves passes on both, and the report quotes those runs". It passes in the worktree (the 84-test run above). By reading, its cases are unchanged.

There are no other proof findings. The G164 test's first run (module missing) and the G28 row's first run (`expected null to deeply equal`) are quoted, and both fit the base copy: it has no `deposit-reproduced.ts`, and base `write-files.ts:257` lacks `setReproduced`. Reading the tests, each G164 row compares the whole file text or the exact refusal, the route row fails without `setReproduced` in `RECHECKED`, and the G28 row fails without the `MANIFEST_ACTIONS` entry. None would pass with its behaviour taken out.

## 3. Standards

1. `config/options/behavior.yml:1319` is a sentence the change makes false, and the report lists it as "still true":
   ```
   ... A project shows when its status is ticked, and a project with no status ...
   ```
   With Needs attention, a slice or a facet value ticked, a project whose status is ticked is hidden. Fix: carry the narrowing into that help sentence. It is one line outside the brief's `behavior.yml` line 95, and can be fixed at landing.
2. Exported types with no importer outside their own file. The spec says such an export is "removed or made local".
   - `src/lib/server/git/deposit/deposit-reproduced.ts:35` `export type ReproducedFields`
   - `src/lib/views/boards/deposits/deposit-show.svelte.ts:46` `export type DepositShow`
   - `src/lib/server/git/deposit/compare/reproduction.ts:103` `export type HeldCommit`

   `grep -rn "ReproducedFields\|DepositShow\b\|HeldCommit\b" src tests` finds each only in its own file; knip did not list them.
3. `src/lib/views/boards/deposits/DepositList.svelte:19-20`, head comment: "Set HEAD as Reproduced Commit, disabled while the mirror is on no commit". The code also disables it while a deposit-route write is in flight (`disabled: busy || head === undefined`). The comment is incomplete, not false.

## 4. Behaviour

1. The dialog's detail uses git's subject, not the first line of the message. `reproduced-prompt.ts:28` builds it from `commit.subject`. For both the log (`LOG_FORMAT = '--format=%H%x1f%h%x1f%s%x1f%aI'`, `parse.ts:41`) and the graph (`GRAPH_FORMAT ... %s ...`), that is git's `%s`. By git's documentation, the subject is the text up to the first blank line, with its line breaks joined by spaces.
   - Failure: a commit whose message is "Fix run", "add seed", "bump version" on three lines with no blank line shows "abc1234 Fix run add seed bump version". Screen list item 6 and the case ask for the first line only.
   - Not verified by a run: my attempt to make such a commit in a scratch repository was refused by the permission system.
   - Fix: take the first line of `commit.message`, which the graph commit carries (`CommitRow` copies `commit.message`). The row's HEAD path, which reads the log (`%s` only), needs that commit's message, or the first line of the subject would have to stand in.

Read and found correct, with no finding:
- Enter in the Note box starts a new line. The box is a `<textarea>` inside the form; a textarea triggers no implicit submission, and no Enter handler exists in `Prompt.svelte`, `Modal.svelte` or `TextArea.svelte` (`grep -rn "'Enter'" src/lib/ui/frame src/lib/ui/forms ...` lists only the other inputs). Focus opens on the Date field (`querySelector('input')`).
- Mine only is off on a fresh tab when a person is marked as the user.
- A short name equal to the title adds no hover, in both views.
- Show's counts are the boards' counts over the projects of the rows the status ticks keep.

The report's before-and-after list covers every other visible change I found, including the History record of the write.

## Declined to judge

- First runs on the unchanged tree of the G28 row, `checks.test.ts` and `reproduced.test.ts`. The base copy has no `node_modules` or vite configuration, and running them in the worktree would mean changing it. They are judged by reading the base copy (`ls` shows no `deposit-reproduced.ts`; `write-files.ts:257` lacks `setReproduced`).
- Behaviour 1's git subject output. Settled by a run of `git log -1 --format=%s` on a three-line commit in a scratch repository, which the permission system refused here.
- Everything a page shows: the hover on rows, the head row and the Repositories groups; the dialog's drawing and its Enter key; Show's submenus and counts; the graph mark, the row tag and the card finding after Set. All go to the look on 8790 against the screen list.

Reviewer usage: a077e71ad27337bae, claude-opus-5-5, 271259 tokens, 87 tool uses, 12m 24s.

## Closed

- Spec 1, Behaviour 1, Standards 1, 2 and 3, Spec 4, Spec 5 and Proof 1: sent to the builder in repair round 1 (`agents/briefs/O213-round-1.md`, items 1 to 8).
- Spec 3: closed under the standing ruling "Unapproved builder scripts": the breach is recorded in the booking, the builder lists the commands and their files in round 1 (item 6), and the orchestrator reads those hunks; the reviewer read the `owners.ts` hunks whole and found only the `full` field.
- Spec 6: for the landing's information; the diagrams' count labels and the two paths outside the list are kept, and the brief's check 3 was wrong in expecting only `docs/HELP.md` under `docs`.
- Spec 2: the two rewritten words (`none_shown`, `show_title`) correct sentences the step made false and are kept as a fix of delivered work; the Slices submenu left out when no project has a slice, Mine only drawn disabled where every project is the user's, and the row item's glyph are raised as open item 847.
