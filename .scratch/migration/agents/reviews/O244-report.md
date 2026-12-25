# O244 report

Everything in the brief is done. Two parts are for the orchestrator to know first: nothing was looked at in a browser (a builder runs no page; "The visible changes, for the look" says what to open), and four tests of the tree checks are red in files this step does not touch and that are the same in the base (`cmp` against `.agents/worktrees/O244-base`, row "check 2" below).

## Open items of the state file, verbatim

The section "Open items" of `.scratch/migration/orchestrator-state.md` (`sed -n 190,194p`) holds no entry. Its text:

> ## Open items (only what Axel must rule on; every report tells him these in plain words, decisions first, until he has ruled)
>
> An entry leaves this list for the closed log the moment Axel rules on it. What a review or a look found and no brief covered is not an open item: it is folded into an existing step in `plan.md` (Z468), never booked as a step of its own.

## The cases: first run on the unchanged tree, and the run on the built tree

Command, both times: `nice -n 10 npx vitest run --config .agents/scratch/vitest.config.ts --root . --maxWorkers=2`. The program only prints. Its source is the appendix. The built tree's program differs from the first run's in five places: `boardFilter` takes its new last argument (`tagWords(at.snapshot)`), C7 "one of each" has a third project without a tag (with every project holding one tag the group is not drawn, by the rule every group has), C10 has a second line, C21 tries each write apart, and the import of `tagWords`. No case showed a rule of the brief to be wrong.

`(tip)` stands for "open the projects with this tag", which a pressed tag's tip adds to its words. "All 15" is every project of the two hubs.

| Case | First run, unchanged tree | Built tree |
|---|---|---|
| C1 | lines Datasets, Team; `no button "ECG"` | lines Datasets, `Tags ECG (tip) python (tip)`, Team; `pressed "ECG" [["tag_board",{"id":"ecg","tag":"ecg","label":"ECG"}]]`; board `title=ECG cards=4` |
| C2 | `no button "ecg"` | `pressed "ecg" [["tag_board",{"id":"ecg","tag":"ecg","label":"ecg"}]]`: one tab, now titled `ecg`; the board's sections hold "published 1", the project of the second hub |
| C3 | no line; model `["EEG","eeg"," eeg "]` | `Tags EEG`; model `["EEG"]`; `EEG=1` in the group |
| C4 | no line | `a b c +4`; after the press `a b c d e f g` |
| C5 | no line for the three | no line for the three; `No tag=6` in the group, the three among them |
| C6 | text: no tags; number: `[]` | `["python"]`, `["2025"]`, each with its line |
| C7 | no group `tag` | heading `Tags`, tone `cyan`, `ECG=4`, `python=2`, ..., `No tag=6`; one of each, in both orders of reading: `["ecg=2","No tag=1"]` |
| C8 | the tag narrows nothing (all 15 shown) | include: `ECG=4+`, shown alpha, gamma, rowed, lab:beta; exclude: `ECG=4-`, the 11 others; with Domain heart: `ECG=1+`, `python=1`, `No tag=0`, shown alpha. Datasets beside it: `mimic=1+`, `mimic=1-` and the 14 others, `mimic=1+` with `No dataset=0` |
| C9 | no group | Map: no stage `ECG=3`; stage published `["ECG=1"]`, kept lab:beta, which writes `ecg`; stage exploring `ECG=3`. Present and Deposits call the same `boardFilter` with the same words (`filter.svelte.ts:114`, `deposit-show.svelte.ts:115`; read, left to the look) |
| C10 | ignored, all 15 shown | `Gone Tag=0+`, shown none, `set: true`, so Clear all and a press take it out; a picked `ecg` on a board none of whose projects has it: `["No tag=1","ECG=0+"]` |
| C11 | `["hub:alpha","hub:gamma","hub:rowed"]` | the same and `lab:beta` |
| C12 | `no button "clinical"` on card and page | card and page: `pressed "clinical"`, the last tab is `tag_board` with `clinical`, no funding page opened; board `0 projects No project has the tag clinical.`; the board of `ECG` with the search `zzz`: `0 of 4 shown No entries match.` |
| C13 | `core-ml`, no button; choices `[{"id":"core-ml","label":"Core ML"}]` | the same line |
| C14 | no such view | state kept: `title=ECG cards=4`; no state and `{ id: 'x', tag: 4, label: [] }`: `Press a tag on a card to open the projects that have it.` |
| C15 in use | `[]` | `["__none__","2025","a","a:b","b","c","clinical","Coffee","constructor","d","e","ECG","EEG","f","g","it's \"q\"","python"]` |
| C15 `ec` | offers `["ec"]` | offers `["ec","ECG"]` |
| C15 `ecg` Enter | `["ecg"]` taken | `["ECG"]` taken |
| C15 `ecg` beside `ECG` | `["ECG","ecg"]` taken | nothing taken |
| C15 `learning`, `deep-learning` in use | Enter took `deep-learning` | offers `["learning","deep-learning"]`, Enter takes `learning` |
| C15 `ecg`, `aecg` and `ECG` in use | Enter took `aecg` | offers `["ECG","aecg"]`, Enter takes `ECG` |
| C15 arrow then Enter | `deep-learning` | `deep-learning` |
| C16 | `links`: no choices, `https://x` taken; `waiting-on`: `al` and `nobody` taken | the same two lines |
| C17 | model null; page `Reproduced 2026-08-02 Files`; search none | model `[{"label":"Engine","value":"Godot"},{"label":"Pages","value":"12"},{"value":"https://example.org"},{"label":"Venue type"}]`; page `Engine Godot`, `Pages 12`, `Meta https://example.org` (a link to it), `Meta Venue type`, then `Reproduced 2026-08-02`; search `godot`: `["hub:game"]`; the card draws none of them |
| C17, C18 the form | no field | the rows as the file gives them; unchanged: `formDiffers` false; `Engine` changed to `Unity ` and an empty row added: true, posted `[Engine Unity, Pages 12, "" https://example.org, Venue type ""]`, the empty row left out |
| C18 | `the manifest schema does not name the field` | `project.yml` holds `{ label: Engine, value: "Unity" }`, `{ label: Venue type }`, `{ label: Pages, value: "12" }`, its two comments and its other keys as they were; no rows: the key gone; through the route `200 {"ok":true,"changed":["meta"],"refused":[]}`; undo: `200`, the file as it was |
| C19 | refused as above | an empty row: file unchanged, no refusal, since the rows left are those it holds; a list, a map or a third key: `each row holds a label and a value alone, each a text`; a text: `the value is not a list`; the file unchanged in each |
| C20 | page drawn; `undeclared key meta` | `meta must be a list, not a string` and `meta[0].label must be a text or a number, not a map`, each on its file; the page drawn, `Engine` under Meta for the first, no row for the second |
| C21 | tags read, meta null; both writes `the edit did not verify; nothing was written` | tags and meta read; every write goes through: see below |
| C22 | the view held 0 projects, `No entries match.` | `title=ECG`, `0 projects No entries match.`, neither sentence of a tag |
| C23 | no group, no line | pressed `constructor`, `__none__`, `a:b`, `it's "q"`: each a board titled with it, `cards=1`; the group holds `__none__=1` beside `No tag=6`, and a pick of the value for none shows the six projects without a tag and not `hub:odd` |

