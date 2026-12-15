# O221 builder report

Everything in the brief is done, under the orchestrator's ruling in `agents/briefs/O221-cases.md`. The look on cases 18 to 27 is the landing's: the builder runs no page.

## Open items of the state file

`sed -n 176,189p .scratch/migration/orchestrator-state.md` prints the heading, nine empty lines and the closing paragraph; the list holds no item:

```
## Open items (only what Axel must rule on; every report tells him these in plain words, decisions first, until he has ruled)

An entry leaves this list for the closed log the moment Axel rules on it. What a review or a look found and no brief covered is not an open item: it is folded into an existing step in `plan.md` (Z468), never booked as a step of its own.
```

## The cases' first run

The unchanged tree is the worktree at main's head (`1f3d51f21`, as the brief reads it) with only the new test added.

### Cases 1 to 10: rows of the new test, run on the unchanged tree

The test is one `it` in the describe 'what a run of the deposit checks covers and what it survives' of `tests/server/git/deposit/compare/checks.test.ts`: 'checks a made deposit again with no fetch once the writes the files channel names in its code folder pause, one row per stream of messages'. Each row runs over a hub of its own (projects `one`, `two` and `bare`, `bare` pointing at a mirror that is not made), on `steppedClock` from `tests/fixtures/doubles.ts`, stepped from 0 to 25000 ms by 500 ms. The runs are read off the `deposits` channel. Each row also expects zero timers left and an unchanged `FETCH_HEAD` time.

Command: `env -u TMPDIR nice -n 10 npx vitest run tests/server/git/deposit/compare/checks.test.ts --maxWorkers=4 -t "one row per stream of messages"`. Output, as printed (glyphs named):

```
 <heavy right-pointing angle quotation mark ornament> |unit| tests/server/git/deposit/compare/checks.test.ts (7 tests | 1 failed | 6 skipped) 6985ms
     <multiplication sign> checks a made deposit again with no fetch once the writes the files channel names in its code folder pause, one row per stream of messages 6278ms

 FAIL  |unit| tests/server/git/deposit/compare/checks.test.ts > what a run of the deposit checks covers and what it survives > checks a made deposit again with no fetch once the writes the files channel names in its code folder pause, one row per stream of messages
AssertionError: expected [ { <ellipsis>(5) }, { <ellipsis>(5) }, { <ellipsis>(5) }, <ellipsis>(7) ] to deeply equal [ { <ellipsis>(5) }, { <ellipsis>(5) }, { <ellipsis>(5) }, <ellipsis>(7) ]

- Expected
+ Received

@@ -1,79 +1,44 @@
  [
    {
      "fetched": false,
      "name": "a write in a code folder, run once the quiet has passed",
      "one": {
-       "changes": 1,
-       "tag": "uncommitted",
+       "changes": 0,
+       "tag": null,
      },
-     "runs": [
-       {
-         "at": 3000,
-         "ids": [
-           "hub:one",
-         ],
-       },
-     ],
+     "runs": [],
      "timers": 0,
    },
    {
      "fetched": false,
      "name": "a message every two seconds for twenty seconds, run at each most wait",
      "one": {
-       "changes": 1,
-       "tag": "uncommitted",
+       "changes": 0,
+       "tag": null,
      },
-     "runs": [
-       {
-         "at": 10000,
-         "ids": [
-           "hub:one",
-         ],
-       },
-       {
-         "at": 20000,
-         "ids": [
-           "hub:one",
-         ],
-       },
-     ],
+     "runs": [],
      "timers": 0,
    },
    {
      "fetched": false,
      "name": "five messages inside one quiet",
      "one": {
-       "changes": 1,
-       "tag": "uncommitted",
-     },
-     "runs": [
-       {
-         "at": 5000,
-         "ids": [
-           "hub:one",
-         ],
+       "changes": 0,
+       "tag": null,
      },
-     ],
+     "runs": [],
      "timers": 0,
    },
    {
      "fetched": false,
      "name": "one message naming folders of two code folders",
      "one": {
-       "changes": 1,
-       "tag": "uncommitted",
+       "changes": 0,
+       "tag": null,
      },
-     "runs": [
-       {
-         "at": 3000,
-         "ids": [
-           "hub:one",
-           "hub:two",
-         ],
-       },
-     ],
+     "runs": [],
      "timers": 0,
    },
    {
      "fetched": false,
      "name": "a message naming only folders outside every code folder",
@@ -86,22 +51,14 @@
    },
    {
      "fetched": false,
      "name": "a message naming no folders, over a root that holds code folders",
      "one": {
-       "changes": 1,
-       "tag": "uncommitted",
-     },
-     "runs": [
-       {
-         "at": 3000,
-         "ids": [
-           "hub:one",
-           "hub:two",
-         ],
+       "changes": 0,
+       "tag": null,
      },
-     ],
+     "runs": [],
      "timers": 0,
    },
    {
      "fetched": false,
      "name": "a message with the empty root",

 Test Files  1 failed (1)
      Tests  1 failed | 6 skipped (7)
```

