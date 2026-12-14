Brief check of O218 (`.scratch/migration/agents/briefs/O218.md`), read on main at 98fbe0ca7 (`git log --oneline -3` prints `98fbe0ca7 Raise open items 861 to 864 from Axel's reports` first). I changed nothing.

## Names

The step changes these names: the five source files, `treeRows` with its local `named`, the two `toggle`s, the `naming` field, the comment at tree-rows.ts:108-109, new pure functions in naming.ts (the brief leaves their names open), and the head comments. Hits outside "Paths this step writes":

- Command: `grep -rnE "\.naming\b|\bnaming[?:]|\bnaming\.|\bNaming\b|naming\)|\(naming|naming,|\{ naming|..." src` (the five written files excluded).
  - `src/lib/state/sources/explorer/notes/note-tree.ts:27,139` and the doc comment at 133-134 ("the rows treeRows() makes under it from the folders `expanded` holds open and the name being typed"). Still true. noteRows calls `treeRows` (note-tree.ts:143-149), so item 2 also reaches the Notes section.
  - `src/lib/state/sources/explorer/view/files-view.ts:12,101,196,212,231-232,254`, the parse. Still true. The ruling's "dropped when the Files view's state is read" points here, but the brief puts the drop in rooted-tree (see The step line).
  - `src/lib/views/shared/explorer/tree/Tree.svelte:119,185,360-362`. Still true. Its head comment at lines 4-12 ("Each root is a top-level folder row", "A press selects the row and a folder opens or closes") is also still true, and it contradicts Case 9.
  - `src/lib/views/shared/explorer/tree/menu/row-ops.ts:27,407,449-491` (`start`, `named`). Still true.
  - `picks.svelte.ts:82,176,188,333` and `tree-props.ts:71` (`NamingHooks`). Not affected.
  - `src/lib/server/machine/lsp/library/rules.ts:48,73-82` is a different type that is also called `Naming`. Not affected.
- Command: `grep -rnE "tab-actions|rooted-tree|tree-rows|notes-section|explorer/naming" docs src tests config README.md --exclude=local.yml --exclude-dir=diagrams`.
  - `src/lib/views/sources/files/Files.svelte:28-40` head: "the name being typed (`naming`) ... live in the instance's own state, so a tree left half open is the same tree after a reload" and "the writes into the state are shared/explorer/control/tab-actions.ts's". Still true for a live rename. The second sentence stays true only if item 1 writes through `tab.patch`, as rooted-tree.svelte.ts:209 already does.
  - `RootedTree.svelte:2-12` and `ProjectTree.svelte:1-12`. Still true. ProjectTree builds on `createRootedTree` too, so items 1 and 3 also act in a project card's tree, which the brief does not name.
  - `fs.ts:50,59` (re-exports) and `note-tree.ts:28`. Still true.
- `grep -rnE "treeRows|namingStarted|noteRows|filesViewOf" tests` printed nothing (exit 1), so no test depends on these.
- `grep -n "naming\|rename box\|being named" docs/*.md README.md` found no sentence about a folder held open by a rename. `docs/HELP.md:601` ("Enter, F2 | on a Files row: rename") stays true.
- Head and doc comments inside the write list that the change makes incomplete. Verify item 3 already covers them:
  - tab-actions.ts:1-5 ("a folder opened or closed") and the `toggle` doc at 64-68.
  - rooted-tree.svelte.ts:1-10, which lists "the presses that write into the record"; the drop is not a press.
  - naming.ts:9-13, which says how a name starts but not how it ends.

## The step line

Command: `grep -n "^- O218" plan.md`, line 1885: "a saved rename box whose path no longer exists is dropped when the view's state is read, and closing a folder ends a rename box inside it, so `projects/manuscripts/linfoot-estimator/admin` closes (ruling 863)".

- "a saved rename box whose path no longer exists is dropped" maps to item 1.
- "when the view's state is read": item 1 picks a different moment, "once the listing of the folder that would hold the renamed row has been read". Until then, or after a failed read, the rename is kept (Decision 2).
  - This departs from the wording of ruling 863 (plan.md:3983). spec.md treats "a departure from a ruling" as a user-visible shape to report. The brief lists it as a reversible decision but never says it departs from the ruling.
  - Consequence: a stale rename whose folder is closed and never read stays in the saved state until the reader opens that folder. One whose folder is itself gone stays forever, because that folder's read fails.
