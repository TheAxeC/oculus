# Step O210 refuter report (on /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O210, base 3148ec42e)

A page this report cites (the rules file, a standard, a skill's text) is named with its section, never with a line number, since a page's lines move and a section's name does not. A finding in code keeps its `file:line`.

The report is written in the rules file's character set. A character outside it in a quoted line is written by its name in angle brackets, such as `<tab>` or `<em dash>`.

## Verification (rerun by the reviewer)

All commands ran from the worktree root, in the foreground. The ASCII gate ran without `bin`, which the worktree does not hold.

```
$ env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=4 --reporter=dot tests/state/sources/repositories/changes/untracked.test.ts tests/views/shared/changes/untracked-writes.test.ts tests/data/sources/config/settings/settings.test.ts tests/server/git/folder.test.ts tests/state/sources/repositories/changes/limited.test.ts tests/views/sources/repositories/open-version.test.ts
 Test Files  6 passed (6)
      Tests  152 passed (152)

$ xargs nice -n 10 npx prettier --check < <the 36 changed files, .scratch, .dot and .svg left out>
All matched files use Prettier code style!

$ grep -E '\.(ts|svelte)$' <changed list> | xargs nice -n 10 npx eslint; echo "eslint exit: $?"
eslint exit: 0            (no other output)

$ LC_ALL=C perl -ne 'my $l = $_; $l =~ s/\xC3[\x80-\xBF]//g if $ARGV =~ m{^config/}; print "$ARGV:$.:$_" if $l =~ /[^\x20-\x7E\n]/; close ARGV if eof' $(find src tests config -type f ! -name local.yml); echo "gate exit: $?"
gate exit: 0              (no output)
$ the same perl over docs/HELP.md and .scratch/migration/agents/reviews/O210-report.md
(no output)

$ nice -n 10 npm run check
COMPLETED 4759 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS

Commands the report quotes as evidence, rerun:

$ env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=4 --reporter=dot tests/checks/source/keys.test.ts tests/checks/config/setting-findings.test.ts tests/data/sources/config/settings/settings.test.ts tests/server/accounts/connect/git/routes.test.ts tests/server/git/folder.test.ts tests/state/sources/repositories/changes tests/state/system/refactor-preview.test.ts tests/state/workbench/count-row.test.ts tests/views/shared/changes tests/views/sources/repositories/diff/diff-read.test.ts tests/views/sources/repositories/merge/merge-reads.client.test.ts tests/views/sources/repositories/open-version.test.ts
 Test Files  16 passed (16)
      Tests  205 passed (205)          (matches the report)

$ env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=4 --reporter=dot tests/routes/git
 Test Files  6 passed (6)
      Tests  111 passed (111)          (matches the report)

$ nice -n 10 sh utils/unused-exports.sh > <scratchpad>/o210-unused.txt; diff ../migration-O210-base/unused-exports.txt <scratchpad>/o210-unused.txt
216c216
< src/lib/views/shared/changes/groups/change-menu.ts: CHANGE_OPEN_CHANGES, ..., CHANGE_REVEAL
> src/lib/views/shared/changes/groups/change-menu.ts: CHANGE_OPEN_CHANGES, ..., CHANGE_REVEAL, askTrash
270c270
< src/lib/server/root/context.ts: OculusRequest, ContextDependencies
> src/lib/server/root/context.ts: ContextDependencies          (matches the report)

History-word grep over added lines and new files (before|used to|no longer|still|...|G13|2026):
hits are "before" in time-order sentences, vitest's beforeAll, and the test title '... its finding (G13)' (an entry id, which the tree's test titles carry, as G109 in guarded.md shows; not a package id). Matches the report.

wc -l of every changed src and tests file: matches the report's counts (change-menu.ts 523, Diff.svelte 519, Repositories.svelte 511, repositories.svelte.ts 718, untracked.ts 58, untracked-writes.test.ts 503, and the rest).
Folder items: src/lib/state/sources/repositories/changes 4, tests/state/sources/repositories/changes 3, tests/views/shared/changes 3, src/lib/data/sources/config/settings 10 (unchanged count), src/lib/state/sources/repositories 10 (unchanged count).

$ ls -a .agents
plan.yaml                                        (matches the report: .agents/scratch is gone)

Further read-only checks run by the reviewer:
$ env -u TMPDIR nice -n 10 npx vitest run ... tests/checks/tree/boundaries.test.ts tests/checks/tree/size.test.ts
 Test Files  2 passed (2) / Tests 21 passed (21)
$ env -u TMPDIR nice -n 10 npx vitest run ... tests/checks/tree/duplication.test.ts
 Test Files  1 passed (1) / Tests 18 passed (18)
$ env -u TMPDIR nice -n 10 npx vitest run ... tests/server/git/git-ops.test.ts   (the one test file that calls commitDiff and fileDiff)
 Test Files  1 passed (1) / Tests 17 passed (17)
```

## Verdicts

Items of the brief's "What to build", in its numbering:

- A: holds. `config/defaults/behavior.yml` gains `untracked_changes: mixed` and a comment line per value; `config/options/behavior.yml` gains the Git row, `control: choice`, `options: [mixed, separate, hidden]`, a help naming each value; `untrackedChanges` in `files.ts:219-231` reads through `settingReader` and is registered in `problems.ts:69`. Point (a): the reader does not return null for a word outside the three. `settingReader`'s `leaf` (`reader.ts`, the `leaf` closure) checks the value against the entry's choice options, records the problem and answers the entry's default; the row 'purple, the default with the finding naming the key and the three values' (settings.test.ts) asserts `mixed`, the problem `git.untracked_changes: choice`, and the finding text "git.untracked_changes must be one of mixed, separate, hidden", and it passes in the run above. Null comes only from the `catch` (no catalog yet: the row 'no catalog yet, null' with `{}`) or from `isUntrackedChanges` when the catalog's options list a word the type lacks, which the shipped catalog does not. The page reads null as `separate` (`shownChanges`, untracked.ts:37), which is the state as sent until the config channel's first message lands, the same rule `fileIconAtArrow` (files.ts:147-161) follows. Read again with no reload: every reader is a `$derived` over `selectors.configMap()`.
- B: holds. `shownChanges` (untracked.ts:36-46) gives the three shapes; it is applied after `limitedGit` (Repositories.svelte `shownOf`, diff-read.ts:173,178, GroupList.svelte:161 over the `git` the tab hands it) and never inside `changeGroups`, `changeGroupRows` or `repositoryKeyRows`; `deposit-rows.ts`, `decorations.ts` and `file-git.ts` are not in `git status --short`. Point (b): under mixed the joined `unstaged` holds at most 200 + 200 entries and `held.changes` is the sum, so `cutGroups(shown)` (repositories.ts:494-503) names `changed` when either list was cut, which draws the cut notice on Changes and leaves its head count as the listed length; `listedCount(shown, folder)` is null in a limited tab while either list is cut; the commit box blocks a limited tab's commit on `cutGroups(shown)` (CommitBox.svelte:157), so under mixed either cut blocks and under hidden only a cut of the changed list blocks, which matches what each value's commit stages. The uncut reads still start on the state as sent (`uncut-reads.svelte.ts:84`, `wantsUncut(git)`), so under hidden a cut of the untracked list alone still triggers a read whose new files are then hidden (a wasted read, no wrong result). Once the read lands, `limitedGit` sets each count to its list length, and the joined list holds both kinds in full. The head's writes read the split as sent (`headOf`, GroupList.svelte:208-210).
- C: holds. `rowGroup` and `letter` (ChangeRow.svelte:122-124) draw U in `scm-added` (repositories.ts:515) in Changes only; the hover title adds `repositories.open_new_title`; the press and the menu's opens use `acts`; Cmd+Enter routes through `pathGroup` in Repo.svelte:199-200 and ChangesSection.svelte:94-97; Stage goes through `stageParted` (one write), Discard through `askDiscardParted` (change-menu.ts:235-269). Point (c): a selection of both kinds asks one question, "Throw away the change to 1 changed file and move 1 new file to the Trash?" with the detail `git.discard_mixed_detail` and the default yes label `ui.confirm_ok`; a yes runs `revertThenTrash` (change-menu.ts:220-226), which reverts first and trashes only when the revert answered true. A refused revert trashes nothing, the store says git's refusal (`send`, repositories.svelte.ts:356-389), and the test row 'mixed, a selection of both whose revert git refused trashes nothing' asserts it. `send` clears the root's busy mark in its `finally` before it returns, so the trash is not refused as busy.
- D: holds. `stageHead` (change-menu.ts:300-318) sends `changed` then `untracked`, each only when its held count is above 0, the second only after the first answered true. `discardHead` (change-menu.ts:340-387) reads the lists uncut when `cutGroups(git)` holds `untracked`, asks one question, reverts and then trashes. Open Changes: `fileDiff` answers an untracked path as a new file (git-diffs.ts:292-299), and `groupList` reads the shown state (diff-read.ts:173,178). `git.discard_all_detail` stays for separate and hidden, and mixed uses `git.discard_mixed_detail`. Point (d) is under Behaviour 1.
- E: holds. `commitStage(git, folder, listing)` (limited.ts:113-132) reads the split, with untracked 0 under hidden; `actionButton(shown)` and `pending` read the shown state; `suggest` sends `untracked: false` under hidden (repositories.svelte.ts:526-529); the route's `untracked` field (git-routes.ts:339-342) reaches `commitDiff`'s new parameter, which returns the tracked diff alone (git-diffs.ts:82).
- F: holds. Under hidden `shownChanges` empties `untracked`, so every group, count, question and suggestion leaves new files out. The Files view, `file-git.ts` and `ChangesTouched.svelte` are unchanged (not in `git status --short`).
- G: holds. The new words are `git.discard_mixed_*` in config/text/views/sessions/changes.yml and `repositories.open_new_title`; keys.test.ts passes in the 16-file run.
- H: holds. `git diff 3148ec42e -- docs/HELP.md` shows the three lines word for word as part H gives them, at the places it names.
- I: holds, with Standards 1 and 2 against the tests around it. The G162 tables are in untracked.test.ts, the new describe of limited.test.ts and untracked-writes.test.ts; G104's row "a new file's row in Changes offers neither"; G13's seven rows. Point (e) follows.
  - The report names three edited existing calls.
  - limited.test.ts appears in no entry: `grep -c "limited.test.ts" .scratch/migration/agents/guarded.md` prints 0. Its two edited tests ('stages every changed and untracked path of the folder the read gave, past 200' and 'stages each whole group in a tab limited to none, counting what the channel held') belong to no entry.
  - folder.test.ts's edited test, 'commits every changed and untracked path of the folder past 200 a commit with nothing staged takes', is a G33 test. It keeps its behaviour. The report's base run says "5 failed | 1 passed (6)", and folder.test.ts is the one that passed. It passes after the change in my run.
  - open-version.test.ts (G104): the three existing rows keep their expectations. The new row's base failure is quoted ("expected [ 'Open File (HEAD)', ...(1) ] to deeply equal []").
  - settings.test.ts (G13): the seven rows' base failure is quoted.
  - limited.test.ts's two hidden rows: their base failures are quoted. Its mixed, separate and null rows pass on the base, since the base ignores the third argument and those rows describe behaviour the change keeps.
  - The two new files fail on the base with "Cannot find module ... untracked.ts".

Point (f): every component is at or under 520 lines (Diff.svelte 519, Repositories.svelte 511) and every other source file at or under 880 (largest 718). Every touched folder holds at most 10 items, and the two folders at 10 hold no new file. size.test.ts and boundaries.test.ts pass. Diff.svelte's 519 is within the limit; one more line in a later step would force a split.

Point (g): a read settles part of it. `partedPaths` puts a rename entry's `from` beside its path in `changed` (change-menu.ts:197-203). The `discard` route (git-write.ts:311-325) runs `untrackedAmong` over both paths: an untracked path in the list refuses the whole write with `server.git.not_tracked`. Otherwise it runs one `git restore -- <path> <from>` under `GIT_LITERAL_PATHSPECS` (git-write.ts:537-547), so what is sent is settled.

For the old path, which is in the index and deleted in the worktree, `git restore` brings back the index version. That is git's documented action, a judgment from git's behaviour rather than a run.

The read does not settle what git does with the new path when the unstaged rename is an intent-to-add entry: whether `restore` leaves it, empties it or refuses. A run of `git restore -- new old` on a repository after `git add -N new` and a move would settle it.

Sending `from` is not new for every caller. A Group by Owner row's paths were already `entryPaths` (owner-rows.ts:152), which carries `from`, and so were a limited tab's group writes.

Cases of the brief's "Cases":

- `git.untracked_changes` absent: met. The row 'the key missing, the entry default' answers the entry's default with no problem, and 'the shipped config, mixed' answers `mixed`.
- `purple`: met. The 'purple' row gives `mixed`, the problem, and the finding naming the key and the three values.
- `separate` (look): partial. The groups, the letter `?` and its slate tone are as on the base by reading. Some words change under separate, Spec 2. Look owed.
- `hidden`, one changed and two new: met. By the untracked.test row 'hidden takes the new files out of every list and count', `listedCount` and `changeCount` over the shown state, and the limited.test row 'hidden stages the changed files of the whole repository alone'.
- `hidden`, only new files: met by reading. `changeGroups(shown)` draws an empty Changes, the counts over the shown state are 0, and `actionButton(shown)` gives `none`, `sync` or `publish`.
- `hidden`, Suggest: met by reading of CommitBox.svelte:264-266, repositories.svelte.ts:526-529, git-routes.ts:339-342 and git-diffs.ts:82. The builder's server run is unreproduced, Proof 1.
- `mixed`, `a.ts` and `b.ts`: met. Untracked.test row 'mixed joins the new files to Changes by path, each keeping its status'.
- `mixed` (look), U in green, hover, press and Cmd+Enter: met by reading of ChangeRow.svelte:122-138,200-203, Repo.svelte:199-200 and ChangesSection.svelte:94-97. Look owed.
- `mixed`, Stage on `b.ts`: met. Row "mixed, a new file's row in Changes stages it and moves it to the Trash".
- `mixed`, Discard on `b.ts` and on `a.ts`: met. The same row, and "mixed, a changed file's row stages it and reverts it".
- `mixed`, a selection of `a.ts` and `b.ts`: met. Row 'mixed, a selection of both stages both in one write, reverts, then trashes'.
- `mixed`, folder `src/` holding both: met. Row 'mixed, a folder row holding both asks one question naming both counts'.
- `mixed`, a folder of new files only: met. Row 'mixed, a folder row holding only new files asks the Trash question alone'.
- `mixed`, Group by Owner project row: met. Row "mixed, a project row stages all of its paths in one write, a rename's both sides".
- `mixed`, nested `dir/`: met. Rows 'mixed, a nested repository is one new file the Trash takes as one item' and 'mixed, a folder row holding a changed file and a nested repository counts it as one new file'.
- `mixed`, Stage All with 250 new and 3 changed: met. Row 'mixed, both kinds: the changed group, then the new files once it answered'. That all 253 are staged rests on the server's `stageAll`, which G33's git-ops test covers.
- `mixed`, Stage All with one kind: met. Rows 'mixed, only changed files: one Stage All' and 'mixed, only new files: one Stage All of the new files'.
- `mixed`, Discard All with both kinds, only new files, and 250: met. Rows 'mixed, both kinds and the new list cut: ...', 'mixed, only new files: the Trash question'.
- `separate`, Discard All Untracked Changes with 250: met. Row 'separate, Discard All Untracked Changes with the list cut: the uncut read names and trashes all 250'.
- `mixed`, Open Changes (look): met by reading of git-diffs.ts:292-299 and diff-read.ts:173,178. Look owed. Cost under Behaviour 1.
- `mixed`, limited tab cut: met by reading of `shownChanges(limitedGit(...))` and the row 'mixed, a tab limited to a folder stages the paths it lists, both kinds'.
- `mixed`, a closed folder of new files stays closed: met by reading. `prunedCollapsed(next, shown, listed, ...)` (Repositories.svelte:258-260) counts `dir:<root>:changed:<path>` alive over the joined list.
- Setting changed from separate to mixed (look): met by reading.
  - The rows move at once: every reader is `$derived` over `configMap()`.
  - Selections of Untracked rows stop drawing at once, because change-picks.svelte.ts:49-50 keeps only drawn ids.
  - Folder folds of Untracked are pruned at the next fold toggle, as today.
  - The group fold id `untracked` is kept, as today, and the report says so as a judgment call.
  - Look owed.
- `mixed`, a conflicted file: met by reading. `shownChanges` leaves `conflicted`, and `blocked` reads `git.conflicted.length`.
- `mixed`, a renamed file: met. Row "mixed, a renamed file's row reverts it by both of its paths". What git does with an intent-to-add new path is not verifiable here (point (g)).
- `mixed`, the Deposits view (look): met by reading. deposit-rows.ts is unchanged, and the Deposits view draws no GroupList; its CommitBox has `way`, so `listing` is null. Look owed.
- `mixed` and `hidden`, the Files view (look): met by reading. decorations.ts is unchanged.
- `mixed`, a session's Changes section (look): met by reading of ChangesRepository.svelte:66-70, ChangesSection.svelte:74-97 and ChangesRepo (GroupList and CommitBox derive the shown state). Look owed.
- The Settings view's Git row (look): met by reading of the options row. Look owed.
- `mixed`, the right-click menu of a new file's row: met. Row "a new file's row in Changes offers neither" (open-version.test.ts).

## 1. Spec

1. `.scratch/migration/agents/reviews/O210-report.md`, "The cases' first run" and "Scripts that changed a file": "They were `.agents/scratch/first-run.ts` (written by a shell heredoc and edited once by an inline python3, both on that scratch file alone)".
   - What is wrong: the rules file's case-run rule says every edit to a file is made with the Edit and Write tools, and a shell redirect or an inline python3 that changes a file is a script that needs the brief's approval. The brief says "No script is written for this step ... other than a script the step builds". No line of plan.md's Rulings approves this one. The report names it, which the refute skill says does not close such a finding.
   - Failure scenario: the first-run evidence for every case on the unchanged tree (report, the block of 13 lines under "The output as printed") came from a program written by an unapproved script. Its source was never quoted and is deleted, so neither the orchestrator nor a reviewer can rerun it.
   - Disposition per the skill: raised to Axel, and that output is not used until he rules. Most of those cases also have a reading the report gives beside the output.
2. `src/lib/views/shared/changes/groups/change-menu.ts:354-356`: "if (group === 'changed' && untracked !== 'mixed') { restore(git.held.changes, t('git.discard_all_detail'), git);". Also change-menu.ts:261-266 (`files`, a rename counted once) and :309-310 (`if (held === 0) continue;`).
   - What is wrong: screen list item 6 says "under separate the view is exactly today's". Under separate the step changes visible words that no item asks for:
     - Discard All Changes' question counts `git.held.changes`, where the base counted `git.unstaged.length`, the listed length.
     - A folder row's restore question counts files with a rename once, where the base counted `paths.length`.
   - The report lists both as judgment calls with their before and after. The new counts are the more accurate ones, since `discardAll` reverts every tracked change. They are still a departure from item 6 for the orchestrator to keep or reverse.
   - Failure scenario: under separate, a repository with 250 changed files, which the channel cut to 200. The question now reads "Throw away the changes to 250 paths?" where the base read "200 paths".
   - Verdict: the case "`separate` (look)" is partial.

## 2. Proof

1. `.scratch/migration/agents/reviews/O210-report.md`, DONE rows A to F: "after-run program: ...", "scratch server run: `fileDiff b.ts unstaged: {...}`", "scratch server run `commitDiff untracked left out: {...}`".
   - What is wrong: the rules file allows a case-run program only when its source and its output are quoted in the report, so the reviewer can run it again. No source and no command line is quoted, and the files are gone, so I could not rerun them.
   - Decisions that rest on them: the DONE state of D's Open Changes and of E's Suggest under hidden, which have no test (Axel ruled them, under item 834, to be checked by reading and at the look).
   - My reading of git-diffs.ts:82 and :292-299 gives the same answers, so the items hold by reading. The quoted outputs are unreproduced.
   - Failure scenario: the orchestrator ticks D and E on outputs that cannot be reproduced. A defect in `fileSides` over a new file's answer, which the read does not exercise, would go unseen until the look.
2. Report, the row "vitest, tests of I and of every changed file": the 16-file list leaves out tests/server/git/git-ops.test.ts, the one test file that calls `commitDiff` and `fileDiff` (git-diffs.ts, a changed file).
   - What is wrong: the rules file's "Verify before you report" counts the tests that exercise the files the step changes.
   - My run of it passes (17 passed), so no defect follows from the omission. The report did not run it.

## 3. Standards

1. `src/lib/views/shared/changes/groups/change-menu.ts:404`: "export function askTrash(". The unused-exports diff adds `askTrash` (line 216).
   - What is wrong: the rules file, "The principles every package is judged on", says an export with no importer outside its own file and its tests is removed or made local. The report keeps it because tests/views/shared/changes/discard-untracked.test.ts (G33, "hands the Trash the folder's untracked paths and no other") imports it.
   - That test now exercises a helper GroupList no longer calls directly. GroupList's Discard All Untracked Changes runs `discardHead` (GroupList.svelte:225-238). The test's head comment says it covers "the paths GroupList.svelte hands to the Trash".
   - No G162 row covers `discardHead` for a limited tab's Untracked group under separate. The limited row is under mixed and on Changes, and the separate row has folder ''.
   - Failure scenario: a change to `discardHead`'s choice of paths for a tab limited to a folder under separate (a revert of `lists.untracked` to the channel's list, or to another folder's) passes the G33 test, which never calls `discardHead`.
2. `tests/state/sources/repositories/changes/limited.test.ts:114-131`, the describe 'the stage of a commit with nothing staged in a tab limited to a folder', whose two tests the step edits to pass `'separate'`.
   - What is wrong: the rules file says a test exists only as the test of one entry, and an entry keeps one test per unit. These two tests are in no entry (`grep -c` prints 0). They now repeat rows of the new G162 table for `commitStage`: 409/50 for the whole repository under separate, and the folder's 250/230.
   - The step adds the table beside them. It neither folds them into the table nor deletes them.
   - Failure scenario: `commitStage` is tested twice, once outside guarded.md. A later step that changes its plan must change both, and the unguarded copy is no entry's to keep or drop.
3. `tests/views/shared/changes/untracked-writes.test.ts:73`: "settled: () => new Promise<void>((resolve) => setTimeout(resolve, 0)),".
   - What is wrong: the rules file says a test waits on a signal (an event, a promise, a fake clock), never on a fixed sleep. This waits one timer turn and relies on every awaited mock settling in microtasks first.
   - Failure scenario: a mock that answers after a timer turn (a fetch-shaped answer) leaves the trash write unlogged when the assertion runs, and the row fails for a reason unrelated to the routing.
4. `src/lib/views/shared/changes/groups/GroupList.svelte:217-221`: "const response = await fetch(changesUrl(at, under)); const read = changesAnswerOf(response.ok, await readJson(response));".
   - What is wrong: the rules file's DRY principle (a rule exists once and is reused). This is the third copy of the uncut read, beside diff-read.ts:175-177 and uncut-reads.svelte.ts:108-109.
   - Failure scenario: a change to the uncut read's URL or answer shape must be carried to three places, and one missed copy makes Discard All count other files than the pane and the tab.
5. Report as a whole: no statement for the new key or the new asynchronous paths.
   - What is wrong: the rules file, "What every package obeys", asks for each id or key the step introduces to be checked empty, duplicated and colliding, and for every asynchronous path in flight, after close and superseded, with the report stating what the code does in each case.
   - The report says nothing for the key `git.untracked_changes` or the route field `untracked`.
   - It says nothing for the paths `discardHead`'s uncut read, `stageHead`'s two writes and `revertThenTrash`'s two writes, covering a second press during them, the section closed while the read runs, or a later read superseding it.
   - Failure scenario: Discard All pressed twice while the uncut read of a cut list runs asks two questions in turn. The second yes runs a revert and a Trash over lists read before the first yes acted. The report does not say whether that can happen, and the orchestrator has no statement to check at the look.

## 4. Behaviour

1. `src/lib/server/git/git-diffs.ts:292-299`: "if (!staged && read.ok && read.output === '') { const loose = await untrackedAmong(at, [path], text, roots); if (!(loose instanceof Set)) return { ...loose, ours: false };".
   - What a reader sees change: every unstaged file diff whose `git diff` is empty now also runs `git status --porcelain=v1 -z --untracked-files=all` (`untrackedAmong` to `statusIn`, git-write.ts:743-770). The report does not state this.
   - git builds the whole status before it writes the first record, so stopping at the first match saves only the parsing.
   - A clean path's empty answer, which was a plain empty diff, now becomes an error when that status fails or passes its 10-second limit.
   - The extra call does no harm in kind: a path neither changed nor untracked still gets the empty answer. A folder path `dir/` is matched as `status` lists it and answered as a repository of its own (mode 160000 when it holds `.git`, and the "not read" line).
   - The cost is not measured.
   - Failure scenario: under mixed, Open Changes on the Changes head of a large repository with 200 new files runs 200 full status scans, six at a time, beside 200 `git diff` runs. In a repository whose status takes a second, the pane fills over about half a minute. A status timeout on any one file shows a failure in place of its diff.
2. `src/lib/views/shared/changes/groups/GroupList.svelte:217-221` with :225-238 ("void discardHead(") and change-menu.ts:360: "const read = await deps.uncut(root, folder);".
   - What a reader sees change: when the uncut read's `fetch` rejects (the server restarting, the network down), `discardHead` rejects. GroupList discards the promise with `void`, so Discard All neither asks nor says anything. Only a refused read (a sentence) reaches `repositories.say`.
   - The report states the refused-read path (a judgment call) and not this one.
   - Failure scenario: in a session's Changes section under mixed, with the untracked list cut at 200, the reader presses Discard All while the server restarts. Nothing appears, and the page logs an unhandled rejection.

## Declined to judge

- `npm run diagrams` and `npm run docs:palette` were not run, since both write files. The report's statement that they moved the counts of the three layer diagrams by 1 to 12 and left `docs/palette.md` unchanged is not verified. `git status --short` does list the six diagram files as changed and does not list `docs/palette.md`.
- The ASCII gate's `bin` folder does not exist in the worktree, so the gate ran without it.
- The new and changed tests' runs on the unchanged tree were not rerun, since that needs a copy of the base tree with the tests placed in it, a write outside what a reviewer may do. The quoted failure lines are judged by reading the tests: each new behaviour row asserts what the base cannot give.
- The builder's case-run programs and scratch server runs: their sources are gone (Proof 1).
- What `git restore` does with the new path of an unstaged, intent-to-add rename (point (g)) needs a git run on such a repository.
- What `fileSides`/`sidesOf` (git-reads.ts:167-187) draws for a nested repository `dir/` in the Changes pane under mixed needs a run of the server read or the look.
- Every look case (the U colour, the name in the added colour, the hover words, Cmd+Enter, the Settings row, the pane of new files, the Deposits and Files views, the session section) is the landing's look.
- A new file's name drawn in the added colour beside its U letter is a visible part no ruling names; the report states it as a judgment call. Whether it stands is Axel's or the orchestrator's call.
- The report's timeouts of tests/routes/git/git.test.ts, credentials.test.ts, history.test.ts and catalog-file-keys.test.ts in a 19-file run are outside the step by the rules file. My run of tests/routes/git passed whole.
- The G162 sentence and the G104 rewording are written into guarded.md by the orchestrator at landing, as the brief says.

Reviewer usage: aa4d58ab29d2dc07a, claude-opus-5-5, 314290 tokens, 91 tool uses, 13m 59s.
