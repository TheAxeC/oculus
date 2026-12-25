# Step O244 refuter report (on .agents/worktrees/migration-O244, base 859fcff77)

What needs a repair, in short:
- The form's save of `meta` is refused for most ways YAML can write the key, and drops row comments (Spec 1 and 2).
- The changed entry writer now loses comments that the base kept (Spec 3).
- No test covers either path (Proof 1 and 2).

Everything about tags holds: the card line, the board, the press, the filter, the suggestions and `match:`.

## Verification (rerun by the reviewer)

```
npm run diagrams, npm run docs:palette: not run (they write files); see "Declined to judge"

npx vitest run --maxWorkers=3 --reporter=dot tests/data/{snapshot,shapes,hubs,sources/config} tests/state/{boards,forms,client,life,shared,workbench/navigation} tests/ui/forms
 Test Files  1 failed | 70 passed (71)
      Tests  6 failed | 1400 passed (1406)        (all six: "Test timed out in 5000ms", hub-portfolio.test.ts)

npx vitest run --maxWorkers=3 --reporter=dot tests/server/edit tests/routes/edit tests/views tests/shell/rail
 Test Files  1 failed | 62 passed (63)
      Tests  1 failed | 640 passed (641)          ("Test timed out in 5000ms", undo/config-save.test.ts)

those two files alone, --testTimeout 180000 --hookTimeout 180000
 Test Files  2 passed (2)
      Tests  35 passed (35)

npx vitest run --maxWorkers=3 --reporter=dot tests/checks/{config,source,tree,look,imports,diagrams}
 Test Files  9 failed | 13 passed (22)
      Tests  18 failed | 324 passed | 9 skipped (351)

the same with --testTimeout 180000 --hookTimeout 180000
 Test Files  2 failed | 20 passed (22)
      Tests  4 failed | 338 passed | 9 skipped (351)
 FAIL comment-width.test.ts "ends by the hundredth column everywhere under src, tests and utils" (9 lines in 7 files)
 FAIL size.test.ts, three: options.ts is 914 lines (twice); tests/state/system/settings holds 11 items

cmp of those 7 files with .agents/worktrees/O244-base: same, each
diff -rq tests/state/system/settings <base>: no difference

npx prettier --check --ignore-unknown <changed files>     All matched files use Prettier code style!
npx eslint --no-error-on-unmatched-pattern <changed .ts, .svelte>     no output, exit 0
npm run check     COMPLETED 5043 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
ASCII gate over the changed files (the .svg files left out)     nothing printed
sh utils/unused-exports.sh | wc -l     322; diff with the base's unused-exports.txt: nothing printed

the report's case-run program, its five files copied to my scratch folder with absolute paths
 Test Files  1 passed (1)
      Tests  3 passed (3)
```

The four reds are the base's own, as the builder says. The case-run program printed what the report's table gives.

My own programs only print and write to temporary folders. They are in /private/tmp/claude-502/s/471948046643/scratchpad/o244-review:
- `w.mts` and `r.mts`: `setEntryFields`, run on the base and on the worktree.
- `u.run.ts` and `t.run.ts`: the write route and the undo.
- `m.run.ts`: the list box, the filter and the tab state. It printed every line; vitest then marks it failed because it asserts nothing.

## Verdicts

Items:

- 1: holds. `tags.ts` is read by `normalise.ts`, `takes.ts`, `items.ts`, `facets.ts`, `tag-board.ts`, `collection/index.ts` and `schema.ts`; runs C3, C6, C7, C10.
- 2: holds. `CardLinks.svelte`, the kind `TAGS` after `datasets`, with the glyph, cut, control and `PressBox` of its neighbours; runs C1, C4, C5.
- 3: holds. `tag-board.ts`, `Projects.svelte`, `tagOpener`; runs C1, C2, C12, C14, C22.
- 4: holds. `EntryTags.svelte`, `freeTags`. The entry card has no press on its own box (the only presses are its buttons), so a tag opens the board alone. Each tag is a `ToolButton`, reached and pressed by keyboard as its neighbours are.
- 5: holds. Runs C7 to C11, and my run of picks of `__none__`, ` __none__`, `ecg` and `gone`. The tag `__none__` and the value for none stay apart, also when listed at 0.
- 6: holds. Runs C15, C16. `MultiSelect` without `same` lists, moves and takes as before. One side effect is Behaviour 1.
- 7: violated, Spec 1 and Spec 2. The model, page, search, form values and refusals hold.
- 8: violated, Standards 1 (one head comment). The other sentences I read hold.

Cases:

- C1: met, run. C2: met, run. C3: met, run. C4: met, run. C5: met, run. C6: met, run (its undo: Behaviour 2).
- C7: met, run and `hub-facets.test.ts`.
- C8: met, run and `exclude.test.ts`.
- C9: met. The Map by run; Present and Deposits by reading `filter.svelte.ts` and `deposit-show.svelte.ts`, which pass the same `tagWords`.
- C10: met, run. C11: met, run and `board-rules.test.ts`. C12: met, run. C13: met, run. C14: met, run. C15: met, run. C16: met, run. C17: met, run.
- C18: partial. It works for one-line rows in a block list without comments. Missing: the other ways to write `meta`, and row comments. Spec 1, Spec 2.
- C19: met, run and `writes.test.ts`. C20: met, run.
- C21: partial. The values are right on every shape I ran. Missing: comments and quoting in a one-line row. Spec 3.
- C22: met, run. C23: met, run and `exclude.test.ts`.

## 1. Spec

1. src/lib/server/edit/writes/manifest.ts:210-212: "`if (type === METALIST) { ... return rowsValue(raw, catalog, wrong, METALIST_KEYS); }`"
   - What is wrong: the value goes to `setFields`, whose metalist branch (`core/files/yaml/yaml-edit.ts:218`, unchanged by the step) writes a top-level list correctly only over a block list of one-line rows. Item 7 asks that the write of a manifest takes a metalist.
   - Failure scenario: each of these files is valid or empty `meta`. An edit or an added row was refused in my run with `the edit did not verify; nothing was written`:
     - rows as blocks, followed by another key: `meta:` / `  - label: Engine` / `    value: Godot` / `year: 2026`
     - `meta: [{ label: Engine, value: Godot }]`
     - `meta: []`
     - `meta:` with nothing after it
     - `meta: Engine`, the file of C20
   - The reader sees the rows in the form, edits one and can never save it. Only clearing the field works (run on block rows).
   - Verdict: item 7 violated, C18 partial.

2. src/lib/server/edit/writes/manifest.ts:210-212, the same hunk.
   - What is wrong: the whole list is written again, so comments on and between the rows are lost, and one can end up on another row. The brief says "The file keeps its comments and the order of its other keys".
   - Failure scenario, both run through the route:
     - `- { label: A, value: B }  # why A`, a comment line `# about C`, `- { label: C, value: D }  # why C`, `- { label: E, value: F }`; only E edited: all three comments are gone, and undo does not bring them back.
     - `- { label: A, value: B }  # why A`, a row C added: the file reads `- { label: A, value: "B" }` / `- { label: C, value: "D" }  # why A`, so A's comment now stands on C.
   - The report's C18 row says "its two comments ... as they were"; its input has no comment inside `meta`.
   - Verdict: item 7 violated, C18 partial.

3. src/lib/server/edit/entry-edit/merge.ts:383-391: "`return flow ? between() : removeField(text, pair);`" and "`if (flow && (pair === undefined || isMetalist(wanted) || isBlockMap(wanted))) return between();`"
   - Is the change right? The direction is, since C21 cannot be met without it. It never wrote a wrong value in my runs: 50 inputs, among them trailing comments, rows over several lines, quoted keys, nested maps, anchors, aliases, merge keys, lone keys, values with braces, commas or line breaks, CRLF, and an emptied field. `settled` parses the result again and refuses a mismatch. But it is the writer of every collection, and three edits that the base wrote cleanly now lose text that is not the field's:
     - a. A map field already in the row. Input `{ key: main, title: M, repository: { url: "https://x.org/m", # the remote` / `visibility: private, description: "a, b" } }`, `visibility` set to `public`. Base: only the word changes. Worktree: `repository: {"url":"https://x.org/m","visibility":"public","description":"a, b"}`, the comment and layout gone. `repository` of hubs.yml is such a field. `isBlockMap(wanted)` sends it to `between()`, which writes JSON, although `mergeValue` merges it in place.
     - b. The last field removed from a row over several lines. Input `key: a, # the key` / `title: T # the title` / `}`, `title` cleared. Base: `key: a, # the key`. Worktree: `key: a # the title`: the key's comment is lost and the removed field's comment now describes the key.
     - c. A middle field removed: a comment line above the next field (`# about note`) is cut with it. The base keeps it.
   - Also: editing one row of a one-line entry's `meta` that runs over several lines drops every row's comment. The base refused that edit.
   - Undo of a cleared field in a one-line row puts the value back at the end of the row in JSON form; the values are right, the place and quoting are not.
   - Verdict: C21 partial; against G8, "every other byte kept".

## 2. Proof

