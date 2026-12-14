# O219 report: the Deposits view's filter bar shown and hidden by a Toggle Filters button

Everything in the brief is done, under the three rulings of `agents/briefs/O219-cases.md`. Three paths outside the brief's first list are written, each one the rulings widened the list by (Ruling 3): `src/lib/ui/controls/text/search-reveal.ts`, `config/text/ui.yml` and `src/lib/state/boards/board/index.ts`.

## Open items of the state file, verbatim

- Open item 869 (2026-12-14, step O216, its brief check): the screen list of the Sessions view and the Terminal panel after step O216, for your yes before the step is prepared. Sessions view, top to bottom: the toolbar and the workspace groups of sessions as now; then the Terminals group, its rows being every terminal oculus runs that is no task (a shell, a shell opened in the website's folder, a Claude or Codex session, an app's own terminal), its head count counting those rows only; a task terminal (a LaTeX build, clean or citation check, a project command, Write the website, an app's task, a scheduled command) is never a row there; with only tasks running the group is not drawn. Terminal panel: its tabs and its tab list on the right as now, a task's tab included while it runs; after the task ends, its tab stays and shows the task's last output, with its exit status, until you close it; run again (a save, Rerun, Restart, Write the website again), the same tab shows the new run; after an app restart an ended task's tab is gone. Model: VS Code's terminal panel, where a task's terminal is a tab of the panel and its list, and a task closed is gone. (a) Yes, as listed. (b) As listed, but an ended task's tab also survives an app restart with its last output; pros: the output of a build that ended just before a restart can still be read; cons: against the ruling's "nothing of it is restored after a restart". Recommended (a), a judgment: it is ruling 861 (a) drawn out; (b) is shown only because it is the one other shape that keeps your wish to have tasks off the Terminals list.
- Open item 870 (2026-12-14, step O216, its brief check): a test for the one new thing that can lose work. After step O216 the server ends a tmux session on its own when a task's line ends. A fault there could end a session you work in. The spec keeps a test only as the test of a guarded entry, and a new entry needs your ruling. (a) A new guarded entry: oculus ends a tmux session only when it is a session oculus started with the task mark and its line has ended; it ends no other session, never a session started again under the same id after the end was seen, and never a session another oculus server started; its tests run tmux on a private socket. Pros: the one change that could end a session you work in is held by a test that runs on every check. Cons: one more test file to keep. (b) No new entry; the rewritten rows of G35, G140 and G46 cover what they cover. Cons: nothing tests that a shell or an agent session is never ended. Recommended (a); (b) is the lazy option.
- Open item 871 (2026-12-14, step O216, its brief check): which oculus server ends a task when two run on one machine (the app on 8790 and the server on 8787 share the default tmux server). (a) The server that started the task ends it: the task's mark names its server, another server lists the ended task as tmux holds it and never ends it, and once the starting server has read and ended it, it leaves the other server's list and that server's tab closes. Pros: no server takes another's output or ends another's session. Cons: a task started by a server that is no longer running stays in tmux until that server runs again. (b) The first server to see the end reads and ends it. Cons: a build you watch in one window can vanish from it because the other server ended it. Recommended (a), a judgment; (b) is the lazy option.

## Cases

The `file:line` references in this section and in "DONE / NOT DONE" are those of the first report; repair round 1 moved some of them (for example `MenuList.svelte:108,115,168,224` are now 111, 118, 171 and 227, and `Deposits.svelte:381-389`, `416`, `423`, `440-442` are now 384-391, 418, 425, 442-444).

### The case the brief's rules got wrong, and the rulings

- Case "a saved value no deposit offers: no dot". Rule: item 3 (the dot for "any included or excluded value the bar applies"; none for "a saved value the bar drops or does not apply") with Decision 2. Result on the unchanged tree: `readPicks` (`src/lib/state/boards/board/state.ts:256-261`) drops a value no project offers only for `compute` and `slice`; a saved `tier` value no deposit holds is kept, drawn picked at 0 and applied (`filters={"tier":["nosuchtier"]} ... groupPicks=["tier:nosuchtier:in"] shown=0/3`), so item 3 gives the dot where the case said none. Ruling 1 (option a): only a value the bar drops sets no dot; a kept value of any other facet sets the dot; the case "a saved tier value no deposit holds, bar hidden: the dot shows, the list is empty, the empty-list sentence names Toggle Filters" is added and run below.
- Item 10's way: Ruling 2 put the event's and the attribute's names beside `focusSearch`, which the views row of `tests/checks/tree/layer-rows.ts:297-307` forbids a view to import; Ruling 3 (option a) puts them in `src/lib/ui/controls/text/search-reveal.ts`, imported by `key-dom.ts` and the Deposits view.

### First run, on the unchanged tree

The case-run program (source in "The case-run program" below, then without its tier case and its button render) printed, on the unchanged tree, `filterSet=absent` on every row and `filtersShown=absent` for every tab state; the rows' held state, group picks and counts were the ones the final run prints below. Its output as printed:

```
CASE nothing saved: search="" stale=false dated=false waiting=false mine=false mineApplied=false filters={} excluded={} groupPicks=[] shown=3/3 filterSet=absent
CASE search "deep": search="deep" stale=false dated=false waiting=false mine=false mineApplied=false filters={} excluded={} groupPicks=[] shown=0/3 filterSet=absent
CASE search cleared: search="" stale=false dated=false waiting=false mine=false mineApplied=false filters={} excluded={} groupPicks=[] shown=3/3 filterSet=absent
CASE search of spaces: search="   " stale=false dated=false waiting=false mine=false mineApplied=false filters={} excluded={} groupPicks=[] shown=3/3 filterSet=absent
CASE stale on: search="" stale=true dated=false waiting=false mine=false mineApplied=false filters={} excluded={} groupPicks=[] shown=0/3 filterSet=absent
CASE deadline on: search="" stale=false dated=true waiting=false mine=false mineApplied=false filters={} excluded={} groupPicks=[] shown=0/3 filterSet=absent
CASE waiting on: search="" stale=false dated=false waiting=true mine=false mineApplied=false filters={} excluded={} groupPicks=[] shown=0/3 filterSet=absent
CASE Mine only on, offered: search="" stale=false dated=false waiting=false mine=true mineApplied=true filters={} excluded={} groupPicks=[] shown=2/3 filterSet=absent
CASE Mine only on, not offered (all mine): search="" stale=false dated=false waiting=false mine=true mineApplied=false filters={} excluded={} groupPicks=[] shown=1/1 filterSet=absent
CASE Mine only on, not offered (no user): search="" stale=false dated=false waiting=false mine=true mineApplied=false filters={} excluded={} groupPicks=[] shown=3/3 filterSet=absent
CASE one tier value included: search="" stale=false dated=false waiting=false mine=false mineApplied=false filters={"tier":["research"]} excluded={} groupPicks=["tier:research:in"] shown=3/3 filterSet=absent
CASE one tier value excluded: search="" stale=false dated=false waiting=false mine=false mineApplied=false filters={} excluded={"tier":["research"]} groupPicks=["tier:research:out"] shown=0/3 filterSet=absent
CASE a compute value no deposit offers: search="" stale=false dated=false waiting=false mine=false mineApplied=false filters={} excluded={} groupPicks=[] shown=3/3 filterSet=absent
CASE a slice no deposit holds: search="" stale=false dated=false waiting=false mine=false mineApplied=false filters={} excluded={} groupPicks=[] shown=3/3 filterSet=absent
CASE a tier value no deposit offers: search="" stale=false dated=false waiting=false mine=false mineApplied=false filters={"tier":["nosuchtier"]} excluded={} groupPicks=["tier:nosuchtier:in"] shown=0/3 filterSet=absent
CASE a role value, its group not drawn (no user): search="" stale=false dated=false waiting=false mine=false mineApplied=false filters={"role":["lead"]} excluded={} groupPicks=[] shown=3/3 filterSet=absent
CASE a role value, its group drawn: search="" stale=false dated=false waiting=false mine=false mineApplied=false filters={"role":["lead"]} excluded={} groupPicks=["role:lead:in"] shown=1/3 filterSet=absent
CASE a hub value, its group not drawn (one hub): search="" stale=false dated=false waiting=false mine=false mineApplied=false filters={"hub":["lab"]} excluded={} groupPicks=[] shown=3/3 filterSet=absent
CASE no filtersShown field: filtersShown=absent
CASE filtersShown true: filtersShown=absent
CASE filtersShown false: filtersShown=absent
CASE filtersShown not a boolean: filtersShown=absent
CASE state not a map: filtersShown=absent
 Test Files  1 passed (1)
      Tests  2 passed (2)
```

The page cases on the unchanged tree, by reading: the toolbar was New Deposit... (`Deposits.svelte` 349-364), Fetch All (365-373), Show (374-385), `ViewTools` (386-394), no Toggle Filters (`grep -rn "toggle_filters\|filters_set\|none_shown_hidden\|filtersShown" src config/text --exclude=local.yml` printed nothing); the bar was always drawn (`bar={view.project === '' ? filter : scope}`, line 398); `pressForm`, `pressItem` and `MenuList`'s `face` carried no mark; `focusSearch` (`key-dom.ts:40-46`) focused the always-drawn bar's search box; the empty-list sentence was `none_shown` (line 414).

### Final run, on the changed tree

Command, from the worktree's root with TMPDIR unset: `npx vitest run --config .agents/scratch/o219-caserun/case.config.mts --reporter=verbose`. Output as printed (blank lines dropped; `<check mark>` stands for the reporter's tick):

