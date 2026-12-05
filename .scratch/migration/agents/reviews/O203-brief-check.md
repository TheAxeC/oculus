# Step O203 brief check (on main at 648c35d8e)

Brief read on disk with its uncommitted changes (`git status --short` lists ` M .scratch/migration/agents/briefs/O203.md`, ` M .scratch/migration/orchestrator-state.md`, ` M .scratch/migration/plan.md`). Brief lines below are numbered as in `.scratch/migration/agents/briefs/O203.md` on disk. `plan.md` has no `## Goal` section (`grep -n '^## ' .scratch/migration/plan.md` prints only `## Steps, in execution order`, `## Could run in parallel`, `## Rulings`, `## Agents`, `## Blocked, and by what`; the top says only "Execution ledger for `tools/oculus/DESIGN.md`"). So the goal this step delivers is taken from the step's own title, `plan.md:1815`: "the terminal grid works as a Claude session in VS Code's terminal does", in the ten parts of the line.

## 1. Names

Command: `git grep -n -- "<name>" -- src tests config docs README.md utils bin ':!docs/diagrams'`, run for each of these names: title_waiting, waitingCount, windowTitle, terminalTabTitle, gridKeys, GridKeys, GRID_ENV, CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN, claude_renderer, OCULUS_CONFIG_ROOT, ':local', focus-events, errorLinks, ErrorLinkDeps, clearTerminal, clearGrid, resizeArgs, resizeTerminal, sendResize, waitsOnReader. A second grep, `git grep -n -i 'waiting)\|CLAUDE_CODE\|focus.events\|alternate screen\|title_waiting\|:oculus\|scrollback' -- docs README.md ':!docs/diagrams'`, prints nothing.

These hits fall outside "Paths this step writes":
- `src/routes/+page.svelte:99` (`selectors: { waitingCount, rootsOfRepository }`) and `:359` (`waiting={waitingCount()}`). The change makes these false or stale. Decision 6 allows renaming `waitingCount`, and the new count needs the terminals and the shown set, which `+page.svelte` passes on to `Workbench.svelte`.
- `src/lib/state/workbench/navigation/notice-sources.ts:71-73`, the doc of `waitsOnReader`: "`permission_prompt`, which is what the page's waiting count and the window title count". Part G makes this false, because the window title then also counts a `Stop` of a session in an oculus terminal.
- `src/routes/api/(files)/source/+server.ts:4`: "The roots are the folders of the open workspace and no others". Part D makes this false, because `:local` is served through this route.
- `src/routes/api/(files)/file/[root]/[...path]/+server.ts:6-7`: "The roots are the folders of the open workspace and no others". Part D makes this false for the same reason.
- `OCULUS_CONFIG_ROOT` special cases outside the list: `src/lib/state/sources/fs-transport.ts:356` (`listingUrl`), `src/lib/state/sessions/source/draft.ts:385` (`loadSourceReadonly`), `src/lib/state/system/config/config-files.ts:45`, `src/lib/server/files/workspace/oculus-config.ts:26-34`. None of them becomes false, but a `:local` tab goes through `draft.ts` `loadSourceReadonly` (`sourceInfoUrl(root, path)`), which must answer for `:local`.
- `src/lib/state/workbench/palette.ts:785-788`. `modeOf` returns `'search'` for Open File... (`pane-view.ts:547` calls `openPalette('')` with `files` false), and its rows are built in `Palette.svelte:183-247`. If H's row needs the mode or the rows, `palette.ts` is a file the step needs and is not listed. Not false by itself.
- `tests/server/machine/pty/sessions.test.ts:109` (`resizeTerminal(started.id, 100, 40, options)`). This test file is under G35's Code line (`sessions.ts`). The brief's generic clause covers it, so it is not false.

These hits are inside the list and become false: `sessions.ts:11` ("every start also carries `GRID_ENV`"), `sessions.ts:631` (the doc of `startTerminal`), `terminal-lists.ts:11-12` (the brief names this one), `files.ts` head ("Nothing outside a root is ever served"), and `Terminal.svelte:59`.

