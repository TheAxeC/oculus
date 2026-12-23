# O239 report

## Not done

Everything in the brief is done.

What no run of mine can show, since a builder starts no Claude session and no tmux server, so it is for the orchestrator's landing check of a real connected folder:

- that a real tmux resolves the user option `@oculus_remote` in the formats of `list-sessions` and `list-panes`, keeps the pane of an ended server (`remain-on-exit`) and starts it again with `respawn-pane`;
- that Ctrl+C ends Claude's server within the ten seconds the keeper waits;
- whether `claude remote-control` writes a record of itself into Claude's own list of sessions, which would make the server itself a row of the Sessions view.

The section was read in the drawn markup of a mounted page, never seen in a browser: its look under both themes and in a narrow pane is the orchestrator's look.

## Open items of the state file, verbatim

`.scratch/migration/orchestrator-state.md`, lines 189 to 192:

> ## Open items (only what Axel must rule on; every report tells him these in plain words, decisions first, until he has ruled)
>
> An entry leaves this list for the closed log the moment Axel rules on it. What a review or a look found and no brief covered is not an open item: it is folded into an existing step in `plan.md` (Z468), never booked as a step of its own.

The list holds no entry.

## The cases' first run, on the unchanged source

Cases 1 and 2, `node .agents/scratch/usage-start.ts`: no `--settings`, as the brief says.

```
[env] [-u] [CLAUDE_CONFIG_DIR] [/opt/claude] [--model] [haiku] [--name] [oculus-usage-gmail]
[env] [CLAUDE_CONFIG_DIR=/tmp/my accounts/work] [/opt/claude] [--model] [haiku] [--name] [oculus-usage-work]
```

Cases 3 to 10, `npx vitest run tests/server/sessions/names`: 2 files, 20 tests passed; after one title was changed, `transcript-name.test.ts` alone: 18 passed. No source of these cases was changed by the step.

Cases 11 to 17, `npx vitest run tests/shell/panes/floats`: 11, 12, 13, 15 and 16 pass, 14 and 17 fail, as the brief says, and so does one case I added (a change made while a reloaded window waits for its workspace).

```
 [pass] app: a float returned to its page closes the window once the save is stored 74ms
 [pass] browser: a float returned to its page closes the window once the save is stored 22ms
 [pass] app: a float placed in a window again before the save is answered keeps the window 53ms
 [fail] app: a window the reader closes goes once its freed float is stored 16ms
   expected [ 'window' ] to deeply equal []
 [fail] app: a change made while a reloaded window waits for its workspace is stored first 12ms
   expected [ 'window' ] to deeply equal []
 [pass] app: a change another page was ahead of is made again on its save, and stored first 36ms
 [pass] app: a save that does not reach the server is sent again, the window open until then 24ms
 [fail] app: a save the server refuses keeps the window, which draws the stored float 13ms
   expected [ 'window' ] to deeply equal []
   float-window.client.test.ts:207:5, 216:5, 264:23
      Tests  3 failed | 5 passed (8)
```

(The marks and arrows vitest prints are written as words here.)

Cases 18 to 26 had nothing to run on the unchanged tree.

## The cases after the change

Cases 3 to 17 are the kept tests, green in check 2. The rest are case-run programs, whose sources are at the end of this report. Every program was run on the finished source; after the run of the section (cases 25 page part, 26) only comments and one type's `export` changed.

Cases 1 and 2, `node .agents/scratch/usage-start.ts`: the settings are one word, the rest as it was.

```
case 1
[env]
[-u]
[CLAUDE_CONFIG_DIR]
[/opt/claude]
[--settings]
[{"remoteControlAtStartup":false}]
[--model]
[haiku]
[--name]
[oculus-usage-gmail]

case 2
[env]
[CLAUDE_CONFIG_DIR=/tmp/my accounts/work]
[/opt/claude]
[--settings]
[{"remoteControlAtStartup":false}]
[--model]
[haiku]
[--name]
[oculus-usage-work]
```

Cases 18 to 23, `node .agents/scratch/keeper-cases.ts`. `<root>` is the scratch folder of the case. The `\;` in the terminal name of case 19 is the escape tmux takes off the end of an argument (`tmuxValue`); the stand-in holds the argument as it was given.

```
== case 18
add {"ok":true} {"ok":true} {"ok":true}
sessions ["oculus-c1f37b-claude","oculus-5ab13a-claude","oculus-cd5b06-claude"]
  in [<root>/one] config [<root>/acc-gmail] words [remote-control] [--spawn=same-dir] [--no-create-session-in-dir]
  in [<root>/one] config [<root>/acc-work] words [remote-control] [--spawn=same-dir] [--no-create-session-in-dir]
  in [<root>/two] config [<root>/acc-gmail] words [remote-control] [--spawn=same-dir] [--no-create-session-in-dir]
starts 3
built again: sessions ["oculus-c1f37b-claude","oculus-5ab13a-claude","oculus-cd5b06-claude"] starts 3
gmail [{"folder":"<root>/one","terminal":"c1f37b-claude","state":"connected","sessions":0},{"folder":"<root>/two","terminal":"cd5b06-claude","state":"connected","sessions":0}]
work [{"folder":"<root>/one","terminal":"5ab13a-claude","state":"connected","sessions":0}]
started after the machine restarted: sessions ["oculus-c1f37b-claude","oculus-cd5b06-claude","oculus-5ab13a-claude"]
work left the settings: sessions ["oculus-c1f37b-claude","oculus-cd5b06-claude"] lines of the file 3
== case 19
{"ok":true}
Claude runs in [<root>/my 'odd' "caf<e acute>" $(touch ran) folder;] config [<root>/acc-gmail] words [remote-control] [--spawn=same-dir] [--no-create-session-in-dir]
the same folder true nothing ran beside it true
row <root>/my 'odd' "caf<e acute>" $(touch ran) folder; terminal name my 'odd' "caf<e acute>" $(touch ran) folder\;
== case 20
served, none {"state":"connected","sessions":0}
served, 3 {"state":"connected","sessions":3}
served, 1 {"state":"connected","sessions":1}
trust {"state":"asking"}
first time {"state":"asking"}
first time answered {"state":"connecting"}
answered and served {"state":"connected","sessions":0}
empty {"state":"connecting"}
ended, no login {"state":"ended","why":"login","said":""}
ended, no program {"state":"ended","why":"not_started","said":""}
ended, network {"state":"ended","why":"said","said":"Connection lost for 10 minutes, exiting"}
ended, empty {"state":"ended","why":"not_running","said":""}
== case 21
after a poll [{"state":"ended","why":"said","said":"Network gone"},{"state":"asking"}] published 1
after another ["start oculus-d99dcc-claude","start oculus-3bb12a-claude"] published 1
at the refresh ["again oculus-d99dcc-claude"] ["connected","asking"]
== case 22
answer {"ok":true} ["send-keys C-c file: {\"folders\":[]}","kill-session  file: {\"folders\":[]}"] rows 0 sessions 0
the stop fails {"ok":false,"refusal":"not stopped","said":"server exited unexpectedly"} rows [{"folder":"<root>/one","terminal":"efb4c2-claude","state":"connected","sessions":0}]
pressed again {"ok":true} rows 0 sessions 0
beside another turn {"ok":true} ["keys oculus-efb4c2-claude C-c","kill oculus-efb4c2-claude"] sessions 0 rows 0 0
after its turn began {"ok":true} ["again oculus-efb4c2-claude","keys oculus-efb4c2-claude C-c","kill oculus-efb4c2-claude"] sessions 0
== case 23
missing rows 0 sessions 0 Add {"ok":true} file {"folders":[{"account":"<root>/acc-gmail","folder":"<root>/one"}]} sessions 1
not JSON rows 0 sessions 0 Add {"ok":false,"refusal":"record unreadable","said":"<root>/state/remote-control.json"} file {"folders":[ sessions 0
other shape rows 0 sessions 0 Add {"ok":false,"refusal":"record unreadable","said":"<root>/state/remote-control.json"} file {"folders":[{"account":"~/.claude","folder":3}]} sessions 0
deleted since [{"folder":"<root>/gone","terminal":"0e494a-claude","state":"ended","why":"folder_gone","said":""}] calls []
Disconnect {"ok":true} rows 0 file {"folders":[]}
```

