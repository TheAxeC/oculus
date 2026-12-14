# O215 builder report

Everything in the brief is done, with the orchestrator's ruling on the first run's hand-back (`agents/briefs/O215-cases.md`) carried: stream terminals take the size a page last asked and re-send the replay (ruling item 1), the POST resize re-sends the other pages (item 2), and item 4 is read per terminal (item 3). Two lines on `sh utils/unused-exports.sh` remain against the base and are explained under the DONE / NOT DONE table: `gridSize` and `GridSizing`, imported only by the test of case 3.

## Open items of the state file, verbatim

The section "## Open items" of `.scratch/migration/orchestrator-state.md` (line 186) holds no item: `sed -n 186,195p .scratch/migration/orchestrator-state.md` prints the heading, blank lines and the closing paragraph "An entry leaves this list for the closed log the moment Axel rules on it. ..." only.

## The ruling carried

1. Stream terminals follow ruling 857, option (a). `StreamTerminalSet.size(id, cols, rows)` in `src/lib/server/machine/apps/tools/run/stream-terminals.ts` takes the size a page last asked and answers whether it changed; the per-page `sizes` map, `release` and `#follow` (the smallest-of rule) are gone; `sized(id)` reads the current size. `StreamTerminals` in `channel.ts` has `size` (returning boolean) and `sized`, and no `release`. The replay carries `sized(id)`; a resize that changed the size sends every other sink the replay (`#sendAgain`). Case 1's table has the stream row and a stream row through the route.
2. `routes.ts` has the `resized` option, called after a tmux resize that ran and passed to `streamAction`; `src/routes/api/(sessions)/terminal/+server.ts` passes `(id) => server.terminals.resized(id)`. Case 1's table has the route row.
3. A grid holds the size while the last screen it was sent carries a size it asked since it was last typed in, clicked, focused or mounted (`gridSize` in `grid-size.ts`), read per terminal.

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
| Verify 4, unused exports | against the base: `MAX_GEOMETRY` leaves the list (imported by `channel.ts`); two lines added, `src/lib/state/sessions/terminal/pty/grid-size.ts: gridSize` and `src/lib/state/sessions/terminal/pty/grid-size.ts: GridSizing`, both imported only by `tests/state/sessions/terminal/grid-size.test.ts`, which case 3 ("a pure function of the module item 3 adds ... A test, one table") needs. `PaneSize`, `GridEvent` and `GridSize` were listed and are now local types. |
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
 <check mark> ... grid-size.test.ts > the size a grid takes > (11 rows)
 <check mark> ... grid-size.test.ts > one grid told what happened to it > (4 rows)
 <check mark> ... grid-size.test.ts > a screen's size on the page's wire > hands the listener the columns and rows a screen carries, and none for a screen without them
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
- G165. When two grids show one terminal, the grid last typed in, clicked, focused or mounted sets the terminal's size, a tmux pane's or an app's stream terminal's alike; after a resize that ran, on the socket or through the terminal route, every other page attached to the terminal is sent the screen again, read after the resize and carrying the new columns and rows, one screen for resizes in a row and none to a page that left while it was read; every other grid draws that screen at the pane's columns and rows, scrolling inside its box, and sends no resize when its box changes until it is typed in, clicked or focused.
  Code: `#sendAgain`, `resized`, `#resize`, `#screen` and `terminalSize` in `src/lib/server/machine/pty/channel.ts`; the `resized` option in `src/lib/server/machine/pty/routes.ts` and its wiring in `src/routes/api/(sessions)/terminal/+server.ts`; `size` and `sized` of `StreamTerminalSet` in `src/lib/server/machine/apps/tools/run/stream-terminals.ts`; the resize branch of `streamAction` in `src/lib/server/machine/apps/tools/run/stream-actions.ts`; `gridSize` and `gridSizer` in `src/lib/state/sessions/terminal/pty/grid-size.ts`; the `sized` map of `createPtyWire` in `src/lib/state/sessions/terminal/pty/pty-wire.ts`; `gridSizer`'s wiring and the `pane` class in `src/lib/views/sessions/terminal/grid/TerminalGrid.svelte`.
  Test: `tests/server/machine/pty/channel-resize.test.ts`, describe 'a resize of a terminal that two sinks read', every row; `tests/state/sessions/terminal/grid-size.test.ts`, describe 'the size a grid takes' and describe 'one grid told what happened to it', every row; `tests/server/machine/apps/tools/terminals/terminals.test.ts`, 'is told the size a page last asked, once for each size it takes'.
