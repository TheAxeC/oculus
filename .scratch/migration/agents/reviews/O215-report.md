# O215 builder report

Everything in the brief is done, with the orchestrator's ruling on the first run's hand-back (`agents/briefs/O215-cases.md`) carried: stream terminals take the size a page last asked and re-send the replay (ruling item 1), the POST resize re-sends the other pages (item 2), and item 4 is read as `agents/briefs/O215-round-2.md` item 2 states it: exactly one grid of a terminal holds the size at a time, across every window and within one. `sh utils/unused-exports.sh` prints the same list as the base (`diff ../migration-O215-base/unused-exports.txt` prints nothing, run in "Repair round 2").

## Open items of the state file, verbatim

The section "## Open items" of `.scratch/migration/orchestrator-state.md` (line 186) holds no item: `sed -n 186,195p .scratch/migration/orchestrator-state.md` prints the heading, blank lines and the closing paragraph "An entry leaves this list for the closed log the moment Axel rules on it. ..." only.

## The ruling carried

1. Stream terminals follow ruling 857, option (a). `StreamTerminalSet.size(id, cols, rows)` in `src/lib/server/machine/apps/tools/run/stream-terminals.ts` takes the size a page last asked and answers whether it changed; the per-page `sizes` map, `release` and `#follow` (the smallest-of rule) are gone; `sized(id)` reads the current size. `StreamTerminals` in `channel.ts` has `size` (returning boolean) and `sized`, and no `release`. The replay carries `sized(id)`; a resize that changed the size sends every other sink the replay (`#sendAgain`). Case 1's table has the stream row and a stream row through the route.
2. `routes.ts` has the `resized` option, called after a tmux resize that ran and passed to `streamAction`; `src/routes/api/(sessions)/terminal/+server.ts` passes `(id) => server.terminals.resized(id)`. Case 1's table has the route row.
3. Item 4 is read as the round 2 brief's item 2 replaces it: one grid of a terminal holds the size, the one last typed in, clicked, focused or mounted; every other grid stops holding at that moment, whatever its box fits, and learns it from a screen that says its page does not hold the size, or within one window from the page's wire (`gridSize` and `gridSizer` in `grid-size.ts`, `claimSize` in `pty-wire.ts`, `TerminalSizes` in `panes/sizes.ts`).

## The cases' first run

All first runs below were on the unchanged `src` (`diff -rq <base>/src src` printed nothing at the time), with the test files of the cases written.

Case 1, the table (first version, six rows), `npx vitest run tests/server/machine/pty/channel.test.ts -t 'a resize of a terminal that two sinks read'`:

```
 x |unit| ... > sends every other sink the screen at the new size: 'one sink resizes: only it is sent a s...' 112ms
   -> expected [ ...(2) ] to deeply equal [ [ [ 90, 20, false ] ], [] ]
 x ... 'two sinks, A resizes: B is sent the s...'  -> expected [ ...(2) ] to deeply equal [ [ [ 90, 20, false ] ], ...(1) ]
 x ... 'two sinks, the pane in its alternate ...' -> expected [ ...(2) ] to deeply equal [ [ [ 90, 20, true ] ], ...(1) ]
 x ... 'two sinks, B leaves while its screen ...' -> expected [ Array(1) ] to have a length of 2 but got 1
 x ... 'two sinks, A resizes twice in a row: ...' -> expected [ ...(2) ] to deeply equal [ [ [ 100, 25, false ] ], ...(1) ]
 x ... 'two sinks, B on a socket not admitted...' -> expected [ ...(2) ] to deeply equal [ [ [ 90, 20, false ] ], ...(1) ]
 Test Files  1 failed (1)
      Tests  6 failed | 21 skipped (27)
```

The diff of the 'two sinks, A resizes' row: A received `[undefined, undefined, false]` where `[90, 20, false]` was expected (no size in the screen), and B received `[]` where `[[90, 20, false]]` was expected (no screen sent again).

Case 1 with the ruling's rows (nine rows), the same command:

```
 x ... 'two sinks, a resize through the route...' 1477ms  -> expected [] to have a length of 1 but got +0
 x ... 'a stream terminal at 106x32 and 102x2...' 6ms     -> expected [ ...(3) ] to deeply equal [ [ [ 106, 32, false ] ], ...(2) ]
 x ... 'a stream terminal resized through the...' 1333ms  -> expected [] to have a length of 1 but got +0
 Test Files  1 failed (1)
      Tests  9 failed | 1 passed | 20 skipped (30)
```

The stream row's diff: A received `[[undefined, undefined, false]]` (the replay at no size), B received `[]` (no replay sent again), and the host was told `[]` where `[{ columns: 106, rows: 32 }]` was expected. The passing test of that run is the existing stream test outside the table. The nine rows now live in `tests/server/machine/pty/channel-resize.test.ts` (moved out of `channel.test.ts` unchanged, below).

The stream size test, `npx vitest run tests/server/machine/apps/tools/terminals/terminals.test.ts`:

```
 x |unit| ... > a terminal a host opens as a stream > is told the size a page last asked, once for each size it takes 25ms
   -> double.streams.sized is not a function
 Test Files  1 failed (1)
      Tests  1 failed | 6 skipped (7)
```

Case 2, `npx vitest run --tagsFilter slow tests/server/machine/pty/pane-screen.test.ts`:

```
 <check mark> ... > sends a line the pane wrapped as one line 70ms
 <check mark> ... > gives the same screen through the control client as through tmux 96ms
 x ... > gives the pane's columns and rows with its screen, read through the control client 65ms
   -> expected [ undefined, '90 20' ] to deeply equal [ { cols: 90, rows: 20 }, '90 20' ]
 Test Files  1 failed (1)
      Tests  1 failed | 2 passed (3)
```

Cases 3 and 4, `npx vitest run tests/state/sessions/terminal/grid-size.test.ts`:

```
 FAIL  |unit| tests/state/sessions/terminal/grid-size.test.ts
Error: Cannot find module '../../../../src/lib/state/sessions/terminal/pty/grid-size.ts' imported from .../tests/state/sessions/terminal/grid-size.test.ts
 Test Files  1 failed (1)
      Tests  no tests
```

The module does not exist on the unchanged tree, so every row of the file, including the rows added while building ('a screen at the size the grid asked last reaches it' and the describe 'one grid told what happened to it'), fails at that import.

Cases 5 to 8 are rows of case 1's table (alternate screen; B leaves while read; two resizes in a row; a socket not admitted to write), quoted above.

Case 9, `npx vitest run tests/server/machine/pty/tmux.test.ts tests/state/sessions/terminal/moved-pane-screen.test.ts tests/state/sessions/terminal/show-focus.client.test.ts` before the change:

```
 Test Files  3 passed (3)
      Tests  11 passed | 1 skipped (12)
```

## DONE / NOT DONE

The last round of checks ran twice: once before `npm run diagrams`, which was red in two files the step changes (`npm run check`: `tests/server/machine/apps/tools/terminals/terminals-tmux.test.ts` 96:42 "Expected 3 arguments, but got 4.", a caller of `streams.size` with the removed page argument; `tests/checks/tree/size.test.ts`: "tests/server/machine/pty/channel.test.ts is 917 lines, over the line and not on the list"), both fixed; then once after `npm run diagrams`, every line below. No whole-suite command was run (`npm run test:quick`, `npm test`, `npm run test:checks`, `npm run test:landing`, `npx vitest run` with no file). After that round two doc comments were added, on `sized` in `stream-terminals.ts:287` and on `same` in `grid-size.ts:40`, with no code changed; `npx prettier --check`, `npx eslint` and the ASCII check over those two files pass (`All matched files use Prettier code style!`, eslint exit 0, no output).

