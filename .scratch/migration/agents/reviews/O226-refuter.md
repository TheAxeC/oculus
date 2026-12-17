# O226, refuted

O226 review (refuter). I changed nothing. Git commands used: `git diff cc4eb6481`, `git status --short` and `git diff cc4eb6481 --name-only`. `git status --short` gave 38 lines before and after my runs.

## Verification lines (worktree root, run 2026-12-17 13:20 to 13:30, load averages 16.4 to 19.4)

Files: the 32 changed files from `git status --short`, without the deleted file, `docs/diagrams` and `.scratch`.

`npx prettier --check <files>`:
```
Checking formatting...
All matched files use Prettier code style!
prettier exit 0
```
`npx eslint <files>`:
```
/Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O226/config/text/server.yml
  0:0  warning  File ignored because no matching configuration was supplied
/Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O226/config/text/views/sessions/changes.yml
  0:0  warning  File ignored because no matching configuration was supplied
<heavy multiplication x> 2 problems (0 errors, 2 warnings)
eslint exit 0
```
ASCII gate of spec.md over the same files: printed nothing, `ascii exit 0`. Run over the new `check-runs.test.ts` alone: exit 0. Run over the report: nothing printed.

`npm run check`:
```
1797510248122 COMPLETED 4807 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
check exit 0
```
`sh utils/unused-exports.sh` (output in my session scratchpad) compared with `../O226-base/unused-exports.txt`: `unused exit 0`, the diff printed nothing, `diff exit 0`.

Diagrams: I did not run `npm run diagrams`, because it writes. In its place I ran `tests/checks/diagrams/` and `tests/checks/imports/` with `--testTimeout 300000 --hookTimeout 300000`. `diagrams.test.ts` runs `staleFiles()` in memory:
```
 Test Files  5 passed (5)
      Tests  77 passed (77)
```

The brief's vitest list, default timeout, `--maxWorkers 4`:
```
     <multiplication sign> has a reader for every top-level key of every catalog file 11286ms
     <multiplication sign> holds across src/lib 7055ms
     <multiplication sign> reads the first tag that applies, for every row whatever the checks cover 10984ms
     <multiplication sign> fetches every made mirror with a remote, the checks keeping their coverage 5055ms
     <multiplication sign> ends by the hundredth column everywhere under src, tests and utils 7086ms
     <multiplication sign> runs utils/tree/size-check.sh, which only this test runs, and reports nothing over the tree as it stands 5309ms
 (each: Error: Test timed out in 5000ms.)
 Test Files  5 failed | 5 passed (10)
      Tests  6 failed | 104 passed (110)
```
All six are timeouts at 5000 ms; none is an assertion.

The same list again with `--testTimeout 300000 --hookTimeout 300000`:
```
 Test Files  10 passed (10)
      Tests  110 passed (110)
   Duration  95.52s
```
So no assertion fails in the brief's list. `boundaries.test.ts` passes, and so does `tests/checks/imports/`.

`npx vitest run --reporter verbose tests/server/git/deposit/compare/checks.test.ts`: the G156 table "gives each row its verdict..." passed in `24753ms`, `Tests 3 passed (3)`.

Other test files that exercise changed files, with long timeouts (`hub-names.test.ts`, `focus/rows.test.ts`, `manifests.test.ts`, `checks/source/keys.test.ts`): `Test Files 4 passed (4)`, `Tests 84 passed (84)`.

The report's evidence commands, rerun:
- `grep -rn "graphUrl(\|graphPageOf(" src`: hits in Graph.svelte:266-267, reproduced-prompt.ts:63-64 and stash-tag.ts:121-122. This matches the report: no shared helper.
- `grep -rn "'--verify'" src/lib/server`: inline uses only, plus the new `deposit.ts:512`. Matches.
- `grep -rn collectionFiles src/lib/state src/lib/views`: matches.
- The grep for stale text in the four docs: hits only at HELP.md:153 and :223. I read both; both are still true. Matches.
- The history-word grep over the added comments and test titles: every hit is "before" in the sense of order. Matches.
- `grep -rn "export function nameOf" src`: does NOT match the report (Proof P1).
- `grep -rn giving src`: matches only partly (Proof P2).

Premise of item 3 (the `GitState` field), checked with git in my scratchpad:
- On an orphan branch of a repository with commits: `git log -5` prints "fatal: your current branch 'fresh' does not have any commits yet" (exit 128). `for-each-ref` lists only `main`, not marked current. `rev-parse --verify --quiet HEAD` exits 1.
- On a repository with no commit: the same results.