Case 24 and the server's part of 25, `node .agents/scratch/route-cases.ts`. In case 25 the server is pid 100, the session the reader started through it pid 101, and 102 a process of that session's own.

```
== case 24
no token 403 {"error":"forbidden"} lines none starts 0
wrong token 403 {"error":"forbidden"} lines none starts 0
unknown account 404 {"error":"account not found"} lines none starts 0
Codex account 404 {"error":"account not found"} lines none starts 0
relative path 400 {"error":"bad folder","said":""} lines none starts 0
a file 400 {"error":"bad folder","said":""} lines none starts 0
not there 400 {"error":"bad folder","said":""} lines none starts 0
no verb 400 {"error":"bad body"} lines none starts 0
added 200 {"status":"ok"} lines 1 starts 1
added twice 200 {"status":"ok"} lines 1 starts 1
added with a slash 200 {"status":"ok"} lines 1 starts 1
disconnected 200 {"status":"ok"} lines 0 starts 1
disconnected again 200 {"status":"ok"} lines 0 starts 1
to apps closed
== case 25
terminal 75c32e-claude one remote true
terminal aaaaaa-shell mine remote false
panes format #{session_name} #{pane_pid}#{?@oculus_remote, remote,}
panes [{"session":"oculus-75c32e-claude","terminal":"75c32e-claude","usage":false,"remote":true,"pid":100},{"session":"oculus-aaaaaa-shell","terminal":"aaaaaa-shell","usage":false,"pid":200},{"session":"oculus-usage-gmail","terminal":null,"usage":true,"pid":300}]
agents 1
process 200 -zsh terminal aaaaaa-shell
process 100 /opt/bin/claude remote-control --spawn=same-dir terminal -
process 101 /opt/bin/claude --print terminal -
process 102 /opt/bin/claude --mcp terminal -
```

Case 26 and the page's part of 25: the Usage view mounted in jsdom over a real client store with `fetch` answered by the run (`npx vitest run tests/shell/panes/floats/o239-run.client.test.ts`, a temporary file that is gone; it printed to a file).

```
no folder
 trees 1 before Live sessions, after Account:  | details | remote
  row Remote Control level 1 tabindex 0 text Remote Control Add folder dot - end - ["Remote Control tabindex=-1","Add folder tabindex=-1"]
one folder
 trees 1 before Live sessions, after Account:  | details | remote
  row Remote Control level 1 tabindex 0 text Remote Control Add folder 1 dot - end - ["Remote Control tabindex=-1","Add folder tabindex=-1"]
  row hub connected, 1 session level 2 tabindex -1 text hub /w/hub Disconnect connected, 1 session dot --tone: var(--c-green); end color: var(--c-green-txt); ["Disconnect tabindex=-1"]
more
 trees 1 before Live sessions, after Account:  | details | remote
  row Remote Control level 1 tabindex 0 text Remote Control Add folder 6 dot - end - ["Remote Control tabindex=-1","Add folder tabindex=-1"]
  row hub connected, 1 session level 2 tabindex -1 text hub /w/hub Disconnect connected, 1 session dot --tone: var(--c-green); end color: var(--c-green-txt); ["Disconnect tabindex=-1"]
  row cathedra Claude asks a question level 2 tabindex -1 text cathedra /w/cathedra Disconnect Claude asks a question dot --tone: var(--c-amber); end color: var(--c-amber-txt); ["cathedra Claude asks a question tabindex=-1","Disconnect tabindex=-1"]
  row a-very-long-folder-name-that-no-narrow-pane-holds not connected: Connection lost level 2 tabindex -1 text a-very-long-folder-name-that-no-narrow-pane-holds /w/a-very-long-folder-name-that-no-narrow-pane-holds not connected: Connection lost Disconnect not connected: Connection lost dot --tone: var(--c-red); end color: var(--c-red-txt); ["Disconnect tabindex=-1"]
  row new connecting level 2 tabindex -1 text new /w/new Disconnect connecting dot --tone: var(--c-amber); end color: var(--c-amber-txt); ["Disconnect tabindex=-1"]
  row old not connected: the folder is not there level 2 tabindex -1 text old /w/old not connected: the folder is not there Disconnect not connected: the folder is not there dot --tone: var(--c-red); end color: var(--c-red-txt); ["Disconnect tabindex=-1"]
  row two connected, 2 sessions level 2 tabindex -1 text two /w/two Disconnect connected, 2 sessions dot --tone: var(--c-green); end color: var(--c-green-txt); ["Disconnect tabindex=-1"]
keys
 on the heading, Add folder 0
 Down: hub connected, 1 session Disconnect 0
 Down: cathedra Claude asks a question
 Enter on the asking row: ["bbbbbb-claude","bbbbbb-claude","bbbbbb-claude"] keyboard asked for bbbbbb-claude
Disconnect with one session
 question Disconnect hub? This ends 1 running session. Cancel Confirm posts []
 cancelled: posts [] dialog gone
 confirmed: posts ["/api/usage/remote {\"account\":\"gmail\",\"folder\":\"/w/hub\",\"connect\":false}"] Disconnect waits true
 refused: hub not disconnected: Claude did not stop: server exited
 once it stands otherwise: hub connecting
 none running: posts ["/api/usage/remote {\"account\":\"gmail\",\"folder\":\"/w/none\",\"connect\":false}"] dialog none
Add folder
 list with hub added ["cathedra","Other folder..."]
 picked ["/api/usage/remote {\"account\":\"gmail\",\"folder\":\"/w/cathedra\",\"connect\":true}"]
 trees 1 before Live sessions, after Account:  | details | remote
  row Remote Control level 1 tabindex 0 text Remote Control Add folder 2 dot - end - ["Remote Control tabindex=-1","Add folder tabindex=0"]
  row hub connecting level 2 tabindex -1 text hub /w/hub Disconnect connecting dot --tone: var(--c-amber); end color: var(--c-amber-txt); ["Disconnect tabindex=-1"]
  row none connected, 0 sessions level 2 tabindex -1 text none /w/none Disconnect connected, 0 sessions dot --tone: var(--c-green); end color: var(--c-green-txt); ["Disconnect tabindex=-1"]
  said Folder not added: the folder is not there
 with both added ["Other folder..."]
 other ["/api/folders/pick {\"single\":true}","/api/usage/remote {\"account\":\"gmail\",\"folder\":\"/elsewhere/picked\",\"connect\":true}"] said nothing
case 25, the page
 terminals ["999999-shell"] attachable ["999999-shell"] a tab can show ["aaaaaa-claude","999999-shell"]
 ends with its tab ["999999-shell"]
```

`trees 1` is one section for the two accounts drawn, so the Codex account has none. A button with `tabindex=-1` is reached once its row holds the tree's focus, when it becomes 0 ("on the heading, Add folder 0", "Down: hub ... Disconnect 0"). A narrow pane by reading: the row's name is cut with an ellipsis as in Live sessions, and the state takes at most 60% of the pane's width and is cut the same way; the folder's path, and why it is not connected, are whole on hover.

## DONE / NOT DONE

| Item | State | Proof |
|---|---|---|
| 1 usage sessions with Remote Control off | DONE | cases 1 and 2 |
| 2 G183 | DONE | check 2, `transcript-name.test.ts` |
| 3 G184 | DONE | check 2, `float-window.client.test.ts`, 8 cases |
| 4 the place of the tests | DONE | check 9 |
| 5 the keeper | DONE | cases 18 to 23 |
| 6 the route | DONE | case 24 |
| 7 its terminal | DONE | case 25, both parts, and "Enter on the asking row" of 26 |
| 8 the section | DONE | case 26 |
| 9 the words about it | DONE | `docs/HELP.md` Usage and Terminal, `docs/apps.md` `usage` row |
| 10 the entries | DONE | "Doc text" below |

The checks, run once after the last change, each at `nice -n 10`. The last round ran once.

