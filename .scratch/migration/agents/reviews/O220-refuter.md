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


## Repair round 1, refuted

```
All commands run from /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O220 with TMPDIR unset. The file list is the 43 paths of `git diff 51e1cb0e2 --name-only --diff-filter=d` plus the untracked files of `git status --short`, without .scratch/ and docs/diagrams/.

1. npx prettier --check <the 43 files>
   Checking formatting...
   All matched files use Prettier code style!
   prettier exit 0
   npx eslint <the 38 non-YAML files>
   eslint exit 0 (no output)
2. LC_ALL=C perl -ne 'my $l = $_; $l =~ s/\xC3[\x80-\xBF]//g if $ARGV =~ m{^config/}; print "$ARGV:$.:$_" if $l =~ /[^\x20-\x7E\n]/; close ARGV if eof' <the 43 files>
   ascii exit 0 (no output)
3. npm run check
   1797330902554 COMPLETED 4798 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
4. npx vitest run --reporter=dot --maxWorkers=4 <the 10 files of verify 4>
   FAIL  |unit| tests/checks/source/catalog-file-keys.test.ts > catalog file keys > has a reader for every top-level key of every catalog file
   Error: Test timed out in 5000ms.
   FAIL  |unit| tests/checks/source/history.test.ts > no history in code > names no package id, date or session in any comment
   Error: Test timed out in 5000ms.
   Test Files  2 failed | 8 passed (10)
   rerun with --testTimeout=60000 (both failures were 5000 ms timeouts under load):
   Test Files  10 passed (10)
   Tests  86 passed | 2 skipped (88)
   sh utils/tree/folder-check.sh
   folder-check exit 0 (no output)
5. npx vitest run --reporter=dot --maxWorkers=4 <24 test files: every *.test.ts under tests/ whose import names a changed module by its path segments, the 13 importers of tests/fixtures/sessions-fixture.ts, boundaries.test.ts (through tests/checks/tree/layer-rows.ts) and the step's own tests>
   Test Files  24 passed (24)
   Tests  256 passed (256)
   npx vitest run --reporter=dot tests/server/git/git-ops.test.ts
   Test Files  1 passed (1)
   Tests  31 passed (31)
   npx vitest run --reporter=verbose tests/views/shared/explorer/naming.client.test.ts
   13 rows <check mark>, the two new ones:
   "... > the end of a name box left by a press that starts another naming > sends [ 'rename notes.md renamed-y' ] and keeps the new naming for 'a valid changed name, left by a press<horizontal ellipsis>'"
   "... > the end of a name box left by a press that starts another naming > sends [] and keeps the new naming for 'an unchanged name, left by a press th<horizontal ellipsis>'"
   Test Files  1 passed (1)
   Tests  13 passed (13)
7. npx vitest run --reporter=dot tests/checks/diagrams/diagrams.test.ts
   FAIL  |unit| ... are what the source gives now, each file byte for byte  Error: Test timed out in 5000ms.
   FAIL  |unit| ... are named stale, every one at once, when an import and a publish are added  Error: Test timed out in 5000ms.
   rerun with --testTimeout=60000:
   Test Files  1 passed (1)
   Tests  47 passed (47)
   (npm run diagrams not run, as told; the round's diff of docs/diagrams/* against the snapshot is empty)

Commands the round's report quotes as evidence:
git diff 51e1cb0e2 --stat -- src/lib/server/machine/pty/routes.ts src/lib/state/sessions/terminals.svelte.ts
   (no output)
git show 51e1cb0e2:src/lib/state/sessions/terminals.svelte.ts | wc -l
   881
wc -l src/lib/state/sessions/terminals.svelte.ts
   881
git show 51e1cb0e2:<path> | cmp - <path>, for terminals.svelte.ts and pty/routes.ts
   both equal (cmp exit 0)
grep -rl "sessions-fixture" tests --include='*.test.ts' | wc -l
   13
sh utils/unused-exports.sh; grep -E "namingOfRow|sameNaming|namingListed|box-naming|cancelled|createLeave|NameLeave|LeaveDeps" <its output>
   exit 0, 330 lines; grep exit 1
grep -rn "attachedIds\|kind_observed\|'attached'" src tests config --exclude=local.yml
   tests/server/machine/pty/agent-pane.test.ts:371:        attached: Driver['attached'] = noop
The report's verify 5 count (28 files, 334 tests) is not reproduced: my importer search finds 24 files, all passing. No decision rests on the count, since every importer passes.

The round's delta (diff -u of the snapshot's copy against the worktree for each path of files.txt): routes.ts, terminals.svelte.ts, Tree.svelte, setting-findings.test.ts, naming/NameInput.svelte, naming/leave.svelte.ts (comments only), naming.client.test.ts; and, outside files.txt, menu/row-ops.ts (its change since the base) and the new naming/box-naming.ts (whole).
```

