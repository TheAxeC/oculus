# Refuter report: O207

Worktree `.agents/worktrees/migration-O207`, base 779436b86. The reviewer changed nothing; `.agents/scratch/` removed.

## Verification lines

- `npx prettier --check` over the changed files: `All matched files use Prettier code style!`, exit 0.
- `npx eslint` over the changed ts/svelte/js files: no output, exit 0.
- The ASCII gate over the changed src/tests/config/docs files: no output, `ascii exit 0`.
- `npm run check`: `COMPLETED 4742 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`.
- `sh utils/unused-exports.sh`: 332 lines (base 336); added lines only the old lines at their moved paths (`graph/graph-menu.ts` GRAPH_*, `refs/repo-menu.ts` REPO_REVEAL, REPO_CLOSE, REPO_CLOSE_OTHERS, worktreePick, REOPEN_ALL, WorktreePick); gone: codeTree, mirrorOf, Change, Held.
- `grep -rn "switchBranch\|createBranch\|DepositPlan\|copyBack\|dropGone\|replanned" src/lib/server/git/deposit src/lib/views/boards src/lib/state/system/deposit.svelte.ts src/lib/data/model`: no output (exit 1).
- `env -u TMPDIR npx vitest run` on git.test.ts, deposit-index.test.ts, code-tree.test.ts, folder-opener.test.ts: `Test Files  4 passed (4)`, `Tests  39 passed (39)`.
- The same on deposit.test.ts, deposit-compare.test.ts, compare/checks.test.ts, routes/git/deposit.test.ts, credentials.test.ts, config-folder.test.ts, keys.test.ts, boundaries.test.ts, size.test.ts, duplication.test.ts, at load average about 20: `Test Files  2 failed | 8 passed (10)`, `Tests  3 failed | 104 passed | 2 skipped (109)` (two timeouts and a trace assertion after a timeout); `credentials.test.ts` alone `Tests  8 passed (8)`; `checks.test.ts` alone with `--testTimeout 60000` `Tests  6 passed (6)`; with 20000 at load 18.24 `Error: Hook timed out in 10000ms.`.
- `diagrams.test.ts` and `palette.test.ts`: `Test Files  2 passed (2)`, `Tests  48 passed (48)`.
- The send-back's blocked base runs, on a scratch base including `config/options/local.yml`: `Tests  1 failed | 29 passed | 2 skipped (32)`; all 8 credentials tests pass on the base (audits); the one failure is 'reads one catalog file per owner and no legacy catalog file' (proof); the other two config-folder tests pass on the base (audits).
- `~/.oculus/deposit-checks.json` absent before and after; `ls -l ~/.oculus/deposits/*/.git/index` 21 lines, md5 `36663239fbf466249e481afe65f56c08` before and after.
- Largest files: `state/client/context.ts` 879, `git-write.ts` 878, `server/root/context.ts` 877, `keys.test.ts` 876; no folder over 10 items.

## Item verdicts

1. Holds. 2. Holds (B2). 3. Holds by reading. 4. Holds (B3, P1). 5. Partial (S1). 6. Holds. 7. Holds (P2). 8. Holds. 9. Holds (B5). 10. Holds. 11. Holds. 12. Holds. 13. Violated (B1). 14. Holds by reading. 15. Holds (S2). 16. Holds. 17. Holds. 18. Holds. 19. Holds (P1, P2).

## Case verdicts

1-5. Met (deposit-index.test.ts :208, :219, :241, :260/:272, :295).
6. Met, weak proof (P2).
7. Partial (P1).
8. Met.
9-18. Not verifiable here: the builder's R1 to R12, its script removed, not rebuilt.
19-23. Not verifiable: the looks.
24. Met by reading (`strip-tab.ts:67`, `config/text/ui.yml:144`, `saved/views.ts:1-12`).

## Spec

- S1. `DepositChanges.svelte` draws three groups (Staged, Code Folder, Deposit Only); item 5 names two; `plan.md:1828` names "Changes, Staged Changes".
- S2. `Debug.svelte:3`: Debug moves to order 9 and loses `s9`, which References now holds; ruling 823 3(b) said the chords shift by one and did not name that Debug ends with none.

## Proof

- P1. `tests/routes/git/git.test.ts`, 'a deposit mirror as the root (G30)': the `revert` row is an audit (no such action); `MIRROR_REFUSED` (`mirror-root.ts:37-45`) also holds `push` and `publish`, which no row covers.
- P2. `deposit-index.test.ts:319-340`: after Unstage the flagged `.env` is out of the index and the checkout, so a scan widened to the whole index or the checkout still passes; no case has a flagged file the scan must not read.
- P3. `code-tree.test.ts` `bothTrees`: close to restating the code; still a proof.

## Standards

