# O237 landing

Roadmap entry O (the cockpit-to-oculus migration). Plan step O237, floats with a page's layout. Next: no step is queued.

## Open items

None.

## The check of Steps 1

The runner lists no agent of O237: the builder, the brief check and both reviewers are finished.

## Not done

- `~/Applications/oculus.app` is not replaced; that waits for Axel's word.

## What landed

O237 from base dd8fc72d0, the whole range (the build and repair round 1) with the fixes at landing, 119 paths (`git diff --cached --name-only --no-renames`). Built: a float holds a layout of panes as a page does; Float this page and Make this a page in the menus, the rows and the palette; a page in a float is reached from its rail button and drawn once in a window; the shipped float with Live HPC above Usage; the settings file writes a float's layout as a page's; the hovers of the row buttons say what the button does.

## Fixes at landing

1. Escape after Maximise pane from a float's own menu gives that pane back: the keys ask the layout store where the reader last pressed (`hostOf` in `src/lib/shell/keys/workbench-keys.svelte.ts`, `pressed` in `src/lib/state/workbench/layout/open/attention.ts`; review of round 1, finding 1).
2. `:float-page` in the own window of a float that is no page is Unavailable also when that float shows a page (`src/lib/shell/window/colon-effects.ts`, `Palette.svelte`, `src/lib/state/workbench/palette.ts`; findings 2 and 5).
3. No stray notification when a PDF already in a window is opened in one again (`src/lib/state/workbench/layout/open/float/browser.ts`; finding 3).
4. `docs/HELP.md`: the lines on floats and on Workbenches say what is built.
5. The test server of `tests/state/sessions/source/source-server.ts` answers 404 to an address it does not know in place of counting it.
6. A float of several panes starts larger than a float of one (`src/lib/state/workbench/layout/open/float/pages.ts`; the look, `choices.md`).
7. A drag of a free float goes on when the float changes under the pointer, where it was cut off and the float jumped back (`FloatLayer.svelte`, `float-gesture.ts`; the look).
8. Dragging a float by its tab row selects no text (`FloatLayer.svelte`; the look).
9. Make this a page, Return to Page and Dock, pressed in a float's own browser tab, are saved before that tab closes (`saved` in `src/lib/state/shared/stores/page-state.svelte.ts` and on the layout store, `FloatWindow.svelte`; the look).
10. The place that says "In a float" or "Shown on the page on screen" and its header are read off a surface over a wallpaper, as a folded pane is (`PageLeaf.svelte`; the look).
11. A press on "In a float" goes to the float that draws the page, not to the page that holds the line (`drawnRoot` in `src/lib/state/workbench/layout/nested.ts`; the look).
12. `tests/server/root/watch/settings-watch.test.ts` waits until the watch has said all it says of the folders the case made before it, since macOS sends their events in one batch with the case's first write; the watch is unchanged.
13. The diagrams made again on main's head, the conflict of the cherry-pick.

## Before and after

