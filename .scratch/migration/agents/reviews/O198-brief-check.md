# Step O198 brief check (on main at d53d49057)

## 1. Names

- `git rev-parse --short HEAD` printed `d53d49057`. The grep for each changed name was run over `src tests config docs README.md utils`, with accounts.ts left out: `for n in FoldAsk UsageFold usageAccounts claudeUsage statusFiles latestWindows liveClaude jsonMap jsonFile claudeAccount claudeCachedUsage newestCodexLimits mergeClaudeWindows fold-worker UsageTranscriptFold; do grep -rn -w "$n" src tests config docs README.md utils | grep -v '^src/lib/server/machine/usage/accounts.ts'; done`.
- Hits inside the write list: watch.ts:25, :26, :96, :97, :105; fold-worker.ts:8, :11, :12; transcripts.ts:20 (a different `claudeUsage` import), :45, :46, :48, :204.
- `src/lib/data/sources/config/local.ts:334` and `:729` are a private `usageAccounts` (a different function). The change does not make them false.
- `src/lib/server/transcripts/usage.ts:107` is the transcript `claudeUsage(record)`, a different function. Not made false.
- `src/lib/server/sessions/stores/customizations.ts:140,246,329,331,333,345` is a private `jsonFile`. Not made false.
- `src/lib/server/machine/threads/held.ts:2` reads "the sessions scan (scan-worker.ts) and the usage fold (usage/fold-worker.ts)". It stays true, but it becomes incomplete once that worker also reads the accounts. held.ts is outside the write list.
- `src/lib/server/machine/usage/refresh.ts:14` reads `import { claudeUsageFetchedAt, isDefaultClaudeDir } from './accounts.ts';` (found by `grep -rn "from './accounts.ts'" src tests`). It becomes false if item 4's split by concern moves either function, and refresh.ts is not in "Paths this step writes".
- `tests/server/sessions/usage-sessions.test.ts:10` imports `UsageTranscriptFold`, and `:69` calls `new UsageTranscriptFold().fold([...` (this is G78's test). The change makes it false if the step changes `fold`'s signature to take the new `FoldAsk`. The file is not in the write list and not in verify item 5.
- The watch.ts head comment sentence the brief quotes is wrapped over two lines, watch.ts:8-9 ("the accounts are read and the" / "payload published on the server's thread when it has answered"). It is in the write list. A one-line `grep -n` of the whole sentence finds nothing because of the wrap.
- Documents: `grep -n -i "usage" docs/HELP.md docs/data-map.md README.md` gives HELP.md:555 ("refreshed every `usage_refresh_min` minutes") and data-map.md:231. Both stay true.
- Diagrams: `grep -rn -i "fold-worker\|usage/accounts\|usage/watch\|usageAccounts\|statusFiles" docs README.md utils config` gives only docs/diagrams/channels.dot:33,337 and channels.svg (usage/watch -> ch usage). That stays true while watch.ts publishes. `grep -n usage docs/diagrams/layer-server.dot` prints nothing.

Findings: (a) refresh.ts:14 imports two functions from accounts.ts, and refresh.ts is not in the write list, so a split of accounts.ts breaks it. The brief should either name refresh.ts or state that these two exports stay in accounts.ts. (b) usage-sessions.test.ts:69 calls `fold(accounts, now)`. The brief should state that `UsageTranscriptFold.fold`'s signature is kept, or add that file to the paths. (c) held.ts:2 becomes incomplete; say whether it is rewritten.

## 2. The step line

- `grep -n '^- O198 ' .scratch/migration/plan.md` gives line 1805.
- Part (1), only the status files of the seven-day window: served by item 1.
- Part (2), the readers named (`claudeAccount`, `claudeCachedUsage`, `statusFiles`, `liveClaude`, `jsonMap`, `newestCodexLimits`) move into the usage worker, which answers with the fold: served by item 2, which also adds `jsonFile`.
- Part (3), no status file in the window gives the cached windows or none: served by item 3 and Case 4.
- The line's Check (a CPU profile over 30 s of a server built from the step's checkout, and a probe of `/api/health` every 100 ms for 90 s, every answer within 150 ms): no requirement or verify item of the brief serves it. Case 1 (event-loop delay under 50 ms in a case-run program) is a stand-in. The brief does not say that the line's check runs at landing, or who runs it.
- Ruling 801 (`grep -n 'Open item 801' .scratch/migration/plan.md` gives line 3842): option 1, the seven-day files only, read in the usage worker. Items 1 and 2 match it.