- T1. False head comments: `views/shared/changes/graph/CommitRow.svelte:21` names `menus/graph-menu.ts`; `views/shared/changes/refs/Worktrees.svelte:20` names `menus/repo-menu.ts`; `state/client/writes.svelte.ts:66` names "the deposit panel".
- T2. `docs/templates.md:360` and `:937` say "Deposit view"; hand-written, not in the report.
- T3. The builder's reported `git ls-files` and early `git -C` in a scratch script; the reported runs came from the later script; nothing in the tree rests on them.
- T4. "Check Deposits" in title case, a visible wording change the builder reported.
- Not violated: the move to `views/shared/changes/` (required by `boundaries.test.ts`), the moved files identical to their originals apart from head comments and the item 9 pill, the extractions keeping their words, every path outside the list named with its reason.

## Behaviour

- B1. `DepositRepo.svelte:149-150` confirms the client's `takeable()` list and sends `all: true`; `take.ts:70` takes whatever the group lists at that moment, so a file written while the confirm is open is moved to the Trash or overwritten without being named (G158).
- B2. `DepositRepo.svelte:183-186, 330` offers Merge back on a mirror worktree and `graph-menu.ts:137` Cherry Pick on a mirror commit; both always end in the `server.git.mirror_commit` refusal after the confirm.
- B3. `mirror-root.ts:37-45` lets `pushTags` through: Push Tags sends tags and the commits they point to through the git route, past the deposit route's About and `code_availability` write-back.
- B4. `DepositChange.svelte:63, 116-122` offers Open File on D rows of the Code folder group, whose path the code folder lacks.
- B5. `CommitRow.svelte:214`: the reproduced pill shows only once the commit's page of fifty is loaded.

## Declined to judge

- `checks.test.ts` within its limits on an idle machine.
- The batch `-C` assertion in credentials.test.ts after a timeout.
- The run cases R1 to R12.
- The five looks.
- Facts only `git log` or `git ls-files` would give.

Usage: ae70ab766d95ea1ce, claude-opus-5-5, 160963 tokens, 126 tool uses, 32m 19s.

# Repair round 1, refuted

## Verification lines

- `~/.oculus/deposit-checks.json` absent before and after; `ls -l ~/.oculus/deposits/*/.git/index | md5` `36663239fbf466249e481afe65f56c08` (21 lines) before and after.
- Changed paths: 135 plus 30 deletions; new to the round: `config/text/views/sources/repositories.yml`, `docs/data-map.md`, `docs/templates.md`, `tests/views/shared/changes/graph/graph-rows.test.ts`; 24 files differ from the snapshot.
- prettier over the changed paths but the svgs: `All matched files use Prettier code style!`, exit 0. eslint: exit 0. ASCII gate in the rules file's perl form: `ascii exit 0`.
- `npm run check`: `COMPLETED 4743 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`.
- `sh utils/unused-exports.sh`: 332 lines (base 336); removed `codeTree`, `mirrorOf`, `Change`, `Change, Held`; the graph-menu and repo-menu lines moved; no line added.
- The forbidden-names grep: no output.
- Git and deposit tests (`--maxWorkers 4 --testTimeout 20000 --hookTimeout 60000`): `Test Files  10 passed (10)`, `Tests  131 passed (131)`. Checks, workbench, client and views: `Test Files  51 passed (51)`, `Tests  565 passed | 2 skipped (567)`. `palette.test.ts` alone timed out once at 20.00s (load 5.12), passed on rerun in 19433ms.
- The round section's quoted runs reproduced: 39/39, 474/474, 101/101, 26/26.
- The pre-round tree (base plus snapshot, current tests copied in): `Tests  11 failed | 26 passed (37)`: `refuses pushTags` `expected 200 to be 400`, Take All `expected [ <horizontal ellipsis>(3) ] to not include '/private/tmp/oculus-deposit-index-Xdd<horizontal ellipsis>'`, `text key not in config: server.deposit.take_unlisted`, the 8 graph-rows rows `markFurther is not a function`; the P2 cases and the `push` and `publish` rows pass there.
- The base: `Tests  9 failed | 6 passed | 14 skipped (29)`: the 9 G30 rows `expected 200 to be 400`; `deposit-index.test.ts` `plural text key not in config: server.deposit.staged`; `graph-rows.test.ts` cannot find its module.
- `wc -l src/lib/views/shared/changes/graph/Graph.svelte`: 540 (snapshot 516, base 519).
- History-word grep over the round's 474 added lines: 8 hits, one a history word (T2).
- Stale-name grep (`menus/graph-menu`, `menus/repo-menu`, `deposit panel`, `Deposit view`, the old paths): no output.
- `git ls-files` ran twice, read only; no verdict uses it.

## The 9 round items

1. B1 closed: `take.ts:71-77`, `deposit-routes.ts:218`, `DepositRepo.svelte:162-167`; the G158 Take All test fails before the round and passes now.
2. B2 closed by reading; the look is owed. The round also disables the Graph head's Push and Publish Branch (`GraphActions.svelte:85-104`), which the route already refused on a mirror: the same defect.
3. B3 closed: `mirror-root.ts:37-46`, `Deposits.svelte:175`.
4. B4 closed by reading: `DepositChange.svelte:49`.
5. B5 partly closed: Behaviour B1.
6. P1 closed: `git.test.ts:172-174`, each row asserting `server.git.mirror_commit`.
7. P2 closed: the two cases; `server.key` and `held.env` are flagged, so a widened scan would refuse the first.
8. T1 closed.
9. T2 closed; the extra edit at `docs/data-map.md:179` is S1.

