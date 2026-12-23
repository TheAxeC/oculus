# Step O239 brief check (on main at 6a5d32171)

The four findings that matter most:

- **A second closer.** A float's window in the app is also closed at `src/lib/shell/window/desktop-windows.svelte.ts:68`. It does not wait for the save, so G184 as written is false on this tree (finding 4.1).
- **`clientContext` throws** in a `*.client.test.ts`, so the brief's premise about it is wrong for this test (3.1).
- **`createClientState` throws in jsdom** until the case stubs `document.fonts` (3.2).
- **Case 13** cannot be built from the "returned to its page" change of case 11 (4.2).

How the float runs below were made: a program piped to `node --input-type=module`, with no file written. It loaded the real `FloatWindow.svelte`, `createClientState` and `layout-fixture.ts` through Vite's module runner, compiled for Svelte's client runtime, in jsdom 30.1.1. A transport in memory held the layout saves. It is not vitest, so the builder's own first run still counts. `git status --short` afterwards showed only the ledger files that were already changed, and no process was left.

## 1. Names

Command: `grep -rn "overrides.test\|sessions/overrides\|state-server\|FloatWindow\|writeName\|transcript-name\|usageSessionName\|usage/refresh" .`, without node_modules, .git, .scratch, .agents, .svelte-kit and build. `usageStartArgs` was grepped separately.

- `usageStartArgs`: `refresh.ts:76` and `:226` only. No other file is affected.
- `overrides.test.ts`: no hit outside `.scratch`. In `guarded.md`, `grep -c "sessions/overrides.test"` prints 2: line 93 (G8) and line 130 (G31). The move makes both false. Item 5 covers them; the brief could name the two lines. The other `.scratch` hits are old briefs and reviews, which are history.
- `state-server.ts`: four callers, `tests/state/workbench/debug-record.test.ts`, `options-pages.test.ts`, `layout/saved/layout-workspaces.test.ts` and `layout-unread.test.ts`. Each stays true if the new argument is optional and comes after `memory`.
- `closeSelf`: called at `FloatWindow.svelte:47` and at `src/lib/shell/window/desktop-windows.svelte.ts:68`. The brief does not name the second (see 4.1).
- Words about usage sessions (`config/options/behavior.yml:593`, `:600`, `config/defaults/behavior.yml:21`, the head and doc comments of `refresh.ts`) stay true.

## 2. The step line

| Part of the O239 line | Served by |
|---|---|
| usage sessions start with Remote Control off | item 1, cases 1 and 2 |
| every other session keeps its setting | item 1 ("no settings file is written", "no other start gets the flag"); no case or check shows it |
| usage figures read as before | "What a reader sees" and the orchestrator's check at landing; no builder case, which is right since the builder starts no session |
| entry and test: a rename only adds at the end | items 2 and 5, cases 3 to 10 |
| entry and test: a change in a float's own window is saved before it closes | items 3 and 5, cases 11 to 13, for one of the two places that close the window (4.1) |

No part is without a requirement.

For the second row, add to the report's asks: `grep -rn "remoteControlAtStartup" src` prints lines of `refresh.ts` only.

## 3. Premises

These hold:
- `usageStartArgs` is at line 76 and its one call at 226. `wc -l` gives 386.
- `ls docs/adr`: no such folder.
- `ls tests/server/sessions | wc -l`: 10.
- `grep -rln "writeName\|FloatWindow" tests`: nothing.
- The highest guarded entry is G182.
- `createClientState` is at `context.ts:165`.
- `sh utils/unused-exports.sh | wc -l`: 322.
- `remoteControlAtStartup` is true in `~/.claude/settings.json:155`, and also in `~/.claude-work/settings.json:155`.
- `writeName`, `FloatWindow.svelte` and `saved()` read as the brief describes them.

These differ:

**3.1 `clientContext(client)` cannot be used in the float test.** The brief says it gives "the contexts a mounted component reads". It draws `GroupContexts.svelte` with `render` of `svelte/server`, and in the client runtime that component is compiled for the browser.
- The run printed: `clientContext THROWS TypeError: Cannot read properties of null (reading 'nodes') ... at TooltipGroup ... at GroupContexts ... Renderer.#open_render`.
- No `*.client.test.ts` uses it: `grep -rln clientContext` over them prints nothing. `latex-keys.client.test.ts` imports only `emptyClient` from that file.
- The brief should say: hand `mount` a `Map` of `[STATE_KEY, client]` and `[TIP_KEY, createTipIds()]`, as `tests/ui/menu/tooltip.client.test.ts:45` does for the second. With only these two, the window mounted and drew.

**3.2 A client cannot be made in jsdom as it stands.** `createKeptLayouts` (`src/lib/state/life/present.svelte.ts:140-141`) calls `document.fonts.addEventListener` whenever `document` exists. jsdom has no `document.fonts` (printed: `undefined`), so `createClientState` throws `Cannot read properties of undefined (reading 'addEventListener')`. No jsdom test in the tree makes a real client. The brief should say the test gives the document a `fonts` that is an `EventTarget`, before the client is made.

**3.3 Version.** `claude --version` now prints 2.1.357; the brief says 2.1.356. `claude --help` still lists `--settings <file-or-json>`. The check at landing should name the version it ran.

**3.4 `tests/fixtures` also holds ten items.** No new fixture file can go there; a helper goes in `state-server.ts` or beside the test. `tests/shell/panes` holds one (`strip`), so `floats/` fits.

## 4. Cases and checks

**Can the float case be built by mounting in jsdom? Yes.** Runs on the unchanged source:

```
case 11 app returnFloat: drawn=true | sent=1 kept=1 floats=[] | CLOSESELF | answered
case 12 tab returnFloat: drawn=true | sent=1 kept=1 floats=[] | WINDOW.CLOSE | answered
case 13 free then window: drawn=true | sent=1 kept=1 floats=["f:window"] | answered | answered
```

`CLOSESELF` and `WINDOW.CLOSE` come after the save was answered (the word "answered" is logged once things settle). Cases 11 to 13 hold in this harness. What stands in the way, all inside the test:
- 3.1 and 3.2 above.
- The workspace must be opened (`openLayout`) before the mount. Mounted first, the float is undefined, nothing waits, and the window closes at once (run: `layout not opened first: CLOSESELF | drawn=false`). The app mounts it only when `layout.loaded()` (`Workbench.svelte:399`).
- The bridge needs `fullScreen()` and `on()`, which `TitleBar.svelte` calls, besides `closeSelf`.
- `window.close` must be replaced by a stub, since jsdom's own closes the document.
- `ResizeObserver` and the tooltip group were not needed for a one-tab float.
- `floating(id, tabs, place)`, `heldPages` and `openLayout` of `tests/state/workbench/layout/layout-fixture.ts` build the arrangement for `seed`. The brief should name them.

**4.1 The source does not meet G184 when the reader closes the app window.** `desktop-windows.svelte.ts:65-70` answers the host's `restore` message with `layout.freeFloat(float); bridge.closeSelf();`. The first is a change made in that window (its tabs go back to the main window). The second closes it without waiting for the save.
- Run with `useDesktopWindows` and the real `FloatWindow.svelte`: `R the reader closes the app window (restore): CLOSESELF | sent=1, unanswered=1 | answer {"ok":true} | CLOSESELF`. The window is closed before the answer, and `closeSelf` is called twice.
- The layout save is a `fetch` without `keepalive` (`page-state.svelte.ts` `sendNext`), and the `pagehide` flush sends only a waiting save, not one on its way. By reading, the change can be lost; I did not test that in the app.
- Cases 11 to 13 all pass with this in place, because they mount `FloatWindow.svelte` alone.
- Likely fix: take out the `bridge.closeSelf()` of line 68. `FloatWindow.svelte` already closes the window once the save is answered, and the host closes it after 2 seconds in any case (`RESTORE_WAIT_MS`, `src/desktop/windows/windows.ts:44`).
- This adds a path and a case. Under the state file's rule at line 39 it goes to Axel as an open item before the build. If it is not taken, the text of G183's neighbour G184 must name the closes it covers, or the entry states something false.

