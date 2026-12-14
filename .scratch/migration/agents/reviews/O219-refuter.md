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

## Repair round 1, refuted

A page this report cites (the rules file, a brief, the builder's report) is named with its section. A finding in code keeps its `file:line`.

## 1. Verification (rerun by the reviewer, after the round)

All commands were run from the worktree's root. `$F` holds the 19 paths: the 15 of `git diff be9d0960a --name-only`, plus the untracked `src/lib/ui/controls/text/search-reveal.ts`, `src/lib/ui/controls/tool-button/MarkDot.svelte`, `src/lib/ui/controls/tool-button/marked-name.ts` and `src/lib/ui/controls/tool-button/tool-classes.ts`. The shell is zsh, so these runs went under `bash -c` to split `$F` into words.

```
$ echo $F | wc -w
      19
$ nice -n 10 npx prettier --check $F; echo "prettier exit $?"
Checking formatting...
All matched files use Prettier code style!
prettier exit 0
$ nice -n 10 npx eslint <the 17 src/ paths of $F>; echo "eslint exit $?"
eslint exit 0
$ LC_ALL=C perl -ne '<the rules file's ASCII gate>' $F; echo "ascii exit $?"
ascii exit 0          (nothing printed before it)

$ nice -n 10 npm run check | tail -4
1797283138969 COMPLETED 4791 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS

$ env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=4 tests/checks/tree/size.test.ts tests/checks/tree/boundaries.test.ts tests/checks/source/comment-width.test.ts tests/checks/source/history.test.ts tests/checks/source/keys.test.ts tests/checks/source/catalog-file-keys.test.ts
 FAIL  |unit| tests/checks/source/catalog-file-keys.test.ts > catalog file keys > has a reader for every top-level key of every catalog file
Error: Test timed out in 5000ms.
 FAIL  |unit| tests/checks/source/history.test.ts > no history in code > names no package id, date or session in any comment
Error: Test timed out in 5000ms.
 Test Files  2 failed | 4 passed (6)
      Tests  2 failed | 39 passed (41)
$ (same six files) --testTimeout=60000
 Test Files  6 passed (6)
      Tests  41 passed (41)
$ sh utils/tree/folder-check.sh; echo "folder exit $?"
folder exit 0

$ env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=4 tests/state/boards/board/exclude.test.ts tests/state/boards/board/board-new-project.test.ts tests/state/boards/board/board-rules.test.ts tests/state/boards/board/board-views.test.ts tests/state/boards/board/hub-facets.test.ts tests/state/boards/board/items.test.ts tests/state/system/deposit-route.test.ts
 Test Files  7 passed (7)
      Tests  191 passed (191)
```

Test files that import a changed module, found with `grep -rlnF` on each changed module's name:

- `filter-menu`: `exclude.test.ts` (G153), run above.
- `deposit.svelte`: `deposit-route.test.ts`, run above.
- `ToolButton` and `tool-button`: `tests/checks/tree/allow-styling.ts` and `boundaries.test.ts`, run in the tree checks.
- `key-dom`, `strip-list`, `ToolFace`, `fold.svelte`, `MenuList`, `menu-items`, `Deposits.svelte`, `deposit-show`, `search-reveal`, `MarkDot`, `marked-name`, `tool-classes`: none.
- `state/boards/board`: six more test files name the folder. Each imports `presets.ts` or `items.ts` (`grep -n "state/boards/board"`), and the step changes neither. The step changes only one line of `index.ts`, and no test imports `index.ts`.

G108 was not run, because `workbench-keys.svelte.ts` is not in the diff.

```
$ sh utils/unused-exports.sh > .agents/scratch/review-unused-now.txt; wc -l ...; diff .agents/scratch/unused-exports-base.txt .agents/scratch/review-unused-now.txt; echo "diff exit $?"
     330 .agents/scratch/review-unused-now.txt
     330 .agents/scratch/unused-exports-base.txt
diff exit 0
(file removed after)

$ grep -rn -i "filter bar\|filtersShown\|toggle_filters\|filters_set\|none_shown" src config docs README.md --exclude=local.yml | wc -l
29
(hits: deposit.svelte.ts:72,73,88,103,121; Deposits.svelte:23,39,43,48,58,385,388,389,390,418,442,443,444; deposit-show.svelte.ts:2,52,68,70,180,191; deposits.yml:19,34,35,75; docs/HELP.md:150. Every hit was read, and none is made false. HELP.md:150 is the orchestrator's.)

$ { git diff -U0 be9d0960a | grep '^+' | grep -v '^+++'; cat <the four new files>; } | grep -n -i -E "before|used to|no longer|still|always has been|always had|as before|previously|the step adds|after this package|\bO[0-9]{2,3}\b|\bQ[0-9]+\b|\bD[0-9]+[a-z]?\b|20[0-9]{2}-"; echo "exit $?"
exit 1     (no hit)
```

The case-run program was rebuilt under `.agents/scratch/o219-caserun/`. Both of its files were extracted byte for byte from the report's section "The case-run program" with `awk`. It was then removed, and `ls -A .agents/scratch` now prints only `unused-exports-base.txt`.

```
$ env -u TMPDIR nice -n 10 npx vitest run --config .agents/scratch/o219-caserun/case.config.mts --reporter=verbose
CASE nothing saved: search="" stale=false dated=false waiting=false mine=false mineApplied=false filters={} excluded={} groupPicks=[] shown=3/3 filterSet=false
CASE search "deep": search="deep" stale=false dated=false waiting=false mine=false mineApplied=false filters={} excluded={} groupPicks=[] shown=0/3 filterSet=true
CASE search cleared: search="" stale=false dated=false waiting=false mine=false mineApplied=false filters={} excluded={} groupPicks=[] shown=3/3 filterSet=false
CASE search of spaces: search="   " stale=false dated=false waiting=false mine=false mineApplied=false filters={} excluded={} groupPicks=[] shown=3/3 filterSet=false
CASE stale on: search="" stale=true dated=false waiting=false mine=false mineApplied=false filters={} excluded={} groupPicks=[] shown=0/3 filterSet=true
CASE deadline on: search="" stale=false dated=true waiting=false mine=false mineApplied=false filters={} excluded={} groupPicks=[] shown=0/3 filterSet=true
CASE waiting on: search="" stale=false dated=false waiting=true mine=false mineApplied=false filters={} excluded={} groupPicks=[] shown=0/3 filterSet=true
CASE Mine only on, offered: search="" stale=false dated=false waiting=false mine=true mineApplied=true filters={} excluded={} groupPicks=[] shown=2/3 filterSet=true
CASE Mine only on, not offered (all mine): search="" stale=false dated=false waiting=false mine=true mineApplied=false filters={} excluded={} groupPicks=[] shown=1/1 filterSet=false
CASE Mine only on, not offered (no user): search="" stale=false dated=false waiting=false mine=true mineApplied=false filters={} excluded={} groupPicks=[] shown=3/3 filterSet=false
CASE one tier value included: search="" stale=false dated=false waiting=false mine=false mineApplied=false filters={"tier":["research"]} excluded={} groupPicks=["tier:research:in"] shown=3/3 filterSet=true
CASE one tier value excluded: search="" stale=false dated=false waiting=false mine=false mineApplied=false filters={} excluded={"tier":["research"]} groupPicks=["tier:research:out"] shown=0/3 filterSet=true
CASE a compute value no deposit offers: search="" stale=false dated=false waiting=false mine=false mineApplied=false filters={} excluded={} groupPicks=[] shown=3/3 filterSet=false
CASE a slice no deposit holds: search="" stale=false dated=false waiting=false mine=false mineApplied=false filters={} excluded={} groupPicks=[] shown=3/3 filterSet=false
CASE a tier value no deposit offers: search="" stale=false dated=false waiting=false mine=false mineApplied=false filters={"tier":["nosuchtier"]} excluded={} groupPicks=["tier:nosuchtier:in"] shown=0/3 filterSet=true
CASE a role value, its group not drawn (no user): search="" stale=false dated=false waiting=false mine=false mineApplied=false filters={"role":["lead"]} excluded={} groupPicks=[] shown=3/3 filterSet=false
CASE a role value, its group drawn: search="" stale=false dated=false waiting=false mine=false mineApplied=false filters={"role":["lead"]} excluded={} groupPicks=["role:lead:in"] shown=1/3 filterSet=true
CASE a hub value, its group not drawn (one hub): search="" stale=false dated=false waiting=false mine=false mineApplied=false filters={"hub":["lab"]} excluded={} groupPicks=[] shown=3/3 filterSet=false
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
```

Every line matches the report's final run and the button rows of its Repair round 1, field for field.

The evidence the report quotes for the round, rerun:

```
$ grep -rn "box-shadow: 0 0 0 1px var(--panel)" src/lib/ui
src/lib/ui/controls/tool-button/MarkDot.svelte:25:        box-shadow: 0 0 0 1px var(--panel);
$ grep -rn "ui.marked_name" src
src/lib/ui/controls/tool-button/marked-name.ts:10:    return t('ui.marked_name', label, mark);
$ grep -rn "closest('section')" src/lib/views/boards/deposits/; echo "exit $?"
exit 1
$ grep -rn "data-deposit-bar" src
src/lib/views/boards/deposits/deposit-show.svelte.ts:186:     * box the view draws, marked `data-deposit-bar` with the tab's id, which the list's box carries
src/lib/views/boards/deposits/deposit-show.svelte.ts:195:                    `[data-deposit-bar="${tab}"] input[data-search]`
src/lib/views/boards/deposits/Deposits.svelte:345:    <div class="bar" data-deposit-bar={instance.id}>
$ git diff be9d0960a -- src/lib/ui/controls/tool-button/ToolButton.svelte | grep "^[-+] "
(among its lines) -        active = false, / -        small = false, / -        warning = false, / -        fill, / -        plain = false, / -        joined = false, / -        cut = false,
$ wc -l (round files)
28 MarkDot.svelte, 11 marked-name.ts, 91 ToolFace.svelte, 512 ToolButton.svelte, 205 tool-button.ts, 448 MenuList.svelte, 519 filter-menu.ts, 518 Deposits.svelte, 216 deposit-show.svelte.ts
$ ls src/lib/ui/controls/tool-button | wc -l
6
```

Each figure matches the round's table. Three more line counts are under their limits: `deposit.svelte.ts` 536, `key-dom.ts` 122 and `search-reveal.ts` 13. `Deposits.svelte` at 518 is within the 520 limit. Folder item counts: `ui/controls/text` 5, `views/boards/deposits` 9, `state/boards/board` 10 (unchanged from the base).

Width of the comments the round edited (`awk 'length > 100'`): the only lines over 100 columns are `eslint-disable-next-line` directives. Those at `ToolFace.svelte:51,56` came in the build, and those in `MenuList.svelte` predate the step. Every rewrapped paragraph ends short only at its last line.

Round delta: I ran `diff -u` of each of the 17 snapshot paths of `files.txt` against the worktree. Seven differ: `filter-menu.ts`, `ToolButton.svelte`, `ToolFace.svelte`, `tool-button.ts`, `MenuList.svelte`, `Deposits.svelte` and `deposit-show.svelte.ts`. The other ten are identical. The paths changed now that `files.txt` does not list are `MarkDot.svelte` and `marked-name.ts`, and I read both whole.

## 2. The rulings of the round

1. **Closed.** The dot and the spoken name are now each written once.
   - The dot's rule exists once, in `MarkDot.svelte:16-27`. Its ten declarations are identical to the removed `ToolFace.svelte` `.dot` and `MenuList.svelte` `.mark` rules (snapshot diff).
   - `ToolFace.svelte:53` and `MenuList.svelte:111,118` draw `<MarkDot />`. The grep for the ring finds it in one file only.
   - The spoken name exists once, in `markedName` (`marked-name.ts:9-11`), called at `ToolButton.svelte:64` and `MenuList.svelte:84`. `grep "ui.marked_name"` finds one line.
   - No scoped-style collision. `MenuList.svelte:369` keeps its own `.item .dot` rule for tone dots. That rule is scoped to MenuList's hash, and MarkDot's span carries MarkDot's hash. No `:global(... .dot)` rule exists in `src` (`grep -rn ":global([^)]*\.dot\b" src`: none).
   - The rendered button is unchanged: the case-run button rows are identical to the rows before the round.
   - The function is in a second file because, by the builder's account, the type-aware lint cannot resolve it from a component's `<script module>`. The round brief allows this case. I did not reproduce that eslint error; see "Declined to judge".
2. **Closed.** `filter-menu.ts:326-327` now reads "Mine only drawn on where it is not applied, and a search box holding only spaces, narrow nothing and leave this false." The false sentence is gone. The case-run rows `Mine only on, not offered (all mine)`, `(no user)` and `search of spaces`, each `filterSet=false`, bear the new sentence out.
3. **Closed.** `tool-button.ts:38-39` now gives the example "such as a filter in force whether its bar is shown or hidden". It matches `Deposits.svelte:389` (`mark={show.set() ? t('deposits.filters_set') : ''}`), which sets no condition on `filtersShown`.
4. **Closed by reading; the cursor's landing is the look at landing.**
   - `Deposits.svelte:345` wraps `BoardBar` in `<div class="bar" data-deposit-bar={instance.id}>` with `.bar { display: contents; }` (`Deposits.svelte:513-517`).
   - `deposit-show.svelte.ts:192-198` reads `node.dataset.instance` from the list's box, which carries `data-instance={instance.id}` (`Deposits.svelte:423`). It then queries `[data-deposit-bar="<id>"] input[data-search]` across the document.
   - No element of `Pane.svelte` is used: `grep "closest('section')"` exits 1.
   - The wrapper changes no layout. `.viewbar` is a flex row (`Pane.svelte:245-256`), and `display: contents` makes `BoardBar`'s two lines its flex items as before. No rule anywhere names `.viewbar >` (`grep -rln viewbar src`: only `Pane.svelte` and `Present.svelte`). No first-child, last-child or nth-child selector exists in `views/shared/forms/bar/*.svelte` (grep: none).
   - The document-wide lookup by a tab's id has a precedent at `ShowPath.svelte:103`. Each tab's id is its own, so the search box of another tab is never taken.
5. **Closed.** The report's line 172 now says "seven destructured props". `git diff` shows the seven removed prop lines.
   - The same bullet still says "replacing the 18 `class:` directives". The base holds 17 (`git show be9d0960a:.../ToolButton.svelte | grep -c "^        class:"` prints `17`), next to `class="tool"`. This is a count of the same kind as the one ruling 5 corrected; see Proof 1.

Over the delta:

- No finding was closed by removing a check: the round changes no test, allow list or predicate.
- No fix reaches beyond its finding. The round touches only the paths its brief lists, and each hunk serves rulings 1 to 4.
- Every claim of closure reproduced under my reruns.

## 3. Verdicts (whole diff since the base)

Items of "What to build":

- 1: holds. The button is at `Deposits.svelte:384-391`: `ToolButton`, `bare`, `glyph="sliders"`, `label={t('deposits.toggle_filters')}`. It sits inside `{#if view.project === ''}` (line 383), directly before Show's `Menu`. The case run renders `aria-label="Toggle Filters"`, and the tooltip is the label (`ToolButton.svelte:62`).
- 2: holds. `pressed={view.filtersShown}` (line 388).
- 3: holds. `filterSet` is at `filter-menu.ts:329`, exported through `index.ts:59` and read as `show.set()` (`deposit-show.svelte.ts:175`). The case run gives true or false on every row exactly as item 3 and cases ruling 1 say.
- 4: holds. `mark?: string` with its doc comment (`tool-button.ts:37-42`), defaulting to `mark = ''`. The accessible name comes from `markedName` and the tooltip stays the label. The dot is `MarkDot`, inside `.marked` in `ToolFace.svelte`. The case run renders "Toggle Filters, filters set" with `dot=true`. How it reads in each theme is the look at landing.
- 5: holds.
  - `FoldPress.mark` (`fold.svelte.ts:37`) and `MenuItem.mark` (`menu-items.ts:40`) are added. `pressForm` carries the mark (`tool-button.ts:185`), and `pressItem` carries it on (`strip-list.ts:44`).
  - `MenuList.svelte` draws `<MarkDot />` at 111 and 118, and sets `aria-label={spoken(item)}` at 171 and 227.
  - The tick comes from `checked: props.checked ?? props.pressed`.
- 6: holds. `bar={view.project !== '' ? scope : view.filtersShown ? filter : undefined}` (line 418). `Pane.svelte:115` draws no bar while `bar` is undefined. The press writes state only.
- 7: holds. `z.boolean().catch(false)` and the fallback `filtersShown: false`. Case run: `no filtersShown field: filtersShown=false`.
- 8: holds. The field is in the type, the shape and the fallback (`deposit.svelte.ts:88,103,121`), in the doc comment (lines 73-74) and in the `Deposits.svelte` head (lines 39-40). It is written through `patch` (line 390).
- 9: holds. `rows` reads `filter` and never `filtersShown`. Case run: `filtersShown=false ... shown=0/3`.
- 10: holds by reading. `focusSearch` (`key-dom.ts:47-58`) sends `SEARCH_REVEAL_EVENT` to the marked element when no search box exists. The mark is set only while the tab lists every deposit and its bar is hidden (`deposit-show.svelte.ts:178-181`). The listener patches the field, waits for `tick()`, then focuses and selects the search box in the tab's own bar box. `workbench-keys.svelte.ts` is unchanged. Whether the cursor lands is the look at landing.
- 11: holds. `Deposits.svelte:442-444`, and the dictated words match `deposits.yml:35` byte for byte (case-run sentence).
- 12: holds. `toolClasses` gives the base's `tool` and 17 directive classes under the same conditions. The unmarked rows render `class="tool compact bare svelte-1p9dlh"`. An unmarked `ToolFace` renders `lead()` with no wrapper. An unmarked `MenuItem` draws no `MarkDot` and has no `aria-label`.

Cases of "Cases":

- A new Deposits tab on every deposit: met, by reading and the case run (`filtersShown=false`, `nothing saved ... filterSet=false`). The drawn view is the look.
- Toggle Filters pressed: met, by reading (lines 390 and 418). The drawn view is the look.
- A search typed, then hidden: met. Case run: `search "deep" ... filterSet=true`, and `aria-label="Toggle Filters, filters set" dot=true`.
- The search cleared; spaces only: met. Case run: both rows `filterSet=false`.
- Stale, deadline, waiting; Mine only offered; one value included; one excluded: met. Case run: each `filterSet=true`.
- Mine only not offered; a value the bar drops; a role value with its group not drawn: met. Case run: each `filterSet=false`.
- A saved tier value no deposit holds, bar hidden (cases ruling 1): met. Case run: `filtersShown=false filterSet=true shown=0/3`, with the sentence naming Toggle Filters.
- A reload with the bar shown; hidden: met. Case run: `true` and `false` both read back as saved.
- A tab state with no `filtersShown` field: met (case run).
- A tab limited to one project; "List every deposit" pressed: met, by reading (lines 383 and 418; `patch({ project: '' })` leaves the field unwritten). The drawn view is the look.
- A narrow pane, Toggle Filters in the strip's `...`: met, by reading (`pressForm` to `pressItem` to `MenuList`). The drawn dot and tick are the look.
- `/` with the bar hidden; shown; on the Projects board: met, by reading (item 10). The focus is the look, in a wide pane and a narrow one.
- No deposit left while hidden; while shown: met (case-run tier row, and reading lines 442-444).
- Every other tool button and menu item: met. `mark = ''` by default. Case-run rows `mark=""` and `undefined` give `dot=false`. `marked()` is false for an item with no `mark`.

## 4. Findings

### Spec

None. Every premise of the brief I checked reproduces at the base:

- Line counts: `Deposits.svelte` 482, `ToolButton.svelte` 519, `filter-menu.ts` 493, `deposit.svelte.ts` 532, `deposit-show.svelte.ts` 162, `MenuList.svelte` 414, `key-dom.ts` 109.
- `state/boards/board/` holds 10 items.
- `glyphs.yml:185` reads `sliders: "[S]"`.
- `agents/guarded.md` names the step's files only at lines 387 and 467.

Every path written is in the brief's list, in cases ruling 3 or in the round's list. No dependency and no test file is added.

### Proof

1. The report states as current several things that no longer hold. Places: `.scratch/migration/agents/reviews/O219-report.md` in the worktree, sections "Cases" (final run table), "Judgment calls the brief left open" and "Limitations and sharp edges".
   - Quoted: "after `tick()`, focuses and selects `input[data-search]` in its Pane's `section` (`deposit-show.svelte.ts:188-203`)" (the `/` row of the cases table).
   - Quoted: "The `/` path focuses the first `input[data-search]` of the Pane's `section`; ... a search box drawn in the Pane's header (none is) would come first." (Limitations, second bullet.)
   - Quoted: "replacing the 18 `class:` directives" (Judgment calls); the base holds 17 (`grep -c` prints `17`).
   - The `file:line` references in the cases table and the DONE table predate the round. Examples: `MenuList.svelte:108,115,168,224` are now 111, 118, 171 and 227. `Deposits.svelte:381-389`, `416`, `423` and `440-442` are now 384-391, 418, 425 and 442-444.
   - What is wrong: the Repair round 1 section names only three superseded sentences (the item 10 bullet, the separator bullet and the `.mark` bullet), and the Files table. The two sentences above about Pane's `section` describe ruling 4's old mechanism and are not among the three. The rules file says, under "The working rules that bind every package", that every count and `file:line` in a report is taken after the last change.
   - Failure scenario: the orchestrator at landing, or the look, reads the Limitations bullet as a live sharp edge (a search box in Pane's header would be taken first) and books or checks a hazard the round removed. A reader following the stale line numbers lands on the wrong lines.
   - Severity: low. No verdict rests on these claims; the code is right.

No test is added or changed, so the checks of a test's failing first run, of a test asserting a known defect and of a test that would pass with its behaviour removed have nothing to apply to. No threshold is widened, no check is exempted, and no file-scope mutable is added: `search-reveal.ts` holds two `const` strings. No fallback stands where a fix was asked.

### Standards

1. Place: the report's "Repair round 1", "Checks after the last edit, as printed", item 4.
   - Quoted: "A second run at the default timeout timed out in five tests (`Error: Test timed out in 5000ms.` for boundaries, size, catalog-file-keys, comment-width and history). Rerun of all six with `--testTimeout=60000`".
   - What is wrong: the six tree-check files ran three times in the last round. The rules file, "Token discipline", says the last round runs once, and once more only after a red line in a file the step changed. The round brief allows one rerun, with `--testTimeout=60000`, for a 5000 ms timeout. The second run at the default timeout was neither.
   - Failure scenario: an extra heavy run on a machine where several suites run at once lengthens every other step's checks.
   - Severity: low. The report states the run plainly, and nothing rests on it.

Further checks over the round's hunks, each with no finding:

- No comment carries history (history grep: no hit).
- No non-ASCII (ASCII gate: nothing printed).
- No file over its size limit: `Deposits.svelte` 518 of 520, `ToolButton.svelte` 512 of 520, `filter-menu.ts` 519 of 880, `deposit.svelte.ts` 536 of 880.
- No folder over its item limit: `tool-button/` holds 6.
- Each new file opens with a layer head comment.
- Each edited comment is rewrapped at 100 columns.
- The new import of `$lib/state/shared/words/text` in `marked-name.ts` is allowed in the `ui` row (`tests/checks/tree/layer-rows.ts:251`), and `boundaries.test.ts` passes.
- Each changed name was grepped across `src`, `tests`, `config`, `docs` and `README.md` with `--exclude=local.yml`: `MarkDot`, `markedName`, `marked_name`, `marked-name`, `data-deposit-bar`, `SEARCH_REVEAL`, `search-reveal`, `filterSet`, `toolClasses`, `tool-classes`, `revealsSearch`, `revealMark` and `closest('section')`. Every hit is a line of this step and is true. `docs/*.md` describes neither `ToolButton` nor `MenuItem` (grep: no hit).
- `docs/HELP.md:150` is the orchestrator's. `docs/HELP.md:595` stays true.
- No code is larger than its job: `MarkDot.svelte` is one span and one rule, and `marked-name.ts` is the one function ruling 1 asked for.

### Behaviour

None. The round states that nothing a reader sees or hears changes, and the delta bears that out:

- The dot's rule values are identical.
- The dot sits in the same positioned box (`.marked` in ToolFace, `.lead` in MenuList).
- The name is the same catalog line.
- The bar wrapper is `display: contents`, so the bar's layout in Pane's bar row is unchanged.

The report's "Visible changes" table still covers every visible change of the whole diff.

## 5. Declined to judge

- How it looks on screen: the dot drawn by `MarkDot` on the button and on the folded menu item, the bar under the `display: contents` wrapper, and the cursor landing in the search box after `/`. All need a page, which the rules file reserves for the look at landing, in a wide pane and a narrow one.
- The builder's account that `npx eslint` reported 4 errors with `markedName` exported from `MarkDot.svelte`'s `<script module>`. Reproducing it would mean changing code, which this review does not do. The two-file form is allowed by the round brief on its own terms.
- The 5000 ms timeouts of `history.test.ts` and `catalog-file-keys.test.ts`: these are machine load. Both pass at `--testTimeout=60000`, so neither is counted as a finding.
- Whether `tick()` alone is enough for the bar to be in the document when the lookup runs: this depends on `setInstanceState` flushing within the tick, which only a live page shows. It is part of the look of `/` with the bar hidden.

Reviewer usage: adae2b7b2d4a4c89a, claude-opus-5-5, 200774 tokens, 46 tool uses, 6m 51s

## Closed

- Round 1 (first review), Standards 1 to 4 and Proof: closed in repair round 1; the review over the round judged rulings 1 to 5 closed, above.
- Over round 1, Proof 1 (stale sentences in the builder's report): fixed at landing in the saved report `agents/reviews/O219-report.md`: the `/` row of the cases table and the Limitations bullet now describe the bar box `[data-deposit-bar]`, the count reads 17, and a note under "Cases" says the `file:line` references are those of the first report with the moved lines named. No code change; no verdict rested on these lines.
- Over round 1, Standards 1 (the tree checks run a third time): nothing to change in the step; the extra run is recorded here.
- Declined to judge (the dot on screen, the bar under `display: contents`, the cursor after `/`, `tick()` before the lookup): the look at landing.
