# O212 report

NOT done: check 5 is red in the final round. `tests/checks/source/history.test.ts` > "names no package id, date or session in any comment" fails with "Error: Test timed out in 5000ms." (7134ms), and the other 55 tests of the seven files pass. Run alone with `--testTimeout=60000` and its assertion unchanged, the same file passes 6 of 6, and that test takes 7209ms. Whether it also times out on the base was not run (the rules allow a test on the unchanged tree only when it is new or changed), so that is not verified. `vite.config.ts` sets no `testTimeout` (`grep -n testTimeout vite.config.ts` prints nothing). Every item of "What to build" (1 to 7) is built, and checks 1 to 4, 6 and 7 pass.

## Ruling carried (O212-cases.md, option A)

- Item 5 and case 12 cover the rows whose field takes the name's place, the rows given an empty `label`:
  - the Files view's rename and new-name rows;
  - the Sessions view's workspace rename row;
  - the Run and Debug view's Watch rows (editing an expression and adding one), Variables rows (setting a value) and Breakpoints rows (a condition and a new function breakpoint).
- `TreeItem` tells these rows apart by the empty label alone (`TreeItem.svelte:121`); no prop is added for it.
- New branch, New worktree and the Sessions details' title fact keep their label and field where they are on the base. Only their icon box changes.
- `Tree.svelte`'s `.arrowless` sets `--tree-leaf-icon-at-arrow: 1`, which `row/RowLine.svelte` reads under `body.rice`. No container style query is used.
- `item-props.ts` gains one optional prop, `emptyIcon`, which `NameInput` passes and which reaches `RowIcon` as `empty`.

## The cases

The first run was taken on the unchanged tree, by reading. After it, each line says what the built code does, read from the changed code. Every case's proof is the look on landing, in the view and state named, with "the names start at the same x" measured by `getBoundingClientRect` on each name span, and "centred" on the icon box and on the drawn character (a range over its text node) or the picture.

**Measures of the built code:**
- `row/RowIcon.svelte` wraps every icon in `span.icon`: an inline flex box with `justify-content: center`, width `var(--row-icon)`, `--file-icon-gap: 0px` and `margin-left: var(--row-icon-inset, 0px)`.
- `--row-icon` is `calc(var(--icon-box) * var(--text-scale, 1))` on `.item`, and `3ch` under `body.rice` (`TreeItem.svelte`).
- `span.file-icon` is an inline flex box with `justify-content: center` and `margin-right: var(--file-icon-gap, calc(2px * var(--text-scale, 1)))` (`FileIcon.svelte`).
- The line gap is 4px.

**1. Files view, Seti, `files.folder_arrows: hidden`, `.agents/worktrees` and `.agents/plan.yaml`.**
- First run: fails. The names are 2 px apart and the Seti character is drawn from the box's left.
- Built: both icons sit in a 16 px `span.icon` followed by the 4 px gap, so the names start at one x. The character is centred by `span.file-icon`'s flex box inside a 16 px box that is itself centred in `span.icon`, so its middle is the box's middle, as the folder glyph's is.
- Look: the names' left edges are equal, and the middle of the character's text range is within 0.5 px of the middle of the glyph's box.

**2. Arrows shown, `files.file_icon_at_arrow: false`.**
- First run: fails, as case 1.
- Built: both rows keep the 16 px arrow slot, then the same `span.icon`. The names are equal.
- Look: as case 1.

**3. Arrows shown, `files.file_icon_at_arrow: true`.**
- First run: fails. The character's middle is about 1.75 px right of the arrow's, and the name sits 6 px after the box.
- Built: the file's `span.icon` (16 px) sits where the arrow slot would be, its character centred, so its middle is the chevron's middle. The name starts 4 px after the box.
- Look: the file character's middle is on the chevron's middle at that depth, and the name's left is 4 px past the icon box's right.

**4. `files.folder_arrows: theme`.**
- First run: fails, as cases 1 and 2.
- Built: under Seti it behaves as case 2, and under a theme with `hidesExplorerArrows` as case 1.
- Look: cases 1 and 2 under both.

