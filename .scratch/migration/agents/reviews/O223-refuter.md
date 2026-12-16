# O223 refuter report

## Verification lines (run from /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O223, foreground)

Machine load before the runs (`uptime`): `12:38  up 11 days,  1:17, 1 user, load averages: 9.87 7.60 8.81`. By the 3-file rerun it was `19.00 13.88 11.29`, and by the lone git.test.ts run `13.69 12.77 11.76`. `ps -Ao pcpu,comm -r` showed two python3 processes at 98.7% and 97.1% CPU and a cathedra `rite_run` at 93.6%, none of them started by this review.

1. The 82 guarded test files (the list at O223-report.md, the line starting `tests/data/helpers/hub-names.test.ts`), run with `env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=4 --reporter=dot <82 files>`:
```
count 82
 FAIL  |unit| tests/routes/git/git.test.ts > the Source Control actions > refuses each asking action unconfirmed, and takes it confirmed with its fields
Error: Test timed out in 5000ms.
 FAIL  |unit| tests/server/git/folder.test.ts > the commit limited to a folder > commits every changed and untracked path of the folder past 200 a commit with nothing staged takes
Error: Test timed out in 5000ms.
 FAIL  |unit| tests/server/git/git-write.test.ts > the merge back > names the merge a cancelled merge left in progress, and Abort Merge takes it back
Error: Test timed out in 5000ms.
 Test Files  3 failed | 79 passed (82)
      Tests  3 failed | 929 passed (932)
   Duration  138.26s (transform 34.19s, setup 0ms, import 223.14s, tests 311.37s, environment 139ms)
```
   The three files rerun with `--reporter=verbose`: folder.test.ts passed all its tests, including all 7 rows of 'the commit of the listed paths' and 'commits every changed and untracked path of the folder past 200 ...' (1831ms). git-write.test.ts passed. git.test.ts failed again:
```
 <multiplication sign> |unit| tests/routes/git/git.test.ts > the Source Control actions > refuses each asking action unconfirmed, and takes it confirmed with its fields 8506ms
   -> Test timed out in 5000ms.
 Test Files  1 failed | 2 passed (3)
      Tests  1 failed | 51 passed (52)
```
   The same test run alone (`-t "refuses each asking action"`):
```
     <multiplication sign> refuses each asking action unconfirmed, and takes it confirmed with its fields 7517ms
Error: Test timed out in 5000ms.
      Tests  1 failed | 16 skipped (17)
```
   Prettier and eslint over the 89 changed and new files (`git diff e3aef37de --name-only` plus the untracked files of `git status --short`, .scratch excluded):
```
Checking formatting...
All matched files use Prettier code style!
prettier exit=0
eslint exit=0
```
   The ASCII gate of spec.md over `src tests config` (bin does not exist in this tree) printed nothing: `ascii exit=0`.
   `npm run check`: `COMPLETED 4806 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`.
2. `grep -rn "ch_touched\|TOUCHED_ROW\|ag_chars\|changes/owner-index\|changes/owner-input" src config docs tests README.md --exclude=local.yml` printed nothing (`exit=1`). A wider grep for the removed names (ChangesTouched, ev_bust, MAX_TIMELINE, resultChars, SessionEvent, record.timeline, terminal/commands.svelte) over src, tests, config, docs and README.md found only unrelated `.timeline` hits (tab-menu, reveal, Venues, files Timeline).
3. `sh utils/unused-exports.sh` compared with `../O223-base/unused-exports.txt`: the count went from 223 to 222. The base's `folders.ts: realFolder` and `transcripts.ts: foldFrom` are gone, `MAX_TIMELINE` is renamed `MAX_TURNS`, and the commands.svelte.ts line moved with the file. The step adds no unused export.
4. Line and folder caps: TranscriptBody.svelte is 520 lines and index.ts 880, both exactly at the cap. model-sessions.ts is 861, repositories.svelte.ts 875, turn-window.svelte.ts 518. The folders hold 7, 10, 10, 10, 2, 1, 7, 10 and 8 items (`ls -A | wc -l`).

## Item verdicts ("What to build")