| Check | State | Output |
|---|---|---|
| 1 `npm run diagrams` | DONE | exit 0; it rewrote `layers`, `layer-server`, `layer-state` and `layer-views` (`.dot` and `.svg`) |
| 2 the vitest line of the brief | DONE | `Test Files  5 failed / 260 passed (265)`, `Tests  6 failed / 3723 passed (3729)`; each of the six is `Error: Test timed out in 5000ms.` (`diagrams.test.ts` twice, `palette.test.ts`, `catalog-file-keys.test.ts`, `history.test.ts`, `hub-portfolio.test.ts`). Those five files alone with `--testTimeout 180000 --hookTimeout 180000`: `Test Files  5 passed (5)`, `Tests  71 passed (71)` |
| 3 the other files using `state-server.ts` | DONE | `grep -rl state-server tests` names the float test and four files under `tests/state/workbench`, all in check 2 and green |
| 4 prettier | DONE | `All matched files use Prettier code style!`, exit 0, with `--ignore-unknown`: without it prettier stops at the eight generated `.dot` and `.svg` files with "No parser could be inferred", and names no other file |
| 5 eslint | DONE | no output, exit 0 |
| 6 `npm run check` | DONE | `COMPLETED 5005 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| 7 the ASCII gate | DONE | nothing printed, exit 0; the added lines of `docs/HELP.md` and `docs/apps.md` hold 0 lines outside ASCII |
| 8 unused exports | DONE | `322` |
| 9 the moved test | DONE | `ls: tests/server/sessions/overrides.test.ts: No such file or directory`; `overrides.test.ts`, `transcript-name.test.ts` |
| 10 `grep -rn "remoteControlAtStartup" src` | DONE | `src/lib/server/machine/usage/refresh.ts:96:const USAGE_SETTINGS = JSON.stringify({ remoteControlAtStartup: false });` |

## Files, with line counts

New:

| Lines | File | What |
|---|---|---|
| 350 | `src/lib/server/machine/usage/remote/keeper.ts` | item 5: starts, reads, connects, disconnects |
| 78 | `src/lib/server/machine/usage/remote/record.ts` | item 5: `remote-control.json` and its lock |
| 56 | `src/lib/server/machine/usage/remote/screen.ts` | item 5: Claude's texts, the one place that names them |
| 145 | `src/lib/server/machine/usage/remote/sessions.ts` | item 5: the tmux sessions |
| 21 | `src/lib/server/machine/usage/command.ts` | item 5: the account's command line, shared with the usage session |
| 32 | `src/lib/server/machine/pty/start/remote-mark.ts` | item 7: the mark on the tmux session |
| 11 | `src/routes/api/(machine)/usage/remote/+server.ts` | item 6 |
| 119 | `src/lib/state/system/machine/usage/remote-folders.svelte.ts` | item 8: the presses and their refusals |
| 47 | `src/lib/state/system/machine/usage/remote-words.ts` | item 8: a row's words and colour |
| 41 | `src/lib/state/system/machine/usage/usage-refusal.ts` | item 8: a refusal in words, shared with Refresh |
| 229 | `src/lib/views/system/machine/usage/RemoteFolders.svelte` | item 8 |
| 173 | `tests/server/sessions/names/transcript-name.test.ts` | item 2 |
| 87 | `tests/server/sessions/names/overrides.test.ts` | item 4, moved, imports only |
| 276 | `tests/shell/panes/floats/float-window.client.test.ts` | item 3 |

Changed:

| Lines | File | Item |
|---|---|---|
| 426 | `src/lib/server/machine/usage/refresh.ts` | 1, 5, 6 |
| 594 | `src/lib/server/machine/usage/accounts.ts` | 5 |
| 213 | `src/lib/server/machine/usage/watch.ts` | 5 |
| 57 | `src/lib/server/machine/usage/routes.ts` | 6 |
| 159 | `src/lib/server/machine/processes/read.ts` | 7 |
| 221 | `src/lib/server/machine/pty/panes/listing.ts` | 7 |
| 562 | `src/lib/server/machine/pty/routes.ts` | 7 |
| 858 | `src/lib/server/machine/pty/sessions.ts` | 7 |
| 875 | `src/lib/server/root/context.ts` | 5 |
| 226 | `src/lib/server/root/watch/pollers.ts` | 5 |
| 310 | `src/lib/data/helpers/files/apps/apps.ts` | 6 |
| 97 | `src/lib/data/model/accounts/model-usage.ts` | 5 |
| 879 | `src/lib/data/model/index.ts` | 5 |
| 872 | `src/lib/data/model/machine/model-machine.ts` | 7 |
| 72 | `src/lib/data/model/machine/session-link.ts` | 7 |
| 82 | `src/lib/shell/panes/floats/FloatWindow.svelte` | 3 |
| 67 | `src/lib/shell/window/desktop-windows.svelte.ts` | 3 |
| 880 | `src/lib/state/client/context.ts` | 3 (at the limit) |
| 554 | `src/lib/state/shared/stores/page-state.svelte.ts` | 3 |
| 763 | `src/lib/state/workbench/layout.svelte.ts` | 3 |
| 276 | `src/lib/state/workbench/layout/saved/storage.ts` | 3 |
| 597 | `src/lib/state/sessions/folds.ts` | 7 |
| 146 | `src/lib/state/sessions/terminal/terminal-payloads.ts` | 7 |
| 760 | `src/lib/state/sessions/terminals.svelte.ts` | 7 |
| 77 | `src/lib/state/system/machine/usage/usage-refresh.svelte.ts` | 8 |
| 89 | `src/lib/state/system/machine/usage/usage.ts` | 8 |
| 494 | `src/lib/views/sessions/terminal/Terminal.svelte` | 7 |
| 779 | `src/lib/views/sessions/terminal/terminal-list.ts` | 7, comments only |
| 479 | `src/lib/views/sessions/terminal/list/TerminalList.svelte` | 7 |
| 150 | `src/lib/views/sessions/terminal/list/tab-actions.svelte.ts` | 7 |
| 59 | `src/lib/views/shared/card/pane-fold.ts` | 8, comment only |
| 341 | `src/lib/views/system/machine/usage/Account.svelte` | 8 |
| 152 | `src/lib/views/system/machine/usage/Usage.svelte` | 8, comment only |
| 101 | `config/text/views/system/machine/usage.yml` | 8 |
| 672 | `docs/HELP.md` | 9 |
| 860 | `docs/apps.md` | 9 |
| 160 | `tests/fixtures/state-server.ts` | 3 |
| 253 | `tests/server/machine/usage/logged-out.test.ts` | 5: the new option `stateFolder`, and its tmux stand-in leaves the keeper's `list-sessions` out of the commands it notes |
| 275 | `tests/server/root/context-fixture.ts` | 5: the new members of two types |

Files outside the brief's path list, each needed by the item named: `src/lib/views/sessions/terminal/` (4 files) and `src/lib/views/shared/card/pane-fold.ts`, `src/lib/views/system/machine/usage/Usage.svelte` for comments made false. `src/lib/server/transcripts/names.ts`, `root/watch/local.ts`, `root/process/`, `state/client/shapes/client-state.ts` and `docs/data-map.md` are in the list and needed no change.

Existing assertions edited: none.

Folder sizes (`ls | wc -l`): `machine/usage` 8, its `remote` 4, `pty/start` 5, `state/.../usage` 7, `views/.../usage` 3, `tests/server/sessions` 10, its `names` 2, `tests/shell/panes` 2.

## Judgment calls the brief left open

1. A folder whose account left the settings has its server ended when the keeper is built, which is when the settings are read, and not at a refresh, since another Oculus on the machine may run with settings that hold the account.
2. The keeper marks each tmux session with the record it serves (`@oculus_remote`: record, account, folder). A server that runs for a folder the record does not hold is shown as a row until it is ended, which every refresh tries, so nothing is served without a row.
3. A turn of the keeper and a press hold a lock file beside the record (`remote-control.json.lock`, by the `takeLock` the other records use). A press that waits longer than 20 seconds is refused with "another Oculus window is changing the folders, try again".
4. With a record that does not read, running servers are left running and shown, nothing is started, and Add and Disconnect are refused with the file's name.
5. The wait after Ctrl+C is 10 seconds, then the tmux session is ended.
6. The shell line enters the folder itself (`cd <folder> && exec ...`) and the tmux session starts in `/`, since tmux opens the home folder in place of one that is gone, and home would then be served.
7. When nothing runs for a folder and nothing says why, the row says "not connected: Claude Code is not running".
8. The terminal of a remote folder has no Kill, Rename, Change Icon, Change Color or Clear, and the server refuses a stop of it. Split stays. It opens with no label of its own given to the tab.
9. The section is a tree of its own: one stop of Tab, then the arrow keys, as the other trees are. Its fold is kept as Live sessions' is.
10. Add folder is always drawn on the heading; Disconnect shows under the pointer or focus. Both are icon buttons with their words as name and tooltip, as Refresh and the other controls of a row are.
11. The hover of a row that is not connected, or whose Disconnect was refused, has the reason on a second line under the path. A refused Disconnect stands in the place of the state until the state changes or Disconnect is pressed again; a refused Add stands in a line under the section's rows until the next Add.
12. A refused save of a float's own window with a sentence sends its arrangement back to the stored one; a main page goes on showing its own, as it does without this step. `saved()` waits as well for a change held while a reloaded page has not been told its workspace, which has the added case.
13. On a tmux older than 3.3, the line "Pane is dead" tmux writes itself may be the last line of an ended server's screen, and so the reason shown.

Behaviour outside the brief I read on the way and left as it is:

- `page-state.svelte.ts`, `answered`: a save that does not reach the server, with another page's save heard meanwhile and no newer change waiting, is dropped for the one heard and not made again.
- `startArgs` hands a terminal's folder to tmux's `-c` without escaping `#` or a trailing `;`. The sessions of this step pass `/`.

