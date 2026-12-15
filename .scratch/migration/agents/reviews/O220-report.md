# O220 report

Everything in the brief and in the repair round 1 brief is done. One premise of the round brief is false: `terminals.svelte.ts` is 881 lines at the base, not 880 or under (see "Anything in the brief that was wrong or impossible").

## Open items of the state file, verbatim

The section "## Open items (only what Axel must rule on; every report tells him these in plain words, decisions first, until he has ruled)" of `.scratch/migration/orchestrator-state.md` holds no entry (read with `sed -n 185,200p .scratch/migration/orchestrator-state.md` at the time of writing); its only text after the heading is:

"An entry leaves this list for the closed log the moment Axel rules on it. What a review or a look found and no brief covered is not an open item: it is folded into an existing step in `plan.md` (Z468), never booked as a step of its own."

## The cases' first run (unchanged tree)

No case was found that the brief's rules get wrong, so the builder did not stop.

The unchanged tree is the worktree at `51e1cb0e2`. Test runs on it, before any src change (the three test files were written first):

- `npx vitest run tests/views/shared/explorer/naming.client.test.ts`: FAIL, `Error: Failed to resolve import "../../../../src/lib/views/shared/explorer/tree/naming/leave.svelte.ts" from "tests/views/shared/explorer/naming.client.test.ts". Does the file exist?` (Test Files 1 failed, no tests).
- `npx vitest run tests/checks/config/setting-findings.test.ts -t "diff's two settings"`: every row failed, for example `AssertionError: expected { side: undefined, <horizontal ellipsis>(2) } to deeply equal { side: true, whitespace: true, <horizontal ellipsis>(1) }`.
- `npx vitest run tests/server/git/git-ops.test.ts -t "with whitespace hidden"` (run before the `diffSource` import was added to the file): `Tests  3 passed | 24 skipped (27)`. These rows pass on the unchanged tree because `sidesPatch` already cuts a patch from whatever changes it is handed; they pin the behaviour the step relies on (a block of Monaco's changes leaves the whitespace-only line alone), not behaviour the step changes.
- `npx vitest run tests/server/git/git-ops.test.ts -t "diff for a file with"`: FAIL, `Error: Cannot find module '../../../src/lib/ui/controls/editor/diff/drawn-source.ts' imported from .../tests/server/git/git-ops.test.ts`.

The repair round's two new G166 rows were run on the worktree as it stood before the round's change (the round-0 state, test file edited first): FAIL, `Error: Failed to resolve import "../../../../src/lib/views/shared/explorer/tree/naming/box-naming.ts" from "tests/views/shared/explorer/naming.client.test.ts". Does the file exist?`, `Test Files  1 failed (1)`, `Tests  no tests`. The rows reach the tree's own calls, which did not exist in that form; what the code then did for the same press is read off the round-0 tree: `Tree.svelte:201` `listed` was `rowOf(key)?.editing !== undefined`, false once the press's click had started the new file, so `leave.svelte.ts:83` ended the box with a cancel, and `row-ops.ts:458-461` `named(text)` read the view's current pending name, not the box's. After the change both rows pass (verify, below).

Per case: the unchanged tree's result (a run where one was possible, otherwise read from `git show 51e1cb0e2:<path>`), then the result after the change with its proof, and whether the look should see a difference.

1. Unchanged: read `detail-facts.ts:124-125,133`: the row reads "kind" and `observed (read-only)` (`kind_observed: '{0} (read-only)'` applied to `kind` `observed`). After: "runs in" and `terminalLabel(terminalOfSession(record))`, read in `DetailsBody.svelte` and `detail-facts.ts:135`. Difference: yes. Proof: the look at landing.
2. Unchanged: "kind", `observed (read-only)`. After: `terminalLabel` gives the title "Draft" before the name. Difference: yes. Proof: the look.
3. Unchanged: the same. After: `terminalOfSession` answers null, the value is `t('sessions.runs_outside')` = "Outside oculus". Difference: yes. Proof: the look.
4. Unchanged, read from `51e1cb0e2`: every session is `kind: 'observed'`, since `group.ts:132` is `kind: attached.has(record.id) ? 'attached' : 'observed'`, `index.ts:78` passes `options.attachedIds ?? []`, and no caller sets `attachedIds` (`git grep -n "attachedIds" 51e1cb0e2 -- src` finds only `group.ts` and `index.ts:28,78`); so the Codex session's row reads "kind" and `observed (read-only)` (`detail-facts.ts:124-125,133`, `terminal.yml:23`), whatever terminal matches it. After: `sessionTerminal` in session-link.ts falls back to `codexTerminal`, and the row shows that terminal's label. Difference: yes. Proof: the look.
5. Unchanged, read from `51e1cb0e2`: the row is the same "kind" / `observed (read-only)` with the terminal open or closed, since `detail-facts.ts:124-125` reads only `session.kind`; closing the terminal changes nothing. After: `terminal` is a `$derived` over `terminalOfSession(record)`, which reads the reactive terminals list, so the row shows the label and turns to "Outside oculus" when the terminal closes, with no reload. Difference: yes. Proof: the look.
6. Unchanged, read from `51e1cb0e2`: "kind" / `observed (read-only)` for both sessions, for the reason of case 4. After: `sessionTerminal` matches `resumes.id` first; a by-hand terminal taken in by Attach matches by agent pid; the row shows that terminal's label. Difference: yes. Proof: the look.
7. Unchanged, `grep -rn "attachedIds\|kind_observed\|'attached'" src tests config --exclude=local.yml` printed hits at `group.ts` 61, 65, 75, 81, 132, 421, 423; `index.ts` 28, 78; `detail-facts.ts:125`; `tests/server/machine/pty/agent-pane.test.ts:371`; `tests/fixtures/sessions-fixture.ts:74`; `config/text/views/sessions/terminal.yml:23`. After, the same grep prints only `tests/server/machine/pty/agent-pane.test.ts:371:        attached: Driver['attached'] = noop` (the pty driver, which stays).
8. Unchanged: side by side at 1200 px, Inline View unticked, no whitespace item. After: side by side, Inline View unticked, the whitespace item ticked (both read `?? true`). Proof: the look.
9. Unchanged: inline at 700 px with Inline View unticked (`NARROW` 900 with `useInlineViewWhenSpaceIsLimited: true`). After: side by side (`useInlineViewWhenSpaceIsLimited: false`, no breakpoint). Proof: the look.
10. Unchanged: at 350 px `compactMode: true`, so a diff of only insertions drew inline although side by side was chosen. After: `compactMode` is `tight && !side` (narrow.ts:20), so side by side stays side by side with narrow gutters; inline at 350 px draws one column of line numbers. Proof: the look.
11. Unchanged: the layout was per tab, in instance state. After: Inline View writes `editor.diff_side_by_side`, every tab reads it. Proof: the look.
12. Unchanged: no such setting. After: every tab reads `editorOptions()?.diffSideBySide`, which follows the config push. Proof: the look.
13. Unchanged: no whitespace item, `ignoreTrimWhitespace: false`, the line drawn changed. After: unticked, Monaco's own diff with `ignoreTrimWhitespace: true` draws no change, `onchanges` gives none, count 0. Proof: the look; the provider choice is G33.
14. Unchanged: git's changes always, so Stage Block took git's hunk holding both lines. After: G33 rows (stage, unstage, revert) pass. Proof: the G33 rows and the look.
15. Unchanged: no such setting (G13 rows failed, above). After: G13 row "neither a boolean" passes.
16. Unchanged: `mode` read from saved state. After: the shape names no `mode`; zod 4.6.5's `z.object` drops it: `node -e` over a copy of the shape printed `4.6.5 {"views":{},"unchanged":"shown","folded":[]}` for an input holding `mode:'inline'`.
17. Unchanged: the module did not exist (run above). After: the four G33 rows pass.
18. Enter accepts on both trees. G166 row "Enter" passes.
19. A press elsewhere blurs and accepts on both trees. G166 row passes.
20. Unchanged: the blur accepted and the rename was sent. After: `namingOnToggle` clears the naming, the row leaves the rows, the decision after the press cancels. G166 row passes.
21. Unchanged: the blur from removal accepted and sent a rename of the missing file. After: the row is not listed, it cancels. G166 row passes.
22. Unchanged: the blur accepted. After: `document.hasFocus()` is false, it cancels. G166 row passes.
23. Unchanged, read from `51e1cb0e2`: the press on the Collapse Folders button (`WorkspaceHeader.svelte:138`, a `ToolButton` that is a plain `<button>` with no handler that keeps the focus, `ToolButton.svelte:79`) blurs the box at pointerdown, before the click; `NameInput.svelte:85-102` `finish(now, false)` accepts "renamed-f", and `row-ops.ts:458-461` `named` reads the rename still pending, so the rename is sent; the click's `collapseAll` (`tab-actions.ts:120-131`) then finds no rename to clear. After: the decision waits for the press to end; the click's `collapseAll` clears the naming through `renameCollapsed` (`naming.ts:150`) when the collapse hides the row, which it does for a file inside a folder; a file at the top of a root with another folder open stays drawn, so its rename is still sent there, as ruling 879 (b) has it; the row leaves the tree's rows, and the box cancels; nothing is sent. Difference: yes, before the file was renamed, after it keeps its name. Proof: reading and the look.
24. A refused name left by a leave cancels on both trees. G166 row passes.
25. Unchanged: the file was created. After: the folder closes, the new item's row leaves the rows, it cancels. G166 row passes.
26. Tab accepts on both trees. G166 row passes.
27. Unchanged, read from `51e1cb0e2`: a press inside a frame moves the focus into the frame, the box blurs, and `NameInput.svelte:135` `onleave` runs `finish(now, false)` (`NameInput.svelte:85-102`), which accepts "renamed-h"; the rename is sent. After: no window pointer event reaches the parent for a press inside a frame, so the leave is decided after the current task; `document.hasFocus()` is true while a child frame holds the focus, and the row is listed, so it accepts and the rename is sent. Difference: none expected; the look checks that the rename is still sent. Proof: reading and the look.
28. Unchanged: the text menu took the focus, the blur accepted and the rename was sent at the right-click. After: the window's `contextmenu` capture on the focused box calls `menu()`, the blur is ignored, the box stays. G166 row passes.
29. Unchanged, read from `51e1cb0e2`: the rows are drawn in a keyed list (`Tree.svelte:314-316`, `key={(at: number) => rowKey(drawn[at])}`), so a re-read that keeps the row's key keeps the `NameInput` component; its `text` is `$derived(value)` over `row.name` (`NameInput.svelte:65,74`), which a re-read of another file does not change, and the input element keeps what was typed; the box stays with "renamed-j". After: the same keyed list and the same `text`, so the box stays with "renamed-j". Difference: none expected. Proof: reading and the look.
30. Unchanged, read from `51e1cb0e2`: VirtualRows keeps the row the focus is in drawn (`VirtualRows.svelte:25`, `nav.kept`), so scrolling does not remove the box; the press elsewhere blurs it and `finish(now, false)` accepts; the rename is sent. After: the same kept row, and `listed` reads the tree's rows (`drawn`), not the drawn window, so the press elsewhere accepts and the rename is sent. Difference: none expected. Proof: reading and the look.
31. Unchanged: the blur accepted and the presentation was made. After: `hasFocus` is false, it cancels. Proof: reading (title mode takes the same decision) and the look.

## DONE / NOT DONE

| Item | State | Proof |
|---|---|---|
| 1 runs-in row | DONE | `npm run check`, look at landing |
| 2 attached path removed | DONE | case 7 grep |
| 3 layout drawn as chosen | DONE | `npm run check`, look |
| 4 whitespace item and provider choice | DONE | G33 rows |
| 5 two settings | DONE | G13 rows |
| 6 every tab follows the settings | DONE | `npm run check`, look |
| 7 rename box | DONE | G166 rows, 13 |
| 8 tests | DONE | runs below |
| 9 docs and comments | DONE | big grep below |
| Round 1, items 1 to 5 | DONE | "Repair round 1" below |

Verify list, run after the round's last change, over the 43 files the step changes (`git diff 51e1cb0e2 --name-only --diff-filter=d` plus the untracked files, without `.scratch/` and `docs/diagrams/`):

1. `npx prettier --check` over the 43 files: `All matched files use Prettier code style!`. `npx eslint` over the 38 non-YAML ones: no output, `eslint exit 0`.
2. The rules file's ASCII gate, `LC_ALL=C perl -ne 'my $l = $_; $l =~ s/\xC3[\x80-\xBF]//g if $ARGV =~ m{^config/}; print "$ARGV:$.:$_" if $l =~ /[^\x20-\x7E\n]/; close ARGV if eof'` over the 43 files: no output, `ascii exit 0`.
3. `npm run check`: `COMPLETED 4798 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`.
4. `npx vitest run` over size, boundaries, comment-width, history, keys, catalog-file-keys, imports/order, setting-findings, config-folder and `tests/state/sources/settings-readers.test.ts` with `--maxWorkers=4`: `catalog-file-keys.test.ts` and `history.test.ts` timed out (`Error: Test timed out in 5000ms.`, `Test Files  2 failed | 8 passed (10)`); rerun with `--testTimeout=60000`: `Test Files  10 passed (10)`, `Tests  86 passed | 2 skipped (88)`. `sh utils/tree/folder-check.sh`: no output, `folder-check exit 0`.
5. The test files that import a changed file, found with `grep -rlE` on each changed module's name (by its last two path segments for `load`, `index` and `read`, whose names other modules share), with the test files that import `tests/fixtures/sessions-fixture.ts` (13, by `grep -rl "sessions-fixture" tests --include=*.test.ts`), `boundaries.test.ts` (it imports `tests/checks/tree/layer-rows.ts`, which imports three changed modules) and the step's own test files: 28 files, `Test Files  28 passed (28)`, `Tests  334 passed (334)`. `tests/server/git/git-ops.test.ts` and `setting-findings.test.ts` verbose: every G13 and G33 row passes, `Test Files  2 passed (2)`, `Tests  38 passed (38)`. G166 verbose: 13 rows, `Test Files  1 passed (1)`, `Tests  13 passed (13)`.
6. `sh utils/unused-exports.sh`: exit 0, 330 lines. The base list `.agents/scratch/unused-exports-base.txt` no longer exists in the worktree, so no line-by-line comparison was made; `grep -E` for every symbol the step adds (`DiffSource|diffSource|NarrowWatch|createLeave|LeaveDeps|NameLeave|diffPalette|DiffPaletteDeps|sectionComment|SectionSource|SectionComment|PlainDiff|namingOfRow|sameNaming|namingListed|box-naming|cancelled`) over its output exits 1 (no line).
7. `npm run diagrams` (exit 0) leaves `docs/diagrams/layer-views.dot`, `layer-views.svg`, `layers.dot`, `layers.svg` changed against the base (views to state 1689 to 1691, folder counts 346 to 347 and 584 to 585, load.ts:133 to 134). `tests/checks/diagrams/diagrams.test.ts` with `--testTimeout=60000`: `Test Files  1 passed (1)`, `Tests  47 passed (47)`.
8. The big grep prints 397 lines, every hit read. The round's files hold only `naming/NameInput.svelte:10,16` ("Leaving the input", "leaving the input", true of the code) and the base text of `pty/routes.ts:13` and `terminals.svelte.ts:536` ("an observed session"), which the brief says stays. Rewritten for the change in round 0: `src/monaco-modules.d.ts:6-8`, `kit/load.ts:228`. Left as true: `server/core/git/parse.ts:530`, `state/sources/repositories/answers.ts:61`, `diff-view.ts:187`, `model-sessions.ts:529`, `Diff.svelte:151`, the `observedAt` fields of usage, the `observedPane` of workbench keys, `NARROW = 700` in `state/system/config/view/contents.ts` (another thing), the 900 values of Reveal.svelte, Ribbon.svelte and browser.ts, and every "narrow" in prose.
9. History words in the added lines (grep for before, used to, no longer, still, previously, once, now, new, old, was, removed, replaced, later): every hit is runtime wording ("while it is still that one" and "a later one a press started" at decision time, "a new file's name"). List items and sentences were read against the standards.

## Files with line counts (`wc -l`)

Changed source: `src/lib/ui/controls/editor/diff/DiffEditor.svelte` 515, `diff/narrow.ts` 74, `diff/git-provider.ts` 383, `diff/read.ts` 68, `diff/models.ts` 39, `editor/kit/load.ts` 719, `views/sources/repositories/diff/Diff.svelte` 519, `DiffBar.svelte` 116, `DiffSection.svelte` 517, `HunkBar.svelte` 253, `hunk-acts.svelte.ts` 76, `state/sources/repositories/diff/diff-view.ts` 220, `diff-hunks.ts` 297, `state/workbench/ui.svelte.ts` 655, `data/sources/config/editor-options.ts` 255, `data/helpers/editor/editor.ts` 172, `data/model/model-sessions.ts` 822, `server/sessions/group.ts` 429, `server/sessions/index.ts` 80, `views/shared/sessions/sections/details/detail-facts.ts` 278, `DetailsBody.svelte` 281, `views/shared/explorer/tree/Tree.svelte` 476, `views/shared/explorer/tree/menu/row-ops.ts` 538 (526 at the base; outside the brief's list, added by the round brief), `src/monaco-modules.d.ts` 335.

New: `ui/controls/editor/diff/PlainDiff.svelte` 41 (outside the list), `diff/drawn-source.ts` 17, `views/sources/repositories/diff/diff-palette.svelte.ts` 56 (outside the list), `diff/comment/section-comment.svelte.ts` 64 (outside the list), `views/shared/explorer/tree/naming/leave.svelte.ts` 127, `views/shared/explorer/tree/naming/box-naming.ts` 38 (outside the list), `tests/views/shared/explorer/naming.client.test.ts` 299.

Moved by `mv`: `tree/NameInput.svelte` to `tree/naming/NameInput.svelte` (159), `diff/CommentBox.svelte` to `diff/comment/CommentBox.svelte` (128), `diff/comment-draft.svelte.ts` to `diff/comment/comment-draft.svelte.ts` (129).

Config: `config/options/behavior.yml`, `config/defaults/behavior.yml`, `config/text/views/sessions/session-detail.yml`, `config/text/views/sessions/terminal.yml`, `config/text/views/sources/repositories.yml`. Tests: `tests/checks/config/setting-findings.test.ts` 235, `tests/server/git/git-ops.test.ts` 629, `tests/fixtures/sessions-fixture.ts` 171, `tests/state/sources/repositories/diff/comment-draft.client.test.ts` 72. Diagrams: the four files of verify 7.

Not changed: `src/lib/server/machine/pty/routes.ts` (553) and `src/lib/state/sessions/terminals.svelte.ts` (881) are as the base has them (`git diff --stat 51e1cb0e2 --` on both prints nothing).

Folders: `ui/controls/editor/diff` 9 items, `views/sources/repositories/diff` 10, `diff/comment` 3, `explorer/tree` 10, `tree/naming` 3, `tree/menu` 3.

### Files outside the brief's "Paths this step writes"

- `src/lib/ui/controls/editor/diff/PlainDiff.svelte`: the plain `<pre>` block DiffEditor draws while Monaco loads or for a binary or unreadable side, with its style, moved out of `DiffEditor.svelte` so the component stays at or under 520 lines (515) after items 3 and 4.
- `src/lib/views/sources/repositories/diff/diff-palette.svelte.ts`: the two palette effects of `Diff.svelte` (publish and forget the diff's actions, and run an asked action), moved out so `Diff.svelte` stays at or under 520 (519) after items 4 and 6.
- `src/lib/views/sources/repositories/diff/comment/section-comment.svelte.ts`: `DiffSection.svelte`'s comment record, `commentable`, `who` and its draft, moved out so `DiffSection.svelte` stays at or under 520 (517) after items 3 and 4. The folder `diff/comment/` and the two files moved into it (`CommentBox.svelte`, `comment-draft.svelte.ts`) are the brief's "subfolder ... only when a split needs room"; the new file in it is outside the list.
- `src/lib/views/shared/explorer/tree/naming/box-naming.ts`: round 1 item 1. The pending name a box was opened for (`namingOfRow`), the comparison of two pending names (`sameNaming`), and whether a box's row is among the tree's rows (`namingListed`). It is a file of its own because `NameInput.svelte`, `Tree.svelte` and `menu/row-ops.ts` all read it and the G166 rows import it; the brief's `naming/` entry names only the leave helper.
- `src/lib/views/shared/explorer/tree/menu/row-ops.ts`: round 1 item 1, which the round brief adds to the paths.

## Edits to existing assertions

None. The removed test lines (`git diff -U0 51e1cb0e2 -- tests | grep '^-[^-]'`) are `kind: 'attached',` in the fixture (a removed field, item 2), and the comment and import path of `comment-draft.client.test.ts`, which follow the file's move into `diff/comment/`; no assertion changed. The G13 row "both true" removed in round 1 was a row this step added.

## Guarded titles

- G166: `tests/views/shared/explorer/naming.client.test.ts`:
  - describe "the end of a name box of the explorer tree", `it.each` "sends $sent for $row", rows: "Enter"; "a press elsewhere that ends with the row still listed"; "a press that ends after the row left the rows, its folder closed by the press"; "a blur with no press while the row leaves, the file deleted"; "a blur while the document has no focus"; "Tab"; "a refused name left by a press"; "a new file's name left by a press on its folder row"; "a right-click on the box, whose text menu takes the focus"; "a teardown with no blur"; "a blur arriving after the teardown has run".
  - describe "the end of a name box left by a press that starts another naming", `it.each` "sends $sent and keeps the new naming for $row", rows: "a valid changed name, left by a press that starts a new file"; "an unchanged name, left by a press that starts a new file".
- G13: `tests/checks/config/setting-findings.test.ts`, describe "settingFindings", `it.each` "reads the diff's two settings $row, a wrong one as its default with the key named (G13)", rows "both absent", "both false", "neither a boolean".
- G33: `tests/server/git/git-ops.test.ts`, describe "hunks and lines", `it.each` "acts on the block drawn with whitespace hidden by $mode, and leaves the whitespace-only change (G33)" (stage, unstage, revert), and `it.each` "draws the $source diff for a file with $row (G33)" (rows "whitespace shown, git changes held", "whitespace hidden, git changes held", "whitespace shown, no git changes", "whitespace hidden, no git changes").

## Helper greps and the new keys

Greps over the base before each new helper (`git grep ... 51e1cb0e2 -- src`, or `HEAD` in round 0, the same commit):

- `leave.svelte.ts`: `onpointerdowncapture\|hasFocus()` found `PaneView.svelte:419`, `FloatLayer.svelte:139`, `heading.svelte.ts:108,122`, `requests.svelte.ts:86,242`, `turn-window.svelte.ts:446`; none decides a text box's end.
- `box-naming.ts`: the exported functions of `state/sources/explorer/naming.ts` (`git grep -n "export function" 51e1cb0e2 -- src/lib/state/sources/explorer/naming.ts`) are `pendingPath`, `namingStarted`, `renamedFolder`, `renameListed`, `folderRead`, `renameGone`, `namingOnToggle`, `renameCollapsed`, `newItemFolder`. `renameListed` (`naming.ts:86`) asks whether a rename's row is among a folder's entries, not the tree's rows, and covers no new item; none reads a pending name off a row or compares two.
- `drawn-source.ts`: `ignoreTrimWhitespace` found only `DiffEditor.svelte:226`, `git-provider.ts:51,289`, `monaco-modules.d.ts:321`; no choice of provider existed.
- `diff-palette.svelte.ts`: `caret: null` found only `Diff.svelte:335`, the code moved.
- `PlainDiff.svelte`: `class="plain"` found `Editor.svelte:480` and `DiffEditor.svelte:474`. Editor.svelte draws the same block with the same style (always absolute); it is outside the brief and unchanged, so the two differ only in that Editor.svelte keeps its own copy.
- `section-comment.svelte.ts`: `new CommentDraft` found only `DiffSection.svelte:209`, the code moved.
- `writtenFlag` in ui.svelte.ts: `pending\['editor` found only `ui.svelte.ts:409` (`suggestDetails`), which uses it.

New keys and ids, each counted with `grep -rn --exclude=local.yml <key> config`: `diff_whitespace:` 1, `f_runs_in:` 1, `runs_outside:` 1, `diff_side_by_side` 3 (options entry, defaults comment, default), `diff_show_trim_whitespace` 3 (the same). Fact key `runs_in` (detail-facts.ts:135) replaces `kind`; menu id `whitespace` (DiffBar.svelte:58) sits beside `inline` and `refresh`. Empty: the two settings default to true; a non-boolean is refused with a finding (G13). Duplicate or colliding: none of the five keys or two ids exists elsewhere. A write in flight: `held()` returns the written value until the config push settles it; a second press while one is on its way compares with that value; a refused write drops the pending value and the writes store says why. After close: a tab closed mid-write writes nothing of its own, the setting is global. Superseded: `inTurn` sends one write per key in order and drops a write a later one replaced. With no workspace file open, `writeOption` writes nothing and shows the Save Workspace notice (see "Before and after").

The pending name a box holds is the view's pending name, handed to the box when it is drawn; it carries `opened`, the time of the press that started it, so two pending names of one kind in one folder differ, and the tree draws a new box for each (`{#key held.naming.opened}` in `Tree.svelte`). A box whose pending name the view no longer holds (superseded by a press) still sends its own accept, and its cancel or accept clears the view's pending name only while it is still the box's (`sameNaming`, which compares `opened` with the kind, the root and the path).

## Judgment calls

- Inline at or under TIGHT draws one column of line numbers by `compactMode` (narrow.ts:20, `compactMode: tight && !side`), not `hideOriginalLineNumbers`. It keeps the narrow inline look the tree had; Monaco's `compactMode` also draws hidden unchanged regions in its compact form there.
- A box's accept and cancel act on the pending name it was opened for: `NameInput.svelte` takes it as `pending`, read once untracked, and hands it to `onaccept(naming, text)` and `oncancel(naming)`; `rowNaming.named(naming, text)` sends the rename or create for that pending name, and `named` and `cancelled` clear the view's pending name only while it is still that one (`sameNaming`). Tree.svelte's `listed` is `namingListed(opened, drawn, held.expanded)`: a renamed row is listed while a row of its path is (or a folder run drawn as one row holds its path); a new item's row is listed while its folder is drawn and open, its own row when the folder is drawn as a row, or its key in the view's open folders when the folder is drawn inside a folder run.
- The right-click is told apart by a window `contextmenu` capture whose target is the focused element (the box); Shift+F10 on the box is the same case.
- A leave after the teardown is ignored; a cancel after the teardown is still sent when the leave came first (the blur of removal comes before the teardown), and it clears nothing when a later pending name has replaced the box's.
- Splits for the limits: Diff.svelte's palette effects to `diff/diff-palette.svelte.ts`; DiffSection's comment record, `commentable`, `who` and draft to `diff/comment/section-comment.svelte.ts`, with `CommentBox.svelte` and `comment-draft.svelte.ts` moved into `diff/comment/`; DiffEditor's plain block markup and style to `PlainDiff.svelte`.
- `diff_whitespace` sits after `diff_unchanged`, the file's alphabetical place, two keys below `diff_inline`.
- `detailRows` passes `terminal: null`; the runs-in row has a value either way, so the rows are the same.
- An inline diff takes a comment on its modified lines alone, as the tree did; the DiffSection head comment says so.
- Comments made true beyond the brief's list: `diff/models.ts`, `monaco-modules.d.ts`, the `comment-draft` head and its test's head.

## Before and after, for the look

- Session view, Details, Session group, a session run in an oculus agent terminal: before "kind" with `observed (read-only)`; after "runs in" with the terminal's title or name. A session outside oculus: "Outside oculus". Close its terminal while the Details show: the row turns to "Outside oculus" with no reload.
- A file's diff tab at 700 px with no setting written: before inline with Inline View unticked; after side by side.
- The same at 350 px, a file whose diff is only an insertion: before inline though side by side was chosen; after side by side with narrow gutters. With Inline View chosen: one column of line numbers.
- The `...` menu of a diff tab: before "Inline View", "Refresh"; after "Inline View", "Show Leading/Trailing Whitespace Differences" (ticked), "Refresh".
- Settings, Source editor: two new toggles, `editor.diff_side_by_side` and `editor.diff_show_trim_whitespace`, both on, with their help sentences.
- Two diff tabs open, Inline View chosen in one: before only that tab changed; after both draw inline and both show the item ticked; a reload keeps it.
- The two diff items with no workspace file open (a new window with an unsaved workspace), Inline View or Show Leading/Trailing Whitespace Differences chosen in a diff tab: before, Inline View switched that tab's layout and kept it in the tab's state; after, the items change nothing (the diff and both ticks stay as they were) and the notice "No workspace file is open, so this setting has no file to be kept in; save the workspace to a file and set it again" shows with the action "Save Workspace As..." (`ui.svelte.ts:292-295`, `config/text/app.yml:299-300`), as for every settings control.
- A file with `  foo` to `foo  ` and `bar` to `baz`, whitespace item unticked: only the `baz` line is drawn changed, one block bar, Stage Block stages that line alone; ticked: both lines changed as before.
- Files view, rename a file and press its folder row: before the rename was sent; after the box closes and the name stays. Rename a file and press Collapse Folders: before the rename was sent; after the box closes and the name stays. Bring another app forward while renaming: before sent; after cancelled. Right-click the box and paste: before the rename was sent at the right-click; after the box stays with the pasted text. New file typed, folder row pressed: before created; after not.
- Files view, rename `notes.md` to `renamed-z`, then press New File (or New Folder) on the bar, or the Notes section's new item, or Rename in another row's menu: on the base, the rename was sent and then the new box opened. After round 0, the rename was dropped with nothing said and the new box opened. After round 1, the rename is sent and the new box opens and stays, as on the base. With the name left unchanged, nothing is sent and the new box opens.
- Files view, New File in a folder, type `a.md`, then press New File again in the same folder: on the base, `a.md` was created and the new box opened; after, the same. New File, type `a.md`, then press New Folder in the same folder: on the base, `a.md` was created and the folder's box opened; after, the same, each a box of its own that takes Enter and Escape.

## Anything in the brief that was wrong or impossible

- The round brief's item 3 says `terminals.svelte.ts` "stays at 880 lines or under as at the base". The base has 881 lines: `git show 51e1cb0e2:src/lib/state/sessions/terminals.svelte.ts | wc -l` printed `881`, and the worktree's copy, identical to the base (`git diff --stat 51e1cb0e2 -- src/lib/state/sessions/terminals.svelte.ts` prints nothing), is `881` by `wc -l`. The file is over the spec's 880 before this step and this step leaves it untouched; `tests/checks/tree/size.test.ts` passes (verify 4).
- The G33 stage, unstage and revert rows pass on the unchanged tree (first run above), since `sidesPatch` already acts on any changes it is handed.

## Repair round 1

Each item of `.scratch/migration/agents/briefs/O220-round-1.md`, what changed and the check that shows it.

1. A rename box left by a press that starts another naming.
   - `menu/row-ops.ts`: `named(naming, text)` takes the pending name the box was opened for and sends the rename or create for it; the new `cancelled(naming)` clears the view's `naming` only while `sameNaming(deps.view().naming, naming)`, and `named` clears it the same way; `rowNaming` returns `{ start, named, cancelled, takenIn }`. The head comment says so.
   - New `naming/box-naming.ts`: `namingOfRow(row)`, `sameNaming(held, naming)`, `namingListed(naming, rows)`.
   - `naming/NameInput.svelte`: `const opened = untrack(() => namingOfRow(row))`; `listed(opened)`, `onaccept(opened, now)`, `oncancel(opened)`; the props' types follow; the head comment says a press that starts another name accepts, and that the box hands its pending name to the caller.
   - `Tree.svelte`: `cancelNaming` is gone; `listed` is `(opened: Naming): boolean => namingListed(opened, drawn)`; `onaccept={(opened: Naming, text: string) => void naming.named(opened, text)}` and `oncancel={naming.cancelled}`; the head comment says the accept and cancel act on the box's own pending name.
   - `naming/leave.svelte.ts`: the head comment and the `listed` doc say the row is among the tree's rows, and that a press starting another name leaves it there.
   - Two new G166 rows. First run on the worktree as it stood before the change: `Error: Failed to resolve import ".../naming/box-naming.ts" ... Does the file exist?`, `Tests  no tests` (see "The cases' first run"). After: `npx vitest run tests/views/shared/explorer/naming.client.test.ts --reporter=verbose` prints the two rows `sends [ 'rename notes.md renamed-y' ] and keeps the new naming for 'a valid changed name, left by a press...'` and `sends [] and keeps the new naming for 'an unchanged name, left by a press th...'` with a check mark (vitest's own cut of the titles), and `Tests  13 passed (13)`.
2. The cases' first run: cases 4, 5, 6, 23, 27, 29 and 30 now give the result on the unchanged tree (`51e1cb0e2`), read from `git show 51e1cb0e2:<path>` with file and line, and whether the look should see a difference: yes for 4, 5, 6 and 23; none expected for 27, 29 and 30. Case 23's base result is a rename sent, which the round-0 report did not say.
3. `src/lib/server/machine/pty/routes.ts` and `src/lib/state/sessions/terminals.svelte.ts` are put back with the edit tool: `git diff --stat 51e1cb0e2 -- src/lib/server/machine/pty/routes.ts src/lib/state/sessions/terminals.svelte.ts` prints nothing. `wc -l` gives 881 for `terminals.svelte.ts`, the base's count; the round brief's "880 lines or under as at the base" is false of the base (see "Anything in the brief that was wrong or impossible").
4. The G13 row "both true" is removed; the rows are "both absent", "both false", "neither a boolean", each passing (verify 5).
5. This report: verify 5 over 28 files with the 13 test importers of `tests/fixtures/sessions-fixture.ts` included; the ASCII gate in the rules file's form; the files outside the brief's list named with why each exists; the unsaved-workspace items and the rename box left by New File in "Before and after"; the press orders and the old `cancelNaming` statement replaced by what the code does after item 1 (Judgment calls); this section.

Checks after the round's last change, as printed: prettier `All matched files use Prettier code style!`; eslint `eslint exit 0`; ASCII gate `ascii exit 0`; `npm run check` `COMPLETED 4798 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`; verify 4 `Test Files  10 passed (10)`, `Tests  86 passed | 2 skipped (88)` with `--testTimeout=60000` after two 5000 ms timeouts under load; `folder-check exit 0`; verify 5 `Test Files  28 passed (28)`, `Tests  334 passed (334)`; G166 `Tests  13 passed (13)`; `npm run diagrams` exit 0 and `tests/checks/diagrams/diagrams.test.ts` `Tests  47 passed (47)` with `--testTimeout=60000`.
