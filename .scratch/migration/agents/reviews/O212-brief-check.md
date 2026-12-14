# Brief check of O212 (brief `.scratch/migration/agents/briefs/O212.md`, main at 33c6660f3)

`git log --oneline -1` prints `33c6660f3 Add folder arrows to the Files view and a fixed order to the Sessions view`. `git status --short` shows only the uncommitted O212 plan line, the state file and the untracked brief. `.scratch/migration/plan.md` has no "Goal" section: `grep -n "^## \|^# " .scratch/migration/plan.md` prints only `# Plan: migration`, `## Steps, in execution order`, `## Could run in parallel`, `## Rulings`, `## Agents` and `## Blocked, and by what`. The goal used below is therefore the one in this check's own brief: at one depth of a tree, a file's icon and a folder's icon sit in one box with the same gap to the name, so icons and names line up, in every tree that draws both. I read the step line (plan.md:1846), ruling "Open item 838" (plan.md:3933) and spec.md in full.

The most important findings:
- Case 7 fails by reading, before the change and after it. The fix would have to go into TreeItem, which item 4 forbids.
- The "When the part is done" paragraph contradicts case 3.
- `text-align: center` does not centre a Seti character, because every Seti character is wider than the box.
- The brief has no screen list.
- Verify item 5 runs the whole check suite under another name.
- The step line asks the look to cover every other tree that draws `FileIcon`, and no case does.

## Names

Command: `git grep -n "file-icon" -- src tests config docs README.md ':!config/local.yml'`. Every hit of the class `.file-icon` and of `data-file-icon` is in `src/lib/ui/display/FileIcon.svelte`, which the step writes. The other hits are the command name `file-icons` and the setting `file-icon-theme`, which the step does not change. No hit outside the write list is made false.

Command: `git grep -n "2px \* var(--text-scale" -- src`. The 2 px margin exists only at `FileIcon.svelte:74`, which is in the write list. The token lines `tokens.css:219-220` (`--tab-action-pad`, `--tab-action-gap`) are other names and are not affected.

Command: `git grep -n "FileIcon\b\|FileIcon.svelte\|RowIcon" -- src tests config docs README.md ':!config/local.yml'`. Hits outside the write list:
- `src/lib/shell/keys/PaletteRow.svelte:40,67`. Call site only. Not made false, because item 1 keeps the 2 px outside trees.
- `src/lib/ui/tabs/TabFace.svelte:37,126`, and its head comment at :12 ("draws the file's icon before its label, the one the Files tree draws for that file"). Still true.
- `src/lib/views/sources/repositories/diff/FileHeader.svelte:17,75`, and its head comment at :4 ("the file's Seti icon"). Still true.
- `src/lib/themes/tokens.css:120` ("ui/display/FileIcon.svelte reads the token named for a file's colour"). Still true.
- `src/lib/ui/display/icon-theme/held.svelte.ts:8`. Still true.
- `src/lib/ui/tabs/tab-strip.ts:14`. Still true.
- `src/lib/ui/tree/item-props.ts:34` ("drawn before the name as its Seti icon (display/FileIcon)"). Still true. It is imprecise under an app icon theme, but that predates the step and the change does not make it false.
- `src/lib/ui/tree/TreeItem.svelte:61,154` (RowIcon import and use) and its head comment at :4 ("a glyph or a file's Seti icon"). Still true.
- `tests`: no hit. Command: `git grep -n -i "seti\|data-file-icon\|RowIcon\|TreeItem" -- tests` finds no test of these components.

Command: `git grep -n "\-\-icon-box\|--tree-font:\|--tree-row:" -- src themes config docs`. Hits that bear on the change:
- `src/lib/themes/tokens.css:283-284`: "The box of an icon in a tree row: a file's Seti icon, the status letter's decoration box and the glyph of a row's icon control, at the text's own size." Under decision 3 a file icon in a tree row takes `3ch` under `body.rice`, so this sentence becomes false for the file icon under a terminal theme. It was already false there for a row's glyph. Item 5's grep (`icon-box`) reaches it; the brief does not name it.
- `src/lib/ui/tree/TreeItem.svelte:264-274` (`--row-least` and its comment). The sentence stays true. Item 4 keeps this file unchanged, but under rice the formula counts 16 px for an icon box that becomes `3ch` for files as well (it already did for glyphs).
- `src/lib/themes/themes.css:86`: `body.rice { --tree-font: 12px; }`. The brief does not mention this. Under rice a Seti icon is 150% of 12 = 18 px, not 19.5 px.
- The other `--icon-box` users are untouched by the step: ToolFace, Select, MenuList, `ChangeRow.svelte:330`, `ChangesRepo.svelte:141`, `RepoList.svelte:389`, `Glyph.svelte`.

