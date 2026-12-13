# O210 report: `git.untracked_changes`

Everything in the brief is done. The cases marked "look" are checked by reading and by the unit runs that reach them, and each is listed below with the look owed at landing. `guarded.md` is not edited: the brief gives G162 and the G104 rewording to the orchestrator at landing, and their tests are listed in the section "Tests of G162 and G104".

## The cases' first run (unchanged tree)

The scratch programs ran with `TMPDIR` and `GIT_CEILING_DIRECTORIES` set to `.agents/scratch`. They were `.agents/scratch/first-run.ts` (written by a shell heredoc and edited once by an inline python3, both on that scratch file alone) and `.agents/scratch/first-run-config.ts`, run as `node --experimental-strip-types .agents/scratch/first-run.ts`. They print what the unchanged pure functions answer. The output as printed:

```
hidden 1 changed 2 new: groups "changed:a.ts=M | untracked:b.ts=?,c.ts=?"; changeCount 3; listedCount 3; commitStage {"changed":1,"untracked":2,"paths":null}
hidden only new: groups "changed: | untracked:b.ts=?"; changeCount 1; actionButton "commit"
mixed a.ts/b.ts: groups "changed:a.ts=M | untracked:b.ts=?"
status style ?: --c-slate-txt; A: --c-scm-added-txt
250 new 3 changed: cutGroups ["untracked"]; commitStage {"changed":3,"untracked":250,"paths":null}; untracked listed 200
limited cut held {"staged":0,"changes":0,"untracked":250,"merge":0}
prune with src/ new only: ["dir:/r:untracked:src","untracked"]
key rows mixed case: ["group:changed","change:changed:a.ts","group:untracked","change:untracked:b.ts"]
conflict: "merge:x.ts=UU | changed: | untracked:b.ts=?"
renamed: "changed:z/new.ts=R | untracked:m.ts=?"
nested: "changed: | untracked:dir/=?"
first-run-config: options entry git.untracked_changes null; defaults git block {message_model:"", autofetch_minutes:0, worktrees_dir:".agents/worktrees"}; problems for purple []
```

Each case on the unchanged tree:

- absent: no entry and no key exist (first-run-config: entry null), so there is no value and no finding. The setting does not exist.
- purple: no finding and no value (problems `[]`).
- separate (look): today's view is Staged, Changes and Untracked, with the untracked letter `?` in slate (`status style ?`).
- hidden, 1 changed and 2 new: Changes 1, Untracked 2, count 3, and the commit stages and counts 1 changed and 2 new.
- hidden, only new files: the head count is 1 (`changeCount 1`) and the button is Commit, enabled (`actionButton "commit"`).
- hidden, Suggest: by reading, the suggest request carries no untracked flag and `commitDiff` reads every `??` path.
- mixed, a.ts changed and b.ts new: two groups, `changed:a.ts=M | untracked:b.ts=?`.
- mixed (look): a new file is drawn `?` in slate, in Untracked only.
- mixed, Stage on b.ts: b.ts is in Untracked and its Stage stages it there. Changes holds no b.ts row.
- mixed, Discard on b.ts and on a.ts: by reading, an Untracked row's Discard calls `askTrash` and a Changes row's Discard calls `askDiscardPaths`. They are in separate groups.
- mixed, multi-selection: by reading, `actedPaths` keeps the selection to the row's own group, so a.ts and b.ts cannot be selected together.
- mixed, a folder src/ holding both: by reading, there are two folder rows, `dir:/r:changed:src` and `dir:/r:untracked:src`, one per group.
- mixed, a folder of new files only: by reading, the Untracked folder row's Discard asks the Trash question.
- mixed, Group by Owner, a project row: by reading, there is one project row per group.
- mixed, nested repository dir/: `untracked:dir/=?`, one row in Untracked.
- mixed, Stage All with 250 new and 3 changed: `cutGroups ["untracked"]`. Stage All Changes and Stage All Untracked are two buttons.
- mixed, Stage All with one kind only: by reading, there is one button per group.
- mixed, Discard All with both kinds: by reading, these are two buttons, and Discard All Untracked counts the listed entries: `untracked listed 200` of 250.
- separate, Discard All Untracked with 250: the question names `git.untracked.length`, at most 200, and trashes those listed alone (`untracked listed 200`).
- mixed, Open Changes (look): by reading, `fileDiff` runs `git diff`, which answers nothing for an untracked path.
- mixed, a limited tab whose lists were cut: `limited cut held {"staged":0,"changes":0,"untracked":250,"merge":0}`.
- mixed, a closed folder of new files stays closed: `prune with src/ new only: ["dir:/r:untracked:src","untracked"]`, so the Untracked folder id is kept.
- the setting switched from separate to mixed (look): the setting does not exist.
- mixed, a conflict: `merge:x.ts=UU | changed: | untracked:b.ts=?`.
- mixed, a renamed file in unstaged: `changed:z/new.ts=R | untracked:m.ts=?`. By reading, a row's Discard sends `z/new.ts` alone, without the path it came from.
- Deposits (look): the Deposits view draws its own lists from `deposit-rows.ts` (`letter: entry.status`).
- Files view colours (look): `decorations.ts` marks a new file `U` in the added tone.
- a session's Changes section (look): the same groups as the Repositories view, with Untracked separate.
- the Settings view row (look): there is no row (entry null).
- mixed, the right-click menu of a new file's row: by reading, the row is in Untracked, whose menu has no Open Changes, Open File (HEAD) or Open File (Index).

No case showed the brief's own rules giving a wrong result.

The tests of part I on the unchanged tree: a scratch copy of the base (`migration-O210-base`'s src, tests, config and utils, with the worktree's root files and node_modules) had the new and changed test files copied in. It ran `env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=4 <the six test files>`. Output as printed (failures):

```
FAIL tests/views/shared/changes/untracked-writes.test.ts: Error: Cannot find module '../../../../src/lib/state/sources/repositories/changes/untracked.ts'
FAIL tests/state/sources/repositories/changes/untracked.test.ts: Error: Cannot find module '../../../../../src/lib/state/sources/repositories/changes/untracked.ts'
FAIL open-version.test.ts > 'a new file\'s row in Changes offers n...': AssertionError: expected [ 'Open File (HEAD)', ...(1) ] to deeply equal []
FAIL settings.test.ts > untrackedChanges > answers for hidden ... (G13): AssertionError: expected { Object (threw) } to strictly equal { value: 'hidden', problems: [] }
  (each of the 7 untrackedChanges rows fails the same way: the reader does not exist)
FAIL limited.test.ts > ... 'hidden stages the changed files of th...': AssertionError: expected { changed: 409, untracked: 50, ...(1) } to deeply equal { changed: 409, untracked: +0, ...(1) }
FAIL limited.test.ts > ... 'hidden in a tab limited to a folder s...': AssertionError: expected { changed: 250, untracked: 230, ...(1) } to deeply equal { changed: 250, untracked: +0, ...(1) }
Test Files  5 failed | 1 passed (6)
     Tests  10 failed | 104 passed (114)
```

`tests/server/git/folder.test.ts` passes on the base: its one edit adds the third argument of `commitStage`, which the base ignores.

## DONE / NOT DONE