**4.2 Case 13 must name its change.** After `returnFloat` the float's id is gone and cannot be placed in a window again (run: `return then window: floats=[] | CLOSESELF`). It should say: "the float is floated again in the main window (`freeFloat`), and before the save is answered it is placed in a window again (`windowFloat`)". That gives two saves, both answered by `deliver([0])`.

**4.3 Clashes with `spec.md`, which nothing in a brief overrides:**
- "The report quotes, for each test the step adds or changes, its failing line on the unchanged tree." The tests of cases 3 to 13 pass there, as the brief says. The brief should state that there is no failing line to quote and that the passing first run is quoted instead.
- "A behaviour that needs a DOM (a press, a focus, an effect) is seen at the look", `*.client.test.ts` "with no DOM", and line 3 of `guarded.md`, "Views have no entry". The brief should name ruling 1006 as the authority for this test. Six client tests already use jsdom.

**4.4 Cases 3 to 10 agree with the source by reading.** I did not run them, since they write files. `transcript-name.ts:135-152`: `lstatSync` refuses a link; `below(real, realFolder(store))` refuses a file outside; `!whole && running` returns; a last name equal to the new one returns; one `writeSync` in append mode. For case 10 the "unchanged" exception applies when the last title is already empty; the case should say the file held a name.

**4.5 Cases 1 and 2.** The command line is the element after `--` in the array, not the last one, since `startArgs` adds session options behind it. Say so. On the unchanged tree the words are `[env][-u][CLAUDE_CONFIG_DIR][/opt/claude][--model][haiku][--name][oculus-usage-x]`, and with a folder of its own `[env][CLAUDE_CONFIG_DIR=/tmp/a b/claude]...`. `shellWord(JSON.stringify({remoteControlAtStartup:false}))` gives `'{"remoteControlAtStartup":false}'`, one word.

No case asks about a place the step does not change, beyond the guarded behaviours themselves.

## 5. Could this pass without the goal being reached?

- **Cases 1 and 2, item 1:** yes. They show the flag is on the command, not that the session is unlisted. The orchestrator's check at landing closes this. The brief should say what it reads: the registry entry of a session Oculus itself started has no `bridgeSessionId`, and the Usage view shows new figures.
- **Cases 3, 5, 7, 8, 10:** no, if the whole file is compared as bytes with the old bytes plus the exact lines.
- **Cases 4, 6, 9:** each alone passes with a `writeName` that never writes; together with 3, 5 and 7 they do not. Case 9 also passes for the wrong reason if its folders are set up wrongly. Its table should hold the same file under a given `projects` folder, where the lines are added.
- **Case 11:** yes, if "not called" is read before the effect has run. Run: `read at once: closes=0`, which a window closing at once would also give. The case should say: flush the effects, let the pending promises run, check that one layout write is held, then check that `closeSelf` was not called. It is stronger still if the `closeSelf` stand-in notes whether `file('layouts')` already holds the change when it is called.
- **Case 12:** the same.
- **Case 13:** yes, if both changes are made with no flush between them: the effect never sees the float out of its window, and the window stays open for that reason (run: `without a flush between`, same outcome). The case should ask for a flush after the first change.
- **G184 as a whole:** yes, see 4.1.
- **Item 4:** check 2 holds the ten-item rule (`folder-check.sh` counts untracked files and skips missing ones), so a wrong place fails there. It does not show that the old file is gone.
- **Check 9:** yes. It prints nothing on main today, before the move (`| wc -l` prints 0). Replace it with `ls tests/server/sessions/overrides.test.ts` (no such file) and `ls tests/server/sessions/names` (two files).
- **Item 5:** by reading only.
- **Checks 1 and 3 to 8:** gates on form. None claims the goal.

## 6. Implied inputs

Those marked (open item) add a case beyond the brief and fall under the rule at state file line 39.