## Visible changes, before and after

- Claude's list of sessions on the phone and on claude.ai: before, the sessions Oculus starts to read the usage can appear there; after, a new one does not.
- Usage view, under each Claude account, below Account and above Live sessions: before, nothing; after, a foldable section "Remote Control" with the number of its folders, with no number while there is none.
- Its heading: before, nothing; after, a button "Add folder" with a menu of the workspace's folders not yet added, then "Other folder...", which opens the system's folder panel.
- A row: before, nothing; after, a coloured dot, the folder's name with its whole path on hover, and at the right "connected, 2 sessions" (green), "connecting" (amber), "Claude asks a question" (amber) or "not connected: <why>" (red), and under the pointer or focus "Disconnect".
- `<why>`: after, "Claude Code needs a login", "the folder is not there", "Claude Code did not start", "Claude Code is not running", or the last line Claude printed.
- A press on "Claude asks a question": before, nothing; after, Claude's own screen opens in a terminal tab with the keyboard in it.
- Disconnect with sessions running: after, "Disconnect hub? This ends 1 running session." with Cancel and Confirm; with none running it disconnects at once.
- A refused Disconnect: after, the row says "not disconnected: <why>"; a refused Add: after, a line under the rows says "Folder not added: <why>".
- A Codex account: unchanged.
- A float's own window whose change the server refuses to save: before, the window closes and the change is gone; after, it stays open, draws the float as it is stored, and the notice says why.
- Help, Usage and Terminal sections: after, the lines of item 9.

## Doc text

For `.scratch/migration/agents/guarded.md`:

```
- G183. A rename in Oculus only adds to Claude's session file: what the file held stands unchanged at its start, a line Claude has not finished is left alone, and no file but a session's own of a given account is touched or made.
  Code: `writeName` in `src/lib/server/sessions/names/transcript-name.ts`.
  Test: `tests/server/sessions/names/transcript-name.test.ts`, describe "a rename adds at the end of Claude's session file and changes nothing before it", its rows 'a running session, its file ending in a newline: the two lines', 'a running session, its last line not finished: nothing', 'an ended session, its last line with no newline: a newline and the two lines', 'the last name line has the name: nothing', 'an earlier name line has the name and a later one another: the two lines', 'an empty name over a given one: the two lines with the empty name', each with and without its callers' read, and 'writes any name as two lines of JSON that read back as the name'; describe "a rename touches no file but a session's own of a given account", "leaves a link to a session's file and the file it names", 'leaves a file outside the given folders, and names it once its folder is given', 'names a file under a given folder that is itself a link', "leaves a file alone for the name of Oculus's own usage session", 'makes no file at a path with none'.

- G184. A change made in a float's own window is saved before the page closes that window, and a save the server refuses keeps the window open, drawing the float as it is stored.
  Code: `src/lib/shell/panes/floats/FloatWindow.svelte`; `useDesktopWindows` in `src/lib/shell/window/desktop-windows.svelte.ts`; `saved` of `createPageState` in `src/lib/state/shared/stores/page-state.svelte.ts` and of `createStorage` in `src/lib/state/workbench/layout/saved/storage.ts`.
  Test: `tests/shell/panes/floats/float-window.client.test.ts`, 'app: a float returned to its page closes the window once the save is stored', 'browser: a float returned to its page closes the window once the save is stored', 'app: a float placed in a window again before the save is answered keeps the window', 'app: a window the reader closes goes once its freed float is stored', 'app: a change made while a reloaded window waits for its workspace is stored first', 'app: a change another page was ahead of is made again on its save, and stored first', 'app: a save that does not reach the server is sent again, the window open until then', 'app: a save the server refuses keeps the window, which draws the stored float'.
```

Line 93 (G8) names the moved file twice, each time as

```
`tests/server/sessions/overrides.test.ts`, 'keeps the keys it was not given, and the entries of other sessions'
```

and each becomes

```
`tests/server/sessions/names/overrides.test.ts`, 'keeps the keys it was not given, and the entries of other sessions'
```

Line 130 (G31) names it once, as

```
session overrides: `tests/server/sessions/overrides.test.ts`, 'writes a missing file and refuses one it cannot read, leaving it as it was'
```

which becomes

```
session overrides: `tests/server/sessions/names/overrides.test.ts`, 'writes a missing file and refuses one it cannot read, leaving it as it was'
```

The rest of both lines stays. `grep -n "overrides.test" agents/guarded.md` names lines 93 and 130 only.

## What in the brief was wrong

- Check 4 as worded cannot print its line once check 1 has rewritten diagrams: prettier has no parser for `.dot` and `.svg` ("No parser could be inferred for file ..."). With `--ignore-unknown` it prints it.
- Nothing else: every case of the first run came out as the brief says.

## Self-checks

Comment words. `(git diff -U0; the new files) | grep` for before, used to, no longer, still, previously, now, was, were, already over the added comment lines and titles, each hit read. The hits of the words the spec names, all present-tense sentences about order or a state in time, none a comparison with an earlier form of the code:

- `FloatWindow.svelte`: "a save still on its way would go with it"; `page-state.svelte.ts`: "refused with a sentence while the page still shows it": a state while the program runs.
- `keeper.ts`: "A holder that still runs is never overtaken"; `sessions.ts`: "a pane whose program still runs", "still serves its folders": the same.
- `transcript-name.test.ts`: "changes nothing before it": the place in the file. `float-window.client.test.ts`: "is saved before the page closes that window", "`reloaded` draws the workspace it had before", "again before the save is answered keeps the window", "waits before it sends the save again": the order of events in a case.
- The other hits ("was refused", "was read last", "now holds") say what an event gave.

Names changed, `grep -rl` over `src tests docs README.md config` (no `local.yml` read): `usageStarters` in `root/context.ts` and `root/watch/pollers.ts`; `createPageState` in `page-state.svelte.ts` and `client/context.ts`; `parsePanes` in `listing.ts`; `listedTerminals` in `terminals.svelte.ts` and `Terminal.svelte`; `joinUsageAccounts` in `accounts.ts` and `watch.ts`; `usageStartArgs` in `refresh.ts`; `refusalText` of the usage store in its three files; `overrides.test` nowhere. No page of `docs` or `README.md` names one of them.

Unused exports: 322 lines, the base's count; no new name is on the list.

Texts that describe what the step changes:

| Text | State |
|---|---|
| `docs/HELP.md` Usage | rewritten: four lines on Remote Control |
| `docs/HELP.md` Terminal, the line on closing a tab | rewritten: the tab of a Remote Control folder's screen |
| `docs/HELP.md` Processes, the other Terminal lines | still true |
| `docs/apps.md` `usage` row | rewritten: "and its Remote Control folders" |
| `docs/apps.md` `sessions` row and both payload rows (`{ records, workspaces, terminals? }`, `{ accounts, days, builtAt }`) | still true |
| `docs/data-map.md` | still true: it lists the hub's files and no file of `~/.oculus` |
| `README.md` | still true: it names no part of this |
| heads of `refresh.ts`, `accounts.ts`, `watch.ts`, `usage/routes.ts`, `FloatWindow.svelte`, `desktop-windows.svelte.ts`, `page-state.svelte.ts`, `usage-refresh.svelte.ts`, `Account.svelte`, `Usage.svelte`, `pane-fold.ts`, `Terminal.svelte`, `terminal-list.ts`, `state-server.ts` | rewritten where the step made them false |
| `src/desktop/windows/windows.ts:15`, `transcripts/names.ts:9` | still true |

No process of mine runs, and the scratch files are removed. For a time I kept copies of the case programs and their output in the session scratchpad, outside the worktree, which `spec.md` line 34 does not allow; they are removed.

## The case-run programs

They lived in `.agents/scratch/`; to run them again, put them there. They need a folder of the worktree and Node 24.

`usage-start.ts` (cases 1 and 2):

```ts
// Cases 1 and 2: the command line `usageStartArgs` hands tmux, read by sh into its words.
import { execFileSync } from 'node:child_process';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { usageStartArgs } from '../../src/lib/server/machine/usage/refresh.ts';

const accounts = [
    { tool: 'claude', label: 'gmail', dir: join(homedir(), '.claude') },
    { tool: 'claude', label: 'work', dir: '/tmp/my accounts/work' }
];
for (const [index, account] of accounts.entries()) {
    const args = usageStartArgs(account as never, '/hub', '/opt/claude', 'haiku');
    const line = args[args.indexOf('--') + 1];
    const words = execFileSync('sh', ['-c', `printf '[%s]\\n' ${line}`], { encoding: 'utf8' });
    console.log(`case ${String(index + 1)}\n${words}`);
}
```

`fake-tmux.ts`, the stand-in the next two use:

```ts
// A tmux stand-in for the case runs: it holds the sessions it is told to start, reads the shell
// line each one is given through sh with a stub Claude, and answers the keeper's commands.
import { execFileSync } from 'node:child_process';
import { chmodSync, mkdtempSync, realpathSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export type Held = { line: string; dead: boolean; status: string; mark: string; screen: string; name: string };

export const SERVED = 'Remote Control\n  Capacity: 0/32\n';

/** A scratch folder, its links resolved. */
export function scratch(): string {
    return realpathSync(mkdtempSync(join(tmpdir(), 'oculus-o239-')));
}

/** A program that prints the folder it runs in, its account folder and its words. */
export function stubClaude(folder: string): string {
    const file = join(folder, 'claude');
    writeFileSync(
        file,
        '#!/bin/sh\nprintf "in [%s] config [%s] words" "$(pwd)" "${CLAUDE_CONFIG_DIR-unset}"\nprintf " [%s]" "$@"\n'
    );
    chmodSync(file, 0o755);
    return file;
}

export function fakeTmux() {
    const sessions = new Map<string, Held>();
    const calls: string[] = [];
    const at = { killFails: false, ctrlC: (one: Held): void => void (one.dead = true) };
    const value = (args: string[], option: string): string => {
        const found = args.indexOf(option);
        return found === -1 ? '' : args[found + 1];
    };
    const run = async (args: string[]): Promise<string> => {
        await Promise.resolve();
        const target = value(args, '-t').replace(/^=/, '').replace(/:$/, '');
        switch (args[0]) {
            case 'new-session': {
                const name = value(args, '-s');
                if (name.startsWith('oculus-usage-')) throw new Error('no usage session here');
                if (sessions.has(name)) throw new Error(`duplicate session: ${name}`);
                const line = args[args.indexOf('--') + 1];
                calls.push(`start ${name}`);
                sessions.set(name, {
                    line, dead: false, status: '', mark: value(args, '@oculus_remote'),
                    screen: SERVED, name: value(args, '@oculus_name')
                });
                return '';
            }
            case 'respawn-pane': {
                const held = sessions.get(target);
                if (held === undefined || !held.dead) throw new Error('pane still active');
                calls.push(`again ${target}`);
                Object.assign(held, { dead: false, status: '', screen: SERVED, line: args.at(-1) });
                return '';
            }
            case 'list-sessions':
                if (sessions.size === 0) throw new Error('no server running on /tmp/fake');
                return [...sessions].map(([name, one]) =>
                    [name, one.dead ? '1' : '0', one.status, one.mark].join('\t')).join('\n');
            case 'capture-pane': {
                const held = sessions.get(target);
                if (held === undefined) throw new Error(`can't find pane: ${target}`);
                return held.screen;
            }
            case 'send-keys': {
                calls.push(`keys ${target} ${args.at(-1) ?? ''}`);
                const held = sessions.get(target);
                if (held !== undefined) at.ctrlC(held);
                return '';
            }
            case 'kill-session':
                if (target.startsWith('oculus-usage-')) throw new Error("can't find session");
                calls.push(`kill ${target}`);
                if (at.killFails) throw new Error('server exited unexpectedly');
                sessions.delete(target);
                return '';
            default:
                throw new Error(`not in the stand-in: ${args.join(' ')}`);
        }
    };
    const read = (name: string): string =>
        execFileSync('sh', ['-c', sessions.get(name)?.line ?? 'exit 9'], { cwd: '/', encoding: 'utf8' });
    return { sessions, calls, at, run, read };
}

/** A clock that moves only by the waits asked of it. */
export function clock() {
    let time = Date.parse('2026-01-01T00:00:00Z');
    return {
        now: () => time,
        pause: async (ms: number): Promise<void> => {
            time += ms;
            await new Promise((resolve) => setTimeout(resolve, 1));
        }
    };
}

/** Let the turns and reads under way end; `poll` waits for the keeper's next read as well. */
export function settle(poll = false): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, poll ? 5400 : 250));
}
```

`keeper-cases.ts` (cases 18 to 23):

```ts
// Cases 18 to 23, over the keeper with a tmux stand-in, a clock and a state folder of the run's own.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { remoteFolders } from '../../src/lib/server/machine/usage/remote/keeper.ts';
import { endedState, runningState } from '../../src/lib/server/machine/usage/remote/screen.ts';
import { watchUsageRefresh } from '../../src/lib/server/machine/usage/refresh.ts';
import { clock, fakeTmux, scratch, SERVED, settle, stubClaude } from './fake-tmux.ts';

const roots: string[] = [];
function place() {
    const root = scratch();
    roots.push(root);
    const folder = (name: string): string => {
        mkdirSync(join(root, name), { recursive: true });
        return join(root, name);
    };
    const accounts = [
        { tool: 'claude', label: 'gmail', dir: folder('acc-gmail') },
        { tool: 'claude', label: 'work', dir: folder('acc-work') }
    ] as never as Parameters<typeof remoteFolders>[0]['accounts'];
    const state = folder('state');
    const record = join(state, 'remote-control.json');
    const tmux = fakeTmux();
    let changes = 0;
    const keeper = (run = tmux.run) =>
        remoteFolders({
            accounts, stateFolder: state, claudeBin: stubClaude(root), run, ...clock(),
            onChange: () => { changes += 1; }
        });
    const short = (text: string): string => text.replaceAll(root, '<root>');
    return { root, folder, accounts, state, record, tmux, keeper, short, changes: () => changes };
}
const say = (...words: unknown[]): void =>
    console.log(...words.map((one) => (typeof one === 'string' ? one : JSON.stringify(one))));

