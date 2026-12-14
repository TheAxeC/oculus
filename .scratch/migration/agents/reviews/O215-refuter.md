# O215 refuter report

O215 refutation, worktree /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O215, base f20e74c00. Nothing was changed. The base copy was only read. No skill or agent was started.

Overall: every check in the brief is green, but four of the step's own requirements fail. Item 2 does not hold for stream terminals: their output can be shown twice. Item 4 fails for a grid mounted in a hidden tab. Item 5 fails because a head comment is now false. The step adds two exports that only its test imports. The generated channels diagram now shows a channel that does not exist. Findings follow.

## Verification lines (run from the worktree root, all after the builder's last change)

1. `env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=4 --reporter=dot` over terminals-tmux.test.ts, terminals.test.ts, channel.test.ts, channel-resize.test.ts, pane-screen.test.ts, grid-size.test.ts, moved-pane-screen.test.ts and show-focus.client.test.ts:
   ` Test Files  8 passed (8)` / `      Tests  62 passed (62)`
   `npx vitest run --tagsFilter slow tests/server/machine/pty/pane-screen.test.ts`: ` Test Files  1 passed (1)` / `      Tests  3 passed (3)`
   `npx vitest run --tagsFilter slow tests/server/machine/apps/tools/terminals/terminals-tmux.test.ts`: ` Test Files  1 passed (1)` / `      Tests  3 passed (3)`
   The report's 12-file run of covering tests, rerun: ` Test Files  12 passed (12)` / `      Tests  103 passed (103)`
   `npm run check`: `COMPLETED 4776 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`
2. `npx prettier --check` over the 18 changed files plus the report: `All matched files use Prettier code style!`. `npx eslint` over the 18 files: no output, exit 0. ASCII check: macOS grep has no -P, so I used the perl form `perl -ne 'print ... if /[^\x00-\x7F]/'` over the same files; it printed nothing.
3. `npx vitest run tests/checks/tree/size.test.ts`: `      Tests  10 passed (10)`. `sh utils/tree/folder-check.sh`: no output, exit 0. Item counts by `ls | wc -l`: pty 6, tests/server/machine/pty 9, tests/state/sessions/terminal 10.
4. `sh utils/unused-exports.sh`, diffed against `../migration-O215-base/unused-exports.txt`:
   `< Unused exports (223)` / `> Unused exports (224)`
   `MAX_GEOMETRY` leaves the sessions.ts line.
   `> src/lib/state/sessions/terminal/pty/grid-size.ts: gridSize`
   `< Unused exported types (106)` / `> Unused exported types (107)`
   `> src/lib/state/sessions/terminal/pty/grid-size.ts: GridSizing`
5. First runs on the unchanged tree: not rerun. The base copy is read-only to me. By reading, the quoted failures agree with the base code: the base has no `resized`, no size in the payload, and no `sized` on streams.
6. Greps:
   - `grep -rn "\.release(\|release(id\|ptyBytesOf\|smallest\|sizes\.set\|StreamTerminals\b" src tests docs README.md config --exclude=local.yml`: no caller of the stream `release()` and no `ptyBytesOf` remains. The `smallest` hits are all other modules (editor selection, layout, forces, dates).
   - `streams.size(` calls all take three arguments, and `npm run check` is clean.
   - `docs/HELP.md` and `docs/apps.md`: no sentence about a terminal's size (grep for size, resize, smallest and columns-and-rows lines).

Commands the report quotes as evidence, rerun: every count and summary line agrees (62/62, 3+3 slow, 12/103, check, size, folders, unused-exports lines, file line counts).

## What to build

1. The pane's size travels with the screen: **holds**. `capture.ts` reads `#{pane_width}` in the one display-message read, `sizeAt` reads it, and the replay carries `sized(id)`. The page reads the size through `cellsShape` and `ptyPayloadOf`.
2. A resize re-sends every other grid: **violated**. A stream terminal's sink can be sent output twice (B1). The new path also makes the working page's typing wait on another page's socket (B2), and a rare overlap of two reads for one sink can lose output (B4).
3. A grid not holding the size is drawn at the pane's size: **holds** by reading.
   - In `gridSize`, the screen branch and the box branch with `asked` empty take the pane's size and send nothing.
   - `apply` calls `term.resize` when the size taken is not the box. Every send is behind `next.send`.
   - The class `pane` is set from `atPane` and gives `overflow: auto`. Whether it draws right is for the look.