| Item | State | Command and output |
| --- | --- | --- |
| A: key, entry, reader, problems | DONE | `npx vitest run tests/data/sources/config/settings/settings.test.ts -t untrackedChanges`: `Tests 7 passed / 76 skipped`; after-run program: `absent: value: "mixed"`, `purple: value: "mixed"`, finding `git.untracked_changes must be one of mixed, separate, hidden, not "purple"; the default is used` |
| B: `shownChanges` in changes/untracked.ts, applied by every reader but the split readers | DONE | untracked.test.ts 8 rows pass; after-run `separate: same object: true`, `mixed a.ts/b.ts: groups: "changed:a.ts=M,b.ts=?"`, `count: 2` |
| C: rows by status (U, hover, open, Stage, Discard, menu) | DONE | untracked-writes.test.ts first table (14 rows) and open-version.test.ts pass; after-run `status style U: "--tone-txt: var(--c-scm-added-txt)"` |
| D: Changes head (Stage All, Discard All, uncut read, Open Changes, detail) | DONE | untracked-writes.test.ts Stage All (8 rows) and Discard All (8 rows) pass; scratch server run: `fileDiff b.ts unstaged: {"ok":true,"output":"diff --git a/b.ts b/b.ts\nnew file mode 100644\n--- /dev/null\n+++ b/b.ts\n@@ -0,0 +1 @@\n+new file\n",...}`, `fileSides b.ts unstaged: [{..."original":"","modified":"new file\n",...}]` |
| E: commit box plan, button, suggest | DONE | limited.test.ts new describe (6 rows) passes; after-run `hidden 1 changed 2 new: commitStage: {"changed":1,"untracked":0,"paths":null}`, `hidden only new: actionButton: "none"`; scratch server run `commitDiff untracked left out: {"ok":true,"names":["diff --git a/a.ts b/a.ts"]}` against `commitDiff untracked read: {...["diff --git a/a.ts b/a.ts","diff --git a/b.ts b/b.ts","diff --git a/src/c.ts b/src/c.ts"]}` |
| F: hidden in no group, count, question or suggestion; Files view and ChangesTouched unchanged | DONE | after-run `hidden 1 changed 2 new: groups: "changed:a.ts=M"`, `listedCount: 1`, `hidden only new: changeCount: 0`; `decorations.ts`, `file-git.ts` and ChangesTouched are not in `git status --short` |
| G: words from config/text | DONE | `tests/checks/source/keys.test.ts` passes (in the 16-file run below) |
| H: HELP.md lines | DONE | `git diff docs/HELP.md`: the three lines as worded in part H |
| I: tests G162, G104, G13 | DONE | listed below; each failed on the unchanged tree as quoted above |
| vitest, tests of I and of every changed file | DONE | `env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=4` over keys, setting-findings, settings, accounts/connect/git/routes, server/git/folder, state/sources/repositories/changes, refactor-preview, count-row, views/shared/changes, diff-read, merge-reads.client, open-version: `Test Files 16 passed (16) / Tests 205 passed (205)`; `tests/routes/git`: `Test Files 6 passed (6) / Tests 111 passed (111)` |
| prettier | DONE | `xargs npx prettier --check` over every changed file: `All matched files use Prettier code style!` |
| eslint | DONE | `xargs npx eslint` over every changed .ts and .svelte: no output |
| ASCII gate | DONE | the spec's perl gate: no output, plus `bfs: error: bin: No such file or directory.` because the worktree has no `bin/` |
| npm run check | DONE | `COMPLETED 4759 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| npm run diagrams, npm run docs:palette | DONE | run after the last change; layers, layer-state and layer-views .dot/.svg counts moved by 1 to 12; palette.md unchanged |
| unused exports | DONE | `sh utils/unused-exports.sh` against the base list: `change-menu.ts` gains `askTrash` (see judgment calls); `context.ts` loses `OculusRequest`, from no file of this step (`diff -q` of `src/app.d.ts` and `context.ts` against the base: identical) |
| each new or changed test run on the unchanged tree first | DONE | quoted in the first-run section |

The first full run of 19 files together timed out in two files that pass alone: `tests/routes/git/git.test.ts` ("refuses each asking action unconfirmed...", 5000 ms) and `tests/routes/git/credentials.test.ts`. Run alone, `npx vitest run tests/routes/git/credentials.test.ts tests/routes/git/git.test.ts` gave `Test Files 2 passed (2) / Tests 24 passed (24)`. `tests/checks/source/history.test.ts` and `catalog-file-keys.test.ts` timed out at 5000 ms in the run of `tests/checks/config tests/checks/source` and pass with `--maxWorkers=1 --testTimeout=60000`: `Test Files 2 passed (2) / Tests 7 passed (7)`. They read every file of the tree and are not tests of this step.

History-word grep over the added lines and the new files, `grep -n -E "before|used to|no longer|still|always has been|as before|previously|the step adds|after this package lands"`: the hits left are "Ask before a Discard..." (change-menu.ts, two doc comments), "Ask before throwing away what a group lists" (GroupList), "It asks before a write" (ChangesRepository, an existing sentence rewrapped), "or null before git read it" (RepoList), "the view lists it before the setting joins or hides the new files" (change-menu.ts `HeadTarget`), "before the config channel's first message" (files.ts, an existing sentence rewrapped), and vitest's `beforeAll`. Each describes an order in time, never history.

Scripts that changed a file: the shell heredoc and the inline python3 that wrote and edited `.agents/scratch/first-run.ts`, a scratch file. `.agents/scratch/` is removed (`ls .agents` shows `plan.yaml` alone).

## Files and line counts (`wc -l`)

New: `src/lib/state/sources/repositories/changes/untracked.ts` 58, `tests/state/sources/repositories/changes/untracked.test.ts` 135, `tests/views/shared/changes/untracked-writes.test.ts` 503.

Changed: config/defaults/behavior.yml 1044, config/options/behavior.yml 2182, config/text/views/sessions/changes.yml 153, config/text/views/sources/repositories.yml 368, docs/HELP.md 648, src/lib/data/sources/config/settings/files.ts 611, settings/problems.ts 100, src/lib/server/git/git-diffs.ts 348, git-routes.ts 602, state/sources/repositories/changes/limited.ts 203, repositories.svelte.ts 718, repositories.ts 704, state/workbench/rail-badges/rail-badges.svelte.ts 433, views/shared/changes/CommitBox.svelte 449, groups/ChangeRow.svelte 361, groups/FolderRow.svelte 202, groups/GroupList.svelte 413, groups/change-menu.ts 523, sessions/sections/changes/ChangesRepo.svelte 176, ChangesRepository.svelte 203, ChangesSection.svelte 167, changes-folds.ts 104, views/sources/repositories/RepoList.svelte 416, Repositories.svelte 511, changes/Changes.svelte 131, diff/Diff.svelte 519, diff/diff-read.ts 255, repo/Repo.svelte 456, tests/data/sources/config/settings/settings.test.ts 771, synthetic.ts 156, tests/server/git/folder.test.ts 307, tests/state/sources/repositories/changes/limited.test.ts 190, tests/views/sources/repositories/open-version.test.ts 74. The generators also rewrote docs/diagrams/layers, layer-state and layer-views (.dot and .svg).

Every component is at or under 520 lines and every other source file at or under 880. The two config YAML files were over 880 in the base already. `state/sources/repositories/changes/` holds 4 items.

Beyond the write list:
- `src/lib/views/sources/repositories/diff/Diff.svelte` (517 to 519) hands `git.untracked_changes` to `readPaneDiff`. That is the only caller of diff-read.ts, which needs the value to read the paths of the Changes pane under mixed.
- `tests/data/sources/config/settings/synthetic.ts` gains the key's synthetic default (`hidden`), so the G13 row "the key missing" proves the default is read from the entry.
- `tests/server/git/folder.test.ts` gains the new third argument of `commitStage`.

`src/lib/data/sources/config.ts` is in the write list and is unchanged. It is the server-side re-export, and the client reads the reader through `state/sources/repositories/changes/untracked.ts`.

Edits to existing assertions and calls:
- limited.test.ts: `const stage = commitStage(listed, FOLDER);` becomes `const stage = commitStage(listed, FOLDER, 'separate');`.
- limited.test.ts: `expect(commitStage(CHANNEL, '')).toEqual({ changed: 409, untracked: 50, paths: null });` becomes `expect(commitStage(CHANNEL, '', 'separate')).toEqual({ changed: 409, untracked: 50, paths: null });`, over five lines.
- folder.test.ts:275: `commitStage(limitedGit(channel, FOLDER, lists), FOLDER)` becomes `commitStage(limitedGit(channel, FOLDER, lists), FOLDER, 'mixed')`.
- open-version.test.ts: `labels(group)` becomes `labels(group, status)`, which calls `changeMenu(group, false, t, false, status)`. Each existing row gains `status` (`'M'`, `'M'`, `'?'`), and every expected list is unchanged.

## Tests of G162 and G104

G162:
- `tests/state/sources/repositories/changes/untracked.test.ts`, describe 'the state the change groups show under each value of git.untracked_changes', rows:
  - 'separate keeps the state as the server sent it'
  - 'no value, the config not read yet, keeps the state as sent'
  - 'mixed joins the new files to Changes by path, each keeping its status'
  - 'hidden takes the new files out of every list and count'
  - 'mixed over an empty state shows an empty state'
  - 'hidden over an empty state shows an empty state'
  - 'mixed over two lists cut at 200 joins both and counts what git held of both'
  - 'hidden over two lists cut at 200 keeps the cut changed list and its count'
- `tests/state/sources/repositories/changes/limited.test.ts`, describe 'the plan of a commit with nothing staged under each value of git.untracked_changes', rows:
  - 'mixed stages the changed and the new files of the whole repository'
  - 'separate stages the changed and the new files of the whole repository'
  - 'hidden stages the changed files of the whole repository alone'
  - 'no value yet stages both, as the state was sent'
  - 'mixed in a tab limited to a folder stages both kinds of its paths'
  - 'hidden in a tab limited to a folder stages its changed paths alone'
- `tests/views/shared/changes/untracked-writes.test.ts`, describe 'the writes of a row, a selection, a folder row and a project row under each value of git.untracked_changes', rows:
  - "mixed, a changed file's row stages it and reverts it"
  - "mixed, a new file's row in Changes stages it and moves it to the Trash"
  - 'mixed, a selection of both stages both in one write, reverts, then trashes'
  - 'mixed, a selection of both whose revert git refused trashes nothing'
  - 'mixed, a folder row holding both asks one question naming both counts'
  - 'mixed, a folder row holding only new files asks the Trash question alone'
  - "mixed, a project row stages all of its paths in one write, a rename's both sides"
  - 'mixed, a nested repository is one new file the Trash takes as one item'
  - 'mixed, a folder row holding a changed file and a nested repository counts it as one new file'
  - "mixed, a renamed file's row reverts it by both of its paths"
  - "separate, a changed file's row in Changes reverts it"
  - 'separate, a selection of Untracked rows moves them to the Trash'
  - 'separate, a folder row of Untracked moves its files to the Trash'
  - 'hidden, a folder row of Changes reverts its changed files'
- The same file, describe "the writes of the Changes head's Stage All under each value of git.untracked_changes", rows:
  - 'mixed, both kinds: the changed group, then the new files once it answered'
  - 'mixed, only changed files: one Stage All'
  - 'mixed, only new files: one Stage All of the new files'
  - 'mixed, the changed stage refused: the new files are not staged'
  - 'mixed, a tab limited to a folder stages the paths it lists, both kinds'
  - 'separate, Stage All Changes stages the changed group alone'
  - 'separate, Stage All Untracked stages the new files'
  - 'hidden, Stage All Changes leaves the new files out'
- The same file, describe "the writes of the Changes head's Discard All under each value of git.untracked_changes", rows:
  - 'mixed, both kinds and the new list cut: the uncut read, one question, the revert, then the Trash'
  - 'mixed, only new files: the Trash question'
  - 'mixed, only changed files: the revert question, saying new files go to the Trash'
  - 'mixed, a tab limited to a folder reverts and trashes the paths it lists'
  - 'mixed, the uncut read refused: nothing is asked and the refusal is said'
  - 'separate, Discard All Untracked Changes with the list cut: the uncut read names and trashes all 250'
  - 'separate, Discard All Changes reverts the changed group and keeps the new files'
  - 'hidden, Discard All Changes reverts the changed group and keeps the new files'

G104: `tests/views/sources/repositories/open-version.test.ts`, describe 'the versions a row of the Changes section opens'. The new row is "a new file's row in Changes offers neither", beside the existing 'a Staged row offers Open File (HEAD) and Open File (Index)', 'a Changes row offers Open File (HEAD) and Open File (Index)' and 'an Untracked row offers neither'.

G13: `tests/data/sources/config/settings/settings.test.ts`, describe 'untrackedChanges', 'answers for %s the value, its problems and its finding (G13)', rows:
- 'the key missing, the entry default'
- 'the shipped config, mixed'
- 'mixed'
- 'separate'
- 'hidden'
- 'purple, the default with the finding naming the key and the three values'
- 'no catalog yet, null'

## Judgment calls

- The groups (GroupList) and the commit box get the split state as today and derive the shown state themselves, so their writes and the commit's plan read the split while their rows, counts and buttons read the shown state. Repo, Repositories, ChangesSection, ChangesRepository and the rail badge apply `shownChanges` for counts, key rows and folds.
- Until the config channel's first message lands, `untrackedChanges` answers null, which means "as sent" (separate).
- A new file's row in Changes draws its name in the added colour too (`statusStyle(letter)`), as its letter.
- Discard All's revert question counts `git.held.changes`, what git holds, under every value. Today it counts `git.unstaged.length`, the listed length.
- A folder row's restore question counts files, and a rename counts once. Today it counts `paths.length`.
- A single row's Discard and Stage send a rename's `from` path with it.
- A Discard of both kinds trashes only after the revert answered yes. A refused revert trashes nothing.
- Stage All under mixed skips a kind whose held count is 0, and stops when the first stage is refused.
- A failed uncut read in Discard All is said where a write's answer is said (`repositories.say`, a new member of the store), and nothing is asked.
- The suggest body carries `untracked: false` only under hidden. The server reads any other value, or none, as true.
- `askTrash` keeps its export because the existing `tests/views/shared/changes/discard-untracked.test.ts` (the guarded entry at `guarded.md:91`) imports it. It is now used inside change-menu.ts alone, so the unused-exports list gains it.
- The fold id `untracked` kept in a closed list under mixed is not pruned, by today's rule.

## Visible changes (before and after)

The Repositories view, a repository with a.ts changed and b.ts new, `git.untracked_changes` mixed (the default):
- Before: Changes 1 (a.ts M) and Untracked 1 (b.ts `?` in slate).
- After: Changes 2 lists a.ts M (modified colour) and b.ts U (green name and letter), with no Untracked group. Hovering b.ts shows "b.ts" and then "Untracked, a new file git does not track. Open it in a source tab". A press, Enter and Cmd+Enter open b.ts in a source tab.

b.ts's right-click menu:
- Before: in Untracked, with Open File, Stage, Discard, Add to .gitignore and Reveal.
- After: in Changes, with the same items, and no Open Changes, Open File (HEAD) or Open File (Index).

Discard on b.ts:
- Before: the Trash question from the Untracked row.
- After: the same Trash question from its row in Changes. The button's hover words are those of Untracked's Discard.

A selection of a.ts and b.ts, or a folder src/ holding both:
- Before: not possible across groups.
- After: Stage stages both in one write. Discard asks "Throw away the change to 1 changed file and move 1 new file to the Trash?" (a folder row adds "in src"). The detail is "Each changed file goes back to what is staged, or to what is committed when nothing is, with no undo; each new file goes to the Trash, where you can restore it." A yes reverts, then trashes.

The Changes head under mixed:
- Before: Stage All Changes and Discard All Changes on Changes, plus Stage All Untracked and Discard All Untracked on Untracked.
- After: Stage All Changes stages both kinds, the changed ones first. Discard All Changes asks one question naming both counts, the Trash question for new files alone, or the restore question for changed files alone with the mixed detail. With 250 new files it names 250 and trashes 250.

Open Changes on the Changes head under mixed:
- Before: the diff of the changed files.
- After: each new file is added to that diff as a whole file added.

The count badges (repository row, head, session's repository row, rail):
- Before: every change counted.
- After: under hidden the new files are not counted. The repository row, session badge and rail show 0 for a repository holding only new files.

The commit box under hidden with nothing staged and only new files:
- Before: Commit enabled; its question names the new files and stages them.
- After: Commit is disabled, or Sync Changes or Publish Branch as the branch state gives.

The commit box under hidden with 1 changed and 2 new files: the question names 1 changed file and no new file, and stages a.ts alone. Suggest is written from a.ts's diff alone.

Discard All Untracked Changes under separate with 250 new files:
- Before: names and trashes the 200 listed.
- After: names 250 and trashes 250 (the uncut read).

A renamed file's Discard and Stage:
- Before: only the new path is sent.
- After: the path it came from is sent too, in the same write (test row "mixed, a renamed file's row reverts it by both of its paths"). What git then does to the old path was not run against a repository, so it is not verified.

The Settings view, Git section: a new row, "git.untracked_changes", a choice of mixed, separate and hidden, with its help.

The Help page: the three lines of part H.

Unchanged: the Deposits view (its letters come from `deposit-rows.ts`; git never reports a single `U`) and the Files view colours (`decorations.ts`, not changed).

Looks owed at landing, each with the view, the state and what should be seen:
- Repositories view, mixed, a.ts changed and b.ts new: one Changes group of 2, b.ts with a green U and a green name, its hover words, and a press opening the file.
- Repositories view, separate: exactly today's three groups.
- Repositories view, the setting switched from separate to mixed in the Settings view: Untracked folds into Changes at once, its count summed.
- Repositories view, mixed, Open Changes on the Changes head: new files shown as whole files added.
- A session's Changes section, mixed: the same single Changes group and U rows. The repository badge counts both.
- Deposits view: unchanged.
- Files view: new files keep their colour under every value.
- Settings view, Git section: the row with three values.

## Sentences that describe the changed behaviour

- GroupList.svelte head, "Discard All Untracked Changes and Stage All Untracked on the untracked one": rewritten. It said "Stage All on the untracked one", which left out the Discard control it holds.
- GroupList.svelte head, the new paragraph on `git` as the split and `shownChanges`: rewritten.
- GroupList.svelte head, "Discarding in the untracked group moves the paths to the Trash ... naming the count": still true.
- GroupList.svelte head, "`folder` ... Discard All Untracked trashes them, the questions count them": still true. They are the folder's paths, read uncut where cut.
- change-menu.ts head, the folder-row paragraph: rewritten to "Stage, Discard and Add to .gitignore in Changes and in Untracked", since `folderMenu` offers them.
- change-menu.ts head, "Open File (HEAD) ... for a changed file's Staged row and Changes row alike; an untracked path has neither": rewritten.
- change-menu.ts head, the new paragraph on mixed: rewritten.
- `changeMenu` doc: a sentence was added.
- `askDiscardFolder` and `folderPicked` docs: rewritten.
- `changePicked` doc: rewritten.
- ChangeRow.svelte head, "A Discard picked there asks the question the row's Discard control asks: the restore question on a changed row, and on an untracked row the Trash question": still true. A new paragraph covers mixed.
- FolderRow.svelte head: a new paragraph was added. The existing sentences are still true.
- CommitBox.svelte head: a new paragraph was added on the shown state and hidden. "Such a box reads the state as sent" was added to the paragraph on `way`.
- Changes.svelte head: a sentence was added on `shown` and `git`.
- RepoList.svelte head: "The badge counts the changes the tab lists (`stateOf`)" was rewritten to add "as `git.untracked_changes` shows them".
- Repositories.svelte head: a sentence was added.
- Repo.svelte head: a sentence was added.
- ChangesSection.svelte head: the Cmd+Enter sentence was rewritten.
- ChangesRepository.svelte head: the badge sentence was rewritten.
- ChangesRepo.svelte head: a sentence was added.
- changes-folds.ts `git`: the doc was rewritten.
- diff-read.ts head and the `groupList` and `readPaneDiff` docs: rewritten.
- rail-badges.svelte.ts `repositoriesCount` doc: a sentence was added. "the held merge, staged, changes and untracked counts summed" is still true of the shown state.
- limited.ts `commitStage` doc: a sentence was added.
- repositories.ts `STATUS_TONES` doc: a sentence was added. `NEW_LETTER` is new.
- repositories.svelte.ts: the `suggest`, `suggestFolder`, `discardPaths`, `discardAll` and `trashUntracked` docs were rewritten to name the answer and `untracked`. `say` is new.
- git-diffs.ts head, "every tracked change and every untracked path, the Stage All of each group": rewritten to add "or under `git.untracked_changes` hidden every tracked change alone".
- git-diffs.ts `fileDiff` and `commitDiff` docs: rewritten.
- git-routes.ts `gitBodyShape` doc, `GitOptions.suggest` and `suggestFor` docs: rewritten.
- files.ts head: rewritten to name `untrackedChanges`.
- settings.test.ts head: rewritten to name the reader.
- open-version.test.ts head: rewritten for the new-file row.
- config/defaults/behavior.yml: a comment line was added.
- config/options/behavior.yml: a help text was added.
- config/text: `git.discard_all_detail` "Untracked files are kept" is still true where it is used (Changes under separate and hidden), and under mixed the new `discard_mixed_detail` is used.
- HELP.md: line 218 is new, and lines 219 and 220 are rewritten as part H words them.

## Anything wrong in the brief

- The ASCII gate names `bin`, which the worktree does not hold. `find` prints `bfs: error: bin: No such file or directory.` and the gate runs over the rest.
- The case "absent" and the case "purple" cannot be run as the reader's cases on the unchanged tree, because the key, its entry and its reader do not exist there (first-run-config: entry null, problems `[]`).

## Repair round 1

Not done: nothing. Every item of `agents/briefs/O210-round1.md` is built; the table below names the command behind each row.

Open items for the orchestrator, each a visible result of this round that no ruling names:

1. Item 10 found that a Discard of an intent-to-add path empties the file, on the base and on round 0 (run below). The fix un-adds such a path (`git rm --cached`) and restores the rest, so after a Discard of such a rename `old` is back with its committed text and `new` stays on disk with its text as an untracked file (under mixed, a U row in Changes). The other way to keep both files' content is to move `new` to the Trash, which needs the Trash to take an intent-to-add path (it refuses one today, git-index.ts `trashUntracked`, "not_untracked") and the row's question to count it as a new file. I took the un-add, since it ends the cause in the one place every Discard reaches (`discard` and `discardAll`), and it loses nothing. The same cause, and the same fix, covers a plain `git add -N` file and Discard All Changes, which emptied such files on the base too.
2. While Discard All's uncut read runs, the repository is held busy (item 4), so the repository's message line shows "Working" (`busyWords`, which falls back to `t('git.busy')`, config/text/views/sessions/changes.yml:14, since `'read'` has no running words of its own) with its Cancel button (RepoMessage.svelte:28-38), and every control of the repository waits. Cancel ends the read (its fetch is aborted) and nothing is asked.
3. `sh utils/unused-exports.sh | diff <base list> -` differs on one line not from this step: `src/lib/server/root/context.ts: OculusRequest, ContextDependencies` on the base list, `ContextDependencies` now. `git diff --name-only | xargs grep -ln OculusRequest` prints nothing (exit 1), and `grep -rln OculusRequest src tests | sort | md5 -q` is `92dbbd51bd4f16a19de1456f9d5bc756` in both trees, so no file of this step changes it.

| Item | State | Command and output |
| --- | --- | --- |
| 1. Spec 1, Proof 1: first runs and after-runs by programs written with Write, sources quoted | DONE | `cases.ts`, `server.ts`, `diff-commands.ts`, `keys.ts`, `rename-ita.sh`, `rm-ita.sh`, sources and both trees' outputs below |
| 2. Behaviour 1: no extra `git status`; the new-file read only for paths listed as `?` | DONE | `diff-commands.ts`: 200 new files, named new: `[["check-attr",200],["config",200]]`; 200 changed files: `[["diff",200],["show",200],["check-attr",200],["config",200]]`, the base's exactly |
| 3. Behaviour 2: a failed uncut read is said, no rejection left | DONE | untracked-writes.test.ts row 'mixed, the uncut read never answered (its fetch rejected)...' passes: writes `['uncut', 'fail The changes of this repository could not be read in full.']` |
| 4. Standards 5: second press, close, later state; key and route field checks | DONE | statement below; `keys.ts` output below; `grep` of duplicates and collisions below |
| 5. Standards 4: the uncut read once | DONE | `grep -rn "changesUrl(\|readUncut(" src`: `changesUrl(` is defined at repositories.ts:95 and called only at limited.ts:218, inside `readUncut` (limited.ts:212); `readUncut(` is called at GroupList.svelte:230, diff-read.ts:171 and uncut-reads.svelte.ts:103 |
| 6. Standards 1: `askTrash` local; G33 through `discardHead` | DONE | `grep -rn "askTrash\b" src tests` outside change-menu.ts: nothing (exit 1); change-menu.ts:410 `function askTrash(`, not exported; discard-untracked.test.ts `Tests 3 passed (3)` |
| 7. Standards 2: the two limited.test.ts tests removed | DONE | `grep -c "the stage of a commit with nothing staged in a tab limited to a folder" limited.test.ts`: `0`; the input the table lacked is the row 'separate in a tab limited to a folder stages both kinds of its paths, past 200' |
| 8. Standards 3: no timer turn | DONE | `grep -n setTimeout tests/views/shared/changes/untracked-writes.test.ts`: nothing (exit 1) |
| 9. Proof 2: git-ops.test.ts run | DONE | `env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=4 tests/server/git/git-ops.test.ts`: `Test Files 1 passed (1) / Tests 21 passed (21)`; with git-write.test.ts, routes/git/untracked.test.ts and folder.test.ts: `Test Files 4 passed (4) / Tests 49 passed (49)` |
| 10. Point (g): the Discard of an intent-to-add rename | DONE | `rename-ita.sh` shows `new` left at 0 bytes; fixed in git-index.ts `keptIntended`; git-ops.test.ts table 'a Discard of an intent-to-add path keeps its text (G162)', 4 rows pass, and fail on the base copy |
| Verify: vitest, the tests of the changed files | DONE | `env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=4 tests/server/git/folder.test.ts tests/server/git/git-ops.test.ts tests/server/git/git-write.test.ts tests/server/git/untracked tests/server/git/refs tests/state/sources/repositories tests/state/system/refactor-preview.test.ts tests/views/shared/changes tests/views/sources/repositories tests/data/sources/config/settings tests/server/accounts/connect/git/routes.test.ts tests/routes/git/untracked.test.ts`: `Test Files 26 passed (26) / Tests 322 passed (322)` |
| Verify: tests/routes/git and deposit checks | DONE, with load timeouts | see "Timeouts" below |
| Verify: prettier, eslint over the 41 changed source files | DONE | `xargs npx prettier --check < lint.txt`: `All matched files use Prettier code style!`; `xargs npx eslint < lint.txt`: exit 0 |
| Verify: `npm run check` | DONE | `COMPLETED 4759 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| Verify: ASCII gate | DONE | the spec's `LC_ALL=C perl ...` over `$(find src tests bin config -type f ! -name local.yml)`: no output, exit 0 |
| Verify: unused exports | DONE | `diff` with the base list: the one `context.ts` line of open item 3 |
| Verify: generators | DONE | `npm run diagrams` and `npm run docs:palette` ran; `git diff --stat docs` is the same 7 files, 19 insertions, 18 deletions, before and after |
| Verify: sizes | DONE | `wc -l`: git-write.ts 852, git-index.ts 692, change-menu.ts 529, repositories.svelte.ts 768, repositories.ts 703, GroupList.svelte 425 (a component, under 520), untracked-writes.test.ts 547; no comment line past 100 columns (`awk 'length > 100 && /^[ \t]*(\/\/\|\*\|\/\*)/'` over every changed and new .ts and .svelte file: nothing) |
| Scratch removed | DONE | `rm -rf .agents/scratch`, then `ls .agents/scratch`: No such file or directory |

### What changed in this round

- Item 2. `fileDiff` (git-diffs.ts:281-301) takes `added`; with it and not staged, the diff is the new file's read from the disk (`untrackedDiff`, or `pastLimit` past the bound) and no git runs. Without it the read is the base's: one `git diff`, and `--ours` for a conflict. The `untrackedAmong` branch is gone. `fileSides` (git-reads.ts:169-189) passes `added`; `handleGitGet` reads it from `untracked=1` (git-reads.ts:243-246), and `ReadOptions.diff` carries it. `fileDiffUrl(root, path, staged, added)` (repositories.ts:118-126) adds `untracked=1` only when `added`. diff-read.ts `groupList` answers the group's entries (`groupEntries`) and the read names `entry.status === '?'`. `groupPaths` is removed, its one caller gone.
- Item 5. `readUncut(get, root, folder)` (limited.ts:212-223) is the uncut read: the GET, then `changesAnswerOf`, and for a GET that rejects the view's own sentence; it never rejects. `changesAnswerOf` is local to limited.ts. uncut-reads.svelte.ts `#load`, diff-read.ts `groupList` and GroupList.svelte `uncutFor` call it; folder.test.ts reads through it over `handleGitGet`.
- Items 3 and 4. The store's `holding(root, read)` (repositories.svelte.ts) runs a read with the root marked busy (`acting[root] = 'read'`), answers null with nothing run while the root is busy, and answers null when a Cancel aborted the read's signal; `cancel` aborts a held read instead of posting a git cancel. GroupList's `uncutFor` reads through `holding`, with the fetch given the read's signal, and answers null once the section was closed (an `$effect` teardown sets `closed`). `DiscardHeadDeps.uncut` may answer null, and `discardHead` then asks nothing.
- Item 6. `askTrash` is not exported. discard-untracked.test.ts calls `discardHead` with a tab limited to `projects/alpha`: separate on the list as sent, separate on a cut list read uncut, and mixed on Changes holding new files only. Its head comment says so.
- Item 7. The describe is removed; the table has the row 'separate in a tab limited to a folder stages both kinds of its paths, past 200', and every row now also checks that no staged path lies outside the folder (`outside: 0`), the check the removed test made.
- Item 8. The recorder keeps each mock write's promise, and `settled` waits on them, again for each write an answer started, until none is left.
- Item 10. `discard` moved from git-write.ts to git-index.ts beside `discardAll` (git-write.ts held 871 of its 880 lines, and server/git/ holds its 10 items). Both call `keptIntended` (git-index.ts:305-321): `git diff --name-only -z --no-renames --diff-filter=A` lists the intent-to-add paths, those among the paths the Discard names (all of them for Discard All of the whole repository) are un-added with `git rm --cached --quiet` through `removeIn`, their paths on standard input as literal names, and the rest are restored. `removeIn` takes the `extra` (input, env) of `run`. git-routes.ts and git-write.test.ts import `discard` from git-index.ts.

Cost of item 10, by reading git-index.ts: a row's Discard runs `status` (`untrackedAmong`), `diff`, then `restore` (and `rm` when an intent-to-add path is among its paths), where the base ran `status` and `restore`; Discard All of the whole repository runs `diff`, then `restore`, where the base ran `restore`; Discard All in a tab limited to a folder runs, after the read of the listed paths (`listedPaths`, as on the base), `diff`, then `restore`. Each adds `rm` when an intent-to-add path is among its paths. One command more per press, none per file (read from the base's `discard` in git-write.ts and `discardAll` in git-index.ts, and the current ones at git-index.ts:252-304).

### Item 4: what the code does in flight

- A second press of Discard All while its uncut read runs: the read holds the root busy (`holding`), so the head's buttons are disabled and its menu is empty (GroupList.svelte `stuck`, :169-171, used at :284 and :385-419), and a second call of `holding` on the root answers null at once, so `discardHead` asks nothing.
- A second press while the question is open: the question is drawn by ui/controls/confirm/Confirm.svelte, a modal (`<Modal alert ...>`, :102; its head comment, :9, "modal, focus on the confirm, Escape cancels"), so no control behind it takes a press.
- A second press of Discard All, Stage All or a row's Discard while its first write runs: `send` marks the root busy before its first await (repositories.svelte.ts `send`, `state.acting = ...` before `await writes.writeGit`), the controls are disabled while busy, and `send` refuses a write on a busy root. The second write of a pair (`stageHead`'s second kind, `revertThenTrash`'s Trash, Discard All's Trash after its revert) is called in the continuation of the first's answer, a microtask after `send` cleared the mark, so no press runs between the two.
- The section or tab closed while the read runs: the teardown sets `closed`, `uncutFor` answers null when the read returns, nothing is asked or said, and `holding` clears the busy mark in its `finally`. The fetch is not aborted on close and runs to its end; its answer is dropped.
- Cancel while the read runs: `cancel` aborts the read's fetch, `readUncut` answers the failure, `holding` answers null because the signal was aborted, and nothing is asked or said.
- A later state of the repository arriving while the read runs: `discardHead` counts and acts on the lists the read answered and the `git` captured at the press; the channel's new state changes neither. If the repository changed between the read and the yes, the revert (`discardAll` for the whole repository, `discardListed` of the read's paths in a tab limited to a folder) reverts what git holds then, and the Trash of the read's new paths is refused whole by the server before any file moves when one of them is no longer untracked (git-index.ts `trashUntracked`, the `not_untracked` check inside the loop that builds the list, before the loop that moves), and that refusal is said where a write's answer is said.
- Stage All during the read of Discard All: the root is busy, so it is disabled and `send` refuses it.

