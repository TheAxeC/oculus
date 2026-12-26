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

## Repair round 1, refuted

Reviewer over round 1 (a05eefc93ee0ed00d, claude-opus-5-6, 349786 tokens, 58 tool uses, 998 s)

Needs a repair:
- Spec 1: a plain web address or time in a map between braces is now written in quotes. The base kept it plain, and the undo leaves the quotes.
- Spec 2: an entry write now puts numbers, flags and nulls into a list of texts. The base refused that.
- Behaviour 1: the undo of a field added between braces over several lines leaves an extra comma. The base undid it byte for byte. It can be done right from the text alone.
- Behaviour 2: rows taken out together with another change in one save come back from the undo without their comments. The builder does not state this limit.
- Behaviour 3: a moved row is rendered again and loses its comment and its text block.

Proof 1 and Standards 1 and 2 are wrong sentences.

In 90,430 random edits, written by the base writers and the worktree's, no edit the base wrote was refused by the worktree. No edit wrote a wrong value.

### Verification (rerun by the reviewer)

```
vitest --maxWorkers=3 tests/server/edit tests/routes/edit tests/checks/{source,tree,diagrams,look,imports,config}
 Test Files  12 failed | 35 passed (47)
      Tests  13 failed | 729 passed | 9 skipped (751)      all 13: "Test timed out in 5000ms"
vitest --maxWorkers=3 tests/data/{snapshot,shapes,hubs,sources/config} tests/state tests/ui/forms tests/views tests/shell/rail tests/server/files tests/server/git tests/server/root/watch/audit-hubs.test.ts
 Test Files  3 failed | 230 passed (233)
      Tests  12 failed | 2950 passed (2962)                all 12: "Test timed out in 5000ms"
those 15 files and integrity.test.ts, --testTimeout 180000 --hookTimeout 180000
 Test Files  16 passed (16)
      Tests  196 passed | 9 skipped (205)

prettier --check --ignore-unknown <changed files>     All matched files use Prettier code style!
eslint --no-error-on-unmatched-pattern <changed .ts, .svelte>     no output, exit 0
npm run check     COMPLETED 5047 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
ASCII gate over src tests config     nothing printed (this checkout has no bin folder)
sh utils/unused-exports.sh | wc -l     322; one line differs from the base's list: "entry-edit/index.ts: renderFlowMap, subtaskLines" is now "subtaskLines"

builder's rows.run.ts and tags.run.ts, copied     rows: 58 as wanted, 0 not; Tests 2 passed (2)
C36     ["ECG"]   ["2025"]   ArrowUp, Enter: ["zed"]   waiting-on: ["ann"]
builder's fuzz.mts, seeds 1 and 2     20000 runs 0 bad, each
builder's fuzz2.mts, seeds 1 and 2     bad 0, each
builder's probe3.mts     the extra comma, as its judgment 12 says
```

My programs are in /private/tmp/claude-502/s/471948046643/scratchpad/o244-review-2:
- `fuzz.mts`, `fuzzu.mts`: random files, base against worktree, and the undo.
- `hand.mts`, `flow.mts`, `url.mts`, `two.mts`, `move.mts`, `nums.mts`, `nullkey.mts`, `redo.mts`: chosen inputs.
- `kp.mts`: `setKeyPath`.
- `time.mts`: timing.
- `run/mine.run.ts`: the write route and the undo route.

`git status --short` lists the same paths as before my runs. `ps` shows no process of mine.

### Verdicts

