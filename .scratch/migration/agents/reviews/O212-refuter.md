# Step O212 refuter report (on .agents/worktrees/migration-O212, base 925b42e8f)

A page this report cites (the rules file, a standard, a skill's text) is named with its section, never with a line number, since a page's lines move and a section's name does not. A finding in code keeps its `file:line`.

The report is written in the rules file's character set. A character outside it in a quoted line is written by its name in angle brackets, such as `<tab>` or `<em dash>`.

Three things to know before the detail:
- Check 5 is red, in the worktree and on the base alike. The step did not cause it (Proof).
- Item 5 is violated, and cases 12 and 13 are partial. With the default arrow setting, a folder's rename row and a new folder's row lose their arrow slot (Spec 1).
- The base copy now holds two generated folders that my base run of the history test created. Its `src`, `tests`, `utils` and `config` are unchanged ("Declined to judge", last item).

## Verification (rerun by the reviewer)

The rules file names no output filter. Its "Token discipline" section asks for the dot reporter on whole runs and the verbose reporter only for quoted lines, and those are the reporters used below. Every command ran from the worktree root unless a line says otherwise.

```
1. npx prettier --check src/lib/themes/tokens.css src/lib/ui/display/FileIcon.svelte src/lib/ui/tree/TreeItem.svelte src/lib/ui/tree/item-props.ts src/lib/ui/tree/row/Guides.svelte src/lib/ui/tree/row/RowIcon.svelte src/lib/ui/tree/row/RowLine.svelte src/lib/views/shared/explorer/tree/NameInput.svelte src/lib/views/shared/explorer/tree/Tree.svelte
   All matched files use Prettier code style!
   prettier exit 0
2. npx eslint <the 8 changed .ts and .svelte files>
   (no output) eslint exit 0
3. LC_ALL=C perl -ne '...' $(find src tests bin config -type f ! -name local.yml 2> /dev/null)
   (no output) ascii exit 0
4. npm run check
   COMPLETED 4767 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
5. npx vitest run --maxWorkers=4 --reporter=dot tests/checks/tree/size.test.ts tests/checks/source/comment-width.test.ts tests/checks/source/history.test.ts tests/checks/source/keys.test.ts tests/checks/config/glyph-config.test.ts tests/checks/tree/boundaries.test.ts tests/checks/imports/cycles.test.ts
   FAIL  |unit| tests/checks/source/history.test.ts > no history in code > names no package id, date or session in any comment
   Error: Test timed out in 5000ms.
    Test Files  1 failed | 6 passed (7)
         Tests  1 failed | 55 passed (56)
6. npm run diagrams / npm run docs:palette: not run (see "Declined to judge"). git status --short shows no path under docs/.
7. sh utils/unused-exports.sh | diff ../migration-O212-base/unused-exports.txt -
   diff exit 0 (no output)

The builder's quoted evidence:
- npx vitest run --reporter=verbose tests/checks/source/history.test.ts (worktree, alone)
  <multiplication sign> |unit| ... names no package id, date or session in any comment 7077ms
    <rightwards arrow> Test timed out in 5000ms.
  Tests  1 failed | 5 passed (6)
- The same test file with the working directory at the base copy, run from .agents/worktrees/migration-O212-base with the worktree's vitest: <worktree>/node_modules/.bin/vitest run --root <worktree> --config <worktree>/vite.config.ts --reporter=verbose tests/checks/source/history.test.ts. The rules file ("Token discipline") allows a run on the unchanged tree only for a new or changed test, and this test is neither; the run was made because the orchestrator's dispatch asked for it, to settle the builder's "not verified".
  <multiplication sign> |unit| ... names no package id, date or session in any comment 6681ms
    <rightwards arrow> Test timed out in 5000ms.
  <check mark> ... names no package id, date or session in any document 0ms   (no docs/ in the base copy, so the cwd was the base copy)
  Tests  1 failed | 5 passed (6)
- grep -n testTimeout vite.config.ts  -> no output, exit 1
- wc -l: TreeItem.svelte 477, row/RowLine.svelte 214; ls src/lib/ui/tree/row | wc -l -> 6
- diff -rq base/src worktree/src -> 9 lines (8 changed files, RowLine.svelte only in the worktree); diff -rq over tests, utils, config (local.yml aside) -> no output
- the history-word grep over added lines and RowLine.svelte -> one hit, "space before the name." (FileIcon head comment, spatial)
- grep -rn RowLine src tests -> 7 hits in TreeItem.svelte, RowIcon.svelte, Guides.svelte; emptyIcon 7; --row-icon 13; row-icon-inset 4; tree-leaf-icon-at-arrow 5; file-icon-gap 4
- ls docs/adr (worktree and main checkout) -> No such file or directory
```

## Verdicts

Items of the brief's "What to build", in its numbering:

- 1: holds. `FileIcon.svelte:80-93` makes `.file-icon` `display: inline-flex; justify-content: center` with the width kept at `calc(var(--icon-box) * var(--text-scale, 1))`. A character wider than the box is an anonymous flex item that can shrink no smaller than its content, so non-safe centring overflows it by the same amount on both sides. A picture is centred by `object-fit: contain`. The margin is `var(--file-icon-gap, calc(2px * var(--text-scale, 1)))`, and nothing outside a tree row sets that variable (it is set only at `RowIcon.svelte:70`), so tabs, Cmd-K rows and diff headers keep 16 px plus 2 px and their names keep their x. See Behaviour 3 for a clip on Cmd-K rows.
- 2: holds. `RowIcon.svelte:52-64` puts every icon in `span.icon` (width `var(--row-icon)`, `--file-icon-gap: 0px`, no margin after it). `--row-icon` is 16 px times the scale on `.item`, and `3ch` under `body.rice` (`TreeItem.svelte:290`, `:309-311`), resolved in `span.icon`, which inherits the row's font.
- 3: holds. `NameInput.svelte:109` passes `emptyIcon={row.kind === 'file'}`. `RowIcon` draws an empty box only when nothing else names an icon (`boxed`). No other caller passes `emptyIcon`.
- 4: holds. `TreeItem.svelte` is 477 lines and `row/RowLine.svelte` 214, and `row/` holds 6 items. Every moved rule keeps its declarations under `span.parts`, which carries the state classes `.item` carries. No caller styles `.name`, `.twisty`, `.detail`, `.mark`, `.parts` or `.icon` through `:global`, and `tests/checks/tree/allow-styling.ts` names TreeItem only for `.text`, which stays on TreeItem's `span.main.text`.
- 5: violated, Spec 1. The field is drawn in the name's place for every empty-label row with no `onclick`, but in the Files view with arrows shown and `file_icon_at_arrow: true` (the default), a folder's rename row and a nested-files parent's rename row draw no arrow slot, so their icon and field sit 16 px times the scale plus 4 px left of where the same row draws them when not renamed.
- 6: holds. `TreeItem.svelte:291-295` counts `(var(--icon-box) * var(--text-scale, 1) + 4px) + (var(--row-icon) + 4px)`, which is `3ch` under rice and equals the base's `2 * (...)` without it.
- 7: holds, apart from the `NameInput.svelte` head comment sentence named in Spec 1, which is false in the same state. `docs/HELP.md:206` is still true.

Cases of the brief's "Cases" (every case's proof is the look on landing; these verdicts are by reading):