1. **The reader closes the app window** (open item, 4.1). Expected: the freed float is stored, then the window closes, once.
2. **Another page saved first, so this window's save is refused with the envelope held.** The main window and the float's window share one arrangement, so this is ordinary use. Expected: the change is run again on the other page's arrangement, sent, stored, and only then does the window close. The source does this (run: `S ... answer {"ok":false,"held"...} | now kept=1 | answer {"ok":true} | CLOSESELF`). It fits as one more row of case 11, with a second page of the stand-in.
3. **The server refuses the save with a sentence, as when `layouts.json` cannot be written** (open item). The window closes with the change unsaved (run: `T ... answer {"ok":false,"error":"unwritable"} | CLOSESELF`). By the words of G184 it should stay open. Which is wanted is a decision about what the reader sees.
4. **The save does not reach the server.** Expected: the window stays open and the save is sent again. The source keeps it open (run `U`).
5. **An account whose `projects` folder is a link.** `~/.claude-work/projects` is a link to `~/.claude/projects` on this machine. Expected: the lines are added, since case 9 refuses a link to a file, not a linked store. Worth a row, so the two are not confused.
6. **A name under the usage prefix (`oculus-usage-...`).** The brief's premises state it; no case does. Expected: unchanged. A wrong answer would make Oculus take the session for a usage one and leave it out of its lists.
7. **Cases 6 and 7 with `read` given, as every caller gives it,** besides `null`. Expected: the same results. With `null` alone, the read that goes on from an earlier byte is never exercised.

## 7. ADRs

No record: `ls docs/adr` says no such file or directory.

## 8. Dictated text

`grep -n` in `briefs/O239.md`; `LC_ALL=C grep -n '[^ -~]'` prints nothing, so it is ASCII.

- Lines 30 and 40, `{"remoteControlAtStartup":false}`: agrees with `spec.md`. `JSON.stringify` gives exactly this text.
- Line 34, the form `- G183. <behaviour>.`, `  Code: ...`, `  Test: ...`: agrees with the entries of `guarded.md`. The titles of items 2 and 3 can serve as the behaviours; G184's is false on this tree until 4.1 is settled.
- Line 25, Claude's list on the phone, before and after: plain words, agrees with `spec.md`. "Sessions already listed stay until they are archived there" has no command behind it in the brief; mark it not verified or have the look confirm it.
- Line 26, "Nothing in Oculus looks or reads differently": true for the paths the step writes now. The fix of 4.1 would not change what is drawn either.
- Line 91, the prettier sentence, and line 104, "Everything in the brief is done": agree with `spec.md`.
- Line 30, the comment that says why the flag is there: no exact words are dictated. It must carry no date, step id or "no longer" (`tests/checks/source/history.test.ts`).

## Declined to judge

- The Remote Control run (18 seconds, the figures answered, no `bridgeSessionId`): made by the orchestrator, not repeated.
- Whether Claude's apps list a session only when it is linked, and whether already listed sessions stay.
- Whether a layout save is really lost when the app window closes before its answer: read from the code, not run in the app.
- Cases 3 to 10 by run, and any run under vitest: both write files.
- How long the float test takes, and so whether it must be tagged slow.

## Closed

Each finding is closed by a change to the brief (`agents/briefs/O239.md`), which now also holds the remote connection of an account, added by Axel after this check:

- 1: the two lines of `guarded.md` are named in item 10; the new argument of `state-server.ts` is optional and comes after `memory`; the second `closeSelf` is in the premises.
- 2: check 10 shows that no other start gets the setting.
- 3.1, 3.2, 3.3, 3.4: the premises on the mount, `document.fonts`, the version and the full `tests/fixtures`.
- 4.1: item 3 takes the second close out, case 14 checks it; a defect of what 1006 guards, fixed in this step.
- 4.2: case 13 names its two changes and the flush between them.
- 4.3: the paragraph on the first run says which cases have no failing line and names ruling 1006.
- 4.5: case 1 says where the command line stands in the array.
- 5: the paragraph above case 11, the byte comparison above case 3, case 9's file under a given folder, and checks 9 and 10.
- 6: cases 14 to 17, the linked `projects` folder and the usage prefix in case 9, `read` in cases 6 and 7. For 6.3 the window stays open, as the words of the guard ask.
- 8: the unproved sentence on sessions already listed is out of the brief.

Agent usage: a0f6b56ab3b01e626, claude-opus-5-6, 281911 tokens, 53 tool uses, 7 min 40 s.
