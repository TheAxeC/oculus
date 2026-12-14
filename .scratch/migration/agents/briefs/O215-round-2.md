# O215, repair round 2

This round is the one extra round the round cap allows when an acceptance item of the brief is unbuilt and its fix is too large for landing. Item 4 of the brief (ruling 857: the grid last typed in, clicked, focused or mounted sets the pane's size; every other grid of that terminal is drawn at the pane's size) is unbuilt in one state, found by the review over round 1 (`agents/reviews/O215-refuter.md`, "Repair round 1, refuted", the first point under "Declined to judge"). Read first: `.scratch/migration/agents/spec.md`, the brief `agents/briefs/O215.md`, the cases ruling `agents/briefs/O215-cases.md`, the round 1 brief, then that review. Every rule of the brief and the spec holds. A shortcut is a finding.

## What is unbuilt

`gridSize` in `src/lib/state/sessions/terminal/pty/grid-size.ts` keeps a grid holding the size while a screen it is sent carries a size it asked for. When two grids' boxes fit the same cells, both asked that size, so both hold it: the user types in grid B (B's touch sends nothing, since the pane already equals its box), then grid A's box changes in a window in the background, and A sends its new box and takes the terminal from B. Under ruling 857 B, typed in last, sets the size, and A must not.

## What must hold when the round is done

1. Exactly one grid of a terminal holds the size at a time, across every window and within one window: the one last typed in, clicked, focused or mounted. Every other grid of that terminal stops holding it at that moment, whatever size its box fits, and from then on is drawn at the pane's size and sends nothing on a box change until it is touched itself.
2. This replaces the reading of item 4 in `O215-cases.md` item 3 ("holds the size while the last screen it was sent carries a size it asked"), which lets two grids hold it. The `O215-cases.md` item 3 text stays as written in the ledger; this round brief is the ruling the code follows.
3. A touch of a grid that does not hold the size tells the server even when the pane already has its box's size, so the server sends every other attached socket the screen again (`#sendAgain`). A tmux resize already re-sends at any size (`channel.ts` `#resize`); a stream terminal re-sends only when its size changed, and is made to re-send the others for such a touch too.
4. A grid learns that another grid took the size from a screen it did not ask for, whatever size that screen carries. A screen it asked for is the one answering its own subscribe, including after a reconnect. Within one window the page's own grids of the terminal are told directly when one of them is touched, since the server sends the resizing socket no screen.
5. A touch of the grid that already holds the size sends nothing and fits nothing, as round 1 built.
6. No new field is added to the server's messages unless the page cannot tell a screen it asked for from a re-sent one by the order of messages on its socket. If one is needed, the report names it as a reversible decision, with its shape and why the order is not enough.

## Tests

Rows in `tests/state/sessions/terminal/grid-size.test.ts` and, for the server's part, `tests/server/machine/pty/channel-resize.test.ts`:
- two grids in two windows whose boxes fit the same size, B touched after A: A's later box change sends nothing and draws A at the pane's size;
- two grids of one terminal in one window, the second touched: the first stops holding;
- a touch of the holding grid at its own size sends nothing;
- a stream terminal touched at its current size by a socket that does not hold it re-sends the screen to the others;
- a plain subscribe with no size sends no other attached socket a screen (the server half of round 1's item 3, which the review found only shown by reading).

Each row is run first on the worktree as it stands before this round's code change and its failure is quoted, then its pass. No code is broken to see a test fail.

## Paths this round writes

The paths of the brief, the cases ruling and round 1, and the round's section of `.scratch/migration/agents/reviews/O215-report.md`. Keep `TerminalGrid.svelte` within 520 lines and `channel.ts` and `terminals.svelte.ts` within 880.

## Verify before you report

From the worktree root, the checks of the round 1 brief's "Verify before you report" again over every file the step now changes. The plan's whole verify list runs once, at landing on main.

## Report

Append `## Repair round 2` to `.scratch/migration/agents/reviews/O215-report.md`: what changed with file and line, each row's first run and passing run, the verification lines verbatim, any reversible decision of item 6, and anything handed back with its proof. Then bring the report's earlier sections up to date with the code as it stands: line 3's unused-exports sentence, line 209's sentence that two rules cannot both hold, the test names that no longer exist (line 124), the G165 text and its Test line naming every describe the step added or changed, the file table's line counts taken after the last change with every file the step changes, and the user-visible section naming that a terminal in a background tab no longer resizes the pane.