Command: `git grep -n "glyph-size" -- src tests docs config`. Item 2 reuses `var(--glyph-size, ...)`. It is set by `ToolButton.svelte:187,296`, `MenuOpener.svelte:237,292`, `Ticker.svelte:188` and `RepoList.svelte:389` (on `.branch` and `.sync`). By reading, none of them wraps a tree row's icon. No hit is made false.

Command: `git grep -n -i "icon box\|icon's box\|box of a glyph\|glyph's box\|box 16 px\|16 px wide" -- src tests config docs README.md`. Hits outside the write list are `tokens.css:216,242`, `Chip.svelte:223`, `ToolFace.svelte:50`, `tool-button.ts:83`, `Menu.svelte:73`, `MenuList.svelte:349`, `MenuOpener.svelte:4` and `RepoList.svelte:383,393`. All are about buttons, menus or guides, and none is made false.

Command: `git grep -n -i "file icon\|file's icon\|Seti icon..." -- src docs config README.md tests`. Hits:
- `config/options/behavior.yml:1270` and `config/defaults/behavior.yml:542` ("false lines its icon up with its sibling folders' icons, as VS Code's Explorer does"). Still true, and more exact after the change.
- `docs/HELP.md:206` and `docs/apps.md:282-285`. Not affected.
- Head comments of `ChangeRow.svelte:3`, `FileRow.svelte:4`, `CommitFiles.svelte:4`, `OpenEditors.svelte:4`, `AppSourceRow.svelte:3` and `file-window.svelte.ts:3`. Each says a row draws its file's icon, and each is still true.

## The step line

Each part of plan.md:1846, with the part of the brief that serves it:
1. "every row icon of the Files tree, a file's and a folder's, drawn in the same box": item 2 (one box, the glyph's), item 1 (the box stays `--icon-box` times the scale), and decision 3.
2. "with the same gap to its name": item 2 (no space after the icon; the 4 px line gap is the one gap) and decision 1.
3. "so the icons and the names of one depth line up whether the folder arrows are shown or hidden": the "When the part is done" paragraph and cases 1 (hidden), 2 (shown, `file_icon_at_arrow: false`) and 5 (rice, hidden).
4. "the change made in the icon components (`FileIcon.svelte` ... 2 px right margin, and `RowIcon.svelte` ... the Seti character drawn from the left of its box with about 3 px of its own blank)": items 1, 2 and 4, and the write list. The brief's own measurement (ink middle 9.75 px, ink right edge 15.35 px, both medians) puts the ink's left edge at about 4.15 px, against the step line's "about 3 px". The two figures are not reconciled, and no requirement depends on the difference.
5. "so every tree that draws a file beside a folder gains it": the "When the part is done" paragraph and "What is on the tree" line 19.
6. "the look covers the Files tree under theme, shown and hidden": partly covered. Shown is cases 2 and 3; hidden is cases 1 and 5. No case puts `files.folder_arrows` at `theme`, and case 4 (app icon theme) does not say what the arrows are set to.
7. "and each other tree that draws `FileIcon`": no requirement. No case or look row covers the other trees that draw a file icon in their rows. Command: `git grep -n -E "^[[:space:]]+(file|folder)=\{|^[[:space:]]+\{(file|folder)\}" -- src/lib/views src/lib/ui src/lib/shell` finds:
   - the commit's files tree (`CommitFiles.svelte:232`)
   - Open Editors (`OpenEditors.svelte:251`)
   - Problems (`Problems.svelte:360`)
   - References (`References.svelte:379`)
   - Refactor Preview (`RefactorPreview.svelte:147`)
   - an app's source groups (`AppSourceRow.svelte:114` with `AppSourceGroup.svelte:145`, which passes `folder={row.name}`, so a theme's folder icon is drawn there)
   - the Repositories view's change groups (`DepositChange.svelte:79`).

   Only the change groups' tree is case 6.
8. "(ruling 838)": nothing to map.

The brief also covers things beyond the step line:
- Case 8 and decision 2 centre the icon on editor tabs, Cmd-K rows and diff headers. That is a visible change on surfaces the step line and ruling 838 do not name. The brief records it as a reversible decision. spec.md ("each visible part Axel has not ruled on is its own question to him before it enters a step line") would make it a question for Axel.
- Decision 3: under rice, file names in trees move right by about `3ch` - 18 px. That is also a visible change no ruling names.