say('== case 18');
{
    const at = place();
    const [gmail, work] = at.accounts;
    const one = at.folder('one');
    const two = at.folder('two');
    const keeper = at.keeper();
    await settle();
    say('add', await keeper.connect(gmail, one), await keeper.connect(work, one), await keeper.connect(gmail, two));
    say('sessions', [...at.tmux.sessions.keys()]);
    for (const name of at.tmux.sessions.keys()) say(' ', at.short(at.tmux.read(name)));
    say('starts', at.tmux.calls.filter((call) => call.startsWith('start')).length);
    keeper.close();
    // Oculus opened again: the refresher built whole, whose first refresh renews every account.
    const again = watchUsageRefresh({
        accounts: at.accounts, hub: '/', claudeBin: stubClaude(at.root), model: 'haiku',
        refreshMin: 60, stateFolder: at.state, run: at.tmux.run, ...clock()
    });
    await again.ready;
    await settle();
    say('built again: sessions', [...at.tmux.sessions.keys()], 'starts', at.tmux.calls.filter((call) => call.startsWith('start')).length);
    say('gmail', at.short(JSON.stringify(again.remoteFolders(gmail))));
    say('work', at.short(JSON.stringify(again.remoteFolders(work))));
    again.close();
    at.tmux.sessions.clear();
    const fresh = watchUsageRefresh({
        accounts: at.accounts, hub: '/', claudeBin: stubClaude(at.root), model: 'haiku',
        refreshMin: 60, stateFolder: at.state, run: at.tmux.run, ...clock()
    });
    await fresh.ready;
    await settle();
    say('started after the machine restarted: sessions', [...at.tmux.sessions.keys()]);
    fresh.close();
    const without = remoteFolders({
        accounts: [gmail], stateFolder: at.state, claudeBin: '/x', run: at.tmux.run, ...clock(), onChange: () => undefined
    });
    await settle();
    say('work left the settings: sessions', [...at.tmux.sessions.keys()], 'lines of the file', JSON.parse(readFileSync(at.record, 'utf8')).folders.length);
    without.close();
}

say('== case 19');
{
    const at = place();
    const odd = at.folder("my 'odd' \"caf\u00e9\" $(touch ran) folder;");
    const keeper = at.keeper();
    await settle();
    say(await keeper.connect(at.accounts[0], odd));
    const [[name, held]] = [...at.tmux.sessions];
    say('Claude runs', at.short(at.tmux.read(name)));
    say('the same folder', at.tmux.read(name).includes(`in [${odd}]`), 'nothing ran beside it', !existsSync(join(odd, 'ran')) && !existsSync(join(at.root, 'ran')));
    say('row', at.short(keeper.folders(at.accounts[0])[0].folder), 'terminal name', held.name);
    keeper.close();
}

say('== case 20');
{
    const qr = '\u001b[7m  \u001b[0m\u2588\u2580\u2584\u2588 \u2588\u2580\u2584\n\u2588\u2584 \u2580\u2588\u2584\u2588\n';
    const screens: [string, string][] = [
        ['served, none', `${qr}\u001b[32mReady\u001b[0m  research-hub \u00b7 main\n  \u001b[1mCapacity:\u001b[22m 0/32\n`],
        ['served, 3', `Ready\n\u001b[2mCapacity: 3/32\u001b[0m\n${qr}`],
        ['served, 1', `${qr}Capacity: 1/32\n`],
        ['trust', '\u001b[33mTrust this folder?\u001b[39m\n \u276f No, cancel\n   Yes, I trust this folder\n'],
        ['first time', '\u001b[1mEnable Remote Control? (y/n)\u001b[0m \n'],
        ['first time answered', 'Enable Remote Control? (y/n) y\n'],
        ['answered and served', `Enable Remote Control? (y/n) y\n${qr}Capacity: 0/32\n`],
        ['empty', '']
    ];
    for (const [name, screen] of screens) say(name, runningState(screen));
    const login = '\u001b[31mError: You must be logged in to use Remote Control.\u001b[39m\nRun claude and use /login.\n\nPane is dead (status 1)\n';
    say('ended, no login', endedState(login, 1));
    say('ended, no program', endedState('sh: /opt/claude: not found\n', 127));
    say('ended, network', endedState(`Capacity: 0/32\n\u001b[31mConnection lost for 10 minutes, exiting\u001b[0m\n${qr}\n`, 1));
    say('ended, empty', endedState('', 0));
}

say('== case 21');
{
    const at = place();
    const [gmail] = at.accounts;
    const keeper = at.keeper();
    await settle();
    await keeper.connect(gmail, at.folder('ends'));
    await keeper.connect(gmail, at.folder('asks'));
    const [ends, asks] = [...at.tmux.sessions.values()];
    Object.assign(ends, { dead: true, status: '1', screen: 'Network gone\n' });
    asks.screen = 'Trust this folder?\n';
    const before = at.changes();
    await settle(true);
    say('after a poll', keeper.folders(gmail).map(({ folder, terminal, ...state }) => state), 'published', at.changes() - before);
    await settle(true);
    say('after another', at.tmux.calls, 'published', at.changes() - before);
    await keeper.renew(gmail);
    say('at the refresh', at.tmux.calls.slice(2), keeper.folders(gmail).map((one) => one.state));
    keeper.close();
}

say('== case 22');
{
    const at = place();
    const [gmail] = at.accounts;
    const one = at.folder('one');
    const seen: string[] = [];
    const run = async (args: string[]): Promise<string> => {
        if (args[0] === 'send-keys' || args[0] === 'kill-session') {
            seen.push(`${args[0]} ${args[0] === 'send-keys' ? (args.at(-1) ?? '') : ''} file: ${at.short(readFileSync(at.record, 'utf8')).replace(/\s+/g, '')}`);
        }
        return at.tmux.run(args);
    };
    const keeper = at.keeper(run);
    await settle();
    await keeper.connect(gmail, one);
    say('answer', await keeper.disconnect(gmail, one), seen, 'rows', keeper.folders(gmail).length, 'sessions', at.tmux.sessions.size);

    await keeper.connect(gmail, one);
    at.tmux.at.killFails = true;
    at.tmux.at.ctrlC = () => undefined;
    say('the stop fails', await keeper.disconnect(gmail, one), 'rows', at.short(JSON.stringify(keeper.folders(gmail))));
    at.tmux.at.killFails = false;
    say('pressed again', await keeper.disconnect(gmail, one), 'rows', keeper.folders(gmail).length, 'sessions', at.tmux.sessions.size);

    // Another server's keeper takes its turn while Claude is still going.
    const other = at.keeper();
    await settle();
    await keeper.connect(gmail, one);
    at.tmux.calls.length = 0;
    at.tmux.at.ctrlC = (held) => void setTimeout(() => (held.dead = true), 30);
    const answers = await Promise.all([keeper.disconnect(gmail, one), other.renew(gmail)]);
    await other.renew(gmail);
    await keeper.renew(gmail);
    say('beside another turn', answers[0], at.tmux.calls, 'sessions', at.tmux.sessions.size, 'rows', keeper.folders(gmail).length, other.folders(gmail).length);

    // The other way round: the other keeper holds the lock at the press.
    await keeper.connect(gmail, one);
    for (const held of at.tmux.sessions.values()) held.dead = true;
    at.tmux.calls.length = 0;
    const [, answer] = await Promise.all([other.renew(gmail), keeper.disconnect(gmail, one)]);
    say('after its turn began', answer, at.tmux.calls, 'sessions', at.tmux.sessions.size);
    keeper.close();
    other.close();
}

say('== case 23');
for (const [name, text] of [['missing', null], ['not JSON', '{"folders": ['], ['other shape', '{"folders":[{"account":"~/.claude","folder":3}]}']] as const) {
    const at = place();
    if (text !== null) writeFileSync(at.record, text);
    const keeper = at.keeper();
    await keeper.renew(at.accounts[0]);
    const rows = keeper.folders(at.accounts[0]).length;
    const none = at.tmux.sessions.size;
    const answer = await keeper.connect(at.accounts[0], at.folder('one'));
    const left = at.short(readFileSync(at.record, 'utf8')).replace(/\s+/g, '');
    say(name, 'rows', rows, 'sessions', none, 'Add', at.short(JSON.stringify(answer)), 'file', left, 'sessions', at.tmux.sessions.size);
    keeper.close();
}
{
    const at = place();
    const [gmail] = at.accounts;
    const gone = at.folder('gone');
    const first = at.keeper();
    await settle();
    await first.connect(gmail, gone);
    first.close();
    rmSync(gone, { recursive: true });
    at.tmux.sessions.clear();
    at.tmux.calls.length = 0;
    const keeper = at.keeper();
    await keeper.renew(gmail);
    say('deleted since', at.short(JSON.stringify(keeper.folders(gmail))), 'calls', at.tmux.calls);
    say('Disconnect', await keeper.disconnect(gmail, gone), 'rows', keeper.folders(gmail).length, 'file', readFileSync(at.record, 'utf8').replace(/\s+/g, ''));
    keeper.close();
}
void SERVED;
for (const root of roots) rmSync(root, { recursive: true });
```

`route-cases.ts` (case 24 and the server's part of 25):

```ts
// Cases 24 and 25: the route over the usage refresher, then the lists that leave a server out.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { writeAccess } from '../../src/lib/data/helpers/files/apps/apps.ts';
import { watchUsageRefresh } from '../../src/lib/server/machine/usage/refresh.ts';
import { remoteOption } from '../../src/lib/server/machine/pty/start/remote-mark.ts';
import { remoteId } from '../../src/lib/server/machine/usage/remote/sessions.ts';
import { listPanes, terminalsOf } from '../../src/lib/server/machine/pty/panes/listing.ts';
import { LIST_FORMAT } from '../../src/lib/server/machine/pty/sessions.ts';
import { readProcesses } from '../../src/lib/server/machine/processes/read.ts';
import { clock, fakeTmux, scratch, settle, stubClaude } from './fake-tmux.ts';
import { handleUsageRemote } from '../../src/lib/server/machine/usage/routes.ts';

