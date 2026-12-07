# O205 landing

Position: the migration plan, step O205, one `...` per pane strip and the strip's buttons on the tab line, landed (507 of the plan's 551 step lines ticked). Next: the app rebuilt from main and installed, with `tmux list-sessions` before and after.

## Open items

None.

## Check of Steps 1

The builder a5aa118adf809c438 and the reviewers a421dad562a38dc85 and abccf27e484c3831c have finished; the runner's agent listing names no agent of the step, only the two peer sessions cathedra-09 and research-hub-fc.

## NOT DONE

- The look ran over a scratch workspace with one git repository, not over a copy of the research hub as the step's Check names; the strip, its one `...` and the Repositories menu's groups are the same for any repository, and a hub with many repositories was not looked at.
- The case of a pane narrower than its buttons (the opener cut at its start) could not be reached on the page: the narrowest pane the layout allowed was 108 px in the left column, and 60 px only for the editor pane, whose two buttons still fit.

## What landed

The whole range from base 3c88a3602 (the build and repair round 1), 42 paths, with the fixes at landing:

- From the run over round 1 (`O205-refuter.md`, Closed): Behaviour 1, `.tabs { flex: 1 1000 var(--tabs-least) }` in `src/lib/ui/tabs/Tabs.svelte`, so the tabs give way before the buttons; Standards 1, the head comments of `Tabs.svelte`, `tab-menu-state.svelte.ts` and `Document.svelte` rewrapped at 100 columns.
- From the look: the menu separator between the view's groups and the pane's items was drawn 0 px high, squeezed by the scrolling list's column; `.rule { flex: none }` in `src/lib/ui/menu/MenuList.svelte` keeps it 1 px.

## Verification on main

```
ok      prettier (1.2 s): All matched files use Prettier code style!
ok      ASCII gate (1.3 s)
ok      svelte-kit sync (2.9 s)
ok      svelte-check (10.0 s): 1796642952468 COMPLETED 599 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
ok      eslint (10.6 s)
ok      vitest (29.1 s): Duration  17.29s (transform 34.96s, setup 0ms, import 62.86s, tests 294ms, environment 2ms)
ok      vitest checks (61.9 s): Duration  49.41s (transform 18.01s, setup 0ms, import 36.90s, tests 107.20s, environment 2ms)
test:quick: 65.0 s; every command passed
checks: 1 commands passed
```

`npm run diagrams && npm run docs:palette`: exit 0, no diagram changed. `sh utils/unused-exports.sh`: 224 names against the base list's 224; the one changed line is the move of `tab-menu.ts` into `strip/tab-menu/`.

## The look

On scratch servers on port 8797 with a scratch HOME and TMUX_TMPDIR, the user's tmux sessions listed unchanged before and after:

- Repositories pane at 308 px: one line, the pane unlocked, with View as Tree, Split and one `...`; the `...` lists Pull, Push, Stash, Tags and Clone, a 1 px separator (after the fix), then the pane's items (Close pane to Hide Tab Row). No second `...`.
- Repositories pane at 180 px: one line; View as Tree folded into the `...` as its first item; picking it switched to the tree and the item then read View as List.
- At 116 px (the narrowest the left column allows): one line; Split and `...` whole, the tab cut at its start; with the pane locked, Unlock Group, Split and `...` whole at 244, 180 and 116 px.
- Sessions pane at 180 and 116 px: New and Filter folded into the `...` under a Filter heading with its State and Agent groups, then the separator and the pane's items.
- Text scale 1.5 at 116 px, unlocked and locked: the strip 53 px high, one line, every visible button whole, the tabs given no room.
- Editor pane with a.txt narrowed 651, 400, 300, 250, 172, 108 and 60 px: one line at each, Split and `...` whole at 60 px with 8 px left to the tab.
- The tab's right-click menu and the strip's right-click menu unchanged (Lock Group there); no console error after a reload.

## Agents

Builder a5aa118adf809c438 (claude-opus-5-5; the build 144,981 tokens, 216 tool uses, 38m 13s; round 1 307,736 tokens, 160 tool uses, 19m 1s); brief check a6a7f5d89c6c77e73 (208,567 tokens, 74 tool uses, 8m 33s); reviewer a421dad562a38dc85 (272,638 tokens, 82 tool uses, 15m 41s); reviewer over round 1 abccf27e484c3831c (250,314 tokens, 68 tool uses, 11m 32s). The builder's first report did not pass its bar (round 1 sent). Fixes at landing: Behaviour 1 and Standards 1 of the run over round 1, and one from the look.