C21, a project that is a row of the projects file. On the unchanged tree its writer refused `meta` in a row written on one line (`- { id: rowed, ... }`), and any field such a row had not got, or lost. On the built tree, output in part:

```
C21 write: {"tags":["ECG","new"]} ["tags"] []
  - { id: rowed, tier: research, stage: exploring, title: rowed, tags: [ECG, new], meta: [{ label: Engine, value: Unity }] }
C21 write: {"meta":[{"label":"Engine","value":"Godot"}]} ["meta"] []
  - { id: rowed, tier: research, stage: exploring, title: rowed, tags: [ECG], meta: [{"label":"Engine","value":"Godot"}] }
C21 write: {"meta":null} ["meta"] []
  - { id: rowed, tier: research, stage: exploring, title: rowed, tags: [ECG] }
C21 write: {"tags":["ECG","new"],"meta":[{"label":"Engine","value":"Godot"},{"label":"Venue type","value":""}]} ["tags","meta"] []
  - id: rowed
    ...
    tags: [ECG, new]
    meta:
      - { label: Engine, value: Godot }  # the engine
      - { label: Venue type, value: "" }
C21 write: {"meta":[{"label":"Engine","value":"Godot"}],"tags":["new"]} ["meta","tags"] []
  - { id: rowed, tier: research, stage: exploring, title: rowed, meta: [{"label":"Engine","value":"Godot"}], tags: ["new"] }
```

The new and changed test rows on the unchanged tree: `Tests 19 failed | 239 passed`, every failure a new row. Their failing lines:

- `normalise.test.ts`, six rows: `expected { Object (id, stage, ...) } to match object { tags: [ 'python' ] }` (and `[ '2025' ]`, `[ 'ECG' ]`, `[]`, `{ meta: [ { ...(2) }, ...(3) ] }`, `{ meta: [] }`).
- `writes.test.ts`, three rows: `a research project: rows of label and value, trimmed, an empty one dropped: expected { found: true, changed: [], ...(2) } to deeply equal { found: true, ...(3) }`; the other two the same with `with a list for a value` and `with a third key`. The expected file text of the first row was then written in the form the writer of such rows gives everywhere, `- { label: Engine, value: "Godot" }`; on the unchanged tree the write is refused, so the row fails there with either text.
- `undo.test.ts`, one row: `expected undefined to be defined` (no change was recorded).
- `board-rules.test.ts`, one row: `expected [ 'projects' ] to deeply equal [ 'projects', 'tagged' ]`. Its second new row, a project with another tag, passes on both.
- `exclude.test.ts`, three rows: `expected [ 'upper', 'lower', 'like-none', ...(1) ] to deeply equal [ 'upper', 'lower' ]` (and `[ 'like-none', 'no-tag' ]`, `[ 'no-tag' ]`).
- `hub-facets.test.ts`, five rows: `expected undefined to deeply equal [ Array(1) ]` and the like.

## DONE / NOT DONE

