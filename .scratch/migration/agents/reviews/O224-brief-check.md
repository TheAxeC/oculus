# Step O224 brief check (on main at 6574a4e7c)

Main at 6574a4e7c differs from the brief's base e3aef37de only in the state file (`git diff --stat e3aef37de 6574a4e7c` prints `.scratch/migration/orchestrator-state.md | 14 ++++++++++++--`, 1 file changed). Every read below was on main.

The brief has four defects the orchestrator has to fix before dispatch:
- The write list leaves out two files the approved screen list needs: `EntryCard.svelte`, which draws a person's strip and a funding scheme's strip, and the chip schema.
- The premise about `guarded.md` is wrong: entries G12 and G13 cover the catalogs the step edits.
- The Settings field list of the chip rows, `config/options/catalogs/vocab.yml`, is not handled.
- The tooltip of a project's button is defined differently in "What to build" and in C1.

## 1. Names

- `CrossGroup.warn` and `HeldGroup.warn`. `grep -rn "\.warn\b\|warn:" src/lib/state/boards/structure src/lib/views/shared/links` prints:
  - `cross-links.ts:43`, `:78`, `:246`, `:318`, `:326` and `:343`
  - `CrossLinks.svelte:94` and `:204` (the `.warn` style rule)
  
  All of these are in the write list. Outside it, `grep -rn "CrossMember\|CrossGroup\b" src tests` finds `RecordCard.svelte:75,142`, also in the write list, which uses only the type. No test names either type.
- Callers of `groupProjects`, from `grep -rn "groupProjects\|stageGroup\|crossLinks(\|roleLinks(\|drawnProjects(\|stripProjects(" src tests config docs README.md`:
  - Inside `cross-links.ts`: `crossLinks` (:156), `roleLinks` (:200) and `drawnProjects` (:236).
  - `record-board.ts:213`, reached through `recordButtons`, which `recordRow` (:257) calls. `recordRow` is called from `Person.svelte:157`, `Entry.svelte:179` and `Project.svelte:125`.
  - `RecordCard.svelte:199`, `ProjectCard.svelte:153` and `RadarCard.svelte:139`.
- Callers of the wrappers, outside the write list:
  - `src/lib/views/shared/forms/entry/card/EntryCard.svelte:207` (`roleLinks`) and `:210` (`crossLinks`). These draw a person's strips and every collection entry's strip, which includes a funding scheme, and hand them to `RecordCard` as `rows` and `groups` (`EntryCard.svelte:336-337`). The change makes the brief false here: the screen list names "a person" and "a funding scheme", so this file must hand the names.
  - `src/lib/views/boards/collection/Collection.svelte:204` (`stripProjects`) and `:211` (`drawnProjects`). These only count projects. They change only if the new parameters are made required.
- `stageGroup`: one caller, `ArchivalCard.svelte:37`. `stageGroup(stage, projects)` takes no config and no `wordsOf`, so it cannot call `anyWord` today. It needs new parameters, and the brief does not name them. A different function with the same name, `stageGroup` in `map-bar.ts:168`, used by `bar.ts:366`, is not affected.
- Reader that validates the keys of a chip row: `src/lib/data/shapes/catalog-files/vocab.ts:197-203`. `const chipWord = z.strictObject({ label, icon, blocked: flag(...) })` refuses `parked: true` until a `parked: flag(...)` is added.
  - The brief writes this file only as "the reader that validates the keys of a chip row, if it lists the flags it accepts". It does list them, so the path is needed.
  - Three sentences in that file become false. Line 195 says "the one flag the code reads". Line 201, the `blocked` help, says "which flags the group of a card's project strip it is in". Line 447 says "each with its words, its glyph and its flag".
- Settings field list: `config/options/catalogs/vocab.yml:76-88` describes the chip rows' fields (`key`, `label`, `icon`, and `blocked:` with `help` and `control: toggle`). Its help at :79 says "its flag".
  - It is not in the write list and the brief never mentions it. Without a `parked` field row, the Settings vocabulary editor has no described control for the new flag. Not verified how such an undescribed key is drawn or saved.
