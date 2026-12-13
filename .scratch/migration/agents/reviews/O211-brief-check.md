# Brief check of O211, read on main at 2fcdaaaec

## Names

Command: `cd /Users/axelfaes/workspace/oculus && for n in folder_arrows file_icon_at_arrow folder_open listGroups needsInput readIconTheme themedFolder themedFolderIcon hidesExplorerArrows arrowless tree-leaf-twisty; do git grep -n -- "$n" -- . ':!.scratch'; done`

- `folder_arrows`, `folder_open`, `hidesExplorerArrows`: no hit anywhere. The new names do not collide with anything.
- `file_icon_at_arrow` / `fileIconAtArrow`: every hit is on the write list except one. `config/text/views/system/workbench.yml:15` (`desc_behavior`) lists the Files view's settings ("the Files view's `files.confirm_delete` (true asks ...) and `files.file_icon_at_arrow` (true sets a file's icon ...)"). The change leaves that sentence incomplete because it does not name `files.folder_arrows`. The file is under `config/text/`, which is on the write list, but the brief never names this line.
- `listGroups`: `folds.ts:175` and `SessionList.svelte:89,194`, both on the write list. Comments in `folds.ts` the change makes false:
  - `:162`: "One workspace's rows as the list draws them, pinned rows and rows needing input first."
  - `:171-173`: "each group ordered pinned first, then needing input, then newest ... The groups keep the tree's order, which is the newest workspace first."
- `needsInput`: `folds.ts:122,133,188` and `src/lib/state/workbench/rail-badges/rail-badges.svelte.ts:23,248`. The rail badge only counts rows, so it stays true.
- `readIconTheme`: `held.svelte.ts:15,51` and `theme.ts:115`, both on the write list.
- `themedFolder`: also used by `src/lib/ui/display/FileIcon.svelte:13,26`, which is not on the write list. It stays true if `themedFolder` keeps its signature.
- `arrowless` and `--tree-leaf-twisty`: `Tree.svelte:128,298,419-420` (on the list) and `TreeItem.svelte:379-381` (read only).
- Docs that state the order. Command: `git grep -n -i -E 'need(ing|s)? input,? (first|then)|newest workspace|pinned first|grouped by workspace|newest first' -- src config docs README.md tests`.
  - `docs/HELP.md:226`: "The sessions are grouped by workspace: pinned first, then those that need input, then newest." The change makes this false. See the rule clash under Cases and checks.
  - `src/lib/views/shared/sessions/SessionPicker.svelte:3`: "a menu of every session grouped by workspace". Still true, but this picker keeps the server's newest-workspace-first order, so after the step the Session view's picker and the Sessions view list the groups in different orders.
  - `SessionList.svelte:35-36`: "It holds the sessions grouped by workspace". Still true.
- Apps guide: `docs/apps.md:282-286`, "Themes and file icon themes". An icon theme's `hidesExplorerArrows` starts to hide the Files view's arrows, which an app builder meets. spec.md:74 says "A step writes what an app builder meets into the Apps guide `docs/apps.md`", but `docs/apps.md` is not on the write list.
- `docs/templates.md`: `git grep -n 'confirm_delete\|hidden_folders\|file_icon_at_arrow' -- docs README.md` exits 1. No doc documents the behavior.yml `files:` keys, so the write-list entry "`docs/templates.md` (the `files:` keys)" names lines that do not exist.

## The step line

Step line: `grep -n '^- O211 ' .scratch/migration/plan.md`, line 1840.

- "(A) a setting `files.folder_arrows` beside `file_icon_at_arrow` in config/defaults/behavior.yml, under Files in the Settings view, values theme (the default), shown, hidden" maps to A1.
- "(B) the Sessions view's list in a fixed order" maps to B1 and B2.
- The screen list matches word for word. I cut items (1) to (13) out of the step line and diffed them against brief lines 34-46 (`head -13 plan13b.txt | diff - brief13.txt`): IDENTICAL.
- Each item against What to build:
  - 1 maps to A2 and A3.
  - 2 has no part of its own. It follows from A3, which hides only under `hidden` or a hiding theme.
  - 3 maps to A3.
  - 4 maps to A4.
  - 5 maps to A6.
  - 6 maps to A5.
  - 7 maps to A1. `titleOf` in `src/lib/state/shared/words/key-titles.ts:16-20` turns `files.folder_arrows` into "Files: Folder arrows", so the label holds.
  - 8 maps to A3's last sentence.
  - 9 and 10 map to B1.
  - 11 and 12 map to B2.
  - 13 maps to B1 and B2. No part covers a session changing group while it works (see Implied inputs).
- "after O210, may run beside it" is orchestration. No build requirement is needed.

## Premises

Commands run on main at 2fcdaaaec (`git log --oneline -3`).

- `ls docs/adr`: "No such file or directory", exit 1. Holds.
- standards: `grep -n standards .scratch/migration/orchestrator-state.md` gives `11:standards: [.scratch/migration/agents/spec.md]`. No glossary: `ls docs | grep -i gloss` prints nothing. Holds.
- `behavior.yml`: `grep -n '' config/defaults/behavior.yml | sed -n 541,548p` shows the comment at 542 and `files:` at 543-546; 547 is blank. The brief's ":543-547" is one line long. Harmless.
- `config/options/behavior.yml` 1267-1271 is `files.file_icon_at_arrow`. Holds.
- `files.ts`: the doc comment is at 145-150 and `fileIconAtArrow` at 151-158, read through `settingReader(...).flag`. Holds.
- `tree-rows.ts:14` re-exports `fileIconAtArrow`. Holds.
- `Tree.svelte`: `arrowless` at :128, `class:arrowless` at :298, `--tree-leaf-twisty: none` at :419-421. Holds.
- `TreeItem.svelte`: `.twisty` with the `chevron` glyph at 146-153, `.twisty.leaf` at 379-382. Holds. There is no variable that hides a folder's twisty, so A3 can only hide it from `Tree.svelte`'s style (a `:global(.twisty)` rule under a class). `TreeItem.svelte` is exactly 520 lines (`wc -l`), the component cap in spec.md:48.
- `FileRow.svelte`: TreeItem props at 179-197, with `folder=` :185, `glyph=` :186 and `expanded={opens ? row.open : undefined}` :188. Holds. `opens` (`:86` in file numbering) is `(row.kind === 'dir' && row.up !== true) || row.nests === true`, so a file with nested files also draws an arrow. The brief does not say this.
- `files.yml:56`: `folder_glyph: folder`. Holds.
- `RowIcon.svelte:28-31`. Holds. `themedFolderIcon`, `theme.ts:217-231`. Holds, including the fallback to `folder`.
- `appearance.yml:208`: `file_icons: seti`. Holds. `held.svelte.ts:1-7` says every answer is null with no theme held. Holds.
- `readIconTheme` at `theme.ts:115`; `IconTheme` at 35-44 has no arrows field. Holds.
- `grep -rn hidesExplorerArrows src config docs tests --exclude=local.yml` exits 1. Holds.
- `glyphs.yml:126` `folder: "[f]"`, `icons.yml:125` `folder: folder`, and `icons.yml:3` (the cross-check sentence). Holds. `ls node_modules/lucide-static/icons/folder-open.svg` exists. Holds.
- `folds.ts`: `needsInput` 122-124 and `lastMoved` 165-168 hold. `listGroups` is 175-193; the brief says 175-195.
- `group.ts`: `ordered` 330-347, `sortByActivity` 349-364, `workspaceOf` 164-171, `rootChild` 188-197. Holds. A session's group comes from `clean(record.cwd)` (`group.ts:104-105`), and `foldContext` overwrites `acc.cwd` on every message (`fold.ts:230`).
- `touch` is `record.ts:226-230` (`acc.started ??= stamp; acc.lastActivity = stamp;`); the brief says 227-231. `foldContext` is `fold.ts:228-237`. Holds in substance.
- `SessionList.svelte`: `listGroups(tree, filter, archived, top)` at :194 and `placeNames(... hubPlaces(workspaces().folders, workspaces().primary))` at 195-200. Holds.
- The hub's `folders:` list (awk over `/Users/axelfaes/workspace/research-hub/.oculus/workspaces/research-hub.yml`): research-hub, cathedra, game-engine, ordo, oculus, theaxec.github.io, scotoma, officium, youtube-downloader, linfoot, claude, oculus-state. Holds. All paths are written with `~`.
- `SessionList.svelte:165` `const { archived, top } = marks;` holds. `mark` is at 317-325 and `action` at 340-341; the brief says ":319-341", which is close.
- Read list "`reader.ts` 189-290": the file has 286 lines (`wc -l`).

## Cases and checks

Cases inconsistent with spec.md:

1. The Tests paragraph (brief :68) against spec.md:60. That rule reads: "A test exists only as the test of one entry of `agents/guarded.md` ... A step that needs a new entry stops and asks Axel for it, and writes no test until he has ruled."
   - `grep -n -i 'icon-theme\|readIconTheme\|themedFolder\|folds\.ts\|listGroups\|tree-rows\|RowIcon\|SessionList' .scratch/migration/agents/guarded.md` prints nothing.
   - Only the A1 reader falls under an entry: G13, "the config readers under `src/lib/data/sources/config/`", tested in `settings.test.ts`, "one case per setting reader".
   - Three demanded tests have no entry: `readIconTheme`'s `hidesExplorerArrows` and the open-icon answer, the arrow and icon rule function, and the B1/B2 order.
   - "Tests sit beside the existing ones of those files" has nothing to sit beside: `git grep -n -l 'listGroups\|needsInput\|readIconTheme\|themedFolder\|fileIconAtArrow' -- tests` exits 1.
   - State file open item 812 (`orchestrator-state.md:230`) removed tests of exactly this kind at landing.
   - The brief has to name guarded entries Axel has ruled, or drop those tests.
2. `docs/HELP.md` on the write list and verify step 3, against spec.md:74. That rule reads: "No step adds to or rewrites `docs/HELP.md` ... except the step whose brief is to write them and a line Axel ruled into a step's brief."
   - Axel ruled the screen list, not any HELP.md line, and the brief dictates none.
   - Verify step 3 requires a `folder_arrows` hit in `docs/HELP.md`, which means adding a line no ruling covers.
   - The Files section (`docs/HELP.md:192-206`) has no lines on its settings: `grep -n 'confirm_delete\|hidden_folders\|icon_at' docs/HELP.md` prints nothing. "the Files view's lines on its settings" names lines that do not exist.
   - `docs/HELP.md:226` becomes false. Under spec.md:74 it is named in the report for the orchestrator to bring to Axel, unless the brief carries a ruled line.
3. Verify step 3's hit in `docs/templates.md`. No `files:` key of behavior.yml is documented there (grep above, exit 1), so the check forces a new block whose sibling keys are not documented.
4. Cases that only a page shows, against spec.md:67 and :69. These are:
   - "the indent of a row at depth 2 is two levels, as today minus the arrow's width"
   - "a click on a closed folder row: it opens and draws `folder_open`; Right ... Left ..."
   - "the Repositories view's tree mode and the Files view's Outline section: their arrows show"
   - "The Settings view's Files section: a row Folder arrows ..."
   - "Sessions ... stays so as each session writes"
   - "the workspace file's `folders:` reordered: the groups follow the new order"
   The brief says "Every other case of a code step is checked by a run the report quotes" and never says that a page-only case's row names the look on landing as its proof, which spec.md:67 requires. The brief should mark these cases as look cases.
5. The case "a new session starts in a group: it appears first after the pinned rows" against B2 ("A row with no `started` sorts after every row with one"). A session listed before any stamped record has `started` null (`record.ts:106`, `touch` returns on a null stamp). It sits last, then jumps to the top when its first stamped line lands. That is a move item 13 does not allow. I did not verify which transcript records carry no timestamp.

Cases that check a place the step does not change: "the Files view's Outline section: their arrows show" and the Repositories tree mode. Neither runs through `Tree.svelte`: `git grep "explorer/tree/Tree.svelte"` finds only `RootedTree.svelte` and `sections/Notes.svelte`. These are fair checks of item 8, but they check unchanged code and pass trivially unless the hiding leaks out of `Tree.svelte`.

## The question

Could each check pass without the approved screen list being reached?

- The step line and items 1 to 8: yes.
  - The tests the brief keeps are of a pure rule function and of `readIconTheme`. Both pass if `Tree.svelte` or `FileRow.svelte` never uses the rule.
  - Item 3 (the space gone, indent kept) and item 5 (click, Left, Right) can only be proven by the look on landing. The brief does not name the look as their proof.
- Item 1, the hiding branch: yes. The look can show it only with an approved app offering an icon theme with `hidesExplorerArrows: true`. I did not verify that one exists (I did not read `~/.oculus`). On Seti, `theme` and `shown` look the same, so the look proves only the "Seti shows" half.
- Item 4: yes.
  - A rule that answers `folder_open` passes its test even if `RowIcon.svelte:30` still draws the theme's icon. `themedFolder(name, true)` is non-null for a theme with only `folder` (fallback at `theme.ts:230`).
  - Only `FileRow` withholding `folder` in that case, plus the look, prove the glyph pair.
  - The A2 answer "has an open-folder icon of its own" can be true for a theme whose `folderExpanded` names the same definition as `folder`. The test passes while open and closed draw alike, which item 4 exists to prevent.
- Item 6: the check reads a static help sentence. It reaches the item as A5 interprets it, a sentence naming the case. A reading where the help changes with the setting would not be met. This is my interpretation, not a fact.
- Item 7: `titleOf` gives "Files: Folder arrows". The check would fail if the row were missing, so it cannot pass without the goal.
- Item 8: yes for the project card's file tree, which draws through `Tree.svelte` (`ProjectTree.svelte:23` then `RootedTree.svelte:20` then `Tree.svelte`). Every check named passes while that card tree loses its arrows, which item 8 forbids.
- Items 9 and 10: yes. A pure test of `listGroups` handed keys equal to the listed `dir`s passes even when the real group keys do not equal `workspaces().folders[].dir`. The client gets `dir = expandHome(path)` and not the real path (`folders.ts:177,196`, and `rootsOf` drops `real`, `folders.ts:220-227`). Only the look on the running hub proves the match.
- Items 11 and 12: no for the order itself, which the B2 test reads directly. The needs-input mark (item 12) is a page-only check.
- Item 13: yes. The B tests can pass while a session moves group when its `cwd` changes (`group.ts:104`, `fold.ts:230`), and while a row with `started` null moves.
- Verify step 3 (`grep` of one hit per file): yes, any mention passes.
- Verify step 1 (vitest, prettier, eslint, ASCII, check): yes. None of them reads the drawn tree or list.

## Implied inputs

Each item below is missing from the brief.

1. The project card's file tree (`CardDocs.svelte:28` uses `ProjectTree`, which uses `Tree.svelte`). Expected: decide whether it follows `files.folder_arrows`. As written it does, against item 8 ("the other trees ... keep their arrows").
2. The Files view's Notes section (`sections/Notes.svelte:21` draws through `Tree.svelte`). Expected: as the Files tree, since it is the Files view. Not stated.
3. The workspace header row (`WorkspaceHeader.svelte:100-107`, a `TreeItem` with `expanded={open}` and no icon, drawn in `.head` outside `.rows`). Expected: keeps its arrow. If the hiding class sits on the tree root rather than `.rows`, the header loses its only open/closed mark.
4. A root folder row of a multi-root workspace (`tree-rows.ts:162-173`, `kind: 'dir'`, depth 0). Expected: same rule as any folder row (no arrow, `folder` / `folder_open`). Not stated.
5. A file with nested files (`row.nests === true`, `FileRow` `opens`). It draws a chevron today. Expected: decide whether it loses it under `hidden`. If it does, nothing shows whether it is open. Not stated, and not on the screen list.
6. The `..` row of a rooted tab (`up: true`, a leaf). Expected: no slot, glyph `folder`.
7. The new-name row of a folder (`NameInput.svelte:77-88`, a leaf). Expected: no slot under `hidden` whatever `file_icon_at_arrow` says.
8. A folder that cannot open, or an unreadable folder. Expected: as any folder.
9. The icon theme changing while the view is open. `held` is a rune. Expected: arrows appear or vanish and icons redraw without a reload, so the A3 rule must read `held` reactively.
10. The page before the config and the icon theme load (`fileIconAtArrow` gives null until the config's first message). Expected: arrows shown until both are known, which means a brief flash for a `hidden` or hiding-theme user. Not stated.
11. A theme that gives `folderExpanded` only in its `light` block, under a light colour theme (`setsOf`, `theme.ts:170-172`). Expected: counts as its own open icon there. A2's wording names only the base tables.
12. A theme whose `folderExpanded` names the same definition as `folder`, or a definition that draws nothing (`faceOf` null). Expected: the glyph pair, since open and closed would otherwise look alike or fall to the `folder` glyph for an open folder.
13. The ASCII stand-in of `folder_open` in `glyphs.yml`. This is drawn under a terminal theme, a visible part no one has ruled on. The brief leaves it to the builder.
14. A group key that is a symlinked folder path. Expected: matched to its listed folder. As written it falls to the unlisted tail, because the client holds `expandHome(path)` and not the real path (`folders.ts:126-127,182`).
15. The group with key `''` (`UNKNOWN_NAME` "(unknown)", `group.ts:33,199-200`). Expected: after the listed groups. By name, "(unknown)" sorts before every letter, so it heads the unlisted groups. Not stated.
16. A session whose working directory moves into another repository. Its group follows the latest `cwd` (`group.ts:104`, `fold.ts:230`). Expected under item 13: nothing moves while sessions work. The step does not cover this; it needs a ruling or a named exclusion.
17. A resumed or forked session whose transcript carries older stamps. Expected: placed by its first stamp, not where it started now. Not verified.
18. A session with no start stamp that gets one. Expected: decide where it sits; see Cases and checks 5.
19. The Terminals group. Covered by B1 (stays after, `SessionList.svelte:205-216`).
20. A limited Sessions tab. Covered by the last case.
21. A group whose folder is listed twice. This cannot happen: `folders.ts:183-186` refuses a twin with `findings.workspace.same_dir` and drops it.
22. An open workspace that is not the hub's file. `SessionList` reads `workspaces().folders`, the open workspace's list. Screen item 9 says "the hub workspace file's `folders:` list". Expected: the open workspace's list. The brief should say so.
23. The Session view's picker (`SessionPicker.svelte`). It keeps the server's newest-first order, so two views order the same groups differently. Not stated. Brief decision 2 names only the project page and the palette.
24. Size: `SessionList.svelte` is 507 lines against the 520 cap (`wc -l`), leaving 13 lines for B1.

## ADRs

None. `ls docs/adr` gives "ls: docs/adr: No such file or directory", exit 1.

## Dictated text

Brief ASCII check: `LC_ALL=C grep -n '[^ -~]' .scratch/migration/agents/briefs/O211.md` exits 1 (no non-ASCII).

- Screen list items 1 to 13 (`grep -n` lines 34-46) are Axel's ruled words. They hold, and they equal the plan's step line (diff above).
- The label "Folder arrows" (`grep -n -F 'Folder arrows'`: :40, :81). Holds; `titleOf` gives "Files: Folder arrows".
- The values `theme`, `shown`, `hidden` and the key `files.folder_arrows` (:50). Holds; no collision.
- The glyph name `folder_open` and the icons row `folder-open` (:56). Holds; the svg exists and the underscore form matches `folder_add`.
- "needs input" (:45, :86). Holds; it is the existing word `state_input: needs input` (`config/text/views/sessions/session-list.yml:68`).
- The report's first line "Everything in the brief is done" (:172). Holds; it is spec.md:86's own line.
- Expected outputs, not text the builder writes: "No such file or directory" (:5) and "All matched files use Prettier code style!" (:154).
- No comment, help sentence or heading is dictated word for word. A1's help and A5's sentence are described, not quoted, so nothing more is checked.

## Declined to judge

- Whether any approved app on this machine offers an icon theme with `hidesExplorerArrows: true` or with distinct open/closed folder icons. Settling it means reading `~/.oculus` or the machine settings, which the task forbids.
- Which Claude or Codex transcript records carry no timestamp, and what a resume or fork writes. It would need reading live transcripts, which is outside the brief check's scope; marked not verified above.
- Whether VS Code's Explorer keeps twisties on a nested-file parent or the workspace header under `hidesExplorerArrows`. That is an outside fact I did not look up, and it is not on the tree.
- How the Settings view draws a choice row's three values. I read only the title rule (`key-titles.ts`), not the choice control.

Usage: added57d516d46fe9, claude-opus-5-5, 206857 tokens, 75 tool uses, 7m 45s

## Closed

The brief was rewritten after the check, under open item 835's rulings (all five (a)); each finding is closed by the change named.

- Names, `workbench.yml:15` (`desc_behavior`): A1 adds `files.folder_arrows` there; the line is on the path list.
- Names, the comments of `folds.ts:162,171-173`: B4 rewrites them.
- Names, `docs/HELP.md:226`: part C carries its ruled wording (835 (2)(a)).
- Names, the Session view's picker: ruled 835 (3)(a); B1 orders it through the same function, `selectors.svelte.ts` on the path list.
- Names, the Apps guide: A7, `docs/apps.md:282-286` on the path list (spec.md's Apps guide rule).
- Names and Cases 3, `docs/templates.md`: no longer named.
- Premises, line numbers (`behavior.yml:543-546`, `files.ts:145-158`, `folds.ts:175-193`, `record.ts:226-230`, `fold.ts:228-237`, `reader.ts` 286 lines): corrected.
- Premises, `TreeItem.svelte` at 520 lines: stated, and A3 hides the arrows by a style of `Tree.svelte` over its rows.
- Premises, `FileRow`'s `opens` and nested files: stated, and A3 and decision 2 cover the nested-file parent.
- Cases 1, tests against spec.md:60: part D keeps only G163 (new, ruled 835 (1)(a)) and G13; the arrows are checked at the look.
- Cases 2, HELP.md against spec.md:74: the lines are now ruled (835 (2)(a)).
- Cases 4, the page-only cases: each is marked "look", and the Cases section says how a look case is reported.
- Cases 5, a session with no start stamp: B2 counts it as the newest, so it does not move when its first stamp is read; a case added.
- Cases, the checks of places the step does not change (Outline, Repositories tree mode): kept as look cases of item 8, with the project card's tree added.
- The question, items 1 to 8: every arrow case is a look case; A2 defines the theme's own open icon (different definition that draws something), so a theme whose open icon is the closed one gets the glyph pair.
- The question, item 8 and the project card's tree: A3 makes the hiding a prop of `Tree.svelte` whose default draws the arrows, handed by the Files view alone.
- The question, items 9 and 10, the real path: B1 matches a group by the folder's `dir` or `real`, and the page is sent `real`; a case added.
- The question, item 13, a session changing folder: ruled 835 (4)(a); B3 groups by the first working folder, `cwd` kept for resume; a case added.
- The question, verify 3's grep: removed.
- Implied inputs 1 to 8 (card tree, Notes section, workspace header, root rows, nested files, `..` row, new-name row, folders that cannot open): A3, decisions 2 and 3, and cases.
- Implied inputs 9 and 10 (theme changing while open, before the config loads): A3 reads reactively; decision 4; a case added.
- Implied inputs 11 and 12 (light-only `folderExpanded`, same definition as `folder`): A2 and two cases.
- Implied input 13, the stand-in of `folder_open`: ruled 835 (5)(a), `[o]` in A4.
- Implied inputs 14, 15, 22, 23 (link paths, "(unknown)", the open workspace's list, the picker): B1.
- Implied inputs 16 to 18 (a session changing folder, resumed or forked stamps, no start stamp): B2 and B3; a resumed or forked session is placed by its own first stamp, as `started` reads.
- Implied input 24, `SessionList.svelte` at 507 lines: B1's function lives in `src/lib/state/sessions/`, and the path list's size rule names the file.
- Cases, the ASCII gate, the filter, the list-item rules and "committed": Verify 4 is spec.md's perl form; the filter and the list-item rules are removed; Verify 6 says the regenerated files stay in the worktree.
- Base copy and unused-exports baseline: named at the top; Verify 7 compares with it.
- Dictated text added after the check, held line by line: the G163 sentence of part D is open item 835 (1)(a)'s words, and the two HELP.md lines of part C are open item 835 (2)(a)'s words (`grep -n 'G163, new\|grouped by workspace, in the order\|draws the Files view.s folder arrows' .scratch/migration/agents/briefs/O211.md`); the stand-in `[o]` is 835 (5)(a); each is ruled, ASCII, one line, and holds against spec.md's prose rules.