The key `git.untracked_changes` and the route field `untracked` (`keys.ts`, below):

- Empty: the key `''` reads `mixed` with the finding "must not be empty; the default is used"; ` `, `Mixed`, `7` and `null` read `mixed` with their findings. The body field `untracked` reads true for absent, `''`, `0`, `"false"` and `null`, and false only for the boolean `false`, which is the only value the commit box sends for hidden. The query field reads the new-file diff only for `untracked=1`; `untracked=`, `0` and `true` read the plain diff, and for a repeated field the first value counts.
- Duplicated: `grep -rn --exclude=local.yml "untracked_changes" config` prints the one key line in config/defaults/behavior.yml:558, its comment at :553, and the one entry in config/options/behavior.yml:1299. `grep -n "^    untracked:" src/lib/server/git/git-routes.ts` prints the one field at :339; `grep -n "'untracked'" src/lib/server/git/git-reads.ts` prints the one query read at :245.
- Colliding: no other key of the shipped config ends in `untracked_changes` (the same grep), and the hub's own config is user data outside the step. The query name `untracked` is read only by the `diff=` read; the other reads of `handleGitGet` read no such name (`grep -n "parameters.get(" git-reads.ts`). A `staged=1` request with `untracked=1` reads the staged diff, since `fileDiff` takes `added` only when not staged.
- Reach of `untracked=1`: the read is held to the repository by `checkPaths` (git-write.ts:263-278) and reads with no link followed, as before; it no longer asks git whether the path is untracked, so it can read an ignored file of the repository as a new file. The page's own file read reaches the same files: GET `/api/file/<root>/<path>` serves any file of an open workspace's folders (src/routes/api/(files)/(local)/file/[root]/[...path]/+server.ts, through `serveFile`), under the same origin guard.

