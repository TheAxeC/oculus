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

# Repair round 1, refuted

Step O210, worktree /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O210, base 3148ec42e, round snapshot /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O210-round-1 (files.txt, 42 paths). The round's delta was read by `diff -u <snapshot> <worktree>` for each path of files.txt (18 paths changed, 24 unchanged), and by `git diff 3148ec42e` for the 7 paths changed now that files.txt does not list: src/lib/server/git/git-index.ts, git-reads.ts, git-write.ts, src/lib/views/sources/repositories/changes/uncut-reads.svelte.ts, tests/server/git/git-ops.test.ts, git-write.test.ts, tests/views/shared/changes/discard-untracked.test.ts. Then the whole diff since the base.

## Verification (rerun by the reviewer, from the worktree root, foreground)

```
$ env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=4 --reporter=dot tests/server/git/folder.test.ts tests/server/git/git-ops.test.ts tests/server/git/git-write.test.ts tests/server/git/untracked tests/server/git/refs tests/state/sources/repositories tests/state/system/refactor-preview.test.ts tests/views/shared/changes tests/views/sources/repositories tests/data/sources/config/settings tests/server/accounts/connect/git/routes.test.ts tests/routes/git/untracked.test.ts
Could not apply caff5e1... Main          (a fixture's git output; the dot line left out)
 Test Files  26 passed (26)
      Tests  322 passed (322)            (matches the report)

$ env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=4 --reporter=verbose tests/server/git/git-ops.test.ts
 <check mark> ... a Discard of an intent-to-add path keeps its text (G162) > 'a row\'s Discard of a rename, both of<ellipsis>'
 <check mark> ... > 'Discard All Changes of the whole repo<ellipsis>'
 <check mark> ... > 'Discard All Changes of a tab limited <ellipsis>'
 <check mark> ... > 'a row\'s Discard of a file added with<ellipsis>'
 Test Files  1 passed (1)
      Tests  21 passed (21)              (item 9, matches the report)

$ ... vitest run tests/server/git/git-ops.test.ts tests/server/git/git-write.test.ts tests/routes/git/untracked.test.ts tests/server/git/folder.test.ts
      Tests  49 passed (49)              (matches the report)
$ ... vitest run tests/routes/git
 Test Files  6 passed (6)
      Tests  111 passed (111)
$ ... vitest run --reporter=verbose tests/views/shared/changes/discard-untracked.test.ts tests/views/shared/changes/untracked-writes.test.ts
 Test Files  2 passed (2)
      Tests  34 passed (34)

$ xargs nice -n 10 npx prettier --check < <the 43 changed files, .scratch, .dot and .svg left out>
All matched files use Prettier code style!
$ grep -E '\.(ts|svelte)$' <that list> | xargs nice -n 10 npx eslint; echo "eslint exit: $?"
eslint exit: 0

$ LC_ALL=C perl -ne '...the spec's gate...' $(find src tests config -type f ! -name local.yml); echo "gate exit: $?"
gate exit: 0          (no output; `bin` does not exist in the worktree: "ls: bin: No such file or directory")
$ the same perl over docs/HELP.md and .scratch/migration/agents/reviews/O210-report.md
(no output)

$ nice -n 10 npm run check
1797206029685 COMPLETED 4759 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS

$ nice -n 10 sh utils/unused-exports.sh > <scratch>/unused.txt; diff ../migration-O210-base/unused-exports.txt <scratch>/unused.txt
270c270
< src/lib/server/root/context.ts: OculusRequest, ContextDependencies
---
> src/lib/server/root/context.ts: ContextDependencies
(not this step's file; the round's `askTrash` line is gone)

$ env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=4 --reporter=dot tests/checks/source/comment-width.test.ts tests/checks/source/history.test.ts tests/checks/source/keys.test.ts tests/checks/source/strip-types.test.ts tests/checks/tree/size.test.ts tests/checks/tree/boundaries.test.ts tests/checks/tree/duplication.test.ts tests/checks/config/setting-findings.test.ts
 Test Files  1 failed | 7 passed (8)
      Tests  1 failed | 62 passed (63)
 FAIL  |unit| tests/checks/source/history.test.ts > no history in code > names no package id, date or session in any comment
Error: Test timed out in 5000ms.
$ the history file alone, --maxWorkers=1 (load averages: 6.81 7.42 8.51): the same row "Test timed out in 5000ms", the other 5 rows pass.
$ sh utils/tree/folder-check.sh; echo $?
folder-check exit 0
$ wc -l: git-write.ts 852, git-index.ts 692, git-diffs.ts 346, git-reads.ts 347, change-menu.ts 529, repositories.svelte.ts 768, repositories.ts 703, GroupList.svelte 425, diff-read.ts 251, limited.ts 223, untracked-writes.test.ts 547 (all under 880, the component under 520); ls src/lib/server/git | wc -l: 10.
```