Part 1
- Section tree shape; the touched rows and their keys gone: holds.
- The session's paths (EDIT_TOOLS / FileChange, links resolved): holds (read in changes-folds.ts and model-sessions.ts; `SessionFile.real`).
- The switch and the `scope` key: holds.
- The muted line: holds.
- A session with no repository: holds (read).
- The commit of `listed` (temporary index, duplicates, spaces, outside the root, with `folder`, empty list, merge in progress, Amend, stage-and-commit, G30, button wording): holds (folder.test.ts 7 rows and the git.test.ts G30 row passed in my run).
- Suggest with `listed`: holds (read: git-diffs.ts, git-message.ts).
- Message box, the four commits, Sync and Publish unchanged: holds (read).
- Group by Owner and the move of owner-index and owner-input: holds.
- The row "Touched, no change now": violated, see B2.
- The head count: holds.
- repositories.svelte.ts at or under 880 lines: holds (875).

Part 2
- Turn boundaries and the "Before the first prompt" row: holds.
- What the server keeps per turn, the 200 cap, compaction drawn as nothing: holds (my run on three large sessions gives `turns 200`).
- Length: holds.
- Usage and cache rewrites counted once per message.id: holds (my run: the 16:32 turn has `"rew":{"count":2,"tokens":57679}`).
- Cost: holds (my calcPrice runs below).
- The row: holds.
- The date line: holds.
- The cache rewrite tooltip: holds.
- A press opens the transcript at the turn: holds (read: open-session.ts aimOf, TranscriptBody goToAim, aimedRow).
- The box, its 40vh cap and its place-keeping unchanged: holds.

Part 3
- Order of the right-hand line; ag_chars and the mo span gone: holds.
- The model drawn as "Opus 5.5": holds.
- Tokens and cost from the agent's own transcript, an incremental read, a running agent's figures growing: violated, see B1.
- prices.ts as a module of its own: holds.

Part 4
- origin read before isMeta; coordinator, peer and brief turns: holds (my readTurns run on agent-a32905d4cc1050ccb).
- The `message` role, `from`, and the export heads: holds.
- Message turns drawn as typed prompts with a muted head: holds (read).
- Tool results kept with lines and cut: holds (my run: `tool turns 136 with result 136 cut 0 failed 2 max lines 343`).
- The Result rows: holds (read).
- The split caps: holds.

Part 5
- commandFolderOf: holds (read, repo.ts; routes.ts:193 and :232 and run.ts:123 call it).
- The row of commands in RepoBody: violated, see S2.
- The commands.svelte.ts move: holds.

Keys
- scope, owner, the unchanged fold id, message/from, TurnTool.result, listed: each holds (read; the listed rows passed in tests).

Every part
- G84: holds (transcript-routes.test.ts passed in the 82-file run).
- genai-prices: holds. It is in `dependencies` (package.json:63 and :68), the lock has 0.3.0, the only import is in src/lib/server/sessions/stores/prices.ts:12, and updatePrices and waitForUpdate are never called.

## Case verdicts

- C1: met for the commit (the folder.test.ts row 'commits the listed staged paths alone and leaves a path staged by another staged' passed). The drawn count, line and button are read only; see P1.
- C2: met (read: unchangedFiles).
- C3: met (read).
- C4: met (read).
- C5: met (my run of folder.test.ts, every listed variant).
- C6: met (read: session-sections.ts catch defaults; the per-tab state).
- C7: met for the file as it is now. My run gives 15 turns, the last at 11:29 on 16 Dec, the 16:32 turn with 2 rewrites and 57679 tokens. The brief's "no 16 Dec date line" premise is outdated because the file grew, which the report states.
- C8: met. My calcPrice runs on claude-opus-5-5 give 0.234 for 46352 tokens written at 5 minutes and 0.373056 at 1 hour. Prices read from the library: `cache_write_mtok: 5`, `cache_write_1h_mtok: 8`.
- C9: met (my run: `turns 200` on the three largest sessions).
- C10: not verifiable (the read back in the UI was not run by the builder or by me).
- C11: met. My readSession run gives `{"model":"claude-opus-5-5","tokens":25978708,"cost":10.068240600000001}`, matching the report.
- C12: met by reading only (agentTokens fallback, no cost); see P1.
- C13: met (my readTurns run: `['brief','You are the builder of a piece of research code. First read ']`, `['coordinator', ...]`).
- C14: met for the hand-backs (my run: 0 message turns in the parent). The peer-from-another-session row is met by the transcript-routes.test.ts row that passed.
- C15: met for the lines and failures on the real file (my run). The image-block, over-cap and empty-result rows are covered by transcripts.test.ts, which passed.
- C16: met (the transcript-routes.test.ts export row passed).
- C17: partial. The server part is read (repo.ts holdsProject, lstat isFile). Add Command... alone in the Deposits row was read, not run, by the builder too, and the Repositories view keeps the old rule (S2).
- C18: met by reading (CommandBar.svelte unreached span; command-list.ts).
- C19: met by reading only; see P1.
- C20: met by reading only.
- C21: partial, see B1.