1. O244-report.md, "Judgment calls" 1: "A comment beside such a row, or a row over several lines, was read in the code (only the bytes of the field are cut or added) and not run."
   - What is wrong: the claim is false; Spec 3 b and c show a neighbour's comment cut. Landing a writer shared by every collection rests on it.
   - No test row covers the change. The guarded entry is G8: its Code line names `src/lib/server/edit/entry-edit/` (`merge.ts`, `entries.ts`), and its Test line names `tests/server/edit/writes-collection.test.ts`, describe 'writing the fields an entry editor posts', every row. `spec.md`, "What every package obeys", asks for one row per input that gives a different outcome. A one-line entry that gains a field, loses one or takes a list of rows now gives a different outcome, and failure costs lost text, so rows are called for there. No new entry is needed.
   - Failure scenario: a later edit of `mergeFlowMap` or `applyEntryField` damages one-line rows of a hub file while the suite stays green.
   - Verdict: C21 partial.

2. tests/server/edit/writes.test.ts:151 and tests/routes/edit/undo/undo.test.ts:68: "`name: 'a research project: rows of label and value ...'`"
   - What is wrong: both rows start from a manifest with no `meta` (the undo row has `was: null`). C18 changes a row, removes one, and "undo puts the old rows back"; no row starts from rows already in the file.
   - Failure scenario: Spec 1 and Spec 2 happen on exactly that input, and both tests pass.
   - Verdict: C18 partial.

## 3. Standards

1. src/lib/server/edit/entry-edit/merge.ts:3-8: "A map is merged key by key ... which leaves a folded or literal block, a comment and a flow map's other pairs alone wherever the value is not theirs."
   - What is wrong: false after the step for an entry written as a flow map (Spec 3); the report lists the comment as "still true". Rule: `spec.md`, "What every package obeys", on head comments a change makes false.
   - Failure scenario: someone working on the writer relies on comments being kept in one-line rows. Fixing Spec 3 makes the sentence true again.
   - Verdict: item 8 violated.

No history in comments. No file the step changed is over its limit: `selectors.svelte.ts` 873, `model/index.ts` 866, `EntryFields.svelte` 494, `Projects.svelte` 475.

## 4. Behaviour

1. src/lib/ui/forms/choice/choices.ts:83: "`if (word === '') return { rows: matches, start: 0 };`"
   - What is wrong: with an empty box, Enter takes the first tag in use. On the base the Tags box had no choices, so Enter there did nothing. The report states it in judgment call 4 as "as in every such field", but not in its before and after table. `waiting-on` does the same on the base, so the control is consistent; Tags is a box of free words, where a second Enter is a likely slip.
   - Failure scenario: type `ECG`, Enter, Enter. The second Enter adds the first tag in the alphabet (`2025` in my run), and Save writes it.
   - Verdict: none.

2. src/lib/data/snapshot/normalise.ts, `manifestProject`: "`tags: manifest.tags == null ? undefined : tagsIn(manifest.tags)`"
   - What is wrong: a number is now a tag the form shows and saves (C6), but the undo of such a save is refused. The refusal is in code the step did not change (`asFieldValue` takes no list with a number).
   - Failure scenario: `tags: [2025]`, add `x`, Save: the file holds `tags: ["2025", x]`. Undo answers 400, "a field takes a string, a number, ...", and the file stays changed.
   - Verdict: none; it touches G9.

Answers to the brief's questions on `meta`:
- `value: ""` appears only for a project that is a row of the projects file (`{ label: Venue type, value: "" }`), through the form payload every entry uses. A `project.yml` gets `{ label: Venue type }`. Both read back as a row with only a label.
- A save that does not touch `meta` leaves its bytes alone.
- A save that edits one row rewrites the others: a number becomes text (`12` to `"12"`, as the brief allows), and in a `project.yml` plain values become quoted.
- The undo of a `project.yml` edit restores a number as a number, but leaves the new quoting.

## Declined to judge

- `npm run diagrams` and `npm run docs:palette`: not run, since they write files. `diagrams.test.ts` and `palette.test.ts` pass with the long timeout, and both compare the committed files with what the source gives.
- How the changes look on screen, focus and hover: read in the code against the neighbouring parts, no mismatch found; the look at landing settles it.
- The failing lines the report quotes for new tests on the unchanged tree: read, not rerun.
- The case-run program's first run on the unchanged tree: not rerun. I ran only the built tree.
- `git show 859fcff77` was not needed; the base copy was read instead.

Reviewer usage: af3378bb867ba9a70, claude-opus-5-6, 348058 tokens, 52 tool uses, 18 minutes.