Commands the round report quotes, rerun. Each program's source was taken byte for byte from the report (awk over its fenced blocks) into my scratch folder /private/tmp/claude-502/s/472495111899/scratchpad/o210-r1-review/, and run there with `TMPDIR` and `GIT_CEILING_DIRECTORIES` set to its `run/` folder (git 2.49.0, node v24.21.0):

- `cases.ts` on the base copy and on the worktree: `diff` of each output with the report's quoted block (report lines 945-995 and 1003-1053) prints nothing for both ("BASE-SAME", "WT-SAME").
- `server.ts` on both trees: every line identical to the report's, e.g. worktree `D Open Changes b.ts (named new: true): {"files":1,"head":["diff --git a/b.ts b/b.ts","new file mode 100644","--- /dev/null","+++ b/b.ts"],"original":"","modified":"new\n"}` and `E Suggest, untracked sent false (hidden): ["diff --git a/a.ts b/a.ts"]`; base `D Open Changes b.ts (named new: true): {"files":0,...}`.
- `diff-commands.ts`: worktree `flag`: `new, 200 paths, flag: git commands [["check-attr",200],["config",200]]` and `changed, 200 paths, flag: git commands [["diff",200],["show",200],["check-attr",200],["config",200]]`; worktree `plain` and base `flag` give `new ... [["diff",200],["check-attr",200],["config",200]]`. Identical to the report.
- `keys.ts` on the worktree: all 19 lines identical to the report's.
- `rename-ita.sh`: identical to the report, including `-- after: new holds 0 bytes:` in cases 1 and 2 and `-- after: plain holds 0 bytes:` in case 3.
- `rm-ita.sh`: identical, `-- after: new holds 73 bytes:` and `?? new|`.
- The grep claims of items 5 to 8: `grep -rn "readUncut(" src tests` prints limited.ts:212 (definition), GroupList.svelte:230, diff-read.ts:171, uncut-reads.svelte.ts:103, folder.test.ts:269, untracked-writes.test.ts:538; `changesUrl(` is defined at repositories.ts:95 and called only at limited.ts:218. `grep -rn askTrash src tests` outside change-menu.ts prints nothing (exit 1), change-menu.ts:410 `function askTrash(`. `grep -c "the stage of a commit with nothing staged in a tab limited to a folder" limited.test.ts` prints 0. `grep -n setTimeout` over untracked-writes.test.ts and discard-untracked.test.ts prints nothing (exit 1).
- The cited lines git-index.ts:252/278/305, git-diffs.ts:281, git-reads.ts:169/245, repositories.ts:118, behavior.yml:553/558 and options/behavior.yml:1299 match the tree.

