# Step O239 refuted

## Verification lines

1. `npm run diagrams` was not run, since it rewrites files. Instead, `git status --short` lists the same eight files under docs/diagrams (layers, layer-server, layer-state, layer-views, each .dot and .svg) after all my runs. `tests/checks/diagrams/diagrams.test.ts`, whose case is "are what the source gives now, each file byte for byte", passes when run alone (below).
2. The brief's vitest line: `Test Files  4 failed | 261 passed (265)`, `Tests  5 failed | 3724 passed (3729)`.
   - Each of the five is `Error: Test timed out in 5000ms.`: diagrams.test.ts twice, palette.test.ts, catalog-file-keys.test.ts, history.test.ts.
   - Those four files alone with `--testTimeout 180000 --hookTimeout 180000`: `Test Files  4 passed (4)`, `Tests  55 passed (55)`.
   - `tests/shell/panes/floats tests/server/sessions/names` alone, verbose: `Test Files  3 passed (3)`, `Tests  28 passed (28)`.
3. `grep -rl state-server tests`: the float test and four files under tests/state/workbench, all inside check 2 and not among its failures.
4. `All matched files use Prettier code style!` (with `--ignore-unknown`).
5. eslint: no output, exit 0.
6. `COMPLETED 5005 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`
7. ASCII gate: nothing printed. Added lines of docs/HELP.md and docs/apps.md outside ASCII: 0.
8. `322`
9. `ls: tests/server/sessions/overrides.test.ts: No such file or directory`; `overrides.test.ts`, `transcript-name.test.ts`.
10. `src/lib/server/machine/usage/refresh.ts:96:const USAGE_SETTINGS = JSON.stringify({ remoteControlAtStartup: false });`

The report's programs `usage-start.ts`, `keeper-cases.ts` and `route-cases.ts` were rerun from a `mktemp -d` folder, since removed. Their output is the report's, but for ids that follow from the scratch path. "My run" below means a program of mine over the report's `fake-tmux.ts`, in that same folder.

## Verdicts per item

- 1: holds. Rerun of cases 1 and 2; `accountCommand` in usage/command.ts is shared; the setting is named in refresh.ts only.
- 2: holds. transcript-name.test.ts compares whole files as bytes.
- 3: holds. The eight float-window cases pass. `restore` only frees the float, and `goesBack` is true only for a float's page.
- 4: holds. The move changes imports only (`diff` of the old and new file).
- 5: violated. Behaviour 1, 2, 3 and 4.
- 6: holds. Case 24 rerun; `usage/remote` is closed to apps.
- 7: violated, only for a served folder whose path holds a tab. Behaviour 6.
- 8: holds. The parts, dot, indent, failure line and compact glyph buttons are those of Account.svelte and Live HPC (Cluster.svelte `.said`, ClusterTree.svelte `dismiss`).
- 9: violated. The new HELP line is false in the scenario of Behaviour 1.
- 10: holds. Both entries are in the file's form, G182 is the highest, and `grep -no` finds the moved name at line 93 twice and line 130 once.

## Verdicts per case

- 1, 2: met (rerun).
- 3 to 10: met (the 18 passing rows of transcript-name.test.ts).
- 11 to 17: met (float-window.client.test.ts, read and run).
- 18 to 23: met, over the tmux stand-in (rerun).
- 24: met (rerun).
- 25: met for the server's part (rerun). The page's part is met by reading `terminalsReader`, `runningOf` and `attachable`.
- 26: met by reading RemoteFolders.svelte, TreeItem.svelte and TreeView.svelte. The report's mounted run was not repeated (see Declined to judge).

## Spec

1. The brief's item 5 and ruling 1007 Q2 (a) ("a folder stays connected until Disconnect is pressed") pull apart when the open workspace changes. The step built "a folder whose account leaves the settings has its session ended" literally. It does not name in the report that "the settings" are those of the hubs now open. The consequence is Behaviour 1. The report's judgment call 1 mentions another Oculus only as the reason a refresh leaves such servers; it does not say that building the keeper ends them.

## Proof