```
 RUN  v4.1.11 /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O219
stdout | .agents/scratch/o219-caserun/cases.test.ts > prints the set value of each case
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
stdout | .agents/scratch/o219-caserun/cases.test.ts > prints the ruled tier case, bar hidden
CASE a saved tier value no deposit holds, bar hidden: filtersShown=false filterSet=true shown=0/3 sentence="No deposit is left by what Show ticks and the filter bar keeps. Tick more statuses in Show, untick Needs attention, or press Toggle Filters and clear the filters."
stdout | .agents/scratch/o219-caserun/cases.test.ts > prints a marked and an unmarked tool button as rendered
CASE button mark="filters set": aria-label="Toggle Filters, filters set" dot=true pressed=false class="tool compact bare svelte-1p9dlh"
CASE button mark="": aria-label="Toggle Filters" dot=false pressed=false class="tool compact bare svelte-1p9dlh"
CASE button mark=undefined: aria-label="Toggle Filters" dot=false pressed=false class="tool compact bare svelte-1p9dlh"
stdout | .agents/scratch/o219-caserun/cases.test.ts > prints the saved field of each tab state
CASE no filtersShown field: filtersShown=false
CASE filtersShown true: filtersShown=true
CASE filtersShown false: filtersShown=false
CASE filtersShown not a boolean: filtersShown=false
CASE state not a map: filtersShown=false
 <check mark> .agents/scratch/o219-caserun/cases.test.ts > prints the set value of each case 7ms
 <check mark> .agents/scratch/o219-caserun/cases.test.ts > prints the ruled tier case, bar hidden 1ms
 <check mark> .agents/scratch/o219-caserun/cases.test.ts > prints a marked and an unmarked tool button as rendered 2ms
 <check mark> .agents/scratch/o219-caserun/cases.test.ts > prints the saved field of each tab state 0ms
 Test Files  1 passed (1)
      Tests  4 passed (4)
```

Each case of "Cases", with its check:

| Case | Checked by | Result |
| --- | --- | --- |
| A new Deposits tab on every deposit | reading; case-run | Toolbar order New Deposit... (`Deposits.svelte:356` block), Fetch All, Toggle Filters (381-389), Show (390-399), `ViewTools`; Toggle Filters `pressed={view.filtersShown}` (386), false by default (`no filtersShown field: filtersShown=false`); no dot with nothing set (`nothing saved ... filterSet=false`); no bar: `bar={view.project !== '' ? scope : view.filtersShown ? filter : undefined}` (416). Look at landing. |
| Toggle Filters pressed | reading | `onclick={() => patch({ filtersShown: !view.filtersShown })}` (388); the bar is `filter` while `filtersShown` (416); the list's rows are `show.rows()`, which does not read `filtersShown`. Look at landing. |
| A search typed, then Toggle Filters pressed again | case-run; reading | `search "deep" ... shown=0/3 filterSet=true`; rendered name `aria-label="Toggle Filters, filters set" dot=true`; the rows stay narrowed (deposit-show reads the filter whatever `filtersShown` holds). Look at landing. |
| The search cleared; spaces only | case-run | `search cleared ... filterSet=false`; `search of spaces ... filterSet=false`. |
| Stale, deadline, waiting alone; Mine only where offered; one value included; one excluded | case-run | `filterSet=true` on each of the six rows. |
| Mine only where not offered; a value the bar drops; a role value while its group is not drawn | case-run | `filterSet=false` on both Mine only rows, the compute and slice rows, the role row with no user and the hub row with one hub. |
| A saved tier value no deposit holds, bar hidden (ruling 1) | case-run | `filtersShown=false filterSet=true shown=0/3 sentence="... or press Toggle Filters and clear the filters."` |
| A reload with the bar shown; hidden | case-run | `filtersShown true: filtersShown=true`; `filtersShown false: filtersShown=false`. The field is saved through `setInstanceState` with the tab's other state. |
| A tab state with no `filtersShown` field | case-run | `no filtersShown field: filtersShown=false`; a wrong value and a state that is no map also read false. |
| A tab limited to one project; List All Deposits pressed | reading | Toggle Filters and Show are inside `{#if view.project === ''}` (381); the `scope` bar while `view.project !== ''` (416); List All Deposits writes `project: ''` and leaves `filtersShown` unwritten, so the bar is hidden and the button unpressed for a tab that never pressed it. Look at landing. |
| A narrow pane, Toggle Filters in the strip's `...` | reading | `pressForm` gives `checked: props.checked ?? props.pressed` and `mark: props.mark` (`tool-button.ts:184-185`); `pressItem` carries both (`strip-list.ts:43-44`); `MenuList.svelte` draws the dot in `.lead` (108, 115) and names the item `t('ui.marked_name', ...)` (`aria-label={spoken(item)}`, 168 and 224); picking it runs the button's `onclick`. Look at landing. |
| `/` with the bar hidden; shown; on the Projects board | reading | Hidden: the list's box carries `data-search-reveal` (`Deposits.svelte:423`, from `deposit-show.svelte.ts:178-181`); `focusSearch` finds no search box and sends `oculus-search-reveal` to it (`key-dom.ts:55-57`); the view writes `filtersShown: true` and, after `tick()`, focuses and selects `input[data-search]` in the view's own bar box `[data-deposit-bar]` (`deposit-show.svelte.ts:192-198`). Shown: the search box exists, so `focusSearch` focuses it first (`key-dom.ts:49-53`). Projects board: draws its search box and no mark, so its path is unchanged. Works whether Toggle Filters is on the line or folded, since the mark is on the list's box. Look at landing (wide and narrow pane). |
| No deposit left while the bar is hidden; shown | case-run; reading | Hidden: `none_shown_hidden` (`Deposits.svelte:440-442`, sentence in the tier row above); shown: `none_shown`, unchanged (`deposits.yml:34`). |
| Every other tool button and menu item | case-run; reading | `mark = ''` by default (`ToolButton.svelte:46`); rendered with `mark=""` and without the prop: `aria-label="Toggle Filters" dot=false class="tool compact bare svelte-1p9dlh"`; `MenuList`'s `marked` is false for an item with no `mark`. |

## DONE / NOT DONE