Findings:
- 1a. `src/routes/+page.svelte` is not in "Paths this step writes", and G's count reaches `Workbench.svelte` through it.
- 1b. `src/lib/state/workbench/navigation/notice-sources.ts` (its doc at lines 71-73 becomes false) is not in the list.
- 1c. The head comments of `src/routes/api/(files)/source/+server.ts` and `src/routes/api/(files)/file/[root]/[...path]/+server.ts` become false under D, and neither file is in the list.
- 1d. `src/lib/state/workbench/palette.ts` and `src/lib/state/sessions/source/draft.ts` are likely needed by H and D and are not listed.

## 2. The step line

The line is `plan.md:1815`, with its Step 0 at `plan.md:1816` (open item 809). The rulings are `plan.md:3859-3861`.

Requirements of "What to build" (brief lines 37-70), mapped to parts of the line:
- A (39) serves the line's A. Additions that serve A: keydown only, `isComposing`, the locked tab, the head comment.
- B (41) serves the line's B: the option, the values, the default, Settings, the strings and `GRID_ENV`. The line asks for "its Settings entry, vocabulary, strings and `docs/HELP.md` line". The brief writes "`docs/HELP.md` is not changed (spec.md: a line there only when Axel rules one in)". **That part of the line has no requirement.**
- C (43) serves the line's C. Additions that serve C: a path wrapped over two rows, one existence request per hover and line, and, in Cases (line 91) only, a quoted path with spaces, which "What to build" never states.
- D (45) serves the line's D. Additions that serve D: `realpath`, the refusal of a folder, socket or missing file, and private folders not refused (ruling "O203, G is the browser tab's heading", `plan.md:3860`).
- E (47) serves the line's E. Addition: "A by-hand pane gets no focus reports from oculus". The line and the rulings do not name it. It rests on the tree's invariant at `model-machine.ts:484-486`.
- F (49) serves the line's F. Addition: any other scheme, and a `file://` host other than empty or `localhost`, is not opened. This mirrors the existing `linkHandler` at `terminal-list.ts:749-763`, which opens only `http:` and `https:`.
- G (51) serves the line's G and rulings 808 G, "O203, G is the browser tab's heading" and 809. Additions: "with the page focused", "Every page of oculus, a popped-out window's included", the `(n) ` form replacing `app.title_waiting`, and the permission prompts of sessions outside oculus kept in the same count.
- H (53) serves the line's H. **Additions that serve no part of the line or ruling 808 H** ("a pasted path in the tab strip's Open File..."): "and in the files mode of Cmd+P" (with case 115), and "`:line` after the path opens at that line" (case 112).
- I (55) serves the line's I. Additions that serve I: the fallbacks, the task and app rows, Rename's field, the narrow form and the accessible name.
- J (57) serves the line's J. Additions: the settle (one clear after a drag), focus reports still arriving, and the clear on both resize paths. "A by-hand pane is not cleared" (57, case 129) **narrows** the line, which says "a terminal running Claude in the classic renderer". No ruling names that exclusion, and the brief does not raise it as a clash with `model-machine.ts:484-486`.

The line's Check, mapped:
- "Shift+Enter gives a second line in each and in zsh": cases 75-77.
- Cmd+click on a relative, an in-workspace absolute, an outside absolute and a `~` path: cases 84-87.
- OSC 8: case 94.
- Focus warning: case 100.
- "a hook from a test Claude **marks the row** until it is shown and **raises a notification** while the window is not focused": this contradicts the later ruling at `plan.md:3860` ("no system notification ... no marks on the terminal list or oculus's own tabs"). The brief follows the ruling, and the line's Check was not corrected (brief line 20 says only the premise on hooks was corrected in `plan.md`).
- Open File... pasted path: case 111.
- List rows: cases 116-122.
- Width change: cases 123, 124 and 128.
- "the time of the repaint of a session the size of Axel's largest measured": case 128 sets "within 1 s for 2000 lines" and leaves the real session to the orchestrator's look. Neither the 1 s bound nor the 2000 lines comes from the line or a ruling, and the size of Axel's largest session is not stated.

