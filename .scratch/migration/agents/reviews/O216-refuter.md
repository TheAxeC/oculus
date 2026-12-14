# Step O216 refuter report (on /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O216, base cae0e0292)

A page this report cites (the rules file, a standard, a skill's text) is named with its section, never with a line number, since a page's lines move and a section's name does not. A finding in code keeps its `file:line`.

The report is written in the rules file's character set. A character outside it in a quoted line is written by its name in angle brackets, such as `<tab>` or `<em dash>`.

## Verification (rerun by the reviewer)

All commands ran from the worktree root with TMPDIR unset, unless a line says otherwise.

```
Check 1: nice -n 10 npx vitest run --maxWorkers=4 --reporter=dot <40 files: the 24 files of G35, G46, G55, G85, G90, G140, G146 and G165 the brief names, tests/server/machine/pty/ended.test.ts, every changed test file, every other user of commands-fixture.ts and schedules-fixture.ts (routes/machine commands, cpp, debug, schedules; approvals.test.ts; schedules approval, commands, file, record, waiting; debug-toolbar; served-roots, chain-marker, matchers client tests), and apps/tools/tasks.test.ts>
 Test Files  40 passed (40)
      Tests  363 passed (363)

nice -n 10 npx vitest run --reporter=verbose tests/server/machine/pty/ended.test.ts
 Test Files  1 passed (1)
      Tests  6 passed (6)
(all six titles listed with a pass mark <check mark>)

Check 2 (26 changed source and test files, through a bash array):
All matched files use Prettier code style!
eslint exit 0

Check 3, the rules file's perl ASCII gate over the 26 files and the six diagram files:
ascii exit 0   (nothing printed)

Check 4: nice -n 10 npm run check
1797286216135 COMPLETED 4790 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS

Check 5: npm run diagrams NOT run (it writes files; see Declined). tests/checks/diagrams/diagrams.test.ts:
 FAIL  |unit| tests/checks/diagrams/diagrams.test.ts > the committed diagrams > are what the source gives now, each file byte for byte
Error: Test timed out in 5000ms.
 FAIL  |unit| tests/checks/diagrams/diagrams.test.ts > the committed diagrams > are named stale, every one at once, when an import and a publish are added
Error: Test timed out in 5000ms.
 Test Files  1 failed (1)
      Tests  2 failed | 45 passed (47)
rerun with --testTimeout=60000:
 Test Files  1 passed (1)
      Tests  47 passed (47)

Check 6: size, boundaries, comment-width, history, keys:
 FAIL  |unit| tests/checks/source/history.test.ts > no history in code > names no package id, date or session in any comment
Error: Test timed out in 5000ms.
 Test Files  1 failed | 4 passed (5)
      Tests  1 failed | 39 passed (40)
rerun with --testTimeout=60000:
 Test Files  5 passed (5)
      Tests  40 passed (40)
sh utils/tree/folder-check.sh -> nothing printed, folder-check exit 0

Check 7: sh utils/unused-exports.sh -> unused exit 0; lines naming the changed or new server files:
80:src/lib/server/machine/pty/channel.ts: CHANNEL_PREFIX, POLL_MS, IDLE_POLL_MS, NO_SERVER_CONFIRMS, NO_SERVER_CONFIRM_MS, ptyChannel, channelTerminal, mergeChunks, terminalMessage
81:src/lib/server/machine/pty/edit.ts: TITLE_MAX, BUSY_MAX
83:src/lib/server/machine/pty/sessions.ts: KINDS, isTerminalKind, MAX_GEOMETRY, ENV_NAMES, kindOf, commandFor, resumeOption, parseResumes, envArgs, taskEnvArgs, stopArgs, scrollback, sendBytesArgs, steerArgs
(no line for panes/ended.ts, panes/task-mark.ts or session-list.ts; line 83 equals the report's ">" line. The base list is gone; see Declined.)

Check 8: the case-run program rebuilt from the report's quote under the session scratchpad
(/private/tmp/claude-502/s/472495111899/scratchpad/o216), its '../../../src/' and '../../../tests/' imports made absolute worktree paths, its config's root set to that folder with the $lib alias and fs.allow on the worktree, node_modules a symlink to the worktree's; run with TMPDIR and GIT_CEILING_DIRECTORIES set to its tmp/:
CASE 1: while running: task=true exit=null; rows=[]
CASE 1: after end: has-session=false listed exit=0 buildOutcome=ok
CASE 1: attach sent output: true
CASE 2: run again: buildOutcome running then ok; terminals of the main and step=1 ids=["739c96-shell"] same id=true; tmux sessions now=""
CASE 3: failing build: buildOutcome=failed output held=true has-session=false
CASE 3: stop answered 200
CASE 3: stopped build: buildOutcome=failed exit=1 output held=true has-session=false
CASE 4: tab closed: answer=200 listed=false buildOutcome=none tmux calls during the stop=[]
CASE 5: before restart: listed exit=0 has-session=false
CASE 5: after restart: new list holds it=false
CASE 6: before the channel: has-session=true
CASE 6: after the first list: has-session=false listed exit=4 output="six-output\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\nPane is"
CASE 7: after end: has-session=false output read=["arg=a b;c"]
CASE 7: the folder a path of its output is read from (locate) is the repository=true
CASE 7: rerun: ok=true id=0d725d-shell same id=true env=["OCULUS_ARG_1=a b;c"] folder is repo=true
CASE 7: rerun output=["arg=a b;c"]
CASE 7: restart: ok=true id=0d725d-shell same id=true env=["OCULUS_ARG_1=a b;c"] folder is repo=true
CASE 7: restart output=["arg=a b;c"]
CASE 9: after end: has-session=false output="app-output"
CASE 9: run again: answer carries terminal=6bc94b-app same id=true has-session=true
CASE 10: watch reads working then idle; the watch's stop made tmux calls []; listed after the stop=false
CASE 11: pane held before the end, rows=ab6e91-shell; session ended; first held line="line 001853 "; at most 1 MiB=true
CASE 11: held replay bytes=1048366 output chars=1047220 ends with END-MARK=true has-session=false
CASE 12: rename ok=true restyle answer={"ok":true,"id":"272f31-shell"} listed title=Renamed icon=refresh color=red
CASE 12: rerun ok=true; new session title=Renamed icon=refresh color=red
CASE 13: control clients in the 3 s after the end=0; tmux calls for input and resize=[]; logged as failed=0
CASE 13: clear ok=true; screen after clear=""; split reads cwd=true
CASE 17: rows=["137ecf-shell","b3b20f-shell","dd1c34-claude"] of ["b3b20f-shell","137ecf-shell","dd1c34-claude"]
CASE 17: after a restart: sessions kept=true,true,true
CASE 18: stream task record task=true; rows=[]
 Test Files  1 passed (1)
      Tests  11 passed (11)
-> Reproduces the report's changed-tree output line for line, except the random ids and the order of case 17's "of" list (start order; the rows are sorted by id).

Check 9: grep -rn -i "remain-on-exit\|kept terminal\|keeps the pane\|TASK_OPTION\|tmux keeps\|kept by tmux\|stays in the list\|after its line ended" src tests config docs README.md --exclude=local.yml | wc -l
      39
Every hit read; none is a comment the change makes false (the docs/diagrams hits are labels).

Reviewer's own probe (private socket in the scratchpad), what paneFolder reads on the unchanged code for an ended task:
tmux -S <scratch>/s.sock new-session -d -s t1 -c <scratch>/w -- 'sh -c "cd /; exit 3"' \; set-option -t t1 remain-on-exit on ...; display-message -p -t t1 'dead=#{pane_dead} cur=[#{pane_current_path}] sess=[#{session_path}] ...'
dead=1 cur=[] sess=[/private/tmp/claude-502/s/472495111899/scratchpad/tm/w] cond=[/private/tmp/claude-502/s/472495111899/scratchpad/tm/w] start=[/private/tmp/claude-502/s/472495111899/scratchpad/tm/w]

Report claims rerun:
wc -l of the new and changed files: ended.ts 397, task-mark.ts 109, ended.test.ts 212, edit.ts 196, routes.ts 556, website.ts 262, run.ts 275, terminals-env.ts 90, session-list.ts 229, terminal-actions.test.ts 608, commands-fixture.ts 232; channel.ts 879, sessions.ts 854, context.ts 879, SessionList.svelte 511 (all as the report gives)
ls src/lib/server/machine/pty | wc -l -> 10; ls src/lib/server/machine/pty/panes | wc -l -> 10; ls tests/server/machine/pty | wc -l -> 10
ls -a .agents -> . .. plan.yaml
git show cae0e0292:<file> | wc -l: sessions.ts 866, channel.ts 871, context.ts 877, routes.ts 553 (the brief's premises reproduce)
git show cae0e0292:src/lib/server/machine/pty/panes/ended.ts -> fatal: path ... exists on disk, but not in 'cae0e0292'
```

## Verdicts

Items of the brief's "What to build", in its numbering:

- 1: holds. `terminalRows` (`session-list.ts:227-229`) filters `!entry.task`, `SessionList.svelte:206-208` calls it for `panes`; the group is skipped when `panes.length === 0` (`:217`) and the count is `panes.length` (`:225`). Case runs 1, 17 and 18 above. The Processes view is not in the diff.
- 2: holds. `EndedTasks.endFrom`/`#end` (`panes/ended.ts:319-385`) reads the pane again, captures with `-S -` and `-e`, keeps the last 1 MiB cut at a line (`heldOutput`), keeps the `display-message` record, `pane_start_command` words, `show-environment -s` values and the window size, then `kill-session`. Called from every list read (`channel.ts:403`), so a task ended while the server was down is ended at the first list (case 6). `ended.test.ts` first row, case runs 1, 5, 6, 11.
- 3: holds. The mark carries `server` (`task-mark.ts:20-22`, `startArgs` server from `options.ended?.server`); `endFrom` skips foreign rows, rows whose `markServer` is not this server, and `#end` requires `isOwnTerminal`. `ended.test.ts` 'leaves a task another server started...' and 'never ends a session named by hand, nor one whose mark names no server' pass.
- 4: holds. Every reader in the brief's list reaches the holder: list (`listTerminals` -> `over`, GET route passes `ended`), rename/icon/colour/clear (`edit.ts`), resize/steer/interrupt/Ctrl+C (`sessions.ts` and `routes.ts` guards), busy, chat names and `startTerminal`'s own check (route options carry `ended`), `keptLatex`/`keptRun`/command lookup and output (`paneOutput`), app output (`terminals-env.ts:46`), schedule state (channel list) and stop (`context.ts:420`); attach/screen/input/size and the control client through `#memory` (`channel.ts`). Case runs 1, 7, 9, 10, 12, 13. The locate change goes beyond the item: Spec 2, Behaviour 1.
- 5: violated, across two oculus servers only: Spec 3. Within one server it holds: `respawnTerminal` runs in `ended.again`'s turn and starts a held task as a new session under its id (`startAgain`, `sessions.ts:665-693`); `ended.test.ts` 'starts a run again that races the end...' asserts the `startAgain` path (`started?.id`), run.test.ts, terminal-actions.test.ts and website.test.ts rows, case runs 2, 7, 9, 12; `tasks.test.ts` 'runs a task again in the terminal that ended...' passes.
- 6: holds. `stopTerminal` in the id's turn drops a held record with no tmux call (`sessions.ts:750-758`); case run 4 `tmux calls during the stop=[]`; terminal-actions row asserts `driver.calls.slice(calls)` is empty.
- 7: holds. Held until drop or `close()` (`ended.ts:391-396`); the schedule stop drops it (watch.test.ts row 'a command whose line ended', `killed: false`, not held); case runs 5 and 10.
- 8: holds. `ended.test.ts` 'leaves the shells and agents untouched by an end and by a restart'; case run 17.
- 9: holds. The named comments are rewritten (`model-machine.ts:463-467`, `builds.ts:8-14`, `run.ts:9-10` and `:21-26`, `latex.ts:14-33`, `sessions.ts:123-127`, the task-mark comment now `task-mark.ts:77-83`); check 9's 39 hits read, none false.

Cases of the brief's "Cases":

- 1: met, terminal-actions.test.ts 'holds an ended build, builds again under the id it kept, and cleans in another' (running, ok, session gone, output held) and case run 1 (`rows=[]`, attach sent output).
- 2: met, same row (`running` after the save, two starts under one session name, no respawn) and case run 2.
- 3: met, the same row (`failed` after status 1) and 'stops the build terminal of the main and no other terminal, and holds the stopped build as failed'; case run 3.
- 4: met, the first row's last lines (stop makes no tmux call, outcome `none`) and case run 4.
- 5: met, channel.test.ts rewritten row (second channel's list lacks it) and case run 5.
- 6: met, channel.test.ts rewritten row (first list ends it, attach sent the log) and case run 6.
- 7: met, run.test.ts 'starts the same line again under the same id, with its value, folder, title, icon and colour, once it is held' (Rerun) and case run 7 (Rerun and Restart); run.test.ts:150's row passes unchanged in check 1.
- 8: met, website.test.ts 'runs the command again under the same terminal id once its last run has ended' (refused `website-running` while running, second start under the same session).
- 9: met. Held output and run again by case run 9 (through `terminals-env.ts`'s `respawn`); the `tasks.ts:528-529` answer by `tasks.test.ts` 'runs a task again in the terminal that ended...' (G77's row; by reading, the end is queued in the same list read that resolves the test's wait, so the respawn takes the held path, though the row does not assert which path ran). The builder's reading of item 1 of "Not as the brief asked" holds: G35's app rows (`terminals-tmux.test.ts`, `terminals-scope.test.ts`) are app-terminal rows with no task, G46/G55/G140 have no app row, the brief writes a row "only by rewriting an existing row of those entries", and a case with no row falls to a quoted case run. This is the brief's letter, not a narrower reading.
- 10: met, watch.test.ts row 'a command whose line ended' (restarted, no `kill-session`, record dropped) and case run 10.
- 11: met, run.test.ts row (1200 lines of 1000 chars, held at most 1 MiB, ends with the last line) and case run 11.
- 12: met, run.test.ts row (rename and restyle listed, new session keeps title, icon, colour) and case run 12.
- 13: met, case run 13 (0 control clients, no tmux call for input and resize, nothing logged, clear empties, record cwd kept). The split itself is client-side; checked by reading `cwd` only.
- 14: met, `ended.test.ts` 'never ends a session started again under the same id after the end was seen' and 'starts a run again that races the end after the old session ended'. Across two servers see Spec 3.
- 15: met, `ended.test.ts` 'leaves a task another server started, which lists it until its own server ends it' (see Standards 2 on its fixed sleep).
- 16: met, `ended.test.ts` 'never ends a session named by hand, nor one whose mark names no server'.
- 17: met, `ended.test.ts` last row and case run 17.
- 18: met, case run 18 (`task=true; rows=[]`).

## 1. Spec

- `src/lib/server/machine/pty/panes/task-mark.ts:1-109` (new file): "Layer 2, server. The mark of a task terminal..."; what is wrong: the brief's file rule is "`pty/panes/`: one new file, more only when one passes its size limit"; `ended.ts` is 397 lines, far from its limit, and the second file was made to move the mark code out of `sessions.ts`. The move itself is needed (sessions.ts was 866 at base and the run-again code had to fit under 880) and the file is cohesive, but the brief's own condition for a second file did not hold; the code could have gone into `ended.ts` (about 500 lines). It leaves `pty/panes/` at 10 items, the folder limit (`ls | wc -l` -> 10); failure scenario: the next step that adds a file under `pty/panes/` is refused by `utils/tree/folder-check.sh` and must first split the folder; verdict: none (items hold). Judgment on the other paths outside the write list: `website/+server.ts` is needed by item 5 and case 8 (without `ended` in its options `keptRun` misses the held run and a press starts a new id) and is correct; `schedules-fixture.ts` is the G46 row's fixture and is needed for the rewritten row; `layer-views.*` and `layers.*` are regenerated output the diagrams test checks byte for byte (it passes). Write-list files left unchanged: `panes/driver.ts` (the channel's `#follow` hands it no held id; case 13: 0 clients), `start/chat.ts` (route options carry `ended`), schedule `watch.ts` (reads the sessions payload from the channel list), `tasks.ts` (`env.list()` holds the new terminal at once through `#ranAgain`), `latex/+server.ts` (reads `server.terminals.list()`): each judged correct by reading.
- `src/lib/server/machine/pty/edit.ts:144-145` and `src/routes/api/(files)/(local)/locate/+server.ts:18-19`: "const held = options.ended?.list().find((one) => one.id === id); if (held !== undefined) return held.cwd === '' ? null : held.cwd;"; what is wrong: a change no item asks for. Item 4 asks that every reader that finds an ended task today finds the held record "the same way"; today `paneFolder` of an ended task answers null (`#{pane_current_path}` of a dead pane is empty: the reviewer's probe printed `dead=1 cur=[]`), so locate read the relative path from the home folder. Without the change the step would also answer null (the session is gone), the same as today. The change makes locate read it from the task's start folder. The code is correct for that purpose; it is a new behaviour, not a reader kept; failure scenario: a reviewer or the landing take it as preserving behaviour and the look at landing does not check it; verdict: none (Behaviour 1 is the same change).
- `src/lib/server/machine/pty/panes/ended.ts:345-384`: "const read = await this.#run([...pane, PANE_FORMAT, ';', ...pane, LIST_FORMAT]) ... await Promise.all([capture-pane, show-environment]) ... await this.#run(['kill-session', '-t', session])"; what is wrong: the end checks `pane_dead`, the pane pid and the mark, then awaits two (or three, with `has-session`) more tmux calls, then kills the session unconditionally. The per-id turn serialises only this process. A second oculus server on the same tmux that lists the ended task can press Rerun or Restart on it (`rerunTask` -> `respawnTerminal` -> its own `ended.again`, held null -> `respawn-pane -k`) inside that window; the first server's `kill-session` then ends the run the second server just started. Item 5's last bullet ("The end never ends a session started after the end was seen") and the guarded entry ("never a session started again under the same id after the end was seen, and never a session another oculus server started") do not hold across servers. A conditional kill evaluated inside tmux closes the window, for example `if-shell -F -t <session> '#{&&:#{pane_dead},#{==:#{pane_pid},<pid>}}' 'kill-session -t <session>'`; failure scenario: the app on 8790 and a dev server share the default tmux; the dev server's tab of an app-started LaTeX build that just ended is pressed Rerun in the milliseconds while the app reads the pane; the app kills the new build and the dev server's tab closes; verdict: item 5 violated (across two servers).
- The builder's scratch edits (open item 881, already in the state file): a `python3 -` program and `sed -i` on `.agents/scratch/cases/o216.case.ts` and `.agents/scratch/files.txt`, a write outside the worktree, and a `cat >>` on the report; the brief allows only the case-run program and says a file is changed with the edit tool; failure scenario: case output that rests on an unapproved script; the reviewer's own rebuild and rerun reproduced every line (Verification, check 8), so nothing in the diff or the evidence rests on it; verdict: none.

## 2. Proof

- `.scratch/migration/agents/reviews/O216-report.md`, section "Each added or changed test, its failing line on the unchanged tree": "Run in a scratch copy of the worktree whose every changed source file was replaced by `git show cae0e0292:<path>` and whose two new source files were removed ... `website.test.ts` ... `AssertionError: expected false to be true` at `website.test.ts:495:60`"; what is wrong: the quoted failures cannot come from the setup described. `website.test.ts:40` and `terminal-actions.test.ts:23` import `EndedTasks` from `panes/ended.ts`, which does not exist at the base (`git show cae0e0292:src/lib/server/machine/pty/panes/ended.ts` -> fatal: not in 'cae0e0292'); with it removed, both files fail at import, as run.test.ts, channel.test.ts and watch.test.ts are said to. The assertion failures at `:495` and `:277`/`:410` need `ended.ts` present. By reading (the skill's rule for a test edited after its base run), every changed test fails on the unchanged tree at import only, so no quoted run shows a changed route row failing on the behaviour it checks; the decision resting on it is Proof's "seen failing first" for the terminal-actions and website rows; failure scenario: the orchestrator accepts behavioural red runs on the unchanged tree that were taken on a different tree; verdict: none (by reading, each row asserts the new behaviour and fails without it).
- `O216-report.md`, the report as a whole: what is wrong: parts the rules file requires are missing. No table of edits to existing assertions with before and after ("What every package obeys": "The report lists every edit to an existing assertion ... one row per changed line"), although terminal-actions, website, run, channel and watch rows change assertions (for example `expect(driver.respawns()).toEqual([['respawn-pane', '-k', '-t', session, latexmkLine()]])` removed, `killed` changed to `false`). No quoted grep of the added comments and titles for the history words (the reviewer's grep of the added lines found only present-tense uses: `edit.ts` "no longer listed", "still" in `sessions.ts`, `run.ts`, `website.ts`, `ended.ts`; none is history). No quoted grep before writing the helpers (`reason`, `until`; see Standards 2 and 4). No statement for the new mark key `server` of empty, duplicate and collision handling (by reading: `markServer` requires `min(1)`, so an empty value names no server and is never ended; zod strips it from the parsed job); failure scenario: the landing reads the changed assertions only from the diff, with no row it can tick, and a loosened assertion would pass unnoticed; verdict: none.

## 3. Standards

- `.scratch/migration/agents/guarded.md:97` (G35's Test line): "rerun 'respawns the same line in the same terminal after it ended' ... rerun `tests/server/machine/pty/channel.test.ts`, 'changes when a task terminal ends with the status it had, in a process run again' ... latex `terminal-actions.test.ts`: 'builds again in the terminal it kept, and cleans in another' ... 'stops the build terminal of the main and no other terminal'"; what is wrong: the diff renames all four titles (to 'starts the same line again under the same id, with its value, folder, title, icon and colour, once it is held', 'ends a task its server started at the first list, serves it held, and lists it no more once made again; a task of no server changes in a process run again', 'holds an ended build, builds again under the id it kept, and cleans in another', 'stops the build terminal of the main and no other terminal, and holds the stopped build as failed'), so the entry names four tests that no longer exist, and the report gives no old-to-new list for the orchestrator (rules file: "agents/guarded.md names it there by file and title"); failure scenario: G35 is written at landing with the new entry only, and four of its rows name no test, so a later step that changes G35's code runs nothing for them; verdict: none.
- `tests/server/machine/pty/ended.test.ts:127-128`: "await until(() => other.ended.list().length === 0, 'the other server to hold none'); await new Promise((resolve) => setTimeout(resolve, 500));"; what is wrong: the check that the other server does not end the task waits a fixed 500 ms after a wait that is true at once; the rules file says "A test waits on a signal ..., never on a fixed sleep or a wall-clock margin". A signal exists: after `other.refresh()` the list read calls `endFrom` synchronously, so `other.ended.inTurn(made.id, ...)` after that read settles any end it queued. Also `until` (`:29-36`) is a copy of `tests/server/machine/pty/sessions.test.ts:36`, not reused (rules file, "The principles every package is judged on": grep and reuse); failure scenario: under load the other server's poll has not read the list within 500 ms, and a regression in which it ends a task it did not start passes; verdict: none.
- `tests/server/machine/pty/channel.test.ts:285-350`: "it('ends a task its server started at the first list, serves it held, and lists it no more once made again; a task of no server changes in a process run again', ..."; what is wrong: two inputs with different outcomes (a task of this server, a task whose mark names none) and a restart are put in one `it`; the rules file asks for "one row per input that gives a different outcome"; failure scenario: a failure in the first half hides whether the no-server half still holds, and guarded.md must name a title that describes two behaviours; verdict: none.
- `src/lib/server/machine/pty/panes/ended.ts:173-176`: "export function reason(error: unknown): string { return error instanceof Error ? error.message : String(error); }"; what is wrong: the step turns channel.ts's file-local helper into an export of the ended-tasks module, beside the identical exported `reasonOf` of `src/lib/server/root/process/context/rebuild.ts:37` (DRY and cohesion, "The principles every package is judged on"); failure scenario: a later caller imports a generic log helper from `panes/ended.ts`, coupling an unrelated module to the holder of ended tasks; verdict: none.

## 4. Behaviour

- `src/lib/server/machine/pty/edit.ts:144-145`, `src/routes/api/(files)/(local)/locate/+server.ts:18-19`: "// An ended task the server holds is read from the folder its pane was in at its end."; what is wrong: a user-visible change the report's "Visible changes, before and after" does not list, and states wrongly elsewhere ("a held task's pane is gone, so `paneFolder` would answer null for it", implying it answered a folder before). Before: a relative path clicked in an ended task's output (a LaTeX log's `main.tex:3`) was read from the home folder, since a dead pane's `pane_current_path` is empty (the reviewer's probe: `dead=1 cur=[]`). After: it is read from the task's start folder and opens the file. The landing's look should include it: an ended build's tab, a click on a `main.tex:<line>` link, the file opening; failure scenario: the look at landing ticks the screen list without this change, and a regression in it later is not noticed; verdict: none.

## Declined to judge

- `npm run diagrams` (check 5's first half) was not run, since it rewrites `docs/diagrams/` and the reviewer edits no file; `tests/checks/diagrams/diagrams.test.ts` 'are what the source gives now, each file byte for byte' passes with `--testTimeout=60000`, which is the fact the regeneration exists for.
- Check 7's comparison with the base list: `.agents/scratch/unused-exports-base.txt` was removed with the scratch folder; settled by running `sh utils/unused-exports.sh` on a tree at cae0e0292. The current list names none of the step's new exports, and its `sessions.ts` line equals the report's.
- The builder's runs on the unchanged tree (the first case run, the 31-file run, the six-file run) were not repeated: they need a base tree, and the skill asks for no rerun of a test edited after its base run; judged by reading (Proof 1).
- The `jq` command over the builder's session transcript was not run: it reads under `~/.claude`, which this review may not read.
- `layers.dot` "server to data" is 704 to 706 in the diff where the report says 704 to 705; no decision rests on the count.
- Whether `engineDir()` gives the installed app and a dev checkout different identities (the brief's decision 5): it needs the installed app's bundle, outside the worktree; the look at landing with both servers running would settle it.
- What the Sessions view and the Terminal panel draw (the screen list of ruling 869), and a split of an ended task's tab: page behaviour, the look at landing.
- Check 10 (list items and sentence length of each new comment): read in passing, not judged item by item.
- The tests that timed out at 5000 ms (diagrams, history) were rerun with `--testTimeout=60000` as the brief allows; both runs are quoted above.

Reviewer usage: a75e6e12b8c08999a, claude-opus-5-5, 314326 tokens, 76 tool uses, 16m 25s.