| Deliverable | State | Proof |
|---|---|---|
| 1. One tag, one rule | DONE | `src/lib/data/model/entities/tags.ts`, read by normalise, `boardTakes`, the facet, the board, the entry's tags and the form; `hub-facets.test.ts`, `normalise.test.ts`; C3, C6, C7 |
| 2. The card's line | DONE | `CardLinks.svelte`; C1, C4, C5 |
| 3. The board of a tag | DONE | `state/boards/structure/tag-board.ts`, `Projects.svelte`; C1, C2, C12, C14, C22, C23 |
| 4. The tags of an entry | DONE | `EntryTags.svelte`; C12, C13 |
| 5. The filter group and `match:` | DONE | `exclude.test.ts`, `hub-facets.test.ts`, `board-rules.test.ts`; C7 to C11 |
| 6. The suggestions | DONE | `state/forms/schema.ts`, `MultiSelect.svelte`, `choices.ts`; C15, C16 |
| 7. `meta` of a project | DONE | `writes.test.ts`, `undo.test.ts`, `normalise.test.ts`; C17 to C21 |
| 8. The words and the docs | DONE | the table of sentences below |
| Check 1: `npm run diagrams`, `npm run docs:palette` | DONE | `exit 0` and `exit 0` |
| Check 2: vitest | DONE, with 4 reds that are the base's | first run `Test Files 15 failed / 141 passed (156)`, `Tests 23 failed / 2366 passed / 9 skipped (2398)`: 19 are `Test timed out in 5000ms`, run again alone with `--testTimeout 180000 --hookTimeout 180000`: `Test Files 20 passed (20)`, `Tests 301 passed (301)`. The 4 others are below |
| Check 3: prettier | DONE | `All matched files use Prettier code style!` |
| Check 4: eslint | DONE | no output, `eslint exit 0` |
| Check 5: `npm run check` | DONE | `COMPLETED 5043 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| Check 6: the ASCII gate | DONE | printed nothing |
| Check 7: unused exports | DONE | `322`; `diff` with the base's `unused-exports.txt` prints nothing, so the step added no line |

The four reds of check 2, all in files that `cmp` and `diff -rq` find equal to the base: `comment-width.test.ts` (nine lines in `options.ts`, `sections/boards.ts`, `new-project.ts`, `lists.svelte.ts` and three tests), `size.test.ts` twice (`src/lib/data/sources/config/catalog/options.ts is 914 lines, over the line and not on the list`) and once (`tests/state/system/settings holds 11 items, over the ten a folder may hold`).

The test paths of check 2: `tests/data/snapshot`, `data/shapes`, `data/hubs`, `data/sources/config`, `state/boards`, `state/forms`, `state/client`, `state/life`, `state/shared`, `state/workbench/navigation`, `ui/forms`, `server/edit`, `routes/edit`, `views`, `shell/rail`, and `tests/checks/` `config source tree look imports diagrams`.

## Files, with line counts

`diff -rq` of `src`, `config` and `tests` against the base names these and no other. (out) marks a path outside the brief's write list.

- Config: `config/catalogs/vocab.yml` 370; `config/defaults/layout.yml` 363 (out); `config/options/layout.yml` 368 (out); `config/schemas/collections/projects/projects.yml` 120; `config/text/server.yml` 723; `config/text/views/boards/project.yml` 219; `config/text/views/boards/projects.yml` 112.
- Data: `src/lib/data/model/entities/tags.ts` 100, new; `model/entities/model-entities.ts` 865; `model/index.ts` 866; `shapes/boards/takes.ts` 182; `snapshot/normalise.ts` 756.
- Server: `src/lib/server/edit/writes/manifest.ts` 687; `src/lib/server/edit/entry-edit/entries.ts` 393 (out); `entry-edit/merge.ts` 448 (out).
- State: `src/lib/state/boards/board/` `facets.ts` 407, `filter-menu.ts` 529, `index.ts` 95, `items.ts` 287, `presets.ts` 773, `state.ts` 458; `boards/collection/bar.ts` 611 (out), `boards/collection/index.ts` 785; `boards/structure/map-bar.ts` 312; `boards/structure/tag-board.ts` 50, new; `client/selectors.svelte.ts` 873; `forms/schema.ts` 740.
- UI: `src/lib/ui/forms/choice/MultiSelect.svelte` 303; `choices.ts` 116 (out).
- Views: `src/lib/views/academic/present/acts/filter.svelte.ts` 203 (out); `views/boards/deposits/deposit-show.svelte.ts` 219 (out); `views/boards/projects/Projects.svelte` 475; `views/shared/card/card.ts` 327; `views/shared/card/project/` `CardDetails.svelte` 205, `CardLinks.svelte` 338, `PressBox.svelte` 56; `views/shared/forms/entry/card/EntryFields.svelte` 494, `EntryTags.svelte` 59, new; `entry/edit/FieldControl.svelte` 372; `src/routes/views.ts` 348 (out).
- Tests: `tests/data/snapshot/normalise.test.ts` 437; `tests/routes/edit/undo/undo.test.ts` 765; `tests/server/edit/writes.test.ts` 688; `tests/state/boards/board/` `board-rules.test.ts` 846, `exclude.test.ts` 632, `hub-facets.test.ts` 142.
- Docs: `docs/HELP.md` 687; `docs/apps.md` 860; `docs/data-map.md` 538; `docs/templates.md` 2071; `docs/palette.md` 205 and `docs/diagrams/` `channels`, `layer-data`, `layer-state`, `layer-views`, `layers` (`.dot` and `.svg`), written by their commands.

Why each path outside the list was needed: `present/acts/filter.svelte.ts`, `deposit-show.svelte.ts` and `collection/bar.ts` call the functions that take the words of the tags; `choices.ts` holds the rows of the list box, where the cause of the Enter rule is; `routes/views.ts` has a comment naming the component's own boards; the two `layout.yml` say how `match:` is held; `entry-edit/` is what refused C21.

## Edits to existing assertions, allow lists and predicates

No allow list, threshold or timeout was changed.

- `exclude.test.ts:217`, a call: before `boardFilter(row.items, PRESET, row.named, [], saved, null)`, after `boardFilter(row.items, PRESET, row.named, [], saved, null, new Map())`. The assertion is unchanged.
- `exclude.test.ts` and `hub-facets.test.ts`, the fixture `item()`: `tags: []` added beside `datasets: []`.
- `board-rules.test.ts`, "the boards a project is on": before `expect(boardsTaking(project(row.id), takeContext(CONFIG, row.self))).toEqual(row.boards)`, after the same `toEqual(row.boards)` over `project(row.id, { ...CASES[row.id], tags: row.tags })` and a config with one more board, `tagged: { label: 'Tagged', match: { tags: ['ECG'] } }`. The older rows give no tags and keep their expected boards, so they check too that the board takes none of them.
- Predicates in source: `WRITABLE` of `manifest.ts` gains `metalist`; `rowsValue` takes the refusal and the keys a row may hold, `rows` keeping its own words and any key; `boardTakes` compares `tags` by `tagKey`; `mergeFlowMap` of `merge.ts` passes over a key written alone (`{ id, title: a }`) where null is wanted, where it refused.

## Judgment calls, each reversible

1. **A one-line entry of any collection can now gain and lose a field.** C21 asks that a project that is a row be saved with the same result. The entry writer put a new field on a line of its own after the row, took the whole line for a cleared one and wrote a list of rows as a block, so for `- { ... }` its own check refused all three. `applyEntryField` now makes these edits between the braces with `mergeFlowMap`, which stood beside it. It is the writer of every collection, so a one-line funding entry gains it too. A list added there is written as `mergeFlowMap` writes one, `tags: ["new"]` and `meta: [{"label":"Engine","value":"Godot"}]`, valid YAML and quoted. A comment beside such a row, or a row over several lines, was read in the code (only the bytes of the field are cut or added) and not run.
2. A picked tag no project writes is shown as it was saved, and the bar saves a tag's key, which is in small letters: a pick of `ECG` whose last project loses it is then listed as `ecg` at 0.
3. A tag named `__none__` is kept apart from the value for none by a space in front of its filter value (`tagValue`), which no key can hold, since a key is trimmed.
4. In the form's box the typed word stands first; a word the field holds already gives no row and Enter takes nothing; with an empty box Enter takes the first choice, as in every such field.
5. "First in alphabetical order" is `localeCompare`, which puts `ecg` before `ECG`.
6. `meta: Engine`, a text in place of a list, is drawn as a row of that value beside the finding of the schema, as an entry's page draws it.
7. An entry's `tags` is pressed by the field's name with neither `options` nor `foreign_key`, whatever the collection.
8. The press's tip reads "open the projects with this tag"; the refusal of a wrong row reads "each row holds a label and a value alone, each a text". Neither was given in the brief.
9. `filterGroups` and `boardFilter` take the words of the tags as a required last argument, so no bar can leave them out.
10. The comment of `facet_tones` in `vocab.yml`, its help in `config/options/catalogs/vocab.yml`, and the lines on it in `docs/data-map.md` and `docs/templates.md` list no group by name, so none needed a new name and `config/options/catalogs/vocab.yml` is not changed.

Ids and keys: a tag of no words is no tag and opens nothing (C5); tags equal by the rule are one row, one tab and one filter value (C2, C3); a tab's `id` is the tag's key, so two tags never share a tab; the drawn lists key by place and words, so two rows of `meta` with one label are both drawn; `tag_board` as a key of `boards:` is refused by the rule that a board may not take a module's view id.

New exports and the existing helpers looked for first (`grep -rn "pressedState\|metaPairs\|entryOpener\|shownTags" src`): the tag's press reuses `pressedState`, its line `shownTags` and `PressBox`, the page's rows `metaPairs` and `RecordField`, the write `rowsValue`, the board `idsPreset`.

## The visible changes, for the look

Nothing here was seen on screen by me; the last column says what ran without a page.

| View and state | Before | After | Ran |
|---|---|---|---|
| Any board, a project with tags | no line of them | a line TAGS after DATASETS, each tag with `#`, three then "+n", which draws the rest | C1, C4 |
| Press a tag of that card | nothing | in the same pane a board titled with the tag, every project of every hub with it, finished ones too, no New project; a second press in another case is the same tab | C1, C2 |
| Funding, Applications, Talks & Events, Education, a card and a page with `tags` | the tags are words | they look the same, take the chip surface under the pointer, and a press opens that board and not the entry | C12 |
| A tag only an entry has | nothing | "No project has the tag clinical." | C12 |
| More of the bar of a board, Present, the Map, Deposits | no Tags | Tags after Datasets, in the hue of Datasets, "No tag" last | C7 to C10 |
| Editor of a project or an entry, the box Tags | nothing offered | the tags in use under the box, narrowed by typing; a new word stands first and Enter takes it | C15 |
| A project's page with `meta` | no such fields | one field per row at the top of the right column, over REPRODUCED; a row with no label under META | C17 |
| Editor of a project | no Meta | Meta after Tags in Core, rows of label and value to add and remove | C18 |
| Search box of a board | does not find a word of `meta` | finds the project | C17 |
| Palette | no such view | "Projects of a tag" with `#`; opened there: "Press a tag on a card to open the projects that have it." | `docs/palette.md`, C14 |

