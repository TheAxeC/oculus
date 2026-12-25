# Brief check of O244

Brief check of O244. Everything was read in the main checkout at 39f63d3cd (`git log --oneline | head -3`). I changed nothing. I ran only reads, one `node -e` that imports `record-values.ts` and prints, and `sh utils/unused-exports.sh`. Findings are numbered F1 to F18. The ones that would sink the step or lose data are F1, F2, F3, F4 and F5.

## Names

**F1. The two new modules have no folder that can take them.**
- Commands: `sed` over `utils/tree/folder-check.sh` (it refuses a folder over ten items) and a count with `git ls-files <dir> | ... | sort -u | wc -l`.
- Folders already at 10: `src/lib/data`, `src/lib/data/shapes`, `src/lib/data/shapes/boards`, `src/lib/data/helpers`, `src/lib/data/model`, `src/lib/state/boards`, `src/lib/state/boards/board`, `src/lib/state/forms`, `src/lib/state/client`, `src/lib/ui/forms/choice`, `src/lib/views/shared/card`, `src/lib/views/shared/card/record`.
- Folders with room: `src/lib/data/model/entities` 2, `src/lib/state/boards/structure` 7, `src/lib/state/boards/collection` 6, `src/lib/views/shared/card/project` 8, `src/lib/views/shared/forms/entry/card` 7, `src/lib/views/shared/forms/entry/edit` 4.
- What goes wrong: "`src/lib/state/boards/`, a module for the tag's board" and "beside the record's board" both make an eleventh item. `tests/checks/tree` goes red, and the builder has to move files the brief does not list.
- Change: name both paths. For example, the tag rule in `src/lib/data/model/entities/`, exported through `src/lib/data/model/index.ts` (state may import only that facade, `tests/checks/tree/boundaries.test.ts:41-44`), and the tag's board in `src/lib/state/boards/structure/`, beside `cross-links.ts`. Add `src/lib/data/model/index.ts` to the paths.

**F6. `docs/apps.md` is missing from the paths.**
- Command: `sed -n 405,440p docs/apps.md`. The `projects` row lists every field of a project an app receives, `tags?` among them.
- `Project.meta` makes that list incomplete, and `spec.md` says a step writes what an app builder meets into `docs/apps.md`.
- Change: add the file to item 8 and to the paths, with `meta?` and its row shape.

**F7. The Projects section of a collection page lists its facets by hand.**
- Command: `sed -n 88,150p src/lib/state/boards/collection/bar.ts`. Line 96 is `const PROJECT_FACETS = ['form', 'tier', 'role', 'pillar'];`. `docs/HELP.md:396` says the same: "Category, Stage, Form, Tier, Role and Pillar".
- Visible change 5 ("a collection page's Projects section ... a group Tags after Datasets") does not follow from `FACETS`, and that section has no Datasets group to stand after. The plan line names the boards, Present and the Map, not this section.
- Change: take the collection page out of visible change 5 and out of the premise, and say `PROJECT_FACETS` stays as it is.

**F8. Deposits also gets the group, and no visible change names it.**
- Command: `grep -rln "boardFilter\|<BoardBar" src` gives `src/lib/views/boards/deposits/Deposits.svelte` and `deposit-show.svelte.ts:112` (`boardFilter(items, mapped, ...)`).
- What goes wrong: `spec.md` makes an unlisted visible change a finding, and the look would miss it.
- Change: add Deposits to visible change 5.

**F9. The palette gets a new row, and no visible change names it.**
- `src/lib/shell/keys/Palette.svelte:173` maps `views()` with no filter on `listed`. `docs/palette.md` says "Every registered view is listed by its words" and holds "Projects of a record | record_board".
- The tag board's registration words are therefore read in the palette, and the brief dictates neither those words nor the view's glyph.
- Change: one visible-change line with the words (for example "Projects of a tag") and the glyph `tag`.

No test holds an exhaustive list of facets: `grep -rnE "'(dataset|datasets|reproduced|sessions)'" tests src` shows none. `tests/checks/config/config-folder.test.ts:216` lists `facet_tones` by its top key alone.

## The step line

- (1) item 2; (2) item 3; (3) item 4; (4) item 5; (5) item 1; (6) item 6; (7) item 7; no field for categories: item 7, last bullet. No part is without an item.
- The brief's goal, "filters by it wherever projects are filtered", is wider than the line. The Focus filter line has its own `FOCUS_FACETS = ['role', 'tier', 'pillar', 'hub']` (`src/lib/state/boards/focus/tab.ts:123`), and F7 is the second place. Change: name the bars in the goal.

## Premises

Re-checked and true:
- `projects.yml:53`, `normalise.ts:332`, `takes.ts:93`, `schema.ts:505` and `schema.ts:382`.
- `FieldControl.svelte:234`, `presets.ts` `FACETS`, `WRITABLE` and `METALIST_ROW`.
- The line counts 867, 444, 499, 321 and 194, and `unused-exports` at 322.
- The four collections with `meta`.

Wrong or incomplete:

**F2. The project form never sees an edit of a metalist, so it never saves one.**
- The premise says only that the form draws a `metalist` with `LabelRows`. The project editor compares with `formDiffers`, which treats only `records` by rows and everything else through `asText` (`schema.ts`, `editDiffers`).
- Run: `node -e` importing `asText` and `fieldDiffers` from `src/lib/state/forms/record-values.ts` printed `["","","\n"] editDiffers changed: false added: false fieldDiffers: true`. A changed value and an added row both read as no change.
- `formValue` and `manifestPayload` have the same `records`-only test, so an untouched empty row would also be posted as it is.
- What goes wrong: Save stays off or posts nothing. No test covers it, so it would surface only at the look (C18).
- Change: in item 7 say that `formValue`, `formDiffers` and `manifestPayload` of `src/lib/state/forms/schema.ts` treat `metalist` as they treat `records`, through `toEdit`, `fieldDiffers` and `payloadOf`.

**F3. Reading the model's rows with `metaPairs` damages a row that has only a label.**
- `src/lib/state/boards/collection/index.ts`, `metaPairs`: `else if (label !== undefined) pairs.push({ label: '', words: label });`.
- The brief has the model hold the rows "read as an entry's are (`metaPairs`)" and the form read them. `{ label: Engine }` would reach the form as a row with no label and the value `Engine`, and the next save of the field writes it that way.
- `metaPairs` is also in the state layer and not exported, while `normalise.ts` is in the data layer and may not import it.
- Change: the model holds rows of `label` and `value` as the file gives them, as text. The page's pairs are made from those rows by the one `metaPairs`, exported from where it is. The form reads the model's rows. Add a case: `meta: [{ label: Engine }]` is drawn as today for an entry, and a save of another row leaves it a label.

**F10. The Add box does not ask for tags.**
- `askFields` (`src/lib/state/forms/new-entry.ts:42-56`) asks the primary key, the required fields and the people fields. No shipped schema marks `tags` required.
- `questionOf` (`entry-add.ts`) makes a `tags` field with no choices a typed line, and `src/lib/ui/forms/Prompt.svelte` draws `MultiSelect` without `free`. Neither `Prompt.svelte` nor `prompt.ts` is in the paths.
- What goes wrong: item 6 "and in the Add box" has nothing to change on screen, or it makes the builder add a field nobody listed. The plan line says "the forms".
- Change: drop "and in the Add box" from item 6.

**F11. Visible change 6 is not what a reader will see.**
- `filtered('')` in `MultiSelect.svelte` returns every choice not yet chosen, so all tags in use are drawn under the box before anything is typed (a 240px scrolling list). Today the box shows the `editor.no_choices` tag there.
- Change: word the after line so: "it lists every tag in use, and typing narrows the list".

## Cases and checks

- **Manifest write.** G8 covers it (`guarded.md:91`). Its table is `tests/server/edit/writes.test.ts`, 'writes the changed field and nothing else' (`FIELD_ROWS`, through `writeManifest`), and it can take rows: a row is id, fields, file after, and answer with records. The undo of a manifest is G9 (`tests/routes/edit/undo/`). The brief names neither number. Change: name G8 for C18 and C19, and G9 for the undo half of C18.
- **C11** fits G124 ('the boards a project is on'). **C3, C5 and C6** fit G32 (`normalise.test.ts`, 'fills a project from the manifest keys of the same meaning').
- **G92** reads "a value the hubs' projects share is one filter row counted over every hub", so C7 fits it.
- **G132** (`choicesFor`) covers reference fields only, so C15 stays with the look, as the brief says.
- **C13 and C16** are "as today" cases and are sound.

## The question

**F4. A new tag that is part of a tag in use cannot be typed, and C15 passes without showing it.**
- `MultiSelect.svelte`: Enter takes `matches.at(at)` whenever there is a match, and the button for the typed word is drawn only while `matches.length === 0`.
- With `deep-learning` in use, typing `learning` can only ever give `deep-learning`. With `html` in use, `ml` cannot be entered at all. Today this works, because a tags field has no choices, so the step would take away something the form does now.
- Typing `ecg` when `aecg` and `ECG` are both in use takes `aecg`, the first in alphabetical order.
- C15's "a new word is taken as typed" passes with any word that matches nothing.
- Change: in item 6, a typed word equal to a tag in use by item 1 is the first choice and the one Enter takes. A typed word equal to none is offered as its own choice beside the matches, and Enter takes it unless the arrow keys have moved to a match. Add the two inputs above to C15.

**F12. "With no project it draws the sentence" can be false.**
- `Projects.svelte` draws `emptyWords()` when `shown.length === 0`, which is also the case when a search or a filter leaves none.
- What goes wrong: a board of three projects with a search that matches none would say "No project has the tag ECG."
- Change: the sentence is drawn when the tag has no project; a filter that leaves none draws `board.empty`, "No entries match.", as the record's board does.

## Implied inputs