## Item verdicts

1-8 hold. 9 violated (Behaviour B1). 10-18 hold. 19 violated (Proof P1).

## Case verdicts

1-8 met; 9 and 11-15 not verifiable (the run script removed); 10 met by reading; 16 and 17 met by reading; 18 not verifiable; 19-23 looks (B2, B4 and B5 add looks); 24 met by reading.

## Spec

- S1. `docs/data-map.md:179` changed ("Deposit view" to "Deposits view"): a reserved page, changed only by a line Axel ruled; the round brief named no data-map line, and the report keeps the line under "Doc text".
- S2. `tests/views/shared/changes/graph/graph-rows.test.ts`, 8 rows for `markFurther`: no entry of `agents/guarded.md` names it, the round brief asked for no test under item 5.

## Proof

- P1. The report's "Guarded entries" (`O207-report.md:165-175`) are stale after the round: G30 lacks `pushTags`; G6 says "discard: no test" while `deposit-index.test.ts` holds the G6 discard test; G158 does not state that Take All takes exactly the files its confirm named and refuses one no longer listed.
- P2. The round section quotes no history-word grep, no grep per changed shape, no head-comment list beyond T1, no count of its last check runs, and a plain non-ASCII grep in place of the perl gate.

## Standards

- T1. `Graph.svelte` is 540 lines; the rules file holds a component at or under 520 and asks for a split by concern in the step.
- T2. `deposit-index.test.ts:312`: "A body that still says `all` ..." carries a history word.

## Behaviour

- B1. `DepositRepo.svelte:105-109` takes the further-back line's `held` from the deposit checks' verdict: with `audit.deposit_freshness: false`, a reproduced status without `dated`, or an unfetched mirror, a commit the mirror holds gets no pill and no line. `held` also means reachable from `origin/main` while the Graph reads `HEAD`, so on a branch whose history lacks it Load Until Shown reads every page and the line then vanishes with nothing said.

## Declined to judge

- The looks (disabled controls and their words, no Open File on D rows, no Push Tags, the further-back line and its focus); cases 9, 11-15 and 18; items 1, 3, 6, 10-12, 14, 16 and case 24 not re-read line by line; `npm run diagrams` and `npm run docs:palette` (they write); the whole step's prose for Verify item 5; facts only `git log` or `git ls-files` would give.

Usage: a4bf077826d1867af, claude-opus-5-5, 237120 tokens, 77 tool uses, 14m 27s.

## Closed (the run over round 1)

- B1: fixed at landing. The mirror's read now carries `reproduced` (`MirrorState` in `src/lib/data/model/machine/model-deposits.ts`), true when the mirror's `HEAD` reaches the commit the manifest's `reproduced.commit` names (`reachesReproduced` in `src/lib/server/git/deposit/deposit.ts`, through `isAncestor`), and `DepositRepo.svelte` draws the further-back line from it in place of the checks' verdict. In the look on a scratch hub the line "reproduced e577977 is further back in the history" shows while the checks read "not checked".
- T1: fixed at landing. The pick prompts of the Graph (`askPick`, `namePrompt`, `refChoices`, the Prompt and the Compare with quick pick) moved into `src/lib/views/shared/changes/graph/GraphPicks.svelte`, which replaces `graph-picks.ts`; `Graph.svelte` is 506 lines (`wc -l`).
- T2: fixed at landing: `deposit-index.test.ts:312` reads "A body that also sends `all` takes only the paths it names."
- S2: fixed at landing: `tests/views/shared/changes/graph/graph-rows.test.ts` removed, since no guarded entry names it and a wrong further-back line costs nothing.
- S1: closed at landing by restoring `docs/data-map.md` to main's copy; its line 179 is raised to Axel with the HELP.md lines as Doc text, an open item.
- P1: fixed at landing in `agents/guarded.md`: G30 names `pushTags` and its tests; G157 and G158 written, G158 with Take All's exact files and its refusal of a file no longer listed; the G6 Take and Discard tests named; G79, G155 and G156 reworded for the Deposits view. G1's deposit test keeps its title.
- P2: closed with no change: it concerns the report's account of its runs; the checks ran again on main at landing (`checks.sh`, every command passed).
- The look found one defect, fixed at landing: Load Until Shown loaded pages until the commit showed but left the focus on the page body. The found row is now handed to the tree's reveal (`TreeView`'s `reveal` prop, set from `DepositRepo.svelte` through Graph's `onreveal`), which scrolls to it and focuses it once drawn; in the look `document.activeElement` is the row `commit:e577977bb48ad43f83d2a77dc8c7f2c637c73860` after the press.
