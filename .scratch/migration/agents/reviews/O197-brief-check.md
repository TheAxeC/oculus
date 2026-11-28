# Brief check: O197

## Names

Command: `git grep -n "codeWords\|codeLabel\|CODE_VALUES\|REPRODUCED_VALUES\|filterGroups\|code_deposited\|code_anon\|code_pending\|repro_yes\|code_none\|repro_no\|deposit_statuses\|reproduced_statuses\|reproduced\.status\|code_availability\.status" -- src tests config docs README.md utils`. I also ran `git grep -n "\bReproduced\b\|\.reproduced\b\|reproduced:" -- src tests config docs README.md utils`, `git grep -n "'pending'\|\"pending\"\|\blegacy\b" -- src config utils README.md`, `git grep -n "review-anon\|'deposited'\|deposited:" -- tests docs README.md utils` and `git grep -n "codeAvailability?\?\.status\|code\.status\|deposit\.status\|\.zenodoStatus" -- src`. All ran on main at 8a858866c. `deposit_statuses`, `reproduced_statuses` and `reproduced.status` have no hits, so the new names do not collide with anything. `pending` and `legacy` have no hit that is a deposit or reproduction status: the hits are HPC, appearance, PDF and sign-in states and `variable.legacy.builtin.python` in `src/lib/themes/vscode-rules.json`.

Hits outside "Paths this step writes":

1. `src/lib/state/boards/board/index.ts:59` re-exports `filterGroups`. The change does not make it false, because the re-export holds whatever the signature becomes.
2. `src/lib/views/academic/present/acts/filter.svelte.ts:107` calls `boardFilter(members, ...)`. The rule therefore also reaches the Present view's bar. No text here becomes false, but the Present view's bar changes behaviour and neither the brief nor ruling 794 (2) names it (see Implied inputs 2).
3. `config/text/views/boards/deposit.yml:54`: `push_detail: The manifest's code_availability gets the status, the URL and today's date.` The change makes this false for a hub with no word, or two words, for the repository's `push` value, where Push writes no status (What to build 3, Decision 2). The file is not in the write list.
4. `config/text/findings.yml:220`: `flag_twice: '{1} each carry {0}, which one word carries at most; none of them is read for it'`. It is not made false. The new `push` finding needs a sentence, either this key or a new one in this file, and the file is not in the write list. The "no word for a push value" finding of Decision 2 has no sentence named anywhere.
5. `config/text/views/boards/project.yml:62-63` (`code_glyph`, `code_tip: 'Code: {0}'`) and `:124-125` (`repro_tip: Reproduced`, `reproduced: Reproduced`). They are not made false: What to build 3 keeps the tags' glyphs and tooltips.
6. `config/text/views/boards/projects.yml:32` (`facet_code`) and `:40` (`facet_reproduced`). Not made false.
7. `src/lib/server/git/deposit/zenodo.ts:7,10,98,108,384`. These are the `zenodo_status` words, which Decision 6 leaves as they are. Not made false. Verify 7's grep will hit them, and the builder has to judge each hit.
8. `src/lib/server/content/audit/website/papers.ts:133-135` reads `deposit.status === deposited`, where `deposited` is the word `website.code_statuses` names. Not made false (Decision 6).
9. `docs/data-map.md:129`, `docs/templates.md:441`, `:498`, `:583` (`website.code_statuses`) and `docs/templates.md:1260` (`zenodo_status: none # ... none, review-anon or deposited`). Not made false, because they describe other fields.
10. `tests/routes/docs/audit.test.ts:309,329` use `code_availability.status` as a `required_sections` key. Not made false.
11. `tests/fixtures/hubs/demo/projects/active/graph-transfer/project.yml:23` (`status: review-anon`), `.../manuscripts/robust-embeddings/project.yml:21` and `.../software/demo-toolkit/project.yml:18` (`status: deposited`). Not made false, since both words stay in the list.
12. `tests/routes/git/zenodo.test.ts:753` (`zenodo_status: 'none'`), and `tests/data/hubs/website-files.test.ts:320,324`, `tests/data/website/cv-fields.test.ts:387-441`, `tests/data/website/paper-fields.test.ts:104-201` (website `codeStatuses` and record ids). Not made false.