Two more things a reader can meet: the hover help of the form's Tags says what tags do, and a save of a one-line entry that was refused is written (call 1).

## Sentences about the changed behaviour

Rewritten or added:

- `docs/HELP.md`: Project boards (three lines: the TAGS line and its board, what one tag is, the group Tags), Project (the rows of `meta`), Editor (the tags in use), Entry (the press on a tag).
- `docs/data-map.md`: the row of `links`, `tags`, `year`; a row for `meta`. `docs/templates.md`: `# tags:` and `# meta:` of `project.yml`. `docs/apps.md`: `meta?` in the row `projects`.
- `config`: the help of `tags`, the row and help of `meta` and the type list at the head of `projects.yml`; the comment of `boards:` in `defaults/layout.yml` and the help of a `match` value in `options/layout.yml`.
- Head comments: `takes.ts`, `facets.ts`, `items.ts`, `presets.ts`, `collection/index.ts`, `schema.ts`, `choices.ts`, `MultiSelect.svelte`, `FieldControl.svelte`, `present/acts/filter.svelte.ts`, `deposit-show.svelte.ts`, `Projects.svelte` (both), `card.ts`, `CardDetails.svelte`, `CardLinks.svelte`, `PressBox.svelte`, `EntryFields.svelte`.
- Doc comments: `Project.tags`; `NONE`, `idsBoardPreset`, `haystack`, `facetValues`, `facetLabel`, `orderValues`, `filterGroups`, `boardFilter`, `metaPairs`, the `ids` key and `MATCH_FIELDS` of `takes.ts`, `FormField.type`, `choicesFor`, `manifestPayload`, `formValue`, `formDiffers`, `rowsValue`, `setEntryFields`, `applyEntryField`, `registerBoards`; the head comments of `exclude.test.ts` and `hub-facets.test.ts` and the comment of `FIELD_ROWS` in `undo.test.ts`.

Still true, read again:

- `docs/HELP.md`: the lines on `match`, on picking and excluding, on a group with one value, on a deck's filter, Map, Deposits and Collection views (More there keeps Category, Stage, Form, Tier, Role and Pillar). `docs/data-map.md`: the table of types, `facet_tones`. `docs/templates.md`: `facet_tones`, the keys of a schema line, the `meta` of the other collections.
- Head comments: `map-bar.ts`, `collection/bar.ts`, `selectors.svelte.ts`, `state/life/present.ts`, `record-board.ts`, `state/boards/focus/tab.ts` and `filter.ts` (their own lists of groups), `state.ts`, `manifest.ts`, `merge.ts`, `entries.ts`, `lines.ts`, `record-values.ts`, `Tag.svelte`, `HubLines.svelte`, `NamedBy.svelte`, `writes.test.ts`, `board-rules.test.ts`, `normalise.test.ts`.

The grep for words that compare with an earlier state (`before|used to|no longer|still|always|previously`) over the added lines of `src`, `tests`, `config` texts and the docs has five hits, none of them history: "holds before any filter", "`items` before any filter", "None before the first snapshot", "is dropped before the board reads it" and "a row of its own before the matches". The sixth, "`full` always the full title", is in the untouched part of the comment of `boards:`.

The grep of the new names (`grep -rnE "tag_board|TAG_VIEW|facet_tag|no_tag|open_projects_of_tag|MATCH_FIELDS" src config tests docs --exclude=local.yml`) finds them only in the files listed above, and `grep -rn "boardFilter(\|filterGroups(" src tests` finds each caller with the new argument.

## Runs of the last round

Once. The 19 tests that ran out of time were run again alone, once, as the brief says. No red line called for a change after it. `.agents/scratch/` is removed, and `ps` shows no process of mine.

## Appendix: the case-run program

Put the five files in `.agents/scratch/` and run the command at the top. Two comments, an alias of `it` and three unused lines of the program that ran are left out of `cases.run.ts` here.

`vitest.config.ts`:

```ts
import { defineConfig, type UserConfig } from 'vite';
import base from '../../vite.config.ts';

export default defineConfig(async (env) => {
    const made = (await (base as (one: typeof env) => UserConfig)(env)) as UserConfig & {
        test: Record<string, unknown>;
    };
    delete made.test.projects;
    return {
        ...made,
        resolve: { conditions: ['browser'] },
        test: {
            ...made.test,
            expect: {},
            environment: 'jsdom',
            include: ['.agents/scratch/**/*.run.ts'],
            server: { deps: { inline: [/svelte/, /bits-ui/, /runed/] } }
        }
    } as UserConfig;
});
```

`dom.ts`:

```ts
// What jsdom lacks and the page's stores reach for.
const nothing = (): void => undefined;
Object.assign(document, { fonts: { addEventListener: nothing, removeEventListener: nothing, ready: Promise.resolve() } });
Object.assign(globalThis, {
    ResizeObserver: class { observe = nothing; unobserve = nothing; disconnect = nothing; },
    IntersectionObserver: class { observe = nothing; unobserve = nothing; disconnect = nothing; },
    matchMedia: () => ({ matches: false, addEventListener: nothing, removeEventListener: nothing }),
    fetch: () => new Promise(() => undefined)
});
Element.prototype.scrollIntoView = nothing;
Element.prototype.animate = (() => ({ cancel: nothing, finished: Promise.resolve() })) as never;
```