```

G90's old Code line names `src/lib/server/machine/pty/capture.ts`; the file is `src/lib/server/machine/pty/panes/capture.ts` (`ls src/lib/server/machine/pty/panes`), corrected above. The last guarded entry is G164 (`grep -o "^- G[0-9]*\." .scratch/migration/agents/guarded.md | sort -t G -k2 -n | tail -1`), so the new entry is numbered G165.

## The files, with line counts (base, now)

| File | Base | Now |
| --- | --- | --- |
| `src/lib/data/model/machine/model-machine.ts` | 849 | 855 |
| `src/lib/server/machine/apps/tools/run/stream-actions.ts` | 104 | 111 |
| `src/lib/server/machine/apps/tools/run/stream-terminals.ts` | 363 | 355 |
| `src/lib/server/machine/pty/channel.ts` | 785 | 864 |
| `src/lib/server/machine/pty/panes/capture.ts` | 321 | 343 |
| `src/lib/server/machine/pty/routes.ts` | 546 | 553 |
| `src/lib/state/sessions/terminal/pty/grid-size.ts` | new | 170 |
| `src/lib/state/sessions/terminal/pty/pty-wire.ts` | 138 | 156 |
| `src/lib/state/sessions/terminal/terminal-payloads.ts` | 107 | 128 |
| `src/lib/views/sessions/terminal/grid/TerminalGrid.svelte` | 519 | 519 |
| `src/routes/api/(sessions)/terminal/+server.ts` | 38 | 40 |
| `tests/server/machine/apps/tools/terminals/terminals-tmux.test.ts` | 145 | 145 |
| `tests/server/machine/apps/tools/terminals/terminals.test.ts` | 250 | 255 |
| `tests/server/machine/pty/channel-fixture.ts` | new | 190 |
| `tests/server/machine/pty/channel-resize.test.ts` | new | 292 |
| `tests/server/machine/pty/channel.test.ts` | 620 | 490 |
| `tests/server/machine/pty/pane-screen.test.ts` | 100 | 130 |
| `tests/state/sessions/terminal/grid-size.test.ts` | new | 287 |
| `docs/diagrams/channels.dot`, `channels.svg`, `layer-views.dot`, `layer-views.svg`, `layers.dot`, `layers.svg` | | regenerated by `npm run diagrams` |

## Judgment calls the brief left open

1. Paths beyond the ruled list. `stream-actions.ts` (the resize a stream terminal takes through the terminal route) stated the smallest-of rule in its head comment and answered a resize with "changes nothing"; the ruling asks every comment stating that rule rewritten, and item 2 of the ruling asks a route resize to re-send, so its resize branch now gives the size and calls `resized`. `terminals-tmux.test.ts:96` called `streams.size` with the removed page argument. `channel.test.ts` passed 880 lines with case 1's table, so the table moved unchanged to `channel-resize.test.ts`, and the doubles both files use (`recorder`, `driver`, `settle`, `rows`, `streamTerminal`, the constants) moved to `channel-fixture.ts`.
2. A resize the route or the socket gives a stream terminal is checked by one function, `terminalSize` in `channel.ts` (a whole number from 1 to `MAX_GEOMETRY`, 2000), the bounds `#resize` checked inline before; a stream resize through the route outside them is refused `bad-terminal`, where before any resize was answered with success and ignored.
3. `release` is removed with nothing in its place: under the last-asked rule a page that leaves does not change the stream's size. `rebind` still resets `sent` to null, so a stream rebound to a new host is told the next size a page asks.
4. A tmux terminal re-sends the other sinks after every resize that ran, also when the pane already had that size, since the server does not hold the pane's last size; a stream terminal re-sends only when its size changed (`size` answers false otherwise), which the ruling's "a second resize from A at the same size sends nothing" asks. A page sends a resize only for a size its wire does not already hold, so a keystroke in the grid that holds the size sends nothing.
5. The base's `channel.ts:113-116` doc comment ("A number of any value, as the page's resize reports it ...") preceded a blank line and no declaration; `terminalSize` and its doc comment take its place.
6. A grid fits its box through the fit addon's `fit()` when it takes its box's size, as before, and through `term.resize` when it takes the pane's size. The page's wire records a screen's size as the size the window has, so a grid that takes the size back after another grid took it sends its resize.
7. The touches are `keydown`, `paste`, `drop`, `pointerdown` and `focusin` on the grid's host, in the capture phase, so the resize goes out before the keystroke it comes with.
8. A grid mounted where its box cannot be measured takes no size at the mount and counts its first measured box as a touch, so it fits and sends once it is shown. Its subscribe still sends the grid's size at the mount (xterm's default 80x24), as before this step; whether a Terminal grid is ever mounted hidden was not verified.
9. Three single-line edits were made with `sed -i` rather than the Edit tool, which the spec asks for: `terminals-tmux.test.ts:96` (the removed argument), `capture.ts:185` and `grid-size.ts:31,38` (the `export` dropped from three types). The resulting lines are the ones listed above.

