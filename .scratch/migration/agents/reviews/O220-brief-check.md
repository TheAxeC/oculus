# Step O220 brief check (on main at abdeb221d)

The report of the fresh agent of the `spec` skill's "Steps / The brief check", on `agents/briefs/O220.md`. Main's head is `abdeb221d` (`git log --oneline -3`: `abdeb221d Stop O220 at its brief on where the diff choices are kept`, `7b55fa2df Record O218's Notes look and raise open item 879`). `git show --stat HEAD` touches only `.scratch/migration/orchestrator-state.md` and `plan.md`, so the source the brief read at 7b55fa2df is unchanged. `git status --short` shows `plan.md` and the state file modified and the brief untracked. Rulings 879 and 880 and the five-change O220 line exist only in the working copy: `git show HEAD:.scratch/migration/plan.md | grep -c "^- Open item 879 (2026-12-14): (b)\|^- Open item 880 (2026-12-14): (a)"` prints `0`. Line numbers below are from the tree as it stands.

## 1. Names

- `GroupedSession.kind`, `'kind'` in `PlacedSession`, the copy at `model-sessions.ts:322`. Command: `grep -rn "'observed'\|\"observed\"\|kind: 'attached'\|\"attached\"" src tests config docs --exclude=local.yml`. Hits: `group.ts:132`, `detail-facts.ts:125`, `tests/fixtures/sessions-fixture.ts:74`. All three are in the paths. I also ran `for f in $(grep -rl "GroupedSession\|PlacedSession" src tests); do grep -Hn "\bkind\b" $f; done`. It finds no other reader of a grouped session's `kind`: the other hits are hook events, terminals and timeline kinds. "observed session" at `src/lib/server/machine/pty/routes.ts:13` and `src/lib/state/sessions/terminals.svelte.ts:536` is a separate term and stays true.
- `attachedIds`. Command: `grep -rn "attachedIds" src tests config --exclude=local.yml`. Hits: `index.ts:28,78` and `group.ts:61,65,75,81,421,423`, all in the paths. `group()` has one caller, `index.ts:74`. It passes `overridesPath` as the fifth positional argument, so dropping the fourth parameter must change that call in the same edit. Both files are in the paths.
- `kind_observed`, `f_kind`. Command: `grep -rn "kind_observed\|f_kind\|attachedIds\|attached when oculus\|observed (read-only)" src tests config docs README.md --exclude=local.yml`. Hits are only in paths: `detail-facts.ts:125,133`, `session-detail.yml:24`, `terminal.yml:23`, `index.ts`, `group.ts`. `grep -n -i "attached\|observed\|kind row\|runs in" docs/HELP.md docs/data-map.md README.md` finds nothing about the Details row.
- `NARROW`, `renderSideBySideInlineBreakpoint`, `useInlineViewWhenSpaceIsLimited`. Command: `grep -rn "NARROW\|narrowWatch\|renderSideBySideInlineBreakpoint\|useInlineViewWhenSpaceIsLimited\|ignoreTrimWhitespace" src tests docs README.md config --exclude=local.yml`. The diff hits are in the paths: `narrow.ts:2,13,41` and `DiffEditor.svelte:12,87,224-226,272`. The other hits are separate constants: `state/system/config/view/contents.ts:7` (`NARROW = 700`), `LIST_NARROW`, `NARROWEST`, and `NARROWER` in `grid-size.test.ts`. The `DiffEditor.svelte:185` doc comment ("which is inline whenever the width is narrow") is in the paths and becomes false.
- `DiffView`, `DiffMode`, `diffViewOf`. Command: `grep -rn "diffViewOf\|DiffView\b\|DiffMode" src tests` (outside `diff-view.ts`). Hits: `Diff.svelte:86,168` and `DiffSection.svelte:80,100`, both in the paths.
- `EditorOptions` (the configured type, `data/helpers/editor/editor.ts:42`). Command: `grep -rn "EditorOptions\b" src tests`. It is built only at `editor-options.ts:166` (in the paths). It is read, not built, at `state/sessions/source/file-settings.svelte.ts:22,50,86` (a spread, so new fields flow through) and aliased at `state/workbench/navigation/editor-text.ts:16,27,102`. Adding the fields makes none of them false. `ui/controls/editor/options.ts:38` is a different type with the same name and is not changed.
- `UiStore`. Command: `grep -rn "UiStore\b" src tests`. Hits: `shell/keys/palette-open.ts:24,31`, `shell/keys/workbench-keys.svelte.ts:16,42`, `state/workbench/palette-source.svelte.ts:23,35`, `layout/access.ts:9,47`, `layout/tabs/terminal-host.ts:17,33`, `layout.svelte.ts:42,311`, `client/shapes/client-state.ts:68,105`, `tests/state/workbench/options-pages.test.ts:38,57`. Each is a type use, a `Pick<>`, or `createUi()`. No test builds a full `UiStore` literal: `grep -rn "suggestDetails" tests` finds nothing. Adding members makes none false.
- The diff "draws git's line changes" (item 4 changes this whenever the whitespace item is unticked). Command: `grep -rn "git's changes\|git's line changes\|git's own changes\|git's hunk\|git's for a file" src docs README.md`. Hits outside the paths that become false while the item is unticked:
  - `src/lib/ui/controls/editor/diff/read.ts:2-3`: "the line changes of the diff it drew (git's where the editor was handed them, diff/git-provider.ts, else Monaco's own)".
  - `src/lib/ui/controls/editor/kit/load.ts:55-57`: "the one that gives a diff editor git's line changes for a file that carries them".
  - `src/lib/state/sources/repositories/diff/diff-hunks.ts:1-5`: "for a file a git diff was read for, git's own changes ... which the editor draws ... so a block staged is the hunk `git add -p` offers".
  - `src/lib/views/sources/repositories/diff/hunk-acts.svelte.ts:36-38`: "`drawnChanges` ... git's for a file the server read a git diff of, so a whole block's patch is git's hunk, else Monaco's".
  - `src/lib/views/sources/repositories/diff/HunkBar.svelte:2-3`: "git's hunk head". This one is borderline, since the head is computed by `hunkHead` either way.
  - `src/lib/state/sources/repositories/diff/diff-patch.ts:13` ("where the pane drew them") and `src/monaco-modules.d.ts:6` stay true.
  - Verify item 8's grep (`attachedIds\|kind_observed\|observed\|NARROW\|900\|useInlineViewWhenSpaceIsLimited\|ignoreTrimWhitespace\|leaving the input\|f_kind`) matches none of these lines.
