# O205 report: one menu per pane strip, on one line

Everything in the brief is done. Every case is a page case and was checked by reading the code; each one is named below for the look at landing.

## Open items of the state file (verbatim)

The section "Open items" of `.scratch/migration/orchestrator-state.md` holds no entry (read with `sed -n '/^## Open items/,/^## /p' .scratch/migration/orchestrator-state.md`).

## First run of the cases

All seventeen cases are only visible on a page, so they were run by reading the code against the base 3c88a3602. The arithmetic assumes `editor_actions: strip` and no path beside the tab: the room is W - 224 px, and a control is 22 px with a 4 px gap. No case turned up where the brief's rules give the wrong result.

- Case 1, before: [tabs][View as List/Tree][repo `...`][Split][pane `...`] on one line at 400 px, so two `...`.
- Case 2, before: 300 px looks the same as 400 px. At 250 px the room is 26, so the toolbar draws only its `more`, still one line. At 180 px and 120 px the room is 0, and `more`, Split and `...` wrap onto a second line, as in the screenshot.
- Case 3, before: picks go through the toolbar's popover and the repo `...`. `picked` routes by group: clone calls `requestPalette(':clone ')`, a Tags push asks a confirm, and a Remote push asks a question.
- Case 4, before: New Session and the filter fold together below 48 px of room, because the toolbar's `more` takes the same width.
- Case 5, before: the mode buttons sit in the popover with `pressed`, and the Focus filter list is anchored to a hidden span in the line.
- Case 6, before (`editor_actions: hidden`): the room is W - 176. At 400 px every control shows; at 180 px only the toolbar's `more` shows, on one line.
- Case 7, before: the Explorer's bottom-right pane (`row_hidden: true`: terminal, problems, references, debug-console, search, latex). Its title rows draw their own `more`.
- Case 8, before: two `...` at 400 px, and a second line at 180 px.
- Case 9, before: two `...` at 400 px. `runTitle` reads `event.altKey`.
- Case 10, before: a file tab draws one line with one `...`. The Editor view (save and revert) wraps at 180 px.
- Case 11, before: one line, plus the toolbar's `more` when the view has actions.
- Case 12, before: the tabs wrap onto rows as today.
- Case 13, before: Search at 400 px.
- Case 14, before: the strip wraps when locked at 180 px, for any pane at 100 px, and at text scale 1.5 at 200 px.
- Case 15, before: the tablist is one tab stop, and so are each view-action ToolButton, the view's `...` and the pane's `...`. Lock and split have tabindex -1.
- Case 16, before: the pane's `...` stays open on a resize, holding the pane's items.
- Case 17, before: Reopen appears in line order through the MutationObserver re-measure.

## DONE / NOT DONE

The final round ran twice, from the worktree root, after the last change.

- **First run.** Prettier flagged `ToolButton.svelte`, and `tests/checks/source/comment-width.test.ts` found two comment lines over 100 columns (`PaneStrip.svelte:9` and `fold.svelte.ts:200`). Both were fixed.
- **Second run, after the fixes.** Every line below is from this run.

`npm run check` ran 5 times in all: 3 times while working, once in the first final run, and once in the second.

| Item | State | Proof |
|---|---|---|
| A: one `...` per pane strip, holding the folded controls, then the view menu's groups with their headings, then a rule and the pane's items | DONE | Read in `strip-list.ts` (`stripList`, `Building`) and `StripActions.svelte`; the page look is due at landing |
| A: the view's own menu is never a button in the strip | DONE | `own` on the Menus of `Repositories.svelte:396`, `DiffBar.svelte:107` and `ActionStrip.svelte:98`; `Menu.svelte:208` draws the mark; `Toolbar.svelte:352-353` hides it |
| A: the strip's toolbar draws no `more`, and title rows keep their own | DONE | `Toolbar.svelte` draws its popover only when `!handed`; `handed` is set only under a FoldHost, which only `StripActions` provides |
| A: an item form for every control kind | DONE | `pressForm` in `tool-button.ts` (checked = `checked ?? pressed`; disabled = disabled, waiting or inert; active, turning, glyph and picture carry over); a folded Menu becomes a headed group (`strip-list.ts`); FocusFilter anchors to `standIn`; ActionStrip keeps its picture and passes the MouseEvent to `press(event)` |
| A: ids unique per group, picks routed by group id | DONE | `strip-list.ts`: group id `${part}:${index}`, the pane group is `'pane'`, and a view pick runs only while `view.live()` |
| A: `ui/frame/toolbar` imports neither `ui/menu` nor `ui/controls` | DONE | `tests/checks/imports` is green in the run below; `fold.svelte.ts` imports only `svelte` |
| B: one line at every width under `wrap_tabs: false` or `show_tabs: single`; icons fold first, then the tabs shrink and scroll; `wrap_tabs: true` keeps its rows | DONE | `Tabs.svelte` (`.strip { flex-wrap: nowrap }`, `.tabs { flex: 1 1 var(--tabs-least) }`), `tab-scroll.svelte.ts`, `tab-strip.ts` `controlsFit`; the page look is due at landing |
| `strip/` holds at most 10 items | DONE | `sh utils/tree/folder-check.sh` exits 0; `ls src/lib/shell/panes/strip \| wc -l` gives 10 |
| Diagrams regenerated | DONE | `npm run diagrams` exits 0 and rewrote 8 files (listed below) |
| No test added or changed | DONE | `git diff --stat 3c88a3602 -- tests config` prints nothing |