### Verdicts

Items of the brief's "What to build", for the whole diff since the base:

- 1: holds. `detail-facts.ts:135` is `fact('runs_in', t('sessions.f_runs_in'), terminal ?? t('sessions.runs_outside'))`, and `DetailsBody.svelte:91-92` derives the label from `terminalOfSession(record)` and `terminalLabel`. The round did not change these files.
- 2: holds. Case 7's grep prints only the pty driver line. The round put `pty/routes.ts` and `terminals.svelte.ts` back byte for byte as the base has them (cmp). `terminals.svelte.ts` is 881 lines at the base and in the worktree, so the builder's statement that the round brief's premise "880 or under as at the base" is false holds.
- 3: holds. `DiffEditor.svelte:232-234` sets `renderSideBySide: mode === 'side'` and `useInlineViewWhenSpaceIsLimited: false`, and `narrow.ts:20` sets `compactMode: tight && !side`. Unchanged in the round.
- 4: holds. `ignoreTrimWhitespace: !whitespace` is set (`DiffEditor.svelte:234,377-378`), and the G33 `diffSource` rows pass. Unchanged in the round.
- 5: holds. The G13 rows pass. The round removed the duplicate row "both true", which closes the first review's Standards 2.
- 6: holds. `Diff.svelte:192-194` reads `ui.<value>() ?? editorOptions()?.<value> ?? true`. With no workspace file open the items show the Save Workspace notice, which is ruled (885 (b)) and is now stated in the report's "Before and after".
- 7: violated, Spec 1 and Spec 2.
  - The round closes the first review's case: a rename box with a valid changed name, left by New File in another folder or by Rename in another row's menu, now sends the rename and leaves the new naming.
  - It does not hold when the press starts a naming whose row has the same key as the box's row. Every new item of a folder X has the row key `r:X/`, whatever its kind (`tree-rows.ts:139-148`, `place.ts:180-181`). See Spec 1.
