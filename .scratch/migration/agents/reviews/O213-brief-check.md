# Step O213 brief check (on main at ce306a1f2)

The report of the fresh agent of the `spec` skill's "Steps / The brief check", on `agents/briefs/O213.md`. Nothing was changed. Commands ran from `/Users/axelfaes/workspace/oculus`.

## 1. Names

`for n in DepositRow PromptField OwnerRecord commitMenu remoteMenu ownerRecords idsBoardPreset IdsBoardView DepositsView depositsViewOf GraphPick graphPick RECHECKED; do grep -rln --exclude=local.yml "\b$n\b" src tests config docs README.md; done`

Hits outside "Paths this step writes":

- `PromptField`: `src/lib/views/shared/forms/entry/entry-add.ts`, `src/lib/views/system/machine/debug/LaunchEdit.svelte`, `tests/views/shared/forms/entry-add.test.ts`. A new optional field makes none false; `answered` (prompt.ts:61-74) is G134's code (guarded.md:220), so if the step changes it, G134's test `tests/views/shared/forms/entry-add.test.ts` must run; the brief does not name G134.
- `ownerRecords`: `tests/state/sources/repositories/changes/owner-rows.test.ts`, `tests/views/sources/repositories/owner-records.test.ts`; both assert `record.title` only (owner-records.test.ts:84, :97), so they stay true.
- `idsBoardPreset`: `src/lib/views/boards/projects/Projects.svelte:196-197`; a new member of `IdsBoardView` does not make it false.
- `GraphPick`: `src/lib/views/shared/changes/graph/GraphPicks.svelte:43-53`; a kind `CommitRow.picked` (CommitRow.svelte:128-137) does not answer falls through to `askPick`, so the new pick has to be answered in CommitRow or the item does nothing.
- `DepositRow`, `OwnerRecord`, `commitMenu`, `remoteMenu`, `DepositsView`, `depositsViewOf`, `graphPick`, `RECHECKED`: every hit is on the write list.

Findings (places the change makes false or leaves incomplete, none on the write list):

1. `src/lib/state/sessions/source/write-files.ts:257` `const MANIFEST_ACTIONS = ['push', 'githubCreate', 'zenodoReview', 'zenodoPublish'];` feeds `depositedFile` (:265-268) and `fileOf` (writes.svelte.ts:672-681), which refuses a write over a file a tab holds unsaved text of (G28, guarded.md:86-88). The new action writes `project.yml` and is not in the list, so Set would write over a manifest a tab holds unsaved edits of. G28's test `tests/state/client/held-unsaved.test.ts:65-78` needs a row for it.
2. `src/lib/server/git/deposit/compare/checks.ts:22-24` and `config/options/behavior.yml:95` list the actions after which the checks run; both are incomplete once the action joins `RECHECKED`.
3. `DepositZenodo.svelte` receives the project's name through `title` (DepositRepo.svelte:94, passed at :346); `DepositZenodo.svelte:29` "The project's title, which the questions name", and :72, :84 name it in the For review and Publish questions. Changing `title` silently changes the Zenodo questions and makes :29 false.
4. The Group by Owner row is drawn in `src/lib/views/shared/changes/groups/FolderRow.svelte:143-155` (`TreeItem label={row.name}`, `owner?.detail` at :129), reached through `GroupList.svelte:328`; the owner data type is `GroupRow.owner` (owner-rows.ts:46). The write list names `src/lib/views/sources/repositories/changes/`.
5. `deposit-git.ts:32-34` lists the callers of its operations; incomplete when the new module calls `revParse` or `objectTypes`.
6. `Deposits.svelte:264` (`deposits.in_project`) and `:347` (`deposits.project_gone`) name the project by `projectOf(...)?.title`; item 1 says every place uses one rule but does not list them.

## 2. The step line

The plan line is `plan.md:1851`.

| Screen-list item | Served by |
|---|---|
| (1) list row | Item 1; "every row's tag stays where it is" has no requirement |
| (2) head row | Item 1 |
| (3) Group by Owner | Item 2 |
| (4) graph item | Item 3 |
| (5) row menu item | Item 4, decision 4 |
| (6) dialog | Item 5 |
| (7) write, checks again | Item 6; "the commit (quoted)" is not a requirement there ("written as text"), only the case says quoted |
| (8) Show | Item 7 |
| (9) tab count | Item 8 |
| Ruling 845 | G164 section and item 6 |

Findings:

7. Item 1 also renames the project in New Deposit...'s menu, the "no mirror" line and the Push, Update GitHub Details, Publish to GitHub and Add Remote... questions: visible parts not on the approved list (spec.md, the screen-list rule).
8. Item 9 (the Help page) has no ruling; spec.md forbids adding to `docs/HELP.md` except a line Axel ruled into a step's brief.
9. Item 5 narrows "the commit's short hash and message" to "its message's first line" without listing it as a decision.

## 3. Premises

Commands: `wc -l` over the named files, then `grep -n` and `sed -n` per file.

Findings:

10. `DepositList.svelte`: the labels are at lines 106 and 111, not 117 and 123; the `actions` snippet at 126-142, not 137-154.
11. Brief:102 gives "the commit menu's" as an existing entry's test; `grep -rln "graph-menu\|commitMenu" tests` and `grep -n "graph-menu\|commitMenu" agents/guarded.md` print nothing.
12. Role's facet heading is `t('roles.facet')` (`filter-menu.ts:90`, `config/text/views/shared/roles.yml:4`), not `board.facet_*`.
13. `src/lib/state/client/selectors.svelte.ts` is 875 lines, 5 under the limit, and `src/lib/state/client` holds 10 items: a new `IdsBoardView` member forces a split that needs a subfolder.
14. Mine only is on by default: `emptyBoardState` `mine: true` (`state/boards/board/state.ts:220`, :233); `boardFilter` applies `mine && held.mine` (filter-menu.ts:296-302). An empty saved state with `self` named drops every project not the user's.
15. `writeManifest` defaults to `reading = 'form'` (manifest.ts:435) and `coerce` trims text and turns `''` into `null`, removing the field (manifest.ts:224-226); "an empty note writes an empty note" and "`reproduced.note` as given" do not happen.
16. The writer does not quote a hash: `renderScalar` (`src/lib/data/helpers/files/yaml/collection-text.ts:33-47`) writes `3f2a9c1d0e4b5a6978c1d2e3f4a5b6c7d8e9f0a1` plain; only digit-only or exponent-like hashes come out quoted.

Every other premise holds within a few lines (`commitMenu` is 102-157, not 102-152).

## 4. Cases and checks

17. Brief:173 tells the builder to run `npm run test:quick`; spec.md says the builder never runs it, and requires `npm run check` in the last round.
18. Case brief:89 ("full 40-character hash, quoted") cannot pass through the writer as it is, which is not on the write list.
19. Brief:102's example of an existing test does not exist (finding 11).
20. The G164 rows do not cover "then runs the deposit checks of that project again" (`RECHECKED` in deposit-routes.ts); spec.md asks one test per unit an entry names.
21. The G164 row "an empty note" has no expected outcome that fits the writer (finding 15).
22. The entries whose code the step changes are not named: G6, G79, G156 (deposit-routes.ts); G79, G160 (`depositRows`, deposit.ts); G28 (writes.svelte.ts and write-files.ts); G134 (prompt.ts `answered`, if touched); G124 (presets.ts, if touched).
23. Item 9 writes where spec.md forbids it without a ruling (finding 8).

## 5. The question

24. G164's test could pass on the module alone while the route never reruns the checks and the unsaved-text refusal misses the action, and while the commit is written unquoted.
25. Case brief:96 could pass while Mine only hides every project not the user's.
26. Item 7's counts are over every deposit row's project, while Show's status ticks hide rows; the brief must say which rows the filter is fed.
27. Item 3 and case brief:85: the Graph's `busy` is `repositories.busy(row.mirror)` (DepositRepo.svelte:98, :283), not the deposit route's; with a deposit write in flight the item is offered and `run` returns `{ok:false, error:''}` with no words (Deposits.svelte:149).
28. Item 1 could be met while `in_project`, `project_gone` and the Zenodo questions keep the title or change silently.
29. Item 2 could fail if the builder writes only in the folder the write list names.

## 6. Implied inputs

30. A tab opened with a `self` named: every row the status ticks keep is drawn (Mine off).
31. A deposit row whose project has no board item (before the first snapshot): rows drawn while no facet, slice or Needs attention is ticked.
32. A saved facet or slice value no row holds: listed at 0 and untickable, as the boards list it (filter-menu.ts:259).
33. A deposit-route write in flight when the graph item is picked: not offered, or Set says why.
34. An empty note, or a note with surrounding spaces and line breaks: stated (finding 15).
35. The manifest open with unsaved text: refused with `app.file_unsaved`, nothing written (G28).
36. A date of the right shape with no such day (2026-02-30), or with spaces: refused.
37. Set HEAD on a commit the mirror holds and `origin/main` lacks: written, the reproduction check then gives "not held" (G156).
38. A short hash several commits begin with: refused in its own words.
39. A manifest with no `reproduced:` block: one test row.
40. The new route action, its fields and the tab-state key are not named.

