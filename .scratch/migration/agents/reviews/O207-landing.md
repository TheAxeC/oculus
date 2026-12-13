# O207 landing

Position: the migration plan, step O207, the Deposits view, landed (510 of the 510 step lines of `plan.md`'s step list ticked). Next: no step of the list is left unticked; the open items below, the hub rewording and the app replacement wait for Axel.

## Open items

- 825 (2026-12-13, O207's landing): the step's text for `docs/HELP.md` and `docs/data-map.md`, which the builder proposed and did not write (`agents/reviews/O207-report.md`, "Doc text"); the pages still name the per-project Deposit view, which is gone. Line 64 becomes: "A workbench is a page for one folder, laid out as the rail's Explorer page, with Files, Repositories, Deposits (for a project with a deposit, limited to its row), Sessions, Search and the TeX view limited to that folder." Lines 148 to 153 become the heading "### Deposits", the paragraph "The projects' code deposits, read as repositories: one row per project with a deposit (a mirror made, a code folder, or a code_availability naming a repo or a url), grouped by hub. A chosen row shows its commit box, Changes, Graph, Stashes, Tags, Branches and Worktrees over the mirror, then the comparison with origin/main, the checks and the Zenodo record.", the bullet "The mirror is kept under ~/.oculus/deposits. Changes lists Staged (the mirror's index against HEAD), Code Folder (the code folder's tree against the index) and Deposit Only (the mirror's own changes). Stage copies a Code Folder file into the index, Commit commits the index as staged after the secret scan, Take into Code Folder copies the index version back after asking, and Discard returns a Deposit Only change to the index after asking. Snapshot replaces the mirror's remote with one commit of what would ship, after asking.", and the bullet "Pull, stashes, tags, branches and worktrees act on the mirror only; a commit on a mirror goes through Commit alone. Check Deposits fetches every mirror with a remote, then compares" followed by the rest of the present line 153; lines 154 to 156 (For review, Publish, the manifest keys) stay. Line 212 gains: " On a deposit mirror a Pull that would conflict is taken back and refused." `docs/data-map.md:179` becomes: "deposit.zenodo.address:   # the address every call of the Deposits view is built from". Options: (a) the lines written as given; (b) the same lines, with your wording changes. Recommendation: (a), since each line matches what landed and what the look showed (a judgment). Neither is the lazy option.
- 824 (2026-12-13, O208's landing): the step's text for `docs/HELP.md`, which the builder proposed and did not write (`agents/reviews/O208-report.md`, "Doc text" and "Doc text of the round"). Line 215 becomes: "A write that runs the repository's hooks, Stage All's add of new files, and each group action of a workbench's Repositories has no time limit and Cancel stops it. Other git commands time out after 10 seconds (60 for Fetch)." Two lines are added after line 218: "On a workbench, Changes lists the paths under the folder alone, and its counts, Stage All, Unstage All, Discard All, Open Changes, Suggest and Commit act on those paths. Commit commits what is staged under the folder and leaves a path staged outside it staged; with nothing staged there it first stages the folder's changed and new files. It is refused during a merge or a cherry pick." and "Group by Owner, in the head of Changes, sorts Staged, Changes and Untracked under Projects, the collections in the order of the view catalogue, and Hub (the repository's folder name in a repository that is no hub), then under the project, entry or data file that holds each path; a project is named as its card names it. A record of another hub carries that hub's name. It is not offered on a workbench, nor for a repository that holds no record." Options: (a) the three lines written as given; (b) the same lines, with your wording changes. Recommendation: (a), since each line matches what landed and what the look showed (a judgment).

## Check of Steps 1

The builder a59ee5fb68ece2611, the brief check a8673dffc4741838b and the reviewers ae70ab766d95ea1ce and a4bf077826d1867af have finished; the runner's agent listing names none of them running.

## NOT DONE

- `docs/HELP.md` and `docs/data-map.md` still name the Deposit view: open item 825.
- Three hub files name the Deposit view (`README.md:130`, `projects/manuscripts/btfno/CLAUDE.md:22`, `projects/archive/published/2026/glassbox-decision-pipelines/README.md:101`); their rewording is a hub commit that waits for Axel's word.
- The look did not see a disabled Cherry Pick: the commit menu of a commit `HEAD` holds offers no Cherry Pick, as in VS Code. It did not press Commit, Push, Take into Code Folder, Snapshot or the Zenodo actions on the copied mirrors; those are covered by `tests/server/git/deposit/deposit-index.test.ts` (G30, G157, G158) and `tests/routes/git/git.test.ts` (G30).

## What landed

O207 from base 779436b86, the whole range (the build, its send-back and repair round 1), replayed on O208's head f0c669099, 164 paths (`git diff --cached --name-only --no-renames`), with the fixes at landing:

- The Deposits view (`src/lib/views/boards/deposits/`), right after Repositories in the Explorer group and a third pinned tab of the Explorer page: rows grouped by hub, one per deposit and one per project with a code folder and no deposit (Create deposit); under a row the Repositories sections over the mirror, moved to `src/lib/views/shared/changes/` and shared by both views; Stage, Unstage, Stage All and Unstage All per file through the mirror's index (`src/lib/server/git/deposit/index/`); Commit of the index as staged behind the secret scan; Take into Code Folder with its confirm; the reproduced commit marked in the Graph; Check Deposits and Snapshot in the toolbar; Zenodo its own section.
- The per-project Deposit view, its Sync with the plan list, its whole-folder Commit and the deposit route's branch actions are removed; a project card's Deposit item and a workbench page's Deposits tab open the Deposits view on that project's row, limited to it on a workbench page.
- The git route refuses, on a mirror root or a worktree of one, every action that makes or sends a commit: commit and amend, cherryPick, merge, continueRebase, sync, push, publish and pushTags.
- Conflicts of the replay on O208's head, resolved at landing: `CommitBox.svelte` keeps O208's `folder` and O207's `way` props; `RepoList.svelte` and `Repo.svelte` keep O208's head comments with the menu path under `views/shared/changes/refs/`; `Repositories.svelte` uses O207's shared stash, tag and branch asks and keeps O208's `repoAsks`, trimmed in `repo-asks.ts` to the worktree and merge-back asks; the diagrams regenerated with `npm run diagrams`.
- Fixes at landing from the run over round 1 (`agents/reviews/O207-refuter.md`, Closed): the further-back line drawn from the mirror's own read (`MirrorState.reproduced`, `reachesReproduced` in `src/lib/server/git/deposit/deposit.ts`) in place of the checks' verdict; `Graph.svelte` split, its pick prompts in `GraphPicks.svelte` (506 lines left); a history word in `deposit-index.test.ts:312`; `graph-rows.test.ts` removed, no guarded entry naming it; `docs/data-map.md` restored to main's copy and raised in 825; G30, G157, G158, G6, G79, G155 and G156 written in `agents/guarded.md`, as ruled on open item 823.
- Fix at landing from the look: Load Until Shown now hands the found row to the tree's reveal (`onreveal` of `Graph.svelte`, the `reveal` prop of `TreeView` in `DepositRepo.svelte`), which scrolls to it and focuses it; before, the focus stayed on the page body.
- The comment-width check flagged six lines of the landing's own edits; they are rewrapped.

## Verification on main

`npm run check`: `COMPLETED 4756 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`. `sh ~/.claude/skills/land/templates/checks.sh .scratch/migration/orchestrator-state.md`: `test:quick: 317.2 s; every command passed`, `checks: 1 commands passed`, exit 0. Not covered, as `test:quick` prints: tests that reach no changed file within the import depth, other than the checks under `tests/checks/source`, `tests/checks/tree` and `tests/checks/imports`; the build; the lint of unchanged files. The plan's verify list matched the verification page; no change.

## The look

On a scratch server on port 8797 started from the main checkout, with a scratch HOME and TMUX_TMPDIR, the mirrors of block-term-operator-theory and block-term-neural-operator copied from `~/.oculus/deposits` with local bare remotes, 60 empty commits on the bto copy, a worktree on a branch `look-side`, and `notes_library_formats.md` deleted from the scratch hub's bt-operator-theory code folder:

- The Repositories view lists only research-hub, no mirror.
- The Deposits tab's badge reads 1; the list holds 52 rows.
- The bt-operator-theory row: the Code Folder group holds the deleted file's D row, with only Take into Code Folder and Stage, no Open File.
- The Graph shows "reproduced e577977 is further back in the history" while the checks read "not checked".
- Worktrees: Merge back is disabled, its tooltip saying a deposit is sent by Push.
- Compare with... opens its quick pick with look-side, main and origin/main.
- Load Until Shown loads pages until the commit shows with its "reproduced" pill and `origin/main`, scrolls to it, and the row `commit:e577977bb48ad43f83d2a77dc8c7f2c637c73860` holds the focus (`document.activeElement`).
- The view's `...` menu holds Fetch, Pull, Push, the stash actions and Create Tag, and no Push Tags.
- The scratch layouts showed the removed Deposit tab as "Unknown view: deposit".

Afterwards the server (pids 31287 and 31197) was stopped and port 8797 has no listener (`lsof -iTCP:8797 -sTCP:LISTEN` printed nothing), `/tmp/o207t` removed, `~/.oculus/deposit-checks.json` absent, `git diff --exit-code -- config` exit 0.

## Agents

- Builder a59ee5fb68ece2611 (claude-opus-5-5): 361,898 tokens, 1,366 tool uses, 127m 55s; send-back 153,591 tokens, 54 tool uses, 22m 19s to the pause and 167,436 tokens, 7 tool uses, 1m 38s after it; round 1 126,798 tokens, 238 tool uses, 46m 20s.
- Brief check a8673dffc4741838b (claude-opus-5-5): 215,192 tokens, 83 tool uses, 16m 8s.
- Reviewer ae70ab766d95ea1ce (claude-opus-5-5): 160,963 tokens, 126 tool uses, 32m 19s.
- Reviewer over round 1 a4bf077826d1867af (claude-opus-5-5): 237,120 tokens, 77 tool uses, 14m 27s.

The builder's first report did not pass its bar: one send-back, then repair round 1 with 9 items. Fixes at landing: seven from the run over round 1, one from the look, and the six rewrapped comment lines.
