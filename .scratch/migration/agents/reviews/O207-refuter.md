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