4. The grid last typed in, clicked or focused sets the size: **violated**. A grid mounted in a hidden tab sets the pane's size at xterm's default size (B3). Item 4's own reason, "a mount follows a click or a move the user made", does not hold for a hidden tab mounted at page load. There is also a minor stale-box and fit-per-key issue (B5).
5. Head comments and doc comments: **violated**. `pty-wire.ts:4` is now false (Spec S1), and a comment line runs to 169 columns (St1).

Guarded entries: G90's new text and the G165 text are in the report. G164 is the last entry (`grep -o "^- G[0-9]*\."`). The G165 Code line names `gridSize`, which stays correct if `gridSize` is made local.

## Cases

1. Two sinks, A resizes, B is sent the screen; and "one sink resizes, only it is sent one": **met** (channel-resize.test.ts rows 1-2).
2. Real pane resized to 90x20, size read through the control client: **met** (pane-screen.test.ts, slow, 3 passed).
3. Size decision table: **met** (grid-size.test.ts 'the size a grid takes'). It is reached through an export only the test imports (S2).
4. Wire hands the size to the listener: **met**.
5. Alternate screen: **met** (row "the pane in its alternate screen").
6. B leaves while it is read: **met**.
7. Two resizes in a row: **partial**. B is sent one screen of the last size, but the row emits no pane output, so "no output is sent to B twice" is not exercised.
8. B on a socket not admitted to write: **met**.
9. The G90 tests pass before and after: **met** for "after" (tmux.test.ts, moved-pane-screen and show-focus passed in my runs). "Before" is not verifiable by me; I did not run the base.

Rows the cases ruling added:
- Stream terminal at 106x32 and 102x29, A resizes to 106x32 twice: **met** (told once, B one replay at 106x32).
- Resize through the route re-sends the attached sinks: **met**.
- Stream terminal resized through the route (an extra row the builder added): **met**.

## Spec

S1. `src/lib/state/sessions/terminal/pty/pty-wire.ts:4`
```
// stored. The server sends the scrollback to the attaching socket alone at version 0 and counts the
```
- **What is wrong:** after `#sendAgain` (channel.ts:714-728), a version-0 screen also goes to every other attached socket after a resize. "To the attaching socket alone" is false. Brief item 5 names this head comment. The second paragraph (lines 13-24) describes the re-send, so the file now contradicts itself.
- **Failure:** a reader trusts line 4 and assumes a version-0 message only follows the page's own subscribe. That is exactly the assumption that breaks a grid receiving another page's resize.
- **Verdict:** item 5 violated.

S2. `src/lib/state/sessions/terminal/pty/grid-size.ts:19` (`export type GridSizing`) and `:53` (`export function gridSize`)
- **What is wrong:** spec.md's principles say an export with no importer outside its own file and its tests is removed or made local. `unused-exports.sh` lists both as added.
- The report says "The two rules cannot both hold; the table was kept as the brief asks". That is wrong, and the builder picked a side instead of stopping, as spec.md "Read first" item 1 requires.
- **They can both hold:** case 3 asks for a table over the pure decision, not for an export. Its four outcomes (not holding takes 102x29 and sends nothing; typed into takes and sends 106x32; box equals pane sends nothing; by-hand unchanged) can all be rows driven through `gridSizer`. `gridSizer` is exported, used by TerminalGrid.svelte:312, and already tested that way in grid-size.test.ts 'one grid told what happened to it'.
- **Resolution:** turn the `gridSize` table into `gridSizer` step rows (with `byHand: true` for the by-hand row), and make `gridSize` and `GridSizing` local.
- **Failure:** the unused-exports list grows by two test-only exports.
- **Verdict:** standards breach; fix at landing or in the repair round.

S3. The paths outside the write list are named in report judgment 1 with reasons:
- `stream-actions.ts`;
- `terminals-tmux.test.ts`;
- `channel-fixture.ts` and `channel-resize.test.ts` (forced by the 880-line rule: 917 lines);
- `docs/diagrams/*`, generated.

`stream-actions.ts` now refuses an out-of-range stream resize on the route with `bad-terminal`, where it used to answer ok. That is a route-answer change; it is reported as judgment 2. No finding, recorded for the orchestrator.

## Proof