**5. App icon theme with folder icons, arrows shown.**
- First run: the names hold; a font character is not centred.
- Built: both rows draw `FileIcon` in `span.icon`. A font character is centred by the flex box, and a picture by `object-fit` in its 16 px `img`. The names are equal.
- Look: each drawing is centred in its box, and the names are equal.

**6. Arrows hidden, app theme with folder icons and no open-folder icon.**
- First run: fails, 2 px apart.
- Built: the folder's glyph and the file's theme icon each sit in a 16 px `span.icon`, and the names are equal.
- Look: the boxes have one width and the names are equal.

**7. A file the theme names no icon for.**
- First run: fails against folders.
- Built: the empty `span.file-icon` sits in `span.icon` with no 2 px, so the name is level with its siblings'.
- Look: the name is level with its siblings'.

**8. A theme font character larger than the box.**
- First run: fails; it overflowed on the right only.
- Built: the flex box with `justify-content: center` overflows by the same amount on both sides.
- Look: equal overflow on both sides.

**9. A rice palette, arrows hidden, `rice.monospace` on and off.**
- First run: fails.
- Built: `--row-icon` is `3ch`, resolved in `span.icon`, which inherits the row's font, the same font `Glyph`'s `3ch` resolves in. `[f]` and the file's 16 px `span.file-icon` are each centred in a `3ch` box, and the names are equal.
- Look: both boxes are `3ch` of the row's font, and the names are equal.

**10. A rice palette, arrows shown, `file_icon_at_arrow: true`.**
- First run: fails.
- Built: the file row is a leaf. Under `body.rice`, `RowLine`'s `.parts.leaf` sets `--row-icon-inset: calc(var(--tree-leaf-icon-at-arrow, 0) * (var(--icon-box) * var(--text-scale, 1) - var(--row-icon)) / 2)`, and `Tree.svelte`'s `.arrowless` sets `--tree-leaf-icon-at-arrow: 1`. The `3ch` box therefore moves left by half of `3ch - 16px`, so its middle is the arrow slot's middle; the name follows it after 4 px (decision 2).
- Look: the file icon's middle is on the folder arrow's middle.

**11. The other trees that draw `FileIcon`.**
- First run: fails for glyph rows.
- Built: these trees go through `TreeItem`, so a file's icon loses its 2 px. File names move 2 px left, level with the change groups' new-folder glyph row and with an app source group's folder row.
- Look: in a commit's files, Open Editors, Problems, References, Refactor Preview, an app's source groups and the change groups, file names are 2 px left of the base and level with the glyph or folder row at the same depth.

**12. Rename rows (ruling: the empty-label rows).**
- First run: fails; the field started at least `4ch` past the name.
- Built: for a row with a `field`, an empty `label` and no `onclick`, `TreeItem` hands `RowLine` the field (wrapped in `span.field`), and `RowLine` draws it in the name's place after the icon box. The field therefore starts at the name's x.
- New branch, New worktree and the details' title fact still draw `span.main.text.labelled` and then `span.field`, as on the base.
- Look:
  - F2 on a folder and on a file at one depth in the Files view: the field's left equals the name's left when not renamed, and the icon is in the same box.
  - The same for the Sessions workspace rename row (double press on a session) and for the Run and Debug view's Watch edit and add rows, the Variables set-value row and the Breakpoints condition and new-function rows.
  - New branch and New worktree look as on the base.

**13. New File and New Folder.**
- First run: fails for the file; there was no box.
- Built: `NameInput` passes `emptyIcon={row.kind === 'file'}`, and `RowIcon` draws an empty `span.icon` when nothing else names an icon. The field starts at the siblings' names' x. The new folder draws its glyph in the same box.
- Look: an empty box where the icon will be, the field at the siblings' names' x, and the folder glyph in a box of one width.

**14. An editor tab, a Cmd-K file row, a diff's file header.**
- First run: centring fails; the name's place holds.
- Built: `span.file-icon` centres its character. Outside a tree row `--file-icon-gap` is unset, so the 2 px stays and the name keeps its place.
- Look: the character is centred in its box, and the name is where it is on the base.