Findings:
- 2a. The line's B asks for a `docs/HELP.md` line, and the brief excludes it. Either the line's `docs/HELP.md` part is a line Axel ruled in (then the brief must carry it, per spec.md "What every package obeys", the HELP.md sentence), or the line overstates ruling 808 B (then the line must be corrected). The brief and the line disagree, and neither says which.
- 2b. H's Cmd+P files mode and `:line` are additions no ruling names.
- 2c. J's by-hand exclusion narrows the line without a ruling; E's by-hand exclusion is the same kind.
- 2d. The line's Check still asks for a marked row and a notification, against the ruling at `plan.md:3860`. The check text is stale.
- 2e. The line's "Axel's largest measured" size has no number in the brief. The 1 s and 2000-line figures are the brief's own.

## 3. Premises

- Line 9: `git diff --stat 9b4cce477 HEAD -- . ':!.scratch'` prints nothing (exit 0). Holds.
- Line 11: `wc -l` gives `37 .../grid-keys.ts`, and `cat` shows the palette, debug and find keys, with every other key returning true. `TerminalGrid.svelte:313-314` passes `gridKeys` to `attachCustomKeyEventHandler`. Holds.
- Line 12: the grep prints `case 13:r.key=s.altKey?b.ESC+b.CR:b.CR,r.cancel=!0`, and the version is `6.0.0`. Holds.
- Line 13: not rerun, because running Claude or Codex is forbidden to this check. The versions hold from files: `ls ~/.local/share/claude/versions` ends `2.1.337`, and `which claude` links there. `readlink -f $(which codex)` gives `/opt/homebrew/Caskroom/codex/0.155.1/bin/codex`. `bash --version` gives `GNU bash, version 5.3.20(1)-release`.
- Line 14: `GRID_ENV` is at `sessions.ts:229`, and `fixedEnv: [ GRID_ENV, ...]` is at `sessions.ts:680-684`. Holds. The tmux pane flags were not rerun (that needs Claude).
- Line 15: `mac_option_is_meta` is at `appearance.yml:86`, `copy_on_selection` at `:91`, section `Display and keys`. The type `TerminalOptions` is at `appearance.ts:103-112` with its doc from 98, and `terminalOptions()` at `:650`. The server's `TerminalOptions` is at `routes.ts:109`, used by `latex/latex.ts:66`. `grep -rln mac_option_is_meta config src` lists the three files. Holds. (`runs/commands/run.ts` was not checked.)
- Line 16: `errorMatch` is at `matchers.ts:48`. `grid-links.ts` gives no link when `match === null || !deps.isTask()`. `WebLinksAddon` is at `grid-look.ts:122`, and `linkHandler` at `terminal-list.ts:749`. Holds.
- Line 17: `gridOptions` is at `grid-look.ts:82-98` and holds no `linkHandler`. `xterm.d.ts:163` reads `linkHandler?: ILinkHandler | null;`. Holds.
- Line 18: `file/[root]/[...path]/+server.ts:16-17` passes `workspace.open().roots` to `serveFile` (plus app folders, used only for the content type). `open`, `ops`, `search` and `source` pass the open roots (ops and search marked by `withSecrets`/`withNotes`, which add no root). `inside`/`permitted` are at `paths.ts:18-31`. Holds.
- Line 19: `tmux show -g focus-events` prints `focus-events off`. Holds. But `tmux capture-pane -p -S -3000 -t oculus-7fe762-shell | grep -c focus-events` now prints `19`, not 8. Its hits are conversation text: the only lines with Claude's sentence quote it as `focus-events off <middle dot> add ...` (a literal `<middle dot>`). The count of Claude's real warning (a real middle dot) is `0` in each of the three panes (`grep -c "focus-events off $(printf '\xc2\xb7')"`), and `tmux show -g history-limit` prints `history-limit 2000`, so the capture holds the whole history. **The premise's evidence does not reproduce**: the brief's grep counts any line naming focus-events, so it does not show that a running Claude prints the warning.
- Line 20: the hooks print as `{'Notification': [{'hooks': [{'type': 'command', 'command': "curl -s -m 1 -X POST http://127.0.0.1:8790/api/hook -H 'Content-Type: application/json' -d @- >/dev/null 2>&1 || true", 'timeout': 1}]}], 'Stop': [...same...]}`. `hooksSnippet` is at `src/lib/state/sessions/hooks.ts:23`, and the fields at `root/hooks.ts:43-48`. `waitsOnReader` is at `notice-sources.ts:74` and `waitOf` at `:86`. `selectors.svelte.ts:625` holds the `waitsOnReader` call. Holds.
- Line 21: `windowTitle` is at `workbench-title.ts:26-29`, and `document.title = windowTitle(...)` at `Workbench.svelte:362`. `title_fmt: '{0}: ~/{1}'` is at `app.yml:25` with `host: Oculus` at `:24`, `title_waiting: oculus ({0} waiting) | {1}` at `app.yml:318`, and `waitingCount` at `selectors.svelte.ts:622`. `<link rel="icon" href={favicon} />` is at `+layout.svelte:23`, and `ls src/lib/assets` gives `favicon.svg`. Holds.
- Line 22: `STRIP_OPEN_FILE` is at `pane-view.ts:439` and `deps.openPalette('')` at `:547`. `openPalette` is at `Workbench.svelte:298`, `showPalette` at `:306-307`, and `pathLike` at `palette-modes.ts:335`. Holds. Unstated by the brief: Open File...'s palette is `modeOf(query, false)`, which is `'search'` (`palette.ts:788`), the index of hub items and commands, not a files mode.
- Line 23: `terminalTabTitle` is at `terminal-lists.ts:76-87`, the description at `folds.ts:311-322`, `RowFace.svelte:41-42` and `TerminalTitle.svelte:61-63`. Holds. Other callers: `terminals.svelte.ts:784` and `terminal-lists.ts:226,229`.
- Line 24: not rerun (it needs Claude).
- Line 25: `clearTerminal` is at `edit.ts:112-122` (`send-keys -R` unless `alternate.trim() === '1'`, then `clear-history`), and `clearGrid` at `grid-actions.ts:22`. Holds.
- Line 26: `TerminalGrid.svelte:211`, `pty-wire.ts:85`, `routes.ts:533`, `channel.ts:126`, `sessions.ts:729-744`, and `#resize` at `channel.ts:723-736`, which runs `resizeArgs` through `#driver`. Holds.
- Line 27: `app.ts:9-10` reads "leaves the tmux sessions running". `kill-session` appears at `sessions.ts:748`, `cluster.ts:507` and `refresh.ts:198`. Holds. `stopTerminal` is called from `routes.ts:504`, `root/context.ts:397` and `apps/tools/run/terminals-env.ts:69`.
- Line 28: not re-derived beyond `orchestrator-state.md:6` (`verify:`).
- Line 29: `orchestrator-state.md:11` reads `standards: [.scratch/migration/agents/spec.md]`. Holds.
- Line 30: `git ls-files -co --exclude-standard -- <dir>` grouped gives 10 for the four folders. Holds, but it is incomplete. The same count gives 10 for `src/lib/shell/keys` (where H's split of `Palette.svelte` goes), `src/lib/shell/panes`, `src/lib/shell`, `src/lib/state/client`, `src/lib/state/sessions`, `src/lib/server/root`, `src/lib/server/root/watch`, `src/lib/server/sessions`, `src/lib/server/machine/pty`, `src/lib/server/files/fs`, `src/lib/data/model`, `src/lib/data/helpers/files`, `src/lib/state/shared/words`, `src/lib/views/sessions/terminal` and `src/routes`.
- Line 30, sizes: `wc -l` gives TerminalGrid 517, Palette 520, commands 876, terminals 850, sessions 844, channel 754, terminal-list 763 and TerminalList 500, all as stated. **Omitted from the list, and nearer the limit than several it names**: `selectors.svelte.ts` 874 and `root/context.ts` 878 (both written for G), `model-sessions.ts` 870 (G), and `source.svelte.ts` 866 (D).
- Line 31: `address.ts:14` reads `export const OCULUS_CONFIG_ROOT = ':oculus';`, and `git grep -l OCULUS_CONFIG_ROOT -- src | wc -l` prints 9. `unserved` is at `source.svelte.ts:229-235` and `saveSourceDraft` at `:675`. Holds.
- Line 32: `grep -n '^- G2\.' guarded.md` gives line 10, which already holds the `:local` exception (`git log -S':local'` gives `86491b6a0 Prepare O203`). Holds.
- Line 33: `model-machine.ts:484-486` reads "oculus writes nothing to it beyond the keys of the box and grid". `tmux list-sessions` lists `oculus-0e56d5-shell`, `oculus-6163bc-shell` and `oculus-7fe762-shell`. Holds.
- Libraries: `npm view` gives badgin 1.2.3, favicon-badge-notify 1.1.5 and favicon-badge 2.0.0. The installed `@xterm/addon-web-links` is 0.12.0. Holds.

Findings:
- 3a. Line 19's evidence (`grep -c focus-events` gives 8) does not reproduce (19 now, and 0 of Claude's own warning in any pane).
- 3b. Line 30's near-limit list leaves out `selectors.svelte.ts` (874), `root/context.ts` (878), `model-sessions.ts` (870) and `source.svelte.ts` (866), and its ten-item list leaves out `src/lib/shell/keys`.
- 3c. Line 22 does not say that Open File...'s palette is the `search` mode, which decides where H's row lives.