Hits inside the write list that the brief does not point the builder to, each made false by the change:

13. `src/lib/state/shared/words/tones.ts:26-27`, the head comment: "One word here is the catalog's: `codeLabel`, the words of a code-deposit state, read from the text catalog". It becomes false once `codeLabel` reads the vocabulary. What to build names only `:350-352`.
14. `src/lib/state/boards/board/filter-menu.ts:135-137`, the `noneWords` doc: "Code's are `codeLabel`'s". It becomes false once `noneWords` gives `board.code_none` and `board.repro_no`.
15. `src/lib/state/boards/board/state.ts:33-41`, the `facetValues` doc: "the Reproduced and Sessions facets give every project one value". It becomes false once an empty reproduced status gives `NONE`, and Reproduced then joins the list of facets with a value for none. What to build 3 changes `facetValues` but does not name this comment.
16. `src/lib/state/boards/board/facets.ts:37,40` import `CODE_VALUES` and `REPRODUCED_VALUES`. These follow from their removal.

## The step line

Each part of the step line, with the item of "What to build" that serves it:

1. Part (1): the two lists with their words, labels and flags (`push`, `shipped`, `dated`) and the labels of ruling 793 are served by What to build 1. The words for no status ('missing code', 'not reproduced') are served by 1, its last bullet, and by 3. Present.
2. Part (2): the card and its facts strip (3, `CardFacts.svelte`, and the facts table), the card's details (3), the Code and Reproduced groups with no status as the value for none (3, board items), the project form's selects (2, `foreign_key`, and Case 18), Push (3), the audit (3), the manifest schema (2), the docs lines (5) and `reproduced` as a map of `status`, `date` and `note` (2). All present.
3. Part (3), "a filter bar over projects ... draws no group whose projects ... hold one value". What to build 4 applies the rule only inside `filterGroups`. These groups of the same bars are built outside it and get no requirement:
   - the Map's Stage group (`stageGroup`, `src/lib/state/boards/structure/map-bar.ts:138-167`, called at `:185`);
   - a collection page's Category group (`categoryGroup`, `src/lib/state/boards/collection/bar.ts:310-335`) and its Stage group (`bar.ts:359`), which are filtered only for having no item (`bar.ts:390`).
   A Map whose projects are all at one stage still draws a Stage group of one value. The board's slice line (`sliceGroups`, `facets.ts:220`) is not addressed either. Whether it counts as a "group" of the bar is not settled by the step line or the rulings.
4. Part (3), the Role and Hub groups, a group with a pick still drawn, and the comments of `facets.ts`, `filter-menu.ts` and `presets.ts`: present (4).
5. Part (4): `unmarked` on `none` and `legacy`, no tag for them (1 and 3), the details (3) and the audit finding for an undated `dated` word (3). Present.
6. Part (5), the research hub manifests written once and "re-read at the build", left uncommitted for Axel's word on a hub commit: there is no requirement in "What to build". The only mention is the premise at brief line 32, which gives the work to the orchestrator at landing and cites "ruling 793 (5)". Ruling 793 has no part (5); its parts are (1) to (4) and the labels (`plan.md:3831`). The "re-read at the build" of the counts (5 software, 22 personal, 3 umbrella, 13 coauthor, 29 archive, the two exceptions, hccnet-fl) is given to no one.
7. "With no test, each case checked by a run the report quotes and by the look (ruling 794 (1))": present ("Cases" header, What to build 6). The look "on a scratch hub (ruling 793)": the brief names the look for cases 1, 5, 6, 9, 13 and 14. It does not say that the look runs on a scratch hub, or what that hub must hold so that the looked-at cases appear.

## Premises

Each claim was checked with `sed -n`, `grep -n` or `git grep -n` on main at 8a858866c (`git rev-parse HEAD` printed `8a858866c8a6e58ede08735fccda52578f4e0576`). The opening grep of the brief, rerun, gives the same hits the brief lists. These claims match:

- `project-facts.ts:84-89` and `:127-165`; `tones.ts:350-352`; `presets.ts:372-373`, `:185`/`:192`, `:357-370`; `items.ts:173`, `:180`; `state.ts:77-80`; `facets.ts:170-171`, `:149-150`, `:316-327`; `filter-menu.ts:154-163`, `:205-234`, `:223`, `:269-305`, `:278`.
- `CardFacts.svelte:142-151`; `CardDetails.svelte:63-66`, `:122-127`.
- `deposit.ts:484`; `audit/projects.ts:246-262`; `audit.yml:39`.
- `manifest-schema.yml:80`, `:100-101`, `:135`, `:50-52`; `normalise.ts:192-205`, `:225-228`; `model-entities.ts:200-205`, `:376-379`.
- `projects.yml:16-19`, `:93-94`; `vocab.yml:3-4`, `:252`, `:254`, `:263`, `:265`; options `vocab.yml:286`; `in-place.ts:95-127`; `vocab-keys.ts:99-131`; `focus.ts:669-705`; `map-bar.ts:172-186`; `collection/bar.ts:367-380`.
- `behavior.yml:47`; `zenodo.ts:384`; `decks.ts:37`; the docs lines `decks.md:385-386`, `data-map.md:385`, `:387`, `templates.md:1250`, `:1270-1272`.
- `ls docs/adr` gives "No such file or directory"; `.agents/plan.yaml:6` is `standards: [.scratch/migration/agents/spec.md]`, and the file has no glossary line.

These claims differ:

1. The test-file list does not match the grep the brief quotes. `git grep -ln "reproduced: false\|status: 'none'\|status: none\|reproduced: {" -- tests` prints `normalise.test.ts`, `deck-hub.ts`, `website-hub.ts`, `zenodo-world.ts`, `tests/routes/git/zenodo.test.ts`, `exclude.test.ts`, `hub-facets.test.ts` and `folder-opener.test.ts`. That grep:
   - prints `tests/routes/git/zenodo.test.ts:753`, which the brief leaves out (it is the `zenodo_status` field, so it needs no change);
   - does not print `tests/server/git/deposit.test.ts:70`, `tests/data/hubs/decks.test.ts:88,222` or `normalise.test.ts:135`, which the brief lists anyway. Those are real old-shape sites (`status: ${url === '' ? 'none' : 'deposited'}`, `{ field: 'reproduced', words: ['reproduced'] }`), so the list is right and the command quoted for it is not the one that produces it.
2. `SINGLE_USE` spans `sections/vocab.ts:31-44` (the list has 12 rows), not `:31-40`.
3. `schema.ts:486-499`: `'code_availability.status': code.status` is at `:482`, outside the range; `'reproduced.date'` and `'reproduced.note'` are at `:498-499`.
4. The closest-word finding: the brief cites `src/lib/data/snapshot/schema/lists.ts` (`vocabLists`). `vocabLists` (`lists.ts:39-53`) only builds the lists. The finding and `closestWord` are in `src/lib/data/snapshot/validate.ts:217-229` (`wordHint`), and `closestWord` is defined at `vocab-keys.ts:295`.
5. `boardFilter`'s `offered = facets(items, preset, named)` (`filter-menu.ts:278`) passes no `hubs`. `facets` therefore skips the Hub facet (`facets.ts:319`: `if (facet === 'hub' && hubs.length === 0) continue;`). Handing `offered` to `filterGroups` as "the projects' facets, counted with no filter" (What to build 4) gives the rule no Hub facet to judge. The brief presents `offered` as ready to use, and for the Hub group it is not. The collection page's `merged` (`bar.ts:367`) and its `filterGroups` call (`:380`) also pass no hubs, so that page draws no Hub group at all.
6. "Push ... read from the hub's merged config it already holds": consistent with `at.config.merged` at `deposit.ts:302` (`projectDocList(at.config.merged)`). Holds.
7. Brief line 32 cites "ruling 793 (5)", which does not exist (see The step line 6).
8. "The verify list was compared with the verification page and is unchanged": not verified (see Declined to judge).

## Cases and checks

