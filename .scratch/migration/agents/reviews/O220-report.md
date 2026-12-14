# O220 report

Everything in the brief is done.

## Open items of the state file, verbatim

The section "## Open items (only what Axel must rule on; every report tells him these in plain words, decisions first, until he has ruled)" of `.scratch/migration/orchestrator-state.md` holds no entry (read with `sed -n 189,200p .scratch/migration/orchestrator-state.md`); its only text after the heading is:

"An entry leaves this list for the closed log the moment Axel rules on it. What a review or a look found and no brief covered is not an open item: it is folded into an existing step in `plan.md` (Z468), never booked as a step of its own."

## The cases' first run (unchanged tree)

No case was found that the brief's rules get wrong, so the builder did not stop.

Test runs on the unchanged tree, before any src change (the three test files were written first):

- `npx vitest run tests/views/shared/explorer/naming.client.test.ts`: FAIL, `Error: Failed to resolve import "../../../../src/lib/views/shared/explorer/tree/naming/leave.svelte.ts" from "tests/views/shared/explorer/naming.client.test.ts". Does the file exist?` (Test Files 1 failed, no tests).
- `npx vitest run tests/checks/config/setting-findings.test.ts -t "diff's two settings"`: all 4 rows failed, for example `AssertionError: expected { side: undefined, <horizontal ellipsis>(2) } to deeply equal { side: true, whitespace: true, <horizontal ellipsis>(1) }`; `Tests  4 failed | 4 skipped (8)`.
- `npx vitest run tests/server/git/git-ops.test.ts -t "with whitespace hidden"` (run before the `diffSource` import was added to the file): `Tests  3 passed | 24 skipped (27)`. These rows pass on the unchanged tree because `sidesPatch` already cuts a patch from whatever changes it is handed; they pin the behaviour the step relies on (a block of Monaco's changes leaves the whitespace-only line alone), not behaviour the step changes.
- `npx vitest run tests/server/git/git-ops.test.ts -t "diff for a file with"`: FAIL, `Error: Cannot find module '../../../src/lib/ui/controls/editor/diff/drawn-source.ts' imported from .../tests/server/git/git-ops.test.ts`.

Per case (unchanged tree; then after the change, with the proof):

1. Read `detail-facts.ts:124-125,133`: the row reads "kind" and `observed (read-only)` (`kind_observed: '{0} (read-only)'` applied to `kind` `observed`). After: "runs in" and `terminalLabel(terminalOfSession(record))`, read in `DetailsBody.svelte` and `detail-facts.ts:135`. Proof: the look at landing.
2. Unchanged: "kind", `observed (read-only)`. After: `terminalLabel` gives the title "Draft" before the name. Proof: the look.
3. Unchanged: same. After: `terminalOfSession` answers null, the value is `t('sessions.runs_outside')` = "Outside oculus". Proof: the look.
4. After: `sessionTerminal` in session-link.ts falls back to `codexTerminal`, whose label is shown. Proof: the look.
5. After: `terminal` is a `$derived` over `terminalOfSession(record)`, which reads the reactive terminals list, so the row changes with no reload. Proof: the look.
6. After: `sessionTerminal` matches `resumes.id` first; a by-hand terminal taken in by Attach matches by agent pid. Proof: the look.
7. Unchanged tree, `grep -rn "attachedIds\|kind_observed\|'attached'" src tests config --exclude=local.yml` printed hits at `group.ts` 61, 65, 75, 81, 132, 421, 423; `index.ts` 28, 78; `detail-facts.ts:125`; `tests/server/machine/pty/agent-pane.test.ts:371`; `tests/fixtures/sessions-fixture.ts:74`; `config/text/views/sessions/terminal.yml:23`. After, the same grep prints only `tests/server/machine/pty/agent-pane.test.ts:371:        attached: Driver['attached'] = noop` (the pty driver, which stays).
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
23. After: Collapse Folders runs `renameCollapsed`, which clears the naming; the row leaves; it cancels. Proof: reading and the look.
24. A refused name left by a leave cancels on both trees. G166 row passes.
25. Unchanged: the file was created. After: the folder closes, the new item's row leaves the rows, it cancels. G166 row passes.
26. Tab accepts on both trees. G166 row passes.
27. After: no window pointer event reaches the parent for a press inside a frame, so the leave is decided after the current task; `document.hasFocus()` is true while a child frame holds the focus, so it accepts. Proof: reading and the look.
28. Unchanged: the text menu took the focus, the blur accepted and the rename was sent at the right-click. After: the window's `contextmenu` capture on the focused box calls `menu()`, the blur is ignored, the box stays. G166 row passes.
29. A re-read that keeps the row keeps the component (keyed each) and `text`. Proof: reading and the look.
30. VirtualRows keeps the focused row drawn (`nav.kept`), and `listed` reads the tree's rows, not the drawn window, so a press elsewhere accepts. Proof: reading and the look.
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
| 7 rename box | DONE | G166 rows |
| 8 tests | DONE | runs below |
| 9 docs and comments | DONE | big grep below |

Verify list, run after the last change:

1. `npx prettier --check` over the 43 changed files: `All matched files use Prettier code style!`. `npx eslint` over the non-YAML ones: no output, `eslint exit 0`.
2. ASCII gate (`perl -ne 'print "$ARGV:$.: $_" if /[^\x00-\x7F]/; ...'` over the 43 files): no output, `ascii exit 0`.
3. `npm run check`: `COMPLETED 4797 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`.
4. `npx vitest run` over size, boundaries, comment-width, history, keys, catalog-file-keys, imports/order, setting-findings, config-folder and `tests/state/sources/settings-readers.test.ts` with `--maxWorkers=4 --testTimeout=60000`: `Test Files  10 passed (10)`, `Tests  87 passed | 2 skipped (89)`. `sh utils/tree/folder-check.sh`: no output, `folder-check exit 0`. Without `--testTimeout`, history.test.ts and catalog-file-keys.test.ts timed out at 5000 ms in one run while other suites ran; alone with the longer timeout they pass.
5. The item-8 tests and the files that import a changed module (found by `grep -rlE` over `tests`), 22 files: `Test Files  1 failed | 21 passed (22)`, `Tests  1 failed | 212 passed (213)`; the one failure is `tests/server/root/watch/settings-watch.test.ts > ... > reads the workspaces again for an event at the root's settings file only` (`AssertionError: expected +0 to be 1`). It imports only the constant `REPO_SETTINGS` from a changed module (`editor.ts`, where the step added two type fields), it runs a real file watcher, it passed in this worktree's earlier run of the same 25 files (`Test Files  25 passed (25)`, same code), and run alone again it printed `Tests  2 passed (2)`. It is a watcher timing failure under load, not this step. `tests/server/git/git-ops.test.ts` whole: `Test Files  1 passed (1)`, `Tests  31 passed (31)`. G166 alone: `Tests  11 passed (11)`. G13 alone: `Tests  4 passed | 4 skipped (8)`.
6. `sh utils/unused-exports.sh` against `.agents/scratch/unused-exports-base.txt`: `diff` printed nothing, `unused diff exit 0`. `.agents/scratch/` removed after.
7. `npm run diagrams` (exit 0) changed `docs/diagrams/layer-views.dot`, `layer-views.svg`, `layers.dot`, `layers.svg` (views to state 1689 to 1691, folder counts 346 to 347 and 584 to 585, load.ts:133 to 134). `tests/checks/diagrams/diagrams.test.ts`: `Tests  47 passed (47)`. Also run: duplication and cycles checks, `Tests  25 passed (25)`.
8. The big grep, every hit read. Rewritten for the change: `src/monaco-modules.d.ts:6-8` (Monaco's provider also for a diff hiding whitespace), `kit/load.ts:228` ("show" for "draw"), `src/lib/server/machine/pty/routes.ts:13` and `src/lib/state/sessions/terminals.svelte.ts:536` ("an observed session" to "a session that runs outside oculus", since the observed kind is gone). Left as true: `server/core/git/parse.ts:530`, `state/sources/repositories/answers.ts:61`, `diff-view.ts:187`, `model-sessions.ts:529`, `Diff.svelte:151`, the `observedAt` fields of usage, the `observedPane` of workbench keys, `NARROW = 700` in `state/system/config/view/contents.ts` (another thing), the 900 values of Reveal.svelte, Ribbon.svelte and browser.ts, and every "narrow" in prose. `grep -rn -i "inline view\|read-only)\|side by side\|leading/trailing\|renderSideBySide\|attached\b" docs README.md --include=*.md` finds only `docs/templates.md:757` (lanes side by side, unrelated).
9. History words in added lines (grep over `git diff -U0` plus the new files for before, used to, no longer, still, previously, once, now, new, old, was, removed, replac): every hit is runtime wording ("every open diff draws the new layout at once", "a new file's name", "the payload no longer holds" carried over from the existing sentence, "whether the row is still among the tree's rows" at decision time). "still named" was reworded to "being named" in three places. List items and sentences were read against the standards.

## Files with line counts (`wc -l`)

Changed source: `src/lib/ui/controls/editor/diff/DiffEditor.svelte` 515, `diff/narrow.ts` 74, `diff/git-provider.ts` 383, `diff/read.ts` 68, `diff/models.ts` 39, `editor/kit/load.ts` 719, `views/sources/repositories/diff/Diff.svelte` 519, `DiffBar.svelte` 116, `DiffSection.svelte` 517, `HunkBar.svelte` 253, `hunk-acts.svelte.ts` 76, `state/sources/repositories/diff/diff-view.ts` 220, `diff-hunks.ts` 297, `state/workbench/ui.svelte.ts` 655, `data/sources/config/editor-options.ts` 255, `data/helpers/editor/editor.ts` 172, `data/model/model-sessions.ts` 822, `server/sessions/group.ts` 429, `server/sessions/index.ts` 80, `views/shared/sessions/sections/details/detail-facts.ts` 278, `DetailsBody.svelte` 281, `views/shared/explorer/tree/Tree.svelte` 481, `src/monaco-modules.d.ts` 335, `server/machine/pty/routes.ts` 553, `state/sessions/terminals.svelte.ts` 881.

New: `ui/controls/editor/diff/PlainDiff.svelte` 41, `diff/drawn-source.ts` 17, `views/sources/repositories/diff/diff-palette.svelte.ts` 56, `diff/comment/section-comment.svelte.ts` 64, `views/shared/explorer/tree/naming/leave.svelte.ts` 124, `tests/views/shared/explorer/naming.client.test.ts` 186.

Moved by `mv`: `tree/NameInput.svelte` to `tree/naming/NameInput.svelte` (152), `diff/CommentBox.svelte` to `diff/comment/CommentBox.svelte` (128), `diff/comment-draft.svelte.ts` to `diff/comment/comment-draft.svelte.ts` (129).

Config: `config/options/behavior.yml`, `config/defaults/behavior.yml`, `config/text/views/sessions/session-detail.yml`, `config/text/views/sessions/terminal.yml`, `config/text/views/sources/repositories.yml`. Tests: `tests/checks/config/setting-findings.test.ts` 242, `tests/server/git/git-ops.test.ts` 629, `tests/fixtures/sessions-fixture.ts` 171, `tests/state/sources/repositories/diff/comment-draft.client.test.ts` 72. Diagrams: the four files of verify 7.

`terminals.svelte.ts` is 881 lines on main as well (`git show HEAD:... | wc -l` printed 881); this step changed two comment lines and no count (`git diff --numstat` 2 2). It is over the spec's 880 before this step; size.test.ts passes (its line is 900).

Folders: `ui/controls/editor/diff` 9 items, `views/sources/repositories/diff` 10, `diff/comment` 3, `explorer/tree` 10, `tree/naming` 2.

## Edits to existing assertions

None. The removed test lines (`git diff -U0 tests | grep '^-'`) are `kind: 'attached',` in the fixture (a removed field, item 2), and the comment and import path of `comment-draft.client.test.ts`, which follow the file's move into `diff/comment/`; no assertion changed.

## Guarded titles

- G166: `tests/views/shared/explorer/naming.client.test.ts`, describe "the end of a name box of the explorer tree", `it.each` "sends $sent for $row", rows: "Enter"; "a press elsewhere that ends with the row still listed"; "a press that ends after the row left the rows, its folder closed by the press"; "a blur with no press while the row leaves, the file deleted"; "a blur while the document has no focus"; "Tab"; "a refused name left by a press"; "a new file's name left by a press on its folder row"; "a right-click on the box, whose text menu takes the focus"; "a teardown with no blur"; "a blur arriving after the teardown has run".
- G13: `tests/checks/config/setting-findings.test.ts`, describe "settingFindings", `it.each` "reads the diff's two settings $row, a wrong one as its default with the key named (G13)", rows "both absent", "both false", "both true", "neither a boolean".
- G33: `tests/server/git/git-ops.test.ts`, describe "hunks and lines", `it.each` "acts on the block drawn with whitespace hidden by $mode, and leaves the whitespace-only change (G33)" (stage, unstage, revert), and `it.each` "draws the $source diff for a file with $row (G33)" (rows "whitespace shown, git changes held", "whitespace hidden, git changes held", "whitespace shown, no git changes", "whitespace hidden, no git changes").

## Helper greps and the new keys

Greps over main (`git grep ... HEAD -- src`) before each new helper:

- `leave.svelte.ts`: `onpointerdowncapture\|hasFocus()` found `PaneView.svelte:419`, `FloatLayer.svelte:139`, `heading.svelte.ts:108,122`, `requests.svelte.ts:86,242`, `turn-window.svelte.ts:446`; none decides a text box's end.
- `drawn-source.ts`: `ignoreTrimWhitespace` found only `DiffEditor.svelte:226`, `git-provider.ts:51,289`, `monaco-modules.d.ts:321`; no choice of provider existed.
- `diff-palette.svelte.ts`: `caret: null` found only `Diff.svelte:335`, the code moved.
- `PlainDiff.svelte`: `class="plain"` found `Editor.svelte:480` and `DiffEditor.svelte:474`. Editor.svelte draws the same block with the same style (always absolute); it is outside the brief and unchanged, so the two now differ only in that Editor.svelte keeps its own copy.
- `section-comment.svelte.ts`: `new CommentDraft` found only `DiffSection.svelte:209`, the code moved.
- `writtenFlag` in ui.svelte.ts: `pending\['editor` found only `ui.svelte.ts:409` (`suggestDetails`), which now uses it.

New keys and ids, each counted with `grep -rn --exclude=local.yml <key> config`: `diff_whitespace:` 1, `f_runs_in:` 1, `runs_outside:` 1, `diff_side_by_side` 3 (options entry, defaults comment, default), `diff_show_trim_whitespace` 3 (the same). Fact key `runs_in` (detail-facts.ts:135) replaces `kind`; menu id `whitespace` (DiffBar.svelte:58) sits beside `inline` and `refresh`. Empty: the two settings default to true; a non-boolean is refused with a finding (G13). Duplicate or colliding: none of the five keys or two ids exists elsewhere. A write in flight: `held()` returns the written value until the config push settles it; a second press while one is on its way compares with that value; a refused write drops the pending value and the writes store says why. After close: a tab closed mid-write writes nothing of its own, the setting is global. Superseded: `inTurn` sends one write per key in order and drops a write a later one replaced. With no workspace file open, `writeOption` writes nothing and offers Save Workspace (see "Anything wrong").

## Judgment calls

- Inline at or under TIGHT draws one column of line numbers by `compactMode` (narrow.ts:20, `compactMode: tight && !side`), not `hideOriginalLineNumbers`. It keeps the narrow inline look the tree had; Monaco's `compactMode` also draws hidden unchanged regions in its compact form there.
- The cancel of a name box clears the pending name only when no other row is named (`cancelNaming` in Tree.svelte). The decision now waits for the press to end, so a press on New File on the bar or Rename in another row's menu starts the new naming before the old box's cancel; without the guard that cancel would clear the new naming. This widens Tree.svelte past its import line, and `NameInput`'s `oncancel` takes the box's key.
- `NameInput` gains `listed: (key) => boolean`; Tree.svelte passes `rowOf(key)?.editing !== undefined`, read over the tree's rows (not the virtual window).
- The right-click is told apart by a window `contextmenu` capture whose target is the focused element (the box); Shift+F10 on the box is the same case.
- A leave after the teardown is ignored; a cancel after the teardown is still sent when the leave came first (the blur of removal comes before the teardown), and `cancelNaming` makes it harmless.
- Splits for the limits: Diff.svelte's palette effects to `diff/diff-palette.svelte.ts`; DiffSection's comment record, `commentable`, `who` and draft to `diff/comment/section-comment.svelte.ts`, with `CommentBox.svelte` and `comment-draft.svelte.ts` moved into `diff/comment/`; DiffEditor's plain block markup and style to `PlainDiff.svelte`.
- `diff_whitespace` sits after `diff_unchanged`, the file's alphabetical place, two keys below `diff_inline`.
- `detailRows` passes `terminal: null`; the runs-in row has a value either way, so the rows are the same.
- An inline diff takes a comment on its modified lines alone, as the tree did; the DiffSection head comment now says so.
- Comments made true beyond the brief's list: `diff/models.ts`, `monaco-modules.d.ts`, `pty/routes.ts`, `terminals.svelte.ts`, the `comment-draft` head and its test's head.

## Before and after, for the look

- Session view, Details, Session group, a session run in an oculus agent terminal: before "kind" with `observed (read-only)`; after "runs in" with the terminal's title or name. A session outside oculus: "Outside oculus". Close its terminal while the Details show: the row turns to "Outside oculus" with no reload.
- A file's diff tab at 700 px with no setting written: before inline with Inline View unticked; after side by side.
- The same at 350 px, a file whose diff is only an insertion: before inline though side by side was chosen; after side by side with narrow gutters. With Inline View chosen: one column of line numbers.
- The `...` menu of a diff tab: before "Inline View", "Refresh"; after "Inline View", "Show Leading/Trailing Whitespace Differences" (ticked), "Refresh".
- Settings, Source editor: two new toggles, `editor.diff_side_by_side` and `editor.diff_show_trim_whitespace`, both on, with their help sentences.
- Two diff tabs open, Inline View chosen in one: before only that tab changed; after both draw inline and both show the item ticked; a reload keeps it.
- A file with `  foo` to `foo  ` and `bar` to `baz`, whitespace item unticked: only the `baz` line is drawn changed, one block bar, Stage Block stages that line alone; ticked: both lines changed as before.
- Files view, rename a file and press its folder row: before the rename was sent; after the box closes and the name stays. Bring another app forward while renaming: before sent; after cancelled. Right-click the box and paste: before the rename was sent at the right-click; after the box stays with the pasted text. New file typed, folder row pressed: before created; after not.

## Anything in the brief that was wrong or impossible

- Nothing impossible. One consequence of item 5's design, stated for the orchestrator: with no workspace file open (the unsaved workspace), `writeOption` writes nothing and offers Save Workspace (`ui.svelte.ts:292-295`), so Inline View and the whitespace item do not change the diff there; before this step Inline View worked per tab in an unsaved workspace. `suggest_details` behaves the same way.
- The G33 stage, unstage and revert rows pass on the unchanged tree (first run above), since `sidesPatch` already acts on any changes it is handed.
- `terminals.svelte.ts` is over the 880-line limit on main (881); the step did not change its count.