## Premises

Rerun or reread on main:
- Line 5. Command: `ls docs/adr` prints "ls: docs/adr: No such file or directory". Holds.
- Line 9. The base copy `.agents/worktrees/migration-O212-base/` does not exist yet: `ls -d .agents/worktrees/*O212*` prints "no matches found". That is expected before /spec creates it.
- Line 13 (the measurement on 8790). I cannot rerun it without a page. By reading the CSS:
  - glyph box: `Glyph.svelte:67`, width `--icon-box` (16px, `tokens.css:285`) times the scale.
  - line gap: `TreeItem.svelte:362`, `gap: 4px`.
  - file icon: `FileIcon.svelte:74-75`, 16 px wide with a 2 px right margin.

  So the folder name is at 83 + 16 + 4 = 103 and the file name at 83 + 16 + 2 + 4 = 105. The CSS gives the brief's numbers.
- Line 14. `TreeItem.svelte:359-363` is `.line { display: flex; align-items: center; gap: 4px; min-width: 0; }`. `FileIcon.svelte:71-84` holds the margin. `Glyph.svelte:64-70` has no margin. `TreeItem.svelte:263-274` has `2 * (var(--icon-box) * var(--text-scale, 1) + 4px)`. Holds, with one exception: under `body.rice` the glyph box is `3ch` (`Glyph.svelte:101-103`), so there `--row-least` does not count the box. The brief's "already counts" holds only outside a terminal theme.
- Line 15 (the Seti advances and ink, and the folder SVG). I cannot rerun the canvas measurement without a page. By reading:
  - `.item` sets `font-size: calc(var(--tree-font) * ...)` with `--tree-font: 13px` (`tokens.css:238`), and `.file-icon` sets `font-size: 150%` (`FileIcon.svelte:77`), giving 19.5 px. Under rice it is 12 px (`themes.css:86`), giving 18 px; the brief does not say so.
  - `text-align: left` is at `FileIcon.svelte:81`. The box is 16 px.
  - 9.75 - 8 = 1.75 is consistent.
  - `node_modules/lucide-static/icons/folder.svg` has viewBox `0 0 24 24` and a path from x 2 to x 22. That is 1.33 to 14.67 px at 16 px, so the path box holds. With the stroke width of 2, the ink actually runs about 0.67 to 15.33 px; its middle is still 8.
  - `Glyph.svelte:68` is `text-align: center`. Holds.
- Line 16. Command: `wc -l` prints 53 for `RowIcon.svelte`. `TreeItem.svelte:154` is the `<RowIcon .../>` line. The branches at `RowIcon.svelte:28-38` match the brief. Holds.
- Line 17. `wc -l` prints 91 for `FileIcon.svelte`. The three ways are at `FileIcon.svelte:47-58`, and the fourth, an empty span for a file the theme names no icon for, is at :59-60. The brief omits that fourth way. The head comment's words are at :4-5. Holds.
- Line 18. Command: `git grep -n "FileIcon.svelte" src` finds `TabFace.svelte:126` (inside `span.mark`, `display: contents`, :208-210), `PaletteRow.svelte:67` and `FileHeader.svelte:75`. Holds.
- Line 19:
  - `FileRow.svelte:198-206`: `<TreeItem` starts at 198 and `glyph=` is at 205. Holds.
  - "folder when the theme draws folders" is imprecise. `folder` is passed whenever the arrows show, whatever the theme, and under hidden only when the theme has its own open folder (`FileRow.svelte:96-99`). So with arrows hidden and a theme that has folder icons but no open-folder icon, a folder draws the glyph beside the theme's file icons.
  - `Tree.svelte:128-136` is off by two lines: the `arrowless` derived is at 130-136 and the `.arrowless` rule at 431-434.
  - `ChangeRow.svelte:159-160` holds.
  - The list of trees is incomplete. `AppSourceGroup.svelte:145` draws a theme folder icon beside `FileIcon` file rows. The change groups' open folders (`FolderRow.svelte:125-136`), the commit's files tree (`CommitFiles.svelte:215-223`) and the Repositories view's change groups (`DepositChanges.svelte:170`, through `GroupFolder.svelte`) draw folder rows with no icon at all.
