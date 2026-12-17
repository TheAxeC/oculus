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
## Repair round 1, refuted

O226 review over repair round 1. I changed nothing. The git commands I ran were `git diff cc4eb6481`, `git status --short` and `git show` (not needed in the end). `git status --short` gave 42 lines before and after my runs, with the same three untracked paths. I wrote two files to my session scratchpad: the list of the 35 files and the output of `unused-exports.sh`.

**Open items:** none new from this review. The builder's open item on B1 stands, with its options (a), (b) and (c).

### The round's delta

I compared the snapshot with the worktree using `cmp` for each path of `files.txt`. These paths changed in the round:
- `checks.ts`, `DepositList.svelte`, `RepoRow.svelte`, `stash-tag.ts`
- the four `docs/diagrams` files

These paths changed and are not in `files.txt`, read through `git diff cc4eb6481`:
- `answers.ts`, `Graph.svelte`, `reproduced-prompt.ts`

No test file changed in the round. The report's table of line counts reproduces (`wc -l` against `O226-base`): 364 to 383, 511 to 506, 76 to 68, 194 to 241, 599 to 628, 243 to 254, 275 to 282.

### Checks rerun (worktree root, load averages 10.2 to 19.6)

Files: the 35 changed files from `git status --short`, without the deleted file, `docs/diagrams` and `.scratch`.

- `xargs npx prettier --check`: "All matched files use Prettier code style!", exit 0.
- `xargs npx eslint`: "2 problems (0 errors, 2 warnings)". Both are "File ignored" on the two YAML files. Exit 0.
- ASCII gate of spec.md over the same files: prints nothing, exit 0. Over the report: prints nothing, exit 0.
- `npm run check`: "COMPLETED 4807 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS", exit 0.
- `sh utils/unused-exports.sh`, compared with `../O226-base/unused-exports.txt`: unused exit 0, diff exit 0.
- `tests/checks/diagrams/` and `tests/checks/imports/` with long timeouts, in place of `npm run diagrams` (which writes): "Test Files 5 passed (5) / Tests 77 passed (77)".

The brief's vitest list, `--maxWorkers 4`, default timeouts:
```
Error: Test timed out in 5000ms.   (each of the 7)
 catalog-file-keys "has a reader for every top-level key of every catalog file"
 comment-width "ends by the hundredth column everywhere under src, tests and utils"
 boundaries "holds across src/lib"
 size "is on the list with a count it has not passed"
 size "runs utils/tree/size-check.sh, which only this test runs, and reports nothing over the tree as it stands"
 deposit-rows "reads the first tag that applies, for every row whatever the checks cover"
 deposit-rows "fetches every made mirror with a remote, the checks keeping their coverage"
 Test Files  5 failed | 5 passed (10)
      Tests  7 failed | 103 passed (110)
```

The same list with `--testTimeout 300000 --hookTimeout 300000`:
```
 Test Files  10 passed (10)
      Tests  110 passed (110)
   Duration  123.86s
```
No assertion fails. No hook timed out in this run.

The report's evidence commands, rerun:
- `grep -rn "graphUrl(\|graphPageOf(" src`: `repositories.ts:61`, `answers.ts:325`, `:345`, `:346`. Matches.
- `grep -rn "remoteUrl(\|readRemote(" .../checks.ts`: `:212`, `:223`, `:224`. Matches.
- `grep -rn "export function nameOf" src`: `edits.ts:134` (`nameOfPage`), `paths.ts:37`, `keys.ts:53` (`nameOfCode`), `schedules.ts:85`, `card.ts:125`. Matches the corrected report line 286.
- `grep -rn "gives=\|{gives}\|class:giving\|\.giving" src`: TreeItem.svelte:202 and :389, TreeActions.svelte:46 to :135, RepoRow.svelte:161, DepositList.svelte:226. Matches.
- `grep -rn "refresh" src/lib/state/sources/repositories src/lib/state/shared/stores/shapes.ts src/lib/state/client/selectors.svelte.ts`: does NOT print nothing (Proof R-P1).
- `git status --short docs/diagrams`: the four files. Matches.
- History-word grep over the comment lines the round added: one hit, "gives way before the name" in DepositList.svelte, which means order and is fine.

### B1: does "the call the round brief names does not exist" hold?

Yes.

