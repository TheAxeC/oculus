# O218 landing

Roadmap entry O (the oculus migration). Plan step O218: a stale rename in the Files view. Next: O217's findings ruled into its repair round, O219's review, O216 prepared again under rulings 869 to 871 (a).

## Open items

None.

## Not done

- The look did not cover the Notes case (a rename box on a note, then its folder closed; a saved rename of a deleted note leaving the Notes record). It is owed, listed under "Owed looks" in `queue.md`.
- In the first run of the case-2 look, `projects/manuscripts/linfoot-estimator/admin/draft/Linfoot estimator concept note.pdf` was renamed on disk to `d, .pdf`, text no action of the look typed. The cause is not found. The file was moved back at once: `git status --short` and `git diff --stat` over `projects/manuscripts/linfoot-estimator` print nothing. The same actions run again, with every page write held in the browser, sent no rename request: focus left the box with `Linfoot estimator concept note.pdf` unchanged.

## Check of Steps 1

`ListAgents` listed a11b91ebdec23ec64 (O219's builder) and ac8e30cda17ceda61 (O217's reviewer), both running, and no agent of O218.

## What landed

O218 on main from base c77023455, the whole range, 5 paths:

- `src/lib/state/sources/explorer/naming.ts`
- `src/lib/state/sources/explorer/rows/tree-rows.ts`
- `src/lib/views/shared/explorer/control/tab-actions.ts`
- `src/lib/views/shared/explorer/rooted-tree.svelte.ts`
- `src/lib/views/sources/files/sections/notes-section.svelte.ts`

A saved rename box whose row is gone is dropped once the folder that holds the row answers with a listing without the row or the refusal `missing`. A press that closes a folder, Collapse All included, ends a rename box inside it.

## Fix at landing

One: Behaviour 1 of the review over round 1. `folderRead` answers null while the held listing is loading, and the effect keeps a rename whose root the tree does not draw. The two comments say so. Run over `folderRead` and `renameGone`:

```
held NO_LISTING (loading) folderRead=null renameGone=false
404 missing folderRead="missing" renameGone=true
listing without row folderRead=[{"name":"other"}] renameGone=true
thrown folderRead=null renameGone=false
```

## Verification on main

- `sh ~/.claude/skills/land/templates/land.sh .scratch/migration/orchestrator-state.md migration-O218 c77023455 .agents/plan.yaml`: exit 0, `test:quick: 75.8 s; every command passed`, `checks: 1 commands passed`.
- After the fix, `sh ~/.claude/skills/land/templates/checks.sh .scratch/migration/orchestrator-state.md`: exit 0, `test:quick: 70.5 s; every command passed`, `checks: 1 commands passed`. Prettier and eslint are clean on the two fixed files.

## Look on 8790

The app was rebuilt from main and swapped in; `codesign --verify --deep --strict` passed.

- `linfoot-estimator/admin` was drawn closed, and opened and closed on single presses.
- A rename box (F2) on a pdf in `admin/draft` ended when `draft` was closed. Reopening `draft` showed the plain row with its old name.
- After Collapse Folders in Explorer, no rename box was left in the page.

## Agents

- Builder a561a9f368ec5cb97 (claude-opus-5-5):
  - round 0 first run of the cases: 165294 tokens, 27 tool uses, 320.3 s;
  - resumed with the cases ruling: 241269 tokens, 53 tool uses, 596.2 s;
  - round 1: 314514 tokens, 31 tool uses, 425.9 s.
- Brief check aa53eb393febbce27 (claude-opus-5-5): 182828 tokens, 45 tool uses, 368.5 s.
- Reviewer a09b5f8e71fa15b60 (claude-opus-5-5): 201541 tokens, 66 tool uses, 8m 37s.
- Reviewer over round 1 aaa0bdcc26467f195 (claude-opus-5-5): 164183 tokens, 35 tool uses, 5m 24s.

The builder's first report did not pass its bar: the review found Spec 1, Proof 1, Standards 1 and Spec 2, closed in repair round 1. There was one fix at landing, and no A/B (`bench:` names none).

## The Notes look, taken 2026-12-14

On 8790 with a scratch note `.oculus/notes/look-o218/scratch-note.md` (created and removed by the session; the notes folder holds only `notes.md` after) and every rename, move and delete request held in the page: a rename box opened and a name typed, then the folder row pressed: the folder closed and the box ended, but a rename request to `renamed-x.md` was sent first, by the box's accept on leaving. A rename box opened and the note deleted from disk: the box was removed, but a rename request to `renamed-y.md` was sent for the missing file. Raised as open item 879.