- 8: holds. The two new G166 rows are in the file, their titles are reported, and both pass.
  - Their first run on the round's starting tree is an import failure (`box-naming.ts` did not exist). This meets the rules file's wording: a failure on the unchanged tree, quoted, with the tree named. The failure does not show the behaviour itself, and the report adds a reading of the round-0 code (`listed` read `editing`, `named` read the view's naming).
  - By reading, row 1 would fail with any of three parts taken out. If `namingListed` read "being named" as before, `notes.md` in `AFTER` has no `editing`, so the result is a cancel and nothing is sent. If `named` read the view's naming, a create would be sent. If `named` cleared the naming unconditionally, the naming would be null.
  - Row 2 would fail if `cancelled` cleared unconditionally.
  - Neither row covers a press whose new naming shares the box's row key (Spec 1).
- 9: holds, except for the head comments made false by Spec 1 (Standards 1).

Cases of the brief's "Cases":

- 1, 2, 3: met by reading (`detail-facts.ts:135`, `DetailsBody.svelte:91-92`, `terminalLabel`). The drawn row is for the look.
- 4: met by reading (`sessionTerminal` falls back to `codexTerminal`). The base result is now given in the report.
- 5: met by reading (`$derived` over `terminalOfSession`). The base result is given. The redraw is for the look.
- 6: met by reading. The base result is given.
- 7: met by the grep above.
- 8, 9, 10: met by reading of `DiffEditor.svelte:232-234` and `narrow.ts:20`. The drawn result is for the look.
- 11, 12: met by reading in a saved workspace. With no workspace file open, ruling 885 (b) applies.
- 13: met by reading of `diffSource` and `ignoreTrimWhitespace`. The drawn count is for the look.
- 14: met by the three G33 block rows.
- 15: met by the G13 row "neither a boolean".
- 16: met by reading of `diffViewShape`, which names no `mode` (the first review's zod run).
- 17: met by the four G33 `diffSource` rows.
- 18, 19, 21, 22, 24, 26: met by the G166 rows of the same names.
- 20: met by the G166 row and by reading. `namingOnToggle` clears the rename, and `namingListed` finds no row at its path.
- 23: partial (Behaviour 1).
  - Met for a row inside a folder that Collapse Folders closes: `collapseAll` clears the naming through `renameCollapsed` (`tab-actions.ts:120-131`), and the box cancels.
  - Not met for a row directly under a root while another folder is open. `collapsedAll` closes that folder and leaves the root open (`place.ts:278-281`), so `renameCollapsed` answers false. The row stays among the rows, and the rename is sent.
  - That result follows ruling 879 (b): the row's folder is not closed and its row does not go, so a press elsewhere accepts. The case's text "nothing is sent" does not hold in that state.
- 25: met by the G166 row and by reading. A closed folder row makes `namingListed` false for a new item.
- 27: not verifiable here. It turns on `document.hasFocus()` while a child frame holds the focus. The look settles it. The base result is now given.
- 28: met by the G166 right-click row. Whether the text menu takes the focus is for the look.
- 29: met by reading. The keyed list keeps the component and its `opened`. The base result is given.
- 30: met by reading. `listed` reads `drawn`, every row of the tree (`Tree.svelte:197,204`). The base result is given.
- 31: met by reading. A title row reads as `mode: 'deck'` in `namingOfRow` and is decided like any box.

### Findings

#### Spec

- Spec 1. `src/lib/views/shared/explorer/tree/naming/box-naming.ts:22-29`, with `naming/NameInput.svelte:63`, `menu/row-ops.ts:464-466` and `naming/leave.svelte.ts:95-104`.
  - The quoted hunks:
    - `box-naming.ts:22-29`: `export function sameNaming(held: Naming | null, naming: Naming): boolean { return ( held !== null && held.mode === naming.mode && held.root === naming.root && held.path === naming.path ); }`
    - `NameInput.svelte:63`: `const opened = untrack(() => namingOfRow(row));`
    - `row-ops.ts:465`: `if (sameNaming(deps.view().naming, naming)) deps.patch({ naming: null });`
    - `leave.svelte.ts:96`: `if (settled) return false;`
  - What is wrong. The round brief's item 1 says the box's accept and cancel act on the naming the box was opened for, and that "a later naming the press started is left as it is". Item 7 of the brief says Enter accepts and Escape cancels.
  - A new item's row is keyed `root:X/` whatever its kind (`tree-rows.ts:139-148`, `place.ts:180-181`). `VirtualRows.svelte:242` keys its each by that key, and `Tree.svelte:363` keeps the same `NameInput` while `row.editing` stays defined. So a press that starts another naming in the same folder reuses the box. The box keeps the `opened` it read once and keeps its settled leave helper. `sameNaming` compares values, so a new naming equal to the old one cannot be told apart from it.
  - The press order, read from the code: the pointerdown blurs the box (`left`); the pointerup schedules `decide`; the click runs `newItem` (`tab-actions.ts:134-139`), which writes the new naming in one patch; then `decide` runs.
  - Scenario A, the question asked (same kind, same folder). A box for a new file in folder X holds "foo", and the reader presses New File again with X still the target.
    - `newItem` writes `{ mode: 'file', root, path: X }`, equal to the box's `opened`. The row and the component stay, and the box is not refocused (`NameField.svelte:49-51` focuses only on mount).
    - `decide` finds `namingListed` true (X's row is open), so "foo" is accepted. `named` then calls `cancelled(opened)`, and `sameNaming` is true, so the view's naming is cleared.
    - Result: the first name is created, and the second box is cleared. No new box opens. The same holds for the Notes section's new note pressed twice (`notes-section.svelte.ts:159-160`). With the first box empty, the second press only closes it.
    - On the base, the blur accepted at once, the row was torn down before the click, and the click opened a new focused box.
    - Item 7, ruling 879 (b) and ruling 882 (4) are met for the first name: the create is sent on a press elsewhere. The round brief's item 1 ("a later naming the press started is left as it is") is not met, and neither is the base behaviour that item 7's "as today" keeps.
  - Scenario B (different kind, same folder). A box for a new file in X, empty or with "foo" typed, and the reader presses New Folder. The same happens for a presentation title followed by New File in the same folder.
    - The row key is the same, so the same component is drawn for the folder naming, still holding `opened = { mode: 'file', ... }`.
    - `decide` cancels or accepts for the file naming. `cancelled` and `named` leave the folder naming, since `sameNaming` is false. The leave helper is now `settled`.
    - The reader then types a folder name in the box and presses Enter: `submit` returns at once (`leave.svelte.ts:96`), and nothing is sent. Escape does nothing either (`leave.svelte.ts:103`), and a blur is ignored (`leave.svelte.ts:118`).
    - The box stays dead, and the pending naming is kept in the view's state ("A pending new item is ended only by its own input", `naming.ts:19-20`). It goes only when the folder is closed and opened again, or the tree is drawn again.
    - On the base, the box was torn down before the click, and New Folder opened a working box.
  - The G166 table has no row for a press that starts a naming in the box's own folder. That input gives a different outcome, so the table misses a row.
  - Failure scenario: in the Files view, press New File, type `a.md`, and press New File again to make the next file. `a.md` is made and no second box appears. Or press New File, then New Folder: a box appears, typing `docs` and pressing Enter does nothing, and Escape does nothing.
  - Verdict: item 7 violated.
- Spec 2. `src/lib/views/shared/explorer/tree/naming/box-naming.ts:36-37`: `return rows.some((row) => row.open && row.kind === 'dir' && at(row, naming.path));`
  - What is wrong. For a new item whose naming a press replaced, the folder X can be drawn inside a compacted run once the naming no longer blocks it. That happens when X holds exactly one entry, a folder Y whose listing is held (`compact.ts:40-45`). The run's row has `path` Y and `open` Y's state, so `row.open` asks whether Y is open, not X.
  - With Y closed, `namingListed` is false, and the box cancels.
  - Round item 1 asks that such a press accept a valid changed name. For a renamed row the chain test is right, since the rename branch ignores `open`.
  - Failure scenario: folder X holds only folder Y, read once and now closed. New File in X, type `b.md`, then press Rename in another row's menu. `b.md` is not created.
  - Verdict: item 7 violated (with Spec 1).
  - `namingListed` is otherwise right for the shapes the question names:
    - A renamed row is listed while a row of its path, or a run holding it, is drawn.
    - A new item is listed while its folder's row is drawn and open. `treeRows` always draws a root or top row (`tree-rows.ts:175-185`), so this holds for a new item at the top of the Files view, of the Notes section (`note-tree.ts:144-150`) and of a project card's documents tree (`rooted-tree.svelte.ts:139-145`).
    - A presentation title (`mode: 'deck'`) takes the new-item branch over the folder that `namingStarted` opened.

#### Proof

- `.scratch/migration/agents/reviews/O220-report.md`, "Helper greps and the new keys": "two boxes cannot hold the same pending name, since the view holds one pending name and a box is drawn only for it; a box whose pending name the view no longer holds (superseded by a press) still sends its own accept".
  - What is wrong: one box can be drawn for two pending names in turn, since the row key of a new item does not hold its kind (Spec 1). The claim was the basis for comparing namings by value, and my reading does not reproduce it.
  - Failure scenario: the orchestrator accepts `sameNaming` as sufficient on this statement and lands the dead box of Spec 1, scenario B.
  - Verdict: item 7 violated (with Spec 1).

#### Standards

- Standards 1. Head comments that Spec 1 makes false:
  - `naming/NameInput.svelte:10-12`: "accepts a valid name as well, also when that press starts another name (New File on the bar, Rename in another row's menu)".
  - `naming/box-naming.ts:2-3`: "so the box's accept and cancel act on that name and never on a later one a press started".
  - `menu/row-ops.ts:13-14`: "so a name a press started meanwhile stays".
  - What is wrong: the rules file, "After changing what code does", says a head comment that the change makes false is a defect. A New File press in the box's own folder clears the later name (scenario A), and a New Folder press there leaves a dead box (scenario B).
  - Failure scenario: a maintainer who reads these comments trusts the accept and cancel for every press, and does not key the box by its naming.

#### Behaviour

- Behaviour 1. The report, "The cases' first run", case 23, and "Before and after": "Rename a file and press Collapse Folders: before the rename was sent; after the box closes and the name stays."
  - What is wrong: the after result holds only when the collapse hides the row. For a file directly under a root, with another folder open, Collapse Folders leaves the root open (`place.ts:278-281`), and `renameCollapsed` is false (`naming.ts:150-158`). The box accepts and the rename is sent, as on the base.
  - That accept follows ruling 879 (b), since neither the row's folder closes nor its row goes. The case's text and the report state "nothing is sent" without the state the result needs.
  - Failure scenario: the look renames a top-level file with a subfolder open, presses Collapse Folders, sees the rename sent, and books as a defect a result the ruling asks for. The look must put the renamed file inside a subfolder to see the cancel.
  - Verdict: case 23 partial.
- Behaviour 2. Spec 1's scenarios A and B are user-visible changes from the base that the report's "Before and after" does not state: a second New File in the same folder opens no box, and New Folder after New File in the same folder gives a box that Enter and Escape do not end.
  - Failure scenario: the look exercises only New File in another folder, as the report's line on the rename box describes, and misses both.
  - Verdict: item 7 violated (with Spec 1).

Closures the round claims, checked:

- Round item 1, the first review's Spec 1, Proof 1 and Behaviour 2: closed for a rename left by New File, New Folder or the Notes new item in another folder, and for Rename in another row's menu. The closure does not reach the same-folder new items of Spec 1.
- `cancelNaming` is gone, replaced by the condition in `cancelled`, not kept beside it.
- `named` no longer returns early when the view holds no naming. Its only callers are `Tree.svelte:369-370` and the G166 test (`grep -rn "naming\.named\|naming\.cancelled\|rowNaming(" src tests`). Every path that clears a pending name without its box also takes the box's row away (`namingOnToggle`, `renameCollapsed`, `renameGone`), so `decide` cancels there. By reading, nothing relied on the early return.
- Round item 2, the first review's Spec 2: closed. Cases 4, 5, 6, 23, 27, 29 and 30 give the base result with file and line. Case 23's after result is Behaviour 1.
- Round item 3, the first review's Spec 3 and Standards 1: closed. Both files equal the base (cmp). `terminals.svelte.ts` is 881 lines at the base.
- Round item 4: closed.
- Round item 5: verify 5 was run over the importers (my count is 24, the report's 28, all passing), the ASCII gate in the rules file's form, the files outside the list named, ruling 885 (b) stated, and the round section written.

### Declined to judge

- The page orders the findings rest on, read from the code and not seen: that a pointerup's scheduled `decide` runs after the click, and that `VirtualRows`' keyed each keeps the `NameInput` component across a naming whose row key is unchanged. Only the look can show them; the reading is `VirtualRows.svelte:242` and `Tree.svelte:363-371`.
- Whether the DOM input keeps the typed text in the reused box of scenario B: the look.
- Case 27 and the focus questions of cases 22, 28 and 31: the look.
- `tests/data/real-hub.probe.ts` imports the changed `server/sessions/index.ts`. It is no test file and reads the real hub, so I did not run it. `npm run check` type-checks it with 0 errors.
- The report's helper greps run `git grep`, a git command outside the three I may run. `git grep -n "<term>" 51e1cb0e2 -- src` would settle them.
- Verify 6's line-by-line comparison with the base list: the base list is gone with `.agents/scratch/`. My grep of the output for the round's symbols exits 1.
- Verify 6 and verify 8 are outside the checks I was told to rerun, beyond the grep above.

Reviewer usage: a09aa4725ec871eb8, claude-opus-5-5, 223832 tokens, 48 tool uses, 11m 38s.
