# Brief check of O216: a task terminal is a tab of the Terminal panel and is not kept

## Summary

The brief's premises mostly reproduce on main at 7c9ab33ac. Its plan has gaps that a builder would hit:

1. **The held record is too thin.** Item 2 lists only id, name, title, icon, colour, job, exit and size. Several things need more:
   - A project command's Rerun and Restart run the pane's original line with no command given (`run.ts:231`, `:254`), so after the pane is gone the record must hold the line, the folder and the placeholder environment.
   - The page reads `cwd`, `kind`, `app`, `pid` and `command` from every listed terminal.
   - A run again loses the title, icon, colour and app unless they are carried.
2. **Some readers sit outside the paths.**
   - The schedule watch's `stop` (`src/lib/server/root/context.ts:418`).
   - The app task lookup after a respawn (`src/lib/server/machine/apps/tools/run/tasks.ts:528-529`).
   - Two comments the change makes false: `src/lib/data/model/machine/model-machine.ts:463-465` and `src/lib/state/sessions/latex/builds.ts:8-9`.
   - Verify item 8's grep does not reach either of those comments.
3. **Nothing says what happens to a page still attached to an ended task, or to a rerun that races the end.**
   - The control client restarts every second against the missing session (`panes/driver.ts:138-147`).
   - Input and resize go to tmux and fail.
   - A new session under the same id can collide with the dead one or be killed by the end handling.
4. **Smaller points.**
   - G165's line citation is wrong.
   - G55 and G146 are missing from the entries list.
   - `terminals-double.ts` does not model `remain-on-exit`.
   - "Refused as input to an ended pane is today" mis-describes today: tmux takes the input silently.
   - The brief replaces the screen list that spec.md:62 requires with the ruling.

## Names

Command: `grep -rn --exclude=local.yml -e "@oculus_task" -e "remain-on-exit" -e "buildOutcome" -e "keptRun" -e "respawnTerminal" -e "paneOutput" -e "listTerminals" -e "keptLatex" src tests config docs README.md utils bin`, with the brief's written source files filtered out. Hits outside "Paths this step writes":

- `src/lib/data/model/machine/model-machine.ts:463-465`: "True for a terminal a project command or a LaTeX build started (tmux user option `@oculus_task`). Its session stays in the list after its line ended, with the status of that line in `exit`."
  - The change makes this false: the session ends, and a record stays in the list.
  - The file is not in the paths.
- `tests/server/machine/pty/pane-screen.test.ts:19,59` and `tests/server/machine/pty/sessions.test.ts:13,65,68,123` (`listTerminals`): these are G90 and G35 test files the brief already names. They are only made false if the signature of `listTerminals` changes.
- `tests/server/machine/apps/tools/terminals/terminals-tmux.test.ts:16,125,139` (`listTerminals` after a stop of an app terminal): a G35 file. Made false only if an app task's stop is changed.
- `tests/server/machine/runs/commands/run.test.ts:96`, `tests/server/machine/runs/commands/commands-fixture.ts:61,97,130`, `tests/routes/sessions/terminal-actions.test.ts:237-238`, `tests/routes/sessions/latex-approvals.test.ts:593,629`, `tests/routes/sessions/website.test.ts:40,452`: all are in the paths through the test-file line. The assertion at `terminal-actions.test.ts:237` (`remain-on-exit on`) stays true under item 7.

Other callers that the grep for `stopTerminal` and `.respawn(` found outside the paths, each made wrong by the change:

- `src/lib/server/root/context.ts:418`, `stop: (terminal) => stopTerminal(terminal)`. This is the schedule watch's stop of an idle earlier run (`watch.ts:397-402`). After the change it runs `kill-session` on a session that is gone: it fails, logs "the earlier terminal was not ended", and never drops the record.
- `src/lib/server/machine/apps/tools/run/tasks.ts:528-529`:
  ```ts
  await env.respawn(again.id, argv.map(shellWord).join(' '), job);
  terminal = env.list().find((one) => one.id === again.id);
  ```
  `env.list()` is the channel's list, and the refresh after the respawn is asynchronous (`terminals-env.ts:79`). If the run again drops the record and starts a new session, `find` answers `undefined` and the run is refused with `terminal-not-started`.

