# O241 brief check

Checked at `eb90b8de395f06337dd866bfda01375097772900` (`git rev-parse HEAD`; `git status --short` shows only the plan files and the brief changed). The brief was amended while I read it (ruling 1010, HELP line 105). This report is on the amended text, sha1 `9083799565732e98847f0f1bbf1d12cd78f8636e`. Must close before dispatch: 3.1, 3.2, 3.3, 5.1, 5.2, 6.1, 6.2, 6.3.

Paths are relative to `/Users/axelfaes/workspace/oculus`; "brief:N" is `.scratch/migration/agents/briefs/O241.md` line N. No test was run and nothing was changed.

## 1. Names

Holds: the four Quick add keys are read only in `QuickAdd.svelte`. `laneMarks` is called only by `Lanes.svelte:235`. The three tests the change breaks are all named (`focus-sections`, `config-folder`, `logged-out`), and I found no other. `git grep "you / coauthor"` hits only `config/catalogs/vocab.yml:192`. No `config.yml` or workspace file of a hub names `quick_add`.

1.1 Sentences inside listed files become false or incomplete, and the brief names only the flag count.
- `config/catalogs/vocab.yml:81`: "A form is drawn after the stage on a card, with its `label` and its `icon`". A lane card will draw no form.
- `config/catalogs/vocab.yml:91`: "A chip is drawn on a card after the stage and the form, with its `label` and its `icon`". False for a flagged chip and for lane cards.
- `src/lib/data/shapes/catalog-files/vocab.ts:56` and `config/options/catalogs/vocab.yml:183`: `sub` is "the line drawn under the lane's label". It will be only the second part of that line.
- `src/lib/state/shared/words/tones.ts:474`: "a lane card those its lane does not say". The form is now left out always.

Change: name these five places in items 3, 4 and 6.

1.2 `docs/images/focus.png`, shown at `README.md:38`, is the Focus page. It is taken by `utils/shots/page.mjs` and will show the old Quick add row and the old cards. It is neither in the paths nor given to anyone. Change: one line saying who retakes it, or that the report names it.

## 2. The step line

Holds: every part of the step's line (`plan.md:2054`) maps to an item. Rulings 1009 and 1010 and the Focus ruling are carried. Visible changes 2, 3 and 9 rest on the brief's own decisions 2, 3 and 5.

2.1 brief:34 says "and no other", but two small visible differences are missing. A second press on the open kind closes the form today (`toggle` in `QuickAdd.svelte`) and will leave it open (brief:98). The pressed look of the open kind's button goes too. Change: add both to visible change 8.

## 3. Premises

Holds: the line counts of brief:13-28, the 322 unused exports, the seven sections at `config/defaults/behavior.yml:108`, the 37 described flags with 2 chip flags, the options at `config/options/behavior.yml:564-569`, `white-space: pre-line` at `Tooltip.svelte:450`, and `one.sub` drawn in `Lanes.svelte`.

3.1 brief:97 "so it does not move when Clear all comes and goes" is false.
- `FocusBar.svelte` draws Clear all inside `{#if set}`, in the `end` snippet.
- `FilterBar.svelte` `.after` (:272) is a left-packed `inline-flex; flex: none` with no auto margin.
- A Quick add placed after Clear all therefore shifts right by Clear all's width plus 6px each time Clear all appears.
- Ruling 1010 fixes Quick add as the last button, so the order stays.

Change: delete the clause. Otherwise the builder meets a requirement the ruled order cannot give, or invents a layout for it.

3.2 brief:14 says the bar "scrolls by itself past half the pane". Decision 5 (brief:201) says the bar "does not scroll". The first is right: `Pane.svelte:259-260` has `max-height: var(--viewbar-max, 50%); overflow-y: auto`. Change: decision 5 reads "which does not scroll with the page". 5.2 is the consequence.