`Grouped.svelte`:

```svelte
<script lang="ts">
    import TooltipGroup from '../../src/lib/ui/menu/TooltipGroup.svelte';
    import type { Component } from 'svelte';

    let { component: Drawn, given }: { component: Component<Record<string, unknown>>; given: Record<string, unknown> } =
        $props();
</script>

<TooltipGroup>
    <Drawn {...given} />
</TooltipGroup>
```

`world.ts`:

```ts
// The workspace of two hubs the case runs read: `hub`, the primary, and `lab`.
import { workspaceVocabs } from '../../src/lib/data/index.ts';
import { primaryConfig } from '../../src/lib/server/files/roots.ts';
import { plantHub, workspaceWith } from '../../tests/fixtures/hubs/workspace.ts';
import { built } from '../../tests/data/sources/manifests/walk-fixture.ts';
import { HUB_FILE } from '../../src/lib/data/helpers/hub-names.ts';
import {
    engineDir,
    glyphCatalog,
    loadConfig,
    textCatalog
} from '../../src/lib/data/sources/config.ts';
import { plantScratch } from '../../tests/fixtures/scratch.ts';
import { createClientState } from '../../src/lib/state/client/context.ts';
import { setCatalog, setGlyphs } from '../../src/lib/state/shared/words/text.ts';
import { setVocab } from '../../src/lib/state/shared/words/tones.ts';

const file = (id: string, stage: string, rest: string[]): string =>
    [`id: ${id}`, 'tier: research', `stage: ${stage}`, `title: ${id}`, 'lead: [me]', ...rest, ''].join('\n');

const PROJECTS: Record<string, string> = {
    alpha: file('alpha', 'exploring', ['domain: heart', 'datasets: [mimic]', 'tags: [ECG, python]']),
    gamma: file('gamma', 'exploring', ['domain: brain', 'tags: [ECG]']),
    dup: file('dup', 'revision', ["tags: [EEG, eeg, ' eeg ']"]),
    seven: file('seven', 'exploring', ['tags: [a, b, c, d, e, f, g]']),
    none: file('none', 'exploring', []),
    emptylist: file('emptylist', 'exploring', ['tags: []']),
    blank: file('blank', 'exploring', ["tags: ['']"]),
    text: file('text', 'exploring', ['tags: python']),
    number: file('number', 'exploring', ['tags: [2025]']),
    odd: file('odd', 'exploring', ["tags: [constructor, __none__, 'a:b', 'it''s \"q\"']"]),
    game: file('game', 'exploring', [
        'reproduced: { status: reproduced, date: 2026-08-02 }',
        'meta:',
        '  - { label: Engine, value: Godot }',
        '  - { label: Pages, value: 12 }',
        "  - { value: 'https://example.org' }",
        '  - { label: Venue type }'
    ]),
    badtext: file('badtext', 'exploring', ['meta: Engine']),
    badmap: file('badmap', 'exploring', ['meta: [{ label: { a: 1 } }]'])
};

const FUNDING = [
    'entries:',
    '  - { key: zon, title: ZonMw, tags: [clinical, ECG], related: [alpha], meta: [{ label: Venue type }] }',
    ''
].join('\n');

/** A file whose `tags` holds the keys of a fixed list, beside a free one. */
const NOTES = [
    'schema:',
    '  - { field: key, type: text, primary_key: true }',
    '  - { field: title, type: text, display: 1 }',
    '  - { field: tags, type: tags, options: [{ key: core-ml, label: "Core ML" }] }',
    'entries:',
    '  - { key: one, title: A note, tags: [core-ml] }',
    ''
].join('\n');

const ROWFILE = [
    'entries:',
    '  - { id: rowed, tier: research, stage: exploring, title: rowed, tags: [ECG], meta: [{ label: Engine, value: Unity }] }',
    ''
].join('\n');

const settings = (root: string): string =>
    [
        'collections:',
        `  - { key: projects, file: { root: ${root}, path: .oculus/data/projects/projects.yml }, registry: projects }`,
        `  - { key: funding, file: { root: ${root}, path: lists/funding.yml }, registry: funding }`,
        `  - { key: people, file: { root: ${root}, path: lists/people.yml }, registry: people }`,
        `  - { key: domains, file: { root: ${root}, path: lists/domains.yml }, registry: domains }`,
        `  - { key: datasets, file: { root: ${root}, path: lists/datasets.yml }, registry: datasets }`,
        `  - { key: notes, file: { root: ${root}, path: lists/notes.yml } }`,
        ''
    ].join('\n');

export function world() {
    const files: Record<string, string> = {
        [HUB_FILE]: settings('hub'),
        '.oculus/data/projects/projects.yml': ROWFILE,
        'lists/funding.yml': FUNDING,
        'lists/people.yml': 'entries:\n  - { key: me, name: Me, tags: [Coffee] }\n',
        'lists/domains.yml':
            'entries:\n  - { key: heart, title: Heart }\n  - { key: brain, title: Brain }\n',
        'lists/datasets.yml': 'datasets:\n  - { key: mimic, name: MIMIC-IV }\n',
        'lists/notes.yml': NOTES
    };
    for (const [id, body] of Object.entries(PROJECTS)) files[`projects/${id}/project.yml`] = body;
    const hub = plantHub(plantScratch('oculus-cases-', files), undefined, 'hub');
    const lab = plantHub(
        plantScratch('oculus-cases-lab-', {
            [HUB_FILE]: settings('lab'),
            'projects/beta/project.yml': file('beta', 'published', ['tags: [ecg]'])
        }),
        undefined,
        'lab'
    );
    const folders = [
        { key: 'hub', dir: hub },
        { key: 'lab', dir: lab }
    ];
    const loaded = loadConfig(engineDir(), { hub });
    const open = workspaceWith([{ name: 'hub', dir: hub }, { name: 'lab', dir: lab }], 'hub').open();
    const portfolio = primaryConfig(loaded.config, open);
    const snapshot = built(hub, loaded.config, open, lab);
    const { vocabs } = workspaceVocabs(
        { name: 'hub', dir: hub },
        loaded,
        [{ key: 'lab', dir: lab }],
        (dir: string) => loadConfig(engineDir(), { hub: dir }),
        { folders: ['hub', 'lab'], own: loadConfig(engineDir()).config },
        folders
    );
    return { hub, lab, snapshot, config: loaded.config, vocabs, loaded, portfolio };
}

export type World = ReturnType<typeof world>;

/** A client holding the world, `portfolio` false for a page before the portfolio arrived. */
export function clientOf(at: World, portfolio = true) {
    const catalog = textCatalog(at.config);
    setCatalog(catalog);
    setGlyphs(glyphCatalog(at.config));
    setVocab(at.vocabs);
    const client = createClientState();
    client.layout.apply({ root: { kind: 'pane', tabs: [], active: '' } });
    client.fs.roots = () => [
        { key: 'hub', dir: at.hub, hub: true },
        { key: 'lab', dir: at.lab, hub: true }
    ];
    client.fs.primary = () => 'hub';
    client.fs.primaryHub = () => ({ key: 'hub', root: 'hub', path: '' });
    client.entities.receive({
        channel: 'config',
        version: 1,
        payload: { config: at.config, hubs: at.vocabs, text: catalog, from: {}, findings: [] }
    } as never);
    if (portfolio) {
        client.entities.receive({ channel: 'portfolio', version: 1, payload: at.snapshot } as never);
    }
    return client;
}
```