Findings: the step line's Check has no item in the brief. Name who runs it and where (at landing, by the orchestrator, on a scratch port), or say why Case 1 stands for it.

## 3. Premises

- Status-file counts and sizes. Command: `for d in .claude .claude-work .claude-backup; do ls "$d" | grep -c '\.json$'; du -sh "$d"; done`. Output: `.claude 6340` / `25M`, `.claude-work 6030` / `24M`, `.claude-backup 5220` / `20M`. The brief says 6337, 6027 and 5217. Each folder has grown by 3 files since; the sizes match.
- Recent files. `find ~/.oculus/usage/claude -name '*.json' -mmin -60 | wc -l` printed `19`, which matches.
- Files inside the window (not in the brief). `find <d> -name '*.json' -mmin -10080 | wc -l` printed 873, 796 and 847 (2516 in all), so a rebuild still parses about 2500 files, in the worker.
- Other folders. `ls -a ~/.oculus/usage/claude` also lists `claude-rc`, holding one file from Oct 4. The brief does not mention it; no configured account reads it.
- The writer. `grep -n 'target_dir' utils/claude-usage.sh` printed line 10 as quoted. `grep -rn 'unlink\|rmSync\|rm -' utils/claude-usage.sh src/lib/server/machine/usage` printed only `utils/claude-usage.sh:13:trap 'rm -f "$temporary"' ...`, which removes the temporary file. "Nothing removes them" holds.
- Window lengths. `grep -n windowMinutes src/lib/server/machine/usage/accounts.ts` printed lines 186, 188, 195, 242, 252, 307 and also `514: windowMinutes: value.window_minutes` (Codex). The brief's quote leaves out 514. The claim about the window lengths holds.
- Line numbers, checked by `cat -n` of accounts.ts, watch.ts, held.ts, transcripts.ts and model-sessions.ts:
  - accounts.ts: jsonFile :38, jsonMap :47, tierLabel :74, claudeAccount :144, claudeCachedUsage :161, latestWindows :265-281, statusFiles :315-331, liveClaude :333, claudeUsage :349, the map :378, newestCodexLimits :476, usageAccounts :540.
  - watch.ts: request :98-101, answered :103-116 (the brief says 103-115; the closing `},` is on 116), `let tiers` :90, setTiers :178-182.
  - held.ts `#heard` :105; transcripts.ts `FoldAsk` / `UsageFold` :46-54; pollers.ts:215 `refresherFor: from.usageRefresh.state`; model-sessions.ts UsageRefresher :745, UsageAccount :757-772.
  - All hold.
- `wc -l`: accounts.ts 552, fold-worker.ts 16, watch.ts 193, transcripts.ts 240, held.ts 140, serve.ts 34. The counts the brief gives hold.
- Account file sizes. `ls -l ~/.claude.json ~/.claude-work/.claude.json ~/.claude-backup/.claude.json` printed 241113, 102017 and 192494. The brief gives "240 KB and 102 KB" for three accounts and leaves out `.claude-backup`'s 192 KB.
- Codex. `du -sh ~/.codex/sessions` printed `548M`, which matches. `CODEX_ROLLOUTS_READ = 12` (accounts.ts:446) and `CODEX_TAIL_BYTES = 4 * 1024 * 1024` (:416) hold.
- The refresher. refresh.ts:338-349 `state(account)` returns a `UsageRefresher` for every account, a `down` one when it holds none. It is plain data and holds.
- Callers. `grep -rln "usageAccounts\|latestWindows\|watchUsage\|fold-worker\|newestCodexLimits" tests src` printed exactly the nine files the brief lists. `grep -rln "usage/accounts\|usage/watch\|usage/fold-worker\|usage/transcripts\|threads/held" tests` printed only `tests/server/sessions/usage-sessions.test.ts`. That file exercises `UsageTranscriptFold`, not `usageAccounts`, so "No test exercises usageAccounts, claudeUsage or latestWindows" holds. `ls tests/server/machine/usage` printed only `refresh.test.ts`.
- Guarded. `grep -n -i "usage\|worker\|thread" .scratch/migration/agents/guarded.md` printed lines 9, 44, 294, 296, 430 and 442. The brief names 9, G78 (294/296), G27 (430) and G148 (442) and leaves out line 44. Line 44 is G7's lint comment worker (`comment-worker.mjs`), which is unrelated. The premise holds.
- `ls docs/adr` printed `ls: docs/adr: No such file or directory`. `grep -n standards .agents/plan.yaml` printed `6:standards: [.scratch/migration/agents/spec.md]`. Both hold.
- `sh utils/unused-exports.sh | wc -l` printed `335`, which holds. Its accounts.ts line already lists `claudeAccount, claudeCachedUsage, latestWindows, mergeClaudeWindows, CODEX_TAIL_BYTES, CODEX_ACCOUNT_LIMIT, CODEX_ROLLOUTS_READ, newestCodexLimits`.
- `mergeClaudeWindows`, run through Node: `node -e "import('./src/lib/server/machine/usage/accounts.ts').then(m=>console.log(JSON.stringify(m.mergeClaudeWindows([],[]))))"` printed `[{"name":"five_hour","usedPercent":0,"resetsAt":0,"windowMinutes":300,"observedAt":""}]`. With a cache holding only `seven_day` and `weekly_model`, it printed a zero `five_hour` placeholder first, then the two cached windows. Item 3's "which is the cached windows or none" is therefore wrong; see section 4.
- The brief names no worktree path, no base copy and no file holding the base's unused-exports lines. spec.md "Where you work" says the brief names a base copy, and verify item 6 needs the base's lines to find each added line. `grep -n -i "worktree\|base copy" .scratch/migration/agents/briefs/O198.md` finds only "the root of the worktree" (line 111). The O197 brief, by contrast, names `.agents/worktrees/migration-O197-base/unused-exports.txt` (O197.md:235).