| Check | Result |
| --- | --- |
| Item 1: screen and replay carry cols and rows; `#{pane_width}` in the one cursor read; page reads them through the zod shape | DONE. `npx vitest run --tagsFilter slow tests/server/machine/pty/pane-screen.test.ts`: `Test Files  1 passed (1)`, `Tests  3 passed (3)` |
| Item 2: every other sink sent the screen again after a resize, through `#attach`'s path | DONE. `tests/server/machine/pty/channel-resize.test.ts`, 9 rows passing (run below) |
| Item 3: a non-holder takes the pane's size, sends nothing | DONE. `grid-size.test.ts` 'the size a grid takes' rows |
| Item 4: touch, paste, pointer, focus, mount; box resize sends only from the holder | DONE. `grid-size.test.ts` both tables |
| Item 5: head and doc comments | DONE. Head comments of `channel.ts`, `capture.ts`, `pty-wire.ts`, `terminal-payloads.ts`, `stream-terminals.ts`, `stream-actions.ts`, `TerminalGrid.svelte`, `channel.test.ts`, `terminals.test.ts`; new files have head comments |
| Verify 1, tests | `npx vitest run tests/server/machine/pty/channel.test.ts tests/server/machine/pty/channel-resize.test.ts tests/server/machine/pty/pane-screen.test.ts tests/state/sessions/terminal/grid-size.test.ts tests/server/machine/apps/tools/terminals/terminals.test.ts tests/server/machine/apps/tools/terminals/terminals-tmux.test.ts tests/state/sessions/terminal/moved-pane-screen.test.ts tests/state/sessions/terminal/show-focus.client.test.ts`: `Test Files  8 passed (8)`, `Tests  62 passed (62)` |
| Verify 1, slow | `npx vitest run --tagsFilter slow tests/server/machine/pty/pane-screen.test.ts tests/server/machine/apps/tools/terminals/terminals-tmux.test.ts`: `Test Files  2 passed (2)`, `Tests  6 passed (6)` |
| Verify 1, covering tests outside the list | before the diagrams run, `npx vitest run` over the eight files above plus `tests/routes/sessions/terminal-actions.test.ts tests/routes/sessions/terminal.test.ts tests/server/machine/apps/tools/terminals/terminals-page.test.ts tests/server/machine/pty/tmux.test.ts`: `Test Files  12 passed (12)`, `Tests  103 passed (103)` |
| Verify 1, `npm run check` | `COMPLETED 4776 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| Verify 2, prettier | `All matched files use Prettier code style!` over the 18 files |
| Verify 2, eslint | no output, exit 0, over the 18 files |
| Verify 2, ASCII | `perl -ne 'print if /[^\x00-\x7F]/'` over the 18 files prints nothing (this machine's grep has no `-P`) |
| Verify 3, size | `npx vitest run tests/checks/tree/size.test.ts`: `Test Files  1 passed (1)`, `Tests  10 passed (10)` |
| Verify 3, folders | `sh utils/tree/folder-check.sh`: no output, exit 0; `src/lib/state/sessions/terminal/pty` 6 items, `tests/server/machine/pty` 9, `tests/state/sessions/terminal` 10 |
| Verify 4, unused exports | `sh utils/unused-exports.sh` diffed against `../migration-O215-base/unused-exports.txt` prints nothing, exit 0 (run in "Repair round 2"). `gridSize`, `GridSizing`, `GridEvent`, `GridSize` and `PaneSize` are local; the case 3 table drives `gridSizer`. |
| Verify 5, first runs | above |
| Verify 6, greps | below |

The verbose lines of the case files after the change (`--reporter=verbose`), every row passing:

```
 <check mark> ... channel-resize.test.ts > a resize of a terminal that two sinks read > sends every other sink the screen at the new size: 'one sink resizes: only it is sen...
 <check mark> ... 'two sinks, A resizes: B is sent ...
 <check mark> ... 'two sinks, the pane in its alter...
 <check mark> ... 'two sinks, B leaves while its sc...
 <check mark> ... 'two sinks, A resizes twice in a ...
 <check mark> ... 'two sinks, B on a socket not adm...
 <check mark> ... 'two sinks, a resize through the ...
 <check mark> ... 'a stream terminal at 106x32 and ...
 <check mark> ... 'a stream terminal resized throug...
 <check mark> ... grid-size.test.ts > the size a grid takes > (every row)
 <check mark> ... grid-size.test.ts > two grids of one terminal in one window > the grid touched last holds the size, and the other stops holding it at that moment
 <check mark> ... grid-size.test.ts > a grid mounted where its box cannot be measured > asks for its terminal with no resize, while a grid with a measured box sends its size
 <check mark> ... grid-size.test.ts > a screen's size on the page's wire > hands the listener the columns and rows a screen carries, and none for a screen without them
 <check mark> ... grid-size.test.ts > a screen's size on the page's wire > hands the listener whether the page holds the size, unknown for a screen sent before the page's last resize reached the server
 <check mark> ... channel-resize.test.ts > a screen sent again beside the output, and a page that does not read > (three tests)
 <check mark> ... channel-resize.test.ts > the socket that gave a terminal its size > (three tests)
 <check mark> ... terminals.test.ts > a terminal a host opens as a stream > is told the size a page last asked, once for each size it takes
 <check mark> ... pane-screen.test.ts > a private tmux server > gives the pane's columns and rows with its screen, read through the control client 57ms
