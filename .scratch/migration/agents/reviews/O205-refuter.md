# Step O205 refuter report (on .agents/worktrees/migration-O205, base 3c88a3602)

A page this report cites (the rules file, a standard, a skill's text) is named with its section, never with a line number, since a page's lines move and a section's name does not. A finding in code keeps its `file:line`.

The report is written in the rules file's character set. A character outside it in a quoted line is written by its name in angle brackets, such as `<tab>` or `<em dash>`.

## Verification (rerun by the reviewer)

Run from the worktree root. The file list is `git diff 3c88a3602 --name-only --diff-filter=AMR` plus the untracked `fold.svelte.ts` and `strip/actions/*`: 32 files, 23 of them source and docs/apps.md.

```
$ xargs nice -n 10 npx prettier --check < src.txt        (23 files, diagrams left out)
Checking formatting...
All matched files use Prettier code style!
prettier exit 0

$ grep -E "\.(ts|svelte)$" src.txt | xargs nice -n 10 npx eslint
eslint exit 0

$ LC_ALL=C perl -ne '<the gate of spec.md>' $(cat files.txt)      (all 32, diagrams included)
ascii exit 0

$ nice -n 10 npm run check
COMPLETED 4715 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS

$ npm run diagrams
declined (it rewrites docs/diagrams/*); tests/checks/diagrams below compares every committed .dot and .svg with the source in memory and passed.

$ TMPDIR= npx vitest run tests/views/sources/bar-actions.test.ts tests/shell/commands/debug/debug-toolbar.test.ts --maxWorkers 4
 Test Files  2 passed (2)
      Tests  13 passed (13)

$ TMPDIR= npx vitest run tests/checks/tree tests/checks/source tests/checks/diagrams tests/checks/imports tests/checks/config --testTimeout 0 --hookTimeout 0 --maxWorkers 4
 Test Files  21 passed (21)
      Tests  283 passed | 9 skipped (292)

$ sh utils/unused-exports.sh > .../unused.txt; diff ../migration-O205-base/unused-exports.txt .../unused.txt
exit 0
diff exit 0          (334 lines, none added)

$ grep -rlnE "<every changed module path>" tests
tests/shell/panes/strip/app-editor-close.test.ts, tests/shell/panes/strip/tab-menu.test.ts (both import close-question.svelte.ts and tab-menu-state.svelte.ts, which the step does not change), tests/checks/tree/{duplication.test.ts,allow-styling.ts,boundaries.test.ts} (run above). No other test file imports a changed module.

$ wc -l <changed source files>
PaneStrip.svelte 463, StripActions.svelte 189, strip-list.ts 133, strip-shape.ts 74, PaneView.svelte 515, pane-view.ts 678, Toolbar.svelte 414, fold.svelte.ts 264, HandedActions.svelte 39, Pane.svelte 298, ToolButton.svelte 519, tool-button.ts 197, Menu.svelte 254, MenuList.svelte 406, menu-items.ts 185, ActionStrip.svelte 132, Tabs.svelte 516, tab-scroll.svelte.ts 217, tab-strip.ts 240, tokens.css 378, FocusFilter.svelte 322, DiffBar.svelte 109, Repositories.svelte 520, docs/apps.md 861

$ ls <dir> | wc -l
strip 10, strip/actions 3, ui/frame/toolbar 8, ui/menu 10, ui/tabs 10, ui/controls/tool-button 3

$ history-word grep over the added comment lines and the three new files
two hits, both place or order, not history; the same two hits the report gives
```

Commands the builder's report quotes as evidence, rerun: `git diff --stat 3c88a3602 -- tests config` prints nothing; `sh utils/tree/folder-check.sh` exits 0; the state file's open items section holds no entry; the cited lines `Repositories.svelte:396`, `DiffBar.svelte:107`, `ActionStrip.svelte:98`, `Menu.svelte:208`, `Toolbar.svelte:352-353` hold; the moved `strip-shape.ts` differs from the base only in the `actions` field doc.

## Verdicts

Items:

- A.1: holds. `StripActions.svelte:137-153`; Toolbar draws no `more` in a host (`Toolbar.svelte:260`); a view's own menu draws a hidden mark (`Menu.svelte:207-208`).
- A.2: holds. `strip-list.ts:103-132`; MenuList draws a separator only before a group with an empty heading at `g > 0` (`MenuList.svelte:229-233`).
- A.3: holds. `tool-button.ts:170-185`; `strip-list.ts:80-96`; `FocusFilter.svelte:246`, `:255`; `MenuList.svelte:88-91`. See Behaviour 3.
- A.4: holds. `Menu.svelte:171`.
- A.5: holds. `HandedActions.svelte:35-36`; the title-row measure path is unchanged.
- A.6: holds for every control kind on the tree; `fold.svelte.ts:103-116`; console error `Toolbar.svelte:111-124`. See Behaviour 2.
- A.6a: holds. `strip-list.ts:62`, `:123`, `:128-131`.
- A.7: holds by reading.
- A.8: holds by reading.
- A.9: holds by reading. `StripActions.svelte:84-95`; `fold.svelte.ts:211-218`; `strip-list.ts:130`.
- B.1: holds. `Tabs.svelte:391`.
- B.2: violated below the width of the strip's own buttons (Behaviour 1); holds above it.
- B.3: holds. `Tabs.svelte:26-32`; `StripActions.svelte:81`.
- B.4: holds.
- B.5: holds by reading.
- B.6: holds as written; the `...` leaving the pane's box below the buttons' own width is Behaviour 1.

Cases (each a page case, judged by reading, its look owed at landing): 1 to 17 met by reading, case 14 for the widths it names; narrower panes are Behaviour 1.

## 1. Spec

- none.

## 2. Proof

- `O205-report.md`, first section: the list's content and routing are the pure function `stripList` (`strip-list.ts:103`), which a case-run program reaches for cases 1, 3, 4, 6 and 8, and `controlsFit` is pure for case 14; the brief's "Verify before you report" item 12 says such a case is run and its output quoted; no case-run program was written; failure scenario: a route that sends Push of `tags` to `remote` would first be seen at the look; verdict: cases 1, 3, 4, 6, 8 rest on reading only.
- Same report, "Files and line counts": `PaneView.svelte`, `pane-view.ts` and the deletion of `strip/strip-shape.ts` are outside the brief's "Paths this step writes" and the table does not mark them with the reason (rules file, Where you work); failure scenario: the orchestrator checking the diff against the write list sees no path outside it.
- Same report: no quoted grep for the renamed path `strip-shape` nor for the helpers added (`FoldLine`, `FoldHost`, `foldControl`, `stripList`), which the rules file asks for; the reviewer's grep finds the rename complete; the gap is in the evidence.

## 3. Standards

- `src/lib/views/apps/tree/AppTree.svelte:16-19`: the head comment says a Toolbar in the strip moves the ones without room into its popover; in the strip they are now items of the one `...`; the report does not list this file. Also `src/lib/views/sources/repositories/Repositories.svelte:42-43` ("a toggle ... before its `...` menu"): in the strip that `...` is not drawn; the report marks it "still true".
- `src/lib/shell/panes/strip/actions/StripActions.svelte:90-95`: `$state.snapshot(folds.lines);` only to subscribe; a plain read gives the dependency (KISS).
- `src/lib/shell/panes/strip/actions/StripActions.svelte:123`: `own={[MENU_WATCH]}` on HandedActions names the context keys kept, while `own` elsewhere (Menu, FoldMenu, FoldHost.owns) is the view's own `...` menu; one word for two things.
- `src/lib/ui/frame/toolbar/Toolbar.svelte:191-195`: the cut duplicates `FoldRun.svelte:64`, whose head says the fold is written once; a `fit.ts` helper would serve both.
- `src/lib/shell/panes/strip/actions/strip-shape.ts`: the module decides the row's shape and nothing in `actions/` imports it; folders are named for what they hold.

## 4. Behaviour

- `src/lib/ui/tabs/Tabs.svelte:490-493`: `.opener { flex: none; justify-content: flex-end; }` with `.pane { overflow: hidden }` (`PaneView.svelte:493`): in a pane narrower than the strip's own buttons the opener runs past the pane's right edge and the `...` is cut off; at base overflow went to the start and the `...` stayed whole; failure scenario: text scale 1.5, a locked pane at 100 px: opener 111 px, 13 to 16 px of the 33 px `...` outside the pane; scale 1, a pane at 0.1 of a 600 px split: 18 of the `...`'s 22 px cut; verdict: B.2 violated.
- `src/lib/ui/frame/toolbar/Toolbar.svelte:111-124` with `fold.svelte.ts:143-148`: the formless check is per direct child; a box holding one control with an item form and one without is clipped whole and the formless one is neither listed nor named; no wrapper on the tree does this today; failure scenario: a view adds such a wrapper and its second control disappears with no error.
- `src/lib/shell/panes/strip/actions/strip-list.ts:90`: a folded grouped menu becomes a group with a heading and no items, followed by sibling groups; failure scenario: a screen reader on case 4 reads "Filter, group, 0 items" then State and Agent as unrelated groups.
- `src/lib/shell/panes/strip/actions/StripActions.svelte:149`: under `editor_actions: strip` the one `...` keeps the accessible name "Pane" while its list opens with the view's controls and menu; failure scenario: a screen reader user looking for Push hears only "Pane".

## Declined to judge

- `npm run diagrams`: not run, since it rewrites `docs/diagrams/*`; `tests/checks/diagrams` passed.
- Every page case and the visible order, focus, Escape and anchor behaviour: no page was started; each needs the look at landing.
- The render of the 34 views' toolbars under the changed ToolButton (`const {...} = $derived(props)`) and Menu beyond the two named test files: covered only by `npm run test:quick` at landing.
- Whether "More actions" and "Pane" are the right labels: a wording choice for the orchestrator.

Reviewer usage: a421dad562a38dc85, claude-opus-5-5, 272638 tokens, 82 tool uses, 15m 41s.

## Repair round 1, refuted

Run from the worktree root, base 3c88a3602, over 42 files (34 source, test and docs/apps.md, 8 diagram files); the delta read by `diff -u` against `../migration-O205-round-1/` and, for paths outside its `files.txt`, by `git diff 3c88a3602`.

```
$ xargs nice -n 10 npx prettier --check < src.txt        (34 files)
All matched files use Prettier code style!
prettier exit 0
$ grep -E "\.(ts|svelte)$" src.txt | xargs nice -n 10 npx eslint
eslint exit 0
$ LC_ALL=C perl -ne '<the gate of spec.md>' $(cat files.txt)      (all 42)
ascii exit 0
$ nice -n 10 npm run check
COMPLETED 4715 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
$ npm run diagrams
declined (it writes docs/diagrams/*); the 8 diagram files are byte-identical to the round's snapshot, and tests/checks/diagrams passed.
$ TMPDIR= nice -n 10 npx vitest run tests/views/sources/bar-actions.test.ts tests/shell/commands/debug/debug-toolbar.test.ts tests/shell/panes/strip/tab-menu.test.ts tests/shell/panes/strip/app-editor-close.test.ts --maxWorkers 4
 Test Files  4 passed (4)
      Tests  25 passed (25)
$ TMPDIR= nice -n 10 npx vitest run tests/checks/tree tests/checks/source tests/checks/diagrams tests/checks/imports tests/checks/config --testTimeout 0 --hookTimeout 0 --maxWorkers 4
 Test Files  21 passed (21)
      Tests  283 passed | 9 skipped (292)
$ sh utils/unused-exports.sh; diff with ../migration-O205-base/unused-exports.txt
diff exit 1: one line, src/lib/shell/panes/strip/tab-menu.ts to src/lib/shell/panes/strip/tab-menu/tab-menu.ts, the same 15 exports; nothing added
$ sh utils/tree/folder-check.sh
folder-check exit 0
$ ls <dir> | wc -l
strip 10, strip/actions 2, strip/tab-menu 2, ui/frame/toolbar 8, ui/menu 10, ui/tabs 10, ui/controls/tool-button 3
$ wc -l <the 34 files>
every component at or under 520 (Tabs.svelte 520, Repositories.svelte 520), every source file under 880
```

The case runs of round item 10, rerun through Vite's `runnerImport`, match the report group for group and route for route: case 1 and 3 route Push to `tags` and to `remote` apart and Clone to `clone`; case 4 gives a heading-only "Filter" row then State and Agent; case 6 gives no rule and no pane group, and a pick after the view is gone runs nothing; case 8 gives disabled Previous and Next Change and a checked toggle; case 14 gives `controlsFit` false at locked 180 px, 100 px and 200 px at scale 1.5, true at 400 px.

The twelve items: each closed (item 1 for the `...`; see Behaviour 1). The rename of `FoldLine` to `LineForms` answers a name clash with `ui/tree/row/FoldLine.svelte` and is complete. One `git grep` over the base was run outside the allowed git commands; its output is not used.

### Verdicts

- A.1 to A.9, A.6a, B.1, B.3 to B.6: hold (B.6 for the scroll controls and nothing wrapping).
- B.2: partial, Behaviour 1.
- Cases 1, 3, 4, 6, 8, 13: met by the case runs. Cases 5, 7, 9 to 12, 15 to 17: met by reading. Case 2: met except at 120 px, Behaviour 1. Case 14: partial, Behaviour 1. Every page case still owes its look.

### Findings

- Behaviour 1. `src/lib/ui/tabs/Tabs.svelte:488-497`: `.opener { flex: 0 1 auto; min-width: 0; overflow: hidden; justify-content: flex-end; }` with `.tabs { flex: 1 1 var(--tabs-least); min-width: 0; }`; the opener and the tabs share the lacking width in proportion to their bases, so the opener cuts the lock or Split Right from a line narrower than `--tabs-least` plus the buttons, long before the line is narrower than the buttons; B.2 and B.6 have the tabs shrink first; failure scenario: a 130 px pane shows a 91 px tab beside a Split Right sliced by 9 of its 22 px, a locked 180 px pane a lock with its left 3 px gone; verdict: B.2 partial, cases 2 and 14 partial.
- Standards 1. `src/lib/shell/panes/strip/tab-menu/tab-menu-state.svelte.ts:4` (91 columns, the next word fits) and `src/lib/views/sources/document/Document.svelte:45`: comment paragraphs the step edited are not rewrapped at 100 columns (rules file, comments); failure scenario: ragged paragraphs the comment-width check does not catch.

### Declined to judge

- `npm run diagrams`: writes files; the diagram check passed.
- Every page case, Behaviour 1's pixel values, focus order, Escape, the Focus filter's anchor and a screen reader's reading of case 4: need the look.
- The report's reason that `void folds.lines;` is refused by lint, and that `npx tsx -e` fails on rune modules: not rerun.
- Whether the tabs or the buttons give way first in Behaviour 1's band: a design call.

Reviewer usage (over round 1): abccf27e484c3831c, claude-opus-5-5, 250314 tokens, 68 tool uses, 11m 32s.

## Closed

- Behaviour 1 (over round 1): fixed at landing on main, small and inside B.2 and B.6: the tabs give way before the opener, which cuts its start only once the tabs are at their floor.
- Standards 1 (over round 1): fixed at landing on main, the two comment paragraphs rewrapped at 100 columns.