3.3 The brief names no base copy (`grep -n -i "base copy"` on it prints nothing). `spec.md:33` says "The brief names a base copy", and `spec.md:35` makes the report's file table from `diff -rq` against it. O235 to O238 each name theirs on line 9. brief:138 and :223 also need an unchanged tree to run on. Change: add its path to brief:9.

## 4. Cases and checks

Holds: C1 to C11, C13 to C18 and C20 to C22 give the result the brief's rules give, as read against the code. C16 needs 4.1. C12 needs 6.2.

4.1 C16 and brief:92, "a word with the flag and no icon". `wordGlyph` (`src/lib/views/shared/card/card.ts`) returns the stand-in `tag` for a missing or unknown icon, so a test on the drawn glyph never finds "no icon" and would draw a bare tag glyph. Change: say the test is on the word's own icon (`chipGlyphName` in the glyph vocabulary, `hasGlyph`), not on `wordGlyph`'s answer.

4.2 Check 2 (brief:214) passes `tests/checks` whole, the same folder as `npm run test:checks` (`package.json:16`), which `spec.md:26` says no one runs. O236 to O238 and O240 name subfolders instead. Change: name the subfolders the step can break: `tests/checks/config`, `/tree`, `/source`, `/look`, `/imports`, `/diagrams`.

4.3 brief:100 "Escape close the form" leaves out the guard that brief:16 describes, "while it is on screen" (`checkVisibility` in `QuickAdd.svelte`). A hidden tab's form would close on an Escape pressed elsewhere. Change: add "while the form is on screen" to brief:100.

## 5. The question

Could each pass without the step's goal being reached?
- C1 to C18 and C20 to C22: no. Each names the drawn result, though most are seen only on the page, so their proof is the look at landing.
- C19: yes, see 5.2.
- Checks 1 and 3 to 7: yes. They prove hygiene only.
- Check 2: partly. It proves the state and config parts, not the drawing.
- Checks 8 and 9: partly. They prove the old words are gone, not that the new ones are drawn.

5.1 Every case passes with Quick add out of reach in a narrow pane.
- `FilterBar.svelte` `.line` is `overflow: hidden` (:247). When `cramped` it wraps only between its children (:250).
- `.after` is one `flex: none` child that does not wrap. It holds the `end` snippet: the window buttons, Clear all and now Quick add.
- In a pane narrower than that run, its end is cut off, and Quick add is the last thing in it. Today its buttons sit in a wrapping row of the page.
- The pane width at which this happens is not measured.

Change: `.after` wraps while the line is cramped; brief:160 widens from "its head comment" to that rule; add the case "a pane narrower than the end run: Quick add in reach". `FilterBar` is shared, so other boards' end controls wrap in the same state. That is for the orchestrator to weigh under the brief-check scope rule.

5.2 Visible change 9 and C19 promise the form and the answer in view, and the bar does not guarantee it. The form (two selects, the text, a date, three people picks and the buttons) shares a box capped at half the pane, and the outcome line is drawn under it. In a short pane the form's end is below the bar's own fold. So is the outcome line while the form stays open, as after a refused save or a lane move made with the form open. Change: say that the bar scrolls the form into view when it opens and the outcome line into view when it changes, and add to C19 "a refused save in a short pane: the answer in view".

## 6. Implied inputs

6.1 Escape pressed inside another control of the form. The form listens on the window and closes on any Escape. The brief excepts only the button's own list (brief:100). `MultiSelect.svelte` (the people picks) handles Escape itself and calls `preventDefault`, and so does bits-ui's escape layer (`use-escape-layer.svelte.js:35`), used by the menus. Escape that clears a people search, or closes a filter list of the same toolbar, would also close the form and lose the typed text. Change: "an Escape another control has answered (`defaultPrevented`) leaves the form open", with a case.

6.2 The label of a hidden subtask is ambiguous. brief:83 says "Each has its label". The Tasks box draws a task's own subtask by its `do` alone under its task's heading row (`Tasks.svelte:73`, `one.subtaskDo ?? one.label`). The line's own label is `<parent>: <do>` (`ticker-lines.ts:167`). In the folding line every item is set in alike, with no heading row, so `do` alone would not say whose subtask it is. Change: "each item has the line's own `label`", and give the three labels in C12.