`cases.run.ts`:

```ts
// Prints the result of each case of the brief for its input. It asserts nothing.
import './dom.ts';
import { readFileSync, writeFileSync } from 'node:fs';
import { flushSync, mount, unmount, type Component } from 'svelte';
import { expect } from 'vitest';
import { it } from '../../tests/fixtures/scratch.ts';
import { STATE_KEY } from '../../src/lib/state/client/use.ts';
import { TIP_KEY, createTipIds } from '../../src/lib/ui/menu/tip-ids.ts';
import { boardItems, boardItemFor, tagWords } from '../../src/lib/state/boards/board/items.ts';
import { mapPreset, presetFor, type BoardItem } from '../../src/lib/state/boards/board/presets.ts';
import { boardFilter, filterSet } from '../../src/lib/state/boards/board/filter-menu.ts';
import { mapBar } from '../../src/lib/state/boards/structure/map-bar.ts';
import { vocabOf } from '../../src/lib/state/shared/words/tones.ts';
import { choicesFor, fieldValues, formDiffers, formFields, formValue, manifestPayload } from '../../src/lib/state/forms/schema.ts';
import { writeManifest } from '../../src/lib/server/edit/writes.ts';
import { handleWrite } from '../../src/lib/server/edit/writes.ts';
import Projects, * as projectsModule from '../../src/lib/views/boards/projects/Projects.svelte';
import CardLinks from '../../src/lib/views/shared/card/project/CardLinks.svelte';
import CardDetails from '../../src/lib/views/shared/card/project/CardDetails.svelte';
import EntryFields from '../../src/lib/views/shared/forms/entry/card/EntryFields.svelte';
import FieldControl from '../../src/lib/views/shared/forms/entry/edit/FieldControl.svelte';
import Grouped from './Grouped.svelte';
import { clientOf, world, type World } from './world.ts';
import { configFor, hub, manifestPath } from '../../tests/server/edit/writes-fixture.ts';
import { TOKEN, changesOf, manifestOf, request, target, undone } from '../../tests/routes/edit/write-fixture.ts';

const say = (name: string, ...what: unknown[]): void => {
    const words = what.map((one) => (typeof one === 'string' ? one : JSON.stringify(one)));
    process.stdout.write(`${name}: ${words.join(' ')}\n`);
};

type Client = ReturnType<typeof clientOf>;

const TAG_VIEW = 'tag_board';

/** Draw a component in the client's page and hand back its box. */
function drawn(component: unknown, props: Record<string, unknown>, client: Client) {
    const box = document.createElement('div');
    document.body.append(box);
    const held = mount(Grouped as Component<never>, {
        target: box,
        props: { component, given: props } as never,
        context: new Map<unknown, unknown>([
            [STATE_KEY, client],
            [TIP_KEY, createTipIds()]
        ])
    });
    flushSync();
    return { box, end: () => void unmount(held) };
}

const words = (box: Element): string => (box.textContent ?? '').replace(/\s+/g, ' ').trim();

function lines(box: Element): string[] {
    return [...box.querySelectorAll('.taglist')].map(words);
}

function tabs(client: Client): unknown[] {
    const seen: unknown[] = [];
    const walk = (node: { kind?: string; tabs?: unknown[]; children?: unknown[] }): void => {
        for (const tab of node.tabs ?? []) {
            const { view, state } = tab as { view: string; state: unknown };
            seen.push([view, state]);
        }
        for (const child of (node.children ?? []) as never[]) walk(child);
    };
    walk(client.layout.hosts()[0].workbench.root as never);
    return seen;
}

/** The tag board drawn over a tab state, with the projects it holds. */
function boardText(client: Client, state: unknown, saved?: unknown): string {
    if (saved !== undefined) client.ui.setInstanceState('tab', saved);
    else client.ui.setInstanceState('tab', undefined);
    try {
        const one = drawn(Projects, { instance: { id: 'tab', view: TAG_VIEW, state } }, client);
        const title = one.box.querySelector('[class*="title"]');
        const cards = [...one.box.querySelectorAll('[data-record], article, .card')].length;
        const said = words(one.box);
        one.end();
        return `title=${title === null ? '?' : words(title)} cards=${cards} words=${said.slice(0, 700)}`;
    } catch (error) {
        return `threw ${String(error).slice(0, 200)}`;
    }
}

function press(box: Element, label: string): string {
    const button = [...box.querySelectorAll('button')].find((one) => words(one) === label);
    if (button === undefined) return `no button "${label}"`;
    button.click();
    flushSync();
    return `pressed "${label}"`;
}

function preset(at: World) {
    return mapPreset(at.config, vocabOf);
}

function group(at: World, items: BoardItem[], saved: unknown, key = 'tag') {
    const made = boardFilter(items, preset(at), true, ['hub', 'lab'], saved, 7, tagWords(at.snapshot));
    const held = made.groups.find((one) => one.id === key);
    return {
        heading: held?.heading,
        tone: held?.tone,
        items: held?.items.map((one) => `${one.label}=${one.count}${one.active ? '+' : ''}${one.excluded ? '-' : ''}`),
        shown: made.shown.map((one) => one.id),
        set: filterSet(made)
    };
}

it('the cases of the display', { timeout: 120000 }, () => {
    const at = world();
    const client = clientOf(at);
    const items = boardItems(at.snapshot, preset(at));
    const of = (id: string): BoardItem => {
        const found = items.find((one) => one.id === id);
        if (found === undefined) throw new Error(`no ${id} in ${items.map((one) => one.id).join()}`);
        return found;
    };
    say('projects', items.map((one) => [one.id, one.project.tags ?? null]));
    const card = (id: string) => drawn(CardLinks, { item: of(id) }, client);

    const alpha = card('hub:alpha');
    say('C1 lines', lines(alpha.box));
    say('C1 press', press(alpha.box, 'ECG'), tabs(client));
    say('C1 board', boardText(client, tabs(client).at(-1)?.[1 as never]));
    const beta = card('lab:beta');
    say('C2 press', press(beta.box, 'ecg'), tabs(client));
    const dup = card('hub:dup');
    say('C3 line', lines(dup.box), 'model', of('hub:dup').project.tags);
    const seven = card('hub:seven');
    say('C4 line', lines(seven.box));
    say('C4', press(seven.box, '+4'), lines(seven.box));
    for (const id of ['hub:none', 'hub:emptylist', 'hub:blank']) {
        say('C5 line', id, lines(card(id).box));
    }
    say('C6', of('hub:text').project.tags, of('hub:number').project.tags, lines(card('hub:text').box), lines(card('hub:number').box));
    say('C7 group', group(at, items, { mine: false }));
    const two = [of('hub:gamma'), of('lab:beta'), of('hub:none')];
    for (const order of [two, [...two].reverse()]) {
        const projects = Object.fromEntries(order.map((one) => [one.id, one.project]));
        const snapshot = { ...at.snapshot, entities: { ...at.snapshot.entities, projects } };
        say('C7 one of each', group(at, boardItems(snapshot, preset(at)), { mine: false }).items);
    }
    for (const key of ['tag', 'dataset'] as const) {
        const value = key === 'tag' ? 'ecg' : 'mimic';
        for (const saved of [
            { filters: { [key]: [value] } },
            { excluded: { [key]: [value] } },
            { filters: { [key]: [value], domain: ['heart'] } }
        ]) {
            say(`C8 ${key}`, saved, group(at, items, { mine: false, ...saved }, key));
        }
    }
    for (const stage of [[], ['published'], ['exploring']]) {
        const bar = mapBar({
            items,
            preset: preset(at),
            filters: { stage, ...(stage[0] === 'published' ? { tag: ['ecg'] } : {}) },
            excluded: {},
            search: '',
            mine: false,
            named: true,
            hubs: ['hub', 'lab'],
            config: at.config,
            wordsOf: vocabOf
        });
        say('C9 map', stage, bar.groups.find((one) => one.id === 'tag')?.items.map((one) => `${one.label}=${one.count}`), bar.kept.map((one) => one.id));
    }
    say('C10 one the board lacks', group(at, [of('hub:none')], { mine: false, filters: { tag: ['ecg'] } }));
    say('C10', group(at, items, { mine: false, filters: { tag: ['Gone Tag'] } }));
    say('C23 group', group(at, items, { mine: false, filters: { tag: ['__none__'] } }));
    say('C23 constructor', group(at, items, { mine: false, filters: { tag: ['constructor'] } }).shown);
    say('C23 line', lines(card('hub:odd').box));

    const config = { ...at.config, boards: { tagged: { label: 'x', match: { tags: ['ECG'] } } } };
    say('C11', boardItems(at.snapshot, presetFor('tagged', config, vocabOf)).map((one) => one.id));

    const funding = at.snapshot.entities.collections['hub:funding'];
    const entry = funding.entries[0];
    const fields = (column?: string) =>
        drawn(EntryFields, { entry, collection: 'funding', schema: funding.schema, root: 'hub', onsaid: () => undefined, more: false, column }, client);
    for (const column of [undefined, 'right']) {
        const one = fields(column);
        say('C12 entry', column ?? 'card', words(one.box), press(one.box, 'clinical'), tabs(client).at(-1));
        one.end();
    }
    say('C12 board', boardText(client, tabs(client).at(-1)?.[1 as never]));
    say('C12 search', boardText(client, { id: 'ecg', tag: 'ECG', label: 'ECG' }, { mine: false, search: 'zzz' }));
    const notes = at.snapshot.entities.collections['hub:notes'];
    const fixed = drawn(EntryFields, { entry: notes.entries[0], collection: 'notes', schema: notes.schema, root: 'hub', onsaid: () => undefined, more: false }, client);
    say('C13', words(fixed.box), press(fixed.box, 'core-ml'), choicesFor({ ...(notes.schema ?? []).find((one) => one.field === 'tags'), label: 'Tags', section: '' } as never, at.snapshot, at.config, 'hub'));
    say('C14 none', boardText(client, {}));
    say('C14 wrong', boardText(client, { id: 'x', tag: 4, label: [] }));
    say('C14 kept', boardText(client, { id: 'ecg', tag: 'ECG', label: 'ECG' }));
    for (const name of ['constructor', '__none__', 'a:b', `it's "q"`]) {
        const odd = card('hub:odd');
        press(odd.box, '+1');
        say('C23 press', press(odd.box, name), tabs(client).at(-1), boardText(client, (tabs(client).at(-1) as never[])?.[1]).slice(0, 160));
    }
    const early = clientOf(at, false);
    say('C22', boardText(early, { id: 'ecg', tag: 'ECG', label: 'ECG' }));
    say('views', (projectsModule as { registration?: { id: string }[] }).registration?.map((one) => one.id));
});

