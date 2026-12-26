# O244 landing

Roadmap entry O (the cockpit-to-oculus migration). Plan step O244, a project's tags and its label and value rows. Next: no step is queued.

## Open items

None.

## The check of Steps 1

The runner lists no running agent of O244: the builder, the brief check and the two reviewers are finished.

## Not done

- Limit: where one save changes several neighbouring fields and the changes are undone, two of 1175 saves tried lost a comment, when undone out of order, and seven put cleared keys back in another order; every value was right in all 1175, and 1166 came back byte for byte (a program over the save and undo routes).
- A new row of Meta is not focused by Add row, as in every rows field before the step, so the label box is clicked first.

## What landed

O244 from base 859fcff77 with the fixes at landing, 100 paths beside the ledger. Built: a TAGS line on every project card, each tag pressed to open a board of the projects of every hub that have it; the same press on the tags of every other entry card; a Tags group in More on the boards, Present, the Map and Deposits; the forms offer the tags in use; `meta`, label and value rows of a project, shown on its page, edited in its form and found by the board search. Repair round 1 also ended the four red tree checks that commit 39f63d3cd had left on main.

## Fixes at landing

1. A web address or a time typed into a row that stands between braces is written without quotes, as the reader's own rows are (`PLAIN` and `flowScalar` in `src/lib/server/core/files/yaml/yaml-values.ts`; review of round 1, Spec 1).
2. A field that is a list of words refuses a number again, in a form as in an entry; an undo alone may put a number back that the file held (`asFieldValue` and `asHeldValue` in `yaml-edit.ts`; Spec 2).
3. A last item taken out of a list between brackets takes the comma before it along (`cutItem` in `flow-edit.ts`; Behaviour 1).
4. The undo of a save that removed several rows, or cleared a key that had a comment beside it, puts the lines back with their comments: a manifest's row write records the replaced text too (`replacedOf`, `removedBack` and `textBack` in `src/lib/server/edit/writes/manifest.ts`; Behaviour 2).
5. A moved row keeps its own lines and comments (`linesOfMoved` in `yaml-merge.ts`; Behaviour 3).
6. The head comments of `yaml-edit.ts` and `flow-edit.ts` say what the code does (Standards 1 and 2).
7. The type `FieldStep` of `yaml-edit.ts` is no longer exported, since no other file names it.

The tests of fixes 1 to 4 are in `tests/server/edit/writes.test.ts`, `tests/server/edit/writes-collection.test.ts` and `tests/routes/edit/undo/undo.test.ts`.

The tree check's exported table `ALLOWED` (`tests/checks/tree/layer-rows.ts`) has one more row, `data/sources/config/sections/palette`, for the file split off from `options.ts` (Proof 1 of the review of round 1): before, the table had no row for it; after, it has one.

## Before and after

- A project card: before, no tags; after, a line TAGS after DATASETS, the first tags and then "+1", a press on one opening the board of that tag.
- The card of a grant, an application, an event, an education entry or any other entry with tags: before, a tag was plain text; after, it looks the same and a press opens the board.
- A tag no project has: after, "No project has the tag frontier."
- More on a board, in Present, the Map and Deposits: before, no Tags group; after, Tags after Datasets, with "No tag".
- The Tags box of a form: before, nothing was offered; after, the tags in use, narrowed as one types, a new word still taken.
- A project's page: after, one field per row of `meta`.
- A project's form: after, Meta after Tags, rows of label and value.
- The search of a board: after, it finds the words of `meta`.
- The command palette: after, the view Projects of a tag.

## What was found

Nothing outside the step.

## Verification

The gate `npm run diagrams && npm run docs:palette && npm run test:quick` in the gate worktree with fixes 1 to 6 in: svelte-check 654 files, 0 errors and 0 warnings; prettier, eslint, the ASCII gate, the stand-in tests and the checks passed. Eleven tests in four files failed, all by a time limit while a build and two servers ran beside them (`tests/routes/machine/cpp.test.ts`, `tests/data/hubs/hub-portfolio.test.ts`, `tests/routes/sessions/website.test.ts`, `tests/server/git/deposit/deposit-rows.test.ts`). Run again without that load, the first three pass, and the fourth passes under the slow tests' limit of 20 s, its two long tests taking 4.1 and 4.8 s, 4.0 and 4.5 s on main before the step. After fix 7: prettier, eslint, tsc, and the tests of the writes and their routes (25 files, 408 tests). `npm run build` exit 0. Main's staged tree equalled the gate's, both `git write-tree` efaf7b21e.

## The look

The step's build on ports of its own, its page state apart from Axel's; his app was not touched and nothing was written to his hubs. Real hub, dark theme: the palette's Projects of a tag and its sentence; the TAGS line on the Software board, its +1 pressed open; the Tags group in More there; the board of federated-learning with its two projects; a grant's tag frontier, whose board says No project has the tag frontier.; the Tags group of Deposits; a project's page. Copy of the demo hub, light theme, for the states the real hub does not hold: the search godot finding a project by its row; the page with Engine and Platform; the form's Tags box offering the tags in use, narrowed by te, and taking the new word newword with Enter; a third Meta row with a web address and a time, saved without quotes and nothing else changed; an Anonymize row added; the Tags group of the Map and of Present. Nothing was wrong in them. As every group of More, Tags is not drawn where it would hold one choice.

## Agents

Builder a6e4a6869c916d917 (claude-opus-5-6): 530205 tokens, 706 tool uses, 5745 s, of which round 1 193684 tokens, 281 tool uses, 2912 s. Brief check a6c4cd3bf224c4f23 (claude-opus-5-6): 348943 tokens, 60 tool uses, 288 s. Reviewer af3378bb867ba9a70 (claude-opus-5-6): 348058 tokens, 52 tool uses, 1092 s. Reviewer over round 1 a05eefc93ee0ed00d (claude-opus-5-6): 349786 tokens, 58 tool uses, 998 s. The builder's first report did not pass its bar; one repair round; 7 fixes at landing.

## Next

No step is queued. `~/Applications/oculus.app` is replaced by a build of the landed source, by Axel's word of 2026-12-25.
