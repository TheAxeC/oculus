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