- The guaranteed entry G33, outside the paths. Command: `grep -n "G33\." -A3 .scratch/migration/agents/guarded.md`. It reads: "a block of the diff pane is git's hunk of its file, so Stage Block, Unstage Block and Revert Block change exactly that hunk". With the whitespace item unticked, the brief's item 4 and Decision 2 make a block Monaco's own hunk, so G33's text becomes false in that state. `guarded.md` is the plan's file, and a change to an entry is Axel's.
- `NameInput` leave rule. `grep -rln "NameField" src` finds `TreeItem.svelte`, `NameInput.svelte`, `DetailsBody.svelte`, `SessionWorkspace.svelte`, `debug/sections/Variables.svelte`, `debug/sections/Breakpoints.svelte` and `debug/sections/Watch.svelte`. The brief names three of the five other boxes and omits Breakpoints and Watch. NameField stays unchanged, so nothing there becomes false. `grep -rln "RootedTree" src` and `grep -rln "ProjectTree" src`: `NameInput` is drawn by `Tree.svelte`, which `RootedTree.svelte` draws, and `ProjectTree.svelte` draws that tree for `Files.svelte` and also `views/shared/card/CardDocs.svelte`. So the new rule also reaches the rename box of a project card's documents tree, which the brief and ruling 879 do not name.

Findings:
- N1. Five comments outside the paths become false while the whitespace item is unticked: `read.ts:2-3`, `kit/load.ts:55-57`, `diff-hunks.ts:1-5`, `hunk-acts.svelte.ts:36-38` and, borderline, `HunkBar.svelte:2-3`. None is in "Paths this step writes", and verify item 8's grep does not find them.
- N2. G33 in `agents/guarded.md` ("a block of the diff pane is git's hunk of its file") becomes false under Decision 2 while the item is unticked. That needs Axel's word on the entry. It is a clash between ruling 878's item as the brief builds it and a guaranteed entry.
- N3. The brief's list of other NameField boxes misses `Breakpoints.svelte` and `Watch.svelte`.
- N4. The rule change reaches the CardDocs tree (`ProjectTree` to `RootedTree` to `Tree` to `NameInput`), which neither the brief nor ruling 879 names. Decision 5's reason ("the other three boxes are outside ruling 879") would equally exclude that box.

