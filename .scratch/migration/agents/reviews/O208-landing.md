# O208 landing

Position: the migration plan, step O208, the hub's changes by owner, landed (509 of the 510 step lines of `plan.md`'s step list ticked). Next: O207, the Deposits view, its repair round 1 reviewed, then its re-preparation on main's head and its landing.

## Open items

- 824 (2026-12-13, O208's landing): the step's text for `docs/HELP.md`, which the builder proposed and did not write (`agents/reviews/O208-report.md`, "Doc text" and "Doc text of the round"). Line 215 becomes: "A write that runs the repository's hooks, Stage All's add of new files, and each group action of a workbench's Repositories has no time limit and Cancel stops it. Other git commands time out after 10 seconds (60 for Fetch)." Two lines are added after line 218: "On a workbench, Changes lists the paths under the folder alone, and its counts, Stage All, Unstage All, Discard All, Open Changes, Suggest and Commit act on those paths. Commit commits what is staged under the folder and leaves a path staged outside it staged; with nothing staged there it first stages the folder's changed and new files. It is refused during a merge or a cherry pick." and "Group by Owner, in the head of Changes, sorts Staged, Changes and Untracked under Projects, the collections in the order of the view catalogue, and Hub (the repository's folder name in a repository that is no hub), then under the project, entry or data file that holds each path; a project is named as its card names it. A record of another hub carries that hub's name. It is not offered on a workbench, nor for a repository that holds no record." Options: (a) the three lines written as given; (b) the same lines, with your wording changes. Recommendation: (a), since each line matches what landed and what the look showed (a judgment).

## Check of Steps 1

The builder aca176e594c119ef4, the brief check ab6667ebbcb7fefe4 and the reviewers ac69fa72e12656de6 and a9e62a027e6971fe7 have finished; the runner's agent listing names none of them running.

## NOT DONE

- `docs/HELP.md` is not changed: open item 824.
- The look did not take a session's Changes section (no session runs under the scratch HOME), nor a commit from the limited tab; the commit and the session's pane are covered by `tests/server/git/folder.test.ts` and `tests/views/sources/repositories/diff/diff-read.test.ts`.

## What landed

O208 from base 78240f008, the whole range (the build and repair round 1), 58 paths, with the fixes at landing:

- A: a Repositories tab limited to a folder lists only that folder's changes, its group writes send the listed paths as literal names, and its commit is the `commit` action with a `folder` field over a temporary index, refused during a merge or a cherry pick.
- B: Group by Owner in the head of Changes: Projects, the collections in catalogue order, then Hub; a record per project or entry; hidden in a limited tab and for a repository with no record.
- Fixes at landing from the run over round 1 (`agents/reviews/O208-refuter.md`, Closed): `ownerFoldIds` keeps every closed kind and record while the records are unread or a list is cut (a reload no longer reopens them), with a test red on the code as landed (`expected [ 'changes' ] to deeply equal [ 'changes', <horizontal ellipsis>(2) ]`); `listedCount` counts past the channel's cut in an unlimited tab, its test red on the code as landed (`expected 250 to be 459`); three comments corrected (`git-write.ts:26`, `CommitBox.svelte:46-47`, `diff-read.ts`'s `groupList`).
- G33 and G6 in `agents/guarded.md` gained the step's code paths and tests.

## Verification on main

`sh ~/.claude/skills/land/templates/checks.sh .scratch/migration/orchestrator-state.md`: `npm run test:quick` ok svelte-kit sync, svelte-check `COMPLETED 600 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`, eslint, vitest, vitest checks, vitest slow, `test:quick: 111.7 s; every command passed`, `checks: 1 commands passed`. The first run in `land.sh` failed on seven timeouts at load average about 20 from another session's `pooled_ci_coverage` job (`Tests  7 failed | 325 passed | 132 skipped (464)`): `tests/routes/git/zenodo.test.ts`, the hooks of `tests/server/git/git-ops.test.ts` and `tests/server/git/deposit/compare/checks.test.ts`, and the G135 rows of `tests/routes/git/credentials.test.ts`; run alone they gave `Tests  59 passed (59)` and `Tests  23 passed (23)`. The step changes none of those files. No A/B: `bench: []`.

## The look

On a scratch server on port 8797 with a scratch HOME and TMUX_TMPDIR, over a local clone of the research hub with a change in `projects/manuscripts/btfno/README.md`, `projects/manuscripts/bt-operator-theory/README.md`, `.oculus/data/research/venues.yml`, `.oculus/workspaces/research-hub.yml` and `README.md`, the untracked `projects/manuscripts/btfno/look-new.txt`, and a plain repository with one untracked file:

- The hub's Repositories view with Group by Owner on: Changed under Projects (BT-FNO, BT-Op-Theory, one README each), Venues (venues.yml) and Hub (`research-hub.yml`, `README.md`); Untracked under Projects, BT-FNO.
- The BT-FNO record, the venues.yml record and the Untracked Projects kind closed, then the page reloaded: the toggle still on and all three still closed.
- The plain repository: no Group by Owner control in the Changes head.
- A workbench opened on BT-FNO (the card's Open > Workbench): its Repositories tab lists only `README.md` and `look-new.txt`, the repository row counts 2, no Group by Owner control. The tab's badge reads 7, the whole workspace's count, as item 1 of the brief keeps the rail badge.
- Stage All Changes in that tab: `git status --short` in the clone shows `M  projects/manuscripts/btfno/README.md` staged and the other four changes unstaged.

The scratch server was stopped (`lsof` on 8797 lists nothing), its TMUX_TMPDIR removed; oculus's `config/` unchanged (`git diff --exit-code -- config` exit 0); the real `~/.oculus/deposit-checks.json` absent.

## Agents

- Builder aca176e594c119ef4 (claude-opus-5-5): 323,025 tokens, 675 tool uses, 95m 1s; round 1 after the pause 166,980 tokens, 68 tool uses, 22m 42s (before the pause no completion notice).
- Brief check ab6667ebbcb7fefe4: 208,342 tokens, 74 tool uses, 7m 34s.
- Reviewer ac69fa72e12656de6: 286,087 tokens, 82 tool uses, 14m 21s.
- Reviewer over round 1 a9e62a027e6971fe7: 251,981 tokens, 96 tool uses, 30m 53s.

The builder's first report did not pass its bar (repair round 1, 17 rulings). Fixes at landing: seven, from the run over round 1.

## Next

O207's round report saved, the run over its round 1, its re-preparation on main's head (both steps changed `Repositories.svelte`, `Repo.svelte`, `RepoList.svelte`, `CommitBox.svelte`, `git-write.ts` and `git-routes.ts`), then /land O207. The app stays as it is until O207 has landed.
