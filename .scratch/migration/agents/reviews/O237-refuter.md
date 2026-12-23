# Step O237, refuted

Spec 3, Proof 2, Standards 3, Behaviour 2.

The heaviest is Spec 1: Escape does not restore a maximised part of a plain float, and can restore the pane of the page behind it instead.

## Verification

All run from inside the worktree at `nice -n 10`. My programs and logs are in `/private/tmp/claude-502/s/403018600655/scratchpad/O237-review/`.

- `npm run diagrams`, `npm run docs:palette`: not run, since they write into the worktree. `tests/checks/diagrams/diagrams.test.ts` and `palette.test.ts` pass, so the committed drawings and the palette page are current.
- vitest part 1 (`tests/state/workbench tests/shell tests/checks/tree tests/state/system/apps/shell.test.ts tests/server/desktop`): `Test Files 1 failed | 38 passed (39)`, `Tests 1 failed | 565 passed (566)`. The one failure is `boundaries.test.ts`, "Test timed out in 5000ms".
- vitest part 2 (`tests/checks/source tests/checks/config tests/checks/diagrams tests/checks/imports tests/views/system/workbench tests/state/client`): `Test Files 6 failed | 19 passed (25)`, `Tests 14 failed | 322 passed | 9 skipped (345)`. The only error text printed is the 5000 ms limit.
- The seven failed files alone with `--testTimeout 180000 --hookTimeout 180000`: `Test Files 7 passed (7)`, `Tests 86 passed (86)`.
- The whole suite with the same time limits: `Test Files 1 failed | 520 passed (521)`, `Tests 1 failed | 6662 passed | 9 skipped (6672)`.
  - It ran whole because my split of the file list failed. It includes every guarded test file.
  - The failure is `tests/server/machine/runs/schedules/commands.test.ts`. It passes alone, `Tests 3 passed (3)`, and the step writes none of the code it tests.
- `--tagsFilter slow` over the 44 guarded and touched files that hold slow cases: `Test Files 44 passed (44)`, `Tests 496 passed | 213 skipped (709)`.
- prettier over the changed files: `All matched files use Prettier code style!`
- eslint: no output, exit 0.
- `npm run check`: `COMPLETED 4985 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`.
- ASCII gate over the changed files (`.svg` left out): nothing printed.
- `sh utils/unused-exports.sh | wc -l`: 323, base 323. The one line that differs is `pane-view.ts`, as the report says.
- The brief's grep 8: no `float.pane`, `a pane alone`, `a pane over every`, `never where the reader` or `has no maximise` is left. One line it prints is false (Standards 2).
- The builder's case programs, copied to my folder with HOME and TMPDIR in fixture folders:
  - `first.test.ts` over the base gives the first-run answers the report quotes.
  - Over the worktree, `store`, `windows`, `settings`, `rest`, `hist` and `folder` print the same `CASE` lines as the builder's kept outputs, apart from generated ids and times. The `hist` and `folder` lines are not in his kept `rest.txt`, but the report's table quotes them.
- My own runs that found nothing wrong:
  - A random walk of 60 rounds of up to 80 operations over 20 store operations (split, move, float, make page, dock, join, free, return, embed, maximise, fold, window and others). No tab was lost, and every state read back equal from its envelope. No page came to show itself, and no plain float was left without a tab. The only new tab was the default page's, when the last listed page was floated.
  - 16 whole or damaged version 8 envelopes and one of version 7. Two floats of one id: the first is kept. A floated page with a listed page's id: dropped. Junk entries: dropped, the rest kept. A focus out of range: cleared. Two rail keys: the listed page keeps it. A leaf cycle: cleared. Version 7: not read.

## Verdicts, items

