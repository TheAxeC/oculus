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

## Repair round 1, refuted

Worktree: /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O215, base f20e74c00. I changed nothing in the worktree, the base copy or the round snapshot. No skill or agent was started. The only git commands run were `git diff f20e74c00` and `git status --short`. `git status --short` prints 29 lines, the same 21 modified and 8 untracked paths as at the start.

First runs were made on two copies in my scratchpad, both removed afterwards:
- a pre-round tree: `../migration-O215-base`, overlaid with every file of `../migration-O215-round-1`, plus the current `channel-fixture.ts`, `channel-resize.test.ts` and `grid-size.test.ts`;
- a plain base copy.

Each copy left out `/config/local.yml` (`ls <copy>/config | grep -c '^local.yml$'` printed `0`), and nothing read it.

Overall: every item of the round holds, and every check reruns green. What remains is in the report, not the code: its sections from before the round are stale, including the G165 text the orchestrator copies at landing (P1). One round test proves only half of what its title says (P2). One head-comment phrase is ambiguous (St1). There are no Behaviour findings.

## Verification lines (rerun by me, after the builder's last change)

1. Tests, `env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=4 --reporter=dot` over the twelve files of the round report plus `tests/server/machine/pty/sessions.test.ts` and `tests/server/machine/runs/commands/run.test.ts`:
   ` Test Files  14 passed (14)` / `      Tests  112 passed (112)`. This is the report's 105 plus its 7.
2. Slow tests, `npx vitest run --tagsFilter slow tests/server/machine/pty/pane-screen.test.ts tests/server/machine/apps/tools/terminals/terminals-tmux.test.ts`:
   ` Test Files  2 passed (2)` / `      Tests  6 passed (6)`
3. Verbose run of `channel-resize.test.ts` and `grid-size.test.ts`: all 27 rows print `<check mark>`, ending ` Test Files  2 passed (2)` / `      Tests  27 passed (27)`.
4. `npm run check`: `COMPLETED 4776 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`, exit 0.
5. Prettier over the 21 changed `src`/`tests` files and the report: `All matched files use Prettier code style!`
6. `npx eslint` over the 21 files: no output, `eslint exit 0`.
7. ASCII check, `LC_ALL=C perl -ne 'print "$ARGV:$.:$_" if /[^\x20-\x7E\n]/; close ARGV if eof'` over the 21 files and the report: no output, exit 0.
8. `npx vitest run tests/checks/tree/size.test.ts`: ` Test Files  1 passed (1)` / `      Tests  10 passed (10)`.
   - `wc -l`: `channel.ts` 877, `terminals.svelte.ts` 876, `TerminalGrid.svelte` 520 (at the limit), `grid-size.ts` 184.
9. `sh utils/tree/folder-check.sh`: no output, `folder exit 0`.
10. `sh utils/unused-exports.sh` diffed against `../migration-O215-base/unused-exports.txt`: no output, `diff exit 0`. The heading lines are `Unused exports (223)` and `Unused exported types (106)`.
11. `grep -c '"ch \*x\*"' docs/diagrams/channels.dot`: `0`.
    - `git diff f20e74c00 --stat` does not list `channels.dot` or `channels.svg`, so both equal the base.
    - The round snapshot's `layers.svg` and `layer-views.svg` are byte-identical to the worktree's (`cmp`).
12. Lines over 100 columns that are new against the base copy (`awk 'length > 100'` over the changed `src`/`tests` files, each hit looked up in the base copy): exactly 13. None is a comment, and none is in `src`.
    - `pane-screen.test.ts:105`, an `it` title.
    - `channel-fixture.ts:11` and `channel-resize.test.ts:15`, import lines.
    - `channel-resize.test.ts:150` and `:187`, `row:` titles; `:318` and `:380`, `it` titles.
    - `grid-size.test.ts:87`, `:117`, `:167`, `:183` and `:226`, `row:` titles; `:342`, an `it` title.
13. History words in the round's added comment lines and titles, `grep -inwE "now|no longer|used to|previously|...|ruling"` over the `+` lines of the round delta and of the `sessions.ts`, `pty-subscribe.ts` and `terminals.svelte.ts` diffs: 25 hits. Each describes the order of events at run time ("an older read sends none", "null before the first", "it still holds the size"). None names an earlier version, step or review.
14. First runs on the pre-round copy (verbose):
    - `sends B a stream terminal's replay once ...`: `<arrow> expected 'one two two ' to be 'one two ' // Object.is equality`
    - `keeps A's input and A's own screen moving ...`: `<arrow> expected [ [ [ 90, 20, false ] ], false ] to deeply equal [ [ [ 90, 20, false ] ], true ]`
    - `sends a sink whose two reads overlap ...`: `<arrow> expected [ [ true, false ], +0 ] to deeply equal [ [ true ], 1 ]`
    - every row of 'the size a grid takes': `<arrow> one.sizer.size is not a function`
    - 'a grid mounted where its box cannot be measured': `<arrow> holding.sizer.size is not a function`
    - the nine rows of 'a resize of a terminal that two sinks read', the 'two resizes with output between' row included, pass on the pre-round copy.
    - Totals: `Test Files  2 failed (2)` / `Tests  17 failed | 10 passed (27)`.

    These agree with every first run the round report quotes. The report itself says the B3 and B5 rows fail before reaching their assertion.
15. Case 9 on the plain base copy (`tmux.test.ts`, `moved-pane-screen.test.ts`, `show-focus.client.test.ts`): ` Test Files  3 passed (3)` / `      Tests  12 passed (12)`. The report says `11 passed | 1 skipped (12)`; the difference does not change a verdict.

