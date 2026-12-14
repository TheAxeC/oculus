# O219, repair round 1

The review of the step is `.scratch/migration/agents/reviews/O219-refuter.md`. Every item of the brief holds and every case is met. These five findings are closed in this round, each by the change its ruling names. The brief, the rules file and the cases ruling `agents/briefs/O219-cases.md` still govern every line.

1. **Standards 1, the dot and the spoken name written twice.** The dot's style is written once, in one small component under `src/lib/ui/controls/tool-button/`. `ToolFace.svelte` and `MenuList.svelte` both draw that component, and neither keeps its own copy of the rule. The spoken name of a marked control (`t('ui.marked_name', label, mark)`) is composed by one function beside it, which `ToolButton.svelte` and `MenuList.svelte` both call. Nothing a reader sees or hears changes: the dot keeps its size, colour, ring and place, and the name stays "Toggle Filters, filters set".
2. **Standards 2, a false sentence in `filterSet`'s doc comment** (`src/lib/state/boards/board/filter-menu.ts:326`, "A bar shown with this false draws every control unset."). The sentence is rewritten to be true or removed. `filterSet` is false while the bar draws Mine only pressed where it is not offered, and while the search box holds only spaces.
3. **Standards 3, the `mark` prop's example** (`src/lib/ui/controls/tool-button/tool-button.ts:38-39`). The example is reworded so it no longer says the mark is only for a hidden bar. The Deposits button is marked whether its bar is shown or hidden.
4. **Standards 4, the search box found through Pane's root element** (`src/lib/views/boards/deposits/deposit-show.svelte.ts:192-194`, `node.closest('section')`). The listener finds the search box through an element the Deposits view draws itself in its `filter` snippet (`Deposits.svelte:343`), named by a mark the view owns. It never goes through the element `Pane.svelte` uses as its root. The behaviour stays the same: `/` with the bar hidden shows the bar and puts the cursor in its search box, in the shown tab only.
5. **Proof, a count in the report.** The judgment-call paragraph says "dropping six destructured props". The diff drops seven (`active`, `small`, `warning`, `fill`, `plain`, `joined`, `cut`), so the report is corrected to seven.

## Paths this round writes

- `src/lib/ui/controls/tool-button/` one new file, the dot component and the spoken-name function, or two when the function is not in the component's file
- `src/lib/ui/controls/tool-button/ToolFace.svelte`
- `src/lib/ui/controls/tool-button/ToolButton.svelte`
- `src/lib/ui/controls/tool-button/tool-button.ts`
- `src/lib/ui/menu/MenuList.svelte`
- `src/lib/state/boards/board/filter-menu.ts`
- `src/lib/views/boards/deposits/Deposits.svelte`
- `src/lib/views/boards/deposits/deposit-show.svelte.ts`
- `.scratch/migration/agents/reviews/O219-report.md`

The paths the brief already lists stay open to this round only where a ruling above reaches them.

## Verify, after the last edit

Every check of the brief's "Verify before you report" is run again over the files the step changes, and the case-run program's button rows are run again. Each line quoted is from a run taken after the round's last edit. A test that times out at 5000 ms under load is run again with `--testTimeout=60000`, and both runs are quoted.

## Report

Append a section "Repair round 1" to `.scratch/migration/agents/reviews/O219-report.md`. It holds:
- each of the five rulings, with what changed, its `file:line`, and the run that shows it;
- the checks' output as printed;
- the files with line counts.

Then correct the count of ruling 5 in place.