## Spec

S1. The report's first line breaks spec.md:86.
- Place: O223-report.md:3 reads "Everything in the brief is done. Two lines of the last round are red". The DONE table rows O223-report.md:956 (`| Test files of the round (82) | 1 red, not caused by the step |`) and :957 (`| prettier --check | 1 red ...`) are red.
- What is wrong: spec.md:86 says "a row whose run is red or missing is NOT DONE, and then the first line is not 'Everything in the brief is done'". The red vitest test is in tests/routes/git/git.test.ts. The step changes that file (it adds the G30 `listed` row), and the test exercises git-routes.ts, which the step also changes. So the spec.md:82 exemption for "any other test file" does not cover it.
- The prettier red came from `prettier --check .` over the whole tree rather than over the changed files. My run over the 89 changed files is clean, so that row reports the wrong scope.
- Failure scenario: the orchestrator reads the first line, treats the step as fully green, and lands it without weighing the git.test.ts timeout in a changed file.

S2. RepoBody draws the commands row on the new rule only in the Deposits view.
- Place: RepoBody.svelte's new `adding` prop, `if (adding) return commands;` (report: RepoBody.svelte:111), set only at DepositRepo.svelte:218.
- What is wrong: the brief (line 117) says without restriction: "`RepoBody.svelte` draws the row of commands for a folder whose commands request has answered, with its commands, its findings, or none". The builder kept the old rule for the Repositories view and named this as a judgment call (O223-report.md:1221).
- Failure scenario: in the Repositories view, a repository whose commands request answered with no commands and no finding shows no row, so Add Command... is not on its bar, while the same RepoBody in Deposits shows it.

S3. The report's visible changes omit the change to the session totals.
- Place: fold.ts:316 now reads `if (usage.context !== undefined && !countedBefore(acc, parsed.message.id ?? '')) { foldUsage(acc, usage, stamp);`. This gates the session's lifetime `acc.tokens` and `acc.cache.busts` as well as the turns.
- Measured on session 12d0cdec, run back to back on the same file:
  - base: `{"input":860,"output":474201,"cacheRead":80281360,"cacheCreation":2516668,"thinking":64464} busts 15`
  - step: `{"input":464,"output":205136,"cacheRead":43156521,"cacheCreation":1319046,"thinking":29742} busts 7`
- The Details section draws these values (detail-facts.ts:167-168, :180).
- What is wrong: the brief (line 326) asks for every host- or user-visible change with its before and after. "Visible changes, before and after" (O223-report.md:1225-1237) does not name Details. The new numbers are the right ones (a judgment); the finding is the missing report line.
- Failure scenario: the user sees a session's token totals and cache-rewrite count in Details roughly halve after landing, with no booked explanation.

## Proof

P1. The case runs cannot be rerun.
- Place: O223-report.md, the case program and its outputs (C1 to C6, C12, C17 to C20). The scratch files were removed.
- What is wrong: I could not rerun the drawn parts of C1 (head count 2, "2 other changed files not shown", "Commit 1 file"), C17's refusal of a project.yml that is a folder or a symbolic link, C19's Codex rows, or C20. They rest on the report's quoted output and on my reading of the code. The report itself marks C17 and C18's drawing "read, not run".
- Failure scenario: a defect in the drawing of those rows (for example a count of rows rather than paths) would pass unseen until the look at landing.