## Verdicts over the whole diff since the base

### What to build
1. The pane's size travels with the screen: **holds**.
   - `capture.ts` reads `#{pane_width}` beside `#{pane_height}`.
   - `#sendScreen` puts `...size` into the payload, `PtyPayload`.
   - The replay carries `sized(id)`.
   - The page reads the size through `ptyPayloadOf`.
2. A resize re-sends every other grid: **holds**.
   - `#resize` calls `#sendAgain` after a resize that ran; `resized` covers the route.
   - The three defects the first review found are fixed: the stream double send (B1), the chain waiting on another page's socket (B2), and overlapping reads (B4). See the round items below.
3. A grid not holding the size is drawn at the pane's size: **holds by reading**.
   - `gridSize`'s screen branch and its box branch with `asked` empty take the pane's size and send nothing.
   - `apply` calls `term.resize` when the size taken is not the box.
   - The `pane` class follows `atPane`.
   - The drawing is for the look.
4. The grid last typed in, clicked, focused or mounted sets the size: **holds by reading**.
   - `touch` now measures the box itself.
   - A grid mounted where its box cannot be measured no longer sizes the pane (B3).
   - One consequence of the cases ruling's definition is under "Declined to judge".
5. Head and doc comments: **holds**. `pty-wire.ts`'s head comment now says both destinations of the screen. One phrase is ambiguous (St1).

### Cases
1. Two sinks, A resizes, B is sent the screen; one sink resizes, only it gets a screen: **met**.
2. A real pane at 90x20 read through the control client: **met** (slow run, 6 passed).
3. The table of the size decision: **met**. Its rows now run through `gridSizer`:
   - 102x29 taken and nothing sent;
   - typed into, 106x32 taken and sent;
   - box equals the pane, kept and nothing sent;
   - by-hand, nothing.
4. The wire hands the size to the listener: **met**.
5. Alternate screen: **met**.
6. B leaves while it is read: **met**.
7. Two resizes in a row: **met**. The row now writes pane output between the resizes and asserts that A and B each show it once, with B's one screen at 100x25. It also passes on the pre-round copy, so it adds coverage, not a fix.
8. A socket not admitted to write: **met**.
9. G90's tests before and after: **met**. Before: my base-copy run, 12 passed. After: my 14-file run.

Rows added by the cases ruling:
- Stream terminal at 106x32 and 102x29: **met**.
- A resize through the route re-sends: **met**.
- A stream terminal resized through the route: **met**.

### Round brief items
1. B1, stream replay sent twice: **holds**.
   - `channel.ts:671-679`: the replay is read, then `unsubscribe` and `subscribe`, then `#sendScreen`.
   - Everything after the queue wait runs synchronously. `sink.send` is called before `#sendScreen`'s first await. So no chunk can fall between the replay read and the send, and a chunk the hub holds pending is dropped, since the replay holds its bytes.
   - Its test fails on the pre-round copy and passes now.
2. B2, chain waiting on another page's socket: **holds**.
   - `channel.ts:676-677` and `705-706`: the read stays in the chain, and the send is awaited only when `inChain` is false.
   - Order to one sink is kept: `#sendScreen` calls `sink.send` synchronously, `ws.send` in `socket.ts:186-191` writes in call order, and the hub drains its chunks to the same `sink.send` afterwards.
   - Test reproduced.
3. B3, a grid whose box cannot be measured: **holds** (test partial, P2).
   - `GridSizer.size()` (`grid-size.ts:178`) answers null when `asked` is empty.
   - `pty-wire.ts:138-141`: `ahead` answers true for null with no resize. `pty-subscribe.ts` `settle` posts nothing for a null size.
   - The server's answer, read at `channel.ts:644-650`: no `#asked` entry, so no `#resize` is chained and no `#sendAgain` runs. `#screen(sink, id, false)` reads the pane at its current size, and `paneScreen` returns that size, so the grid is drawn at the pane's size and every other grid is left alone.
4. B4, overlapping reads: **holds**.
   - `channel.ts:680-684` numbers each read; `:700-701` drops a superseded read.
   - By reading, in both orders of completion, the later read sends its screen and the output after its reply. Output that went only into the earlier read's buffer arrived before the later capture was issued, so the later screen holds it.
   - `remove` and `close` clear `#reading`.
   - Test reproduced.
5. B5, a fit on every keystroke: **holds**.
   - `grid-size.ts:146-149` measures the box at the touch.
   - `:76-79` takes and sends nothing when the pane equals the box.
   - `drawn` is now told after every event from `given` against `box` (`:142`). By reading this is correct for mount, touch, box and screen events. It is not called while the box cannot be measured, which only happens in a hidden tab.
6. Case 7 strengthened: **holds**.
7. S1, the `pty-wire.ts` head comment: **holds** (St1).
8. S2, `gridSize` and `GridSizing` made local: **holds**. The unused-exports diff is empty.
9. St3, one geometry check: **holds**.
   - `isGeometry` in `sessions.ts:70-78` is used by `geometry` (`:384`), `terminalSize` (`channel.ts:130-131`) and `stream-actions.ts:94`.
   - `terminalSize` is no longer exported.
10. St4, the false channel node in the diagram: **holds**.
11. St1 of the first review, comment wrapping: **holds**. No new line over 100 columns is a comment.
12. St2, the `sed -i` edits: **holds**. The three commands are quoted verbatim in the report.
13. The report parts asked for: **holds**. The history-word grep, the before and after of each changed assertion, the helper greps and the corrected judgment 4 are all present. P1 is about the report's older sections.