- "closing a folder ends a rename box inside it" maps to item 3, but only for the two `toggle`s. Collapse All (`collapseAll`, tab-actions.ts:110-120) also closes folders and is not covered (see Implied inputs).
- "so ... admin closes" maps to item 2, with Case 2.
- Requirements that serve no part of the line:
  - Item 4 is a guard against regressions.
  - Decision 1 / item 3's extension to a pending new file, folder or presentation. The line and the ruling speak only of "a rename box".
    - The brief calls it "Not visible beyond the rule Axel ruled". That is wrong: an input for a new file now disappears when its folder is closed.
    - Under the standing demand "A brief check never widens a step" (orchestrator-state.md), a requirement beyond the line is the orchestrator's to raise as an open item.
- The line names the Files view. The brief also covers the Notes section (item 3, Case 12), which is part of the Files view, and project cards through rooted-tree, which are not part of it and are not named.

## Premises

Each claim in "What is on the tree", rechecked on main:

- Ruling 863 (a): `grep -n "Open item 863" plan.md` prints 3983 with the quoted text. Holds.
- `Naming` at `naming.ts:28`: `sed -n 28,29p` prints ` */` and then `export type Naming = ...`, so the type is at line 29. Off by one.
- `files-view.ts:212` and `:232`: `grep -n naming` prints `12, 101, 192, 212, 232, 254`. Holds.
- tree-rows.ts:109-117 and the quoted lines: `sed -n 108,110p` prints the comment at lines 108-109 and `const named =` at line 110. The brief's "comment at lines 109-110" (also in "Files and their constraints") is off by one; the code quoted is exact.
- The defect reproduces on main. Command: `node --experimental-strip-types -e '...treeRows([{key:"r"}], ..., ["r:","r:a"], null, {mode:"rename",root:"r",path:"a/b/gone"})...'` with `r:a/b` holding only `other`. Output: ` open=true / a open=true / a/b open=true / a/b/other open=false`. So `a/b` is drawn open while it is absent from `expanded` and `gone` is not in its listing. Holds.
- `toggle` at tab-actions.ts:69-75 and notes-section.svelte.ts:211-212, neither touching `naming`. Read: holds.
- Escape at Tree.svelte:362 (`oncancel={() => view.patch({ naming: null })}`) and commit at row-ops.ts:461 (`deps.patch({ naming: null });`). Holds.
- `~/.oculus/views.json` was not read, as instructed; that fact is evidence only and not rechecked.
- `ls .../linfoot-estimator/admin/tmp` prints "No such file or directory". Holds.
- "its sibling `circle`" is wrong. `ls -d .../linfoot-estimator/circle` prints "No such file or directory", and `find ... -name "circle*"` prints `.../linfoot-estimator/admin/circle`. `circle` is a child of `admin`. Open item 863's own text (orchestrator-state.md diff) says only "`circle` opens and closes".
- Sizes: `wc -l` prints 238, 259, 141, 78, 242. Holds.
- guarded.md: the brief's command `grep -n "naming\|tree-rows\|files-view" agents/guarded.md` does not "print nothing". It prints 34 lines (`grep -c` gives 34), all the English word "naming" in other entries' test titles.
  - Precise greps (`grep -c` for `tree-rows`, `files-view`, `` `naming` ``, `treeRows`, `filesViewOf`, `rooted-tree`, `notes-section`, `naming.ts`, `namingStarted`, `instance state`, `explorer/rows`) all give 0.
  - `tab-actions` (2) and `explorer/view` (2) hit `ui/tabs/tab-actions.client.test.ts` (guarded.md:112) and `settingsOf` in place.ts (guarded.md:390). Neither is this step's code.
  - So the substance holds (no entry covers the step), but the command and its quoted result are wrong.
- `ls docs/adr` prints "No such file or directory". `standards: [.scratch/migration/agents/spec.md]` (orchestrator-state.md:11). `find` for `glossary*` and `NNNN-*.md` printed nothing. Holds.
- "rooted-tree reads listings already (`heldEntries`, `settledEntries`, `listing`)": rooted-tree.svelte.ts:83, 129, 184, 208. Holds. But for a failed read, `heldEntries` and `settledEntries` return `[]`, not null (see Implied inputs 1).

## Cases and checks

- Case 9 ("there is no folder row for the root itself to close") does not match the tree.
  - A root is a folder row: tree-rows.ts:178-186 pushes `kind: 'dir'`, `path` `''` (or `top.path`), `open` from `expanded`.
  - A press on it calls `ontoggle` (pressing.ts:57, `row.kind === 'dir'`), which is `tree.tab.toggle` (RootedTree.svelte:104). Tree.svelte's head says "Each root is a top-level folder row".
  - The node run printed the root row ` open=true`.
  - Under item 3's own rule, closing the root ends a rename of its top-level row `here`. In the Notes section a hub's group head plays the same part.