## 4. Cases and checks

Read against `.scratch/migration/agents/spec.md`:
- Cases 85 and 86/97 are inconsistent with each other. Case 85 treats `<worktree>/README.md` as "inside the workspace", so the worktree is a workspace folder. Then `<worktree>/.agents/scratch/notes.md` (cases 86 and 97) lies inside that folder by `inside()` (`paths.ts:18-22`, a path prefix), so it is not "outside the scratch server's workspace", and it does not exercise D. spec.md "Where you work" also has the builder remove `.agents/scratch/` before the report, so the file is gone for the look.
- Case 102 says "the builder posts the body Claude sends". Brief line 262 says "The builder runs no page and no scratch server", and spec.md says "A builder runs no page" and "starts no scratch oculus for a browser". There is no server to post to. Inconsistent.
- Case 91 (quoted path with spaces) asks for a behaviour that "What to build" C does not state.
- Case 128 sets a 1 s bound no ruling gives (see 2e).

Cases that ask the builder to check a place the step does not change:
- Case 110: `src/desktop/decide/permissions.ts` (read in the diff).
- Case 96: "the language servers still get nothing of it (G3)". The lsp code (`src/lib/server/machine/lsp/...`) is not in the write list.
- Case 99: the search route and `search.ts` are not in the write list.

