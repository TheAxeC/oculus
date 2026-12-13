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