- Line 20. `Glyph.svelte:97-103` and `glyphs.yml:126-127` (`folder: "[f]"`, `folder_open: "[o]"`) hold. Command: `grep -n rice src/lib/ui/display/FileIcon.svelte; echo "exit $?"` prints "exit 1". Holds.
- Line 21. Command: `grep -n -i "FileIcon\|RowIcon\|file icon" .scratch/migration/agents/guarded.md; echo "exit $?"` prints "exit 1". Holds.
- Line 22 is incomplete. O210's write list (`awk '/^## Paths this step writes/,/^## Decisions/' .../O210.md`) also names `docs/palette.md` (generated, shared with O212), `config/text/` and `config/options/behavior.yml` lines 1278-1298. O212's item 5 may reach `config/` files too, and `behavior.yml:1270` is outside O210's line range. O210 also writes `ChangeRow.svelte` and `FolderRow.svelte`, the rows case 6 looks at. That is not a write conflict.
- "Read" item 3: `NameInput.svelte` passes neither `file` nor `glyph` for a new file whose name is empty (`NameInput.svelte:102-107`), so RowIcon draws nothing in that row. Item 3 says the rename row "needs no change", but this premise is missing from the brief.

## Cases and checks

Against spec.md:
- The brief carries no screen list. Command: `grep -n -i "screen list" .scratch/migration/agents/briefs/O212.md; echo "exit $?"` prints "exit 1", and `grep -n "O212" plan.md` finds no "O212 screen list" ruling. spec.md says: "A step that changes a view is prepared only after Axel's yes on its screen list ... The brief carries the list word for word." O212 changes what the Files view and other trees draw, and moves the icon on tabs, Cmd-K and diff headers. Ruling 838 does not stand in for that list.
- Verify item 5, `npx vitest run tests/checks`, runs the same files as `npm run test:checks`. package.json:16 is `"test:checks": "vitest run tests/checks --testTimeout 0 --hookTimeout 0"`. spec.md (Token discipline) says no one runs `npm run test:checks` and that running a whole-suite command is a review finding. The same suite under another spelling also runs `tests/checks/config/integrity.test.ts`, which reads the real hub. Naming the files would fit spec: `tests/checks/tree/size.test.ts`, `tests/checks/source/comment-width.test.ts`, `tests/checks/source/history.test.ts`, `tests/checks/source/keys.test.ts`, `tests/checks/config/glyph-config.test.ts` and `tests/checks/tree/boundaries.test.ts`.
- Verify item 3, the ASCII gate, prints `bfs: error: bin: No such file or directory.` on main, because `ls -d bin` fails. So its expected result, "no output", cannot hold as written. The command is spec.md's own, so this is a spec-wide defect, not O212's.
- The Report section leaves out three report items spec.md requires: how many times the last round of checks ran; the one line "adds or changes no test"; and the history-word grep of changed comments. spec.md governs anyway.

Cases that ask the builder to check a place the step does not change:
- Case 7 (rename row: "the name field starts at the x the names start at"). The field's x is set by `TreeItem.svelte`, which item 4 forbids changing. The rename row is `span.main.text.labelled` (`TreeItem.svelte:203`). `.main` has `min-width: var(--row-least)` (:329) and `.main.labelled` has `flex: 0 0 auto` (:351). The field (`span.field`, :207) follows that span. `--row-least` (:270-274) counts the guides, two icon slots with their 4 px gaps, then `4ch + 6px`. So by reading, the field starts at least `4ch` plus about 4 px right of the name x, for a folder and for a file alike, before the change and after it. That is a reading, not measured on a page. Case 7 as worded would fail, and the fix lies outside the write list. Changing TreeItem would widen the step's paths, so under the brief-check-scope ruling it is an open item for Axel. The alternative is to narrow case 7 to "the rename row's icon takes the same box as the other rows' icons".
- Case 6 ("the folder row's name and the file rows' names"). In the change groups' tree an open folder is a `FolderRow`, which draws an arrow and no icon (`FolderRow.svelte:125-136`). Its name sits one box plus a gap left of its file rows' names, and the step does not change that file. The case means the new-folder `ChangeRow` (glyph `folder`) and should say so. Otherwise the look checks a row that cannot pass.
- Case 3 under a terminal theme: the arrow slot is `.twisty`, 16 px wide (`TreeItem.svelte:366-372`, unchanged), while decision 3 makes the file icon's box `3ch`. Under rice, "its middle on the arrow's middle" fails by reading. The case names no theme.

