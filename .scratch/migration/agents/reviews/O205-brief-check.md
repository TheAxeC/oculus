# Brief check of O205 (`.scratch/migration/agents/briefs/O205.md`, uncommitted, on main at 7fbe9c09e)

Main's head: `git log --oneline -1` prints `7fbe9c09e Add O204 and its app build to the queue's landed list`. `git status --short` shows only the uncommitted plan.md, orchestrator-state.md and the brief. I changed nothing.

The brief has four errors a builder would build on. Each makes the step able to pass while the goal fails:
- **(a) The Repositories menu is not the only view `...`.** The brief says it is the only `more`-glyph Menu in a handed-up toolbar. The Diff view's `DiffBar` and the app views' `ActionStrip` More Actions list also draw one. Neither is in the write list or the cases, so those tabs would still show two `...`.
- **(b) Case 6 cannot occur.** The `shape.up` state it describes (pane actions on the window strip while the strip draws the view's actions) does not exist. The real state with no pane `...` is `editor_actions: hidden`, and no case covers it.
- **(c) The count command is wrong.** `grep -rl "toolbar=" src/lib | wc -l` prints 31, not 34. The three views it misses (AppFrame, AppTree, Focus) hold the two control kinds the brief's wrapper list leaves out: `ActionStrip` and `FocusFilter`.
- **(d) The layer rule that binds `ui/frame` is not named.** It is `tests/checks/imports/order.ts`, not `boundaries.test.ts`, and it forbids `ui/frame/toolbar` from importing the `MenuItem` type from `ui/menu`.

## 1. Names

Command: `grep -rn "<name>" src tests config docs README.md utils | grep -v ^docs/diagrams`, run for `tabs-least`, `toolbar_more`, `pane_more_glyph`, `Handed\b`, `HandedActions`, `handToolbar`, `controlsFit`, `stripWraps`, `data-toolbar-room`, `line of their own|line of its own`. A second grep covered the class names `view-actions` and `data-clipped`, and `closesPopover` / `picksMenuItem` (functions of fit.ts).

Hits outside "Paths this step writes":
- `src/lib/ui/tabs/ActionStrip.svelte:88` `glyph={t('ui.pane_more_glyph')}`, and its head comment lines 8-13 (the header's Toolbar measures each control and moves the ones without room into its popover). Made false: in the strip there is no popover, and its More Actions `...` becomes a second `...`. The file is not in the write list.
- `src/lib/ui/frame/Pane.svelte:11` and `:107` (`data-toolbar-room`), and its head comment lines 17-22. Still true; it no longer says where the clipped ones go.
- `src/lib/views/sources/repositories/diff/DiffBar.svelte:96-105`, `<Menu label={t('repositories.menu')} glyph="more" ... items={more} onpick={picked} />`. Not named anywhere in the brief. Made false: the brief's "one `...`" by construction, unless this menu is also marked as the view's own.
- `src/lib/views/apps/frame/AppFrame.svelte:412` and `src/lib/views/apps/tree/AppTree.svelte:276`, `<ActionStrip part="icons" ...>` inside each one's handed-up `toolbar` snippet. Same effect as DiffBar.
- `docs/apps.md:250` (`view/title` row: `navigation` as header icons, drawn in the pane's tab row instead while that row shows). Still true for the icons; silent on where the non-navigation items go. spec.md says a step writes what an app builder meets into `docs/apps.md`, and the file is not in the write list.
- `src/lib/themes/tokens.css:200-203` comment: the least width the tabs get on a line before the strip's buttons move to a line of their own. Made false by B.3. tokens.css is in the write list only "if a token changes meaning".
- `src/lib/views/shared/forms/bar/SliceLine.svelte` and `FilterBar.svelte` use `ui/frame/toolbar/FoldRun.svelte`, an existing primitive that folds a run of controls into an opener the caller draws. Not named in "What is on the tree", "Read" or "Libraries checked"; spec.md says to grep for an existing helper and reuse it before writing a new fold.
- Every other hit (`tab-scroll.svelte.ts:135`, `PaneStrip.svelte:47,57,98,506`, `Toolbar.svelte`, `pane-head.svelte.ts`, `HandedActions.svelte`, `tab-strip.ts`, `config/text/ui.yml:55,142,143`) is inside the write list.

## 2. The step line

| Part of the step line | Requirement in the brief | Status |
|---|---|---|
| One `...` per strip | A.1, A.5 | Served |
| Holds the view's own menu or its folded actions as first groups, a separator, then the pane's items | A.2, A.3 | Served |
| "every view whose toolbar draws such a menu, in the strip" | A.4 says "(today the Repositories menu alone)" | Partial |
| A pane whose tab row is hidden keeps its title row with the view's own menu | A.4, A.5, case 7 | Served |
| Buttons on the tab line at every width under `wrap_tabs: false` | B.1 | Served |
| Icon actions fold first, then the tabs scroll | B.2 | Served |
| No button row under the tabs | B.3 | Served |
| `wrap_tabs: true` keeps its rows | B.4 | Served |

The partial row: the Diff view's `...` (DiffBar.svelte:96) and the app views' More Actions (ActionStrip.svelte:86) are not covered. Parts of the line's Check with no requirement or case: "at the 0.27 split"; "narrowed from 400 to 180 px ... folding as the pane narrows" (no intermediate width); "every item acting as it did" (case 3 covers case 2's list only).

## 3. Premises

- PaneStrip snippets: holds (`313`, `323`, `344`, `357`).
- 34 views hand a toolbar up: wrong. `grep -rl "toolbar=" src/lib | wc -l` prints `31`; `grep -rln "snippet tools\|snippet toolbar" src/lib | wc -l` prints `34`; the three beyond are `AppFrame.svelte:351`, `AppTree.svelte:218` and `Focus.svelte:289`; `RecordPage.svelte:78` forwards `{toolbar}`.
- Each wraps its controls in `<Toolbar ... overflow>`: holds, directly or through a wrapper.
- `config/text/ui.yml` glyphs: holds (55, 143).
- Repositories the only `more`-glyph Menu in a handed-up toolbar: wrong. `DiffBar.svelte:98` and `ActionStrip.svelte:88` (drawn by AppFrame:412 and AppTree:276). Other hits are in rows.
- The Repositories groups: incomplete. `menus/view-menu.ts:58-80` returns `remote`, `stash`, `tags`, `closed` and `clone`; the id `push` occurs in `remote` and `tags`.
- Wrappers draw only ToolButton, Menu and Toolbar: holds for the ten listed; incomplete: `ActionStrip` (ToolButtons and a Menu) and `FocusFilter.svelte` (a `ToolButton` with `pressed` and `expanded`, opening a bits-ui Popover and Command list anchored to a span around the button, lines 229-262). Per-snippet counts did not reproduce (ToolButton 36, Toolbar 21 over 31 files).
- No text input: holds.
- MenuItem fields: hold; MenuItem has no `picture` (ToolButton has, tool-button.ts:19); `MenuList.svelte:225-262` draws `groups` or `items`, never both.
- Tabs.svelte lines, tokens.css:211, `controlsFit`, `stripWraps`, the one `<Tabs>` caller: hold.
- `shape.up`: wrong. `strip-shape.ts:53-61`: `up` only under `bar === 'none'`; `PaneView.svelte:152-155` hands views up only under `shape.row === 'tabs'`. The state with view actions and no pane `...` is `editor_actions: hidden` with a tab row (`strip-shape.ts:62-68`).
- guarded.md: holds.
- Sizes: hold as stated; missing: `Repositories.svelte` is 519 lines; `ui/menu/` and `ui/tabs/` hold 10 items each.
- The brief names no worktree and no base copy folder; `.agents/worktrees/migration-O205-base/unused-exports.txt` does not exist yet.

## 4. Cases against the rules file

- Case 13 breaks spec.md's ban on deliberately broken code (a probe control added to watch an error and removed is an injected fault), and has no allowed route.
- Case 6 cannot occur (section 3).
- Case 5: the Repositories tree/list toggle is two alternating ToolButtons with no `pressed` or `checked` (`Repositories.svelte:357-373`); `ModeButtons` is a radio pair, so "a pick flips it" is wrong for it.
- Cases 1-12 are page-only, so their first run is a reading. Consistent.
- No case asks about a place the step does not change.

## 5. Could each check pass without the goal being reached?

- Cases 1, 2, 3, 8, 11: yes, a Diff tab or an app view's tab still shows two `...`.
- Case 4: no. Case 5: yes (no state on the named control; no case for FocusFilter, disabled, turning, waiting or picture controls). Case 6: yes (impossible state). Case 7: no. Cases 9 and 10: no. Case 12: no at 200 px, but no case goes below 180 px while a pane can be 0.1 of a split (`MIN_SIZE = 0.1`, `state/workbench/layout/model.ts:232`). Case 13: not a permitted check.
- A.1: yes (impossible state; Diff and apps outside every case). A.2: yes for Diff and apps. A.3: yes (`picture`; FocusFilter's popover anchored to an inert span). A.4: yes. A.5: no. A.6: yes (ActionStrip, FocusFilter). A.7: partly (ActionStrip passes the MouseEvent on for Alt, ActionStrip.svelte:5 and 79). A.8: yes (no key case). B.1: yes below 180 px. B.2: yes (no intermediate width). B.3: no. B.4, B.5: no.

## 6. Implied inputs

- `editor_actions: hidden` with a tab row, Repositories at 400 and 180 px. [One `...` with the Repositories groups, folded items first at 180 px; no pane part, no rule, no Split Right.]
- Diff tab at 400 and 180 px. [One `...`; DiffBar's menu is the view's own part; prev/next fold as disabled items.]
- App view tab with ActionStrip More Actions and a `picture` action. [One `...`; the More Actions as the view's own part; a folded action keeps its words and shows its picture or a stated fallback; a pick hands the event on so Alt reads.]
- Focus view with FocusFilter folded. [The filter list anchored to the `...` or the strip; `pressed` shown as a stated mark.]
- A control mounting or unmounting after first render. [Folded items keep DOM order, since Toolbar clips by `run.children` index, Toolbar.svelte:115-125.]
- Duplicate ids: `push` in `remote` and `tags`; folded, pane and group ids share one list keyed in `MenuList.svelte:226,241,254`; flattening can put equal ids in one keyed list. [No keyed-each error; picks routed by group id; pane picks reach `onpick` with the pane's ids.] spec.md requires every introduced id checked for empty, duplicate and colliding values.
- Locked pane at 180 px. [Lock, Split Right and `...` on one line.]
- Pane narrower than lock + split + `...` + arrows + tabs-least (about 100 px). [One line; the tabs shrink below least; nothing wraps.]
- View swapped while the `...` is open. [The list closes or redraws; no pick runs a torn-down view's closure.]
- Pane resized while the `...` is open. [Stated behaviour.]
- Keys: Tab, Enter, arrow into a submenu, Escape. [Focus order unchanged; Escape returns focus to the `...`.]
- Title-row Toolbar with its popover: `children` rendered twice (Toolbar.svelte:192-220). [Each control registers once or is de-duplicated.]
- Float pane. [Same as docked.] Window strip under `show_tabs: none`. [The heading handed up holds pane items only.] Hidden row shown by hover. [Views keep title rows; the `...` holds pane items only.]

## 7. ADRs

`ls docs/adr` prints "No such file or directory"; plan.yaml names no adr folder. No record touches the step.

## 8. Dictated text

The brief dictates none. `LC_ALL=C grep -n '[^ -~]'` over the brief prints nothing.

## Rules file

- Sizes: PaneStrip 520 noted; Repositories.svelte 519 not noted; ToolButton 513 leaves 7 lines; Tabs 516 leaves 4.
- Folders: `shell/panes/strip/` 10 noted; `ui/menu/` 10 and `ui/tabs/` 10 not noted.
- Layers: `tests/checks/tree/layer-rows.ts:248-263` lets ui import ui; the binding rule is `tests/checks/imports/order.ts:72-84`, ui order `ui/tabs, ui/tree, ui/forms, ui/controls, ui/menu, ui/frame, ui/display, ...`, type-only imports included. So `ui/controls` and `ui/menu` may import from `ui/frame/toolbar`; `ui/frame/toolbar` may not import from `ui/controls` or `ui/menu`. The item-form type must be declared in `ui/frame` or below. `ui/tabs/ActionStrip.svelte` may import anything in ui.
- Tests: none, agreed. Verify item 6's grep finds no test importing a changed module; `tab-actions.client.test.ts` tests a file the step does not change.
- Ids: the rule on introduced ids is not carried into the brief.
- No silent design decisions: flattening a grouped Menu into a submenu drops its group headings (the session filter's State and Agent), user-visible and not listed.
- `plan.md` has no Goal section; the goal used was the one in the task.

## Declined to judge

- The brief's direct component counts (its script is not quoted).
- Whether cases 1 and 2's "before" match the live page (needs a page).
- Whether `LIST_STATES` and `LIST_AGENTS` share an id (not read).
- The relative order of the folded part and the Repositories groups against the new `.room` (design).

Brief-check usage: a6a7f5d89c6c77e73, claude-opus-5-5, 208567 tokens, 74 tool uses, 8m 33s.

## Closed

Each finding closed by a change to `agents/briefs/O205.md` before the preparation commit:

- (a) The Diff view's menu and the app views' More Actions: named under "What is on the tree", in A.2 and A.4 as the view's own menus, `DiffBar.svelte` and `ActionStrip.svelte` added to the files and paths, cases 8 and 9 added.
- (b) Case 6: rewritten to `editor_actions: hidden` with a tab row; A.1 names that state; `shape.up` stated as `show_tabs: none` alone.
- (c) The count: the command is `grep -rln "snippet tools\|snippet toolbar" src/lib` (34), with the three files the other grep misses named; Read 7 uses it; ActionStrip and FocusFilter listed with their props.
- (d) The layer rule: `tests/checks/imports/order.ts:72-84` named under "What is on the tree", in the A files list (the item-form type declared in `ui/frame`, the strip turning it into `MenuItem`s) and in Conventions.
- Names: `ActionStrip.svelte`'s head comment, `Pane.svelte`'s head comment, `docs/apps.md:250` and the `tokens.css:200-203` comment added to the paths with what each must say; `FoldRun.svelte` named, read first and reused where it fits.
- Step line: the Check's narrowing covered by case 2 at 300, 250, 180 and 120 px; every item acting by case 3 with both `push` ids; the plan's `Tabs.svelte:26-29` corrected to 26-30 in `plan.md`.
- Premises: the Repositories groups listed from `view-menu.ts:58-80`; `MenuItem` without `picture` and `MenuList` drawing groups or items stated; sizes of `Repositories.svelte` (519) and the folders `ui/menu/` and `ui/tabs/` (10 each) stated, with no new file there; the worktree and base copy named.
- Case 13 (a probe control): removed; the console error of A.6 is checked by reading.
- Case 5: rewritten to the Collection mode pair (a radio, a pick selects) and FocusFilter (`pressed` shown as a check, its list at the one `...`).
- Could pass without the goal: cases 2 and 14 go down to 120 and 100 px; B.6 covers the smallest pane; case 15 covers keys; A.3 carries `picture`, the `MouseEvent` and `waiting`.
- Implied inputs: `editor_actions: hidden` (case 6), Diff (8), app view (9), Focus filter (5), late-mounting control (17, A.6), duplicate ids (A.6a, case 3), locked pane and 100 px (14), view swapped while open (16, A.9), resize while open (A.9), keys (15), a control drawn twice (A.6, case 7). Float panes and the window strip under `show_tabs: none` need no case: a float draws `PaneView` as a docked pane does, and under `show_tabs: none` no view hands anything up.
- Ids: A.6a and Conventions carry the rule on introduced ids.
- Grouped menu headings: decision 5, a folded menu as a headed group keeping its headings.
- Verify 6: the named tests are the two that render the changed components; `tab-actions.client.test.ts` dropped.
