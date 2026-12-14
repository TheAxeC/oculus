# Step O219 refuter report (on /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O219, base be9d0960a)

A page this report cites (the rules file, a standard, a skill's text) is named with its section, never with a line number, since a page's lines move and a section's name does not. A finding in code keeps its `file:line`.

The report is written in the rules file's character set. A character outside it in a quoted line is written by its name in angle brackets, such as `<tab>` or `<em dash>`.

## Verification (rerun by the reviewer)

All commands were run from the worktree's root, under `bash` with the 17 changed or new files of `git diff be9d0960a --name-only` plus the two untracked source files in `$F`.

```
$ npx prettier --check $F
Checking formatting...
All matched files use Prettier code style!

$ npx eslint <the 15 non-YAML files of $F>; echo "eslint exit $?"
eslint exit 0

$ LC_ALL=C perl -ne '<the rules file's ASCII gate>' $F; echo "ascii exit $?"
ascii exit 0          (nothing printed before it)

$ npm run check
1797278654523 COMPLETED 4789 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS

$ npx vitest run --maxWorkers=4 tests/checks/tree/size.test.ts tests/checks/tree/boundaries.test.ts tests/checks/source/comment-width.test.ts tests/checks/source/history.test.ts tests/checks/source/keys.test.ts tests/checks/source/catalog-file-keys.test.ts
 FAIL  |unit| tests/checks/source/catalog-file-keys.test.ts > catalog file keys > has a reader for every top-level key of every catalog file
Error: Test timed out in 5000ms.
 FAIL  |unit| tests/checks/source/history.test.ts > no history in code > names no package id, date or session in any comment
Error: Test timed out in 5000ms.
 Test Files  2 failed | 4 passed (6)
      Tests  2 failed | 39 passed (41)
$ npx vitest run --maxWorkers=4 --testTimeout=60000 tests/checks/source/history.test.ts tests/checks/source/catalog-file-keys.test.ts
 Test Files  2 passed (2)
      Tests  7 passed (7)

$ sh utils/tree/folder-check.sh; echo "folder exit $?"
folder exit 0

$ npx vitest run --maxWorkers=4 tests/state/boards/board/exclude.test.ts tests/state/boards/board/board-new-project.test.ts tests/state/boards/board/board-rules.test.ts tests/state/boards/board/board-views.test.ts tests/state/boards/board/hub-facets.test.ts tests/state/boards/board/items.test.ts tests/state/system/deposit-route.test.ts
 Test Files  7 passed (7)
      Tests  191 passed (191)
(G108's tests were not run: workbench-keys.svelte.ts is not in `git diff be9d0960a --name-only`.)

$ sh utils/unused-exports.sh > .agents/scratch/unused-now.txt; wc -l ...; diff .agents/scratch/unused-exports-base.txt .agents/scratch/unused-now.txt; echo "diff exit $?"
     330 .agents/scratch/unused-now.txt
     330 .agents/scratch/unused-exports-base.txt
diff exit 0

$ grep -rn -i "filter bar\|filtersShown\|toggle_filters\|filters_set\|none_shown" src config docs README.md --exclude=local.yml
src/lib/state/system/deposit.svelte.ts:72,73,88,103,121
src/lib/views/boards/deposits/Deposits.svelte:23,39,43,48,58,383,386,387,388,416,440,441,442
src/lib/views/boards/deposits/deposit-show.svelte.ts:2,52,68,70,180,190
config/text/views/boards/deposits.yml:19,34,35,75
docs/HELP.md:150
(every hit was read; HELP.md:150 is the orchestrator's at landing)

$ { git diff -U0 be9d0960a | grep '^+' | grep -v '^+++'; cat <the two new files>; } | grep -n -i -E "before|used to|no longer|still|always has been|always had|as before|previously|the step adds|after this package|\bO[0-9]{2,3}\b|\bQ[0-9]+\b|\bD[0-9]+[a-z]?\b|20[0-9]{2}-"
(no output)

Case-run program, rebuilt from the report's source under .agents/scratch/o219-caserun/ (both files extracted verbatim from the report) and removed after:
$ npx vitest run --config .agents/scratch/o219-caserun/case.config.mts --reporter=verbose
CASE nothing saved: ... shown=3/3 filterSet=false
CASE search "deep": ... shown=0/3 filterSet=true
CASE search cleared: ... shown=3/3 filterSet=false
CASE search of spaces: search="   " ... shown=3/3 filterSet=false
CASE stale on: ... shown=0/3 filterSet=true
CASE deadline on: ... shown=0/3 filterSet=true
CASE waiting on: ... shown=0/3 filterSet=true
CASE Mine only on, offered: ... mine=true mineApplied=true ... shown=2/3 filterSet=true
CASE Mine only on, not offered (all mine): ... mine=true mineApplied=false ... shown=1/1 filterSet=false
CASE Mine only on, not offered (no user): ... mine=true mineApplied=false ... shown=3/3 filterSet=false
CASE one tier value included: ... groupPicks=["tier:research:in"] shown=3/3 filterSet=true
CASE one tier value excluded: ... groupPicks=["tier:research:out"] shown=0/3 filterSet=true
CASE a compute value no deposit offers: ... filters={} ... shown=3/3 filterSet=false
CASE a slice no deposit holds: ... filters={} ... shown=3/3 filterSet=false
CASE a tier value no deposit offers: ... filters={"tier":["nosuchtier"]} ... groupPicks=["tier:nosuchtier:in"] shown=0/3 filterSet=true
CASE a role value, its group not drawn (no user): ... filters={"role":["lead"]} ... groupPicks=[] shown=3/3 filterSet=false
CASE a role value, its group drawn: ... groupPicks=["role:lead:in"] shown=1/3 filterSet=true
CASE a hub value, its group not drawn (one hub): ... filters={"hub":["lab"]} ... groupPicks=[] shown=3/3 filterSet=false
CASE a saved tier value no deposit holds, bar hidden: filtersShown=false filterSet=true shown=0/3 sentence="No deposit is left by what Show ticks and the filter bar keeps. Tick more statuses in Show, untick Needs attention, or press Toggle Filters and clear the filters."
CASE button mark="filters set": aria-label="Toggle Filters, filters set" dot=true pressed=false class="tool compact bare svelte-1p9dlh"
CASE button mark="": aria-label="Toggle Filters" dot=false pressed=false class="tool compact bare svelte-1p9dlh"
CASE button mark=undefined: aria-label="Toggle Filters" dot=false pressed=false class="tool compact bare svelte-1p9dlh"
CASE no filtersShown field: filtersShown=false
CASE filtersShown true: filtersShown=true
CASE filtersShown false: filtersShown=false
CASE filtersShown not a boolean: filtersShown=false
CASE state not a map: filtersShown=false
 Test Files  1 passed (1)
      Tests  4 passed (4)
(The "..." above shortens only the unchanged middle fields here; every line printed matches the report's final-run output field for field.)

$ wc -l src/lib/ui/controls/tool-button/*
     205 tool-button.ts
      34 tool-classes.ts
     512 ToolButton.svelte
     106 ToolFace.svelte
$ wc -l Deposits.svelte MenuList.svelte: 510, 461
$ ls docs/adr
ls: docs/adr: No such file or directory
$ ls -A .agents/scratch     (after removing the reviewer's files)
unused-exports-base.txt
```

## Verdicts

Items of the brief's "What to build", in its numbering:

- 1: holds. `Deposits.svelte:381-389` draws `ToolButton` with `label={t('deposits.toggle_filters')}`, `glyph="sliders"` and `bare`, inside `{#if view.project === ''}` directly before Show's `Menu`, so it is there exactly when Show is. Bare with a glyph is icon-only, so the tooltip is the label (`ToolButton.svelte:62`). The case run renders `aria-label="Toggle Filters"`.
- 2: holds. `pressed={view.filtersShown}` (`Deposits.svelte:386`) gives `aria-pressed`, and the bare pressed fill rule `.tool.bare[aria-pressed='true']` draws it.
- 3: holds. `filterSet` (`filter-menu.ts:328`) reads `held` after `parseBoardState` and the groups `filterGroups` draws. Its role and hub exclusion (`shown` in `filterGroups`) is the same rule as `appliedFilters` (`state.ts:187-197`). A picked value always draws its group, because the `oneValued` clause applies only when nothing is picked. `filter.mine && held.mine` is the `quick.mine` that `boardFilter` applies, and `search.trim()` is what `applyFilters` reads. This matches ruling 1 in every facet: compute and slice values are dropped by `readPicks`, any other facet's value at 0 sets the dot, role and hub values set it only while their group is drawn, and stale, dated and waiting set it as saved. The case run confirms each row. The doc comment carries a false sentence; see Standards 2.
- 4: holds. `mark?: string` has its doc comment (`tool-button.ts:37-43`). `named` includes `mark !== ''`, and `aria-label` is `t('ui.marked_name', label, mark)`, which renders "Toggle Filters, filters set". The tooltip is still `tip` from the label. `ToolFace.svelte` draws `.dot` in `--accent` at top right, with a small-size rule (`:global(.tool.small) > .marked`). How it reads in every theme can only be seen on screen at landing. `mark = ''` by default.
- 5: holds. `FoldPress.mark` (`fold.svelte.ts:37`) and `MenuItem.mark` (`menu-items.ts:40`) are added. `pressForm` carries `mark` and `checked: props.checked ?? props.pressed`. `pressItem` carries `mark` (`strip-list.ts:44`), and it is the only converter of a press form (`grep -rn "'press'"`). `MenuList.svelte` draws `.mark` in `.lead` and sets `aria-label={spoken(item)}` on both item forms. The dot rule is written twice; see Standards 1.
- 6: holds. `bar={view.project !== '' ? scope : view.filtersShown ? filter : undefined}` (`Deposits.svelte:416`). `Pane.svelte:115` draws no `.viewbar` when `bar` is undefined. The press only writes state.
- 7: holds. `z.boolean().catch(false)` and the fallback `filtersShown: false`. The case run prints `no filtersShown field: filtersShown=false`.
- 8: holds. The field is in the type, the shape and the fallback (`deposit.svelte.ts:88,103,121`), the doc comment (lines 73-74) and the `Deposits.svelte` head (lines 38-40). It is written through `patch`.
- 9: holds. `rows` in `deposit-show.svelte.ts` reads `filter` and never `filtersShown`. The case run prints `filtersShown=false ... shown=0/3`.
- 10: holds. `focusSearch` (`key-dom.ts:47-58`) focuses an existing `input[data-search]` first. Otherwise it sends `SEARCH_REVEAL_EVENT` to the element marked with `SEARCH_REVEAL_ATTRIBUTE` in the shown view. The names live in `ui/controls/text/search-reveal.ts`, as ruling 3 says. The mark is set only while `project === ''` and the bar is hidden. On the event, the listener patches `filtersShown: true` and, after `tick()`, focuses and selects the first `input[data-search]` under `node.closest('section')`. Every Deposits view draws its own `Pane`, whose root is always `<section class="pane">` (`Pane.svelte:96`), so a section is always found. The bar's `.viewbar` comes before `.body` in it, and the bar is drawn whether the Pane is named in the strip or not (`Pane.svelte:115`, "The bar is drawn in every case").

  With two Deposits tabs, each `createShow` attaches to its own `.deposits` box. `shownView` skips a `[hidden]` tab view and acts only in the focused pane, so the event reaches only the shown tab. The `.deposits` box is drawn in every state of the list, the error and loading states included. No other `input[data-search]` exists in the Deposits subtree: `TextInput` in Branches and Worktrees carries no `data-search`, and `PickMenu`'s `Search` lives in a popover. `workbench-keys.svelte.ts` is unchanged. Whether the cursor lands in the box can only be seen on screen at landing.
- 11: holds. `view.filtersShown ? t('deposits.none_shown') : t('deposits.none_shown_hidden')` (`Deposits.svelte:440-442`). The dictated words match `deposits.yml:35` byte for byte, and `none_shown` is unchanged.
- 12: holds. `toolClasses` gives the same 18 classes under the same conditions as the base's `class="tool"` plus 17 `class:` directives (`git show be9d0960a:.../ToolButton.svelte` lines 80-97), each prop's default normalised by `=== true`. The seven props dropped from the destructuring (`active`, `small`, `warning`, `fill`, `plain`, `joined`, `cut`) had no use other than those directives, and `npm run check` reports 0 errors. An unmarked `ToolFace` renders `lead()` with no wrapper. The only child-combinator rule over a tool's glyph is `ToolButton.svelte:145`, and the step mirrors it for `.marked`. Toolbar order and the other buttons are unchanged.

Cases of the brief's "Cases":

- A new Deposits tab on every deposit: met. By reading: the order at `Deposits.svelte:356-410`, no bar (line 416), not pressed and no dot (case run: `no filtersShown field: filtersShown=false`, `nothing saved ... filterSet=false`). The drawn view is the look at landing.
- Toggle Filters pressed: met, by reading (`onclick` patch at 388, bar at 416, `rows` independent of the field). The look at landing shows it on screen.
- A search typed, then hidden: met. Case run: `search "deep" ... shown=0/3 filterSet=true` and `aria-label="Toggle Filters, filters set" dot=true`.
- The search cleared; spaces only: met. Case run: `filterSet=false` on both.
- Stale, deadline, waiting alone; Mine only where offered; one value included; one excluded: met. Case run: `filterSet=true` on each of the six.
- Mine only not offered; a value the bar drops; a role value with its group not drawn: met. Case run: `filterSet=false` on the Mine only, compute, slice, role and hub rows.
- A saved tier value no deposit holds, bar hidden (ruling 1): met. Case run: `filtersShown=false filterSet=true shown=0/3`, with the sentence naming Toggle Filters.
- A reload with the bar shown; hidden: met. Case run: `filtersShown true` reads true and `false` reads false. The field is saved with the tab's state through `setInstanceState`.
- A tab state with no `filtersShown` field: met (case run).
- A tab limited to one project; "List every deposit" pressed: met, by reading (lines 381 and 416; `patch({ project: '' })` leaves the field unwritten). The look at landing shows it on screen.
- A narrow pane, Toggle Filters in the strip's `...`: met, by reading (`pressForm` to `pressItem` to `MenuList`). Drawing the dot and the tick needs the look at landing.
- `/` with the bar hidden; shown; on the Projects board: met, by reading (item 10). The focus after `tick()` needs the look at landing, in a wide pane and a narrow one.
- No deposit left while hidden; while shown: met (case run tier row, and reading of 440-442).
- Every other tool button and menu item: met. `mark = ''` by default; the case run with `mark=""` and with no `mark` both render `aria-label="Toggle Filters" dot=false`; `marked()` is false for an item without `mark`.

## 1. Spec

None.

## 2. Proof

None. One count in the report is wrong but no decision rests on it: the judgment-call paragraph says "dropping six destructured props", and the diff drops seven (`active`, `small`, `warning`, `fill`, `plain`, `joined`, `cut`). Every other quoted output reproduced as quoted.

## 3. Standards

- 1. `src/lib/ui/controls/tool-button/ToolFace.svelte:94-107` and `src/lib/ui/menu/MenuList.svelte:383-394`: "`.dot { position: absolute; top: -1px; right: -1px; box-sizing: border-box; width: calc(6px * var(--text-scale, 1)); height: calc(6px * var(--text-scale, 1)); border-radius: 50%; background: var(--accent); box-shadow: 0 0 0 1px var(--panel); pointer-events: none; }`", written again as `.mark { ... }` with the same ten declarations. The spoken name is also composed twice: `t('ui.marked_name', label, mark)` at `ToolButton.svelte:64` and `MenuList.svelte:81`.
  - What is wrong: the rules file, "The principles every package is judged on" (DRY: a rule exists once and is reused). The `MenuList.svelte` comment even says it is "the one a marked ToolButton draws". The report's reason, that the two are scoped styles of two components, is not a constraint: one small dot component, drawn by both `ToolFace.svelte` and `MenuList.svelte`, holds the rule once. `ui/menu` already imports `ui/display/Glyph.svelte`, and `src/lib/ui/controls/tool-button/` holds 4 items, so there is room for it there. One `markedName(label, mark)` beside it would hold the second duplicate. The existing duplicated `.picture` rule in both files is no argument for adding another.
  - Failure scenario: a later change to the dot's size, colour or ring in one file leaves the folded menu item drawing a different dot from the button, which breaks ruling 866's "the same dot", and nothing catches it.
  - Verdict: item 5 holds today; the repair round should fold the two into one.
- 2. `src/lib/state/boards/board/filter-menu.ts:326`: "A bar shown with this false draws every control unset."
  - What is wrong: the sentence is false. With a user marked and Mine only saved on where it is not offered (`offersMine` false), `filterSet` is false, yet the bar draws Mine only pressed and disabled (`BoardBar.svelte:90-92` passes `pressed={held.mine}`; `FilterBar.svelte:169-175` draws it `{pressed}` and `disabled={!mine}`). A search of spaces only is also drawn in the box while `filterSet` is false. The rules file, "What every package obeys", says a comment sentence the change makes false is a defect.
  - Failure scenario: a reader trusts the doc and treats `filterSet` false as "the opened bar shows nothing set", for example to hide a Clear control. The bar then shows a pressed Mine only next to that assumption.
  - Verdict: none of the item verdicts changes; the sentence needs rewording or removing.
- 3. `src/lib/ui/controls/tool-button/tool-button.ts:38-39`: "The words a screen reader hears for a mark on the button, such as a filter set while its bar is hidden".
  - What is wrong: the example misstates the prop's only caller. Item 3 says, and the code does, mark the Deposits button whether the bar is shown or hidden (`Deposits.svelte:387` has no `filtersShown` condition).
  - Failure scenario: a reader of the prop doc concludes the dot is only for a hidden bar, and adds `!view.filtersShown` to the mark.
  - Verdict: none; reword the example ("such as a filter set on a bar the button shows and hides").
- 4. `src/lib/views/boards/deposits/deposit-show.svelte.ts:192-194`: "`const search = node.closest('section')?.querySelector<HTMLInputElement>('input[data-search]');`".
  - What is wrong: a view partial depends on the element `Pane.svelte` happens to use as its root (`<section class="pane">`, `Pane.svelte:96`). That is the primitive's markup, not a documented part of its interface. It works today, since every Deposits view draws its own Pane and the Pane always draws the section and the bar inside it. Low severity.
  - Failure scenario: if Pane's root element changes, or a section is ever drawn between the Pane and `.deposits`, `/` still shows the bar but puts no cursor in it, with no error and no test.
  - Verdict: none; the orchestrator may accept it at landing, or have the repair anchor the lookup on something the view or Pane names.

## 4. Behaviour

None. The report's "Visible changes" table states every visible change the diff makes (the toolbar, the bar, the pressed look, the dot, the folded item, `/`, the sentence, the limited tab). One addition, not a finding: a marked menu item's `aria-label` replaces its text-derived name, so a hint or badge text such an item drew would leave its name. No item that carries a mark today draws either.

`docs/HELP.md:150` ("the project boards' filter bar under the toolbar narrows them further") becomes incomplete. It is named here for the orchestrator at landing and is not a builder finding. `docs/HELP.md:595` and `config/text/views/system/help.yml:48` ("focus this board's search") stay true.

## Declined to judge

- How the dot looks (its position on the `sliders` glyph, contrast on the pressed accent fill, the terminal theme's `[S]` text glyph, the small size), the cursor landing in the search after `/`, and the folded item's dot and tick. These need a page, which the rules file reserves for the look at landing.
- The report's measurement that `Deposits.svelte` reached 542 lines with the listener inside it, and its claim that the brief's 529-line figure came from another build. Neither can be reproduced from the tree, and the placement they justify is acceptable on its own terms.
- The timeouts of `history.test.ts` and `catalog-file-keys.test.ts` at 5000 ms are machine load: both pass at `--testTimeout=60000`.

Reviewer usage: a88cfa9d787fdaecd, claude-opus-5-5, 214847 tokens, 68 tool uses, 9m 22s.