Comment hits outside the paths (command: `grep -rn -i "remain\|kept by tmux\|tmux keeps\|stays in the list\|after its line ended" src`):

- `src/lib/state/sessions/latex/builds.ts:8-9`: "A build is a task terminal ... that tmux keeps after latexmk ended, with the exit status of the line". The change makes this false. Not in the paths.

Docs:

- `docs/HELP.md:261`: "Terminals running Claude, Codex or a shell, inside tmux, so they survive a server restart." This is no longer whole for task terminals: an ended task does not survive a restart. The brief hands it to the orchestrator, as spec.md:74 allows.
- `README.md:28` ("Terminals run in tmux, so they keep running when the server or the window stops") still holds: a running task stays in tmux.
- `docs/apps.md:746` ("a program in tmux; survives a server restart") is about `window.createTerminal`, which is no task, so it still holds. `docs/apps.md:678-741` (Tasks) says nothing about kept output.

Terminals group: `grep -rn "TERMINALS_FOLD\|TerminalRows"` finds `session-list.ts:30`, `TerminalRows.svelte:27,49,123,130` and `SessionList.svelte:102,105,216,447`. `TerminalRows.svelte` draws `entries={panes}`, so filtering `panes` reaches it. None of these is made false.

## The step line

Step line (`plan.md:1883`) and ruling 861 (a) (`plan.md:3986`, raised in 98fbe0ca7), mapped part by part:

- "never listed under Terminals in the Sessions view": item 1.
- "shows as a tab of the Terminal panel while it runs and after it ends until that tab is closed": items 1, 2 and 5.
- "when its line ends the server reads its output once": item 2.
- "(the LaTeX log and the problems)": **no requirement.** The brief says the problems are read from the log on disk by `api/latex` and are unchanged. Nothing reads the log or the problems once at the end.
- "and ends its tmux session": item 2.
- "so nothing of it is restored after a restart": item 2 and decision 3.
- "a plain shell is not touched" / "a plain shell opened in the website's folder is no task and stays as it is": item 6.
- "as VS Code shows a task" (ruling only): **no requirement.** No model is named for the visible change, and there is no screen list (see Dictated text).
- Scope: the step line names "a LaTeX build or a project command". The brief also covers Write the website, app tasks and schedules, through the ruling's general words "a task terminal". This is consistent with the ruling, but the step line does not say it.

## Premises

Each premise was reread with `sed -n`, `grep -n` or `wc -l` on the cited file.

Hold:
- `sessions.ts`: `TASK_OPTION` at 98, `taskArgs` at 618-635 (doc comment 613-617), `quietEndArgs` at 641-642, `parseTerminal` at 429-465 (`task: mark !== ''`), `startTerminal` at 654, `respawnTerminal` at 736, `stopTerminal` at 773, `paneOutput` at 787, `listTerminals` call at 711. `startTerminal` takes `request.id`, so a start under the same id is possible (`sessions.ts:670`).
- `latex.ts`: `buildOutcome` at 157-171, `keptLatex` at 212-221, run again at 480-483, head comment at 31-32. `keeps` begins at 139, not 140; the difference does not matter.
- `latex/+server.ts:24`.
- `commands/run.ts` at 231, 254 and 269-271.
- `website.ts`: `keptRun` at 75-86, respawn at 238, `website-running` at 202.
- `terminals-env.ts:78-81`.
- `watch.ts:319-321`.
- `routes.ts` at 205, 493 and 550.
- `edit.ts:45`.
- `start/chat.ts:86`.
- `channel.ts`: `#took` at 569-605, 306.
- `stream-terminals.ts`: `RING_BYTES` at 28; the quoted head comment at 19-20.
- `terminal-lists.ts` at 40 and 112.
- `SessionList.svelte` at 205 and 216.
- Sizes (`wc -l`): 866, 871, 553, 492, 257, 273, 84, 181, 172, 508; schedule `watch.ts` 802, `session-list.ts` 221.
- `ls src/lib/server/machine/pty | wc -l` gives 10; `ls .../pty/panes | wc -l` gives 8.
- `ls docs/adr`: no such directory.
- G35 at `guarded.md:95-97`, G46 at 134-136, G140 at 231-233, G90 at 329-331.
- Test rows `run.test.ts:139` and `:150`, `website.test.ts:481` and `terminal-actions.test.ts:254` are present with the quoted titles.

