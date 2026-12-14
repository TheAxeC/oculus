# O214 refuter report

Refutation of step O214 (worktree /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O214, base b97856ead)

Verdict: the step is not ready to land. Three tree checks that `npm run test:quick` runs at landing are red, all on lines the step added: boundaries, duplication and comment width. The commit box also falls short of B1 in two states. Everything else in What to build holds on reading, and every unit and route test the brief names passes.

## Verification lines (rerun from the worktree root)

1. The guarded entries' tests and every changed or new test (14 files: git.test.ts, deposit.test.ts, code-tree, deposit-index, deposit-rows, shown-statuses, deposit-remote, untracked, limited, untracked-writes, keys.test.ts, deposit-commit, deposit-route, compare/checks) at --maxWorkers=4:
   `Test Files  2 failed | 12 passed (14)`
   `Tests  4 failed | 179 passed (183)`
   All 4 failures are `Error: Test timed out in 5000ms.`, in deposit-rows.test.ts (G156 Fetch All) and compare/checks.test.ts. Both files are tagged `// @module-tag slow`, and `test:slow` runs them at `--testTimeout 20000` (package.json:20).
   - Alone, checks.test.ts at 4 workers still prints `Tests  1 failed | 15 passed (16)`.
   - The report's own rerun, `--maxWorkers=1 --testTimeout=60000` over the two files: `Test Files  2 passed (2)` / `Tests  16 passed (16)`. The slowest case took `11687ms`, which is under the slow tier's 20000.
   - The step does not change these two files.
   - deposit-commit.test.ts alone: `Tests  11 passed (11)`.
2. `npm run check`: `COMPLETED 4777 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`.
3. Prettier over the 40 changed files: `All matched files use Prettier code style!`. ESLint over the .ts and .svelte files: exit 0, no output.
4. ASCII check over the 40 files with `perl -ne 'print ... if /[^\x00-\x7F]/'`: printed nothing. macOS grep has no `-P`, so the brief's grep form cannot run.
5. `sh utils/tree/folder-check.sh`: exit 0.
6. `npm run diagrams` exit 0 and `npm run docs:palette` exit 0. `diff -rq` against a copy taken first printed "docs unchanged by the rerun". `git status --short docs` lists only the six diagram files. Sample checked: docs/diagrams/layers.dot changes only edge counts ("routes to server" 164 to 165, "views to state" 1673 to 1683, "views to ui" 1135 to 1130).
7. `sh utils/unused-exports.sh` against the base list differs in one line:
   `< src/lib/views/shared/changes/refs/repo-menu.ts: REPO_REVEAL, REPO_CLOSE, REPO_CLOSE_OTHERS, worktreePick, REOPEN_ALL`
   `> src/lib/views/shared/changes/refs/repo-menu.ts: REPO_REVEAL, REPO_CLOSE, REPO_CLOSE_OTHERS, worktreePick`
   No export the step added is unused.
