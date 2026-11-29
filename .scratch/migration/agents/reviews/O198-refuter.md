# Step O198 refuter report (on /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O198, base 9da7bce2d)

A page this report cites (the rules file, a standard, a skill's text) is named with its section, never with a line number, since a page's lines move and a section's name does not. A finding in code keeps its `file:line`.

The report is written in the rules file's character set. A character outside it in a quoted line is written by its name in angle brackets, such as `<tab>` or `<em dash>`.

## Verification (rerun by the reviewer)

Every command was run from the worktree root unless a subfolder is named.

```
$ git status --short
 M src/lib/server/machine/threads/held.ts
 M src/lib/server/machine/usage/accounts.ts
 M src/lib/server/machine/usage/fold-worker.ts
 M src/lib/server/machine/usage/transcripts.ts
 M src/lib/server/machine/usage/watch.ts
?? .scratch/migration/agents/briefs/O198-cases.md
?? .scratch/migration/agents/reviews/O198-report.md

Verify 1: nice -n 10 npx prettier --check src/lib/server/machine/usage src/lib/server/root/process/context/dependencies.ts src/lib/server/root/watch/pollers.ts tests/server/root/inert-context.ts src/lib/server/machine/threads/held.ts
Checking formatting...
All matched files use Prettier code style!
exit 0

Verify 2: nice -n 10 npx eslint <the same paths>
(no output) eslint exit 0

Verify 3: LC_ALL=C perl -ne '<the gate of spec.md>' src/lib/server/machine/threads/held.ts src/lib/server/machine/usage/accounts.ts src/lib/server/machine/usage/fold-worker.ts src/lib/server/machine/usage/transcripts.ts src/lib/server/machine/usage/watch.ts .scratch/migration/agents/reviews/O198-report.md
(no output) ascii exit 0

Verify 4: nice -n 10 npm run check
1795980041113 COMPLETED 4690 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS

Verify 5: env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=4 --reporter=dot tests/server/machine/usage tests/server/root tests/server/sessions/usage-sessions.test.ts
 Test Files  16 passed (16)
      Tests  119 passed (119)

Verify 6: diff .agents/worktrees/migration-O198-base/unused-exports.txt <(sh utils/unused-exports.sh)   (base list and today's: 335 lines each)
88c88
< src/lib/server/machine/usage/accounts.ts: claudeAccount, claudeCachedUsage, latestWindows, mergeClaudeWindows, CODEX_TAIL_BYTES, CODEX_ACCOUNT_LIMIT, CODEX_ROLLOUTS_READ, newestCodexLimits
---
> src/lib/server/machine/usage/accounts.ts: claudeAccount, claudeCachedUsage, latestWindows, mergeClaudeWindows, CODEX_TAIL_BYTES, CODEX_ACCOUNT_LIMIT, CODEX_ROLLOUTS_READ, newestCodexLimits, readUsageAccounts
(the one added name is imported by fold-worker.ts:13, a file knip does not reach because held.ts loads it by path; the base list's UsageTranscriptFold line, transcripts.ts, is there for the same reason)

Verify 7 (Case 1, read only, over the live folders, one fixed now):
  from src/lib/server/machine/usage: base = `git show 9da7bce2d:src/lib/server/machine/usage/accounts.ts` piped to `node --input-type=module-typescript` with a call of `usageAccounts(accts, {}, root, now)` appended; changed = `node --input-type=module -e` importing accounts.ts and calling `joinUsageAccounts(readUsageAccounts(accts, root, now), accts, {}, undefined)`; `readFileSync` of a `.json` under `/.oculus/usage/` counted through `syncBuiltinESMExports`; email and organisation hashed; `diff <(base) <(changed)`:
NOW 1795980248256
clone equal true
parsed 2518 in 592 ms      (changed)
parsed 17621 in 3015 ms    (base)
3c3
< .claude window {"name":"five_hour","usedPercent":6,"resetsAt":1793407800,"windowMinutes":300,"observedAt":"2026-10-30T23:27:37.359Z"}
---
> .claude window {"name":"five_hour","usedPercent":0,"resetsAt":0,"windowMinutes":300,"observedAt":""}
diff exit 1
  (the key-order lines, every other window, live and field line of the three accounts are equal)

ls <folder> | grep -c '\.json$' and find <folder> -name '*.json' -mmin -10080 | wc -l:
.claude all 6344 window 873
.claude-work all 6034 window 797
.claude-backup all 5224 window 848
  (873 + 797 + 848 = 2518, the changed tree's parse count; 17602 + 19 live re-reads = 17621, the base's)

Verify 7 (Case 1, the server thread's delay): `node -e` with `watchUsage` from the worktree over usage root ~/.oculus/usage/claude, account dirs /nonexistent-review-dir/<name> (so no transcripts and no account file), stub hub, monitorEventLoopDelay resolution 10:
rebuild 1 max delay ms 11 wall ms 359 publishes 2
rebuild 2 max delay ms 11 wall ms 360 publishes 3
rebuild 3 max delay ms 11 wall ms 366 publishes 4
rebuild 4 max delay ms 11 wall ms 374 publishes 5
rebuild 5 max delay ms 11 wall ms 390 publishes 6
errors 0

Verify 7 (Cases 3, 13, 19, 5, read only, real files of ~/.oculus/usage/claude/.claude with a shifted now; `node --input-type=module -e` over readUsageAccounts, counting the reads of each path):
exactly exact float true file read true reads 1
plus 1 ms exact float false file read false reads 0
minus 1 min exact float true file read true reads 2
plus 1 min exact float false file read false reads 0
exactly exact float true file read true reads 3173
plus 1 ms exact float false file read false reads 3172
minus 1 min exact float true file read true reads 3173
plus 1 min exact float false file read false reads 3172
future file (now 1 h before newest write): read true
missing folder [{"name":"five_hour","usedPercent":0,"resetsAt":0,"windowMinutes":300,"observedAt":""}] []

Verify 8: read function by function (below, under item 2); greps:
$ grep -n "Sync\|from 'node:fs'" src/lib/server/core/channels.ts src/lib/data/accounts/connect.ts
(no output) exit 1
$ grep -rn "readUsageAccounts\|joinUsageAccounts" src tests   (code lines)
src/lib/server/machine/usage/watch.ts:29 / :114 (joinUsageAccounts)
src/lib/server/machine/usage/fold-worker.ts:13 / :21 (readUsageAccounts)
src/lib/server/machine/usage/accounts.ts:565 / :580 (definitions)

Evidence the builder's report quotes, rerun:
$ grep -rn '10080' src tests config docs README.md
src/lib/server/machine/usage/accounts.ts:53:const LONGEST_WINDOW_MINUTES = 10080;
$ git diff 9da7bce2d | grep '^+' | grep -v '^+++' | grep -niE "before|used to|no longer|still|always has been|always had|as before|previously|the step adds|after this package|O1[0-9][0-9]|20[0-9][0-9]-"
exit 1 (nothing)
$ grep -rnE "accounts\.(push|splice|length = |sort\()" src/lib
exit 1 (nothing)
$ grep -rniE "\.oculus/usage|status-line|five.hour|seven.day|usage worker|usage channel" docs README.md
exit 1 (nothing)
$ grep -rnE "usage/claude|claude-usage\.sh|status line|statusline" docs README.md config/text
config/text/server.yml:1 and config/text/views/system/machine/usage.yml:23 (both still true)
$ grep -rnE 'usageAccounts|jsonMap|UsageFold\b|createFold|claudeUsage\b|codexUsage|FoldAsk|FoldAnswer|readUsageAccounts|joinUsageAccounts|AccountRead\b|LIVE_MS|LONGEST_WINDOW' src tests config docs README.md
only the new names in the five changed files, `local.ts:334` (its own private usageAccounts), transcripts/usage.ts's own claudeUsage/codexUsage, search.ts's own createFold; no stale reference
comment wrap check (awk: a comment line whose next comment line's first word would fit within 100): only accounts.ts:120 (an unchanged base comment)
$ ls .agents/scratch
ls: .agents/scratch: No such file or directory
$ wc -l: accounts.ts 604, fold-worker.ts 25, transcripts.ts 247, watch.ts 201, held.ts 141; ls src/lib/server/machine/usage | wc -l: 6
```

The sorted form of verify 6 left one file at `/private/tmp/claude-502/-Users-axelfaes-workspace-oculus/eaf75127-f2d6-464b-819a-ddbff0bc93ed/scratchpad/ue-now.txt` (the knip list); nothing was written in the worktree or the user's data.

## Verdicts

Items of the brief's "What to build", in its numbering:

- 1: holds. `statusFiles` (accounts.ts:334-352) stats each `.json`, then filters `now - file.mtimeMs <= window` at :347, and only the filtered list reaches `jsonFile` at :381, so the window filter runs before any parse; `LONGEST_WINDOW_MINUTES` (:49-53) has a doc comment naming it the longest window `latestWindows` keeps and is used at :203, :210, :267 and :335; `grep -rn 10080` prints only :53. Parse count 2518 equals the files inside the window (rerun above); the bound is inclusive and a file 1 ms past it is not read.
- 2: holds. `answered` (watch.ts:112-124) calls `joinUsageAccounts` (accounts.ts:580-604: a map, `hubMark` connect.ts:33-35 an object spread, `tierLabel` :89-91 a lookup, `refresherFor` = `from.usageRefresh.state` pollers.ts:215 = refresh.ts:338-350, a `Map.get` and a spread or a default built with `iso`), `new Date(...).toISOString()` and `Hub.publish` (channels.ts:231-236); none reads a file. Every `node:fs` reader of accounts.ts is reached only through `readUsageAccounts`, called only at fold-worker.ts:21, after `await transcripts.fold(...)` (:20) in the same request that serve.ts:18-24 catches. `asked` is set only in `request` (watch.ts:107-110), which `HeldWorker.#start` calls as a run starts; `#end` (held.ts:128-140) tells the running run's answer before it starts the waiting one, and only one run is out at a time, so `asked.accounts` always belongs to the run being answered, a joined waiting request included; after `close`, `#worker` is null and `#heard` is never reached (held.ts:95-96), so no answer is joined. Clone: `structuredClone` of the real reads equals them by `JSON.stringify`. Head comments of fold-worker.ts, watch.ts:7-13 and held.ts:1-4 are rewritten and true.
- 3: holds. With no status file in the window, `files` is empty, `latestWindows([])` is `[]` and the row's windows are `mergeClaudeWindows(cached.windows, [])`, `live` empty (accounts.ts:379-406); the real `.claude` account shows exactly this (zero `five_hour` first).
- 4: holds. `claudeUsageFetchedAt` (:171) and `isDefaultClaudeDir` (:97) stay exported; `refresh.ts` and `tests/server/sessions/usage-sessions.test.ts` are not in `git status --short`; `UsageTranscriptFold.fold` (transcripts.ts:207-211) keeps its signature; `serve.ts`, `dependencies.ts`, `pollers.ts`, `inert-context.ts` are unchanged; held.ts changes in its head comment only; accounts.ts is 604 lines.
- 5: not applicable to this review; it is the orchestrator's at landing.

Cases of the brief's "Cases":

- Case 1: met. Rerun read only: 17621 parses and about 3.0 s of reads on the base against 2518 parses (the files inside the window) and 592 ms in the worker after the change; main-thread max delay 11 ms over five rebuilds through `watchUsage`; the only difference over the same files and the same `now` is `.claude`'s `five_hour` window, as the report names.
- Case 2: met, by reading (a file inside the window is parsed and `claudeWindows` keeps its `seven_day`) and the shifted-now run (a file 1 minute inside the bound is read).
- Case 3: met. Shifted-now run: the file at the bound minus 1 minute is read, at plus 1 minute it is not; the window then comes from the read file only.
- Case 4: met, by reading items 3's path; the real `.claude` row gives the zero `five_hour` window first.
- Case 5: met. A missing folder gives the zero `five_hour` window and `[]` live (run above); `statusFiles` catches the `readdirSync`.
- Case 6: met, by reading: a non-JSON file gives `jsonFile` null, an array gives `isMap` false and `claudeStatusShape` refuses both, so both are skipped as at the base.
- Case 7: met, by reading: `codexRead` and the join give the base's keys in the base's order (no `fetchedAt`, `tierLabel` from `limits.plan_type`).
- Case 8: met, by reading: `answered` reads the closure's `tiers` at the answer (watch.ts:117).
- Case 9: met, by reading: the refresher is asked only for `read.tool === 'claude'` and the key is set only when it is defined (accounts.ts:587, :601).
- Case 10: met, by reading: a rejection inside `work` becomes `{ id, error }` (serve.ts:21-22), which `#heard` hands to `failed` (held.ts:110), one `console.error` line and no publish.
- Case 11: met, by reading: `close` nulls `#worker` (held.ts:74), and `#heard` is gated on it.
- Case 12: met under ruling 2: the waiting request's `request` runs when it starts, so its publish carries the `now` and the accounts of that moment; named under the report's visible changes.
- Case 13: met. A file whose time is ahead of `now` is read (run above) and passes the live filter (`now - mtimeMs` negative).
- Case 14: met, by reading: `basename(account.dir)` and `claudeAccountFile(account.dir)` are the base's expressions.
- Case 15: met, by reading: each account reads `join(usageRoot, basename(dir))` on its own.
- Case 16: met: `structuredClone` of the real reads equals them by `JSON.stringify` (`clone equal true`); the fold part is the base's plain rows.
- Case 17: met, by reading fold-worker.ts:19-21 (the reads follow the awaited fold in one request).
- Case 18: met under ruling 1, by reading fold-worker.ts:19-22 inside serve.ts:18-24 and Case 10's path; a folder at the account file's path is caught by `jsonFile` and publishes the defaults, as at the base.
- Case 19: met. A file at exactly 10080 minutes is read (`exactly ... file read true`).

## 1. Spec

None.

## 2. Proof

- `.scratch/migration/agents/reviews/O198-report.md`, section "Host- or user-visible changes, before and after": "What the view draws for that zero window (`resetsAt` 0) was not verified here."; what is wrong: the report gives the before and after as payload values and leaves what the view draws as not verified, while the code settles it by reading: `windowText` (src/lib/views/system/machine/usage/Usage.svelte:118-127) answers `t('usage.no_window')` for a `five_hour` window with `observedAt === ''` and `resetsAt === 0`, and otherwise `'{0}% | {1}'` with `resets in {0}` and a duration clamped at 0 (`config/text/views/system/machine/usage.yml:16, 24, 45, 51`). So before: the `.claude` account's 5 hour meter at 6 %, green (`tone`, :94-99, no severity, under 75), text "6% | resets in 0m"; after: the meter empty, text "no window open". The look on landing is read against this section (rules file, "What every package obeys", the before-and-after rule); failure scenario: the orchestrator opens the Usage view at landing with only "the zero 5-hour window" to compare against and cannot tell whether "no window open" is the expected drawing or a fault; verdict: no item or case made unmet; the landing report should carry the before and after above.

## 3. Standards

- `.scratch/migration/agents/reviews/O198-report.md`, section "Limitations and sharp edges": "The case runs used one inline `python3` program to edit the scratch file `.agents/scratch/cases/cases.mjs`"; what is wrong: the rules file ("What every package obeys", the case-run program rule) makes an inline `python3` that changes a file a script needing the approval the brief names, and the brief ("Paths this step writes") names none; failure scenario: none on the diff, since the file it changed was a scratch case program removed before the report and the report names it; verdict: none.

## 4. Behaviour

- `src/lib/server/machine/usage/fold-worker.ts:19-21`: "const fold = await transcripts.fold(accounts, now, ended);\n        return { fold, accounts: readUsageAccounts(accounts, usageRoot, now) };"; what is wrong: when `close` sends the word to end, `ended` is aborted and the fold stops at its next read, yet the account reads still run whole (about 0.6 s and 2518 parses on this machine, rerun above) in a thread whose answer is never told; held.ts:14-16 says "a reader that yields between its reads stops at the next one", and the report states this as a limitation where a one-line guard (`ended.aborted` checked before `readUsageAccounts`, the answer then never told since only `close` aborts `ended`) ends it; failure scenario: a context reload or a server close during a rebuild leaves the old worker parsing the status folders for most of a second beside the new watcher's worker; no publish results (Case 11 holds); verdict: no item or case made unmet; small enough to fix at landing.

## Declined to judge

- Item 5 (the CPU profile and the `/api/health` probe at landing): it needs a scratch server and an inspector, which this review does not start, and the brief gives it to the orchestrator.
- The builder's first-run figures on the base for Cases 2 to 19 (the synthetic-fixture runs): the case-run programs are gone, and the rules file ("Where you work", "What every package obeys") gives the case-run program to the builder and names no reviewer program, so none was written; Cases 2, 4, 6 to 12, 14 to 18 are judged by reading and Cases 1, 3, 5, 13, 16, 19 by read-only `node -e` runs over the real folders, as quoted.
- Whether the worktree's head equals 9da7bce2d beyond what `git diff 9da7bce2d` shows: it would need a git command outside the three allowed.

Reviewer usage: a191e63f2d17e8716, claude-opus-5-5, 178733 tokens, 39 tool uses, 11m 22s.

## Closed

- Proof, the drawing of the zero window: closed at landing; the landing report carries the before and after the reviewer read from `Usage.svelte:118-127` (before: the `.claude` account's 5 hour meter at 6 %, "6% | resets in 0m"; after: empty, "no window open"), and the look at landing checks the Usage view against it.
- Standards, the inline python3 edit of a scratch case program: closed without a change. The edited file was a scratch case program, removed before the report and in no diff; every case it served is reproduced by this review's own runs or reading (Case 12 by reading), so no result of it is used.
- Behaviour, the account reads after `close`: fixed at landing inside item 2, `fold-worker.ts` returning before `readUsageAccounts` when `ended` is aborted; no repair round, since the fix is one guard inside the brief.