1. Report, judgment call 2: "so nothing is served without a row". My run disproves it (Behaviour 2): one session served, no row, after two refreshes.
2. Report, "Visible changes" and judgment call 11: "a refused Add: after, a line under the rows". `RemoteFolders.svelte:126-129` draws it above the rows, directly under the heading: `{#if addRefused !== ''}<li class="said" ...>` comes before `{#each folders as one}`. The look at landing is read against this section, so it would look in the wrong place. The placement in the code matches Live HPC; the report's sentence is what is wrong.

## Standards

1. `src/lib/server/machine/usage/remote/keeper.ts:45-49`: "Another Oculus holds it for as long as a Disconnect takes, which is its wait for Claude and a few commands, so a turn waits twice that."
   - False: `settle` (237-242) stops every session not kept, one after another, under one hold of the lock, each up to `STOP_WAIT_MS`. Presses of the same Oculus queue on the lock too.
   - The wait drawn from this comment is what fails in Behaviour 3. Item 5.
2. `keeper.ts:252`: "one that does not get the lock is left to the next refresh". False for the turn at 302-305, whose condition no refresh repeats (311-314 keeps every entry). The head comment at 8-10, "so no folder is served without a row that says so", is false for the same reason. Item 5.

## Behaviour

1. **Opening another workspace, or starting a second Oculus on another hub, ends the reader's connected folders.** Items 5 and 9.
   - `keeper.ts:302-305`:
     ```
     void turn(
         (entry) => accountOf(entry) !== undefined,
         () => false
     );
     ```
   - `accounts` is joined from the `.oculus/local.yml` of the hubs of the open workspace (`src/lib/data/sources/config/machine.ts:1-6, 173-184`). A move of the workspace or of its hubs runs `reloadLocal`, which builds `usageRefresh` again (`root/context.ts`, `unfollowWorkspace`; `root/watch/local.ts` `BUILT_FROM`).
   - Scenario A: research-hub is connected with two phone sessions running, and the reader opens a folder or workspace whose hubs list no such account. The new keeper sends Ctrl+C to the server and kills its tmux session. The sessions end with no question, no row and no message. The folder comes back only when a workspace with the account is opened again.
   - Scenario B: a second Oculus sharing the state folder, opened on a hub without that account row, ends the first one's folders at its start. The first starts them again at its next refresh.
   - Evidence: my run and the report's own case 18 ("work left the settings") both show the session gone when the keeper is built without the account. The path from a workspace move to that build is by reading.
   - HELP.md's new line "A folder stays connected until you press Disconnect, also while Oculus is closed" is then false.

2. **A server whose account left the settings can stay served for good, with no row.** Item 5.
   - The ending above runs once, when the keeper is built. It does nothing when `list-sessions` fails (`settle`, line 235: `if (entries === null || sessions === null) return;`), when the lock is not had in 20 s, or when the stop fails (only `console.error`, 239-241). `renew` keeps every entry of the record (`() => true`, line 312), so no later turn ends it. The account is not drawn, so there is no Disconnect.
   - My run, with the list failing once while the keeper was built: `B, list failed at build, two refreshes later: sessions [ 'oculus-1ebe35-claude' ] rows gmail 0`.
   - The reader's folder stays open to the phone while the Usage view shows nothing.

3. **A press is refused with a false reason when several folders are disconnected in a row.** Item 5.
   - `LOCK_WAITS.waitMs` is 20 s, a stop may take 10 s, and the presses of one Oculus take turns on the lock with no order among them.
   - My run, four folders and a Claude that outlasts the ten seconds:
     ```
     press 1 after 10 s {"ok":true}
     press 2 after 20 s {"ok":true}
     press 4 after 21 s {"ok":false,"refusal":"busy","said":""}
     press 3 after 30 s {"ok":true}
     still served 1
     ```
   - The row then says "not disconnected: another Oculus window is changing the folders, try again" with one Oculus running, and the folder is still served. An Add pressed during such a run is refused the same way. A folder's line leaves the file only once its press has the lock, so the refused one is started again if it ends.

