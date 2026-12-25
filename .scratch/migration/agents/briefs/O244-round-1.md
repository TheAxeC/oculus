# O244, repair round 1

You work in the worktree `.agents/worktrees/migration-O244`, under the rules file and the brief `O244.md`, which stand except where a ruling below changes them. The review is `.scratch/migration/agents/reviews/O244-refuter.md`; read it whole. Before any change, run each case C24 to C36 on the tree as it stands and note the result.

The review found the tags right. What this round repairs is the writing of rows.

## The rulings

1. **Spec 1 and 2, rows written into a `project.yml` (item 7).** A write of a list of rows changes the rows that differ and no other byte of the file. It holds for every field of the manifest whose type is `rows` or `metalist`, at the top or under a parent (`code_availability.anonymize` is one), since both go through the same functions.
   - A list that holds rows is merged row by row, as the entry writer merges one (`mergeValue` of `src/lib/server/edit/entry-edit/merge.ts`): a row that is the same keeps its bytes, a changed row changes in the value that differs, a removed row takes its own lines, a new row is written in the form of the rows beside it. This covers rows on one line, rows over several lines, and a list between brackets.
   - A field that holds no row (`[]`, nothing after the colon, or a text, as C20's file) becomes the block list a new field of rows gets, under its key. A comment on the key's line stays on the key's line.
   - A field that is not in the file, under a parent that is or is not there, is written the same way, in a parent between braces as a list between brackets. Today a first row of Anonymize is refused as a value that does not fit on one line; that is this same defect.
   - Clearing the field, its undo and the change records work as they do now, `removed` with the place in the text the write left. The write as a whole is still read back and compared before it reaches the disk, and a write of several fields is one write.
   - How the two writers share the merge is yours, inside the layer rules (`tests/checks/tree/layer-rows.ts`); there is one merge of rows in the code, not two.
2. **Spec 3, an entry written between braces (item 7, C21).** `mergeFlowMap` changes only what differs, comments and layout included, for every value it meets.
   - A field that is a map with keys is merged into that map, and a list of rows into that list, in place, whichever way each is written. A list of texts is written as the base writes it.
   - A field taken out goes with its comma and with a comment that stands after it on its own line. Every other comment stays, and stays beside the field it stood beside: a comment line above the next field, and the comment after the field before. A field that has its lines to itself takes those lines.
   - A new field goes after the last one. In a map over several lines it stands on a line of its own at their indentation, after the last field's comment.
   - The same holds for a row in a list between brackets.
3. **Proof 1 and 2 (the test rule of `spec.md`).** Rows in the existing tables, one per input that gives a different outcome: `tests/server/edit/writes-collection.test.ts`, 'writing the fields an entry editor posts', for an entry between braces; `tests/server/edit/writes.test.ts` for a manifest that holds rows already, with the comments; `tests/routes/edit/undo/undo.test.ts` for a row changed and a row removed, taken back. The Code and Test lines of G8 and G9 in the guarded list already name these files, so name in the report whether each line still says what is true; the ledger itself is not yours to edit.
4. **Standards 1.** The head comment of `merge.ts` is true again after ruling 2; read each of its sentences against the code and say so, or rewrite it. The comment of `applyEntryField` follows the code.
5. **Behaviour 1, Enter in an empty Tags box (item 6).** In a field of free words, the list under an empty box has no row under the cursor (`start: -1` in `wordRows`), so a second Enter adds nothing. The arrow keys move into it as they do from -1 now. A field that picks from given choices, `waiting-on` among them, stays as it is.
6. **Behaviour 2, the undo of a save over `tags: [2025]` (item 7, C6).** The undo writes the old list back, the number a number again. A list of plain values that a file held (texts, numbers, flags) is a value a change record may carry and a write may put back. What a form posts is still held to texts by `coerce`.
7. **The four red tree checks.** They come from main and are repaired with this step. `.scratch/migration/agents/briefs/O244-round-1-tree-checks.patch` is the repair: apply it with `patch -p1` from the worktree's root, check that the moved test `tests/state/system/config/board-words.test.ts` stands there alone and no `.orig` or `.rej` file is left, and read it whole. It takes the palette rule out of `catalog/options.ts` into `src/lib/data/sources/config/sections/palette.ts`, moves the one test, and rewraps nine comments. It is yours from then on: whatever is wrong in it, put right. No allow list and no limit changes. The diagrams and pages that name a moved function follow.

What the review declined to judge needs nothing of you. The undo of a cleared field of a one-line entry puts its value back at the end of the entry; that stays, since the value is right and the record holds no place for it.

## Cases

Each edit goes through the write function the form's Save reaches, and the whole file is compared.

- C24. `meta` of `- label: Engine` / `value: Godot` over two lines each, a key after it: one value changed, a row added, a row removed. Written; only those lines differ.
- C25. `meta: [{ label: Engine, value: Godot }] # note`: one value changed, a row added, a row removed. Written between the brackets; the comment stays.
- C26. `meta: []`, `meta:`, `meta: # none yet`, `meta: [] # none yet` and `meta: Engine # old`: one row saved. A block list under `meta:`, the comment on the key's line.
- C27. Three one-line rows, the first with `# why A` after it, a line `# about C` above the second and `# why C` after it: only the third changed. One line of the file differs.
- C28. One row with `# why A` after it, a second added: `# why A` still stands on the first.
- C29. The rows of C27, the second taken out: `# why A` stays on the first row, and the third row is as it was.
- C30. The undo of C24, C27's change and C29: the values are the old ones, and the bytes of the rows no write touched are as they were.
- C31. `code_availability` absent, as a block without `anonymize`, between braces without it, and with rows, commented: a row added and, where there are rows, one changed. Written, the comments kept.
- C32. `{ key: main, title: M, repository: { url: "https://x.org/m", # the remote` / `visibility: private, description: "a, b" } }`: `visibility` set to `public`. One word of the file differs.
- C33. An entry between braces over the lines `key: a, # the key` / `title: T, # the title` / `# about note` / `note: n # the note`: each of `title` and `note` taken out in turn, and a field added. The comments of the fields that stay are beside them, and the file reads back.
- C34. An entry between braces on one line: a field added, a first, a middle and a last one taken out, `tags` changed, `meta` added, and one row of a `meta` over several lines with comments changed. Only that field's bytes differ.
- C35. `tags: [2025]`, `x` added and saved, then undone: `tags: [2025]`.
- C36. The Tags box: `ECG`, Enter, Enter: one tag. An arrow key, then Enter: the first tag in use. The `waiting-on` box, empty, Enter: as before the round.

## Paths this round adds

- `src/lib/server/core/files/yaml/`, `src/lib/server/edit/entry-edit/`, `src/lib/server/edit/writes/`
- `src/lib/ui/forms/choice/choices.ts`
- `tests/server/edit/writes-collection.test.ts`, `tests/server/edit/writes.test.ts`, `tests/routes/edit/undo/undo.test.ts`, and the test of `choices.ts` where one stands
- the paths of the patch of ruling 7

## Verify and report

The checks of the brief's "Verify before you report", once, after the last change, with the test files of the files this round changed added, `tests/server/edit`, `tests/routes/edit`, `tests/data/sources/config` and `tests/state/system` among them. `tests/checks/source` and `tests/checks/tree` pass whole. Test files alone are run while you work, never `npm run test:quick`. No git command that changes state, and git's push in no command. No code is broken or taken out to see a test fail. No process of yours is left running. A script written for the round's runs is a scratch file outside the repository, named in the report, and only prints or writes to temporary folders.

A shortcut is a finding: a shape of rows that is still refused, or a comment that is still lost, is repaired before the report, or handed back with the run that proves it cannot be built as written.

Add a section "Repair round 1" to `.scratch/migration/agents/reviews/O244-report.md`: anything not done first; the first run and the last run of C24 to C36; a DONE / NOT DONE table of the seven rulings and the checks, with the output as printed; the files changed; every judgment call; every visible change with before and after; the sentences of head comments and documents, true or rewritten; the number of runs of the last round of checks.
