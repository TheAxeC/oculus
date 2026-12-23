# O239 report

## Not done

Everything in the brief and in repair round 1 is done. One sentence of the round is false in two cases, and what follows from it is the orchestrator's to decide:

- Round 1, item 2 says the lock of a process that has ended is taken over by `takeLock`. That holds only while the lock names this machine and no running program has the dead process's id. `ended()` in `core/json.ts` compares the lock's host name and process id, so a lock left by a crash is not taken over once the Mac's name has changed since (macOS can change it with the network), or once its process id runs again as another program. The wait has no bound, as the item asks, so every press then waits with its button turning, and no folder is started again, until `remote-control.json.lock` is removed by hand. The run: case 4, last line, a lock that names another machine: `waits` after 25 seconds. No text of the code or of Help says otherwise. `takeLock` serves the other records as well, so I did not change it.

What no run of mine can show, since a builder starts no Claude session and no tmux server, so it is for the orchestrator's landing check of a real connected folder:

- that a real tmux resolves the user option `@oculus_remote` in the formats of `list-sessions` and `list-panes`, keeps the pane of an ended server (`remain-on-exit`), starts it again with `respawn-pane`, and takes `clear-history` after it in the same call;
- that Ctrl+C ends Claude's server within the ten seconds the keeper waits;
- whether `claude remote-control` writes a record of itself into Claude's own list of sessions, which would make the server itself a row of the Sessions view.

The section and the new heading were read in the drawn markup of a mounted page, never seen in a browser: their look under both themes and in a narrow pane is the orchestrator's look.

## Open items of the state file, verbatim

`.scratch/migration/orchestrator-state.md`, lines 189 to 192:

> ## Open items (only what Axel must rule on; every report tells him these in plain words, decisions first, until he has ruled)
>
> An entry leaves this list for the closed log the moment Axel rules on it. What a review or a look found and no brief covered is not an open item: it is folded into an existing step in `plan.md` (Z468), never booked as a step of its own.

The list holds no entry.

## Repair round 1

### What was built

1. **A folder stays connected whatever workspace is open.** Building the keeper ends nothing. `renew()` of `keeper.ts` takes no account: one turn covers the whole record, ends the servers the record does not hold and starts every folder of the record whose server has ended, from the record alone, whether or not the settings hold its account. `refresh.ts` runs it once at the start, once at each refresh of the cadence, also with no Claude account, and once at Refresh on one account. Disconnect alone ends the server of a recorded folder. The head of `keeper.ts`, the comments on the turn and `docs/HELP.md` say so. Proof: cases 1, 2 and 9, and the last line of case 18.
2. **Presses wait their turn.** The turns and presses of one keeper run one after another in the order asked (`chained` over one queue), and the wait for another Oculus has no bound. A turn that waits when the keeper closes does nothing; a press is carried out and answered. `busy` is gone from the keeper, from `usage-refusal.ts` and from `usage.yml` (`grep -rn "busy" src/lib/server/machine/usage src/lib/state/system/machine/usage config/text/views/system/machine/usage.yml` prints nothing). Proof: cases 3 and 4.
3. **The history is read.** `remoteScreen` reads a running Claude with `-S -` and an ended one without; `remoteAgainArgs` empties the history in the same call that starts Claude again. The comment on `COLS` and `ROWS` says what the size gives room for and that the state does not hang on it. Proof: case 5.
4. **Claude's words count only as the line Claude writes.** The four patterns of `screen.ts` are anchored as the round gives them. Proof: case 6, and case 20 as it was.
5. **The mark is read whatever the folder's path holds.** `parseTerminal` reads it from the end of the row. A path with a newline cuts its row into lines, which left the mark unread too, so `parseTerminals` takes the lines of a row together up to the server's pid, which ends every row. Proof: case 7.
6. **This report** says a refused Add stands directly under the heading, above the rows, and judgment calls 1, 2 and 3 say what is true now.
7. **Every connected folder is shown whichever workspace is open.**
   - The record keeps the account's label beside its folder, written at Add; a turn writes the settings' label where it differs. The mark of a session carries it too, so a server the record does not hold has a heading as well.
   - The `usage` payload has the field `remote`: per account outside the settings its `label`, its folder `dir` and its `folders`. `docs/apps.md` names it.
   - The account's heading is a part of its own, `AccountSection.svelte`, which `Account.svelte` and `Usage.svelte` both draw. Under it `Usage.svelte` draws `RemoteFolders.svelte` without its Add. Its fold is kept in the pane's `folded`, under a key that holds the account's folder, so two accounts of one label do not fold together.
   - `POST /api/usage/remote` takes `{ connect: true, account, folder }` or `{ connect: false, terminal }`. An id that is no remote folder's is refused as `bad folder`, whose words are "the folder is not there".
   - The page holds an Add's wait and refusal by the account's folder and a Disconnect's by the terminal id.
   - Proof: cases 10, 11 and 12, case 24.

### The cases' first run, on the worktree before any change of this round

Cases 1 to 7, `node .agents/scratch/round-cases.ts` in its first form, exit 0. Case 2 gave the asked result already: the list that failed is the one the removed turn read, so that turn ended nothing. Every other case gave a wrong result as the round says.

```
== case 1
without work: sessions 1 calls ["keys oculus-52c28f-claude C-c","kill oculus-52c28f-claude"] lines ["one","two"] rows of gmail ["connected"] of work 1
with both again: rows ["connected"] ["connected"] calls ["keys oculus-52c28f-claude C-c","kill oculus-52c28f-claude","start oculus-52c28f-claude"]
== case 2
without work: sessions 2 calls [] lines ["one","two"] rows of gmail ["connected"] of work 1
with both again: rows ["connected"] ["connected"] calls []
== case 3
Disconnect a after 10 s {"ok":true}
Disconnect b after 20 s {"ok":true}
Disconnect d after 21 s {"ok":false,"refusal":"busy","said":""}
Add e after 21 s {"ok":false,"refusal":"busy","said":""}
Disconnect c after 30 s {"ok":true}
sessions 1 lines ["d"]
== case 4
held 30 s by another process: {"ok":false,"refusal":"busy","said":""} after 21 s, sessions 1
remote control: took over <root>/state/remote-control.json.lock, whose process has ended
left by a process that ended: {"ok":true} sessions 0
closed while they wait: the press {"ok":true} ["start"] lines ["two","three"]
a lock of another machine name, after 25 s: {"ok":false,"refusal":"busy","said":""}
== case 5
in the history [{"state":"connecting"}]
started again [{"state":"connecting"}]
the new one served [{"state":"connected","sessions":0}]
arguments ["respawn-pane","-t","oculus-b5c118-claude","cd '/w' && exec 'env' 'CLAUDE_CONFIG_DIR=<root>/acc-gmail' 'claude' 'remote-control' '--spawn=same-dir' '--no-create-session-in-dir'"]
== case 6
capacity, then a line with the question in it {"state":"asking"}
question, then a path with the capacity in it {"state":"connected","sessions":1}
the real lines {"state":"connected","sessions":0}
the first-time question last {"state":"asking"}
the trust question behind a mark {"state":"asking"}
ended, the login text inside a line {"state":"ended","why":"login","said":""}
ended, the login error {"state":"ended","why":"login","said":""}
== case 7
/w/hub marked [false,true,false]
/w/hub not marked [false,false,false]
/w/a<tab>b/hub marked [false,false,false]
/w/a<tab>b/hub not marked [false,false,false]
/w/a
b/hub marked [false,false,false]
/w/a
b/hub not marked [false,false,false]
```

Cases 9 and 11, the server's part, by a program over `watchUsageRefresh`, run before items 1 (in its wider form) and 7 were built. With no Claude account nothing was started. In case 11 the label and the folder could name only the account of the settings, so the folder of the other could not be disconnected, and the press ended the settings' one (`c02336`):

```
case 9: started []
case 11: the label and folder name { ok: true } [ 'keys oculus-c02336-claude C-c', 'kill oculus-c02336-claude' ] here c02336-claude there 09dd2d-claude
```