### Timeouts

`env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=4 tests/routes/git tests/server/git/deposit/compare/checks.test.ts` on the worktree, at `load averages: 14.96 10.65 10.74` (`uptime`): `Test Files 2 failed | 5 passed (7) / Tests 2 failed | 115 passed (117)`, both `Error: Test timed out in 5000ms.`: git.test.ts 'refuses each asking action unconfirmed, and takes it confirmed with its fields' and checks.test.ts 'gives each row its verdict and its finding, and keeps the results in the results file' (G156).

- git.test.ts runs no git: its `run` is the fake at git.test.ts:38-41 (`ran.push(...)`). The same two files with `--maxWorkers=1`: git.test.ts passes, and checks.test.ts times out on the same row (`Tests 1 failed | 21 passed (22)`).
- The same command on the base copy: `Test Files 1 failed | 6 passed (7) / Tests 1 failed | 116 passed (117)`, the one failure the same checks.test.ts row, `Test timed out in 5000ms`. checks.test.ts imports no file this step changes (its imports, lines 23-62, are dates, finding-text, guards, hub-names, auth, channels, deposit, deposit-routes, deposit-tree, writes and test fixtures; `git diff --name-only | grep -n "deposit\|compare"` prints nothing).

### The round's new and changed test rows on the unchanged tree

