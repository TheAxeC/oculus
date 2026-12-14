# O212 report: stopped at the first run, before any change

NOT done: every item of "What to build" (1 to 7) and every check of "Verify before you report". The first run found a case the brief's own rules get wrong (case 12, with item 5), and a premise of the brief that does not reproduce, so the step stops before any change, as the brief says. The tree is unchanged: `diff -rq ../migration-O212-base/src src` prints nothing and `git status --short` lists only this report.

## The case the brief's rules get wrong: case 12 and item 5

The rule (item 5, case 12): in every tree that gives `TreeItem` a `field`, "the Files view, the Sessions view's workspace row, Branches, Worktrees", the field starts at the x where the row's name starts in the same row when it is not being renamed; case 12 names "the rename row of ... a branch and a worktree".

The result on the tree:

- Branches and Worktrees have no rename row. `grep -n -i "renam" src/lib/views/shared/changes/refs/Branches.svelte src/lib/views/shared/changes/refs/Worktrees.svelte` prints nothing. Their one `field` row is the form that makes a new branch or worktree: `Branches.svelte:135` is `<TreeItem label={t('git.branch_new')} depth={1} glyph="branch">` with a `TextInput` and a Create button in `field`, and `Worktrees.svelte:244` the same with `t('repositories.worktree_new')`. The labels are "New branch" (`config/text/views/sessions/changes.yml:4`) and "New worktree" (`config/text/views/sources/repositories.yml:290`).
- `TreeItem` draws that label as the row's name: with no `onclick` the row is `span.main.text.labelled` (`TreeItem.svelte:203`), which renders `line()` and so `<span class="name">{label}</span>` (`:158`), and the field follows it in `span.field` (`:208`). Such a row is never "not being renamed" and has no other state to take the x from; a field that starts where its name starts lies over the words "New branch" and "New worktree", or needs those words removed, a visible change the screen list does not name.
- The same holds for a row the brief does not list: the Sessions details' title fact, `src/lib/views/shared/sessions/sections/details/DetailsBody.svelte:194-217`, draws `label={one.name}` (the fact's name, muted) and the field after it, in place of the value its other state draws as `detail`.

## The premise that does not reproduce

The brief says the trees that type a name into a row are four (`NameInput.svelte:113`, `SessionWorkspace.svelte:141`, `Branches.svelte:136`, `Worktrees.svelte:245`). `grep -rn "{#snippet field()}" src` prints 10 lines in 8 files; the six it adds are all `TreeItem` rows:

| File and line | Label drawn | What the field types |
| --- | --- | --- |
| `src/lib/views/shared/sessions/sections/details/DetailsBody.svelte:206` | the fact's name | the session title, in place of the value |
| `src/lib/views/system/machine/debug/sections/Watch.svelte:96` | none (`label=""`) | a watch expression, edited |
| `src/lib/views/system/machine/debug/sections/Watch.svelte:143` | none | a new watch expression |
| `src/lib/views/system/machine/debug/sections/Variables.svelte:136` | none | a variable's new value |
| `src/lib/views/system/machine/debug/sections/Breakpoints.svelte:215` | none | a breakpoint's condition field |
| `src/lib/views/system/machine/debug/sections/Breakpoints.svelte:383` | none | a new function breakpoint |

So item 5's "every tree that gives TreeItem a field" reaches the Run and Debug view's Watch, Variables and Breakpoints sections and the Sessions details, which the screen list and the cases do not name.

## What the orchestrator is asked to rule

Option A (recommended, a judgment): the field starts at the name's x in every row whose field takes the name's place, the rows given an empty `label` (the Files view's rename and new-name rows, the Sessions workspace rename row, Watch, Variables, Breakpoints); a row that draws its label beside the field (New branch, New worktree, the details' title fact) keeps its label and its field where they are on the base, only its icon box changing as items 1 and 2 say. `TreeItem` tells the two apart by the empty label, which every row of the first kind passes today, so no prop is added. Cases 12 and 17 then name the Debug rows and drop "a branch and a worktree".
Option B: the field starts at the name's x in every field row, and Branches, Worktrees and the details' title fact stop drawing their label (the input keeps it as its accessible name). This removes visible words nothing asked to remove.
Neither is the lazy option in cost; A leaves the labelled rows' field where it is because moving it would cover or remove their words, and B does more work for a visible loss.