```

### Greps of the changed names

`grep -rn --exclude=local.yml <name> src tests config docs README.md`:

- `ptyBytesOf`: 0 hits; its one user, `pty-wire.ts`, uses `ptyPayloadOf` (3 hits: definition, import, call).
- `release(` of `StreamTerminals`: no hit left in `src/lib/server/machine/pty` or `apps/tools/run`; the other `release(` hits are other modules' own functions (`relay-life.ts`, `registry.ts`, test gates).
- `streams.size(`: `channel.ts:835`, `stream-actions.ts:95`, `terminals.test.ts:104-107`, `terminals-tmux.test.ts:96`, all with the new three arguments.
- `PtyListener`: `pty-wire.ts`, and `terminals.svelte.ts:91,110,187`, which passes it through as a type and needs no change.
- `paneScreen`: `channel.ts` and `pane-screen.test.ts`, both reading `.screen` and `.size`.
- `smallest`: no hit about terminals in `src`, `tests`, `config`, `docs` or `README.md`; the hits left are other modules' own uses (editor selection, layout, forces, dates).
- `docs`: `grep -n -i -E "smallest|resiz|columns and rows" docs/*.md` finds only `docs/HELP.md:646` ("on a docked float's handle: resize it"), which is about floats.

## G90's new text and the new entry

```
- G90. A Terminal pane that starts reading a terminal is sent the terminal's screen as tmux holds it, with the pane's columns and rows beside it, every character above ASCII as itself and a line the pane wrapped sent as one line, whether the screen is read through tmux or through the control client, and whether the pane came with the page's load or by a move while another pane of the page reads the same terminal.
  Code: `paneScreen`, `cursorArgs`, `sizeAt` and `captureArgs` in `src/lib/server/machine/pty/panes/capture.ts`; `createParser` and `control` in `src/lib/server/machine/pty/tmux.ts`; `#attach`, `#screen` and `#sendScreen` in `src/lib/server/machine/pty/channel.ts`; `ptyPayloadOf` in `src/lib/state/sessions/terminal/terminal-payloads.ts`; `src/lib/state/sessions/terminal/pty/pty-wire.ts`, `src/lib/state/sessions/terminal/pty/pty-subscribe.ts`, `src/lib/state/client/socket.svelte.ts`.
  Test: `tests/server/machine/pty/pane-screen.test.ts`, 'sends a line the pane wrapped as one line', 'gives the same screen through the control client as through tmux' and "gives the pane's columns and rows with its screen, read through the control client" (tagged slow); `tests/server/machine/pty/tmux.test.ts`, 'decodes a reply to the text the pane holds', every row; `tests/state/sessions/terminal/moved-pane-screen.test.ts`, describe 'a Terminal pane that arrives in a page by a move', 'asks for the screen while another pane of the page reads the terminal', 'keeps the channel while one pane reads, and lets it go with the last'; `tests/state/sessions/terminal/grid-size.test.ts`, describe "a screen's size on the page's wire", 'hands the listener the columns and rows a screen carries, and none for a screen without them'.
- G165. When two grids show one terminal, in two windows or in one, exactly one of them holds the terminal's size, the one last typed in, clicked, focused or mounted, a tmux pane's or an app's stream terminal's alike; a grid that takes the size sends its box even when the pane already has that size, and a grid whose box cannot be measured (a background tab) asks for its terminal without a size. After a resize that ran, on the socket or through the terminal route, every other page attached to the terminal is sent the screen again, read after the resize, carrying the new columns and rows and saying that page does not hold the size, one screen for resizes in a row, none to a page that left while it was read, and none held up by a page whose socket takes no screen; a stream terminal's replay is sent once over a chunk held for the page. Every other grid draws that screen at the pane's columns and rows, scrolling inside its box, and sends no resize when its box changes, whatever size its box fits, until it is typed in, clicked or focused; a touch of the grid that holds the size at its own size sends nothing and fits nothing.
  Code: `#sendAgain`, `resized`, `#resize`, `#screen`, `#sendScreen` and `#attach` in `src/lib/server/machine/pty/channel.ts`; `TerminalSizes` and `terminalSize` in `src/lib/server/machine/pty/panes/sizes.ts`; `isGeometry` in `src/lib/server/machine/pty/sessions.ts`; the `resized` option in `src/lib/server/machine/pty/routes.ts` and its wiring in `src/routes/api/(sessions)/terminal/+server.ts`; `size` and `sized` of `StreamTerminalSet` in `src/lib/server/machine/apps/tools/run/stream-terminals.ts`; the resize branch of `streamAction` in `src/lib/server/machine/apps/tools/run/stream-actions.ts`; `PtyPayload` and `TerminalResize` in `src/lib/data/model/machine/model-machine.ts`; `ptyPayloadOf` in `src/lib/state/sessions/terminal/terminal-payloads.ts`; `gridSize` and `gridSizer` in `src/lib/state/sessions/terminal/pty/grid-size.ts`; `resizeOnSocket`, `claimSize`, `heldBy` and the `sized` map of `createPtyWire` in `src/lib/state/sessions/terminal/pty/pty-wire.ts`; `attach` in `src/lib/state/sessions/terminal/pty/pty-subscribe.ts`; `claimSize` and `subscribePty` of the store in `src/lib/state/sessions/terminals.svelte.ts`; `gridSizer`'s wiring and the `pane` class in `src/lib/views/sessions/terminal/grid/TerminalGrid.svelte`.
  Test: `tests/server/machine/pty/channel-resize.test.ts`, describe 'a resize of a terminal that two sinks read', every row; describe 'a screen sent again beside the output, and a page that does not read', every test; describe 'the socket that gave a terminal its size', every test; `tests/state/sessions/terminal/grid-size.test.ts`, describe 'the size a grid takes', every row; describe 'two grids of one terminal in one window'; describe 'a grid mounted where its box cannot be measured'; describe "a screen's size on the page's wire", "hands the listener whether the page holds the size, unknown for a screen sent before the page's last resize reached the server"; `tests/server/machine/apps/tools/terminals/terminals.test.ts`, 'is told the size a page last asked, once for each size it takes'.
```

G90's old Code line names `src/lib/server/machine/pty/capture.ts`; the file is `src/lib/server/machine/pty/panes/capture.ts` (`ls src/lib/server/machine/pty/panes`), corrected above. The last guarded entry is G164 (`grep -o "^- G[0-9]*\." .scratch/migration/agents/guarded.md | sort -t G -k2 -n | tail -1`), so the new entry is numbered G165.

## The files, with line counts (base, now)

`wc -l` of each file in the worktree and in `../migration-O215-base`, after the last change of round 2:

| File | Base | Now |
| --- | --- | --- |
| `src/lib/data/model/machine/model-machine.ts` | 849 | 863 |
| `src/lib/server/machine/apps/tools/run/stream-actions.ts` | 104 | 111 |
| `src/lib/server/machine/apps/tools/run/stream-terminals.ts` | 363 | 355 |
| `src/lib/server/machine/pty/channel.ts` | 785 | 871 |
| `src/lib/server/machine/pty/panes/capture.ts` | 321 | 343 |
| `src/lib/server/machine/pty/panes/sizes.ts` | new | 83 |
| `src/lib/server/machine/pty/routes.ts` | 546 | 553 |
| `src/lib/server/machine/pty/sessions.ts` | 861 | 866 |
| `src/lib/state/sessions/terminal/pty/grid-size.ts` | new | 211 |
| `src/lib/state/sessions/terminal/pty/pty-subscribe.ts` | 139 | 152 |
| `src/lib/state/sessions/terminal/pty/pty-wire.ts` | 138 | 223 |
| `src/lib/state/sessions/terminal/terminal-payloads.ts` | 107 | 135 |
| `src/lib/state/sessions/terminals.svelte.ts` | 875 | 878 |
| `src/lib/views/sessions/terminal/grid/TerminalGrid.svelte` | 519 | 520 |
| `src/routes/api/(sessions)/terminal/+server.ts` | 38 | 40 |
| `tests/server/machine/apps/tools/terminals/terminals-tmux.test.ts` | 145 | 145 |
| `tests/server/machine/apps/tools/terminals/terminals.test.ts` | 250 | 255 |
| `tests/server/machine/pty/channel-fixture.ts` | new | 246 |
| `tests/server/machine/pty/channel-resize.test.ts` | new | 528 |
| `tests/server/machine/pty/channel.test.ts` | 620 | 490 |
| `tests/server/machine/pty/pane-screen.test.ts` | 100 | 130 |
| `tests/state/sessions/terminal/grid-size.test.ts` | new | 476 |
| `docs/diagrams/channels.dot`, `channels.svg`, `layer-views.dot`, `layer-views.svg`, `layers.dot`, `layers.svg` | | regenerated by `npm run diagrams` |

## Judgment calls the brief left open

1. Paths beyond the ruled list. `stream-actions.ts` (the resize a stream terminal takes through the terminal route) stated the smallest-of rule in its head comment and answered a resize with "changes nothing"; the ruling asks every comment stating that rule rewritten, and item 2 of the ruling asks a route resize to re-send, so its resize branch now gives the size and calls `resized`. `terminals-tmux.test.ts:96` called `streams.size` with the removed page argument. `channel.test.ts` passed 880 lines with case 1's table, so the table moved unchanged to `channel-resize.test.ts`, and the doubles both files use (`recorder`, `driver`, `settle`, `rows`, `streamTerminal`, the constants) moved to `channel-fixture.ts`.
2. A resize the route or the socket gives a stream terminal is checked by one predicate, `isGeometry` in `sessions.ts` (a whole number from 1 to `MAX_GEOMETRY`, 2000), which `terminalSize` in `panes/sizes.ts` and `stream-actions.ts` use, the bounds `#resize` checked inline before; a stream resize through the route outside them is refused `bad-terminal`, where before any resize was answered with success and ignored.
3. `release` is removed with nothing in its place: under the last-asked rule a page that leaves does not change the stream's size. `rebind` still resets `sent` to null, so a stream rebound to a new host is told the next size a page asks.
4. A tmux terminal re-sends the other sinks after every resize that ran, also when the pane already had that size, since the server does not hold the pane's last size; a stream terminal re-sends when its size changed or when the resizing socket took the size from another socket or from none (`channel.ts:842`), so a second resize from A at the same size sends nothing and a resize from B at A's size re-sends A. A grid that holds the size sends a resize only when the pane's size differs from its box (`grid-size.ts:87-88`); a grid that does not hold it sends its box on a touch whatever the pane's size (`grid-size.ts:83-84`).
5. The base's `channel.ts:113-116` doc comment ("A number of any value, as the page's resize reports it ...") preceded a blank line and no declaration; it is removed, and `terminalSize` with its own doc comment is in `panes/sizes.ts`.
6. A grid fits its box through the fit addon's `fit()` when it takes its box's size, as before, and through `term.resize` when it takes the pane's size.
7. The touches are `keydown`, `paste`, `drop`, `pointerdown` and `focusin` on the grid's host, in the capture phase, so the resize goes out before the keystroke it comes with.
8. A grid mounted where its box cannot be measured takes no size and does not hold the size at the mount, asks for its terminal with no resize (`GridSizer.size()` answers null, `pty-subscribe.ts` `attach`), and counts its first measured box as a touch, so it takes the size, fits and sends once it is shown. A Terminal grid in a background tab is mounted that way: every tab's view stays mounted, and a tab not shown is `display: none` (`src/lib/shell/panes/TabView.svelte:51,72-73`).
9. Three single-line edits were made with `sed -i` rather than the Edit tool, which the spec asks for: `terminals-tmux.test.ts:96` (the removed argument), `capture.ts:185` and `grid-size.ts:31,38` (the `export` dropped from three types). The resulting lines are the ones listed above.

## User-visible changes, for the look

View: a Terminal tab. State: one oculus terminal open in the app's window and the same terminal open in a second browser window of another size (one wider and taller, one narrower and shorter), Claude Code running in it; type into each window in turn, then resize each window.

- Before: the window typed into last resized the pane, and the other window kept its own size, so Claude Code's screen, drawn for the pane's size, showed broken lines and a misplaced prompt there until that window was resized. After: the other window is sent tmux's screen again at once and draws it at the pane's columns and rows; when its box is larger there is empty space beside or below the grid, when smaller the grid scrolls inside its box.
- Before: resizing either window resized the pane. After: resizing the window not typed in last changes nothing in the pane, also when its box fits the same size as the pane; that window keeps drawing at the pane's size until it is typed into, clicked or focused, and then it fits its box and the other window is redrawn at that size.
- Typing into, clicking or focusing the window not typed in last takes the size even when its box fits the same size as the pane: the other window is redrawn at once and stops following its own box.
- Two Terminal tabs of the same terminal in one window behave the same way: the tab typed in last holds the size, and the other is drawn at the pane's size.
- A terminal in a background tab no longer resizes the pane: a grid whose box cannot be measured asks for the terminal with no size and is drawn at the pane's size; it takes the size once its tab is shown.
- Opening the terminal in a window (a mount) sets the pane's size to that window's box, and the other window is redrawn at it.
- After a resize through the terminal route (with the socket closed, or open but not yet admitted to write), and after the socket of the window that holds the size reconnects (a server restart, a laptop waking), that window keeps holding the size, and sends its box again if the pane has another size; a window typed into, clicked or focused in the meantime holds the size instead.
- A terminal an app opened as a stream (an app's Pseudoterminal) behaves the same way: before, it took the smallest size of the windows showing it; after, it takes the size the window last typed in, clicked, focused or opened asked, and the other windows are sent the replay at that size.
- A by-hand terminal (one oculus did not start) is unchanged.

## Sentences of `docs/HELP.md` the change makes false

None. `grep -n -i "terminal" docs/HELP.md | grep -i -E "size|fit|column|row|window|second|scroll"` prints lines 265, 642 and 644 (agent detection, Cmd+F, Enter on a terminal row), none about a terminal's size; `grep -n -i -E "smallest|resiz|columns and rows" docs/*.md` prints only line 646, about a docked float.

## Anything in the brief that was wrong or impossible

- The stream terminal case, ruled in `agents/briefs/O215-cases.md`.
- `channel.test.ts` could not hold case 1's table under the 880-line rule (917 lines with it), so the table has its own file, as judgment call 1 says.

## Repair round 1

All fourteen rulings of `agents/briefs/O215-round-1.md` are built; nothing is handed back. Two first runs did not reach the assertion their item is about, stated under items 3 and 5 below. Every new or changed test was written before this round's `src` change and run on the worktree as it stood; the first runs below are those runs (`env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=4 --reporter=verbose tests/server/machine/pty/channel-resize.test.ts tests/state/sessions/terminal/grid-size.test.ts`, then the stream row alone after the fixture's `write` was corrected to the hub's `notices()`). The passing runs are the same command after the change: `Test Files  2 passed (2)`, `Tests  27 passed (27)`.

### Per item

**Item 1 (B1), a stream terminal's output sent twice.** `src/lib/server/machine/pty/channel.ts:671-679`: the stream branch of `#screen` reads the replay after the queue wait, returns when the sink left, then `this.#hub.unsubscribe(sink, [channel])` and `this.#hub.subscribe(sink, [channel], false)` (lines 674-675) right before the screen is sent, so a chunk the hub holds pending for the sink is dropped. `#sendReplay` is folded into this branch. Test: `channel-resize.test.ts:318`, with `slowRecorder`, `drawnText` and `timesIn` added to `tests/server/machine/pty/channel-fixture.ts:42-85` and `write` added to `streamTerminal()` (`channel-fixture.ts:241-244`).

```
 x ... > sends B a stream terminal's replay once over a chunk held for B, so B shows every byte once 218ms
   -> expected 'one two two ' to be 'one two ' // Object.is equality
```

Pass: `<check mark> ... > sends B a stream terminal's replay once over a chunk held for B, so B shows every byte once 209ms`.

**Item 2 (B2), another page's socket in the command chain.** `channel.ts:676-677` and `705-706`: `#screen` calls `#sendScreen` and awaits it only when `inChain` is false. The pane read stays inside the chain (`#sendAgain` still runs `#screen(sink, id, true)` in `#chain`), and `sink.send` is called synchronously in order, so the chain does not wait for a socket that does not take the screen. Test: `channel-resize.test.ts:349`, B's sends held unsettled from before A's resize to the end.

```
 x ... > keeps A's input and A's own screen moving while B's socket takes no screen 1110ms
   -> expected [ [ [ 90, 20, false ] ], false ] to deeply equal [ [ [ 90, 20, false ] ], true ]
```

Pass: `<check mark> ... > keeps A's input and A's own screen moving while B's socket takes no screen 159ms`.

**Item 3 (B3), a grid mounted where its box cannot be measured.**
- `src/lib/state/sessions/terminal/pty/pty-subscribe.ts:53,56`: `attach` takes `size: () => PtySize | null` and `ahead: (size: PtySize | null) => boolean`; `settle` (lines 94-113) posts nothing for an absent size and counts a size gone absent as holding still. Head comment, lines 18-21.
- `src/lib/state/sessions/terminal/pty/pty-wire.ts:118-122,138-141`: `subscribePty` takes the size that may be absent, and its `ahead` answers true with no resize sent when it is null.
- `src/lib/state/sessions/terminals.svelte.ts:176-190`: the store's `subscribePty` type and doc.
- `src/lib/state/sessions/terminal/pty/grid-size.ts:99-103,178`: `GridSizer.size()` answers the box while the grid sets the size and null otherwise, null while the box cannot be measured.
- `src/lib/views/sessions/terminal/grid/TerminalGrid.svelte:365-369`: the subscribe passes `() => sizes.size()`.
- The first measured box still counts as a touch only through `gridSizer`'s `box()` (`grid-size.ts:167-174`, unchanged rule).

How the server answers a subscribe that carries no size: `channel.ts:644-650`, `#attach` takes the size the socket asked before it attached from `#asked` (set at `channel.ts:512-513` by a resize from a sink not yet attached); with none there, no resize is chained, and `#screen(sink, id, false)` at line 650 reads the pane at the size it has. `paneScreen` returns that size with the screen (`capture.ts`, `#{pane_width}` and `#{pane_height}` in the cursor read), so the grid is drawn at the pane's size from the screen it receives, and the pane keeps its size.

Test: `grid-size.test.ts:316-338`, two grids on two stand-in sockets: the one mounted at 106x32 sends `{ type: 'resize', channel: 'pty:a1b2c3-shell', cols: 106, rows: 32 }`, the one mounted with no measurable box sends nothing and subscribes to the channel, and the first still answers 106x32. Its first run failed before the assertion, since `size()` did not exist on the worktree as it stood:

```
 x ... > a grid mounted where its box cannot be measured > asks for its terminal with no resize, and the grid that holds the size keeps it 0ms
   -> holding.sizer.size is not a function
```

Pass: `<check mark> ... > a grid mounted where its box cannot be measured > asks for its terminal with no resize, and the grid that holds the size keeps it 0ms`.

**Item 4 (B4), two overlapping reads for one sink.** `channel.ts:229-232`: `#reads`, a counter that numbers each pane read, and `#reading`, per sink and terminal the number of the last read begun. `channel.ts:680-684` takes a number before the read; `channel.ts:700-701` returns with nothing sent when a later read for the same sink and terminal began, else clears the entry. The output held for the later read is its `after` buffer in `#opening`, which the later read sends behind its screen; the earlier read's buffer stops collecting once the later read replaces it. `remove` deletes the sink's entries (line 540) and `close` clears them (line 576). Test: `channel-resize.test.ts:380`, the capture of the first read held until after the second read's screen was sent and output emitted.

```
 x ... > sends a sink whose two reads overlap, the earlier ending last, the later screen once and the output after its reply once 157ms
   -> expected [ [ true, false ], +0 ] to deeply equal [ [ true ], 1 ]
```

(Before the change the sink got two screens, the later one first and the earlier one last, and the earlier screen wiped the output that came after the later read.) Pass: `<check mark> ... > sends a sink whose two reads overlap, the earlier ending last, the later screen once and the output after ...`.

**Item 5 (B5), a fit on every keystroke.** `grid-size.ts:76-79`: a touch whose box equals the pane's size takes nothing and sends nothing; otherwise it takes and sends the box. `grid-size.ts:146-149`: `touch()` measures the box at the touch (`box = measured()`). `grid-size.ts:129-142`: the grid keeps the size it was last given and tells `drawn` whether that differs from the box after every event, so the mark of a grid drawn at the pane's size clears when the box comes to equal the pane. Rows: 'keys pressed while the pane equals the box: no fit, nothing sent' and 'a key pressed after the box changed, before its resize settled: fits and sends the box just measured', plus 'a grid typed into whose box equals the pane'. Their first run failed at `one.sizer.size is not a function` (the row's last read, `size()`, added by item 3) before reaching the item 5 assertion, for every row of the table. On the code as it stood, `gridSize`'s touch branch returned `take: box` whatever the pane's size (the line replaced at `grid-size.ts:77`), so a key while the pane equals the box called `fit.fit()`. Passes: `<check mark> ... 'keys pressed while the pane equals th...' 0ms`, `<check mark> ... 'a key pressed after the box changed, ...' 0ms`, `<check mark> ... 'a grid typed into whose box equals th...' 0ms`.

**Item 6 (case 7).** `channel-resize.test.ts:100,150-160,272-275,295-301`: the two-resizes row emits `output between the resizes` from the pane between the two resizes, its screen read holds it from then on, and the row asserts that A and B each show it once, with B's one screen at 100x25. This row passed on its first run: `<check mark> ... 'two sinks, A resizes twice in a row w...' 103ms`, and passes after: `106ms`.

**Item 7 (S1).** `pty-wire.ts:4-7`: the head comment says the server sends the screen at version 0 to a socket that attaches (`#attach`) and, after a resize, to every other socket attached to the terminal (`#sendAgain`). Lines 13-24 no longer name `#sendAgain` a second time, so the file says one thing.

**Item 8 (S2).** `grid-size.ts:21,56`: `GridSizing` and `gridSize` are local. The case 3 table is `grid-size.test.ts:75-314`, 13 rows driven through `gridSizer` with a stand-in box, `byHand: true` for the by-hand row, recording each size taken as `[size, 'fit' | 'resize']`, the sizes sent or posted, the final mark of being drawn at the pane's size, and `size()`. `sh utils/unused-exports.sh` prints the base's two lines, and its output is identical to `../migration-O215-base/unused-exports.txt` (verification below). `MAX_GEOMETRY` is back in the list, as in the base: after item 9 nothing outside `sessions.ts` imports it.

**Item 9 (St3).** `src/lib/server/machine/pty/sessions.ts:70-78`: `isGeometry(value): value is number`, beside `MAX_GEOMETRY`, the one check that a value is a whole number from 1 to `MAX_GEOMETRY`; `geometry` uses it (line 384). `channel.ts:126-132`: `terminalSize` uses it and is no longer exported; `channel.ts` no longer imports `MAX_GEOMETRY`. `src/lib/server/machine/apps/tools/run/stream-actions.ts:13,93-96` imports `isGeometry` from `pty/sessions.ts` and refuses `bad-terminal` when either value fails it; it no longer imports the channel module.

**Item 10 (St4).** `pty-wire.ts:47-50`: `sizeKey` returns `[size.cols, size.rows].join('x')`. After `npm run diagrams`, `grep -c '"ch \*x\*"' docs/diagrams/channels.dot` prints `0`, and `git status --short docs/` no longer lists `channels.dot` or `channels.svg` (they equal the base); it lists `layer-views.dot`, `layer-views.svg`, `layers.dot` and `layers.svg`.

**Item 11 (St1).** `grid-size.ts:108-117` (the `gridSizer` doc, which had the 169-column line), `TerminalGrid.svelte:516` (now 99 columns), `pty-wire.ts:13-24` (no path split across lines). No comment line of the step's files is over 100 columns; the check's output is quoted below.

**Item 12 (St2).** The first build ran three `sed -i` commands, recorded under the ruling "Unapproved builder scripts":
- `sed -i '' 's/s\.streams\.size(echo\.id, {}, 100, 20);/s.streams.size(echo.id, 100, 20);/' tests/server/machine/apps/tools/terminals/terminals-tmux.test.ts`, which changed line 96;
- `sed -i '' 's/^export type PaneSize = /type PaneSize = /' src/lib/server/machine/pty/panes/capture.ts`, which changed line 185;
- `sed -i '' 's/^export type GridEvent =/type GridEvent =/; s/^export type GridSize = /type GridSize = /' src/lib/state/sessions/terminal/pty/grid-size.ts`, which changed lines 31 and 38.

This round made every edit with the Edit and Write tools; `npx prettier --write` formatted `sessions.ts`, `pty-subscribe.ts` and `channel-resize.test.ts`.

### Verification, the last round

`npm run diagrams` ran once, right before the last round, and the last round ran once.

| Check | Output |
| --- | --- |
| Changed and covering tests: `npx vitest run --reporter=dot` over `channel.test.ts`, `channel-resize.test.ts`, `pane-screen.test.ts`, `grid-size.test.ts`, `terminals.test.ts`, `terminals-tmux.test.ts`, `moved-pane-screen.test.ts`, `show-focus.client.test.ts`, `tests/routes/sessions/terminal-actions.test.ts`, `tests/routes/sessions/terminal.test.ts`, `terminals-page.test.ts`, `tests/server/machine/pty/tmux.test.ts` | `Test Files  12 passed (12)`, `Tests  105 passed (105)` |
| Tests of `isGeometry`'s callers: `tests/server/machine/pty/sessions.test.ts tests/server/machine/runs/commands/run.test.ts` | `Test Files  2 passed (2)`, `Tests  7 passed (7)` |
| Slow: `npx vitest run --tagsFilter slow tests/server/machine/pty/pane-screen.test.ts tests/server/machine/apps/tools/terminals/terminals-tmux.test.ts` | `Test Files  2 passed (2)`, `Tests  6 passed (6)` |
| `npm run check` | `COMPLETED 4776 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| `npx prettier --check` over the step's 21 files | `All matched files use Prettier code style!` |
| `npx eslint` over the 21 files | no output, exit 0 |
| `perl -ne 'print "$ARGV:$.:$_" if /[^\x00-\x7F]/; close ARGV if eof'` over the 21 files | no output, exit 0 |
| `npx vitest run tests/checks/tree/size.test.ts` | `Test Files  1 passed (1)`, `Tests  10 passed (10)`; `channel.ts` 877 lines, `terminals.svelte.ts` 876, `TerminalGrid.svelte` 520 (the limit) |
| `sh utils/tree/folder-check.sh` | no output, exit 0 |
| `sh utils/unused-exports.sh` | `Unused exports (223)`, `Unused exported types (106)`; `diff ../migration-O215-base/unused-exports.txt` against it prints nothing, exit 0 |
| `grep -c '"ch \*x\*"' docs/diagrams/channels.dot` | `0` |
| `awk 'length > 100'` per file, lines not in the base's copy | 13 lines, none a comment: 11 test titles (`pane-screen.test.ts` the third test's title; `channel-resize.test.ts` two `row:` titles and two `it` titles; `grid-size.test.ts` five `row:` titles and one `it` title) and two import lines (`channel-fixture.ts:11`, `channel-resize.test.ts:15`), whose path prettier keeps on one line. The base's own `tests/server/machine/pty` and `tests/state/sessions/terminal` files hold 18 lines over 100 columns. |

### Item 13

**History words.** The added comment lines and test titles (385 lines: every `+` line of `git diff -U0` and every line of the four new files that is a comment, an `it`, a `describe`, an `it.each` or a `row:`) were grepped with `grep -iwE "now|no longer|used to|previously|formerly|old|older|new|was|were|anymore|changed|fix|fixed|refuter|round|instead|before|again|still|until|legacy|replaces|replaced|step|O215|ruling"`: 66 hits. Every hit describes the order of events when the code runs ("read after the resize has run", "sent the screen again at the new size", "the size the stream was last sent", "no longer sets the size" of a grid after another grid took it, "each `#{name}` of it replaced by its value" of tmux's format). None names an earlier version of the code, a session, a step, a review or a reverted attempt; `grep -iwE "previously|formerly|used to|anymore|legacy|refuter|round|O215|ruling|fix|fixed|replaces|replaced"` matches only the tmux format line.

**Edits to existing assertions and predicates.** Each changed test was run on the unchanged tree: `terminals.test.ts` in the first build (its first run, quoted above under "The cases' first run"), and `pane-screen.test.ts` and `terminals-tmux.test.ts` in this round, as copies in the worktree's `.agents/scratch/base-run/` with their imports pointed at `../migration-O215-base`, run by a scratch config (`npx vitest run --config .agents/scratch/base-run/vitest.base.config.ts`). The `terminals-tmux` copy holds the first case only, with a 20000 ms limit in place of 60000 and a cast on the changed call, since the unchanged `size` takes a page argument. The scratch folder is removed.

- `terminals.test.ts:99-120`. Before: 'is told the smallest size of the pages that show it, and the next smallest when that page leaves', two pages sizing 120x30 and 80x40, one released, expecting the host told 120x30, 80x30, 120x30. After: 'is told the size a page last asked, once for each size it takes', four sizes asked (120x30, 80x40, 80x40, 90x20), expecting `size` to answer `[true, true, false, true]`, `sized` 90x20 and the host told 120x30, 80x40, 90x20. The rule changed under ruling 857, option (a), from the smallest size to the size last asked. On the unchanged tree: `-> double.streams.sized is not a function`.
- `pane-screen.test.ts:67,93` (`toContain` on `(await paneScreen(...)).screen`) and `:98` (`toBe(screen)` to `toEqual(screen)`), since `paneScreen` answers `{ screen, size }` in place of a string. On the unchanged tree: `sends a line the pane wrapped as one line` and `gives the same screen through the control client as through tmux` each fail with `the given combination of arguments (undefined and string) is invalid for this assertion`, and the added third test with `expected [ undefined, '90 20' ] to deeply equal [ { cols: 90, rows: 20 }, '90 20' ]`. Before the edit, the first build's first run showed the two existing tests passing on the unchanged tree.
- `terminals-tmux.test.ts:96`: `s.streams.size(echo.id, {}, 100, 20)` to `s.streams.size(echo.id, 100, 20)`, the call without the page argument; the assertion is unchanged. On the unchanged tree: `-> Test timed out in 20000ms.` (the host is never sized: the unchanged `size` reads `100` as the page, `20` as the columns and no rows).

**Existing helpers looked for, on the unchanged tree (`../migration-O215-base/src`).**
- Before `terminalSize`: `grep -rn "Number.isInteger" src` and `grep -rn "MAX_GEOMETRY" src`. The one check of a terminal's columns and rows was `geometry` in `sessions.ts:373-382`, which throws, plus an inline `Number.isInteger(cols)` check at `channel.ts:755` (the check `#resize` used). Item 9 makes `isGeometry` the one predicate, used by `geometry`, `terminalSize` and `stream-actions.ts`.
- Before `sizeKey`: `grep -rnE "join\('x'\)|cols\}x|'x'" src`. The only size key was the inline template at `pty-wire.ts:76`, which `sizeKey` replaces and which the screen's size now also needs.
- Before `ptyPayloadOf`: `grep -rn "payload" src/lib/state/sessions/terminal`. `terminal-payloads.ts:101-107` held `ptyPayloadShape` and `ptyBytesOf`; `ptyPayloadOf` is that reader extended with the size, and `ptyBytesOf` is gone.
- Before `cellsShape`: `grep -rnE "cols: z\.|rows: z\.|z\.number\(\)\.int\(\)" src` and `grep -rn "int()\.positive()\|int()\.min(1)" src/lib/state src/lib/data`. The same rule exists as `displayShape` in `src/lib/data/snapshot/schema/field.ts:56`, the reader of a manifest's `display:` key, used by `manifest.ts` and `run.ts`. Reusing it would tie the terminal payload to the manifest schema under a name that says `display:`, so `cellsShape` stays local to `terminal-payloads.ts` (my judgment).

**Judgment 4, corrected.** The wire sends every resize it is given (`pty-wire.ts` `resizeOnSocket`, lines 83-93). A keystroke in the grid that holds the size sends nothing because `gridSizer` sends only when the pane's size differs from the box (`grid-size.ts:76-79`, measured at the touch, item 5), not because the wire drops a repeated size.

### Handed back

Nothing.

## Repair round 2

Every item of `agents/briefs/O215-round-2.md` is built; nothing is handed back. Exactly one grid of a terminal holds the size, across windows through two new optional fields on the socket's messages (the reversible decision below) and within one window through the page's wire. The earlier sections of this report are brought up to date with the code as it stands: line 3, the ruling carried (item 3), the Verify 4 row, the verbose block, G165, the file table, judgment calls 2, 4, 5, 6 and 8, the user-visible section and the list of what was wrong or impossible.

### What changed

Server:
- `src/lib/server/machine/pty/panes/sizes.ts` (new, 83 lines): `TerminalSizes` keeps the size a socket asked of a terminal before it attached (`ask`, `asked`, which replace `#asked` of `channel.ts`), the socket whose resize of each terminal ran last (`#holder`), and per socket the turn of its last resize of each terminal (`#turns`). `took(id, sink, turn, valid)` records the turn, sets the holder for a valid size and answers whether the holder changed (lines 46-61); `of(sink, id)` answers `{ held, turn? }` for a screen (lines 64-68); `drop` and `clear` (lines 71-82). `terminalSize` moved here from `channel.ts` (lines 15-21) so `channel.ts` stays within 880 lines.
- `src/lib/server/machine/pty/channel.ts`: imports them (line 62); the resize message's shape takes `turn: z.number().optional().catch(undefined)` (line 137); `#sizes` replaces `#asked` (line 209); `inbound` keeps the asked size with its turn (line 496) and chains `#resize(id, message, sink)`; `remove` drops the sink (line 526), `close` clears (line 562); `#attach` takes the asked size from `#sizes` (line 631); `#sendScreen` adds `...this.#sizes.of(sink, id)` to every screen's payload (line 704); `resized` sets no holder for a resize through the route (line 743); `#resize` records the holder and turn before the resize runs (line 839), so a screen read while it runs says the new holder with the new turn, and a stream terminal re-sends the others when its size changed or the holder changed (line 842). Head comment lines 20-22.
- `src/lib/data/model/machine/model-machine.ts:493-502,513-521`: `PtyPayload` gains `held?: boolean` and `turn?: number`; `TerminalResize` gains `turn?: number`, with doc comments.

Page:
- `src/lib/state/sessions/terminal/terminal-payloads.ts:104-135`: `ptyPayloadShape` reads `held` and `turn`, and `ptyPayloadOf` answers them.
- `src/lib/state/sessions/terminal/pty/pty-wire.ts`: `turn`, `turns` and `holders` (lines 84-91); `resizeOnSocket` numbers each resize and records the terminal's turn when the socket is admitted (lines 108-121); `claimSize` (lines 124-135); `heldBy` (lines 137-142): a screen's `held`, or null when it carries none or echoes a turn older than the page's last resize of the terminal; `subscribePty` hears the socket's link from its first reader and clears the turns on a reconnect (lines 174-175), hands the listener `held` for a screen and null for a chunk (line 186), and drops the terminal's turn with its last reader (line 211). `PtyListener` takes the fourth argument (lines 51-62). Head comment lines 6-8 (St1: "The listener is told whether it was handed a screen or a chunk, ...") and 23-36.
- `src/lib/state/sessions/terminal/pty/grid-size.ts`: `GridSizing` is `{ pane, holding }` (lines 23-28); the events gain `held` on a screen and a `release` (lines 34-39); `gridSize` (lines 62-89): a mount claims and takes the box; a touch of a grid that does not hold the size claims, takes and sends the box whatever the pane's size; a touch of the holder at the pane's size returns nothing; a box change of a grid that does not hold the size takes the pane's size and sends nothing; a screen with `held === false` ends the hold; a release ends it and takes the size the other grid took. `gridSizer` takes `claim` (line 133), drops its mark when its hold ends or it stops (lines 147, 162-165, 208), and `size()` answers the box only while holding (line 204). Head comment lines 1-18.
- `src/lib/state/sessions/terminals.svelte.ts:176-180`: the store's `claimSize`, returned beside the other wire calls, each named one by one (881 lines).
- `src/lib/views/sessions/terminal/grid/TerminalGrid.svelte`: the size calls passed to `gridSizer` through `sizeCalls` of `grid-size.ts` (line 315), the listener's `held` passed to `sizes.screen`; head comment lines 12-14. 521 lines.

### The reversible decision of item 6: two optional fields

Shape: the page's resize `{ type: 'resize', channel, cols, rows, turn?: number }`, where `turn` is a page-wide count of the resizes the page sent; every screen's payload `{ bytes, cols?, rows?, held?: boolean, turn?: number }`, where `held` says whether the socket it goes to gave the terminal its size last and `turn` echoes the turn of that socket's last resize of the terminal the server had run when it read the screen. Both are optional and are ignored by a reader that does not know them; removing them is a change to `model-machine.ts`, `sizes.ts`, `channel.ts:137,704`, `terminal-payloads.ts` and `pty-wire.ts`.

Why the order of messages is not enough, from the code as it stands:
- The server sends one screen for overlapping reads of one terminal to one socket (`#reading`, round 1 item 4), and a re-send can take the place of the answer to a subscribe, so the page cannot count screens against its subscribes.
- Re-sends waiting in the chain are merged (`#again`), so one screen answers several resizes.
- A re-send the server sent before it ran this page's resize can arrive after the page sent that resize; by order alone the page would read it as the answer to its own resize, or as another page taking the size. The echoed `turn` tells the two apart: a screen whose turn is older than the page's last resize of the terminal is old, and the grid keeps its hold.
- Two pages whose boxes fit the same size are sent screens of the same size, so the size a screen carries does not say who holds it (the case this round exists for).

### Rows: first run and passing run

The first run was on the worktree as it stood before this round's `src` change, with the rows written: `env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=4 --reporter=verbose tests/server/machine/pty/channel-resize.test.ts tests/state/sessions/terminal/grid-size.test.ts`, which printed `Test Files  2 failed (2)`, `Tests  8 failed | 26 passed (34)`. No scratch program was used (P3). The passing run is the same command after the last change: `Test Files  2 passed (2)`, `Tests  34 passed (34)`.

| Row | First run | Passing run |
| --- | --- | --- |
| `grid-size.test.ts:197` "two windows whose boxes fit the same size, the other typed into last: a box change sends nothing and draws the grid at the pane's size" | `x ... 'two windows whose boxes fit the same ...'` `-> expected [ [ [ ...(2) ], [ ...(2) ], ...(1) ], ...(3) ] to deeply equal [ [ [ ...(2) ], [ ...(2) ], ...(1) ], ...(3) ]`: the grid took a 100x30 box with `fit`, sent `[100x30]`, was not drawn at the pane's size and answered 100x30 from `size()`, where nothing sent, the pane's size taken with `resize`, drawn at the pane's size and `size()` null were expected | `<check mark> ... 'two windows whose boxes fit the same ...' 0ms` |
| `channel-resize.test.ts:476` 'tells the socket that resized last that it holds the size, and the other that it does not, at the same size' (the server half of the row above) | `-> expected [ [ undefined, undefined ], ...(1) ] to deeply equal [ [ false, 1 ], [ true, 3 ] ]` | `<check mark> ... 157ms` |
| `grid-size.test.ts:130` 'a grid that does not hold the size typed into while its box equals the pane: it takes the size and sends its box' | `x ... 'a grid that does not hold the size ty...'`: sent `[]` where `[PANE]` was expected | `<check mark> ... 'a grid that does not hold the size ty...' 0ms` |
| `grid-size.test.ts:370` 'two grids of one terminal in one window' > 'the grid touched last holds the size, and the other stops holding it at that moment' | `-> expected [ { cols: 106, rows: 32 }, [], ...(4) ] to deeply equal [ { cols: 106, rows: 32 }, ...(5) ]` (the second grid sent nothing and the first kept holding) | `<check mark> ... 0ms` |
| `grid-size.test.ts:258` 'keys pressed in the grid that holds the size while the pane equals the box: no fit, nothing sent' (a touch of the holder at its own size) | passed on the first run, round 1's behaviour: `<check mark> ... 'keys pressed in the grid that holds t...' 0ms` | `<check mark> ... 'keys pressed in the grid that holds t...' 0ms` |
| `channel-resize.test.ts:488` 'sends the other pages a stream terminal touched at its own size by a socket that did not hold it, and tells its host nothing' | `-> expected [] to have a length of 1 but got +0` | `<check mark> ... 156ms` |
| `channel-resize.test.ts:503` 'sends no other attached socket a screen for a subscribe that carries no size' (P2: replaces the half of round 1's item 3 test that could not fail) | passed on the first run, the server's behaviour since round 1: `<check mark> ... 101ms` | `<check mark> ... 103ms` |
| `grid-size.test.ts:233` "a screen sent before the grid's own resize reached the server, so not known to say who holds the size: the grid keeps it" | `x ... 'a screen sent before the grid\'s own ...'`: `size()` answered null where BOX was expected | `<check mark> ... 0ms` |
| `grid-size.test.ts:455` "hands the listener whether the page holds the size, unknown for a screen sent before the page's last resize reached the server" | `-> expected [ undefined, undefined, ...(3) ] to deeply equal [ false, null, false, true, null ]` | `<check mark> ... 0ms` |
| `grid-size.test.ts:406` 'asks for its terminal with no resize, while a grid with a measured box sends its size' (the resize now carries `turn: 1`) | `-> expected [ [ { type: 'resize', ...(3) } ], ...(2) ] to deeply equal [ [ { type: 'resize', ...(4) } ], ...(2) ]` | `<check mark> ... 0ms` |

The table rows of `grid-size.test.ts` whose screens now carry `held` passed on both runs.

### Assertions of `grid-size.test.ts` this round edited

Every existing line this round changed, from the round's snapshot (`.agents/worktrees/migration-O215-round-2/`) to the file as it landed; no other test file had an existing line changed.

| Line now | Before | After |
| --- | --- | --- |
| 100 | row 'a grid that does not hold the size is sent a screen at the pane size: it takes 102x29 and sends nothing' | row "a grid sent the screen another socket's resize caused: it takes 102x29, stops holding the size and sends nothing" |
| 103, 117, 133, 150, 184, 287, 303 | `{ ..., call: 'screen', size: PANE }` | `{ ..., call: 'screen', size: PANE, held: false }`; the rows' expectations unchanged |
| 130 | row 'a grid typed into whose box equals the pane: it keeps that size, fits nothing and sends nothing' | row 'a grid that does not hold the size typed into while its box equals the pane: it takes and sends that size, so the other grids stop holding it' |
| 138-139 | `took` ends `[PANE, 'resize']` | `took` ends `[PANE, 'resize'], [PANE, 'fit']` |
| 141 | `sent: []` | `sent: [PANE]` |
| 213 | row 'screens at the sizes the grid asked, the older first: it still holds the size and sends its next box' | row "screens answering the grid's own resizes, the older first: it still holds the size and sends its next box" |
| 217-218 | `call: 'screen', size: BOX` and `size: NARROWER` | the same with `held: true` |
| 250 | `{ box: BOX, call: 'screen', size: null }` | `{ box: BOX, call: 'screen', size: null, held: null }` |
| 258 | row 'keys pressed while the pane equals the box: no fit, nothing sent' | row 'keys pressed in the grid that holds the size while the pane equals the box: no fit, nothing sent' |
| 406 | it 'asks for its terminal with no resize, and the grid that holds the size keeps it' | it 'asks for its terminal with no resize, while a grid with a measured box sends its size' |
| 415-418 | expects `[shown.sent, behind.sent, behind.subscribed, holding.sizer.size()]` to be the resize `{ type: 'resize', channel, cols: 106, rows: 32 }`, the subscribe, and `BOX` | expects `[shown.sent, behind.sent, behind.subscribed]` to be the resize with `turn: 1` and the subscribe; whether the holding grid keeps the size is checked by the rows of the table |

### Verification

Tests, after the change (the comment-only edits named under "the last round" came after the first two lines and before the third):
- `env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=4 --reporter=dot tests/state/sessions/ tests/server/machine/pty/ tests/routes/sessions/ tests/server/machine/apps/tools/terminals/ tests/server/root/`: `Test Files  54 passed (54)`, `Tests  556 passed (556)`.
- The covering list, `tests/server/machine/runs/commands/run.test.ts tests/server/machine/pty/ tests/server/machine/apps/tools/terminals/ tests/routes/sessions/terminal-actions.test.ts tests/routes/sessions/terminal.test.ts tests/state/sessions/` (which hold `channel.test.ts`, `channel-resize.test.ts`, `pane-screen.test.ts`, `sessions.test.ts`, `tmux.test.ts`, `terminals.test.ts`, `terminals-tmux.test.ts`, `terminals-page.test.ts`, `grid-size.test.ts`, `moved-pane-screen.test.ts`, `show-focus.client.test.ts`): `Test Files  35 passed (35)`, `Tests  362 passed (362)`.
- Slow, `--tagsFilter slow --testTimeout 20000 tests/server/machine/pty/pane-screen.test.ts tests/server/machine/apps/tools/terminals/terminals-tmux.test.ts`: `Test Files  2 passed (2)`, `Tests  6 passed (6)`.
- The round's two files, verbose: `Test Files  2 passed (2)`, `Tests  34 passed (34)`.

The last round: `npm run diagrams` ran once, right before it, and the last round ran twice. The first run was red on its long-line check in three files the step changes: comment lines of 101 columns at `pty-wire.ts:137`, `TerminalGrid.svelte:311` and `grid-size.ts:24`, each shortened to one line within 100 columns. The second run, every line below, over the 22 files the step changes (`git status --short --untracked-files=all`, outside `.agents/`, `.scratch/` and `docs/`):

| Check | Output |
| --- | --- |
| `npm run check` | `COMPLETED 4777 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| `npx prettier --check` | `All matched files use Prettier code style!` |
| `npx eslint` | no output, `eslint exit 0` |
| `perl -ne 'print "$ARGV:$.:$_" if /[^\x00-\x7F]/; close ARGV if eof'` and `LC_ALL=C perl -ne '... /[^\x20-\x7E\n]/ ...'` | no output |
| `wc -l` | `871 src/lib/server/machine/pty/channel.ts`, `878 src/lib/state/sessions/terminals.svelte.ts`, `520 src/lib/views/sessions/terminal/grid/TerminalGrid.svelte` |
| `grep -c '"ch \*x\*"' docs/diagrams/channels.dot` | `0`; `git status --short docs` lists `layer-views.dot`, `layer-views.svg`, `layers.dot`, `layers.svg` |
| `npx vitest run tests/checks/tree/size.test.ts` | `Test Files  1 passed (1)`, `Tests  10 passed (10)` |
| `sh utils/tree/folder-check.sh` | no output, `folder exit 0`; `src/lib/server/machine/pty/panes` 8 items |
| `sh utils/unused-exports.sh` diffed against `../migration-O215-base/unused-exports.txt` | no output, `diff exit 0` |
| comment lines over 100 columns | `terminals.svelte.ts:684`, `TerminalGrid.svelte:297,305,415`, each an `eslint-disable-next-line` line that the base holds (`terminals.svelte.ts:678`, `TerminalGrid.svelte:299,307,410` there) |

The lines over 100 columns that are not comments are test titles and two import paths, as in round 1, plus this round's titles in `channel-resize.test.ts:476,488` and `grid-size.test.ts:130,197,233,370,406,455`.

Greps of the changed names (`grep -rn` over `src tests docs README.md`, and `config` with `--exclude=local.yml`): `claimSize` in `pty-wire.ts`, `terminals.svelte.ts:180`, `TerminalGrid.svelte:167,319`, `grid-size.ts:11` (comment) and `grid-size.test.ts:6,372`; `TerminalSizes` and `terminalSize` in `sizes.ts` and `channel.ts:62,209,838`; `PtyListener` in `pty-wire.ts` and `terminals.svelte.ts:91,110,193`; `#asked` of the channel has no hit left (the hits in `uncut-reads.svelte.ts` are its own field). No hit in `config`, `docs` or `README.md`.

History words: the added comment lines and test titles (464 lines, every `+` line of `git diff -U0` and every line of the new files that is a comment, an `it`, a `describe`, an `it.each` or a `row:`) grepped with `grep -iwE "previously|formerly|used to|anymore|legacy|refuter|round|O215|ruling|fix|fixed|replaces|replaced"`: 1 hit, the tmux format line ("each `#{name}` of it replaced by its value").

### Judgment calls of this round

1. Two paths are beyond every write list (the brief's, the cases ruling's and round 1's widening). `panes/sizes.ts`: `channel.ts` had 877 lines and the holder, the turns and the asked sizes do not fit within 880 there. `src/lib/state/sessions/terminals.svelte.ts`: the grid reaches the wire only through the terminals store, so the store carries the wire's `claimSize` and passes the size a grid may lack (`PtySize | null`) to `subscribePty`.
2. The wire hears the socket's link from when it is built (`createPtyWire`), and clears the turns at every change of the link; `tests/state/sessions/terminal/show-focus.client.test.ts` builds the store over a stand-in socket that has `onLink`.
3. The server records the holder and the turn before a tmux resize runs, so a failed tmux resize still leaves its socket holding the size, with no screen re-sent (the pane did not change size). The page that held the size before is then sent nothing and keeps holding it, so two grids hold the size until either one resizes.
4. A grid that holds the size and closes leaves the server's word that its page holds it; another grid of that page does not take the hold from a screen that says so, and holds only once it is touched.
5. After a resize through the terminal route no socket holds the size (`resized`, `channel.ts:743`), so every grid stops holding until one is touched.
6. A screen says `held: true` to every grid of the page whose socket holds the size; a grid takes its hold only from its own mount or touch, never from a screen, so of two grids of one page only the one touched last holds it.

### Handed back

Nothing.