## User-visible changes, for the look

View: a Terminal tab. State: one oculus terminal open in the app's window and the same terminal open in a second browser window of another size (one wider and taller, one narrower and shorter), Claude Code running in it; type into each window in turn, then resize each window.

- Before: the window typed into last resized the pane, and the other window kept its own size, so Claude Code's screen, drawn for the pane's size, showed broken lines and a misplaced prompt there until that window was resized. After: the other window is sent tmux's screen again at once and draws it at the pane's columns and rows; when its box is larger there is empty space beside or below the grid, when smaller the grid scrolls inside its box.
- Before: resizing either window resized the pane. After: resizing the window not typed in last changes nothing in the pane; that window keeps drawing at the pane's size until it is typed into, clicked or focused, and then it fits its box and the other window is redrawn at that size.
- Opening the terminal in a window (a mount) sets the pane's size to that window's box, and the other window is redrawn at it.
- A terminal an app opened as a stream (an app's Pseudoterminal) behaves the same way: before, it took the smallest size of the windows showing it; after, it takes the size the window last typed in, clicked, focused or opened asked, and the other windows are sent the replay at that size.
- A by-hand terminal (one oculus did not start) is unchanged.

## Sentences of `docs/HELP.md` the change makes false

None. `grep -n -i "terminal" docs/HELP.md | grep -i -E "size|fit|column|row|window|second|scroll"` prints lines 265, 642 and 644 (agent detection, Cmd+F, Enter on a terminal row), none about a terminal's size; `grep -n -i -E "smallest|resiz|columns and rows" docs/*.md` prints only line 646, about a docked float.

## Anything in the brief that was wrong or impossible

- The stream terminal case, ruled in `agents/briefs/O215-cases.md`.
- `channel.test.ts` could not hold case 1's table under the 880-line rule (917 lines with it), so the table has its own file, as judgment call 1 says.
- Case 3 asks for a table over a pure function of the new module, which only its test imports, so `sh utils/unused-exports.sh` lists `gridSize` and `GridSizing` against the base, where the spec asks an export with no importer outside its tests to be made local. The two rules cannot both hold; the table was kept as the brief asks.