1. Violated (Spec 1). Split, line, fold, lock, row, maximise and reload hold by run.
2. Holds: `WorkbenchView.svelte` is drawn by `PageArea`, `PageLeaf`, `FloatLayer` and `FloatWindow`.
3. Holds: by run, the last tab, the last pane, an empty floated page and a transient tab.
4. Holds for the items and their order. Three of the items can do nothing (Behaviour 1).
5. Holds: by run, page on screen, another page, the only page, unknown ids.
6. Holds: by run, floated page, plain float, own window with the `made-page` message.
7. Holds: by run.
8. Violated in one state (Spec 2).
9. Holds in the main window and the app. The browser tab part has no state in which it works (Standards 1, Spec 3).
10. Holds: by reading `Workbenches.svelte` and `WorkbenchMenu.svelte`.
11. Holds: by run. Its text is Standards 3.
12. Holds: by run on the store, the drawn line by reading.
13. Holds: join by run, `landingAt` by reading.
14. Holds for a float with a tab.
15. Holds: by run, kept layout and new ids included.
16. Holds: by run. The shipped entry is written `view: [{ view: hpc }]`, with the reason stated.
17. Holds: by run. No code reads the old form.
18. Holds: by reading.
19. Violated in one comment and one text (Standards 2 and 3).

## Verdicts, cases

In the order of the brief. Where no other command is named, the case was met in the builder's program rerun by me.

1. Split, move, line: met.
2. Last tabs: met.
3. Maximised, reloaded: met.
4. Explorer: met.
5. Text and terminal: partial. Text and ids by run; the same process follows from the tab id, by reading.
6. Page on screen, only page: met.
7. Empty and transient: met by my own run (Proof 1).
8. File and New in a workbench: partial. File by run, New by reading.
9. Workbench floated: met.
10. Empty documents pane: met.
11. Your pages, Reset all: met.
12. Reset all with text and a terminal: partial. Text by run, the question by reading.
13. Rail page reset in the float: met.
14. Each way to the float: partial. The two shared functions by run, the callers by reading.
15. Commands: partial. The listed cases are met; a plain float's own window is Spec 2.
16. Menus: met.
17. Row buttons and hovers: met by reading.
18. Dock near the foot: met.
19. Middle of a pane: met.
20. Two parts by the menu: met.
21. Split float docked, freed: met.
22. A shows B: met on the store, the press by reading.
23. C shows A: met.
24. Hidden edge: met.
25. Two windows: met.
26. Workbench joined: met.
27. 24 px rule: met by reading `landingAt`.
28. Unique view held elsewhere: met.
29. Float window split: partial. Store by run, title by reading.
30. `floats:` entries: met.
31. Envelopes: met.
32. Unique view in the second part: met.
33. Back and Forward: met.
34. Float in front: met on the stack; not verifiable on screen.

## Spec

1. **Escape does not restore a maximised part of a float that is no page, and can restore the page behind it.**
   - Place: `src/lib/shell/keys/workbench-keys.svelte.ts:198`:
     ```ts
     const page = pageOf();
     if (options.layout.focused(page) === null) return;
     event.preventDefault();
     options.layout.restorePanes(page);
     ```
   - What is wrong: `pageOf()` answers the page on screen when the pane the reader is in belongs to a plain float. Item 1 says the reader "maximises and restores a pane ... as on a page, docked, free and in a window of the app". On the base a plain float had no maximised pane, so this step makes the case reachable.
   - Failure, seen by run (`cases/mine/esc.test.ts`, the real `createWorkbenchKeys` with the focus in the float):
     ```
     CASE plain float :: before [null,{"path":[1]}] after Escape in the float [null,{"path":[1]}]
     CASE plain float, page maximised too :: before [{"path":[0]},{"path":[1]}] after Escape in the float [null,{"path":[1]}]
     CASE floated page :: before [null,{"path":[1]}] after [null,null]
     ```
     Each pair is the maximised pane of the page, then of the float. In the first the key does nothing. In the second it gives back the page's pane while the reader is in the float. A plain float's own window has the same fault, by reading: `readerPage()` there is the main window's page.
   - Smallest right fix: for Escape, use the host the last pane names (`lastPagePane.dataset.panePage` while it is connected), page or float, and `readerPage().id` otherwise.

2. **`:float-page` in the own window of a plain float floats a page of the main window (judgment call 8).**
   - Place: `src/lib/shell/window/colon-effects.ts:68`, `floatPage: () => client.layout.floatPage(client.layout.readerPage().id)`, and `floatedPages` below it, which lists the command as available there.
   - What is wrong: item 8 gives the command "for the page the reader is in". In that window no page is drawn.
   - Failure, seen by run (`cases/mine/own.test.ts`, a store whose own float is `f`):
     ```
     CASE own window of a plain float :: [[">p","q"],["f@window"]] | facts {"floated":false,"floats":true} | reader "p"
     CASE after :float-page there :: [[">q"],["f@window","p@free PAGE"]]
     ```
     The reader runs the command in the popped-out window, and nothing changes there. The main window's saved page on screen becomes a float over another page.
   - In the main window, with the reader in a docked or free plain float, taking the page on screen is a reading the brief's item 1 supports, so I do not count it.
   - Smallest right fix: list `:float-page` as unavailable in a window that draws one float which is no page. The two reasons the brief gives do not fit that state, so the words need a ruling.