6.3 The command center folded by the reader, with all tasks hidden. The Tasks box is gone and the line is behind the command center's fold. The heading's count is `hidden.command` (`Focus.svelte:324`), a separate count from `hidden.tasks`. Hidden tasks are then unsaid, against decision 4 (brief:200, "never unsaid"). Change: add the case with its result: either the Tasks heading stays while the command center is folded, or decision 4 is reworded to allow it. It is a visible choice no ruling decides.

6.4 `eli5` is Markdown. The project card draws it through `FieldMarkdown` (`CardBrief.svelte:39`), and a tooltip draws plain characters. Emphasis marks, links and `$...$` would show raw in the hover of visible change 6. Change: state the result, plain text or as written.

6.5 The fold key of the hidden-tasks line is not named. Only keys starting `attention:` or `findings:` start closed (`tab.ts` `foldList`). Any other key would start open, against "closed at first". Change: say the key takes the `attention:` prefix, in a form no `attention:<view>:<line>` can take.

6.6 Another kind picked with text typed. `RecordPick` keys its form by kind, so the text is lost and the picked record is kept, as today. brief:98 says only that the form changes. Change: state that result.

6.7 A flagged chip whose word also carries `blocked`. Item 3 does not say that the red tone and the waiting line stay. Change: one clause.

6.8 Several hubs. The sub-line is read "from the lane's row", but two hubs can give the same lane key different `stages`. Change: "the row the board draws the lane from".

## 7. ADRs

None. `ls docs/adr` reports no such folder, and the configuration's `standards` names only `spec.md`.

## 8. Dictated text

Holds: every dictated text is ASCII and agrees with the rulings: the new HELP line 105 (brief:188), `{0} Open Focus.` (:79), `All tasks hidden ({0})` (:81), the three kinds and `Quick add` (:98), `tag: {0}` and `tags: {0}` (:104), `waiting on you or a coauthor` (:107), and the sub-lines of C21 and C22. In the catalog, `tag: {0}` and `tags: {0}` need quotes, since the colon would otherwise read as a YAML map.

## Declined to judge

- What only the page shows: rendered widths, the wrap of the sub-line, the icon-only tag beside its neighbours, and where the keyboard focus lands after a pick, a save and Cancel. No server was started.
- Whether the suite is green on the base: not run.

Agent usage: a4e20ccc136a1f6a2, claude-opus-5-6, 146991 tokens, 72 tool uses, 396 s.

## Closed

- 1.1: items 3, 4 and 6 of "What to build" name the five sentences.
- 1.2: "Paths this step writes" says the orchestrator retakes the picture at landing.
- 2.1: visible change 8 says how the form closed before and closes after.
- 3.1: the clause is gone from item 5.
- 3.2: decision 5 says the bar does not scroll with the page.
- 3.3: the opening names the base copy.
- 4.1: item 3 says the test is on the word's own icon.
- 4.2: check 2 names the subfolders.
- 4.3, 6.1: item 5 states both rules on Escape; case C19c.
- 5.1: item 5 has the end run wrap while cramped; case C19b. Only Focus gives that run content (`git grep` of `{end}` and `{single}`), so no other bar changes.
- 5.2: item 5 brings the form and the outcome line into view; case C19a.
- 6.2: item 2 takes the line's own label; C12 gives it.
- 6.3: item 2, case C6a and decision 4: the line stands in At a glance as ruled, so the reader's own fold of the command center folds it away too.
- 6.4: item 3 shows `eli5` without its marks.
- 6.5: item 2 names the prefix.
- 6.6: item 5 states the result.
- 6.7: item 3 states the red icon and the waiting line.
- 6.8: item 6 reads the row the board draws the lane from.
- 8, the quotes: item 6.
- Dictated lines added after the check: none for a file; the case and rule sentences are requirements.