- Source Control store: `repositories.svelte.ts` has no call that re-reads one root's state. Its interface (lines 100-200) is writes, `holding`, `cancel`, `say` and the message. Its `fetch` (`:769`) is the network write.
- Git route: `ACTIONS` (`git-routes.ts:98-139`) lists writes, `suggest` and `cancel`. The channel is re-read only at the end of a write (`git-routes.ts:629`, `await options.refresh?.(root)`).
- Git reads: `git-reads.ts` has no `refresh`. The graph GET (`:258-269`) reads and does not re-read the channel.
- Deposit route: re-reads only after a write (`deposit-routes.ts:460`).
- Deposit store: `reload(id)` (`deposit.svelte.ts:350-356`) refetches the deposit's GET state query and its Changes query. It does not reach the counts drawn: the Deposits row's Sync control and the graph read `mirrorFor(row.mirror)` (`DepositList.svelte:195`, `DepositRepo.svelte:125`), a selector over the pushed `mirrors` channel (`selectors.svelte.ts:728-732`), which a GET does not move.

So no existing call makes the drawn counts agree without a new action or a side effect on a read.

A judgment for the orchestrator's ruling: the git watcher already re-reads on any change under `.git`, at most once every two seconds (`server/root/watch/git.ts:3-4`). The mismatch shows only when Push is pressed within about 2 s of a commit made outside oculus, or when the watcher drops the event.

### Hook timeouts at 10000 ms

No hook in the step's changed test files carries its own 10000 ms limit.
- The hooks are `checks.test.ts:371`, `check-runs.test.ts:74`, `deposit-rows.test.ts:148, 167, 326`, `deposit-remote.test.ts:154, 162, 166` and `git-ops.test.ts:118, 132, 144`, each called with no timeout argument.
- `tests/fixtures/scratch.ts:120-122` passes the caller's `timeout` through to vitest's `afterAll`; it is undefined for every caller here.

The 10000 ms is vitest 4.1.11's default per project:
- `node_modules/vitest/dist/chunks/coverage.DM_a_rWm.js:539` sets `resolved.hookTimeout ??= resolved.browser.enabled ? 3e4 : 1e4`.
- `cli-api.CnMVyzaz.js:11148-11168` (`resolveProjects`) copies only a fixed list of CLI options (`cliOverrides`) into each project; it holds `testTimeout` and not `hookTimeout`.
- `vite.config.ts:515-547` runs everything through three `projects` with `extends: true`, and the root config sets no `hookTimeout`.

So `--hookTimeout 300000` has no effect in this suite, while `--testTimeout` does. All five files are slow-tagged, and the step changed no hook of `deposit-remote.test.ts`, `deposit-rows.test.ts` or `git-ops.test.ts`. The step added one clone and one `git init` with a remote to the `beforeAll` of `checks.test.ts` (`:418-421`): more work under the 10 s default, in a slow-tagged file `npm run test:quick` does not run.

### Spec