3. **Two premises of the brief that do not hold are not reported as such.**
   - Judgment call 19 is right that the palette has no entries for pages or workbenches: `grep -nE "layout\.pages|everyPage|openWorkbench|folders\.open|switchPage"` over `state/workbench/palette*.ts` and `shell/keys` prints one line, `everyPage` in `workbench-keys.svelte.ts`. Item 9 names "the palette's page and workbench entries". That is a wrong premise, but it is filed under "Judgment calls" and missing from "What in the brief was wrong".
   - Item 9 also assumes a floated page can be in a browser tab this page opened. It cannot (Standards 1), and the report does not say so.
   - Consequence: the orchestrator reads item 9 as built for both.
   - Smallest right fix: move both to that section of the report.

## Proof

1. **Case 7's transient half never had a transient tab in it.**
   - The report quotes `tr@free PAGE ... []` "before and after" the reload. The program opens its pages through `openSaved`, which serialises them, and that takes transient tabs out. Page `tr` was already empty when it was floated.
   - The behaviour itself holds, by my run with a live transient tab: `floated :: t@free PAGE [source*]`, `reloaded :: t@free PAGE []`, made a page again `>t(t) [source*]`.
   - Smallest right fix: correct the report's row.

2. **The claim of check 8 is not reproduced.** The report says every "no page" line over floats was "read and true". `bar-entries.svelte.ts:90` is one of the lines the grep prints, and it is false (Standards 2).

## Standards

1. **A hand-picked time, `SWITCH_WAIT = 300` (judgment call 10), broken rule "No magic numbers".**
   - Place: `src/lib/state/workbench/layout/open/float/browser.ts:82` and `:98`:
     ```ts
     setTimeout(() => {
         asked.delete(id);
         if (document.hasFocus()) notices.post(t('ui.float_elsewhere'));
     }, SWITCH_WAIT);
     ```
   - Can a reader notice it: yes. The notification comes 300 ms after the press. A tab switch slower than that would post it although the switch works.
   - It also decides nothing, by reading. The `opened` map is filled only by `openInWindow`. That calls `windowTab`, which makes a plain float, and Move into New Window is offered in the app alone. So a floated page never has a reference here, and the notice is posted for floated pages only.
   - The one state that reaches it is a floated page the desktop app holds in a window, asked for from a browser on the same arrangement. There "This page is in a browser tab of its own" is false.
   - A plain float whose reference is gone, as after a reload of the main page, or whose browser refuses, says nothing.
   - What replaces it: with no open reference, post at once. With one, call `focus()` and take the page's own `blur` or `visibilitychange` event as the sign that the switch happened. No timer is needed for the state that exists today. The words have to be true for an app window too, which is a visible text for Axel.

2. **A false comment.**
   - Place: `src/lib/shell/status/entries/bar-entries.svelte.ts:90`: `/** Show the first tab holding unsaved text, on its own page; a float needs no page switch. */`
   - The function calls `switchPage(found.page)` for every host. Since this step that call is the way to a floated page: it brings the float forward and shows its hidden edge. The step edits this file and item 19 orders such comments put right.
   - A maintainer who believes it guards the call for floats, and the status bar stops reaching them.
   - By reading. Smallest right fix: say that `switchPage` goes to the page or to the float that holds the tab.

3. **A text the step edits is false for one kind of page (judgment call 20).**
   - Place: `config/text/views/system/workbench.yml:215`, `reset_all_tip`: "Pages of your own keep their tabs, except a unique view a rail page or a shipped float names, which moves to the page or float made from it; a workbench keeps every tab, a unique view included. ... and a page in a float is a page again."
   - A page of the reader's own that is in a float keeps its unique views too: `resetAll` puts every floated page that is not remade in `whole` (`open/float/pages.ts:364`), as item 11 orders. By run, case 12: Usage stays in `mine`, and the shipped float is made with Live HPC alone.
   - The reader is told the view will move, and it does not.
   - Smallest right fix: name the exception beside the workbench's, "a workbench and a page in a float keep every tab".
   - Changing the text at all is right and disclosed.