- A float. Before: one pane of tabs. After: a layout of panes that is split, resized, folded and maximised as a page's.
- A float's pane menu. Before: no Split right, Split down, Fold or Maximise. After: those four, for the part it is opened on.
- A pane's menu on a page. Before: ends its layout items with Float. After: Float this page stands under Float.
- A rail button's menu. Before: Hide, Reset to its arrangement, Settings. After: Float this page stands after Hide.
- A row of Pages, and an open row of Workbenches. Before: no float icon. After: the icon of a small window over a larger one is the first of the row's buttons.
- A float's menu. Before: ends with Return to Page. After: Make this a page stands under it; the menu of a floated page has Make this a page in place of Return to Page.
- The palette. Before: neither command. After: `:float-page` and `:make-page`.
- A press on the button of a page in a float. Before: no page could be in one. After: the float comes to the front, and the page on screen stays.
- A floated workbench in Workbenches. Before: none. After: in Open, "in a float" at the row's end.
- A page shown inside another while it is drawn elsewhere. Before: only pages could draw it. After: its place says "Shown on the page on screen" or "In a float", and a press goes there.
- A free float dragged over a docked one. Before: its tabs were always added to the docked float. After: the place it will take is drawn, and near an edge it becomes a part beside.
- The float a workspace starts with. Before: Live HPC and Usage as two tabs of one pane. After: Live HPC above, Usage below.
- The hover of a button on a row of Pages or Workbenches. Before: the row's name. After: what the button does.
- A record, a file or a preview opened beside. Before: it became a new pane of the page on screen. After: it becomes a new pane of the float.
- The right-click menu of a pane's strip. Before: neither line. After: Float this page on a page, Make this a page in a float, at the places they have in the pane menu.
- The status bar, `:language`, the palette's line numbers and the keys that move over cards. Before: they were about the page on screen. After: they are about the page in the float.
- A unique view asked for, or a step of Back or Forward, that shows a tab of a plain float. Before: the float stayed where it stood. After: it comes to the front, or its hidden edge shows, and its tab has the keyboard.
- A free float let go over a docked float's tab strip. Before: it stayed free on top of it, unless the pointer was within 24 px of the area's edge, where its tabs were added. After: its tabs are added to the pane whose strip it is.
- A free float let go over a docked float's sash. Before: it stayed free. After: it joins as a pick of that edge's dock does, one pane's tabs in the pane the docked float was left on, several parts under it or, at the bottom, to its right.
- The hover of Reset all pages. Before: "... a workbench keeps every tab, a unique view included. The floats are replaced by the ones the config ships." After: "... a workbench and a page in a float keep every tab, a unique view included. The floats are replaced by the ones the config ships, and a page in a float is a page again."
- Escape in a float. Before: a float had no maximised pane, and Escape gave back the page's. After: it gives back the float's maximised pane, and the page behind keeps its own.
- `:float-page` in the own window of a float that is no page. Before: no such command. After: the row is there with "Unavailable" at its end.
- A float that another window draws, gone to in a browser. Before: nothing was said and no tab came forward. After: its browser tab comes forward, or a notification says "This is open in a window or browser tab of its own" until the page loses the front.
- The menus of a float with no tab. Before: no float was without a tab. After: Dock Left, Dock Right and Dock Bottom are offered only for an edge that no other float is on.
- A float of several panes, just made. Before: no float had several. After: it starts larger, by the panes it has beside and under one another.
- A float's tab row dragged. Before: its text was selected. After: it is not.
- Return to Page or Dock pressed in a float's own browser tab. Before: the press could be lost. After: it is kept.

## What was found

During the look the folder `game-engine` was starred and unstarred by mistake, which left two lines in History, and `advert.pdf` was opened in Preview by mistake; no hub file changed by either.

## Verification

The full gate `npm run diagrams && npm run docs:palette && npm run test:quick` in the gate worktree (365.4 s): the ASCII gate, prettier, svelte-kit sync, eslint, svelte-check (0 errors, 0 warnings), the stand-ins, the checks run and the slow run passed; the unit run 3837 passed with one red, `tests/server/root/watch/settings-watch.test.ts`, whose file and whose watch are main's own.
After that test's wait was put right: the file run alone ten times, 2 passed each time; `npm run check` 4991 files with 0 errors and 0 warnings; eslint and prettier clean on it; `tests/checks` with that file at `--testTimeout 180000 --hookTimeout 180000`, 24 files, 347 passed. The gate was not repeated whole after that one test file changed.
Unused exports 322 (322 before). Main's staged tree was made from the gate's staged change, 119 paths, both `git write-tree` 0b2ae0be7.

## The look

On the real hub: the build run from the gate worktree over the real workspace on port 8795, its page state apart from Axel's; his app was not touched. Seen: the shipped float; a float split, its lines dragged, its panes folded and maximised; every menu that holds the new items, that of a pane with no tab included; a page and a workbench floated, moved, docked, let go over a docked float, and made a page again; two free floats moved in turn; the "in a float" mark in Workbenches; Reset all pages with its question; the Floats rows of Settings; a float in a browser tab of its own; a page shown inside another while drawn elsewhere, both lines and their press; the Explorer with a running terminal floated, docked left and made a page again; light and dark themes.

## Agents

Builder a95df8e20ba00e7c8 (claude-opus-5-6): 474399 tokens, 1057 tool uses, 528.5 minutes, of which round 1 148649 tokens, 146 tool uses, 434.6 minutes on the clock. Brief check a58832e04fd680b98 (claude-opus-5-6): 222273 tokens, 77 tool uses, 7.5 minutes. Reviewer aa22f21260f2556a1 (claude-opus-5-6): 277595 tokens, 94 tool uses, 21.6 minutes. Reviewer over round 1 aedce19ecb51babd5 (claude-opus-5-6): 312981 tokens, 45 tool uses, 11.0 minutes. The builder's first report did not pass its bar: ten findings, one repair round; 13 fixes at landing.

## Next

No step is queued.