4. **A served folder can read "connecting" after its screen was shown in a small tab.** Item 5.
   - `remote/sessions.ts:141` reads the visible screen only: `['capture-pane', '-p', '-J', '-t', sessionName(id)]`. The session starts at 120 x 60 "until a tab shows it" (27-32). A tab that attaches resizes the tmux window (`pty/channel.ts:623`, `resizeArgs`), and nothing in this step sets the size back.
   - Scenario: the row says "Claude asks a question", the reader answers in a terminal tab of about 15 rows, and Claude then draws its QR code and lines taller than that. The `Capacity:` line is above the visible part. `runningState` on such a screen gives `{ state: 'connecting' }` (my run).
   - The row stays amber while the folder is served, its session count is lost, and Disconnect ends running sessions without asking, since `remoteQuestion` asks only for `connected`.
   - This is the path every folder needing the trust question takes. How tall Claude's real screen is was not checked.

5. **The reading of the screen matches Claude's words anywhere in a line.** Item 5, low.
   - `remote/screen.ts:9, 15, 45`: `CAPACITY`, `QUESTIONS` and `text.includes(LOGIN)` are not tied to the start of a line, and the last match wins.
   - My runs: `Capacity: 1/32` followed by a line `  Trust this folder? review` reads `asking`; `Trust this folder?` followed by ` /w/Capacity: 1/32 notes` reads `connected`, 1 session.
   - A folder, or a session listed under the capacity line, that carries those words gives a wrong state. A false `asking` also skips the question of Disconnect.

6. **A remote folder whose path holds a tab is listed as the reader's own terminal.** Item 7, low.
   - `pty/sessions.ts:392` reads the mark at `fields[15]`, after the pane's folder at field 5, which is written raw. A tab in it moves the mark.
   - My run, folder `/w/a<tab>b/hub`: `remote undefined`.
   - That server is then in the lists and counts and is offered by Attach to Session. Closing its tab ends it, because the guard in `pty/routes.ts:519-522` reads the same flag. The keeper's own list (`remote/sessions.ts:98-103`) puts no path before the mark and is not affected.

## Declined to judge

- What a real tmux 3.7c does with `@oculus_remote` in formats, `remain-on-exit`, `respawn-pane` and the empty `remain-on-exit-format`: I was to touch no tmux server.
- What a real Claude does: whether the usage session stays out of the phone's list, whether Ctrl+C ends `claude remote-control` within ten seconds and with sessions running, whether it writes a session record of its own, and what else its screen shows during a network loss.
- The look of the section in both themes and in a narrow pane, and the feel of its keys: no browser was run.
- The report's `o239-run.client.test.ts` (case 26 and the page's part of 25): it has to be written into the worktree to run, which I may not do.
- The report's first-run results on the unchanged tree: they need the base source under the new tests.
- The app's own two-second close after the reader closes a float window whose save is refused: the brief leaves that wait as it is.

## Usage

- Reviewer: a9249ea9373eff964, claude-opus-5-6, 355844 tokens, 57 tool uses, 8 min 26 s.

## Repair round 1, refuted

```
1. npm run diagrams: not run, it rewrites files. tests/checks/diagrams/diagrams.test.ts, "are what the source gives now, each file byte for byte", passes in the rerun of check 2.
2. the brief's vitest line:
   Test Files  4 failed | 261 passed (265)
   Tests  5 failed | 3724 passed (3729)
   each of the five: Error: Test timed out in 5000ms. (diagrams.test.ts twice, palette.test.ts, catalog-file-keys.test.ts, history.test.ts)
   those four files alone, --testTimeout 180000 --hookTimeout 180000:
   Test Files  4 passed (4)
   Tests  55 passed (55)
3. grep -rl state-server tests: float-window.client.test.ts and four files under tests/state/workbench, all inside check 2 and not among its failures
4. prettier --check --ignore-unknown: All matched files use Prettier code style!
5. eslint: no output, exit 0
6. npm run check: COMPLETED 5006 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
7. ASCII gate over the changed files of src, tests and config: nothing printed; added lines of docs/HELP.md and docs/apps.md outside ASCII: 0
8. unused exports: 322
9. ls: tests/server/sessions/overrides.test.ts: No such file or directory
   overrides.test.ts  transcript-name.test.ts
10. src/lib/server/machine/usage/refresh.ts:105:const USAGE_SETTINGS = JSON.stringify({ remoteControlAtStartup: false });
```