Two mechanism points the build will meet, given now so one ruling covers them (each reversible, neither a stop):

- Decision 2 (case 10): a file row's icon in the arrow column must shift left by half of `3ch` minus 16 px under `body.rice`, and only there. What drops a leaf's arrow slot is `--tree-leaf-twisty: none`, set by `Tree.svelte:432` (`.arrowless`) and `:439-440` (`.foldless`), a file outside the write list. The planned mechanism inside the write list is a container style query in the split row's styles, `@container style(--tree-leaf-twisty: none) and (not style(--tree-twisty: none))` under `:global(body.rice)`, which reads the property that drops the slot (Electron 44.5.1, `package.json:47`, ships a Chromium with style queries; the tree uses `@container` once, `Presenter.svelte:217`, a size query). The alternative is a custom property set by `Tree.svelte`'s `.arrowless`, which widens the write list by that file.
- Item 3: the new file's empty box needs a way for `NameInput` to ask for it; `TreeItemProps` lives in `src/lib/ui/tree/item-props.ts`, outside the write list, so the build writes it (one optional prop, passed to `RowIcon`) and names it in the file table.

## The cases' first run, on the unchanged tree, by reading

Measures used below, all read from the tree: a tree row's line lays its parts out with `gap: 4px` (`TreeItem.svelte:359-364`, `.line`; `:345-347` for a text row); `span.file-icon` is `var(--icon-box)` wide with `margin-right: calc(2px * var(--text-scale, 1))` and `text-align: left` (`FileIcon.svelte:71-84`); `span.glyph` is the same width with no margin and `text-align: center`, `3ch` under `body.rice` (`Glyph.svelte:64-70`, `:101-103`); the arrow slot is `var(--icon-box)` wide times the scale with `justify-content: center` (`TreeItem.svelte:366-373`); `RowIcon` draws `FileIcon`, the glyph or a picture with no wrapper of its own (`RowIcon.svelte:28-38`). Every case's proof after the build is the look on landing, with the view, the state and what should be seen as given.