const root = scratch();
const make = (name: string): string => {
    mkdirSync(join(root, name));
    return join(root, name);
};
const state = make('state');
const record = join(state, 'remote-control.json');
const file = join(root, 'file.txt');
writeFileSync(file, '');
const one = make('one');
const tmux = fakeTmux();
const watcher = watchUsageRefresh({
    accounts: [
        { tool: 'claude', label: 'gmail', dir: make('acc') },
        { tool: 'codex', label: 'codex', dir: make('codex') }
    ] as never,
    hub: '/', claudeBin: stubClaude(root), model: 'haiku', refreshMin: 60, stateFolder: state,
    run: tmux.run, ...clock()
});
await watcher.ready;
await settle();
const post = async (name: string, body: unknown, token = 'right'): Promise<void> => {
    const request = new Request('http://127.0.0.1/api/usage/remote', {
        method: 'POST',
        headers: { 'content-type': 'application/json', ...(token === '' ? {} : { 'x-oculus-token': token }) },
        body: JSON.stringify(body)
    });
    const answer = await handleUsageRemote(request, {
        token: 'right',
        remote: (label, folder, connect) => watcher.remote(label, folder, connect)
    });
    const held = existsSync(record) ? JSON.parse(readFileSync(record, 'utf8')).folders.length : 'none';
    console.log(name, answer.status, (await answer.text()).replaceAll(root, '<root>'), 'lines', held, 'starts', tmux.calls.filter((call) => call.startsWith('start')).length);
};
console.log('== case 24');
await post('no token', { account: 'gmail', folder: one, connect: true }, '');
await post('wrong token', { account: 'gmail', folder: one, connect: true }, 'wrong');
await post('unknown account', { account: 'nobody', folder: one, connect: true });
await post('Codex account', { account: 'codex', folder: one, connect: true });
await post('relative path', { account: 'gmail', folder: 'one', connect: true });
await post('a file', { account: 'gmail', folder: file, connect: true });
await post('not there', { account: 'gmail', folder: join(root, 'nowhere'), connect: true });
await post('no verb', { account: 'gmail', folder: one });
await post('added', { account: 'gmail', folder: one, connect: true });
await post('added twice', { account: 'gmail', folder: one, connect: true });
await post('added with a slash', { account: 'gmail', folder: `${one}/`, connect: true });
await post('disconnected', { account: 'gmail', folder: one, connect: false });
await post('disconnected again', { account: 'gmail', folder: one, connect: false });
console.log('to apps', writeAccess('usage/remote'));
watcher.close();

console.log('== case 25');
const mark = { record, account: join(root, 'acc'), folder: one };
const server = `oculus-${remoteId(mark.account, mark.folder)}`;
const fields = (values: Record<string, string>): string =>
    LIST_FORMAT.split('\t').map((field) => values[field] ?? '').join('\t');
const listing = [
    fields({ '#{session_name}': server, '#{@oculus_name}': 'one', '#{@oculus_remote}': remoteOption(mark), '#{pid}': '9' }),
    fields({ '#{session_name}': 'oculus-aaaaaa-shell', '#{@oculus_name}': 'mine', '#{pid}': '9' })
].join('\n');
const entry = (pid: number, ppid: number, command: string) =>
    ({ pid, ppid, user: 'me', ended: false, started: '', cpu: 0, memory: 0, command });
// The server in the pane, one session it started, which has a process of its own under it.
const table = [
    entry(100, 9, '/opt/bin/claude remote-control --spawn=same-dir'),
    entry(101, 100, '/opt/bin/claude --print'),
    entry(102, 101, '/opt/bin/claude --mcp'),
    entry(200, 9, '-zsh')
];
for (const row of terminalsOf(listing, table)) console.log('terminal', row.id, row.name, 'remote', row.remote ?? false);
const panes = await listPanes({
    run: async (args) => {
        console.log('panes format', args[3]);
        return `${server} 100 remote\noculus-aaaaaa-shell 200\noculus-usage-gmail 300`;
    }
} as never);
console.log('panes', JSON.stringify(panes));
const read = await readProcesses(
    {
        table: async () => table, programs: async () => new Map(), panes: async () => panes,
        folders: async (pids) => new Map(pids.map((pid) => [pid, one])), projects: () => [], shells: () => new Set(['zsh'])
    },
    ['claude']
);
console.log('agents', read.agents);
for (const row of read.rows) console.log('process', row.pid, row.command, 'terminal', row.terminal ?? '-');
rmSync(root, { recursive: true });
```

`o239-run.client.test.ts` (the page's part of 25, and 26), run from `tests/shell/panes/floats/`:

```ts
// @vitest-environment jsdom
// Cases 25 and 26: the Usage view and the terminals store of a page, printed.
import { writeFileSync } from 'node:fs';
import { flushSync, mount, unmount } from 'svelte';
import { expect, it, vi } from 'vitest';
import { engineDir, glyphCatalog, loadConfig, textCatalog } from '../../../../src/lib/data/sources/config.ts';
import { createClientState } from '../../../../src/lib/state/client/context.ts';
import { STATE_KEY } from '../../../../src/lib/state/client/use.ts';
import { setCatalog, setGlyphs } from '../../../../src/lib/state/shared/words/text.ts';
import Usage from '../../../../src/lib/views/system/machine/usage/Usage.svelte';
import { createTipIds, TIP_KEY } from '../../../../src/lib/ui/menu/tip-ids.ts';

const { config } = loadConfig(engineDir());
setCatalog(textCatalog(config));
setGlyphs(glyphCatalog(config));

const out: string[] = [];
const say = (...words: unknown[]): void =>
    void out.push(words.map((one) => (typeof one === 'string' ? one : JSON.stringify(one))).join(' '));

