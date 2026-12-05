# O203, repair round 2

Worktree and rules as the brief says. Round 2 is the exception round for an acceptance item too large for landing, ruled by Axel (open item 814 (a) in `plan.md`). It changes part J and nothing else. Rulings 808, 809, 810, 812, 813 and 814 are in `plan.md` and stand. The tree now holds your work and round 1 in one commit made by the landing (`git show --stat HEAD` in the worktree); read it with `git diff 32350e8c9` as before. The landing's own fixes (a by-hand guard in `channel.ts` `#output`, the tests of ruling 812) are kept outside the worktree and are applied at landing; do not redo them.

## What is wrong

Part J clears the grid and the pane's tmux history when a classic Claude's width changes, so that Claude's own repaint is all that remains. Claude 2.1.337 repaints only its visible screen after a resize, never the conversation above it. So after any width change the conversation above the last screen is gone from the grid and from tmux, and a page that attaches later gets only that screen. Measured at the look on the scratch server (gate build): Claude with 302 lines of reply, width 162 to 149 columns: the page received 4 output messages, 6,582 bytes, the last 1.23 s after the click; `#{history_size}` 0; the grid shows nothing above line 267 of the reply.

The cause of the copies J was built against, measured by the orchestrator with no oculus involved: a private tmux 3.7c, `CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN=1`, Claude 2.1.337 asked to print 120 numbered rows, pane 160x40.

```
before (160 cols):  hist=97  rows "120 row" once, every row once
resize-window -x 140:  hist=171; rows 89 to 102 appear twice; the rows that were on screen (74 to 102) have a blank line after most of them
resize-window -x 170:  hist=111
send-keys -R before the narrowing: hist 111 -> 150 (the screen pushed into history), bracket_paste_flag 1 -> 0
```

The screen's lines carry cells up to the old width, so on a narrowing tmux wraps each into two, the screen overflows, its top lines go into history, and Claude then repaints the screen over the rest: those lines show twice. The history above the screen is not the problem. A reset of the terminal (`send-keys -R`) is no fix: it pushes the screen into history and drops the modes G51 keeps.

## What to build

1. A width change of a classic Claude (the cases of part J: an agent terminal and a Claude typed into a shell oculus started; never a by-hand pane, never fullscreen, never a height-only change) keeps the conversation: after it, every line of the conversation that was in the pane's history and the grid's scrollback before is still there once, rewrapped to the new width, in the grid, in the pane's tmux history, and in what a page attaching later receives.
2. No line of the old screen appears twice, in those same three places, on a narrowing and on a widening.
3. What J keeps stays: one clear and repaint per settled width (the debounce), two grids at different widths never loop, the G51 modes and focus reports survive, a by-hand pane is never written to (ruling 810 (b)), a terminal running when the new app starts gets it with no restart.
4. The mechanism is yours to find, in the grid (the xterm side, `grid-repaint.ts` and the grid), in the server's resize (`src/lib/server/machine/pty/panes/resize.ts`, `channel.ts`'s resize path, `routes.ts`), or both. If the pane's tmux history cannot be kept free of copies by any tmux 3.7c command or any write oculus can make without touching the pane's program, say so with the runs that show it, and build the best that holds items 1 and 3 in every place it can, naming each place where item 2 does not hold. A hand-back with the runs is the answer then, never a partial result called done.

## Cases

Each run on a private tmux socket under the worktree's `.agents/scratch/`, Claude 2.1.337 started with `HOME=/private/tmp/claude-502/s/380236934853/scratchpad/look203/home` (the scratch home Axel logged Claude in for this look; use it only to run Claude for these cases, change nothing in it, copy nothing out of it), the classic renderer, a reply of 300 numbered lines, then:

- a narrowing by 13 columns, a narrowing by 40, a widening by 30, and a drag of five width steps in a second: for each, the lines of the reply in the pane's history and screen once each (count each numbered line), the count of lines that appear twice (0), `#{history_size}` before and after, and the time from the width change to the settled screen, before (the tree as built) and after;
- the same counts in what a second page attaching after the change receives (the server's attach path, as the focus.case of round 1 read it);
- the grid's scrollback after the change, read from the grid's buffer in a client test or a run, with the same counts;
- a by-hand pane: nothing written to it, as now;
- after the change: a paste of three lines into Claude arrives as one bracketed paste and does not submit; `bracket_paste_flag` 1.

The first run of each case on the tree as it stands now, before you change anything, goes in the report.

## How you work this round

No file is changed by an inline script, `sed -i` or any program other than Edit or Write; a case program is written whole, keeps its files in `.agents/scratch/` inside the worktree, prints only each case's result, is gone before the report, and has its source and output quoted. No git command but `git status`, `git diff` and `git show`. Every run of tmux or Claude is on a private socket under the worktree's `.agents/scratch/`, started with `env -u TMUX -u TMUX_PANE`, never Axel's tmux server, sessions, ports 8787 and 8790, or `~/.claude`. No system notification, no Notification API, in any form. Tests only where `agents/spec.md`'s test rule calls for one and under an entry of `agents/guarded.md` that names J's behaviour; a test with no entry is not written, and the report says which entry it would need. Nothing is added beyond these items.

Verify: the brief's "Verify before you report" checks, once, on the final tree. A shortcut is a finding. Append your changes to the existing report under "Repair round 2", with a before and after for each visible change.
