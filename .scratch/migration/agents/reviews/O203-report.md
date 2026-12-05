NOT done: the cases the brief gives to the look (Enter after Shift+Enter in a real grid, a tab switch reporting focus, the hook POST from a real Claude, a reload, a popped-out window, Axel's own terminals) are not run here; they are the look's at landing. Everything else in the brief and in repair round 1 is built, and the checks pass on the final tree (section "Repair round 1" at the end, which supersedes the sections above where they differ).

## Open items of the state file, verbatim

Read with `sed -n 174,180p .scratch/migration/orchestrator-state.md` in the worktree:

```
## Open items (only what Axel must rule on; every report tells him these in plain words, decisions first, until he has ruled)


An entry leaves this list for the closed log the moment Axel rules on it. What a review or a look found and no brief covered is not an open item: it is folded into an existing step in `plan.md` (Z468), never booked as a step of its own.
```

The list holds no entry.

## The cases' first run, on the unchanged tree (32350e8c9)

Run before any change, by `first.case.ts` (source below), `jcase.sh`, and tmux on private sockets under `.agents/scratch/`. The parts whose code does not exist on the base could not be run there: `git ls-tree -r --name-only 32350e8c9 -- src/routes/api | grep -E "locate|hook/shown" | wc -l` prints `0`, `git grep -c "LOCAL_ROOT\|':local'" 32350e8c9 -- src | wc -l` prints `0`, `git grep -n "focus-events\|claude_renderer" 32350e8c9 -- src config` prints nothing, and the base grid's only `linkHandler` is the web links addon's (`grid-look.ts:122`).

- `gridKeys` (A): every key, Shift+Enter keydown, keypress, keyup and composing, Enter and Alt+Enter, answered `true` (left to xterm, which sends CR for Shift+Enter: `case 13:r.key=s.altKey?b.ESC+b.CR:b.CR`). Shift+Enter in Claude, Codex, zsh and bash was not run in a pane on the base; the brief's premise line 13 holds that run.
- `windowTitle(0, 'Claude')`: `Oculus: ~/Claude`; `windowTitle(2, 'Claude')`: `oculus (2 waiting) | Oculus: ~/Claude` (G).
- `terminalTabTitle` (I): a Claude terminal `Claude`, a shell `zsh`, a renamed one `build`.
- Renderer (B): on a private socket every start (option absent, `classic`, `fullscreen`) carried `CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN=1` in the program's environment (`env` as the first command: `env1.txt` to `env4.txt` each hold the line), since the base has no option.
- Focus (E): `tmux -S <private> show -g focus-events` printed `focus-events off`; Claude 2.1.337's binary holds the warning `tmux focus-events off <middle dot> add 'set -g focus-events on' to ~/.tmux.conf and reattach for focus tracking`.
- J, a classic Claude with a three-paragraph answer resized by `tmux resize-window` alone: the pane's history held the prompt twice and the header three times after the resize (`grep -c` over the capture: before `header 2, prompt 1, answer 1`, after `header 3, prompt 2, answer 1`; the header was there twice before since Claude was started twice in that pane). The same pane resized with `resize-window ; clear-history` in one invocation (`jcase.sh`, the clear this step builds, applied by hand): `w=100 hist=13 repaint_ms=784`, `w=140 hist=0 repaint_ms=321`, `w=80 hist=24 repaint_ms=467`, `w=150 hist=0 repaint_ms=489`, one copy of the answer each time.
- C, D, H's path row and the `/api/locate` and `/api/hook/shown` routes: not runnable on the base, as above.
- Run in repair round 1 on a copy of the unchanged tree (`.agents/scratch/base`: the worktree copied with rsync, every file the step changed put back with `git show 32350e8c9:<path>`, every file it added removed, `node_modules` linked), by base.case.ts (vitest, jsdom) and server.case.ts (tsx, private tmux socket); sources in "Repair round 1":
  - `Shift+Enter in a grid that takes input: sent ["\r"]` (a real xterm grid with the base's `gridKeys`, a keydown on its text area); `Shift+Enter in a grid of a locked tab: sent []`.
  - bash through the base's typing path, `echo one`, the CR above, `echo two`, Enter: `["bash-5.3$ echo one","one","bash-5.3$ echo two","two","bash-5.3$"]` (Shift+Enter ran the first line).
  - `claude_renderer: wide: findings ["settings.terminal.claude_renderer: terminal.claude_renderer is not an option; it is not applied"]; merged value undefined`; the same finding for `fullscreen`.
  - The waiting count (selectors.svelte.ts `waitingCount`, each grouped session whose hook `waitsOnReader`; it reads no terminal): after a permission prompt `1`, `1`, `1` with the terminal open, closed and its Claude exited; after a Stop `0`, `0`, `0`.
  - OSC 8: `the grid buildGrid makes has an OSC 8 linkHandler: null`, so xterm's own `defaultActivate` (node_modules/@xterm/xterm/src/browser/OscLinkProvider.ts:114-129: a `confirm` dialog, then a new window at the URI, for any scheme) handles every OSC 8 link; the web links addon's handler, Cmd+click on `file:///etc/hosts`: `opened []`, on `https://example.com`: `opened ["https://example.com"]`.
  - Open File... with `grid keys`: `palette mode for Open File... (pane strip, openPalette("")) with "grid keys" typed: search`, the same for Cmd-K, `files` for Go to File; the base has no path row, so the rows are the search's alone.
  - The terminal list's rows (label `title description`, tooltip `terminalTip`): `c1c1c1c1: label "Claude Cathedra"`, `c2c2c2c2: label "build oculus-x"`, `c3c3c3c3: label "zsh oculus"`, the task `c5c5c5c5: label "build hub"`, the app `c6c6c6c6: label "Notes console Notes"`; each tooltip the terminal's name, `Command:` and `Folder:` lines only (the app's `"Notes console\nCommand: node\nFolder: /w"`).
  - zsh through the base's `resizeTerminal`, 120 lines printed: `before: hist,size=99 100x24 lines kept=120 copies_of_key=32`; `width 70: hist,size=100 70x24 lines kept=120 copies_of_key=32`; `height alone 30: hist,size=94 70x30 lines kept=120 copies_of_key=32`.
  - `resize of the by-hand pane h4242p7-claude: refused (not-ours)`.

## The checks, last round

Three rounds of the last round of checks were run. Round 1 was red in `tests/routes/sessions/terminal.test.ts` (two rows read the last word of a start, which is now `on` from the joined `set-option -g focus-events on`), and its unused-exports diff named seven new exports and its history grep found "searches as before"; all fixed. Round 2 was red in three tree checks over files the step changed: `tests/checks/imports/order.test.ts` (`heading.svelte.ts` imported `state/workbench`), `tests/checks/source/comment-width.test.ts` (ten comment lines past 100 columns) and `tests/checks/tree/boundaries.test.ts` (the shell importing `state/sessions/source/locate`, `state/shared/stores/token-post`, `data/helpers/files/address` and `assets/favicon.svg`); all fixed by moving code, none by changing a check. Round 3 is below. No whole-suite command was run.

| Check | State | Output as printed |
| --- | --- | --- |
| prettier --check, 74 changed files | DONE | `Checking formatting...` / `All matched files use Prettier code style!` |
| eslint, 71 changed .ts and .svelte files | DONE | no output, exit 0 |
| ASCII gate of spec.md, 86 changed files | DONE | no output, exit 0 |
| `npm run check` | DONE | `COMPLETED 4707 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| `npm run diagrams` | DONE | exit 0; rewrote `docs/diagrams/channels`, `layer-server`, `layer-shell`, `layer-state`, `layer-views` and `layers`, each `.dot` and `.svg` (`git diff --stat 32350e8c9 -- docs/diagrams`: `12 files changed, 43 insertions(+), 43 deletions(-)`) |
| vitest, the 179 test files of the changed modules and touched entries | DONE | `Test Files  179 passed (179)` / `Tests  2382 passed (2382)` |
| `npx vitest run tests/checks/tree tests/checks/source tests/checks/diagrams tests/checks/imports` | red at the default 5 s timeout | `Test Files  4 failed \| 10 passed (14)` / `Tests  5 failed \| 151 passed (156)`; each of the five is `Error: Test timed out in 5000ms.` (diagrams.test.ts twice, palette.test.ts, catalog-file-keys.test.ts, history.test.ts) |
| the same four files at the checks' own timeout (`package.json` `test:checks` runs tests/checks with `--testTimeout 0 --hookTimeout 0`) | DONE | `Test Files  4 passed (4)` / `Tests  55 passed (55)` |
| `sh utils/unused-exports.sh` against `migration-O203-base/unused-exports.txt` | DONE | `diff <(sort base) <(sort now)` prints nothing |
| history-word grep | DONE | 24 hits, each quoted and judged below |
| head and doc comments | DONE | listed below |
| `wc -l` and folder counts | DONE | below; nothing over a limit |
| every case after the change | DONE | below |
| each new or changed test on the unchanged tree | DONE | below |
| no code changed after the round | DONE | `find src tests config -newer .agents/scratch/r-prettier.txt -type f` prints nothing; `npm run diagrams` wrote `docs/diagrams/layers.svg` at 18:28:02, prettier ran at 18:28:15 |
| `docs/HELP.md`, `docs/data-map.md`, `docs/decks.md`, `plan.md`, the state file, the briefs and `spec.md` unchanged | DONE | `git diff --stat 32350e8c9 -- <those paths>` prints nothing |
| `docs/HELP.md` read for a sentence the change makes false | DONE | `grep -n -i "shift+enter\|waiting\|terminal\|cmd+click\|outside the workspace"` and a read of its Terminal section (lines 253 to 264): none found. Line 317 ("outside the workspace" refuses a language server's edit to other files) still holds, since the `lsp:` channel refuses `:local`. |

### The history-word grep

`grep -nE "before|used to|no longer|still|always has been|always had|as before|previously|the step adds|after this package lands"` over the added lines of each changed file and the whole of each new file. Every hit is a runtime order or state, none a history of the code:

- `src/lib/server/machine/pty/edit.ts:4` "before a close ends them": runtime order.
- `src/lib/shell/Workbench.svelte:361` "A tab in the background still says a session wants the user": "even while in the background".
- `src/lib/shell/keys/rows/FileRows.svelte:17` "before the Command moves the selection": runtime order.
- `src/lib/views/sessions/terminal/grid/TerminalGrid.svelte:42` "with xterm's own key hook before xterm handles the": runtime order.
- `tests/routes/files/source.test.ts:91,109,487` `toBe('before\n')`: a fixture's text.
- `tests/server/root/hooks-server.test.ts:9` "refused before its route" and `:133` "refuses a read from another origin before the route": runtime order.
- `src/lib/server/files/source/local-root.ts:7` "resolved with realpath before any read or write": runtime order.
- `src/lib/server/machine/pty/panes/resize.ts:14` "read just before they run", `:19` "with the history gone before Claude has read the new size": runtime order.
- `src/lib/state/sessions/terminal/session/heading.svelte.ts:12` "A hook that came before its terminal's session was known": runtime order.
- `src/lib/views/sessions/terminal/grid/find/FindBar.svelte:9,31,77` and `find/grid-find.svelte.ts:5,27` (moved files, their text unchanged): "read before the text box's own", "null before one", "the match it still fits": runtime.
- `src/lib/views/sessions/terminal/grid/grid-repaint.ts:4,7,20,23,46,118` "held still", "before the grid is", "before the terminal is told", "before a screen sent again resets it": runtime.
- `src/lib/views/sessions/terminal/grid/links/path-links.ts:25` "before a hover asks again": runtime.
- `src/routes/api/(files)/(local)/file/[root]/[...path]/+server.ts:5` "before anything is": runtime order.

### Head and doc comments of the changed files

Each file's head comment compared with the base's (`git show 32350e8c9:<file>`): 19 files are new, 23 heads rewritten, 32 unchanged. The unchanged ones were read for a sentence the change makes false, and each is still true: `config/options/appearance.yml`, `config/text/app.yml`, `address.ts`, `model-sessions.ts`, `terminals-env.ts`, `pty/channel.ts`, `pty/routes.ts`, `runs/website.ts`, `root/context.ts`, `process/apps-hosts.ts` (it names "the folders of the open workspace"; the open-files channel's `:local` root is said in its body at the `createOpenFiles` call), `Workbench.svelte`, `pane-view.ts`, `selectors.svelte.ts`, `folds.ts`, `draft.ts`, `source.svelte.ts`, `terminals.svelte.ts`, `notice-sources.ts`, `palette.ts`, `TerminalActions.svelte`, `TerminalBar.svelte`, `terminal-list.ts` ("a terminal's tooltip", now `rowTip`), `routes/api/(sessions)/terminal/+server.ts`, and the test files `deck`, `history`, `open`, `sessions/terminal`, `fs`, `ops`, `search`, `uris`, `lint-route`. Rewritten: `config/defaults/appearance.yml`, `files.ts`, `open-files.ts`, `source.ts`, `pty/edit.ts`, `pty/sessions.ts`, `root/hooks.ts`, `stores/hooks.ts`, `state/sessions/hooks.ts`, `Palette.svelte`, `FileRows.svelte`, `terminal-lists.ts`, `Terminal.svelte`, `TerminalTitle.svelte`, `TerminalGrid.svelte`, `grid-keys.ts`, `RowFace.svelte`, `TerminalList.svelte`, `+page.svelte`, the moved `(local)/file` route, and the tests `file`, `source`, `open-files`, `hooks-server`. Doc comments changed in this step were read against the code they sit on, including the `waitsOnReader` doc, now in `state/sessions/hooks.ts`, which says the heading counts a no-terminal session by it and an oculus terminal's by the server's `waiting`.

### Helper names grepped before writing

`grep -rlw <name> src tests` and `grep -rnE "(function|const|type) <name>\b" src` for each name this step adds: `withLocalRoot`, `handleLocate`, `locatePaths`, `pathsIn`, `fileAddress`, `hyperlinks`, `attachLinks`, `pathLinks`, `waitingSessions`, `shownSessions`, `createHeading`, `badgeWords`, `tabIcon`, `TabIconFile`, `pathQuery`, `pathMatch`, `createPathRow`, `terminalKindWord`, `rowTip`, `rowLabel`, `resizeCommands`, `claudeRenderer`, `rendererEnv`, `rendererCommand`, `gridSizer`, `keptFocus`, `paneFolder`, `handleShown`, `patchShown`, `engineLocal`, `localPath`, `localFilePath`, `waitsAfter`: one definition each, except `rowLabel` (a second, local function in `Repo.svelte:139`, unrelated) and `localPath` (a second, local function in `data/sources/config/local.ts:279`, unrelated). `fileAddress` also appears as an unrelated context field in `note-render.ts` and `note-press.ts`.

## Files, with line counts

`wc -l` of every changed file (none past 880, no component past 520):

```
218 config/defaults/appearance.yml
236 config/options/appearance.yml
334 config/text/app.yml
96 src/lib/data/helpers/files/address.ts
876 src/lib/data/model/model-sessions.ts
190 src/lib/server/files/files.ts
255 src/lib/server/files/fs/open-files.ts
98 src/lib/server/files/source/local-root.ts (new)
363 src/lib/server/files/source/source.ts
84 src/lib/server/machine/apps/tools/run/terminals-env.ts
762 src/lib/server/machine/pty/channel.ts
181 src/lib/server/machine/pty/edit.ts
40 src/lib/server/machine/pty/panes/resize.ts (new)
558 src/lib/server/machine/pty/routes.ts
861 src/lib/server/machine/pty/sessions.ts
46 src/lib/server/machine/pty/start/renderer.ts (new)
257 src/lib/server/machine/runs/website.ts
880 src/lib/server/root/context.ts
198 src/lib/server/root/hooks.ts
232 src/lib/server/root/process/apps-hosts.ts
279 src/lib/server/sessions/stores/hooks.ts
49 src/lib/shell/keys/lists/files/file-list.svelte.ts (moved)
97 src/lib/shell/keys/lists/files/file-names.svelte.ts (moved)
46 src/lib/shell/keys/lists/files/file-window.svelte.ts (moved)
85 src/lib/shell/keys/lists/files/path-row.svelte.ts (new)
520 src/lib/shell/keys/Palette.svelte
247 src/lib/shell/keys/rows/FileRows.svelte
678 src/lib/shell/panes/pane-view.ts
45 src/lib/shell/window/tab-icon.ts (new)
481 src/lib/shell/Workbench.svelte
860 src/lib/state/client/selectors.svelte.ts
342 src/lib/state/sessions/folds.ts
49 src/lib/state/sessions/hooks.ts
416 src/lib/state/sessions/source/draft.ts
98 src/lib/state/sessions/source/locate.ts (new)
869 src/lib/state/sessions/source/source.svelte.ts
141 src/lib/state/sessions/terminal/session/heading.svelte.ts (new)
246 src/lib/state/sessions/terminal/terminal-lists.ts
869 src/lib/state/sessions/terminals.svelte.ts
399 src/lib/state/workbench/navigation/notice-sources.ts
868 src/lib/state/workbench/palette.ts
148 src/lib/views/sessions/terminal/bar/TerminalActions.svelte
131 src/lib/views/sessions/terminal/bar/TerminalBar.svelte
140 src/lib/views/sessions/terminal/grid/find/FindBar.svelte (moved)
101 src/lib/views/sessions/terminal/grid/find/grid-find.svelte.ts (moved)
63 src/lib/views/sessions/terminal/grid/grid-keys.ts
126 src/lib/views/sessions/terminal/grid/grid-repaint.ts (new)
45 src/lib/views/sessions/terminal/grid/links/grid-links.ts (moved)
209 src/lib/views/sessions/terminal/grid/links/path-links.ts (new)
519 src/lib/views/sessions/terminal/grid/TerminalGrid.svelte
95 src/lib/views/sessions/terminal/list/RowFace.svelte
501 src/lib/views/sessions/terminal/list/TerminalList.svelte
781 src/lib/views/sessions/terminal/terminal-list.ts
489 src/lib/views/sessions/terminal/Terminal.svelte
111 src/lib/views/sessions/terminal/TerminalTitle.svelte
369 src/routes/+page.svelte
20 src/routes/api/(files)/(local)/file/[root]/[...path]/+server.ts (moved)
19 src/routes/api/(files)/(local)/locate/+server.ts (new)
30 src/routes/api/(files)/(local)/source/+server.ts (moved)
16 src/routes/api/(sessions)/hook/shown/+server.ts (new)
40 src/routes/api/(sessions)/terminal/+server.ts
205 tests/routes/docs/deck.test.ts
129 tests/routes/files/file.test.ts
86 tests/routes/files/history.test.ts
64 tests/routes/files/open.test.ts
518 tests/routes/files/source.test.ts
165 tests/routes/sessions/terminal.test.ts
74 tests/server/files/fs.test.ts
327 tests/server/files/open-files.test.ts
125 tests/server/files/ops.test.ts
138 tests/server/files/search.test.ts
342 tests/server/machine/lsp/uris.test.ts
170 tests/server/machine/runs/lint/lint-route.test.ts
617 tests/server/root/hooks-server.test.ts
```

Folders given a file (`ls <dir> | wc -l`): `grid` 10, `grid/find` 2, `grid/links` 2, `shell/window` 10, `shell/keys` 10, `shell/keys/lists` 8, `shell/keys/lists/files` 4, `state/sessions/source` 10, `state/sessions/terminal/session` 4, `server/files/source` 5, `pty/panes` 7, `pty/start` 4, `routes/api/(files)` 9, `routes/api/(files)/(local)` 3, `routes/api/(sessions)` 7, `routes/api/(sessions)/hook` 2.

Moves and splits, each with `mv`: `grid/FindBar.svelte` and `grid/grid-find.svelte.ts` to `grid/find/`; `grid/grid-links.ts` to `grid/links/`, with the brief's `grid/path-links.ts` made at `grid/links/path-links.ts` (the grid folder held ten items); the grid's sizing split out of `TerminalGrid.svelte` (517 of 520) into `grid/grid-repaint.ts`; `shell/keys/lists/file-list.svelte.ts`, `file-names.svelte.ts` and `file-window.svelte.ts` to `shell/keys/lists/files/`, beside the new `path-row.svelte.ts` (Palette.svelte was at 520 of 520); `routes/api/(files)/file/[root]/[...path]/+server.ts` and `routes/api/(files)/source/+server.ts` into a route group `routes/api/(files)/(local)/` beside the new `locate/+server.ts` (the `(files)` folder held ten items); `resizeArgs` out of `pty/edit.ts` into `pty/panes/resize.ts` with the J decision; the renderer into `pty/start/renderer.ts`.

Files outside the brief's path list, each with why:

- `src/lib/server/machine/apps/tools/run/terminals-env.ts`, `src/lib/server/machine/runs/website.ts`, `src/lib/server/root/context.ts` (in the list): they start terminals through `startTerminal`, and B says every terminal oculus starts follows the option, so each passes `renderer`.
- `src/routes/api/(sessions)/terminal/+server.ts`: hands the route `listed`, the terminals with the agent each pane runs, which J's resize reads.
- `src/lib/server/root/process/apps-hosts.ts`: the `source:` channel's open files are built here; D says the channel follows a `:local` file, so it is handed `withLocalRoot(roots())`.
- `src/lib/views/sessions/terminal/bar/TerminalActions.svelte`: its terminals menu reads the row's description as its tooltip; I moves the kind word out of the row, so the tooltip falls back to the word.
- `src/lib/shell/keys/rows/FileRows.svelte`: its imports and head comment name the moved `lists/files/` modules.
- `src/lib/state/sessions/hooks.ts`: `waitsOnReader` moved here from `notice-sources.ts`, since the heading (`state/sessions`) may not import `state/workbench` (the order check); both now import it from here.
- `src/lib/state/sessions/source/draft.ts` (in the list): gains `localFilePath`, which `pane-view.ts` (shell) reads, since the shell may not import `data/helpers/files/address`.
- `src/lib/state/sessions/terminals.svelte.ts` (in the list): gains `locate`, which the palette's path row (shell) is handed, since the shell may not import `state/sessions/source/locate` or `token-post`.
- `src/routes/+page.svelte` (in the list): reads `$lib/assets/favicon.svg` and its `?raw` text and hands them to `Workbench` as `icon`, since no module under `lib` may import the assets.
- `tests/routes/sessions/terminal.test.ts`: the test of G13 and of the start; two rows read the start's last word, which E's joined option changed (below).
- The test files of G1, G2 and G3 named in the brief's list by role: `file`, `source`, `history`, `open`, `deck`, `fs`, `ops`, `open-files`, `search`, `uris`, `lint-route`, `hooks-server`.

Edits not made with Edit or Write, each a script by spec.md: an inline `python3` program that changed `src/lib/views/sessions/terminal/grid/grid-keys.ts` once while working (its final text is the Edit-made text in the diff); a `sed -i` on the scratch case file `.agents/scratch/first.case.ts`; a `python3` reader of the session transcript that wrote `.agents/scratch/first-runs.txt` (scratch only); `git archive 32350e8c9 | tar -x -C .agents/scratch/base` for the unchanged-tree runs (scratch only, removed). Moves were made with `mv`.

## Every case after the change

Every case program below was run on the final tree, after the last code change, except `jserver.ts`: its output file is from 18:07:58, after the last change of the files it runs (`ls -l -D '%F %T'`: `sessions.ts` 17:26:53, `panes/resize.ts` 17:27:01, `tmux.ts` 17:08:35).

- A, `gridKeys` (after.case.ts): `Shift+Enter keydown: answers false, sent ["\u001b\r"]`; `keypress: answers false, sent []`; `keyup: answers false, sent []`; `keydown composing: answers true, sent []`; `Enter keydown: answers true, sent []`; `Alt+Enter keydown: answers true, sent []` (Enter and Alt+Enter left to xterm, which sends CR and ESC CR).
- A, a locked tab (links.case.ts, a real xterm with `disableStdin`): `Shift+Enter in a grid that takes input: sent ["\u001b\r"]`; `Shift+Enter in a grid of a locked tab: sent []`.
- A, ESC CR through the server's typing path (`inputArgs`) on a private socket (shiftenter.ts): `zsh: ["echo one^[","echo two","18:34:39 <single right-pointing angle quotation mark> echo one","echo two","one","two"]` (both commands ran; the first two lines are the tty's echo of keys typed before the prompt was drawn); `bash: ["bash-5.3$ echo oneecho two","oneecho two"]`; `claude: ["<heavy right-pointing angle quotation mark ornament> abc","  def"]`; `codex: ["<bullet> You have 2 usage limit resets available. Run /usage to use one.","<single right-pointing angle quotation mark> abc","  def"]`. Neither agent's prompt was submitted. Enter submitting both lines in a real grid is the look's.
- B, renderer (envcase.ts, private socket; the case's own environment holds `CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN=1`, `env | grep -c` prints 1):
  - `renderer=none show-environment: CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN=1; program env: CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN=1 CLAUDE_CODE_DISABLE_FEEDBACK_SURVEY=1; focus-events=focus-events on`
  - `renderer=classic show-environment: CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN=1; program env: CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN=1 CLAUDE_CODE_DISABLE_FEEDBACK_SURVEY=1; focus-events=focus-events on`
  - `renderer=fullscreen show-environment: (none); program env: CLAUDE_CODE_DISABLE_FEEDBACK_SURVEY=1; focus-events=focus-events on` (the server started with the variable)
  - the server started without it: `renderer=fullscreen show-environment: (none); program env: CLAUDE_CODE_DISABLE_FEEDBACK_SURVEY=1; focus-events=focus-events on`
  - after `tmux set-environment -g` (`show-environment -g` printed `CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN=1`): `renderer=fullscreen show-environment: (none); program env: CLAUDE_CODE_DISABLE_FEEDBACK_SURVEY=1; focus-events=focus-events on`
- B and E, Claude in each renderer (altcase.ts): `renderer=fullscreen alternate_on=1 focus-events lines=[] drawn=true`; `renderer=classic alternate_on=0 focus-events lines=[] drawn=true`.
- B, the start's words (after.case.ts): `renderer undefined: read classic, env ["CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN=1"], command ["claude"]`; `classic`: the same; `renderer fullscreen: read fullscreen, env [], command ["env","-u","CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN","claude"]`; `renderer wide: read classic, ...`.
- B, `wide` in Settings (wide.case.ts, `loadConfig` as Settings reads its findings): `claude_renderer: wide: findings ["settings.terminal.claude_renderer: settings.terminal.claude_renderer must be one of classic, fullscreen, not \"wide\"; oculus's value stands"]; merged value "classic"; the server reads classic`; `claude_renderer: fullscreen: findings []; merged value "fullscreen"; the server reads fullscreen`.
- C, the runs a line names (after.case.ts `pathsIn`): `see src/lib/views/sessions/terminal/grid/grid-keys.ts:12` gives `["src/lib/views/sessions/terminal/grid/grid-keys.ts",12,null]`; `/Users/x/worktree/README.md:7` gives line 7; `/private/tmp/outside/notes.md:3:5` gives 3 and 5; `~/data/README.md` gives the path; `src/does/not/exist.ts:4` gives a run, which the server answers `missing` (below), so no link; `src/x.ts:3:1: error TS2304` gives `["src/x.ts",3,1]`; `https://example.com/a/b.md and user@host:/x` gives `[]`; `plain words, no path here` gives `[]`.
- C and D, where the server finds each path (locatecase.ts, `POST /api/locate` over a workspace `ws` and the repository; `$HOME` printed as `~`):
  - `relative from the pane's folder (the repository): 200 {"places":[{"root":"repo","path":"src/lib/views/sessions/terminal/grid/grid-keys.ts"}]}`
  - `absolute inside the workspace: 200 {"places":[{"root":"ws","path":"README.md"}]}`
  - `absolute outside every root, the workspace being ws alone: 200 {"places":[{"root":":local","path":"~/workspace/oculus/.agents/worktrees/migration-O203/.agents/scratch/outside/notes.md"}]}`
  - `~ path: 200 {"places":[{"root":":local","path":"~/.zshrc"}]}`
  - `missing relative: 200 {"places":[{"error":"missing"}]}`
  - `a folder, a missing path, a link loop: 200 {"places":[{"error":"folder"},{"error":"missing"},{"error":"missing"}]}`
  - `/etc/hosts (an OSC 8 file link's path): 200 {"places":[{"root":":local","path":"/private/etc/hosts"}]}`
  - `without the token: 403 {"error":"The write token is missing or stale"}`
- C, a real xterm grid (links.case.ts):
  - `wrapped path: row 1 links [["src/lib/views/a-long-name-file.ts:12",{"x":5,"y":1},{"x":10,"y":2}]]; row 2 links [["src/lib/views/a-long-name-file.ts:12",{"x":5,"y":1},{"x":10,"y":2}]]; requests 1`
  - `hovering one line with three candidate paths for 60 frames (960 ms): requests 1 [["a.ts","b.ts","missing.ts"]]`; `links on that line: [["a.ts",{"x":1,"y":3},{"x":4,"y":3}],["b.ts",{"x":6,"y":3},{"x":9,"y":3}]]` (the missing one is no link)
  - `plain click on a path link: opened []`; `Cmd+click on the wrapped path link: opened [{"root":"ws","path":"src/lib/views/a-long-name-file.ts","line":12}]`
  - `task error line: error links [["src/x.ts:3:1",{"x":1,"y":4},{"x":12,"y":4}]]; path links []`; `click on the error link: error opens [{"repo":"repo","path":"src/x.ts","line":3}], path opens []`
- F, OSC 8 (rerun.case.ts, through `attachLinks`' `linkHandler`): `file:///etc/hosts on Cmd+click: located [["/etc/hosts"]], opened [{"root":":local","path":"/etc/hosts"}]`; `file://localhost/etc/hosts#L12`: opened with `"line":12`; `file:///a/b.ts:3:4`: `"line":3,"column":4`; `file://other/etc/hosts`: `located [], opened []`; `https://example.com`: `opened ["browse https://example.com"]`; `javascript:alert(1)`: `opened []`; `file:///etc/hosts on a plain click: opened []`. A `file://` link inside a workspace folder is located like any path, so it opens under its folder's root (the locate rows above).
- D, the routes (the G1, G2 and G3 test rows, all green in the round above): a `:local` save needs the current token (403 without it); a save outside every root by its absolute path is written and a create there is refused (404); a folder, a missing path and a link loop are each the 404 `the file is not there`; a read of a `:local` file is served, and a read from another origin is refused before the route (403) while a same-origin one passes (200); ops (trash, delete, rename, paste, replace), `fs`, history, open, lint, the deck route, search and the `lsp:` document address each refuse `:local` and move nothing; the open-files channel follows a `:local` file's change on disk; a `:local` save of a hub's `.oculus/local.yml` whose `port` does not read is refused 400 `local.yml: port must be an integer` and the file is unchanged.
- D, the roots of search and the Files view: `grep -rn withLocalRoot src` names only the file route, the source route and the open-files channel (`apps-hosts.ts:197`); every other route is handed `workspace.open().roots`.
- E, `focus-events` (envcase.ts, every line above): `focus-events on`; no `focus-events` line in a fresh Claude's pane (altcase.ts).
- E, the mode after a screen is sent again (after.case.ts): `keptFocus after a reset of a grid with mode 1004: writes ["\u001b[?1004h"]`.
- G, the title (title.case.ts): `windowTitle(0, 'Claude'): Oculus: ~/Claude`, `(1) Oculus: ~/Claude`, `(2) Oculus: ~/Claude`, `(10) Oculus: ~/Claude`.
- G, the icon (rerun.case.ts): `tabIcon(0) is the plain icon file: true`; badge text `1`, `9`, and `9+` for ten.
- G, the count (rerun.case.ts, `createHeading`, the page focused):
  - `oculus terminal, prompt, not shown: count 1, told the server []`
  - `oculus terminal, prompt, shown with the page focused: count 0, told the server ["/api/hook/shown {\"sessions\":[\"s1\"]}"]`
  - `two oculus terminals, prompt and stop, not shown: count 2`
  - `oculus terminal shown before (not waiting), then idle_prompt: count 0`
  - `no oculus terminal, prompt: count 1`; `no oculus terminal, stop: count 0`
- G, a counted session whose terminal goes (closed.case.ts): after a permission prompt, `its terminal open: count 1`, `its terminal closed: count 1`, `its Claude exited, the shell left: count 1`; after a Stop, `1`, `0`, `0`. The two `1`s after a permission prompt are item (1) of the first line.
- G, the server side: tests/server/root/hooks-server.test.ts holds no row for the waiting state (its added rows are the origin guard over `:local` reads). The rows for the waiting state are in tests/server/sessions/hooks.test.ts, written in repair round 1 (section "Repair round 1", item 5).
- H, the path row (pathrow.case.svelte.ts, `locate` answering as the server did above):
  - `/private/tmp/scratch/notes.md`: rows `Open /private/tmp/scratch/notes.md` (state `{"root":":local","path":"/private/tmp/scratch/notes.md","label":"notes.md"}`) then the search's row `grid-keys.ts`; `selected "path:open"`
  - `/no/such/file`: `No file is at /no/such/file`, disabled, nothing selected
  - `/private/tmp/scratch` (a folder): `No file is at /private/tmp/scratch`, disabled
  - `/Users/x/ws/README.md` (inside a workspace folder): `Open /Users/x/ws/README.md`, state `{"root":"ws","path":"README.md","label":"README.md"}`, `selected "path:open"`
  - `grid keys`: `asked []`, the search's rows only
- I, the names (after.case.ts `terminalChoices`):
  - a Claude terminal whose session is "Cathedra": `label "Cathedra Claude" title "Cathedra" word "Claude" description ""`
  - renamed "build": `title "build" word "Claude"`; `terminalTabTitle renamed claude: build`
  - a zsh in `.../oculus`: `title "oculus" word "zsh"`
  - a Claude with no session found: `title "c4c4c4c4"` (the terminal's id, its name being empty in the case)
  - a task terminal: `title "build" word "" description "hub"`, as now
- J, the grid's sizer (after.case.ts): `classic Claude, 50 widths in a drag: clears 1, sizes sent ["109x40"]`; `height alone: clears 0, sizes sent ["100x20"]`; `zsh, width change: clears 0`.
- J, two grids of one terminal at 90 and 120 columns (links.case.ts): `clears 1 and 1, sizes sent ["90x40","120x40"], pane width 120, timers left 0`.
- J, the server on a private socket (jserver.ts; a classic Claude started the way Axel's are, a zsh with the variable and `claude` typed, then `resizeTerminal`):
  - `classic before: alternate_on=0 copies_of_key=1`
  - `classic width 80: hist=5 copies_of_key=1 modes=1 0 0 0 0 repaint_ms=37`
  - `classic width 140: hist=0 copies_of_key=1 modes=1 0 0 0 0 repaint_ms=34`
  - `classic width 100: hist=1 copies_of_key=1 modes=1 0 0 0 0 repaint_ms=31`
  - `classic height alone 30: hist=7 copies_of_key=1 modes=1 0 0 0 0 repaint_ms=31`
  - `classic before-claude line kept: false`
  - `classic three-line paste: lines shown ["pasted-one","pasted-two","pasted-three"], answers before 0 after 0`; the prompt read `<heavy right-pointing angle quotation mark ornament> pasted-one` / `  pasted-two` / `  pasted-three`, not submitted
  - `zsh width 70: hist=98 copies_of_key=32 modes=1 1 0 0 0 repaint_ms=63` (all 120 lines kept; 32 lines start with `line-1`)
  - `fullscreen width 80: hist=5 copies_of_key=0 modes=1 0 0 1 1 repaint_ms=2367` (nothing cleared)
  - the modes are `bracket_paste keypad_cursor mouse_standard mouse_sgr alternate_on`; the repaint time is from the resize to the last change of the pane's capture, for one five-paragraph answer.
- J, a by-hand pane (links.case.ts): `resize of the by-hand pane h4242p7-claude: refused (not-ours)`; `resizeCommands` of a terminal running no Claude: `["resize-window","-t","oculus-0e56d5","-x","80","-y","24"]`.

### Each new or changed test, on the unchanged tree and after

Run on a copy of 32350e8c9 (`git archive | tar -x` into `.agents/scratch/base`, the worktree's `node_modules` linked), after the code change. On that copy the new `local-root.ts` resolved to the worktree's module and `LOCAL_ROOT` was undefined, so some reds there are for that reason and not the behaviour:

- Red on the base, green after: source.test.ts `refuses a save through the :local root while a key in the text does not read (G3)`, `saves a file outside every root by its absolute path, and makes none there (G2)`, and `refuses a folder / a missing path / a path through a link loop with the 404 of a file that is not there (G2)`; open-files.test.ts `follows a file outside every root under the :local root, as the source route serves it`; file.test.ts `serves a file outside every root by its absolute path under the :local root` (`AssertionError: expected 404 to be 200` at `file.test.ts:81:33`); ops.test.ts the five `refuses %s under the :local root, which it does not serve, and moves nothing (G2)` rows (`AssertionError: expected undefined to be false` at `ops.test.ts:79:32`, the undefined root of the copy, so this red does not show the refusal is new); terminal.test.ts `starts the terminal in the record cwd, with the tool resume command and the title` (`AssertionError: expected [] to deeply equal [ [ 'set-option', '-g', ...(2) ] ]` at `terminal.test.ts:143:61`).
- Green on the base and after, since the base already refuses these: the `:local` rows of lint-route, uris, deck, history, fs and search; file.test's folder, missing and loop rows under `:local` and `has nothing for the :local root on a route that does not serve it`; source.test's `requires the current write token for a :local save (G1)`; open.test's `refuses the file of a :local tab, which the route is not given as a root (G2)`; hooks-server's `refuses a read from another origin before the route, and passes a same-origin one`; terminal.test's G13 row, whose changed line reads the program's word with `lineOf` instead of the start's last word.

## Judgment calls

- "On screen" for G is a grid of the terminal mounted on the page while the page is focused (`document.hasFocus()`, followed on window focus and blur).
- An agent terminal for I is a terminal with `agent !== null` or of an agent kind; its name is the reader's title, else its session's title, else the session id, else the terminal's name.
- The narrow list's accessible name is `rowLabel`, "Cathedra Claude" for the case's terminal, per part I's "it moves into the row's tooltip and the accessible name"; the case line says "Cathedra".
- J clears the pane's history in the same tmux invocation as `resize-window`, and does not reset the screen (`send-keys -R`), since a reset drops the modes a page that attaches is given (G51); Claude redraws every row itself. The modes held through the run above (`1 0 0 0 0` before and after). The settle times: 100 ms for any box change, 400 ms for a width change of a terminal Claude draws in (`grid-repaint.ts` `SETTLE`, `REPAINT_SETTLE`).
- The server reads the renderer at each start: `routes.ts:165` (`claudeRenderer(options.configFor())`), `context.ts:397`, `website.ts` and `terminals-env.ts`; `startTerminal` applies it at `sessions.ts:693-698`.
- G3 under `:local` also covers oculus's own `config/local.yml` by any spelling (`source.ts` `engineLocal`), since only the `:local` root reaches that file from outside the workspace; the brief named a hub's `.oculus/local.yml`.
- The `:local` refusals of a folder, a missing path and a link loop answer the source route's existing 404 `the file is not there`, which the page shows inside the catalogue's `source.cannot_open` (`Cannot open: {0}`). The locate route's 400 `paths must be a list of paths` is an English literal like the other routes' 400s; the page never shows it (`locatePaths` answers null on a refusal).
- A failed `POST /api/hook/shown` is not retried; the next change of the terminals or the records tells the server again.
- The `lsp:` channel refuses a `:local` tab like any root it does not serve.
- The task terminal's error links open on a plain click, as they do now; the path links and OSC 8 links need Cmd+click.
- The palette's path row appears only once the server has answered for the path typed.
- The page reads the tab icon's SVG through `+page.svelte` and hands it to `Workbench` as the `icon` prop, since no `lib` module may import `assets`.

## Visible changes the brief names

- Shift+Enter in a bash grid now types ESC CR, which bash 5.3 ignores: `bash: ["bash-5.3$ echo oneecho two","oneecho two"]`. Before, it submitted the line.
- `focus-events on` is set on the whole tmux server at each start, so Axel's own tmux clients of that server outside oculus get focus events too.
- J's clear drops the pane's earlier output on a width change of a classic Claude, the shell's lines from before `claude` was typed included: `classic before-claude line kept: false`.

## Every host- or user-visible change, before and after

- Shift+Enter in any grid: before CR (submits); after ESC CR (a new line in Claude, Codex and zsh; nothing in bash).
- Settings, Display and keys: a new option "terminal.claude_renderer", `classic` (default) or `fullscreen`; before, every terminal carried `CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN=1`; after, a terminal started under `fullscreen` carries none, the server's and tmux's global environment included.
- Every grid: a path to an existing file in the output is a Cmd+click link (Ctrl+click off macOS) that opens the editor at its line and column; before, only a task's error lines were.
- The editor: a file outside every workspace folder opens read and write under the root `:local` with its absolute path; its tab is the file's name, and the strip's path is the absolute path with the home folder as `~`. New route `POST /api/locate` behind the write token.
- tmux: `focus-events on` for the server oculus starts terminals in (before `off` on Axel's server).
- OSC 8 hyperlinks: before, xterm's own default handler; after, `file://` (empty host or `localhost`) opens in the editor, `http`/`https` in a new tab, on the link modifier; anything else nothing.
- The browser tab's title: before `oculus (2 waiting) | Oculus: ~/<label>`, counting permission prompts; after `(2) Oculus: ~/<label>`, counting an oculus terminal's Claude after a permission prompt or a Stop until its terminal is shown with the page focused, and any other session after a permission prompt.
- The browser tab's icon: before the plain icon always; after, with a count, the icon with the count in a circle of the theme's accent, `9+` above nine.
- The sessions payload: each record gains `waiting`; new route `POST /api/hook/shown` behind the write token.
- Open File...: an absolute or `~/` path gives a first row "Open <path>" or "No file is at <path>".
- Terminal rows and the bar: one name (the reader's title, the session's title, the folder's name, or as now for a task or an app); the kind word moved to the tooltip and the accessible name.
- A width change of a classic Claude: the grid and the pane's history are cleared and Claude repaints once, 400 ms after the width settles; the earlier output is gone.

## Anything in the brief that was wrong or impossible

1. Part G holds two sentences that meet on one session. "It stops counting when ... its terminal is closed or its Claude exits" and "The permission prompts of sessions that run in no oculus terminal keep counting as they do today". Today's rule (`waitingCount`, `selectors.svelte.ts:621-627` on the base) counts every session whose last hook is a permission prompt, live or not. A session whose terminal closed runs in no oculus terminal, so it falls under that rule and stays counted after a permission prompt (closed.case.ts above); after a Stop it stops counting. The options, for Axel:
   - (a) Count a session in no oculus terminal only while it is live (`record.live`). It ends the case above; it changes today's rule for sessions that never ran in oculus, whose stale prompts would no longer count.
   - (b) The server remembers which sessions ran in an oculus terminal (matched at a hook, kept beside the hook state) and the page counts those only by `waiting` while their terminal is there. It keeps today's rule for other sessions as it is; it adds a field to each record of the sessions payload, a wire shape the brief does not name.
   - (c) Leave it: a session whose terminal closed after a permission prompt counts until its hook expires.
   Recommendation: (b), since it keeps both of the brief's sentences; it needs Axel's word on the new record field.
2. Part E after a reload. xterm sends focus reports only once the program asks with mode 1004, and tmux 3.7c keeps no format for that mode: on a private socket a pane that printed `ESC[?1004h ESC[?2004h` changed `bracket_paste_flag=0` to `1` and no other flag in `tmux display-message -a` (the diff above it printed only `bracket_paste_flag`, `window_activity` and `window_name`). A grid that attaches after the ask (a reload, a second page, a popped-out window) therefore sends no focus reports until the program asks again; Claude asks once, at its start. A grid that saw the ask keeps it through a screen sent again (`keptFocus`). The options: (a) put the mode on for a grid of a terminal whose agent is `claude`, since Claude asks for it whenever `focus-events` is on; it guesses for one program and sends nothing to any other. (b) The server reads every pane's output for `ESC[?1004h` and `ESC[?1004l` and hands the mode to an attach with the other modes (G51); it is exact, and needs the server to read output no page asked for. (c) Leave it. Recommendation: (b), as G51 already hands an attach the modes tmux keeps.
3. The brief's verify item 7, `npx vitest run tests/checks/tree tests/checks/source tests/checks/diagrams tests/checks/imports`, runs the tree checks at vitest's default 5 s timeout, at which five of them time out on this machine; the repository runs them with `--testTimeout 0 --hookTimeout 0` (`package.json` `test:checks`), and at that timeout the four files pass (table above).
4. The brief's file `grid/path-links.ts` is at `grid/links/path-links.ts`, since the grid folder held ten items.

## The case programs, source and output

Every file below lived in `.agents/scratch/` and is gone. The vitest ones ran with `nice -n 10 npx vitest run --config .agents/scratch/case.config.ts <file> --reporter=verbose --silent=false`; the node ones with `node .agents/scratch/<file> <socket> ...` on a private socket, the socket's server killed after each. Their outputs are quoted in the sections above.

case.config.ts:

```ts
// Case-run config: the project's vite config with the test files taken from .agents/scratch alone.
import { resolve } from 'node:path';
import base from '../../vite.config.ts';

export default async (env: { command: string; mode: string }) => {
    const config = await (typeof base === 'function' ? (base as (e: unknown) => unknown)(env) : base) as Record<string, any>;
    config.root = resolve(import.meta.dirname, '../..');
    config.test.projects = undefined;
    config.test.include = ['.agents/scratch/**/*.case.ts', '.agents/scratch/**/*.case.svelte.ts'];
    config.test.expect = { requireAssertions: false };
    return config;
};
```

first.case.ts (the unchanged tree; its `gridKeys` call was later changed by the `sed -i` named above, and the text below is the file as it ended):

```ts
import { it } from 'vitest';
import { engineDir, loadConfig, textCatalog } from '$lib/data/sources/config';
import { setCatalog } from '$lib/state/shared/words/text';
setCatalog(textCatalog(loadConfig(engineDir()).config));
import { gridKeys } from '$lib/views/sessions/terminal/grid/grid-keys';
import { windowTitle } from '$lib/shell/panes/workbench-title';
import { terminalTabTitle } from '$lib/state/sessions/terminal/terminal-lists';

function key(type: string, init: Partial<KeyboardEvent>): KeyboardEvent {
    return { type, key: 'Enter', code: 'Enter', shiftKey: false, altKey: false, ctrlKey: false, metaKey: false, isComposing: false, preventDefault() {}, stopPropagation() {}, ...init } as KeyboardEvent;
}

it('first run', () => {
    const handler = gridKeys({ mac: true, finding: () => false, find: () => {}, debugging: () => false } as never);
    for (const [name, event] of [
        ['Shift+Enter keydown', key('keydown', { shiftKey: true })],
        ['Shift+Enter keypress', key('keypress', { shiftKey: true })],
        ['Shift+Enter keyup', key('keyup', { shiftKey: true })],
        ['Shift+Enter keydown composing', key('keydown', { shiftKey: true, isComposing: true })],
        ['Enter keydown', key('keydown', {})],
        ['Alt+Enter keydown', key('keydown', { altKey: true })]
    ] as const) console.log(`gridKeys ${name}: answers ${handler(event)} (true leaves it to xterm)`);
    console.log(`windowTitle(0, 'Claude'): ${windowTitle(0, 'Claude')}`);
    console.log(`windowTitle(2, 'Claude'): ${windowTitle(2, 'Claude')}`);
    const base = { title: '', command: 'zsh', job: null, name: 'oculus-x' };
    console.log(`terminalTabTitle claude: ${terminalTabTitle({ ...base, kind: 'claude' } as never)}`);
    console.log(`terminalTabTitle shell: ${terminalTabTitle({ ...base, kind: 'shell' } as never)}`);
    console.log(`terminalTabTitle renamed: ${terminalTabTitle({ ...base, kind: 'claude', title: 'build' } as never)}`);
});
```

after.case.ts (its `windowTitle` lines pass the label `~/Claude` and print `Oculus: ~/~/Claude`, `(2) Oculus: ~/~/Claude`, `(10) Oculus: ~/~/Claude`, since the title adds the `~/` itself; title.case.ts passes the label as the brief's case does):

```ts
// Case-run program, after the change: prints each unit case's result and asserts nothing.
import { it } from 'vitest';
import { engineDir, loadConfig, textCatalog } from '$lib/data/sources/config';
import { setCatalog } from '$lib/state/shared/words/text';
setCatalog(textCatalog(loadConfig(engineDir()).config));
import { gridKeys } from '$lib/views/sessions/terminal/grid/grid-keys';
import { windowTitle } from '$lib/shell/panes/workbench-title';
import { terminalTabTitle } from '$lib/state/sessions/terminal/terminal-lists';
import { pathsIn } from '$lib/state/sessions/source/locate';
import { terminalChoices } from '$lib/state/sessions/folds';
import { rowLabel, rowTip } from '$lib/views/sessions/terminal/terminal-list';
import { rendererCommand, rendererEnv, claudeRenderer } from '$lib/server/machine/pty/start/renderer';
import { gridSizer, keptFocus } from '$lib/views/sessions/terminal/grid/grid-repaint';

function key(type: string, init: Partial<KeyboardEvent>): KeyboardEvent {
    return { type, key: 'Enter', code: 'Enter', shiftKey: false, altKey: false, ctrlKey: false, metaKey: false, isComposing: false, preventDefault() {}, stopPropagation() {}, ...init } as KeyboardEvent;
}

it('after the change', () => {
    const sent: string[] = [];
    const handler = gridKeys({ mac: true, finding: () => false, find: () => {}, debugging: () => false, type: (d) => sent.push(d) });
    for (const [name, event] of [
        ['Shift+Enter keydown', key('keydown', { shiftKey: true })],
        ['Shift+Enter keypress', key('keypress', { shiftKey: true })],
        ['Shift+Enter keyup', key('keyup', { shiftKey: true })],
        ['Shift+Enter keydown composing', key('keydown', { shiftKey: true, isComposing: true })],
        ['Enter keydown', key('keydown', {})],
        ['Alt+Enter keydown', key('keydown', { altKey: true })]
    ] as const) {
        sent.length = 0;
        const answer = handler(event);
        console.log(`gridKeys ${name}: answers ${answer}, sent ${JSON.stringify(sent)}`);
    }
    console.log(`windowTitle(0, '~/Claude'): ${windowTitle(0, '~/Claude')}`);
    console.log(`windowTitle(2, '~/Claude'): ${windowTitle(2, '~/Claude')}`);
    console.log(`windowTitle(10, '~/Claude'): ${windowTitle(10, '~/Claude')}`);

    for (const line of [
        'see src/lib/views/sessions/terminal/grid/grid-keys.ts:12',
        '/Users/x/worktree/README.md:7',
        '/private/tmp/outside/notes.md:3:5',
        '~/data/README.md',
        'src/does/not/exist.ts:4',
        'src/x.ts:3:1: error TS2304',
        'https://example.com/a/b.md and user@host:/x',
        'plain words, no path here'
    ]) console.log(`pathsIn ${JSON.stringify(line)}: ${JSON.stringify(pathsIn(line).map((r) => [r.path, r.line ?? null, r.column ?? null]))}`);

    const base = { name: 'oculus-x', command: 'zsh', pid: 0, foreign: false, resumes: null, title: '', icon: null, color: null, task: null, exit: null, job: null, app: '', agent: null };
    const choices = terminalChoices(
        [
            { ...base, id: 'c1c1c1c1', kind: 'claude', cwd: '/w/cathedra', agent: { tool: 'claude', pid: 201 } },
            { ...base, id: 'c2c2c2c2', kind: 'claude', cwd: '/w/cathedra', title: 'build', agent: { tool: 'claude', pid: 202 } },
            { ...base, id: 'c3c3c3c3', kind: 'shell', cwd: '/Users/x/workspace/oculus' },
            { ...base, id: 'c4c4c4c4', kind: 'claude', cwd: '/w', name: '', agent: { tool: 'claude', pid: 204 } },
            { ...base, id: 'c5c5c5c5', kind: 'shell', cwd: '/w/hub', command: 'zsh', job: { name: 'build', hub: 'h' } }
        ] as never,
        [{ id: 'sess-1', title: 'Cathedra', pid: 201, tool: 'claude', cwd: '/w/cathedra', live: true }] as never,
        () => ''
    );
    for (const row of choices) console.log(`terminalChoices ${row.terminal}: label ${JSON.stringify(rowLabel(row))} title ${JSON.stringify(row.title)} word ${JSON.stringify(row.word)} description ${JSON.stringify(row.description)}`);
    console.log(`terminalTabTitle renamed claude: ${terminalTabTitle({ ...base, kind: 'claude', title: 'build' } as never)}`);
    void rowTip;

    // The grid's sizer under a clock the program runs: what a drag, a height change and a zsh grid do.
    const sizerRun = (name: string, widths: number[], heights: number[] | null, repaints: boolean) => {
        let due: (() => void) | null = null;
        let cells = { cols: 100, rows: 40 };
        let proposed = cells;
        let clears = 0;
        const sent: string[] = [];
        const sizer = gridSizer(
            {
                fits: () => true,
                cells: () => cells,
                proposed: () => proposed,
                repaints: () => repaints,
                fit: () => { cells = proposed; },
                clear: () => { clears += 1; },
                settled: () => {},
                send: (cols, rows) => sent.push(`${cols}x${rows}`)
            },
            { set: (run) => { due = run; return 0 as never; }, clear: () => { due = null; } }
        );
        widths.forEach((cols, at) => {
            proposed = { cols, rows: heights?.[at] ?? 40 };
            sizer.changed();
        });
        (due as (() => void) | null)?.();
        console.log(`gridSizer ${name}: clears ${clears}, sizes sent ${JSON.stringify(sent)}`);
    };
    sizerRun('classic Claude, 50 widths in a drag', Array.from({ length: 50 }, (_, i) => 60 + i), null, true);
    sizerRun('classic Claude, height alone', [100, 100], [30, 20], true);
    sizerRun('zsh, width change', [80], null, false);
    const focusWrites: string[] = [];
    const grid = { modes: { sendFocusMode: true }, write: (d: string) => focusWrites.push(d) };
    const after = keptFocus(grid);
    grid.modes.sendFocusMode = false;
    after();
    console.log(`keptFocus after a reset of a grid with mode 1004: writes ${JSON.stringify(focusWrites)}`);

    for (const value of [undefined, 'classic', 'fullscreen', 'wide']) {
        const read = claudeRenderer(value === undefined ? {} : { terminal: { claude_renderer: value } });
        console.log(`renderer ${String(value)}: read ${read}, env ${JSON.stringify(rendererEnv(read))}, command ${JSON.stringify(rendererCommand(['claude'], read))}`);
    }
});
```

rerun.case.ts:

```ts
// @vitest-environment jsdom
// Case-run program, after the last change: the cases whose helpers are file-local now, read through
// the exported entry points (tabIcon, createHeading, attachLinks). Prints each result, asserts nothing.
import { it } from 'vitest';
import { flushSync } from 'svelte';
import { tabIcon } from '$lib/shell/window/tab-icon';
import favicon from '$lib/assets/favicon.svg';
import faviconText from '$lib/assets/favicon.svg?raw';
import { createHeading } from '$lib/state/sessions/terminal/session/heading.svelte';
import { attachLinks } from '$lib/views/sessions/terminal/grid/links/path-links';

it('rerun after the last change', async () => {
    const icon = { file: favicon, text: faviconText };
    console.log(`tabIcon(0) is the plain icon file: ${tabIcon(icon, 0, '#0078d4') === favicon}`);
    for (const count of [1, 9, 10]) {
        const drawn = decodeURIComponent(tabIcon(icon, count, '#0078d4'));
        console.log(`tabIcon(${count}) badge text: ${/>([^<]*)<\/text>/.exec(drawn)?.[1]}`);
    }

    document.hasFocus = () => true;
    const posted: string[] = [];
    globalThis.fetch = (async (url: string, init: { body: string }) => {
        posted.push(`${url} ${init.body}`);
        return new Response('{}', { status: 200 });
    }) as never;
    const terminals = [
        { id: 'aaaaaaaa', foreign: false, resumes: null, pid: 0, cwd: '/w', agent: { tool: 'claude', pid: 101 } },
        { id: 'bbbbbbbb', foreign: false, resumes: null, pid: 0, cwd: '/w', agent: { tool: 'claude', pid: 102 } }
    ] as never[];
    const rec = (id: string, pid: number, waiting: boolean, hook: unknown) =>
        ({ id, pid, tool: 'claude', cwd: '/w', live: true, waiting, hook }) as never;
    const prompt = { event: 'notification', kind: 'permission_prompt', at: 'now' };
    const stop = { event: 'stop', at: 'now' };
    const idle = { event: 'notification', kind: 'idle_prompt', at: 'now' };
    const rows = [
        ['oculus terminal, prompt, not shown', [rec('s1', 101, true, prompt)], false],
        ['oculus terminal, prompt, shown with the page focused', [rec('s1', 101, true, prompt)], true],
        ['two oculus terminals, prompt and stop, not shown', [rec('s1', 101, true, prompt), rec('s2', 102, true, stop)], false],
        ['oculus terminal shown before (not waiting), then idle_prompt', [rec('s1', 101, false, idle)], false],
        ['no oculus terminal, prompt', [rec('s9', 999, false, prompt)], false],
        ['no oculus terminal, stop', [rec('s9', 999, false, stop)], false]
    ] as const;
    for (const [name, records, shown] of rows) {
        posted.length = 0;
        const payload = { records, workspaces: [{ areas: [{ sessions: records }] }] } as never;
        const heading = createHeading({
            sessions: () => payload,
            terminals: () => terminals,
            writes: { writeToken: () => 'token', renewToken: async () => {} }
        });
        if (shown) heading.showing('aaaaaaaa');
        flushSync();
        await new Promise((done) => setTimeout(done, 0));
        console.log(`createHeading ${name}: count ${heading.count()}, told the server ${JSON.stringify(posted)}`);
    }

    const opened: unknown[] = [];
    const asked: string[][] = [];
    const term = { registerLinkProvider: () => ({ dispose() {} }), options: {} as Record<string, unknown> };
    attachLinks(term as never, {
        mac: true,
        isTask: () => false,
        locate: async (paths: string[]) => {
            asked.push(paths);
            return [{ root: ':local', path: paths[0] }];
        },
        open: (place: unknown) => opened.push(place),
        browse: (url: string) => opened.push(`browse ${url}`),
        now: () => 0
    } as never);
    const handler = term.options.linkHandler as {
        activate: (event: { metaKey: boolean; ctrlKey: boolean }, uri: string) => void;
    };
    for (const uri of [
        'file:///etc/hosts',
        'file://localhost/etc/hosts#L12',
        'file:///a/b.ts:3:4',
        'file://other/etc/hosts',
        'https://example.com',
        'javascript:alert(1)'
    ]) {
        asked.length = 0;
        opened.length = 0;
        handler.activate({ metaKey: true, ctrlKey: false }, uri);
        await new Promise((done) => setTimeout(done, 0));
        console.log(`OSC 8 link ${uri} on Cmd+click: located ${JSON.stringify(asked)}, opened ${JSON.stringify(opened)}`);
    }
    opened.length = 0;
    handler.activate({ metaKey: false, ctrlKey: false }, 'file:///etc/hosts');
    await new Promise((done) => setTimeout(done, 0));
    console.log(`OSC 8 link file:///etc/hosts on a plain click: opened ${JSON.stringify(opened)}`);
});
```

links.case.ts:

```ts
// @vitest-environment jsdom
// Case-run program, after the change: the path links of a real xterm grid (a path wrapped over two
// rows, the requests of repeated hovers, a plain click and Cmd+click, a task's error line), a
// locked grid's Shift+Enter, a by-hand pane's resize, and two grids of one terminal at two widths.
// Prints each result and asserts nothing.
import { it } from 'vitest';
import { Terminal, type ILink, type ILinkProvider } from '@xterm/xterm';
import { attachLinks } from '$lib/views/sessions/terminal/grid/links/path-links';
import { gridKeys } from '$lib/views/sessions/terminal/grid/grid-keys';
import { gridSizer } from '$lib/views/sessions/terminal/grid/grid-repaint';
import { resizeTerminal } from '../../src/lib/server/machine/pty/sessions.ts';
import { resizeCommands } from '../../src/lib/server/machine/pty/panes/resize.ts';

const written = (term: Terminal, data: string) => new Promise<void>((done) => term.write(data, done));
const tick = () => new Promise((done) => setTimeout(done, 0));

function linksAt(provider: ILinkProvider, y: number): Promise<ILink[] | undefined> {
    return new Promise((done) => provider.provideLinks(y, done));
}

it('links, lock, by-hand and two grids', async () => {
    const term = new Terminal({ cols: 30, rows: 8, allowProposedApi: true });
    const providers: ILinkProvider[] = [];
    const register = term.registerLinkProvider.bind(term);
    term.registerLinkProvider = (provider) => {
        providers.push(provider);
        return register(provider);
    };
    let task = false;
    const asked: string[][] = [];
    const opened: unknown[] = [];
    const errorOpens: unknown[] = [];
    let clock = 0;
    attachLinks(term, {
        mac: true,
        isTask: () => task,
        errorFile: async (file) => ({ repo: 'repo', path: file }),
        openAt: (repo, path, line) => errorOpens.push({ repo, path, line }),
        locate: async (paths) => {
            asked.push(paths);
            return paths.map((path) =>
                path.includes('missing') ? { error: 'missing' as const } : { root: 'ws', path }
            );
        },
        open: (place) => opened.push(place),
        browse: () => {},
        now: () => clock
    });
    const [errors, paths] = providers;

    // A path of 40 characters in a 30-column grid: xterm wraps it over rows 1 and 2.
    await written(term, 'see src/lib/views/a-long-name-file.ts:12\r\n');
    const row1 = await linksAt(paths, 1);
    const row2 = await linksAt(paths, 2);
    const show = (links: ILink[] | undefined) =>
        JSON.stringify((links ?? []).map((link) => [link.text, link.range.start, link.range.end]));
    console.log(`wrapped path: row 1 links ${show(row1)}; row 2 links ${show(row2)}; requests ${asked.length}`);

    asked.length = 0;
    await written(term, 'a.ts b.ts missing.ts\r\n');
    for (let frame = 0; frame < 60; frame += 1) {
        clock += 16;
        await linksAt(paths, 3);
    }
    console.log(`hovering one line with three candidate paths for 60 frames (960 ms): requests ${asked.length} ${JSON.stringify(asked)}`);
    const three = await linksAt(paths, 3);
    console.log(`links on that line: ${show(three)}`);

    opened.length = 0;
    three?.[0].activate({ metaKey: false, ctrlKey: false } as MouseEvent, three[0].text);
    console.log(`plain click on a path link: opened ${JSON.stringify(opened)}`);
    row1?.[0].activate({ metaKey: true, ctrlKey: false } as MouseEvent, row1[0].text);
    console.log(`Cmd+click on the wrapped path link: opened ${JSON.stringify(opened)}`);

    task = true;
    opened.length = 0;
    await written(term, 'src/x.ts:3:1: error TS2304\r\n');
    const errorLine = await linksAt(errors, 4);
    const pathLine = await linksAt(paths, 4);
    console.log(`task error line: error links ${show(errorLine)}; path links ${show(pathLine)}`);
    errorLine?.[0].activate({ metaKey: false, ctrlKey: false } as MouseEvent, errorLine[0].text);
    console.log(`click on the error link: error opens ${JSON.stringify(errorOpens)}, path opens ${JSON.stringify(opened)}`);

    for (const locked of [false, true]) {
        const grid = new Terminal({ cols: 30, rows: 4, disableStdin: locked });
        const sent: string[] = [];
        grid.onData((data) => sent.push(data));
        const keys = gridKeys({
            mac: true,
            finding: () => false,
            find: () => {},
            debugging: () => false,
            type: (data) => grid.input(data, true)
        });
        keys({ type: 'keydown', key: 'Enter', shiftKey: true, altKey: false, ctrlKey: false, metaKey: false, isComposing: false, preventDefault() {} } as KeyboardEvent);
        console.log(`Shift+Enter in a grid ${locked ? 'of a locked tab' : 'that takes input'}: sent ${JSON.stringify(sent)}`);
    }

    for (const id of ['h4242p7-claude']) {
        try {
            await resizeTerminal(id, 80, 24, { run: async (args) => { console.log(`ran ${args.join(' ')}`); return ''; } }, true);
            console.log(`resize of the by-hand pane ${id}: ran`);
        } catch (error) {
            console.log(`resize of the by-hand pane ${id}: refused (${(error as Error).message})`);
        }
    }
    const plain = await resizeCommands('0e56d5', { cols: 80, rows: 24 }, false, async () => '100 0');
    console.log(`resizeCommands of a terminal running no Claude: ${JSON.stringify(plain)}`);

    // Two grids of one terminal at 90 and 120 columns: the server answers the pane's width as
    // whichever grid sent last, and neither grid's box changes from the other's send.
    const sentSizes: string[] = [];
    let paneWidth = 100;
    const grids = [90, 120].map((width) => {
        let cells = { cols: 100, rows: 40 };
        let clears = 0;
        let due: (() => void) | null = null;
        const sizer = gridSizer(
            {
                fits: () => true,
                cells: () => cells,
                proposed: () => ({ cols: width, rows: 40 }),
                repaints: () => true,
                fit: () => { cells = { cols: width, rows: 40 }; },
                clear: () => { clears += 1; },
                settled: () => {},
                send: (cols, rows) => { sentSizes.push(`${cols}x${rows}`); paneWidth = cols; }
            },
            { set: (run) => { due = run; return 0 as never; }, clear: () => { due = null; } }
        );
        return { sizer, clears: () => clears, run: () => { const next = due; due = null; next?.(); }, pending: () => due !== null };
    });
    for (const grid of grids) grid.sizer.changed();
    for (let round = 0; round < 5; round += 1) for (const grid of grids) grid.run();
    console.log(`two grids at 90 and 120 columns: clears ${grids.map((g) => g.clears()).join(' and ')}, sizes sent ${JSON.stringify(sentSizes)}, pane width ${paneWidth}, timers left ${grids.filter((g) => g.pending()).length}`);
});
```

pathrow.case.svelte.ts:

```ts
// @vitest-environment jsdom
// Case-run program for part H, after the change: the search mode's rows for a pasted path through
// createPathRow, with `locate` answering as the server answered locatecase.ts's paths. Prints the
// rows and the selection, asserts nothing.
import { it } from 'vitest';
import { flushSync } from 'svelte';
import { engineDir, loadConfig, textCatalog } from '$lib/data/sources/config';
import { setCatalog } from '$lib/state/shared/words/text';
import { createPathRow } from '$lib/shell/keys/lists/files/path-row.svelte';

setCatalog(textCatalog(loadConfig(engineDir()).config));

const answers: Record<string, { root: string; path: string } | { error: string }> = {
    '/private/tmp/scratch/notes.md': { root: ':local', path: '/private/tmp/scratch/notes.md' },
    '/no/such/file': { error: 'missing' },
    '/private/tmp/scratch': { error: 'folder' },
    '/Users/x/ws/README.md': { root: 'ws', path: 'README.md' }
};

it('the path row', async () => {
    for (const query of [...Object.keys(answers), 'grid keys']) {
        let chosen = '';
        const asked: string[][] = [];
        const cleanup = $effect.root(() => {
            const row = createPathRow({
                query: () => query,
                active: () => true,
                locate: async (paths) => {
                    asked.push([...paths]);
                    return paths.map((path) => answers[path]);
                },
                select: (value) => (chosen = value),
                ranked: () => [{ item: { id: 'search:grid-keys.ts', label: 'grid-keys.ts' }, title: [] } as never]
            });
            setTimeout(() => {
                flushSync();
                const rows = row.matches.map((match) => ({
                    id: match.item.id,
                    label: match.item.label,
                    disabled: (match.item as { disabled?: boolean }).disabled ?? false,
                    state: (match.item as { state?: unknown }).state ?? null
                }));
                console.log(`query ${JSON.stringify(query)}: asked ${JSON.stringify(asked)}, rows ${JSON.stringify(rows)}, selected ${JSON.stringify(chosen)}`);
            }, 5);
        });
        flushSync();
        await new Promise((done) => setTimeout(done, 20));
        cleanup();
    }
});
```

title.case.ts:

```ts
// Case-run program, after the change: the window title for a label as the brief's case writes it.
import { it } from 'vitest';
import { engineDir, loadConfig, textCatalog } from '$lib/data/sources/config';
import { setCatalog } from '$lib/state/shared/words/text';
import { windowTitle } from '$lib/shell/panes/workbench-title';

setCatalog(textCatalog(loadConfig(engineDir()).config));

it('the window title', () => {
    for (const count of [0, 1, 2, 10]) console.log(`windowTitle(${count}, 'Claude'): ${windowTitle(count, 'Claude')}`);
});
```

wide.case.ts:

```ts
// Case-run program, after the change: `terminal.claude_renderer: wide` in a workspace file, read by
// loadConfig as the Settings view reads its findings, and the renderer the server reads from it.
import { it } from 'vitest';
import { engineDir, loadConfig } from '../../src/lib/data/sources/config.ts';
import { claudeRenderer } from '../../src/lib/server/machine/pty/start/renderer.ts';

it('a renderer value that is neither word', () => {
    for (const value of ['wide', 'fullscreen']) {
        const text = `folders: []\nsettings:\n  terminal: { claude_renderer: ${value} }\n`;
        const read = loadConfig(engineDir(), { workspace: { file: '/scratch/hub/.oculus/workspaces/main.yml', text } });
        const terminal = read.config.terminal as Record<string, unknown>;
        console.log(`claude_renderer: ${value}: findings ${JSON.stringify(read.findings.map((one) => `${one.key}: ${one.message}`))}; merged value ${JSON.stringify(terminal.claude_renderer)}; the server reads ${claudeRenderer(read.config)}`);
    }
});
```

closed.case.ts:

```ts
// @vitest-environment jsdom
// Case-run program, after the change: a counted session whose terminal is closed, or whose Claude
// exits, through createHeading. Prints the count, asserts nothing.
import { it } from 'vitest';
import { flushSync } from 'svelte';
import { createHeading } from '$lib/state/sessions/terminal/session/heading.svelte';

it('a counted session whose terminal goes', () => {
    document.hasFocus = () => true;
    const open = [{ id: 'aaaaaaaa', foreign: false, resumes: null, pid: 0, cwd: '/w', agent: { tool: 'claude', pid: 101 } }];
    const exited = [{ id: 'aaaaaaaa', foreign: false, resumes: null, pid: 0, cwd: '/w', agent: null }];
    for (const [hookName, hook] of [
        ['permission_prompt', { event: 'notification', kind: 'permission_prompt', at: 'now' }],
        ['Stop', { event: 'stop', at: 'now' }]
    ] as const) {
        for (const [when, terminals, live] of [
            ['its terminal open', open, true],
            ['its terminal closed', [], false],
            ['its Claude exited, the shell left', exited, false]
        ] as const) {
            const record = { id: 's1', pid: 101, tool: 'claude', cwd: '/w', live, waiting: true, hook };
            const payload = { records: [record], workspaces: [{ areas: [{ sessions: [record] }] }] } as never;
            const heading = createHeading({
                sessions: () => payload,
                terminals: () => terminals as never,
                writes: { writeToken: () => 'token', renewToken: async () => {} }
            });
            flushSync();
            console.log(`a session counted after a ${hookName}, ${when}: count ${heading.count()}`);
        }
    }
});
```

envcase.ts (run as `node .agents/scratch/envcase.ts <e.sock> <none|classic|fullscreen> <out file>`, plus `env -u CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN` for the server started without the variable; the out file is the program's whole environment, read for the one variable and deleted, never quoted):

```ts
// Case-run program for part B: start a shell terminal through startTerminal on a private tmux
// socket and print whether its environment, and its program, see the renderer variable.
import { startTerminal, stopTerminal } from '../../src/lib/server/machine/pty/sessions.ts';
import { run } from '../../src/lib/server/machine/pty/tmux.ts';

const socket = process.argv[2];
const renderer = process.argv[3];
const out = process.argv[4];
const options: Record<string, unknown> = {
    socket,
    credentials: { env: () => [] },
    command: `env > ${out}; sleep 30`
};
if (renderer !== 'none') options.renderer = renderer;
const terminal = await startTerminal(
    { kind: 'shell', cwd: process.cwd(), cols: 80, rows: 24 },
    options as never
);
const env = await run(['show-environment', '-t', `oculus-${terminal.id}`], { socket });
await new Promise((done) => setTimeout(done, 700));
const { readFileSync } = await import('node:fs');
const seen = readFileSync(out, 'utf8').split('\n').filter((l) => l.startsWith('CLAUDE_CODE_DISABLE'));
console.log(`renderer=${renderer} show-environment: ${env.split('\n').filter((l) => l.includes('CLAUDE_CODE_DISABLE')).join(' ') || '(none)'}; program env: ${seen.join(' ') || '(none)'}; focus-events=${(await run(['show', '-g', 'focus-events'], { socket })).trim()}`);
await stopTerminal(terminal.id, { socket });
```

altcase.ts (run as `node .agents/scratch/altcase.ts <f.sock> <renderer> .agents/scratch/cc`):

```ts
// Case-run program for part B: start `claude` through startTerminal under a renderer on a private
// tmux socket, wait for it to draw, and print the pane's alternate_on and the focus line, if any.
import { startTerminal, stopTerminal } from '../../src/lib/server/machine/pty/sessions.ts';
import { run } from '../../src/lib/server/machine/pty/tmux.ts';

const socket = process.argv[2];
const renderer = process.argv[3];
const options: Record<string, unknown> = {
    socket,
    credentials: { env: () => [] },
    command: 'claude',
    renderer
};
const terminal = await startTerminal(
    { kind: 'shell', cwd: process.argv[4], cols: 120, rows: 40 },
    options as never
);
await new Promise((done) => setTimeout(done, 8000));
const target = `oculus-${terminal.id}`;
const alternate = (await run(['display-message', '-p', '-t', target, '#{alternate_on}'], { socket })).trim();
const screen = await run(['capture-pane', '-p', '-t', target], { socket });
const focusLine = screen.split('\n').filter((line) => line.includes('focus-events'));
console.log(`renderer=${renderer} alternate_on=${alternate} focus-events lines=${JSON.stringify(focusLine)} drawn=${screen.includes('Claude Code')}`);
await stopTerminal(terminal.id, { socket });
```

shiftenter.ts (run as `env -u CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN node .agents/scratch/shiftenter.ts <s.sock> .agents/scratch/cc <zsh|bash|claude|codex>`):

```ts
// Case-run program for part A: the bytes the grid now sends for Shift+Enter (ESC CR), typed into a
// terminal through the server's own input path (inputArgs) on a private tmux socket, in zsh, bash,
// Claude and Codex; prints the pane after. Claude's and Codex's prompts are never submitted.
import { inputArgs, startTerminal, stopTerminal } from '../../src/lib/server/machine/pty/sessions.ts';
import { run } from '../../src/lib/server/machine/pty/tmux.ts';

const socket = process.argv[2];
const cwd = process.argv[3];
const program = process.argv[4];
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const terminal = await startTerminal({ kind: 'shell', cwd, cols: 100, rows: 30 }, {
    socket,
    credentials: { env: () => [] },
    command: program
} as never);
const type = async (text: string) => {
    for (const args of inputArgs(terminal.id, new TextEncoder().encode(text))) await run(args, { socket });
};
await wait(program === 'zsh' || program === 'bash' ? 1500 : 9000);
// Codex opens on its update question; the second choice, Skip, is taken first.
if (program === 'codex') {
    await type('\u001b[B\r');
    await wait(5000);
}
if (program === 'zsh' || program === 'bash') await type('echo one\u001b\recho two\r');
else await type('abc\u001b\rdef');
await wait(1500);
const screen = await run(['capture-pane', '-p', '-t', `oculus-${terminal.id}`], { socket });
const kept = screen.split('\n').filter((line) => /one|two|abc|def/.test(line));
console.log(`${program}: ${JSON.stringify(kept)}`);
await stopTerminal(terminal.id, { socket });
```

locatecase.ts (run as `node .agents/scratch/locatecase.ts $PWD/.agents/scratch $PWD`):

```ts
// Case-run program for parts C, D and H: what POST /api/locate answers for the case's paths, over a
// workspace folder `.agents/scratch/ws` and a file outside it under `.agents/scratch/outside`, with
// the token and without it. Prints each answer.
import { mkdirSync, realpathSync, symlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { mintToken } from '../../src/lib/server/core/auth.ts';
import { handleLocate } from '../../src/lib/server/files/source/local-root.ts';
import { TEXT } from '../../tests/server/text.ts';

const scratch = realpathSync(process.argv[2]);
const repo = process.argv[3];
const ws = join(scratch, 'ws');
const outside = join(scratch, 'outside');
mkdirSync(join(ws, 'src'), { recursive: true });
mkdirSync(outside, { recursive: true });
writeFileSync(join(ws, 'README.md'), 'one\ntwo\n');
writeFileSync(join(ws, 'src', 'x.ts'), 'x\n');
writeFileSync(join(outside, 'notes.md'), 'a\nb\nc\n');
try {
    symlinkSync(join(outside, 'loop-b'), join(outside, 'loop-a'));
    symlinkSync(join(outside, 'loop-a'), join(outside, 'loop-b'));
} catch {
    // The loop is there from an earlier run.
}
const roots = [
    { key: 'ws', dir: ws },
    { key: 'repo', dir: repo }
];
const token = mintToken();
const ask = async (paths: string[], sent = token, terminal?: string) => {
    const request = new Request('http://127.0.0.1:8791/api/locate', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-oculus-token': sent },
        body: JSON.stringify({ terminal, paths })
    });
    const folders: Record<string, string> = { t1: repo, t2: ws };
    const response = await handleLocate(request, token, () => TEXT, roots, (id) =>
        Promise.resolve(folders[id] ?? null)
    );
    return `${response.status} ${await response.text()}`;
};
console.log(`relative from the pane's folder (the repository): ${await ask(['src/lib/views/sessions/terminal/grid/grid-keys.ts'], token, 't1')}`);
console.log(`absolute inside the workspace: ${await ask([join(ws, 'README.md')])}`);
console.log(`absolute outside every root: ${await ask([join(outside, 'notes.md')])}`);
roots.pop();
console.log(`absolute outside every root, the workspace being ws alone: ${await ask([join(outside, 'notes.md')])}`);
console.log(`~ path: ${await ask(['~/.zshrc'])}`);
console.log(`missing relative: ${await ask(['src/does/not/exist.ts'], token, 't1')}`);
console.log(`a folder, a missing path, a link loop: ${await ask([outside, join(outside, 'gone.md'), join(outside, 'loop-a')])}`);
console.log(`/etc/hosts (an OSC 8 file link's path): ${await ask(['/etc/hosts'])}`);
console.log(`without the token: ${await ask([join(outside, 'notes.md')], 'stale')}`);
```

The third line of its output, `absolute outside every root: ... {"root":"repo",...}`, is with the repository among the roots, where `.agents/scratch/outside` lies inside it; the next line drops that root.

jcase.sh (the unchanged tree's J run, `sh .agents/scratch/jcase.sh <j.sock> <width> 'Harbour lights'` against a pane `c` running a classic Claude):

```sh
#!/bin/sh
# Case-run program for part J: resize a classic Claude pane with history cleared in the same
# tmux invocation, then print the pane's modes, history size, duplicate count and repaint time.
S=$1; W=$2; KEY=$3
M='#{bracket_paste_flag} #{keypad_cursor_flag} #{mouse_standard_flag} #{mouse_sgr_flag} #{alternate_on}'
start=$(python3 -c 'import time;print(time.time())')
tmux -S "$S" resize-window -t c -x "$W" -y 40 \; clear-history -t c
prev=""; stable=0; last=$start
while [ $stable -lt 10 ]; do
  now=$(tmux -S "$S" capture-pane -p -e -S - -t c | shasum)
  if [ "$now" = "$prev" ]; then stable=$((stable+1)); else stable=0; last=$(python3 -c 'import time;print(time.time())'); fi
  prev=$now; sleep 0.05
done
tmux -S "$S" capture-pane -p -S - -t c > .agents/scratch/jc-$W.txt
echo "w=$W modes=$(tmux -S "$S" display -p -t c "$M") hist=$(tmux -S "$S" display -p -t c '#{history_size}') copies_of_key=$(grep -c "$KEY" .agents/scratch/jc-$W.txt) repaint_ms=$(python3 -c "print(round(($last-$start)*1000))")"
```

jserver.ts (run as `node .agents/scratch/jserver.ts <j.sock> .agents/scratch/cc`; the character `<black circle for record>` stands for the one in the source):

```ts
// Case-run program for part J after the change: a classic Claude started the way Axel's are (a
// shell with the classic variable, `claude` typed), a long answer, then width changes through the
// server's own resizeTerminal; prints per change the history size, the copies of a line of the
// answer, the modes and the time to the end of the repaint. Then the same for a zsh terminal, a
// change of the height alone and a fullscreen Claude.
import { readFileSync } from 'node:fs';
import { resizeTerminal, startTerminal, stopTerminal } from '../../src/lib/server/machine/pty/sessions.ts';
import { run } from '../../src/lib/server/machine/pty/tmux.ts';

const socket = process.argv[2];
const cwd = process.argv[3];
const tmux = (args: string[]) => run(args, { socket });
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const MODES = '#{bracket_paste_flag} #{keypad_cursor_flag} #{mouse_standard_flag} #{mouse_sgr_flag} #{alternate_on}';

async function settled(target: string, start: number): Promise<number> {
    let last = start;
    let before = '';
    let still = 0;
    while (still < 50) {
        const now = await tmux(['capture-pane', '-p', '-e', '-S', '-', '-t', target]);
        if (now === before) still += 1;
        else {
            still = 0;
            last = Date.now();
        }
        before = now;
        await wait(20);
    }
    return last - start;
}

async function report(name: string, target: string, key: string, change: () => Promise<void>) {
    const start = Date.now();
    await change();
    const repaint = await settled(target, start);
    const all = await tmux(['capture-pane', '-p', '-S', '-', '-t', target]);
    const copies = all.split('\n').filter((line) => line.trim().startsWith(key)).length;
    const hist = (await tmux(['display-message', '-p', '-t', target, '#{history_size}'])).trim();
    const modes = (await tmux(['display-message', '-p', '-t', target, MODES])).trim();
    console.log(`${name}: hist=${hist} copies_of_key=${copies} modes=${modes} repaint_ms=${repaint}`);
}

async function claudeIn(renderer: 'classic' | 'fullscreen') {
    const terminal = await startTerminal({ kind: 'shell', cwd, cols: 100, rows: 40 }, {
        socket,
        credentials: { env: () => [] },
        renderer,
        command: 'zsh'
    } as never);
    const target = `oculus-${terminal.id}`;
    await wait(1500);
    await tmux(['send-keys', '-t', target, 'echo before-claude', 'Enter']);
    await tmux(['send-keys', '-t', target, 'claude', 'Enter']);
    await wait(8000);
    return { id: terminal.id, target };
}

const prompt = 'Write five paragraphs of about sixty words each about the sea, the last one starting with the words Harbour lights. Use no tools and no markdown.';
const classic = await claudeIn('classic');
await tmux(['send-keys', '-t', classic.target, '-l', prompt]);
await tmux(['send-keys', '-t', classic.target, 'Enter']);
await wait(40000);
const key = 'Harbour lights';
console.log(`classic before: alternate_on=${(await tmux(['display-message', '-p', '-t', classic.target, '#{alternate_on}'])).trim()} copies_of_key=${(await tmux(['capture-pane', '-p', '-S', '-', '-t', classic.target])).split('\n').filter((l) => l.trim().startsWith(key)).length}`);
for (const cols of [80, 140, 100]) {
    await report(`classic width ${cols}`, classic.target, key, () => resizeTerminal(classic.id, cols, 40, { socket }, true));
}
await report('classic height alone 30', classic.target, key, () => resizeTerminal(classic.id, 100, 30, { socket }, true));
const lastScreen = await tmux(['capture-pane', '-p', '-S', '-', '-t', classic.target]);
console.log(`classic before-claude line kept: ${lastScreen.includes('echo before-claude')}`);
// A three-line paste into the prompt after the repaints, wrapped in the bracketed-paste markers
// as xterm wraps a paste while the pane's bracketed paste mode is on.
const answers = (text: string) => text.split('\n').filter((l) => l.startsWith('<black circle for record>')).length;
const beforePaste = answers(await tmux(['capture-pane', '-p', '-S', '-', '-t', classic.target]));
const pasted = Buffer.from('\u001b[200~pasted-one\npasted-two\npasted-three\u001b[201~');
await tmux(['send-keys', '-t', classic.target, '-H', ...(pasted.toString('hex').match(/../g) ?? [])]);
await wait(4000);
const afterPaste = await tmux(['capture-pane', '-p', '-S', '-', '-t', classic.target]);
const shown = ['pasted-one', 'pasted-two', 'pasted-three'].filter((w) => afterPaste.includes(w));
console.log(`classic three-line paste: lines shown ${JSON.stringify(shown)}, answers before ${beforePaste} after ${answers(afterPaste)}`);
console.log(afterPaste.split('\n').slice(-12).join('\n'));
await stopTerminal(classic.id, { socket });

const shell = await startTerminal({ kind: 'shell', cwd, cols: 100, rows: 40 }, {
    socket,
    credentials: { env: () => [] },
    command: 'zsh'
} as never);
const shellTarget = `oculus-${shell.id}`;
await wait(1500);
await tmux(['send-keys', '-t', shellTarget, 'for i in $(seq 1 120); do echo line-$i; done', 'Enter']);
await wait(1500);
await report('zsh width 70', shellTarget, 'line-1', () => resizeTerminal(shell.id, 70, 40, { socket }, false));
await stopTerminal(shell.id, { socket });

const full = await claudeIn('fullscreen');
await report('fullscreen width 80', full.target, 'Claude Code', () => resizeTerminal(full.id, 80, 40, { socket }, true));
await stopTerminal(full.id, { socket });
void readFileSync;
```

The `answers before 0 after 0` count of jserver.ts was already 0 before the paste, so it does not show whether the paste was submitted, and why it read 0 is not verified. The paste result rests on the screen jserver.ts printed after it: the last answer's `Worked for 17s` line, then the prompt box holding `pasted-one`, `  pasted-two`, `  pasted-three` between its two rules, and no answer after it.

# Repair round 1

Every item of `.scratch/migration/agents/briefs/O203-round-1.md` is built. Not done in this round: nothing. The look's cases of the first line stay the look's.

## The items

| Item | What is built | Proof |
| --- | --- | --- |
| 1, S1 | The hook store keeps which sessions with an event were found in an oculus terminal (`HookStore.markTerminals`, `ranInTerminal`), marked by the rules the page links by, moved for that to the data layer (`data/model/machine/session-link.ts`, re-exported from `data/model/index.ts`). Every payload carries it on the record as `ranInTerminal`, beside `waiting`: the rescan (`changes.ts` `Scanned.payload`, through `hookFields`), `sessions()` (`mergeHooks` with the terminals) and a hook's republish (`root/hooks.ts`). The rescan now sets `waiting` too, which it dropped before this round's fix (`carries` compares the whole record). The page (`heading.svelte.ts`) counts a session in an oculus terminal, or marked as one, only while it is `waiting`, live, its terminal listed and not seen; it never falls back to the rule of a session in none. A session never in one counts while its last hook is a permission prompt. | closed.case.ts, below: `1, 0, 0` after a permission prompt and after a Stop (terminal open, closed, Claude exited); `1` and `0` for a session never in a terminal. tests/server/sessions/hooks.test.ts and tests/state/sessions/terminal/heading.client.test.ts (item 5). |
| 2, S2 | The channel reads every chunk of an attached tmux pane's output for `ESC [ ? ... 1004 h/l` (a sequence cut across chunks carried, `panes/focus-mode.ts` `focusModeIn`) and keeps the last one on the pane as the user option `@oculus_focus` (`set-option -p`, in the terminal's command chain, so an attach after it reads it). `capture.ts` `PANE_MODES` reads it first, through `#{?@oculus_focus,1,0}` (`FOCUS_FLAG`), and hands `ESC[?1004h` to an attaching grid after the screen with the other modes. `keptFocus`, its type, its constant, its head paragraph in grid-repaint.ts and its call and comment in TerminalGrid.svelte are removed: a screen sent again now carries the mode itself. | focus.case.ts, below, on a private socket: second page and a page of a new server both end `<ESC>[2;15H<ESC>[?1004h`; after `ESC[?1004l` the option reads `0` and the screen carries no 1004. channel.test.ts rows `focus reporting kept on the pane`, `... reset on the pane`, and `keeps each set and reset on the pane once, a sequence cut across chunks read whole`, `keeps nothing for output with no set or reset of mode 1004`. |
| 3, S3 | A `:local` path that holds no file is refused with a word: `is_folder`, `not_a_file` (a socket, a pipe), `missing`, `link_loop` (`files.ts` `noLocalFile`, by `statSync(realpathSync(...))`). The file route answers `{ error: <word> }` with its 404 (`nothingServed`), the source route `{ ok: false, error: <word> }` (a save of a missing path with a base still answers `changed`, as under any root), the source info route the word for a missing `:local` file. The page shows each through `source.cannot_open` with the catalogue sentence (`refusalSentence`: `files.refused_is_folder`, `files.refused_not_a_file`, `files.refused_link_loop`, the existing `missing` one), on open (`draft.ts` `loadSource` reads the word from the body) and on save (`source.svelte.ts`). The words join `OPS_REFUSALS`; the app tool's `WORDS` map (writes.ts) gives each `denied`, as for the other words its writer never meets. The workspace roots' refusals are unchanged: a missing path under a workspace root is a 404 with no body (file.test.ts `answers a missing path under a workspace root with no body`). | source.test.ts and file.test.ts G2 rows, green (item 6 lists the changed lines). |
| 4, S4 | The unchanged tree's runs of every case S4 lists. | Section "The cases' first run", the bullet "Run in repair round 1". |
| 5, S8, P1 | tests/server/sessions/hooks.test.ts (11 cases): a permission prompt and a Stop mark the record waiting in the store and the published payload; an `idle_prompt` after either leaves it; `POST /api/hook/shown` with the token clears it in both; with no token or a stale one it is refused 403 and nothing is published; a hook while the terminal is listed marks `ranInTerminal`, one with no terminal does not; a rescan after the terminal closed or the Claude exited keeps `waiting` and `ranInTerminal`. tests/state/sessions/terminal/heading.client.test.ts (4 cases): the count `1` then `0`, `0` for a session that ran in an oculus terminal after either hook, and `1` / `0` for a session never in one. The false sentence of "Every case after the change" is corrected in place. | Runs below, on the unchanged tree and after. |
| 6, P2 | The edited existing assertions. | Section "Edited existing assertions" below. |
| 7, St1 | Palette.svelte's head comment paragraphs and the `choose` doc are the base's text again, word for word, with the moved paths named, and a paragraph for the search mode's path row. The file is 513 lines: the file names (`createFileNames` and its asking effect) moved into `lists/files/file-list.svelte.ts`, and the second list's and the task hub's first-row selection into `lists/mode-lists.svelte.ts`, each with its head comment extended; no comment was shortened. | `wc -l src/lib/shell/keys/Palette.svelte`: `513`. |
| 8, St2, St3 | heading.svelte.ts:2 names `shell/window/tab-icon.ts`; locate.ts:3-4 names `shell/keys/lists/files/path-row.svelte.ts, through the terminals store's locate`. | `sed -n 2p` and `sed -n 1,4p` of the two files, quoted in the check list. |
| 9, St4 | heading.svelte.ts's head says what the count does, with no comparison to an earlier state. | The history-word grep below. |
| 10, St5 | tab-icon.ts has no colour of its own: `tabIcon(icon, count, colours)` draws the circle in `fill`, its ring in `ring` and the count in `text`, and answers the plain icon when any of the three is not a usable colour. Workbench.svelte reads `--accent`, `--bg` and `--on-accent` (tokens.css, `--on-accent` derived for each theme) off `document.body`. | `grep -nE "#[0-9a-fA-F]{3,8}\b|rgb\(|white|black" src/lib/shell/window/tab-icon.ts` prints only line 26, the doc of `safeColour` naming the forms it accepts. |
| 11, St6 | folds.ts's `terminalChoices` doc rewrapped whole; its lines are 84 to 100 columns. | `awk` of the line lengths, all at most 100. |
| 12, B1 | The heading counts a terminal as on screen only while a grid of it is mounted, its Terminal tab is the front tab of its pane (`useShown()` of the tab, handed by TerminalGrid.svelte to `subscribePty` and by the terminals store to `heading.showing`), the document is visible (`visibilitychange`) and the page focused. | onscreen.case.ts, below: before, a grid in a background tab: `count 0, told the server ["s1"]`; after: `count 1, told the server []`; the front tab `count 0, told ["s1"]` both; the front tab of a hidden document: before `count 0, told ["s1"]`, after `count 1, told []`. |
| 13, B2 | Report only. Open File... (the pane strip, pane-view.ts:548 `deps.openPalette('')`) and Cmd-K (workbench-keys.svelte.ts:152 `options.openPalette('')`) open the same palette with no prefix and `files` false, which `modeOf` reads as `search`; the same lines at pane-view.ts:547 and workbench-keys.svelte.ts:152 on the base. Before: both opened the search mode, and a typed path gave the search's rows alone (the base has no path row). After: both open the search mode, and its first row is the path row. | base.case.ts and rows.case.ts: `palette mode for Open File... ... with "grid keys" typed: search`, the same for Cmd-K, `files` for Go to File, on the base and after. |
| 14 | Report only. `TerminalOptions` of `pty/routes.ts` gains `listed` (routes.ts:136-140), which the resize action reads (routes.ts:544) to pass `claude` to `resizeTerminal` for J's resize through the endpoint; B's renderer is put on the options by `wrapped` (`renderer: options.renderer ?? claudeRenderer(...)`) and does not read or set `listed`. J clears the pane's history in the resize's own tmux invocation (`panes/resize.ts:39`, `[...plain, ';', 'clear-history', '-t', target]`) and leaves the screen to Claude's own erase, since `send-keys -R` drops the G51 modes (resize.ts:21). The run that shows one copy after each width change is jserver.ts's (section "Every case after the change", J): `classic width 80: ... copies_of_key=1`, `classic width 140: ... copies_of_key=1`, `classic width 100: ... copies_of_key=1`; its output is from 18:07:58 and the files it runs last changed at 17:26:53 (sessions.ts) and 17:27:01 (resize.ts): `ls -l -D '%F %T'` in this round prints the same two times. | |

The sections above that this round makes false: the first line (rewritten); "Every case after the change", row "E, the mode after a screen is sent again" (`keptFocus` is gone, item 2 replaces it); "Judgment calls", the first row ("on screen" is item 12's rule now); "Anything in the brief that was wrong or impossible", items 1 and 2 (built as items 1 and 2 of this round).

## Edited existing assertions

Every changed line of a test that is in the unchanged tree, from `git diff -U0 32350e8c9 -- tests`:

| Line | Before | After |
| --- | --- | --- |
| tests/routes/sessions/terminal.test.ts:90 | `expect(starts().map((args) => args.at(-1))).toEqual(["'/opt/a b/claude'", "'/opt/codex'"]);` | `expect(starts().map((args) => lineOf(args).at(-1))).toEqual([` `"'/opt/a b/claude'",` `"'/opt/codex'"` `]);` (lines 90-93): the start's last word is now the focus-events option, so the program's word is read from its own line. |
| tests/routes/sessions/terminal.test.ts:138 | `// once is not set up by a later call.` | `// once is not set up by a later call; the server's focus-events option rides with them.` |
| tests/routes/sessions/terminal.test.ts:139 | `const set = joinedCommands(started).filter((words) => words[0] === 'set-option');` | `const joined = joinedCommands(started).filter((words) => words[0] === 'set-option');` and `const set = joined.filter((words) => words[1] === '-t');` (lines 139-140), the existing assertion on `set` unchanged |
| tests/routes/sessions/terminal.test.ts:143-145 | (none) | `expect(joined.filter((words) => words[1] === '-g')).toEqual([['set-option', '-g', 'focus-events', 'on']]);`, added |
| tests/server/files/search.test.ts:44-52 | one `runSearch(ROOTS, query({ root: 'elsewhere' }), ...)` and `expect(outcome).toEqual({ ok: false, refused: 'unknown_root' });` | the same call and assertion in `for (const root of ['elsewhere', ':local'])`, the assertion `expect(outcome, root).toEqual({ ok: false, refused: 'unknown_root' });` (lines 44-55) |
| tests/routes/files/file.test.ts:48-53 | `it.each([['a path that climbs out of the root', manual, 'docs', '../../etc/passwd']])('has nothing for %s', ...)` with `expect(serveFile(roots(), key, path).status).toBe(404);` | the same `it.each` with a second row `['the :local root on a route that does not serve it', manual, LOCAL_ROOT, '/etc/hosts']`, the assertion unchanged (lines 65-70) |
| tests/server/machine/pty/channel.test.ts:57 | `return format.replace(/#\{(\w+)\}/g, (_, name: string) => known[name] ?? '0') + '\n';` | the same replacement after one for `#{?name,yes,no}`, answered `yes` while the value is `1` (lines 57-64); the helper every attach row reads, no assertion changed; the `it.each` at line 455 gains two rows |
| tests/state/sessions/terminal/reading-tab.test.ts:35 | `} from '../../../../src/lib/state/sessions/terminal/session/session-link.ts';` | `} from '../../../../src/lib/data/model/machine/session-link.ts';` (the module's move, no assertion changed) |
| tests/server/files/ops.test.ts:22 | `import { create, names, spy, world } from './ops-fixture.ts';` | the import gains a name (no assertion changed) |

The other changed test files add lines only (`@@ -N,0 ...` hunks): deck, history, open, source, fs, open-files, uris, lint-route, hooks-server.

## Case programs of this round, source

Each lived in `.agents/scratch/` (the base copy's in `.agents/scratch/base/.agents/scratch/`) and is deleted. The vitest ones ran with `nice -n 10 npx vitest run --config .agents/scratch/case.config.ts <file> --reporter=verbose --silent=false` (case.config.ts as in the first round's section; the base copy's the same with only `*.case.ts`), the others with `npx tsx <file> <socket>`.

closed.case.ts output:

```
in an oculus terminal, after a permission prompt, its terminal open: count 1
in an oculus terminal, after a permission prompt, its terminal closed: count 0
in an oculus terminal, after a permission prompt, its Claude exited, the shell left: count 0
never in an oculus terminal, after a permission prompt: count 1
in an oculus terminal, after a Stop, its terminal open: count 1
in an oculus terminal, after a Stop, its terminal closed: count 0
in an oculus terminal, after a Stop, its Claude exited, the shell left: count 0
never in an oculus terminal, after a Stop: count 0
```

closed.case.ts:

```ts
// @vitest-environment jsdom
// Case-run program, after the change: a session counted in its oculus terminal whose terminal is
// closed, or whose Claude exits, with the records as the server merges them (HookStore and
// mergeHooks) and the count of createHeading. Also a session that never ran in an oculus terminal.
// Prints the count, asserts nothing.
import { it } from 'vitest';
import { flushSync } from 'svelte';
import { createHeading } from '$lib/state/sessions/terminal/session/heading.svelte';
import { HookStore, mergeHooks } from '$lib/server/sessions/stores/hooks';

const NOW = Date.parse('2026-12-05T12:00:00Z');
const AT = '2026-12-05T11:59:00Z';
const open = [{ id: 'aaaaaaaa', foreign: false, resumes: null, pid: 0, cwd: '/w', agent: { tool: 'claude', pid: 101 } }];
const exited = [{ id: 'aaaaaaaa', foreign: false, resumes: null, pid: 0, cwd: '/w', agent: null }];

function count(records: object[], terminals: object[]): number {
    const payload = { records, workspaces: [{ areas: [{ sessions: records }] }], terminals } as never;
    const heading = createHeading({
        sessions: () => payload,
        terminals: () => terminals as never,
        writes: { writeToken: () => 'token', renewToken: async () => {} }
    });
    flushSync();
    return heading.count();
}

it('a counted session whose terminal goes', () => {
    document.hasFocus = () => false;
    for (const [hookName, event] of [
        ['permission prompt', { event: 'notification', kind: 'permission_prompt' }],
        ['Stop', { event: 'stop' }]
    ] as const) {
        const store = new HookStore();
        store.record({ session: 's1', at: AT, ...event });
        const scanned = (live: boolean) => [{ id: 's1', path: '/p/s1', pid: live ? 101 : null, tool: 'claude', cwd: '/w', live }] as never[];
        for (const [when, terminals, live] of [
            ['its terminal open', open, true],
            ['its terminal closed', [], false],
            ['its Claude exited, the shell left', exited, false]
        ] as const) {
            const records = mergeHooks(scanned(live), store, NOW, terminals as never);
            console.log(`in an oculus terminal, after a ${hookName}, ${when}: count ${count(records, terminals as never)}`);
        }
        const other = new HookStore();
        other.record({ session: 's1', at: AT, ...event });
        const never = mergeHooks(scanned(false), other, NOW, [] as never);
        console.log(`never in an oculus terminal, after a ${hookName}: count ${count(never, [])}`);
    }
});
```

focus.case.ts output (run as `npx tsx .agents/scratch/focus.case.ts`, its socket `.agents/scratch/f.sock`; `<ESC>` is the escape character):

```
first page, before the program: "\r\n\r\n\r\n\r\n\r\n\r\n\r\n\r\n\r\n<ESC>[1;9H"
pane option after the set: 1
second page: "\n\r\n\r\n\r\n\r\n<ESC>[2;15H<ESC>[?1004h"
page of a new server: "\n\r\n\r\n\r\n\r\n<ESC>[2;15H<ESC>[?1004h"
pane option after the reset: 0
page after the reset: ".2$ \r\n\r\n\r\n\r\n\r\n\r\n\r\n<ESC>[3;9H"
```

Before the program was written, `tmux display-message -p '[#{@oculus_focus}]'` on a private socket printed `[]`, after `set-option -p ... @oculus_focus 1` `[1]`, and `#{?@oculus_focus,1,0}` printed `0`, `1`, `0` for unset, `1` and `0`.

focus.case.ts:

```ts
// Case for item 2: a Claude-like program sets mode 1004 in a pane a page reads; a second page,
// and a page of a new server (a restart), attaching afterwards are given the mode with the screen.
import { execFileSync } from 'node:child_process';
import { Hub, type Sink } from '../../src/lib/server/core/channels.ts';
import { Terminals, ptyChannel } from '../../src/lib/server/machine/pty/channel.ts';

const SOCKET = new URL('./f.sock', import.meta.url).pathname;
const ID = 'a1b2c3-shell';
const SESSION = `oculus-${ID}`;
const tmux = (...args: string[]): string =>
    execFileSync('tmux', ['-S', SOCKET, ...args], { encoding: 'utf8' });

function page(): { sink: Sink; first: () => string | null } {
    let first: string | null = null;
    return {
        sink: {
            send: (text: string) => {
                const message = JSON.parse(text) as { version: number; payload: { bytes: string } };
                if (message.version === 0 && first === null) {
                    first = Buffer.from(message.payload.bytes, 'base64').toString('latin1');
                }
                return Promise.resolve();
            },
            close: () => undefined
        },
        first: () => first
    };
}

const wait = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));
const ends = (screen: string | null): string =>
    JSON.stringify(screen?.slice(-24) ?? null).replace(/\\u001b/g, '<ESC>');

tmux('new-session', '-d', '-s', SESSION, '-x', '80', '-y', '10', 'sh');
let hub = new Hub();
let held = new Terminals(hub, { tmux: { socket: SOCKET }, poll: 0, idlePoll: 0 });
const one = page();
held.subscribed(one.sink, [ptyChannel(ID)]);
await wait(1500);
console.log('first page, before the program:', ends(one.first()));
tmux('send-keys', '-t', SESSION, "printf 'claude\\033[?1004h'", 'Enter');
await wait(1500);
console.log('pane option after the set:', tmux('show-options', '-p', '-t', SESSION, '-v', '@oculus_focus').trim());
const two = page();
held.subscribed(two.sink, [ptyChannel(ID)]);
await wait(1500);
console.log('second page:', ends(two.first()));
held.close();
hub = new Hub();
held = new Terminals(hub, { tmux: { socket: SOCKET }, poll: 0, idlePoll: 0 });
const three = page();
held.subscribed(three.sink, [ptyChannel(ID)]);
await wait(1500);
console.log('page of a new server:', ends(three.first()));
tmux('send-keys', '-t', SESSION, "printf '\\033[?1004l'", 'Enter');
await wait(1500);
console.log('pane option after the reset:', tmux('show-options', '-p', '-t', SESSION, '-v', '@oculus_focus').trim());
const four = page();
held.subscribed(four.sink, [ptyChannel(ID)]);
await wait(1500);
console.log('page after the reset:', ends(four.first()));
held.close();
tmux('kill-server');
process.exit(0);
```

onscreen.case.ts output:

```
before, grid in a background tab: count 0, told the server ["s1"]
before, grid in the front tab: count 0, told the server ["s1"]
before, grid in the front tab of a hidden document: count 0, told the server ["s1"]
after, grid in a background tab: count 1, told the server []
after, grid in the front tab: count 0, told the server ["s1"]
after, grid in the front tab of a hidden document: count 1, told the server []
```

"before" is heading-before.svelte.ts, the first round's rule for on screen (a grid of the terminal mounted while the page is focused) over the same count; "after" is heading.svelte.ts.

onscreen.case.ts:

```ts
// @vitest-environment jsdom
// Case-run program for B1: a waiting session's terminal has a grid mounted in a background tab, in
// the front tab, and in the front tab of a hidden document, the page focused. Prints the count and
// the sessions this page tells the server it showed. "before" is the first round's rule
// (heading-before.svelte.ts, a mounted grid with the page focused); "after" is heading.svelte.ts.
// Asserts nothing.
import { it } from 'vitest';
import { flushSync } from 'svelte';
import { createHeading } from '$lib/state/sessions/terminal/session/heading.svelte';
import { createHeading as createBefore } from './heading-before.svelte';

const terminals = [{ id: 'aaaaaaaa', foreign: false, resumes: null, pid: 0, cwd: '/w', agent: { tool: 'claude', pid: 101 } }];
const record = { id: 's1', pid: 101, tool: 'claude', cwd: '/w', live: true, waiting: true, ranInTerminal: true, hook: { event: 'stop', at: 'now' } };
const payload = { records: [record], workspaces: [{ areas: [{ sessions: [record] }] }], terminals } as never;

it('a waiting session whose grid is mounted', async () => {
    document.hasFocus = () => true;
    for (const [round, make] of [['before', createBefore], ['after', createHeading]] as const) {
        for (const [where, front, hidden] of [
            ['a background tab', false, false],
            ['the front tab', true, false],
            ['the front tab of a hidden document', true, true]
        ] as const) {
            Object.defineProperty(document, 'visibilityState', { value: hidden ? 'hidden' : 'visible', configurable: true });
            const told: string[] = [];
            globalThis.fetch = (async (_url: string, init: { body: string }) => {
                told.push(...(JSON.parse(init.body) as { sessions: string[] }).sessions);
                return new Response('{}', { status: 200 });
            }) as never;
            const heading = make({
                sessions: () => payload,
                terminals: () => terminals as never,
                writes: { writeToken: () => 'token', renewToken: async () => {} }
            });
            heading.showing('aaaaaaaa', () => front);
            flushSync();
            await new Promise((done) => setTimeout(done, 10));
            console.log(`${round}, grid in ${where}: count ${heading.count()}, told the server ${JSON.stringify(told)}`);
        }
    }
});
```

heading-before.svelte.ts:

```ts
// The step's first-round rule for "on screen", for the "before" rows of onscreen.case.ts: a grid of
// the terminal mounted on the page while the page is focused. The rest is heading.svelte.ts as now.
import { SvelteMap } from 'svelte/reactivity';
import { sessionTerminal } from '$lib/data/model';
import { waitsOnReader } from '$lib/state/sessions/hooks';
import { postWithToken } from '$lib/state/shared/stores/token-post';

export function createHeading(deps: any) {
    const holds = new SvelteMap<symbol, string>();
    let focused = $state(document.hasFocus());
    const telling = new Set<string>();
    const seen = (terminal: string): boolean =>
        focused && [...holds.values()].some((held) => held === terminal);
    const records = (): any[] => deps.sessions()?.records ?? [];
    const grouped = (): any[] =>
        (deps.sessions()?.workspaces ?? []).flatMap((w: any) => w.areas.flatMap((a: any) => a.sessions));
    $effect.root(() => {
        $effect(() => {
            const shown = records().flatMap((record) => {
                if (record.waiting !== true) return [];
                const terminal = sessionTerminal(deps.terminals(), record, records());
                return terminal !== null && seen(terminal.id) ? [record.id] : [];
            }).filter((s: string) => !telling.has(s));
            if (shown.length === 0) return;
            for (const s of shown) telling.add(s);
            void postWithToken('/api/hook/shown', { sessions: shown }, deps.writes).catch(() => undefined);
        });
    });
    return {
        count: (): number =>
            grouped().filter((session) => {
                const terminal = sessionTerminal(deps.terminals(), session, records());
                if (terminal === null) return waitsOnReader(session.hook);
                return session.waiting === true && !seen(terminal.id);
            }).length,
        showing(terminal: string): () => void {
            const key = Symbol(terminal);
            holds.set(key, terminal);
            return () => holds.delete(key);
        }
    };
}
```

rows.case.ts output (after the change; the unchanged tree's output is in "The cases' first run"):

```
palette mode for Open File... (pane strip, openPalette("")) with "grid keys" typed: search
palette mode for Cmd-K (openPalette("")) with "grid keys" typed: search
palette mode for Go to File (menu, openPalette("", true)) with "grid keys" typed: files
terminal row c1c1c1c1: label "Cathedra Claude" title "Cathedra" word "Claude" description "" tip "Cathedra\nClaude\noculus-c1c1c1c1\nCommand: zsh\nFolder: /w/cathedra"
terminal row c2c2c2c2: label "build Claude" title "build" word "Claude" description "" tip "build\nClaude\noculus-x\nCommand: zsh\nFolder: /w/cathedra"
terminal row c3c3c3c3: label "oculus zsh" title "oculus" word "zsh" description "" tip "oculus\nzsh\noculus-x\nCommand: zsh\nFolder: /Users/x/workspace/oculus"
terminal row c5c5c5c5: label "build hub" title "build" word "" description "hub" tip "build\noculus-x\nCommand: zsh\nFolder: /w/hub"
terminal row c6c6c6c6: label "Notes console Notes" title "Notes console" word "" description "Notes" tip "Notes console\nCommand: node\nFolder: /w"
```

The app row's tooltip first read `"Notes console\nNotes console\nCommand: node\nFolder: /w"`: `rowTip` (views/sessions/terminal/terminal-list.ts, part I) wrote the row's title and then `terminalTip`'s name line, the same text for a terminal named by its own name. `rowTip` now leaves the name line out when it equals the row's title; the output above is after that fix. No test file covers `rowTip` (`grep -rln "rowTip" tests` prints nothing); the case is its proof.

rows.case.ts:

```ts
// Case-run program, after the change: the palette's mode for Open File..., Cmd-K and Go to File with
// `grid keys` typed, and the terminal list's rows (label, tooltip) for the same five terminals
// base.case.ts reads on the unchanged tree. Prints each result, asserts nothing.
import { it } from 'vitest';
import { engineDir, loadConfig, textCatalog } from '$lib/data/sources/config';
import { setCatalog } from '$lib/state/shared/words/text';
import { modeOf } from '$lib/state/workbench/palette';
import { terminalChoices } from '$lib/state/sessions/folds';
import { rowLabel, rowTip } from '$lib/views/sessions/terminal/terminal-list';

setCatalog(textCatalog(loadConfig(engineDir()).config));

it('after the change', () => {
    for (const [name, files] of [
        ['Open File... (pane strip, openPalette(""))', false],
        ['Cmd-K (openPalette(""))', false],
        ['Go to File (menu, openPalette("", true))', true]
    ] as const) console.log(`palette mode for ${name} with "grid keys" typed: ${modeOf('grid keys', files)}`);

    const base = { name: 'oculus-x', command: 'zsh', pid: 0, foreign: false, resumes: null, title: '', icon: null, color: null, task: false, exit: null, job: null, app: '', agent: null, byHand: null, created: '' };
    const terminals = [
        { ...base, id: 'c1c1c1c1', kind: 'claude', cwd: '/w/cathedra', name: 'oculus-c1c1c1c1', agent: { tool: 'claude', pid: 201 } },
        { ...base, id: 'c2c2c2c2', kind: 'claude', cwd: '/w/cathedra', title: 'build', agent: { tool: 'claude', pid: 202 } },
        { ...base, id: 'c3c3c3c3', kind: 'shell', cwd: '/Users/x/workspace/oculus' },
        { ...base, id: 'c5c5c5c5', kind: 'shell', cwd: '/w/hub', task: true, job: { name: 'build', hub: 'h' } },
        { ...base, id: 'c6c6c6c6', kind: 'app', name: 'Notes console', cwd: '/w', app: 'notes', command: 'node' }
    ];
    const choices = terminalChoices(
        terminals as never,
        [{ id: 'sess-1', title: 'Cathedra', pid: 201, tool: 'claude', cwd: '/w/cathedra', live: true }] as never,
        (app) => (app === 'notes' ? 'Notes' : '')
    );
    for (const row of choices) {
        const held = terminals.find((one) => one.id === row.terminal);
        console.log(`terminal row ${row.terminal}: label ${JSON.stringify(rowLabel(row))} title ${JSON.stringify(row.title)} word ${JSON.stringify(row.word)} description ${JSON.stringify(row.description)} tip ${JSON.stringify(rowTip(row, held as never))}`);
    }
});
```

base.case.ts (in the base copy, run there with its own case.config.ts):

```ts
// @vitest-environment jsdom
// Case-run program on the unchanged tree (32350e8c9): Shift+Enter in a real xterm grid that takes
// input and in a locked one, `claude_renderer: wide`, the waiting count over a permission prompt and
// a Stop with the terminal open, closed and its Claude exited, the grid's link handlers on an OSC 8
// `file://` link, the palette's mode for Open File... and Cmd-K with `grid keys` typed, and the
// terminal list's rows for a Claude, a renamed Claude, a zsh, a task and an app terminal. Prints
// each result, asserts nothing.
import { it } from 'vitest';
import { Terminal } from '@xterm/xterm';
import { engineDir, loadConfig, textCatalog } from '$lib/data/sources/config';
import { setCatalog } from '$lib/state/shared/words/text';
import { gridKeys } from '$lib/views/sessions/terminal/grid/grid-keys';
import { waitsOnReader } from '$lib/state/workbench/navigation/notice-sources';
import { linkHandler, terminalTip } from '$lib/views/sessions/terminal/terminal-list';
import { buildGrid } from '$lib/views/sessions/terminal/grid/grid-look';
import { modeOf } from '$lib/state/workbench/palette';
import { terminalChoices } from '$lib/state/sessions/folds';

setCatalog(textCatalog(loadConfig(engineDir()).config));

it('the unchanged tree', async () => {
    // jsdom has no matchMedia, which xterm's open asks for the device pixel ratio's changes.
    window.matchMedia = (() => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} })) as never;
    for (const locked of [false, true]) {
        const grid = new Terminal({ cols: 30, rows: 4, disableStdin: locked });
        const host = document.createElement('div');
        document.body.append(host);
        grid.open(host);
        const sent: string[] = [];
        grid.onData((data) => sent.push(data));
        grid.attachCustomKeyEventHandler(
            gridKeys({ mac: true, finding: () => false, find: () => {}, debugging: () => false } as never)
        );
        const area = host.querySelector('textarea') as HTMLTextAreaElement;
        area.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, shiftKey: true, bubbles: true }));
        await new Promise((done) => setTimeout(done, 0));
        console.log(`Shift+Enter in a grid ${locked ? 'of a locked tab' : 'that takes input'}: sent ${JSON.stringify(sent)}`);
        grid.dispose();
    }

    for (const value of ['wide', 'fullscreen']) {
        const text = `folders: []\nsettings:\n  terminal: { claude_renderer: ${value} }\n`;
        const read = loadConfig(engineDir(), { workspace: { file: '/scratch/hub/.oculus/workspaces/main.yml', text } });
        const terminal = read.config.terminal as Record<string, unknown>;
        console.log(`claude_renderer: ${value}: findings ${JSON.stringify(read.findings.map((one) => `${one.key}: ${one.message}`))}; merged value ${JSON.stringify(terminal.claude_renderer)}`);
    }

    // The tab's count (selectors.svelte.ts waitingCount): each grouped session whose hook
    // waitsOnReader. It reads no terminal, so the terminal's state is the row's name alone.
    for (const [name, hook] of [
        ['permission prompt', { event: 'notification', kind: 'permission_prompt', at: 'now' }],
        ['Stop', { event: 'stop', at: 'now' }]
    ] as const) {
        for (const when of ['its terminal open', 'its terminal closed', 'its Claude exited']) {
            const sessions = [{ id: 's1', hook }];
            const count = sessions.filter((session) => waitsOnReader(session.hook as never)).length;
            console.log(`waiting count after a ${name}, ${when}: ${count}`);
        }
    }

    const built = await buildGrid(undefined, {} as never, true);
    console.log(`the grid buildGrid makes has an OSC 8 linkHandler: ${JSON.stringify(built.term.options.linkHandler ?? null)}`);
    const opened: string[] = [];
    const webLinks = linkHandler(true, (url) => opened.push(url));
    for (const uri of ['file:///etc/hosts', 'https://example.com']) {
        opened.length = 0;
        webLinks({ metaKey: true, ctrlKey: false }, uri);
        console.log(`the web links addon's handler, Cmd+click on ${uri}: opened ${JSON.stringify(opened)}`);
    }

    for (const [name, files] of [
        ['Open File... (pane strip, openPalette(""))', false],
        ['Cmd-K (openPalette(""))', false],
        ['Go to File (menu, openPalette("", true))', true]
    ] as const) console.log(`palette mode for ${name} with "grid keys" typed: ${modeOf('grid keys', files)}`);

    const base = { name: 'oculus-x', command: 'zsh', pid: 0, foreign: false, resumes: null, title: '', icon: null, color: null, task: false, exit: null, job: null, app: '', agent: null, byHand: null, created: '' };
    const terminals = [
        { ...base, id: 'c1c1c1c1', kind: 'claude', cwd: '/w/cathedra', name: 'oculus-c1c1c1c1', agent: { tool: 'claude', pid: 201 } },
        { ...base, id: 'c2c2c2c2', kind: 'claude', cwd: '/w/cathedra', title: 'build', agent: { tool: 'claude', pid: 202 } },
        { ...base, id: 'c3c3c3c3', kind: 'shell', cwd: '/Users/x/workspace/oculus' },
        { ...base, id: 'c5c5c5c5', kind: 'shell', cwd: '/w/hub', task: true, job: { name: 'build', hub: 'h' } },
        { ...base, id: 'c6c6c6c6', kind: 'app', name: 'Notes console', cwd: '/w', app: 'notes', command: 'node' }
    ];
    const choices = terminalChoices(
        terminals as never,
        [{ id: 'sess-1', title: 'Cathedra', pid: 201, tool: 'claude', cwd: '/w/cathedra', live: true }] as never,
        (app) => (app === 'notes' ? 'Notes' : '')
    );
    for (const row of choices) {
        const held = terminals.find((one) => one.id === row.terminal);
        console.log(`terminal row ${row.terminal}: label ${JSON.stringify(`${row.title} ${row.description}`)} title ${JSON.stringify(row.title)} description ${JSON.stringify(row.description)} tip ${JSON.stringify(terminalTip(held as never))}`);
    }
});
```

server.case.ts (in the base copy, run as `npx tsx .agents/scratch/server.case.ts <worktree>/.agents/scratch/b.sock`):

```ts
// Case-run program on the unchanged tree (32350e8c9), on a private tmux socket (argv[2]): what the
// grid's Shift+Enter (CR, base.case.ts) does in bash through the server's typing path, a zsh
// pane's width change and height-only change through resizeTerminal, and a resize of a by-hand
// pane. Prints each result, asserts nothing.
import { inputArgs, resizeTerminal } from '../../src/lib/server/machine/pty/sessions.ts';
import { run } from '../../src/lib/server/machine/pty/tmux.ts';

const socket = process.argv[2];
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const tmux = (args: string[]) => run(args, { socket });

await tmux(['new-session', '-d', '-s', 'oculus-0b0b0b-shell', '-x', '80', '-y', '24', 'bash --norc --noprofile']);
await wait(500);
const type = async (text: string) => {
    for (const args of inputArgs('0b0b0b-shell', Buffer.from(text))) await tmux(args);
};
await type('echo one');
await type('\r');
await type('echo two');
await type('\r');
await wait(500);
const bash = (await tmux(['capture-pane', '-p', '-t', 'oculus-0b0b0b-shell'])).split('\n').filter((line) => line.trim() !== '');
console.log(`bash, "echo one", Shift+Enter (CR), "echo two", Enter: ${JSON.stringify(bash)}`);

await tmux(['new-session', '-d', '-s', 'oculus-0e56d5-shell', '-x', '100', '-y', '24', 'zsh -f']);
await wait(500);
await tmux(['send-keys', '-t', 'oculus-0e56d5-shell', 'for i in $(seq 1 120); do echo line-$i; done', 'Enter']);
await wait(800);
const state = async (name: string) => {
    const hist = (await tmux(['display-message', '-p', '-t', 'oculus-0e56d5-shell', '#{history_size} #{pane_width}x#{pane_height}'])).trim();
    const all = await tmux(['capture-pane', '-p', '-J', '-S', '-', '-t', 'oculus-0e56d5-shell']);
    const copies = all.split('\n').filter((line) => line.startsWith('line-1')).length;
    const kept = all.split('\n').filter((line) => /^line-\d+$/.test(line)).length;
    console.log(`zsh ${name}: hist,size=${hist} lines kept=${kept} copies_of_key=${copies}`);
};
await state('before');
await resizeTerminal('0e56d5-shell', 70, 24, { socket });
await wait(500);
await state('width 70');
await resizeTerminal('0e56d5-shell', 70, 30, { socket });
await wait(500);
await state('height alone 30');

try {
    await resizeTerminal('h4242p7-claude', 80, 24, { socket });
    console.log('resize of the by-hand pane h4242p7-claude: ran');
} catch (error) {
    console.log(`resize of the by-hand pane h4242p7-claude: refused (${(error as Error).message})`);
}
await tmux(['kill-server']);
```

## Item 5's tests on the unchanged tree and after

On the base copy (the two test files copied into it with `cp`), `npx vitest run tests/server/sessions/hooks.test.ts tests/state/sessions/terminal/heading.client.test.ts`: all 11 cases of hooks.test.ts red, heading.client.test.ts not loaded:

- `is marked waiting by a permission prompt / a Stop` and `stays waiting after an idle_prompt that follows ...`: `TypeError: into.store.waiting is not a function` at `hooks.test.ts:119:27` and `:130:27`.
- `is cleared by POST /api/hook/shown ...` and `is left waiting by a shown request with no token / a stale token`: `TypeError: handleShown is not a function` at `:138:32` and `:151:32`.
- `is marked so when its hook comes while its terminal is listed`: `AssertionError: expected undefined to be true` at `:162:48`; `is not marked ...`: `expected undefined to be false` at `:168:48`.
- `keeps the mark and waiting through a rescan after its terminal closed / its Claude exited`: `AssertionError: expected { id: 's1', ...(6) } to match object { waiting: true, ranInTerminal: true }` at `:182:37`.
- heading.client.test.ts: `Error: Failed to resolve import "../../../../src/lib/state/sessions/terminal/session/heading.svelte.ts"`, the module the step adds; the base's count is `waitingCount` in selectors.svelte.ts, whose run is in "The cases' first run" (`1, 1, 1` after a permission prompt).

The line numbers are of the files as first written; the two shared builders moved afterwards into tests/fixtures/sessions-fixture.ts (`linkedRecord`, `linkedTerminal`), since tests/checks/tree/duplication.test.ts found the 23 lines held twice. After: hooks.test.ts 11 passed, heading.client.test.ts 4 passed (the run of the fixture's users below).

The rescan's dropped `waiting`: `Scanned.payload` set only `hook`, and its `carries` compared every key against the scanned record with the hook alone swapped, so a rescan published each record without `waiting`, and the heading lost a session waiting on its terminal at the next scan. The two rescan cases of hooks.test.ts read `waiting: true` through `Scanned.payload`; with the first round's `payload` they would read it absent, by reading the code (no run of that tree was made).

## The checks, final tree

Run once on the final tree after `npm run diagrams`; a red line in a file of the step (the duplication check over the two new test files) was fixed and the round run again over what it touched, as the table says.

| Check | Command | Output | Result |
| --- | --- | --- | --- |
| Diagrams | `npm run diagrams` | exit 0; it wrote `docs/diagrams/layers.dot`, `layers.svg`, `layer-data.dot`, `layer-data.svg`, `layer-server.dot`, `layer-server.svg`, `layer-state.dot`, `layer-state.svg`, `layer-ui.dot`, `layer-ui.svg`, `layer-shell.dot`, `layer-shell.svg`, `layer-views.dot`, `layer-views.svg`, `channels.dot`, `channels.svg`, `writes.dot`, `writes.svg`; `git status --porcelain docs` shows changed `channels`, `layer-server`, `layer-shell`, `layer-state`, `layer-views`, `layers` (.dot and .svg) | DONE |
| Prettier | `npx prettier --check --ignore-unknown <103 files>` | `All matched files use Prettier code style!` | DONE |
| ESLint | `npx eslint <the .ts, .js, .svelte files of them>` | nothing, `eslint exit=0` | DONE |
| ASCII gate | spec.md's perl command over the 103 files | nothing, `ascii exit=0` | DONE |
| Check | `npm run check` | `COMPLETED 4710 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`, exit 0 | DONE |
| Tests of the changed modules | `npx vitest run <231 test files importing a changed module or changed themselves> --maxWorkers=4` | `Test Files 1 failed / 230 passed (231)`, `Tests 1 failed / 3513 passed (3514)`; the red one `tests/server/root/watch/settings-watch.test.ts > ... tells settingsWritten of a write in the root's settings file and of no other (G109)`, `expected +0 to be 1` at `:149:25`; neither it nor `server/root/watch` is changed by the step (`git diff --name-only 32350e8c9 \| grep -c "watch/"` prints `0`), it passed in the same set's run of this round before the last comment edits (`231 passed`, `3514 passed`), and run alone three times it printed `Tests 2 passed (2)` each time: a file-watch timing case under the load of the run | DONE, the one red is outside the step |
| Tests after the fixture move | `npx vitest run <the 6 test files that import tests/fixtures/sessions-fixture.ts, the two new ones among them>` | `Test Files 6 passed (6)`, `Tests 76 passed (76)` | DONE |
| Checks | `npx vitest run tests/checks/tree tests/checks/source tests/checks/diagrams tests/checks/imports --testTimeout 0 --hookTimeout 0` | first run `duplication.test.ts > a rule written twice > is not held anywhere under tests`: `tests/server/sessions/hooks.test.ts:36 and tests/state/sessions/terminal/heading.client.test.ts:22 hold the same 23 lines`; after the move into the fixture, and again after the `rowTip` fix: `Test Files 14 passed (14)`, `Tests 156 passed (156)`, exit 0 | DONE |
| Unused exports | `sh utils/unused-exports.sh` against `../migration-O203-base/unused-exports.txt` | `diff` prints nothing, exit 0 (335 lines each, `Unused exports (225)`): the step adds no unused export (`keptFocus` and `FocusGrid` are gone; `hookFields`, `noLocalFile`, `LocalRefusal`, `FOCUS_FLAG`, `focusArgs`, `focusModeIn`, `BadgeColours`, `sessionTerminal`, `terminalSession` each have an importer) | DONE |
| `rowTip` fix | prettier, eslint, the ASCII gate over terminal-list.ts; `npm run check`; the checks above; rows.case.ts | `All matched files use Prettier code style!`; `eslint exit=0`; `ascii exit=0`; `0 ERRORS 0 WARNINGS`; `14 passed`; the app row's tooltip above | DONE |

The history-word grep over this round's added lines (`git diff -U0 32350e8c9 -- <the round's files> \| grep -E "^\+[^+]" \| grep -E "before\|used to\|no longer\|still\|always has been\|always had\|as before\|previously\|the step adds\|after this package lands\|has always"`) and the whole of each new file:

- `server/sessions/stores/hooks.ts` "Called once per rescan, before group() sees the records": runtime order (text of the base, the line rewrapped).
- `heading.svelte.ts` "A hook that came before its terminal's session was known": runtime order.
- `panes/capture.ts` "a Claude that asked for it before tells it": runtime order (the ask comes ahead of the attach).
- `pty/channel.ts` "a `resize` also just before it subscribes": runtime order (text of the base, the paragraph rewrapped).
- `panes/focus-mode.ts:31` "while that may still become a sequence": runtime.
- `tests/server/sessions/hooks.test.ts` "the token of the server before a restart" and the variable `before`: a fixture's value and a count taken ahead of the request.

Head and doc comments of the files this round changed:

| File | Comment | State |
| --- | --- | --- |
| state/sessions/terminal/session/heading.svelte.ts | head, `waitingSessions`, `shownSessions`, `Hold`, `createHeading` | rewritten |
| state/sessions/source/locate.ts | head | rewritten |
| state/sessions/folds.ts | `terminalChoices` | rewrapped, text unchanged |
| shell/window/tab-icon.ts | head, `BadgeColours`, `tabIcon`, `safeColour` | rewritten |
| shell/Workbench.svelte | the heading effect's comment | rewritten |
| shell/keys/Palette.svelte | head, `choose` | the base's text, with the moved paths and a search-mode paragraph |
| shell/keys/lists/files/file-list.svelte.ts, shell/keys/lists/mode-lists.svelte.ts | head | rewritten (a paragraph each) |
| data/file-ops.ts | `OPS_REFUSALS` | rewritten |
| state/shared/answers/answers.ts | `refusalSentence` | still true |
| server/files/files.ts | `LocalRefusal`, `noLocalFile`, `nothingServed`, `serveFile` | rewritten |
| server/files/source/source.ts | head | rewritten |
| state/sessions/source/draft.ts | `loadSource` | still true (the new comment inside it says what the body is read for) |
| state/sessions/source/source.svelte.ts | the save path's new comment | new |
| server/machine/apps/tools/workspace/writes.ts | head, `WORDS` | still true |
| data/model/machine/session-link.ts | head | rewritten (layer, the server's use) |
| server/sessions/stores/hooks.ts | head, `markTerminals`, `ranInTerminal`, `mergeHooks`, `hookFields`, `patchPayload` | rewritten |
| server/sessions/stores/changes.ts | head; `carries`, `Scanned.payload` | head still true; the two rewritten |
| server/sessions/index.ts | `sessions` | still true |
| server/root/hooks.ts | head | rewritten (a sentence) |
| data/model/model-sessions.ts | `ranInTerminal` | new |
| state/sessions/terminals.svelte.ts | `subscribePty` | rewritten |
| views/sessions/terminal/grid/TerminalGrid.svelte | head | still true (it names no focus mode) |
| views/sessions/terminal/grid/grid-repaint.ts | head | rewritten (the `keptFocus` paragraph removed) |
| server/machine/pty/panes/focus-mode.ts | head and every doc | new |
| server/machine/pty/panes/capture.ts | `PANE_MODES` | rewritten |
| server/machine/pty/channel.ts | head (first paragraph), `#focus`, `#followFocus` | rewritten / new |
| views/sessions/terminal/terminal-list.ts | `rowTip` | rewritten |
| tests/fixtures/sessions-fixture.ts | `linkedRecord`, `linkedTerminal` | new |

No document under `docs/` names `keptFocus`, the focus mode, `session-link.ts` or the heading's count (`grep -rn "1004\|focus report\|session-link\|sessionTerminal\|waitingCount\|waiting on the reader" docs README.md`, diagrams aside, prints nothing).

## Files this round changed, with line counts

`wc -l`: locate.ts 99; folds.ts 341; tab-icon.ts 51; Workbench.svelte 487; Palette.svelte 513; lists/files/file-list.svelte.ts 66; lists/mode-lists.svelte.ts 165; data/file-ops.ts 421; answers.ts 185; config/text/views/sources/files.yml 347; server/files/files.ts 225; source/source.ts 372; draft.ts 420; source.svelte.ts 873; apps/tools/workspace/writes.ts 222; data/model/machine/session-link.ts 68 (moved from state/sessions/terminal/session/); data/model/index.ts 875; open-session.ts 150; stores/hooks.ts 331; stores/changes.ts 189; server/sessions/index.ts 83; root/hooks.ts 203; model-sessions.ts 878; heading.svelte.ts 158; terminals.svelte.ts 875; TerminalGrid.svelte 519; grid-repaint.ts 100; panes/focus-mode.ts 49 (new); panes/capture.ts 321; pty/channel.ts 792; terminal-list.ts (views) 782; tests: routes/files/source.test.ts 542, routes/files/file.test.ts 151, server/machine/pty/channel.test.ts 620, server/sessions/hooks.test.ts 182 (new), state/sessions/terminal/heading.client.test.ts 64 (new), state/sessions/terminal/reading-tab.test.ts 322, fixtures/sessions-fixture.ts 182. Each within 880, the components within 520.

Folders a file was added to or moved into (`ls | wc -l`): src/lib/data/model/machine 9; src/lib/server/machine/pty/panes 8; tests/server/sessions 6; tests/state/sessions/terminal 10; and state/sessions/terminal/session, which the move left with 3.

## Edits made by a program

None in the worktree's files this round: every change is an Edit or a Write. The base copy under `.agents/scratch/base` was made with `rsync`, `git show 32350e8c9:<path> > <copy>`, `rm` and `ln -s`, and the two new test files were copied into it with `cp`; it is deleted.

## Judgment calls of this round

- Item 1's record field is `ranInTerminal?: boolean`, set by the server while the session's event lasts (the 24-hour expiry), cleared with the event by `prune`.
- Item 2's mode is kept on the tmux pane (`@oculus_focus`), so it outlives a reload, a second page and a restart of oculus's server; the output is read only while a page reads the terminal (tmux sends a pane's output only to an attached control client), so a program that sets the mode while no page reads its pane is not followed until it sets it again. A pane whose program exits without resetting the mode keeps `1` until the next program writes a set or reset; Claude's own exit was not run here.
- Item 3's words are `is_folder`, `not_a_file`, `link_loop` and the existing `missing`; the app tool's map gives each `denied`.
- Item 12's "on screen" reads the tab's `useShown()`, which is true for a grid outside any tab (a popped-out window).