## Spec
None.

## Proof

**P1. The report's sections from before the round are stale, G165 included.** File: `.scratch/migration/agents/reviews/O215-report.md`.
- Line 3 still says "Two lines on `sh utils/unused-exports.sh` remain against the base ... `gridSize` and `GridSizing`". My run shows an empty diff.
- Line 209 still says "The two rules cannot both hold", which round item 8 disproves.
- Line 124 quotes `grid-size.test.ts > one grid told what happened to it > (4 rows)`. That describe no longer exists: `grep -n "describe(" tests/state/sessions/terminal/grid-size.test.ts` prints only `:75 the size a grid takes`, `:316 a grid mounted where its box cannot be measured` and `:341 a screen's size on the page's wire`.
- G165's Test line (line 150) has the same two faults:
  - it names describe 'one grid told what happened to it', which no longer exists;
  - it omits `grid-size.test.ts` describe 'a grid mounted where its box cannot be measured' and `channel-resize.test.ts:305` describe 'a screen sent again beside the output, and a page that does not read'.
- G165's text does not say that a grid whose box cannot be measured asks for the terminal with no size.
- The user-visible section does not list the hidden-tab change: a terminal in a background tab no longer resizes the pane at page load.
- The file table (lines 155-176) holds counts from before the round:

  | File | Table | `wc -l` now |
  | --- | --- | --- |
  | `grid-size.ts` | 170 | 184 |
  | `channel.ts` | 864 | 877 |
  | `TerminalGrid.svelte` | 519 | 520 |
  | `grid-size.test.ts` | 287 | 372 |
  | `channel-resize.test.ts` | 292 | 418 |
  | `channel-fixture.ts` | 190 | 246 |

  `sessions.ts`, `pty-subscribe.ts` and `terminals.svelte.ts` are not in the table.
- What is wrong: spec.md says every count in the report is taken after the last change or removed, and every test is named by its guarded entry.
- Failure: the orchestrator writes G165 at landing from line 150. It then names a describe that does not exist and leaves two describes with no entry naming them.
- Verdict: report gap. Fix at landing: rewrite G165's Test and text lines and the file table.

**P2. Half of the new B3 test can never fail.** File: `tests/state/sessions/terminal/grid-size.test.ts:316-338`.
```
        expect([shown.sent, behind.sent, behind.subscribed, holding.sizer.size()]).toEqual([
```
- What is wrong: `holding` and `hidden` are separate sizers on separate stand-in sockets that share nothing. Nothing `hidden` does can change `holding.sizer.size()`, so the "the grid that holds the size keeps it" half of the title cannot fail.
- The property it stands for is server-side: an attach with no resize sends no other attached sink a screen. That is shown only by reading `channel.ts:644-650`. No row of `channel-resize.test.ts` asserts that B's plain subscribe sends A nothing.
- Failure: a later change that makes `#attach` re-send other sinks on a plain subscribe would pass this test.
- Verdict: round item 3, test partial. The behaviour holds by reading.

**P3. Two first runs used a scratch program that the report does not quote.**
- The first runs of the changed `pane-screen.test.ts` and `terminals-tmux.test.ts` went through a scratch vitest config and edited test copies (`.agents/scratch/base-run/`). The `terminals-tmux` copy had a 20000 ms limit and a cast. That folder is now removed, and the report does not quote the config's source.
- spec.md asks a case-run program's source and output to be quoted so the reviewer can rerun it. I could not rerun those two first runs as made. The failures it quotes agree with the base source by reading.
- Verdict: minor proof gap. No decision rests on it.

## Standards

