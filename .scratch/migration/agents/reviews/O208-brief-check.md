# Brief check of O208

Brief: `.scratch/migration/agents/briefs/O208.md`, read against main at 8e501be7a. The checker changed nothing.

The most serious findings, in short:
- Names 1: every git group on the client is cut at 200 entries, and the research hub has 409 unstaged changes, so Part A's filtering and Part B's grouping both miss paths on the real hub.
- Premises 1: the brief's project-folder rule gives the wrong folder for every project that is its own repository.
- Premises 4: the hub's hooks claim misses the global `core.hooksPath`.
- Names 4: the view badge and RepoList's per-repository count cannot be limited without files the write list does not name.
- Implied inputs 2 and 5: Discard All Untracked and Open Changes are not limited, and the limited commit has no rule for a merge in progress.
- Other 3: O207, which is in flight, writes five of the same paths.

## Names

Command: `grep -rIn --exclude=local.yml -- <name> src tests config docs utils bin README.md`, and `grep -rIn -w` for the function names.

1. `stageAll`, `unstageAll`, `discardAll` are listed and dispatched at `git-routes.ts:89-97, 392-401`; the code is `src/lib/server/git/git-index.ts:128`, `:200`, `:214`, not in the Read list. `stageAll` streams untracked paths through standard input with `GIT_LITERAL_PATHSPECS=1`, has no time limit, and Cancel stops it (`git-index.ts:120-150`). The path actions differ: `stage` runs `addTo(at, ['--', ...paths])` (`git-write.ts:277-287`), `unstage` and `discard` run `restore(..., TIMEOUT_MS)` (`git-write.ts:590-592`), with paths in argv, read as pathspecs, and a time limit. `docs/HELP.md:215` becomes incomplete for a limited tab.
2. `ChangesRepo.svelte:23-24` (sessions) draws GroupList and CommitBox; it stays true only if every new prop is optional. `git-diffs.ts:10` comments on what "the commit box stages before it commits"; the limited commit makes it incomplete; not in the write list.
3. `change-tree` hits outside the write list (`source-rows.ts:15`, `collection/index.ts:52`, `changes-folds.ts:16`, `ChangesRepo.svelte:26`, `ChangesRepository.svelte:23`, `ChangesTouched.svelte:17`, `Entry.svelte:81`, `RepoList.svelte:70`, `CommitFiles.svelte:31`, `AppSourceGroup.svelte:18`, `AppSourceRow.svelte:16`) stay true if only exports are added; false if `changeGroupRows`, `GroupFolds` or `repositoryKeyRows` change shape.
4. The view's badge is `client.railBadges.repositoriesBadge()` (`Repositories.svelte:14-15`), computed over every repository (`rail-badges.svelte.ts:317-325`); the hook takes no instance (`registry.ts:143`). A per-tab badge needs files outside the list. `RepoList.svelte:207` `changeCount(git)` is not limited by any item and is not on the list.
5. Changing `RepositoriesStore` signatures touches `client-state.ts` and `source-gutter.svelte.ts:36`, outside the list; adding methods breaks nothing.
6. `limit.ts` hits are not made false unless `limitOf` or `withLimit` change.
7. A new action in `ACTIONS` or `CONFIRMED` changes the count in G6's test description ("git route, 18 actions", `guarded.md:24`).
8. CommitBox's head comment (`:30-36`) says Commit with nothing staged stages every change through Stage All; a limited tab makes it false.
9. `limitedRepositories` and `repositoryKeyRows` are inside the write list.
10. `mode` is in `RepositoriesView`/`repositoriesViewShape` (`repositories.ts:183,196,212`); `owner` must go there; two writers rebuild the state from `repositoriesViewOf` and drop other keys (`src/routes/+page.svelte:262-263`, `repositories.svelte.ts:640-650`); `folder` is outside the shape today, so those writers already drop a tab's folder limit. `repositories.ts` and `+page.svelte` are not on the list.
11. The `git` catalog group (`commit_stage_confirm`, `discard_all_confirm`) lives in `config/text/views/sessions/changes.yml`, not on the list.

## The step line

Plan line 1831: (A) only the folder's changes, items 1 and 4, partial because of the 200 cut; Stage All, item 2; Commit with nothing staged, item 3; Discard, item 2 covers Discard All only, not Discard All Untracked (`GroupList.svelte:190-201`); the toggle, item 6; two levels, item 7; deepest record and the folder rules, item 8; every hub resolved, item 9; the toggle hidden, item 6; the Check, cases 1, 2, 7, 9. Beyond the line: item 3's first sentence and Amend, items 10 and 11.

## Premises