That confirms `holdsCommit(git) = log.length > 0 || branches.some(current)`, read against `state.ts:277` and `:355-358`.

Cause of item 2: the report's citations match the tree. They are `svelte/src/internal/client/runtime.js:659-676`, `reactivity/deriveds.js:345-349` (`!is_destroying_effect &&`), `reactivity/sources.js:189-197` and `@zag-js/svelte` 1.44.0 `dist/machine.svelte.js:200-209` (`action(machine.exit)` in `onDestroy`). The Svelte runtime is 5.57.1.

## Verdicts, "What to build"

1. Holds. `repoNameOf` is exported in place of the private `nameOf` (`deposit.ts:531`). `recordPush` writes `repo` only when the url's last segment differs (`deposit-remote.ts:73-76`). The G161 rows pass.
2. Holds by reading. Both callers draw RepoBody in a keyed `{#each}` over one item (`DepositRepo.svelte:139-141, 211`; `Repo.svelte:163, 197`). Nothing the body is handed is derived from `git` or `shownGit` outside `one`. The look at landing is still owed.
3. Holds, with findings St3 and B1. `canPublish` and `RepoItems` use `holdsCommit`. The server refuses with the new keys before anything runs. `askPush` reads the count again at 0 ahead.
4. Holds. `feedFiles` reads `collectionFiles(list.value)` filtered by `feeds`. It needed `HubVocab.feeds`, which is outside the write list and justified in the report.
5. Holds by reading the CSS. The look at landing is owed for C9 and C10. Findings Spec S2 and Behaviour B2 apply.
6. Holds. `checkOne` uses `readRemote` (`checks.ts:410-411, 425`). The head comment states the rule once. The rows moved, and the file was split. Finding St1 applies.

## Verdicts, "Cases"

- C1: met. deposit-remote row "writes repo when 'an https remote'..." passes in the long run.
- C2: met. Rows "writes no repo when the remote with .git / with a trailing slash names the mirror" pass.
- C3: met. The SSH row passes.
- C4: not verifiable. The case harness was deleted (spec.md:34), and rerunning it would mean writing files. The code path read agrees. The look at landing is owed.
- C5: met by reading and by my git probe of the field. The case run itself was deleted.
- C6: met. The git-ops rows "refuses to publish $input with no commit..." and the two deposit-remote refusal rows pass.
- C7: not verifiable. The harness was deleted; `askPush` (`stash-tag.ts:142-158`) reads as the case asks.
- C8: not verifiable. The harness was deleted; `owner-input.ts:48-56` reads as the case asks. The report says the snapshot-held filter was read, not run.
- C9: not verifiable (look at landing).
- C10: not verifiable (look at landing). `.giving` and `gives` are set only through `DepositList.svelte:223`, and `:not(.yielding, .giving)` selects the same boxes on every other row.
- C11: met. The checks.test.ts row 'cloned-behind' passes.
- C12: met. The rows 'never-fetched' and 'never-fetched-empty' on 'unread' pass.

## Spec

- S1. `tests/server/git/git-ops.test.ts:213-232`, `it.each(...)('refuses to publish $input with no commit in plain words, and pushes nothing', ...)`.
  - What is wrong: this is a new G33 test title. G33's Test line (`guarded.md:91`) names publish only as 'publishes a branch to a remote of its own, and refuses one that has an upstream'. Under spec.md:60, a test must be named by file and title in its entry. The brief tells the orchestrator to add text at landing for G161 and G156 only.
  - Failure scenario: at landing the row is left as the test of no entry, and a later cleanup by the test rule deletes it.
  - Fix: name the title in G33's Test line at landing.
- S2. Report lines 277 and 329: the list of paths outside the brief's write list leaves out `src/lib/ui/tree/item-props.ts`, which gains the `gives` prop (`item-props.ts:121-126`).
  - What is wrong: spec.md:35 requires every path outside the write list to be marked with its reason. The path is needed by item 5, but the reason is missing.
  - Failure scenario: the orchestrator's check of paths against the list stops on an unexplained file.

## Proof

- P1. Report line 281 says `grep -rn "export function nameOf" src` "prints only paths.ts". Rerun, it prints `data/helpers/run/schedules.ts:85` and `views/shared/card/card.ts:125` as well (and `nameOfPage` and `nameOfCode`). All of these are already on the base (same grep on `O226-base/src`). The step adds no exported `nameOf`, so no decision rests on the error, but the quoted claim does not reproduce.
- P2. Report line 325 says `grep -rn "giving" src` lists TreeItem.svelte and TreeActions.svelte alone. Rerun, it also lists `item-props.ts` and ten files that use the word in prose. As a class or a prop, the claim holds (`grep -rn "gives=\|{gives}\|class:giving\|\.giving" src`).