I took the report's programs out of the report into my own scratch folder, with only their import paths changed, and ran them all:
- `usage-start.ts`, `keeper-cases.ts`, `route-cases.ts` and `round-cases.ts`: exit 0, output as the report gives it but for ids that follow from the scratch path.
- `o239-run.client.test.ts`, through a vitest config of my own outside the worktree: `Tests  1 passed (1)`. It prints the lines the report quotes for cases 10, 11, 12, 25 and 26.

"My run" below means a program of mine over the report's `fake-tmux.ts`. `git status --short` of the worktree is the same before and after my runs. The scratch folder is removed, and `ps` shows no process of mine.

### Verdicts

Round items:
- 1: holds. `settle` ends only sessions the record does not hold (keeper.ts:250-256), and building the keeper sends nothing (cases 1 and 2). One turn covers the whole record, also with no account (case 9: `turns 1`). The exception is a lock that is never freed, under item 2.
- 2: violated. Behaviour 1 and 2, Standards 1. The rest is built: order kept (case 3), a closed keeper's press carried out (case 4), `busy` gone (grep prints nothing).
  - Is the builder's report of an endless wait true? Yes, both ways it names. There is a third, with no crash (Behaviour 2), and a worse one that stops the whole server (Behaviour 1).
  - Does one stuck turn or press block all later ones? Yes. `inOrder` is one chain (keeper.ts:272-274).
  - Can anything else leave the queue stuck? No. The tmux commands run under the lock have the 5 s timeout and `stop` is bounded. The separate chain of screen reads can stick (Behaviour 3).
- 3: holds. sessions.ts:91-92 and 143; case 5. Its side effect is Behaviour 3.
- 4: holds. screen.ts:13, 20-21, 24; cases 6 and 20.
- 5: holds. `fields.at(-2)`; case 7.
  - `parseTerminals`, my run of ten texts over it: a folder with a newline, with an empty line, or with a second line that looks like a whole row joins no two sessions and drops none.
  - A pid that cannot be read gives each line on its own, as on the base.
  - Only a folder holding `<tab><the server's own pid><newline>` cuts its own row short, and its neighbours stay whole. Only a stray non-row line in front swallows the first row, and tmux prints none on stdout.
  - The callers `terminalsOf` and `listTerminals` get the same rows; `ended.ts` reads single lines and is unaffected.
- 6: holds. Report, judgment calls 1, 2, 3 and 11, and "Visible changes".
- 7: holds.
  - Disconnect by id: the id is matched only against ids made from the record and against sessions that carry this record's mark and the name it gives (sessions.ts:104-112), so it can end no other session. `123456-shell` and the empty text are refused (cases 11 and 24).
  - Keys: refusals and Adds are held by the account's folder, Disconnects by the terminal id. With two accounts labelled gmail each shows only its own (case 11).
  - Payload: `usageShape` requires `remote`, and the one publisher (watch.ts) always sends it. Every other reader (`usage-bar.ts`, `status.ts`, `bar-entries.svelte.ts`) reads `accounts` or `days`. A page opened before the change ignores the field and has no Disconnect to send in the old form.
  - View: order and content as asked. Without `remote` the sections and the empty text are those of the base. `Account.svelte` changed only by its heading moving out (`diff -uw`).

Brief's "What to build": 1 holds. 2 holds. 3 holds. 4 holds. 5 violated (Behaviour 1 and 2). 6 holds. 7 holds. 8 holds. 9 holds, except that "starts again at the next refresh" is false while Behaviour 2 lasts. 10 holds.

Round cases: 1 met. 2 met. 3 met. 4 met, both of its situations; what it does not name is Behaviour 1 and 2. 5 met. 6 met. 7 met. 8 met. 9 met. 10 met. 11 met. 12 met for the status bar by run, for Focus by reading.

Brief's cases: 1 and 2 met (rerun). 3 to 17 met (check 2). 18 to 24 met over the stand-in (rerun). 25 and 26 met (rerun, both parts).

### Findings

**Spec**

None of its own. Item 2's unmet part is Behaviour 1 and 2.

**Proof**

None.

**Standards**

