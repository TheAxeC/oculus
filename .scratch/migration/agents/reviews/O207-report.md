NOT done: (1) the changed test files `tests/server/git/deposit/deposit-compare.test.ts`, `tests/server/git/deposit/deposit.test.ts`, `tests/server/git/deposit/compare/checks.test.ts`, `tests/routes/git/deposit.test.ts`, `tests/routes/git/credentials.test.ts`, `tests/state/workbench/layout/folder-opener.test.ts`, `tests/checks/config/config-folder.test.ts` and `tests/checks/source/keys.test.ts` were not run on the unchanged tree before their edits, and their edits are checked by reading only; (2) the five (look) cases are for the orchestrator's look; (3) `discard`, added to the deposit route's `CONFIRMED`, has no test of the refusal without a confirm (the deposit route's `commit` and `snapshot` had none at the base either). Everything else in the brief is built and its checks pass.

The builder's Write tool refused the report file in its worktree; the orchestrator saved this report from the builder's final message.

# O207 report: the Deposits view

## Open items of the state file

`sed -n 177,189p .scratch/migration/orchestrator-state.md`: the list holds no entry.

## The cases' first run

The first run was on the unchanged tree (779436b86), before any change to src.
- Test cases: `npx vitest run tests/routes/git/git.test.ts tests/server/git/deposit/deposit-index.test.ts tests/server/git/deposit/compare/code-tree.test.ts` printed `Test Files  3 failed (3)`, `Tests  7 failed | 7 passed (14)`.
- Run cases: `.agents/scratch/runs.ts` over a scratch hub with a mirrors folder, local bare repositories as `origin`, a `gh` stub and a Trash stub, with TMPDIR and GIT_CEILING_DIRECTORIES under `.agents/scratch/`. After the last change the same script ran with `node_modules/.bin/jiti .agents/scratch/runs.ts` and exited 0.

Each case:
- (test, G157) Three files A, M and D, and a staged fourth file listed as M against the index. First run: `Cannot find module src/lib/server/git/deposit/index/stage.ts`. After: passes, `tests/server/git/deposit/deposit-index.test.ts`, describe 'the Code folder group and a commit of the index as staged (G157)', 'lists an added, a changed and a removed file, and a staged file against the index, not HEAD'. Proof.
- (test, G157) Stage two of three, then commit. First run: the same missing module. After: passes, same describe, 'commits exactly the two files staged, leaves the third listed, and the check counts origin/main until Push'. Proof.
- (test, G157) A pulled commit, then Take. First run: the same missing module. After: passes, same describe, 'lists a pulled commit the code folder lacks, and Take writes the index version over HEAD'. Proof.
- (test, G158) The Trash and the confirm. First run: the same missing module. After: passes, describe 'Take into code folder and the paths every index action refuses (G158)', 'moves a file the deposit lacks to the Trash, after a confirm naming it as such' and 'refuses Take without the confirm the page sets, and runs nothing'. Proof.
- (test, G158) `../x`, an absolute path and an escaping link, refused by stage, unstage and take. First run: the same missing module. After: passes, same describe, the `it.each` table. Proof.
- (test, G30) A staged secret blocks Commit; an unstaged one does not. First run: the same missing module. After: passes, describe 'the secret scan of a deposit commit (G30)', 'refuses a commit holding a staged secret, naming the file, and commits past an unstaged one'. Proof.
- (test, G30) The git route on a mirror root. First run: commit, amend, cherryPick, merge, continueRebase and sync on `/mirrors/alpha-code` returned 200 and ran (`expected 200 to be 400`); revert returned 400. After: every row passes, `tests/routes/git/git.test.ts`, describe 'a deposit mirror as the root (G30)', 'refuses %s with %o on a mirror root and on a worktree of it, and runs nothing'. The six rows that ran on the unchanged tree are proof; the revert row is an audit (the git route has no `revert` action, only `revertPatch`). 'takes a commit on a root that is no mirror' passed on the unchanged tree and passes after.
- (test, G155) Stage All against codeTree. First run: `Cannot find module index/stage.ts`. After: all 8 `it`s pass, `tests/server/git/deposit/compare/code-tree.test.ts`, describe 'the tree the deposit check computes for a code folder (G155)'. The Stage All half is proof; the codeTree against stageTree half is kept behaviour. The row helper was edited after the first run (each row a hub with one project, Stage All through `stage`), checked by reading.
- Create deposit (R1, R2, R3). First run: gamma `200 "Made an empty mirror on main"`, its folder then `[".git","keep.txt"]`. After: gamma refused with `400 ".../gamma-code holds files but no .git, so no mirror is made there; move the files out of it first"`, the folder still `["keep.txt"]`; beta cloned, alpha an empty mirror on main.
- Commit with nothing staged (R4). First run: 200, a root commit. After: `400 "Nothing is staged; stage the files to commit first"`.
- Unstage (R5, R5c). First run: 400 "not a deposit action". After: on a mirror with no commit the index goes from `a.py` to empty; after a commit, a.py is listed M under Code folder and HEAD is unchanged.
- Stage of an ignored path, and of the root .gitignore (R6). First run: 400 "not a deposit action". After: `400 "results/out.csv is left out by the deposit's ignore patterns"`; the root .gitignore stages the generated text.
- Pull that would conflict (R7). First run: `400 "Need to specify how to reconcile divergent branches."`. After: `400 "The pull would end in conflicts, so it was taken back and the deposit is as it was"`, the mirror as it was, no MERGE_HEAD.
- Discard of a Deposit only change (R8). First run: 400 "not a deposit action". After: `200 "Discarded 1 change in the deposit"`, README.md back to `# alpha`.
- A stash or a tag while the checks hold the mirror (R9). First run: the stubbed git.test run printed `['run stash','run createTag']`, with no hold and no recheck. After, with the real `watchDepositChecks`: hold, free, stash 200, tag 200; the `deposits` channel sent 6 messages after the two writes. The test written for it during the work was removed, since the brief makes it a run case.
- A project with a repo and no code folder (R10). First run: the list returned 404, stage and take 400 "not a deposit action". After: its row has `"folder":false` and its changes `"code":[]`; Stage and Take refused with `400 "The project has no code folder to deposit"`.
- The actions that go (R11). First run: plan 200, branches 200, createBranch 200, switchBranch 400 dirty. After: each `400 "The body is not a deposit action"`.
- The `git` channel holds no mirror, and `mirrors` is quiet for 60 s (R12). First run: not runnable, no mirrors watcher existed. After: `R12 git payload names a mirror: false`, and `[3,3]` over the 60 s.
- (look) cases: under "Before and after".
- The saved layout naming `deposit`, read from the code: the tab is labelled `Unknown view: deposit` (`src/lib/shell/panes/strip/strip-tab.ts:68`, `src/lib/shell/panes/workbench-title.ts:21`, `config/text/ui.yml:144`). A saved Explorer page gains a pinned Deposits tab once, after Repositories (`src/lib/state/workbench/layout/saved/views.ts:5-7`).

No case was one the brief's own rules get wrong at the first run.

The run on the unchanged tree, verbatim:
```
warning: You appear to have cloned an empty repository.
R1 adopt beta (gh knows it): 200 "Cloned /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O207/.agents/scratch/runs-08Hwsw/remote/beta-code.git"
R1 beta mirror log: Seed
R2 adopt alpha (gh does not know it): 200 "Made an empty mirror on main"
R2 alpha branch: main
R3 adopt gamma (folder without .git holding files): 200 "Made an empty mirror on main"
R3 gamma folder now: [".git","keep.txt"]
R4 commit with nothing staged: 200 "[main (root-commit) 4a69a87] Empty\n 3 files changed, 4 insertions(+)\n create mode 100644 .gitignore\n create mode 100644 README.md\n create mode 100644 a.py\n"
R5 changes before: 200 {"ok":true,"state":{"id":"hub:alpha","repo":"alpha-code","mirror":"/Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O207/.agents/scratch/runs-08Hwsw/mirrors/alpha-code","exists":true,"branch":"main","remote":"","upstream":"","ahead":0,"main":{"known":false,"ahead":0,"behind":0,"differ":[]},"plan":null},"zenodo":{"ready":false}}
R5 stage a.py on a mirror with no commit: 400 "The body is not a deposit action"
R5 index after stage: .gitignore
README.md
a.py
R5 unstage a.py on a mirror with no commit: 400 "The body is not a deposit action"
R5 index after unstage: .gitignore
README.md
a.py
R6 stage of an ignored path: 400 "The body is not a deposit action"
R6 stage of the root .gitignore: 400 "The body is not a deposit action"
R6 index .gitignore: # Generated, cached and dead-end files, which are not part of this deposit.
results/

R5b stage all + commit: ["400 \"The body is not a deposit action\"","400 \"nothing to commit, working tree clean\""]
R5c stage a.py: 400 "The body is not a deposit action"
R5c unstage a.py: 400 "The body is not a deposit action"
R5c changes after unstage: 200 {"ok":true,"state":{"id":"hub:alpha","repo":"alpha-code","mirror":"/Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O207/.agents/scratch/runs-08Hwsw/mirrors/alpha-code","exists":true,"branch":"main","remote":"","upstream":"","ahead":0,"main":{"known":false,"ahead":0,"behind":0,"differ":[]},"plan":null},"zenodo":{"ready":false}}
R5c HEAD unchanged: true
R8 status of the mirror: M README.md
R8 discard README.md: 400 "The body is not a deposit action"
R8 README.md after discard: # alpha, edited in the deposit
R7 pull that would conflict: 400 "Need to specify how to reconcile divergent branches."
R7 mirror as it was: true
R7 merge in progress: false
R10 adopt delta: 200 "Made an empty mirror on main"
R10 list: 404 {"error":"The portfolio holds no project with that id"}
R10 changes of delta: 200 {"ok":true,"state":{"id":"hub:delta","repo":"delta-code","mirror":"/Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O207/.agents/scratch/runs-08Hwsw/mirrors/delta-code","exists":true,"branch":"main","remote":"","upstream":"","ahead":0,"main":{"known":false,"ahead":0,"behind":0,"differ":[]},"plan":null},"zenodo":{"ready":false}}
R10 stage on delta: 400 "The body is not a deposit action"
R10 take on delta: 400 "The body is not a deposit action"
R11 plan: 200 ""
R11 branches: 200 "refs/heads/main<unit separator>origin/main<unit separator>*<unit separator>5ef68e5c2cb25ba848734651cb2eefc6ef70140a<unit separator><unit separator>Here\n"
R11 createBranch: 200 ""
R11 switchBranch: 400 "The mirror is dirty, so switching would carry the changes across"
```

The run after the last change, verbatim:
```
warning: You appear to have cloned an empty repository.
R1 adopt beta (gh knows it): 200 "Cloned /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O207/.agents/scratch/tmp/runs-G4Foly/remote/beta-code.git"
R1 beta mirror log: Seed
R2 adopt alpha (gh does not know it): 200 "Made an empty mirror on main"
R2 alpha branch: main
R3 adopt gamma (folder without .git holding files): 400 "/Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O207/.agents/scratch/tmp/runs-G4Foly/mirrors/gamma-code holds files but no .git, so no mirror is made there; move the files out of it first"
R3 gamma folder now: ["keep.txt"]
R4 commit with nothing staged: 400 "Nothing is staged; stage the files to commit first"
R5 changes before: 200 {"ok":true,"changes":{"folder":true,"code":[{"path":".gitignore","letter":"A"},{"path":"README.md","letter":"A"},{"path":"a.py","letter":"A"}],"findings":[{"kind":"readme","path":"README.md","mb":0}]}}
R5 stage a.py on a mirror with no commit: 200 "Staged 1 file"
R5 index after stage: a.py
R5 unstage a.py on a mirror with no commit: 200 "Unstaged 1 file"
R5 index after unstage: 
R6 stage of an ignored path: 400 "results/out.csv is left out by the deposit's ignore patterns"
R6 stage of the root .gitignore: 200 "Staged 1 file"
R6 index .gitignore: # Generated, cached and dead-end files, which are not part of this deposit.
results/

R5b stage all + commit: ["200 \"Staged 2 files\"","200 \"[main (root-commit) 4b32312] First\\n 3 files changed, 4 insertions(+)\\n create mode 100644 .gitignore\\n create mode 100644 README.md\\n create mode 100644 a.py\\n\""]
R5c stage a.py: 200 "Staged 1 file"
R5c unstage a.py: 200 "Unstaged 1 file"
R5c changes after unstage: 200 {"ok":true,"changes":{"folder":true,"code":[{"path":"a.py","letter":"M"}],"findings":[]}}
R5c HEAD unchanged: true
R8 status of the mirror: M README.md
R8 discard README.md: 200 "Discarded 1 change in the deposit"
R8 README.md after discard: # alpha
R7 pull that would conflict: 400 "The pull would end in conflicts, so it was taken back and the deposit is as it was"
R7 mirror as it was: true
R7 merge in progress: false
R9 order: ["checks hold the mirror","checks free the mirror","stash answered 200","tag answered 200"]
R9 stash list: stash@{0}: On main: held
stash@{1}: WIP on main: 4b32312 First
R9 tags: v9
R9 deposits channel sends after the two writes: 6
R9 checks held for: []
R10 adopt delta: 200 "Made an empty mirror on main"
R10 list: 200 {"ok":true,"rows":[{"id":"hub:alpha","hub":"hub","repo":"alpha-code","mirror":".../mirrors/alpha-code","made":true,"folder":true,"code":".../hub/projects/manuscripts/alpha/code"},{"id":"hub:beta","hub":"hub","repo":"beta-code","mirror":".../mirrors/beta-code","made":true,"folder":true,"code":".../hub/projects/manuscripts/beta/code"},{"id":"hub:delta","hub":"hub","repo":"delta-code","mirror":".../mirrors/delta-code","made":true,"folder":false,"code":".../hub/projects/manuscripts/delta/code"},{"id":"hub:gamma","hub":"hub","repo":"gamma-code","mirror":".../mirrors/gamma-code","made":false,"folder":true,"code":".../hub/projects/manuscripts/gamma/code"}]}
R10 changes of delta: 200 {"ok":true,"changes":{"folder":false,"code":[],"findings":[{"kind":"readme","path":"README.md","mb":0}]}}
R10 stage on delta: 400 "The project has no code folder to deposit"
R10 take on delta: 400 "The project has no code folder to deposit"
R11 plan: 400 "The body is not a deposit action"
R11 branches: 400 "The body is not a deposit action"
R11 createBranch: 400 "The body is not a deposit action"
R11 switchBranch: 400 "The body is not a deposit action"
R12 git payload keys: [".../work",".../work/repo",".../hub"]
R12 git payload names a mirror: false
R12 mirrors payload keys: [".../mirrors/beta-code",".../mirrors/delta-code",".../mirrors/alpha-code"]
R12 changes of alpha (the Code folder tree computed): 200 {"ok":true,"changes":{"folder":true,"code":[{"path":"README.md","letter":"M"},{"path":"a.py","letter":"M"}],"finding
R12 mirrors channel version before and after the 60 s: [3,3]
exit 0
```

In the R10 and R12 lines of the second run the orchestrator wrote `...` for the scratch folder `/Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O207/.agents/scratch/tmp/runs-G4Foly`, which the builder's message gave in full. The R12 "changes" line is cut at 120 characters by the script itself. R9 `checks held for: []`: the scratch project's `code_availability.status` is `pending`, so the run kept no verdict; the 6 sends on `deposits` show a check run took place.

## DONE / NOT DONE

| Check | State | Output |
|---|---|---|
| Related tests: 157 test files touching changed, moved or removed files, plus tests/checks, tests/views and tests/state/workbench, `--maxWorkers 4 --testTimeout 20000 --reporter dot` | DONE | `Test Files  1 failed / 190 passed (191)`, `Tests  1 failed / 2801 passed / 9 skipped (2811)`; the failure: palette.test.ts `Error: Test timed out in 20000ms.` under load |
| palette.test.ts alone, `--testTimeout 20000` | DONE | `Test Files  1 passed (1)`, `Tests  1 passed (1)`, `Duration  16.10s` |
| git.test.ts and duplication.test.ts, after the run case left git.test.ts | DONE | `Test Files  2 passed (2)`, `Tests  31 passed (31)` |
| prettier over the changed files | DONE | `All matched files use Prettier code style!` |
| eslint over the changed ts, svelte and js files | DONE | exit 0, no output |
| ASCII gate over the changed src, tests and config files | DONE | no line printed, `ascii exit 0` |
| `npm run check` | DONE | `COMPLETED 4742 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| `npm run diagrams` | DONE | `diagrams exit 0`; 12 files under docs/diagrams changed |
| `npm run docs:palette` | DONE | `docs/palette.md:22` reads `/ Deposits / deposits /` |
| `sh utils/unused-exports.sh` against the base | DONE | 332 lines (base 336) |
| The forbidden-names grep | DONE | prints nothing (`grep exit 1`) |
| `~/.oculus` untouched | DONE | `ls: /Users/axelfaes/.oculus/deposit-checks.json: No such file or directory` before and after; `ls -l ~/.oculus/deposits/*/.git/index`: 21 lines, `diff` against index-before.txt exit 0 |
| History-word grep over the added comment lines and test titles | DONE | "before" (order within one run), "still" (a present state), "previously" (none) |
| Unchanged-tree runs of the changed test files beyond the three first-run files | NOT DONE | not run |
| (look) cases | NOT DONE | for the orchestrator |

Unused exports: the only added lines are the base's own `graph-menu.ts` and `repo-menu.ts` lines (GRAPH_* constants, REPO_* constants, worktreePick, REOPEN_ALL, WorktreePick) under their moved paths in `views/shared/changes/`. Gone: `codeTree`, deposit.ts `Change` and `mirrorOf`, deposit.svelte.ts `Change, Held`.

## Guarded entries, for the orchestrator to write into guarded.md

- G30 (widened). A deposit commit holds only files the secret scan read, and is refused while the scan finds a secret in them. The deposit route's Commit scans the files the mirror's index stages against HEAD. The git route refuses, on a mirror root or a worktree of one, every action that makes or sends a commit: commit and amend, cherryPick, merge, continueRebase, sync, push and publish. Code: `src/lib/server/git/deposit/index/commit.ts`, `index/stage.ts` (`stagedFindings`), `src/lib/server/git/deposit/mirror-root.ts`, `src/lib/server/git/git-routes.ts`. Tests: `tests/server/git/deposit/deposit-index.test.ts`, describe 'the secret scan of a deposit commit (G30)'; `tests/routes/git/git.test.ts`, describe 'a deposit mirror as the root (G30)', both its `it`s. The base's test title 'finds a secret and refuses the commit while it stands' no longer exists.
- G157. A deposit commit holds exactly the files staged in the mirror's index, and the scan reads exactly those from the index; the Code folder group lists the files where the code folder's tree and the index differ. Code: `index/stage.ts`, `index/commit.ts`. Tests: `deposit-index.test.ts`, describe 'the Code folder group and a commit of the index as staged (G157)', its three `it`s.
- G158. Take into code folder writes only after a confirm naming each file, moves a file the deposit lacks to the Trash, writes through the file write chain recorded as `take-from-deposit`; it, Stage and Unstage refuse a path that resolves outside the code folder or the mirror before touching any file. Code: `index/take.ts`, `index/paths.ts`, `src/lib/data/file-ops.ts`. Tests: same file, describe 'Take into code folder and the paths every index action refuses (G158)', every `it`.
- G155 (reworded). "the tree a sync of that folder stages in its deposit" becomes "the tree Stage All of the Deposits view stages in the mirror's index, and the tree a Snapshot stages". Code adds `index/stage.ts`. Test: `tests/server/git/deposit/compare/code-tree.test.ts`, describe 'the tree the deposit check computes for a code folder (G155)'.
- G156 (last clause). "a Fetch from the Deposits view (the deposit route's `fetch`) that goes through checks the project again". Code adds `deposit-routes.ts`. Test unchanged.
- G79. "(the Deposit tab)" becomes "(the Deposits tab)". Renamed titles in `tests/server/git/deposit/deposit-compare.test.ts`: describe 'the diff of a changed file of the Code folder group', "carries the index text and the code folder's text, and refuses a path the group does not list"; describe 'the projects that have a deposit', 'stages the code folder of the project folder, never the one under .oculus'; describe 'the files of the Code folder group', "lists each file the code folder changed with git's letter, and leaves the mirror's branch". `tests/state/workbench/layout/folder-opener.test.ts`, describe 'the Deposits tab of a workbench page'. `tests/server/git/deposit/deposit.test.ts`, describe 'the generated .gitignore', "writes the mirror's .gitignore under the catalog's header line, then the patterns (G79)".
- G6. The deposit route's `CONFIRMED` is commit, push, snapshot, take, discard, zenodoReview and zenodoPublish (`deposit-routes.ts:95-103`). take: 'refuses Take without the confirm the page sets, and runs nothing'. discard: no test.
- G1. `tests/routes/git/deposit.test.ts`, 'refuses a request with no token', sends `stage` in place of `plan`.

## Docs and head comments

Made false or incomplete: `docs/HELP.md:64`, `:148-156`, `:212-213`; `docs/data-map.md:179` (replacements under "Doc text").

Head comments rewritten: under `src/lib/server/git/deposit/` compare/checks.ts, compare/deposit-compare.ts, compare/results.ts, deposit-git.ts, deposit-routes.ts, deposit-scan.ts, deposit-tree.ts, deposit.ts; git-routes.ts, root/watch/repos/git-start.ts, state/system/deposit.svelte.ts, folder-opener.ts, ProjectCard.svelte, CommitBox.svelte, menus/view-menu.ts, repo/Repo.svelte, RepoList.svelte; the order lines of SessionList, Problems, References and Debug; the two api route files; tests/fixtures/hubs/deposit-world.ts and the test files code-tree, deposit-compare, deposit and folder-opener; every moved file under views/shared/changes; `views/shared/writes/ask.ts`; `refs/section.ts`; `data/model/machine/model-deposits.ts`; the comment at `Repositories.svelte` line 509. Renamed to "Deposits view" or "Check Deposits": `freshness.ts:30`, `compare/results.ts:3`, `zenodo/zenodo.ts:1-2`, `config/options/behavior.yml` (95, 968, 1288, 1307, 2169), `config/defaults/behavior.yml:559`, `config/schemas/manifest-schema.yml:80,81,91`, `server-context.ts:218`, `deposit-git.ts:46`, `compare/checks.ts:10-18`, `writes.svelte.ts:652`.

## Files and moves (`wc -l`)

New: `config/text/views/boards/deposits.yml` 134; `src/lib/data/model/machine/model-deposits.ts` 147; `src/lib/server/git/deposit/index/` commit.ts 43, paths.ts 54, stage.ts 440, take.ts 125, texts.ts 40; `src/lib/server/git/deposit/mirror-root.ts` 112; `src/lib/server/root/watch/repos/mirrors.ts` 185; `src/lib/state/system/deposit-words.ts` 108; `src/lib/views/boards/deposits/` DepositChange 188, DepositChanges 159, DepositList 125, DepositRepo 396, Deposits 366, deposit-rows.ts 92; `src/lib/views/shared/changes/refs/` stash-tag.ts 108, branch-asks.ts 28; `src/lib/views/shared/writes/WriteDialogs.svelte` 30; `tests/server/git/deposit/deposit-index.test.ts` 321.

Moved: `views/boards/deposit/` to `views/boards/deposits/` (DepositChecks 188, DepositCompare 123, DepositFile 151, DepositZenodo 194; Deposit.svelte and DepositPlan.svelte removed); `server/git/deposit/zenodo*.ts` to `server/git/deposit/zenodo/`; `config/text/views/boards/deposit.yml` to `deposits.yml`; `model-deposit-checks.ts` to `model-deposits.ts`, which also holds DepositFinding, DepositChanges, DepositRow, MainComparison and MirrorState (DepositPath merged into CheckedPath); `views/sources/repositories/graph/*` to `views/shared/changes/graph/` (CommitFiles 273, CommitRow 344, Graph 516, GraphActions 97, GraphHead 95, Lanes 92, graph-picks.ts 114, graph-rows.ts 77, pills.ts 60); `menus/graph-menu.ts` to `shared/changes/graph/graph-menu.ts` (281); `repositories/refs/*` to `shared/changes/refs/` (Branches 153, Stashes 100, Tags 84, Worktrees 274, section.ts 30); `menus/repo-menu.ts` to `shared/changes/refs/repo-menu.ts` (113); `repo/RepoMessage.svelte` to `shared/changes/RepoMessage.svelte` (102); `repo/branch-words.ts` to `shared/changes/branch-words.ts` (22).

Largest changed: `state/client/context.ts` 879, `selectors.svelte.ts` 869, `server/root/context.ts` 877, `git-write.ts` 878, `data/model/index.ts` 872, `keys.test.ts` 876, `Repositories.svelte` 464 (base 520), `Repo.svelte` 393, `deposit.ts` 651 (base 877). No Svelte file over 520, no ts file over 880, no folder over 10 items.

Written outside the path list: `views/shared/changes/**` (the move: `boundaries.test.ts` lets a view folder import only its own folder and views/shared); `Repositories.svelte`, `repo/Repo.svelte`, `RepoList.svelte` and `menus/view-menu.ts` (moved imports and the folds duplication.test.ts required); `views/shared/writes/ask.ts`, `WriteDialogs.svelte`; `tests/fixtures/hubs/deposit-world.ts`; the `mirrors` channel wiring in `server/root/context.ts`, `process/server-context.ts`, `process/context/dependencies.ts`, `watch/repos/git-start.ts`; `data/sources/config/sections/counts.ts`, `state/shared/stores/shapes.ts`, `state/workbench/navigation/registry.ts`, `routes/+page.svelte`; `api/(machine)/recover/+server.ts`; `data/file-ops.ts`, `views/system/history/rows.ts`, `config/text/views/system/history.yml`; `data/shapes/project-facts.ts`; `server/content/audit/freshness.ts`, `config/{options,defaults}/behavior.yml`, `schemas/manifest-schema.yml`; `tests/server/root/context-fixture.ts`, `inert-context.ts`.

## Judgment calls

- Unstage of a path whose index version is not the code folder's puts the index back to HEAD and keeps the checkout, which then shows as a Deposit only change.
- Stage refuses a path that has a Deposit only change.
- A third group, Staged (the index against HEAD), beside Code Folder and Deposit Only.
- Discard of a Deposit only change is in `CONFIRMED`.
- Findings show on Staged rows and under the commit box; Open File on Code Folder rows only.
- The change rows are the view's own `DepositChange.svelte`, named by `statusWordKey`; keys.test gained a computed-key entry; `GIT_LETTERS` folded into one list.
- Pull merges with `--no-rebase` and aborts on a conflict.
- The git route also refuses push and publish on a mirror; pushTags allowed.
- Every git-route action on a mirror runs inside the checks lock and reruns the checks; a fetch calls `fetched`.
- A mirror worktree is made at `<mirror>/<git.worktrees_dir>/<name>`, excluded through `.git/info/exclude`; Snapshot keeps it.
- Worktrees' merge-back is offered and refused by the server on a mirror.
- Branches drawn with reveal false; no multi-select.
- `chooseDeposit` clears `project`.
- "Check Deposits" in title case (base "Check deposits").
- Debug moves to place 10 with no digit chord; Sessions to References each move up one digit.
- Folds duplication.test.ts required: `refs/stash-tag.ts`, `refs/branch-asks.ts`, `sectionOf` in `refs/section.ts`, `WriteDialogs.svelte` and `askWith`, `offlineOptions`.
- The stash, tag and fetch lock test was removed from git.test.ts (R9 is a run case).

## Before and after, and the look

| Surface | Before | After | Look |
|---|---|---|---|
| Explorer page | Files and Repositories pinned | A third pinned tab, Deposits | Open the Explorer page |
| Deposits list | (none) | One row per project with a deposit, grouped by hub | A hub with a made mirror, one without, and a project with a repo but no code folder each show a row |
| Chosen deposit | The per-project Deposit view with a sync plan | Commit box, Changes (Staged, Code Folder, Deposit Only), Graph, Stashes, Tags, Branches, Worktrees, then DepositCompare, DepositChecks, DepositZenodo | Choose a made deposit |
| Stage and Unstage | (none) | Per row, Stage All / Unstage All in the heads; findings on Staged rows | Change a code-folder file, Stage, Unstage |
| Commit refused by the scan | (none) | A staged file with a token: Commit refused, file named | Stage a file with a fake key, Commit |
| Take into code folder | (none) | Row button and Take All behind a confirm naming each file; no Take on the root .gitignore | Code Folder rows |
| Create Deposit | Deposit view, Adopt | A row with no mirror shows Create Deposit | A project with no mirror |
| Graph pill | (none) | "reproduced" pill on the `reproduced.commit` commit | Two deposits |
| Badge | (none) | Deposits behind or with a reproduction finding; none with `audit.deposit_freshness: false` | Rail and status bar |
| Moved chords | s3 to s9: Sessions to Debug | s3 Deposits, s4 Sessions ... s9 References, Debug none | Press s3 and s9 |
| Project card | Deposit item opens the per-project view | Focuses the open Deposits tab or opens one, row chosen | A card's Deposit item and the record menu |
| Workbench page | Deposit tab | Deposits tab limited to the project, a line naming it and a control to list all; none for a project without a deposit | A project workbench, and one with no deposit |
| Repositories view | (no mirrors) | Still no mirror; the status bar counts none | Repositories view |
| Saved tabs naming `deposit` | the Deposit view | "Unknown view: deposit" until the orchestrator changes the three tabs | layouts.json |

## What was wrong or impossible

- "reuses the Repositories components as they are" from `views/boards/deposits/` cannot hold: `tests/checks/tree/boundaries.test.ts` failed on DepositRepo importing `views/sources/repositories/...` (`Test Files  1 failed / 39 passed (40)`). The components moved unchanged to `views/shared/changes/`.
- The git route has no `revert` action; that case row is refused by the body shape on both trees.
- The brief's verify grep prints nothing because both views take the branch questions from `refs/branch-asks.ts`; the store's `switchBranch` and `createBranch` remain for item 4.
- Rule breaches: `git ls-files` run once, read only; an early version of the scratch `runs.ts` used `git -C` on scratch repositories.

## Doc text

- `docs/HELP.md:64`. Now: `A workbench is a page for one folder, laid out as the rail's Explorer page, with Files, Repositories, Deposit (for a project), Sessions, Search and the TeX view limited to that folder.` Replace with: `A workbench is a page for one folder, laid out as the rail's Explorer page, with Files, Repositories, Deposits (for a project with a deposit, limited to its row), Sessions, Search and the TeX view limited to that folder.`
- `docs/HELP.md:148-156`. Replace with: `### Deposits`; `The projects' code deposits, read as repositories: one row per project with a deposit (a mirror made, a code folder, or a code_availability naming a repo or a url), grouped by hub. A chosen row shows its commit box, Changes, Graph, Stashes, Tags, Branches and Worktrees over the mirror, then the comparison with origin/main, the checks and the Zenodo record.`; `- The mirror is kept under ~/.oculus/deposits. Changes lists Staged (the mirror's index against HEAD), Code Folder (the code folder's tree against the index) and Deposit Only (the mirror's own changes). Stage copies a Code Folder file into the index, Commit commits the index as staged after the secret scan, Take into Code Folder copies the index version back after asking, and Discard returns a Deposit Only change to the index after asking. Snapshot replaces the mirror's remote with one commit of what would ship, after asking.`; `- Pull, stashes, tags, branches and worktrees act on the mirror only; a commit on a mirror goes through Commit alone. Check Deposits fetches every mirror with a remote, then compares ...` (the rest of line 153 unchanged).
- `docs/HELP.md:212`. Append: ` On a deposit mirror a Pull that would conflict is taken back and refused.`
- `docs/HELP.md:213`: still true.
- `docs/data-map.md:179`. Replace with: `deposit.zenodo.address:   # the address every call of the Deposits view is built from`

## Send-back

Saved by the orchestrator from the builder's final message (the Write tool refused the report file).

Both items of `.scratch/migration/agents/briefs/O207-send-back.md` are built. Not done: `tests/routes/git/credentials.test.ts` (8 tests) and two kept tests of `tests/checks/config/config-folder.test.ts` could not run on the scratch base, which lacked `config/options/local.yml`: the builder copied `config` without any `local.yml`, and the permission classifier refused a symlink to the base copy's file. `git diff --stat 779436b86 -- config/options/local.yml` prints nothing.

Base runs: a scratch tree `.agents/scratch/base` with the base copy's `src`, `utils` and `config` (without `local.yml`), the worktree's current `tests`, the docs reverse-applied, the unchanged root files, `node_modules` linked; per file `env -u TMPDIR nice -n 10 node_modules/.bin/vitest run <file> --root . --config ../../../vite.config.ts --maxWorkers 4 --testTimeout 20000`. Scratch removed; nothing written to `migration-O207-base`; `~/.oculus/deposit-checks.json` absent.

Item 1, each file on the unchanged tree:
1. `tests/server/git/deposit/deposit-compare.test.ts`: cannot run, `Cannot find module '../../../../src/lib/server/git/deposit/index/stage.ts'` (line 32). Proofs: 'carries the index text and the code folder's text, and refuses a path the group does not list', 'stages the code folder of the project folder, never the one under .oculus', 'lists each file the code folder changed with git's letter, and leaves the mirror's branch'. Audits blocked by the same import: 'counts a local commit as ahead...', 'makes the Zenodo review copy...', 'counts a commit of the remote as behind...', 'says nothing is known...', 'refuses to fetch a mirror with no remote', 'names a project of a scan folder...'.
2. `tests/server/git/deposit/deposit.test.ts`: cannot run, the same missing module (line 25). Proof: "writes the mirror's .gitignore under the catalog's header line, then the patterns (G79)". Audit: 'writes code_availability into the manifest of the second hub and no byte of the first'.
3. `tests/server/git/deposit/compare/checks.test.ts`: audit, `Tests 6 passed (6)`.
4. `tests/routes/git/deposit.test.ts`: audit, `Tests 10 passed (10)`.
5. `tests/routes/git/credentials.test.ts`: audit; on the scratch base `Tests 8 failed (8)`, each `ENOENT ... config/options/local.yml` at `shippedDefaults src/lib/data/sources/config/local.ts:236`. The changed test swaps `plan` for `fetch`, already in the base's `ACTIONS`.
6. `tests/state/workbench/layout/folder-opener.test.ts`: `Tests 4 failed | 4 passed (8)`. Proofs fail: the three cases of 'follows Repositories for a project with ...' (`expected -1 to be 2`, line 90), 'comes back when Reset layout remakes the page...' (`to include 'deposits'`, line 119). The four 'is absent ...' tests pass on the base and are audits.
7. `tests/checks/config/config-folder.test.ts`: `Tests 3 failed | 19 passed | 2 skipped (24)`. Proof: 'reads one catalog file per owner and no legacy catalog file' fails (`- "views/boards/deposits.yml"` / `+ "views/boards/deposit.yml"`). 'writes one description for every config file...' and 'reads each file on its own...' fail only for the missing `local.yml`.
8. `tests/checks/source/keys.test.ts`: `Tests 1 failed | 10 passed (11)`. Proof: 'finds the place each documented prefix names in its file' fails with `ENOENT ... src/lib/views/boards/deposits/DepositChange.svelte`.

Item 2: `tests/server/git/deposit/deposit-index.test.ts`, describe 'Take into code folder and the paths every index action refuses (G158)', 'refuses Discard without the confirm the page sets, and runs nothing (G6)', through a shared helper `unconfirmedPost(action, paths)`. Base run: `Cannot find module '../../../../src/lib/server/git/deposit/index/stage.ts'` (line 36); `discard` is not in the base's `ACTIONS`. Worktree: `vitest run tests/server/git/deposit/deposit-index.test.ts tests/checks/tree/duplication.test.ts --reporter verbose` exit 0, `Tests 28 passed (28)`. prettier, eslint and the non-ASCII count clean. `CONFIRMED` is at `deposit-routes.ts:94-102`.

## Repair round 1

All nine numbered items of `.scratch/migration/agents/briefs/O207-round-1.md` are built in the worktree, and every check named below is green. The changed views (B2, B4, B5) were checked by reading the code and by `npm run check`; the look at those views is owed at landing and was not done here.

### Changes, one per item

**B1.** `src/lib/server/git/deposit/index/take.ts:54` reads only `ask.paths` (`const chosen = ask.paths;`, line 74). A path the confirm named that the group no longer lists is refused at line 77 with `server.deposit.take_unlisted`, and nothing is taken; the catalog line in `config/text/server.yml`: `'{0} is no longer in Code Folder, so nothing was taken; look at the list again'`. `deposit-routes.ts:218`: `take: (id, fields, text, with_) => take(id, { paths: fields.paths }, text, with_)`; the body-shape doc says Take reads the paths alone. `DepositRepo.svelte:166`: Take All builds `const paths = named.map((one) => one.path)` from the `takeable()` list its confirm names and sends `run('take', { paths }, true)`.

**B2.** `graph-menu.ts:146`: Cherry Pick is `refused === '' ? cherry : { ...cherry, title: refused, disabled: true }`. `Worktrees.svelte:215`: Merge is disabled with `commitRefused` as its title. `DepositRepo.svelte:296` and `:349` pass `commitRefused={t('deposits.mirror_commit')}` to Graph and Worktrees; the words are in `config/text/views/boards/deposits.yml` (`mirror_commit`). The server's refusal is unchanged. The same prop disables the Graph head's Push and Publish Branch (`GraphActions.svelte:92` and `:102`), which the server refuses on a mirror too.

**B3.** `mirror-root.ts:37`: `MIRROR_REFUSED` includes `'pushTags'`, its head comment says why. `stash-tag.ts:22`: `stashTagGroups(sends = true)` leaves Push Tags out when `sends` is false; `Deposits.svelte:175` calls `stashTagGroups(false)`.

**B4.** `DepositChange.svelte:49`: `const opens = $derived(group === 'code' && row.letter !== 'D');`, gating the inline button (line 120) and the menu item (line 66).

**B5.** `graph-rows.ts` has `markFurther(mark, commits, more, failure)`: true only when the mark is `held`, pages are left, the last read did not fail and no loaded commit matches. `GraphHead.svelte` draws a `kind="further"` row, muted, with `repositories.mark_further` ("Reproduced abc1234 is further back in the history") and a Load Until Shown button that loads pages until the row is among them, the pages run out or a load adds nothing, then focuses `commit:<hash>`. The row `graph:further` is first in the keyboard rows. `DepositRepo.svelte:105`: `reproducedHeld` is true only when the check's commit is `reproduced.commit` and its state is `current` or `older`. A mirror that lacks the commit gets `held: false` and shows nothing new. New words in `config/text/views/sources/repositories.yml` (`mark_further`, `mark_seek`, `mark_seek_title`). `Graph.svelte` is 540 lines, at the component limit.

**P1.** `tests/routes/git/git.test.ts`: the G30 table gained `push`, `publish` and `pushTags`, the `revert` row removed; each row asserts the refusal's words `server.git.mirror_commit`.

**P2.** In `tests/server/git/deposit/deposit-index.test.ts`: `held.env` and `server.key` committed at HEAD, `held.env` changed unstaged, `clean.py` staged: the commit goes through holding `clean.py` alone. `held.env` staged and flagged: refused naming it, HEAD unmoved.

**T1.** `CommitRow.svelte` names graph-menu.ts and the disabled Cherry Pick; `Worktrees.svelte` names repo-menu.ts and the disabled merge back; `writes.svelte.ts:66`: "The endpoint of the Deposits view's writes: one action on one project's deposit, or Check Deposits over every project, behind the same token."

**T2.** `docs/templates.md:360` and `:937` say "Deposits view"; `docs/data-map.md:179` had the same wrong name and is fixed the same way (outside the ruling's line list).

Other files: `pills.ts` (`CommitMark` gains `held?: boolean`); `docs/diagrams/*` regenerated with `npm run diagrams`; new `tests/views/shared/changes/graph/graph-rows.test.ts`, eight rows for `markFurther`.

### Test runs

On the worktree: `vitest run deposit-index.test.ts git.test.ts routes/git/deposit.test.ts`: Tests 39 passed (39). `vitest run tests/server/git/deposit tests/routes/git tests/views tests/state/workbench`: Test Files 44 passed (44), Tests 474 passed (474). `vitest run tests/checks/source tests/checks/config tests/checks/tree tests/checks/diagrams held-unsaved created-ids`: 18 files, 1 failed (comment-width on line 2 of the new test, rewrapped); the rerun of comment-width, history, size and graph-rows: Test Files 4 passed (4), Tests 26 passed (26). `tests/checks/diagrams` (palette included), history, size, duplication, boundaries and `credentials.test.ts`: Test Files 7 passed (7), Tests 101 passed (101).

On the base copy `migration-O207-base` with its `config/options/local.yml`: `git.test.ts` Tests 9 failed | 6 passed (15), every G30 row `/mirrors/alpha-code: expected 200 to be 400`, `push`, `publish` and `pushTags` included; `deposit-index.test.ts` `Cannot find module '.../deposit/index/stage.ts'`; `graph-rows.test.ts` `Cannot find module '.../changes/graph/graph-rows.ts'`.

On a copy of the worktree before this round: `git.test.ts` Tests 1 failed | 14 passed (15), `refuses pushTags ... expected 200 to be 400`; `deposit-index.test.ts` Tests 2 failed | 12 passed (14): Take All `AssertionError: expected [ <horizontal ellipsis>(3) ] to not include '/private/tmp/oculus-deposit-index-<horizontal ellipsis>'` (the file added after the list was read went to the Trash), unlisted path `Error: text key not in config: server.deposit.take_unlisted`; the two P2 cases pass there (behaviour that held before the round; at the base the module is missing). `graph-rows.test.ts`: Tests 8 failed (8), `TypeError: markFurther is not a function`.

### Checks

`npm run check`: `COMPLETED 4742 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`. Prettier `--check` over every changed file but the svgs (137 files): "All matched files use Prettier code style!". eslint over every changed `.ts`, `.svelte`, `.js`, `.mjs`: exit 0. Non-ASCII grep over every changed file but the svgs: no match. `sh utils/unused-exports.sh`: 332 lines against 336 at the base, the added lines only the moved paths of `graph-menu.ts` and `repo-menu.ts`, each paired with its removed line. `ls ~/.oculus/deposit-checks.json`: "No such file or directory". `.agents/scratch/` removed.

### Open items

None.