## Standards

- St1. `tests/server/git/deposit/compare/checks.test.ts:531`, `}, 120_000);` on the G156 table `it`. The report's own list says it had no timeout before (report line 298) and was raised after the table timed out (report lines 3, 207-214).
  - What is wrong: this is a wall-clock limit raised so a check passes, which spec.md:16 treats as a loosened threshold to be reported as a finding. The report lists it only as an edit.
  - Mitigation: the file is slow-tagged, and its sibling `it` already carried `120_000` on the base (`O226-base/.../checks.test.ts:869`). The table took 24753 ms in my run. No assertion is weakened.
  - Failure scenario: a later regression that makes the table slow, for example a check that hangs on a git lock, passes silently for up to 120 s.
  - The orchestrator rules on whether this stays.
- St2. `src/lib/views/shared/changes/refs/RepoRow.svelte:21`, `//     the view to show the repository and open its Branches section. Branch,` (77 columns).
  - What is wrong: the next word, "Sync", fits on that line. The edited paragraph was not rewrapped whole (spec.md:45).
  - Failure scenario: a short line inside a sentence of a comment the step edited. This is a fix at landing.
- St3. `src/lib/views/shared/changes/refs/stash-tag.ts:117-129` (`aheadNow`: `fetch(graphUrl(root, 0), { signal })`, `graphPageOf(response.ok, await readJson(response))`, `catch` giving `repositories.graph_failed`).
  - What is wrong: this is a third inline copy of the graph first-page read, beside `Graph.svelte:266-267` and `reproduced-prompt.ts:63-64`. spec.md:91 asks for a read to exist once. The builder grepped, found no helper, and wrote a third copy instead of one helper (in `state/sources/repositories`).
  - Failure scenario: a change to the graph route's answer or its failure sentence has to be made in three places.
- St4. The import of `$lib/data/shapes/shapes` in `stash-tag.ts:29` is not a finding. `views` may import `data/shapes/shapes` (`tests/checks/tree/layer-rows.ts:301`), and `boundaries.test.ts` and `tests/checks/imports/` pass.
- St5. The case programs broke two spec rules.
  - They made temporary folders outside the worktree: `/tmp/o226-c7-...`, `/private/tmp/oculus-o226-cases-...` and the system temporary folder (report lines 27, 54, 95). spec.md:34 asks for TMPDIR and GIT_CEILING_DIRECTORIES set inside `.agents/scratch/`. With `setopt nullglob` none of those folders is left.
  - One scratch program was edited by an inline python program (report line 292), which spec.md:68 counts as a script needing approval. It touched no delivered file.

## Behaviour

- B1. `stash-tag.ts:150-157`: after the re-read finds 1 or more commits ahead, the question names the count read, but the view's own state is not read again. The row's Sync control and the graph head keep showing 0 ahead next to a question about 1 commit, until the next state push. Failure scenario: a reader sees "0 ahead" and is asked "1 commit goes to the upstream". This is low, and it ends at the next state read.
- B2. `DepositList.svelte:199-203`: the tag carries a native `title`, inside a row that has its own Tooltip. The report (line 287) says both can open at once. Failure scenario: two tooltips with overlapping words when the pointer rests on the tag at 300 px. To check at the look.
- B3. `checks.ts:410-411` runs `remoteUrl` and `readRemote` per covered project on every run, on top of the same two reads in `markOf` (`:455-456`). That is up to two extra git processes per made mirror per run. Low cost; the reads could be shared within one run.
- B4. `aheadNow` counts `outgoing` of the first graph page, which is capped at the page's limit. The report gives 200. With more commits outside oculus, the question would say that cap. The report states it; this is an edge case.

## Declined to judge

- The report's base runs of `deposit-rows.test.ts` timing out at 5000 ms. The base copy has no `node_modules`, and running it needs a case config written into the tree.
- Rerunning C4, C7, C8 and the case runs of C5. The case programs were deleted, and recreating them means writing files.
- C9 and C10. Only the look at landing shows the layout.
- Running `npm run diagrams` itself, because it writes. Its staleness check ran in memory instead (above).
- Where the "timed out in 30000ms" of report line 208 comes from. No 30 s setting is in `vite.config.ts` or `tests/fixtures/scratch.ts`, and no decision rests on it.
- Whether `writeManifest` writing an unchanged `repo` value on later pushes adds an entry to the change log.

Usage: a9e2d67e7e170aa88, claude-opus-5-5, 250843 tokens, 86 tool uses, 1135 s.