Findings: (a) Item 3 and Case 4 misstate what `mergeClaudeWindows` gives: with no cache it gives one zero `five_hour` placeholder. (b) No base copy and no base unused-exports file is named. (c) The file counts are 3 higher each, and `.claude-backup`'s 192 KB account file is left out (small, no decision rests on either).

## 4. Cases and checks

- Case 1: consistent with spec.md, since a case-run program under `.agents/scratch/` and reading the user's folders are allowed. The comparison "the times of the files allowing" is loose: it compares two runs over two trees at two moments while sessions write. Within one program over one snapshot, the two builds can be compared exactly.
- Case 2: consistent. The case does not say that the account dir must be a scratch folder with no `.claude.json`. Otherwise the real cache may win `mergeClaudeWindows` on `observedAt`.
- Case 3: consistent.
- Case 4: inconsistent with the code. "With no cached usage either: no windows" is false: the result is one `five_hour` window with `usedPercent: 0, resetsAt: 0, observedAt: ''` (node run above). "The account's windows are the cached ones" is right only when the cache holds `five_hour`; otherwise the placeholder comes first. This is the case the builder would have to stop on at its first run.
- Cases 5, 6 and 7: consistent. Case 6 matches jsonMap (accounts.ts:47-50) and `claudeStatusShape.safeParse` on an array.
- Case 8: consistent.
- Case 9: "one with none carries no refresher key". In production `refresherFor` always returns a refresher (refresh.ts:338-349), so "none" exists only when `options.refresherFor` is absent, or for a Codex account (accounts.ts:521-538 never calls it). The case should name those two inputs.
- Case 10: consistent.
- Case 11: consistent. It cites "as held.ts says", a file the step does not change, but the case is run through watch.ts's `close`, which the step changes. This is the one case that points at an unchanged place, and it asks for a run, not an explanation.
- spec.md "What every package obeys" asks for every asynchronous path to be covered "in flight, after close, and superseded by a later one". Cases 8 and 11 cover in flight and after close. No case covers a rebuild asked while one is out (the joined waiting request). Item 2's own sub-bullet ("a rebuild that waited reads what holds when it starts") has no case.
- Verify 1 to 4: consistent with spec.md "Verify before you report".
- Verify 5 (`npx vitest run tests/server/machine/usage tests/server/root`) leaves out `tests/server/sessions/usage-sessions.test.ts`. That file exercises `UsageTranscriptFold` in transcripts.ts, a file the step writes. spec.md counts "the tests that exercise the files it changes". The files under `tests/server/root` reach the watcher only through `inert-context.ts:56` `watchUsage: () => inert()`, and `grep -rn "watchUsage\b\|startUsage" tests` finds only that line, so no test in verify 5 runs the changed rebuild.
- Verify 6: needs the base's lines, which the brief does not name (section 3).
- Verify 7: consistent.
- The report part "the cases' first run ... each with the command or the reading that checked it and its output" leaves out the case-run program's source. spec.md requires it to be quoted ("has its source and its output quoted in the report"). spec.md governs, so this is small.

Findings: Case 4's second half and item 3 are wrong; Case 9 needs restating; no superseded-request case; verify 5 lacks usage-sessions.test.ts; the report shape leaves out the program source.

## 5. The question

The goal: a rebuild holds the server's thread for no file read and reads only the status files within the longest window, with the same payload.