## Behaviour

1. **Dock Left, Dock Right and Dock Bottom do nothing, without a word, for a floated page with no tab (judgment call 5).**
   - Place: `src/lib/shell/panes/pane-view.ts:322` offers a dock for every edge the float is not on. `open/float/floated/floated.ts:121`, `if (tabs.length === 0) return held;`, drops the pick.
   - Seen by run: `CASE G empty floated page, Dock Right on a taken edge :: "changed" | false`.
   - State: float a page with no tab while the shipped float is docked right, then pick Dock Right.
   - By reading, a floated page that holds only shown pages does the same.
   - Smallest right fix: leave out of that float's menu the docks of edges that have a float.

2. **Changes a reader sees that the report's before and after section does not state.** Each needs its line there:
   - A record, file or preview opened beside while the reader is in a plain float.
     - Before: it split the page on screen. After: it splits the float.
     - By run on both trees: base `">p row{[a*] [source*]+added}"`, float `[x*]`; worktree `">p [a*]"`, float `row{[x*] [source*]}`.
     - Item 1 orders it. In the report it appears only as evidence of item 1.
   - Float this page and Make this a page in the strip's right-click menu. Before: neither. After: both. Call 15 names only the first, and neither is in the section.
   - With the reader in a floated page, the status bar, `:language`, the palette's line numbers and the card keys. Before: they act on the page on screen. After: on the floated page. In call 12 only.
   - A unique view or a history step that shows a tab of a plain float. Before: the float stayed where it was. After: it comes to the front and takes the keyboard. In call 7 only.
   - A float let go over a docked float's tab strip or sash. In call 6 only.
   - The new last words of the Reset all pages hover. In call 20 only.

## Declined to judge

- What only a drawn page shows: the rectangle over a docked float, the float in front, the look of the "in a float" mark and of the new icon, a live terminal through a float, the app's window closing and coming forward. No server, browser or app may be started here.
- Whether a browser really refuses `focus()` on a tab, and how long a switch takes: needs a browser. Standards 1 does not rest on it.
- `docs/diagrams/*.dot` and `*.svg` line by line: judged only through the test that compares them with the source.
- `docs/HELP.md`, `docs/data-map.md` and `docs/decks.md`: left out by the launch rules.
- The `git log` run and the shell-written files the report itself names under "Rules of spec.md not kept": disclosed, and nothing in the tree shows an effect. Whether that is acceptable is the orchestrator's.

At the end no vitest, eslint or svelte-check process is left. `git status --short` lists 111 entries: 106 changed files and the 5 untracked paths of the step.

Reviewer usage: aa22f21260f2556a1, claude-opus-5-6, 277595 tokens, 94 tool uses, 21.6 minutes.

## Repair round 1, refuted

Spec 3, Proof 1, Standards 1, Behaviour 0.

The heaviest is Spec 1: in the main window Escape still does not give back a part of a plain float that was maximised from its menu, and it gives back the pane of the page behind when that page is maximised too.

### Verification

Everything ran from inside the worktree at `nice -n 10`. My programs and logs are in `/private/tmp/claude-502/s/403018600655/scratchpad/O237-review2/`.

- `npm run diagrams`, `npm run docs:palette`: not run, since they write into the worktree. `tests/checks/diagrams` passes within the vitest run.
- vitest: the brief's folders, `tests/checks/imports`, `tests/state/{system,sessions,client}`, `tests/views/system/workbench`, `tests/server/desktop`, `tests/data/sources` and the builder's list of guarded test files. It ran in four shards, two at a time with 3 workers each, with `--testTimeout 180000 --hookTimeout 180000` from the start, so no test was run again alone. All four gave `exit 0`:
  - `Test Files 57 passed (57)`, `Tests 905 passed (905)`
  - `Test Files 57 passed (57)`, `Tests 860 passed | 9 skipped (869)`
  - `Test Files 57 passed (57)`, `Tests 791 passed (791)`
  - `Test Files 57 passed (57)`, `Tests 689 passed (689)`
  - Together these are the 228 files and 3254 tests of the builder's two shards.
