# O212 report

NOT done: check 5 is red in the final round, on one test of a file this step does not change. The seven files as the brief gives them print `Tests  1 failed | 55 passed (56)`: `tests/checks/source/history.test.ts` > "names no package id, date or session in any comment" stops with `Error: Test timed out in 5000ms.` (7265ms). Run alone with `--testTimeout 0`, as `npm run test:checks` runs it (`package.json:16`: `vitest run tests/checks --testTimeout 0 --hookTimeout 0`), the same file prints `Tests  6 passed (6)`, that test taking 6596ms. The review found the same 5000 ms timeout on the base; I did not run it there. Everything else in the brief, the cases ruling and repair round 1 is built, and checks 1 to 4, 6 and 7 pass.

## Repair round 1 (O212-round1.md)

### 1. A folder's rename row and the new folder's row

**The change:**
- `src/lib/state/sources/explorer/view/place.ts:222`: the new function `rowOpens(row)` returns whether a row opens, that is a folder other than the `..` row, or a file that holds nested files.
- `src/lib/views/shared/explorer/tree/FileRow.svelte:96` now uses `rowOpens` in place of the same expression written inline.
- `src/lib/views/shared/explorer/tree/NameInput.svelte:60-62` computes `expanded = arrowsHidden ? (openFolder ? true : undefined) : rowOpens(row) ? row.open : undefined`, and line 120 passes `{expanded}`.

**The reading that shows it holds:**
- **Arrows shown, renamed folder.** A renamed folder, and a renamed file that holds nested files, pass `row.open`, the value their own `FileRow` passes (`FileRow.svelte:208`, `opens ? row.open : undefined`). The row is then no leaf:
  - `RowLine` draws the arrow slot with the chevron (`class:leaf={expanded === undefined}` is false), so `.arrowless`'s `--tree-leaf-twisty: none` does not drop it;
  - under `body.rice`, `.parts.leaf`'s `--row-icon-inset` is not set;
  - the icon sits in the same `span.icon` after the 16 px slot, and the field, drawn in the name's place, starts at that row's name x.
- **New folder.** A new folder's row has `kind: 'dir'` and `open: false` (`src/lib/state/sources/explorer/rows/tree-rows.ts:139-143`), so it passes `false`, a closed folder's state.
- **Arrows hidden.** The value is `openFolder ? true : undefined`, as before the round.
- **Look, case 12:** F2 on a folder, an open folder and a file with nested files, with arrows shown and `file_icon_at_arrow` both true and false, and under a rice palette. The arrow slot and chevron are drawn as in the folder's own row, and the field's left equals that row's name's left.
- **Look, case 13:** New Folder with arrows shown. The row draws a closed chevron and the folder glyph in the same box, with the field at the siblings' folders' name x.

### 2. The name message wraps

**The change:** `src/lib/ui/tree/TreeItem.svelte:161` gives the field's span `class:placed={inPlace}`, and `:468-471` (`.field.placed`) sets `white-space: normal`.

**The reading that shows it holds:**
- An in-place field sits in `span.main.text`, whose `white-space: nowrap` (`TreeItem.svelte:365`) would reach `NameField`'s `.message`, and `.message` sets no `white-space` of its own (`src/lib/ui/tree/row/NameField.svelte:122-137`).
- `.field.placed` stops that inheritance at the field, so the message wraps inside its box.
- On the base the field sat under `.item`. No ancestor of these rows sets `nowrap`: `grep -rn "white-space: nowrap"` over `src/lib/ui/tree`, `src/lib/views/shared/explorer`, `src/lib/ui/frame/Pane.svelte`, the session list, the debug sections, the files view and the session sections finds the rule only on:
  - `Disclosure`'s control;
  - `TreeItem`'s `.main`;
  - `Pane`'s `.title`;
  - `TimelineTurns`;
  - `DetailsBody`'s `.value`.

  None of these is an ancestor of an in-place row.