**St1. One phrase of the `pty-wire.ts` head comment can be misread.** File: `src/lib/state/sessions/terminal/pty/pty-wire.ts:6-7`.
```
// other socket attached to the terminal (`#sendAgain`). The listener is told which of the two it
// was handed, so a screen repaints the grid rather than appending a second copy of the scrollback.
```
- What is wrong: after the rewrite, "the two" directly follows a sentence naming two sockets, so it reads as "which socket". It means "a screen or a chunk".
- Fix: "The listener is told whether it was handed a screen or a chunk, ...".
- Verdict: wording, minor. Fix at landing.

## Behaviour
None in the round's delta. In the whole diff I found nothing beyond what is under "Declined to judge".

## Declined to judge
- **Two grids whose boxes fit the same size both hold it.** `gridSize`'s screen branch (`grid-size.ts:65-71`) keeps `asked` for any screen whose size this grid asked. So when two grids' boxes fit the same cells, both hold the size. If the user then types in B, a box resize of A in a background window still sends A's new box and takes the terminal from B. This follows the cases ruling's reading, item 3 of `O215-cases.md` ("holds the size while the last screen it was sent carries a size it asked"), so it is not a finding against the step. Closing it would need the screen to say which page set the size, a wire change the orchestrator would have to rule on.
- **A page whose socket is slow now gets every re-sent screen buffered.** Because a re-sent screen is no longer awaited in the chain (round item 2, as ruled), a page whose socket takes data slowly gets each re-sent screen queued in its ws buffer, one whole screen per resize by another page. The hub's latest-only rule does not cover screens. I did not measure how much memory this costs.
- **Anything only a page shows is for the look:**
  - the grid drawn at the pane's size with empty space or scrolling;
  - a hidden tab shown later taking the size on its first measured box;
  - whether `focusin` fires on a window refocus.
- **The committed diagrams against a fresh `npm run diagrams`:** running it writes files. My judgment rests on the `--stat` showing `channels.dot` and `channels.svg` equal to the base, the snapshot's `layers.svg` and `layer-views.svg` being byte-identical to the worktree's, and the `"ch *x*"` grep printing 0.

Usage: a06496ea22f37c0d1, claude-opus-5-5, 259231 tokens, 56 tool uses, 623.4 s

## Repair round 2, refuted

O215 review over repair round 2 (the extra round). Worktree /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O215, base f20e74c00. I changed nothing in the worktree, the base copy or the round snapshot. No skill or agent was started. The only git commands run were `git diff f20e74c00` and `git status --short`; `git status --short` prints 31 lines. My case runs were made on two copies in my scratchpad, both removed afterwards. Each copy left out config/local.yml (`ls <copy>/config | grep -c '^local.yml$'` printed `0`), and nothing read it.

Overall: every check reruns green, and the 8 first-run failures the round report quotes reproduce. Round 2 builds the one-holder rule for the orders that run over an open, admitted socket. It does not hold in two orders, and both were handled by round 1's code:
- After the holding page's socket reconnects, the grid that holds the size loses it with no user action.
- When the holding grid's own resize goes through the terminal route (a closed socket, or a socket not yet admitted, which includes a mount that comes before the socket opens), that grid loses the size.

This is B1 below. It violates round 2 items 1 and 4, brief item 4 and ruling 857. Round 2 item 4 names "including after a reconnect" in so many words.

The builder's item 6 claim holds: order alone cannot tell the two screens apart, and both new fields are needed. The other findings are minor standards and report gaps.

## Verification lines (rerun by me, after the builder's last change)

1. Tests. `env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=4 --reporter=dot` over the report's 54-file list (`tests/state/sessions/ tests/server/machine/pty/ tests/routes/sessions/ tests/server/machine/apps/tools/terminals/ tests/server/root/`) plus `tests/server/machine/runs/commands/run.test.ts`. That list holds every test file the brief's Verify 1 names: channel, channel-resize, pane-screen, tmux, grid-size, terminals, terminals-tmux, moved-pane-screen and show-focus.client.
   ` Test Files  55 passed (55)`
   `      Tests  562 passed (562)`
2. Slow tests. `npx vitest run --tagsFilter slow --testTimeout 20000 tests/server/machine/pty/pane-screen.test.ts tests/server/machine/apps/tools/terminals/terminals-tmux.test.ts`:
   ` Test Files  2 passed (2)` / `      Tests  6 passed (6)`
3. The round's two files, verbose (`channel-resize.test.ts`, `grid-size.test.ts`): all 34 rows print `<check mark>`, ending ` Test Files  2 passed (2)` / `      Tests  34 passed (34)`.
4. `npm run check`: `COMPLETED 4777 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`, exit 0.
5. `npx prettier --check` over the 22 changed src/tests files (17 from `git diff f20e74c00 --name-only -- src tests`, plus the 5 untracked) and the report: `All matched files use Prettier code style!`, exit 0.
6. `npx eslint` over the 22 files: no output, `eslint exit 0`.
7. ASCII check, `LC_ALL=C perl -ne 'print "$ARGV:$.:$_" if /[^\x20-\x7E\n]/; close ARGV if eof'`, over the 22 files and the report: no output, exit 0.
8. `npx vitest run tests/checks/tree/size.test.ts`: ` Test Files  1 passed (1)` / `      Tests  10 passed (10)`.
   - `wc -l`: channel.ts 871, terminals.svelte.ts 878, TerminalGrid.svelte 520 (at the limit), panes/sizes.ts 83, grid-size.ts 211, pty-wire.ts 223, model-machine.ts 863, channel-resize.test.ts 528, grid-size.test.ts 476.
9. `sh utils/tree/folder-check.sh`: no output, `folder exit 0`. `ls src/lib/server/machine/pty/panes | wc -l` prints `8`.
10. `sh utils/unused-exports.sh` diffed against `../migration-O215-base/unused-exports.txt`: no output, `diff exit 0`. Headings: `Unused exports (223)` and `Unused exported types (106)`.
11. Comment lines over 100 columns (awk over the 22 files): `terminals.svelte.ts:684`, `TerminalGrid.svelte:297`, `:305` and `:415`. All four are `eslint-disable-next-line` lines that `git diff f20e74c00` shows unchanged.
12. History words, `grep -inwE "before|used to|no longer|still|always has been|always had|as before|previously|the step adds|anymore|now"` over the `+` lines of the round delta and over all of `panes/sizes.ts`: 23 hits. Each one describes order at run time, for example "a screen sent before its own last resize", "the grid that held it before" or "A grid that no longer holds the size draws". None names an earlier version.
13. First runs on a pre-round copy: the worktree with every file of `../migration-O215-round-2` laid over it, `panes/sizes.ts` removed, and the round's two test files added. The verbose run prints:
    - `<x> ... 'a grid that does not hold the size ty...'` `<arrow> expected [ [ [ ...(2) ], [ ...(2) ] ], [], ...(2) ] to deeply equal [ [ [ ...(2) ], [ ...(2) ], ...(1) ], ...(3) ]`
    - `<x> ... 'two windows whose boxes fit the same ...'` `<arrow> expected [ [ [ ...(2) ], [ ...(2) ], ...(1) ], ...(3) ] to deeply equal [ [ [ ...(2) ], [ ...(2) ], ...(1) ], ...(3) ]`
    - `<x> ... 'a screen sent before the grid\'s own ...'` `<arrow> expected [ [ [ ...(2) ], [ ...(2) ] ], [], ...(2) ] to deeply equal [ [ [ ...(2) ], [ ...(2) ] ], [], ...(2) ]`
    - `<x> ... two grids of one terminal in one window > the grid touched last holds the size, ...` `<arrow> expected [ { cols: 106, rows: 32 }, [], ...(4) ] to deeply equal [ { cols: 106, rows: 32 }, ...(5) ]`
    - `<x> ... asks for its terminal with no resize, while a grid with a measured box sends its size` `<arrow> expected [ [ { type: 'resize', ...(3) } ], ...(2) ] to deeply equal [ [ { type: 'resize', ...(4) } ], ...(2) ]`
    - `<x> ... hands the listener whether the page holds the size, ...` `<arrow> expected [ undefined, undefined, ...(3) ] to deeply equal [ false, null, false, true, null ]`
    - `<x> ... tells the socket that resized last that it holds the size, ...` `<arrow> expected [ [ undefined, undefined ], ...(1) ] to deeply equal [ [ false, 1 ], [ true, 3 ] ]`
    - `<x> ... sends the other pages a stream terminal touched at its own size ...` `<arrow> expected [] to have a length of 1 but got +0`
    - Totals: ` Test Files  2 failed (2)` / `      Tests  8 failed | 26 passed (34)`. This matches the round report.
    - 'keys pressed in the grid that holds the size ...' and 'sends no other attached socket a screen for a subscribe that carries no size' pass on the pre-round copy, as the report says.
14. Case-run programs for B1, run on a copy of the current tree. Each was a vitest file in the copy and nothing else.
    - Server half: sink A resizes to 90x20 with turn 1 and subscribes, B is attached, then `remove(A)` and a new sink A2 subscribes. It printed `A first screen [[90,true,1]]` and then `A after reconnect [[90,false,null]]` (no turn).
    - Route then subscribe: `resized(ID)`, then A subscribes. It printed `A after a route resize [[80,false,null]]`.
    - Page half, a real `createPtyWire` and `gridSizer`. The grid mounts at 106x32 and gets a screen `{held:true, turn:1}`; the socket's link listeners fire, then a screen `{held:false}` arrives; then the box changes to 120x40. It printed:
      - `holding before the reconnect: {"cols":106,"rows":32}`
      - `holding after the reconnect screen: null`
      - `sent on a box change after it: [] took: ["resize",106,32]`

## Verdicts over the whole diff since the base

### What to build (brief)

1. The pane's size travels with the screen: **holds**. `capture.ts` reads `#{pane_width}` beside `#{pane_height}`. `#sendScreen` spreads the size into `PtyPayload`. The replay carries `sized(id)`. `ptyPayloadOf` reads the size and is total.
2. A resize re-sends every other grid: **holds**.
   - `#resize` calls `#sendAgain(id, sink)` after a tmux resize that ran, and for a stream terminal when its size changed or `took` is true.
   - `resized` covers the route.
   - The round 1 fixes stand (all rows of `channel-resize.test.ts` pass).
