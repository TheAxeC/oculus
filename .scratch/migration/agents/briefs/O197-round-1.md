# O197, repair round 1: the orchestrator's rulings on the refuter's findings

Read with the brief `.scratch/migration/agents/briefs/O197.md`, the cases ruling `.scratch/migration/agents/briefs/O197-cases.md` and the refuter report `.scratch/migration/agents/reviews/O197-refuter.md`. This is the step's one repair round, and no second round follows. The brief's rules hold, verify 1 to 9 included.

## Paths this round adds

- `docs/HELP.md` (the Mine only paragraph that holds "it and Role are drawn only while a person has `self: true`")
- `docs/data-map.md` lines 80-105 (the list of the vocab keys a hub sets)

## Rulings

1. **Spec 1, the argument `filterGroups` takes.** Accepted as built. A set computed per project by `facetValues` (`oneValueFacets`) gives the rule of item 4 with one argument at each caller. No change is needed.
2. **Spec 2, `repro_tip: 'Reproduced: {0}'`.** Accepted as built. It matches `code_tip: 'Code: {0}'`, and a hub word such as 'partly reproduced' needs its label in the tooltip. Name the change, with its before and after, in the report's "Host- and user-visible changes" section.
3. **Proof 1, the `config-folder.test.ts` expected keys.** Judged by reading. The changed list adds the two keys the change adds. No further run is asked for. The report's row says that the base-copy run was of the unchanged test, so it is no failing run of the changed one.
4. **Proof 2, the red file.** The refuter's 53-file run and its run of `tests/server/root/watch/deck-folders.test.ts` alone are both green. Rerun verify 1 once over the round's final tree, in the brief's form. Report its summary line, and write the first line and the "Verify 1" row from that run. If the first line says everything is done, no row may be red.
5. **Standards 1, `src/lib/state/boards/collection/bar.ts:26-30`.** Rewrap the head comment paragraph as a whole at 100 columns, so no line inside a sentence ends short.
6. **Standards 2, the four missing report parts.** Run each one and quote it in the report:
   - the history-word grep of every comment line the step added or changed, each hit judged;
   - the list of every head comment, doc comment and doc paragraph the change touches, each marked 'still true' or 'rewritten';
   - the reuse grep for each new helper (`wordsValued`, `oneWordValued`, `oneValueHeld`, `oneValueFacets`, `listedWords`, `isDatedRun`, `statusTag`, `codeTag`, `reproducedTag`, `datedRun`);
   - the empty, duplicate and colliding check of the new keys `deposit_statuses`, `reproduced_statuses`, `findings.config.push_twice`, `findings.config.push_none` and `audit.msg_reproduced_undated`.

   Fix each line the second list finds false. Two of them are known now:
   - `docs/data-map.md` lines 80-105 lack `deposit_statuses` and `reproduced_statuses`. Add both after `tiers:`, each with its comment in the form of its neighbours and its merge kind `(by word)`.
   - The Mine only paragraph of `docs/HELP.md` says that Role is drawn only while a person has `self: true`. Rewrite that sentence so it also states the rule of item 4: a filter group whose one value every project of the bar holds, before any filter, is not drawn while nothing of it is picked, Role among them.
7. **Standards 3, the `git archive` copy and the mid-work run of the whole list.** Noted at landing. Run neither again in this round.
8. **Behaviour 1 to 3.** Add to the report's "Host- and user-visible changes" section, each with its before and after:
   - The card details gain a REPRODUCED field on every project with a reproduced status. After the hub rewrite, that is 'not applicable' on the `none` projects and 'legacy (will not be reproduced)' on the `legacy` ones.
   - Settings, Vocabulary gains editors for the two lists.
   - A deck's `{{project.reproduced}}` over a map with a date and no status gives no value. It used to give the date. `{{project.code}}` for `none` reads 'no deposit (not applicable)', where it read 'pending'.

Then run the brief's verify list over the files the step changes, in its form, and rewrite the report at `.scratch/migration/agents/reviews/O197-report.md`. Add a section "Round 1" that gives each ruling's disposition with its proof.