- Case 8 rests on a fact the brief never states. A pending new item stores the folder's path, not the row's (`namingStarted` at naming.ts:51). Run: `namingStarted([], "file", {root:"r",path:"a/b"})` prints `{"naming":{"mode":"file","root":"r","path":"a/b"},...}`, while a rename stores the row's path (`"path":"a/b/here"`).
  - So "at or under" fits a new item.
  - For a rename it is wrong at "at": closing folder `a/b` does not hide the row of a rename of `a/b` itself, which is drawn in `a`.
  - Item 3's reason "its row cannot be seen once the folder is closed" does not hold for that case.
- Verify item 1, `npx vitest run tests/checks`, conflicts with spec.md.
  - package.json:16 defines `test:checks` as `vitest run tests/checks --testTimeout 0 --hookTimeout 0`, so this is the tree-check suite run whole.
  - spec.md (Token discipline) says "No one runs ... `npm run test:checks`" and makes any whole-suite command a review finding.
- Verify list: "each output piped through the filter the rules file names". spec.md names no filter: `grep -n -i "pipe\|filter the\|through the filter\|| tail\|| grep" agents/spec.md` printed nothing.
- spec.md asks for things the brief does not supply:
  - `npm run check`; the brief substitutes `npx svelte-check --threshold error`, which lacks `svelte-kit sync` and `--tsconfig` (package.json:13).
  - The ASCII gate by its perl form; the brief folds it into the tests/checks run.
  - `sh utils/unused-exports.sh` compared with "the base's, which the brief names". The brief names no base list, no worktree and no base copy (`grep -n "worktree\|base copy\|unused-exports"` on the brief hits only line 114's "worktree's root"). This may be added at dispatch.
- Read list ranges miss things the brief points to:
  - Item 6 (notes-section.svelte.ts 180-242, "its tree's `naming`, `patch` and `toggle`"): `patch` is at line 100 and `view`/`rows` at 77/81 (`grep -n`). Only `toggle` (211) falls in the range.
  - Item 7 (place.ts 180-230): `ancestorsOf` is at 234.
- Cases that ask the builder to check a place the step does not change:
  - Case 3 and item 4 ("as today", "as before") depend on Tree.svelte:362 and row-ops.ts:454-461, which the step leaves unchanged. They are named for reading only; there is no case for Escape, Enter or `namingStarted` opening the folders above.
- The case-run form (`node --experimental-strip-types -e`, written to no file) agrees with spec.md's case-run rule. It works on main (Node v24.21.0; both modules import, output above).

## The question

Could each one pass without the goal being reached? The goal: the folder holding a stale rename closes, and closing a folder ends a rename in it.

- The step line's check ("admin closes"): yes. Item 2 alone draws `admin` closed (Axel's presses wrote it closed in `expanded`), even if items 1 and 3 are not built. Seeing admin close proves neither the drop nor closing ending a rename.
- Item 1: yes for the saved state.
  - The drop needs the folder's listing. With item 2, a closed folder is not walked, and `heldEntries`/`settledEntries` never fetch (fs.svelte.ts:144-154). So in Axel's case the record stays until he opens `admin`.
  - The folder still closes because of item 2, so the visible part of the goal is reached and the "dropped" part of the ruling is not.
- Item 2: no. A node run over `treeRows` shows the folder follows `expanded`.
- Item 3: partly.
  - The pure function can be shown by node. The wiring of the two toggles is left to reading and the look.
  - It does not cover Collapse All or a file that holds nested files.
  - Built with the "at" reading for renames, it also ends a rename whose row is still drawn.