Do not hold:
- **G165** is at `guarded.md:332-334`, not 335-337; `sed -n '335,337p'` prints G91. G165's tests also include `tests/server/machine/apps/tools/terminals/terminals.test.ts`, 'is told the size a page last asked, once for each size it takes'. The brief's list leaves it out, although the step changes `#attach` and `#screen`, which are G165's code.
- **`tests/server/machine/apps/world/terminals-double.ts`** does not model `remain-on-exit`. `grep -n "remain\|dead\|exit"` finds only `53: exit: null`, and its `respawn` is `() => Promise.resolve()` (line 74). The remain-on-exit double is `commands-fixture.ts` (`:61`, `:97`), which `latex-approvals.test.ts:29` imports as `taskTmux`.
- **"input to it is refused as input to an ended pane is today"**: today nothing refuses it. On a private socket (`tmux -S <scratch>/t.sock`, tmux 3.7c), a pane ended with `exit 3` under `remain-on-exit` listed `1 3`, and `send-keys -t x -H 61 62` answered `send-keys exit=0`. Today the input is dropped silently. After the change, `send-keys` to a missing session fails, and `channel.ts:819` logs `pty: input to <id> failed` for each input.
- **"Entries whose code this step changes"** is incomplete:
  - G55: its code includes the whole of `src/lib/server/machine/runs/commands/run.ts` and `latex.ts` (`latexAgain`); its test is `tests/routes/sessions/latex-approvals.test.ts`.
  - G146: its code is `src/lib/server/machine/pty/panes/`, where the new file goes. Its tests are `tests/server/machine/pty/` describe 'an agent in a pane' and `agent-pane.test.ts`. Its text says "a tmux session oculus did not start is never ended".
  - G39: `src/routes/api/(sessions)/terminal/+server.ts`; its `compose.test.ts` already runs through G35.
  - The schedule `watch.ts` is also code of G91 (`waiting`) and G152 (`reads`, `reload`, `nextRead`). These are touched only if those functions change.

Command for the entry map: a loop of `grep -n -F "<path>" guarded.md` with awk to the entry heading.

## Cases and checks