**15. Text scale above 1.**
- Built: `--row-icon`, the arrow slot and the `--file-icon-gap` default all multiply by `--text-scale`, so cases 1, 12 and 14 hold at any scale.
- Look: those cases after Cmd-plus.

**16. A Seti character 23.4 px wide.**
- First run: fails; it reached 1.4 px into the name.
- Built: centred, it overflows 3.7 px on each side, 0.3 px short of the name, which starts 4 px after the box.
- Look: equal overflow, clear of the name.

**17. A narrow pane.**
- First run: holds under Seti; under rice the `3ch` box was not counted.
- Built: `--row-least` counts `(var(--icon-box) * var(--text-scale, 1) + 4px) + (var(--row-icon) + 4px)`, so it counts `3ch` under rice. A rename row of the ruling's kind keeps `min-width: var(--row-least)` on `span.main.text`, with its field inside it.
- Look: in a narrow pane each such row, the Files, Sessions and Debug rename rows included, stops at its guides, arrow, icon and first characters, and the pane scrolls sideways.

**18. Row states.**
- First run: holds by definition.
- Built:
  - The state colours of the line's parts are in `RowLine` on `span.parts`, which carries the same state classes that `.item` carries.
  - Every rule moved with the same declarations:
    - `.current .name`, `.strong .name` and `.strong .detail`, `.struck .name`;
    - the tone colours of `.name`, and `.link .twisty`;
    - `.selected` on `.twisty`, `.mark` and `.detail`.
  - `.item`'s hover, selected tint, outline, drop lines, `.link .line`, count, badge, end and heading rules stay in `TreeItem`.
- Look: selected, hovered, cut, muted, drag target, nested-files parent and heading rows are drawn as on the base, apart from the icon box and the name's x.

## DONE / NOT DONE