Cases 10 and 12, the Usage view mounted on the same source with a payload that already had `remote`. No second heading was drawn, so case 11 had no page part to run there. The status bar did not read the field.

```
case 10
  section gmail ["gmail true [gmail] [Refresh now]","Remote Control true [Remote Control] [Add folder]","hub connected, 1 session  [Disconnect]"]
  section Last seven days ["Last seven days true [Last seven days]"]
 its last folder disconnected
  section gmail ["gmail true [gmail] [Refresh now]","Remote Control true [Remote Control] [Add folder]","hub connected, 1 session  [Disconnect]"]
  section Last seven days ["Last seven days true [Last seven days]"]
 no account in the workspace
  beside the sections ["No usage accounts are configured."]
  section Last seven days ["Last seven days true [Last seven days]"]
 none at all
  beside the sections ["No usage accounts are configured."]
  section Last seven days ["Last seven days true [Last seven days]"]
 a heading for work: false
case 12
 the status bar with remote, as without: true
```

### The cases after the change

Cases 1 to 7, 9 and the server's part of 11, `node .agents/scratch/round-cases.ts`, exit 0, on the finished source. "turns" counts the lists of sessions read while the lock was held, one per turn.

```
== case 1
without work: sessions 2 calls [] lines ["one","two"] rows of gmail ["connected"] elsewhere [{"label":"work","dir":"<root>/acc-work","folders":[{"folder":"<root>/two","terminal":"2a01de-claude","state":"connected","sessions":0}]}]
with both again: rows ["connected"] ["connected"] elsewhere 0 calls []
== case 2
without work: sessions 2 calls [] lines ["one","two"] rows of gmail ["connected"] elsewhere [{"label":"work","dir":"<root>/acc-work","folders":[{"folder":"<root>/two","terminal":"43d4d0-claude","state":"connected","sessions":0}]}]
with both again: rows ["connected"] ["connected"] elsewhere 0 calls []
== case 9
built with no Claude account: ["start oculus-836386-claude","start oculus-3f614a-claude"] [{"label":"work","dir":"<root>/acc-work","folders":[{"folder":"<root>/one","terminal":"836386-claude","state":"connected","sessions":0},{"folder":"<root>/two","terminal":"3f614a-claude","state":"connected","sessions":0}]}]
ended, at the next refresh: ["again oculus-836386-claude","again oculus-3f614a-claude"] [["connected","connected"]]
two accounts refreshed together: ["again oculus-836386-claude","again oculus-3f614a-claude"] turns 1
the label of the settings in the record: ["office","office"]
Refresh on gmail starts the folders of the other: ["again oculus-836386-claude","again oculus-3f614a-claude"]
== case 11, the server
mine 1 elsewhere [{"label":"gmail","dir":"<root>/acc-there","folders":[{"folder":"<root>/hub","terminal":"453d77-claude","state":"connected","sessions":0}]}]
Disconnect on the other: {"ok":true} left ["<root>/acc-here"] sessions ["oculus-1da4ba-claude"] mine is oculus-1da4ba-claude elsewhere []
an id of no remote folder: {"ok":false,"refusal":"bad folder","said":""} {"ok":false,"refusal":"bad folder","said":""}
== case 3
Disconnect a after 10 s {"ok":true}
Disconnect b after 20 s {"ok":true}
Disconnect c after 30 s {"ok":true}
Disconnect d after 42 s {"ok":true}
Add e after 42 s {"ok":true}
sessions 1 lines ["e"]
== case 4
held 30 s by another process: {"ok":true} after 30 s, sessions 0
remote control: took over <root>/state/remote-control.json.lock, whose process has ended
left by a process that ended: {"ok":true} sessions 0
closed while they wait: the press {"ok":true} ["start"] lines ["two","three"]
a lock of another machine name, after 25 s: waits
== case 5
in the history [{"state":"connected","sessions":2}]
started again [{"state":"connecting"}]
the new one served [{"state":"connected","sessions":0}]
arguments ["respawn-pane","-t","oculus-1a134f-claude","cd '/w' && exec 'env' 'CLAUDE_CONFIG_DIR=<root>/acc-gmail' 'claude' 'remote-control' '--spawn=same-dir' '--no-create-session-in-dir'",";","clear-history","-t","oculus-1a134f-claude"]
== case 6
capacity, then a line with the question in it {"state":"connected","sessions":1}
question, then a path with the capacity in it {"state":"asking"}
the real lines {"state":"connected","sessions":0}
the first-time question last {"state":"asking"}
the trust question behind a mark {"state":"asking"}
ended, the login text inside a line {"state":"ended","why":"said","said":"bye now"}
ended, the login error {"state":"ended","why":"login","said":""}
== case 7
/w/hub marked [false,true,false]
/w/hub not marked [false,false,false]
/w/a<tab>b/hub marked [false,true,false]
/w/a<tab>b/hub not marked [false,false,false]
/w/a
b/hub marked [false,true,false]
/w/a
b/hub not marked [false,false,false]
```

Case 8 is the section "The cases after the change" below: cases 18 to 26 run again. The last line of case 18 gives every session, `work`'s too.

Case 10, the page's part of case 11, and case 12, the Usage view mounted (`npx vitest run tests/shell/panes/floats/o239-run.client.test.ts`, a temporary file that is gone). Each row is its name, whether it is unfolded, and its buttons in brackets. Focus reads nothing of the usage payload: the readers of `usage()` under `src` are the status bar's words (`routes/+page.svelte`), the Usage view with its two stores, and the Settings lists, which read `accounts` alone.

```
case 10
  section gmail ["gmail true [gmail] [Refresh now]","Remote Control true [Remote Control] [Add folder]","hub connected, 1 session  [Disconnect]"]
  section work ["work true [work]","Remote Control true [Remote Control]","away connected, 2 sessions  [Disconnect]","cathedra Claude asks a question  [cathedra Claude asks a question] [Disconnect]"]
  section Last seven days ["Last seven days true [Last seven days]"]
 its last folder disconnected
  section gmail ["gmail true [gmail] [Refresh now]","Remote Control true [Remote Control] [Add folder]","hub connected, 1 session  [Disconnect]"]
  section Last seven days ["Last seven days true [Last seven days]"]
 no account in the workspace
  section work ["work true [work]","Remote Control true [Remote Control]","away connected, 2 sessions  [Disconnect]"]
  section Last seven days ["Last seven days true [Last seven days]"]
 none at all
  beside the sections ["No usage accounts are configured."]
  section Last seven days ["Last seven days true [Last seven days]"]
 a heading for work: true
 a press on the asking row: 222222-claude
 question Disconnect away? This ends 2 running sessions. Cancel Confirm
 its heading folded
  section gmail ["gmail true [gmail] [Refresh now]","Remote Control true [Remote Control] [Add folder]","hub connected, 1 session  [Disconnect]"]
  section work ["work false [work]"]
  section Last seven days ["Last seven days true [Last seven days]"]
 kept in the pane as {"folded":["account:claude:work:/acc/work"]}
case 11
  section gmail ["gmail true [gmail] [Refresh now]","Remote Control true [Remote Control] [Add folder]","hub connected, 0 sessions  [Disconnect]"]
  section gmail ["gmail true [gmail]","Remote Control true [Remote Control]","hub connected, 0 sessions  [Disconnect]"]
  section Last seven days ["Last seven days true [Last seven days]"]
 Disconnect on the one of the record alone ["/api/usage/remote {\"connect\":false,\"terminal\":\"bbbbbb-claude\"}"]
   claude:gmail hub connected, 0 sessions waits false
   claude:gmail:/acc/there hub connected, 0 sessions waits true
 refused
   claude:gmail hub connected, 0 sessions waits false
   claude:gmail:/acc/there hub not disconnected: Claude did not stop waits false
case 12
 the status bar with remote, as without: true
```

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

Cases 3 to 17 are the kept tests, green in check 2. The rest are case-run programs, whose sources are at the end of this report. Every program was run on the finished source, after the last change.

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
sessions ["oculus-a03174-claude","oculus-0f2b89-claude","oculus-0428b8-claude"]
  in [<root>/one] config [<root>/acc-gmail] words [remote-control] [--spawn=same-dir] [--no-create-session-in-dir]
  in [<root>/one] config [<root>/acc-work] words [remote-control] [--spawn=same-dir] [--no-create-session-in-dir]
  in [<root>/two] config [<root>/acc-gmail] words [remote-control] [--spawn=same-dir] [--no-create-session-in-dir]