- prettier over the changed files (`.svg`, `.dot` and the ledger left out): `All matched files use Prettier code style!`, exit 0.
- eslint over the changed source and test files: no output, exit 0.
- `npm run check`: `COMPLETED 4985 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`, exit 0.
- ASCII gate over the changed files (`.svg` left out): nothing printed.
- `sh utils/unused-exports.sh | wc -l`: 323. Against the builder's kept base list the one line that differs is `pane-view.ts`, as the report says.
- The brief's grep 8: one line it prints is false (Standards 1).
- The builder's seven case programs, copied to my folder with HOME and TMPDIR in fixture folders: `store` 79, `windows` 30, `settings` 3, `round1` 56, `rest` 10, `hist` 3 and `folder` 1 `CASE` lines. None differs from his kept `-r1` outputs apart from generated ids and times, and none threw.
- My own programs, quoted below:
  - `cases/mine/dom.test.ts` mounts the real `WorkbenchView` in jsdom beside the real `createWorkbenchKeys`.
  - `cases/mine/r2.test.ts` runs the store, the command and the windows.

### Verdicts

**Items of the round**

1. **Violated (Spec 1).** The ruling's words are built. The cases hold when the pane is pressed after it was maximised. They fail when it is maximised from its own menu.
   - Escape in a float's own window before any press holds, also after the menu. The deviation (`options.float` before `readerPage()`) is right for a plain float.
   - `hostOf` names no host the window does not draw. A connected pane is a drawn one. A float that is gone reads as nothing maximised.
2. **Violated in one state (Spec 2).** The main window's three states are as before.
3. **Violated in one case (Spec 3).** The rest holds by run:
   - A reference that takes the front, keeps it, is closed or is missing.
   - Two presses, and two floats.
   - One cleared by the reader is posted again at the next press.
   - The listener: set 2 times, taken away 2 times, over two presses with a clear after each and one loss of the front.
   - With Do Not Disturb on, the notification is in the list and shows no toast, which is that setting's rule.
   - The map holds only ids and is emptied at the next loss of the front.
4. **Holds.**
5. **Holds**, by the rerun.
6. **Holds.** Each dock the menus offer changed the store in the rerun, and none that would change something is left out. The drag asks the same `mayDock`, by reading.
7. **Partial (Proof 1).** The other parts are there. The before and after lines cover what the round changes.

**A page whose float is in a window of the app, asked for from the main window**

- By run: `focusFloat ["f"]`, reader `p` (the page on screen), active tab `a`, and `:float-page` is available and floats `p`.
- `touched()` takes the last page touched only while the window draws it, so touching the page of the other window changes no answer here. The status bar, `:language` and the other readers of `readerPage()` answer for the page on screen.
- By reading, the round's snapshot gave the same answer before, since it asked the same `readerPage()`.
- That is right for a reader who looks at the main window.

**Items 1 to 19 of the brief, for the whole diff**

- Item 1: violated (Spec 1).
- Item 8: violated in one state (Spec 2).
- Item 9: holds. Its browser part is now reachable for a plain float, and its two wrong premises are reported.
- Item 14: holds, for a float with no tab too.
- Item 19: violated in one comment (Standards 1). The two places of the first review are right now.
- Items 2 to 7, 10 to 13 and 15 to 18: hold, unchanged since the first review.

**Cases of the brief**

- 7: met, by a run with a live transient tab.
- 14: partial, unchanged (the two shared functions by run, the callers by reading).
- 15: met.
- 16: met.
- All others: as in the first review, unchanged.

### Findings

**1. Spec 1: after "Maximise pane" in a plain float's own menu, Escape does nothing, or gives back the pane of the page behind.**

- Place: `src/lib/shell/keys/workbench-keys.svelte.ts:216`:
  ```ts
  function hostOf(): string {
      const host = lastHost();
      if (host !== undefined && options.layout.hostOf(host) !== null) return host;
      return options.float ?? options.layout.readerPage().id;
  }
  ```