Row by row, on the unchanged tree:

- Case 1 (a write in a code folder): failed. No run; `one` stays `{changes:0, tag:null}`. The row expects one run at 3000 holding `hub:one`, `one` at `{changes:1, tag:"uncommitted"}` and no fetch.
- Case 2 (messages every 2000 ms from 0 to 18000): failed. No run; the row expects runs at 10000 and 20000.
- Case 3 (five messages from 0 to 2000): failed. No run; the row expects one run at 5000.
- Case 4 (one message naming two code folders): failed. No run; the row expects one run at 3000 holding `hub:one` and `hub:two`.
- Case 5 (folders outside every code folder, `projects/one` and the hub's top): matched (no run expected, none given).
- Case 6 (a message naming no folders): failed. No run; the row expects one run at 3000 holding both projects.
- Case 7 (the empty root `{ root: '', workspaces: true }`): matched (no run).
- Case 8 (the code folder of `bare`, whose mirror is not made): matched (no run).
- Case 9 (closed at 1000, before the quiet ends): matched (no run).
- Case 10 (a message published before the checks start, handed to the reader by the replay): matched (no run).

Cases 5 and 7 to 10 pass on the unchanged tree because nothing there runs the checks after a message. They are rows of the input and guard the pass-overs the change adds.

After the change, the whole file: `env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=4 --reporter=dot --testTimeout=60000 ... tests/server/git/deposit/compare/checks.test.ts ...` (verify item 4 below): passes, the new test among its tests.

### Cases 11 to 14, 16 and 17: by reading on the unchanged tree, then by a quoted run

First run on the unchanged tree, by reading: `grep -n "hub.read(\['portfolio'\]\|'files'" src/lib/server/git/deposit/compare/checks.ts` printed only

```
485:    const unread = hub.read(['portfolio'], ...
```

So no `files` message started a run of the checks for any of these cases.

After the change, a case-run program, `.agents/scratch/cases.run.ts`, ran under its own config `.agents/scratch/vitest.cases.config.ts` (include that one file, environment node). It used `TMPDIR` and `GIT_CEILING_DIRECTORIES` set to `.agents/scratch`. The program asserts nothing and prints what each case gives. Its fixture:

- One hub with the projects `one` and `two`, whose status is `deposited`, and `waits`, whose status is `pending`.
- One fetched mirror `dep` shared by all three projects.
- `steppedClock`, moved by 500 ms steps.
- Each run read off the `deposits` channel.

Command: `S=$PWD/.agents/scratch; TMPDIR=$S GIT_CEILING_DIRECTORIES=$S nice -n 10 npx vitest run --config .agents/scratch/vitest.cases.config.ts --root . --silent=false --reporter=verbose`. Output, as printed (the blank lines and the `stdout | ...` headers between blocks removed):

```
after the first run: no run
   hub:one: mark {"tag":"reproduction","changes":0} verdict {"state":"current"}
   hub:two: mark {"tag":"reproduction","changes":0} verdict {"state":"current"}
   hub:waits: mark {"tag":null,"changes":0} verdict none
case 11, a write in the code folder of a pending project: run at 3000
   hub:one: mark {"tag":"reproduction","changes":0} verdict {"state":"current"}
   hub:two: mark {"tag":"reproduction","changes":0} verdict {"state":"current"}
   hub:waits: mark {"tag":"uncommitted","changes":1} verdict none
case 12, a message while a run of every project is in flight: run at 3500, run at 6000
   hub:one: mark {"tag":"uncommitted","changes":2} verdict {"state":"behind","paths":[{"letter":"A","path":"src/later.py"},{"letter":"A","path":"src/new.py"}]}
   hub:two: mark {"tag":"reproduction","changes":0} verdict {"state":"current"}
   hub:waits: mark {"tag":"uncommitted","changes":1} verdict none
case 13, a write only inside __pycache__ of a code folder: run at 9000
   hub:one: mark {"tag":"uncommitted","changes":2} verdict {"state":"behind","paths":[{"letter":"A","path":"src/later.py"},{"letter":"A","path":"src/new.py"}]}
   hub:two: mark {"tag":"reproduction","changes":0} verdict {"state":"current"}
   hub:waits: mark {"tag":"uncommitted","changes":1} verdict none
case 14, one write heard from two roots, one inside the code folder: run at 12000
   hub:one: mark {"tag":"uncommitted","changes":2} verdict {"state":"behind","paths":[{"letter":"A","path":"src/later.py"},{"letter":"A","path":"src/new.py"}]}
   hub:two: mark {"tag":"uncommitted","changes":1} verdict {"state":"behind","paths":[{"letter":"A","path":"b.py"}]}
   hub:waits: mark {"tag":"uncommitted","changes":1} verdict none
case 17, a message whose root is a link to the hub: no run
   hub:one: mark {"tag":"uncommitted","changes":2} verdict {"state":"behind","paths":[{"letter":"A","path":"src/later.py"},{"letter":"A","path":"src/new.py"}]}
   hub:two: mark {"tag":"uncommitted","changes":1} verdict {"state":"behind","paths":[{"letter":"A","path":"b.py"}]}
   hub:waits: mark {"tag":"uncommitted","changes":1} verdict none
case 16, a deposit removed between runs, a message for its old code folder: run at 27000
   hub:one: mark {"tag":"uncommitted","changes":2} verdict {"state":"behind","paths":[{"letter":"A","path":"src/later.py"},{"letter":"A","path":"src/new.py"}]}
   hub:two: mark undefined verdict none
   hub:waits: mark {"tag":"uncommitted","changes":1} verdict none
timers left: 0
 <check mark> .agents/scratch/cases.run.ts > prints cases 11 to 17 2836ms
 Test Files  1 passed (1)
      Tests  1 passed (1)
```

What each case shows:

- Case 11 (a project whose status is `pending`, so it carries no `shipped`): one run. Its mark is read again, from `{null, 0}` to `{"uncommitted", 1}`, and it gets no verdict.
- Case 12: the program writes `src/new.py`, asks `checkAll(false)`, writes `src/later.py` and publishes a message while that run is in flight.
  - The run of every project is drawn at 3500, and the waiting run after it at 6000. The 3500 comes from the program: it moves the clock one step before the run's first push lands.
  - The waiting run reads the file written while the first run was in flight: `src/later.py` is in `hub:one`'s verdict, which now has 2 changes.
- Case 13 (a write only inside `__pycache__`): one run at 9000. `hub:two` stays at 0 changes and its verdict stays `current`.
- Case 14 (one write heard from two roots: the hub, and the code folder itself as a root naming `''`): one run, at 12000.
- Case 17 (a message whose root is a symlink to the hub): no run. `foldersNamedUnder` compares the root's spelling with `Deposit.code`'s and does not resolve links.
- Case 16 (`projects/two/project.yml` renamed away, then a message for its old code folder): one run, at 27000. It drops `hub:two`'s mark and result (`mark undefined verdict none`).

### Case 15: the brief's rule got it wrong; the ruling and the run after it

The brief's premise was that the git watcher drops `.git/objects` events. In `src/lib/server/root/watch/git.ts` at main's head, those events were dropped only from the question whether git's state must be read again (`relevant`). Every event still added its folder to the `files` window.

The first run used the case-run program `.agents/scratch/case15.ts`, run with `S=$PWD/.agents/scratch && TMPDIR=$S GIT_CEILING_DIRECTORIES=$S nice -n 10 node .agents/scratch/case15.ts`. Its fixture:

- A watched root holding a code folder of 100 files at `hub/projects/p/code`.
- A git mirror at `.oculus/deposits/dep` under the same root, as `~` holds `~/.oculus/deposits` beside a hub's code folders.

The program then writes into the mirror as the checks do: `git update-index --add` with the code folder as the work tree and a temporary index outside the root. It prints every `files` message and whether `foldersNamedUnder` reaches the code folder with it. Output on the unchanged tree:

```
== start: 1 message(s)
   root=<root> folders=[".oculus/deposits/dep/.git",".oculus/deposits/dep/.git/objects"] (2 folders) reaches code folder: false
== A: one new loose object written into the mirror: 1 message(s)
   root=<root> folders=[".oculus/deposits/dep/.git/objects",".oculus/deposits/dep/.git/objects/20"] (2 folders) reaches code folder: false
== B: update-index --add of 100 code files, new blobs into the mirror: 2 message(s)
   root=<root> folders=(no folders) reaches code folder: true
   root=<root> folders=[".oculus/deposits/dep/.git/objects",".oculus/deposits/dep/.git/objects/2a",".oculus/deposits/dep/.git/objects/59",".oculus/deposits/dep/.git/objects/ba"] (8 folders) reaches code folder: false
== C: the same update-index again, every blob already held (freshened only): 1 message(s)
   root=<root> folders=(no folders) reaches code folder: true
```

What this shows:

- A run of the checks writes objects into more than 64 object folders. The git watcher then publishes a whole-root message `{ root }`, and that message reaches every code folder under the root.
- Freshening objects git already holds does the same (phase C).
- With `~` a workspace root, every run of the checks would therefore start the next run three seconds later, without end.

The orchestrator's ruling (`O221-cases.md`): option (a).

- The git watcher leaves out of the `files` window every event whose path runs through a `.git/objects` folder, at any depth below the root.
- The git re-read and `touch` stay as they are, and the comments are rewritten.
- Case 15 is checked by this program, rerun after the change. No test is kept for it, and the program is deleted after the run.

The rerun after the change, same command, same program (it imports `foldersNamedUnder` from `paths.ts` and also prints whether a message names `.git/objects`):

```
== start: 0 message(s)
== A: one new loose object written into the mirror: 0 message(s)
== B: update-index --add of 100 code files, new blobs into the mirror: 0 message(s)
== C: the same update-index again, every blob already held (freshened only): 0 message(s)
```

By reading, the checks write in three places:

- Objects, into the mirror's `.git/objects`, which the window now leaves out.
- A temporary index under the system temporary folder, outside every root.
- The results file under `~/.oculus`, which holds no code folder.

So a run of the checks gives no message that reaches a code folder.

### Case 2: the ruling

The ruling's text replaces the brief's: "Messages for one project every 2000 ms of the fake clock, from 0 to 18000: one run at each most wait while the messages go on (at 10000 and at 20000), and one after the last message's quiet only when that quiet ends before the next most wait; never one per message."

The row publishes at 0, 2000, ..., 18000 and expects runs at 10000 and 20000. The last message's quiet would end at 21000, after the most wait that started at 10000 has already run the check at 20000. So no third run comes.

### Cases 18 to 27: by reading the unchanged views

- Case 18: `Deposits.svelte`'s toolbar held New Deposit, Fetch All, Toggle Filters, Show and then `ViewTools`. At a narrow width its overflow popover held the four as well.
- Case 19: the DEPOSITS head drew its name and count, and nothing else.
- Case 20: Show was a text button "Show" whose hover was `deposits.show_title`, "The rows the list shows, by their deposit status and whether they need attention".
- Cases 21 and 22: with no row left, an `Empty` sentence replaced the whole list, so no DEPOSITS section was drawn.
- Case 23: no control on the head.
- Case 24: the toolbar drew Fetch All and `ViewTools`.
- Case 25: Fetch All turned while `pressed || checking()`.
- Case 26: the head had no tab stops.
- Case 27: before the change, a save in a code folder changed nothing on the row until the next run (start, automatic fetch, Fetch All, or an action on the deposit).

## DONE / NOT DONE

Every check below was run from the worktree's root after the last change.

| Item | State | Command and output |
| --- | --- | --- |
| Part A, items 1 to 5 | DONE | the new test passes (item 4 below); `cases.run.ts` and `case15.ts` printed what is quoted above |
| Part A, item 6 (helpers moved to `paths.ts`, `files-named.ts` deleted) | DONE | `grep -rn "files-named\|answers/files" src tests config docs README.md utils` printed nothing |
| Part A, item 7 (sentences on when the checks run) | DONE | read; `docs/HELP.md:153` is in "Doc text" |
| Ruling, case 15 (git.ts) | DONE | `case15.ts` after the change: 0 messages in every phase |
| Part B, items 8 to 15 | DONE | read; `git grep -n show_title` hits only ledger files under `.scratch/` (briefs and reviews of O214, O219 and O221) |
| 1. prettier and eslint | DONE | `xargs npx prettier --check < files.lst`: `All matched files use Prettier code style!` and `prettier exit=0`; `xargs npx eslint` over the non-yml files: no output, `eslint exit=0` |
| 2. ASCII gate | DONE | the rules file's `perl` line over the 24 changed files: no output, `ascii exit=0` |
| 3. `npm run check` | DONE | `COMPLETED 4801 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`, `check exit=0` |
| 4. the fifteen test files of the brief and the ruling | DONE | see the note below the table |
| 4. `sh utils/tree/folder-check.sh` | DONE | no output, `folder-check exit=0` |
| 5. other tests importing a changed module | DONE | 52 files with `--testTimeout=60000`: `Test Files  52 passed (52)`, `Tests  534 passed (534)` |
| 6. unused exports | DONE | `sh utils/unused-exports.sh` printed 330 lines and the base list has 330; `diff .agents/scratch/unused-exports-base.txt .agents/scratch/unused-now.txt` printed nothing, `diff exit=0` |
| 7. diagrams | DONE | `npm run diagrams`: `diagrams exit=0`; `npx vitest run --testTimeout=60000 tests/checks/diagrams/diagrams.test.ts`: `Test Files  1 passed (1)`, `Tests  47 passed (47)` |
| 8. grep of item 8 | DONE | every hit read; the sentences made false are rewritten (list below); `docs/HELP.md:153` is in "Doc text" |

The ASCII gate command, in full: `LC_ALL=C perl -ne 'my $l = $_; $l =~ s/\xC3[\x80-\xBF]//g if $ARGV =~ m{^config/}; print "$ARGV:$.:$_" if $l =~ /[^\x20-\x7E\n]/; close ARGV if eof' <the changed files>`.

Item 4 was run twice in the last round:

- With the default timeout: `Test Files  4 failed | 11 passed (15)`, `Tests  5 failed | 125 passed | 2 skipped (132)`. Every one of the five failures was `Error: Test timed out in 5000ms.`:
  - `catalog-file-keys.test.ts`
  - `history.test.ts`
  - two tests of `deposit-rows.test.ts`
  - the existing test 'gives each row its verdict and its finding, and keeps the results in the results file' of `checks.test.ts`
- Rerun with `--testTimeout=60000`, as the brief allows: `Test Files  15 passed (15)`, `Tests  130 passed | 2 skipped (132)`.

The two skipped tests are the `it.skipIf(!REAL.asked)` cases of `config-folder.test.ts` (lines 534 and 710), which run only when the real hub is asked for.

Earlier in the same round, `diagrams.test.ts` was run with the default timeout and gave two `Test timed out in 5000ms.` failures. The run in the table, with `--testTimeout=60000`, passes.

The 52 files of item 5 were found with `grep -rlE "<module>(\.ts|\.svelte)?['\"]" tests` for each changed module and for `files-named`. From that list, the tests already run in item 4, the fixtures and the tree checks were taken out, and `tests/server/root/watch/settings-watch.test.ts` (which builds `watchGit`) was added:

- `tests/data/helpers/hub-names.test.ts`
- `tests/routes/docs/memories.test.ts`, `primary-key.test.ts`, `wallpaper.test.ts`
- `tests/routes/files/fs.test.ts`
- `tests/routes/git/clone.test.ts`, `credentials.test.ts`, `untracked.test.ts`
- `tests/routes/hubs/hub-routing.test.ts`, `make.test.ts`
- `tests/routes/machine/commands.test.ts`, `cpp.test.ts`, `debug.test.ts`, `schedules.test.ts`
- `tests/routes/sessions/website.test.ts`
- `tests/server/accounts/connect/account-rows.test.ts`, `accounts.test.ts`, `oauth.test.ts`
- `tests/server/accounts/mail/routes.test.ts`
- `tests/server/files/open-files.test.ts`
- `tests/server/git/clone-exclude.test.ts`, `clone.test.ts`, `folder.test.ts`, `refs/cherry-pick.test.ts`
- `tests/server/git/deposit/compare/code-tree.test.ts`
- `tests/server/git/deposit/deposit-commit.test.ts`, `deposit-index.test.ts`, `deposit-remote.test.ts`, `deposit.test.ts`
- `tests/server/machine/apps/tools/terminals/terminals-page.test.ts`, `tests/server/machine/apps/tools/workspace.test.ts`
- `tests/server/machine/apps/watch-no-primary.test.ts`
- `tests/server/machine/hpc/submit-files.test.ts`
- `tests/server/machine/pty/agent-pane.test.ts`, `channel-resize.test.ts`, `channel.test.ts`, `ended.test.ts`, `pane-screen.test.ts`, `sessions.test.ts`
- `tests/server/machine/runs/schedules/approval.test.ts`, `file.test.ts`, `record.test.ts`, `run.test.ts`, `watch.test.ts`
- `tests/server/root/eslint-switch.test.ts`, `vite-restart.test.ts`, `watch/settings-watch.test.ts`
- `tests/state/client/held-unsaved.test.ts`
- `tests/state/sessions/served-roots.client.test.ts`, `terminal/grid-size.test.ts`
- `tests/state/system/deposit-route.test.ts`
- `tests/ui/controls/editor/lsp-transport.test.ts`

The sentences rewritten for item 8 are in:

- `checks.ts` (head comment)
- `deposit-git.ts:39-46`
- `server-context.ts:216-220`
- `config/options/behavior.yml:95`
- `paths.ts` (head comment)
- `Deposits.svelte` (the toolbar paragraph and the limited tab's sentence)
- `DepositList.svelte` (head comment)
- `deposit-show.svelte.ts:1-3`
- `TreeItem.svelte:26-28`
- `TreeSection.svelte:42-44`
- `git.ts` (head comment and `heard`)

Every other hit stays true. Among them: `deposit-routes.ts`, `mirror-root.ts`, `autofetch.ts`, `git-start.ts`, `deposit.svelte.ts:74`, `deposit-words.ts`, `Section.svelte:12-14`, `config/text/views/boards/deposits.yml:28,35`, `config/text/server.yml:469`, `docs/HELP.md:150` and `:215`, `docs/templates.md:394-422` and `docs/data-map.md:144`.

`npm run diagrams` rewrote ten files under `docs/diagrams/`, each by its counts or line numbers only:

- `channels.dot` and `.svg`: `present.svelte.ts:510` and `:513` become `:509` and `:512`.
- `layers.dot` and `.svg`: `server to data` goes from 706 to 707.
- `layer-server`, `layer-state` and `layer-views` `.dot` and `.svg`.

## Files with line counts

From `wc -l` after the last change; changes from `git diff --numstat`.

| File | Lines | Change |
| --- | --- | --- |
| `src/lib/server/git/deposit/compare/checks.ts` | 599 | +91 -1 |
| `src/lib/data/helpers/files/paths.ts` | 362 | +94 -5 |
| `src/lib/state/shared/answers/files-named.ts` | deleted (85 at HEAD) | -85 |
| `src/lib/server/root/watch/git.ts` | 845 | +45 -25 |
| `src/lib/server/git/deposit/deposit-git.ts` | 734 | +10 -9 |
| `src/lib/server/root/process/server-context.ts` | 237 | +2 -1 |
| `src/lib/state/life/present.svelte.ts` | 848 | +1 -2 |
| `src/lib/state/sessions/latex/latex.svelte.ts` | 735 | +1 -2 |
| `src/lib/state/sessions/terminal/commands.svelte.ts` | 876 | +1 -1 |
| `src/lib/state/sources/files.svelte.ts` | 158 | +1 -2 |
| `src/lib/state/system/deposit.svelte.ts` | 536 | +1 -1 |
| `src/lib/state/system/docs.svelte.ts` | 416 | +1 -1 |
| `src/lib/state/system/machine/debug/debug.svelte.ts` | 842 | +1 -2 |
| `src/lib/ui/tree/TreeItem.svelte` | 486 | +2 -1 |
| `src/lib/ui/tree/TreeSection.svelte` | 124 | +2 -1 |
| `src/lib/views/boards/deposits/Deposits.svelte` | 511 | +63 -70 |
| `src/lib/views/boards/deposits/DepositList.svelte` | 243 | +32 -2 |
| `src/lib/views/boards/deposits/DepositTools.svelte` | 100 | new |
| `src/lib/views/boards/deposits/deposit-show.svelte.ts` | 216 | +3 -3 |
| `config/catalogs/glyphs.yml` | 286 | +2 |
| `config/catalogs/icons.yml` | 285 | +2 |
| `config/options/behavior.yml` | 2205 | +1 -1 |
| `config/text/views/boards/deposits.yml` | 94 | -1 |
| `tests/server/git/deposit/compare/checks.test.ts` | 870 | +225 -5 |
| `tests/fixtures/doubles.ts` | 158 | +53 -5 |
| `docs/diagrams/*` (10 files, generated) | as `npm run diagrams` writes them | 40 changed lines each way |

Every `.ts` file is at or under 880 lines, and every component at or under 520. No changed file is listed in `utils/tree/size-allow.txt` (grep over it for each changed path printed nothing). `src/lib/data/helpers/files/` keeps its ten entries (no file added; the moved code went into `paths.ts`).

The edits to existing test code, from `git diff tests/`:

- `checks.test.ts`, `beforeAll`:
  - Before: `dir = scratchDir('oculus-deposit-checks-');`
  - After: `dir = realpathSync(scratchDir('oculus-deposit-checks-'));`, with a comment saying a published `files` message then names a folder as `Deposit.code` does.
- `checks.test.ts`, `ownHub`:
  - Before: `function ownHub(name: string, projects: readonly string[]): WriteTarget`
  - After: it takes a third parameter `repos: Readonly<Record<string, string>> = {}`, and each project's manifest gets `repo: repos[project]`. Its doc comment names the mirror `repos` names.
  - Existing callers pass two arguments and get what they got before.
- `checks.test.ts`, head comment: a new paragraph on the `files` streams.
- `checks.test.ts`, imports: `realpathSync` and `statSync` are added to the `node:fs` import; `DepositMark` and `FilesPayload` to the type import; `steppedClock` from the fixtures.
- `tests/fixtures/doubles.ts`:
  - The head comment names `steppedClock` beside `manualClock`.
  - New: the `SteppedClock` type and `steppedClock()`. Its doc comment says how it differs from `manualClock`: it holds a time the test moves forward, where `manualClock` holds none and runs every scheduled call at a tick.

No existing assertion changed.

## Judgment calls

1. **Show's stand-in glyph.** `show_statuses` takes the ASCII stand-in `"=v"`. Before it was added, `grep -cF ': "=v"' config/catalogs/glyphs.yml` printed 0, and `grep -nF '"=v"'` and `grep -nF "'=v'"` over the file printed nothing.
2. **The two waits as options.** The quiet and the most wait are the options `quiet?: number` and `mostWait?: number` of `DepositChecksOptions`, named as `lockWait` is. They default to `QUIET_MS = 3000` and `MOST_WAIT_MS = 10_000`.
3. **What a message is matched against.** The kept code folders are those of the rows the last run read that have a made mirror and that `hasDeposit` holds for, built in `run()` from the same `mirrors` map the marks are read from.
4. **Fetch All on the head is drawn `compact`.** The brief says a head's control is `compact`. In a tab limited to one project, the toolbar's Fetch All keeps `small`, as before.
5. **The empty sentence is wrapped in `<li role="none">`.** The sentence for a list with no row is drawn inside the section's list (a `ul`), so it stays valid list markup with no list item read out. The look on landing confirms how it draws.
6. **Choosing the empty sentence.** The derived value `none` picks it by the same conditions as the code it replaces:
   - `deposits.empty` when no deposit exists;
   - `repositories.all_closed` when rows are left but all of them are closed;
   - otherwise `deposits.none_shown`, or `deposits.none_shown_hidden` when the filter bar is hidden.
7. **A tab limited to one project.** It keeps its two sentences in place of the list (`deposits.project_gone` and `repositories.all_closed`), as before. Item 11 covers only a tab of every deposit, and the screen list says "as now" for a tab opened for one project.
8. **`inObjectStore` in git.ts.** It is a module-level function in `git.ts`, splitting the path on `/` and `\`, so a Windows path from `fs.watch` is matched too. It drops an event whose path runs through `.git/objects` at any depth, the folder `.git/objects` itself included.
9. **The comment reflow in deposit-git.ts.** The paragraph at `deposit-git.ts:39` was rewrapped as a whole at 100 columns, so the edit reaches past line 41 (to line 46) by reflow only.
10. **The moved helpers are unchanged.** The private helpers moved into `paths.ts` unchanged (`segments`, `holds`, `resolved`, `folderOf`, `namedFolders`). No name collides with a `paths.ts` function (`npm run check` and eslint pass).
    - None replaces a `paths.ts` function. The nearest, `foldedPath`, splits on `/` only and adds a leading `/`, while `segments` and `resolved` also read `\` and answer without a leading `/`. They answer differently for `a\b` and for a relative path, so their answers are not the same for every input.
11. **The case-2 row.** It publishes from 0 to 18000, as ruled.
12. **How `steppedClock.advance` runs timers.** It runs the due timers in due order, setting the time to each timer's due time before running it. A timer set at 2000 for 3000 ms therefore runs at 5000, not at the end of the step.

## Visible changes, before and after, for the look

### Part B, in the Deposits view

**Case 18. Toolbar of a tab listing every deposit, at about 285 px.**
- State: open the Deposits view from the Explorer page and narrow the pane to about 285 px.
- Before: New Deposit, Fetch All, Toggle Filters, Show, View as List/Tree and `...`; the overflow popover held the four as well.
- After: View as List/Tree and `...` only. The `...` menu holds Pull, Push, Fetch, Sync, Publish Branch, the stashes, the tags, and Reopen Closed Repositories while a row is closed. It holds no Fetch All, no Toggle Filters, no Show and no status ticks.

**Case 19. The DEPOSITS header.**
- State: the same tab, with the pointer away from the header; then fold the section and look again.
- Before: the name and the count.
- After: the name and the count, then four icon buttons, drawn at full strength whether the section is open or folded:
  - New Deposit (`+`);
  - Fetch All (the fetch icon), its hover "Fetch every deposit with a remote, then read the tag of every row again";
  - Toggle Filters (the sliders icon);
  - Show (the list-filter icon).

**Case 20. Show.**
- State: hover Show, then open it.
- Before: a text button "Show", its hover "The rows the list shows, by their deposit status and whether they need attention".
- After: an icon button whose hover and accessible name are "Show". Its menu holds the status ticks and Needs attention, as before.

**Case 21. No row left.**
- State: a fresh tab, no row chosen, the filter bar hidden, every status unticked in Show.
- Before: the sentence "No deposit is left by what Show ticks and the filter bar keeps. Tick more statuses in Show, untick Needs attention, or press Toggle Filters and clear the filters." in place of the list, with no header.
- After: the DEPOSITS header with its four buttons and the count 0, and the same sentence under it. Ticking a status back in Show brings the rows back.

**Case 22. Every row closed.**
- State: close every row.
- Before: the sentence of `repositories.all_closed` in place of the list, with no header.
- After: the header with its four buttons and the count 0, and the same sentence under it. Reopen Closed Repositories shows as the toolbar's button and in its `...` menu.

**Case 23. A narrow pane.**
- State: narrow the pane to about 200 px.
- Expected: the header's name gives way to the four buttons, as a head's name does, and no button is cut.

**Case 24. A tab opened for one project.**
- State: open the Deposits tab from a project card.
- Before and after: the toolbar draws Fetch All, View as List/Tree and `...`. The header draws no button.

**Case 25. Fetch All turning.**
- State: press Fetch All on the header; separately, save a file in a deposited project's code folder.
- After: Fetch All turns until the run of the checks ends. After the save it also turns, a few seconds later, while the check after the save runs.

**Case 26. Keyboard focus on the header.**
- State: put the focus on the DEPOSITS head row and press Tab; then put it on a deposit's row and press Tab.
- After: from the head row, Tab moves through New Deposit, Fetch All, Toggle Filters and Show, in that order. From a deposit's row, they are not tab stops.

### Part A, the check after a write

**Case 27. A save in a code folder, on 8790.**
- State: edit and save a file in a deposited project's code folder.
- Before: the row's count and tag changed only at the next run (start, automatic fetch, Fetch All, or an action on the deposit).
- After: within about three to five seconds the row's count goes up and the tag "changes not committed" appears. The mirror's `FETCH_HEAD` time is unchanged. With the edit put back, the next check after the save returns the row to its earlier count and tag.

### The git watcher's `.git/objects` events, by the ruling

1. **A folder inside `.git/objects` in the Files view.**
   - State: open a repository's `.git/objects` folder, or a folder under it, in the Files view with hidden folders shown, then run a git command that writes objects (a commit, a fetch).
   - Before: the listing refreshed.
   - After: it is not refreshed by those writes, and shows new objects only when it is read again. The same holds for the `.git` folder's listing when `.git/objects` itself is created, since that event runs through `.git/objects`.
2. **Large object writes no longer reach every follower.**
   - State: a pull, a fetch or a run of the deposit checks that writes into more than 64 object folders under a workspace root.
   - Before: the watcher sent a whole-root `files` message. Every follower of the channel treated every folder of that root as changed (the Files view, the Changes group, LaTeX, Present, Debug, the docs reader and the deposit checks).
   - After: no such message is sent. The writes git's index, refs or work tree make in the same change are still heard and still announce it.

## Anything in the brief that was wrong or impossible

1. **Case 15's premise.** The brief said the git watcher drops `.git/objects` events, citing the `git.ts` head comment ("`.git/objects` is dropped with them"). That was true only for the question whether git's state is read again; the `files` window took every event. The first run above shows the effect: a whole-root message after a run's object writes, reaching every code folder. Ruled option (a), built, and rerun with 0 messages.
2. **Case 2's expected runs.** Case 2 as the brief wrote it ("for 20000 ms ... one after the last message's quiet") gave runs at 10000 and 20000 and no third run. Ruled as quoted above.
3. **Timeouts in verify item 4.** Several tests of item 4 do not finish within the default 5000 ms under the load of fifteen files at four workers. Item 4 allows the `--testTimeout=60000` rerun, and its output is quoted.

## Doc text

`grep -n "the checks also run at start" docs/HELP.md` prints:

```
153:- Pull, stashes, tags, branches and worktrees act on the mirror only; a commit on a mirror is made and sent through the deposit's own route: Commit and its list, Sync Changes, Publish Branch, the Graph's Push and Publish Branch, Continue of a rebase, and the `...` menu's Push, Sync, Publish Branch and Push Tags. Check Deposits fetches every mirror with a remote, then compares what each code folder would ship with `origin/main` and the project's `reproduced.commit` with the deposit; the checks also run at start and after each automatic fetch, and a hub turns them off with `audit: { deposit_freshness: false }`.
```

Replacement line:

```
- Pull, stashes, tags, branches and worktrees act on the mirror only; a commit on a mirror is made and sent through the deposit's own route: Commit and its list, Sync Changes, Publish Branch, the Graph's Push and Publish Branch, Continue of a rebase, and the `...` menu's Push, Sync, Publish Branch and Push Tags. Fetch All, on the DEPOSITS section's header, fetches every mirror with a remote, then compares what each code folder would ship with `origin/main` and the project's `reproduced.commit` with the deposit; the checks also run at start, after each automatic fetch, and a few seconds after the writes to a file of a project's code folder pause, that last run with no fetch, and a hub turns them off with `audit: { deposit_freshness: false }`.
```

The same line names a control "Check Deposits", which nothing draws: `grep -rn "Check Deposits" src config --exclude=local.yml` printed nothing, and the control is `deposits.fetch_all`, "Fetch All". The replacement line names it Fetch All.

No other line of `docs/HELP.md` is made false. `docs/HELP.md:150` ("the project boards' filter bar under the toolbar", "Toggle Filters, left of Show") stays true: the bar is still drawn under the toolbar, and Toggle Filters sits left of Show on the header. `docs/HELP.md:215` ("then runs the deposit checks") stays true.