/** Type words into the box of a list of choices and press keys, and tell what was handed out. */
function typed(client: Client, field: Record<string, unknown>, choices: unknown, value: string[], text: string, keys: string[]): string {
    const given: unknown[] = [];
    const one = drawn(FieldControl, { field, value, onchange: (next: unknown) => given.push(next), choices: () => choices }, client);
    const box = one.box.querySelector('input[type=search]') as HTMLInputElement;
    box.focus();
    box.value = text;
    box.dispatchEvent(new Event('input', { bubbles: true }));
    flushSync();
    const offered = [...one.box.querySelectorAll('.choices button, .choices .tag')].map(words);
    for (const key of keys) {
        box.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
        flushSync();
    }
    one.end();
    return `offers ${JSON.stringify(offered)} then ${keys.join()} hands ${JSON.stringify(given)}`;
}

it('the cases of the forms', { timeout: 120000 }, () => {
    Element.prototype.scrollIntoView = () => undefined;
    const at = world();
    const client = clientOf(at);
    const form = formFields({ ...at.config, ...vocabOf('hub') });
    const field = (name: string) => form.find((one) => one.field === name);
    const tags = field('tags');
    const own = choicesFor(tags as never, at.snapshot, at.config, 'hub');
    say('C15 in use', own.map((one) => one.id));
    const some = (...ids: string[]) => ids.map((id) => ({ id, label: id }));
    say('C15 ec', typed(client, tags as never, own, [], 'ec', []));
    say('C15 ecg Enter', typed(client, tags as never, own, [], 'ecg', ['Enter']));
    say('C15 ecg beside ECG', typed(client, tags as never, own, ['ECG'], 'ecg', ['Enter']));
    say('C15 learning', typed(client, tags as never, some('deep-learning'), [], 'learning', ['Enter']));
    say('C15 aecg', typed(client, tags as never, some('aecg', 'ECG'), [], 'ecg', ['Enter']));
    say('C15 arrow', typed(client, tags as never, some('deep-learning'), [], 'learning', ['ArrowDown', 'Enter']));
    say('C15 new', typed(client, tags as never, own, [], 'fresh', ['Enter']));
    say('C16 links', choicesFor(field('links') as never, at.snapshot, at.config, 'hub'), typed(client, field('links') as never, [], [], 'https://x', ['Enter']));
    const waiting = field('waiting-on');
    const people = choicesFor(waiting as never, at.snapshot, at.config, 'hub');
    say('C16 waiting-on', typed(client, waiting as never, people, [], 'al', ['Enter']), typed(client, waiting as never, people, [], 'nobody', ['Enter']));
    const entryTags = { field: 'tags', label: 'Tags', type: 'tags', section: 'Core' };
    say('C16 entry tags', choicesFor(entryTags, at.snapshot, at.config, 'hub').map((one) => one.id));

    const items = boardItems(at.snapshot, preset(at));
    const game = items.find((one) => one.id === 'hub:game') as BoardItem;
    say('C17 model', (game.project as { meta?: unknown }).meta ?? null);
    const page = drawn(CardDetails, { item: game, onsaid: () => undefined, documents: false }, client);
    say('C17 page', words(page.box), [...page.box.querySelectorAll('a')].map((one) => one.getAttribute('href')));
    say('C17 search', boardFilter(items, preset(at), true, [], { mine: false, search: 'godot' }, 7, tagWords(at.snapshot)).shown.map((one) => one.id));
    say('C17 card', words(drawn(CardLinks, { item: game }, client).box));
    const meta = field('meta');
    say('C18 field', meta ?? null);
    for (const id of ['hub:badtext', 'hub:badmap']) {
        const project = at.snapshot.entities.projects[id];
        const item = boardItemFor(at.snapshot, project, preset(at));
        say('C20', id, (project as { meta?: unknown }).meta ?? null, words(drawn(CardDetails, { item, onsaid: () => undefined, documents: false }, client).box));
    }
    say('C20 findings', at.snapshot.findings.filter((one) => JSON.stringify(one).includes('meta')).map((one) => [one.file?.split('/').slice(-2).join('/'), one.message, one.values]));
    const rowed = at.snapshot.entities.projects['hub:rowed'];
    say('C21 model', rowed?.tags ?? null, (rowed as { meta?: unknown })?.meta ?? null, rowed?.row ?? null);
    if (meta !== undefined) {
        const held = fieldValues(game.project, () => false).meta;
        const edit = formValue(meta, held) as { label: string; value: string }[];
        const next = [...edit.map((one) => (one.label === 'Engine' ? { ...one, value: 'Unity ' } : one)), { label: ' ', value: '' }];
        say('C18 edit', edit, formDiffers(meta, edit, held), formDiffers(meta, next, held), manifestPayload({ meta: next }, ['meta'], form, { meta: held }).body);
    }
    const path = `${at.hub}/.oculus/data/projects/projects.yml`;
    const row = (fields: Record<string, unknown>, text?: string): void => {
        if (text !== undefined) writeFileSync(path, text);
        const out = writeManifest(at.hub, at.portfolio, 'rowed', fields);
        say('C21 write', fields, out.changed, out.refused, `\n${readFileSync(path, 'utf8')}`);
    };
    const flow = readFileSync(path, 'utf8');
    row({ title: 'x' }, flow);
    row({ tags: ['ECG', 'new'] }, flow);
    row({ meta: [{ label: 'Engine', value: 'Godot' }] }, flow);
    const block = 'entries:\n  - id: rowed\n    tier: research\n    stage: exploring\n    title: rowed\n    tags: [ECG]\n    meta:\n      - { label: Engine, value: Unity }  # the engine\n';
    row({ tags: ['ECG', 'new'], meta: [{ label: 'Engine', value: 'Godot' }, { label: 'Venue type', value: '' }] }, block);
    row({ meta: null }, block);
    row({ meta: null }, flow);
    row({ tags: null, title: 'y, z' }, flow);
    row({ venue: 'npj, Heart' }, flow);
    row({ meta: [{ label: 'A', value: 'x, "y": z' }] }, 'entries:\n  - id: rowed\n    tier: research\n    stage: exploring\n    title: rowed\n');
    const flat = 'entries:\n  - { id: rowed, tier: research, stage: exploring, title: rowed }\n';
    row({ meta: [{ label: 'Engine', value: 'Godot' }], tags: ['new'] }, flat);
});