1. Two comments the change makes false (spec.md, "What every package obeys", the bullet on carrying a change to every sentence it makes false). Low.
   - `src/lib/server/machine/usage/remote/keeper.ts:53-56`: "A hold ends by itself, since each stop is bounded and the tmux commands run under the lock have a timeout". A hold cut short by the end of its process does not end by itself in the cases of Behaviour 2.
   - `src/lib/server/core/json.ts:20-21`: "The schedule record and the generation of SvelteKit's types in vite.config.ts take it, each with its own waits." The folders' record is now a third taker (record.ts:72). `json.ts` is not among the step's changed files.
   - Failure: someone who changes `takeLock` by this list misses the one caller that waits without a bound.
   - Fix: name the third taker, and word the first comment by what Behaviour 2's fix makes true.

2. `src/lib/views/system/machine/usage/Usage.svelte:28-29`: "with no Add folder, since the folders to add are those of the workspace's own accounts". Low.
   - The reason is untrue. Add folder offers the workspace's folders and any other folder, and none of them belongs to an account.
   - What holds is that a folder is connected by the label of an account in the settings, which this account is not in.
   - Fix: say that.

3. The report was edited by shell redirection, which the builder states itself (report, "Self-checks": "put back by shell redirection, not by Edit or Write"). spec.md, the case-run program bullet, counts a redirect that changes a file as a script that needs approval. Low. No source file is concerned, and there is nothing to rebuild.

**Behaviour**

1. **The whole Oculus server stops answering when the lock file is there and cannot be read.** High. Round item 2.
   - Place: `src/lib/server/core/json.ts:407-410`, with `waitMs: Number.POSITIVE_INFINITY` from `keeper.ts:58-63`:
     ```
     for (let waited = 0; waited <= waits.waitMs; waited += waits.retryMs) {
         if (linkOnce(fresh, lock)) return { ok: true, tookOver: false };
         const held = holderOf(lock);
         if (held === null) continue;
     ```
   - What is wrong: `continue` skips the pause. With a bounded wait the loop gives up after `waitMs / retryMs` rounds. With no bound it spins for ever without an `await`, so nothing else in the process runs.
   - My runs, one press with a one-second heartbeat beside it. No heartbeat was printed in the 6 s before I ended each run, with the lock's path a folder, a link to nothing, or a file with mode 0.
   - Failure scenario, my run: a press waits on a lock another process holds, and the process runs out of file handles for a moment. It printed `no file left to open: EMFILE`, and then nothing more. The timer that would have closed the files 300 ms later never ran, so a passing shortage became a permanent freeze. The run was ended after 10 s.
   - In use every view, terminal and save of every page stops until the process is killed. With a lock path that stays unreadable it freezes again at each start, since the first turn runs then.
   - Smallest fix: `await pause(waits.retryMs)` before that `continue`.

2. **A lock left behind can block Remote Control for good, with nothing said.** High. Round item 2.
   - Place: `json.ts:268` (`return host === hostname() && ... && !processRuns(pid)`), `json.ts:445` (`dropLock` removes the lock only when `held?.host === hostname()`), and `staleMs: null` with no bound in `keeper.ts:58-63`.
   - How it is reached:
     - (a) The process ends during a hold. By reading, quitting the desktop app can do it: `app.ts:52` waits 5 s for the server, while a Disconnect holds the lock for up to 10 s. A turn cut off by a restart of the Mac does it too. Afterwards the Mac's name has changed, or the dead id is in use again, which is likely after a restart, when ids are given out anew.
     - (b) Not in the report, and with no crash: the Mac's name changes while a hold runs. `dropLock` then leaves the lock, and the same running Oculus waits on itself. My run: `the press during which the name changed { ok: true } lock left true`, then `next press, after 25 s: waits`, the lock naming the waiting process's own id.
     - (c) A left lock whose id is now another program's, or this very process's: my run, `waits after 22 s` for both.
   - What the reader sees: the button of every Add and Disconnect turns without end and no words come. After a restart of the Mac every folder stays "not connected: Claude Code is not running" and no refresh starts it, against ruling 1007 Q2 (a) and the Help line. Nothing is logged, since `tellWait` is false.
   - What piles up: each refresh queues one more turn, and each keeper built again adds one more loop that tries every 100 ms (my run: 4 keepers closed, 5 still trying). They clear once the lock goes.
   - The report names (a) and leaves it to the orchestrator because `takeLock` serves other records. The waits are each caller's own, so the step can fix it without changing them; leaving it is the lazy option (spec.md, "A risk you name is a task you own").
   - Smallest correct fix inside this step: while `withRecord` holds the lock it sets the file's time anew every second or so, and the keeper's `staleMs` is a number well above that, such as the schedule record's 60 000.
     - A lock nobody refreshes is then taken over whatever name or id it holds. That covers (a), (b) and (c).
     - A holder that runs is not overtaken, and `replaceLeft` already checks the file's time before it takes one over.
     - After the Mac sleeps, a waiter can look before the holder has refreshed. Counting the age from the waiter's own looks at an unchanged time closes that.
     - The wait keeps no bound, as the round asks.