it('prints the section', async () => {
    Object.defineProperty(document, 'fonts', { value: new EventTarget(), configurable: true });
    const idle = class { observe = () => undefined; unobserve = () => undefined; disconnect = () => undefined; };
    vi.stubGlobal('ResizeObserver', idle);
    vi.stubGlobal('IntersectionObserver', idle);
    Element.prototype.scrollIntoView = () => undefined;
    const posts: string[] = [];
    let answer: { status: number; body: unknown } = { status: 200, body: { status: 'ok' } };
    let release: (() => void) | null = null;
    vi.stubGlobal('fetch', async (path: string, init?: RequestInit) => {
        if (init?.method === 'POST') {
            posts.push(`${path} ${String(init.body)}`);
            if (release === null && path === '/api/usage/remote') await new Promise<void>((resolve) => (release = resolve));
            if (path === '/api/folders/pick') return new Response(JSON.stringify({ ok: true, paths: ['/elsewhere/picked'] }));
            return new Response(JSON.stringify(answer.body), { status: answer.status });
        }
        return new Response(JSON.stringify(
            path === '/api/fs'
                ? { home: '/me', open: null, folders: [{ name: 'hub', dir: '/w/hub', marks: {} }, { name: 'cathedra', dir: '/w/cathedra', marks: {} }], hubs: [], primary: null, workspaces: [], recent: [] }
                : {}
        ));
    });
    const client = createClientState();
    const wait = async (): Promise<void> => {
        flushSync();
        await new Promise((resolve) => setTimeout(resolve, 30));
        flushSync();
    };
    let version = 0;
    const account = (tool: string, label: string, remote?: unknown[]) => ({
        tool, label, dir: `/${label}`, tier: '', tierLabel: 'Max', email: '', organisation: '', hub: '', billing: '',
        windows: [], live: [], ...(remote === undefined ? {} : { remote })
    });
    const usage = async (remote: unknown[]): Promise<void> => {
        version += 1;
        client.entities.receive({ channel: 'usage', version, payload: {
            accounts: [account('claude', 'gmail', remote), account('codex', 'codex')], days: [], builtAt: '2026-01-01T00:00:00Z' } });
        await wait();
    };
    const drawn = mount(Usage, {
        target: document.body,
        props: { instance: { id: 'u', view: 'usage', state: {} } } as never,
        context: new Map<unknown, unknown>([[STATE_KEY, client], [TIP_KEY, createTipIds()]])
    });
    const tree = (): void => {
        const box = document.querySelector('[data-remote]');
        say(' trees', document.querySelectorAll('[data-remote]').length, 'before Live sessions, after Account:',
            [...(box?.parentElement?.children ?? [])].map((one) => Object.keys((one as HTMLElement).dataset).join()).join(' | '));
        for (const row of box?.querySelectorAll('[role=treeitem]') ?? []) {
            const buttons = [...row.querySelectorAll('button')].map((one) => `${one.getAttribute('aria-label') ?? one.textContent.trim()} tabindex=${one.getAttribute('tabindex') ?? 'none'}`);
            say('  row', row.getAttribute('aria-label') ?? '', 'level', row.getAttribute('aria-level') ?? '', 'tabindex', row.getAttribute('tabindex') ?? '',
                'text', row.textContent.replace(/\s+/g, ' ').trim(), 'dot', row.querySelector('.dot')?.getAttribute('style') ?? '-', 'end', row.querySelector('.state')?.getAttribute('style') ?? '-', buttons);
        }
        const said = box?.querySelector('.said');
        if (said) say('  said', said.textContent);
    };
    const row = (name: string): HTMLElement => {
        const found = [...document.querySelectorAll<HTMLElement>('[data-remote] [role=treeitem]')].find((one) => one.getAttribute('aria-label')?.startsWith(name));
        if (found === undefined) throw new Error(`no row ${name}`);
        return found;
    };
    const button = (within: ParentNode, name: string): HTMLButtonElement => {
        const found = [...within.querySelectorAll('button')].find((one) => (one.getAttribute('aria-label') ?? one.textContent).trim() === name);
        if (found === undefined) throw new Error(`no button ${name}`);
        return found;
    };

    say('no folder'); await usage([]); tree();
    const long = 'a-very-long-folder-name-that-no-narrow-pane-holds';
    const hub = { folder: '/w/hub', terminal: 'aaaaaa-claude', state: 'connected', sessions: 1 };
    const asks = { folder: '/w/cathedra', terminal: 'bbbbbb-claude', state: 'asking' };
    say('one folder'); await usage([hub]); tree();
    say('more'); await usage([hub, asks,
        { folder: `/w/${long}`, terminal: 'cccccc-claude', state: 'ended', why: 'said', said: 'Connection lost' },
        { folder: '/w/new', terminal: 'dddddd-claude', state: 'connecting' },
        { folder: '/w/old', terminal: 'eeeeee-claude', state: 'ended', why: 'folder_gone', said: '' },
        { folder: '/w/two', terminal: 'ffffff-claude', state: 'connected', sessions: 2 }]); tree();
    say('keys');
    row('Remote Control').focus(); await wait();
    const press = async (key: string): Promise<void> => {
        document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
        await wait();
    };
    say(' on the heading, Add folder', button(row('Remote Control'), 'Add folder').tabIndex);
    await press('ArrowDown');
    say(' Down:', document.activeElement?.getAttribute('aria-label') ?? '', 'Disconnect', button(row('hub'), 'Disconnect').tabIndex);
    await press('ArrowDown');
    say(' Down:', document.activeElement?.getAttribute('aria-label') ?? '');
    await press('Enter');
    say(' Enter on the asking row:', client.layout.pages().flatMap((page) => JSON.stringify(page).match(/bbbbbb-claude/g) ?? []), 'keyboard asked for', client.terminals.focusAsked());

    say('Disconnect with one session');
    button(row('hub'), 'Disconnect').click(); await wait();
    const dialog = document.querySelector('[role=alertdialog], [role=dialog]');
    say(' question', dialog?.textContent.replace(/\s+/g, ' ').trim() ?? 'none', 'posts', posts);
    button(dialog ?? document, 'Cancel').click(); await wait();
    say(' cancelled: posts', posts, 'dialog', document.querySelector('[role=alertdialog], [role=dialog]') === null ? 'gone' : 'open');
    answer = { status: 409, body: { error: 'not stopped', said: 'server exited' } };
    button(row('hub'), 'Disconnect').click(); await wait();
    const again = document.querySelector('[role=alertdialog], [role=dialog]');
    [...(again?.querySelectorAll('button') ?? [])].find((one) => !/Cancel/.test(one.textContent))?.click(); await wait();
    say(' confirmed: posts', posts, 'Disconnect waits', button(row('hub'), 'Disconnect').getAttribute('aria-disabled'));
    (release as (() => void) | null)?.(); await wait();
    say(' refused:', row('hub').getAttribute('aria-label') ?? '');
    await usage([{ ...hub, state: 'connecting' }, { folder: '/w/none', terminal: 'abcdef-claude', state: 'connected', sessions: 0 }]);
    say(' once it stands otherwise:', row('hub').getAttribute('aria-label') ?? '');
    answer = { status: 200, body: { status: 'ok' } };
    posts.length = 0;
    button(row('none'), 'Disconnect').click(); await wait();
    say(' none running: posts', posts, 'dialog', document.querySelector('[role=alertdialog], [role=dialog]') === null ? 'none' : 'open');

    const menu = async (): Promise<HTMLElement[]> => {
        const opener = button(row('Remote Control'), 'Add folder');
        opener.focus();
        opener.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
        await wait();
        return [...document.querySelectorAll<HTMLElement>('[role=menuitem]')];
    };
    say('Add folder');
    let items = await menu();
    say(' list with hub added', items.map((one) => one.textContent.trim()));
    answer = { status: 400, body: { error: 'bad folder', said: '' } };
    posts.length = 0;
    items[0].click(); await wait(); await wait();
    say(' picked', posts); tree();
    await usage([hub, asks]);
    items = await menu();
    say(' with both added', items.map((one) => one.textContent.trim()));
    answer = { status: 200, body: { status: 'ok' } };
    posts.length = 0;
    items[0].click(); await wait(); await wait();
    say(' other', posts, 'said', document.querySelector('[data-remote] .said')?.textContent ?? 'nothing');

    say('case 25, the page');
    const terminal = (id: string, extra: object) => ({ id, name: id, title: '', icon: '', color: '', kind: 'claude', cwd: '/w', created: '', attached: false,
        command: 'claude', pid: 1, resumes: null, task: false, exit: null, app: '', job: null, agent: null, ...extra });
    client.entities.receive({ channel: 'sessions', version: 1, payload: {
        sessions: [], terminals: [terminal('aaaaaa-claude', { remote: true }), terminal('999999-shell', { kind: 'shell' })] } as never });
    await wait();
    say(' terminals', client.terminals.terminals().map((one) => one.id), 'attachable', client.terminals.attachable().map((one) => (one as { id?: string }).id ?? one),
        'a tab can show', client.terminals.listedTerminals().map((one) => one.id));
    say(' ends with its tab', client.terminals.runningOf?.([{ view: 'terminal', state: { terminals: ['aaaaaa-claude', '999999-shell'] } }] as never) ?? 'not on the store');
    await unmount(drawn);
    writeFileSync('.agents/scratch/section.txt', out.join('\n'));
    expect(out).not.toEqual([]);
}, 60000);
```
