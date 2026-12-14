# O219 landing

Roadmap entry: the oculus migration. Plan step O219: collapsible Deposits filters. Next: O216's review when its builder reports; O220 and O221 after Axel's yes on their screen lists.

## Open items

- Open item 875 (2026-12-14, step O219, raised at its landing): `docs/HELP.md:150` is false since O219; (a) rewrite it with the hidden bar, the dot and `/` (recommended), (b) rewrite it with the hidden bar only (the lazy option). Full text in `orchestrator-state.md`.
- O220 and O221 wait for Axel's yes on their screen lists, and O221 for his confirmation of ruling 874 (a), given on a reason that was wrong (VS Code also draws a narrow diff inline by default).

## Check of Steps 1

`ListAgents` before the landing listed only O216's builder; no agent of O219 was running.

## NOT DONE

- The terminal-palette theme was not looked at: the theme list has no theme by that name. Dark Modern and Light were looked at.

## What landed

The whole range from base be9d0960a, 27 paths (27 files changed, 398 insertions, 95 deletions): the Toggle Filters button and its pressed state, the dot and its spoken words, the per-tab `filtersShown` state, the folded menu item with the dot, `/` showing the hidden bar, the no-deposit sentence.

## Fixes at landing

1. `tests/checks/imports/order.test.ts` was red on main: `ui/menu/MenuList.svelte` imported `MarkDot.svelte` and `marked-name.ts` from `ui/controls/tool-button`, above `ui/menu`. Both moved to `ui/frame/toolbar/`, their imports and comments changed.
2. The layer diagrams regenerated with `npm run diagrams`; `diagrams.test.ts` 47 passed at `--testTimeout=60000`.

Verification on main after the fixes: `test:quick: 61.2 s; every command passed`, `checks: 1 commands passed`.

## Look on 8790

After the app swap (codesign ok). Narrow side pane: Toggle Filters folded into the `...` menu, unticked without a dot; pressed, the bar shows; with a search typed the item is ticked and carries the dot; with the bar hidden, `/` showed it and put the cursor in its search box with the text selected. Wide pane: the sliders button left of Show, drawn pressed while shown and with the dot while hidden with a search set, the list still narrowed (11 of 23). Dot seen under Dark Modern and the Light preview. Width, search and bar state put back.

## Usage

Builder a11b91ebdec23ec64 (claude-opus-5-5): 218455 + 270362 + 351457 + 153566 tokens over its four runs. Brief check ab1e952b69075adbe 186136 tokens, 76 tool uses, 7m 6s. Reviewer a88cfa9d787fdaecd 214847 tokens, 68 tool uses, 9m 22s. Reviewer over round 1 a244996e8154dcc87 stopped by the pause. Reviewer over round 1 adae2b7b2d4a4c89a 200774 tokens, 46 tool uses, 6m 51s. The first report did not pass its bar; two fixes at landing.
