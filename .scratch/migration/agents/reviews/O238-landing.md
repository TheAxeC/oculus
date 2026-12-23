# O238 landing

Roadmap entry O (the cockpit-to-oculus migration). Plan step O238, the usage and HPC items of the status bar. Next: step O237, floats with a page's layout.

## Open items

None.

## The check of Steps 1

The runner lists no agent of O238: the builder, the brief check and the reviewer are finished.

## Not done

- `~/Applications/oculus.app` is not replaced; that waits for Axel's word.

## What landed

O238 from base 5f3595bbd with the fixes at landing, 44 paths (`git diff --cached --name-only --no-renames`). Built: Usage an item of its own in the status bar, "5h / week" once and each account with its two shares, its hover every limit with its reset; HPC an item of its own with the running and pending jobs; the machine and the server one item; the Connections group gone; the account and HPC buttons out of Focus's command center; Focus's findings flowing over both columns.

## Fixes at landing

1. The comment of `src/lib/shell/Workbench.svelte` that listed the machine beside the server (review, Standards 1).
2. The diagrams made again on main's head, the conflict of the cherry-pick.
3. The search of Focus's Findings keeps every finding of a group whose name holds the words, so a record is found by its name (`searchedRows` in `src/lib/views/boards/focus/findings/finding-lines.ts`, `FocusFindings.svelte`; the look).
4. A repository git is too slow to read in time keeps the state of its last read, so the bar's Repository item stays (`readOnce` in `src/lib/server/root/watch/git.ts`; the look).
5. In the terminal themes the bar's items take their warning, error, hover and open colours, which the bar's own colour overrode (`src/lib/ui/controls/tool-button/ToolButton.svelte`, `src/lib/ui/menu/trigger/MenuOpener.svelte`; the look).

## Before and after

- Status bar, jobs running: before, one item "HPC 4 running" with a menu of Machine, HPC, Usage and Server; after, the server icon, "HPC 4 running, 2 pending", and "5h / week gmail 12 / 33% ...".
- Status bar, no job: before, "0 running, 0 pending" in the menu; after, the HPC icon alone, the hover saying which.
- Status bar, a cluster that fails: before, the counts in the warning colour; after, "HPC unreachable" with what still runs, or "HPC Slurm down", in the warning colour.
- Status bar, a usage refresher down: before, "usage down" on the group; after, "usage down" in front of the figures.
- Status bar, the usage hover: before, the refreshers' state; after, a line per account with each limit and its reset, then that state.
- Status bar, server down or connecting: before, a row of the menu; after, "server down" in the warning colour, or "server waiting".
- Status bar, right-click menu: before, Connections with four members; after, Server, HPC and Usage, a row each. A workspace that hid Connections sees the three items.
- A status group a workspace sets: before, "Server: up", "Usage: ok", "HPC: 0 running, 0 pending"; after, the machine with its address, the figures, "HPC: no jobs".
- Status bar, Publish under the pointer: before, the chip's fill; after, the bar's own.
- Status bar, a warning in a terminal theme: before, the bar's plain ink; after, the warning colour.
- Status bar, Repository while git is slow: before, the item went away; after, it stays.
- Focus, command center heading: before, a button per account and the HPC button; after, neither.
- Focus, Findings: before, "Hubs and folders" always on the right; after, both captions flow over both columns.
- Focus, a search of Findings by a record's name: before, nothing found; after, that record's findings.

## What was found

The builder kept its case program outside the worktree, a departure from `spec.md` "Where you work"; the reviewer ran it again on both trees with the same output. A workspace file's `group:Connections` in `hidden:` has no effect; Axel's workspace file holds none.

## Verification

The full gate `npm run diagrams && npm run docs:palette && npm run test:quick` in the gate worktree (462.4 s): the ASCII gate, prettier, svelte-kit sync, the stand-ins and svelte-check (0 errors, 0 warnings) passed; eslint red on one expression of fix 4; the checks run 284 passed with one red, `tests/checks/source/comment-width.test.ts` on two comment lines of fix 4; the unit run 3773 passed and the slow run 1466 passed, each with one file red on its time limit alone, `tests/data/sources/manifests/project-fields.test.ts` (5 s) and `tests/data/hubs/hub-portfolio.test.ts` (20 s), files the step does not change.
Rerun after the expression and the comment were put right: eslint on the file clean, `npm run check` 4982 files with 0 errors and 0 warnings, prettier clean on every changed file; with `--testTimeout 180000 --hookTimeout 180000` the two files red on time 2 files, 25 passed, and `diagrams.test.ts`, `settings-watch.test.ts`, `git-scan-depth.test.ts` and `comment-width.test.ts` 4 files, 63 passed. The gate was not repeated whole. `project-fields.test.ts` is tagged slow at this landing.
Unused exports 322 (323 before). Main's staged tree was made from the gate's staged change, 44 paths, both `git write-tree` 2a65b78e3.

## The look

On the real hub: the build run from the gate worktree over the real workspace on port 8795, its page state apart from Axel's; his app was not touched. Seen: the bar with jobs running and four accounts, every hover, the right-click menu, the bar in a narrow window (it scrolls sideways, the usage whole), light, dark and terminal themes; Focus's command center; Findings with one and two columns, a group open, folded by the keyboard, an empty search, a search by a record's name, a primary-key choice under its finding, a narrow pane. Four states the hub did not hold were made by the look's own server changing what it sent to that page, by a setting in the checking copy, or by setting the bar's class on that page: a usage refresher down, a cluster that fails, Publish on a branch with no upstream, and the colours of a debug session; the primary-key choice came from a setting changed in the checking copy and put back. No console error.

## Agents

Builder afa33d0301a8a3c41 (claude-opus-5-6): 321587 tokens, 208 tool uses, 27.2 minutes. Brief check a269423ddf5eda3a1 (claude-opus-5-6): 321434 tokens, 59 tool uses, 7.9 minutes. Reviewer a734aeecd290054bd (claude-opus-5-6): 296226 tokens, 40 tool uses, 9.5 minutes. The builder's first report needed no repair round; five fixes at landing.

## Next

O237's review.