| Item | State | Last line of its final run |
| --- | --- | --- |
| 1 `FileIcon` centres every way it draws, keeps 2 px outside trees | DONE | `npm run check`: `COMPLETED 4767 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`; visible result at the look (cases 5, 8, 14, 16) |
| 2 `RowIcon` one box, `3ch` under rice, no space after | DONE | same check run; look cases 1, 2, 6, 7, 9, 11 |
| 3 New file draws an empty box | DONE | same check run; look case 13 |
| 4 `TreeItem.svelte` split (477 lines), `row/RowLine.svelte` (214), `row/` holds 6 items | DONE | size check in check 5: `tests/checks/tree/size.test.ts` passed; `wc -l` and `ls src/lib/ui/tree/row \| wc -l` print 477, 214, 6 |
| 5 Field at the name's x in the ruling's rows | DONE | same check run; look case 12 |
| 6 `--row-least` counts `3ch` under rice | DONE | same check run; look case 17 |
| 7 False sentences rewritten | DONE | listed below |
| Check 1 prettier | DONE | `All matched files use Prettier code style!` |
| Check 2 eslint | DONE | no output, `eslint exit 0` |
| Check 3 ASCII gate | DONE | no output, `ascii exit 0` |
| Check 4 `npm run check` | DONE | `COMPLETED 4767 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| Check 5 the seven test files | NOT DONE | `Tests  1 failed \| 55 passed (56)`: history.test.ts "names no package id, date or session in any comment", `Error: Test timed out in 5000ms.`; alone with `--testTimeout=60000`: `Tests  6 passed (6)` |
| Check 6 `npm run diagrams`, `npm run docs:palette` | DONE | both exit 0; `git status --short docs` prints nothing |
| Check 7 unused exports | DONE | `sh utils/unused-exports.sh \| diff ../migration-O212-base/unused-exports.txt -` prints nothing, exit 0 |

**How many times each check ran:**
- Prettier, eslint and the ASCII gate ran in three rounds. The first round's eslint was red on two unused `eslint-disable` directives in files this step changes (`TreeItem.svelte:159`, `RowLine.svelte:101`); the third round followed two comment edits (`item-props.ts`, `Guides.svelte`), which were made after the second round.
- `npm run check` ran twice, the seven test files twice, the history file alone twice, `unused-exports.sh` three times, and diagrams and palette three times.
- No whole-suite command was run.

This step adds or changes no test.

## Files

| File | Base lines | Now | In the write list |
| --- | --- | --- | --- |
| `src/lib/ui/display/FileIcon.svelte` | 91 | 100 | yes |
| `src/lib/ui/tree/row/RowIcon.svelte` | 53 | 86 | yes |
| `src/lib/ui/tree/row/RowLine.svelte` (new) | - | 214 | yes, split out of TreeItem |
| `src/lib/ui/tree/TreeItem.svelte` | 520 | 477 | yes |
| `src/lib/ui/tree/item-props.ts` | 117 | 125 | yes, by the ruling |
| `src/lib/views/shared/explorer/tree/NameInput.svelte` | 131 | 133 | yes |
| `src/lib/views/shared/explorer/tree/Tree.svelte` | 465 | 467 | yes, by the ruling |
| `src/lib/themes/tokens.css` | 378 | 380 | yes, lines 283-286 |
| `src/lib/ui/tree/row/Guides.svelte` | 43 | 43 | yes, as a file whose sentence item 7 found false (its head comment named TreeItem as what draws it) |

`diff -rq ../migration-O212-base/src src` lists these 9; `diff -rq` over `tests`, `config` (`local.yml` aside) and `utils` prints nothing.

## Judgment calls the brief left open

1. The split puts what the line draws and how each state colours it in `row/RowLine.svelte`, and leaves what the row does, its boxes, the count, the end and the field in `TreeItem`. `RowLine`'s props are a `Pick` of `TreeItemProps` plus `depth`, `selected`, `current`, `strong`, `struck` and `field`.
2. `RowLine`'s outer `span.parts` has `display: contents` and carries the row's state classes, so the moved rules keep their selectors' meaning without the line drawing a box.
3. A field takes the name's place only in a row given no `onclick` (`inPlace` at `TreeItem.svelte:121`), since `TreeItem` drew a field only in such a row on the base.
4. The icon box width is one custom property, `--row-icon`, set on `.item` and read by `RowIcon` and by `--row-least`. Under rice its value is `3ch`, resolved where it is used, so in the row's font.
5. `FileIcon`'s 2 px is `--file-icon-gap` with the old value as its default; `RowIcon`'s box sets it to `0px`. This follows the pattern of `Glyph`'s `--glyph-size`.
6. `glyphStyle` is set on `span.icon` when the box draws the glyph, in place of the old `display: contents` span; it is a colour in both callers (`problem-rows.ts:174-176`, `Outline.svelte:250`).
7. `emptyIcon={row.kind === 'file'}` in `NameInput`: a file row with a name draws its file icon first, so only the new file's nameless row draws the empty box. A new presentation's title row has a non-empty name and draws its file icon as on the base.
8. The history test was rerun alone with `--testTimeout=60000` to show its assertion holds; the orchestrator may treat the timeout as the landing run's to judge.

## Host- or user-visible changes, before and after

- **Files view, every depth.** A file's name starts 2 px further left, level with the folders'. A Seti or theme icon is centred in its box (before: drawn from the box's left).
  - State: Seti, with arrows hidden, shown, and theme; app themes with and without folder icons.
- **Files view, arrows shown, `file_icon_at_arrow: true`.** The file icon is centred under the folders' arrows, and the name starts 4 px after the box (before: 6 px).
- **Files view under a rice palette.**
  - A file's icon takes the `3ch` box, its name moving right to the folders'.
  - With `file_icon_at_arrow: true` the box is centred on the arrow slot.
  - A row's least width counts `3ch`.
- **Files view, F2 or New File or New Folder.** The name field starts where the row's name starts (before: at least `4ch` further right). The new file's row draws an empty icon box (before: none).
- **Sessions view, rename a session from its workspace row.** The field starts where the session row's name starts.
- **Run and Debug view.** In the Watch edit and add rows, the Variables set-value row and the Breakpoints condition and new-function rows, the field starts at the row's name x (before: at least `4ch` further right; these rows draw no icon).
- **Commit files, Open Editors, Problems, References, Refactor Preview, an app's source groups, the change groups.** File names are 2 px left, and icons are centred.
- **An editor tab, a Cmd-K file row, a diff's file header.** The Seti character is centred in its box, and the name stays where it was.

## Sentences that describe the changed behaviour

Item 7's grep, `grep -rn -i "file icon\|FileIcon\|icon-box\|TreeItem" src docs config README.md`, prints 156 lines once import lines, `<TreeItem`, `<FileIcon` and the `calc(var(--icon-box)` uses are left out. Every line that speaks of a box, a gap, centring, a width, a rename or a field was read.

Rewritten:
- `FileIcon.svelte` head comment ("in a box 16 px wide", and the centring and the gap).
- `RowIcon.svelte` head comment.
- `TreeItem.svelte`:
  - head comment, first paragraph and two new paragraphs;
  - the `--row-least` comment;
  - the `.main.labelled` comment;
  - the selected-colour comment;
  - a new `.field` comment and a new rice-box comment.
- `tokens.css:283-286`.
- `item-props.ts` doc of `field` (it said "drawn after the name") and new doc of `emptyIcon`.
- `NameInput.svelte` head comment.
- `Tree.svelte` `.arrowless` comment.
- `row/Guides.svelte` head comment (drawn by `RowLine.svelte`).

Still true:
- `item-props.ts:34` (`file` doc);
- `Glyph.svelte:18` and its rice comment;
- `TreeActions.svelte:2` and `:12`;
- `held.svelte.ts:8`;
- `Pages.svelte:16`;
- `RepoList.svelte:26`;
- `ChangesRepo.svelte:137-138` (an inset past the guides and the arrow's box, which counts no icon);
- `docs/HELP.md:206`;
- `docs/apps.md:286`;
- `config/options/appearance.yml:211`;
- `config/options/behavior.yml:1275`;
- `config/defaults/appearance.yml:207`;
- `config/defaults/behavior.yml:542`.

No sentence of `docs/HELP.md` is made false.

The history-word grep over the added comment lines (`before`, `used to`, `no longer`, `still`, `previously`, a package id or a date) finds one hit: "space before the name" (FileIcon), which is spatial.

## Greps of the names the step adds (`grep -rn -E -- <name> src tests`)

- `RowLine`: 6 hits, all in `TreeItem.svelte` and `RowIcon.svelte` (the import, the use and comments).
- `emptyIcon`: 7 hits (`item-props.ts:45`, `TreeItem.svelte:83,175`, `RowLine.svelte:35,63,99`, `NameInput.svelte:109`).
- `--row-icon`: 13 hits (set at `TreeItem.svelte:290,310`; read at `RowIcon.svelte:75`, `TreeItem.svelte:294` and `RowLine.svelte:128`; the rest are comments).
- `row-icon-inset`: 4 hits (set at `RowLine.svelte:126`, read at `RowIcon.svelte:76`).
- `tree-leaf-icon-at-arrow`: 5 hits (set at `Tree.svelte:434`, read at `RowLine.svelte:127`).
- `file-icon-gap`: 4 hits (`FileIcon.svelte:84` reads it with its default, `RowIcon.svelte:70` sets it).
- `inPlace` in this sense: only `TreeItem.svelte:121,185,222,226`; the other hits are unrelated functions in server and data code.
- `glyphed` and `boxed`: local to `RowIcon.svelte`.

No existing helper covered these: they are CSS custom properties and component-local values. `unused-exports.sh` adds no line.

## Wrong or impossible in the brief

- The brief's list of `field` rows had four entries where the tree has ten in eight files, and it named Branches and Worktrees as rename rows. Both were ruled in `O212-cases.md` (option A), and the build follows the ruling.
- Nothing else was found wrong or impossible.

## Limitations

- Every visible result is proved only at the look on landing; no page was run.
- On a tab, a Cmd-K row and a diff header, a 23.4 px Seti character now overflows its box by 3.7 px on each side. The space after the box is 2 px plus the surface's own gap: 4 px in the diff header (`FileHeader.svelte:110`) and in `ToolButton`, and `--tab-icon-gap` in a tab, whose value was not read. Whether the widest character reaches a tab's name there is not verified.