it('the cases of the write', { timeout: 120000 }, async () => {
    const BODY = [
        'id: alpha',
        'tier: research',
        'stage: submitted',
        'title: "A title"  # the name',
        'meta:',
        '  - { label: Engine, value: Godot }',
        '  - { label: Venue type }',
        '# the year',
        'year: 2026',
        ''
    ].join('\n');
    for (const [name, value] of [
        ['C18 three rows', [{ label: ' Engine', value: 'Unity' }, { label: 'Venue type', value: '' }, { label: 'Pages', value: 12 }]],
        ['C18 none', []],
        ['C19 empty row', [{ label: 'Engine', value: 'Godot' }, { label: ' ', value: '' }, { label: 'Venue type' }]],
        ['C19 a list', [{ label: 'Engine', value: ['a'] }]],
        ['C19 a map', [{ label: { a: 1 }, value: 'x' }]],
        ['C19 a third key', [{ label: 'Engine', value: 'a', other: 'b' }]],
        ['C19 a text', 'Engine']
    ] as const) {
        const root = hub(BODY);
        const out = writeManifest(root, configFor(), 'alpha', { meta: value });
        const text = readFileSync(manifestPath(root), 'utf8');
        say(name, out.changed, out.refused, text === BODY ? 'file unchanged' : `\n${text}`);
    }
    const into = target();
    const before = manifestOf(into);
    const response = await handleWrite(
        request({ kind: 'manifest', id: 'hub:alpha', fields: { meta: [{ label: 'Engine', value: 'Godot' }] } }),
        TOKEN,
        into
    );
    say('C18 route', response.status, await response.json(), manifestOf(into) === before ? 'file unchanged' : 'file changed');
    const change = changesOf(into)[0];
    if (change !== undefined) {
        const back = await undone(into, change);
        say('C18 undo', back.status, manifestOf(into) === before);
    }
    expect(true).toBe(true);
});
```