## 7. ADRs

`ls docs/adr` prints "ls: docs/adr: No such file or directory". None.

## 8. Dictated text

- Brief:13 `Model: the Repositories view and the Deposits view's own Add Remote... dialog.`: holds.
41. Brief:15, the screen list (`grep -n "^(1) Deposits list"`): breaks spec.md's rule that a visible part is never named by a file or component name nor put in brackets: "(`boardFilter` of `state/boards/board/filter-menu.ts`)", "the Role submenu (Mine)", "Needs attention (keeping the rows with a tag)", "the commit (quoted)". Fixed by the ruling "O213 screen list" (plan.md:3946), so the session cannot close it.
- Brief:23, G164's sentence: holds against the prose rules; "as given" for the note conflicts with the writer (finding 15).
- The quoted labels "Set as Reproduced Commit", "Set HEAD as Reproduced Commit", "Set reproduced commit of <short name>", "Needs attention", "Slices", "Set", "reproduction behind": hold.

## Declined to judge

- Whether to feed `boardFilter` through a new `IdsBoardView` member or as the Present view does (`mapPreset` plus `memberItems(board(preset))`, `src/lib/views/academic/present/acts/filter.svelte.ts:104-110`), which leaves `selectors.svelte.ts` unchanged.
- Whether the boards' hiding of a facet with one value (`oneValueFacets`) applies in Show.
- Where exactly inside the Checkout group the graph item goes.

Usage: a02ff0e933a9e47ea, claude-opus-5-5, 235025 tokens, 95 tool uses, 8m 31s.

## Closed

The brief is restored at the stop (open item 846), so the closures below are made in the brief the next `/spec` writes, after Axel's ruling.

- Findings 7, 8, 9, 15, 16, 18, 21, 23, 28, 34 and 41 are raised in open item 846: the screen list in plain words, the places that name a project, the Help lines, the note's empty and trimmed forms, and the quoted commit through the writer.
- 1, 35: `src/lib/state/sessions/source/write-files.ts` and `tests/state/client/held-unsaved.test.ts` join the write list; the action joins `MANIFEST_ACTIONS` with a G28 row.
- 2, 5: `checks.ts:22-24`, `config/options/behavior.yml:95` and `deposit-git.ts:32-34` join the write list and name the action.
- 3: `DepositZenodo.svelte` joins the write list and follows the ruling on the places that name a project; its head comment is kept true.
- 4, 29: `src/lib/views/shared/changes/groups/` replaces the named repositories folder on the write list.
- 6: `in_project` and `project_gone` follow the ruling on the places that name a project.
- 10, 12: line numbers and Role's heading corrected.
- 11, 19: the commit-menu example removed; the commit menu has no entry and gets no test.
- 13: the filter is fed as the Present view feeds it (`mapPreset` plus `memberItems(board(preset))`), so `selectors.svelte.ts` is unchanged.
- 14, 25, 30: a tab's filter state starts with Mine off.
- 17: the builder runs the brief's named tests and `npm run check`, never `npm run test:quick`.
- 20, 24: G164's test holds a row through the route that shows the checks run again for the project.
- 22: the entries G6, G28, G79, G124, G134, G156 and G160 are named with their tests, each run when its code is touched.
- 26: the filter is fed the projects of the rows Show's status ticks keep.
- 27, 33: the graph item and the row item are not offered while a deposit-route write is in flight on that deposit.
- 31: with no facet, slice or Needs attention ticked, every row the status ticks keep is drawn, board item or not.
- 32: a saved value no row holds is listed at 0 and can be unticked, as the boards list it.
- 36: a date that is no calendar day, or with spaces, is refused.
- 37: Set HEAD on a commit `origin/main` lacks is written; the row's tag follows the check (G156).
- 38: a short hash that names several commits is refused in its own words.
- 39: a G164 row for a manifest with no `reproduced:` block.
- 40: the route action `setReproduced` (fields `commit`, `date`, `note`) and the tab-state key `filter`, both internal (no reader sees them), listed as decisions.
- Declined 2: facets with one value are hidden as on the boards. Declined 3: the item directly after Checkout (Detached), before Create Branch....
- After ruling 846, the brief written at the next `/spec` carries every closure above, and the dictated lines added after the check, each held line by line against `agents/spec.md`'s prose and screen-list rules: the screen list of ruling 846 (1) (no file or component name, no bracket around a visible part: holds), the paragraph of ruling 846 (2) (holds), G164's sentence with ruling 846 (4)'s note clause (holds), and the two Help lines of ruling 846 (3) (hold). Each is found with `grep -cF` in `plan.md` and the brief.
