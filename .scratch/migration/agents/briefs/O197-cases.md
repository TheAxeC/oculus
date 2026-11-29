# O197, round 0: the orchestrator's ruling on the cases the first run found wrong

Read with the brief `.scratch/migration/agents/briefs/O197.md`; where the two differ, this file holds. Both fixes stay inside the step's part.

## Ruling 1: case 22, the order of a hub's words (your option 1)

A hub's `.oculus/config.yml` merges into `deposit_statuses` and `reproduced_statuses` by the `MAP` rule (`in-place.ts:6-8`): a word it names keeps oculus's place, and a new word comes after oculus's words. Case 22 is restated:

22. A hub that adds `archived: { label: archived }` to `deposit_statuses`, with a project at `archived` and others at `deposited` and with no status: the Code group lists 'deposited', then 'archived', then 'missing code', each with its count. The order is read from the merged list, never from a list in code.

What to build 1 keeps both lists as `MAP`. The brief's premise that a hub reorders the list is withdrawn.

## Ruling 2: case 16, the schema finding of a word the list lacks (your option 1)

The brief's premise is wrong: `wordHint` serves only a collection entry's status, a Position Lead's status and the manifest's `stage` (`validate.ts:253`, `:359`). A manifest select with `foreign_key: vocab.<key>` gets the finding `findings.schema.no_key` with no closest word (`check.ts:267-289`, `findings.yml:346`). Case 16 is restated:

16. A manifest whose deposit status is a word the list lacks (`depositd`): the schema's `no_key` finding, 'status is depositd, which is not a key of vocab.deposit_statuses' in the catalog's words; the card draws the word itself as its tag, and the filter lists it by its key before 'missing code'.

The step does not change `validate.ts` or the schema check.

## Ruling 3: case 9, the collection page

A collection page's Projects section offers only the facets `form`, `tier`, `role` and `pillar` (`PROJECT_FACETS`, `collection/bar.ts:91`), so it has no Code group. Case 9 keeps its Map half. Its collection half is restated: a collection page whose projects all hold one `tier` draws no Tier group in its Projects section; case 30 covers its Category group.

## Ruling 4: the paths

Two files are added to "Paths this step writes", since the change needs them:

- `src/lib/data/shapes/catalog-files/vocab.ts`: rows for `deposit_statuses` and `reproduced_statuses` in `vocabFileShape`, so `VOCAB_FILE_KEYS` and the `vocab.<key>` lists hold them.
- `src/lib/server/content/audit/rules.ts`: `auditRules` reads the words flagged `shipped` and `dated`, since the audit reads the config only through it.

## Case 5

Pick a Coauthor input that holds two roles (collaborator and other) for the run after the change, and quote it.

Go on with What to build 1 to 6 under the brief and these rulings, then the verify list and the report. Your final report carries these four rulings.
