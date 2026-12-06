# O204 landing

Position: the migration plan, step O204, the Explorer and workbench layout, the Repositories and Files views, narrow rows and opening a PDF, landed (506 of the plan's 550 step lines ticked). Next: the app rebuilt from main and installed, with `tmux list-sessions` before and after.

## Open items

None.

## Check of Steps 1

The builder ae317f4dc4f63df66 and the reviewers a24fe77373f5fb99a and ad31aacb68792676a have finished; the runner's agent listing names no agent of the step.

## NOT DONE

- A PDF with no extension opens in the file view as "does not draw a file", never as its bytes, since the kind check names a PDF by its name; sniffing a PDF by its bytes was not in part L.
- O203's popped-out window is still owed a look in the installed app (`queue.md`).

## What landed

The whole range from base 38f8fe8bb (wip commit 004237f29, the build and repair round 1), 76 paths, with the fixes at landing:

- From the run over round 1 (`O204-refuter.md`, Closed): the head read made with `cache: 'no-cache'` (`src/lib/state/sources/fs-parts/kinds.ts`); the diff with nothing staged kept under `MAX_OUTPUT` with one catalog line counting the new paths left out, and the event loop yielded every 256 paths (`src/lib/server/git/git-diffs.ts`, `config/text/server.yml`); the staged and tracked diffs read with `core.quotePath=false`. Finding 3 (a reread of a clean source tab makes two requests) is kept as the cost of round 1's ruling 5.
- From the look: the Sync control's 20 px box (`--tool-small-box`, `ToolButton.svelte` and `RepoList.svelte`); the strip's room for the view's actions leaves the scroll arrows out only where they are drawn (`PaneStrip.svelte`); the file view's size for a file opened with no size, from the new `x-file-size` header (`address.ts`, `files.ts`, `kinds.ts`, `fs.svelte.ts`, `File.svelte`).
- `docs/diagrams/layer-state.*` and `layers.*` regenerated for the new import; G54's Test line in `agents/guarded.md` names the new describe 'the hidden tab row of an arrangement pane' and its cases.

## Verification on main

```
ok      prettier (4.7 s): All matched files use Prettier code style!
ok      ASCII gate (4.8 s)
ok      svelte-kit sync (8.2 s)
ok      svelte-check (20.8 s): 1796599021844 COMPLETED 598 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
ok      eslint (21.0 s)
ok      vitest (98.8 s)
ok      vitest checks (102.3 s)
ok      vitest slow (138.3 s)
test:quick: 147.0 s; every command passed
```

`npm run diagrams && npm run docs:palette`: exit 0, the four diagram files staged, `tests/checks/diagrams` 48 passed. `sh utils/unused-exports.sh`: 224 names against the base list's 225, none new. `npm run test:quick` covers the tests that reach a changed file within its import depth.

## The look

On scratch servers on port 8797 with a scratch HOME and TMUX_TMPDIR, the user's tmux sessions listed unchanged before and after each:

- Repositories: `main` drawn whole; a 1 px separator above the chosen repository; branch text 11.7 px (0.9 of 13 px), icons 14 px; the Sync control 22 x 20 px; no commands bar for a repository with no commands, Add Command... in the row's `...` menu.
- No title row under a shown tab row; the view's actions in the strip, View as Tree toggling to View as List; the strip on one line at 274 and 314 px. Under `show_tabs: single` the breadcrumb and the actions share the strip without overlap (README.md and CLAUDE.md).
- Commit with nothing staged is pressable; its confirm reads "Nothing is staged. Stage all 8 changes, 6 of them untracked, and commit them on main?" (cancelled).
- Files placeholder: "Filter expanded folders by name".
- Change rows at 539, 219, 169 and 134 px: the folder shortens first, then goes; the name is cut; controls drop whole from the left, Stage last; every control 20 x 20; none overlap.
- Terminal list rows at 180, 116 and 80 px: the name is cut with an ellipsis, Split and Kill 22 x 22 at each width.
- A PNG named `.txt` and a PDF with no extension open in the file view, a `.pdf` in the PDF view; the file view states the file's size (382 KB for 391838 bytes).
- The shipped layouts with no saved layout: the Explorer page and a new workbench page for a scratch folder, each a row split of 0.274 (0.27 shipped), the lower right pane's tab row hidden (its row container 0 px high, the pane marked `row-hidden`), its title row TERMINAL shown.

## Agents

Builder ae317f4dc4f63df66 (claude-opus-5-5; the build 253,835 tokens, 698 tool uses, 88m 42s; round 1 191,436 tokens, 358 tool uses, 49m 32s); brief check a58a1a061e74a36ce (233,671 tokens, 78 tool uses, 9m 7s); reviewer a24fe77373f5fb99a (348,622 tokens, 144 tool uses, 18m 39s); reviewer over round 1 ad31aacb68792676a (264,190 tokens, 76 tool uses, 16m 17s). The builder's first report did not pass its bar (round 1 sent). Fixes at landing: findings 1, 2 and 4 of the run over round 1, and three from the look.