The rest hold against the rules file: test rule (spec.md "What every package obeys", tests only as entries of `agents/guarded.md`), the case-run program, the builder running no page, and item 13 running a new test on the unchanged tree (spec.md, the failing line on the unchanged tree).

Findings:
- 4a. Cases 86 and 97 name a file inside the workspace as an outside file.
- 4b. Case 102 asks the builder to post to a server it may not run.
- 4c. Case 91 is not backed by "What to build".
- 4d. Cases 96, 99 and 110 check places the step does not change.

## 5. The question

The goal, as above, is the terminal grid working as a Claude session in VS Code's terminal, in the ten parts.

Cases (could each pass without the goal being reached?):
- 74: no. The unit run of `gridKeys` sends `\x1b\r`.
- 75 and 76: no. Real Claude and Codex at the look.
- 77: no, on a zsh with Axel's config. With another config it reads otherwise.
- 78, 79 and 80: no.
- 81: no.
- 82: **yes**. It is checked on a private socket. A tmux server or an oculus process whose own environment already holds `CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN=1` (for example oculus started from an oculus terminal) would pass it on the private socket and still give every pane the variable through the global environment. Not verified on Axel's server, because `tmux show-environment` is outside the commands this check may run.
- 83 and 84: no.
- 85: no.
- 86: **yes**. The file is inside the workspace (4a), so it passes with no `:local` root built.
- 87, 88, 89 and 90: no.
- 91: no.
- 92 and 93: no.
- 94: no.
- 95: no.
- 96: no.
- 97: **yes**, for the same reason as 86.
- 98: no.
- 99: **yes, in part**. It checks only listing and search; ops (delete, rename, trash), history, open and lint over `:local` are not checked (see 6).
- 100: no.
- 101: no.
- 102, 103 and 104: no.
- 105: no.
- 106: **yes**. A shown set kept in page memory (decision 6) passes this case and still re-counts, after a reload, a session already shown before it.
- 107: **yes**. The same count can appear on a popped-out page while a terminal shown on the main page still counts there, since the brief does not say how the shown set crosses pages.
- 108 and 109: no.
- 110: no.
- 111, 112, 113 and 114: no.
- 115: no.
- 116-122: no.
- 123: no.
- 124: no.
- 125 and 126: no.
- 127: no.
- 128: **yes**. 2000 synthetic lines within 1 s says nothing of the "size of Axel's largest measured" session, which the line asks for. Claude's classic repaint is the length of its conversation, which is not bounded by tmux's `history-limit 2000`.
- 129: no.