| Deliverable | State | Proof (command, last line as printed) |
| --- | --- | --- |
| 1. Toggle Filters left of Show, bare, `sliders`, label and tooltip "Toggle Filters", only with Show | DONE | Reading `Deposits.svelte:381-399`; case-run `aria-label="Toggle Filters"`; the tooltip is the label (`tip = title ?? (iconOnly ? label : '')`, `ToolButton.svelte:62`). Look at landing. |
| 2. Pressed while the bar shows | DONE | `pressed={view.filtersShown}` (386). Look at landing. |
| 3. The dot by what the bar reads as set, `filterSet` beside `boardFilter` | DONE | Case-run, `Tests  4 passed (4)`; `filterSet` at `filter-menu.ts:328`. |
| 4. The mark of ToolButton, dot, spoken name, tooltip unchanged | DONE | Case-run `aria-label="Toggle Filters, filters set" dot=true`; dot drawn in `ToolFace.svelte:50-53`. Look at landing, every theme. |
| 5. The folded item carries tick, dot and spoken words | DONE | Reading `tool-button.ts:184-185`, `fold.svelte.ts:37`, `strip-list.ts:44`, `menu-items.ts:40`, `MenuList.svelte:108,115,168,224`. Look at landing. |
| 6. The bar drawn only while pressed; `scope` as now; no focus moved | DONE | Reading `Deposits.svelte:416`; the press writes state only (388). Look at landing. |
| 7. Hidden by default | DONE | Case-run `no filtersShown field: filtersShown=false`. |
| 8. `filtersShown` saved, defaulted, documented | DONE | `deposit.svelte.ts:88,103,121`, doc 73-74; `Deposits.svelte` head 37-43. |
| 9. The narrowing holds while hidden | DONE | `deposit-show.svelte.ts` `rows` reads `filter` alone; case-run tier row `shown=0/3` with `filtersShown=false`. |
| 10. `/` shows the hidden bar and puts the cursor in its search | DONE | Reading `key-dom.ts:47-58`, `deposit-show.svelte.ts:178-203`, `Deposits.svelte:423-424`; `workbench-keys.svelte.ts` unchanged (`git status --short` does not list it). Look at landing. |
| 11. The empty-list sentence while hidden | DONE | Case-run tier row `sentence="... or press Toggle Filters and clear the filters."`. |
| 12. Everything else unchanged | DONE | Case-run unmarked rows `class="tool compact bare svelte-1p9dlh"`; G153 and board tests green (below). |
| Dictated strings | DONE | `deposits.yml:19,35,75`, alphabetical. |
| Verify 1: prettier and eslint | DONE | `All matched files use Prettier code style!`; `eslint exit 0` (no output). |
| Verify 2: ASCII gate | DONE | perl gate over the 17 files printed nothing, `ascii exit 0`. |
| Verify 3: `npm run check` | DONE | `COMPLETED 4789 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| Verify 4: tree checks and folder check | DONE | First run of the six files: `Test Files  2 failed | 4 passed (6)`, the two failures timeouts at 5000 ms (`history.test.ts` "Error: Test timed out in 5000ms." and `catalog-file-keys.test.ts`); rerun with `--testTimeout=60000` of `history.test.ts keys.test.ts catalog-file-keys.test.ts`: `Test Files  3 passed (3)`, `Tests  18 passed (18)`. `sh utils/tree/folder-check.sh`: `folder exit 0`, no output. |
| Verify 5: G153 and tests importing changed modules | DONE | `npx vitest run tests/state/boards/board/exclude.test.ts tests/state/boards/board/board-new-project.test.ts tests/state/boards/board/board-rules.test.ts tests/state/boards/board/board-views.test.ts tests/state/system/deposit-route.test.ts`: `Test Files  5 passed (5)`, `Tests  186 passed (186)`. G108 not run: `workbench-keys.svelte.ts` is unchanged. |
| Verify 6: unused exports | DONE | `sh utils/unused-exports.sh` 330 lines; `diff` against `.agents/scratch/unused-exports-base.txt` printed nothing (`diff exit 0`). |
| Verify 7: case runs | DONE | Above. |
| Verify 8: the grep | DONE | Below. |
| Verify 9: list items and sentence length | DONE | Below. |

The last round of checks ran once, plus the one rerun of the timed-out tree-check files the launch prompt allows. No whole-suite command was run (`npm run test:quick`, `npm test`, `npm run test:checks`, or `npx vitest run` with no file named).

## Files

| File | Lines (`wc -l`) | `git diff --numstat` |
| --- | --- | --- |
| `src/lib/views/boards/deposits/Deposits.svelte` | 510 | +46 -18 |
| `src/lib/views/boards/deposits/deposit-show.svelte.ts` | 214 | +55 -3 |
| `src/lib/state/boards/board/filter-menu.ts` | 518 | +25 -0 |
| `src/lib/state/boards/board/index.ts` (ruling 3) | 92 | +1 -0 |
| `src/lib/state/system/deposit.svelte.ts` | 536 | +8 -4 |
| `src/lib/ui/controls/tool-button/tool-button.ts` | 205 | +10 -2 |
| `src/lib/ui/controls/tool-button/ToolButton.svelte` | 512 | +23 -30 |
| `src/lib/ui/controls/tool-button/ToolFace.svelte` | 106 | +54 -5 |
| `src/lib/ui/controls/tool-button/tool-classes.ts` (new, the split) | 34 | new |
| `src/lib/ui/frame/toolbar/fold.svelte.ts` | 276 | +2 -0 |
| `src/lib/shell/panes/strip/actions/strip-list.ts` | 134 | +2 -1 |
| `src/lib/ui/menu/menu-items.ts` | 191 | +6 -0 |
| `src/lib/ui/menu/MenuList.svelte` | 461 | +51 -4 |
| `src/lib/shell/keys/key-dom.ts` | 122 | +18 -5 |
| `src/lib/ui/controls/text/search-reveal.ts` (new, ruling 3) | 13 | new |
| `config/text/views/boards/deposits.yml` | 95 | +3 -0 |
| `config/text/ui.yml` (ruling 3) | 155 | +1 -0 |

The `ui.yml` numstat line is before the final prettier pass; prettier printed no change for it. `git status --short` lists also `.scratch/migration/agents/briefs/O219-cases.md` (the orchestrator's) and this report. No test file, assertion, allow list or predicate is changed; the step adds and changes no test.

## Judgment calls the brief left open

- Item 10's way (Rulings 2 and 3): the mark is on the list's box (`.deposits`, a box the view draws inside its Pane body), so it is inside the shown tab view whether Toggle Filters stands on the line, is folded into the strip's `...`, or is drawn in the view's own header. The listener and the mark are in `deposit-show.svelte.ts` (`revealMark`, `revealsSearch`), the view's partial that holds the bar, because in `Deposits.svelte` they took the component to 542 lines (`wc -l`), over the 520 limit; the constants are imported there, in the Deposits view's folder, and `Deposits.svelte` reads them through `show`. The search box is found after `tick()` with `node.closest('section')`, the box `Pane.svelte` draws as its root (`<section class="pane">`, `Pane.svelte:96`), whose bar comes before its body.
- The split of `ToolButton.svelte`: the props-to-class mapping moved into `tool-classes.ts` (`toolClasses(props, iconOnly)`), replacing the 17 `class:` directives with `class={toolClasses(props, iconOnly)}` and dropping seven destructured props used only by them (`active`, `small`, `warning`, `fill`, `plain`, `joined`, `cut`). The rendered class is the same set (`class="tool compact bare svelte-1p9dlh"` for the bare icon button). The dot is drawn by `ToolFace.svelte`, the file that draws the glyph.
- The spoken name's separator is a catalog line, `ui.marked_name: '{0}, {1}'`, read by `ToolButton.svelte:64` and `MenuList.svelte:81`, so no literal ", " is in code.
- A marked button with no glyph and no picture draws no dot and says the mark (ToolFace head comment); no caller does this.
- The dot is 6 px scaled by `--text-scale`, at top -1 px and right -1 px of the glyph's box, `var(--accent)` ringed by 1 px of `var(--panel)`; in the menu the same rule is written again in `MenuList.svelte` (`.mark`), since the two are scoped styles of two components.

## Visible changes, before and after

| Where | Before | After | State to put it in |
| --- | --- | --- | --- |
| Deposits toolbar | New Deposit..., Fetch All, Show, View as List or Tree, ... | Toggle Filters (`sliders` glyph, bare) between Fetch All and Show, tooltip "Toggle Filters" | A Deposits tab on every deposit |
| Filter bar | Always drawn under the toolbar | Drawn only while Toggle Filters is pressed; hidden by default; the list starts right under the toolbar | Press Toggle Filters, then again |
| Toggle Filters pressed look | none | Pressed fill (bare `aria-pressed='true'` rule) | Bar shown |
| The dot | none | 6 px accent dot at the top right of the `sliders` glyph while a control is set, shown or hidden; screen reader name "Toggle Filters, filters set" | Type a search, hide the bar; also each theme, the terminal theme's `[S]` glyph |
| Folded item | none | In the strip's `...`: "Toggle Filters", its tick while the bar shows, the dot on its glyph while a filter is set; picking toggles the bar | Narrow pane |
| `/` | Focused the always-drawn search | Bar hidden: shows it and puts the cursor in its search; bar shown: as before | Wide and narrow pane, bar hidden |
| Empty-list sentence | "... or clear the filter bar." | Bar hidden: "... or press Toggle Filters and clear the filters."; bar shown: unchanged | A tier value no deposit holds, or a search that leaves nothing |
| Limited tab | Scope line, no Show | Unchanged, no Toggle Filters | A tab from a project card's Deposit item; then List All Deposits |

## Grep of the brief's verify 8 and the docs

`grep -rn -i "filter bar\|filtersShown\|toggle_filters\|filters_set\|none_shown" src config docs README.md --exclude=local.yml`: every hit in `src` and `config` is a line of this step or a comment it keeps true (`Deposits.svelte:23`, "one row per project Show and the filter bar leave", still true). `docs/HELP.md:150` ("the project boards' filter bar under the toolbar narrows them further") is now incomplete: the bar is under the toolbar only while Toggle Filters is pressed, and it narrows while hidden; it is the orchestrator's at landing. `docs/HELP.md:595` ("/ | focus the board's search") stays true.

Head and doc comments re-read: `focusSearch` (rewritten), `key-dom.ts` head (still true), `pressForm` (still true) and `tool-button.ts` head (rewritten), `ToolButton.svelte` head (rewritten), `ToolFace.svelte` head (rewritten), `FoldPress` and `fold.svelte.ts` head (still true), `pressItem` (rewritten) and `strip-list.ts` head (still true), `MenuItem` (field added) and `menu-items.ts` head (still true), `MenuList.svelte` head and its badge comment (rewritten), `DepositsView` doc (rewritten), `depositsViewOf` (still true), `boardFilter` (unchanged), `filter-menu.ts` head (still true), `deposit-show.svelte.ts` head (rewritten, line 2 included), `Deposits.svelte` head (rewritten). No `docs/` guide or README other than HELP.md describes the changed behaviour (`grep -rn "ToolButton\|MenuItem" docs/*.md README.md` prints nothing).

Names grepped before and after writing them: `grep -rn "filterSet\|toolClasses\|SEARCH_REVEAL_\|marked_name" src tests config --exclude=local.yml` hits only this step's definitions and uses.

History wording in added comment lines: the grep for before, used to, no longer, still, always has been, always had, as before, previously, the step adds, after this package, a package id or a date over the added lines of `git diff -U0` and the two new files printed a count of `0`.

## Verify 9: list items and sentence length

The new comments and doc comments are read against the standards page: one paragraph per idea, each line wrapped at 100 columns (`awk 'length > 100'` over the changed sources prints only `key-dom.ts:68`, the existing `FOCUSABLE` selector string, and existing eslint directive lines). One sentence runs long: the toolbar paragraph of `Deposits.svelte`'s head comment (lines 45-62), which lists the toolbar's controls in their order as the existing paragraph did, one clause per control; it keeps the list form the existing paragraph had. The dictated `none_shown_hidden` sentence is Axel's wording.

## Wrong or impossible in the brief

- The premise "`parseBoardState` drops values no project offers" holds for the compute facet and slices only (`state.ts:256-261`); ruled by Ruling 1.
- Ruling 2's placement beside `focusSearch` broke the layer rows; corrected by Ruling 3.
- The brief's "Adding one prop as plain props are added gives 529 lines" was a measurement of another build; `ToolButton.svelte` is 512 lines after the split.

## Limitations and sharp edges

- Nothing the step adds is held by a test (no guarded entry covers the toggle, the dot, the saved field or the `/` key, per the brief). The drawn view, the folded item, the `/` key and the focus after `tick()` are proven only by the look at landing.
- The `/` path focuses the `input[data-search]` inside the view's own bar box, `[data-deposit-bar="<tab id>"]` (`Deposits.svelte:345`, `deposit-show.svelte.ts:192-198`), so no other search box on the page is taken.
- If the tab closes between the event and `tick()`, the focus call finds a detached box and does nothing; a second `/` before the bar draws writes `filtersShown: true` again and focuses once more, with no other effect.
- The dot's ring uses `--panel`; on a theme whose pressed fill is close to the accent colour, the ring is what keeps the dot apart. Not seen on screen.
- `.agents/scratch/` holds only the orchestrator's `unused-exports-base.txt`; my case-run program and outputs are removed. Nothing is running.

## The case-run program

`.agents/scratch/o219-caserun/case.config.mts`:

```ts
// Case-run config of step O219: the repository's config with one file and no assertion required.
import { defineConfig } from 'vitest/config';
import base from '../../../vite.config.ts';

export default defineConfig((env) => {
    const resolved = base(env) as Record<string, unknown> & { test: Record<string, unknown> };
    return {
        ...resolved,
        test: {
            ...resolved.test,
            projects: undefined,
            environment: 'node',
            include: ['.agents/scratch/o219-caserun/cases.test.ts'],
            expect: { requireAssertions: false }
        }
    };
});
```

`.agents/scratch/o219-caserun/cases.test.ts`:

```ts
// Case-run program of step O219: prints, for each case of items 3, 7 and 8, what the bar reads as
// set and the tab's saved field. Asserts nothing.
import { it } from 'vitest';
import * as filterMenu from '../../../src/lib/state/boards/board/filter-menu.ts';
import { boardItems } from '../../../src/lib/state/boards/board/items.ts';
import { mapPreset } from '../../../src/lib/state/boards/board/presets.ts';
import { depositsViewOf } from '../../../src/lib/state/system/deposit.svelte.ts';
import { setCatalog, setGlyphs, t } from '../../../src/lib/state/shared/words/text.ts';
import { glyphCatalog } from '../../../src/lib/data/sources/config.ts';
import { render } from 'svelte/server';
import { TIP_KEY, createTipIds } from '../../../src/lib/ui/menu/tip-ids.ts';
import ToolButton from '../../../src/lib/ui/controls/tool-button/ToolButton.svelte';
import {
    CATALOG,
    CONFIG,
    project,
    snapshotOf
} from '../../../tests/state/boards/board/board-fixture.ts';

setCatalog(CATALOG);
setGlyphs(glyphCatalog(CONFIG));
const PRESET = mapPreset(CONFIG);
// c1 and c8 are the user's, c2 is not, so Mine only is offered over all three while a user is marked.
const MIXED = boardItems(snapshotOf([project('c1'), project('c2'), project('c8')]), PRESET);
// c1 alone is the user's, so Mine only is not offered over it.
const OWN = boardItems(snapshotOf([project('c1')]), PRESET);

type Row = { name: string; items: typeof MIXED; named: boolean; hubs: string[]; saved: object };

const ROWS: Row[] = [
    { name: 'nothing saved', items: MIXED, named: true, hubs: [], saved: {} },
    { name: 'search "deep"', items: MIXED, named: true, hubs: [], saved: { search: 'deep' } },
    { name: 'search cleared', items: MIXED, named: true, hubs: [], saved: { search: '' } },
    { name: 'search of spaces', items: MIXED, named: true, hubs: [], saved: { search: '   ' } },
    { name: 'stale on', items: MIXED, named: true, hubs: [], saved: { stale: true } },
    { name: 'deadline on', items: MIXED, named: true, hubs: [], saved: { dated: true } },
    { name: 'waiting on', items: MIXED, named: true, hubs: [], saved: { waiting: true } },
    { name: 'Mine only on, offered', items: MIXED, named: true, hubs: [], saved: { mine: true } },
    { name: 'Mine only on, not offered (all mine)', items: OWN, named: true, hubs: [], saved: { mine: true } },
    { name: 'Mine only on, not offered (no user)', items: MIXED, named: false, hubs: [], saved: { mine: true } },
    { name: 'one tier value included', items: MIXED, named: true, hubs: [], saved: { filters: { tier: ['research'] } } },
    { name: 'one tier value excluded', items: MIXED, named: true, hubs: [], saved: { excluded: { tier: ['research'] } } },
    { name: 'a compute value no deposit offers', items: MIXED, named: true, hubs: [], saved: { filters: { compute: ['utwente'] } } },
    { name: 'a slice no deposit holds', items: MIXED, named: true, hubs: [], saved: { filters: { slice: ['nowhere'] } } },
    { name: 'a tier value no deposit offers', items: MIXED, named: true, hubs: [], saved: { filters: { tier: ['nosuchtier'] } } },
    { name: 'a role value, its group not drawn (no user)', items: MIXED, named: false, hubs: [], saved: { filters: { role: ['lead'] } } },
    { name: 'a role value, its group drawn', items: MIXED, named: true, hubs: [], saved: { filters: { role: ['lead'] } } },
    { name: 'a hub value, its group not drawn (one hub)', items: MIXED, named: true, hubs: [], saved: { filters: { hub: ['lab'] } } }
];

it('prints the set value of each case', () => {
    const set = (filterMenu as Record<string, unknown>).filterSet as
        | ((filter: filterMenu.BoardFilter) => boolean)
        | undefined;
    for (const row of ROWS) {
        const saved = { mine: false, ...row.saved };
        const filter = filterMenu.boardFilter(row.items, PRESET, row.named, row.hubs, saved, 30);
        const held = filter.held;
        const picks = filter.groups.flatMap((group) =>
            group.items
                .filter((one) => one.active || one.excluded)
                .map((one) => `${group.id}:${one.id}:${one.active ? 'in' : 'out'}`)
        );
        console.log(
            [
                `CASE ${row.name}:`,
                `search=${JSON.stringify(held.search)}`,
                `stale=${String(held.stale)} dated=${String(held.dated)}`,
                `waiting=${String(held.waiting)}`,
                `mine=${String(held.mine)} mineApplied=${String(filter.mine && held.mine)}`,
                `filters=${JSON.stringify(held.filters)} excluded=${JSON.stringify(held.excluded)}`,
                `groupPicks=${JSON.stringify(picks)}`,
                `shown=${String(filter.shown.length)}/${String(row.items.length)}`,
                `filterSet=${set === undefined ? 'absent' : String(set(filter))}`
            ].join(' ')
        );
    }
});

it('prints the ruled tier case, bar hidden', () => {
    const saved = { mine: false, filters: { tier: ['nosuchtier'] } };
    const filter = filterMenu.boardFilter(MIXED, PRESET, true, [], saved, 30);
    const view = depositsViewOf({ filter: saved });
    const sentence = view.filtersShown ? t('deposits.none_shown') : t('deposits.none_shown_hidden');
    const set = (filterMenu as Record<string, unknown>).filterSet as
        | ((one: filterMenu.BoardFilter) => boolean)
        | undefined;
    console.log(
        `CASE a saved tier value no deposit holds, bar hidden: filtersShown=${String(view.filtersShown)} filterSet=${set === undefined ? 'absent' : String(set(filter))} shown=${String(filter.shown.length)}/${String(MIXED.length)} sentence=${JSON.stringify(sentence)}`
    );
});

it('prints a marked and an unmarked tool button as rendered', () => {
    for (const mark of [t('deposits.filters_set'), '', undefined]) {
        const props = {
            label: t('deposits.toggle_filters'),
            glyph: 'sliders',
            bare: true,
            pressed: false,
            onclick: () => undefined,
            ...(mark === undefined ? {} : { mark })
        };
        const context = new Map<unknown, unknown>([[TIP_KEY, createTipIds()]]);
        const { body } = render(ToolButton, { props, context });
        const label = /aria-label="([^"]*)"/.exec(body)?.[1] ?? 'none';
        console.log(
            `CASE button mark=${JSON.stringify(mark)}: aria-label=${JSON.stringify(label)} dot=${String(body.includes('class="dot'))} pressed=${/aria-pressed="([^"]*)"/.exec(body)?.[1] ?? 'none'} class=${JSON.stringify(/<button[^>]*class="([^"]*)"/.exec(body)?.[1] ?? 'none')}`
        );
    }
});

it('prints the saved field of each tab state', () => {
    const states: [string, unknown][] = [
        ['no filtersShown field', { chosen: 'c1' }],
        ['filtersShown true', { filtersShown: true }],
        ['filtersShown false', { filtersShown: false }],
        ['filtersShown not a boolean', { filtersShown: 'yes' }],
        ['state not a map', null]
    ];
    for (const [name, state] of states) {
        const view = depositsViewOf(state) as Record<string, unknown>;
        console.log(
            `CASE ${name}: filtersShown=${'filtersShown' in view ? JSON.stringify(view.filtersShown) : 'absent'}`
        );
    }
});
```

The rows of `ROWS` are written one per line here; in the file prettier's layout split the longer ones over several lines, with the same values.

## Repair round 1

All five rulings of `agents/briefs/O219-round-1.md` are done; nothing of the round is left undone. Three sentences of the sections above describe the code before this round and are replaced by rulings 1 and 4 below: in "Judgment calls", the last sentence of the item 10 bullet (the search box found with `node.closest('section')`), the bullet saying the separator is read by `ToolButton.svelte:64` and `MenuList.svelte:81` (both now call `markedName`), and the bullet saying the dot's rule is written again in `MenuList.svelte` (`.mark`, now removed). The line counts of the "Files" section are superseded by the table at the end of this section.

### Ruling 1: the dot and the spoken name written once

- `src/lib/ui/controls/tool-button/MarkDot.svelte` (new, 28 lines) draws `<span class="dot" aria-hidden="true"></span>` and holds the one `.dot` rule (`MarkDot.svelte:16-27`): 6 px scaled by `--text-scale`, top -1 px, right -1 px, `var(--accent)`, ring `0 0 0 1px var(--panel)`, no pointer; the values are the ones `ToolFace.svelte` and `MenuList.svelte` each held.
- `src/lib/ui/controls/tool-button/marked-name.ts` (new, 11 lines) holds `markedName(label, mark)`, which returns `t('ui.marked_name', label, mark)` (`marked-name.ts:9-11`). The function is in a file of its own because the type-aware lint cannot resolve a function exported from a component's `<script module>`: with `markedName` exported from `MarkDot.svelte`, `npx eslint` printed `ToolButton.svelte 64:11 error Unsafe assignment of an error typed value` and `MenuList.svelte 82:31 error Unsafe call of a type that could not be resolved` (4 errors); the round brief allows two files for this case.
- `ToolFace.svelte:17` imports `MarkDot` and draws it at `ToolFace.svelte:53` inside the `.marked` box; its own `.dot` rule is gone. `.marked` (position relative, the dot's box) and the small button's `margin-block: -1px` stay.
- `MenuList.svelte:41-42` imports `MarkDot` and `markedName`; it draws `<MarkDot />` at `MenuList.svelte:111` (glyph) and `:118` (picture) inside `.lead`, whose `position: relative` stays (`MenuList.svelte:376-379`); its `.mark` rule and its import of `t` are gone. `spoken(item)` calls `markedName` (`MenuList.svelte:84`).
- `ToolButton.svelte:18` imports `markedName` and `ToolButton.svelte:64` reads `const spoken = $derived(mark === '' ? label : markedName(label, mark));`; its import of `t` is gone.
- Runs: `grep -rn "box-shadow: 0 0 0 1px var(--panel)" src/lib/ui` prints one line, `src/lib/ui/controls/tool-button/MarkDot.svelte:25`. `grep -rn "ui.marked_name" src` prints one line, `src/lib/ui/controls/tool-button/marked-name.ts:10`. The case-run program's button rows (below) print the same three lines as before the round: `aria-label="Toggle Filters, filters set" dot=true` for the marked button, `aria-label="Toggle Filters" dot=false` for `mark=""` and for no `mark`, the class `"tool compact bare svelte-1p9dlh"` on all three.
- What a reader sees or hears is not changed: the rule's values are the same, the dot sits in the same positioned box, and the name is the same catalog line. The menu row's dot was not rendered in a run (it needs bits-ui's menu context); that it is unchanged rests on reading `MenuList.svelte` and `MarkDot.svelte`.

### Ruling 2: `filterSet`'s doc comment

`src/lib/state/boards/board/filter-menu.ts:326-327` now ends: "Mine only drawn on where it is not applied, and a search box holding only spaces, narrow nothing and leave this false." The false sentence "A bar shown with this false draws every control unset." is gone. The case-run rows show both cases the sentence names: `CASE Mine only on, not offered (all mine): ... mine=true mineApplied=false ... filterSet=false`, `CASE Mine only on, not offered (no user): ... mine=true mineApplied=false ... filterSet=false`, `CASE search of spaces: search="   " ... filterSet=false`.

### Ruling 3: the `mark` prop's example

`src/lib/ui/controls/tool-button/tool-button.ts:38-41` now reads: "The words a screen reader hears for a mark on the button, such as a filter in force whether its bar is shown or hidden: while they are not empty the button draws a dot at the top right of its glyph (MarkDot.svelte) and its accessible name is its label followed by these words (marked-name.ts). The tooltip stays the label. Empty or omitted, the button has no mark." The case-run row `CASE a saved tier value no deposit holds, bar hidden: filtersShown=false filterSet=true` and `Deposits.svelte:389` (`mark={show.set() ? t('deposits.filters_set') : ''}`, no condition on `filtersShown`) show the mark is set whether the bar is shown or hidden.

### Ruling 4: the search box found through the view's own bar box

- `Deposits.svelte:345-353`: the `filter` snippet draws `<div class="bar" data-deposit-bar={instance.id}>` around `BoardBar`. The mark `data-deposit-bar` is the view's, and its value is the tab's id, the same `instance.id` the list's box carries as `data-instance` (`Deposits.svelte:423`). The box draws no box of its own, `.bar { display: contents; }` (`Deposits.svelte:512-516`), so `BoardBar` lies in Pane's bar row as it did unwrapped.
- `deposit-show.svelte.ts:192-198`: after `tick()`, the listener reads the tab's id from its own node, `CSS.escape(node.dataset.instance ?? '')`, and takes `document.querySelector<HTMLInputElement>(`[data-deposit-bar="${tab}"] input[data-search]`)`, then focuses and selects it. No element of `Pane.svelte` is used. The doc comment (`deposit-show.svelte.ts:183-188`) says this. The lookup by `data-instance`-style id over the document is the form `src/lib/views/shared/explorer/tree/ShowPath.svelte:103` already uses.
- Runs: `grep -rn "closest('section')" src/lib/views/boards/deposits/` prints nothing (exit 1). `grep -rn "data-deposit-bar" src` prints `Deposits.svelte:345`, `deposit-show.svelte.ts:186` (comment) and `deposit-show.svelte.ts:195`. `npm run check` passes (below).
- Not verified in a running page: the launch rules start no page, browser or scratch server, so `/` with the bar hidden was not pressed in a live tab. That the search box of the shown tab alone is taken rests on reading the two files: the id is the tab's own, and a second Deposits tab carries a different id. If one tab instance were drawn in two places at once, the first in document order would be taken; the codebase's `ShowPath.svelte:103` relies on the same uniqueness of a tab's id.

### Ruling 5: the count in the report

The judgment-call bullet now reads "dropping seven destructured props used only by them (`active`, `small`, `warning`, `fill`, `plain`, `joined`, `cut`)". Run: `git diff be9d0960a -- src/lib/ui/controls/tool-button/ToolButton.svelte | grep "^[-+] "` shows the seven removed lines `-        active = false,`, `-        small = false,`, `-        warning = false,`, `-        fill,`, `-        plain = false,`, `-        joined = false,`, `-        cut = false,`.

### Checks after the last edit, as printed

1. Over the 19 changed source and config files of the step (`git status --short -uall`, paths under `src/` and `config/`): `npx prettier --check`: `All matched files use Prettier code style!`, exit 0. `npx eslint` over the `src/` ones: no output, `eslint exit 0`.
2. The ASCII gate (`LC_ALL=C perl -ne ...` of the rules file over the same 19 files): no output, exit 0.
3. `npm run check`: `COMPLETED 4791 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`.
4. The six tree-check files, first run at the default timeout: `Test Files  2 failed | 4 passed (6)`, `Tests  2 failed | 39 passed (41)`, the failures 5000 ms timeouts (`history.test.ts` at "names no package id, date or session in any comment" among them). A second run at the default timeout timed out in five tests (`Error: Test timed out in 5000ms.` for boundaries, size, catalog-file-keys, comment-width and history). Rerun of all six with `--testTimeout=60000`: `Test Files  6 passed (6)`, `Tests  41 passed (41)`. `sh utils/tree/folder-check.sh`: no output, `folder exit 0`.
5. `npx vitest run tests/state/boards/board/exclude.test.ts tests/state/boards/board/board-new-project.test.ts tests/state/boards/board/board-rules.test.ts tests/state/boards/board/board-views.test.ts tests/state/boards/board/hub-facets.test.ts tests/state/boards/board/items.test.ts tests/state/system/deposit-route.test.ts`: `Test Files  7 passed (7)`, `Tests  191 passed (191)`. No test file under `tests/` names `MarkDot`, `marked-name`, `ToolFace`, `MenuList`, `deposit-show` or `deposits/Deposits` (`grep -rlnF` on each); `ToolButton` is named only by `tests/checks/tree/boundaries.test.ts` and `allow-styling.ts`, run in 4. G108 not run: `workbench-keys.svelte.ts` is unchanged.
6. `sh utils/unused-exports.sh`: 330 lines, `diff` with `.agents/scratch/unused-exports-base.txt` prints nothing, exit 0.
7. The case-run program, recreated from the source above under `.agents/scratch/o219-caserun/` and run with `npx vitest run --config .agents/scratch/o219-caserun/case.config.mts --reporter=verbose`: `Tests  4 passed (4)`. Its button rows:

```
CASE button mark="filters set": aria-label="Toggle Filters, filters set" dot=true pressed=false class="tool compact bare svelte-1p9dlh"
CASE button mark="": aria-label="Toggle Filters" dot=false pressed=false class="tool compact bare svelte-1p9dlh"
CASE button mark=undefined: aria-label="Toggle Filters" dot=false pressed=false class="tool compact bare svelte-1p9dlh"
```

Its other rows print the same values as the "Cases" section (each `filterSet` the same, the tier case `filtersShown=false filterSet=true shown=0/3`, the five saved-field rows `false`, `true`, `false`, `false`, `false`). The folder is removed; `.agents/scratch/` holds only `unused-exports-base.txt`.

8. Verify 8 grep: 29 hits, each read; the hits in this round's files are the Deposits head comment, toolbar, Pane and empty-sentence lines and the `deposit-show.svelte.ts` comments and code, none made false by the round. History words on the added lines (`git diff be9d0960a -U0 -- src`, added lines, and the two new files): none. Comment width: the only added lines over 100 columns are the two `eslint-disable-next-line` directives of `ToolFace.svelte` from the build, which `comment-width.test.ts` passes.

### Files of the round, with line counts (`wc -l`)

| File | Lines |
| --- | --- |
| `src/lib/ui/controls/tool-button/MarkDot.svelte` (new) | 28 |
| `src/lib/ui/controls/tool-button/marked-name.ts` (new) | 11 |
| `src/lib/ui/controls/tool-button/ToolFace.svelte` | 91 |
| `src/lib/ui/controls/tool-button/ToolButton.svelte` | 512 |
| `src/lib/ui/controls/tool-button/tool-button.ts` | 205 |
| `src/lib/ui/menu/MenuList.svelte` | 448 |
| `src/lib/state/boards/board/filter-menu.ts` | 519 |
| `src/lib/views/boards/deposits/Deposits.svelte` | 518 |
| `src/lib/views/boards/deposits/deposit-show.svelte.ts` | 216 |

`src/lib/ui/controls/tool-button/` holds 6 items (`ls | wc -l`).