None in the round delta. `answers.ts`, `Graph.svelte` and `reproduced-prompt.ts` are named by round item 1, and the report lists them at line 282. S1 (G33's Test line) and the G156 Test line are left to landing by the round brief and not rejudged.

### Proof

- R-P1. Round section, B1 paragraph: "`grep -rn "refresh" src/lib/state/sources/repositories src/lib/state/shared/stores/shapes.ts src/lib/state/client/selectors.svelte.ts` prints nothing". Rerun, it prints `src/lib/state/shared/stores/shapes.ts:532:export type Read<T> = { data: T | undefined; refreshing: boolean };`. That hit is a field of a query read, not a call, so B1's conclusion stands; the quoted output does not reproduce. Failure scenario: the orchestrator rules on the open item from a grep it would find non-empty.
- R-P2. Report line 331: "the plain word `giving` is also in `item-props.ts` and in prose of ten other files". `grep -rln "giving" src` lists 14 files; without TreeItem, TreeActions and item-props, 11. No decision rests on it.
- R-P3. The B1 paragraph cites "`server/root/watch/git.ts` head comment, lines 3-4 and 49-50". The two-second rule is at 3-4; 49-50 are about the worktree handles. Low.

### Standards

- R-St1. `checks.ts:507-509`, `const factsOf = async (at: Where): Promise<RemoteFacts> => (facts ??= await remoteFacts(at));`. The parameter `at` is ignored on the second call; right today only because `one.deposit` and `row` are the same `Deposit` object (`covered`, `checks.ts:372-373`). Failure scenario: a later change that hands the mark a different `Where` silently gets the first mirror's facts. A form with no ignored parameter is in R-B1.
- R-St2. `answers.ts:3`, "The views keep the `fetch` and its failure;" beside the new `:6-8`, "A page of the graph is the one read fetched here as well". The first clause is stated as universal while "as well" carries the exception. Low.

### Behaviour

- R-B1. `checks.ts:511-525`. The remote facts are read inside the check's hold of the mirror (`holding(at.dir, ...)`) and used in a second, separate hold for the mark. Between the two holds a deposit route write can take the mirror through `exclusive` (`checks.ts:616-619`, `deposit-routes.ts:452`): a Push with `-u` or a Fetch, which creates the remote-tracking ref. Failure scenario: the mark then reads `never_fetched` from facts made before that write; before the round the mark read fresh. It heals: Fetch queues `fetched(id)`, and push, githubCreate and addRemote are in `RECHECKED` (`deposit-routes.ts:113-125, 456-457`), which queues another run. Low. One hold around reading the facts, `checkOne` and `markOf` would read them once and keep them current, and remove the ignored parameter of R-St1.
- No finding was closed by removing a check. Item 1: the `catch` dropped from `Graph.svelte` `load` is covered by `readGraphPage`'s own `catch` (`answers.ts:344-350`); the rest of the `try` body is assignments that cannot throw, and the `mine !== asked` guard and the `finally` are kept. Item 3: the native `title` was removed and its words moved into the row's Tooltip, which opens over the whole row, tag included (`TreeItem.svelte:250-255`, `over={box}`), and draws a line break as a new line (`Tooltip.svelte:385`, `white-space: pre-line`).
- No fix reaches beyond its finding. One visible change goes with item 3: rows whose name is their title and which carry a tag now show a tip, the tag's words, where they showed none before. The report states it under "Visible change in this round".

### Verdicts, "What to build" (whole diff since cc4eb6481)

1. Holds. The G161 rows pass in the long run (110 of 110).
2. Holds by reading, unchanged in this round. The look at landing is owed.
3. Holds, with the first review's St3 now closed. `aheadNow` reads through `readGraphPage` (`stash-tag.ts:117-119`) with the same answers. B1 is open; see round item 2.
4. Holds, unchanged in this round.
5. Holds by reading. The tag's words are now in the row's tooltip, which opens over the tag. The look at landing is owed for C9 and C10.
6. Holds. `remoteFacts` gives both checks one rule. R-B1 and R-St1 apply (low).

### Verdicts, "Cases"

- C1: met (G161 row passes).
- C2: met.
- C3: met.
- C4: not verifiable; the harness was deleted; the look at landing is owed.
- C5: met by reading, plus the first review's git probe.
- C6: met (G33 and G161 rows pass).
- C7: not verifiable; the harness was deleted; `askPush` and `aheadNow` read as the case asks, and the round kept the behaviour of `aheadNow`.
- C8: not verifiable; the harness was deleted.
- C9: not verifiable (look at landing).
- C10: not verifiable (look at landing); the class grep reproduces.
- C11: met (G156 row passes in the long run).
- C12: met.

### Verdicts, round items

1. St3: holds. One `readGraphPage` in `answers.ts`, the three callers use it with their behaviour kept, `graphPageOf` private, the unused-exports diff empty.
2. B1: unmet, not built. The builder's claim that the named call does not exist holds against the tree (see the B1 section). The deposit store's `reload(id)` exists but does not move the drawn counts.
3. B2: holds by reading. The look at landing is owed.
4. B3: holds. The facts are read once per mirror per run and handed to both. R-B1 and R-St1 apply (low).
5. St2: holds. The line widths of `RepoRow.svelte:7-25`, read with `awk length`, leave no line inside a sentence where the next word fits within 100 columns.
6. S2: holds (report line 282).
7. P1 and P2: hold. Both quoted greps reproduce. The side count "ten other files" is off by one (R-P2).

### Declined to judge

- Rerunning C4, C7, C8 and the C5 case run: the programs were deleted, and recreating them means writing files.
- C9, C10 and round item 3's tooltip on screen: only the look shows them.
- Running `npm run diagrams`, because it writes. Its staleness test passed in memory.
- The builder's "greedy rewrap" program for item 5: not quoted, so the widths were checked with `awk`.
- Which way to build B1: the orchestrator's ruling.

Usage: ae950d33977ccf019, claude-opus-5-5, 189668 tokens, 68 tool uses, 715 s

## Closed

- First review: S1 and the G156 Test line, at landing in `agents/guarded.md` (G33, G156, G161); S2, P1, P2, St2, St3, B2, B3 in repair round 1; St1 stays, ruled in the round brief (the sibling in the same slow-tagged file carries the same limit); St5 booked at landing (it touched no delivered file); B4 stated in the report.
- Round 1: round item 2 (B1) built at landing (the `refresh` action, the store's `reread`, `askPush`, and its test in `tests/routes/git/git.test.ts`); R-B1 and R-St1 fixed at landing (one hold per mirror in `checkAll`); R-St2 fixed at landing (the head comment of `answers.ts`); R-P1 to R-P3 are lines of the builder's report and no decision rests on them.
- Cases owed to the look: C4, C9 and C10 met at the look of the landing (`agents/reviews/O226-landing.md`); C7 and C8 rest on the G33 and owner-input test rows and the reading above.