- 1: met by reading.
- 2: met by reading.
- 3: met by reading.
- 4: met by reading. `theme` maps to the shown or hidden cases through `arrowsHidden`.
- 5: met by reading.
- 6: met by reading.
- 7: met by reading.
- 8: met by reading.
- 9: met by reading.
- 10: met by reading. `.arrowless` sits on `ul.rows` (`Tree.svelte:305-308`), an ancestor of every row, so `--tree-leaf-icon-at-arrow: 1` inherits through the `display: contents` span `.parts` to `RowLine`'s `:global(body.rice) .parts.leaf` (`RowLine.svelte:125-130`). `.foldless` draws no arrow column and needs no inset.
- 11: met by reading.
- 12: partial. The file rename, the Sessions workspace rename and the Run and Debug rows hold by reading. The folder rename (and a nested-files parent's rename) under the default arrow setting does not: Spec 1.
- 13: partial. The new file's row holds. The new folder's row is a leaf and under the default arrow setting draws its glyph in the arrow column, at the sibling files' icon x rather than in the box its sibling folders draw: Spec 1.
- 14: met by reading. A possible clip on Cmd-K rows is Behaviour 3.
- 15: met by reading.
- 16: met by reading. A 23.4 px character box overflows 3.7 px on each side.
- 17: met by reading.
- 18: met by reading. The rename row's own changes are under Behaviour 1 and 2.

## 1. Spec

- `src/lib/views/shared/explorer/tree/NameInput.svelte:111`: `expanded={openFolder ? true : undefined}`, with `RowLine.svelte:92` `class={['twisty', { open: expanded === true, leaf: expanded === undefined }]}` and `Tree.svelte:432-434` `.arrowless { --tree-leaf-twisty: none; ...}`.
  - What is wrong: `openFolder` is true only with the arrows hidden (`NameInput.svelte:51-53`). With the arrows shown, a folder's rename row passes `expanded` undefined and so is a leaf, which under `.arrowless` drops its arrow slot and, under rice, takes the leaf's `--row-icon-inset`. The folder's own row passes `expanded={opens ? row.open : undefined}` (`FileRow.svelte:207`) and keeps its slot. A file that holds nested files is the same. The new folder's row is a leaf too. `NameInput.svelte:3` says the input "starts where the row's name starts", false in this state.
  - Failure scenario: Files view at default settings, F2 on a folder: the folder icon jumps left into the arrow column and the field starts 16 px times the scale plus 4 px left of the folder's name. New Folder draws its glyph where the sibling files' icons sit.
  - Verdict: item 5 violated; cases 12 and 13 partial.

## 2. Proof

- The builder's "Whether it also times out on the base ... not verified": with the base copy as the working directory the same test times out (6681 ms); in the worktree it takes 7077 ms. The test reads every file under `src`, `tests`, `utils` and `config` (`history.test.ts:19`); the timeout is the 5000 ms default under load. `npm run test:checks` (`package.json:16`) and `test:quick` (`tests/tiers/quick.mjs:286`) run check files with `--testTimeout 0`; the brief's check 5 command does not. Not a finding against the step.
- The report's `RowLine` grep count (6 hits in two files) reruns as 7 in three; no decision rests on it.
- Otherwise none.

## 3. Standards

none.

## 4. Behaviour

- 1. `src/lib/ui/tree/TreeItem.svelte:365` `white-space: nowrap;` on `.main`, with `RowLine.svelte:100-101`. An in-place field now sits inside `span.main.text`, so `NameField`'s message (`position: absolute; left: 0; right: 0`, `NameField.svelte:122-128`) inherits `nowrap`. Failure scenario: F2 on a file, type a sibling's name: `files.name_taken` is drawn on one line past the message box and the pane's edge, where the base wrapped it. Not stated in the report.
- 2. `src/lib/ui/tree/TreeItem.svelte:359` `padding: 0 4px 0 2px;` on `.main` with `:462` `padding-right: 4px;` on `.field`. The in-place field's right edge is now 8 px from the row's end where the base had 4 px, in every in-place row. Not stated in the report.
- 3. `src/lib/ui/display/FileIcon.svelte:80-84` inside `src/lib/shell/keys/PaletteRow.svelte:57-69`. In a Cmd-K file row the icon is the first content of ToolFace's `span.label`, which `.tool.cut > :global(.label)` gives `overflow: hidden` with no padding (`ToolButton.svelte:417-422`). A centred character wider than the box now overflows left of the label's edge by up to 3.7 px and that part is clipped. Tabs are not affected (`--tab-pad` 10 px). The diff header has no left padding when it draws no chevron; an ancestor may clip there, not verified. Failure scenario: Cmd-K listing a file with the widest Seti character, its left edge cut.

## Declined to judge

- Check 6 (`npm run diagrams`, `npm run docs:palette`): not run, since both write files in the worktree. The `ui/tree -> ui/display` import count is 6 in base and worktree by grep. A run at landing settles it.
- Every case's visible result beyond the reading above: no page was run; the look on 8790 at landing settles it.
- Whether a Seti character's ink, rather than its advance box, is centred: the code centres the box; the ink sits up to about 1.95 px left of the box's middle for the widest character. A judgment for the look.
- Base copy side effect: running the history test with the base copy as the working directory created `.svelte-kit/` and `node_modules/.vite/` there (95 files). Its `src`, `tests`, `utils`, `config` and `unused-exports.txt` are unchanged.

Reviewer usage: a416a929e080a26b3, claude-opus-5-5, 244883 tokens, 78 tool uses, 11m 59s.