Rulings:
- 1: holds for rows, with two gaps in the undo (Behaviour 1 and 2). One merge exists, `yaml-merge.ts`, used by `setFields`, `applyEntryField` and `setSections`. The code that shares it also changed the quoting of single values (Spec 1).
- 2: holds. C32 to C34, and my inputs with CRLF, tight commas, trailing commas, quoted keys, anchors, aliases, merge keys, and `#` or `,` inside texts.
- 3: holds. I read each row; each compares a whole file or record that the described behaviour alone gives. The three rows that pass on the base are disclosed. They guard comments the first build lost.
- 4: holds. I read the head comment of `merge.ts` and the comment of `applyEntryField` against the code.
- 5: holds. C36. `MultiSelect` without `same` is unchanged, so `waiting-on` takes `ann` as before.
- 6: violated for an entry write (Spec 2). C35 is met, and a manifest form is still held to texts: `tags: [2025]` posted was refused, "the list holds something not a string".
- 7: holds. The functions moved to `palette.ts` unchanged. `board-words.test.ts` stands alone and differs only in its import path. No `.orig` or `.rej`. The checks pass. The patch itself adds one row to an allow list (Proof 1).

Items:
- 1 to 5: hold. The round's changes do not reach their code; their tests pass.
- 6: holds, C36.
- 7: partial, Spec 1 and Behaviour 1 to 3.
- 8: partial, Standards 1 and 2.

Cases:
- C1 to C17, C20, C22, C23: met. Not rerun one by one; the first review's runs and the green tests stand, and their code did not change.
- C18: met, C24 to C30 and `mine.run.ts`. C19: met, `writes.test.ts`. C21: met, C32 to C34.
- C24 to C29: met, run.
- C30: met, run, for one change per save (Behaviour 2 is about two).
- C31: met, run. The program passes no undo for the row "between braces over lines"; the report says so in judgment 12 (Behaviour 1).
- C32: met, run.
- C33: met, run. The wanted undo text of "a field added" is written with the extra comma in it.
- C34, C35, C36: met, run.

Answers to the brief's questions:
- **Undo limit 1, `meta: # note`.** The undo takes out the key and its comment.
  - The base also takes the key out on its own fields: `venue:` set to `b`, undone, leaves no `venue:`. Where the key had a comment, the base refused the write, so no comment was lost.
  - It cannot be done right with today's record. `before` is null both for an absent key and for a key with nothing under it. The record would need one more fact.
- **Undo limit 2, the extra comma.** The base does not have it, and it can be done right. See Behaviour 1.
- **Cost.** Changing one row of a field that holds 4000 rows: base 2146 ms, worktree 5772 ms. At 1000 rows: 378 and 469 ms. Twenty changed rows of 4000: 22415 and 7789 ms. A write to one entry of a feed of 4000 rows does not reach the table over that list: 723 and 635 ms. No finding.
- **Refusal texts.** Nothing asks for the six that left. All uses of `server.edit.` outside `why.ts` are whole literal keys that still exist, and every `REFUSALS` name left has a user. `settings.block_list` and `settings.list_empty` are other keys.
- **`setKeyPath`.** 585 combinations. The worktree writes 102 values the base answered null for. No edit the base got right is now wrong.

### Findings

**Spec**

1. src/lib/server/core/files/yaml/yaml-edit.ts:352 (`writeOver`): "`if (isRowEdit(value, held) || (map.flow === true && style === undefined)) { return mergeValue(text, path, value); }`", with yaml-values.ts:144 (`flowScalar`): "`if (value === '' || /[,{}[\]:#]|^\s|\s$/.test(value)) return JSON.stringify(value);`"
   - What is wrong: any single value of a manifest parent between braces now goes through `flowScalar`. It quotes every plain text with a `:` or `#` in it, also where plain is safe. The base wrote it plain. Ruling 1 is about rows; this changes values that are none. It is not among the visible changes, and judgment 8 names only the comma.
   - Failure scenario, run through the route: `repository: { url: https://github.com/a/b, visibility: private }`, `repository.url` set to `https://github.com/a/c`.
     - Worktree: `url: "https://github.com/a/c"`. The undo leaves `url: "https://github.com/a/b"`.
     - Base writers on the same shape (`code_availability.repo`): plain, and the undo is byte for byte.
     - A time does the same (`at: 10:30`). A new key gets the quotes too.
   - It falsifies yaml-merge.ts:10, "A scalar is written over the bytes of the old one in the quoting it had".
   - Base: not there for a manifest's single value. In a row between braces the base quoted such a text too.
   - Verdict: item 7 partial.

