# O215, repair round 1

Read first: `.scratch/migration/agents/spec.md`, the brief `agents/briefs/O215.md`, the cases ruling `agents/briefs/O215-cases.md`, then the refuter report `agents/reviews/O215-refuter.md`. Every rule of the brief and the spec holds in this round. The findings below are numbered; each has its ruling. A shortcut is a finding: each one is built here, or handed back with the run or the reference that proves it cannot be built as written.

## The findings and their rulings

1. Refuter B1, a stream terminal's output sent twice. In the stream branch of `#screen` (`src/lib/server/machine/pty/channel.ts`, near line 662), unsubscribe the sink from the terminal's channel and subscribe it again, synchronously, right before `#sendReplay`, as the tmux branch does around its read, so a chunk pending for the sink whose bytes the replay holds is dropped. Add a row to `tests/server/machine/pty/channel-resize.test.ts`: a stream terminal with two sinks, a chunk held pending for B when A's resize re-sends B the replay; B receives every byte once.
2. Refuter B2, another page's socket in the command chain. Keep the read of a re-sent screen inside the terminal's command chain, so it follows the resize, and send the screen outside it: the chain does not wait on `sink.send` of a re-sent screen. The resizing page's own keystrokes, resizes and re-subscribe no longer wait on another page's socket. Add a row: B's `send` never resolves; A's next input and A's own screen are still delivered.
3. Refuter B3, a grid mounted where its box cannot be measured. A grid whose box cannot be measured at the mount (a hidden tab, `display: none`) subscribes without a resize: `pty-subscribe.ts` `attach` takes a size that may be absent, and `pty-wire.ts` `ahead` sends no resize for an absent one. Read how the server answers a subscribe that carries no size and say it in the report with the file and line; the pane keeps its size and the grid is drawn at the pane's size from the screen it receives. The first measured box of that grid counts as a touch only as `gridSizer` already counts it. Add a row to `tests/state/sessions/terminal/grid-size.test.ts` or the pty-subscribe tests: a grid mounted with no measurable box sends no resize; another grid that holds the size keeps it.
4. Refuter B4, two overlapping reads for one sink. Give each read a generation per sink and terminal; a read that a later read for the same sink and terminal superseded sends nothing, and the output held for the later read is the one sent after it. Add a row: two reads for one sink overlap, the earlier one finishing last; the sink gets the later screen once, followed by every output byte that came after that read's reply, none twice.
5. Refuter B5, a fit on every keystroke. In `gridSizer`'s `touch` (`src/lib/state/sessions/terminal/pty/grid-size.ts`), measure the box at the touch; take nothing and fit nothing when the pane's size already equals that box; otherwise fit and send the size just measured. Add a row: a touch while the pane equals the box calls no fit and sends nothing; a touch after the box changed sends the new box.
6. Refuter case 7 partial. The two-resizes row of `channel-resize.test.ts` emits pane output between the two resizes and asserts B receives one screen at the last size and no output byte twice.
7. Refuter S1. Rewrite the head comment paragraph of `src/lib/state/sessions/terminal/pty/pty-wire.ts` that says the server sends the scrollback "to the attaching socket alone", so it says what the code does now: a version-0 screen goes to the attaching socket and, after a resize, to every other socket attached to the terminal. The file then says one thing.
8. Refuter S2. Make `gridSize` and `GridSizing` local to `grid-size.ts`. The case 3 table stays as rows driven through `gridSizer` (with `byHand: true` for the by-hand row). `sh utils/unused-exports.sh` then prints the base's two lines, `Unused exports (223)` and `Unused exported types (106)`, and its diff against `../migration-O215-base/unused-exports.txt` shows only the `MAX_GEOMETRY` change, if that change still stands after item 9.
9. Refuter St3. One non-throwing check that a value is a whole number from 1 to `MAX_GEOMETRY`, beside `MAX_GEOMETRY` in `sessions.ts`, used by `geometry` and by `channel.ts`'s `terminalSize`; `stream-actions.ts` takes it from there rather than importing the channel module for it.
10. Refuter St4. Write `sizeKey` in `pty-wire.ts` without returning a template literal (for example `[size.cols, size.rows].join('x')`), run `npm run diagrams`, and check that `docs/diagrams/channels.dot` holds no `"ch *x*"` node.
11. Refuter St1. Rewrap at 100 columns every comment paragraph the step edited: `grid-size.ts:103` (169 columns), `TerminalGrid.svelte:515` (101), and `pty-wire.ts:19-20`, where a path is split across two lines; a path stays on one line. `awk 'length > 100'` over the step's files prints nothing new against the base.
12. Refuter St2, the `sed -i` edits. Closed under the ruling "Unapproved builder scripts" in `plan.md` Rulings: the breach is recorded. The report lists each `sed -i` command the build ran, verbatim, with the file and line it changed. This round makes no edit with `sed -i`, a heredoc, `python` or any program other than the edit tools.
13. Refuter P1 and P2, the report. The round's report adds: the grep of the added comment lines and test titles for history words, each hit judged; the before and after of every edit to an existing assertion or predicate (`terminals.test.ts:99-120`, `pane-screen.test.ts:98`, `terminals-tmux.test.ts:96`), with the result of each changed test on the unchanged tree; the grep for an existing helper before `terminalSize`, `sizeKey`, `ptyPayloadOf` and `cellsShape`; and judgment 4 corrected: the wire sends every resize it is given, and a keystroke in the grid that holds the size sends nothing because `gridSizer` sends only when the pane differs from the box.

Not sent: the refuter's "Declined to judge" points; the line in `terminals.mjs:8`, which stays true under the last-asked rule.

## Paths this round writes

The brief's paths and the cases ruling's paths, widened to:
- `src/lib/state/sessions/terminal/pty/pty-subscribe.ts`
- `src/lib/server/machine/pty/sessions.ts`
- `docs/diagrams/*`, regenerated
- the tests of the items above
- `.scratch/migration/agents/reviews/O215-report.md`, the round's section

## Tests and first runs

Each new or changed row above is run first on the worktree as it stands before this round's code change, and its failure is quoted; then on the round's change, and its pass is quoted. No code is broken to see a test fail.

## Verify before you report

From the worktree root, the checks of the brief's "Verify before you report" again over every file the step now changes, including the size check, the folder check, `sh utils/unused-exports.sh` diffed against `../migration-O215-base/unused-exports.txt`, `npm run check`, prettier, eslint and the ASCII check (perl form). The plan's whole verify list runs once, at landing on main.

## Report

Append `## Repair round 1` to `.scratch/migration/agents/reviews/O215-report.md`: per item above, what changed with file and line, the first run and the passing run, then the verification lines verbatim, then item 13's parts, then anything handed back with its proof.