A copy of the base (`migration-O210-base`'s src, tests, config and utils, the worktree's package.json, tsconfig.json, vite.config.ts, .npmrc and .svelte-kit, and a link to its node_modules) in `.agents/scratch/basecopy`, with git-ops.test.ts, git-write.test.ts, folder.test.ts, limited.test.ts, discard-untracked.test.ts and untracked-writes.test.ts copied in (`cmp` with the worktree's: the same, but for discard-untracked.test.ts, whose head comment was rewrapped to 100 columns after the copy). `env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=4 <the six files>`, its FAIL lines and totals:

```
 FAIL |unit| tests/server/git/folder.test.ts > the commit limited to a folder > commits every changed and untracked path of the folder past 200 a commit with nothing staged takes
 FAIL |unit| tests/server/git/git-ops.test.ts > a Discard of an intent-to-add path keeps its text (G162) > 'a row\'s Discard of a file added with...'
 FAIL |unit| tests/server/git/git-ops.test.ts > a Discard of an intent-to-add path keeps its text (G162) > 'a row\'s Discard of a rename, both of...'
 FAIL |unit| tests/server/git/git-ops.test.ts > a Discard of an intent-to-add path keeps its text (G162) > 'Discard All Changes of a tab limited ...'
 FAIL |unit| tests/server/git/git-ops.test.ts > a Discard of an intent-to-add path keeps its text (G162) > 'Discard All Changes of the whole repo...'
 FAIL |unit| tests/server/git/git-write.test.ts > branches > switches to another branch
 FAIL |unit| tests/server/git/git-write.test.ts > staging > discards a tracked change
 FAIL |unit| tests/server/git/git-write.test.ts > staging > stages a path whose type changed and discards it, the whole path each time
 FAIL |unit| tests/server/git/git-write.test.ts > staging > stages, unstages and discards a path whose name holds brackets, and not the path they match
 FAIL |unit| tests/server/git/git-write.test.ts > the merge back > leaves a conflicted merge in progress and names what conflicted
 FAIL |unit| tests/state/sources/repositories/changes/limited.test.ts > the plan of a commit with nothing staged under each value of git.untracked_changes > 'hidden in a tab limited to a folder s...'
 FAIL |unit| tests/state/sources/repositories/changes/limited.test.ts > the plan of a commit with nothing staged under each value of git.untracked_changes > 'hidden stages the changed files of th...'
 FAIL |unit| tests/views/shared/changes/discard-untracked.test.ts > ... 'mixed, Disc...
 FAIL |unit| tests/views/shared/changes/discard-untracked.test.ts > ... 'separate, t...
 FAIL |unit| tests/views/shared/changes/discard-untracked.test.ts > ... 'separate, t...
 FAIL |unit| tests/views/shared/changes/untracked-writes.test.ts [ tests/views/shared/changes/untracked-writes.test.ts ]
 Test Files 6 failed (6)
 Tests 15 failed | 49 passed (64)
Error: Cannot find module '../../../../src/lib/state/sources/repositories/changes/untracked.ts' imported from ...
```

The error kinds of the five files that load (`grep -E "^(TypeError|AssertionError|Error):" | sort | uniq -c`): `TypeError: discard is not a function` 5, `TypeError: discardHead is not a function` 1, `TypeError: readUncut is not a function` 1, `AssertionError: expected { held: ... } to deeply equal { held: ... }` 2 (the two Discard All rows of G162), `AssertionError: expected { changed: 250, untracked: 230, ...} to deeply equal { changed: 250, untracked: +0, ...}` and its 409/50 twin (the two hidden rows), and two git-write.test.ts rows that fail on the repository the failed `discard` rows left dirty (`a clean tree: expected false to be true`, `expected 'The repository has changes of its own...' to contain 'kept.txt'`).

The assertion of 'Discard All Changes of the whole repository' on the base copy (`npx vitest run tests/server/git/git-ops.test.ts -t "Discard All Changes of the whole"`):

```
-     "moved.txt": "one
- two
- three
- four
- five
- six
- seven
- eight
- added
- ",
+     "moved.txt": "",
    "status": [
-     "?? moved.txt",
+     " A moved.txt",
```

The same six files on the worktree pass (in the related run above).

### Program sources and runs

Every program ran from the worktree root with `S=$PWD/.agents/scratch && export TMPDIR=$S GIT_CEILING_DIRECTORIES=$S`, and node's ExperimentalWarning lines are left out of the outputs. "Base" is `/Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O210-base`; "worktree" is this worktree. Each program loads only itself and the tree it is given; none loads another scratch file.

#### diff-commands.ts (item 2)

```ts
// Scratch program: the git commands the server runs for one Open Changes over a group of 200 changed
// files and over a group of 200 new files, one file's diff read (`fileSides`) per path, as the pane
// reads them. Run as: node --experimental-strip-types diff-commands.ts <tree> <scratch dir> <flag>
// where <tree> is the checkout whose src/ is loaded and <flag> is "flag" when the pane names the new
// files to the read (the request's `untracked=1`) and "plain" when it does not.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [tree, scratch, flag] = process.argv.slice(2);
const { fileSides } = await import(join(tree, 'src/lib/server/git/git-reads.ts'));
const { engineDir, loadConfig, textCatalog } = await import(
    join(tree, 'src/lib/data/sources/config.ts')
);
const { noCredentials } = await import(join(tree, 'tests/fixtures/doubles.ts'));

const root = mkdtempSync(join(scratch, 'repo-'));
const git = (...args: string[]): string =>
    execFileSync('git', ['-C', root, ...args], { encoding: 'utf8' });
git('init', '-q');
git('config', 'user.email', 'x@example.invalid');
git('config', 'user.name', 'x');
const name = (prefix: string, at: number): string => `${prefix}-${String(at).padStart(3, '0')}.ts`;
mkdirSync(join(root, 'c'));
mkdirSync(join(root, 'n'));
for (let at = 0; at < 200; at += 1) writeFileSync(join(root, 'c', name('c', at)), 'one\n');
git('add', '.');
git('commit', '-q', '-m', 'one');
for (let at = 0; at < 200; at += 1) {
    writeFileSync(join(root, 'c', name('c', at)), 'two\n');
    writeFileSync(join(root, 'n', name('n', at)), 'new\n');
}

const text = textCatalog(loadConfig(engineDir()).config);
const at = { root, credentials: noCredentials() };
const roots = [root];

for (const kind of ['changed', 'new']) {
    const trace = join(scratch, `trace-${flag}-${kind}.txt`);
    writeFileSync(trace, '');
    process.env.GIT_TRACE = trace;
    let first = '';
    let failed = 0;
    for (let at2 = 0; at2 < 200; at2 += 1) {
        const path = kind === 'changed' ? `c/${name('c', at2)}` : `n/${name('n', at2)}`;
        const added = flag === 'flag' && kind === 'new';
        const read = await fileSides(at, path, false, text, roots, added);
        if (!read.ok) failed += 1;
        if (at2 === 0) {
            first = read.ok
                ? JSON.stringify({
                      head: read.value.files[0]?.head ?? null,
                      original: read.value.files[0]?.original ?? null,
                      modified: read.value.files[0]?.modified ?? null
                  })
                : `refused: ${read.error}`;
        }
    }
    delete process.env.GIT_TRACE;
    const counts = new Map<string, number>();
    for (const line of readFileSync(trace, 'utf8').split('\n')) {
        const command = /trace: built-in: git (\S+)/.exec(line)?.[1];
        if (command !== undefined) counts.set(command, (counts.get(command) ?? 0) + 1);
    }
    console.log(`${kind}, 200 paths, ${flag}: git commands ${JSON.stringify([...counts])}`);
    console.log(`${kind}, failed reads: ${failed}; first path's answer: ${first}`);
}
```

Command: `node --experimental-strip-types $S/diff-commands.ts <tree> $S <flag>`, flag `flag` and `plain`. The base takes no sixth argument, so its `flag` run is its plain read.

Base, `flag` and `plain` alike:

```
changed, 200 paths, flag: git commands [["diff",200],["show",200],["check-attr",200],["config",200]]
changed, failed reads: 0; first path's answer: {"head":["diff --git a/c/c-000.ts b/c/c-000.ts","index 5626abf..f719efd 100644","--- a/c/c-000.ts","+++ b/c/c-000.ts"],"original":"one\n","modified":"two\n"}
new, 200 paths, flag: git commands [["diff",200],["check-attr",200],["config",200]]
new, failed reads: 0; first path's answer: {"head":null,"original":null,"modified":null}
```

Worktree, `flag` (what the pane sends: new files named new, changed files not):

```
changed, 200 paths, flag: git commands [["diff",200],["show",200],["check-attr",200],["config",200]]
changed, failed reads: 0; first path's answer: {"head":["diff --git a/c/c-000.ts b/c/c-000.ts","index 5626abf..f719efd 100644","--- a/c/c-000.ts","+++ b/c/c-000.ts"],"original":"one\n","modified":"two\n"}
new, 200 paths, flag: git commands [["check-attr",200],["config",200]]
new, failed reads: 0; first path's answer: {"head":["diff --git a/n/n-000.ts b/n/n-000.ts","new file mode 100644","--- /dev/null","+++ b/n/n-000.ts"],"original":"","modified":"new\n"}
```

Worktree, `plain` (a request that names nothing new reads as the base does):

```
changed, 200 paths, plain: git commands [["diff",200],["show",200],["check-attr",200],["config",200]]
changed, failed reads: 0; first path's answer: {...the same as above...}
new, 200 paths, plain: git commands [["diff",200],["check-attr",200],["config",200]]
new, failed reads: 0; first path's answer: {"head":null,"original":null,"modified":null}
```

Before and after, one Open Changes on a group of 200 new files: round 0 ran `diff` 200, `status` 200, `rev-parse` 1, `check-attr` 200, `config` 200 (the same program's `plain` run on the worktree before this round's change); now `check-attr` 200 and `config` 200. On a group of 200 changed files: `diff` 200, `show` 200, `check-attr` 200, `config` 200 at the base, at round 0 and now.

#### cases.ts (item 1, every case that is not a server read)

```ts
// Scratch program: the cases of step O210's brief, each run through the functions the views call,
// loaded from the checkout <tree> names. Run as: node --experimental-strip-types cases.ts <tree>.
// `$lib/...` and extensionless relative imports are resolved by the hook below as SvelteKit
// resolves them; the runes a `.svelte.ts` module uses are given as plain functions. A function the
// tree lacks is printed as "missing", and on such a tree the case prints what the tree's own code
// does in its place (base GroupList.svelte:184-230, transcribed in `baseHead`).
import { existsSync, statSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const tree = process.argv[2];
const lib = join(tree, 'src/lib');

/** The file a specifier names, trying the endings SvelteKit tries. */
function fileOf(base: string): string | null {
    for (const end of ['', '.ts', '.svelte.ts', '.js', '/index.ts']) {
        const path = base + end;
        if (existsSync(path) && statSync(path).isFile()) return path;
    }
    return null;
}

registerHooks({
    resolve(specifier, context, next) {
        if (specifier.startsWith('$lib/')) {
            const file = fileOf(join(lib, specifier.slice('$lib/'.length)));
            if (file !== null) return { url: pathToFileURL(file).href, shortCircuit: true };
        }
        if (specifier.startsWith('.') && context.parentURL?.startsWith('file:')) {
            const parent = fileURLToPath(context.parentURL);
            const file = fileOf(join(parent, '..', specifier));
            if (file !== null) return { url: pathToFileURL(file).href, shortCircuit: true };
        }
        return next(specifier, context);
    }
});

const plain = <T>(value: T): T => value;
Object.assign(globalThis, {
    $state: Object.assign(plain, { raw: plain, snapshot: plain }),
    $derived: Object.assign(plain, { by: (read: () => unknown) => read() }),
    $effect: Object.assign(() => {}, { root: () => () => {}, pre: () => {} })
});

type Mod = Record<string, any>;
async function load(path: string): Promise<Mod | null> {
    const file = join(tree, path);
    if (!existsSync(file)) return null;
    return (await import(pathToFileURL(file).href)) as Mod;
}

const config = (await load('src/lib/data/sources/config.ts'))!;
const catalogs = (await load('src/lib/data/sources/config/catalogs.ts'))!;
const files = (await load('src/lib/data/sources/config/settings/files.ts'))!;
const words = (await load('src/lib/state/shared/words/text.ts'))!;
const tree0 = (await load('src/lib/state/sources/repositories/change-tree.ts'))!;
const repos = (await load('src/lib/state/sources/repositories/repositories.ts'))!;
const limited = (await load('src/lib/state/sources/repositories/changes/limited.ts'))!;
const untracked = await load('src/lib/state/sources/repositories/changes/untracked.ts');
const menu = (await load('src/lib/views/shared/changes/groups/change-menu.ts'))!;
const { git } = (await load('tests/fixtures/sessions-fixture.ts'))!;

const shipped = config.loadConfig(config.engineDir()).config;
words.setCatalog(config.textCatalog(shipped));
const t = words.t;

type Entry = { path: string; status: string; added: null; deleted: null; from?: string };
const entry = (path: string, status: string, from?: string): Entry => ({
    path,
    status,
    added: null,
    deleted: null,
    ...(from === undefined ? {} : { from })
});
const many = (prefix: string, count: number, status: string): Entry[] =>
    Array.from({ length: count }, (_, at) => entry(`${prefix}-${at}.ts`, status));

/** The state the view draws under `how`: the tree's `shownChanges`, or the state as sent. */
const shown = (state: any, how: string): any =>
    untracked === null ? state : untracked.shownChanges(state, how);
/** The groups the Changes section draws, as `group:path=letter,...`. */
const groups = (state: any, how: string): string =>
    tree0
        .changeGroups(shown(state, how))
        .map(
            (group: any) =>
                `${group.id}:${group.entries
                    .map((one: Entry) => `${one.path}=${letterOf(group.id, one.status)}`)
                    .join(',')}`
        )
        .join(' | ');
/** The letter a row draws: U for a new file's row in Changes, git's own letter otherwise. */
const letterOf = (group: string, status: string): string =>
    untracked === null || untracked.rowGroup(group, status) === group ? status : repos.NEW_LETTER;

/** The questions asked, each answered yes, and the writes sent, each answered true. */
function recorder() {
    const log: string[] = [];
    const sent: Promise<boolean>[] = [];
    const write =
        (name: string) =>
        (...args: unknown[]): Promise<boolean> => {
            const shown = args
                .slice(1)
                .map((one) =>
                    Array.isArray(one) && one.length > 4 ? `[${one.length} paths]` : JSON.stringify(one)
                );
            log.push(`${name} ${shown.join(' ')}`);
            const answer = Promise.resolve(true);
            sent.push(answer);
            return answer;
        };
    return {
        log,
        settled: async (): Promise<void> => {
            let waited = 0;
            while (waited < sent.length) {
                const now = sent.length;
                await Promise.all(sent.slice(waited));
                waited = now;
            }
        },
        ask: (message: string, _detail: string, act: () => void) => {
            log.push(`ask "${message}"`);
            act();
        },
        stagePaths: write('stage'),
        unstagePaths: write('unstage'),
        discardPaths: write('discard'),
        trash: write('trash'),
        trashPaths: write('trash'),
        ignore: write('ignore'),
        ignorePaths: write('ignore'),
        stageAll: write('stageAll'),
        stageListed: write('stageListed'),
        discardAll: write('discardAll'),
        discardListed: write('discardListed'),
        fail: (sentence: string) => log.push(`fail ${sentence}`),
        openChange: write('openChange'),
        openHead: write('openHead'),
        openIndex: write('openIndex'),
        openFile: write('openFile'),
        compareWorkspace: write('compareWorkspace'),
        reveal: write('reveal')
    };
}

/** The groups the paths are drawn in under `how`, each with the paths it holds. */
function drawnIn(state: any, how: string, paths: string[]): [string, string[], Entry[]][] {
    const out: [string, string[], Entry[]][] = [];
    for (const group of tree0.changeGroups(shown(state, how))) {
        const held = paths.filter((path) => group.entries.some((one: Entry) => one.path === path));
        if (held.length > 0) out.push([group.id, held, group.entries]);
    }
    return out;
}

/**
 * A pick of a row's menu over `acted`, in the group the rows are drawn in under `how`. A selection
 * is kept to one group (the view's `actedPaths`), so paths drawn in two groups are named as such.
 */
async function rowPick(state: any, how: string, acted: string[], pick: string) {
    const parts = drawnIn(state, how, acted);
    if (parts.length > 1) return `drawn in ${parts.map(([id, held]) => `${id}[${held}]`).join(' and ')}`;
    const [[group, , entries]] = parts;
    const deps = recorder();
    menu.changePicked(pick, { root: '/r', group, path: acted[0], acted, entries }, deps, t);
    await deps.settled();
    return `${group} row: ${deps.log.join('; ')}`;
}

/** A pick of the folder rows of `folder` (`owned` a Group by Owner project row), one per group. */
async function folderPick(
    state: any,
    how: string,
    folder: string,
    paths: string[],
    pick: string,
    owned = false
) {
    const out: string[] = [];
    for (const [group, held, entries] of drawnIn(state, how, paths)) {
        const deps = recorder();
        const target = { root: '/r', folder, paths: held, group, owned, entries };
        menu.folderPicked(pick, target, deps, t);
        await deps.settled();
        out.push(`${group} row: ${deps.log.join('; ')}`);
    }
    return out.join(' || ');
}

/** The base's head actions, as base GroupList.svelte:184-230 runs them, for a tree with no `stageHead`. */
function baseHead(state: any, group: string, action: 'stage' | 'discard', deps: any): void {
    if (action === 'stage') {
        void deps.stageAll('/r', group);
        return;
    }
    if (group === 'untracked') {
        menu.askTrash('/r', limited.entryPaths(state.untracked), deps, t);
        return;
    }
    const count = state.unstaged.length;
    deps.ask(words.plural('git.discard_all_confirm', count, count), '', () => {
        void deps.discardAll('/r');
    });
}

/** A head's Stage All or Discard All, the uncut read answering `read`. */
async function headPick(state: any, how: string, group: string, action: 'stage' | 'discard', read?: any) {
    const deps = recorder();
    if (menu.stageHead === undefined) baseHead(state, group, action, deps);
    else {
        const target = { root: '/r', folder: '', git: state, group, untracked: how };
        const uncut = async () => {
            deps.log.push('uncut');
            return read ?? 'no read';
        };
        if (action === 'stage') await menu.stageHead(target, deps);
        else await menu.discardHead(target, { ...deps, uncut }, t);
    }
    await deps.settled();
    return deps.log.join('; ');
}

const print = (name: string, value: unknown): void => {
    console.log(`${name}: ${typeof value === 'string' ? value : JSON.stringify(value)}`);
};

const reader = files.untrackedChanges;
const findings = (map: any): string[] =>
    catalogs
        .settingFindings({ engine: config.engineDir(), hub: null, from: config.loadConfig(config.engineDir()).from }, map)
        .filter((one: any) => one.key === 'git.untracked_changes')
        .map((one: any) => one.message);
const options = config.loadConfig(config.engineDir()).config;

print('tree', tree);
print('functions missing', [
    ...(untracked === null ? ['changes/untracked.ts'] : []),
    ...(reader === undefined ? ['untrackedChanges'] : []),
    ...(menu.stageHead === undefined ? ['stageHead', 'discardHead'] : []),
    ...(menu.partedPaths === undefined ? ['partedPaths'] : [])
]);

// A, absent and purple.
const problemsOf = (map: any) => {
    const problems: unknown[] = [];
    const value = reader === undefined ? 'missing' : reader(map, problems);
    return {
        value,
        problems: problems.map((one: any) =>
            'problem' in one ? `${one.key}: ${one.problem.kind}` : `${one.key}: ${one.where}`
        )
    };
};
print('A absent: shipped default', shipped.git?.untracked_changes ?? null);
print('A absent: reader', problemsOf(shipped));
print('A absent: findings', findings(shipped));
const purple = { ...shipped, git: { ...shipped.git, untracked_changes: 'purple' } };
print('A purple: reader', problemsOf(purple));
print('A purple: findings', findings(purple));
const optionsMod = (await load('src/lib/data/sources/config/catalog/options.ts'))!;
const entryOf = Object.values(optionsMod.catalogOf(options) as Record<string, any>)
    .map((held) => held['git.untracked_changes'])
    .find((one) => one !== undefined);
print(
    'Settings row (look): option entry',
    entryOf === undefined
        ? null
        : { section: entryOf.section, control: entryOf.control, options: entryOf.options }
);

// B, the states.
const AB = git({ unstaged: [entry('a.ts', 'M')], untracked: [entry('b.ts', '?')] });
const H2 = git({ unstaged: [entry('a.ts', 'M')], untracked: [entry('b.ts', '?'), entry('c.ts', '?')] });
const ONLY_NEW = git({ untracked: [entry('b.ts', '?')] });
print('separate (look): groups', groups(AB, 'separate'));
print('separate (look): ? style', repos.statusStyle('?'));
for (const [name, state] of [
    ['hidden, 1 changed 2 new', H2],
    ['hidden, only new', ONLY_NEW]
] as const) {
    const drawn = shown(state, 'hidden');
    print(`${name}: groups`, groups(state, 'hidden'));
    print(`${name}: head count, listed count`, [
        drawn.unstaged.length,
        tree0.changeGroups(drawn).find((g: any) => g.id === 'untracked')?.entries.length ?? 'no group',
        repos.changeCount(drawn),
        limited.listedCount(drawn, '')
    ]);
    print(`${name}: commit plan`, limited.commitStage(state, '', 'hidden'));
    print(`${name}: action, pending`, [repos.actionButton(drawn), drawn.held.changes + drawn.held.untracked]);
}
print('mixed a.ts/b.ts: groups', groups(AB, 'mixed'));
print('mixed (look): U style', repos.NEW_LETTER === undefined ? 'missing' : repos.statusStyle(repos.NEW_LETTER));
print('mixed, Stage on b.ts', await rowPick(AB, 'mixed', ['b.ts'], 'stage'));
print('mixed, Discard on b.ts', await rowPick(AB, 'mixed', ['b.ts'], 'discard'));
print('mixed, Discard on a.ts', await rowPick(AB, 'mixed', ['a.ts'], 'discard'));
print('mixed, selection a.ts b.ts, Stage', await rowPick(AB, 'mixed', ['a.ts', 'b.ts'], 'stage'));
print('mixed, selection a.ts b.ts, Discard', await rowPick(AB, 'mixed', ['a.ts', 'b.ts'], 'discard'));
const SRC = git({ unstaged: [entry('src/a.ts', 'M')], untracked: [entry('src/b.ts', '?')] });
const BOTH = ['src/a.ts', 'src/b.ts'];
print('mixed, folder src/ both: groups', groups(SRC, 'mixed'));
print('mixed, folder src/ both, Stage', await folderPick(SRC, 'mixed', 'src', BOTH, 'stage'));
print('mixed, folder src/ both, Discard', await folderPick(SRC, 'mixed', 'src', BOTH, 'discard'));
const SRC_NEW = git({ untracked: [entry('src/b.ts', '?'), entry('src/c.ts', '?')] });
const NEW_ONLY = ['src/b.ts', 'src/c.ts'];
print('mixed, folder of new files, Discard', await folderPick(SRC_NEW, 'mixed', 'src', NEW_ONLY, 'discard'));
print('mixed, project row, Stage', await folderPick(SRC, 'mixed', 'alpha', BOTH, 'stage', true));
const NESTED = git({ untracked: [entry('dir/', '?')] });
print('mixed, nested dir/: groups', groups(NESTED, 'mixed'));
print('mixed, nested dir/, Discard', await rowPick(NESTED, 'mixed', ['dir/'], 'discard'));
const NESTED_SRC = git({ unstaged: [entry('src/a.ts', 'M')], untracked: [entry('src/dir/', '?')] });
print(
    'mixed, folder holding a changed file and a nested repository, Discard',
    await folderPick(NESTED_SRC, 'mixed', 'src', ['src/a.ts', 'src/dir/'], 'discard')
);

// Heads over a list the channel cut.
const BIG = git({
    unstaged: many('m', 3, 'M'),
    untracked: many('n', 200, '?'),
    held: { staged: 0, changes: 3, untracked: 250, merge: 0 }
});
const BIG_READ = {
    staged: [],
    unstaged: many('m', 3, 'M'),
    untracked: many('n', 250, '?'),
    conflicted: [],
    held: { staged: 0, changes: 3, untracked: 250, merge: 0 }
};
print('mixed, 250 new 3 changed: cut groups', repos.cutGroups(BIG));
print('mixed, Stage All Changes, both kinds', await headPick(BIG, 'mixed', 'changed', 'stage'));
print('mixed, Stage All Changes, only changed', await headPick(git({ unstaged: many('m', 3, 'M') }), 'mixed', 'changed', 'stage'));
print('mixed, Stage All Changes, only new', await headPick(ONLY_NEW, 'mixed', 'changed', 'stage'));
print('mixed, Discard All Changes, both kinds 250 new', await headPick(BIG, 'mixed', 'changed', 'discard', BIG_READ));
const headCount = shown(ONLY_NEW, 'mixed').unstaged.length;
print(
    'mixed, only new: the Changes head menu',
    menu.groupMenu('changed', headCount, false, t).map((item: any) => item.label)
);
print('mixed, Discard All Changes, only new', await headPick(ONLY_NEW, 'mixed', 'changed', 'discard'));
print('separate, Discard All Untracked, 250', await headPick(BIG, 'separate', 'untracked', 'discard', BIG_READ));

// Open Changes on the Changes head: the reads the pane sends, each answered with an empty diff.
const diffRead = (await load('src/lib/views/sources/repositories/diff/diff-read.ts'))!;
const fetched: string[] = [];
Object.assign(globalThis, {
    fetch: async (url: string) => {
        fetched.push(decodeURIComponent(String(url)));
        return Response.json({ ok: true, files: [], attributes: null, conflicted: false });
    }
});
for (const folder of [undefined, '']) {
    fetched.length = 0;
    const pane = { root: '/r', path: '', staged: false, worktree: false, group: 'changed', folder };
    await diffRead.readPaneDiff(pane, AB, '', () => null, 'mixed');
    print(`mixed, Open Changes on Changes, pane folder ${JSON.stringify(folder)}: reads`, fetched);
}

// A tab limited to a folder whose lists were cut.
const CUT = git({
    unstaged: many('f/m', 1, 'M'),
    untracked: many('f/n', 200, '?'),
    held: { staged: 0, changes: 1, untracked: 230, merge: 0 }
});
const CUT_READ = {
    staged: [],
    unstaged: many('f/m', 1, 'M'),
    untracked: many('f/n', 230, '?'),
    conflicted: [],
    held: { staged: 0, changes: 1, untracked: 230, merge: 0 }
};
const LIMITED = limited.limitedGit(CUT, 'f', CUT_READ);
const LIMITED_SHOWN = shown(LIMITED, 'mixed');
print('mixed, limited tab after the read: groups and sizes', tree0.changeGroups(LIMITED_SHOWN).map((g: any) => `${g.id}=${g.entries.length}`));
print('mixed, limited tab after the read: count', limited.listedCount(LIMITED_SHOWN, 'f'));
const limitedStage = recorder();
if (menu.stageHead !== undefined) {
    await menu.stageHead({ root: '/r', folder: 'f', git: LIMITED, group: 'changed', untracked: 'mixed' }, limitedStage);
} else {
    void limitedStage.stageListed('/r', 'changed', 'f', limited.entryPaths(LIMITED.unstaged));
}
await limitedStage.settled();
print('mixed, limited tab, Stage All Changes', limitedStage.log.join('; '));

// Folds: a closed folder of new files across a refresh.
const closedId = tree0.folderId('/r', 'changed', 'src');
const closedUntrackedId = tree0.folderId('/r', 'untracked', 'src');
print(
    'mixed, closed folder of new files after a refresh',
    tree0.prunedCollapsed([closedId, closedUntrackedId], '/r', shown(SRC_NEW, 'mixed'), '')
);

// Conflict and rename.
const CONFLICT = git({ conflicted: [entry('x.ts', 'UU')], untracked: [entry('b.ts', '?')] });
print('mixed, conflict: groups', groups(CONFLICT, 'mixed'));
const RENAMED = git({ unstaged: [entry('z/new.ts', 'R', 'a/old.ts')], untracked: [entry('m.ts', '?')] });
print('mixed, rename: groups', groups(RENAMED, 'mixed'));
print('mixed, rename, Discard', await rowPick(RENAMED, 'mixed', ['z/new.ts'], 'discard'));

// The right-click menu of a new file's row.
const labels = (group: string, status: string) =>
    menu.changeMenu(group, false, t, false, status).map((item: any) => item.label ?? '|');
print("mixed, a new file's row menu in its group", labels(untracked === null ? 'untracked' : 'changed', '?'));
```

Command: `node --experimental-strip-types $S/cases.ts <tree>`. Base (first run, unchanged tree):

```
tree: /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O210-base
functions missing: ["changes/untracked.ts","untrackedChanges","stageHead","discardHead","partedPaths"]
A absent: shipped default: null
A absent: reader: {"value":"missing","problems":[]}
A absent: findings: []
A purple: reader: {"value":"missing","problems":[]}
A purple: findings: []
Settings row (look): option entry: null
separate (look): groups: changed:a.ts=M | untracked:b.ts=?
separate (look): ? style: --tone-txt: var(--c-slate-txt)
hidden, 1 changed 2 new: groups: changed:a.ts=M | untracked:b.ts=?,c.ts=?
hidden, 1 changed 2 new: head count, listed count: [1,2,3,3]
hidden, 1 changed 2 new: commit plan: {"changed":1,"untracked":2,"paths":null}
hidden, 1 changed 2 new: action, pending: ["commit",3]
hidden, only new: groups: changed: | untracked:b.ts=?
hidden, only new: head count, listed count: [0,1,1,1]
hidden, only new: commit plan: {"changed":0,"untracked":1,"paths":null}
hidden, only new: action, pending: ["commit",1]
mixed a.ts/b.ts: groups: changed:a.ts=M | untracked:b.ts=?
mixed (look): U style: missing
mixed, Stage on b.ts: untracked row: stage ["b.ts"]
mixed, Discard on b.ts: untracked row: ask "Are you sure you want to DELETE the following untracked file: 'b.ts'?"; trash ["b.ts"]
mixed, Discard on a.ts: changed row: ask "Throw away the change to a.ts?"; discard ["a.ts"]
mixed, selection a.ts b.ts, Stage: drawn in changed[a.ts] and untracked[b.ts]
mixed, selection a.ts b.ts, Discard: drawn in changed[a.ts] and untracked[b.ts]
mixed, folder src/ both: groups: changed:src/a.ts=M | untracked:src/b.ts=?
mixed, folder src/ both, Stage: changed row: stage ["src/a.ts"] || untracked row: stage ["src/b.ts"]
mixed, folder src/ both, Discard: changed row: ask "Throw away the change to 1 path in src?"; discard ["src/a.ts"] || untracked row: ask "Are you sure you want to DELETE the following untracked file: 'src'?"; trash ["src/b.ts"]
mixed, folder of new files, Discard: untracked row: ask "Are you sure you want to DELETE the following untracked file: 'src'?"; trash ["src/b.ts","src/c.ts"]
mixed, project row, Stage: changed row: stage ["src/a.ts"] || untracked row: stage ["src/b.ts"]
mixed, nested dir/: groups: changed: | untracked:dir/=?
mixed, nested dir/, Discard: untracked row: ask "Are you sure you want to DELETE the following untracked file: 'dir'?"; trash ["dir/"]
mixed, folder holding a changed file and a nested repository, Discard: changed row: ask "Throw away the change to 1 path in src?"; discard ["src/a.ts"] || untracked row: ask "Are you sure you want to DELETE the following untracked file: 'src'?"; trash ["src/dir/"]
mixed, 250 new 3 changed: cut groups: ["untracked"]
mixed, Stage All Changes, both kinds: stageAll "changed"
mixed, Stage All Changes, only changed: stageAll "changed"
mixed, Stage All Changes, only new: stageAll "changed"
mixed, Discard All Changes, both kinds 250 new: ask "Throw away the changes to 3 paths?"; discardAll 
mixed, only new: the Changes head menu: []
mixed, Discard All Changes, only new: ask "Throw away the changes to 0 paths?"; discardAll 
separate, Discard All Untracked, 250: ask "Are you sure you want to DELETE the 200 untracked files?"; trash [200 paths]
mixed, Open Changes on Changes, pane folder undefined: reads: ["/api/git?diff=/r&path=a.ts&staged=0"]
mixed, Open Changes on Changes, pane folder "": reads: ["/api/git?diff=/r&path=a.ts&staged=0"]
mixed, limited tab after the read: groups and sizes: ["changed=1","untracked=230"]
mixed, limited tab after the read: count: 231
mixed, limited tab, Stage All Changes: stageListed "changed" "f" ["f/m-0.ts"]
mixed, closed folder of new files after a refresh: ["dir:/r:untracked:src"]
mixed, conflict: groups: merge:x.ts=UU | changed: | untracked:b.ts=?
mixed, rename: groups: changed:z/new.ts=R | untracked:m.ts=?
mixed, rename, Discard: changed row: ask "Throw away the change to z/new.ts?"; discard ["z/new.ts"]
mixed, a new file's row menu in its group: ["Open File","Stage Changes","Discard Changes","Add to .gitignore","Reveal in Explorer View"]
```

On the base the head's Discard All Changes is not offered with no changed file (`the Changes head menu: []`), so the line after it is the transcribed handler run where the view draws no control; the base's question counts the 200 listed of 250 (`DELETE the 200 untracked files`). No case showed the brief's own rules giving a wrong result.

Worktree (after):

```
tree: /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O210
functions missing: []
A absent: shipped default: mixed
A absent: reader: {"value":"mixed","problems":[]}
A absent: findings: []
A purple: reader: {"value":"mixed","problems":["git.untracked_changes: choice"]}
A purple: findings: ["git.untracked_changes must be one of mixed, separate, hidden, not \"purple\"; the default is used"]
Settings row (look): option entry: {"section":"Git","control":"choice","options":["mixed","separate","hidden"]}
separate (look): groups: changed:a.ts=M | untracked:b.ts=?
separate (look): ? style: --tone-txt: var(--c-slate-txt)
hidden, 1 changed 2 new: groups: changed:a.ts=M
hidden, 1 changed 2 new: head count, listed count: [1,"no group",1,1]
hidden, 1 changed 2 new: commit plan: {"changed":1,"untracked":0,"paths":null}
hidden, 1 changed 2 new: action, pending: ["commit",1]
hidden, only new: groups: changed:
hidden, only new: head count, listed count: [0,"no group",0,0]
hidden, only new: commit plan: {"changed":0,"untracked":0,"paths":null}
hidden, only new: action, pending: ["none",0]
mixed a.ts/b.ts: groups: changed:a.ts=M,b.ts=U
mixed (look): U style: --tone-txt: var(--c-scm-added-txt)
mixed, Stage on b.ts: changed row: stage ["b.ts"]
mixed, Discard on b.ts: changed row: ask "Are you sure you want to DELETE the following untracked file: 'b.ts'?"; trash ["b.ts"]
mixed, Discard on a.ts: changed row: ask "Throw away the change to a.ts?"; discard ["a.ts"]
mixed, selection a.ts b.ts, Stage: changed row: stage ["a.ts","b.ts"]
mixed, selection a.ts b.ts, Discard: changed row: ask "Throw away the change to 1 changed file and move 1 new file to the Trash?"; discard ["a.ts"]; trash ["b.ts"]
mixed, folder src/ both: groups: changed:src/a.ts=M,src/b.ts=U
mixed, folder src/ both, Stage: changed row: stage ["src/a.ts","src/b.ts"]
mixed, folder src/ both, Discard: changed row: ask "Throw away the change to 1 changed file in src and move 1 new file to the Trash?"; discard ["src/a.ts"]; trash ["src/b.ts"]
mixed, folder of new files, Discard: changed row: ask "Are you sure you want to DELETE the following untracked file: 'src'?"; trash ["src/b.ts","src/c.ts"]
mixed, project row, Stage: changed row: stage ["src/a.ts","src/b.ts"]
mixed, nested dir/: groups: changed:dir/=U
mixed, nested dir/, Discard: changed row: ask "Are you sure you want to DELETE the following untracked file: 'dir'?"; trash ["dir/"]
mixed, folder holding a changed file and a nested repository, Discard: changed row: ask "Throw away the change to 1 changed file in src and move 1 new file to the Trash?"; discard ["src/a.ts"]; trash ["src/dir/"]
mixed, 250 new 3 changed: cut groups: ["untracked"]
mixed, Stage All Changes, both kinds: stageAll "changed"; stageAll "untracked"
mixed, Stage All Changes, only changed: stageAll "changed"
mixed, Stage All Changes, only new: stageAll "untracked"
mixed, Discard All Changes, both kinds 250 new: uncut; ask "Throw away the changes to 3 changed files and move 250 new files to the Trash?"; discardAll ; trash [250 paths]
mixed, only new: the Changes head menu: ["Stage All Changes","Discard All Changes"]
mixed, Discard All Changes, only new: ask "Are you sure you want to DELETE the following untracked file: 'b.ts'?"; trash ["b.ts"]
separate, Discard All Untracked, 250: uncut; ask "Are you sure you want to DELETE the 250 untracked files?"; trash [250 paths]
mixed, Open Changes on Changes, pane folder undefined: reads: ["/api/git?diff=/r&path=a.ts&staged=0","/api/git?diff=/r&path=b.ts&staged=0&untracked=1"]
mixed, Open Changes on Changes, pane folder "": reads: ["/api/git?diff=/r&path=a.ts&staged=0","/api/git?diff=/r&path=b.ts&staged=0&untracked=1"]
mixed, limited tab after the read: groups and sizes: ["changed=231"]
mixed, limited tab after the read: count: 231
mixed, limited tab, Stage All Changes: stageListed "changed" "f" ["f/m-0.ts"]; stageListed "untracked" "f" [230 paths]
mixed, closed folder of new files after a refresh: ["dir:/r:changed:src"]
mixed, conflict: groups: merge:x.ts=UU | changed:b.ts=U
mixed, rename: groups: changed:m.ts=U,z/new.ts=R
mixed, rename, Discard: changed row: ask "Throw away the change to z/new.ts?"; discard ["z/new.ts","a/old.ts"]
mixed, a new file's row menu in its group: ["Open File","Stage Changes","Discard Changes","Add to .gitignore","Reveal in Explorer View"]
```

The cases this program does not reach are the looks and the server reads. The looks (U in green with its hover words, Cmd+Enter, the setting switched while the view is open, the Deposits and Files views, the session section, the Settings row drawn) are owed at landing as round 0's report lists them; `mixed (look): U style` and `Settings row (look): option entry` above are the values those looks draw. The commit box's refusal with a conflict is `blocked()` in CommitBox.svelte (`unmerged > 0` first), unchanged by the step.

#### server.ts (item 1, D's Open Changes and E's Suggest under hidden)

```ts
// Scratch program: the server reads of step O210's cases D (Open Changes on a new file, read as
// the pane reads it) and E (Suggest under hidden), loaded from the checkout <tree> names, over a
// scratch repository under <scratch dir>: `a.ts` committed then changed, `b.ts` new, and `dir/` a
// nested repository with a commit of its own. Run as:
// node --experimental-strip-types server.ts <tree> <scratch dir>
// A tree whose functions take fewer arguments ignores the extra ones, as JavaScript does.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [tree, scratch] = process.argv.slice(2);
const { fileSides } = await import(join(tree, 'src/lib/server/git/git-reads.ts'));
const { commitDiff } = await import(join(tree, 'src/lib/server/git/git-diffs.ts'));
const { engineDir, loadConfig, textCatalog } = await import(
    join(tree, 'src/lib/data/sources/config.ts')
);
const { noCredentials } = await import(join(tree, 'tests/fixtures/doubles.ts'));

const root = mkdtempSync(join(scratch, 'server-'));
const git = (at: string, ...args: string[]): string =>
    execFileSync('git', ['-C', at, ...args], { encoding: 'utf8' });
const init = (at: string): void => {
    git(at, 'init', '-q');
    git(at, 'config', 'user.email', 'x@example.invalid');
    git(at, 'config', 'user.name', 'x');
};
init(root);
writeFileSync(join(root, 'a.ts'), 'one\n');
git(root, 'add', '.');
git(root, 'commit', '-q', '-m', 'one');
writeFileSync(join(root, 'a.ts'), 'two\n');
writeFileSync(join(root, 'b.ts'), 'new\n');
mkdirSync(join(root, 'dir'));
init(join(root, 'dir'));
writeFileSync(join(root, 'dir', 'inner.ts'), 'inner\n');
git(join(root, 'dir'), 'add', '.');
git(join(root, 'dir'), 'commit', '-q', '-m', 'inner');

const text = textCatalog(loadConfig(engineDir()).config);
const at = { root, credentials: noCredentials() };
const roots = [root];

console.log(`status: ${JSON.stringify(git(root, 'status', '--porcelain=v1'))}`);
for (const [path, added] of [
    ['a.ts', false],
    ['b.ts', true],
    ['dir/', true]
] as const) {
    const read = await fileSides(at, path, false, text, roots, added);
    const file = read.ok ? read.value.files[0] : undefined;
    console.log(
        `D Open Changes ${path} (named new: ${added}): ` +
            (read.ok
                ? JSON.stringify({
                      files: read.value.files.length,
                      head: file?.head ?? null,
                      original: file?.original ?? null,
                      modified: file?.modified ?? null
                  })
                : `refused: ${read.error}`)
    );
}

const heads = (output: string): string[] =>
    output.split('\n').filter((line) => line.startsWith('diff --git'));
const whole = await commitDiff(at, text, roots, '', true);
const hidden = await commitDiff(at, text, roots, '', false);
console.log(`E Suggest, untracked sent true: ${JSON.stringify(heads(whole.output))}`);
console.log(`E Suggest, untracked sent false (hidden): ${JSON.stringify(heads(hidden.output))}`);
```

Command: `node --experimental-strip-types $S/server.ts <tree> $S`. Base:

```
status: " M a.ts\n?? b.ts\n?? dir/\n"
D Open Changes a.ts (named new: false): {"files":1,"head":["diff --git a/a.ts b/a.ts","index 5626abf..f719efd 100644","--- a/a.ts","+++ b/a.ts"],"original":"one\n","modified":"two\n"}
D Open Changes b.ts (named new: true): {"files":0,"head":null,"original":null,"modified":null}
D Open Changes dir/ (named new: true): {"files":0,"head":null,"original":null,"modified":null}
E Suggest, untracked sent true: ["diff --git a/a.ts b/a.ts","diff --git a/b.ts b/b.ts","diff --git a/dir b/dir"]
E Suggest, untracked sent false (hidden): ["diff --git a/a.ts b/a.ts","diff --git a/b.ts b/b.ts","diff --git a/dir b/dir"]
```

Worktree:

```
status: " M a.ts\n?? b.ts\n?? dir/\n"
D Open Changes a.ts (named new: false): {"files":1,"head":["diff --git a/a.ts b/a.ts","index 5626abf..f719efd 100644","--- a/a.ts","+++ b/a.ts"],"original":"one\n","modified":"two\n"}
D Open Changes b.ts (named new: true): {"files":1,"head":["diff --git a/b.ts b/b.ts","new file mode 100644","--- /dev/null","+++ b/b.ts"],"original":"","modified":"new\n"}
D Open Changes dir/ (named new: true): {"files":1,"head":["diff --git a/dir b/dir","new file mode 160000","A new path that is not a file (a folder or a repository of its own), so its content is not read"],"original":"","modified":""}
E Suggest, untracked sent true: ["diff --git a/a.ts b/a.ts","diff --git a/b.ts b/b.ts","diff --git a/dir b/dir"]
E Suggest, untracked sent false (hidden): ["diff --git a/a.ts b/a.ts"]
```

The `dir/` line is what the pane draws for a nested repository in Changes under mixed, which the review left to a run: one file, its two sides empty, with the line saying its content is not read.

#### keys.ts (item 4)

```ts
// Scratch program: what the key `git.untracked_changes`, the body field `untracked` of POST
// /api/git and the query field `untracked` of GET /api/git?diff= answer for an empty value, and for
// each other value a sender could put there. Run as:
// node --experimental-strip-types keys.ts <tree>
import { join } from 'node:path';

const tree = process.argv[2];
const config = await import(join(tree, 'src/lib/data/sources/config.ts'));
const catalogs = await import(join(tree, 'src/lib/data/sources/config/catalogs.ts'));
const { untrackedChanges } = await import(join(tree, 'src/lib/data/sources/config/settings/files.ts'));
const { gitBodyShape } = await import(join(tree, 'src/lib/server/git/git-routes.ts'));

const shipped = config.loadConfig(config.engineDir());
const where = { engine: config.engineDir(), hub: null, from: shipped.from };
for (const value of ['', ' ', 'Mixed', 'mixed', 7, null]) {
    const map = { ...shipped.config, git: { ...shipped.config.git, untracked_changes: value } };
    const problems: any[] = [];
    const read = untrackedChanges(map, problems);
    const finding = catalogs
        .settingFindings(where, map)
        .filter((one: any) => one.key === 'git.untracked_changes')
        .map((one: any) => one.message);
    console.log(
        `key git.untracked_changes = ${JSON.stringify(value)}: reads ${JSON.stringify(read)}, ` +
            `problems ${problems.length}, finding ${JSON.stringify(finding)}`
    );
}

for (const value of [undefined, '', 0, 'false', null, false, true]) {
    const body = { action: 'suggest', root: '/r', ...(value === undefined ? {} : { untracked: value }) };
    const parsed = gitBodyShape.safeParse(body);
    console.log(
        `body untracked = ${value === undefined ? 'absent' : JSON.stringify(value)}: ` +
            (parsed.success ? `reads ${parsed.data.untracked}` : 'refused')
    );
}

for (const query of ['diff=/r&path=b.ts&staged=0', 'diff=/r&path=b.ts&staged=0&untracked=', 'diff=/r&path=b.ts&staged=0&untracked=0', 'diff=/r&path=b.ts&staged=0&untracked=true', 'diff=/r&path=b.ts&staged=0&untracked=1', 'diff=/r&path=b.ts&staged=0&untracked=1&untracked=0']) {
    const parameters = new URLSearchParams(query);
    console.log(`query ${query}: named new ${parameters.get('untracked') === '1'}`);
}
```

Command: `node --experimental-strip-types $S/keys.ts $PWD` (worktree; the base has neither key nor fields). Output:

```
key git.untracked_changes = "": reads "mixed", problems 1, finding ["git.untracked_changes must not be empty; the default is used"]
key git.untracked_changes = " ": reads "mixed", problems 1, finding ["git.untracked_changes must be one of mixed, separate, hidden, not \" \"; the default is used"]
key git.untracked_changes = "Mixed": reads "mixed", problems 1, finding ["git.untracked_changes must be one of mixed, separate, hidden, not \"Mixed\"; the default is used"]
key git.untracked_changes = "mixed": reads "mixed", problems 0, finding []
key git.untracked_changes = 7: reads "mixed", problems 1, finding ["git.untracked_changes must be text, not 7; the default is used"]
key git.untracked_changes = null: reads "mixed", problems 1, finding ["git.untracked_changes must be text, not null; the default is used"]
body untracked = absent: reads true
body untracked = "": reads true
body untracked = 0: reads true
body untracked = "false": reads true
body untracked = null: reads true
body untracked = false: reads false
body untracked = true: reads true
query diff=/r&path=b.ts&staged=0: named new false
query diff=/r&path=b.ts&staged=0&untracked=: named new false
query diff=/r&path=b.ts&staged=0&untracked=0: named new false
query diff=/r&path=b.ts&staged=0&untracked=true: named new false
query diff=/r&path=b.ts&staged=0&untracked=1: named new true
query diff=/r&path=b.ts&staged=0&untracked=1&untracked=0: named new true
```

#### rename-ita.sh (item 10, the run of `git restore -- new old`)

```sh
#!/bin/sh
# Scratch program: what the Discard of a renamed file sends, `git restore -- new old` (the
# server's `discard`, git-write.ts:311-324, through `restore`, git-write.ts:533-545, with
# GIT_LITERAL_PATHSPECS=1), when the rename's new path is an intent-to-add entry: `old` committed,
# moved to `new`, then `git add -N new`. Three repositories: the move alone, the move with a line
# added to `new`, and a new file `plain` added with `git add -N` and no rename. Each prints the
# status as the channel reads it (core/git/state.ts:298), the intent-to-add paths as
# `git diff --name-only --no-renames --diff-filter=A` lists them, the restore, and each path after.
# Run as: sh rename-ita.sh <scratch dir>.
set -u
scratch=$1

fresh() {
    repo=$(mktemp -d "$scratch/rename-XXXXXX")
    cd "$repo" || exit 1
    git init -q
    git config user.email x@example.invalid
    git config user.name x
    printf 'line one\nline two\nline three\nline four\n' > old
    git add old
    git commit -q -m one
}

show() {
    echo '-- status (porcelain v1 -z --renames, NUL shown as |)'
    git status --porcelain=v1 -z --untracked-files=all --renames | tr '\0' '|'
    echo
    echo '-- intent-to-add paths (diff --name-only --no-renames --diff-filter=A, NUL shown as |)'
    git diff --name-only -z --no-renames --diff-filter=A | tr '\0' '|'
    echo
}

after() {
    for path in "$@"; do
        if [ -e "$path" ]; then
            echo "-- after: $path holds $(wc -c < "$path" | tr -d ' ') bytes:"
            cat "$path"
        else
            echo "-- after: $path does not exist"
        fi
    done
    echo '-- status after'
    git status --porcelain=v1 -z --untracked-files=all --renames | tr '\0' '|'
    echo
}

echo '== 1. the move alone, then git add -N new'
fresh
mv old new
git add -N new
show
echo '-- GIT_LITERAL_PATHSPECS=1 git restore -- new old'
GIT_LITERAL_PATHSPECS=1 git restore -- new old
echo "exit $?"
after old new

echo '== 2. the move, a line added to new, then git add -N new'
fresh
mv old new
printf 'line five, written after the move\n' >> new
git add -N new
show
echo '-- GIT_LITERAL_PATHSPECS=1 git restore -- new old'
GIT_LITERAL_PATHSPECS=1 git restore -- new old
echo "exit $?"
after old new

echo '== 3. a new file plain, git add -N plain, no rename'
fresh
printf 'plain text\n' > plain
git add -N plain
show
echo '-- GIT_LITERAL_PATHSPECS=1 git restore -- plain'
GIT_LITERAL_PATHSPECS=1 git restore -- plain
echo "exit $?"
after plain
```

The line numbers its head comment gives for `discard` are those of round 0, where `discard` sat in git-write.ts; it is now in git-index.ts. Command: `sh $S/rename-ita.sh $S` (git 2.49.0). Output:

```
== 1. the move alone, then git add -N new
-- status (porcelain v1 -z --renames, NUL shown as |)
 R new|old|
-- intent-to-add paths (diff --name-only --no-renames --diff-filter=A, NUL shown as |)
new|
-- GIT_LITERAL_PATHSPECS=1 git restore -- new old
exit 0
-- after: old holds 39 bytes:
line one
line two
line three
line four
-- after: new holds 0 bytes:
-- status after
 A new|
== 2. the move, a line added to new, then git add -N new
-- status (porcelain v1 -z --renames, NUL shown as |)
 R new|old|
-- intent-to-add paths (diff --name-only --no-renames --diff-filter=A, NUL shown as |)
new|
-- GIT_LITERAL_PATHSPECS=1 git restore -- new old
exit 0
-- after: old holds 39 bytes:
line one
line two
line three
line four
-- after: new holds 0 bytes:
-- status after
 A new|
== 3. a new file plain, git add -N plain, no rename
-- status (porcelain v1 -z --renames, NUL shown as |)
 A plain|
-- intent-to-add paths (diff --name-only --no-renames --diff-filter=A, NUL shown as |)
plain|
-- GIT_LITERAL_PATHSPECS=1 git restore -- plain
exit 0
-- after: plain holds 0 bytes:
-- status after
 A plain|
```

So `new` loses its text (0 bytes) and stays an intent-to-add entry. A rename in Changes is always this case: git lists a rename in the worktree column (` R`) only when the new path has an index entry, which for a file never committed is the `add -N` entry. The base loses the same text: its Discard of the rename sends `z/new.ts` alone (cases.ts above, `discard ["z/new.ts"]`).

#### rm-ita.sh (item 10, the un-add the fix uses)

```sh
#!/bin/sh
# Scratch program: whether `git rm --cached` un-adds an intent-to-add path and keeps its text, for
# the rename's new path with a line added after the move, before `git restore -- old`. The paths
# go on standard input as the server's listed writes send them (git-write.ts LISTED and LITERAL).
# Run as: sh rm-ita.sh <scratch dir>.
set -u
scratch=$1
repo=$(mktemp -d "$scratch/rmita-XXXXXX")
cd "$repo" || exit 1
git init -q
git config user.email x@example.invalid
git config user.name x
printf 'line one\nline two\nline three\nline four\n' > old
git add old
git commit -q -m one
mv old new
printf 'line five, written after the move\n' >> new
git add -N new
echo '-- status before'
git status --porcelain=v1 -z --untracked-files=all --renames | tr '\0' '|'
echo
echo '-- printf new | GIT_LITERAL_PATHSPECS=1 git rm --cached --quiet --pathspec-from-file=- --pathspec-file-nul'
printf 'new\0' | GIT_LITERAL_PATHSPECS=1 git rm --cached --quiet --pathspec-from-file=- --pathspec-file-nul
echo "exit $?"
echo '-- GIT_LITERAL_PATHSPECS=1 git restore -- old'
GIT_LITERAL_PATHSPECS=1 git restore -- old
echo "exit $?"
for path in old new; do
    echo "-- after: $path holds $(wc -c < "$path" | tr -d ' ') bytes:"
    cat "$path"
done
echo '-- status after'
git status --porcelain=v1 -z --untracked-files=all --renames | tr '\0' '|'
echo
```

Command: `sh $S/rm-ita.sh $S`. Output:

```
-- status before
 R new|old|
-- printf new | GIT_LITERAL_PATHSPECS=1 git rm --cached --quiet --pathspec-from-file=- --pathspec-file-nul
exit 0
-- GIT_LITERAL_PATHSPECS=1 git restore -- old
exit 0
-- after: old holds 39 bytes:
line one
line two
line three
line four
-- after: new holds 73 bytes:
line one
line two
line three
line four
line five, written after the move
-- status after
?? new|
```

The server's own `discard` and `discardAll` over such repositories are the four rows of git-ops.test.ts 'a Discard of an intent-to-add path keeps its text (G162)': a row's Discard of the rename's two paths, Discard All of the whole repository, Discard All of a tab limited to a folder, and a row's Discard of a plain `add -N` file. Each checks both files' text and the status after (`?? moved.txt`, or `?? plain.txt`).

### Tests for the orchestrator to add to guarded.md at landing

G162 gains: tests/server/git/git-ops.test.ts, describe 'a Discard of an intent-to-add path keeps its text (G162)' (4 rows), and the row 'mixed, the uncut read never answered (its fetch rejected): nothing is asked and the failure is said' of untracked-writes.test.ts's Discard All table. G33's test is now discard-untracked.test.ts's table 'hands the Trash the folder's untracked paths and no other, $row' (3 rows), each through `discardHead`.