Verbatim output of each check:

```
$ xargs npx prettier --check < files.txt   (24 changed files)
Checking formatting...
All matched files use Prettier code style!
prettier exit 0

$ grep -v "\.md$\|\.css$" files.txt | xargs npx eslint
eslint exit 0

$ ASCII perl gate of spec.md over the 24 files and the 8 diagram files
ascii exit 0

$ npm run check
COMPLETED 4715 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS

$ npx vitest run tests/views/sources/bar-actions.test.ts tests/shell/commands/debug/debug-toolbar.test.ts --maxWorkers 4
 Test Files  2 passed (2)
      Tests  13 passed (13)

$ npx vitest run tests/checks/tree tests/checks/source tests/checks/diagrams tests/checks/imports tests/checks/config --testTimeout 0 --hookTimeout 0 --maxWorkers 4
 Test Files  21 passed (21)
      Tests  283 passed | 9 skipped (292)

$ sh utils/unused-exports.sh > unused.txt; diff ../migration-O205-base/unused-exports.txt unused.txt
diff exit 0

$ sh utils/tree/folder-check.sh
exit 0
```

Which test files import a changed module was found with `grep -rlnE "<changed module names>" tests`. That grep matched:

- `tests/views/sources/bar-actions.test.ts`, which was run.
- `tests/views/sources/ActionsHost.svelte`, which is a test host; the only match is a comment naming PaneView.
- `tests/checks/tree/*`, which was run.
- `tests/state/boards/board/board-new-project.test.ts`, where the match is the state type `FocusFilter`, not the component.

No other test imports a changed module.

The history-word grep over the added comment lines found two hits, and neither is history:

- "draws its dot and its glyph, or its picture, before it" (MenuList.svelte) is about place on the line.
- "they fold before the tabs lose their least width" (StripActions.svelte) is about order.

No assertion was edited.

## Files and line counts (`wc -l`)

| File | Lines | Change |
|---|---|---|
| src/lib/ui/frame/toolbar/fold.svelte.ts | 264 | new (the one allowed new module) |
| src/lib/shell/panes/strip/actions/StripActions.svelte | 189 | new (moved out of PaneStrip) |
| src/lib/shell/panes/strip/actions/strip-list.ts | 133 | new |
| src/lib/shell/panes/strip/actions/strip-shape.ts | 74 | moved from strip/ with `mv`, `actions` doc comment rewritten |
| src/lib/shell/panes/strip/PaneStrip.svelte | 463 | changed |
| src/lib/shell/panes/PaneView.svelte | 515 | import path and comments |
| src/lib/shell/panes/pane-view.ts | 678 | import path |
| src/lib/ui/frame/toolbar/Toolbar.svelte | 414 | changed |
| src/lib/ui/frame/toolbar/HandedActions.svelte | 39 | changed |
| src/lib/ui/frame/Pane.svelte | 298 | head comment |
| src/lib/ui/controls/tool-button/ToolButton.svelte | 519 | changed |
| src/lib/ui/controls/tool-button/tool-button.ts | 197 | changed |
| src/lib/ui/menu/Menu.svelte | 254 | changed |
| src/lib/ui/menu/MenuList.svelte | 406 | changed |
| src/lib/ui/menu/menu-items.ts | 185 | changed |
| src/lib/ui/tabs/ActionStrip.svelte | 132 | changed |
| src/lib/ui/tabs/Tabs.svelte | 516 | changed |
| src/lib/ui/tabs/tab-scroll.svelte.ts | 217 | changed |
| src/lib/ui/tabs/tab-strip.ts | 240 | changed |
| src/lib/themes/tokens.css | 378 | comment |
| src/lib/views/boards/focus/FocusFilter.svelte | 322 | changed |
| src/lib/views/sources/repositories/Repositories.svelte | 520 | `own` (at the 520 limit) |
| src/lib/views/sources/repositories/diff/DiffBar.svelte | 109 | changed |
| docs/apps.md | 861 | line 250 |
| docs/diagrams/layers, layer-shell, layer-ui, layer-views (.dot and .svg) | | rewritten by `npm run diagrams` |

