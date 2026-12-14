# O213 landing

Roadmap entry migration (the oculus migration plan). Plan step O213: the Deposits view names projects by their short name, filters its rows as the project boards do, and sets a project's reproduced commit. Next: none; every step of the plan's list is ticked.

## Open items

None.

## Check of Steps 1

The runner's agent listing (`ListAgents`) shows the step's reviewer over round 1 (a3b4c9d89431acb6d) as completed and no agent of the step running; the builder af3a917db6e32fddc and the first reviewer a077e71ad27337bae had ended with their completion notices.

## NOT DONE

Nothing inside the step.

## What landed

O213 on main from base a5b67a0f6, the whole range (one wip commit of the builder's build and repair round 1) with five fixes at landing, 47 paths (`git diff --cached --name-only --no-renames`; 47 files changed, 1490 insertions, 404 deletions):

- Every place the Deposits view names a project draws its short name, or its title when it has none, or its id, with the full title as hover where it differs; the Repositories view's project groups carry the full title as hover.
- Set as Reproduced Commit in the Deposits graph's commit menu, after Checkout (Detached); Set HEAD as Reproduced Commit in a row's menu, after Push (or Pull). Both open one dialog: the title, the short hash and the first line of the message, Date, Note of several lines, Set and Cancel.
- The write `setReproduced` through the one manifest writer: the commit as its full hash in double quotes, the status the one dated word of the vocabulary, the note trimmed and an empty note removing the key; refused in plain words for a commit the mirror does not hold or several commits begin with, a date not YYYY-MM-DD or no calendar day, and no or two dated words; the project's checks run again after a write. G164 is written in `agents/guarded.md`.
- Show of the Deposits view gains Needs attention, Slices and the facets of the project boards with their counts, Mine only off on a fresh tab.
- The two Help lines of ruling 846 (3), and the `deposit.shown_statuses` help in `behavior.yml`.

## What was found

Fixes at landing, five:

1. Spec 1 of the review over round 1: G164's entry names the round's row "a manifest holding the same full hash unquoted, written double quoted".
2. Behaviour 1: when every page of the graph was read and HEAD's commit is not in it, the outcome line says "The commit HEAD was on is no longer in the history of the mirror. Press Set HEAD as Reproduced Commit again." in place of "The graph could not be read.".
3. Behaviour 2: only the latest press of Set HEAD as Reproduced Commit opens a dialog, and none opens while a write of the deposit route is in flight.
4. Behaviour 3: a field written only for its quoting, its value unchanged, makes no change record, so History shows no change of the commit from X to X and offers no Undo that would be refused. The G164 case "writes a held unquoted equal hash in quotes and records no change of it, so its Undo is never offered" checks it (16 passed). It was not run on the code before the fix, since that would put the defect back; the reviewer's case run on the round's code showed the record made and its Undo refused.
5. Ruling 847 (3) (b): the glyph `reproduced` (`(R)` in a terminal theme, Lucide `flask-conical`) on Set HEAD as Reproduced Commit and before the word of the graph's reproduced pill.

The first build's `owners.ts` edit by a python3 replace script is recorded under the standing ruling "Unapproved builder scripts"; its hunks add only the `full` field. The brief's check that only `docs/HELP.md` changes under `docs` was wrong: the diagrams change their count labels and gain the edge from the Deposits view's folder to the data layer.

BTTR-AF's `reproduced.commit` in the hub, `46af97f43`, is no commit of its mirror `~/.oculus/deposits/bttr-af-ecg` (`git cat-file -t 46af97f43`: "Not a valid object name"), so its graph draws no reproduced pill; the other 15 projects with a reproduced commit name one their mirror holds.

## Verification on main

- First run, before the fixes: `test:quick: 261.3 s; every command passed`.
- After the fixes, a second run: `vitest slow` failed on two timeouts at 20 s (`deposit-rows.test.ts` "fetches every made mirror with a remote, the checks keeping their coverage" and `compare/checks.test.ts` "gives each row its verdict and its finding, and keeps the results in the results file") at a load average of 16; both files alone: `Test Files 2 passed (2)`, `Tests 16 passed (16)`.
- Third run: `test:quick: 264.9 s; every command passed`, `checks: 1 commands passed`, exit 0.
- `npm run diagrams` and `npm run docs:palette`: exit 0, nothing more changed under `docs`.
- The verify list equals the verification page (the state file itself). No A/B: the configuration block names no bench.

## The look

On 8790, the app built from main with the range and the fixes staged (`npm run app:release -- --platform darwin --arch arm64`) and swapped:

- The Deposits list draws the short names (ECG-Repr, BTTR-AF, Sandpile-Op, Linfoot Estimator, FL tutorial and the others), the full title as hover (ECG-Repr: "Which representation clusters? A chance-corrected benchmark of ECG representations for unsupervised arrhythmia structure").
- A row's menu: Fetch, Pull, Push, Set HEAD as Reproduced Commit with the flask icon, Update GitHub Details.
- PCD's graph: the reproduced pill on "Code deposit" with the flask before the word; the commit menu holds Set as Reproduced Commit after Checkout (Detached).
- The dialog: "Set reproduced commit of PCD", "bcb6ddf Code deposit", Date 2026-12-14, the Note holding the manifest's note, Cancel and Set; cancelled.
- Show: the statuses, Needs attention, Slices and the facets; Role's Mine only drawn disabled, with Lead 17.
- The Repositories view's group BTTR-AF: its full title as hover.

Nothing was written: the pane was put back on Files and BTTR-AF chosen again.

## Agents

- Builder af3a917db6e32fddc (claude-opus-5-5): 123136 tokens, 394 tool uses, 43m 44s; round 1: 235013 tokens, 92 tool uses, 11m 45s.
- Brief check a02ff0e933a9e47ea (claude-opus-5-5): 235025 tokens, 95 tool uses, 8m 31s.
- Reviewer a077e71ad27337bae (claude-opus-5-5): 271259 tokens, 87 tool uses, 12m 24s.
- Reviewer over round 1 a3b4c9d89431acb6d (claude-opus-5-5): 214823 tokens, 64 tool uses, 14m 50s.

The builder's first report passed its bar (every item built, no send-back); the review found two items violated in one case each, closed in round 1; five fixes at landing.

## Next

No step is left in the plan's list.
