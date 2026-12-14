# O210 landing

Position: the migration plan, step O210, new files in Changes (`git.untracked_changes`, mixed by default), landed (513 step lines of `plan.md`'s step list ticked, `grep -c "^- ✅ " plan.md`). Next: O212, one icon box for files and folders, which waits at /spec on open item 839.

## Open items

- Open item 839 (2026-12-14, step O212, /spec, its brief check `agents/reviews/O212-brief-check.md`: a step that changes a view needs Axel's yes on its screen list, and visible parts no ruling names). (1) The screen list, model VS Code's Explorer, where a file's and a folder's icon share one column and their names one start: (i) Files view, every tree row at one depth: a file's icon and a folder's icon in one box 16 px wide (times the text scale), each drawing centred in the box, and the name 4 px after the box, for files and folders alike, so file names move 2 px left; with the arrows hidden, with them shown where a file keeps an arrow slot (`files.file_icon_at_arrow: false`), and under `theme`, Seti or an app's icon theme. (ii) With the arrows shown and `file_icon_at_arrow: true` (the default), a file's icon sits in the arrow column, centred where a folder's arrow is, and its name 4 px after it. (iii) The other trees that draw file icons (a commit's files, Open Editors, Problems, References, Refactor Preview, an app's source groups, the change groups): file names 2 px left, level with a folder or glyph row at the same depth; each file icon centred in its box. (iv) The rename row and the new-name row: the icon in the same box as the other rows; a new file's row, which draws no icon today, draws the box empty so the column stays. Options: (a) yes to (i) to (iv); (b) changes Axel names. (2) The rename row's name field starts about four characters right of where the names start, in every tree, since `TreeItem.svelte` reserves room for an icon and four characters before it. (a) The field starts where the row's name starts, built in O212 with `TreeItem.svelte` split by responsibility (it is at 520 lines, the most a component holds); pro: renaming keeps the name in place, as VS Code does; con: the step grows to the shared tree row and its split. (b) The field stays where it is; pro: O212 stays in the icon components; con: the name jumps right when renaming. Recommended (a). The lazy option is (b). (3) Editor tabs, Cmd-K file rows and a diff's file header draw the same file icon, so centring it moves the Seti mark there about 2 px left inside its box, the name staying where it is. (a) Centred there too, one way of drawing the icon everywhere; pro: one look; con: three surfaces change that the ruling did not name. (b) Centred in trees only; pro: those surfaces stay as they are; con: the icon component draws two ways. Recommended (a). The lazy option is (b). (4) Under a terminal colour theme a folder draws its `[f]` or `[o]` in a box three characters wide, a file its icon in 16 px. (a) Both in the three-character box, file names moving about 5 px right to the folders'; pro: the names line up in a terminal theme too; con: file rows there move. (b) Both in 16 px, the `[f]` cut or overflowing; con: the stand-in no longer reads. Recommended (a). The lazy option is leaving the two boxes different.

## The check of Steps 1

The runner's agent listing (ListAgents) showed none of O210's agents running: its builder a006e94e11cd3f281, its brief check a086f987af90e3c99, its reviewer aa4d58ab29d2dc07a and its reviewer over round 1 ad6bb9207b3323224 had finished.

## NOT DONE

- One scratch file of the look, `plain.txt` (the text "plain"), is in the macOS Trash: the look pressed Move to Trash on it in a scratch repository to see ruling 840's Discard end to end, and the Trash folder is not readable from this session, so it was not removed from there.

## What landed

- One commit on main from base 3148ec42e: the builder's build and repair round 1 (one wip commit), with six fixes at landing, 49 paths (`git diff --cached --name-only --no-renames`; 49 files changed, 2235 insertions, 486 deletions).
- `git.untracked_changes` (mixed, the default; separate; hidden) in config/defaults/behavior.yml and under Git in the Settings view. Under mixed the Repositories view's and a session's Changes list new files with the letter U in the added colour, their names in that colour, and count them; Stage and Discard on a file, a folder, a project row, a selection or the Changes head act on changed and new files together, a changed file reverted and a new file moved to the Trash behind one question that names both counts. Under separate the groups are as before; under hidden new files are not listed or counted. The counts, Stage All, Discard All, the commit box's commit with nothing staged, Open Changes on the Changes head, Suggest and a tab limited to a folder follow the setting; the Deposits view is unchanged.
- A path added with `git add -N`, the new path of a rename in Changes among them, is a new path (ruling 840 (a)): its Discard un-adds it and moves it to the Trash after the new-file question, a rename's Discard restores the old path, and a revert that reaches such a path un-adds it and keeps its text.
- G162 written into `agents/guarded.md`; G104 reworded; G33's test reference corrected.

## The landing

- The cherry-pick onto main's head conflicted with O209 and O211, which landed after the base, in nine paths: the head comments of `src/lib/data/sources/config/settings/files.ts`, `CommitBox.svelte`, `diff-read.ts` and `tests/data/sources/config/settings/settings.test.ts` (each merged to name both steps' parts), the imports of `problems.ts` (both kept), and four generated diagram files (regenerated by `npm run diagrams`). The range was staged on main by `git cherry-pick -n main..migration-O210-land`.
- Fixes at landing, six:
  - Open item 840 (a), ruled 2026-12-14: `trashUntracked` in `src/lib/server/git/git-index.ts` takes a path added with `add -N` and un-adds it (`unAdd`, `git rm --cached`) before the Trash; `discardHead` and `partedPaths` in `change-menu.ts` send such a path, and a rename's new path, to the Trash and restore a rename's old path (`newOnDiscard`); rows in `untracked-writes.test.ts` and `git-ops.test.ts`.
  - The review over round 1, Behaviour 1: Discard All in a repository whose index holds only paths added with `add -N` answered git's failure after doing the work; `discardAll` now runs the restore of `.` only when a tracked change is left, with a row for a repository with no commit.
  - The review over round 1, Standards 1: the head comment of `git-write.ts` names the `rm --cached` and `diff --diff-filter=A` commands and lists `rm --cached` among the writes that take literal names; `busy`'s doc comment names the reads a write waits on.
  - The review over round 1, Standards 2: G162's sentence written after ruling 840, so the `git-ops.test.ts` rows and the entry say the same thing.
  - A computed text key in `discardHead` written as two literal `t()` calls (red in `tests/checks/source/keys.test.ts`).
  - Found at the look: the row in Changes of a path added with `add -N` offered Open File (HEAD) and Open File (Index), and Open File (HEAD) opened a tab reading "Cannot open: The repository does not hold this file at this version", against G104. `changeMenu` now offers neither version for a new path in Changes (`newStatus`, the test of `newOnDiscard`), keeping Open Changes; two rows in `tests/views/sources/repositories/open-version.test.ts` (status A and R) fail on the menu before the fix, which offered both for any status but `?`, as a read of the old code shows.
- Premise correction at /spec: the stash menu reads no git state, so the setting leaves it unchanged.

## Verification on main, after the fixes

```
diagrams+palette exit 0
test:quick: 223 test file(s)
ok      prettier (1.3 s): All matched files use Prettier code style!
ok      ASCII gate (1.5 s)
ok      svelte-kit sync (3.1 s)
ok      eslint (13.4 s)
ok      svelte-check (14.1 s): 1797211478625 COMPLETED 604 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
ok      vitest checks (118.6 s): Duration  101.09s (transform 43.20s, setup 0ms, import 117.91s, tests 268.07s, environment 5ms)
ok      vitest (125.8 s): Duration  109.67s (transform 81.44s, setup 0ms, import 246.31s, tests 179.34s, environment 6.41s)
ok      vitest slow (279.9 s): Duration  263.63s (transform 20.06s, setup 0ms, import 162.98s, tests 879.77s, environment 17ms)
test:quick: 283.1 s; every command passed
checks: 1 commands passed
checks exit 0
```

No A/B: the configuration block names no bench.

## The look

On 8790, the app built from main with the range staged and swapped in. The app now on 8790 is the build of main with every fix at landing staged (`npm run app:release -- --platform darwin --arch arm64`, release exit 0, 8790 listening per `lsof`), the menu fix found at the look included:

- mixed, the Repositories view: Changed 123 holds new files with U in green (rgb(129,184,139)) beside M rows; the hover reads "Untracked, a new file git does not track. Open it in a source tab"; a press and Cmd+Enter on a U row open the file in a source tab.
- The Settings view's row "Git: Untracked changes" with its description, mixed, separate and hidden, "Default: mixed".
- separate: Changed 23 and Untracked 100, the Untracked rows drawing `?` in slate (rgb(122,140,165)).
- hidden: Staged 15 and Changed 23; the Repositories badge 90 against 190 under mixed.
- The Files view: a new file's name in green under mixed and under hidden.
- Open Changes on the Changed head: the pane shows the new files whole (`@@ -0,0 +1,10 @@`).
- A session's Changes section (the Session view opened as a tab for the look and closed after): Changed 123, the U in green.
- The Deposits view: a deposit's Changes show A and M from the deposit route, as before.
- The workspace and config files were restored after each change of the setting (`cmp` against the copies taken before: identical).

On a scratch server (8797, a scratch HOME and a scratch git repository, since 8790 cannot show `add -N` without changing Axel's repositories):

- A file added with `add -N` is a row of Changed with A in green; its menu offers Open Changes, Open File, Stage Changes, Discard Changes, Add to .gitignore and Reveal in Explorer View (after the fix above).
- Its Discard Changes asked "Are you sure you want to DELETE the following untracked file: 'plain.txt'?" with "You can restore this file from the Trash" and Move to Trash; after Move to Trash the file was gone from the worktree and from the index (`git ls-files --stage plain.txt | wc -l`: 0).
- Discard All Changes on the Changed head, with 250 new files (the list cut at 200): "Throw away the changes to 2 changed files and move 250 new files to the Trash?", counted from the uncut read; Cancel left the repository as it was (252 entries in `git status --porcelain`). The read finished too fast for its Working state to be on screen.

## Agents

- Builder a006e94e11cd3f281 (claude-opus-5-5): 280335 tokens, 404 tool uses, 43m 56s; round 1 179517 tokens, 298 tool uses, 57m 50s.
- Brief check a086f987af90e3c99 (claude-opus-5-5): 234120 tokens, 68 tool uses, 7m 57s.
- Reviewer aa4d58ab29d2dc07a (claude-opus-5-5): 314290 tokens, 91 tool uses, 13m 59s.
- Reviewer over round 1 ad6bb9207b3323224 (claude-opus-5-5): 273575 tokens, 85 tool uses, 15m 59s.
- The first report did not pass its bar (the review sent back the routing of Discard All under separate, the diff of a new file read as one, the cut list read uncut, an unexported `askTrash`, the case evidence from scratch programs, and the report's missing statements); round 1 passed with six fixes at landing, one of them ruling 840.