Cases that conflict with the brief's own text:
- The "When the part is done" paragraph says "at one depth of any tree, a file row and a folder row ... their names start at the same x". Case 3 (arrows shown, `file_icon_at_arrow: true`, which is the shipped default at `config/defaults/behavior.yml:545`) expects the file's name to start one box plus a gap after an icon that sits in the arrow column, which is left of the folder's name. The paragraph also fails for trees whose folder rows draw no icon (see case 6). It needs the qualifier "where both rows draw an icon and both keep or both drop the arrow slot".

## The question

Asked of each part, "could this pass without the goal being reached?":
- The "When the part is done" paragraph: no, though it overstates, as above.
- Item 1: yes, for centring. Every Seti character advances 19.5 to 23.4 px (brief line 15), so all are wider than the 16 px box. CSS Text 3 says inline content too long for its line box is start-aligned, so `text-align: center`, the property `Glyph.svelte:68` uses, leaves a Seti character drawn from the left and overflowing on the right. A reader comparing with the glyph would pass it. The item says "overflows the box equally on both sides", but no case names the mechanism. Case 10 calls the overflow the widest character's, when it is every Seti character's. Centring the advance also does not centre the ink unless the ink is centred in its advance. The brief gives only the median ink middle (9.75 px), not the spread of the ink middle minus half the advance. Centring is not the goal itself (one box, one gap), so the goal can be reached while item 1 fails, and item 1 can pass a read while not done.
- Item 2: yes, under rice. `ch` is relative to the element's own font. `3ch` set on `span.file-icon` (font `seti` at 150%) gives a different width from the glyph's `3ch` in the row's font, so names would not line up under a terminal theme while the item reads as done. The box has to be set on an element in the row's font, such as a wrapper in RowIcon.
- Item 2 outside rice: no. Equal box widths with no margin make the names line up.
- Items 3 and 4: not tied to the goal. Item 3 can pass "by reading" while case 7 fails (see above).
- Item 5: no tie to the goal.
- Cases 1, 2, 4, 5 and 6, looked at by eye: yes. A 2 px offset is easy to miss by eye. The defect was found with `getBoundingClientRect`, and the cases do not say the look measures that way. Each should name the measurement: the `x` of each row's name span, equal.
- Case 1's "within half a pixel" between the Seti mark and the folder outline can fail while the goal is reached, because of the ink-versus-advance point above. That is the reverse risk.
- Case 3: not part of the goal.
- Cases 8 and 9: not part of the goal, and they cannot pass without it.
- Case 10: see item 1.
- The step line's look ("each other tree that draws `FileIcon`"): yes. The brief's cases look only at the Files tree, the change groups' tree, the rename row and the three outside surfaces. The look could pass while, for example, an app's source groups under an app icon theme (folder and file both drawn by `FileIcon`) were never looked at. The change is in shared components, so the goal is likely reached there; that is a judgment, and it is not verified.

## Implied inputs

Inputs the step implies that "Cases" does not state, each with its expected result. Most would add a case, which the brief-check-scope ruling sends to Axel as an open item.
1. `files.folder_arrows: theme` (named in the step line), with Seti and with an app theme that has `hidesExplorerArrows`. Expected: as `shown` under Seti and as `hidden` under such a theme. File and folder names at one depth start at the same x in both.
2. An app icon theme with folder icons but no open-folder icon, with arrows hidden (`FileRow.svelte:96-99`). Folders draw the glyph and files draw the theme's icons. Expected: glyph and file icon in boxes of one width, names at the same x. This has happened whenever such a theme is in force.
3. A file an app theme names no icon for (the empty `span.file-icon`, `FileIcon.svelte:59-60`). Expected: it takes the one box, and its name lines up.
4. An app theme's font character with its own size larger than the box (`FileIcon.svelte:39`). Expected: centred, overflowing both sides equally.
5. rice with `rice.monospace` off (`rice-sans`): `3ch` in the sans face. Expected: the file icon and the `[f]` in the same `3ch` box, names at the same x.
6. rice with arrows shown and `file_icon_at_arrow: true`. Expected per case 3, the icon's middle on the arrow's middle, which fails by reading (16 px slot against a `3ch` box). A ruling is needed on which box applies in the arrow column.
7. The other trees that draw `FileIcon` (step line part 7): the commit's files tree, Open Editors, Problems, References, Refactor Preview, an app's source groups and the Repositories view's change groups. Expected: file names 2 px left of where they are today, level with any glyph row at the same depth. Under an app theme with folder icons, an app source group's folder and file names start at the same x.
8. The row for a new file in the Files view (New File, empty name). It draws no icon (`NameInput.svelte:102-107`), while a new folder row draws the folder glyph. Expected under the goal: an icon box so that the icon column lines up. By reading, the field's x is set by `--row-least` either way (see case 7).
9. Row states (selected, hovered, cut at reduced opacity, ignored and muted, drag target, nested-files parent with arrow) change no layout by reading. No case is needed.