- Item 1: yes. Its words "not opened and not parsed" are right, but nothing observes them. A filter applied after `jsonMap` parses every file meets every case. The phrase "or placed beside them" also lets the 10080 literal at accounts.ts:188, :195 and :252 drift from the bound, which goes against its own "cannot drift".
- Item 2: yes. "answered ... read no file" is checked only by Case 1's delay bound. A main-thread read left in place, such as the 240 KB account file parse, passes under 50 ms.
- Item 3: yes. It is checked by Case 4, whose expected result is wrong, so a correct build fails the case and a wrong one could be argued through.
- Item 4: yes. It is a constraint on paths and proves nothing about the goal.
- Case 1: yes. A worker that parses every file (no window) meets "under 50 ms", and small main-thread reads meet it too. The compare "the times of the files allowing" admits differences without a rule. To end this, the program could print the worker's account-read time and the number of status files parsed (about 17,600 against 2,516 here), and compare both builds over one snapshot.
- Case 2: yes. It holds on the unchanged tree, so it guards against a bound that is too tight; it does not test the goal.
- Case 3: yes. It passes with a filter after the parse.
- Case 4: yes for the same reason; and its second expectation is wrong.
- Cases 5 to 11: yes. Each is a regression guard that holds on the unchanged tree.
- Verify 1 to 6: yes, these are style, type and export checks. Verify 7: as the cases.
- The step line's check: yes. The 30 s profile does not require a rebuild inside the 30 s (only the probe says "while a Claude session works"), so a profile with no rebuild shows no time trivially. Neither part tests the window (part 1) or that the payload is the same.

Findings: nothing in the brief observes the window filter before the parse, or the absence of reads on the main thread. Case 1 should print the parsed-file count and the worker read time, or a check should read that `answered`'s call tree imports no `node:fs` reader.

## 6. Implied inputs

- A status file whose mtime is in the future (`find ~/.oculus/usage/claude -name '*.json' -newermt "$(date -v+1M ...)" | wc -l` printed `0` here). `now - mtimeMs` is negative, so the file is inside the window and live, as on the unchanged tree. Not in Cases. Expected: read and shown live, as today.
- An account dir that is a symlink. The usage folder is `basename(account.dir)` of the link's name, and the script uses the basename of `CLAUDE_CONFIG_DIR` as typed; `claudeAccountFile` resolves `realpathSync`, now in the worker. Not in Cases. Expected: the same folder and account file as today.
- Two accounts sharing a basename (for example `/a/.claude` and `/b/.claude`). Both read one usage folder. Not in Cases. Expected: both rows carry that folder's windows and live sessions, as today, whether the worker lists the folder once or twice.
- A worker answer arriving after `setTiers`: Case 8 holds it. Expected: new labels.
- An answer that cannot be cloned (a Map, a class, a function such as `refresherFor` slipped in). serve.ts:32's `port.postMessage` throws in the worker, the thread dies, and held.ts `#lost` fails the run. Not in Cases. Expected: the shape survives `structuredClone` with an equal JSON result; a failure gives one `failed` line and no publish.
- The fold's first run reading the week of transcripts while the accounts are needed. On the unchanged tree the accounts are read after the fold answers. Whether the worker reads the accounts before or after the fold is not stated. Read before a long first fold, the published accounts are older than today's by the fold's duration. Not in Cases. Expected: the brief should say to read after the fold, which is today's timing.
- The fold failing while the accounts read fine: Case 10 holds it. Expected: no publish, as today.
- An account read throwing in the worker while the fold succeeds. Today a throw in `answered` reaches `failed` through held.ts `#end`. Not in Cases. Expected: one `failed` line and no publish.
- In-window files that hold no window of a name (for example no `seven_day`) while an older file holds one. Today the older file's past window shows; after the change the cache or the placeholder shows. Not in Cases. Case 1's compare may meet it. Expected: the cache or the placeholder, which the report should name as a visible difference.
- A file at exactly 10080 minutes (decision 1, inclusive). Case 3 tests plus and minus one minute only. Expected: included.
- A rebuild asked while one is out, which joins the waiting request. Not in Cases (section 4). Expected: one more publish, its ask made when it starts.
- A Codex account and `refresherFor`. Case 9 does not hold it. Expected: no `refresher` key.

Findings: the ordering of the account reads relative to the fold, an answer that cannot be cloned, the superseded request, and the stale-window difference are not in Cases.

## 7. ADRs

- `ls docs/adr` printed `ls: docs/adr: No such file or directory`. There is no record.

Findings: none.