starts 3
built again: sessions ["oculus-a03174-claude","oculus-0f2b89-claude","oculus-0428b8-claude"] starts 3
gmail [{"folder":"<root>/one","terminal":"a03174-claude","state":"connected","sessions":0},{"folder":"<root>/two","terminal":"0428b8-claude","state":"connected","sessions":0}]
work [{"folder":"<root>/one","terminal":"0f2b89-claude","state":"connected","sessions":0}]
started after the machine restarted: sessions ["oculus-a03174-claude","oculus-0f2b89-claude","oculus-0428b8-claude"]
work left the settings: sessions ["oculus-a03174-claude","oculus-0f2b89-claude","oculus-0428b8-claude"] lines of the file 3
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
after another ["start oculus-c5de0f-claude","start oculus-6a844c-claude"] published 1
at the refresh ["again oculus-c5de0f-claude"] ["connected","asking"]
== case 22
answer {"ok":true} ["send-keys C-c file: {\"folders\":[]}","kill-session  file: {\"folders\":[]}"] rows 0 sessions 0
the stop fails {"ok":false,"refusal":"not stopped","said":"server exited unexpectedly"} rows [{"folder":"<root>/one","terminal":"32a30c-claude","state":"connected","sessions":0}]
pressed again {"ok":true} rows 0 sessions 0
beside another turn {"ok":true} ["keys oculus-32a30c-claude C-c","kill oculus-32a30c-claude"] sessions 0 rows 0 0
after its turn began {"ok":true} ["again oculus-32a30c-claude","keys oculus-32a30c-claude C-c","kill oculus-32a30c-claude"] sessions 0
== case 23
missing rows 0 sessions 0 Add {"ok":true} file {"folders":[{"account":"<root>/acc-gmail","label":"gmail","folder":"<root>/one"}]} sessions 1
not JSON rows 0 sessions 0 Add {"ok":false,"refusal":"record unreadable","said":"<root>/state/remote-control.json"} file {"folders":[ sessions 0
other shape rows 0 sessions 0 Add {"ok":false,"refusal":"record unreadable","said":"<root>/state/remote-control.json"} file {"folders":[{"account":"~/.claude","folder":3}]} sessions 0
deleted since [{"folder":"<root>/gone","terminal":"c61068-claude","state":"ended","why":"folder_gone","said":""}] calls []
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
Disconnect with no id 400 {"error":"bad body"} lines 1 starts 1
Disconnect of a shell 400 {"error":"bad folder","said":""} lines 1 starts 1
Disconnect, no token 403 {"error":"forbidden"} lines 1 starts 1
disconnected 200 {"status":"ok"} lines 0 starts 1
disconnected again 400 {"error":"bad folder","said":""} lines 0 starts 1
to apps closed
== case 25
terminal 0a7c15-claude one remote true
terminal aaaaaa-shell mine remote false
panes format #{session_name} #{pane_pid}#{?@oculus_remote, remote,}
panes [{"session":"oculus-0a7c15-claude","terminal":"0a7c15-claude","usage":false,"remote":true,"pid":100},{"session":"oculus-aaaaaa-shell","terminal":"aaaaaa-shell","usage":false,"pid":200},{"session":"oculus-usage-gmail","terminal":null,"usage":true,"pid":300}]
agents 1
process 200 -zsh terminal aaaaaa-shell
process 100 /opt/bin/claude remote-control --spawn=same-dir terminal -
process 101 /opt/bin/claude --print terminal -
process 102 /opt/bin/claude --mcp terminal -
```

Case 26 and the page's part of 25: the Usage view mounted in jsdom over a real client store with `fetch` answered by the run, in the same temporary file as case 10.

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
 confirmed: posts ["/api/usage/remote {\"connect\":false,\"terminal\":\"aaaaaa-claude\"}"] Disconnect waits true
 refused: hub not disconnected: Claude did not stop: server exited
 once it stands otherwise: hub connecting
 none running: posts ["/api/usage/remote {\"connect\":false,\"terminal\":\"abcdef-claude\"}"] dialog none
Add folder
 list with hub added ["cathedra","Other folder..."]
 picked ["/api/usage/remote {\"connect\":true,\"account\":\"gmail\",\"folder\":\"/w/cathedra\"}"]
 trees 1 before Live sessions, after Account:  | details | remote
  row Remote Control level 1 tabindex 0 text Remote Control Add folder 2 dot - end - ["Remote Control tabindex=-1","Add folder tabindex=0"]
  row hub connecting level 2 tabindex -1 text hub /w/hub Disconnect connecting dot --tone: var(--c-amber); end color: var(--c-amber-txt); ["Disconnect tabindex=-1"]
  row none connected, 0 sessions level 2 tabindex -1 text none /w/none Disconnect connected, 0 sessions dot --tone: var(--c-green); end color: var(--c-green-txt); ["Disconnect tabindex=-1"]
  said Folder not added: the folder is not there
 with both added ["Other folder..."]
 other ["/api/folders/pick {\"single\":true}","/api/usage/remote {\"connect\":true,\"account\":\"gmail\",\"folder\":\"/elsewhere/picked\"}"] said nothing
case 25, the page
 terminals ["999999-shell"] attachable ["999999-shell"] a tab can show ["aaaaaa-claude","999999-shell"]
 ends with its tab ["999999-shell"]
```

`trees 1` is one section for the two accounts drawn, so the Codex account has none. A button with `tabindex=-1` is reached once its row holds the tree's focus, when it becomes 0 ("on the heading, Add folder 0", "Down: hub ... Disconnect 0"). A narrow pane by reading: the row's name is cut with an ellipsis as in Live sessions, and the state takes at most 60% of the pane's width and is cut the same way; the folder's path, and why it is not connected, are whole on hover.

## DONE / NOT DONE

| Item of the brief | State | Proof |
|---|---|---|
| 1 usage sessions with Remote Control off | DONE | cases 1 and 2 |
| 2 G183 | DONE | check 2, `transcript-name.test.ts` |
| 3 G184 | DONE | check 2, `float-window.client.test.ts`, 8 cases |
| 4 the place of the tests | DONE | check 9 |
| 5 the keeper | DONE | cases 18 to 23, round cases 1 to 6 and 9 |
| 6 the route | DONE | case 24 |
| 7 its terminal | DONE | case 25, both parts, "Enter on the asking row" of 26, round case 7 |
| 8 the section | DONE | case 26, round cases 10 and 11 |
| 9 the words about it | DONE | `docs/HELP.md` Usage and Terminal, `docs/apps.md` both `usage` rows |
| 10 the entries | DONE | "Doc text" below |

| Item of round 1 | State | Proof |
|---|---|---|
| 1 a folder stays connected | DONE | round cases 1, 2 and 9, last line of case 18 |
| 2 presses wait their turn | DONE | round cases 3 and 4; the exception is under "Not done" |
| 3 the history is read | DONE | round case 5 |
| 4 Claude's words by their line | DONE | round case 6 |
| 5 the mark from the end of the row | DONE | round case 7 |
| 6 the report | DONE | "Judgment calls" 1, 2, 3 and 11, "Visible changes" |
| 7 every connected folder shown | DONE | round cases 10, 11 and 12 |

The checks, run once after the last change, each at `nice -n 10`.

| Check | State | Output |
|---|---|---|
| 1 `npm run diagrams` | DONE | exit 0; it rewrote `layers`, `layer-server`, `layer-state`, `layer-views` and `channels` (`.dot` and `.svg`) |
| 2 the vitest line of the brief | DONE | `Test Files  4 failed / 261 passed (265)`, `Tests  5 failed / 3724 passed (3729)`; each of the five is `Error: Test timed out in 5000ms.` (`diagrams.test.ts` twice, `palette.test.ts`, `catalog-file-keys.test.ts`, `history.test.ts`). Those four files alone with `--testTimeout 180000 --hookTimeout 180000`: `Test Files  4 passed (4)`, `Tests  55 passed (55)` |
| 3 the other files using `state-server.ts` | DONE | `grep -rl state-server tests` names the float test and four files under `tests/state/workbench`, all in check 2 and green |
| 4 prettier, with `--ignore-unknown` | DONE | `All matched files use Prettier code style!`, exit 0 |
| 5 eslint | DONE | no output, exit 0 |
| 6 `npm run check` | DONE | `COMPLETED 5006 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| 7 the ASCII gate | DONE | nothing printed, exit 0; the added lines of `docs/HELP.md` and `docs/apps.md` hold 0 lines outside ASCII |
| 8 unused exports | DONE | `322` |
| 9 the moved test | DONE | `ls: tests/server/sessions/overrides.test.ts: No such file or directory`; `overrides.test.ts`, `transcript-name.test.ts` |
| 10 `grep -rn "remoteControlAtStartup" src` | DONE | `src/lib/server/machine/usage/refresh.ts:105:const USAGE_SETTINGS = JSON.stringify({ remoteControlAtStartup: false });` |

## Files, with line counts

New:

| Lines | File | What |
|---|---|---|
| 377 | `src/lib/server/machine/usage/remote/keeper.ts` | item 5: starts, reads, connects, disconnects |
| 79 | `src/lib/server/machine/usage/remote/record.ts` | item 5: `remote-control.json` and its lock |
| 62 | `src/lib/server/machine/usage/remote/screen.ts` | item 5: Claude's texts, the one place that names them |
| 149 | `src/lib/server/machine/usage/remote/sessions.ts` | item 5: the tmux sessions |
| 19 | `src/lib/server/machine/usage/command.ts` | item 5: the account's command line, shared with the usage session |
| 38 | `src/lib/server/machine/pty/start/remote-mark.ts` | item 7: the mark on the tmux session |
| 11 | `src/routes/api/(machine)/usage/remote/+server.ts` | item 6 |
| 129 | `src/lib/state/system/machine/usage/remote-folders.svelte.ts` | item 8: the presses and their refusals |
| 47 | `src/lib/state/system/machine/usage/remote-words.ts` | item 8: a row's words and colour |
| 39 | `src/lib/state/system/machine/usage/usage-refusal.ts` | item 8: a refusal in words, shared with Refresh |
| 232 | `src/lib/views/system/machine/usage/RemoteFolders.svelte` | item 8 |
| 90 | `src/lib/views/system/machine/usage/AccountSection.svelte` | round item 7: the account's heading, taken out of `Account.svelte` |
| 173 | `tests/server/sessions/names/transcript-name.test.ts` | item 2 |
| 87 | `tests/server/sessions/names/overrides.test.ts` | item 4, moved, imports only |
| 276 | `tests/shell/panes/floats/float-window.client.test.ts` | item 3 |

Changed:

| Lines | File | Item |
|---|---|---|
| 440 | `src/lib/server/machine/usage/refresh.ts` | 1, 5, 6, round 1 and 7 |
| 594 | `src/lib/server/machine/usage/accounts.ts` | 5 |
| 217 | `src/lib/server/machine/usage/watch.ts` | 5, round 7 |
| 64 | `src/lib/server/machine/usage/routes.ts` | 6, round 7 |
| 159 | `src/lib/server/machine/processes/read.ts` | 7 |
| 221 | `src/lib/server/machine/pty/panes/listing.ts` | 7 |
| 562 | `src/lib/server/machine/pty/routes.ts` | 7 |
| 867 | `src/lib/server/machine/pty/sessions.ts` | 7, round 5 |
| 875 | `src/lib/server/root/context.ts` | 5 |
| 227 | `src/lib/server/root/watch/pollers.ts` | 5, round 7 |
| 310 | `src/lib/data/helpers/files/apps/apps.ts` | 6 |
| 112 | `src/lib/data/model/accounts/model-usage.ts` | 5, round 7 |
| 880 | `src/lib/data/model/index.ts` | 5, round 7 (at the limit) |
| 872 | `src/lib/data/model/machine/model-machine.ts` | 7 |
| 72 | `src/lib/data/model/machine/session-link.ts` | 7 |
| 82 | `src/lib/shell/panes/floats/FloatWindow.svelte` | 3 |
| 67 | `src/lib/shell/window/desktop-windows.svelte.ts` | 3 |
| 880 | `src/lib/state/client/context.ts` | 3 (at the limit) |
| 299 | `src/lib/state/client/shapes/payloads.ts` | round 7: the payload's shape |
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
| 304 | `src/lib/views/system/machine/usage/Account.svelte` | 8, round 7: the heading moved out, the rows one indent to the left |
| 172 | `src/lib/views/system/machine/usage/Usage.svelte` | 8, round 7 |
| 100 | `config/text/views/system/machine/usage.yml` | 8 |
| 673 | `docs/HELP.md` | 9, round 1 and 7 |
| 860 | `docs/apps.md` | 9, round 7 |
| 160 | `tests/fixtures/state-server.ts` | 3 |
| 253 | `tests/server/machine/usage/logged-out.test.ts` | 5: the new option `stateFolder`, and its tmux stand-in leaves the keeper's `list-sessions` out of the commands it notes |
| 277 | `tests/server/root/context-fixture.ts` | 5, round 7: the new members of two types |

Files outside the brief's path list, each needed by the item named: `src/lib/views/sessions/terminal/` (4 files); `src/lib/views/shared/card/pane-fold.ts` for a comment made false; for round item 7 `src/lib/state/client/shapes/payloads.ts`, which checks the payload's fields on arrival, `src/lib/views/system/machine/usage/Usage.svelte` and the new `AccountSection.svelte`. `src/lib/server/transcripts/names.ts`, `root/watch/local.ts`, `root/process/`, `state/client/shapes/client-state.ts` and `docs/data-map.md` are in the list and needed no change.

Existing assertions edited: none.

Folder sizes (`ls | wc -l`): `machine/usage` 8, its `remote` 4, `pty/start` 5, `state/.../usage` 7, `views/.../usage` 4, `tests/server/sessions/names` 2, `tests/shell/panes/floats` 1. No folder a changed file is in holds more than ten items but the generated `docs/diagrams`.

## Judgment calls the brief left open

1. A folder of an account the open workspace does not have is served, started again and shown as any other. Its server is started from the record, which holds the account's folder; nothing of the settings is needed. If the reader deletes such an account for good, its folders stay connected and shown until Disconnect.
2. The keeper marks each tmux session with the record it serves (`@oculus_remote`: record, account, label, folder). A server that runs for a folder the record does not hold is shown as a row, under its account or under the heading of an account the workspace does not have, until it is ended, which every refresh tries. So what the keeper started has a row from the first read after it is built. While tmux gives no list the rows stay as they were shown.
3. The turns and presses of one Oculus run in the order asked, each holding a lock file beside the record (`remote-control.json.lock`, by the `takeLock` the other records use). None is refused for waiting. A press that waits for another Oculus waits as long as that one works, its button turning; see "Not done" for the lock that is never taken over.
4. With a record that does not read, running servers are left running and shown, nothing is started, and Add and Disconnect are refused with the file's name. Run: a folder connected, the file cut to `{`, the refresher built again: the server runs and has its row, under its account, and under `gmail`'s own heading when built with no account.
5. The wait after Ctrl+C is 10 seconds, then the tmux session is ended.
6. The shell line enters the folder itself (`cd <folder> && exec ...`) and the tmux session starts in `/`, since tmux opens the home folder in place of one that is gone, and home would then be served.
7. When nothing runs for a folder and nothing says why, the row says "not connected: Claude Code is not running".
8. The terminal of a remote folder has no Kill, Rename, Change Icon, Change Color or Clear, and the server refuses a stop of it. Split stays. It opens with no label of its own given to the tab.
9. The section is a tree of its own: one stop of Tab, then the arrow keys, as the other trees are. Its fold is kept as Live sessions' is.
10. Add folder is always drawn on the heading; Disconnect shows under the pointer or focus. Both are icon buttons with their words as name and tooltip, as Refresh and the other controls of a row are.
11. The hover of a row that is not connected, or whose Disconnect was refused, has the reason on a second line under the path. A refused Disconnect stands in the place of the state until the state changes or a next press in that account's section. A refused Add is said in a line directly under the section's heading, above the rows, until the next press in that section.
12. A refused save of a float's own window with a sentence sends its arrangement back to the stored one; a main page goes on showing its own, as it does without this step. `saved()` waits as well for a change held while a reloaded page has not been told its workspace, which has the added case.
13. On a tmux older than 3.3, the line "Pane is dead" tmux writes itself may be the last line of an ended server's screen, and so the reason shown.
14. The heading of an account the workspace does not have has no dot and no plan, since both come from the usage figures. Several such accounts stand in the order their first folder was added.
15. The history of a running Claude is read outside the lock and with no timeout of its own: `run()` gives none to a read of a pane's history. A tmux that never answers it holds back the reading of the states and the answer of a press, not the lock.
16. A second Disconnect of a folder that is already gone, from another page, is refused with "the folder is not there"; its row is gone by then.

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
- A refused Disconnect: after, the row says "not disconnected: <why>". A refused Add: after, a line directly under the section's heading, above the rows, says "Folder not added: <why>".
- A Codex account: unchanged.
- A float's own window whose change the server refuses to save: before, the window closes and the change is gone; after, it stays open, draws the float as it is stored, and the notice says why.
- Help, Usage and Terminal sections: after, the lines of item 9.

Of round item 7:

- Usage view, below the workspace's accounts and above "Last seven days", in a workspace without an account that has connected folders: before, nothing of that account; after, a foldable heading with the account's name, as the other accounts' headings but with no dot, plan or Refresh, and under it the section "Remote Control" with its folders, their state and Disconnect, and no Add folder. It goes with its last folder.
- Usage view in a workspace with no account: before, "No usage accounts are configured." whatever is connected; after, that text only while no folder is connected, and otherwise the headings above in its place.
- Help, Usage: before, "A folder stays connected until you press Disconnect, also while Oculus is closed."; after, "A folder stays connected until you press Disconnect, whichever workspace is open and also while Oculus is closed.", and a new line on where the folders of an account the open workspace does not have stand.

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

## What in the brief and the round was wrong

- The brief's check 4 as worded cannot print its line once check 1 has rewritten diagrams: prettier has no parser for `.dot` and `.svg`. The round gives it with `--ignore-unknown`.
- Round item 2, "the lock of a process that has ended is taken over by `takeLock`": false in two cases, see "Not done".
- Round item 2, "every tmux call has its timeout": the read of a pane's history that item 3 asks for has none (`TIMEOUT_MS` in `pty/tmux.ts` says so). It is made outside the lock, so no hold of the lock waits on it.
- "Each gives the wrong result there", of cases 1 to 6: case 2 gave the asked result on the tree as it stood.

## Self-checks

Comment words. The added lines of `git diff -U0` and the new files, searched for before, used to, no longer, still, previously, now, earlier, former, old, was, were, instead, each hit read. All are present-tense sentences about order or a state in time, none a comparison with an earlier form of the code:

- `FloatWindow.svelte`: "a save still on its way would go with it"; `page-state.svelte.ts`: "refused with a sentence while the page still shows it"; `sessions.ts` (remote): "a pane whose program still runs", "still serves its folders": a state while the program runs.
- `screen.ts`: "that may have a mark before it"; `AccountSection.svelte`: "the dot before the name"; `transcript-name.test.ts`: "changes nothing before it": a place in a line or a file.
- `float-window.client.test.ts`: "is saved before the page closes that window", "again before the save is answered", "waits before it sends the save again"; `sessions.ts` (remote): "is read again before it is taken as none": the order of events.
- The other hits ("was refused", "were read last", "holds now", "from now on") say what an event gave.

Names changed, `grep -rn` over `src tests docs README.md config` (with `--exclude=local.yml`): `accountCommand` in `command.ts`, `refresh.ts` and `remote/sessions.ts`; `connectRemote`, `disconnectRemote` and `remoteAccounts` in `refresh.ts`, `pollers.ts`, the route and `context-fixture.ts`; `UsagePayload` read by its members `accounts` and `days` elsewhere; `refusal_busy` nowhere; `usageStarters`, `createPageState`, `parsePanes`, `listedTerminals`, `joinUsageAccounts` and `usageStartArgs` in their own files and callers; `overrides.test` nowhere. No page of `docs` or `README.md` names one of them.

Unused exports: 322 lines, the base's count; no new name is on the list.

Texts that describe what the step changes:

| Text | State |
|---|---|
| `docs/HELP.md` Usage | rewritten: five lines on Remote Control |
| `docs/HELP.md` Terminal, the line on closing a tab | rewritten: the tab of a Remote Control folder's screen |
| `docs/HELP.md` Processes, the other Terminal lines | still true |
| `docs/apps.md` `usage` channel row | rewritten: "and its Remote Control folders" |
| `docs/apps.md` `usage` payload row | rewritten: the field `remote` |
| `docs/apps.md` `sessions` rows | still true |
| `docs/data-map.md` | still true: it lists the hub's files and no file of `~/.oculus` |
| `README.md` | still true: it names no part of this |
| heads of `refresh.ts`, `accounts.ts`, `watch.ts`, `usage/routes.ts`, `FloatWindow.svelte`, `desktop-windows.svelte.ts`, `page-state.svelte.ts`, `usage-refresh.svelte.ts`, `Account.svelte`, `Usage.svelte`, `pane-fold.ts`, `Terminal.svelte`, `terminal-list.ts`, `state-server.ts` | rewritten where the step made them false |
| comments on `LIST_FORMAT` and `parseTerminals` | rewritten in this round |
| comment on `serverPid`, head of `pollers.ts`, `src/desktop/windows/windows.ts:15`, `transcripts/names.ts:9` | still true |

No process of mine runs, and the scratch files are removed. In the first build I kept copies of the case programs in the session scratchpad for a time, which `spec.md` line 34 does not allow; they are removed. In this round the programs were taken out of this report into `.agents/scratch/` and the report's quoted outputs and sources were put back by shell redirection, not by Edit or Write.

## The case-run programs

They lived in `.agents/scratch/`; to run them again, put them there, with a folder `tmp` in it as `TMPDIR`. They need a folder of the worktree and Node 24. They are given as they ran on the finished source. For the first run of the round's cases `round-cases.ts` held cases 1 to 7 alone and called the keeper as it then was, `renew(account)` and `disconnect(account, folder)`; the lines quoted for cases 9 and 11 came from a program of the same calls over `watchUsageRefresh`, `remote(label, folder, connect)`, which is not kept.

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

`fake-tmux.ts`, the stand-in the next three use:

```ts
// A tmux stand-in for the case runs: it holds the sessions it is told to start, reads the shell
// line each one is given through sh with a stub Claude, and answers the keeper's commands.
import { execFileSync } from 'node:child_process';
import { chmodSync, mkdtempSync, realpathSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export type Held = {
    line: string; dead: boolean; status: string; mark: string; screen: string; history: string; name: string;
};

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
    const at = {
        killFails: false,
        /** How many of the next lists of the sessions fail. */
        listFails: 0,
        /** The screen a Claude started again shows. */
        again: SERVED,
        ctrlC: (one: Held): void => void (one.dead = true)
    };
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
                    screen: SERVED, history: '', name: value(args, '@oculus_name')
                });
                return '';
            }
            case 'respawn-pane': {
                const held = sessions.get(target);
                if (held === undefined || !held.dead) throw new Error('pane still active');
                calls.push(`again ${target}`);
                // tmux clears the screen of the pane and keeps its history, which a clear-history
                // after the start in the same call empties.
                const rest = args.indexOf(';');
                const line = args[rest === -1 ? args.length - 1 : rest - 1];
                const history = rest !== -1 && args[rest + 1] === 'clear-history' ? '' : held.history;
                Object.assign(held, { dead: false, status: '', screen: at.again, history, line });
                return '';
            }
            case 'list-sessions':
                if (at.listFails > 0) {
                    at.listFails -= 1;
                    throw new Error('lost server');
                }
                if (sessions.size === 0) throw new Error('no server running on /tmp/fake');
                return [...sessions].map(([name, one]) =>
                    [name, one.dead ? '1' : '0', one.status, one.mark].join('\t')).join('\n');
            case 'capture-pane': {
                const held = sessions.get(target);
                if (held === undefined) throw new Error(`can't find pane: ${target}`);
                return value(args, '-S') === '-' ? held.history + held.screen : held.screen;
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

`round-cases.ts` (round cases 1 to 7, 9 and 11):

```ts
// Cases 1 to 7, 9 and 11 of repair round 1, over the keeper, the usage refresher, the screen's
// reading and the terminals' list.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { hostname } from 'node:os';
import { join } from 'node:path';
import { remoteOption } from '../../src/lib/server/machine/pty/start/remote-mark.ts';
import { LIST_FORMAT, parseTerminals } from '../../src/lib/server/machine/pty/sessions.ts';
import { watchUsageRefresh } from '../../src/lib/server/machine/usage/refresh.ts';
import { remoteFolders } from '../../src/lib/server/machine/usage/remote/keeper.ts';
import { endedState, runningState } from '../../src/lib/server/machine/usage/remote/screen.ts';
import { remoteAgainArgs, remoteId } from '../../src/lib/server/machine/usage/remote/sessions.ts';
import { clock, fakeTmux, scratch, settle, stubClaude } from './fake-tmux.ts';

type Accounts = Parameters<typeof remoteFolders>[0]['accounts'];
const roots: string[] = [];
const wait = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));
/** The clock of the machine, for the cases that race the keeper's waits with the lock's. */
const real = () => ({ now: () => Date.now(), pause: wait });
const say = (...words: unknown[]): void =>
    console.log(...words.map((one) => (typeof one === 'string' ? one : JSON.stringify(one))));

/** Disconnect a folder of an account, by the id of its terminal as the page does. */
const drop = (keeper: ReturnType<typeof remoteFolders>, account: Accounts[number], folder: string) =>
    keeper.disconnect(remoteId(account.dir, folder));

function place() {
    const root = scratch();
    roots.push(root);
    const folder = (name: string): string => {
        mkdirSync(join(root, name), { recursive: true });
        return join(root, name);
    };
    const accounts = ['gmail', 'work'].map((label) => ({
        tool: 'claude', label, dir: folder(`acc-${label}`)
    })) as never as Accounts;
    const state = folder('state');
    const record = join(state, 'remote-control.json');
    const tmux = fakeTmux();
    const keeper = (of: Accounts = accounts, time = clock()) =>
        remoteFolders({
            accounts: of, stateFolder: state, claudeBin: stubClaude(root), run: tmux.run, ...time,
            onChange: () => undefined
        });
    const lines = (): string[] =>
        JSON.parse(readFileSync(record, 'utf8')).folders.map((one: { folder: string }) => one.folder.replace(`${root}/`, ''));
    return { root, state, folder, accounts, record, tmux, keeper, lines, short: (text: string) => text.replaceAll(root, '<root>') };
}

for (const [name, fails] of [['== case 1', 0], ['== case 2', 1]] as const) {
    say(name);
    const at = place();
    const [gmail, work] = at.accounts;
    const first = at.keeper();
    await settle();
    await first.connect(gmail, at.folder('one'));
    await first.connect(work, at.folder('two'));
    first.close();
    at.tmux.calls.length = 0;
    at.tmux.at.listFails = fails;
    const without = at.keeper([gmail]);
    await settle();
    await without.renew();
    await without.renew();
    say('without work: sessions', at.tmux.sessions.size, 'calls', at.tmux.calls, 'lines', at.lines(),
        'rows of gmail', without.folders(gmail).map((one) => one.state), 'elsewhere', at.short(JSON.stringify(without.elsewhere())));
    without.close();
    const both = at.keeper();
    await settle();
    await both.renew();
    await both.renew();
    say('with both again: rows', both.folders(gmail).map((one) => one.state), both.folders(work).map((one) => one.state),
        'elsewhere', both.elsewhere().length, 'calls', at.tmux.calls);
    both.close();
}

say('== case 9');
{
    const at = place();
    const [, work] = at.accounts;
    const first = at.keeper();
    await settle();
    await first.connect(work, at.folder('one'));
    await first.connect(work, at.folder('two'));
    first.close();
    at.tmux.sessions.clear();
    at.tmux.calls.length = 0;
    const lists = { count: 0 };
    const refresher = watchUsageRefresh({
        accounts: [], hub: '/', claudeBin: stubClaude(at.root), model: 'haiku', refreshMin: 60,
        stateFolder: at.state, ...clock(),
        run: (args) => {
            if (args[0] === 'list-sessions') lists.count += 1;
            return at.tmux.run(args);
        }
    });
    await refresher.ready;
    await settle();
    say('built with no Claude account:', at.tmux.calls, at.short(JSON.stringify(refresher.remoteAccounts())));
    for (const held of at.tmux.sessions.values()) held.dead = true;
    at.tmux.calls.length = 0;
    await refresher.refreshAll();
    await settle();
    say('ended, at the next refresh:', at.tmux.calls, refresher.remoteAccounts().map((one) => one.folders.map((folder) => folder.state)));
    refresher.close();

    // Both accounts refreshed together take one turn, and a new label reaches the record.
    const [gmail] = at.accounts;
    const named = [gmail, { ...work, label: 'office' }];
    for (const held of at.tmux.sessions.values()) held.dead = true;
    at.tmux.calls.length = 0;
    // A turn lists the sessions once while it holds the lock, so this counts the turns.
    let turns = 0;
    const two = watchUsageRefresh({
        accounts: named, hub: '/', claudeBin: stubClaude(at.root), model: 'haiku', refreshMin: 60,
        stateFolder: at.state, ...clock(),
        run: (args) => {
            if (args[0] === 'list-sessions' && existsSync(`${at.record}.lock`)) turns += 1;
            return at.tmux.run(args);
        }
    });
    await two.ready;
    await settle();
    say('two accounts refreshed together:', at.tmux.calls.filter((call) => !call.includes('usage')), 'turns', turns);
    say('the label of the settings in the record:', JSON.parse(readFileSync(at.record, 'utf8')).folders.map((one: { label: string }) => one.label));
    for (const held of at.tmux.sessions.values()) held.dead = true;
    at.tmux.calls.length = 0;
    await two.refresh('gmail');
    await settle();
    say('Refresh on gmail starts the folders of the other:', at.tmux.calls.filter((call) => !call.includes('usage')));
    two.close();
}

say('== case 11, the server');
{
    const at = place();
    const mine = { tool: 'claude', label: 'gmail', dir: at.folder('acc-here') } as Accounts[number];
    const other = { tool: 'claude', label: 'gmail', dir: at.folder('acc-there') } as Accounts[number];
    const hub = at.folder('hub');
    const there = at.keeper([other]);
    await settle();
    await there.connect(other, hub);
    there.close();
    const here = at.keeper([mine]);
    await settle();
    await here.connect(mine, hub);
    say('mine', here.folders(mine).length, 'elsewhere', at.short(JSON.stringify(here.elsewhere())));
    say('Disconnect on the other:', await here.disconnect(here.elsewhere()[0].folders[0].terminal), 'left',
        JSON.parse(readFileSync(at.record, 'utf8')).folders.map((one: { account: string }) => at.short(one.account)),
        'sessions', [...at.tmux.sessions.keys()], 'mine is', `oculus-${remoteId(mine.dir, hub)}`, 'elsewhere', here.elsewhere());
    say('an id of no remote folder:', await here.disconnect('123456-shell'), await here.disconnect(''));
    here.close();
}

say('== case 3');
{
    const at = place();
    const [gmail] = at.accounts;
    const names = ['a', 'b', 'c', 'd'];
    const keeper = at.keeper(at.accounts, real());
    for (const name of names) await keeper.connect(gmail, at.folder(name));
    at.tmux.at.ctrlC = () => undefined;
    const from = Date.now();
    const told = (name: string, answer: unknown): void =>
        say(name, 'after', Math.round((Date.now() - from) / 1000), 's', answer as object);
    const asked = names.map((name) => drop(keeper, gmail,at.folder(name)).then((answer) => told(`Disconnect ${name}`, answer)));
    asked.push(keeper.connect(gmail, at.folder('e')).then((answer) => told('Add e', answer)));
    await Promise.all(asked);
    say('sessions', at.tmux.sessions.size, 'lines', at.lines());
    keeper.close();
}

say('== case 4');
{
    const at = place();
    const [gmail] = at.accounts;
    const lock = `${at.record}.lock`;
    const keeper = at.keeper();
    await settle();
    await keeper.connect(gmail, at.folder('one'));
    const holder = spawn('sh', ['-c', 'printf "%s %s" "$1" "$$" > "$2"; sleep 30; rm "$2"', 'sh', hostname(), lock]);
    while (!existsSync(lock) || readFileSync(lock, 'utf8') === '') await wait(20);
    const from = Date.now();
    say('held 30 s by another process:', await drop(keeper, gmail,at.folder('one')), 'after', Math.round((Date.now() - from) / 1000), 's, sessions', at.tmux.sessions.size);
    if (holder.exitCode === null) await new Promise((resolve) => holder.once('exit', resolve));
    await keeper.connect(gmail, at.folder('one'));
    writeFileSync(lock, `${hostname()} ${String(holder.pid)}`);
    say('left by a process that ended:', await drop(keeper, gmail,at.folder('one')), 'sessions', at.tmux.sessions.size);

    // Closed while a press and a turn wait: the press is carried out, the turn does nothing.
    const again = at.keeper();
    await settle();
    await again.connect(gmail, at.folder('two'));
    for (const held of at.tmux.sessions.values()) held.dead = true;
    at.tmux.calls.length = 0;
    writeFileSync(lock, `${hostname()} ${String(process.ppid)}`);
    const turn = again.renew();
    const press = again.connect(gmail, at.folder('three'));
    await wait(200);
    again.close();
    rmSync(lock);
    await turn;
    say('closed while they wait: the press', await press, at.tmux.calls.map((call) => call.split(' ')[0]), 'lines', at.lines());

    // A lock that names another machine, as one left when this one was renamed since does.
    writeFileSync(lock, `another-name ${String(holder.pid)}`);
    const answer = keeper.connect(gmail, at.folder('four'));
    say('a lock of another machine name, after 25 s:', await Promise.race([answer, wait(25_000).then(() => 'waits')]));
    if (existsSync(lock)) rmSync(lock);
    await answer;
    keeper.close();
}

say('== case 5');
{
    const at = place();
    const [gmail] = at.accounts;
    const keeper = at.keeper();
    await settle();
    await keeper.connect(gmail, at.folder('one'));
    const [held] = [...at.tmux.sessions.values()];
    held.history = 'Ready\n    Capacity: 2/32\n';
    held.screen = '    a session\n    another session\n';
    await keeper.renew();
    say('in the history', keeper.folders(gmail).map(({ folder, terminal, ...state }) => state));
    held.dead = true;
    at.tmux.at.again = '';
    await keeper.renew();
    say('started again', keeper.folders(gmail).map(({ folder, terminal, ...state }) => state));
    held.screen = '    Capacity: 0/32\n';
    await keeper.renew();
    say('the new one served', keeper.folders(gmail).map(({ folder, terminal, ...state }) => state));
    say('arguments', remoteAgainArgs({ record: '/r', account: gmail.dir, label: 'gmail', folder: '/w' }, 'claude').map(at.short));
    keeper.close();
}

say('== case 6');
{
    const real = 'Enable Remote Control? (y/n) y\n\n\u00b7\u2714\u00b7 Ready \u00b7 research-hub \u00b7 main\n    Capacity: 0/32 \u00b7 New sessions will be created in the current directory\n';
    say('capacity, then a line with the question in it', runningState('    Capacity: 1/32\n    Trust this folder? review\n'));
    say('question, then a path with the capacity in it', runningState('Trust this folder?\n /w/Capacity: 1/32 notes\n'));
    say('the real lines', runningState(real));
    say('the first-time question last', runningState('Enable Remote Control? (y/n) \n'));
    say('the trust question behind a mark', runningState(' \u001b[33m?\u001b[0m Trust this folder? \n  1. Yes\n'));
    say('ended, the login text inside a line', endedState('Serving /w/You must be logged in to use Remote Control\nbye now\n', 0));
    say('ended, the login error', endedState('\u001b[31mError: You must be logged in to use Remote Control.\u001b[0m\nUse /login\n', 1));
}

say('== case 7');
{
    const row = (folder: string, marked: boolean): string => {
        const mark = { record: '/s/remote-control.json', account: '/a', label: 'gmail', folder };
        const values: Record<string, string> = {
            '#{session_name}': `oculus-${remoteId('/a', folder)}`, '#{pane_dead}': '0', '#{pid}': '9', '#{pane_pid}': '100',
            '#{?pane_current_path,#{pane_current_path},#{session_path}}': folder,
            ...(marked ? { '#{@oculus_remote}': remoteOption(mark) } : {})
        };
        return LIST_FORMAT.split('\t').map((field) => values[field] ?? '').join('\t');
    };
    for (const folder of ['/w/hub', '/w/a\tb/hub', '/w/a\nb/hub']) {
        for (const marked of [true, false]) {
            const rows = parseTerminals([row('/w/first', false), row(folder, marked), row('/w/last', false), `mine${'\t'.repeat(16)}9`].join('\n'));
            say(folder, marked ? 'marked' : 'not marked', rows.map((one) => one.remote ?? false));
        }
    }
}
for (const root of roots) rmSync(root, { recursive: true });
```

`keeper-cases.ts` (cases 18 to 23):

```ts
// Cases 18 to 23, over the keeper with a tmux stand-in, a clock and a state folder of the run's own.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { remoteFolders } from '../../src/lib/server/machine/usage/remote/keeper.ts';
import { endedState, runningState } from '../../src/lib/server/machine/usage/remote/screen.ts';
import { remoteId } from '../../src/lib/server/machine/usage/remote/sessions.ts';
import { watchUsageRefresh } from '../../src/lib/server/machine/usage/refresh.ts';
import { clock, fakeTmux, scratch, SERVED, settle, stubClaude } from './fake-tmux.ts';

/** Disconnect a folder of an account, by the id of its terminal as the page does. */
const drop = (keeper: ReturnType<typeof remoteFolders>, account: { dir: string }, folder: string) =>
    keeper.disconnect(remoteId(account.dir, folder));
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
    await keeper.renew();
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
    say('answer', await drop(keeper, gmail,one), seen, 'rows', keeper.folders(gmail).length, 'sessions', at.tmux.sessions.size);

    await keeper.connect(gmail, one);
    at.tmux.at.killFails = true;
    at.tmux.at.ctrlC = () => undefined;
    say('the stop fails', await drop(keeper, gmail,one), 'rows', at.short(JSON.stringify(keeper.folders(gmail))));
    at.tmux.at.killFails = false;
    say('pressed again', await drop(keeper, gmail,one), 'rows', keeper.folders(gmail).length, 'sessions', at.tmux.sessions.size);

    // Another server's keeper takes its turn while Claude is still going.
    const other = at.keeper();
    await settle();
    await keeper.connect(gmail, one);
    at.tmux.calls.length = 0;
    at.tmux.at.ctrlC = (held) => void setTimeout(() => (held.dead = true), 30);
    const answers = await Promise.all([drop(keeper, gmail,one), other.renew()]);
    await other.renew();
    await keeper.renew();
    say('beside another turn', answers[0], at.tmux.calls, 'sessions', at.tmux.sessions.size, 'rows', keeper.folders(gmail).length, other.folders(gmail).length);

    // The other way round: the other keeper holds the lock at the press.
    await keeper.connect(gmail, one);
    for (const held of at.tmux.sessions.values()) held.dead = true;
    at.tmux.calls.length = 0;
    const [, answer] = await Promise.all([other.renew(), drop(keeper, gmail,one)]);
    say('after its turn began', answer, at.tmux.calls, 'sessions', at.tmux.sessions.size);
    keeper.close();
    other.close();
}

say('== case 23');
for (const [name, text] of [['missing', null], ['not JSON', '{"folders": ['], ['other shape', '{"folders":[{"account":"~/.claude","folder":3}]}']] as const) {
    const at = place();
    if (text !== null) writeFileSync(at.record, text);
    const keeper = at.keeper();
    await keeper.renew();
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
    await keeper.renew();
    say('deleted since', at.short(JSON.stringify(keeper.folders(gmail))), 'calls', at.tmux.calls);
    say('Disconnect', await drop(keeper, gmail,gone), 'rows', keeper.folders(gmail).length, 'file', readFileSync(at.record, 'utf8').replace(/\s+/g, ''));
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
        connect: (label, folder) => watcher.connectRemote(label, folder),
        disconnect: (terminal) => watcher.disconnectRemote(terminal)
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
const terminal = remoteId(join(root, 'acc'), one);
await post('Disconnect with no id', { connect: false });
await post('Disconnect of a shell', { terminal: 'aaaaaa-shell', connect: false });
await post('Disconnect, no token', { terminal, connect: false }, '');
await post('disconnected', { terminal, connect: false });
await post('disconnected again', { terminal, connect: false });
console.log('to apps', writeAccess('usage/remote'));
watcher.close();

console.log('== case 25');
const mark = { record, account: join(root, 'acc'), label: 'gmail', folder: one };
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

`o239-run.client.test.ts` (the page's part of 25, 26, and round cases 10, 11 and 12), run from `tests/shell/panes/floats/`:

```ts
// @vitest-environment jsdom
// Cases 25 and 26: the Usage view and the terminals store of a page, printed.
import { writeFileSync } from 'node:fs';
import { flushSync, mount, unmount } from 'svelte';
import { expect, it, vi } from 'vitest';
import { engineDir, glyphCatalog, loadConfig, textCatalog } from '../../../../src/lib/data/sources/config.ts';
import { createClientState } from '../../../../src/lib/state/client/context.ts';
import { INSTANCE_KEY } from '../../../../src/lib/state/client/instance-context.ts';
import { STATE_KEY }from '../../../../src/lib/state/client/use.ts';
import { setCatalog, setGlyphs } from '../../../../src/lib/state/shared/words/text.ts';
import { statusWords } from '../../../../src/lib/state/workbench/navigation/status.ts';
import Usage from'../../../../src/lib/views/system/machine/usage/Usage.svelte';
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
    const payload = async (accounts: unknown[], remote: unknown[]): Promise<void> => {
        version += 1;
        client.entities.receive({ channel: 'usage', version, payload: { accounts, days: [], remote, builtAt: '2026-01-01T00:00:00Z' } as never });
        await wait();
    };
    const usage = (remote: unknown[]): Promise<void> =>
        payload([account('claude', 'gmail', remote), account('codex', 'codex')], []);
    const drawn = mount(Usage, {
        target: document.body,
        props: { instance: { id: 'u', view: 'usage', state: {} } } as never,
        context: new Map<unknown, unknown>([[STATE_KEY, client], [TIP_KEY, createTipIds()], [INSTANCE_KEY, () => 'u']])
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

    /** Every section of the view in its order: its heading, its rows and the buttons of each. */
    const sections = (): void => {
        const empty = [...document.querySelectorAll('.usage > *')].filter((one) => one.tagName !== 'SECTION').map((one) => one.textContent.trim());
        if (empty.length > 0) say('  beside the sections', empty);
        for (const section of document.querySelectorAll<HTMLElement>('.usage > section')) {
            say('  section', section.getAttribute('aria-label') ?? '', [...section.querySelectorAll('[role=treeitem]')].map((row) =>
                [row.getAttribute('aria-label') ?? row.textContent.trim(), row.getAttribute('aria-expanded') ?? '',
                    ...[...row.querySelectorAll('button[aria-label]')].map((one) => `[${one.getAttribute('aria-label') ?? ''}]`)].join(' ').trim()));
        }
    };
    const section = (dir: string): HTMLElement => {
        const found = document.querySelector<HTMLElement>(`[data-account$="${dir}"]`);
        if (found === null) throw new Error(`no section ${dir}`);
        return found;
    };
    const work = (folders: unknown[]) => ({ label: 'work', dir: '/acc/work', folders });
    const away = { folder: '/w/away', terminal: '111111-claude', state: 'connected', sessions: 2 };
    say('case 10');
    await payload([account('claude', 'gmail', [hub])], [work([away, { ...asks, terminal: '222222-claude' }])]); sections();
    say(' its last folder disconnected'); await payload([account('claude', 'gmail', [hub])], []); sections();
    say(' no account in the workspace'); await payload([], [work([away])]); sections();
    say(' none at all'); await payload([], []); sections();
    if (document.querySelector('[data-account$="/acc/work"]') === null) {
        await payload([account('claude', 'gmail', [hub])], [work([away])]);
        say(' a heading for work:', document.querySelector('[data-account$="/acc/work"]') !== null);
    }
    if (document.querySelector('[data-account$="/acc/work"]') !== null) {
        await payload([account('claude', 'gmail', [hub])], [work([away, { ...asks, terminal: '222222-claude' }])]);
        const box = section('/acc/work');
        const at = (name: string): HTMLElement => {
            const found = [...box.querySelectorAll<HTMLElement>('[role=treeitem]')].find((one) => (one.getAttribute('aria-label') ?? one.textContent).trim().startsWith(name));
            if (found === undefined) throw new Error(`no row ${name}`);
            return found;
        };
        at('cathedra').querySelector<HTMLElement>('button')?.click(); await wait();
        say(' a press on the asking row:', client.terminals.focusAsked());
        button(at('away'), 'Disconnect').click(); await wait();
        const dialog = document.querySelector('[role=alertdialog], [role=dialog]');
        say(' question', dialog?.textContent.replace(/\s+/g, ' ').trim() ?? 'none');
        button(dialog ?? document, 'Cancel').click(); await wait();
        at('work').querySelector<HTMLElement>('button')?.click(); await wait();
        say(' its heading folded'); sections();
        say(' kept in the pane as', client.ui.instanceState('u'));
        at('work').querySelector<HTMLElement>('button')?.click(); await wait();

        say('case 11');
        const same = (terminal: string) => ({ folder: '/w/hub', terminal, state: 'connected', sessions: 0 });
        await payload([account('claude', 'gmail', [same('aaaaaa-claude')])], [{ label: 'gmail', dir: '/acc/there', folders: [same('bbbbbb-claude')] }]);
        sections();
        const said = (): void => {
            for (const found of document.querySelectorAll<HTMLElement>('[data-account]')) {
                const line = found.querySelector<HTMLElement>('[data-remote-folder] [role=treeitem]');
                if (line !== null) say('  ', found.dataset.account ?? '', line.getAttribute('aria-label') ?? '', 'waits', button(line, 'Disconnect').getAttribute('aria-disabled') ?? 'false');
            }
        };
        posts.length = 0;
        release = null;
        answer = { status: 409, body: { error: 'not stopped', said: '' } };
        button(section('/acc/there'), 'Disconnect').click(); await wait();
        say(' Disconnect on the one of the record alone', posts); said();
        (release as (() => void) | null)?.(); await wait();
        say(' refused'); said();
    }

    say('case 12');
    const words = (usage: object): string => JSON.stringify(statusWords('open', usage as never, null, null, {
        host: null, findings: 0, findingsSection: true, problems: { errors: 0, warnings: 0, infos: 0 }, repo: null, choices: [] }));
    const plain = { accounts: [{ ...account('claude', 'gmail', [hub]), refresher: { state: 'running', since: '', reason: '', lastRefresh: '', renewed: true } }], days: [], builtAt: '' };
    const down = [work([{ ...away, state: 'ended', why: 'login', said: '' }])];
    say(' the status bar with remote, as without:', words(plain) === words({ ...plain, remote: down }));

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