- Item 4: yes. It has no check of its own: no case, and no row in "Verify before you report".
- Case 1: no. The drop on a read listing that lacks `gone`, and the press, are checked by reading and the look.
- Case 2: yes for the drop. "naming is written null once a/b's listing is read" can hold without ever happening, because a closed, unread `a/b` is never listed. The folder-closes half is real.
- Case 3: yes in a node run with a stub `entriesOf`. In the app it holds only if item 2 asks `entriesOf` (which fetches) rather than `held` (which does not); unstated.
- Cases 4, 5 and 7: no. The pure function is shown directly, and the wiring is seen at the look.
- Case 6: yes for the rule. A sibling `a/c` passes even with a plain string-prefix test, which would wrongly end a rename under `a/bc` when `a/b` closes.
- Case 8: no if the builder uses `naming.path` as it is stored; yes if it applies `parentOf` uniformly, since the case's wording "its row under `a/b`" points that way.
- Case 9: the case's expectation is itself wrong (see Cases and checks).
- Case 10: yes. A failed read is held as `{ entries: [], error }` (fs-transport.ts:449,454), so a drop built on `settledEntries`/`heldEntries` alone drops the rename on a failed read, while the read of the code path is the only check.
- Case 11: no.
- Case 12: no for closing. The Notes record never gets the drop of item 1.

## Implied inputs

These are inputs the step implies but never states. Each has happened, or its wrong answer costs something, and each is given with its expected result.

1. **A failed listing is held as data with no entries.** fs-transport.ts:449 and :454 return `{ entries: [], error, loading: false }`, and fs.svelte.ts:572-579 hands back those `entries`. Expected: when `listing(root, path, listed).error` is set, the rename is kept (Case 10). A wrong answer throws away a name being typed.
2. **The stored path depends on the mode.** A new item stores its folder (`a/b`); a rename stores its row (`a/b/here`) (naming.ts:51; run above). Expected:
   - Closing `a/b` ends a new item pending in `a/b`.
   - Closing `a/b` leaves a rename of the folder `a/b` itself, whose row stays drawn in `a`.
   - Closing `a` ends both.
3. **"Under" must respect path segments.** Expected: closing `a/b` leaves a rename of `a/bc/x`. A wrong answer ends a rename the reader is typing in another folder.
4. **Root rows and a rooted tab's head row can be closed** (tree-rows.ts:175-187, pressing.ts:57). Expected: closing root `r1` (path `''`, or `top.path` in a rooted tab) ends a rename anywhere under `r1`, and leaves one under `r2`.
5. **Collapse All closes folders** (`collapseAll` at tab-actions.ts:110-120, `collapsedAll`; the closing writers are found by `grep -rn "collapsedAll\|toggleExpanded\|setExpanded("`). Expected under the ruling's words: it ends a pending name under any folder it closes.
   - Today a rename under a collapsed `a` stays pending unseen.
   - When `a` is opened again, `a/b` comes back drawn open with the input (item 2 keeps it, because the entry exists).
6. **A file that holds nested files is toggled like a folder** (pressing.ts:57, `hit.twisty && row.nests`). The ruling says "folder". Expected: by the ruling's words it is not covered. Its nested renamed row is hidden while the rename stays pending. The brief should say which.
7. **The source of item 2's membership test.** `entriesOf` fetches the folder; `held` does not. Expected for Case 3: `a/b` is drawn open with the rename row, which needs `a/b`'s entries, i.e. `entriesOf`. Using `held` draws `a/b` closed on a reload before its listing is held.
8. **The Notes section's own record.** It is a separate record (`notesTreeKey`, notes-section.svelte.ts:71-81) whose rows come from `noteRows`, outside rooted-tree. Expected under the ruling: a stale rename there is dropped too. Item 1 is built only in rooted-tree.svelte.ts, so it is not, although item 2 still makes its folder close. The Notes listing's "read" signal is `fs.notes()` with its states `refused` and `unreadable` (note-tree.ts:126-130), not `listing().error`.
9. **Project-card trees.** They build on `createRootedTree` too (ProjectTree.svelte:24). Expected: the same drop and close as the Files view. A record never opened has `naming` null (`filesViewOf(undefined)`), so the drop writes nothing there and does not overwrite the `unsaved` open folders.
10. **A stale rename whose holding folder is itself gone.** Its read fails, so Decision 2 keeps it forever, while the ruling says a rename "whose path is gone is dropped". Expected under the ruling: dropped. Cost: the record stays saved, though nothing is drawn (the folder row is not listed).
11. **Show Hidden turned off while a dotfile is being renamed.** The row leaves the listing under the tree's `listed` toggles, so item 1 drops the rename. Expected: acceptable, since the row is gone from view. The brief does not say.
12. **A press while a filter is typed writes nothing** (tab-actions.ts:70). Expected: a pending name is not ended by such a press. `namingStarted` clears the filter, so this happens only when the filter is typed after the name was started.

## ADRs

None. `ls docs/adr` prints "ls: docs/adr: No such file or directory", and `find . -path ./node_modules -prune -o \( -iname "glossary*" -o -name "[0-9][0-9][0-9][0-9]-*.md" \) -print` prints nothing.