- The labelled rows (New branch, New worktree, the details' title fact) are unchanged.
- **Look:** type `a/` or a taken name into the Files view's rename field in a narrow pane; the message under it wraps onto several lines.

### 3. The field's right edge

**The change:** `.field.placed` sets `padding-right: 0` (`TreeItem.svelte:468-471`).

**The reading that shows it holds:**
- On the base the field followed `span.main.labelled`, and its own `padding-right: 4px` ended the input 4 px from the row's end.
- An in-place field sits inside `span.main`, whose `padding: 0 4px 0 2px` (`TreeItem.svelte:359`) already gives those 4 px. With the field's own padding at 0, the input ends 4 px from the row's end, as on the base.
- These rows draw no count, controls or end after the field.
- **Look:** the input's right edge is 4 px from the row's right edge, in the Files view's rename row, the Sessions rename row and the Debug rows.

### 4. A centred file icon inside a clipping box

**How far the drawing reaches.** A case-run program read the Seti font: the widest ink past a 16 px box, centred, at 150% of 13 px text, is 3.71 px on the left and 3.63 px on the right (U+E02B). The token `--icon-overhang: 4px` (`src/lib/themes/tokens.css:288-293`) holds that reach, times the text scale where it is used.

**Every surface that draws `FileIcon` outside a tree row** (`grep -rn "FileIcon" src --include=*.svelte --include=*.ts`, the import and `<FileIcon` lines; `RowIcon.svelte` is the tree row):

- **An editor tab, `src/lib/ui/tabs/TabFace.svelte:126`: not clipped, no change.**
  - The icon is the first item of `button.face`, whose `overflow: hidden` (`TabFace.svelte:272`) clips at its padding box.
  - Its `padding: 0 0 0 var(--tab-pad)` (`:278`, `--tab-pad` 10px times the scale at `tokens.css:209`) leaves 10 px before the box.
  - The drawing reaches at most 3.71 px times the scale at `--fs-md` (`:277`).
- **A Cmd-K file row, `src/lib/shell/keys/PaletteRow.svelte:67`: clipped before the round; now fixed.**
  - What clipped it: the icon is the first content of the plain cut `ToolButton`'s label, whose `overflow: hidden` (`ToolButton.svelte:417-422`) clips at the label's padding box, and a plain button has `padding: 0` (`ToolButton.svelte:333`). The left 3.71 px of the widest drawing was cut.
  - The change: `src/lib/ui/controls/tool-button/ToolFace.svelte:43` gives the label of a caller's content the class `reach`, and `:50-57` (`.reach`) sets `padding-left: calc(var(--icon-overhang) * var(--text-scale, 1))` with the same negative `margin-left`.
  - Result: the clip edge moves 4 px times the scale left of the icon's box while the content stays where it is, so the whole centred drawing shows and the name keeps its x. The room lies over the row's 6 px grid gap (`PaletteRow.svelte:111`), where nothing clips.
  - A text label is unchanged, and a status label's own `margin` and `padding` (`ToolButton.svelte:265-268`) override the rule.
- **A diff's file header, `src/lib/views/sources/repositories/diff/FileHeader.svelte:79`.**
  - **With the chevron (several files): not clipped, no change.** The chevron precedes the icon at the header's 4 px gap, the header itself does not clip, and `.files.several` has 6 px of padding (`Diff.svelte:505-508`).
  - **Without the chevron (one file, drawn when the file has no actions, `Diff.svelte:435-436`): clipped before the round; now fixed.**
    - What clipped it: the icon is the header's first part, at the left edge of `.files`, whose `overflow: hidden` (`Diff.svelte:502`) clips at a padding of 0. The left 3.71 px was cut.
    - Why the clip edge cannot move: it is the inner edge of `.files`' border, and padding there would move the name and the editor.
    - The change: `FileIcon` gains `inset` (`src/lib/ui/display/FileIcon.svelte:35`, `:64-77`, `:103-109`). The box starts `--icon-overhang` (times the scale) further right, and the gap after it is that much less (`margin-right: calc(var(--file-icon-gap, 2px * scale) - overhang)`). `FileHeader.svelte:79` passes `inset={!foldable}`.
    - Result: the box runs from 4 px to 20 px, its drawing is centred in it, and the name stays at 22 px. The least left ink is 0.29 px, so the whole drawing shows. One character's right ink reaches 23.63 px, 1.63 px into the name; on the base one character reached 23.32 px.
- **Tree rows (asked of "any other surface").**
  - A file row's icon box starts at least `.main`'s 2 px padding in from the row's left edge.
  - Every tree that draws file rows at depth 0 (the Files view with the arrows hidden or the file icon in the arrow column) sits in a `Pane` body with 12 px of padding (`src/lib/ui/frame/Pane.svelte:274`; `Files.svelte:389` draws a `Pane` without `flush`), so the 1.71 px past the row's edge lands in that padding.
  - The project card's tree (`ProjectTree.svelte`) holds files at depth 1 or deeper, and the other file trees draw their files at depth 1 or deeper, or after a 16 px arrow slot (Open Editors). Neither clips.

**The case-run programs** (run from `.agents/scratch/`, removed before this report):

`seti-ink.py`:
```
import sys
from fontTools.ttLib import TTFont
from fontTools.pens.boundsPen import BoundsPen
font = TTFont(sys.argv[1])
upm = font['head'].unitsPerEm
gs = font.getGlyphSet()
cmap = font.getBestCmap()
rows = []
for code, name in cmap.items():
    pen = BoundsPen(gs)
    gs[name].draw(pen)
    if pen.bounds is None:
        continue
    xmin, _, xmax, _ = pen.bounds
    rows.append((code, gs[name].width, xmin, xmax))
print("characters with ink:", len(rows), "units per em:", upm)
for size in map(float, sys.argv[2:]):
    k = size / upm
    worst_left = max(((adv * k - 16) / 2 - xmin * k, chr(code), adv * k) for code, adv, xmin, xmax in rows)
    worst_right = max(((xmax * k) - (adv * k + 16) / 2, chr(code), adv * k) for code, adv, xmin, xmax in rows)
    adv_max = max(adv * k for _, adv, _, _ in rows)
    print(f"font {size} px: widest advance {adv_max:.2f} px; ink past the box's left edge at most {worst_left[0]:.2f} px (U+{ord(worst_left[1]):04X}); ink past the box's right edge at most {worst_right[0]:.2f} px (U+{ord(worst_right[1]):04X})")
```
`python3 -I .agents/scratch/seti-ink.py node_modules/seti-ui/styles/_fonts/seti/seti.ttf 19.5 18 16.5` printed:
```
characters with ink: 169 units per em: 1000
font 19.5 px: widest advance 23.40 px; ink past the box's left edge at most 3.71 px (U+E02B); ink past the box's right edge at most 3.63 px (U+E02B)
font 18.0 px: widest advance 21.60 px; ink past the box's left edge at most 2.81 px (U+E02B); ink past the box's right edge at most 2.74 px (U+E02B)
font 16.5 px: widest advance 19.80 px; ink past the box's left edge at most 1.91 px (U+E02B); ink past the box's right edge at most 1.84 px (U+E02B)
```
`seti-header.py`, which compares the base, the centred box and the inset box against a name at 22 px:
```
import sys
from fontTools.ttLib import TTFont
from fontTools.pens.boundsPen import BoundsPen
font = TTFont(sys.argv[1])
gs = font.getGlyphSet()
k = 19.5 / font['head'].unitsPerEm
rows = []
for code, name in font.getBestCmap().items():
    pen = BoundsPen(gs)
    gs[name].draw(pen)
    if pen.bounds is None:
        continue
    adv = gs[name].width * k
    lo, hi = pen.bounds[0] * k, pen.bounds[2] * k
    rows.append((code, lo, hi, (16 - adv) / 2 + lo, (16 - adv) / 2 + hi))
for label, at in (("base", (1, 2)), ("centred", (3, 4))):
    print(label, "least left ink %.2f" % min(r[at[0]] for r in rows), "most right ink %.2f" % max(r[at[1]] for r in rows), "characters reaching past 22 px:", sum(1 for r in rows if r[at[1]] > 22))
print("inset", "least left ink %.2f" % min(r[3] + 4 for r in rows), "most right ink %.2f" % max(r[4] + 4 for r in rows), "characters reaching past 22 px:", sum(1 for r in rows if r[4] + 4 > 22))
```
It printed:
```
base least left ink -0.02 most right ink 23.32 characters reaching past 22 px: 1
centred least left ink -3.71 most right ink 19.63 characters reaching past 22 px: 0
inset least left ink 0.29 most right ink 23.63 characters reaching past 22 px: 1
```
A third program, `seti-adv.py`, printed the widest advance: `units per em 1000 widest advance 1200 at U+E0A9 ink x 339 to 861`. Its ink is narrow, so the token is taken from the widest ink (U+E02B) and not from the widest advance.

## Ruling carried (O212-cases.md, option A)

- **Field rows:** a row given a `field`, an empty `label` and no `onclick` draws the field in the name's place (`TreeItem.svelte:121`).
  - These are the Files view's rename and new-name rows, the Sessions workspace rename row, and the Run and Debug view's Watch, Variables and Breakpoints rows.
  - New branch, New worktree and the details' title fact keep their label and field.
- **Case 10:** `Tree.svelte`'s `.arrowless` sets `--tree-leaf-icon-at-arrow: 1`, and `RowLine` reads it under `body.rice`. No container style query is used.
- **Item 3:** `item-props.ts` has `emptyIcon`, which `NameInput` passes and which reaches `RowIcon` as `empty`.

## The cases

**First run, on the unchanged tree, by reading:**
- Fail: cases 1 to 4, 6 to 13 and 16; case 5 for a font theme's centring; case 14 for centring; case 15 as cases 1, 12 and 14; case 17 under rice.
- Hold: case 5's names, case 14's name position, case 17 under Seti, and case 18 by definition.
- The first run also found that case 12 named Branches and Worktrees as rename rows, which the ruling settled.

**Each case on the built code, read from the changed code.** The proof of each is the look on landing, measured with `getBoundingClientRect` on the name spans, the icon box and the character's text range.

1. **Files view, Seti, arrows hidden (`.agents/worktrees` and `.agents/plan.yaml`).** Both icons sit in a 16 px `span.icon`, then the 4 px gap. Names at one x; the character's middle is on the box's middle, as the glyph's is.
2. **Arrows shown, `file_icon_at_arrow: false`.** Both rows keep the 16 px slot, then the same box; names equal.
3. **Arrows shown, `file_icon_at_arrow: true`.** The file's box sits where the slot would be, its character centred on the chevron's middle; the name starts 4 px after the box.
4. **`folder_arrows: theme`.** As case 2 under Seti, and as case 1 under a theme with `hidesExplorerArrows`.
5. **App theme with folder icons, arrows shown.** Both icons are drawn by `FileIcon` in `span.icon`; a font character is centred by its flex box and a picture by `object-fit`; names equal.
6. **Arrows hidden, a theme with folder icons and no open-folder icon.** The glyph and the theme's file icon sit in 16 px boxes; names equal.
7. **A file the theme names no icon for.** The empty `span.file-icon` sits in `span.icon` with no 2 px; its name is level with its siblings'.
8. **A theme font character larger than the box.** It overflows both sides equally.
9. **Rice palette, arrows hidden, `rice.monospace` on and off.** `--row-icon: 3ch` resolves in the row's font, as the glyph's does; names equal.
10. **Rice palette, arrows shown, `file_icon_at_arrow: true`.** A leaf's `--row-icon-inset` moves the `3ch` box left by half of `3ch - 16px`, centring it on the arrow slot. After repair item 1, a folder's rename row and a new folder's row are no leaves and keep the slot.
11. **The other file trees.** File names are 2 px left of the base, level with the change groups' new-folder glyph row and with an app source group's folder row.
12. **Rename rows of the ruling's kind.** The field is drawn in the name's place, so it starts at the name's x. Since repair item 1, a folder's rename row keeps its arrow slot and its open state while the arrows show.
13. **New File and New Folder.** The new file draws an empty `span.icon`. The new folder draws its glyph in the same box and, since repair item 1, a closed chevron while the arrows show.
14. **An editor tab, a Cmd-K file row, a diff's file header.**
    - The character is centred in its box, and the name is where it is on the base.
    - The whole drawing shows on each, as repair item 4 sets out.
    - In the header without a chevron, the box starts 4 px right and the space after it is 2 px less; see the clash below.
15. **Text scale above 1.** `--row-icon`, the arrow slot, `--file-icon-gap` and `--icon-overhang` all multiply by `--text-scale`.
16. **A Seti character wider than the box, in a tree row.** The widest ink reaches 3.71 px left and 3.63 px right of the box; the right edge stays 0.37 px short of the name 4 px after the box.
17. **A narrow pane.** `--row-least` counts `(arrow slot + 4px) + (var(--row-icon) + 4px)`. An in-place row keeps `min-width: var(--row-least)` on `span.main` with the field inside.
18. **Row states.** The state rules moved to `RowLine`'s `span.parts` with the same declarations.

## DONE / NOT DONE

| Item | State | Last line of its final run |
| --- | --- | --- |
| 1 `FileIcon` centred, 2 px outside trees | DONE | `npm run check`: `COMPLETED 4767 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`; look cases 5, 8, 14, 16 |
| 2 `RowIcon` one box, `3ch` under rice | DONE | same; look cases 1, 2, 6, 7, 9, 11 |
| 3 new file's empty box | DONE | same; look case 13 |
| 4 `TreeItem.svelte` split | DONE | size check passed in check 5's run; `TreeItem.svelte` 485, `RowLine.svelte` 214 lines |
| 5 field at the name's x (ruling) | DONE | same; look case 12 |
| 6 `--row-least` counts `3ch` | DONE | same; look case 17 |
| 7 false sentences rewritten | DONE | listed below |
| Round 1, item 1 | DONE | same check run; look cases 12, 13 |
| Round 1, item 2 | DONE | same; look: the message wraps |
| Round 1, item 3 | DONE | same; look: the input ends 4 px from the row's end |
| Round 1, item 4 | DONE | same; case-run outputs above; look case 14 |
| Check 1 prettier | DONE | `All matched files use Prettier code style!` |
| Check 2 eslint | DONE | no output, `eslint exit 0` |
| Check 3 ASCII gate | DONE | no output, `ascii exit 0` |
| Check 4 `npm run check` | DONE | `COMPLETED 4767 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| Check 5 the seven files | NOT DONE | `Tests  1 failed \| 55 passed (56)`, `Error: Test timed out in 5000ms.` in history.test.ts |
| Check 5 history alone, `--testTimeout 0` | DONE | `Tests  6 passed (6)` |
| Check 6 diagrams, palette | DONE | both exit 0; `git status --short docs` prints nothing |
| Check 7 unused exports | DONE | `sh utils/unused-exports.sh \| diff ../migration-O212-base/unused-exports.txt -` prints nothing, exit 0 |

**Runs in this round.**
- prettier, eslint, ASCII, `npm run check`, diagrams, palette and unused exports: twice each.
- The seven files: twice. The first run was red in `tests/checks/tree/boundaries.test.ts` because the `.label` rule then in `ToolFace.svelte` made ToolFace an owner of `.label`, which `CrossLinks.svelte`'s `.member :global(.label)` styles. The rule now uses the class `reach`, and the second run passes that file.
- The history file alone with `--testTimeout 0`: twice.
- No whole-suite command was run.

This step adds or changes no test, and no test file or allow list changed (`diff -rq ../migration-O212-base/tests tests` prints nothing).

## Files

| File | Base lines | Now | Write list |
| --- | --- | --- | --- |
| `src/lib/ui/display/FileIcon.svelte` | 91 | 116 | brief |
| `src/lib/ui/tree/row/RowIcon.svelte` | 53 | 86 | brief |
| `src/lib/ui/tree/row/RowLine.svelte` (new) | - | 214 | brief, the split |
| `src/lib/ui/tree/TreeItem.svelte` | 520 | 485 | brief |
| `src/lib/ui/tree/row/Guides.svelte` | 43 | 43 | brief item 7 (head comment named TreeItem as what draws it) |
| `src/lib/ui/tree/item-props.ts` | 117 | 125 | ruling |
| `src/lib/views/shared/explorer/tree/NameInput.svelte` | 131 | 142 | brief |
| `src/lib/views/shared/explorer/tree/Tree.svelte` | 465 | 467 | ruling |
| `src/lib/themes/tokens.css` | 378 | 386 | brief (lines 283-286); round 1 item 4 (`--icon-overhang`) |
| `src/lib/ui/controls/tool-button/ToolFace.svelte` | 57 | 66 | round 1 item 4 |
| `src/lib/views/sources/repositories/diff/FileHeader.svelte` | 164 | 168 | round 1 item 4 |
| `src/lib/state/sources/explorer/view/place.ts` | 295 | 303 | outside the named lists: round 1 item 1's open state is the rule `FileRow` used, so it is one function (`rowOpens`) here, beside `rowKey` |
| `src/lib/views/shared/explorer/tree/FileRow.svelte` | 263 | 264 | outside the named lists: it reads `rowOpens` in place of its own copy of the rule |

`diff -rq ../migration-O212-base/src src` lists these 13; it prints nothing for `tests`.

## Judgment calls the brief left open

1. The split: `RowLine` draws the line and its state colours; `TreeItem` keeps behaviour, boxes, count, end and field. `RowLine`'s outer `span.parts` is `display: contents` and carries the state classes.
2. A field takes the name's place only in a row given no `onclick`, the only rows where `TreeItem` drew a field on the base.
3. The icon box is one custom property, `--row-icon`, read by `RowIcon` and by `--row-least`.
4. `FileIcon`'s 2 px is `--file-icon-gap`, with that default; `RowIcon` sets it to 0.
5. `glyphStyle` is set on `span.icon` when the box draws the glyph; it is a colour in both callers.
6. `emptyIcon={row.kind === 'file'}` in `NameInput`: a file row with a name draws its icon first.
7. The open-state rule is extracted to `rowOpens` in `place.ts` so `FileRow` and `NameInput` share it.
8. The room for a centred icon is one token, `--icon-overhang`, 4 px: the measured 3.71 px rounded up. It is read by `ToolFace`'s `.reach` and by `FileIcon`'s `inset`.
9. `.reach` is given only to a label of the caller's content, the one a caller can start with an icon. A text label is unchanged.
10. **A clash for the orchestrator to rule.** In a diff header with no chevron, round 1 item 4 (the whole drawing shows, the name at its base x) and case 14's "2 px plus the surface's own spacing after the box" cannot both hold.
    - The clip edge is the edge of `.files` (`Diff.svelte:502`). The base name sits 22 px from it, and the widest centred drawing in a box at 0 reaches 3.71 px past it.
    - The build keeps the name and the whole drawing: the box moves 4 px right, and the space after it is 2 px less.

## Host- or user-visible changes, before and after

- **Files view.**
  - File names move 2 px left, level with folders'; icons are centred in their box. Seen with Seti, an app theme, arrows hidden, shown and theme.
  - Under rice the icon box is `3ch` (and centred on the arrow slot in the arrow column), and the least width counts it.
- **Files view, F2, New File, New Folder.**
  - The field starts at the name's x, and its input ends 4 px from the row's end. The message under it wraps.
  - A new file draws an empty icon box.
  - With the arrows shown, a folder's rename row and a new folder's row keep the arrow slot and chevron (before: no slot under `file_icon_at_arrow: true`). A renamed open folder draws an open chevron, and under a folder icon theme the open folder.
  - Such a row now carries `aria-expanded` as its own row does.
- **Sessions workspace rename, Run and Debug Watch, Variables and Breakpoints field rows.** The field starts at the name's x and ends 4 px from the row's end; the message wraps.
- **Commit files, Open Editors, Problems, References, Refactor Preview, app source groups, change groups.** File names are 2 px left, and icons are centred.
- **Editor tab.** The icon is centred; the name stays.
- **Cmd-K file row.** The icon is centred and drawn whole; the name stays.
- **Diff header with several files.** The icon is centred; the name stays.
- **Diff header of one file with no chevron.** The icon box starts 4 px right, the drawing is centred and whole, and the name stays.

## Sentences that describe the changed behaviour

Item 7's grep, `grep -rn -i "file icon\|FileIcon\|icon-box\|TreeItem" src docs config README.md`, was read for every line about a box, a gap, centring, a width, a rename or a field.

**Rewritten:**
- `FileIcon.svelte`'s head comment, now with a paragraph on `inset`;
- `RowIcon.svelte`'s head comment;
- `TreeItem.svelte`'s head comment and its comments on `--row-least`, `.main.labelled`, the selected colours, `.field` and `.field.placed`;
- `tokens.css:283-293`;
- `item-props.ts`: the `field` and `emptyIcon` docs;
- the head comment of `NameInput.svelte`, and its doc of `expanded`;
- `Tree.svelte`'s `.arrowless` comment;
- `Guides.svelte`'s head comment;
- `place.ts`'s head comment, which now names whether a row opens;
- the head comment of `FileHeader.svelte`, now with a paragraph on the inset icon;
- `ToolFace.svelte`: the new `.reach` comment.

**Still true:**
- `item-props.ts:34`;
- `Glyph.svelte:18` and its rice comment;
- `TreeActions.svelte:2` and `:12`;
- `held.svelte.ts:8`;
- `Pages.svelte:16`;
- `RepoList.svelte:26`;
- `ChangesRepo.svelte:137-138`;
- `ToolFace.svelte:2-7`;
- `PaletteRow.svelte`'s head comment;
- `FileRow.svelte`'s head comment;
- `docs/HELP.md:206`;
- `docs/apps.md:286`;
- `config/options/appearance.yml:211`;
- `config/options/behavior.yml:1275`;
- `config/defaults/appearance.yml:207`;
- `config/defaults/behavior.yml:542`.

No sentence of `docs/HELP.md` is made false.

The history-word grep over the added lines finds two hits, both "before" used of space: `tokens.css` "this much room before it" and `FileIcon` "space before the name".

## Greps of the names the step adds (`grep -rn -E -- <name> src tests`)

- `RowLine`: in `TreeItem.svelte` and `RowIcon.svelte` only.
- `emptyIcon`: `item-props.ts:45`, `TreeItem.svelte`, `RowLine.svelte`, `NameInput.svelte:122`.
- `--row-icon`: set in `TreeItem.svelte`; read in `RowIcon.svelte`, `--row-least` and `RowLine.svelte`.
- `--row-icon-inset`: set in `RowLine.svelte`, read in `RowIcon.svelte`.
- `--tree-leaf-icon-at-arrow`: set at `Tree.svelte:434`, read in `RowLine.svelte`.
- `--file-icon-gap`: read in `FileIcon.svelte` with its default, set in `RowIcon.svelte`.
- `--icon-overhang`: set at `tokens.css:293`, read in `FileIcon.svelte` and `ToolFace.svelte`.
- `inset`: `FileIcon.svelte:35`, passed at `FileHeader.svelte:79`.
- `reach`: `ToolFace.svelte:43` and `:54`.
- `rowOpens`: `place.ts:222`, read at `FileRow.svelte:96` and `NameInput.svelte:61`; no other name collides.

`unused-exports.sh` adds no line.

## Wrong or impossible in the brief

- The brief listed four `field` rows and named Branches and Worktrees as rename rows; the cases ruling settled that.
- Case 14's 2 px after the box cannot hold in the diff header with no chevron together with round 1 item 4 (judgment call 10).

## Limitations

- Every visible result is proved only at the look on landing; no page was run.
- In the diff header with no chevron, one Seti character draws 1.63 px into the name. On the base one character drew 1.32 px into it (`seti-header.py` above).