P1. `.scratch/migration/agents/reviews/O215-report.md`: three parts spec.md requires are missing.
- (a) The grep of added comment lines and test titles for history words ("before", "still", "no longer" and the rest), with each hit judged. My grep finds only runtime-order uses ("queued before", "null before a page asked", "still sets the size"), so nothing is wrong in the code, but the report does not show it.
- (b) The before/after list of every edit to an existing assertion or predicate. The missing rows:
  - terminals.test.ts:99-120: the smallest-of expectation is replaced by the last-asked expectation, and the test is retitled.
  - pane-screen.test.ts:98: `toBe(screen)` became `toEqual(screen)`.
  - terminals-tmux.test.ts:96: the call signature changed.
- (c) The grep for an existing helper before writing `terminalSize`, `sizeKey`, `ptyPayloadOf` and `cellsShape`. Its absence hides St3.

The changed tests whose unchanged-tree result is not stated: terminals-tmux.test.ts:96 and the `toEqual` edit in pane-screen.test.ts.

Failure: the orchestrator cannot check the changed assertions from the report.
Verdict: report gap, minor.

P2. Report judgment 4: "A page sends a resize only for a size its wire does not already hold, so a keystroke in the grid that holds the size sends nothing." The first half is false. `pty-wire.ts:79-91` `resizeOnSocket` sends every resize it is given; the `sized` check at :103-106 only decides the resubscribe. The second half is true for a different reason: `gridSize`'s touch branch (grid-size.ts:72-75) sends only when `sizing.pane` differs from the box.
Failure: a reader concludes the wire deduplicates resizes and removes the guard in `gridSize`.
Verdict: inaccurate claim, minor.

P3. Report judgment 8 names a risk ("Its subscribe still sends the grid's size at the mount (xterm's default 80x24) ... whether a Terminal grid is ever mounted hidden was not verified") and leaves it unverified and unfixed. spec.md: "A risk you name is a task you own". It is real; see B3.
Verdict: risk named and not owned.

## Standards

St1. Comment wrapping.
- `src/lib/state/sessions/terminal/pty/grid-size.ts:103` is 169 columns (`awk 'length > 100'`):
```
 * grid to it; `term` (xterm's `resize`) sizes it to the pane's size otherwise; `drawn` is told whether the grid now has another size than its box fits; `send` tells the
```
  spec.md says a comment edited by the step is rewrapped as a whole paragraph at 100 columns.
- `TerminalGrid.svelte:515` (`/* A by-hand pane, and a grid drawn at the pane's size, can be larger or smaller than the box. */`) is 101 columns.
- `pty-wire.ts:19-20` splits a path across two lines ("(server/machine/pty/" then "// channel.ts, `#sendAgain`)"), so a search for the path does not find it.

Failure: unreadable comment lines. Verdict: standards breach, fix at landing.

St2. `sed -i` was used for three edits, disclosed in report judgment 9:
- `capture.ts:185`;
- `grid-size.ts:31` and `:38`;
- `terminals-tmux.test.ts:96`.

spec.md counts `sed -i` as a script that needs approval, and the brief says "No script is written for this step other than the tests above". I read the resulting lines (`sed -n` on each). They are `type PaneSize = { cols: number; rows: number };`, `type GridEvent =`, `type GridSize = { take: PtySize | null; send: PtySize | null; sizing: GridSizing };` and `s.streams.size(echo.id, 100, 20);`, all correct. The report gives the files and lines but not the sed commands themselves.
Verdict: unapproved builder script. Under the standing demand this is closed in automode under ruling "Unapproved builder scripts", with the commands taken from the builder in the repair round. Not an open item.

St3. `src/lib/server/machine/pty/channel.ts:126-135` `terminalSize` repeats the predicate of `sessions.ts:373-382` `geometry` (whole number, from 1 to MAX_GEOMETRY):
```
    const whole = (value: unknown): value is number =>
        typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= MAX_GEOMETRY;
```
- **What is wrong:** spec.md says a rule exists once and is reused. `stream-actions.ts` now imports the whole channel module for this check.
- **Fix:** one non-throwing check beside `MAX_GEOMETRY` in sessions.ts, used by `geometry` and `terminalSize`.
- **Failure:** the two bounds drift apart, and the route and the socket then accept different sizes.
- **Verdict:** standards breach, small.

