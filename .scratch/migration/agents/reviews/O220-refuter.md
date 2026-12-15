# Step O220 refuter report (on /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O220, base 51e1cb0e2)

A page this report cites (the rules file, a standard, a skill's text) is named with its section, never with a line number, since a page's lines move and a section's name does not. A finding in code keeps its `file:line`.

The report is written in the rules file's character set. A character outside it in a quoted line is written by its name in angle brackets, such as `<tab>` or `<em dash>`.

## Verification (rerun by the reviewer)

All commands were run from the worktree root with TMPDIR unset. The file list is the 43 non-diagram paths from `git diff 51e1cb0e2 --name-only --diff-filter=d` plus the untracked files in `git status --short`, without `.scratch/`.

```
1. npx prettier --check <43 files>
   Checking formatting...
   All matched files use Prettier code style!
   npx eslint <the 38 non-YAML files>
   eslint exit 0 (no output)
2. LC_ALL=C perl -ne '<the rules file's gate>' <43 files>
   ascii exit 0 (no output)
3. npm run check
   1797327334964 COMPLETED 4797 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
4. npx vitest run --reporter=dot --maxWorkers=4 <the 10 files of verify 4>
   FAIL |unit| tests/checks/source/catalog-file-keys.test.ts > ... Error: Test timed out in 5000ms.
   FAIL |unit| tests/checks/source/history.test.ts > ... Error: Test timed out in 5000ms.
   Test Files  2 failed | 8 passed (10)
   rerun with --testTimeout=60000 (both failures were 5000 ms timeouts under load):
   Test Files  10 passed (10)
   Tests  87 passed | 2 skipped (89)
   sh utils/tree/folder-check.sh
   folder-check exit 0 (no output)
5. npx vitest run --reporter=dot --maxWorkers=4 <33 files: the 22 found by module name (the same count as the report's) plus the 11 tests that import the changed tests/fixtures/sessions-fixture.ts>
   exit 0
   Test Files  33 passed (33)
   Tests  403 passed (403)
   npx vitest run --reporter=verbose tests/views/shared/explorer/naming.client.test.ts
   11 rows <check mark>, e.g. "sends [ 'cancel' ] for 'a press that ends after the row left <horizontal ellipsis>'"
   Test Files  1 passed (1)
   Tests  11 passed (11)
   npx vitest run --reporter=verbose tests/checks/config/setting-findings.test.ts -t "diff's two settings"
   Test Files  1 passed (1)
   Tests  4 passed | 4 skipped (8)
   npx vitest run --reporter=verbose tests/server/git/git-ops.test.ts
   the 3 "acts on the block drawn with whitespace hidden by ..." rows and the 4 "draws the ... diff for a file with ..." rows <check mark>
   Test Files  1 passed (1)
   Tests  31 passed (31)
6. sh utils/unused-exports.sh
   exit 0, 330 lines; no line names a symbol the step added (grep for DiffSource|diffSource|NarrowWatch|createLeave|LeaveDeps|NameLeave|diffPalette|DiffPaletteDeps|sectionComment|SectionSource|SectionComment|PlainDiff exits 1). The base list .agents/scratch/unused-exports-base.txt is gone (ls: .agents/scratch: No such file or directory).
7. npx vitest run --reporter=dot tests/checks/diagrams/diagrams.test.ts
   FAIL ... are what the source gives now, each file byte for byte  Error: Test timed out in 5000ms.
   FAIL ... are named stale, every one at once, when an import and a publish are added  Error: Test timed out in 5000ms.
   rerun with --testTimeout=60000:
   Test Files  1 passed (1)
   Tests  47 passed (47)
8. grep -rn -i "<verify 8's terms>" src config docs README.md --exclude=local.yml
   395 lines; every hit outside "narrow" prose, observedAt/observedPane, colour values and 900 ms/px constants read. The diff comments all say git's changes while whitespace shows and Monaco's while hidden (DiffEditor.svelte:9-16, git-provider.ts:6-12, read.ts:2-4, models.ts:2-4, kit/load.ts:55-57, diff-hunks.ts:2-8, hunk-acts.svelte.ts:3-5,38-41, HunkBar.svelte:2-9, DiffSection.svelte:5-7, monaco-modules.d.ts:6-8). Diff.svelte:151 and DiffEditor.svelte:108 stay true.

Commands the report quotes as evidence:
grep -rn "attachedIds\|kind_observed\|'attached'" src tests config --exclude=local.yml
   tests/server/machine/pty/agent-pane.test.ts:371:        attached: Driver['attached'] = noop
npx vitest run tests/checks/tree/duplication.test.ts tests/checks/imports/cycles.test.ts --testTimeout=60000 (the report's "duplication and cycles checks")
   Test Files  2 passed (2)
   Tests  25 passed (25)
npx vitest run --reporter=dot tests/server/root/watch/settings-watch.test.ts (alone, twice)
   FAIL ... tells settingsWritten of a write in the root's settings file and of no other (G109)
   AssertionError: expected +0 to be 1 // Object.is equality
   Tests  1 failed | 1 passed (2)
   (it passed in the 33-file run above)
node (zod 4.6.5 from the worktree, a copy of diffViewShape) parsing { mode: 'inline', views: {}, unchanged: 'shown', folded: [] }
   4.6.5 {"views":{},"unchanged":"shown","folded":[]}
for k in diff_whitespace: f_runs_in: runs_outside: diff_side_by_side diff_show_trim_whitespace; grep -rn --exclude=local.yml "$k" config | wc -l
   1, 1, 1, 3, 3
wc -l: DiffEditor.svelte 515, Diff.svelte 519, DiffSection.svelte 517, Tree.svelte 481, ui.svelte.ts 655, terminals.svelte.ts 881 (881 at the base too); folders: ui/controls/editor/diff 9, repositories/diff 10, diff/comment 3, explorer/tree 10, tree/naming 2
diff of the moved files against `git show 51e1cb0e2:<path>`: CommentBox.svelte identical; comment-draft.svelte.ts differs only in its head comment's lines 1 and 8-9
```

## Verdicts

Items of the brief's "What to build", in its numbering:

- 1: holds. `detail-facts.ts:135` is `fact('runs_in', t('sessions.f_runs_in'), terminal ?? t('sessions.runs_outside'))`, `DetailsBody.svelte` derives `terminal` from `terminalOfSession(record)` and `terminalLabel`, `detail-facts.ts` reads no store, and both words are in `session-detail.yml`.
- 2: holds. Case 7's grep prints only the pty driver line. `kind` is gone from `GroupedSession`, `PlacedSession` and `placedOf`, and `attachedIds` is gone from `group`, `build`, `place`, `identifiers` and `index.ts`. `kind_observed` and the fixture's `kind: 'attached'` are removed.
- 3: holds. `useInlineViewWhenSpaceIsLimited: false` is set. The breakpoint and `NARROW` are removed. `narrow.ts:20` sets `compactMode: tight && !side`. Monaco's `renderSideBySide` (`diffEditorOptions.js:42-50`) then follows the option at every width, and inline at and under TIGHT gets one column of numbers through `inlineViewHideOriginalLineNumbers` (`diffEditorOptions.js:98`). `narrowWatch(..., side).layout` gives the options again when the layout or the width changes. The comments are rewritten.
- 4: holds. `drawn-source.ts` holds `diffSource`, which imports no Monaco value. It is used at `git-provider.ts:334`, and `DiffEditor.svelte:234,376-378` passes `ignoreTrimWhitespace: !whitespace`. Monaco recomputes the diff when that option changes (`diffEditorViewModel.js:210`), and `onchanges` follows `onDidUpdateDiff`. The menu item and its catalog line are in place.
- 5: holds. Both settings are declared, defaulted and named in the block comment. `readEditorOptions` reads them, and the G13 rows pass. The `UiStore` has `diffSideBySide`, `diffShowTrimWhitespace` and their two setters, written through `writeOption(BEHAVIOR, ...)`.
- 6: holds. `Diff.svelte:192-195` reads `ui.<value>() ?? editorOptions()?.<value> ?? true`. The menu items call the two setters, and `DiffView.mode` and its shape and default are gone. A saved `mode` is dropped (my zod run). In the unsaved workspace the items write nothing: see Behaviour 1, which is Axel's call.
- 7: violated, Spec 1, with Proof 1 and Behaviour 2.
- 8: holds. The tests are written under G166, G13 and G33, their titles are reported, and the first runs are quoted. See the minor Standards 2.
- 9: holds. The help sentences are written and the comments are made true. The step also rewords two comments the brief said stay: Spec 3.

Cases of the brief's "Cases":

- 1: met by reading. "runs in" with `terminalLabel`, which is the name and so the id for a terminal started unnamed. The look shows the drawn row.
- 2: met by reading. `terminalLabel` gives the title before the name.
- 3: met by reading. `terminalOfSession` answers null, which gives "Outside oculus".
- 4: met by reading. `sessionTerminal` falls back to `codexTerminal` (`session-link.ts:51-58`).
- 5: met by reading. `$derived.by` runs over `terminalOfSession`, which reads `host.terminals()`. The redraw is the look's.
- 6: met by reading. `resumes.id` is matched first. A terminal taken in by Attach is no longer `foreign`, so it matches by pid.
- 7: met by the grep above.
- 8: met by reading. Both values default to true.
- 9: met by reading of the Monaco option logic. The drawn result is the look's.
- 10: met by reading (`narrow.ts:20`, `diffEditorOptions.js:42-50,98`).
- 11: met by reading in a saved workspace. In the unsaved workspace nothing changes: Behaviour 1.
- 12: met by reading. `editorOptions()` follows the config push.
- 13: met by reading of `diffSource` and `ignoreTrimWhitespace`. The drawn count 0 is the look's.
- 14: met by the three G33 block rows and by reading of `hunk-acts`.
- 15: met by the G13 row "neither a boolean".
- 16: met by reading of `diffViewShape` and my zod run.
- 17: met by the four G33 `diffSource` rows.
- 18: met by the G166 row "Enter".
- 19: met by the G166 row "a press elsewhere that ends with the row still listed".
- 20: met by the G166 row and by reading of `namingOnToggle`.
- 21: met by the G166 row "a blur with no press while the row leaves".
- 22: met by the G166 row "a blur while the document has no focus". Whether `hasFocus()` is false at decision time is the look's.
- 23: met by reading for a row inside a folder. `renameCollapsed` clears the naming only when the collapse hides the row.
- 24: met by the G166 row "a refused name left by a press".
- 25: met by the G166 row and by reading. A new item's row is hidden under its closed folder, and `cancelNaming` then clears the naming.
- 26: met by the G166 row "Tab".
- 27: not verifiable here. It turns on `document.hasFocus()` staying true while a child frame holds the focus, and on no pointer event reaching the parent window. The look settles it.
- 28: met by the G166 right-click row. Whether the text menu takes the focus is the look's.
- 29: met by reading. The keyed each keeps the component, and the writable `text` derived does not reset while `row.name` is unchanged.
- 30: met by reading. `listed` reads `drawn`, which is all of the tree's rows (`Tree.svelte:194`), not the virtual window.
- 31: met by reading. The title mode takes the same decision.

## 1. Spec

- `src/lib/views/shared/explorer/tree/Tree.svelte:200-201` with `naming/leave.svelte.ts:83`: "const listed = (key: string): boolean => rowOf(key)?.editing !== undefined;" and "if (!deps.focused() || !deps.listed()) end(null);".
  - What is wrong: item 7 asks the decision to read "whether the box's row is still among the tree's rows". It says a press elsewhere "accepts a valid changed name, as today", and it lists the cancels as the folder closed, the file deleted or moved, or the tree re-read without the row. `listed` adds "and being named". So a press that starts another naming cancels the box even though its row stays in the tree.
  - The presses that do this are New File and New Folder on the bar (`tab-actions.ts:133-138` `newItem`, which replaces `naming` without ending the old one) and the Notes section's new item (`notes-section.svelte.ts:160`).
  - Order by reading: the pointerdown blurs the box, `left` records the text and `pressing` is true. The pointerup schedules `decide` at setTimeout 0. The click runs `newItem`. `decide` then finds `listed(A)` false and cancels.
  - The NameInput head comment (`naming/NameInput.svelte:10-11`, "Leaving the input for a press elsewhere on the page ... accepts a valid name as well") is false for this press.
  - Failure scenario: rename `notes.md` to `renamed-z`, then press New File on the Files view's bar. No rename is sent and `notes.md` keeps its name. On the base, the blur accepted at once (`NameInput.svelte` base `finish(now, false)`, then `naming.named`), so the rename was sent and the new file's box opened.
  - Verdict: item 7 violated.
- `.scratch/migration/agents/reviews/O220-report.md`, "The cases' first run": the report gives no result on the unchanged tree for cases 4, 5, 6, 23, 27 and 30. Each has only an "After:" line. Case 29 gives one sentence with no tree named. The brief asks for "every case ... checked on the unchanged tree first and its result noted".
  - Failure scenario: the reader of the landing cannot tell what the look should see differ for those cases. For example, case 30 on the base accepted too, so no difference is expected there, and the report does not say so.
- `src/lib/server/machine/pty/routes.ts:13-17` and `src/lib/state/sessions/terminals.svelte.ts:536-537`: "a session that runs outside oculus becomes a terminal oculus holds".
  - What is wrong: the brief's "What is on the tree" says "'observed session' at `src/lib/server/machine/pty/routes.ts:13` and `src/lib/state/sessions/terminals.svelte.ts:536` is another term and stays". No item asks for these edits, and both files are outside "Paths this step writes".
  - The report names them under judgment calls, but its file table does not mark them, nor the new `PlainDiff.svelte`, `diff-palette.svelte.ts` and `comment/section-comment.svelte.ts`, as outside the write list (rules file, "Where you work").
  - Failure scenario: the step touches an 881-line file it had no need to touch (Standards 1), and the orchestrator's diff read meets edits the brief said would not happen.

## 2. Proof

- `src/lib/views/shared/explorer/tree/Tree.svelte:203-210`: "function cancelNaming(key: string): void { const named = rows.find((one) => one.editing !== undefined); if (named === undefined || rowKey(named) === key) view.patch({ naming: null }); }".
  - What is wrong: this guard stands where a fix was asked. It stops the late cancel from clearing the new naming, which is a real hazard the deferral creates. But in the New File order it stands in place of the accept the brief asks for (Spec 1). The fix is that the box's accept carries the naming it was opened for, because `rowNaming.named` reads the current naming (`row-ops.ts:458`, `const naming = deps.view().naming`), and that `listed` reads whether the row is among the tree's rows. With that fix the old rename is sent and the new naming is left alone.
  - The three press orders the report gives, by reading:
    - New File on the bar: the old box is cancelled and the typed name is lost (Spec 1).
    - Rename in another row's menu: the right-click's pointerup reaches the window capture listener and schedules `decide` before any menu item can be picked. `listed(A)` is still true and the document has the focus, so A is accepted and `named` clears the naming before Rename starts B's. The guard is not reached in this order, which contradicts the report's statement that this order "starts the new naming before the old box's cancel".
    - A leave after the teardown: `left` returns on `gone` (`leave.svelte.ts:115`), so nothing is sent. A removal blur before the teardown is decided later as a cancel, which the guard makes harmless.
  - Failure scenario: the one in Spec 1.
  - Verdict: item 7 violated (with Spec 1).
- The report, DONE table verify 5: "22 files". The brief asks for every test file that imports a changed file. `tests/fixtures/sessions-fixture.ts` changed, and 11 test files that import it were not run (for example `tests/state/sessions/list-order.test.ts` and `tests/views/sources/repositories/diff/diff-read.test.ts`).
  - My run of all 33 files passes, so no decision changes on this tree.
  - Failure scenario: a fixture change that broke one of the 11 would have passed the builder's verify.
- The report, verify 2: the ASCII gate was run as `perl -ne 'print ... if /[^\x00-\x7F]/'`, which lets control characters such as a tab through. The rules file's gate is `[^\x20-\x7E\n]`.
  - My run of the rules file's form prints nothing, so no decision changes.
  - Failure scenario: a tab added to a changed file would pass the builder's form of the gate.

## 3. Standards

- `src/lib/state/sessions/terminals.svelte.ts` (881 lines, changed at 536-537): the rules file's "What every package obeys" holds a source file at or under 880 and says a file the step changes that would pass 880 is split in the step. The report states the overrun instead.
  - The edit is one the brief did not ask for (Spec 3). Leaving the file as the base has it closes both findings.
  - Failure scenario: the next step that touches this file inherits a file over the limit with this step's change in it.
- `tests/checks/config/setting-findings.test.ts:190-195`: "{ row: 'both true', editor: { diff_side_by_side: true, diff_show_trim_whitespace: true }, side: true, whitespace: true, lines: [] }".
  - What is wrong: this row gives the same outcome as "both absent". The rules file asks for one row per input that gives a different outcome.
  - Failure scenario: a reader counts four outcomes of the reader where there are three.

## 4. Behaviour

- The unsaved workspace: `src/lib/state/workbench/ui.svelte.ts:292-295`, "if (deps.workspaceFile() === false) { deps.noWorkspace(); return false; }".
  - The report states this under "Anything in the brief that was wrong or impossible", not in its before and after list.
  - Does the step's text allow it? Yes. Item 5 and ruling 880 (a) have the items write the settings "as `editor.suggest_details` is written", and that write path refuses with no workspace file. Ruling 882 (2) (a) leaves a tab no layout or whitespace choice of its own, so nothing is left to fall back on.
  - Is it a behaviour the brief did not ask to lose? Yes. Neither the brief, rulings 876 to 878 and 882, nor the screen list names the unsaved workspace. Item 6's "writes the setting, and every open diff tab redraws with it at once" is false there.
  - What the reader sees, with no workspace file open:
    - Choosing Inline View or Show Leading/Trailing Whitespace Differences leaves the diff and both ticks as they were.
    - The page posts a warning notice, "No workspace file is open, so this setting has no file to be kept in; save the workspace to a file and set it again", with the action "Save Workspace As..." (`config/text/app.yml:299-300`, `notice-sources.ts:391-396`).
    - On the base, Inline View switched that tab's layout and kept it in the tab's state.
    - A diff tab in the unsaved workspace can only be drawn the way the behavior defaults set.
  - Failure scenario: a reader in a fresh window without a saved workspace cannot switch a diff to inline at all. This is a visible consequence of a ruling Axel has not seen, so it is for the orchestrator to raise as an open item. It is not a builder defect.
- The rename box with New File or New Folder pressed on the bar (Spec 1): a user-visible change the report's "Before and after" does not state. Before, the typed rename was sent and then the new item's box opened. After, the typed rename is dropped with nothing said, and the new box opens.
  - Failure scenario: a reader who types a new name and presses New File to make the next file loses the rename.
  - Verdict: item 7 violated (with Spec 1).

## Declined to judge

- The report's helper greps (`git grep ... HEAD -- src`) are a git command outside the three I may run, so I did not rerun them. `git grep -n "<term>" 51e1cb0e2 -- src` would settle them.
- Verify 6's comparison with the base list cannot be rerun, because `.agents/scratch/unused-exports-base.txt` was removed with `.agents/scratch/`. My run shows no line that names a symbol the step added. Running `sh utils/unused-exports.sh` on a checkout of 51e1cb0e2 would settle it.
- `tests/server/root/watch/settings-watch.test.ts` fails when run alone, twice ("tells settingsWritten ... (G109)", `expected +0 to be 1`), and passes in the 33-file run. Its one import from a changed module is `REPO_SETTINGS` from `editor.ts`, where the step added only two type fields. Whether it also fails alone on the base needs a run on a checkout of 51e1cb0e2, which my git commands cannot make. By the rules file's "Verify before you report", I count it as a timing failure, not the step's.
- Page behaviours a read and a rerun cannot settle are left to the look:
  - Chromium's blur on removal, and `document.hasFocus()` while a child frame holds the focus (case 27) or during the window's deactivation (cases 22 and 31).
  - Whether the text menu takes the focus (case 28).
  - Whether a right-click's pointerup always reaches the window listener (Proof 1).
  - Monaco's drawing at 700 and 350 px, and the change count of a whitespace-only file.
  - A press whose pointerdown tears down the box before its release. The window listeners go with the box (`NameInput.svelte:110-115`), so such a leave is never decided. Tree rows act on click (`FileRow.svelte:215`), and I found no press that does this.
- The G33 block rows hand in the drawn changes by hand, as the brief's item 8 says. They pin `sidesPatch` and pass on the base, as the report says. Whether the editor answers Monaco's changes with whitespace hidden is shown only at the look.
- What to do about the unsaved workspace (Behaviour 1) is Axel's ruling.

Reviewer usage: ac88cfd1ee1a96573, claude-opus-5-5, 303388 tokens, 78 tool uses, 16m 16s.