2. src/lib/server/core/files/yaml/yaml-edit.ts:154 and 168: "`const listItemShape = z.custom<RowList[number]>((item) => isBlockScalar(item) || ...)`" and "`unchanged(z.array(listItemShape))`"
   - What is wrong: the shape was widened for every writer, not only for what a record puts back. The entry write does not pass through `coerce`, and `typeRefusals` leaves lists to this shape. Ruling 6 keeps posted lists to texts. Judgment 9 states the widening as if only the undo used it.
   - What a request can now write, run on `tags: [x]` of an entry:

     | Posted | Base | Worktree |
     |---|---|---|
     | `[2025]` | refused | `tags: [2025]` |
     | `["x", 2025]` | refused | `tags: [x, 2025]` |
     | `[true]`, `[null]` | refused | `[true]`, `[null]` |
     | `["x", {"a": 1}]` | refused | a block list with the row `{ a: 1 }` in it |

     Through the route: `chips: [1, a]`, `lines: [2, false]`, and `meta` as `1`, `x` and a row, all 200.
   - Who can do it: the entry form posts texts, so a page does not. An app or any other request to the write route can. New entries and feed entries read their values by the same function (writes/entries.ts:602, feeds.ts:559 and 656); I did not run those.
   - Verdict: ruling 6 violated.

**Proof**

1. O244-report.md:248: "No allow list, limit, threshold or existing assertion changed."
   - What is wrong: tests/checks/tree/layer-rows.ts:388 is a new row, `'data/sources/config/sections/palette'`, of the exported table `ALLOWED`. It comes from the orchestrator's patch and the move needs it. `spec.md` asks for each allow-list edit with its before and after, and ruling 7 says none changes.
   - Failure scenario: the landing is approved on the belief that no allow list was touched.
   - Verdict: none; the sentence and the ruling need to say so.

**Standards**

1. src/lib/server/core/files/yaml/yaml-edit.ts:14: "An edit that only takes text out, a field cleared or a row removed, leaves that text behind in the answer"
   - What is wrong: false for two rows taken out. `setFields` reports the text only for one splice (line 597). The doc of `SetFieldsResult` says "one piece" correctly.
   - Failure scenario: a reader of the head comment trusts the undo of Behaviour 2.

2. src/lib/server/core/files/yaml/flow-edit.ts:6: "A comment on a line of its own belongs to the item below it."
   - What is wrong: when that item goes, the comment stays, as ruling 2 asks. The new row 'the last field taken out' expects `# about the note` to stay without its field. "Belongs to" says the opposite for the sentence's main use, taking an item out.
   - Failure scenario: someone makes `sliceOf` agree with its head comment and cuts comments the ruling keeps.

**Behaviour**

1. src/lib/server/core/files/yaml/flow-edit.ts:98 (`sliceOf`): "`if (opensLine(text, from) && alone) { ... return [lineStart(text, from), next < 0 ? text.length : next + 1]; }`"
   - What is wrong: adding a field gives the field before it a comma. Taking the added one out again leaves that comma.
   - Failure scenario, run: `c: {` / `  a: 1,` / `  b: 2` / `}`, field `x` added and undone gives `  b: 2,`. The base undid it byte for byte, with and without a comment. A plain clear of the last field leaves the same stray comma, where the base left none; the undo of a clear is byte for byte in both.
   - It can be done right without a change to the record. The new field gets a comma of its own exactly when the last one had one (run: a file with a trailing comma comes back byte for byte). So a last item with no comma after it shows that the comma above it goes too. That makes two slices, so a clear of the last field would need its record to hold both.
   - Base: no such fault on its own fields. Verdict: ruling 1, "its undo ... work as they do now", partial.