## 2. The step line

The O220 line (working-copy `plan.md`, "O220 five changes in one step") and the approved screen list, part by part:
- (1) The Kind row says where the session runs (terminal name or "Outside oculus"): item 1.
- (1) The unused attached/observed path removed: item 2.
- (2) The chosen layout drawn at any width, the tick showing the layout drawn, the 900 px breakpoint removed, the narrow gutters under 400 px kept: item 3.
- (3) A new diff tab opens in the layout last chosen, side by side until Inline View is chosen once, never inline by default: item 6.
- (4) "Show Leading/Trailing Whitespace Differences", ticked by default, hiding start and end space changes when unticked, remembered for new tabs: items 4 and 6.
- (4) Kept as two settings in Source editor, true by default, written by the menu items as `editor.suggest_details` is: item 5.
- (5) Rename box rule (Files view and Notes): item 7.
- Screen list, Session Details ("kind" relabelled "runs in", the terminal's name "as its tab shows it (for example `0e56d5-shell`)" or "Outside oculus"): item 1, with Decision 1. See finding S1.
- Screen list, the `...` menu order "Inline View", whitespace item, "Refresh": item 4.
- Screen list, "Inline View, ticked exactly when the diff is drawn in one column, unticked two columns side by side at any width": item 3. See finding S2.
- Screen list, "Under 400 px the line-number columns still narrow": item 3.
- Screen list, "Model: VS Code's diff editor with 'use inline view when space is limited' off": no requirement covers how the model treats tabs already open. See finding S3.

Findings:
- S1. "As its tab shows it" and the example `0e56d5-shell` do not agree with each other on the tree, and Decision 1 takes a user-visible choice. The reason it gives is wrong.
  - A Terminal tab's label is `terminalChoices`'s name, not `terminalTabTitle`. `src/lib/views/sessions/terminal/Terminal.svelte:60-63` says: "The tab's label is the one name the shown terminal's row shows (state/sessions/folds.ts `terminalChoices`: the title the reader gave it, else its session's title for an agent, else its folder's name for a shell ...)". `terminal-lists.ts:11-15` agrees.
  - So "as its tab shows it" gives the session's own title for an agent terminal, which repeats the title row, and the folder name for a shell. No tab shows `0e56d5-shell`.
  - `0e56d5-shell` is `terminalLabel`, which the Sessions view's Terminals rows draw (`views/sessions/session-list/TerminalRows.svelte:65`).
  - `terminalTabTitle` (`terminal-lists.ts:92-101`) is used only for the first title at `adopt` (`terminals.svelte.ts:802`). Decision 1's claim that the tab title "would read 'Claude' for every agent terminal" is therefore not what the tab shows.
  - Choosing `terminalLabel` follows the example and the Terminals list. It does not follow the words "as its tab shows it". That is a visible value Axel owns.
- S2. "Unticked two columns side by side at any width" and "ticked exactly when drawn in one column" cannot both hold under 400 px with `narrowWatch` as it is.
  - `narrow.ts` sets `compactMode: true` at and under TIGHT.
  - Monaco 0.57.0's `diffEditorOptions.js:42-50` draws inline whenever `compactMode` holds and `shouldRenderInlineViewInSmartMode` holds: `if (this.compactMode.read(reader)) { if (this.shouldRenderInlineViewInSmartMode.read(reader)) { return false; } }`. Smart mode means a diff of only insertions or deletions (`isSimpleDiff`, lines 144-152).
  - This happens whatever `renderSideBySide` and `useInlineViewWhenSpaceIsLimited` say.
  - Item 3 ("the gutters still narrow at and under TIGHT ... in either layout") does not tell the builder to keep `compactMode` off in the side-by-side layout. `hideOriginalLineNumbers` would give inline its one column of numbers without that switch.
- S3. Decision 3 (each open tab keeps its own layout; the setting decides only a tab with none) is a visible choice the screen list does not make. The named model behaves differently: VS Code's `diffEditor.renderSideBySide` is one setting that every open diff editor follows. That claim is not verified here, since I ran no VS Code. Ruling 877 and the screen list speak only of a new tab.

## 3. Premises

- Rulings and screen list. `grep -n "^- Open item 87[3-9]\|^- Open item 880\|^- O220 screen list" .scratch/migration/plan.md` prints lines 4009-4017 and `4019:- O220 screen list (2026-12-14): approved as given (the user).` The file moved while I read it: ruling 881 was added at 4018. This matches, but rulings 879 and 880 are uncommitted (see the heading).
  - The approved screen list (`plan.md:4019-4021`) has two bullets: Session Details and Repositories diff.
  - The brief calls its four bullets "The screen list Axel approved, word for word". Bullets 3 ("Ruling 880 (a): ... in the Source editor section of Settings ... as `editor.suggest_details` is written") and 4 ("Ruling 879 (b): ...") are rulings, and bullet 3 paraphrases. Ruling 880 at `plan.md:4017` reads: "The remembered diff choices are two settings, `editor.diff_side_by_side` and `editor.diff_show_trim_whitespace`, true by default, written by the menu items".
- `ls docs/adr` prints `ls: docs/adr: No such file or directory`. This matches.
- Kind row. `grep -n "sessionFacts\|const kind\|fact('kind'" detail-facts.ts` prints `123:function sessionFacts`, `124:    const kind =`, `133:        fact('kind', t('sessions.f_kind'), kind),`, and the ternary is at 125. The brief says `sessionFacts` (line 122), "lines 123-124" and "line 131". The content matches; the lines are off by one to two. `DetailsBody.svelte:86-91` matches. `session-detail.yml:24` `f_kind: kind` and `terminal.yml:23` `kind_observed: '{0} (read-only)'` match.
- Attached path. Lines `model-sessions.ts:226-227,269,322`, `group.ts:61,75,132,421`, `index.ts:28,78` and `sessions-fixture.ts:74` match. The brief says "`grep -rn "session\.kind" src` finds only detail-facts.ts:124". The command prints two hits, `model-sessions.ts:322` and `detail-facts.ts:125`. The first is the copy the brief names separately.
- Terminal. `session-link.ts:44`, `open-session.ts:106` and `TranscriptBody.svelte:91` match. `terminal-lists.ts:68` matches, and so does `pty/sessions.ts:452` (`name: named === '' ? id : named,`). `TerminalRows.svelte:65` matches; it sits at `src/lib/views/sessions/session-list/`.
- Diff layout. `DiffEditor.svelte:223-226,186`, `read.ts:13`, `narrow.ts:12-13` (`NARROW = 900`) and `TIGHT = 400` match. `diffEditor.js:33-34` prints `renderSideBySideInlineBreakpoint: 900, useInlineViewWhenSpaceIsLimited: true,`, which matches (monaco-editor 0.57.0). The premise leaves out the `compactMode` smart-inline rule above (S2).
- Tab layout state. `diff-view.ts` is 216 lines, `DiffView.mode` is at 23, `diffViewShape` at 32, and the default `mode: 'side'` at 46. These match. `Diff.svelte:373-377`, `DiffBar.svelte:51-52`, `repositories.yml:84` and `DiffSection.svelte:100,248,440` match. `grep -rn "createDiffEditor" src` finds only `DiffEditor.svelte:219`.
- Whitespace. `parse.ts:486` `PANE_DIFF = ['--no-color', '--no-ext-diff', '--no-textconv', '-U0']` and `git-provider.ts:289` match.
- Setting. `behavior.yml:937-941`, `defaults/behavior.yml:418,427`, `editor-options.ts:176`, `editor.ts:50`, `ui.svelte.ts:404-414,493-500` (612 lines), `Editor.svelte:347` and `Merge.svelte:236` match.
- Rename box. `Tree.svelte:356`, `NameField.svelte:83` `onblur={() => onleave(box?.value ?? '')}`, the `NameInput.svelte:10` head comment and `O218-landing.md:66` "The Notes look" match. "RootedTree.svelte" is at `src/lib/views/shared/explorer/RootedTree.svelte`, and the list of NameField users is incomplete (N3).
- Tests and limits.
  - "Component tests mount Svelte components under jsdom (`tests/ui/tree/list/virtual-rows.client.test.ts`)" does not match. `vite.config.ts:507-545` defines three projects: `unit` (node, server Svelte), `dom` (`environment: 'jsdom'`, `*.dom.test.ts`, with no `resolve.conditions: ['browser']`, so Svelte resolves to its server build), and `client` (`environment: './tests/ui/frame/client-runtime.ts'`, browser Svelte, no DOM). `virtual-rows.client.test.ts` mounts on the hand-made document of `tests/ui/tree/list/mini-dom.ts` (`documentGlobals()`), not jsdom. `find tests -name "*.dom.test.ts"` prints only `tests/ui/html.dom.test.ts`.
  - `for n in narrowWatch NARROW diffViewOf ignoreTrimWhitespace NameInput attachedIds kind_observed ...; grep -rln` over tests finds only `grid-size.test.ts` for NARROW, which is `NARROWER`. This matches.
  - "`size.test.ts` holds a component to 540 lines and any other file to 880" does not match. `size.test.ts:29-30` prints `const LINES = 900;` and `const COMPONENT = 540;`. The rules file ("What every package obeys") says a source file stays at or under 880 and a component at or under 520, and a file that would pass them is split. The brief's "540 lines for a component" contradicts that.
  - `wc -l` gives `DiffEditor.svelte` 520, `Diff.svelte` 519 and `DiffSection.svelte` 520. They match the brief, and all three sit at the rules file's 520 line.

Findings:
- P1. The jsdom premise is wrong, as described above. No project gives jsdom and browser-resolved Svelte together.
- P2. The size premise is wrong: 900, not 880. The brief's item 7 tail ("540 lines for a component") contradicts the rules file's 520, and the three diff components are already at 519-520.
- P3. The `detail-facts.ts` line numbers are off: `sessionFacts` is at 123, the kind is at 124-125, and `fact('kind'...)` is at 133.
- P4. "Word for word" is false for the screen list's bullets 3 and 4, which are rulings and are not part of the approved list.
- P5. The premise "Under 400 px ... in either layout" leaves out Monaco's `compactMode` smart inline (S2).
- P6. Rulings 879 and 880 and the five-change line are in the working copy only. Main's head holds the four-change line.

## 4. Cases and checks

- Cases 1-9 and 11 are "runs the report quotes ... on a scratch server of the worktree". This breaks the rules file, "What every package obeys": "A builder runs no page: it starts no scratch oculus for a browser and drives no headless browser, whatever a brief says. A case that only a page shows is checked by reading and by the unit-level runs that reach it, and its row in the report names the look on landing as its proof." The same holds for "The builder's first task ... the first run of every case above on the unchanged tree" and for verify 9 where those cases are concerned.
- "Tests this brief calls for" asks for three tests: a mounted `NameInput` test, a `git-provider.ts` test, and `diffViewOf`/`readEditorOptions`. Against the rules file:
  - "A test exists only as the test of one entry of `agents/guarded.md` ... A step that needs a new entry stops and asks Axel for it, and writes no test until he has ruled."
  - `grep -n "git-provider\|diff-view\|diffViewOf\|editor-options\|readEditorOptions\|NameInput\|name-input\|explorer/tree" guarded.md` finds only `dragging.svelte.ts` (line 277).
  - `readEditorOptions` falls under G13 ("the config readers under `src/lib/data/sources/config/`"). Its existing test is `tests/checks/config/setting-findings.test.ts:153-163`, so case 15 can be a row there. The brief does not name G13.
  - `NameInput`, `git-provider.ts` and `diffViewOf` have no entry. Their tests need new entries and so Axel's ruling first.
- The `NameInput` test "under jsdom" driving "the blur, the press, the window focus and the unmount" is a DOM behaviour. The rules file says "A behaviour that needs a DOM (a press, a focus, an effect) is seen at the look on landing" and "An effect's timing (what runs in a teardown or a flush) is tested in a file named `*.client.test.ts`, which runs in Svelte's client runtime with no DOM ...; every other behaviour that needs a DOM stays with the look."
- Case 24 asks the builder to check the session title box, the workspace name box and a debug variable's box. These are places the step does not change, since NameField is untouched.
- The "Read" list leaves out files the work needs: `agents/guarded.md`, `vite.config.ts:507-545`, `tests/ui/tree/list/mini-dom.ts`, `diff-hunks.ts`, `hunk-acts.svelte.ts`, `kit/load.ts:50-60` and `ui/tree/list/VirtualRows.svelte:20-27`. The spec's "Read first" 2 lets the builder read only the listed files.
- "A new helper beside a file above". `git ls-files <dir> | cut -d/ -f1 | sort -u | wc -l` gives `src/lib/views/sources/repositories/diff` 10 and `src/lib/views/shared/explorer/tree` 10. A helper split out of `Diff.svelte` or `DiffSection.svelte` (519 and 520 lines) cannot sit beside them under the ten-item folder rule.

Findings:
- C1. Cases 1-9 and 11, the first-run instruction and verify 9 ask the builder to run a scratch server, which the rules file forbids "whatever a brief says". These cases are proved at the look.
- C2. The three tests the brief calls for have no `guarded.md` entry, except `readEditorOptions` under G13, which the brief does not name. The rules file makes a new entry a stop for Axel.
- C3. The mounted `NameInput` test is a DOM-behaviour test, which the rules file sends to the look. Only the teardown timing fits a `*.client.test.ts`.
- C4. Case 24 checks places the step does not change.
- C5. The read list leaves out files the work needs, as listed above.
- C6. The helper placement clashes with the folder limit in two folders already at 10.

## 5. The question

The goal here is O220's share of the plan's goal: the five changes as ruled and as the approved screen list draws them.

- Cases 1-4: no for the brief's reading. Yes against the ruled words: they expect `terminalLabel` values, so they pass while the row disagrees with "as its tab shows it" (S1).
- Case 5: no.
- Case 6: no. The grep fails while any of the names remains.
- Cases 7 and 8: no.
- Case 9: yes. It names no file, and Monaco's compact smart inline switches only a diff of pure insertions or deletions. A file with a changed line passes "side by side at 350 px" while a pure-insertion file is drawn inline (S2).
- Case 10: no.
- Case 11: no.
- Case 12: no.
- Case 13: no.
- Case 14: no.
- Case 15: no.
- Cases 16-23 as a jsdom test: yes, as follows.
  - jsdom 30.1.1 fires no blur when a focused element is removed. `Node-impl.js:490-495` says "Removal does not run unfocusing steps or fire blur/change events".
  - jsdom's `hasFocus()` is `return Boolean(this._lastFocusedElement);` (`Document-impl.js:424-425`), so a window losing focus cannot be represented.
  - A jsdom mousedown does not move the focus.
  - The test therefore drives hand-dispatched events and can pass while the browser order sends the rename.
  - Case 19 in particular is the O218 failure (a blur reaching the still-attached listener during removal), which jsdom does not reproduce.
- Case 24: no.
- The `git-provider.ts` test: yes. It passes while `DiffEditor` never hands `ignoreTrimWhitespace: true` (the wiring), which only case 12 at the look shows.
- The `diffViewOf` test: yes. It passes while `Diff.svelte` never consults the setting for a tab without a layout.
- The check of item 6's "a tab already open keeps what it shows": yes. No case covers a second tab that is open but has never written its state.
  - `diffViewOf` (`diff-view.ts:45-50`) defaults a missing state.
  - Every `keep` (`Diff.svelte:311-312`, `setInstanceState(instance.id, { ...view, ...part })`) writes `mode`. So a tab opened and never kept follows the setting live and redraws when another tab toggles.
- The check of item 8 (verify grep 8): yes. It does not find the comments listed in N1.
- The check on the step line (the look at landing against the screen list): no.

Findings:
- Q1. Case 9 can pass with S2 unfixed. It needs a file whose diff is only an insertion or a deletion.
- Q2. The jsdom `NameInput` test can pass while cases 18-21 still send a rename in the browser.
- Q3. The provider and `diffViewOf` tests can pass without the wiring.
- Q4. No case covers "a tab already open keeps what it shows" for a tab with no saved state.
- Q5. Verify grep 8 cannot reach the item-4 comments of N1.

## 6. Implied inputs

This is a code step. The inputs below are absent from "Cases"; each has its expected result.

- I1. A press into a frame of `src/lib/shell/frames/FrameLayer.svelte:238,261,271` (an app view or web page `<iframe>`) while a rename box is open.
  - Expected: accepted, since ruling 879 says a press elsewhere in the page accepts.
  - A window `blur` listener fires on focus moving into an iframe, so code that reads "window lost focus" from that event would cancel. `document.hasFocus()` would stay true in Chromium; that is not verified here, since I ran no browser.
- I2. A press elsewhere while the box's row is scrolled out of the virtual list's window.
  - `VirtualRows.svelte:25-27` says "The rows the tree keeps (`nav.kept`: the row holding its stop and the row the focus is in) ... stay drawn wherever the list is scrolled".
  - Once the press moves the focus and the cursor, the rename row can be undrawn before a deferred decision, which a "torn down means row gone" rule would read as a cancel.
  - Expected: accepted. The decision must read whether the row is still in the tree's rows, not whether the component lives.
- I3. A leave with no press in progress, where the row goes while the box has focus: the file deleted on disk, the tree re-read, a toolbar control that keeps focus.
  - Svelte 5.57.1's `destroy_effect` removes the DOM (`effects.js:526`, `remove_effect_dom`) before teardowns (`effects.js:542`, `execute_effect_teardown`). A blur fired by removal therefore reaches the still-attached `onblur` before `NameInput`'s own teardown.
  - Item 7 defers the decision only "once the press that took the focus is over". A blur with no press would be decided at once and accept. That matches what O218's look saw: `O218-landing.md:68`, "a rename request to `renamed-y.md` was sent for the missing file".
  - Expected: cancelled. The rule must defer every leave past the teardown.
- I4. Tab (keyboard) out of the box, with the window keeping focus. Ruling 879 is silent. The expected result must be stated: as today (accept), or cancel.
- I5. A right-click on the box, opening its own text menu (`TextBoxMenu.svelte`), then Paste. Expected: the box stays open. A deferred-leave rule must not end it.
- I6. A new presentation's title box (`row.editing === 'title'`, `NameInput.svelte:69-70`), with the window then losing focus. Expected: cancelled, so no presentation is made.
- I7. A tree re-read that keeps the rename row (another file in the folder changes). Expected: the box stays with the typed text. A teardown-cancel would cancel it if the row were redrawn.
- I8. Whitespace unticked in a staged diff: Unstage Block, and Revert Block in a worktree diff. Expected: each acts on the drawn line alone, the whitespace-only change left. Case 13 covers only Stage, and G33 is the entry these fall under (N2).
- I9. A file whose only changes are leading or trailing spaces, unticked. Expected: drawn with no change, no hunk bar, previous and next change skipping it, and the pane's change count 0 for it.
- I10. A second diff tab open with no saved state while the first toggles Inline View. Expected per item 6: it keeps what it shows (Q4).
- I11. Inline View chosen while the setting write is refused (a behavior file a key of which does not read, G3), or the setting changed by hand in Settings while tabs are open. Expected: the tab's own state switches, and what the tick and a new tab show is stated.
- I12. An ended session whose terminal is still listed (matched by `resumes`), and a by-hand terminal taken in by Attach to Session (`docs/HELP.md:266`). Expected: the label stated for each.

Findings: I1-I12, missing from "Cases". I1-I3 and I8 are the ones whose wrong answer sends a rename the reader did not confirm, or changes the index or worktree beyond the drawn block.

## 7. ADRs

- `ls docs/adr` prints `ls: docs/adr: No such file or directory`.
- `grep -n "adr" .scratch/migration/orchestrator-state.md` over the configuration block (lines 1-30) finds no `adr` key.
- `find . -path ./node_modules -prune -o -type d -name adr -print` prints nothing.

No record. Findings: none.

## 8. Dictated text

- "runs in" (the row label). `grep -n 'runs in' O220.md` gives lines 12, 29, 123 and 185. Holds: ASCII and lowercase like the other labels (`session-detail.yml:19-31`). The words are fixed by the approved screen list.
- "Outside oculus". `grep -n '"Outside oculus"' O220.md` gives lines 12, 29, 47 and 49. Holds, and is fixed by the screen list.
- "Show Leading/Trailing Whitespace Differences". `grep -n "Show Leading/Trailing Whitespace Differences" O220.md` gives lines 13 and 32. Holds: ASCII and title case like "Inline View". The words are fixed by ruling 878 and the screen list.
- "Inline View" and "Refresh" (existing catalog words). `grep -n '"Inline View"' O220.md` gives line 32. Holds.
- `editor.diff_side_by_side`, `editor.diff_show_trim_whitespace` (keys). `grep -n "diff_side_by_side\|diff_show_trim_whitespace" O220.md`. Hold, and are fixed by ruling 880.
- `diff_side_by_side: true`, `diff_show_trim_whitespace: true` (code lines under `editor:`). `grep -n "diff_side_by_side: true" O220.md` gives line 33. Hold: same form as `suggest_details: true`, `defaults/behavior.yml:427`.
- `diffSideBySide`, `diffShowTrimWhitespace` (fields). `grep -n "diffSideBySide" O220.md` gives lines 33 and 128. Hold.
- `LC_ALL=C grep -n '[^ -~]' O220.md` prints nothing.

The help sentences and the head comment are described, not dictated. Findings: none.

## Declined to judge

- Whether Chromium (and so the Electron app) fires `blur` on a focused input when it is removed, and whether `document.hasFocus()` is already false during the element blur that window deactivation causes, and true while focus is in a child iframe. These are browser facts that a read and a rerun here cannot settle: the brief check runs no page. The O218 look's result is consistent with a blur on removal.
- Whether S1, S3 and N2 are stops. Each is a choice Axel sees or an entry he owns, so they are for the session to raise.
- Whether VS Code's `diffEditor.renderSideBySide` redraws every open diff editor when toggled (S3). No VS Code was run.
- How the Settings view draws the two new toggles. It is generic over `config/options/behavior.yml`, and I did not read it.

Agent usage: ad542068b4bfa3229, claude-opus-5-5, 257379 tokens, 97 tool uses, 11m 22s.


## Closed

Raised as open item 882 and ruled 2026-12-14, every recommendation; the brief rewritten under the ruling:
- S1: "What to build" 1 and "What is on the tree" give the value as the Terminals list's name (`terminalLabel`), by ruling 882 (1) (a).
- S3 and I10, I11: item 6 makes every open diff tab follow the two settings at once and removes `DiffView.mode`; cases 11, 12 and 16, by ruling 882 (2) (a).
- N2 and I8: item 4 and item 8's G33 rows make Stage, Unstage and Revert Block act on the block drawn; case 14, by ruling 882 (3) (a); the orchestrator rewords G33 at landing.
- C2 and C3: item 8 names the tests under G166 (new, the leave and teardown timing as a client test of a helper with no DOM), G13 and G33, by ruling 882 (4) (a); every DOM behaviour stays with the look.
- I4: Tab accepts (item 7, case 26), by ruling 882 (5) (a).
- N4: the project card's documents tree is named in item 7 and the rename cases, by ruling 882 (6) (a).

Closed by a change to the brief:
- N1 and Q5: the five comments are in the paths and in item 4, and verify 8 greps their words.
- N3: `Breakpoints.svelte` and `Watch.svelte` named with the other `NameField` users.
- P1: the test projects given as `vite.config.ts` defines them; no jsdom test.
- P2: the limits 880 and 520 as the rules file gives them, and a split before a component passes 520.
- P3: the `detail-facts.ts` line numbers corrected (123, 124-125, 133).
- P4: only the approved screen list is quoted word for word; the rulings are quoted from `plan.md` under their own heading.
- P5 and S2: item 3 keeps `compactMode` off in the side by side layout; case 10 checks a pure-insertion file.
- P6: rulings 879, 880 and 882 are committed in `plan.md` (commit 1f17256f0 and the preparation commit).
- C1: no scratch server; the page cases are checked by reading and unit-level runs, their proof the look.
- C4: the case on boxes the step does not change is dropped.
- C5: the read list widened (guarded.md, vite.config.ts, mini-dom.ts, diff-hunks.ts, diff-patch.ts, hunk-acts.svelte.ts, HunkBar.svelte, kit/load.ts, VirtualRows.svelte, the Monaco options file, ProjectTree.svelte, CardDocs.svelte).
- C6: the rename helper goes in a new folder `tree/naming/` with `NameInput.svelte`; a diff split makes room by a subfolder.
- Q1: case 10 uses a file whose diff is only an insertion.
- Q2 and Q3: the DOM wiring is proved at the look; the tests are the helper's timing and the provider's choice as rows of their entries.
- Q4: no longer applies, since no tab keeps its own state (ruling 882 (2) (a)); case 11 checks a second open tab follows.
- I1, I2, I3, I5, I6, I7, I9, I12: item 7's rule and cases 6, 13, 21, 27 to 31.