- `vocab.yml` comment, line 91: "The one flag, and a chip without it is not one:". This becomes false. The brief rewrites only line 92 and adds a `parked` line.
- `glyphs.yml` and `icons.yml`: `tests/checks/config/glyph-config.test.ts` reads both catalogs.
  - 'names one icon for every glyph' compares `Object.keys(iconCatalog)` with `Object.keys(glyphCatalog)` by `toEqual`, so the order counts. `parked` must sit in the same place in both files, and "beside `waiting`" does not fix the side.
  - The stand-in test needs 1 to 3 printable characters; "||" holds.
  - No name `parked` exists in either file (`grep -n "^ *parked:" config/catalogs/glyphs.yml config/catalogs/icons.yml` prints nothing).
- Head comment of `CrossLinks.svelte`: no hits outside the file. `tests/checks/tree/allow-styling.ts:24-33` lists three `CrossLinks.svelte` style rules by selector, and `tests/checks/tree/boundaries.test.ts:11` imports that list. A new `:global(...)` rule reaching into `ToolButton`, `Glyph` or `Tooltip` would fail that check.
- Other comments: `groupProjects`'s own doc comment, `cross-links.ts:296` ("a group is flagged when one of its projects carries a chip carrying `blocked`"), and `cross-links.ts:245` ("and whether one of them is blocked") become false. Neither is named under "Docs that describe the strip".
- docs and README.md: `grep -rn -i "project strip\|parked" docs README.md` finds only lane sentences, at `HELP.md:102`, `templates.md:1249` and `data-map.md:423`. These are still true. `manifest-schema.yml:55` is still true.

Findings:
- 1.1 The write list misses `EntryCard.svelte`, which draws the person and funding-scheme strips.
- 1.2 The write list misses `src/lib/data/shapes/catalog-files/vocab.ts`; three of its sentences become false.
- 1.3 The write list misses `config/options/catalogs/vocab.yml`, the `parked` field row for Settings; its line 79 becomes false.
- 1.4 Required names on `groupProjects` would also pull in `Collection.svelte`, `Person.svelte`, `Entry.svelte` and `Project.svelte`. The brief should state whether the names parameter is optional, or which of these files are written.
- 1.5 `vocab.yml:91` ("The one flag") is not named for rewriting.
- 1.6 `cross-links.ts:245` and `:296` are not named for rewriting.
- 1.7 The brief does not say that `parked` must have the same position in `glyphs.yml` and `icons.yml`.
- 1.8 `allow-styling.ts` and `boundaries.test.ts` are not named.
- 1.9 `stageGroup`'s new parameters are not stated.

## 2. The step line

The step line is `plan.md:1920`. The rulings are at `plan.md:4083-4085`.

- Red mark for a `blocked` chip and for `waiting-on:`: screen list item 2 and the model part.
- Muted mark for `parked`, through a new flag on its `chips:` row: item 2 and the vocabulary part.
- Tooltip with the chip's words and the waiting-on names: item 3 and the drawing part.
- Group head marked only while folded, its tooltip naming the projects: item 1 and the drawing part.
- Each screen-list item (1) to (4) maps to a part.
- The tail of the ruling, "the pause icon gets a glyph name of its own", maps to the glyph part.

The brief's copy of the screen list is not word for word with the ledger's ruling text at `plan.md:4085`. It is reworded into sentences and adds two examples: "(for example "1 idea")" and "("nascent")". No content differs. If the brief's text is the list Axel was shown, the ledger's line is the paraphrase; I cannot tell which from the files.

The screen list names five places: a pillar line, a person, a venue, a funding scheme and a project's related projects. The brief also builds the marks on:
- the Archival card (C8, `stageGroup`)
- the Radar card (`RadarCard.svelte:139`)

Because the strip is shared, the marks will also draw on the Domain, Dataset, Orphans and No funding cards and on the Gallery (`grep -rln "<RecordCard" src`: `DomainCard`, `DatasetCard`, `OrphansCard`, `NoFundingCard` and `Gallery.svelte:309` hand `projects`).