3. A grid that does not hold the size is drawn at the pane's size: **holds by reading**.
   - `gridSize` handles a screen (`take: size`, `send: null`), a box change of a grid that does not hold (`take: sizing.pane ?? box`, nothing sent) and a release (`take: event.size`).
   - The `pane` class follows `atPane`. The drawing is for the look.
4. The grid last typed in, clicked, focused or mounted sets the size: **violated** in two orders (B1). It holds for every order that runs over an open, admitted socket.
5. Head and doc comments: **holds**, except the sentences B1 makes false: `panes/sizes.ts:6-7` "the grid typed in last is the only one that holds the size", `pty-wire.ts:29` and G165's "exactly one of them holds". Wording points are in St4.

Guarded entries: G90's new text and G165 are in the report (lines 146-157). G165's Test line names every describe the step added or changed. Its text claims exactly one holder in every order, which B1 contradicts.

### Cases (brief)

1. Two sinks, A resizes, B is sent the screen; and the row where one sink resizes and only it is sent one: **met**.
2. A real pane at 90x20 read through the control client: **met** (slow run, 6 passed).
3. The size-decision table: **met**. Its rows run through `gridSizer`. The row "box equals the pane" now has the non-holder take and send the size under round 2 item 3, and the holder row (`'keys pressed in the grid that holds the size ...'`) sends nothing.
4. The wire hands the size to the listener: **met**.
5. The alternate screen: **met**.
6. B leaves while it is read: **met**.
7. Two resizes in a row: **met**.
8. A socket not admitted to write: **met**.
9. G90's tests before and after:
   - After: **met** (my 55-file run includes tmux.test.ts, moved-pane-screen and show-focus.client).
   - Before: not rerun by me this round. The round 1 review quotes ` Test Files  3 passed (3)` / `Tests  12 passed (12)` on the base copy.

Rows the cases ruling added:
- Stream terminal at 106x32 and 102x29: **met**.
- A resize through the route re-sends: **met**.
- A stream terminal resized through the route: **met**.
- Cases ruling item 3, the reading of item 4: **not applicable**. Round 2 item 2 replaces it, and the code follows round 2.

### Round 1 brief items

1 to 13: **hold**. Their rows pass in my runs (items 1-4 in `channel-resize.test.ts` and `grid-size.test.ts`). The unused-exports diff is empty (item 8). `isGeometry` is shared (item 9; `terminalSize` now lives in `panes/sizes.ts`). No comment line over 100 columns is new (item 11). Item 3's server half now has a real row (round 2).