**F5. C21 and C19 disagree for a project that is a row of the projects file.**
- `writeManifest` hands such a project to `writeEntry`, and `typeRefusal` in `src/lib/server/edit/writes/entries.ts` leaves a `metalist` unchecked. `metalistRowShape` in `yaml-edit.ts:156` takes any keys with scalar values. A third key is written, and so is an empty row if one is posted.
- C21 says "written as for a `project.yml`", and `entries.ts` is not in the paths.
- Change: with F2's `payloadOf` the form trims and drops empty rows for both kinds. Then either limit C19 to a `project.yml`, or add `entries.ts` to the paths with the one shared row check. The second also changes what an entry's write refuses, so the brief must say which.

**F13. C22 points at a state that is itself false.**
- Before the portfolio arrives, `recorded` is null in `Projects.svelte`, and `emptyWords()` gives `board.record_gone`: "The record this tab was opened for is gone...". The tag's board built the same way would say no project has the tag.
- Change: say what is drawn while `portfolio()` is null, for example `board.empty` and not the tag's sentence.

**F14. The spelling a group shows is not tied to a set of projects.**
- `facets()` sees only its board's items, and the Map hands it only the projects its Stage rule keeps (`map-bar.ts`, `facets(staged, ...)`). "The spelling most projects write" can then read `ECG` on one board and `ecg` on another, and can change when a Stage is picked.
- A picked tag that no project has any more (C10) is labelled by its stored value (`facetLabel(facet, value, preset)`), which would be the lower-case form.
- The suggestions also hold tags only entries write, for which no project gives a spelling.
- Change: one sentence in item 1 saying over which projects the count runs for a group and for the suggestions, that a tag only entries write takes the first spelling in alphabetical order, and which words C10 shows.

**F15. C2 does not say what the tab is called after the second press.**
- `openInto` (`src/lib/state/workbench/layout/open/opening.ts`) restates the state of the open tab with the new one, so pressing `ecg` renames the tab opened as `ECG`. That fits "its title is the tag as it was pressed".
- Change: write the result into C2, so it is not reported as a defect.

**F16. A tag equal to the board's word for none.** `NONE` is `'__none__'` (`presets.ts:49`), and `spec.md` asks for collisions with reserved keys. A project tagged so would fall under "No tags". Change: add it to C23 with its expected result.

Looked at and in order:
- **Undo of a metalist.** `writeManifest` with `record` values passes once `WRITABLE` holds the type. A cleared field carries its removed text. `metalistRowShape` takes numbers.
- **Merge of hubs.** `throughSchema` prefixes only fields with a `foreign_key`, and `tags` has none, so tags stay plain.
- **Saved filters.** `readPicks` keeps any value of a facet of `FACETS`, so C10 holds once `tag` is there.
- **Other cards that draw an entry's tags.** `drawnFields` has one component reader, `EntryFields.svelte`. The list mode of a collection draws them as column text and is no card.

## ADRs

None. `ls docs/adr` prints "No such file or directory".

## Dictated text

**F17. "No tags" does not match the words beside it.** The neighbours in `config/text/views/boards/projects.yml` are singular: "No dataset", "No pillar", "No domain", "No venue", "No form". Change: "No tag", in visible change 5, item 5 and C5.

**F18. Two sentences are described and not dictated:** the one for a tab opened with no tag, and the help of `meta`. The model for the first is `board.awaiting_none`. Change: dictate both, since the brief says "These are the changes a reader sees, and no other."

The dictated lines hold to ASCII (`LC_ALL=C grep -nE '[^ -~]'` over the brief prints nothing) and to the prose rules.

## Declined to judge

- How the TAGS line, the group and the `meta` fields look beside their neighbours: for the look at landing.
- Whether `EntryFields.svelte` stays under 520 lines once the press is in both its card and its page snippet: it depends on the build.
- Whether a press inside an entry card also reaches the card (C12): I did not trace the card's own press handling. The brief states the result, and the look proves it.
- The rulings themselves (tags only, `meta` on the page and in the search, the group in More): taken as given.

Usage: a6c4cd3bf224c4f23, claude-opus-5-6, 348943 tokens, 60 tool uses, 288 s.

## Closed

Each by a change to the brief.

- F1: "What is on the tree" names the full folders; items 1 and 3 name the two modules' folders; the paths hold `model/index.ts`.
- F2: item 7 and the tree section, on `formValue`, `formDiffers` and `manifestPayload`; C18.
- F3: item 7, the model holds the rows as the file gives them; C17.
- F4: item 6, what Enter takes; C15.
- F5: item 7 and C19: the form trims and drops for both kinds, the write of an entry keeps its checks.
- F6: item 8 and the paths name `docs/apps.md`.
- F7, F8: visible change 5, the goal, decision 5; Deposits in, the Projects section and Focus as they are.
- F9: visible change 10.
- F10: item 6 leaves the Add box out.
- F11: visible change 6.
- F12, F13: item 3; C12 and C22.
- F14: item 1; C9 and C10.
- F15: item 3 and C2. F16: C23. F17: "No tag". F18: visible change 10 and item 8 give both texts.
- Test entries: the paragraph under "Cases" names G8 and G9.
- The lines dictated after the check (visible changes 5, 6 and 10, the help of `meta`) are plain ASCII sentences that say what is drawn or what the field holds; they hold.
