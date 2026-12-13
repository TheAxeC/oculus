# Refuter report: O208

## Verification lines (run from the worktree)

Changed-file list: `git diff 78240f008 --name-only` plus the untracked files, without `.scratch/` and `docs/`: 40 files.

- `npx prettier --check` over the 40 files: `Checking formatting...`, `All matched files use Prettier code style!` (exit status not captured).
- ESLint over the non-yml files: nothing printed, `eslint exit 0`.
- ASCII gate in the spec's perl form over the 40 files: nothing printed, `ascii exit 0`.
- `env -u TMPDIR nice -n 10 npx vitest run --maxWorkers 4 --testTimeout 20000 --hookTimeout 60000 --reporter verbose tests/server/git/folder.test.ts tests/routes/git/git.test.ts tests/routes/git/untracked.test.ts tests/server/git/git-write.test.ts tests/server/git/git-ops.test.ts tests/server/git/refs tests/server/git/untracked tests/server/accounts/connect/git/routes.test.ts tests/server/core/git-failure.test.ts`: `Test Files  12 passed (12)`, `Tests  94 passed (94)`.
- `env -u TMPDIR nice -n 10 npx vitest run --maxWorkers 4 --testTimeout 20000 --hookTimeout 60000 tests/views/sources/repositories tests/state/sources/repositories tests/views/shared/changes tests/data/helpers/hub-names.test.ts tests/routes/docs/wallpaper.test.ts tests/state/client/held-unsaved.test.ts tests/state/system/refactor-preview.test.ts`: `Test Files  10 passed (10)`, `Tests  105 passed (105)`.
- The ten tree checks: `Test Files  10 passed (10)`, `Tests  126 passed (126)`.
- `nice -n 10 npm run check`: `COMPLETED 4736 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`.
- `npm run diagrams` not run (it writes files); `tests/checks/diagrams/diagrams.test.ts` passed.
- `sh utils/unused-exports.sh`: 336 lines; the diff against the base list shows only the move of git-message.ts (`TIMEOUT_MS`, `Ask`).
- The report's case program, rebuilt under `.agents/scratch` and rerun: `Test Files  1 passed (1)`; only the commit hash and the timing line differ (`five runs: 7.8, 4.9, 4.2, 4.4, 4.3`).
- `base.test.ts` against a copy of the base src and config: `Tests  1 passed (1)`; only the commit hash differs.
- `tests/server/git/folder.test.ts` and `tests/routes/git/git.test.ts` against a scratch copy of the base: `Tests  8 failed | 6 passed (14)`; all 8 folder.test.ts cases fail; `refuses a commit limited to a folder that the page did not confirm` passes on the base.
- Scratch removed; `git status --short | wc -l` printed `49`, unchanged.

## Item verdicts

0. Holds; the diff pane is a further reader (B1).
1. Holds; transient and failure counts (B5).
2. Holds.
3. Violated: B2, B3.
4. Holds.
5. Violated: B1.
6. Holds.
7. Holds.
8. Violated: S5. "Position Leads" follows item 8's rule (S2).
9. Holds; T5, T6.
10. Holds.
11. Holds; B6.
12. Holds.

## Case verdicts

- (test, G33) Limiting function past 200: met; the client's `limitedGit` and `repositoryFolder` are checked only by the case program.
- (test, G33) Stage All with a space and `[`: met.
- (test, G33) Limited commit with an outside path staged, and with the amending hook: met; P3.
- (test, G33) Partially staged file: met.
- (test, G33) Rename inside to outside: met; B3.
- (test, G6) Unconfirmed and merge in progress refused: met; the confirm half is an audit (P1).
- (test, G33) Discard All and Discard All Untracked limited: met; the Trash half is an audit (P2).
- Commit with nothing staged under the folder: met.
- Owner grouping of the synthetic hub: met; leads.yml under "Position Leads" (S2).
- Deeper record: met.
- Second hub's folder: met.
- Project that is its own repository: met.
- Entry links: met.
- Deleted project.yml goes to Hub: met.
- Plain repository hides the toggle: met.
- 600 paths against 1,600 records: met (7.8, 4.9, 4.2, 4.4, 4.3 ms).
- (look) Project tab lists only its folder's changes: not verifiable.
- (look) Toggle absent, survives reload, record Stage: not verifiable.
- (look) Session's Changes section unchanged: not verifiable; B1 bears on it.

## Spec