Findings:
- 2.1 The screen list text is not word for word.
- 2.2 The marks reach surfaces the screen list does not name (Archival, Radar and the other record cards). The orchestrator should judge whether the heading "The list of projects at the foot of a card" covers them or whether they need Axel's word.

## 3. Premises

- ADR: `ls docs/adr` prints "No such file or directory". `grep -n "^adr" .agents/plan.yaml` prints nothing (exit 1). Holds.
- Standards list: `.agents/plan.yaml:6` is `standards: [../.scratch/migration/agents/spec.md]`. Holds.
- Verify list: `npm run test:quick` (`.agents/plan.yaml:7`). Holds.
- Base copy: `ls .agents/worktrees/O224-base` prints "No such file or directory"; only `O223-base` and `migration-O223` exist. This is not true yet, and must be staged before dispatch.
- `CrossLinks.svelte`:
  - 207 lines (`wc -l`). Holds.
  - The head comment is lines 2-14, not 2-13; line 14 ends the sentence.
  - The warn glyph is at :94-98. Holds.
  - The member `ToolButton` is at :109-118, inside :108-119; the brief says 111-121. Minor.
- `cross-links.ts`:
  - 395 lines. Holds.
  - `CrossMember` at :25, `warn` at :43, `stageGroup` at :66 with `warn: false` at :78. Hold.
  - `groupProjects` runs :300-347, not 300-345. Minor.
  - The `anyWord` call at :326. Holds.
- Callers: the brief says `RecordCard.svelte:199` draws "the strip of a pillar line, a person, a venue, a funding scheme". This holds for a pillar line (`LineCard.svelte:206`, `{projects}`) and a venue (`VenueCard.svelte:382`). It is false for a person and a funding scheme, which come through `EntryCard.svelte:207,210`.
  - `ProjectCard.svelte:153`, `RadarCard.svelte:139`, `ArchivalCard.svelte:37` and `record-board.ts:213` hold.
- The claim that `grep -rn "\.warn\b" src/lib` hits only `CrossLinks.svelte:94` is false. It also hits `cross-links.ts:326` and `:343`, `CrossLinks.svelte:204`, and unrelated CSS at `RowLine.svelte:179`, `TreeItem.svelte:316` and `Recover.svelte:293,302`. The conclusion still holds: no other reader of `CrossGroup.warn`.
- `vocab.yml`: lines 92-99 hold (the comment at 92, `chips:` at 93, rows 94-99), with the two rows as quoted.
- `anyWord` is at `vocab-keys.ts:168`, not 167. Minor.
- `waitedOn(ids, people, projects)` at `waiting.ts:42-58`. Holds.
- `CardLinks.svelte:72,111` and `Lanes.svelte:134` hold.
  - `Lanes.svelte` takes `known.names` and `known.projects` as a prop (:82-88), filled by `Focus.svelte:158` (`names: personNames(snapshot)`).
  - `items.ts:192` uses `personNames(snapshot)`, and `items.ts:186` uses `people.names, entities.projects`. Holds.
