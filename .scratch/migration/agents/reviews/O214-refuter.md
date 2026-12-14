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