## Dictated text

None. The brief dictates no text word for word. Item 2 says only that the comment "is rewritten to say the new condition"; there are no catalog strings and no comment wording. `LC_ALL=C grep -n '[^ -~]' agents/briefs/O218.md` printed nothing, so the brief itself is ASCII.

## Declined to judge

- The `~/.oculus/views.json` fact: not read, as instructed. Whether `admin` is currently closed in the saved `expanded`, on which "The question" for the step line's check rests, is therefore not verified.
- Whether spec.md's screen-list rule ("A step that changes a view is prepared only after Axel's yes on its screen list") applies to a behaviour fix that adds no visible part. `grep -n "O218\|863" plan.md orchestrator-state.md` shows no screen-list ruling for O218. The orchestrator decides.
- Path overlap with the steps in flight, O217 and O219 (orchestrator-state.md:27-34): not asked, not checked.
- Whether the line-number slips (naming.ts:28 against 29, tree-rows.ts comment at 109-110 against 108-109) mislead a builder enough to correct before dispatch: judged minor; listed under Premises.

Usage: aa53eb393febbce27, claude-opus-5-5, 182828 tokens, 45 tool uses, 6m 8s.

## Closed

- Names, project-card trees and the Notes section not named: "What is on the tree" names `noteRows` and `createRootedTree`'s two users; item 1 covers the Files view, a project card's tree and the Notes section; the head and doc comments of `naming.ts`, `rooted-tree.svelte.ts` and `tab-actions.ts` are named under "Files and their constraints".
- The step line, the drop's moment departs from "when the view's state is read": item 1 now asks for the holding folder's listing when the tree first reads a state holding a rename, open or closed, through the read that asks the server, and drops on the answer; Decision 1 says how the ruling is read.
- The step line, the widening to a pending new item: removed; item 4 says a new item is not touched, and its case expects `naming` unchanged.
- The step line, Collapse All: item 3 covers it, with a case.
- Premises, `naming.ts:28` and the comment at 109-110: corrected to line 29 and lines 108-110.
- Premises, `circle` a sibling: corrected to a child folder of `admin`.
- Premises, the guarded.md grep: replaced by the exact greps and their zero counts.
- Cases and checks, Case 9 (no root row to close): replaced by cases closing root `r1` and `r2`; item 3 names a root's row and a rooted tab's head row.
- Cases and checks, Case 8 and "at or under": item 3 is now "strictly under", segment by segment; cases added for a rename of `a/b` itself, of `a/bc/x`, and the new-item case rewritten to item 4.
- Cases and checks, `npx vitest run tests/checks`, the filter and the spec's own checks: "Verify before you report" now lists prettier, eslint, the ASCII gate by its perl form over the changed files, `npm run check`, the four tree-check files by name, and `sh utils/unused-exports.sh` against a base list the orchestrator writes into the worktree; the filter sentence is removed.
- Cases and checks, read ranges: notes-section.svelte.ts is read whole, place.ts lines 180-260, and note-tree.ts, fs.svelte.ts and fs-transport.ts ranges are added.
- Cases and checks, cases on unchanged places: item 5 keeps Escape, Enter, `namingStarted` and the filtered press as they are, for reading only; no case asks to check them.
- The question, the drop never happening for a closed folder: item 1 asks for the listing whether the folder is open or closed.
- The question, `entriesOf` against `held`: item 2 names `entriesOf`.
- Implied input 1, a failed listing held with no entries: item 1 keeps the rename on any failed read other than `missing`; a case covers it.
- Implied input 2, the stored path by mode: "What is on the tree" states it; item 3 and item 4 follow from it.
- Implied input 3, segments: item 3 and a case.
- Implied input 4, root rows: item 3 and a case.
- Implied input 5, Collapse All: item 3 and a case.
- Implied input 6, a file holding nested files: Decision 3 says it is not covered.
- Implied input 7, `entriesOf`: item 2.
- Implied input 8, the Notes section's record: item 1 through `fs.notes()`, with a case.
- Implied input 9, project-card trees: item 1 names them.
- Implied input 10, a holding folder that is gone: item 1 drops on `missing`, with a case.
- Implied input 11, Show Hidden off: item 1 and a case.
- Implied input 12, a press while a filter is typed: item 5.
- Declined, the screen list: the step adds no visible part; it makes a folder close as ruling 863 (a) says, so no screen list is owed (the orchestrator's judgment).