1. Verify 10 asks for each new list item and sentence to be read "against the standards pages' rules on list items and sentence length". The one standards page, `spec.md`, has no rule on list items or sentence length: `grep -n -i 'sentence length\|list item' .scratch/migration/agents/spec.md` finds none. The check points at rules that do not exist.
2. Cases 16 and 18 depend on `validate.ts` (the schema finding) and `vocabChoices` (the form). The step does not change either file. Both cases follow from the step's change to `manifest-schema.yml`, so they are inside its scope. No inconsistency.
3. The no-test cases, the look rows for cases 1, 5, 6, 9, 13 and 14, and the case-run program are consistent with `spec.md` ("A builder runs no page", "A case of the brief may be run by a case-run program") and with ruling 794 (1).
4. Item 1 against Decision 2: item 1 makes a finding only for two words of one map carrying the same `push` value. Decision 2 says "A hub with no word, or two words, for a `push` value: Push writes no status and the vocabulary has a finding". The Implied inputs line says only that Push writes no status. Whether "no word" is a finding is stated two ways, and no case covers it.
5. Otherwise none. No case breaks the no-migration rule. Cases 19 and 20 read a map with no status as no status, and no code converts the date.

## The question

The goal here is the step line together with rulings 793 to 795.

1. Verify 7 (`git grep -n "review-anon\|'deposited'\|'pending'\|...\|CODE_VALUES" -- src`) can pass without the goal. It does not search `'none'`, `'legacy'`, `'reproduced'`, `'1'`/`'0'` or double-quoted words. A check such as `status === 'none' || status === 'legacy'` for the tag, or `status === 'reproduced'` for `dated`, passes it, which leaves status words in code against step line part (2).
2. Case 2 (the order 'deposited', 'pending', 'missing code') and Case 17 can pass with a hard-coded order list that merely gained `pending`. Nothing reorders the list or adds a word to it and then checks the filter order.
3. Case 11 can pass with today's literal `deposited || review-anon` check, because no case changes the `shipped` flags. Case 12 can pass with `status === 'reproduced'`, because no case adds or moves `dated`. Only verify 7 guards `shipped`, and it does not guard `dated` (see 1).
4. Case 14 and Case 1 (no tag for `legacy` and `none`) can pass with a literal word check. No case sets `unmarked` on another word, or takes it off.
5. Case 9 and Cases 1, 5 and 8 can pass with the rule judged over the counted (filtered) projects, because no case filters with another control before reading the group. The "before any filter" of ruling 793 (1) has no case (see Implied inputs 1).
6. Case 5 covers Role. No case covers Hub, so the Hub part of ruling 794 (3) can go unbuilt and every case still passes, which is likely given Premises 5.
7. What to build 4 ("Each caller hands `filterGroups` those projects' facets") can pass on the boards while the Map's Stage group and the collection page's Category and Stage groups still draw one-value groups (The step line 3).
8. Case 10 can pass without its finding being worded through a catalog line in a file the write list allows (Names 4).
9. Cases 13 and 15, and items 1, 2, 3 and 5: I found no way for any of them to pass without its part of the goal, beyond the points above.
10. The step line's own check (each case checked by a quoted run and by the look, and a look on a scratch hub) can pass with the research hub rewrite of part (5) undone or miscounted. Nothing re-reads the counts at the build (The step line 6).

## Implied inputs

Each input the step implies but does not state, with its expected result:

1. Another control narrows the board to projects that all hold one Code value, while the board's projects hold two or more: a search, Mine only, another facet's pick, or the Map's Stage pick. Expected: the Code group stays drawn, because the rule reads the projects before any filter. This is missing from Cases. A wrong answer hides a group in the middle of filtering, which costs the reader the way back.
2. A workspace of two hubs:
   - a board whose projects are all of one hub draws no Hub group;
   - a board whose projects are of both hubs draws it;
   - the Present view's bar, through `boardFilter`, follows the same rule.
   This is missing, and Premises 5 makes the wrong answer likely.