### Round 2 brief items

1. Exactly one grid holds the size at a time: **violated** in the reconnect order and the route order (B1). It holds in these orders:
   - Two windows whose boxes fit one size, B touched after A, then A's box changes: holds. B's touch sends its box. `took` makes B the holder. A is re-sent a screen saying `held:false` with A's last turn, so A stops holding, and A's box change sends nothing.
   - A's box change racing B's touch: holds. The server's chain order decides, and the loser gets `held:false` with a turn that is not stale.
   - Two grids in one window: holds (`claimSize` releases the other at once).
   - A hidden tab: holds. It never claims, and a screen never grants a hold.
   - A stream terminal: holds.
   - A socket closing while it holds the size: no grid holds afterwards. That is consistent, since the grid touched last is gone.
2. The cases-ruling reading is replaced: **holds**. `O215-cases.md` is unchanged (`cmp` against main's copy).
3. A touch of a non-holder tells the server even at the pane's size, and a stream terminal re-sends: **holds**.
   - `grid-size.ts:83-84` sends the box on such a touch.
   - `channel.ts:842`: `if (this.#streams.size(id, size.cols, size.rows) || took) this.#sendAgain(id, sink);`
   - The `took` path makes a stream terminal re-send to the others, as the brief asks (row `channel-resize.test.ts:488`).
4. A grid learns another took the size from a screen it did not ask for, and a screen it asked for, including after a reconnect, is its own: **violated** for the reconnect (B1). The same-window direct tell holds (`claimSize`, row at `grid-size.test.ts:370`).
5. A touch of the holder sends nothing and fits nothing: **holds** (`grid-size.ts:87`; that row passes).
6. No new field unless order cannot tell the screens apart: **holds**. The builder's claim stands, read against `channel.ts` and `pty-wire.ts`:
   - The two directions of the socket are independent. A re-send that `#sendAgain` read and sent before the page's resize reached the server can arrive after the page sent that resize, and nothing in the order of the page's incoming messages says where the server ran the resize.
   - An "ignore until the answer to my subscribe" rule fails for two reasons:
     - The answer can be replaced. `#screen` (`channel.ts:659-688`) drops a read that a later read for the same sink superseded, and that later read can be a re-send.
     - Re-sends are merged (`#again`), so the page cannot match screens to its subscribes.
   - A touch at the pane's own size sends no subscribe at all (`pty-wire.ts:154`, the `sized` check), so it has no answer to wait for.
   - Read this way, the page needs an acknowledgement of its resize (`turn`) and the server's word on who holds the size (`held`). A rule based on the screen's size cannot do it either, because two boxes of the same size give equal screens.
   - The report names both fields, with their shape, as a reversible decision.

Tests the round brief lists:
- Two grids in two windows of one size: **met**. This is row `grid-size.test.ts:197` plus the server row `channel-resize.test.ts:476`, which asserts `[false, 1]` and `[true, 3]` at one size.
- Two grids in one window: **met** (`grid-size.test.ts:370`, through the real `claimSize`).
- The holder's touch at its own size: **met**.
- A stream terminal touched at its size re-sends: **met**.
- A plain subscribe sends no other socket a screen: **met** (it also asserts no `resize-window` ran).
- The first runs are reproduced (line 13).

Report updates the round asked for: **partial**.
- Line 3, the old "cannot both hold" sentence, the file table and G165's Test line are updated.
- Judgment 8 still says "Whether a Terminal grid is ever mounted hidden in the app was not verified" (P2).

## Spec

**S1. A path outside every write list is not marked in the report.** `src/lib/state/sessions/terminals.svelte.ts` is not in the brief's list, the cases ruling or round 1's widening, and round 2 writes only those paths. It changes since round 1 (the `subscribePty` size became `PtySize | null`) and in round 2 (`claimSize`, `...wire`).
- The report's file table (line 177) lists it, but neither judgment 1 of the main section nor judgment 1 of round 2 marks it as outside the write list or gives the reason, which spec.md asks for.
- The change itself is needed: the store carries the wire to the grid.
- Failure: the orchestrator's check of the diff against the write list finds an unexplained path.
- Verdict: report gap, minor. It can be recorded at landing.

## Proof

**P1. Round 2's edits to existing assertions are not listed line by line.** spec.md asks for a before and after of every edited assertion, one row per changed line. Round 2 changed these existing lines in `grid-size.test.ts`:
- the title and `held` steps of row 1;
- the `took` and `sent` expectation of the "box equals the pane" row (`sent: []` became `sent: [PANE]`);
- the steps of the "screens at the sizes the grid asked" row;
- the B3 test's assertion, which loses `holding.sizer.size()` and gains `turn: 1`.

The rows table (report lines 370-381) covers two of these and says the rest "passed on both runs".
- Failure: the orchestrator cannot check the changed expectations from the report.
- Verdict: report gap, minor.

**P2. Stale or incomplete statements in the report.**
- Judgment 8 (report line 197) still says hidden mounting "was not verified". The round 1 review verified it from `TabView.svelte:51,72-73`, and the round brief asked for the user-visible section to say a background tab no longer resizes the pane, which it now does.
- Round 2 judgment 3 says "a failed tmux resize still leaves its socket holding the size, with no screen re-sent". `channel.ts:839` (`took` before `#driver.run`) and the early `return` in the catch bear this out. It leaves out the consequence: the page that held before is sent nothing, so it keeps holding, and two grids hold until either one resizes.
- The user-visible section names the route case ("with the socket closed") but not the socket that is not admitted, and not the reconnect (B1).
- Verdict: report gaps, minor. The missing reconnect line belongs to B1.

## Standards

**St1. TerminalGrid.svelte stays at 520 by cutting comment content.** `src/lib/views/sessions/terminal/grid/TerminalGrid.svelte:311` and `:366`.
```
-            // The size the grid takes and sends, over the socket or by the endpoint when it is
-            // closed; a box that cannot be measured (a hidden tab) proposes nothing.
+            // The size the grid takes and sends (grid-size.ts); a hidden tab's box fits nothing.
...
-            // The window takes the grid's size before the channel is asked for (`subscribePty`),
-            // and keeps its size for a grid with none to give (`GridSizer.size`).
+            // The window takes the grid's size, if it gives one, before the channel is asked for.
```
- What is wrong: the round adds two code lines (`claimSize,` and `claim: ...`) and removes two comment lines. The endpoint fallback and the `GridSizer.size` pointer are gone from the component, and the file sits at exactly 520 (`wc -l`). spec.md says comments are not shortened to stay under the limit; a file that needs the room is split by concern.
- Failure: a reader of the component no longer learns where the closed-socket path or the no-size subscribe lives.
- Verdict: standards breach, minor. Fix: restore both comments and move code out of the component, for example by building the `gridSizer` options in a helper.

**St2. The store spreads the wire to stay under 880.** `src/lib/state/sessions/terminals.svelte.ts:844`.
```
-        sendInput,
-        sendResize,
+        ...wire,
         subscribePty,
-        subscribed,
```
- What is wrong: the round report says this "keeps the file at 878 lines". That is code compacted to stay under the limit, which spec.md forbids.
- It is also fragile. `wire` carries its own `subscribePty`, and the store's `subscribePty`, which adds the heading count, wins only because it comes after the spread.
- Failure: a later reorder of these lines silently drops the heading's count of shown terminals. The type still checks, since both functions have the same signature apart from `shown`.
- Verdict: standards breach, minor. Fix: name the wire calls one by one (`claimSize` among them), and split the store by concern if it then passes 880.

**St3. A flag exists to suit a test's fake socket.** `src/lib/state/sessions/terminal/pty/pty-wire.ts:88-89` and `:174-175`.
```
        if (!linked) socket.onLink(() => turns.clear());
        linked = true;
```
- What is wrong: round 2 judgment 2 says the link is heard from the first reader because `show-focus.client.test.ts` builds the store over `{}`. spec.md: code written only so a check passes is a finding. The call that `onLink` returns, which stops the hearing, is dropped.
- Failure: no runtime failure, since the store lives as long as the page. It is a mutable flag and a lazy registration with no reason of its own.
- Verdict: minor. Fix: register when the wire is built, and give the test's stand-in socket an `onLink`. The test file is outside the write list and would need widening.

**St4. Wording.**
- `pty-wire.ts:34-35` says "The turns start again after the socket reconnects". The clear runs on every status or admission change (`socket.svelte.ts:116-119` `link`), which includes the change to 'connecting', the close and the late admission.
- `channel.ts` `#resize` doc says a stream terminal re-sends "only when the sink took the size from another". `sizes.ts:49` `took` is also true when no socket held the size before.
- Verdict: minor, fix at landing.

## Behaviour

**B1. The grid that holds the size loses it with no touch elsewhere: after its socket reconnects, and after its own resize goes through the terminal route.**

`src/lib/server/machine/pty/panes/sizes.ts:64-75`:
```
    of(sink: Sink, id: string): { held: boolean; turn?: number } {
        const turn = this.#turns.get(sink)?.get(id);
        const held = this.#holder.get(id) === sink;
...
    drop(sink: Sink): void {
...
        for (const [id, one] of this.#holder) if (one === sink) this.#holder.delete(id);
```
`src/lib/server/machine/pty/channel.ts:743`:
```
        this.#sizes.took(id, null, undefined, true);
```
`src/lib/state/sessions/terminal/pty/pty-wire.ts:174`:
```
        if (!linked) socket.onLink(() => turns.clear());
```
`src/lib/state/sessions/terminal/pty/grid-size.ts:72`:
```
        const holding = event.held !== false && sizing.holding;
```

What is wrong, the reconnect order:
1. The old socket's close runs `remove`, which runs `drop`, so no socket holds the terminal.
2. The page's link listener clears `turns`.
3. The re-subscription sent on open (`socket.svelte.ts` `open`) attaches the terminals again. Each screen says `held:false` with no `turn`.
4. `heldBy` has no last turn, so it hands `false` on, and the holding grid ends its hold.

Case runs (line 14): the server printed `A after reconnect [[90,false,null]]`, and the page printed `holding after the reconnect screen: null` and `sent on a box change after it: [] took: ["resize",106,32]`. A server restart gives the same result.

What is wrong, the route order:
1. A grid whose socket is closed when it sends posts the size (`gridSizer` `post`).
2. A grid that mounts while the socket is not admitted goes the same way: `pty-wire.ts:194-197` `ahead` is false when `!socket.admitted()`, so `pty-subscribe.ts` `settle` posts the size.
3. That post runs `resized`, which sets no holder.
4. The screen answering the grid's own subscribe then says `held:false`. The case run printed `A after a route resize [[80,false,null]]`.
5. So a grid mounted before its page's socket opens, or while a reconnected socket waits for its token, does not hold the size it just set.

Round 1's `asked` list kept the hold in both orders: the screen carried a size the grid had asked.

Failure scenarios:
- The oculus server restarts, or the laptop wakes, and the app's socket reconnects. Axel then resizes the app window. The terminal he was typing in stays at the old pane size, with empty space or cut off and scrolled, and sends nothing until he types, clicks or focuses the grid again.
- The same happens for a terminal opened on a page load whose grid mounts before the socket opens. Whether that ordering happens on a load is not verified; it needs a page.

This breaks ruling 857 ("the grid last typed in, clicked or given focus sets the pane's size"), brief item 4 ("A grid that mounts sets the size"), and round 2 items 1 and 4. Item 4 reads: "A screen it asked for is the one answering its own subscribe, including after a reconnect."

No test row covers a reconnect or a route resize followed by the grid's own subscribe. The clearing of `turns` on the link has no row.

Repairing this means a design choice, since simply not clearing `turns` leaves the page unable to hear a later loss on the new socket. One candidate: a grid that holds the size sends it again on the socket once the socket is open and admitted, after a reconnect or after its size went by the route. The server then records the new socket as the holder and re-sends the others `held:false`. The cost: a window touched elsewhere during the gap loses the size to the reconnecting one.

Verdict: round 2 items 1 and 4 violated; brief item 4 violated in these orders; G165's text and the head comments of `panes/sizes.ts` and `pty-wire.ts` false in them.

Observations checked with no finding:
- `claimSize` and the release path:
  - A grid's `stop()` drops its mark before `term.dispose()` (`TerminalGrid.svelte:409`), so no release reaches an unmounted grid.
  - A release runs another grid's `apply`, never the calling grid's (`pty-wire.ts:131` guard), and sets no claim, so nothing cascades.
  - `drawn` is told from `given` against `box`, and is skipped while the box cannot be measured.
- Turns are compared per terminal on both sides (`turns` by id on the page; `#turns` by sink and id on the server). The counter is page-wide and only grows.
- The server's `#holder` and `#turns` entries live until the socket closes, bounded by the terminals one socket touched.

## Declined to judge

- What only a page shows, for the look:
  - the grid drawn at the pane's size with empty space or scrolling;
  - whether switching windows fires `focusin` and so re-sends the other window's screen on every switch, which the ruling allows and which resets that grid's scrollback;
  - whether a grid mounts before its socket opens on a page load (B1's second scenario).
- The memory a slow page's socket takes from re-sent screens. The round 1 review raised it, and this round adds more re-sends: every touch of a non-holder re-sends at any size. It was not measured.
- The diagrams against a fresh `npm run diagrams`: running it writes files. `git diff f20e74c00 --stat` lists only the four layer diagrams, as in round 1.
- Case 9 "before" was not rerun this round. I rely on the round 1 review's quoted base-copy run, and say so in its verdict.

Usage: a43cd782f4ac82df6, claude-opus-5-5, 285348 tokens, 56 tool uses, 773.5 s

## Closed

- First run, every finding (B1 to B5, case 7 partial, S1, S2, St1 to St4, P1 and P2): sent to the builder in repair round 1 (`agents/briefs/O215-round-1.md`, items 1 to 13), each closure confirmed by the review over round 1.
- Review over round 1, item 4 of the brief unbuilt for two grids of one size: sent in repair round 2, the extra round of the round cap (`agents/briefs/O215-round-2.md`), confirmed by the review over round 2.
- Review over round 1, P2 (the half of the B3 test that could not fail): sent in repair round 2 (its Tests section, the server row for a subscribe with no size), confirmed by the review over round 2. St1 (the `pty-wire.ts` head comment): the builder rewrote it in round 2 as the fix says (`pty-wire.ts:6-8`, "whether it was handed a screen or a chunk"). P1 (report sections from before the round, G165 among them): fixed at landing, the report's sections and G165's text rewritten to the step as it landed (`agents/reviews/O215-report.md`, `agents/guarded.md`). P3 (two first runs of round 1 through a scratch program the report does not quote): recorded in the booking under the standing ruling "Unapproved builder scripts"; no decision rests on those two runs, and their failures agree with the base source by reading.
- Review over round 2, B1 (the holding grid lost the size after its socket reconnected or after a resize through the terminal route): fixed at landing. The server leaves `held` out of a screen while no socket holds the size (`panes/sizes.ts`, `of`); the page wire hands the grid 'free' for such a screen (`pty-wire.ts`, `heldBy`, the type `Held` in `pty-subscribe.ts`); the grid that holds the size keeps it and sends its box when the pane has another size (`grid-size.ts`, `gridSize`); a resize while the socket is open but not yet admitted goes by the terminal route (`sendResize`). Five tests, four of them seen failing on main before the fix. Open item 859, raised for it, was withdrawn.
- Review over round 2, S1, P1 and P2: fixed at landing in `agents/reviews/O215-report.md` (the store marked as outside the write list with its reason, a table of every assertion round 2 edited, judgment 8 verified from `TabView.svelte:51,72-73`, the consequence of a failed tmux resize, the route and reconnect lines of the visible changes).
- Review over round 2, St1 to St4: fixed at landing (the two comments of `TerminalGrid.svelte` restored with the size calls moved to `sizeCalls` in `grid-size.ts`; the wire's calls named one by one in `terminals.svelte.ts`; the wire hears the socket's link from when it is built and the flag removed, `show-focus.client.test.ts` given a socket with `onLink`; the wording of `pty-wire.ts`'s head comment and `channel.ts`'s `#resize` doc).