The line's Check: **yes**, in two ways. Its repaint-time item has no bound, so any time passes. Its "marks the row" and "raises a notification" items cannot be met by a step that obeys the ruling, so as written it does not test G's goal.

Items of "What to build":
- A: no.
- B: **yes**. See case 82; nothing states what happens when oculus's own environment, or the tmux server's global environment, holds the variable.
- C: no.
- D: **yes**. "never listed, never searched and never walked" leaves ops (delete, rename, trash, paste), history, open, lint and lsp over `:local` unstated. If the root goes into the shared `resolveRootFile`/`resolveRootPath` of `files.ts` (decision 4), every caller of those (`grep -l` lists 20 server files, among them `fs/operations/replace.ts`, `fs/history.ts`, `open.ts`, `runs/lint/routes.ts`, `deck/*`) takes it, and D's text and cases still pass.
- E: no.
- F: no.
- G: **yes**. See 106, 107 and the `idle_prompt` input in 6. A Stop-counted session whose last hook becomes `idle_prompt` drops out of a count read from the last hook, with every case still passing.
- H: no.
- I: no.
- J: **yes**. The settle time is the builder's pick, and case 128 measures from the settled change. A long settle passes while the garbled screen stays up until it ends.

Findings:
- 5a. Cases 82, 86, 97, 99, 106, 107 and 128, and items B, D, G and J, could pass without the goal, for the reasons above.
- 5b. The line's Check could pass without the goal, and part of it conflicts with the ruling.

## 6. Implied inputs