2. src/lib/server/core/files/yaml/yaml-edit.ts:597: "`if (out.splices.length === 1 && first.length === 0 && first.to > first.from)`"
   - What is wrong: a save that takes out two rows, or takes one out and changes another, records none of the removed text. The builder states two undo limits and not this one.
   - Failure scenario, run: rows A `# a`, B `# b`, C `# c`.
     - A and C removed in one save, then undone: `- { label: A, value: a }`, B with `# b`, `- { label: C, value: c }`. `# a` and `# c` are gone.
     - A removed and C changed, then undone: `# a` is gone.
   - The record holds one slice. A list of slices would bring them back.
   - Base: worse; its write already lost those comments. Verdict: C30 is met as worded.

3. src/lib/server/core/files/yaml/yaml-merge.ts:258 (`putItem`) and 233 (`itemText`)
   - What is wrong: an item that moved is cut and rendered again. Its comment goes, and a literal or folded text becomes one quoted line. The text cut for the same value is not reused.
   - Failure scenario, run:
     - A career section with two rows swapped: A's `about: |` block becomes `about: "Line one, of A.\nLine two.\n"`, and `# first` is gone. The undo turns B's folded text into one quoted line as well.
     - A block list of texts in an entry, `write # w` and `submit # s` swapped: `# w` is gone, and the undo brings neither comment back.
   - Base: it left the comments in place, beside the wrong item. It kept a block for the texts, and the undo of the list of texts was byte for byte.
   - Reach: no form has a control that moves a row. Results and Ideas of a project that is a row of the projects file are typed as lines and can be reordered, and a career or entry request can do it.
   - Verdict: none; no ruling names a move.

### Declined to judge

- `npm run diagrams` and `npm run docs:palette`: not run, since they write files. `diagrams.test.ts` and `palette.test.ts` pass with the long timeout.
- The first run of C24 to C36 and the failing lines of the new tests on the base: read in the logs, not rerun.
- The Tags box on screen, its focus and cursor: read and run in jsdom; the look settles it.
- `venue: # note` and `tags: # note` in a manifest are still refused ("the edit did not verify"). The base refuses them too, and ruling 1 covers rows only.
- Keys that are null or a list (`~:`, `? [a, b]`): the worktree differs from the base there. No hub field is written so, so I raise nothing.
- The guarded list's proposed text for G8 and G9: the orchestrator's.

## Closed

First run: every finding (Spec 1 to 3, Proof 1 and 2, Standards 1, Behaviour 1 and 2) was sent in repair round 1 and closed there, as the verdicts of the run over the round say.

Run over round 1, all closed at landing:

- Spec 1: fix 1 of the landing. A web address or a time typed into a row that stands between braces is written without quotes, as the reader's own rows are (`PLAIN` and `flowScalar` in `src/lib/server/core/files/yaml/yaml-values.ts`; review of round 1, Spec 1).
- Spec 2: fix 2. A field that is a list of words refuses a number again, in a form as in an entry; an undo alone may put a number back that the file held (`asFieldValue` and `asHeldValue` in `yaml-edit.ts`; Spec 2).
- Proof 1: closed by the booking. The tree check's exported table `ALLOWED` (`tests/checks/tree/layer-rows.ts`) has one more row, `data/sources/config/sections/palette`, for the file split off from `options.ts` (Proof 1 of the review of round 1): before, the table had no row for it; after, it has one.
- Standards 1 and 2: fix 6. The head comments of `yaml-edit.ts` and `flow-edit.ts` say what the code does (Standards 1 and 2).
- Behaviour 1: fix 3. A last item taken out of a list between brackets takes the comma before it along (`cutItem` in `flow-edit.ts`; Behaviour 1).
- Behaviour 2: fix 4. The undo of a save that removed several rows, or cleared a key that had a comment beside it, puts the lines back with their comments: a manifest's row write records the replaced text too (`replacedOf`, `removedBack` and `textBack` in `src/lib/server/edit/writes/manifest.ts`; Behaviour 2).
- Behaviour 3: fix 5. A moved row keeps its own lines and comments (`linesOfMoved` in `yaml-merge.ts`; Behaviour 3).