1. Wrong: the snapshot's project `file` is absolute (`model-entities.ts:89-90, 579-583`); the project's folder is `folder`; collections are typed in `model-collections.ts:396-402`. Item 8's rule gives `<repo>/.oculus` for every repository project (cathedra, ordo, oculus, scotoma, officium, game-engine, youtube-downloader, theaxec.github.io each hold `.oculus/project.yml`).
2. `ls .oculus/data/*/` is listed short; `career.yml` is no collection (`career_file` in `config/defaults/sources.yml`).
3. The diff stat, the `wc -l` counts, the folder counts, the unused exports (336) and the line references hold.
4. `ls .git/hooks | grep -v sample` prints nothing, but `core.hooksPath` is `/Users/axelfaes/.config/git/hooks` (global), holding `commit-msg`, `prepare-commit-msg` and `post-commit`; the post-commit runs `git commit --amend --no-verify ... -C HEAD` for an AI author identity, and that amend inherits `GIT_INDEX_FILE`.
5. The route's actions hold; `commit` and `discard` are in `CONFIRMED`, `stage` and `unstage` are not.

## Cases and checks

1. "A scratch hub copy" conflicts with `agents/spec.md` ("Tests use synthetic fixtures"); the hub should be synthetic, built under `.agents/scratch/`.
2. Cases 2-5 are presses in a view; a builder runs no page; the brief should say a case-run program drives the route with the paths the limiting function gives, or the look.
3. Case 15 names no state and no difference.
4. G33 (`guarded.md:89-91`) covers a new action and G6 its confirm; the brief can settle the guarded question; Discard All outside the folder loses work too.
5. Unnamed tests: `tests/routes/git/git.test.ts`, `tests/server/git/git-write.test.ts`, `tests/server/git/git-ops.test.ts`, `tests/views/shared/changes/prepared-message.test.ts` (G101).
6. None asks about a place the step does not change.

## The question

1. Item 1 and case 1 pass on a small hub and fail on the real one (`MAX_ENTRIES = 200`, `state.ts:59`; 409 M, 111 ??, 2 D on the hub).
2. Item 2: no path with spaces, glob characters or a large count; `discard` refuses untracked paths (`git-write.ts:300-317`).
3. Item 3 could pass with `git commit -- <paths>`, which commits unstaged hunks; no partially staged file in the cases.
4-6. Case 4 sound; case 5 as point 2; item 3 says nothing of a rename crossing the boundary.
7. The grouping case passes under 200 changes only; the Check never exercises Commit or Discard.
8-9. Sound; the other-hub label is undefined for a repository that is no hub.
10. Case 10 cannot pass under item 8's rule (Premises 1).
11. Case 11 covers web addresses, not `../` or absolute paths.
12-15. Sound, look only, sound, vague.
16. Items 6, 10, 11: their proof is the look.
17. Item 9 for a repository that is no hub (linfoot): every path to "Hub".
18. No case for the view badge or RepoList's counts.

## Implied inputs

1. More than 200 entries in a group: the limited lists, counts, Stage All and grouping must cover every path.
2. A merge or cherry pick in progress in a limited tab: a temporary-index commit records a merge missing paths; CommitBox blocks on the whole repository's conflicts.
3. Commit and Push, Commit and Sync in a limited tab.
4. A partially staged file under the folder: only its index version committed.
5. Open Changes on a group (`GroupList.svelte:213-220`), Discard All Untracked, Suggest, `actionButton(git)` and `blocked()` act on the whole repository.
6. A limit equal to the repository root.
7. A staged rename with one side under the folder, at commit.
8. A gitlink or submodule under the folder.
9. Paths with spaces, non-ASCII or glob characters; the path actions do not set `GIT_LITERAL_PATHSPECS`.
10. A record whose link is outside the hub (`../x`, `/abs`, `~/x`).
11. Files under `.oculus` that are no collection (`career.yml`, `config.yml`, `workspaces/*.yml`) go to Hub.
12. A collection whose data file lies outside `.oculus/data`.
13. Collections without a `label`/`order` (`config/defaults/sources.yml:30-45`); "the catalogue" undefined.
14. Records not yet in the snapshot.
15. A repository that is no hub (linfoot, a deposit clone).
16. The cost: about 119 manifests and about 1,450 entries against 522 changed paths, about 0.8M prefix tests per push; `deepestHolding` (`paths.ts:110`) unused.
17. A limit root whose `dir` is a symlink.

## ADRs

1. None: `ls docs/adr` prints "No such file or directory".

## Dictated text

1. "Group by Owner": holds, matching the title case of `view_list`.
2. "Projects", "Hub": hold; "Hub" misnames the leftover kind of a repository that is no hub.
3. `owner`: holds; the row-id prefix is unnamed.
4. `repositories.in_folder`: an existing key.
5. Report wording only otherwise.

## Other

