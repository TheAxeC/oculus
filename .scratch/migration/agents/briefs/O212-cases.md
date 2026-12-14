# O212, ruling on the first run's hand-back (round 0)

The builder's first run (`agents/reviews/O212-report.md`) found that item 5 and case 12 name Branches and Worktrees as rename rows, and that the brief lists four `field` rows where the tree has ten (`grep -rn "{#snippet field()}" src`: 10 lines in 8 files). Both reproduce: `grep -c -i "renam"` prints 0 for `Branches.svelte` and `Worktrees.svelte`, whose field rows are the New branch and New worktree forms with their label drawn beside the field.

## Ruling (option A)

1. Item 5 and case 12 read: the field starts at the x where the row's name starts in every row whose field takes the name's place, the rows given an empty `label`: the Files view's rename and new-name rows, the Sessions view's workspace rename row, and the Run and Debug view's Watch rows (editing an expression and adding one), Variables rows (setting a value) and Breakpoints rows (a condition and a new function breakpoint). `TreeItem` tells such a row by its empty label; no prop is added for it.
2. A row that draws its label beside its field (New branch, New worktree, the Sessions details' title fact) keeps its label and its field where they are on the base; only its icon box changes, as items 1 and 2 say.
3. Case 12 names the rows of point 1 in place of "a branch and a worktree"; case 17 covers them too; the report's before-and-after names each view and state, the Run and Debug view's sections included.
4. Decision 2 (case 10): `src/lib/views/shared/explorer/tree/Tree.svelte` joins the write list. Its `.arrowless` rule sets a custom property of the row's own that the split row's styles read under `body.rice` to centre a file icon's `3ch` box on the 16 px arrow slot. No container style query is used.
5. Item 3: `src/lib/ui/tree/item-props.ts` joins the write list for one optional prop that `NameInput` passes to ask for the new file's empty icon box, passed on to `RowIcon`.

Everything else in the brief stands. Go on with the build from item 4.
