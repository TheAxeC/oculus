## Names

Command: `git grep -n -F -- "<name>" -- src tests config docs README.md utils bin`, with hits inside the brief's write list filtered out (the list was taken from the brief's "Paths this step writes"; `tests/` and `config/text/` are in it, so their hits are inside the list). Names with no hits outside the list: gridKeys, GridKeys, GRID_ENV, CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN, terminalTabTitle, clearTerminal, resizeTerminal, resizeArgs, STRIP_OPEN_FILE, BELL_MS, bellMark, terminalOptions, errorLinks, ErrorLinkDeps, linkHandler, gridOptions, sendResize, clearGrid, focus-events, claude_renderer, terminal_bell, data-row-description, data-terminal-description, api/local, local-files, path-links.

1. `hooksSnippet`: `src/lib/state/sessions/hooks.ts:23` and `src/lib/views/system/status/Hooks.svelte:13,28`. `/api/hook`: `src/lib/state/sessions/hooks.ts:24`. The step changes neither the snippet nor the route path, so all of these stay true.
2. `TerminalOptions` names two different types. One is the client type in `appearance.ts`, which is in the list. The other is the server type in `src/lib/server/machine/pty/routes.ts`, used at `latex/latex.ts:66,130,175,...` and `runs/commands/run.ts:41,201,223,244`, all outside the list. If B carries the renderer option through the server's `TerminalOptions`, those callers stay true only if the field is optional. The two types share one name, and the brief does not say which one B means.
3. `openPalette`: `Workbench.svelte:254,261,298,307,347,375,388,393,395,400,401`, `workbench-keys.svelte.ts:57,152,157,278`, `PaneView.svelte:330` and `window/menu-answer.ts:38,74,75,85,87,128,170,185`, all outside the list. They stay true if H leaves `openPalette`'s signature alone. If H changes it (for example a flag for Open File...), they become false.
4. `pathLike` at `src/lib/server/edit/writes/config/config-place.ts:202,216` is a different function with the same name. It is not affected.
5. The hook model sits outside the list: `HookEvent` (`src/lib/data/model/model-sessions.ts:110,179`), `HookStore` and `patchPayload` (`src/lib/server/sessions/stores/hooks.ts:34-97`, `server/root/context.ts:92,255`, `server/root/watch/sessions.ts:56,178`, `server/sessions/index.ts:8,63`). Decision 6 has the server attach "a terminal id the server resolves" to the hook events in the sessions payload. That changes `HookEvent` or the payload shape, in files the list does not hold.
6. `waitsOnReader` and `waitOf` in `src/lib/state/workbench/navigation/notice-sources.ts:74,86`, and the waiting count at `src/lib/state/client/selectors.svelte.ts:625`, are outside the list. The page already reads `permission_prompt` and `idle_prompt` hooks into in-page notices and into the window title's count. The step line says `/api/hook` "today only updates the session's chip in the Sessions view", and that is false. Brief line 20 says the endpoint "shows no notification (its head comment)", which is literally true of the server but leaves out the page's notices. G's new classification and notification would sit beside this existing one.
7. `kind_claude` and `kind_codex` are used outside the list (`data/model/machine/terminal-kinds.ts:23-24`, `session-list/*`, `TerminalStart.svelte`, `Repositories.svelte`, `Worktrees.svelte`). I moves the kind word into the tooltip on the Terminal tab's rows only, so these stay true.
8. `terminalLabel` is used outside the list at `state/client/context.ts:422` and `views/sessions/session-list/TerminalRows.svelte:65` (the Sessions view's rows and the Processes view). I does not change it, so they stay true. Inside the list, the comment at `terminal-lists.ts:11-12` ("`terminalTabTitle`, which only the tab uses") is already false: `folds.ts:21,311` imports it.
9. The term "mark" is already taken in two senses. `src/lib/state/sessions/terminal/terminal-marks.ts` (outside the list) is "How a terminal is marked: the icon and the colour". Its `tabMarkOf` and `markOf` draw the mark on the row, the bar title and the tab strip's tab, and its head comment says all three "draw the mark from these rules". `bellMark` is the second sense. G adds a third "mark", drawn in those same three places. If it goes through `tabMarkOf`, `terminal-marks.ts` is changed outside the list and its head comment becomes incomplete.
10. `docs/diagrams/channels.dot` and `.svg` name one of the changed files (`git grep -l 'grid-links\|grid-keys\|terminal-lists\|root/hooks\|palette-modes' -- docs`). They are covered by "the diagram files `npm run diagrams` rewrites".
11. `docs/views.md`, named in the write list and in "Files", does not exist (`ls docs/views.md` prints "No such file or directory"; `git ls-files | grep -i views.md` prints nothing).

## The step line

The O203 line is at `plan.md:1815`. Each part maps onto "What to build" as follows:

1. (A) Shift+Enter sends ESC CR in every grid, through `grid-keys.ts`: part A.
2. (B) The option, its default, the Settings entry, the vocabulary, the strings, the `docs/HELP.md` line and `GRID_ENV`: part B. The "vocabulary" is met only as "values `classic` and `fullscreen`". No requirement names the `options:` list of `config/options/appearance.yml` or a catalogue key for the values.
3. (C) Path links (absolute, `~`, relative to the pane's folder, `:line[:col]`), Cmd/Ctrl+click, every terminal: part C.
4. (D) "through a new route for an absolute path behind the same origin guard and write token": part D, and decision 4. Decision 4 also lets the builder choose "a new kind of root on the existing file routes", which departs from the step line's "new route".
5. (E) `focus-events` on, focus reports reach the pane, no warning: part E.
6. (F) OSC 8 `linkHandler`, `file://` opened as C, `http(s)` in a new tab: part F.
7. (G) Hook to terminal match, the mark on the tab heading and the list row until he looks, the Notification API "in the app window and in a browser tab", a click shows the terminal, the bell's lasting mark, the settings file unchanged: part G. Requirements exist for "in the app window", but the desktop host denies the permission (Implied inputs 1).
8. (H) Open File... path row, outside files through D, a missing-file row: part H.
9. (I) One name per row and bar title, the kind word only in the tooltip: part I.
10. (J) Clear before a width change of classic Claude, repaint, no restart, modes kept: part J.
11. Check, "Cmd+click on a relative, an absolute in-workspace, an absolute outside-workspace and a `~` path": no case covers an absolute in-workspace path. Case 77 is relative, 78 absolute outside, 79 `~`.
12. Check, "a hook from a test Claude marks the row": case 90 uses a POST made by hand, not a hook fired by a test Claude. No requirement says how a real hook reaches a scratch server, since the installed hooks post to 8790 only (`python3 ... ['hooks']` prints `curl -s -m 1 -X POST http://127.0.0.1:8790/api/hook ...`).
13. Check, "each part shown working in a real grid on a scratch server": verify item 12 gives this to the builder, and spec.md:65 forbids it (Cases and checks 1).

Every other part of the line has a requirement.

## Premises

Rerun on main at 9b4cce477 (`git log --oneline -1`):

1. Line 11 holds. `wc -l grid-keys.ts` prints 37, and the file takes the palette, debug and find keys and lets every other key through. `attachCustomKeyEventHandler` is at `TerminalGrid.svelte:313`.
2. Line 12 holds, with the quoted output shortened. The grep prints `case 13:r.key=s.altKey?b.ESC+b.CR:b.CR,r.cancel=!0`; the brief's quote leaves out `,r.cancel=!0`. The version command prints `6.0.0`.
3. Line 13: the Claude and Codex runs were not rerun. Starting Claude or Codex would write their state files, and an idle Claude fires the installed Notification hook at 8790. The shell half was rerun on a private socket (`tmux -S <scratchpad>/o203.sock`, `send-keys -l 'echo one'`, `send-keys -H 1b 0d`, `send-keys -l 'echo two'`, `Enter`). zsh with Axel's config printed `16:05:30 > echo one` / `echo two` / `one` / `two`. `bash --norc` printed `bash-5.3$ echo oneecho two` / `oneecho two`. Both match the brief.
4. Line 14 holds in part. `grep -n 'GRID_ENV\|fixedEnv' sessions.ts` gives 229 for `const GRID_ENV` and 680-681 for `fixedEnv: [` / `GRID_ENV,`. The `alternate_on` and mouse flags were not rerun (they need Claude).
5. Line 15 holds in part. `grep -rln mac_option_is_meta config src` lists `config/options/appearance.yml`, `config/defaults/appearance.yml` and `src/lib/state/shared/words/appearance.ts`. Lines 86 and 91 are the two keys, with heading `terminal` and section `Display and keys`. `terminalOptions` is at 650-653. The range 102-115 is off: `TerminalOptions` is 98-112 (doc comment at 98, type at 103), and 115 is `TabBar`.
6. Line 16 holds. `errorLinks` returns `undefined` when `errorMatch` finds nothing or `!deps.isTask()`. `errorMatch` is at `matchers.ts:48`, `WebLinksAddon(linkHandler(mac, opened))` at `grid-look.ts:122`, and `linkHandler` at `terminal-list.ts:749`.
7. Line 17 holds. `gridOptions` is 82-98 with no `linkHandler`, and `xterm.d.ts:163` has `linkHandler?: ILinkHandler | null;`.
8. Line 18 holds. The `file/[root]` route passes `locals.server.workspace.open().roots`, and so do `open`, `ops`, `search` and `source` (`grep -rn roots` in each). `inside` is at `paths.ts:20` and `permitted` at `:27`.
9. Line 19 was not rerun (it reads Axel's default tmux server). A fresh private tmux 3.7c server also prints `focus-events off` (`tmux -S ... show -g focus-events`).
10. Line 20 holds. The settings hold `Notification` and `Stop`, each `curl -s -m 1 -X POST http://127.0.0.1:8790/api/hook`. The route file exists, and the `root/hooks.ts` head comment says "the server shows no notification of its own". Incomplete: the page posts notices from these hooks (Names 6).
11. Line 21 holds. `BELL_MS = 1000` is at `terminal-list.ts:102`, `bellMark` at 108-127, and `term.onBell` at `TerminalGrid.svelte:331`. `grep -rln "new Notification\|showNotification" src` prints nothing (rc=1).
12. Line 22 holds. `STRIP_OPEN_FILE` is defined at `pane-view.ts:229`, its menu item is at 439 and `deps.openPalette('')` at 547. `openPalette(prefill, files = false, line = false)` is at `Workbench.svelte:298` and `showPalette` at 306-307. `pathLike` is at `palette-modes.ts:335`.
13. Line 23 holds. `terminalTabTitle` is 76-87, the description is at `folds.ts:311-322`, `RowFace.svelte:41-42` draws title then description, and `TerminalTitle.svelte:61-63` does the same.
14. Line 24 was not rerun (it needs Claude).
15. Line 25 holds. `clearTerminal` is `edit.ts:111-122` (export at 111): `send-keys -R` unless `alternate_on` is 1, then `clear-history`. `clearGrid` is at `grid-actions.ts:22`.
16. Line 26 holds. `TerminalGrid.svelte:211`, `pty-wire.ts:85` (an inner `function sendResize`), `routes.ts:533`, `channel.ts:126` and `sessions.ts:729-744` all match. Not stated: the socket path ends in `channel.ts:723-736` (`#resize`). It runs `resizeArgs` straight through the driver, or `this.#streams.size(...)` for a stream terminal, and never goes through `resizeTerminal`.
17. Line 27 holds for oculus's terminals but is false as written. `git grep -n kill-session -- src` also finds `runs/recover/cluster.ts:507` (on `-L SOCKET`) and `usage/refresh.ts:198`, both for other tmux sessions. `src/desktop/app.ts:9-10` reads "leaves the tmux sessions running".
18. Line 28 was not compared line by line. `orchestrator-state.md:6` holds `verify:`.
19. Line 29 holds. `orchestrator-state.md:11` is `standards: [.scratch/migration/agents/spec.md]`, and `find . -name 'glossary*'` outside `node_modules` finds nothing.
20. The facts below are not in "What is on the tree", and the step depends on them:
   - The four new files each land in a folder that already holds ten tracked items. The per-folder count, `git ls-files -co --exclude-standard -- <dir>` grouped by its next path segment, prints 10 for each of `src/lib/views/sessions/terminal/grid`, `src/lib/state/sessions/terminal`, `src/lib/server/files` and `src/routes/api/(files)`.
   - Some files are at or near their size limit (`wc -l`): `TerminalGrid.svelte` 517 of 520, `Palette.svelte` 520 of 520, `commands.svelte.ts` 876 of 880, `terminals.svelte.ts` 850, `sessions.ts` 844, `TerminalList.svelte` 500, `channel.ts` 754, `terminal-list.ts` 763.
   - The brief does not name the worktree or the base copy folder. O202's brief did, at its line 24; spec.md:32-33 asks for both. Verify item 8 names `.agents/worktrees/migration-O203-base/unused-exports.txt`, which does not exist yet (`ls -d .agents/worktrees/*O203*` matches nothing).

## Cases and checks

1. Verify item 12 conflicts with spec.md:65, "A builder runs no page: it starts no scratch oculus for a browser". Item 12 asks for every case to be run again "on a scratch server started from the worktree ... what the page showed quoted". The cases only a page shows are 69-73 (a key in a grid), 76 (the Settings view), 77-85 (a click), 90, 92 and 94 (the mark and the notification), 95-98 (the palette), 99-103 (row text and tooltip), and the grid halves of 104-105. Per spec.md:65 these are checked by reading and by unit runs, with the look on landing as their proof. The brief also says "The builder's first task ... is the first run of every case".
2. The write-list line "`tests/` (a test file beside each changed module's existing tests, and one for each new module)" conflicts with spec.md:60. A test exists only as the test of an entry in `agents/guarded.md`, and a step that needs a new entry stops and asks Axel. Brief lines 113-114 restate spec.md correctly, so the brief contradicts itself.
3. Part D conflicts with guarded entry G2 ("A path outside the folders of the workspace is refused", `.scratch/migration/agents/guarded.md:10`). G2's Code line includes `open-files.ts` ("a `source:` channel, which is never polled for a path outside the roots") and "the Save of a source tab whose root is not served: `saveSourceDraft`". Ruling 808 D (a) asks for exactly what G2 forbids. The brief names neither G2 nor G1 (a token-carrying route, whose Code line lists routes by name). spec.md:60 and the hub rule on clashes call for this to be settled before dispatch.
4. Brief line 170, "No script is written for this step ... other than a script the step builds", conflicts with spec.md:66, which allows a case-run program whose source and output are quoted. The brief does not say whether the tmux command lines the cases need count as a script.
5. Cases 78 and 95 put a file at `/private/tmp/<scratch>/notes.md` and save edits there. spec.md:34 says the builder writes nothing outside its worktree, "not the session scratchpad", and temporary folders go in `.agents/scratch/` inside the worktree. That folder is already outside the scratch server's workspace if the workspace does not name the worktree.
6. Part B's "`docs/HELP.md` and every page that lists the terminal options name it", and "Files": "`docs/HELP.md` and `docs/views.md` where they describe the terminal". spec.md:72 lets a step write `docs/HELP.md` only for "a line Axel ruled into a step's brief". Ruling 808 (`plan.md:3858`) rules B as "the option `claude_renderer: classic | fullscreen`, classic the default" and names no HELP.md line; the `docs/HELP.md line` comes from the step line, which the orchestrator wrote. "Where they describe the terminal" also reaches beyond one line. No page lists the terminal options today (`git grep -rln 'mac_option_is_meta\|copy_on_selection\|cursor_blinking' docs README.md` prints nothing), so "every page that lists" has no target.
7. Case 109 needs "a session as long as Axel's largest". The brief gives no size, and line 211 forbids the builder Axel's tmux server, so the builder cannot find the size.
8. Cases that ask the builder to check a place the step does not change:
   - Case 88: search and the Files view (the `search` route and the Files view are not in the list).
   - Case 91: the Sessions view's chip (its view and `server/sessions/stores/hooks.ts` are not in the list).
   - Case 86: "as the other file routes refuse it".
   - Case 72: Cmd+Enter, "the workbench's key". The workbench key handler is not in the list, and that expected result was not verified on the tree. `gridKeys` passes Cmd+Enter on to xterm, whose `case 13` ignores `metaKey`.

## The question

Goal: the parts of "the terminal grid works as a Claude session in VS Code's terminal does" named A to J.

Cases:

1. 69 and 70: yes. Run on a private tmux by `send-keys -H 1b 0d`, as premise 13 was, they pass with no grid change. Nothing makes the bytes go through `gridKeys`.
2. 71: same as 69. zsh already takes ESC CR (rerun above).
3. 72: yes. It passes on the unchanged tree; it is a no-regression case.
4. 73: yes, if Shift+Enter is never sent at all. It is meaningful only beside 69.
5. 74: yes. It passes on the unchanged tree; with absent, the default holds.
6. 75: no. The `alternate_on=1` half fails if the variable still reaches Claude, for example from tmux's global environment, which `show-environment -t` alone would miss.
7. 76: no for the Settings half. The `classic` half passes on the unchanged tree.
8. 77, 78 and 79: no, if they are checked by a real click. Checked at unit level on the resolver alone, they could pass with no provider registered in the grid.
9. 80 and 83: yes. With no links at all, they pass on the unchanged tree.
10. 81: yes. "or no link" accepts no support for wrapped paths, and long paths in Claude output wrap often.
11. 82: no.
12. 84: yes. It passes if `grid-links.ts` is untouched; it is a regression case.
13. 85: no for `file://` and `https`. The `javascript:` half fails on the unchanged tree only if xterm's default handler opens the link after its own `confirm`, so it is not a clean discriminator.
14. 86: yes. The origin guard refuses another origin for any path, and a route that does not exist answers a write without the token with 404 or 405. It passes without D.
15. 87: no. It needs the route.
16. 88: yes, unless run after case 78 succeeded.
17. 89: no for the tmux option. It says nothing about focus reports (E's second half).
18. 90: yes in the app window. It can pass in a browser tab while the desktop host denies `notifications` (Implied inputs 1), and it is a hand-made POST, not a hook from Claude.
19. 91, 92 and 94: yes. Each passes on the unchanged tree. Case 94 would also pass in the app, where the permission is always denied.
20. 93: no.
21. 95, 96 and 97: no.
22. 98: yes. It passes on the unchanged tree.
23. 99 and 101: no.
24. 100: yes. The renamed title already wins (`terminalTabTitle` returns `held.title` first).
25. 102: yes. It passes on the unchanged tree.
26. 103: yes. The row already falls back to the id or the name (`folds.ts:322`).
27. 104: yes, if run as the private-socket simulation that line 122 allows. That exercises only the server's clear, not `clearGrid` and the grid's buffer.
28. 105: no, on a page. It cannot be shown without one.
29. 106 and 107: yes. Each passes on the unchanged tree.
30. 108: yes, as the private simulation. The real terminals are left to the look.
31. 109: yes. No bound is set, so any measured time passes.

The step line's check:

32. Yes, for "raises a notification": a browser tab passes while the app window cannot.
33. Yes, for "the time of the repaint ... measured": no bound.
34. Yes, for "a hook from a test Claude": case 90 replaces it with a POST.
35. Otherwise no, if the orchestrator takes it as a look.

What to build, item by item:

36. A: yes, through cases 69-71 as noted. Nothing requires a keydown-only send (the handler is called for keydown, keypress and keyup) or a skip during IME composition.
37. B: no for the environment. Settings and "the server's option read" have no named file.
38. C: yes for "asked once per hover and line, not once per frame". No case counts the requests.
39. D: yes for "its tab title is its name with its folder as the description", the socket refusal and the private folders' rule. None has a case.
40. E: yes for "switching to another tab and back is reported to the pane". No case.
41. F: no.
42. G: yes for:
   - "every tab that owns the terminal" (no case with two tabs);
   - "asked on a press ... never at page load" (no case);
   - "in the desktop app" (denied there);
   - notifications sent once per page (no case with two pages or windows open).
43. H: yes for the files mode of Cmd+P. Only Open File... has cases.
44. I: yes for "Rename's field starts from the name shown", "the list's narrow form" and "the find of a row by name". No cases.
45. J: yes for "focus reports (part E) still arrive" after the repaint. No case.

## Implied inputs

1. The desktop app denies the Notification permission. `src/desktop/decide/permissions.ts` grants only `['clipboard-read', 'clipboard-sanitized-write', 'fullscreen']` (`cat` of the file), and `app.ts:172-182` applies that list to every request and check. Expected: G's "in the app window" needs `notifications` granted to the server's origin, under G47 (`src/desktop/`) and `tests/server/desktop/window-guard.test.ts`. Both are outside the list. Missing from Cases.
2. D against the guarded entries and the code paths they hold. G2 is the entry (Cases and checks 3). The code paths are the client's `unserved` and `saveSourceDraft` (`src/lib/state/sessions/source/source.svelte.ts:229-235,675`), the `source:` channel's poll (`src/lib/server/files/fs/open-files.ts`), the save route `src/lib/server/files/source/source.ts`, and the root key and address rules (`src/lib/data/helpers/files/address.ts`). A precedent exists: a special root key, `OCULUS_CONFIG_ROOT = ':oculus'`, read-only, at `address.ts:14`, used in eight files (`git grep -l OCULUS_CONFIG_ROOT -- src`). Expected: these paths are named in the list, the G2 and G1 change is ruled before dispatch, and the tab saves and is told of changes on disk. Missing from Cases: a save through the editor followed by a change made by another program.
3. D's reach over private files. An outside path into `~/.oculus` (sign-in tokens, G135), a hub's `secrets` folder (G3, G76) or `~/.ssh` would open read and write. Expected: refused with the catalogue's sentence, or a rule the brief states. "The folders `under` treats as private keep their rule" does not say which outcome holds. Missing from Cases.
4. The folder limit. All four new files go into folders at ten items (Premises 20). Expected: the folder splits are named, and the list is widened to the files they move. Missing.
5. The size limit. `Palette.svelte` is at 520 of 520 and `TerminalGrid.svelte` at 517 of 520; `commands.svelte.ts` is at 876 of 880 and gets no named change. Any line added to the first two forces a split into a folder that is itself full. Expected: the splits are named. Missing.
6. The notices that already exist (Names 6). Expected: one classification of a waiting hook, with `waitsOnReader` and `waitOf` reused. The brief should also say whether the system notification replaces or joins the in-page notice for `permission_prompt` and `idle_prompt`. A `Stop` followed by Claude's `idle_prompt` about 60 s later would otherwise give two notifications for one turn. Missing from Cases.
7. E sets `focus-events on` for the whole tmux server oculus uses, which is Axel's default server (premise 19). That also changes his own tmux clients outside oculus. Expected: named as a host-visible change in the report. Missing from Cases.
8. J's `clear-history` drops the pane's whole history, including the shell output from before `claude` was typed, at every width change of a classic Claude terminal. Expected: named. Missing from Cases.
9. Shift+Enter in a bash grid. It used to submit; afterwards it does nothing (rerun above: `echo oneecho two`). Expected: listed as a visible change. Missing from Cases.
10. By-hand panes (`byHand`). The model says oculus "writes nothing to it beyond the keys of the box and grid" (`src/lib/data/model/machine/model-machine.ts:483-486`). J's clear and E's focus reports are writes beyond keys. Expected: the brief says whether J applies to them. Missing.
11. The size of Axel's largest session, for case 109. Expected: a line count stated in the brief. Missing.
12. The look of the needs-you mark (glyph, colour, accessible name) and how it differs from the bell and from `terminal-marks.ts`'s icon and colour. It is a visible shape spec.md:18 asks to be named. Missing.
13. Whether the mark survives a page reload, and whether two pages or windows each raise a notification. Expected: stated, and one notification. Missing.
14. The tab heading's label. `Terminal.svelte:257` sets the tab label from `terminalTabTitle`. If I changes that function, the heading changes; if not, the heading and the row disagree. Expected: stated. Missing from Cases.
15. The server's read of `terminal.claude_renderer`. No server reader of a `terminal.*` option exists (`git grep -n default_agent -- src` finds only client files), and `src/lib/data/sources/config/settings/` holds ten items. Expected: the file named. Missing.
16. An absolute in-workspace path for Cmd+click, named in the step line's check. Missing from Cases.
17. Focus reports reaching the pane on a tab switch (E). Missing from Cases.
18. An OSC 8 `file://` URI with a host other than empty or `localhost`. Expected: not opened, or opened as a local path; the brief does not say which. Missing.

## ADRs

1. `ls docs/adr` prints "ls: docs/adr: No such file or directory". This matches brief line 5.

## Dictated text

1. The first row's label, "Open <path>" (`grep -n 'Open <path>' .scratch/migration/agents/briefs/O203.md`, which prints line 49; case 95 repeats it at line 95 as "Open /private/tmp/<scratch>/notes.md"). Holds: plain ASCII, no dash, no quip, and the brief puts it in the catalogue.
2. The brief dictates no other text for a file. B's help sentence (line 37) and the not-there row (line 49) are described, not quoted, so the builder writes the words.

## Declined to judge

1. Whether xterm's default OSC 8 handler opens a `javascript:` link once its `confirm` is accepted on the unchanged tree. Not read in xterm's source.
2. Whether `send-keys -R` keeps the pane's bracketed-paste and focus modes. The brief leaves this to the builder (decision 8), and it needs a classic Claude to observe.
3. Whether macOS shows Electron's renderer notifications for the unsigned development app once the permission is granted. Not run.

Usage: a6b96275fa2a9ba85, claude-opus-5-5, 209970 tokens, 60 tool uses, 8m 31s.

## Closed

Each finding is closed by a change to the brief (`agents/briefs/O203.md`), or by an automode choice booked in `choices.md` and `plan.md`'s Rulings, as named.

- Names 1, 3, 4, 7, 8, 10: no change makes them false; the brief now says H leaves `openPalette`'s signature as it is, and the stale comment `terminal-lists.ts:11-12` is to be rewritten by the step.
- Names 2: the brief names the server's `TerminalOptions` of `pty/routes.ts` as the one B must not change, and B's option reaches `startTerminal` as an optional field of the start's own options.
- Names 5: `src/lib/data/model/model-sessions.ts`, `src/lib/server/sessions/stores/hooks.ts`, `src/lib/server/root/context.ts`, `src/lib/server/root/watch/sessions.ts` and `src/lib/server/sessions/index.ts` join the paths; G carries the terminal match where the hook state is kept.
- Names 6: premise corrected in `plan.md`'s O203 line and the brief: the page already turns `permission_prompt` and `idle_prompt` into in-page notices and the window title's count (`notice-sources.ts:74,86`, `selectors.svelte.ts:625`); G reuses that classification (`waitsOnReader`, `waitOf`), and those two files join the paths. Automode choice (choices.md, O203 brief check, notifications): a system notification for `permission_prompt` and for `Stop`, the mark only for `idle_prompt`, so one turn gives one notification.
- Names 9: the needs-you mark is drawn through `terminal-marks.ts`, which joins the paths, and its head comment is rewritten to name the mark beside the icon and colour. Automode choice (choices.md, O203 brief check, the mark): a filled dot in the theme's accent colour after the name, accessible name and tooltip from the catalogue; the bell keeps its glyph and now lasts until the terminal is shown.
- Names 11: `docs/views.md` removed from the brief.
- The step line 4 and Implied inputs 2: automode choice (choices.md, O203 brief check, the outside root): D is a read-and-write root key `:local` beside the existing read-only `:oculus` (`address.ts:14`), on the existing file, source and save routes, never in the roots search, the Files view or any listing walks; the `source:` channel watches such a file for changes on disk. The O203 line's "a new route" is corrected to this; the paths of `address.ts`, `source.svelte.ts`, `open-files.ts` and `source/source.ts` join the brief.
- Cases and checks 3: automode choice (choices.md, O203 brief check, G2): guarded entry G2 gains the exception "a file a terminal link or a path typed in Open File... names, through the `:local` root, read and written by the page, never listed, searched or walked, a path under the private folders refused"; the entry's test gains the rows for it. Booked in `agents/guarded.md` G2 and `plan.md`'s Rulings.
- Implied inputs 3: the `:local` root refuses every path `under` the private folders (`private-folders.ts`: a hub's `secrets` folder, `~/.oculus`), as G3 holds; other files under the home folder open as VS Code opens them. A case for each is added.
- Implied inputs 1: `src/desktop/decide/permissions.ts` grants `notifications` to the server's own origin, and its test joins the paths; automode choice (choices.md, O203 brief check, the desktop permission).
- Cases and checks 1: verify item 12 is rewritten: cases a private tmux and a unit run reach are run by a case-run program as spec.md allows; a case only a page shows names the look on landing as its proof, with the view, the state and what should be seen.
- Cases and checks 2: the `tests/` line is replaced by spec.md's rule: tests only as the tests of G1 and G2 (the new root's token refusal and outside-path rows) and of any other entry whose Code line the change touches; no new entry; any other case is a quoted run.
- Cases and checks 4: the brief now says a case-run program is allowed as spec.md:66 says.
- Cases and checks 5: scratch files live in `.agents/scratch/` inside the worktree.
- Cases and checks 6: `docs/HELP.md` removed; B's words are the option's help in `config/options/appearance.yml`, which Settings shows. A HELP.md sentence the change makes false is named in the report.
- Cases and checks 7 and Implied inputs 11: the repaint time of a long real session is measured by the orchestrator at the look; the builder reports the time on the longest conversation its case run makes.
- Cases and checks 8: case 88 kept as a check of the outside root's rule (a listing never names it), cases 91 and 86 kept as the hook and guard behaviours the step's code meets; case 72's Cmd+Enter half removed.
- The question 1, 2, 27: Shift+Enter cases are checked through `gridKeys` by a unit run of the handler with the send recorded, and at the look; the private tmux runs only show the programs' side.
- The question 6: case 75 also checks `tmux show-environment -g`.
- The question 9, 12, 22, 25, 26, 29: kept as no-regression cases, named so.
- The question 10: a wrapped path is a link over both rows (xterm's wrapped-line join); "no link" removed.
- The question 13: the `javascript:` half is checked by reading the handler.
- The question 14: case 86 is run against the new root, which exists after the change.
- The question 18, 19, 32, 34: G's notification is checked at the look in the app window and in a browser tab; a real hook from a test Claude cannot reach a scratch server (the installed hooks post to 8790), so the builder posts the hook body Claude sends, and the orchestrator sees a real one at the look on 8790 after the install.
- The question 31, 33: the repaint time gets a bound: the repaint of a 2000-line conversation ends within 1 s of the settle.
- The question 36: A sends on keydown only, and not while composing (`isComposing`).
- The question 37: B's Settings entry is the option row, `config/options/appearance.yml`; the server's read is named as a judgment call in the report.
- The question 38, 39, 40, 42, 43, 44, 45, and the step line 11: cases added for an absolute in-workspace path, one request per hover, the outside tab's title, focus on a tab switch, two tabs owning a terminal, the permission asked on a press, two windows giving one notification (the notification's `tag` is the event), Cmd+P's files mode, Rename's starting text, the narrow list, and focus after a repaint (the last three at the look).
- Premises 2, 5, 16, 17: the brief's quotes and ranges corrected (`,r.cancel=!0`; `TerminalOptions` at 98-112; the socket resize at `channel.ts:723-736`; the `kill-session` sentence names the two other sessions).
- Premises 20 and Implied inputs 4, 5: the four full folders and the files at their size limit are named; the builder splits them into subfolders it names, and the moved files join the paths (an internal widening, booked in choices.md).
- Implied inputs 7, 8, 9: named in the brief as visible changes the report states (E's server option reaches Axel's own tmux clients; J's clear drops a classic Claude pane's earlier shell output; Shift+Enter in bash does nothing).
- Implied inputs 10: J and E do not apply to by-hand panes, which the model keeps to typed keys; Axel's terminals are oculus's own (`oculus-*-shell`).
- Implied inputs 13: the mark of a session still waiting in the sessions payload is shown again after a reload until the terminal is shown; two pages give one system notification through its `tag`.
- Implied inputs 14: the tab heading's label follows I (`Terminal.svelte:257` reads the same name).
- Implied inputs 15: the server's read of the option is the builder's to place, named in the report.
- Implied inputs 18: an OSC 8 `file://` link with a host other than empty or `localhost` is not opened.
- Dictated text 1: holds.

## Superseded

Axel ruled after this check (plan.md Rulings, "O203, G is the browser tab's heading"): no system notification, no desktop permission, no marks on the terminal list or oculus's own tabs, and no refusal of the private folders in part D. Where a Closed line above says otherwise, the brief holds.