## ADRs

Command: `ls docs/adr` prints "ls: docs/adr: No such file or directory". The repository has no ADR folder.

## Dictated text

The brief dictates no text for any file. Command: `grep -n '"' .scratch/migration/agents/briefs/O212.md` finds only quotes of existing text (the head comment's "in a box 16 px wide"), command outputs, report phrases and section names. Items 1 and 2 ask for a head comment that "says how the icon sits in its box" and "says this", which are content requirements, not dictated lines. Command: `LC_ALL=C grep -n '[^ -~]' .scratch/migration/agents/briefs/O212.md; echo $?` prints 1: the brief is ASCII.

## Declined to judge

- The two measurements on 8790 (the 2 px name offset; the Seti advances 19.5 to 23.4 px, ink middle 9.75 px, ink right edge 15.35 px). I cannot rerun them without a page, and this check runs nothing against 8790. I checked only that the CSS gives the box, margin, gap, font size and alignment the numbers rest on.
- Whether centring each Seti character's advance puts the ink of `plan.yaml`'s icon within half a pixel of the folder outline (case 1). It needs the per-character ink and advance, which only a page or a font read would show.
- The rename row's field offset (case 7). It is derived from the CSS by reading and was not measured on a page.
- Whether an approved app icon theme with folder icons is installed, so that case 4 and implied input 2 can be shown at the look. That is machine state under `~/.oculus`, which I did not read.
- Whether `rice-sans` makes `[f]` overflow its `3ch` box. That predates the step and needs a page.

Usage: a51041fbde87e0d8c, claude-opus-5-5, 197811 tokens, 67 tool uses, 8m 37s

## Closed

The step stopped at this check (open item 839, 2026-12-14): the brief carries no screen list, which spec.md requires before a step that changes a view is prepared, and the check names visible parts no ruling covers (the icons centred on tabs, Cmd-K rows and diff headers; the terminal theme's box; the rename row's name field, which only `TreeItem.svelte` places). Those are raised in the open item, and the brief was removed (main has none). The other findings are closed in the brief `/spec` writes after the ruling: the centring mechanism for a character wider than its box, the box set on an element in the row's font under a terminal theme, the "when done" paragraph qualified, case 6 named as the new-folder row, the look measuring each name's x, the other trees that draw `FileIcon` and the `theme` value and an app theme in the cases, `tokens.css:283-284` and the rice `--tree-font` named, the corrected line numbers, and verify item 5 naming the check files instead of the whole folder.

Closed in the brief written after ruling 839 (a) on all four, 2026-12-14:
- The screen list: carried word for word under "The screen list Axel approved", with ruling 839 (2), (3) and (4).
- Case 7 (rename row): item 5 builds the field where the name starts in every tree that gives `TreeItem` a field, with `TreeItem.svelte` split first (item 4); case 12 covers the four trees.
- The "when done" paragraph: qualified to rows that both draw an icon and both keep or both drop the arrow slot.
- Centring: item 1 names why `text-align: center` does not centre a character wider than its box, and asks for a mechanism that centres the drawn character's own box; cases 8 and 16 ask for equal overflow on both sides.
- Rice: item 2 sets the box on an element in the row's font; item 6 has `--row-least` count it; case 10 and decision 2 give the arrow column under a terminal theme; case 9 covers `rice.monospace` on and off; `themes.css:86` is named.
- Case 6 (change groups): case 11 names the new-folder row with the glyph `folder`; decision 3 leaves the folder rows with no icon as they are.
- The look measures each name's x with `getBoundingClientRect` (the "Cases" paragraph).
- The step line's look: case 4 covers `folder_arrows: theme`, case 11 every other tree that draws `FileIcon`.
- Implied inputs: cases 6 (app theme with no open-folder icon), 7 (empty icon), 8 (larger font character), 13 (new-name rows), 17 (narrow pane) and 18 (row states).
- `tokens.css:283-284` named in item 7 and the write list; the empty fourth way of `FileIcon` named; the line numbers of `Tree.svelte`, `TreeItem.svelte` and `NameInput.svelte` checked on d12393181.
- Verify item 3 written as the verify list runs it, with `2> /dev/null` for the missing `bin`; verify item 5 names the check files.
- The report asks for the one line on tests, the grep of item 7 and the grep of each name the step adds.