P2. "Alone it passes" did not reproduce.
- Place: O223-report.md:3, about the git.test.ts timeout: "also times out on a copy of the unchanged tree (6145 ms), and alone it passes".
- What is wrong: run alone in the worktree at load 13.69, it timed out at 7517ms. I could not rerun it on the unchanged tree: ../O223-base has no node_modules, and running there would need a copy (declined).
- Failure scenario: none for the code, given the load. The report's evidence for attributing the timeout to load alone is not reproduced.

P3. The library reading is not quoted from dist/index.js.
- Place: O223-report.md:1203, "The library's 1-hour cache-write key".
- What is wrong: the brief (line 91) asks for the reading to be done in the library's `dist/index.js` and quoted. The report paraphrases it and cites a run on `dist/index.cjs` (report line 851), with no quoted lines. My own run reproduces the pricing (0.234 at 5 minutes, 0.373056 at 1 hour), and dist/index.js:58864-58872 defines `cache_write_1h_tokens` with `price_key: "cache_write_1h_mtok"`. So the conclusion holds; the required quote is missing.

## Standards

none

## Behaviour

B1. A running foreground agent gets no model, tokens or cost from its own transcript until it ends.
- Place: src/lib/server/sessions/stores/agent-usage.ts:143, `if (agent.agentId === '') continue;`. In src/lib/server/sessions/fold.ts:291, `agent.agentId = answer?.agentId ?? '';` runs only when the Agent call's result arrives. A background agent gets its id at launch (background.ts:85); a foreground one does not.
- What is wrong: brief line 102 says "A running agent's figures grow as its file grows", and C21 asks for growing figures while the transcript is still written. The agent's file can be found while it runs: each `subagents/agent-<id>.meta.json` carries the call's `toolUseId` (seen in `.../12d0cdec-.../subagents/*.meta.json`: `"toolUseId":"toolu_01HC8vGdAE7GEGnwAGp4HFpP"`).
- Failure scenario: a foreground agent runs for 40 minutes. Its Agents row shows status and duration with the agentTokens fallback (none until the result), no model from the transcript and no cost. All of them jump in at the end.

B2. "Touched, no change now" can list a changed file while the uncut read is out or has failed.
- Place: src/lib/views/shared/sessions/sections/changes/session-changes.svelte.ts:155-156, `get unchanged(): SessionFile[] { return unchangedFiles(edited, whole); }`. Unlike `count` (:127, `shownListed === null || reading ? undefined`) and `hidden` (:132, `reading ? 0 : ...`), it is not guarded by `reading`.
- What is wrong: when the channel cut a change list at 200 paths, `whole` holds only the cut lists until the uncut read lands. A session file whose change is past the cut is missing from `whole`, so it is counted as unchanged.
- Failure scenario: a repository has 250 changed paths and the session edited three of them, one past the cut. Until the uncut read lands, or for good if it fails, that file is drawn under "Touched, no change now" and missing from the groups, and the head count shows nothing.

## Declined to judge

- Whether the git.test.ts 'refuses each asking action' timeout also happens on the unchanged tree. Settled by running the test from a checkout of e3aef37de with node_modules, which needs `git worktree add` (a git command outside my allowed set) or a copy.
- The builder's "C5 listed twice" first run on the unchanged tree (report line 799) and the C-case first runs in general. Settled only by the removed scratch program, or by `git stash`/checkout of e3aef37de (git commands outside my allowed set).
- Whether `.oculus/project.yml` fails prettier at HEAD as the report says. Settled by `git show HEAD:.oculus/project.yml | npx prettier --stdin-filepath .oculus/project.yml --check`. I judged it out of scope since the file is not changed by the step.
- C10's read back and landing in the UI (a look on a running server, which I may not run on 8790).
- The guarded.md Code lines G69 (guarded.md:289) and G94 (guarded.md:351) still name `src/lib/state/sessions/terminal/commands.svelte.ts`. The brief gives this fix to the orchestrator at landing; this is not a finding of the step.

Usage: a2b2e53cbc3c653d2, claude-opus-5-5, 166559 tokens, 113 tool uses, 17m 52s