Folder counts from `ls | wc -l`: strip 10, strip/actions 3, ui/frame/toolbar 8, ui/menu 10, ui/tabs 10, ui/controls/tool-button 3. `config/text/ui.yml` is unchanged; no new word was needed.

Head and doc comments:

- **New:**
  - every comment in `fold.svelte.ts`, `strip-list.ts` and `StripActions.svelte`;
  - the `button` doc in ToolButton.svelte;
  - the `foldButton` doc;
  - the `button` and `own` prop docs in Menu.svelte;
  - the `picture` doc in menu-items.ts.
- **Rewritten:**
  - the head comments of PaneStrip.svelte, MenuList.svelte, DiffBar.svelte and ActionStrip.svelte;
  - the head-comment paragraphs added to Toolbar.svelte, tool-button.ts, Menu.svelte, FocusFilter.svelte, HandedActions.svelte and Pane.svelte;
  - in Tabs.svelte, head comment lines 26-31 and the CSS comments of `.strip`, `.tabs` and `.opener`;
  - the `controls` comment and doc in tab-scroll.svelte.ts;
  - the `controlsFit` doc in tab-strip.ts;
  - the `--tabs-least` comment in tokens.css;
  - the `actions` field doc in strip-shape.ts;
  - the path comments in PaneView.svelte.
- **Still true:**
  - the head comments of Repositories.svelte, ToolButton.svelte, pane-view.ts and strip-shape.ts (whose path is unchanged apart from the move);
  - the PaneView.svelte head comment outside the path.

## Judgment calls

- **How a control gives its item form.**
  - Each control registers its own item form with the toolbar line it is drawn in (`foldControl` in `fold.svelte.ts`). ToolButton does this through `foldButton` and Menu through `foldControl`.
  - The toolbar layer never imports `ui/menu` or `ui/controls`, because the item type is a generic `I`.
  - A control drawn twice is counted once, by checking that it belongs to the run, and the order is the DOM order (`compareDocumentPosition`).
- **The view's own menu.**
  - A Menu marked `own` draws a hidden `data-view-menu` mark instead of its button when it sits under a host.
  - The Toolbar hides that mark, and a wrapper holding only the mark, with `:has`.
  - The menu's groups go into the one `...` under the menu's label as heading. A flat own menu is one group with an empty heading.
- **The room.**
  - The opener of the host is counted out of the line's room whenever the host draws it anyway (`counted`): always while the pane's actions show, and under `editor_actions: hidden` while the view hands it something.
  - `owned` in StripActions counts the lock, the Split button and the `...` the same way.
  - The run is cut to the width of the controls shown (`cut`), so the opener can be `flex: none` on one line. This is the same rule FoldRun applies to its run.
- **FoldRun is not reused.** FoldRun draws one snippet per item, and Toolbar draws a single `children` snippet that it does not split into items. The fold of a Toolbar under a host is therefore measured by the Toolbar's own `measure()`.
- **A control with no item form**, such as a raw element drawn in a toolbar: it stays drawn, the fold stops before it, and in dev a `console.error` is logged once per element, so the defect shows without hiding the control.
- **A folded Menu that has groups** gets a group holding only its heading, then its kept groups, each routed by its own `group.id`.
- **The label of the hidden-mode `...`** is `ui.toolbar_more` ("More actions"). While the pane's items show, the label stays `ui.pane_menu`. No new catalogue word was needed.
- **The list is read once, when it opens** (`folds.read()`). It stays as it is on a resize, and it closes when the view's toolbar is attached or detached. A pick of the view's part runs only while every line it was read from is still attached (`live()`).
- **What moved out of PaneStrip.**
  - The actions snippet, the Menu, HandedActions, the lock and Split buttons, `owned`, and the `.view-actions` and `.room` CSS moved into `strip/actions/StripActions.svelte`.
  - PaneStrip draws StripActions both in its row and in the heading it hands to the window strip.