My own scratch program, `ita-edges.ts` in the scratch folder above (it calls the tree's git-index.ts `discard`/`discardAll` over fresh repositories). Its source:

```ts
// Reviewer's scratch program: the server's `discard` and `discardAll` (git-index.ts) over
// intent-to-add edge cases, loaded from the checkout <tree> names, each in a fresh repository
// under <scratch dir>. Run as: node --experimental-strip-types ita-edges.ts <tree> <scratch dir>
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const [tree, scratch] = process.argv.slice(2);
const index = await import(join(tree, 'src/lib/server/git/git-index.ts'));
const { engineDir, loadConfig, textCatalog } = await import(join(tree, 'src/lib/data/sources/config.ts'));
const { noCredentials } = await import(join(tree, 'tests/fixtures/doubles.ts'));
const text = textCatalog(loadConfig(engineDir()).config);
function fresh(commit: boolean): string { /* git init, user config; with commit, kept.txt "one\n" committed */ }
const git = (root: string, ...args: string[]) => execFileSync('git', ['-C', root, ...args], { encoding: 'utf8' });
const held = (root: string, name: string) => existsSync(join(root, name)) ? JSON.stringify(readFileSync(join(root, name), 'utf8')) : 'gone';
const at = (root: string) => ({ root, credentials: noCredentials() });
// 1. no commit, a.txt added with add -N, discardAll of the whole repository
// 2. kept.txt changed and b.txt add -N, discard(['kept.txt', 'b.txt'])
// 3. c.txt add -N then deleted from the disk, discard(['c.txt'])
// 4. kept.txt changed, d.txt add -N elsewhere, discard(['kept.txt'])
```

(The full file is at /private/tmp/claude-502/s/472495111899/scratchpad/o210-r1-review/ita-edges.ts; the comment lines above stand for its four blocks, each printing the answer, the files' text and `git status --porcelain`.) Output on the worktree:

```
1 no commit, add -N only, discardAll: ok false error "error: pathspec '.' did not match any file(s) known to git"; a.txt "a\n"; status "?? a.txt\n"
2 changed + add -N, discard: ok true; kept.txt "one\n" b.txt "b\n"; status "?? b.txt\n"
3 add -N then deleted, status before " D c.txt\n", discard: ok true error ""; c.txt ""; status " A c.txt\n"
4 discard of kept.txt with d.txt add -N elsewhere: ok true; kept.txt "one\n" d.txt "d\n"; status " A d.txt\n"
```

On the base copy, case 1: `1 no commit, add -N only, discardAll: ok true error ""; a.txt ""; status " A a.txt\n"` (the base has no `discard` in git-index.ts, so cases 2 to 4 do not run there).

## Verdicts, whole diff since the base

What to build:

- A (the setting, its row, its reader): holds. keys.ts rerun: missing, wrong and wrong-typed values read `mixed` with their findings.
- B (the shown-state function, applied after `limitedGit`, never inside `changeGroups`, `changeGroupRows`, `repositoryKeyRows`): holds. cases.ts rerun (groups, counts, limited tab after the read).
- C (rows, folder rows, project rows, selections act by what git holds each path as): holds. cases.ts rerun. The Discard of a rename sends both paths, and the server now keeps both files' text. Spec 1 covers the reach of that fix.
- D (the Changes head's Stage All, Discard All, Open Changes): holds. Open Changes now names each `?` entry to the read (`untracked=1`), and the server answers it from the disk with no git run (server.ts and diff-commands.ts rerun). Discard All's uncut read goes through `holding` and `readUncut`.
- E (the commit box's plan, the button, Suggest under hidden): holds. server.ts rerun: `E Suggest, untracked sent false (hidden): ["diff --git a/a.ts b/a.ts"]`.
- F (hidden): holds. cases.ts rerun: the hidden rows give counts 1 and 0 and `action, pending: ["none",0]`.
- G (catalog words): holds. keys.test.ts passes in the 8-file checks run.
- H (docs/HELP.md lines): holds. Unchanged since round 0 (`diff -u` of the snapshot gives 0 lines), and as the first review found.
- I (tests of G162, G104, G13): holds, with Standards 2. The G162 tables, the G104 row and the G13 rows pass. The new git-ops rows are labelled G162 for a behaviour G162's sentence does not state.

Cases:

- `git.untracked_changes` absent: met.
- `purple`: met.
- `separate` (look): met by reading. The groups, `?` and its slate tone are as on the base (cases.ts rerun: `changed:a.ts=M | untracked:b.ts=?`, `--tone-txt: var(--c-slate-txt)`). The orchestrator closed Spec 2 of the first review as a fix. The look is owed at landing.
- `hidden`, one changed and two new: met.
- `hidden`, only new files: met.
- `hidden`, Suggest: met (server.ts rerun).
- `mixed`, `a.ts` and `b.ts`: met.
- `mixed` (look), U in green, hover, press, Cmd+Enter: met by reading. Look owed.
- `mixed`, Stage on `b.ts`: met.
- `mixed`, Discard on `b.ts` and `a.ts`: met.
- `mixed`, a selection of both: met.
- `mixed`, folder `src/` holding both: met.
- `mixed`, a folder of new files only: met.
- `mixed`, a Group by Owner project row: met.
- `mixed`, a nested `dir/`: met. server.ts rerun: the pane draws it as one file with the "not read" line.
- `mixed`, Stage All with 250 new and 3 changed: met.
- `mixed`, Stage All with one kind: met.
- `mixed`, Discard All with both kinds, only new files, and 250: met.
- `separate`, Discard All Untracked Changes with 250: met.
- `mixed`, Open Changes (look): met. The reads are `/api/git?diff=/r&path=a.ts&staged=0` and `...path=b.ts&staged=0&untracked=1`, and the server answers b.ts as a whole file added. Look owed.
- `mixed`, a limited tab whose lists were cut: met.
- `mixed`, a closed folder of new files stays closed: met.
- The setting changed while the view is open (look): met by reading. Look owed.
- `mixed`, a conflicted file: met.
- `mixed`, a renamed file: met. Point (g) is now settled by run: rename-ita.sh rerun and my ita-edges case 2.
- `mixed`, the Deposits view (look): met by reading. Look owed.
- `mixed` and `hidden`, the Files view (look): met by reading. Look owed.
- `mixed`, a session's Changes section (look): met by reading. Look owed.
- The Settings view's Git row (look): met by reading. Look owed.
- `mixed`, the right-click menu of a new file's row: met.

Items of the round brief:

1. Spec 1 and Proof 1 (programs written with Write, sources quoted, outputs on both trees): holds. All six programs rerun from their quoted sources give the quoted outputs. Whether the Write tool wrote them is not verifiable (Declined).
2. Behaviour 1 (no extra `git status`; a new-file read only for `?` entries): holds. diff-commands.ts rerun: 200 new files named new run `check-attr` 200 and `config` 200; 200 changed files run the base's `diff` 200, `show` 200, `check-attr` 200, `config` 200.
3. Behaviour 2 (a failed uncut read is said, nothing left rejected): holds. `readUncut` (limited.ts:212-223) catches a rejecting GET and answers the view's sentence; `discardHead` calls `fail`; the untracked-writes row for a rejected fetch passes.
4. Standards 5 (second press, close, later state; key and route field checks): holds. Detail is under "Item 4" below. Standards 1 covers the doc comment of `busy` the change made incomplete.
5. Standards 4 (the uncut read once): holds.
6. Standards 1 (`askTrash` local; G33 through `discardHead`): holds.
7. Standards 2 (the two limited.test.ts tests removed, their input a table row): holds. The `outside: 0` column carries the removed test's folder check.
8. Standards 3 (no timer turn): holds. `settled` waits on the mock writes' promises. `revertThenTrash`'s continuation is registered on the write's promise before `Promise.all` is, so the Trash write is pushed before the loop checks again. A refused revert's "no Trash" is therefore established, not raced.
9. Proof 2 (git-ops.test.ts run): holds, 21 passed.
10. Point (g) (the run of `git restore -- new old` over an intent-to-add rename, and the fix): holds for what it asked. The quoted run is reproduced: the new path is left at 0 bytes. The fix keeps both files' content (rm-ita.sh rerun; ita-edges case 2; the 4 git-ops rows). Findings Spec 1, Standards 1, Standards 2 and Behaviour 1 concern its reach, its comments, its entry and one edge.

Item 4 judged against every asynchronous path, by reading:

- In flight. `holding` (repositories.svelte.ts) refuses on a busy root and otherwise marks it `acting[root] = 'read'`. GroupList's `stuck` disables the head buttons and empties the head menu (`groupMenu(..., stuck(group.id), t)` at :284 returns [] when busy), and the rows' controls and menus take `busy` (ChangeRow.svelte:170,243-274; FolderRow.svelte:140,164-185). A second `holding` answers null, and `discardHead` returns at `if (read === null) return;`. The question is a modal Confirm. `send` marks the root busy before its first await, and the second write of each pair runs in the first write's continuation (microtasks, no press between).
- After close. GroupList's `$effect(() => () => { closed = true; })` runs on destroy; `uncutFor` answers null and nothing is asked or said; `holding`'s `finally` clears the mark. The fetch is not aborted on close.
- Superseded. `discardHead` acts on the read's lists and the `git` captured at the press. The revert reverts what git holds at the yes, and `trashUntracked` refuses the whole Trash before moving anything when a read path is no longer untracked (the builder's statement; the refusal path of trashUntracked is unchanged by this step).
- Cancelled. `cancel` aborts a held read's controller instead of posting a git cancel. `readUncut` catches the abort and answers a failure; `holding` answers null because the signal is aborted; nothing is asked or said. RepoMessage.svelte:28-38 shows "Working" (`busyWords`, which falls back to `git.busy`) with Cancel for the Repositories view and the Deposits view. A session's section offers Cancel through ChangesRepository.svelte:188.

## Spec

1. src/lib/server/git/git-index.ts:252-321 (`discardAll`, `discard`, `keptIntended`):

```
    if (paths === undefined) {
        const kept = await keptIntended(at, null);
        return 'ok' in kept ? kept : restore(at, ['.'], false);
    }
```

and `keptIntended`'s `const listed = await diff(at, ['--name-only', '-z', '--no-renames', '--diff-filter=A']);` followed by `removeIn(at, ['--cached', '--quiet', ...LISTED], extra)`.

- What is wrong: round brief item 10 asked that "the Discard of such a rename is made to keep both files' content". The fix reaches beyond the rename. Every row Discard and every Discard All now un-adds every intent-to-add path it names (Discard All of the whole repository: every one in the repository) and leaves it on disk as an untracked file. That covers a plain `git add -N` file with no rename.
- The cause is the same, and on the base the same writes emptied those files (my ita-edges case 1 on the base: `a.txt ""`; rename-ita.sh case 3: `plain holds 0 bytes`). So the reach ends real data loss.
- What it makes visible has no ruling. The row's question reads "Throw away the change to plain.txt?" with the detail `git.discard_detail`, and after the yes the file is still there with its text: under mixed its row changes from A to U, under separate it moves to Untracked, under hidden it leaves every list.
- The builder raised this as its open item 1 (report, "Open items for the orchestrator", 1), with the other option (the Trash, which `trashUntracked` refuses for an index path today).
- Failure scenario: a reader runs `git add -N notes.md`, opens the Repositories view under mixed, presses Discard on notes.md's A row and answers yes. The row turns into notes.md with U and the file keeps its text, where the question promised to throw the change away. The orchestrator books this as an open item or rules it. Without that, the shape lands silently.

## Proof

none. Every command and program output the round report quotes was rerun, and all reproduced. The base-copy failures of the new test rows were not rerun (Declined), and my base runs reproduce the behaviour those rows assert against.

## Standards

1. src/lib/server/git/git-write.ts:6-35 and :44-46, the head comment the round leaves as it was:

```
//     git -C <root> rm --quiet -- <path>
...
//     git -C <root> diff [--cached | --ours] [-U0] [--name-only --diff-filter=U | <range>]
//         [-- <path>]
...
// paths a page names to `add`, `restore` and `ls-files` are read as literal names, never as globs,
```

- What is wrong: the rules file says a head comment the change makes false is a defect of the change, and after a change to what code does, every touched function's doc and head comment is re-read and listed as still true or rewritten. The comment enumerates the git commands this module runs ("The read-only module runs only its enumerated read-only commands. Every write therefore lives here."). The round adds two forms the list lacks:
  - `rm --cached --quiet --pathspec-from-file=- --pathspec-file-nul`, through `removeIn` with `LITERAL`;
  - `diff --name-only -z --no-renames --diff-filter=A`, `keptIntended`.
- `rm` now also takes literal names, which the sentence at :44-46 leaves out. The `removeIn` doc comment itself was updated (git-write.ts:558-561).
- Also src/lib/state/sources/repositories/repositories.svelte.ts:82, "/** Whether a write is in flight on this root. */" on `busy`, is now also true while `holding` runs a read on the root.
- The round's section of the report has no still-true or rewritten list for these.
- Failure scenario: a reader auditing which git commands oculus can run, from the list this comment exists to give, misses the `rm --cached` that un-adds paths.

2. tests/server/git/git-ops.test.ts, describe 'a Discard of an intent-to-add path keeps its text (G162)', its four rows asserting `status: ['?? moved.txt']` and `'?? plain.txt'` with the files' text kept.

- What is wrong: the rules file says a test exists only as the test of one entry of guarded.md, written to that entry's text. G162's sentence, ruled under open item 834 and written at landing as the brief gives it, says "a changed path is staged or reverted, a new path staged or moved to the Trash". An intent-to-add path is listed as changed (` A`, or ` R` for a rename), and these rows assert that it is neither reverted nor trashed: it is un-added and kept.
- The orchestrator must reword G162 or place the rows under G33 ("discard reverts only the files named"), whose test list already holds git-ops.test.ts. Either rewording needs the same decision as Spec 1.
- Failure scenario: at landing G162 is written as ruled, and its test asserts a behaviour its sentence does not name. A later step that reads G162 alone would take the un-add for a defect and "fix" the test back to a revert that empties the file.

## Behaviour

1. src/lib/server/git/git-index.ts:259-262, `discardAll` with no paths: `const kept = await keptIntended(at, null); return 'ok' in kept ? kept : restore(at, ['.'], false);`.

- What a reader sees change: in a repository whose index holds only intent-to-add entries (no commit yet, every file `git add -N`), Discard All Changes un-adds them and then `git restore .` fails. The write answers failure with git's line, though it did change the index and kept every file.
- My ita-edges case 1 on the worktree: `ok false error "error: pathspec '.' did not match any file(s) known to git"; a.txt "a\n"; status "?? a.txt\n"`. On the base the same press answered ok and emptied a.txt.
- No file is lost. The answer contradicts what was done.
- Failure scenario: `git init`, write a.txt, `git add -N a.txt`, open the Repositories view, press Discard All Changes and answer yes. The message line shows "error: pathspec '.' did not match any file(s) known to git", and the row has turned from A to U.
- The fix is in reach: skip the restore of `.` when the un-add left no index entry to restore (or answer the un-add's success). It is a one-line repair at landing or in a round.

## Declined to judge

- `npm run diagrams` and `npm run docs:palette`: not run, since both write files. `git status --short` lists the six diagram files as changed and `docs/palette.md` as unchanged. Whether the committed diagrams match the source needs the run.
- tests/checks/source/history.test.ts, row 'names no package id, date or session in any comment': timed out at 5000 ms twice (with 4 workers, and alone with 1 worker at load 6.81), so its verdict on the step's comments is unknown. My grep of the added lines of `git diff 3148ec42e -- src tests config` and of the three new files, for the rules file's history words, package ids and dates, finds only "before" in time-order sentences and the entry ids G13 and G162. A run of the file on an idle machine would settle it.
- The base-copy runs of the round's new and changed test rows: not rerun, since that needs the base tree with the new tests placed in it. My base runs show what those rows assert against: rename-ita.sh rerun shows the 0-byte new path, and ita-edges case 1 on the base copy empties a.txt. The `TypeError: discard is not a function` failures the report quotes for two rows follow from `discard` being exported from git-write.ts at the base, not git-index.ts.
- Whether the builder's scratch programs were written with the Write tool (round brief "Every file is changed with the Edit and Write tools only"): the transcript is not mine to read. The sources quoted in the report run as quoted.
- The `trashUntracked` refusal of a path no longer untracked between the read and the yes (item 4's "later state"): taken from the builder's statement and the unchanged code. `git diff 3148ec42e -- src/lib/server/git/git-index.ts` shows no hunk in `trashUntracked`, and I did not run it.
- `git restore` and `git rm --cached` behaviour on other git versions: my runs are git 2.49.0 only.
- Every look case (U in green with its hover words, Cmd+Enter, the Settings row, the pane of new files, the setting switched while the view is open, the Deposits and Files views, the session section, the "Working" line and its Cancel during Discard All's read) is the landing's look.
- The ASCII gate ran without `bin`, which the worktree does not hold.

Usage: ad6bb9207b3323224, claude-opus-5-5, 273575 tokens, 85 tool uses, 15m 59s

## Closed (repair round 1)

- Spec 1 (the Discard of every intent-to-add path un-adds it and keeps the file): raised to Axel as open item 840, since what a Discard does to such a path is a visible shape no ruling names; the base's behaviour emptied the file, so leaving it is not an option. Ruled (a) 2026-12-14 and built at landing: the Discard of such a path un-adds it and moves it to the Trash after the new-file question, and a rename's Discard restores the old path and moves the new one to the Trash.
- Standards 1 (git-write.ts head comment's command list, the `rm` literal-names sentence, `busy`'s doc comment): fixed at landing.
- Standards 2 (the git-ops rows labelled G162): the entry's wording is written at landing after open item 840's ruling, so the rows and the entry say the same thing.
- Behaviour 1 (Discard All in a repository whose index holds only intent-to-add entries answers git's failure after doing the work): fixed at landing, the restore of `.` run only when a tracked change is left, in the shape open item 840 rules.
- The history.test.ts timeout and the diagrams run: the landing's verify list runs both on main.