St4. `docs/diagrams/channels.dot:57` and `:203` (and channels.svg): the generated channels diagram gains a channel node `"ch *x*"` with an arrow to `state/sessions/terminal/pty/pty-wire`.
- **Cause:** `pty-wire.ts:47-49`
```
function sizeKey(size: PtySize): string {
    return `${String(size.cols)}x${String(size.rows)}`;
}
```
  is a function returning a template literal. `utils/diagrams/graphs.mjs:322-323` reads that as a channel-naming function, and `:475` records each such channel as read by a module that calls listen or subscribe.
- **What is wrong:** the diagram now names a channel that does not exist. spec.md: a document the change makes false is a defect of the change.
- **Fix:** write `sizeKey` without a returned template (for example `[size.cols, size.rows].join('x')`) and run `npm run diagrams` again.
- **Sampled diagram:** `docs/diagrams/layers.dot` ("views to state" 1673 to 1674) and `layer-views.dot` ("folder views/sessions to layer state" 111 to 112). Both agree with the one new view-to-state import.
- **Verdict:** generated docs made false.

## Behaviour

B1. `src/lib/server/machine/pty/channel.ts:662-665`
```
        if (this.#streams?.has(id) === true) {
            if (!inChain) await this.#queue.get(id);
            await this.#sendReplay(sink, id);
            return;
```
- **What is wrong:** for a stream terminal, `#screen` sends the replay directly while the sink stays subscribed to the channel. The tmux branch at :668 and :684 unsubscribes the sink and subscribes it again around the read; this branch does not.
- **Why output repeats:** a stream's bytes go into the ring first (`stream-terminals.ts:306-307`, `#keep` before the listeners) and are then published (channel.ts `#streamOutput`). The hub holds a chunk as `pending` whenever that sink has any send in flight on any channel (`channels.ts` `#deliver` and `#drain`). That pending chunk is sent after the replay, and its bytes are already in the replay.
- **Failure:** an app's stream terminal writes steadily (a build log) in window B while the user resizes window A. A chunk pending for B at the moment `#sendAgain`'s replay goes out is drawn twice in B's grid. Brief item 2 says "no output is lost or sent twice to any of them".
- **Fix:** in the stream branch, `this.#hub.unsubscribe(sink, [channel]); this.#hub.subscribe(sink, [channel], false);` synchronously right before `#sendReplay`. That drops the pending chunk, whose bytes the replay holds.
- **Verdict:** item 2 violated for stream sinks.

B2. `src/lib/server/machine/pty/channel.ts:724-728` with `:702`
```
        this.#chain(id, async () => {
            this.#again.delete(id);
            const still = [...again].filter((sink) => this.#attached.get(id)?.has(sink));
            await Promise.all(still.map((sink) => this.#screen(sink, id, true)));
```
- **What is wrong:** the re-send runs inside the terminal's command chain and waits on `#sendScreen`'s `await sink.send(...)`. That send resolves on the ws write callback (`src/lib/server/root/socket.ts:190`).
- **Failure:** the keystrokes and resizes of the page in use queue behind the time another page's socket takes to accept a whole screen. A slow or stalled second page (a frozen background tab, a choked connection) delays typing in the window in use. The resizing page's own screen also waits, because its re-subscribe awaits the chain tail. In the base, a screen send never ran in the chain.
- **Fix:** keep the read in the chain, so it follows the resize, and send outside it. `sink.send` is called synchronously when the message is built, so order is kept without awaiting it in the chain.
- **Verdict:** item 2's path adds a coupling between pages. Moderate; how often it bites is not measured.