8. First runs on the unchanged tree. I rebuilt a copy of the base in my scratchpad (base src, tests, utils and config; the worktree's package.json, vite.config.ts and tsconfig.json; node_modules linked; "copy src equals base src"; no local.yml) and ran the three new or changed test files: `Tests  23 failed | 12 passed (35)`. The failure lines match the report's quotes (`TypeError: depositRoute is not a function` x11, `expected 2 to be 1`, `expected 3 to be 2`, `'The body is not a deposit action' to be 'Still in conflict: c.txt'`, and the rest). The copy is deleted.
9. Tree checks beyond the brief's list, the ones `test:quick` runs at landing (tests/tiers/quick.mjs:11):
   - tests/checks/tree/boundaries.test.ts 'holds no process-wide state under src' FAILS:
     `"lib/state/system/deposit.svelte.ts holds module-level state in OWN_WORDS"`
     `"lib/state/system/deposit.svelte.ts holds module-level state in SAME"`
   - tests/checks/tree/duplication.test.ts FAILS: 11 blocks under src/lib and 2 under tests (Standards 2 lists them).
   - tests/checks/source/comment-width.test.ts FAILS: `"src/lib/views/shared/changes/groups/GroupList.svelte:170"`, `"src/lib/views/shared/changes/refs/RepoRow.svelte:69"`, each 102 columns.
   - catalog-file-keys and history time out at 5000 ms and pass with `--testTimeout 0` (the setting `test:checks` uses).
   - tests/checks/imports: `Tests  29 passed (29)`. size.test.ts passes.
10. The 29 test files that import a changed module (grep over tests for the changed module names), at `--testTimeout 20000`: `Test Files  29 passed (29)` / `Tests  532 passed (532)`.

## What to build: one verdict per item

- A1 holds: the bar is drawn when the tab shows every deposit (Deposits.svelte:405); `{ mine: false, ...filter }` is at deposit-show.svelte.ts:97; the items are those of `kept` (:86-94).
- A2 holds: BoardBar takes `count` (BoardBar.svelte:46, 111); filter-menu.ts `shownWords` defaults to `board.count`.
- A3 holds: Show is the status ticks and Needs attention (deposit-show.svelte.ts:117-130); the grep for show_slices, nothingStaged and commit_nothing_staged finds nothing left.
- A4 holds: deposit-show.svelte.ts:104-115; closed rows are dropped at Deposits.svelte:127.
- B1 violated: see Behaviour 2. In two states, Sync Changes or Publish Branch is drawn and pressable while Changes is unknown.
- B2 holds: index/message.ts:33-38. There is a small difference under `hidden` (Behaviour 3).
- B3 holds: index/commit.ts:451-460; deposit.svelte.ts:464-476; the store's `commit` (repositories.svelte.ts:629-645).
- B4 holds on reading: `actionButton` (repositories.ts:662-668); `publish` goes to the deposit Push.
- B5 holds.
- B6 holds: RECHECKED (deposit-routes.ts:294-306); Sync's pull runs on the git route, which rechecks a mirror (mirror-root.ts).
- B7 holds: every routed write goes through `send`, which sets `state.acting`.
- C1 holds: repositories.svelte.ts `send` says `git.done` unless `own(action)`; OWN_WORDS is deposit.svelte.ts:407.
- C2 holds: only RepoMessage is drawn (DepositRepo.svelte:435); DepositZenodo's own line is gone.
- D1 holds. D2 holds. D3 holds. D4 holds. D5 holds. D6 holds.
- D7 violated: two differences were decided by the builder instead of being built as in Repositories or handed back (Spec 2).
- E1 holds.
- E2 violated in one case: the menu of a deposit whose code folder is missing (Behaviour 4).
- E3 holds.
- Guarded entries: violated in part. The Suggest tests are under no entry, and the deposit-route tests are filed under G30 although they test more than G30 says (Spec 3).
- `deposits.mirror_commit` rewritten: holds.
- HELP.md sentences named: holds (Proof 4 has a small note).

## Cases

1. Three files, nothing staged, commit: met (deposit-commit.test.ts, deposit-route.test.ts).
2. A stage that fails: partial. The behaviour holds on reading CommitBox.svelte:231, but the test proves less than its title (Proof 2).
3. Suggest with nothing staged: met.
4. Commit (Amend), with one commit and with none: met. The added refusal of an amend the upstream already holds is met too.
5. Push Tags: met.
6. Commit and Push where the push fails: met.
7. to 20. Cases checked by the look: not verifiable here. The code read supports each, except "Changes not yet answered or failed", which is partial (Behaviour 2).

## Spec

1. The report's first line is wrong, and the step leaves red lines.
   - Report line 1: "Everything in the brief is done".
   - Verification line 9 shows three red tree checks on lines the step added.
   - spec.md holds two of the broken rules: "The layer boundaries ... `tests/checks/tree/boundaries.test.ts` enforces them and must pass", and "A comment edited by the step is rewrapped ... at 100 columns".
   - Failure: the landing's `npm run test:quick` goes red on boundaries, duplication and comment width.
   - Verdict: violated.
2. Differences the builder decided (D7, and the rule of the step).
   - `DepositList.svelte:109` `return grouped([repoRowMenu(true, rows.length, t), own]);` always offers the terminal, Reveal and Add Command..., while RepoList.svelte:172-176 leaves them off a missing folder. The report presents this as "judgment call 3".
   - DepositChanges.svelte:81-85 draws a muted loading row ("Reading where the code folder differs...") that Repositories' Changes does not have; Repositories draws only a failure row (Changes.svelte:110-114).
   - The brief: "No difference is kept, added or decided by the builder ... handed back before the build".
   - Verdict: violated. Both are small. The first also has a behaviour cost (Behaviour 4).
3. Tests outside any guarded entry's text.
   - deposit-commit.test.ts describe 'Suggest of a deposit' (both its tests) is not named by any entry text the report proposes for guarded.md: G30 names only the commit and Continue describes, G161 the Push Tags describe, G157 two named tests.
   - deposit-route.test.ts holds 'adds a file of Changes to the code folder .gitignore...', 'opens and reveals a file of Changes...' and 'cancels the write in flight...'. All are filed under G30 "every it", but G30's proposed text covers only making and sending commits.
   - spec.md: "A test exists only as the test of one entry of `agents/guarded.md` ... A step that needs a new entry stops and asks Axel".
   - Failure: guarded.md gets tests whose entries do not describe them.
   - Verdict: violated. The orchestrator can fix this at landing by widening the entry texts (G155 for Add to .gitignore, an entry for Suggest) or by asking Axel.

## Proof

1. Report sections the brief and spec require are missing:
   - verify item 7, the grep after each changed name or shape, quoted;
   - verify item 8, each new catalog sentence read against the prose rules;
   - the head comments and doc comments listed as "still true" or "rewritten";
   - the table of edits to existing assertions (deposit.test.ts it.each widened; keys.test.ts entry removed);
   - the empty, duplicated and colliding cases of the new keys and ids (`closed`, `picked`, `reveal`, `deposits.count`, the route actions `pushTags`, `continueRebase` and `suggest`, the body field `amend`, the diff subject `paths`);
   - a statement that the new test file deposit-commit.test.ts is slow-tagged (line 19), so the unit suite leaves it out.
   - My own history-word grep over the added comment lines found only present-tense uses of "before" and "still". The diff names no reverted attempt.
   - Verdict: report shape violated, low.
2. deposit-route.test.ts:153-162 tests less than its title:
   ```
   const staged = await repositories.stageAll(MIRROR, 'changed');
   if (staged) await repositories.commit(MIRROR, 'commit', 'Never');
   expect(staged).toBe(false);
   expect(sent.map((one) => one.action)).toEqual(['stage']);
   ```
   - The test's own `if` makes the "sends no commit" assertion true whatever the code does. Only `stageAll` answering false and the outcome line are tested.
   - The real guard is CommitBox.svelte:231 `if (changed > 0 && !(await stageGroup('changed', paths?.changed))) return;`, which I read and which is correct.
   - Failure: a change to `stageAndCommit` that commits after a refused stage passes this test.
   - Verdict: case 2 partial.
3. Two tests (the failed stage, and Continue) had their first run on a scratch copy after the code changed. The report says so. My rebuilt base copy gives the same results (line 8). Verdict: disclosed. Low.
4. HELP.md:152. The proposed true text drops "after the secret scan" and the Snapshot sentence without saying why. Neither exists in the deposit route at base (a grep for snapshot and secret in deposit-routes.ts and index/commit.ts prints nothing), so both were already false before the step. Line 214, "Only a deposit's snapshot is force-pushed", is also already false; the step did not cause it. Verdict: low; the orchestrator should know about it when it brings HELP.md to Axel.

## Standards

1. Module-level state.
   - deposit.svelte.ts:407 `const OWN_WORDS = new Set([` and :421 `const SAME = new Set(['fetch', 'stage', 'unstage', 'pushTags', 'suggest', ...OWN_WORDS]);`.
   - These are module-level mutable Sets, which spec.md's "No globals" rule bans, and boundaries.test.ts fails on them.
   - Fix: frozen arrays with `includes`, or build the sets inside `depositRoute`.
   - Verdict: violated, red check.
2. Duplicated code.
   - duplication.test.ts:
     - deposit-routes.ts:398 against git-routes.ts:563 (6 lines, the answer of `suggested`);
     - DepositChanges.svelte:20, :71 and :83 against Changes.svelte:22, :99 and :112 (22, 9 and 15 lines);
     - DepositRepo.svelte:194, :306, :353 and :382 against Repo.svelte:216, :297, :347 and :364 (12, 22, 12 and 12 lines: abort and sequence words, the fetch-failed and sequence markup, Graph);
     - Deposits.svelte:389, :456 and :468 against Repositories.svelte:335, :434 and :446 (17, 13 and 12 lines: the `...` Menu, the reopen QuickPick, WriteDialogs);
     - tests: deposit-commit.test.ts:153 and :76 against deposit-index.test.ts:174 and :107 (23 and 12 lines).
   - The step copied Repositories' markup and handlers into the deposit files where the rule asks for shared parts. For example, a shared part for the sequence line with Abort and Continue, and one for the fetch-failed line; and a shared fixture in tests/fixtures/hubs/deposit-world.ts.
   - Failure: red at landing, and every later change to Repositories' pane must be made twice.
   - Verdict: violated, red check.
3. Comment width.
   - GroupList.svelte:170 `    /** Whether Discard is Take into Code Folder here, on a deposit's mirror (the store's `takes`). */` is 102 columns.
   - RepoRow.svelte:69 `        /** What git read of the root, or null for a root with nothing to read, a deposit not made. */` is 102 columns.
   - Verdict: violated, red check.
4. `sed -i` on Deposits.svelte without approval.
   - Report "Anything wrong" item 2. spec.md: "an inline ... `sed -i` ... that changes a file is a script, needs that approval".
   - The resulting import line is what an Edit would give, and prettier has since rewritten it.
   - Verdict: violated, disclosed, no effect on the code.
5. RepoRow.svelte and RunningName.svelte head comments lose two facts the base RepoList comment held: the moving line "is drawn still under the system's reduce-motion setting", and why a failed root keeps its row ("so a reader sees why a root has nothing to show before choosing it"). Verdict: low; documentation only.

## Behaviour

1. The route is keyed by root in the app-wide store, so it reaches the Repositories view. This answers your question about the routing $effect.
   - Deposits.svelte:144-158:
     ```
     $effect(() => {
         const ended = every.map((row) =>
             repositories.route(row.mirror, depositRoute(row, { ... })));
     ```
   - `repositories` is the one store from `useState()`. `send` (repositories.svelte.ts:476), `filesOf` (:455), `openChange` and `takes` (:698) read the route by root alone, whichever view pressed.
   - So yes: a mirror that is also a root in a Repositories tab (only when the user has added the mirror or the deposits folder as a workspace folder) has its writes routed as a deposit there while any Deposits tab is mounted. This is not right.
   - That Repositories tab draws the mirror's own working tree, but with the route:
     - its rows show Take into Code Folder where Discard stands;
     - Stage All of its Changed group sends the code folder's Changes paths (`groupPaths`), not the files it shows;
     - Discard on a mirror-tree file writes the code folder's file from the index;
     - Open File opens the code folder's file.
   - With no Deposits tab mounted, the same presses get the git route's G30 refusals. The same control behaves two ways depending on a tab elsewhere.
   - Not verified on screen; it needs a mirror added as a workspace folder.
   - Fix: route by view, for example a route the Deposits parts pass down, or a route keyed by root plus instance.
   - Verdict: violated, low frequency.
2. Commit is not always disabled while Changes is unknown (B1).
   - CommitBox.svelte:301-326 draws Sync Changes (`disabled={busy}`) or Publish Branch when `actionButton(shown)` says so. `depositGit` lists no file while Changes has not answered or failed (deposit.svelte.ts `listed = changes ?? []`).
   - So a deposit ahead of or behind its upstream, or one with a remote not yet pushed to, shows a pressable Sync Changes or Publish Branch, not the disabled Commit with `held` as its hover words. `held` only feeds `blocked()`, which these buttons do not read.
   - Failure: Changes fails to read on a deposit 2 commits ahead; the box offers Sync Changes and a press pushes, although the reader cannot see whether files are waiting to be committed.
   - Verdict: B1 violated in those states; case "Changes not yet answered or failed" partial.
3. Suggest ignores `untracked: false`. The store sends `{ untracked: false }` under `git.untracked_changes: hidden` (repositories.svelte.ts:675), but index/message.ts:38 always diffs the whole code tree. With nothing staged under `hidden`, the commit box stages only the changed files, while Suggest describes the new files too. Verdict: low; a difference from Repositories, which leaves them out.
4. The row menu of a deposit with a missing code folder offers what cannot work.
   - The made-row menu always offers the terminal and Reveal (DepositList.svelte:109). On a deposit whose code folder is missing, both act on a folder that is not there.
   - Add Command... is offered even when the project folder is unknown, and does nothing (Deposits.svelte:296-299 `if (folder !== '') ...`). The head comment, DepositList.svelte:16, says "Add Command... over the project folder while it is known", which the code does not do.
   - Verdict: E2 violated in this case; low.

The other items you named:

- `continueRebase` is inside the step's part: D5 asks for Continue, agreed difference 13 routes refused controls through the deposit route, and D7 covers it. It is safe on a mirror:
  - the server requires `confirm: true` (CONFIRMED, deposit-routes.ts:317);
  - it reruns the checks (RECHECKED, :301);
  - it runs inside `checks.exclusive(id, ...)` with the running key that Cancel uses (:441-447);
  - `permitted` limits it to roots under the mirrors folder (commit.ts:481, git-index.ts:717);
  - the page asks `repositories.continue_confirm` first (DepositRepo.svelte:214-218);
  - the git route still refuses it (mirror-root.ts:45).
  The report flags it as judgment call 6, and G6 and G30 change meaning with it.
- FACETS: no file imported it through board/index.ts. A grep of src and tests finds FACETS only inside state/boards (facets.ts, state.ts, filter-menu.ts, presets.ts), and `npm run check` prints 0 errors.
- The other three files outside the path list: diff-read.ts (needed for D4), keys.test.ts (the entry of the deleted DepositChange.svelte) and deposit-route.test.ts (the test of `depositRoute`). Each is named with its reason, and all pass.
- Sync: git pull on the mirror, then the deposit Push only if the pull went through (deposit.svelte.ts:472-475). The reload `using.after()` runs once, in `write`'s `finally` (:495-499), after both. Each server route answers only after the `mirrors` channel is refreshed (deposit-routes.ts:451). The reload starts before `send` clears the busy flag, and nothing waits on that flag, so the order is sound. RECHECKED runs without being awaited, so the tags arrive later on the `deposits` channel, as for every other write.

## Declined to judge

- Toolbar order (report judgment call 1). Deposits draws Reopen before the list or tree switch; Repositories draws the switch first (Repositories.svelte:322-330). The approved screen list writes them in the Deposits order, and the rule of the step says Repositories. Which one governs order is Axel's ruling.
- The Push confirm. The deposit's own Push detail, "The project gets the repository's address, today's date and the deposit status...", is replaced by Repositories' `pushWords`, so the confirm no longer warns that the push writes into the project's file. This matches Repositories exactly; whether agreed difference 10 should carry a warning in the confirm is Axel's to say.
- The list section label "Deposits" and the tree label `views.deposits` against "Repositories". No agreed difference names them, but the screen list does not name the label either, and the base drew one section per hub.
- The timeouts in deposit-rows.test.ts and compare/checks.test.ts. Both are slow-tagged files the step does not change, and `test:slow` runs them at 20000 ms. Under spec.md they are not the step's finding.

Usage: a2458a20b4a16fcf1, claude-opus-5-5, 338685 tokens, 86 tool uses, 993.3 s

## Repair round 1, refuted

Worktree /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O214, base b97856ead, round snapshot ../migration-O214-round-1.

**Verdict: the step can land with fixes at landing. No red check is the step's.**
- Every check in the brief and the round brief passes. The one red line is the slow-tagged `deposit-rows.test.ts` at 5000 ms. The same timeout happens on a copy of the base, so it is not caused by the step.
- Round items 1 to 4 and 6 to 13 hold.
- Item 5 is partial: the opener of Commit's list (the small arrow beside Commit) is not held. The comments that describe item 5 say more than the code does.
- Item 14 is partial: the round section was added, but the earlier sections of the report still describe the build as it was before this round. That includes the guarded-entry test titles and the "Visible changes" list that the look is checked against.

## Verification lines

All commands ran from the worktree root with TMPDIR unset, or on scratch copies in my scratchpad. The copies were the base, the worktree before this round (base plus the snapshot), and the worktree. None held config/local.yml (each copy printed `no local.yml in the copy` / `no-local`). The copies are deleted. `git status --short` printed 62 lines before and after my runs.

1. The guarded and changed test files, in one run, `--maxWorkers=4` (git.test, deposit.test, code-tree, deposit-index, deposit-rows, shown-statuses, deposit-remote, untracked, limited, untracked-writes, deposit-route, deposit-commit, keys.test):
   `Test Files  1 failed | 12 passed (13)` / `Tests  2 failed | 172 passed (174)`
   Both failures are `Error: Test timed out in 5000ms.` in deposit-rows.test.ts ('reads the first tag that applies...' and 'fetches every made mirror with a remote...').
   - deposit-rows alone: `Tests  2 failed | 8 passed (10)`. At `--testTimeout 20000`: `Tests  10 passed (10)`.
   - Base copy, same file, default timeout: `<MULTIPLICATION SIGN> fetches every made mirror with a remote, the checks keeping their coverage 5003ms`, `Tests  1 failed | 9 passed (10)`.
   - At 20000 ms on both trees:
     - base: tag test `4141ms`, Fetch All `6462ms`;
     - worktree: tag test `4780ms`, Fetch All `5454ms`.
   - So the Fetch All timeout the report names is the base's. The tag test is close to the limit and timed out once under load. The step does not change this test file.
2. The tree, source and imports checks, all 12 files, `--testTimeout 0`: `Test Files  12 passed (12)` / `Tests  108 passed (108)`. That is boundaries, duplication, size, comment-width, catalog-file-keys, history, keys, html-sites, strip-types, augments, cycles and order.
3. Related folders at 20000 ms (tests/views/sources/repositories, views/shared/changes, state/sources/repositories, state/boards/board, routes/git, server/git, state/client, deposit-route, scm.client, html.dom, clone-rows): `Test Files  53 passed (53)` / `Tests  688 passed (688)`.
4. `npm run check` (on a copy of the worktree): `COMPLETED 4782 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`.
5. `npx prettier --check` over the 54 changed files outside docs: `All matched files use Prettier code style!`. `npx eslint` over the 54 .ts and .svelte files: `eslint exit 0`.
6. ASCII gate, perl form:
   - over the changed files: no output, `ascii exit 0`;
   - over `find src tests bin config -type f ! -name local.yml`: no output.
7. `sh utils/tree/folder-check.sh`: `folder-check exit 0`.
8. `sh utils/unused-exports.sh` diffed against the base list. Only removals:
   - `< ...repo-menu.ts: REPO_REVEAL, REPO_CLOSE, REPO_CLOSE_OTHERS, worktreePick, REOPEN_ALL`
   - `< Unused exported types (106)` became `> (105)`
   - `< src/lib/state/sources/repositories/repositories.svelte.ts: ChangeGroup`
9. `npm run diagrams` and `npm run docs:palette` on a copy of the worktree: `diagrams exit 0`, `palette exit 0`, `docs unchanged by the rerun`.
10. First runs of the round's tests, reproduced:
    - deposit-route.test.ts on the worktree as it was before this round: `Tests  10 failed (10)`, each `TypeError: app.routed is not a function`.
    - The fixture tests (deposit-commit and deposit-index with the new deposit-world.ts) on the same tree: `Test Files  2 passed (2)` / `Tests  21 passed (21)`.
    - The three tree checks on the same tree: `Tests  4 failed | 27 passed (31)`. The lines it printed are the ones the round report quotes: `"lib/state/system/deposit.svelte.ts holds module-level state in OWN_WORDS"`, `... in SAME`, `GroupList.svelte:170`, `RepoRow.svelte:69`, 11 duplicated blocks under src and 2 under tests.
11. Line counts quoted in the round section, rerun with `wc -l`: Repositories.svelte 451, Deposits.svelte 482, DepositRepo.svelte 279, Repo.svelte 238, CommitBox.svelte 410, RepoBody.svelte 178, repositories.svelte.ts 843, root-routes.svelte.ts 91, limited.ts 260. All match.
12. Removed names and tests:
    - `grep -rn "nothingStaged\|commit_nothing_staged\|show_slices" src tests config docs --exclude=local.yml`: 0 hits.
    - No `describe('Suggest` left in deposit-commit.test.ts.
    - No "opens and reveals" left in deposit-route.test.ts.
13. History words in the added comment lines and test titles: every hit is present tense ("before it is read", "drawn still under", "before choosing it").

## Verdicts for the whole diff since the base

### What to build

| Item | Verdict | Where it is (file:line) |
| --- | --- | --- |
| A1 | holds | Deposits.svelte:405 draws `filter` while the tab shows every deposit; no change this round |
| A2 | holds | BoardBar `count` prop; Deposits.svelte `plural('deposits.count', ...)` |
| A3 | holds | slice and facet keys gone (grep above) |
| A4 | holds | `open` / `rows` at Deposits.svelte:128-133 |
| B1 | holds | see Spec 1 for the list opener |
| B2 | holds | index/message.ts:33-53 |
| B3 | holds | |
| B4 | holds | |
| B5 | holds | |
| B6 | holds | |
| B7 | holds | |
| C1 | holds | |
| C2 | holds | pane/RepoMessage.svelte is drawn alone |
| D1 | holds | |
| D2 | holds | |
| D3 | holds | |
| D4 | holds | |
| D5 | holds | |
| D6 | holds | |
| D7 | holds | the two differences the builder had decided are now built as in Repositories |
| E1 | holds | |
| E2 | holds | see Behaviour 1 for which fact the menu reads |
| E3 | holds | |
| Guarded entries' new text | violated in part | Proof 1 |
| `deposits.mirror_commit` rewritten | holds | |
| HELP.md sentences named | holds | |

### Cases

| Case | Verdict |
| --- | --- |
| 1. Three files, nothing staged | met |
| 2. A stage that fails | met. deposit-route.test.ts:171 calls `stageAndCommit` from limited.ts with no `if` |
| 3. Suggest with nothing staged | met on reading only. Its test was deleted under round item 11, so no test covers it |
| 4. Commit (Amend) | met |
| 5. Push Tags | met |
| 6. Commit and Push where the push fails | met |
| 7 to 20, checked by the look | not verifiable here |

On cases 7 to 20, the code supports each one. For "Changes not yet answered or failed", Commit, Suggest, Sync Changes and Publish Branch are held; the list opener is not (Spec 1).

### Round brief items

| Item | Verdict | Notes |
| --- | --- | --- |
| 1 | holds | |
| 2 | holds | duplication passes; no Repositories test changed |
| 3 | holds | |
| 4 | holds | |
| 5 | partial | Spec 1 |
| 6 | holds on reading | not rerun by me; see Declined |
| 7 | holds | Behaviour 1 |
| 8 | holds | |
| 9 | holds | |
| 10 | holds | |
| 11 | holds | Spec 2 lists the tests that remain outside an entry |
| 12 | holds | Progress.svelte:65 holds `@media (prefers-reduced-motion: reduce)` |
| 13 | holds | |
| 14 | partial | Proof 1 and 2 |

### The specific checks you asked for

- **Repositories view unchanged: yes.**
  - The toolbar order and its conditions are the same: ViewTools draws the list or tree switch, then Reopen while `closed > 0`, then the menu while `groups.length > 0`, with the same props.
  - The commands watch is the same: RepoBody's `$effect` with `commands = root`, mounted whatever the state.
  - The commit box with nothing held is the same: `lone` is `busy ? busyWords : undefined`, as before.
  - The sequence line, the sections and RepoRow are line for line the base markup. Count, `showActions` and `yielding` are equal for Repositories, which passes no `tail`.
  - TreeView's `reveal` is `null`, its default.
  - The row menus still call `repoRowMenu` with three arguments.
  - `stageAndCommit`, moved to limited.ts, reads the message after the stages, as the base box did.
  - Suggest goes through `suggestAnswer` with the same body.
- **Routed scope: holds.**
  - The scope is set at Deposits.svelte:120-121, before any child is drawn. Every shared part in the subtree reads `useState()`.
  - RepoMessage's Cancel calls the scope's `cancel`, which ends both the deposit write and the git write.
  - `depositActs`, `pickedStashTag` and `pickedRemote` receive the local, routed `repositories`.
  - The diff pane the view opens sits outside the subtree. That causes no harm: a deposit's diff target names the code folder as its root (deposit.svelte.ts:524), `diffActs` is false for a deposit, and Open File in that pane opens the code folder's file.
  - No palette or shell command writes through the app-wide store (grep of `repositories.(commit|stage|push|...)(` outside the Source Control views finds only the sessions panel's Cancel).
- **Suggest with `untracked: false`: holds on reading.** The `NO_NEW_FILES` filter applies only when nothing is staged. The staged diff is returned first whatever `untracked` is (message.ts:46-47).
- **Row menus:**
  - An unknown project folder hides the terminal, Reveal and Add Command....
  - A missing code folder hides all three, read from the snapshot (Behaviour 1).
- **Tests deleted under item 11:** gone (grep above). Spec 2 lists the remaining tests whose entry text does not describe them. None passes whatever the code does.
- **Slow-file timeout:** the base's (verification 1).

## Spec

1. **Round item 5 is partial, and three comments say more than the code does.**
   - CommitBox.svelte:378-387: the `<Menu label={t('git.commit_more')} ... items={choices} ...>` opener has no `disabled` and no held title. Its items carry `title: blocked(how)` but no `disabled` (`choices`, :151-157), and a pick returns silently from `commit()`.
   - The round brief asks for "every button of the commit box ... held with that reason as its hover words".
   - These comments state more than the code does:
     - CommitBox.svelte head, around line 60: "every button of the box, Commit, its list, Suggest, Sync Changes and Publish Branch, is then disabled";
     - the `held` prop doc at :98: "disables every button of the box";
     - DepositRepo.svelte, around line 33: "Every button of the commit box is held".
   - The round report calls the opener a judgment call. The step's rule says such a choice is handed back, not decided by the builder.
   - Failure: Changes failed to read and a file is staged. The reader opens Commit's list, picks Commit and Push, and nothing happens and nothing is said.
   - Fix at landing: give the opener `disabled={held !== ''}` with `title={held}` (Repositories passes no `held`, so it is unchanged), or correct the three comments.
   - Verdict: round item 5 partial; low.
2. **Tests that remain outside the text of their entry.** Item 11 asked for this check.
   - deposit-route.test.ts:216 'takes a file into the code folder where Discard stands...' is filed under G30 "every it". G30 is about making and sending commits.
   - deposit-route.test.ts:141, the item 4 test, is also filed under G30. The proposed G30 text does not say that only the Deposits view's scope routes a mirror, and its Code line names neither `routed` in repositories.svelte.ts nor root-routes.svelte.ts.
   - deposit-route.test.ts:230 (Add to .gitignore) is named under G155 in the round section. But "The guarded entries' new text" has no G155 text, and G30's "every it" claims the test too.
   - deposit-commit.test.ts:211 'refuses Commit (Amend) of a commit the remote already holds' sits inside describe 'Push Tags of a deposit (G6, G161)'. G161's text does not cover an amend. This comes from the first pass; the round left it.
   - Failure: guarded.md would get tests whose entries do not describe them.
   - Verdict: guarded-entries item violated in part; the orchestrator can fix the entry texts at landing.

## Proof

1. **The report's guarded-entry text names tests that no longer exist.**
   - Report line 111, G157 Test line: `'stages a group head as the deposit Stage of the files of Changes the group draws (G157)'` and `'answers a refused Stage All of a commit with nothing staged as failed, says the refusal and sends no commit'`.
   - The real titles: deposit-route.test.ts:122 'stages each group of a commit with nothing staged as the deposit Stage of the files the group draws, then commits (G157)' and :171 'commits nothing and says the refusal when the stage of a commit with nothing staged is refused'.
   - The cases section (lines 15-16) quotes the old titles too.
   - Failure: the orchestrator copies titles that match no test into guarded.md.
   - Verdict: guarded-entries item violated; round item 14 partial.
2. **The earlier sections of the report describe the build as it was before this round.**
   - Judgment call 1 (line 175) and the comparison table's Toolbar row (line 47): "Reopen ... before the list or tree switch". Round item 9 reversed this.
   - Judgment call 3 (line 177): "A made deposit's row menu always holds the terminal, Reveal and Add Command...". Item 7 reversed this.
   - "Visible changes" (line 194): "While Changes has not answered ... the Changes section shows the reason as a row". Item 8 removed the loading row.
   - The file table (lines 126-167) still lists `DepositChanges.svelte` (100 lines), which is deleted, and old counts: DepositRepo 490 (now 279), DepositList 195 (now 209), deposit.svelte.ts 522 (now 532), deposit-routes.ts 460 (now 467), message.ts 65 (now 84).
   - The round section does not name these as superseded. spec.md says every figure in the report is taken after the last change, and the look is checked against "Visible changes".
   - Failure: the look expects a loading row in Changes and Reopen before the switch, and finds neither.
   - Verdict: round item 14 partial; medium for the look.

## Standards

1. **Head comments made false by moving the sections into pane/RepoSections.svelte.** None of these files is changed by the step.
   - refs/section.ts:1-3: "What the Stashes and the Tags sections are handed by the repository part of the view that draws them (views/sources/repositories/repo/Repo.svelte, or views/boards/deposits/DepositRepo.svelte ...)". Today pane/RepoSections.svelte hands those props.
   - Line 2 of graph/Graph.svelte, refs/Branches.svelte, refs/Tags.svelte, refs/Stashes.svelte and refs/Worktrees.svelte: "shared view part of Repo.svelte and DepositRepo.svelte". They are drawn by RepoSections.svelte.
   - Repositories.svelte:34-35: "repositories/repo/Repo.svelte draws the one sentence that state comes to". Today RepoBody.svelte draws it.
   - spec.md: "A sentence in a document or a head comment that the change makes false is a defect of the change."
   - Failure: a reader following the comments looks for these parts in Repo.svelte and does not find them.
   - Verdict: low; fixable at landing.

## Behaviour

1. **The deposit row menu decides "code folder missing" from the snapshot, while Changes decides it from the disk.**
   - DepositList.svelte:93-95: `const present = project?.codeFolder === true; return repoRowMenu(present, rows.length, t, (project?.file ?? '') !== '');`
   - Changes' `missing` and the commit box's `held` come from the Changes read, `asked.value?.folder === false` (DepositRepo.svelte:135).
   - Both facts are the same `statSync` check (places.ts:147 `holdsCodeFolder`). The list itself is built from it (deposit.ts:285 `hasDeposit`), so a listed row is missing its code folder only while the snapshot and the Changes read disagree.
   - Failure: in that window, Changes says the code folder is not on disk while the row menu still offers Open in Integrated Terminal and Reveal in Finder on it. The row disappears at the next list read.
   - Verdict: E2 holds; low; no fix needed unless the orchestrator wants the menu to read the Changes fact.

## Declined to judge

- **Round item 6 was not run.** My review rules allow only three git commands in the worktree, so I ran no git of my own, and the builder's scratch check was removed. The code reads correctly: with `-R`, git computes each status after the swap, so `--diff-filter=a` drops exactly the code-folder-only `A` files that deposit.svelte.ts:465-466 puts in Untracked; `D` and `M` stay; and the staged diff is returned before the filter. No test covers it, by ruling 11.
- **The cases checked by the look**, and how the Commit list opener should behave while held (Spec 1 gives the two fixes). Both are the orchestrator's.
- **A Repositories tab showing a mirror while a Deposits tab is writing on it.** The busy state is shared, so that tab shows Cancel; its Cancel posts the git route's cancel, which does not end the deposit write. This needs the mirror added as a workspace folder, the case the first refuter called low frequency. I did not run it.

Usage: a0afc84dccf97ee9a, claude-opus-5-5, 346159 tokens, 113 tool uses, 1189.9 s

## Closed

- First run, Spec 1 to 3, Proof 1 and 2, Standards 1 to 3 and 5, and Behaviour 1 to 4: sent to the builder in repair round 1 (`agents/briefs/O214-round-1.md`, items 1 to 12 and 14), each closure read by the review over round 1.
- First run, Standards 4 (the `sed -i` on `Deposits.svelte`): closed under the standing ruling "Unapproved builder scripts" (round 1 item 13); the line is the one an Edit gives, and prettier has since rewritten it.
- First run, Proof 3 (two first runs on a scratch copy after the code changed): disclosed in the report, and the reviewer's rebuilt base copy gives the same results; recorded in the booking.
- First run, Proof 4 and the HELP.md sentences of the report: `docs/HELP.md` is not edited by a step (spec.md), so the sentences the step makes false, and the ones already false before it (line 152's secret scan and Snapshot sentence, line 214), go to Axel as an open item at landing.
- Review over round 1, Spec 1 (the Commit list opener not held): fixed at landing, the opener drawn disabled with the reason as its hover words while the box is held (`CommitBox.svelte`, `waiting` and `title` of the Commit list `Menu`), which makes the three comments true.
- Review over round 1, Spec 2 (tests outside the text of their entry): fixed at landing in `agents/guarded.md`: G30 names its tests by title and states the routing of a mirror's writes, the Cancel and the refusals of Commit (Amend); the Take test is under G158, the Add to .gitignore test under G155 with a sentence for it, and G161 and G6 name the Push Tags tests by title.
- Review over round 1, Proof 1 and Proof 2 (stale titles and sections of the report): fixed at landing in `agents/reviews/O214-report.md` (the two G157 titles, the Toolbar row and judgment 1, judgment 3, the Visible changes line on a held box, the Changes comparison row, and the file table recounted with the round's files added and `DepositChanges.svelte` under Deleted).
- Review over round 1, Standards 1 (head comments naming `Repo.svelte`): fixed at landing in `refs/section.ts`, `graph/Graph.svelte`, `refs/Branches.svelte`, `refs/Tags.svelte`, `refs/Stashes.svelte`, `refs/Worktrees.svelte` and `Repositories.svelte`.
- Review over round 1, Behaviour 1 (the row menu read the snapshot while the pane read the Changes read): fixed at landing, the chosen row's menu reading the Changes read's answer once it has one, as a Repositories row and its pane read one state (`DepositList.svelte`, `rowMenu`).