3. A saved board state from before the change that holds a Reproduced pick `'0'` or `'1'`. This has happened: a read-only walk of `~/.oculus/views.json` with `python3 -I` prints `views.json/55a4397e-5d2a-4bdd-a014-a33a26ee7ea5/filters/reproduced ['0']`. `readPicks` (`state.ts:212-231`) keeps the value. After the change it names a value no project holds, so it is listed at 0, included, and the board shows no project. The no-migration rule allows either a one-time rewrite of the saved state by the orchestrator or leaving it to show as unknown. The brief names neither, and it is missing from Cases.
4. Two hubs whose `deposit_statuses` differ (a relabelled word, or a word only one hub has). Expected:
   - each card draws its own hub's label;
   - the filter lists every hub's words, the primary's first, each once with the row of the first hub that holds it (G127).
   `valueLabel(facet, value)` takes no hub. This is missing.
5. A board or collection page of one project. Expected under the rule as written: every single-valued group is not drawn, and a multi-valued group whose one project holds two values (two chips) is drawn. This is missing. It also exposes that the brief's title ("a filter group that cannot narrow its projects") and What to build 4 ("hold one value between them") disagree when every project holds the same two values.
6. A hub with no word for `push: private`, or a `push` value other than `public` and `private` (`push: publc`). Expected: Push writes no status and writes `url` and `date`. Whether the vocabulary gives a finding is stated two ways (Cases and checks 4). This is missing, and a silent no-status Push costs a deposit record.
7. A hub that adds `unmarked: true` to `pending`, or takes it off `none`. Expected: the tag follows the flag. This is missing, and it is the only input that tells a flag read from a literal word check.
8. A status written as `__none__`, the value of `NONE` (`presets.ts:49`). Expected: it is a word the list lacks, listed by its key, and it never merges with 'missing code'. This collides with a reserved key, which `spec.md` asks to be checked. It is missing and low cost.
9. A `dated` word whose `date` does not parse as a date (`asDate` gives null). Expected: the new audit finding, or a schema date finding; the brief says only "has no date". This is missing.
10. Already in Cases or in the brief's implied-inputs line, so not missing: a word with surrounding spaces, `constructor`, an empty status, a map with no status, an unknown word, and a word removed by a hub.

## ADRs

1. `ls docs/adr` prints `ls: docs/adr: No such file or directory`. No record exists, so none touches the step. `.agents/plan.yaml:6` names only `spec.md` under `standards`.

## Dictated text

Rules applied: `spec.md` (the one standards page).

1. `grep -n "deposited:   { label: deposited, push: public, shipped: true }" .scratch/migration/agents/briefs/O197.md` gives line 44. The YAML block at lines 43-52 is indented two spaces, which breaks `spec.md` "What every package obeys", "Four-space indentation everywhere". The file it goes into is two-space by the repository's own design: the `.prettierignore` comment says "The configuration is written in two-space YAML", it lists `config/catalogs/vocab.yml`, and that file holds 114 lines of the form `^  [a-z]`. This is a clash between the spec's rule and the file's convention, and the brief follows the file. The words of the block hold otherwise (ASCII, no history).
2. `grep -n 'legacy (will not be deposited)\|no deposit (not applicable)\|legacy (will not be reproduced)\|"not applicable"' .scratch/migration/agents/briefs/O197.md` gives lines 47, 48, 51 and 52. Ruling 793 fixes these labels, and they hold.
3. `grep -n "'missing code'\|'not reproduced'" .scratch/migration/agents/briefs/O197.md` gives lines 59, 68 and 82, plus the case lines 91 and 92. Ruling 793 fixes these labels, and they hold.
4. `grep -n "'Reproduced (status)'" .scratch/migration/agents/briefs/O197.md` gives line 62. Holds.
5. `grep -n "reproduced {0} has no date" .scratch/migration/agents/briefs/O197.md` gives line 75, given "for example" with the builder to word it. Holds against the prose rules, and it is ASCII. The clause "a run that is reproduced is dated" restates the flag's rule as a reason. That is a judgment, not a rule break.
6. `grep -n "one word per value at most\|a deposit the audit's deposit-before-reproduction check reads\|a run that has a date; the card's details draw\|a card draws no tag for the word" .scratch/migration/agents/briefs/O197.md` gives line 55, the content of the comments. Holds.
7. `grep -n "reproduced: ''\|status: reproduced" .scratch/migration/agents/briefs/O197.md` gives line 84 (item 6, fixture values). Holds.
8. `grep -n "archived: { label: archived, push: public }" .scratch/migration/agents/briefs/O197.md` gives line 99, a case input that is not written into a file. Holds.