3. **A read of a pane's history has no timeout, so one that never ends holds back every later state and every press's answer.** Low.
   - Place: `sessions.ts:143-145` asks for `-S -`, and `pty/tmux.ts:142` gives such a read no timeout (`readsHistory(args) ? 0 : timeout`). `look()` is one chain (keeper.ts:191-197) and `press` awaits it before it answers (keeper.ts:309). With the visible screen alone the read had 5 s.
   - My run, with a capture that never ends: Disconnect ended the session, and `no answer in 4 s`.
   - Failure scenario: tmux stops answering between the list and the capture. The rows of every folder freeze, and a Disconnect that was carried out turns on. It ends when tmux answers or dies, so it is rare. The report states it as judgment call 15.
   - Smallest fix: `press` answers without awaiting `look()`, or the keeper's capture is given a timeout of its own.

### Declined to judge

- A real tmux: `@oculus_remote` in the formats, `remain-on-exit`, `respawn-pane` with `clear-history` in one call, what a resize leaves in the history. I was to touch no tmux server.
- A real Claude: whether Ctrl+C ends it within ten seconds, whether an old "Capacity" line stays in the history while it has lost its network, whether it writes a session record of its own.
- The look of the new heading and section in both themes and in a narrow pane. No browser was run.
- The first-run lines of cases 9 and 11 in the report: their program is not kept, as the report says. The other first-run lines need the source as it was before the round.
- That quitting the desktop app kills a server still holding the lock after 5 s: by reading `app.ts:257-260` only.
- How often a Mac's name changes in use. On this Mac `scutil --get HostName` and `hostname` give the same fixed name.
- Whether `npm run diagrams` leaves the tree unchanged: judged only through `diagrams.test.ts`.

Reviewer usage: a2187b40635fd5fa6, claude-opus-5-6, 303020 tokens, 50 tool uses, 13 min 48 s.

## Closed

- Spec 1, Behaviour 1 and 2, Standards 2: repair round 1, items 1 and 7. The brief's sentence on an account that leaves the settings is replaced: ruling "Open item 1007" Q2 (a) keeps a folder connected until Disconnect.
- Behaviour 3, Standards 1: repair round 1, item 2.
- Behaviour 4: repair round 1, item 3. Measured on Claude 2.1.357 at 80 by 12: the QR code stands above the capacity line, which stays visible, so only a tab of a few rows or a long list below the line hides it.
- Behaviour 5: repair round 1, item 4.
- Behaviour 6: repair round 1, item 5.
- Proof 1 and 2: repair round 1, item 6.
- Review of round 1, Behaviour 1 and 2: fixed at landing, `src/lib/server/core/json.ts`, `src/lib/server/machine/usage/remote/record.ts` and `keeper.ts`. Every turn of the lock's wait pauses, a lock file that cannot be read counts as one that names no process, the holder renews the lock every second, and a lock not renewed for a minute is taken over, the minute counted by the waiter's own looks. The machine's name is read once per process, so its own lock stays its own when the name changes.
- Review of round 1, Behaviour 3: fixed at landing, `src/lib/server/machine/pty/tmux.ts` (`boundHistory`) and `remote/sessions.ts`: the keeper's read of the history ends at tmux's timeout of 5 s.
- Review of round 1, Standards 1 and 2: fixed at landing, the comments of `keeper.ts`, `json.ts` and `Usage.svelte`.
- Review of round 1, Standards 3: no change. The edit was to the builder's own report, whose text holds.