1. Files view, Seti, arrows hidden, `.agents/worktrees` beside `.agents/plan.yaml`. Base: folder name at box + 4 px, file name at box + 2 + 4 px, so 2 px apart; the Seti character drawn from the box's left, its middle about 1.75 px right of the box's (brief's measure). Fails. Look: names' `getBoundingClientRect().left` equal; middles of `span.file-icon`'s text range and of the folder glyph's box within 0.5 px.
2. Arrows shown, `file_icon_at_arrow: false`. Base: both rows keep the 16 px slot; the folder draws the glyph under Seti (`RowIcon.svelte:30`, `themedFolder` null), the file `FileIcon` with its 2 px; names 2 px apart, Seti not centred. Fails. Look: as case 1 for a folder and a file at one depth.
3. Arrows shown, `file_icon_at_arrow: true`. Base: the leaf's slot is dropped (`Tree.svelte:432`), so the file icon box starts at the arrow slot's left edge; the chevron is centred in its slot, the Seti character drawn from the left, so its middle is about 1.75 px right of the arrow's; the name sits 2 + 4 px after the box. Fails both parts. Look: the file character's middle on the chevron's middle at that depth; the file name's left 4 px after the icon box's right.
4. `folder_arrows: theme`. Base: as `shown` under Seti and as `hidden` under a theme that hides the arrows, so cases 1 and 2 fail as above. Fails. Look: cases 1 and 2 under Seti and under such a theme.
5. App theme with folder icons, arrows shown. Base: both rows draw `FileIcon` with its 2 px, so the names are at one x; a font character is drawn from the left (not centred when narrower or wider than 16 px); a picture is an `img` 16 px square with `object-fit: contain`, centred. Names hold, centring fails for a font theme. Look: names equal, each icon's drawing centred in its box.
6. Arrows hidden, app theme with folder icons and no open-folder icon. Base: folders draw the glyph (`FileRow.svelte:99`, `themed` false), files the theme's `FileIcon` with 2 px; names 2 px apart. Fails. Look: glyph box and file icon box of one width, names equal.
7. A file the theme names no icon for. Base: empty `span.file-icon`, 16 px plus 2 px; level with sibling files, 2 px right of sibling folders' names where those draw the glyph. Fails against folders. Look: its name level with its siblings'.
8. A theme font character larger than the box. Base: drawn from the box's left, so it overflows on the right only. Fails. Look: equal overflow both sides.
9. Rice palette, arrows hidden, `rice.monospace` on and off. Base: `[f]` in a `3ch` box of the row's font, the file's Seti icon in a 16 px box plus 2 px; names apart by `3ch - 16px - 2px`. Fails. Look: both icon boxes `3ch` of the row's font, names equal.
10. Rice palette, arrows shown, `file_icon_at_arrow: true`. Base: the chevron's stand-in is centred in the 16 px slot; the file's 16 px box starts at the slot's left edge, the character from the left, its middle about 1.75 px right of the slot's. Fails. Look: the file icon's middle on the folder arrow's middle.
11. The other trees (commit files, Open Editors, Problems, References, Refactor Preview, an app's source groups, the change groups). Base: a file row's name is 2 px right of a glyph row's at one depth (the change groups' new folder, `ChangeRow.svelte:191-193`), and in an app's source groups level with its folder row's under a folder theme (both `FileIcon`). Fails for glyph rows. Look: file names 2 px left of the base, level with the glyph row at the same depth and with the app group's folder row.
12. Rename rows. Base: the field follows `span.main.text.labelled`, whose least width is `--row-least` (`TreeItem.svelte:330`, `:351-353`), so the field starts at least `4ch` past the name's x in the Files view and the Sessions workspace row. Fails there. For Branches and Worktrees the rule gives the wrong result, as set out above. Look: the field's left equal to the name span's left in the same row when not renamed.
13. New File and New Folder. Base: the new file's row draws no icon (`NameInput.svelte:107`, `file` undefined while the name is empty), so its field starts 20 px left of where a box would put it, before the least-width gap; the new folder's row draws the folder glyph. Fails for the file. Look: an empty box where the icon will be, field at the siblings' names' x; the folder glyph in the same box.
14. An editor tab, a Cmd-K file row, a diff's file header. Base: the Seti character drawn from the box's left (not centred); the name 2 px plus the surface's own spacing after the box (`TabFace.svelte:124-126` with `.mark` `display: contents` at `:208-210`, `PaletteRow.svelte:66-67`, `FileHeader.svelte:75`). Centring fails, the name's place holds. Look: the character centred in its box, the name where it is on the base.
15. Text scale above 1. Base: the box, the line gap and the 2 px grow with `--text-scale`; cases 1, 12 and 14 fail as above. Look: those cases at Cmd-plus.
16. A Seti character 23.4 px wide. Base: drawn from the left, it overflows 7.4 px on the right, past the 2 + 4 px before the name, so it reaches 1.4 px into the name. Fails. Look: equal overflow of 3.7 px each side, clear of the name.
17. A narrow pane. Base: a row narrows to `--row-least` (`TreeItem.svelte:269-274`), which counts two 16 px slots plus their gaps, not the `3ch` box under `body.rice`. Holds under Seti, fails under a rice palette (item 6). Look: in a narrow pane the row, a rename row included, stops at its guides, arrow, icon and first characters, and the pane scrolls sideways.
18. Row states (selected, hovered, cut, muted, drag target, nested-files parent, heading). Base: the reference for this case. Holds by definition. Look: each state drawn as on the base apart from the icon box and the name's x.

## DONE / NOT DONE

| Item | State | Proof |
| --- | --- | --- |
| First run of the 18 cases | DONE | the readings above, on the unchanged tree (`diff -rq ../migration-O212-base/src src` prints nothing) |
| Items 1 to 7 | NOT DONE | stopped at case 12 before any change |
| Checks 1 to 7 | NOT DONE | no file changed, so nothing to check |

This step adds or changes no test.

No source file changed; `git status --short` lists only this report.