- Glyph and icon lines: `glyphs.yml:78,81,279` and `icons.yml:77,80,278` hold.
- `project.yml:159` (`waiting_glyph`) and `:170` (`blocked_external`) hold. The key `waiting_on: Waiting on` already exists at :160.
- The `guarded.md` premise is wrong, although its grep is right. `grep -n "cross-links\|CrossLinks\|chips" .scratch/migration/agents/guarded.md` prints line 201 (G126's statement) and no Code line. But:
  - G12's Code line, `guarded.md:271`, is "`config/`, `config/catalogs/`, `config/schemas/`, `src/lib/data/shapes/catalog-files.ts`, ...". That covers `vocab.yml`, `glyphs.yml`, `icons.yml` and `config/text/views/boards/project.yml`. Its tests are `tests/checks/config/config.test.ts` and `config-folder.test.ts` 'merges without a finding, so no key is defined in two files'.
  - G13 (`guarded.md:274`) covers the config readers and the catalog-file shapes.
  - G126 (`guarded.md:201-202`) is the hub merge that C7 relies on.
  - By `spec.md` ("A step whose change touches an entry's code runs that entry's test"), the step must run G12's and G13's tests. The brief's verify grep happens to include `config.test.ts` and `config-folder.test.ts`. "The step adds no test" still holds.
- Docs: the `grep -n -i "strip\|blocked" docs/HELP.md README.md` that the brief cites finds no sentence the change makes false.

Findings:
- 3.1 The person and funding-scheme strips go through `EntryCard.svelte`, not `RecordCard.svelte:199`.
- 3.2 "No entry covers the code" is wrong: G12, G13 and G126 cover it. The brief should name them and their tests.
- 3.3 The `.warn` grep claim is wrong; the conclusion holds.
- 3.4 The base copy is not staged yet.
- 3.5 Minor line-range drifts: the head comment, the `ToolButton`, the end of `groupProjects`, and `anyWord`.

## 4. Cases and checks

- C1-C8 are behaviour of `groupProjects` and `stageGroup`. No `guarded.md` entry calls for a test of them, so a case-run program, as `spec.md` allows ("A case of the brief may be run by a case-run program"), matches the test rule. C9 and the colours are left to the look, matching `spec.md`'s rule on builders running no page.
- C1 is inconsistent with "What to build":
  - The drawing part says the button's tooltip is "its states, one per line, after its name".
  - C1 gives the tooltip lines as "blocked (external)" and "waiting on <name>", with no name line.
  - C5 says "the button's tooltip its name as now".
  
  One rule is needed. Keeping the name line matches `CrossLinks.svelte:181-182`, which says the tooltip carries the whole cut title.
- C7 checks the hub merge (G126), which the step does not change. It is valid as a case of the step's reader (`anyWord` gives false).
- Verify item 1's grep `grep -rln "cross-links\|CrossLinks\|glyphs.yml\|icons.yml\|vocab.yml" tests` prints non-test files that `npx vitest run` cannot run: `allow-styling.ts`, `layer-rows.ts`, `fixture.ts`, `reference-hub.ts` and `tests/fixtures/hubs/demo/.oculus/data/research/data.yml`. It misses `tests/checks/tree/boundaries.test.ts`, which reads `allow-styling.ts` and its `CrossLinks.svelte` rules.

Findings:
- 4.1 C1 and C5 disagree with the drawing part on the name line of a member's tooltip.
- 4.2 The verify grep needs `*.test.ts` filtering, and `boundaries.test.ts` added.
- 4.3 The brief does not name G12's and G13's tests as the tests the step runs.

## 5. The question

The goal is the approved O224 screen list built as written.

- C1-C8 run on `groupProjects` and `stageGroup`. They can pass with nothing drawn, because they prove the model only. The drawing, the colours and the folded-only head mark are proved only by the look. That is acceptable under `spec.md`, provided the report's before-and-after names each.
- C1 can pass either with or without the name line, because the brief defines the tooltip two ways (4.1).
- The C1-C8 case-run program calls the functions directly, so the cases pass while `EntryCard.svelte` hands no names. A person's or a funding scheme's strip would then show waiting marks with raw ids, or no waiting marks, and no case catches it (1.1).
- C7 can pass for the wrong reason: if the schema refuses `parked: true`, no project is ever marked parked anywhere. Only C3 together with G12's 'merges without a finding' catches the shipped file being refused.
- C9 can pass by the glyph test alone, which reads the catalog, without the strip drawing it. Only the look proves it.
- The vocabulary part can pass with the Settings field row missing, because no case or check covers `config/options/catalogs/vocab.yml` (1.3).
- The glyph part can pass `glyph-config.test.ts`'s reader test with no reader in the strip, because the string `parked` is already a config value (`vocab.yml:192` `chips: [parked]`).
- The model part can pass while `stageGroup` still marks nothing, if C8's program calls it with config it ignores. C8's expected result should name a parked or blocked member.
- Verify item 2 can pass by renaming `warn` with nothing else built. It is a cleanliness check, not a goal check.
- The step line has no check of its own. Its proof is the look against the screen list.

Findings:
- 5.1 No case reaches the `EntryCard` path; add a case for a person's strip with a waiting-on project.
- 5.2 No case or check covers the Settings field row.
- 5.3 C8 should name a marked member.

## 6. Implied inputs

Missing from "Cases", each with its expected result:
- **A project with all three states** (blocked chip, `waiting-on:` and parked chip): the warning mark, red, and three tooltip lines in the order blocked, waiting, parked.
- **A `waiting-on:` list whose values are empty after trimming** (`[" "]`): no waiting mark and no "waiting on" line. The brief's "a non-empty `waiting-on:`" must mean that `waitedOn` returns at least one value.
- **A person id from a non-primary hub**, or one carrying a hub prefix: named by `personNames` (keyed by id); an unresolved value is drawn as written (C6 covers only the unresolved case).
- **Two projects with one key in two hubs**: each marked under its own hub's chip words (`recordWords`, `cross-links.ts:311`).
- **A hub that adds its own chip with `parked: true` or `blocked: true`**: the mark follows the flag, not the chip key. The research hub adds chips (`research-hub/.oculus/config.yml:231-233`).
- **A strip with `oneOpen`** (Archival): every folded group shows its head mark, and the one open group shows none.
- **A group of one marked member**: a head tooltip of one line.
- **A `waiting-on:` naming the project itself**: "waiting on <its own name>", as `waitedOn` gives it.
- **Several lines in a tooltip**: `Tooltip.svelte:394` sets `white-space: pre-line`, so the lines join with "\n". The brief never says "\n".
- **The accessible name of a marked button**: not stated. `ToolButton`'s `mark` prop (`tool-button.ts:38-44`) exists for words a screen reader hears, but it also draws a dot.
- **The head mark's tooltip reached by keyboard**: a bare `Glyph` in a span takes no focus. `Disclosure` has a `title` prop (`Disclosure.svelte:26`) that would carry the tooltip on the focusable control.
- **The size limit**: `ProjectCard.svelte` is 510 lines against the 520 limit (`wc -l`), so new derived names may force a split into a path the write list lacks.

Findings: the twelve inputs above are missing, each with its expected result as given.

## 7. ADRs

- `ls docs/adr` prints "No such file or directory".
- `grep -n "^adr" .agents/plan.yaml` prints nothing.

No ADR is in force that touches the step.

Findings: none

## 8. Dictated text

- "waiting on {0}" (`grep -n "waiting on" .scratch/migration/agents/briefs/O224.md`: lines 32, 34, 44, 48, 49, 97): holds. ASCII, from a catalog through `t()`. The words "waiting on" are fixed by ruling (screen list item 3). The existing key `project.card.waiting_on: Waiting on` (`project.yml:160`) is a different string, so a new key is right.
- "<name>: <states>" (`grep -n "<name>: <states>"`: lines 41, 97): holds. The shape is fixed by ruling (the example in item 1). The ruling's example "waiting on Ekstedt" will read "waiting on Mattias Ekstedt" (`research-hub/.oculus/data/people/people.yml:58`), as item 3's rule "a person's name as the person list gives it" requires. C1 already says this.
- Vocab comment, "a chip that marks a project in a card's project strip with the pause icon" (`grep -n "pause icon"`: line 39): holds against `spec.md` (plain, no history, one line per bullet). The same change must also reach line 91's "The one flag" (1.5).
- Glyph "||" (`grep -n '"||"'`: lines 40, 56): holds. Printable ASCII, under 4 characters (`glyph-config.test.ts`). It shares its stand-in with `debug_pause`, which no rule forbids.
- C9's "/!\\" (line 56) is the YAML source form; what is drawn is `/!\`. A wording point only.
- The chip words "blocked (external)" and "parked (not being worked)" are fixed by ruling and come from the vocabulary's `label` (`vocab.yml:94-95`): holds.
- The brief itself: `LC_ALL=C grep -n '[^ -~]' .scratch/migration/agents/briefs/O224.md` prints nothing.

Two of the brief's choices are user-visible names:
- **Decision 1**, the flag `parked: true`: fixed by ruling 904 ("through a new `parked` flag in `vocab.yml`", `plan.md:4083`).
- **Decision 2**, the glyph name `parked`: no ruling names it. Ruling 904 and the screen list say only "a glyph name of its own". A glyph name is a key a workspace's `settings:` can override (G126, `guarded.md:201`), so it is a user-visible config key. The brief names it as a reversible decision, which `spec.md` "No silent design decisions" allows. Whether it is a stop is the orchestrator's call.
- **A new Settings toggle** for the `parked` field of a chip row is a visible part on the Settings view. It is not on the screen list and no ruling names it (1.3, 2.2).

Findings:
- 8.1 The glyph name `parked` is not named by any ruling.
- 8.2 The Settings toggle is a visible part off the screen list.
- 8.3 Line 91 needs the same rewrite as line 92.

## Declined to judge

- I did not verify how the Settings vocabulary editor draws or saves a chip-row key that has no field row in `config/options/catalogs/vocab.yml`; settling it needs a read of the records editor.
- I did not check whether a tree check compares the `strictObject` keys with the options field rows; `grep` found none.
- I did not read the screen list Axel was shown in chat, only the ledger's ruling text, so 2.1 cannot be settled from the files.

## Closed

Each finding above, and the change to `agents/briefs/O224.md` that closes it.

- 1.1 and 3.1: `EntryCard.svelte` is on the write list and named under "What is on the tree" as the source of a person's and a funding scheme's strips; C10 checks it.
- 1.2: `src/lib/data/shapes/catalog-files/vocab.ts` is on the write list; the shape part adds `parked: flag(...)` and rewrites the sentences at 195, 201 and 447.
- 1.3, 5.2 and 8.2: `config/options/catalogs/vocab.yml` is on the write list; the Settings field row `parked` (a toggle beside `blocked`) is required as the editor's control for the new flag, decision 5, C18 at the look.
- 1.4: the names are a required argument; `Collection.svelte`, `Person.svelte`, `Entry.svelte` and `Project.svelte` are on the write list (decision 6).
- 1.5 and 8.3: the vocabulary part rewrites line 91 ("The one flag") as well as 92.
- 1.6: the model part rewrites the comments at 245 and 296.
- 1.7: the glyph part puts `parked` on the line after `waiting` in both catalogs.
- 1.8: `allow-styling.ts` and `boundaries.test.ts` are named; the marks are drawn without a `:global` rule, and `boundaries.test.ts` is run.
- 1.9: `stageGroup` gains the config, the `wordsOf` and the names.
- 2.1: the brief's screen list is the text Axel was shown and approved; the ledger's Rulings line is its summary. Kept.
- 2.2: the marks reach every card that draws the strip (Archival, Radar, Domain, Dataset, Orphans, No funding, Gallery). The step line and Axel's request cover the list wherever it is drawn; no word added.
- 3.2 and 4.3: G12, G13 and G126 named with their tests; C17 is a row of G13's test where it lists a chip row's keys.
- 3.3: the `.warn` premise rewritten without the wrong grep claim.
- 3.4: the base copy is staged at preparation, before dispatch.
- 3.5: line ranges corrected (head comment 2-14, `ToolButton` 109-118, `groupProjects` 300-347, `anyWord` 168).
- 4.1: the button's tooltip is its name on the first line, then its states; C1, C2 and C3 rewritten to match.
- 4.2: the verify list runs `*.test.ts` files only and adds `boundaries.test.ts` and `glyph-config.test.ts`.
- 5.1: C10 added. 5.3: C8 names marked members.
- Implied inputs: C11 (three states), C12 (empty values), C13 (waiting on itself), C14 (two hubs), C15 (a hub chip with the flag), C16 (a group of one), `oneOpen` in C8, the newline join and the `Disclosure` title for keyboard reach in the drawing part, and the `ProjectCard.svelte` size limit with a split path. A person id with a hub prefix is named by `personNames` as C10 checks it.
- 8.1: the glyph name `parked` stays decision 2: the approved screen list gives the pause icon "a glyph name of its own", and the name follows the chip it marks.

Agent usage: a25c61376eeb3554e, claude-opus-5-5, 205376 tokens, 65 tool uses, 6 min.