1. User-visible choices nothing names: the limited commit's action and fields, and whether it is in `CONFIRMED`; the other-hub label; the row-id prefix; the refusal sentences.
2. Reuse lead: `deepestHolding` (`paths.ts:106-124`).
3. O207 in flight writes `CommitBox.svelte`, `groups/`, `git-write.ts`, `git-routes.ts`, `config/text/server.yml`, `config/text/views/sources/repositories.yml`, `rail-badges.svelte.ts`; O208 records no shared-paths judgment.
4. No conflict with a guarded entry; a new commit action changes G6's count and adds a unit to G33.

## Declined to judge

1. Whether the snapshot's wire form makes `file` hub-relative after normalising: types and `normalise.ts:324,561` read, the wire not traced.
2. Which instance `openView('repositories')` picks with a workbench tab open.
3. How simply O207 and O208 merge.
4. Whether the temporary-index commit behaves with the global `post-commit` amend: no commit run.

## Closed

Each finding, closed by a change to the brief.

- Names 1 / Implied 9: item 2 requires literal paths (`GIT_LITERAL_PATHSPECS=1`, paths through standard input), no time limit and Cancel, as Stage All has; `git-index.ts` added to the Read list and the paths; `docs/HELP.md:215` in Doc text.
- Names 1 (the cut) / Question 1, 7 / Implied 1: item 0, the shown repository's changes read uncut from the server, narrowed to the folder in a limited tab; a case with more than 200 changes.
- Names 2: every new prop optional (item 5); `git-diffs.ts` on the paths for its comment.
- Names 3, 5, 6: item 12 keeps `changeGroupRows`, `GroupFolds`, the store's existing signatures and `limitOf`/`withLimit` as they are.
- Names 4 / Question 18: the rail badge stays global (the step line does not ask for it); item 1 limits the section's badge and RepoList's count; `RepoList.svelte` on the paths.
- Names 7 / Other 4: the limited commit is the `commit` action with an optional `folder` field (Decision 6), so no action is added and G6's count does not move; the report names the tests under G33 and G6.
- Names 8: CommitBox's head comment on the paths.
- Names 10: `folder` and `owner` added to `repositoriesViewShape`; `repositories.ts` and `src/routes/+page.svelte` on the paths (item 6).
- Names 11: `config/text/views/sessions/changes.yml` on the paths.
- Step line 4 / Implied 5: item 2 limits Discard All Untracked, Open Changes, Suggest, the action button and the blocked state.
- Premises 1 / Question 10: item 8 uses the project's `folder` and the collection's `file`, both resolved to absolute paths.
- Premises 2 / Implied 11: corrected; `career.yml` and the `.oculus` files that are no collection go to the leftover kind (a case).
- Premises 4: the premise names the global hooks folder; a test runs the limited commit under a synthetic hooks folder with a post-commit amend.
- Cases 1: the hub is synthetic, built under `.agents/scratch/`.
- Cases 2: a case-run program under `.agents/scratch/` drives the route with the paths the limiting function gives; the view presses are looks.
- Cases 3: case 15 names the session's Changes section's rows and buttons, unchanged.
- Cases 4: G33 and G6 settled in the brief; the report gives the tests for the orchestrator to add to their Test lines.
- Cases 5: the four test files named.
- Question 3 / Implied 4: a case with a partially staged file.
- Question 6 / Implied 7: a staged rename is committed whole when either side is under the folder (item 3).
- Question 9, 17 / Implied 15 / Dictated 2: the leftover kind is "Hub" in a hub's repository and named by the repository's folder name elsewhere; a repository that holds no record hides the toggle.
- Question 11 / Implied 10: a case for `../` and absolute links.
- Implied 2: a limited commit during a merge or cherry pick is refused with a sentence; the conflict count reads the folder's.
- Implied 3: Commit and Push and Commit and Sync make the limited commit, then push or sync.
- Implied 6: a limit at the repository root reads as no limit.
- Implied 8: a gitlink is one path.
- Implied 12: covered by the collection's `file`; a case.
- Implied 13: kinds named and ordered as the Collections catalogue view names and orders them (its existing function).
- Implied 14: until the snapshot is read, the rows are drawn ungrouped.
- Implied 16 / Other 2: item 8 uses `deepestHolding` or one index built per snapshot, and a case quotes the time for 600 paths against 1,600 records.
- Implied 17: the limit's folder is mapped onto git's paths through the repository's real top.
- Other 1: Decisions 3, 4, 6 name the prefix, the label and the commit field; the sentences are worded by the builder.
- Other 3: shared paths judged and written into O208's dispatch entry.

Usage: ab6667ebbcb7fefe4, claude-opus-5-5, 208342 tokens, 74 tool uses, 7m 34s.