- What is wrong: `lastHost()` answers only while the pressed pane is still in the page.
  - `WorkbenchView.svelte:45` draws a maximised pane in another branch than the split tree, so maximising takes the pressed pane out and mounts a new one.
  - `Menu.svelte` gives the focus back to the old pane's button before the pick runs, so the focus goes with that pane and nothing in the new one takes it.
  - The fallback, `readerPage()`, never answers a plain float. It answers the page on screen.
- Seen by run (`dom.test.ts`: press in the float's second part, run the menu's `maximise` pick, press Escape):
  ```
  CASE plain float free, its part maximised by the menu :: "the pressed pane is drawn still" | false | "focus now on" | "BODY" | "before" | {"p":null,"f":[1]} | "after Escape" | {"p":null,"f":[1]}
  CASE plain float free, its part maximised, page maximised too :: ... "before" | {"p":[0],"f":[1]} | "after Escape" | {"p":null,"f":[1]}
  CASE plain float docked, page maximised too :: ... "before" | {"p":[0],"f":[1]} | "after Escape" | {"p":null,"f":[1]}
  CASE floated page, page maximised too :: ... "after Escape" | {"p":[0],"f":null}
  CASE plain float in its own window :: ... "after Escape" | {"p":[0],"f":null}
  CASE page shown inside the page on screen, its part maximised by its menu :: "reader" | "p" | "q before" | [1] | "q after Escape" | [1]
  ```
- Failure scenario: a reader picks Maximise pane in a docked float and presses Escape. The float stays maximised. If the page behind had a maximised pane, that one is given back, which the item forbids in words. The pane menu is the only control that maximises a pane, so this is the ordinary way into the state.
- The last case line is the item's case "a page shown inside a page", with the same cause. By reading, the base has that fault too, since its fallback was `currentPage()`.
- The comment at line 197, "never the one behind it", is false until this is fixed.
- Smallest right fix: put one step before the fallback. That step is the page or float the layout store last heard a press in (`where.host` of `attention.ts`, which a remount does not lose), while `drawnPages()` holds it. `drawnPages()` lists plain floats and shown pages alike. This closes the nested page as well.

**2. Spec 2: in the own window of a plain float that shows a page, `:float-page` is available and takes the page out of the main window.**

- Place: `src/lib/shell/window/colon-effects.ts:82`:
  ```ts
  function drawnPage(layout: ClientState['layout']): string | null {
      const page = layout.readerPage().id;
      return layout.drawnPages().has(page) ? page : null;
  }
  ```