- S1. The nine non-test cases were first run on the base copy after the build (report line 1). The outputs equal a first run; the stop point before the build was lost (S2 is the kind of case that should have been handed back). Low.
- S2. "Position Leads" in place of "Leads": `owner-input.ts:60-63` uses the catalogue's `arrange` and `registrationLabel` (`config/text/views/feeds/leads.yml:40`), as item 8 says; the Cases line and `plan.md:1831` say "Leads". No ruling of Axel names the label.
- S3. `src/lib/views/sources/repositories/repo/repo-asks.ts` (new, 105 lines) is outside the write list and the report's list of files outside it; it moves the stash, tag, switch, branch, worktree and merge questions out of Repositories.svelte unchanged. Low.
- S4. Changes no item names, each judged needed (the worktree functions to git-refs.ts, `replace-preview.ts` to `diff/`, `git-message.ts` to `commit/`, git-reads.ts, parse.ts, search.svelte.ts, `+server.ts`, diff/subject.ts, diff-read.ts, FolderRow.svelte, change-menu.ts). One undeclared key: `diff/subject.ts:45-49,143` adds `folder` to a diff pane's saved state. Low.
- S5. `owners.ts:133` titles and orders project records by `title`; project cards show `short` when set (`ProjectCards.svelte:58-60`, `shortOf`). A project with `short:` reads differently on its row than on its card.

## Proof

- P1. The G6 test `refuses a commit limited to a folder that the page did not confirm` passes on the base (`gitBodyShape` is loose); an audit, as the report says.
- P2. `folder.test.ts:150-170`: the Trash half (`:165-169`) calls `trashUntracked`, unchanged by the step; the limited Discard All Untracked is in GroupList, with no client-side test.
- P3. `folder.test.ts:185-204`: nothing shows the post-commit hook ran (no marker, no reflog count); the report says the hook amends while the message lacks AMENDED, the hook tests `$AMENDED` (`:193`).
- P4. Judgment call 12 has no test: `addTo` (`git-write.ts:595-599`) and `restore` (`:957-980`) now read literal paths for every caller, changing the G33 units `stage`, `unstage`, `discard` (`:292, 304, 324`) and the resolve adds (`git-index.ts:288, 348`); no test runs a single-row action on a name with `[`.

## Standards

- T1. `src/lib/data/helpers/worktrees.ts:4` and `:51-52` name git-write.ts for `createWorktree` and `worktreeRefusal`, now in `git-refs.ts:232, 253`.
- T2. `src/lib/server/core/git/parse.ts:7-10` lists the status readers and says only state.ts sorts by `statusCollector`; `commit/folder-changes.ts` and `commit/folder-commit.ts` are new readers, the first sorting by `statusCollector`.
- T3. `src/lib/views/sources/repositories/diff/diff-read.ts:6` ends at 46 columns inside an edited paragraph.
- T4. Exports with no importer outside their file: `GroupRow`, `GroupLayout` (`owner-rows.ts:37, 46`), `OwnedKind` (`owners.ts:253`), `UncutWant`, `UncutDeps` (`uncut-reads.svelte.ts:20, 23`), `OwnerSources` (`owner-input.ts:26`).
- T5. `owners.ts:190-196` `deepestTop` reimplements `deepestHolding` (`paths.ts:125-139`).
- T6. `owners.ts:91-94`: a hub collection keyed `projects` (kept as a problem, `hub-names.ts:375-380`) overwrites the Projects kind's label and rank and merges its entries into it.

## Behaviour

- B1. A session's Open Changes on a cut group (`diff-read.ts:150-167` `groupList`) now opens every path (409 in the hub's Changes) while the session lists 200, against items 0 and 5.
- B2. `CommitBox.svelte:197-206`: in a limited tab with nothing staged under the folder, `stageGroup('untracked')` reads `git.untracked` after the first write; `UncutReads.lists` is null until the re-read lands, so the cut list is read and the folder's untracked paths past 200 are left out of the commit the confirm counted. By reading.
- B3. `folder-commit.ts:68` reads the status without `--renames`; under a user's `status.renames=false` or `diff.renames=false` a rename from inside to outside commits only the deletion.
- B4. Literal paths for every caller: before, a row's action on `x[1].txt` also hit `x1.txt`; after, only that path. Correct, stated only as a judgment call, untested (P4).
- B5. `limited.ts:59-61`: while the uncut read is pending or after it fails, a cut group keeps the whole repository's count (409 over a folder's rows, and in RepoList); `uncut-reads.svelte.ts:54, 66` drops to the cut lists on every channel push, so the group heads (`GroupList.svelte:142-144`) and the commit box (`commit_folder_cut`) disable briefly after each push.
- B6. `owner-rows.ts:55-62`: `owner:<group>:<kind>[:<record>]` is shared by every repository of the tab, and `prunedCollapsed` (`change-tree.ts:190-207`) never prunes `owner:` ids.

## Declined to judge

- The three (look) cases, the toggle's glyph, the `.hub` muted text and the failure row's look: need the page.
- B2 at runtime: needs a page with more than 200 untracked paths.
- `npm run diagrams` itself: it writes files.
- Whether knip's configuration is why the T4 types are not listed: not run.

Usage: ac69fa72e12656de6, claude-opus-5-5, 286087 tokens, 82 tool uses, 14m 21s.