## 8. Dictated text

- `grep -n '"' .scratch/migration/agents/briefs/O198.md` finds quoted text at lines 12, 19, 20, 33, 39, 78, 103, 115, 119, 127, 129 and 130.
- Line 127: "Everything in the brief is done" is the dictated first line of the report file. It holds.
- Line 125: `<tab>`, `<em dash>` are the notation for quoted characters. It holds.
- Line 33's quoted sentence is the existing watch.ts:8-9 text to be rewritten, not text to write. Lines 19, 20 and 115 are commands. The rest are cross-references.
- The brief dictates no comment words for the window constant; it says what its name and doc comment must say.
- `LC_ALL=C grep -c '[^ -~]' .scratch/migration/agents/briefs/O198.md` printed `0`.

Findings: none.

## Declined to judge

- The CPU profile (7530 of 30299 ms, 7014 ms in `readFileUtf8`), the `/api/health` probe waits (1975, 1808, 3668 ms; 1907 to 7303 ms) and the timing of `newestCodexLimits` at 5 to 7 ms were measured by the orchestrator. I cannot rerun them, and no request was sent to 8787 or 8790.
- Whether the Usage view must be looked at on landing for the placeholder or stale-window difference is the orchestrator's call under spec.md's look rule.

Agent usage: a9102dd4a2d36e242, claude-opus-5-5, 155047 tokens, 34 tool uses, 6m 22s.

## Closed (the session's change to the brief for every finding above, made before the preparation commit)

- 1 (a) refresh.ts's imports: "What to build" item 4 now says `claudeUsageFetchedAt` and `isDefaultClaudeDir` stay exported from `accounts.ts`, so `refresh.ts` is unchanged.
- 1 (b) `UsageTranscriptFold.fold`: item 4 now says its signature `fold(accounts, now, ended)` is kept; `tests/server/sessions/usage-sessions.test.ts` is added to verify 5.
- 1 (c) held.ts:2: `held.ts` is added to "Paths this step writes" for its head comment only, and item 2 requires that comment to say the usage worker also reads the accounts.
- 2 the step line's Check: a new item 5 of "What to build" says the orchestrator runs it at landing on a scratch server from the landed checkout reading this machine's usage folders, with at least one rebuild forced inside the profiled 30 s by a write to a status folder of the scratch copy, and that Case 1 is the builder's measure of the same goal.
- 3 (a) `mergeClaudeWindows`: item 3 and Case 4 now say the windows are what `mergeClaudeWindows` gives from the cached windows alone, which puts a zero `five_hour` window first when the cache holds none, as today with no status file.
- 3 (b) the base copy: "What is on the tree" names `.agents/worktrees/migration-O198-base/unused-exports.txt`, written by the session at the worktree's creation from the base's `sh utils/unused-exports.sh`, and verify 6 compares against it.
- 3 (c) the counts: the brief now gives both counts (6337/6027/5217 at the orchestrator's count, 6340/6030/5220 at the brief check), the 2516 files inside the window, and `.claude-backup`'s 192 KB account file.
- 4 Case 2: now uses a scratch account dir with no `.claude.json`.
- 4 Case 4: rewritten as 3 (a).
- 4 Case 9: restated with its two inputs, an account when `options.refresherFor` is absent and a Codex account, each carrying no `refresher` key.
- 4 the superseded request: new Case 12, a rebuild asked while one is out joins the waiting request, and the publish after it is built from an ask made when it starts.
- 4 verify 5: `tests/server/sessions/usage-sessions.test.ts` added.
- 4 the program's source: the report shape now asks for each case-run program's source with its output.
- 5 the window before the parse, and no read on the main thread: Case 1 now prints, for both builds over one snapshot of the folders, the number of status files parsed (counted where `jsonFile` reads) and the worker's account-read time, and expects about 17,600 parsed on the unchanged tree against the files inside the window after; a new verify item 8 reads `answered`'s call tree after the change and lists every function it calls, none of them a `node:fs` reader. Item 1 now requires every `10080` window length of `accounts.ts` to use the one constant.
- 6 implied inputs: new Cases 13 to 19: a status file with a future time (read, live, as today); an account dir that is a symlink (the same folder and account file as today); two accounts sharing a basename (both rows carry that folder's windows, as today); the answer cloned (a `structuredClone` of the worker's answer equals it by JSON); the accounts read after the fold within the same request, so their time is today's; an account read that throws in the worker (one `failed` line, no publish); a file at exactly 10080 minutes (included). The stale-window difference (an older file's past window shown today, the cache or the placeholder after) is required as a named visible difference in the report.