Against spec.md:60 (a test exists only as a guarded entry's test):

- The brief keeps cases as tests only where G35, G140 and G46 rows are rewritten, and makes no new entry. The new behaviour has no row of its own unless a builder rewrites an existing row to it: the server ends a task's tmux session on its own, ends no other session, and drops the record at a restart (cases 47, 51, 52, 59). spec.md:60 says a step that needs a new entry stops and asks Axel. The brief decides "no new guarded entry" without a ruling; that decision belongs to Axel.
- The brief lists `run.test.ts:150` ('respawns the line once the confirmation was given') among the "rows that test a rerun in the kept pane", to be rewritten. That row restarts a line that still runs (`started()`, then restart, with no `end`). Item 4 keeps that case "as today", so a rewrite would encode a change item 4 does not make.
- Case 47 asks to check "`panes` of `SessionList.svelte`". That is a `$derived` inside a component, which a case-run program cannot run; spec.md:67 and :69 send it to the look on landing. The case should name the `session-list.ts` function the filter goes into, or name the look as its proof.
- Case 55 (app task run again) names no module. Run through `terminals-env.ts` directly, it would miss the `tasks.ts:528-529` lookup.
- Line 97 ("No script is written for this step...") and line 71 (a case-run program "as the rules file allows it") read as a conflict. spec.md:68 treats a case-run program as allowed and every other script as needing approval; line 97 should say it excepts case-run programs.
- No case asks to check a place the step does not change, except through `tasks.ts` and `context.ts`, which are not in the paths but are needed (see Names).

Verify list against spec.md:

- Item 8's grep covers only `src/lib/server src/routes`, so it misses `src/lib/data/model/machine/model-machine.ts:464` and `src/lib/state/sessions/latex/builds.ts:9`. Its patterns (`remain-on-exit|kept terminal|keeps the pane|TASK_OPTION`) also miss the wording "stays in the list after its line ended" and "tmux keeps". spec.md:74 asks for the grep over `src`, `tests`, `config`, `docs` and `README.md`.
- Item 1 runs G35, G140, G46, G85, G90 and G165, but not G55 (`latex-approvals.test.ts`, unless changed), G146, or G165's `terminals.test.ts`.
- `npm run diagrams` (spec.md:26) and `tests/checks/diagrams/diagrams.test.ts` are not named. A new import between server folders can change `docs/diagrams/layer-server.*`, which is not in the paths.
- The rest agrees with the token discipline: one last round, named files, no `test:quick`.

## The question

For each case, could it pass without the goal being reached?

- 47: no for the server part, since `has-session` must fail and the attach must get the held output. The Terminals-row part passes by reading alone unless it is moved into `session-list.ts`.
- 48: no; it checks one terminal per main and step.
- 49: no.
- 50: no.
- 51: yes alone, since a holder that never held anything also passes. Together with 47 it is sound.
- 52: no.
- 53: no for Rerun after the end, if run through the route. The `:150` rewrite is wrong (see above).
- 54: no.
- 55: yes, if run through `terminals-env.ts` and not `tasks.ts`; the refusal race stays unseen.
- 56: yes. It never runs the next due time while the earlier run is idle (G46). That path calls `context.ts:418` `stopTerminal`, which fails, and the record stays for good.
- 57: no.
- 58: yes for icon and colour; a rename passing says nothing about restyle, or about a run again keeping them.
- 59: no.
- 60: no.

For each item of "What to build":

- Item 1: no.
- Item 2: yes. A record with only the listed fields passes, while:
  - a split of the ended tab is refused for want of `cwd` (`terminals.svelte.ts:713-720`);
  - the tab's folder description and kind word are lost (`terminalChoices`, `folds.ts:345-375`, reads `cwd`, `kind`, `command`, `pid`, `app`);
  - the page reads a command's diagnostics again if `pid` differs (`commands.svelte.ts:766`).
- Item 3: yes. It passes while:
  - `terminals-env.ts` `stop`, `send` and `interrupt` (72-76) fail on an ended app task;
  - the routes' `clear` (`edit.ts:113`, `routes.ts:534`), `resize` (`routes.ts:542`), `interrupt` and `steer` fail;
  - the schedule's `stop` fails.
- Item 4: yes, for title, icon, colour, app and folder. And it cannot be built for a project command from the listed record: `rerunTask` and `restartTask` call `respawnTerminal(terminal.id, options)` with no command (`run.ts:231`, `:254`), and the line, its folder and its `OCULUS_ARG_<n>` environment (`run.ts:9-11`) are not in the record.
- Item 5: yes. Closing a tab is covered, but no other way an ended record is dropped is stated.
- Item 6: no.
- Item 7: yes, through verify 8's narrow grep.

The step line has no check of its own.

## Implied inputs

Each is an input the code step implies but never states, with the expected result the brief should give.

1. **Two oculus servers on one tmux server.** Production uses the default server (`tmux.ts:49-51`: no `-S` unless a test sets one; no config key, per `grep -rn tmux config --exclude=local.yml`), and spec.md:39 and :63 name servers on 8787 and 8790. The first server that lists the end captures it and kills the session. The other server's pages lose the tab and the output. Expected: the brief says which server ends a task and what the other server's pages show.
2. **A rerun racing the end.** Up to the 5 s poll (`channel.ts:29-31`), `keptLatex`, `keptRun` and the command lookup see a dead tmux pane that is not yet held. Starting "a new tmux session under the same id" then meets the old session of the same name, or the channel's end handling kills the new session. Expected: the end and the run again are serialized per id, and a kill never reaches a session started after the end was seen.
3. **A page attached when the task ends** (the common case of watching a build). The driver restarts the control client every `RESTART_MS` against the missing session (`panes/driver.ts:138-147`) for as long as the page stays attached. A resize asked at attach (`channel.ts:632`) and input go to tmux and fail. Expected: an ended record is followed by no control client and gets no tmux call for input or resize, as `#follow` already does for stream terminals (`channel.ts:758`).
4. **A scheduled command run that is idle at its next due time.** `context.ts:418` stops a session that is gone, and the record is never dropped. Expected: the stop drops the record.
5. **An ended task no page has a tab for** (schedule runs, an app host's tasks, a build started by a save in a page since closed). The record and up to 1 MiB stay until the restart, one per run. Expected: a stated rule for when such a record is dropped.
6. **A project command's Rerun after the end** (item 4 above). Expected: the same line, folder and placeholder values run again.
7. **An app task run again** (`tasks.ts:528-529`). Expected: the answer carries the terminal, with no `terminal-not-started`.
8. **An ended task with a title, icon or colour, run again.** Expected: the tab keeps them, as the respawn in the kept pane does today.
9. **Split of an ended task's tab.** Expected: as today, a shell in its folder.
10. **Clear, interrupt, steer or resize on an ended record.** Expected: a stated answer (for example, clear empties the held output; the others are dropped with no tmux call).
11. **A session named by hand under the `oculus-` prefix that carries `@oculus_task`.** `parseTerminal` sets `task` from the mark whatever `foreign` is (`sessions.ts:451-454`), so the end handling would kill a session oculus did not start, against G146. Expected: only `isOwnTerminal` sessions are ended. This has not been seen to happen; a wrong answer ends a user's session.

Not missing:
- Two pages on one ended task: both get the held output, and a close on one drops it on both, as `kill-session` does today.
- A moved ended tab: a move ends nothing (`terminals.svelte.ts:31-32`), and the attach gets the held output.
- A task ended during a landing's server restart: item 2 and case 52.
- The Processes view: an ended task has no process (`processes/read.ts` reads the pane trees).
- Readers that call tmux directly (`scrollback`, `paneScreen`, `busyTerminals`) are covered by item 3's attach and by the page filtering out ended terminals (`terminals.svelte.ts:790`).

## ADRs

None. `ls docs/adr` answers "No such file or directory". `find . -path ./node_modules -prune -o -name "[0-9][0-9][0-9][0-9]-*.md" -print` prints nothing. The standards list is `standards: [.scratch/migration/agents/spec.md]` (`orchestrator-state.md:11`).

## Dictated text

- `O216.md:11`, the ruling quote "a task terminal is never listed under Terminals; ... is no task and stays as it is": holds. It is identical to the raised text, compared by the shell: `[ "$q" = "$r" ]` printed "ruling quote: identical" against `git show 98fbe0ca7:.scratch/migration/orchestrator-state.md | grep "Open item 861"`.
- `O216.md:11`, "The ruling describes every visible change of the step; no part a reader sees is added beyond it, so no further screen list is owed.": breaks spec.md:62 ("A step that changes a view is prepared only after Axel's yes on its screen list ... The brief carries the list word for word"). The step changes the Sessions view's Terminals group, and the ruling is no top-to-bottom screen list beside a named model.
- `O216.md:15`, the stream-terminals quote: holds, across `stream-terminals.ts:19-20`.
- `O216.md:17`, "The terminals oculus runs": holds, but it is in `config/text/views/sessions/terminal.yml:87` (`terminal_list:`), reached by `t('sessions.terminal_list')` at `TerminalList.svelte:248`. The brief attributes it to the component.
- `O216.md:19`, the test titles: hold (`sed -n '139p;150p'` on `run.test.ts`, `481p` on `website.test.ts`, `254p` on `terminal-actions.test.ts`).
- `O216.md:29`, "input to it is refused as input to an ended pane is today": breaks the premise (see Premises).
- The brief dictates no code or comment text.
- `LC_ALL=C grep -n '[^ -~]' .scratch/migration/agents/briefs/O216.md` prints nothing, so the brief is ASCII.

## Declined to judge

- Whether two oculus servers run on this machine at once against the default tmux server. Not verified: ports 8787 and 8790 were not probed, as instructed. The finding rests on spec.md naming both ports and on `tmux.ts:49-51`.
- Whether the new server-initiated end of a session needs its own guarded entry. That is Axel's under spec.md:60.
- How tmux versions other than 3.7c treat `send-keys` to a dead pane.

Usage: aa788fa8906d8611c, claude-opus-5-5, 212540 tokens, 69 tool uses, 8m 1s.

## Closed

O216 stopped at /spec for Axel's rulings before these findings are closed in a new brief: open items 869 to 871 in the state file, and the same text under O216's Step 0 in `plan.md`, hold the findings whose fix makes a choice Axel would see or needs his ruling (the screen list of Dictated text, the guarded entry of Cases and checks, Implied input 1). The other findings are closed in the brief when `/spec O216` runs again after his rulings.

Closed in the brief after rulings 869 (a), 870 (a) and 871 (a):

- Summary 1, the held record too thin: item 2 keeps the whole listed record and the pane's first line, folder and environment. Item 5 runs them again. Cases 7 and 12 check them.
- Summary 2 and Names, the readers outside the paths:
  - `context.ts:418` and `tasks.ts:528-529` are in the paths and in items 4 and 5, checked by cases 9 and 10.
  - `model-machine.ts:463-465` and `builds.ts:8-9` are in the paths, under item 9.
  - Check 9's grep covers `src`, `tests`, `config`, `docs` and `README.md` with the wording "tmux keeps", "kept by tmux", "stays in the list" and "after its line ended".
- Summary 3 and Implied inputs 2 and 3, a page attached at the end and a run again racing it:
  - Item 4 says no control client and no tmux call follow an ended record.
  - Item 5 takes the end and a run again in turn for each id.
  - Cases 13 and 14 check them.
- Summary 4 and Premises:
  - G165's lines are now 332-334, and its `terminals.test.ts` row is listed.
  - G55 and G146 are listed with their tests.
  - `terminals-double.ts` is named as not modelling `remain-on-exit`, and is out of the paths.
  - The input sentence now says tmux drops input to an ended pane today (decision 6).
- Dictated text, the screen list: the brief carries ruling 869 (a) word for word under "The screen list". The "TerminalList.svelte" attribution names `config/text/views/sessions/terminal.yml:87`.
- The step line:
  - "(the LaTeX log and the problems)" is mapped to item 2's read of the pane, with the log and the problems staying on disk.
  - "as VS Code shows a task" is the screen list's model.
  - The step line names every kind of task terminal (ruling 869 (a)).
- Cases and checks:
  - The new guarded entry is ruling 870 (a), carried word for word. Its tests are cases 14 to 16 and part of 17.
  - `run.test.ts:150` is no longer to be rewritten.
  - Case 1's Terminals part goes through a `session-list.ts` function.
  - Case 9 runs through `tasks.ts`.
  - The script sentence excepts the case-run program.
  - Verify 1 adds G55, G146 and G165's `terminals.test.ts`.
  - Verify 5 adds `npm run diagrams` and `diagrams.test.ts`, and the diagram files are in the paths.
- The question:
  - Item 2 now holds every field the page reads.
  - Item 4 names clear, resize, interrupt, steer and the schedule's stop.
  - Item 5 names the line and environment.
  - Item 6 says the stop of an ended task makes no tmux call.
  - Item 7 states when a record no page holds is dropped.
  - Case 12 checks a run again keeping the title, the icon and the colour.
- Implied inputs:
  - 1 is item 3 (ruling 871 (a)), case 15.
  - 4 is item 4, case 10.
  - 5 is item 7.
  - 6 is item 5, case 7.
  - 7 is item 5, case 9.
  - 8 is item 5, case 12.
  - 9 is item 4, case 13.
  - 10 is item 4 and decision 6, case 13.
  - 11 is item 3, case 16.