B3. `src/lib/views/sessions/terminal/grid/TerminalGrid.svelte:366-368` with grid-size.ts `mount` (`:146-152`) and `src/lib/shell/panes/TabView.svelte:51,72-73`
```
            const off = subscribePty(
                wanted,
                () => ({ cols: term.cols, rows: term.rows }),
```
- **What is wrong:** TabView keeps hidden tabs mounted with `display: none` (TabView.svelte:51 `hidden={!shown}`, :72-73 `display: none`; PaneBody.svelte:3 "one drawn and the rest hidden"). A grid in a hidden tab mounts at page load, `measured()` is null, `gridSize` takes nothing, and the order still sends xterm's unmeasured `term.cols` x `term.rows` ahead of the subscribe. With `#sendAgain`, that resize now re-sends every other page's screen at that size. The grid in use gets a screen whose size it did not ask, sets `asked` to `[]` and is drawn at the default size. It no longer holds the size, though the user did nothing.
- **Failure:** the user types in the app's window. A second window loads with the same terminal in a background tab. The terminal shrinks to xterm's default size in the window being typed in, and stays so until the user types again. That breaks ruling 857 ("the grid last typed in, clicked or given focus sets the pane's size").
- The report names it in judgment 8 as not verified. Hidden tabs being mounted is verified above from TabView.svelte. That `proposeDimensions` gives nothing in a display:none box is read from `node_modules/@xterm/addon-fit/src/FitAddon.ts` (cell width 0, or a NaN height that `measured()` refuses); it was not run.
- **Fix, inside the step's paths:** a grid whose box cannot be measured at the mount subscribes without a resize (pty-subscribe.ts `attach` takes a size that may be absent, and pty-wire.ts `ahead` passes it through). `gridSizer` already counts the first measured box as a touch.
- **Verdict:** ruling 857 violated; item 4 violated.

B4. `src/lib/server/machine/pty/channel.ts:669-672` and `:680`
```
        const opening = this.#opening.get(id) ?? new Map<Sink, Buffer[]>();
        opening.set(sink, after);
```
- **What is wrong:** the output held during a read is kept per sink, so two reads for one sink that overlap share one slot. The later read overwrites the earlier one's `after` array, and the screens can be sent in either order.
- **How the step reaches it:** sink C attaches with an asked size while sink A's resize is queued behind C's. C's own `#screen` waits only for C's resize, so it reads in parallel with the chain. A's resize then joins C to the waiting `#sendAgain` (channel.ts:717-720, `waiting.add`), whose read for C overlaps C's own.
- **Failure:** C's earlier read finishes last. Its screen goes out after the later one and lacks the output that arrived after its read's reply, because that output went to the overwritten array. C's grid shows a screen missing some output until the next redraw.
- The same slot-sharing already exists in the base for one page's back-to-back re-subscribes during a drag; the step adds a second path to it. Low likelihood.
- **Fix:** a per-sink, per-terminal read generation, so a read that a later read for the same sink superseded sends nothing.
- **Verdict:** item 2, minor.

B5. `src/lib/state/sessions/terminal/pty/grid-size.ts:126-127` and `:134-136`
```
            if (fitted) options.fit.fit();
...
    function touch(): void {
        apply({ kind: 'touch' });
```
- **What is wrong:** every keydown, paste, drop, pointerdown and focusin runs `fit.fit()`, which measures the box with `getComputedStyle` on each keypress, even when nothing changes. Item 4 asks for a fit only "when the pane's size differs from what its box fits".
- `touch` also compares and sends the cached `box` from the last settled measurement, while `fit.fit()` fits to a fresh measurement.
- **Failure:** the user types while a window resize is inside `SETTLE`. The grid is fitted to the new box but the old box size is compared and sent, so the grid and the pane differ until the settle timer sends the new size.
- **Fix:** measure in `touch` (`box = measured()`), and take nothing when `same(sizing.pane, box)`.
- **Verdict:** item 4, minor.

## Declined to judge

- Anything only a page shows is for the look: whether a grid drawn at the pane's size scrolls inside its box with xterm's own scrollbar reachable, and whether a non-holding grid's measured box is narrowed by its scrollbar (FitAddon measures the parent's computed width). The same goes for a press in a grid that does not hold the size: it takes the size and re-sends the screen, which can clear a text selection just started. That is ruling-conformant, and it is visible.
- The first runs on the unchanged tree. The base copy is the orchestrator's and read-only, so I did not run the new tests against it. The quoted failures agree with the base source by reading.
- Whether the committed diagrams match `npm run diagrams` exactly. Running it writes files, and I change nothing. St4 is judged from the diff and the tool's code.
- `src/lib/server/machine/apps/host/runner/tools/terminals.mjs:8` ("the pages' size reaches `setDimensions`"). It is outside the diff and still loosely true under the last-asked rule. I leave it to the orchestrator whether "the size a page last asked" should replace it.
- Browser focus-event behaviour in a background OS window: whether `focusin` fires on window refocus or on a programmatic focus there. It needs a DOM.

Usage: a4dbc59e99f692807, claude-opus-5-5, 252131 tokens, 75 tool uses, 783.2 s
