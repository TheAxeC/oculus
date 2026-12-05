# Step O203 refuter report (on ~/workspace/oculus/.agents/worktrees/migration-O203, base 32350e8c9)

A page this report cites (the rules file, a standard, a skill's text) is named with its section, never with a line number, since a page's lines move and a section's name does not. A finding in code keeps its `file:line`.

The report is written in the rules file's character set. A character outside it in a quoted line is written by its name in angle brackets, such as `<tab>` or `<em dash>`.

## Verification (rerun by the reviewer)

```
$ grep -v '^docs/diagrams' <changed files> | xargs -0 npx prettier --check     (85 files)
Checking formatting...
All matched files use Prettier code style!

$ npx eslint <71 changed .ts and .svelte files>
eslint exit 0     (no output)

$ LC_ALL=C perl -ne '...ASCII gate of spec.md...' <86 changed files>
ascii exit 0      (no output)

$ npm run check
1796492968402 COMPLETED 4707 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS

$ npm run diagrams
not run: it rewrites files, and the reviewer changes nothing (Declined to judge); tests/checks/diagrams below checks the committed diagrams against the source

$ npx vitest run --maxWorkers 4 --reporter dot tests/checks/tree tests/checks/source tests/checks/diagrams tests/checks/imports
 Test Files  4 failed | 10 passed (14)
      Tests  5 failed | 151 passed (156)
 (each failure is "Error: Test timed out in 5000ms.", among them tests/checks/source/history.test.ts:159)

$ the same with --testTimeout 0 --hookTimeout 0 (package.json test:checks)
 Test Files  14 passed (14)
      Tests  156 passed (156)

$ npx vitest run --maxWorkers 4 --reporter dot <55 test files: every changed test file and every test file that imports a changed module>
 Test Files  44 passed (44)
      Tests  538 passed (538)
$ npx vitest run <the slow-tagged ones among them: routes/files/source, routes/docs/deck, routes/sessions/terminal-actions, terminals-tmux, root/served-roots, routes/sessions/website, routes/sessions/terminal-chat>
 Test Files  7 passed (7)
      Tests  99 passed (99)

$ sh utils/unused-exports.sh ; diff <(sort ../migration-O203-base/unused-exports.txt) <(sort now)
diff exit 0     (no line added)

$ wc -l (largest changed files)
 880 src/lib/server/root/context.ts | 876 model-sessions.ts | 869 terminals.svelte.ts | 869 source.svelte.ts | 868 palette.ts | 861 pty/sessions.ts
 520 src/lib/shell/keys/Palette.svelte | 519 TerminalGrid.svelte (from the builder's table; Palette and TerminalGrid read whole)
$ ls <dir> | wc -l
 10 grid | 10 shell/window | 10 shell/keys | 10 state/sessions/source | 9 routes/api/(files) | every other folder given a file under 10

$ history-word grep over the added comment lines of the diff
 every hit a runtime order except src/lib/state/sessions/terminal/session/heading.svelte.ts:10-11 "counts as the page has always counted one" (Standards 4)

Commands the builder's report quotes, rerun from its quoted sources (case.config.ts, after.case.ts, rerun.case.ts, closed.case.ts, title.case.ts, wide.case.ts, pathrow.case.svelte.ts, extracted from the report into .agents/scratch and removed after):
 Test Files  6 passed (6)
 gridKeys Shift+Enter keydown: answers false, sent ["\u001b\r"] / keypress and keyup: answers false, sent [] / composing: answers true, sent [] / Enter and Alt+Enter: answers true, sent []
 renderer undefined|classic|wide: env ["CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN=1"], command ["claude"]; fullscreen: env [], command ["env","-u","CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN","claude"]
 claude_renderer: wide: findings [... must be one of classic, fullscreen, not "wide"; oculus's value stands]; merged value "classic"; the server reads classic
 pathsIn rows identical to the report's (grid-keys.ts 12; README.md 7; notes.md 3 5; ~/data/README.md; exist.ts 4; src/x.ts 3 1; the URL line and plain words give [])
 terminalChoices c1: label "Cathedra Claude" title "Cathedra" word "Claude"; c2 "build"; c3 "oculus" word "zsh"; c4 title "c4c4c4c4"; c5 task "build" description "hub"
 gridSizer classic Claude, 50 widths: clears 1, sizes sent ["109x40"]; height alone: clears 0; zsh width change: clears 0
 keptFocus after a reset of a grid with mode 1004: writes ["\u001b[?1004h"]
 windowTitle(0|1|2|10, 'Claude'): Oculus: ~/Claude | (1) ... | (2) ... | (10) Oculus: ~/Claude
 tabIcon(0) is the plain icon file: true; badge text 1, 9, 9+
 createHeading: not shown 1 / shown with focus 0, told ["/api/hook/shown {\"sessions\":[\"s1\"]}"] / two 2 / no terminal prompt 1, stop 0
 OSC 8: file:///etc/hosts opened :local /etc/hosts; #L12 line 12; :3:4 line 3 column 4; file://other nothing; https browse; javascript: nothing; plain click nothing
 path row: "/private/tmp/scratch/notes.md" -> "Open ..." selected; "/no/such/file" and a folder -> "No file is at ...", disabled; "/Users/x/ws/README.md" -> root ws; "grid keys" -> asked []
 closed.case: after a permission_prompt, terminal open 1, terminal closed 1, Claude exited 1; after a Stop 1, 0, 0

Reviewer's own runs:
 man tmux | grep -E '_flag' : bracket_paste_flag, cursor_flag, insert_flag, keypad_cursor_flag, keypad_flag, mouse_*_flag, origin_flag, wrap_flag; no focus flag (tmux 3.7c)
 private socket .agents/scratch/rv/t.sock, a pane that printed ESC[?2004h ESC[?1h: '#{bracket_paste_flag} #{keypad_cursor_flag} #{alternate_on}' = "1 1 0"; after `send-keys -R`: "0 0 0"
 grep -rn "waiting\|hook/shown\|handleShown\|patchShown" tests  -> no test of the waiting state or of the shown route
```

## Verdicts

Items of the brief's "What to build", in its numbering:

- A: holds, `grid-keys.ts:583-589` takes Shift+Enter with no other modifier on keydown, not while composing, through `type` = `term.input(data, true)` (`TerminalGrid.svelte:2371`); the rerun of after.case.ts gives the expected lines; the locked tab rests on the builder's links.case run, not rerun.
- B: holds, `start/renderer.ts`, `sessions.ts:693-698`, the option and its default in both appearance files; rerun of after.case.ts and wide.case.ts; the `env -u` start covers the server's and tmux's global environment (builder's envcase run). See Spec 6 for the brief's sentence on `TerminalOptions`.
- C: holds, `links/path-links.ts` and `locate.ts`; one request per line kept HOVER_KEEP, wrapped lines read as one logical line, task error spans excluded; existence asked of `POST /api/locate`; reruns above.
- D: violated, Spec 3 (refusal words are no catalogue sentence). The rest holds: `withLocalRoot` only on the file route, the source route and the open-files channel (`apps-hosts.ts:925`); every other root-taking route is handed `workspace.open().roots` and refuses `:local` (G2 rows green); G3 machine-file save refused (source.test row green, plus `engineLocal` for oculus's own `config/local.yml`); private folders not refused (`localPath` and `locate` refuse nothing by folder).
- E: violated, Spec 2 (a grid attached after mode 1004 sends no focus reports). `focus-events on` is joined to every start only (`sessions.ts:632,654`), as the brief says.
- F: holds, `path-links.ts:2905-2928` and `attachLinks`; rerun.case.ts lines above.
- G: violated, Spec 1 (a counted session keeps counting after its terminal closes or its Claude exits) and Behaviour 1 (a terminal in a hidden tab counts as shown). Holds otherwise: the `(n) ` title (`app.yml:320`), the hand-drawn badge with `9+` (`tab-icon.ts`), the shown state kept by the server in `HookStore.#waiting` and published (`root/hooks.ts:871-889`), so it holds across reloads and pages; no notification API, settings file untouched.
- H: holds, `lists/files/path-row.svelte.ts`; absolute or `~/` query only, "Open <path>" or "No file is at <path>" (folder included), first row selected when it comes, `openPalette` unchanged. Nothing added beyond the brief except that the row carries the existing kind word "File" (`palette.ts:437`), as the Cmd+P file rows do; see Behaviour 2 for the row also showing in Cmd+K's palette.
- I: holds, `folds.ts:1606-1633` gives one name; the kind word is `word`, in `rowTip` and `rowLabel`; Rename's field is `value={row.title}` (`TerminalList.svelte:310`); the tab label follows `shownRow.title` (`Terminal.svelte:2199`); rerun after.case.ts terminalChoices lines.
- J: holds, server `panes/resize.ts` (Claude per the listed agent, `alternate_on` 0, width changed, `resize-window ; clear-history`), on both the socket's `#resize` (`channel.ts:734-740`) and `resizeTerminal`; client `grid-repaint.ts` clears once after REPAINT_SETTLE, height alone and a non-Claude grid untouched; a by-hand pane is neither cleared nor sized (`isOwnTerminal` on both paths, `fits()` in the grid), ruling 810 kept; G51 modes kept (no `send-keys -R`, which the reviewer's run shows drops bracketed paste and application cursor). See Spec 7 for the screen clear.

Cases of the brief's "Cases":

- gridKeys Shift+Enter keydown, keyup/keypress, composing: met, rerun after.case.ts.
- Shift+Enter in Claude 2.1.337 then Enter submits both: partial evidence only; two lines shown by the builder's shiftenter.ts (not rerun); Enter is the look's. Not verifiable here: a real grid at the look.
- Shift+Enter in Codex: met, the builder's shiftenter.ts run (not rerun).
- Shift+Enter in zsh: met, builder's run (`one`, `two`).
- Enter and Alt+Enter unchanged: met, rerun.
- Shift+Enter in bash: met, builder's run; named as a visible change.
- Shift+Enter in a locked tab: met, builder's links.case run (not rerun), and by reading (`term.input(..., true)` goes through xterm's `disableStdin`).
- `claude_renderer` absent: met, rerun of `rendererEnv`; builder's envcase.
- `fullscreen`, also with the server's and tmux's global environment holding it, `alternate_on=1`: met, builder's envcase and altcase runs (not rerun).
- `wide`: met, rerun wide.case.ts.
- Relative `grid-keys.ts:12`: met to the locate answer (builder's locatecase) and `pathsIn` (rerun); the open at line 12 is the look's.
- Absolute in-workspace `README.md:7`: met, locatecase answers root `ws`.
- Outside `notes.md:3:5` under `:local`, edit saved: met, locatecase answers `:local`; save on disk by source.test row (green); the open at 3:5 is the look's.
- `~/` path: met, locatecase.
- `src/does/not/exist.ts:4`: met, answered `missing`, no link.
- Path wrapped over two rows: met, builder's links.case run.
- Three candidates hovered for a second: met, links.case `requests 1`.
- Plain click: met at unit level (`activate` checks the modifier); what the program receives is the look's.
- Task error line: met, links.case (one link, one open).
- OSC 8 `file://` inside the workspace: met by reading (`hyperlinks` locates it, `locate` picks the workspace root).
- OSC 8 `/etc/hosts`, `https`, `javascript:`: met, rerun.case.ts.
- `:local` read from another origin, save without the token: met, hooks-server.test and source.test rows, green in the reviewer's run.
- `:local` under `~/.oculus` or `secrets`: met by reading (no folder refusal in `localPath`, `locate` or the source route).
- `:local` machine-file save: met, source.test G3 row green.
- `:local` given to ops, fs, history, open, lint, deck, `lsp:`: met, the G2 rows green.
- Same-origin read of a `:local` file: met, hooks-server.test (200) and file.test.
- `:local` tab title, description, save, change on disk: met for the save (source.test) and the change on disk (open-files.test); title and folder description not verifiable here: the tab strip at the look.
- Folder, missing path, link loop: partial, refused with 404 but with the route's English literal; Spec 3.
- Roots of search and the Files view: met, `grep -rn withLocalRoot src` names the three places only (builder's quoted grep, consistent with the diff).
- Fresh `claude`: no focus-events line, `focus-events on`: met, builder's envcase and altcase runs.
- Tab switch with mode 1004: partial, a grid that saw the ask sends reports and keeps the mode through a re-sent screen (`keptFocus`, rerun); a grid attached after the ask sends none; Spec 2.
- The count, unit and the hook POST at the look: partial, the unit is met (rerun.case.ts); at the look a terminal held in a background tab is never counted; Behaviour 1.
- A Stop of a second session: met, rerun count 2.
- A Stop of a session on screen with the page focused: met, rerun (count 0, shown told).
- A prompt and a Stop of a session in no oculus terminal: met, rerun (1, 0).
- A reload while counted, and after shown: met by reading (`HookStore.#waiting`, `mergeHooks`, `patchShown`); no test or run (Proof 1).
- Counted after its Stop, then `idle_prompt`: met by reading (`stores/hooks.ts:961` adds only on Stop or permission prompt and never deletes on other events; `patchRecord` keeps `record.waiting`); the rerun case "shown before, then idle_prompt" is a different case; Proof 1.
- A permission prompt then a Stop counted once: met by reading (the count is per session).
- On screen while the page is not focused: met by reading (`seen` is `focused && mounted`), not run.
- Terminal closed or Claude exits: unmet, rerun closed.case.ts gives 1 after a permission prompt; Spec 1.
- Hook before the session is known: met by reading (the store keeps the event; the next rescan's `mergeHooks` sets `waiting`).
- Popped-out window's page: met by reading (each page derives title and icon from the same published payload); the look's.
- Ten sessions: met, rerun title.case.ts and `tabIcon` `9+`.
- `windowTitle(0|2, label)`: met, rerun.
- Open File... pasted path: met, rerun pathrow.case.
- `/no/such/file`: met.
- A folder: met.
- An in-workspace absolute path: met (root `ws`).
- `grid keys`: met (asked []).
- Claude terminal "Cathedra", tooltip names Claude: met, rerun terminalChoices and `rowTip`.
- Renamed "build", Rename's field: met.
- Tab heading "Cathedra": met by reading (`Terminal.svelte:2199`).
- Narrow form: met against part I's text (the accessible name carries the word, "Cathedra Claude"); the case line says "Cathedra" (Declined to judge).
- zsh in `~/workspace/oculus`: met.
- Task and app terminals: met (task rerun; app by reading).
- Claude with no session found: met (`c4c4c4c4`).
- Classic Claude narrowed and widened, paste, focus, G51 modes: met, builder's jserver.ts run (`copies_of_key=1`, modes `1 0 0 0 0` throughout, the three-line paste not submitted), not rerun (needs a Claude session).
- Drag over 50 widths: met, rerun (clears 1).
- zsh width change: met, rerun and jserver (`hist=98`).
- Height alone: met, rerun.
- Two grids at different widths: met, builder's links.case run.
- Fullscreen Claude: met, jserver (`alternate_on` 1, nothing cleared) and by reading (`resize.ts:490`).
- A classic Claude started the way Axel's are, before the server: met, jserver (zsh with the variable, `claude` typed; detection at runtime); Axel's own are the look's.
- Repaint time: met, measured per run (31 to 37 ms in jserver; 321 to 784 ms in jcase); Axel's longest session is the look's.
- A by-hand pane: met, links.case (`refused (not-ours)`) and by reading.

## 1. Spec

- `src/lib/state/sessions/terminal/session/heading.svelte.ts:1899-1902`: "const terminal = sessionTerminal(terminals, session, records); if (terminal === null) return waitsOnReader(session.hook);"; what is wrong: a session counted after a permission prompt keeps counting once its terminal is closed or its Claude exits (rerun closed.case.ts: 1, 1), where part G says it "stops counting when ... its terminal is closed or its Claude exits". The builder hands this back as a clash with "the permission prompts of sessions that run in no oculus terminal keep counting as they do today". In the reviewer's judgment the two sentences do not meet: a session that ran in an oculus terminal is not one "that runs in no oculus terminal" in the brief's sense, and the builder's own option (b), the server remembering which sessions ran in an oculus terminal beside the hook state, is decision 6's mechanism and satisfies both. The builder declines (b) because it adds a field to the sessions payload, yet the step already adds such a field (`waiting`, `model-sessions.ts:185`) without asking. Failure scenario: Claude asks for permission, Axel kills the terminal; the tab's title reads `(1) Oculus: ...` with the badge for up to 24 hours (HOOK_EXPIRY_MS) and no terminal to show to clear it. Verdict: G violated, case "terminal closed or Claude exits" unmet.
- `src/lib/views/sessions/terminal/grid/grid-repaint.ts:2716-2724` (`keptFocus`) and the report's item 2 of "wrong or impossible": a grid keeps mode 1004 only when it saw the program ask; a grid attached after the ask (a reload, a second page, a popped-out window, and every grid of the desktop app after the install the plan names) never sends `ESC [ I` / `ESC [ O`. The reviewer's `man tmux` confirms tmux 3.7c has no format for the mode, so the attach cannot read it from tmux; the builder's own option (b), the server watching pane output for `ESC[?1004h` / `l` and handing the mode to an attach with the G51 modes, is inside part E and G51's attach, and was not built. Failure scenario: Axel reloads the page (or the app is reinstalled, as ruling 808 asks with no terminal closed); every running Claude stops hearing focus changes, so a Claude that relies on focus tracking behaves as if the terminal never left focus. Verdict: E violated, case "tab switch with mode 1004" partial.
- `src/lib/server/files/source/source.ts:337`: "? json({ ok: false, error: 'the file is not there' }, { status: 404 })"; what is wrong: part D says "a path to a folder, a socket or a missing file is refused with the catalogue's sentence"; the `:local` refusals answer this English literal of the route, which the page shows inside `source.cannot_open` (report "Judgment calls"); no catalogue key carries it (`grep -rn "the file is not there" config/text` prints nothing). Failure scenario: Open File... or a link to a path that became a folder shows "Cannot open: the file is not there" in English whatever the display language. Verdict: D violated, case "folder, missing path, link loop" partial.
- `.scratch/migration/agents/reviews/O203-report.md`, section "The cases' first run": the first run on the unchanged tree is not given for many cases runnable there: bash and the locked tab (Shift+Enter on the base sends CR), `wide`, the base's waiting count over a permission prompt and a Stop (`waitingCount` existed), the base's OSC 8 default handler, Open File... with `grid keys`, the narrow list and the task and app rows, the zsh width change, the height-only change and the by-hand pane; the section says only "C, D, F, G's count, H: not runnable on the base". Failure scenario: a reader cannot tell which of these behaviours the step changed and which it kept.
- `.scratch/migration/agents/reviews/O203-report.md`, "Files, with line counts", last paragraph: "an inline `python3` program that changed `src/lib/views/sessions/terminal/grid/grid-keys.ts` once while working"; what is wrong: a script edit of a source file that the brief does not build and no ruling approves (the brief: "No script is written for this step"); the report says the final text was made with Edit, which the reviewer cannot check. Failure scenario: the orchestrator lands text whose provenance the rules require to be an Edit; under the skill's dispositions this is raised to Axel, not closed in a round.
- `src/lib/server/machine/pty/routes.ts:133-140`: "listed?: () => readonly Terminal[] | null;"; what is wrong: part B says "The server's `TerminalOptions` of `pty/routes.ts` is not changed"; J's resize adds a field to it (the channel's path reads its own `#terminals`). Failure scenario: the reader of B's decision is led to think `TerminalOptions` is untouched; the latex and command callers now carry an optional field they never set. Verdict: none (B's renderer path is as the brief asks).
- `src/lib/server/machine/pty/panes/resize.ts:2716` region (`resizeCommands`): "return [...plain, ';', 'clear-history', '-t', target];"; what is wrong: part J says "the grid and the pane's tmux screen and history are cleared before the new size reaches the pane", and decision 7 asks for the `clearTerminal` pair or, if `send-keys -R` drops modes, another clear of the screen; the step clears the history after the resize in the same invocation and does not clear the screen, relying on Claude's own erase. The reviewer's run confirms `send-keys -R` drops bracketed paste and application cursor ("1 1 0" to "0 0 0"), and the builder's jserver run shows one copy each time, so the outcome holds. Failure scenario: a classic Claude whose redraw after a resize does not erase every visible row leaves tmux's rewrapped rows on screen. Verdict: none.
- `src/routes/api/(sessions)/hook/shown/+server.ts` with `src/lib/server/root/hooks.ts:871-889`: a new route that writes server state behind the token, with no row in G1's test (spec.md "What every package obeys": one test per API route an entry covers; the brief puts G1's test files in the write list). Failure scenario: a later change drops `tokenedBody` from `handleShown` and any page or local process clears Axel's counts without the token, and no test fails.

## 2. Proof

- `.scratch/migration/agents/reviews/O203-report.md`, "Every case after the change": "G, the server side (hooks-server.test.ts rows, green): a Stop and a permission prompt mark the record `waiting`, an `idle_prompt` after either leaves it, `POST /api/hook/shown` with the write token clears it in the store and the published payload."; what is wrong: no such rows exist; the diff of `tests/server/root/hooks-server.test.ts` adds only the origin-guard describe, and `grep -rn "waiting\|hook/shown\|handleShown\|patchShown" tests` finds no test of the waiting state or of the shown route. The decision resting on it: G's server half (decision 6, the shown state across reloads and pages) and the cases "idle_prompt after a Stop", "hook before the session is known" and "reload" are presented as tested when they rest on reading alone. Failure scenario: the orchestrator lands G believing its server side is covered by green rows. Verdict: none beyond the G findings.
- `.scratch/migration/agents/reviews/O203-report.md`: the report lists no edit to an existing assertion with its before and after, which spec.md "What every package obeys" requires, one row per changed line; the edits are `tests/routes/sessions/terminal.test.ts:90` (`args.at(-1)` to `lineOf(args).at(-1)`) and `:138-145` (the `set-option` filter split by `-t` and `-g`), `tests/server/files/search.test.ts:44-55` (one root made a loop over two) and `tests/routes/files/file.test.ts:47` (the `it.each` table rewritten). Each reads as a fair adaptation, not a loosening. Failure scenario: a reader cannot check from the report that no existing predicate was widened.

## 3. Standards

- `src/lib/shell/keys/Palette.svelte:1-58` and `:326-334`: the head comment and the doc of `choose` are rewritten shorter while the file stays at 520 of 520; spec.md "What every package obeys" says "comments are not shortened and code is not compacted to stay under it", and a file that would pass is split. Facts dropped: "a result that shows a tab takes the keyboard on that tab's head" (head, second paragraph), "a colon or a hash typed in it leaves it for the commands or the symbols" (file-mode paragraph), "whose pane's focus handler runs" and "the give-back then finds it held" (`choose`). No item of the brief asks for these rewrites. Failure scenario: a reader of the head no longer learns that typing `:` or `#` in Cmd+P's file mode leaves it for the commands or the symbols.
- `src/lib/state/sessions/terminal/session/heading.svelte.ts:2`: "(shell/Workbench.svelte, shell/panes/favicon.ts)"; no such file (`ls src/lib/shell/panes/favicon.ts`: No such file); the badge is `shell/window/tab-icon.ts`. Failure scenario: a reader looks for the icon code in a file that does not exist.
- `src/lib/state/sessions/source/locate.ts:3`: "what Open File... opens from a typed path (shell/keys/palette-modes.ts)"; the path row is `shell/keys/lists/files/path-row.svelte.ts`, through the terminals store's `locate`, and `palette-modes.ts` is unchanged. Failure scenario: a reader edits palette-modes.ts to change the path row.
- `src/lib/state/sessions/terminal/session/heading.svelte.ts:10-11`: "counts as the page has always counted one"; wording that compares with an earlier state (spec.md "What every package obeys", no history in comments); the builder's history grep does not list it.
- `src/lib/shell/window/tab-icon.ts:16`, `:39`, `:40`: "const NO_ACCENT = '#0078d4';", "stroke=\"#181818\"", "fill=\"#ffffff\" font-family=\"Arial,sans-serif\""; spec.md "What every package obeys": colours come from `themes/tokens.css`, a raw hex anywhere a reader sees it is a defect. Failure scenario: under a light theme the badge keeps a near-black ring and white text whatever the theme's tokens say, and a theme with no `--accent` gets a hardcoded blue.
- `src/lib/state/sessions/folds.ts:272-273`: " * runs in now), the title of the session running in it" / " * (`terminalSession`), else that session's id, ..."; a line ends short inside a sentence in a comment the step edited (spec.md: rewrapped as a whole paragraph at 100 columns).
- `.scratch/migration/agents/reviews/O203-report.md`, "The cases' first run" and "Each new or changed test": the builder ran `git ls-tree`, `git grep` and `git archive 32350e8c9 | tar -x`; spec.md "Where you work" allows a builder `git status`, `git diff` and `git show` only, and names a base copy for reading the base. Failure scenario: a builder's git command outside the three is the kind the rule exists to keep out of a worktree the orchestrator lands from.

## 4. Behaviour

- `src/lib/state/sessions/terminals.svelte.ts:806-814` with `src/lib/shell/panes/TabView.svelte:2-9`: "const hidden = heading.showing(id);" and "A Terminal's stream is unaffected: it flows to the tab whether or not it is shown."; what is wrong: a terminal counts as on screen while any grid of it is subscribed, and a Terminal tab in the background of a pane stays mounted and subscribed, so `seen` is true for it whenever the page is focused; the report's judgment call ("On screen ... is a grid of the terminal mounted on the page") does not state that a hidden tab counts as on screen, and part G says the count stops only when Axel shows the terminal. Failure scenario: Axel works in an editor tab with Claude's Terminal tab behind it in the same pane; Claude finishes its turn; the page posts `/api/hook/shown` at once and the title and icon never change; a count made while Axel was in another app is cleared the moment he clicks back into oculus, whatever tab is in front. Verdict: G violated, case "the count ... at the look" partial.
- `src/lib/shell/keys/lists/files/path-row.svelte.ts` with `Palette.svelte:2249-2253`: the path row is built for `mode === 'search'`, which is also the mode Cmd+K opens; the report's before and after names only Open File.... Failure scenario: a reader of the report does not expect a pasted path in Cmd+K's palette to show "Open <path>" or "No file is at <path>" as its first row.

## Declined to judge

- `npm run diagrams`, since it rewrites files and the reviewer changes nothing; `tests/checks/diagrams` passed, which checks the committed diagrams against the source.
- The case programs that start Claude, Codex or a scratch tmux workspace (shiftenter.ts, envcase.ts, altcase.ts, jcase.sh, jserver.ts, locatecase.ts, links.case.ts), not rerun: they need live agent sessions or a long fixture; their outputs are taken from the report as quoted, and the verdicts that rest on them say so.
- The builder's counts "179 test files" and "Tests 2382 passed", not reproduced: the reviewer ran the 55 test files that import a changed module or changed (44 + 7 files green); no decision rests on the count.
- The builder's quoted `git ls-tree`, `git grep` and `git diff --stat` commands, not run: the reviewer runs only `git diff <base>`, `git status --short` and `git show <base>:<path>`.
- Whether Spec 1 (G, closed terminal) is a clash for Axel or a repair for the builder: the orchestrator's call; the reviewer's judgment is that it is not a clash.
- Case "narrow form": part I puts the kind word in the accessible name ("Cathedra Claude"), the case line says "Cathedra"; the brief contradicts itself, and the builder named its choice.
- The look-only parts (Enter in a real grid, a tab switch, the hook POST, the tab's folder description of a `:local` tab, a popped-out window, Axel's own terminals): the landing's look.
- Whether serving any HTML file on the machine from the oculus origin through `/api/file/:local/...` (served as `text/html` like a workspace manual) is acceptable: part D asks that any readable file open; the security posture of an HTML `:local` file opened in a frame is outside a read and a rerun.
- The reviewer created a private tmux socket under `.agents/scratch/rv/` for the `send-keys -R` check and the extracted case files under `.agents/scratch/`; all were removed, and the empty `.agents/scratch` folder that was there before is there again.

Reviewer usage: a06d1fd1fec2fa865, claude-opus-5-5, 334878 tokens, 76 tool uses, 15m 12s.