## Declined to judge

1. "The verify list was compared with the verification page and is unchanged" (brief line 34). The brief does not name the page, and I did not read `orchestrator-state.md`'s verification commands against it, so this is not verified.
2. Whether the slice line (`sliceGroups`) counts as a "group" of the bar under ruling 793 (1). The step line and the rulings do not settle it; it is Axel's reading.
3. Whether the Present view's bar should take the rule. Ruling 794 (2) names the boards, the Map and the collection page, and the Present view reaches the rule through `boardFilter`; it is Axel's call.

## Closed

Each finding, with the change to the brief that closes it (the orchestrator, before the preparation commit):

- Names 1, 5 to 12, 16: no change needed; the brief's Verify 7 asks each remaining hit to be judged.
- Names 2, Implied inputs 2, Declined 3: Decision 8; What to build 4 names the Present view's bar; case 25.
- Names 3: `config/text/views/boards/deposit.yml` added to the paths; What to build 1 rewords `push_detail`.
- Names 4, Cases and checks 4, The question 8, Implied inputs 6: What to build 1 makes no word and two words for a `push` value findings, with sentences in `config/text/findings.yml` (added to the paths); case 28.
- Names 13 to 15: What to build 3 names the comments of `tones.ts:26-27`, `filter-menu.ts:135-137` and `state.ts:33-41`; the premises list them.
- The step line 3, The question 7, Declined 2: What to build 4 holds the rule for the Map's Stage group and a collection page's Category and Stage groups; the slices stay out (Decision 7); case 30; premises name `stageGroup`, `categoryGroup` and `bar.ts:390`.
- The step line 6, The question 10, Premises 7: the premise now cites the step line's part (5) under ruling 793 (4); What to build 7 gives the hub rewrite, its counts read again at landing, to the orchestrator.
- The step line 7: What to build 7 names the look's scratch hub (a copy of the research hub with the rewrite) and the demo hub.
- Premises 1: the test-file premise quotes both greps and names `tests/routes/git/zenodo.test.ts:753` as needing no change.
- Premises 2, 3, 4: line ranges corrected (`sections/vocab.ts:31-44`, `schema.ts:482` and `:498-499`); `wordHint` in `validate.ts:217-229` and `closestWord` at `vocab-keys.ts:295` named; `validate.ts` added to the read list.
- Premises 5: the premise says `offered` holds no Hub facet; What to build 4 has the unfiltered facets made with the hubs.
- Premises 8, Declined 1: the premise names the page (`orchestrator-state.md`'s `verify:`, the page `.agents/plan.yaml` names) and that the list equals it.
- Cases and checks 1: Verify 10 removed.
- The question 1: Verify 7 widened to quoted status words, `'0'` and `'1'`, single or double quotes, over the changed `src` files, with a reading of every changed line.
- The question 2 to 4, Implied inputs 7: cases 22, 23 and 24 move the order and the `shipped`, `dated` and `unmarked` flags by a hub override.
- The question 5, Implied inputs 1: What to build 4 says no other control hides a group; case 21.
- The question 6: case 25.
- Implied inputs 3: Decision 9 and What to build 7: the saved Reproduced picks in `~/.oculus/views.json` rewritten once at landing; the premise quotes the saved pick.
- Implied inputs 4: What to build 3 reads a card's words from its own hub and a filter value from the union; case 26.
- Implied inputs 5: the title now says "a filter group whose projects all hold its one value"; case 27.
- Implied inputs 8: What to build 3 and the implied-inputs line: a status `__none__` is a word the list lacks; the report states what the facet does with it.
- Implied inputs 9: What to build 3 counts an unreadable date as no date; case 29.
- Dictated text 1: a premise and the Conventions say the configuration YAML keeps its two-space form by the repository's convention.
- Dictated text 2 to 8: hold; no change. No dictated line was added or rewritten after the check.

## Usage

agent: a36a3714feb658303, claude-opus-5-5, 183829 tokens, 59 tool uses, 500 s