Each input below is not under "Cases", or only partly. The expected result is given where the brief or a ruling supplies one.
- 6.1 A `:local` root asked of ops (trash, delete, rename, paste, replace), `fs`, `history`, `open`, the lint route, the deck routes or the `lsp` channel. **Missing.** Expected, from G2 ("read and written by the page alone, never listed, searched or walked"): refused as a root not served. Cost: any file of the account moved or deleted.
- 6.2 A `:local` save of a machine file (`~/workspace/oculus/config/local.yml`, a hub's `.oculus/local.yml`) under any spelling. **Missing.** Expected, from G3: refused while a key does not read (`localRefusal`, recognised by device and inode).
- 6.3 A `:local` tab and the language servers. Case 96 covers only private folders. **Missing** for any other file. Expected, from G2's text: no language server gets a `:local` file.
- 6.4 An absolute path inside the workspace given to H, or a `file://` OSC 8 link into the workspace. C's case 85 covers C only. **Missing** for H and F. Expected (C's text): opens under its workspace root, so one file has one tab and not a second `:local` one. Cost: two drafts of one file.
- 6.5 A Stop-counted session whose next hook is a `Notification` of type `idle_prompt` (Claude sends it after its turn, which `waitOf` at `notice-sources.ts:84-88` already reads). **Missing.** Expected (ruling: counted "until he shows that terminal"): still counted.
- 6.6 One session with several hooks (a permission prompt, then its Stop). **Missing.** Expected: counted once.
- 6.7 A reload, or a second page, after a counted session was shown. **Missing.** Expected (G: "Every page of oculus ... shows the same heading state"; ruling: until he shows it): stays uncounted on every page. Decision 6 keeps the shown set "on the page", which gives the opposite.
- 6.8 The terminal on screen when the hook arrives while the page is not focused, then the page regains focus. Case 104 covers only the focused page. **Missing.** Expected: counted until the page is focused with that terminal shown, then cleared.
- 6.9 A counted session whose terminal is killed or whose Claude exits. **Missing.** Expected: not stated by the brief or a ruling; a wrong answer leaves a count that nothing clears.
- 6.10 A hook from a Claude in an oculus terminal whose session is not yet matched (case 122's "no session found yet"). **Missing.** Expected (G): matched by `session_id` once the terminal's session is known. Unmatched, a Stop changes nothing, which would lose the mark.
- 6.11 The oculus server's own environment, or the tmux server's global environment, holding `CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN=1` with `fullscreen` set. **Missing.** Expected (B): the new terminal lacks it. Not verified on Axel's server.
- 6.12 A height-only resize (rows change, columns do not). **Missing.** Expected (J: "a width change"): resized as now, nothing cleared. Cost: scrollback dropped on every vertical split.
- 6.13 Two grids or pages showing one terminal at different widths. **Missing.** Expected (J and case 124): one clear per settled width, no clear loop.
- 6.14 A task terminal line that both `errorLinks` and the new path provider match. Case 93 covers only "still opens as now". **Missing.** Expected: one link, one open.
- 6.15 The pane modes after J's `send-keys -R` that G51 guards (bracketed paste, application cursor keys, mouse reporting). Partly covered: case 123 checks bracketed paste and focus. The other G51 modes are **missing**. Expected (J: "The pane's modes survive"): all kept.
- 6.16 A `:local` read with same-origin headers and no token from a local process. **Missing.** Expected (D: "behind the same origin guard and the same write token as the other file routes"): answered as a workspace file's read is, which has no token. The brief does not state this for a root that reaches every file of the account.
- 6.17 A path to a folder pasted into H. **Missing.** Expected (D): the refusal sentence, and no "Open" row.

Findings: 6.1, 6.2, 6.3, 6.5, 6.7 and 6.11 are the ones whose wrong answer costs most (lost files, a machine-file write, a key file sent to a language server, a count that drops or returns, an option with no effect). None is under "Cases".

## 7. ADRs

`ls docs/adr` prints `ls: docs/adr: No such file or directory`. `ls docs` lists `apps.md`, `data-map.md`, `decks.md`, `diagrams`, `HELP.md`, `images`, `licenses`, `palette.md`, `templates.md` and `third-party.md`. There is no ADR folder and no record.

Findings: none.

## 8. Dictated text

Each was found with `grep -n -F -- "<text>" .scratch/migration/agents/briefs/O203.md`:
- `terminal.claude_renderer`, values `classic`, `fullscreen` (lines 41 and 81-83): holds (ruling 808 B).
- B's help sentence content, "(classic keeps the conversation in the terminal's scrollback and redraws on a width change; fullscreen draws in the alternate screen, with Claude's own scrolling and mouse, and keeps no scrollback)" (line 41): holds (ASCII, no dash, no construction spec.md "The working rules" bans).
- Root key `:local` (lines 45 and 209): holds (ruling 808 D).
- `set-option -g focus-events on` (line 47): holds.
- `\x1b\r` (`grep -n 'x1b'`: lines 39 and 74): holds.
- The title form `(2) Oculus: ~/Claude` and the `(n) ` form replacing `app.title_waiting` (line 51): holds (ruling 808 G and the ruling at `plan.md:3860`).
- `9+` (lines 51 and 108): holds (ruling 809).
- `(10) Oculus: ~/<label>` (line 108): holds.
- The row text "Open <path>" (line 53): holds (its words go in the catalogue, as spec.md "What every package obeys" asks; the brief says so at line 69).

`LC_ALL=C grep -n '[^ -~]'` over the brief prints nothing, so the brief is ASCII.

Findings: none.

## Declined to judge

- Whether the line's `docs/HELP.md` part in B is a line Axel ruled in. That is a reading of ruling 808 against the line for the orchestrator or Axel; finding 2a names only the mismatch.
- Whether the by-hand exclusions of E and J are wanted. That is a clash between the line and `model-machine.ts:484-486` for Axel; findings 2c and 6.9 name it.
- Premise lines 13, 14 (the tmux flags) and 24, and case 82 on Axel's server. Their checks need a running Claude or `tmux show-environment`, which this check may not run.

Agent usage: ac7d244b4e3794cfd, claude-opus-5-5, 231611 tokens, 74 tool uses, 9m 21s.

## Closed (the session's change to the brief for every finding above, made before the preparation commit)

- 1a: `src/routes/+page.svelte` added to "Paths this step writes".
- 1b: `notice-sources.ts` added to the paths; part G says the doc of `waitsOnReader` (lines 71-73) is rewritten.
- 1c: the two route files added to the paths; part D says their head comments and that of `files.ts` are rewritten to name the `:local` root.
- 1d: `palette.ts` and `draft.ts` added to the paths, with each server file whose route must refuse `:local`.
- 2a: the step line no longer names a `docs/HELP.md` line (premise corrected in `plan.md`: ruling 808 B gave none, and spec.md allows one only when Axel rules it in); the brief's B already leaves HELP.md unchanged.
- 2b: H's Cmd+P files mode and `:line` removed from part H and from the cases (additions no ruling gave).
- 2c: Axel's ruling 810 (b): J leaves by-hand panes as they are; part J and its case cite the ruling, and J's "a by-hand Claude in a shell" is reworded to "a Claude typed into a shell oculus started". E's sentence on by-hand panes removed (an addition no ruling gave).
- 2d: the step line's Check rewritten to the rulings on G (the count in the tab's title and on its icon, no system notification).
- 2e: the 1 s and 2000-line bound removed; the case measures from the last width change for each length the case run makes, and the line's Check names Axel's longest running session measured at the look.
- 3a: the focus-events premise rewritten: the warning was seen on a private socket when the step was prepared, not rerun here, and Axel's panes hold 0 of Claude's own warning now.
- 3b: the near-limit files and the other ten-item folders added to the premise.
- 3c: the premise names Open File...'s `search` mode (`palette.ts:785-788`, rows in `Palette.svelte:183-247`); part H says its row is in that mode.
- 4a: the outside file of cases 86 and 97 is under `.agents/scratch/outside`, outside the case's workspace folder `.agents/scratch/ws`.
- 4b: case 102 is a unit run of the count by the builder; the orchestrator posts the hook at the look.
- 4c: case 91 (quoted path with spaces) removed.
- 4d: case 110 removed; case 96 no longer checks the language servers (part D says the step does not change them); case 99 reads the roots the step builds for search and the Files view.
- 5a: B states that with `fullscreen` the program sees no variable even when the server's or tmux's global environment holds it, and case 82 checks both; D names the routes that refuse `:local`; G states counting once, through `idle_prompt`, until shown or the terminal closes, the shown state kept by the server across reloads and pages (decision 6), with cases for each; J keeps its settle, and the repaint is timed from the last width change.
- 5b: the line's Check corrected (2d, 2e).
- 6.1: part D and a case: every other route that takes a root refuses `:local`, and no file moves (G2's test rows).
- 6.2: part D and a case: a machine-file save under `:local` is refused as G3 refuses it (G3's test row).
- 6.3: part D: the step does not change the language servers.
- 6.4: part C: a file inside a workspace folder opens under that root whether named in C, F or H; cases for F and H.
- 6.5, 6.6, 6.8, 6.9, 6.10: part G and a case each.
- 6.7: part G and decision 6: the shown state is the server's; cases for a reload and a popped-out page.
- 6.11: part B and case 82.
- 6.12, 6.13: part J and a case each.
- 6.14: part C and the task-terminal case: one link, one open.
- 6.15: part J (G51's modes) and the paste case.
- 6.16: part D and a case: a same-origin read answered as a workspace file's.
- 6.17: part H and a case: a folder gives the not-there row and no Open row.