- **The folder limit.**
  - The new `strip/actions/` subfolder brought `strip/` to 11 items.
  - `strip-shape.ts`, which decides where the strip's actions are drawn, was moved into `actions/` with `mv`, bringing `strip/` back to 10.
  - The three importers (`PaneView.svelte`, `pane-view.ts`, `PaneStrip.svelte`) and the comments that name its path were updated. No test imports it.
- **The `Folding` type.** It is used only inside `fold.svelte.ts`, so it is not exported.

## Visible changes for the look (before, then after; read from the code, not seen)

- **Case 1.**
  - Before: two `...` at 400 px.
  - After: [tabs][View as List/Tree][Split][`...`]. The repo `...` is gone, and its groups (Repositories, under their headings) sit in the one `...` above a rule and the pane's items.
- **Case 2.**
  - Before: a second line at 180 px and 120 px.
  - After: one line at 300, 250, 180 and 120 px.
    - The view's controls go into the `...` one at a time, from the right, as the room shrinks.
    - Below the room for the tabs' least width, every control is folded, and then the tabs shrink and scroll.
- **Case 3.**
  - Before: picks are reached through the popover and the repo `...`.
  - After: the same picks are reached from the one `...` and behave as before:
    - Clone opens the palette with `:clone `.
    - A Tags push asks a confirm.
    - A Remote push asks its question.
- **Case 4.**
  - Before: New Session and the filter fold together.
  - After: they fold one at a time, since the toolbar no longer takes width for a `more`.
- **Case 5.**
  - Before: the mode buttons are pressed buttons in the popover.
  - After: they are checked items in the `...`. The Focus filter list opens anchored to the `...` button while the filter is folded.
- **Case 6** (`editor_actions: hidden`).
  - Before: the toolbar's `more` at 180 px.
  - After: a `...` labelled "More actions" at the strip's end, drawn only while something is folded or the view has its own menu, holding the view's part only.
- **Case 7.**
  - Before: title rows with their own `more`.
  - After: unchanged; title rows keep their own `more`.
- **Case 8.**
  - Before: two `...`, and a second line at 180 px.
  - After: one `...`, and one line at 180 px.
- **Case 9.**
  - Before: two `...`.
  - After: one `...`. Folded ActionStrip icons keep their picture, and an Alt-click on the item still runs the alternative, because the MouseEvent reaches `runTitle`. The More Actions choices carry no picture (listed below).
- **Case 10.**
  - Before: the Editor view wraps at 180 px.
  - After: Save and Revert fold into the `...` at 180 px, on one line.
- **Case 11.**
  - Before: the toolbar's `more` is a second opener.
  - After: one line with one `...`.
- **Case 12.**
  - Before: `wrap_tabs: true` wraps the tabs onto rows.
  - After: unchanged.
- **Case 13.**
  - Before: Search at 400 px.
  - After: the same at 400 px.
- **Case 14.**
  - Before: the strip wraps when locked at 180 px, for any pane at 100 px, and at text scale 1.5 at 200 px.
  - After: one line in all three.
- **Case 15.**
  - Before: the view's `...` and the pane's `...` are two tab stops.
  - After: the tab order is the tablist, the view-action buttons on the line, and the one `...`. Lock and Split keep tabindex -1, and folded controls are `inert`.
- **Case 16.**
  - Before: the open `...` holds the pane's items.
  - After: the open `...` keeps its list on a resize and closes when the view's toolbar goes.
- **Case 17.**
  - Before: Reopen appears in line order.
  - After: Reopen appears in line order, and when folded it appears in the list in the same order.

## Wrong or impossible in the brief

- **The folder count.** The brief's suggestion of a new subfolder under `strip/` ("strip/menu/ or the like") overlooked that a subfolder counts as one of the ten items of `strip/`, which already held 10. This was resolved by moving `strip-shape.ts` into the new `actions/` folder.
- **Pictures on More Actions.** The More Actions choices of ActionStrip carry no `picture` in their item, so they show no picture in the list. They had none in their own `...` list either. A folded ActionStrip icon does carry its picture. Giving the More Actions choices their pictures is a change to the app title items' own menu and outside this step's paths.