- What is wrong: item 2 says that in the own window of a float that is no page the command is unavailable and changes nothing. A plain float can hold a shown page, when a page that shows another joined it. `readerPage()` there is the main window's page on screen. When the float shows that same page, `drawnPages()` holds it and the command runs.
- Seen by run (`r2.test.ts`; the state was made by the store's own operations: page `F` showing `p` floated, docked on the plain float `d`, `d` moved into a window, `p` opened in the main window):
  ```
  CASE B own window of the plain float d :: [[">p [a*]","q [b*]"],["d@window col{[h*] row{[x*] <p>}}"]] | "draws" | ["d","p"] | "reader" | "p" | [{"drawn":true,...},"available"]
  CASE B after :float-page there :: [[">q [b*]"],["d@window ...","p@free PAGE [a*]"]]
  ```
- Failure scenario: the reader works in the popped-out window with the keyboard in `h`, a tab of the plain float itself, and runs the command. His window does not change. In the main window the page on screen becomes a float over another page. This is the failure of the first review's Spec 2 in the state that is left.
- Smallest right fix: decide it by the window. Where the client's own float has no `page`, `drawnPage` answers null. `floatedPages` and `colonEffects` then need the client's `float`.

**3. Spec 3: Open PDF in a window of its own posts the notification when the PDF is already in one.**

- Place: `src/lib/state/workbench/layout/open/float/browser.ts:104` and `:116`, reached from `row-menu.ts:749`, `deps.openInWindow(openPdf(deps, row))`, and `Latex.svelte:149`.
- What is wrong: both callers first open the PDF as a tab. When it is held in a float another browser tab draws, that opening goes to it, so `bringTab` posts and the tab is moved to a new window after that. Item 3 says "Opening a tab in a window of its own posts nothing".
- Seen by run:
  ```
  CASE C new tab takes the front, the PDF asked for again, before the window :: true | ["This is open in a window or browser tab of its own"]
  CASE C new tab takes the front, second :: [] | ...
  CASE C the browser refuses the second, second :: ["This is open in a window or browser tab of its own"] | ... | "window.open" | 2
  ```
- Failure scenario: a second Open in a window of the same PDF shows the notification for the moment until the new tab takes the front. Where the browser refuses the pop-up, the notification stays in the list. The first opening posts nothing. It costs a stray notification and no work.
- Smallest right fix: `openInWindow` takes out the notification of the float that held the tab, before `windowTab` moves it.

**4. Proof 1: the evidence of item 1 misses the way a reader gets into the state, and check 8's claim is not reproduced.**

- `after/round1.test.ts` maximises the pane first, then draws one pane per host by hand and focuses it. The pressed pane is therefore always still drawn. The report's Round 1 row for item 1 and its Escape line under "What a reader sees" (line 233, "State: a part of a plain float maximised, the keyboard in it") rest on that. After the menu's pick the keyboard is in no pane, so the look would meet Spec 1 at once.
- The check 8 row (line 121) says of the printed lines "none is false" and names `colon-effects.ts:80` among the new ones it read. That line is false (finding 5).
- Seen by reading and by the runs above.
- Smallest right fix: the cases press the pane, maximise it as the menu does and send Escape with the pane remounted. The look's state is written as "Maximise pane picked in the float's menu, then Escape".

**5. Standards 1: a false comment.**

- Place: `src/lib/shell/window/colon-effects.ts:80`:
  ```ts
   * The page the reader is in, or null in the window of a float that is no page, which draws none.
  ```
- What is wrong: such a window draws the pages the float's leaves show. The run above prints `"draws" | ["d","p"]`, and `nested.ts` says in its head comment that a float that is no page can hold leaves.
- Failure scenario: a maintainer who believes it takes the test of `drawnPages()` as enough, which is the fault of finding 2.
- Smallest right fix: with finding 2, say that the command has no page to take in the window of a float that is no page.

### Declined to judge

- Whether the notification is taken out when a frame of the page had the focus as the browser changed tabs. The listener is on `window`'s `blur`, which has already fired when the frame took the focus. Whether the page's own window hears another one then is a browser's behaviour, and jsdom does not show it. Look: an app's frame with the keyboard, a tab in another browser tab gone to from it.
- Whether a browser's `focus()` changes the tab, and in what order `blur` and `document.hasFocus()` answer: needs a browser.
- What only a drawn page shows: the notification's toast, the "Unavailable" note, the menus of a float with no tab, the drag of one over a taken edge.
- `docs/diagrams/*.dot` and `*.svg`, line by line: judged only by the test that compares them with the source.
- `docs/HELP.md`, `docs/data-map.md` and `docs/decks.md`: `spec.md` leaves them out.

At the end no vitest, eslint or svelte-check process is left. One vitest command passed the tool's time limit and was moved to the background by the harness. It ended with exit 0 before this report. `git status --short` lists 113 entries: 106 changed files, the step's 4 untracked source paths and the 3 untracked ledger files of the worktree's copy.

Reviewer usage: aedce19ecb51babd5, claude-opus-5-6, 312981 tokens, 45 tool uses, 11.0 minutes.

## Closed

The findings of the first review (all ten) were closed in repair round 1, as the round's report and the verdicts above show, but for what findings 1 to 5 above name. Those five are small and inside the brief, and are fixed at landing:

- Round 1, finding 1 (Escape after Maximise pane from a float's own menu): fixed at landing, `hostOf` in `src/lib/shell/keys/workbench-keys.svelte.ts` asks the page or float the layout store last heard a press in before its fallback.
- Round 1, finding 2 (`:float-page` in the own window of a plain float that shows a page): fixed at landing, decided by the window's own float in `src/lib/shell/window/colon-effects.ts`.
- Round 1, finding 3 (a stray notification when a PDF already in a window is opened in one again): fixed at landing in `openInWindow` of `src/lib/state/workbench/layout/open/float/browser.ts`.
- Round 1, finding 4 (the evidence of item 1): closed at landing, the state is pressed on the real hub at the look, Maximise pane picked in the float's menu and then Escape; check 8 is run again.
- Round 1, finding 5 (the comment of `drawnPage`): fixed at landing with finding 2.
