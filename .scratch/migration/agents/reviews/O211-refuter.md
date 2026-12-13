# Step O211 refuter report (on /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O211, base e80a231bd)

A page this report cites (the rules file, a standard, a skill's text) is named with its section, never with a line number, since a page's lines move and a section's name does not. A finding in code keeps its `file:line`.

The report is written in the rules file's character set. A character outside it in a quoted line is written by its name in angle brackets, such as `<tab>` or `<em dash>`.

## Verification (rerun by the reviewer)

All commands were run from the worktree root. vitest was run with TMPDIR unset, `--maxWorkers=4`, at `nice -n 10`.

```
$ npx vitest run --reporter=dot <the builder's set 1: list-order, settings, writing, served-roots.client, reading-tab, ending.client, server/sessions hooks, transcripts, transcript-routes, background-agents, overrides, usage-sessions, git/folder, limited, owner-rows, discard-untracked, diff-read, routes/sessions terminal, compose, terminal-chat, website-files, checks/config config, config-folder, glyph-config, checks/source catalog-file-keys, keys, layers/catalogs, checks/tree boundaries, size>
 FAIL  |unit| tests/checks/source/catalog-file-keys.test.ts > catalog file keys > has a reader for every top-level key of every catalog file
Error: Test timed out in 5000ms.
 Test Files  1 failed | 28 passed (29)
      Tests  1 failed | 483 passed | 2 skipped (486)

$ npx vitest run --reporter=dot tests/checks/source/catalog-file-keys.test.ts      (alone)
 Test Files  1 failed (1)
      Tests  1 failed (1)
$ uptime
23:32  up 8 days, 12:11, 1 user, load averages: 7.63 8.18 9.47
$ npx vitest run --testTimeout=60000 tests/checks/source/catalog-file-keys.test.ts  (diagnostic only; no threshold changed)
 Test Files  1 passed (1)
      Tests  1 passed (1)
   Duration  8.64s (transform 1.23s, setup 0ms, import 2.09s, tests 6.41s, environment 0ms)

$ npx vitest run --reporter=dot <the builder's set 2: cv-fields, paper-fields, routes/docs/audit, hpc/submit, apps/tools language-features, scm, decorations, languages, terminals/host-end>
 Test Files  9 passed (9)
      Tests  162 passed (162)

$ npx vitest run tests/state/sessions/list-order.test.ts tests/data/sources/config/settings/settings.test.ts -t "order of the Sessions list|folderArrows"
 Test Files  2 passed (2)
      Tests  13 passed | 76 skipped (89)

$ <the 33 changed files outside .scratch and docs/diagrams> | xargs npx prettier --check
Checking formatting...
All matched files use Prettier code style!

$ <the changed .ts and .svelte files> | xargs npx eslint
(no output) eslint exit 0

$ LC_ALL=C perl -ne '... ASCII gate ...' $(find src tests bin config -type f ! -name local.yml)
bfs: error: bin: No such file or directory.
(no line printed by perl) exit 0
$ LC_ALL=C grep -c '[^ -~]' docs/HELP.md docs/apps.md
docs/apps.md:0
docs/HELP.md:0

$ npm run check
COMPLETED 4757 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS

$ sh utils/unused-exports.sh | diff ../migration-O211-base/unused-exports.txt -
270c270
< src/lib/server/root/context.ts: OculusRequest, ContextDependencies
---
> src/lib/server/root/context.ts: ContextDependencies
$ git diff e80a231bd -- src/lib/server/root/ src/app.d.ts | wc -l
       0

$ wc -l <every changed file>   (all equal to the report's table; model-sessions.ts 880, selectors.svelte.ts 874, TreeItem.svelte 520, SessionList.svelte 508)
$ ls tests/state/sessions | wc -l ; ls src/lib/state/sessions | wc -l ; sh utils/tree/folder-check.sh
       8
      10
folder-check exit 0

$ grep -rn RowIcon src --include=*.svelte
src/lib/ui/tree/TreeItem.svelte:61:    import RowIcon from './row/RowIcon.svelte';
src/lib/ui/tree/TreeItem.svelte:154:    <RowIcon {file} {folder} {expanded} {glyph} {glyphStyle} {picture} />
$ grep -rln hidesExplorerArrows --include=*.json . | grep -v node_modules
(nothing)
$ grep -n "row.kind === 'dir' || (hit.twisty" src/lib/views/shared/explorer/tree/control/pressing.ts
53:        else if (row.kind === 'dir' || (hit.twisty && row.nests === true)) deps.ontoggle(row);
$ git show e80a231bd:src/lib/server/files/fs.ts | grep -n "real: real ??" ; git show e80a231bd:src/lib/state/sources/fs-transport.ts | grep -n "real: z.string().optional"
440:                real: real ?? '',
248:        real: z.string().optional().catch(undefined),

Case-run evidence, rerun inline with `node --input-type=module -e` (no file written; the builder's program needs a runes shim whose source the report does not quote):
icon theme cases (readIconTheme, hasOpenFolderIcon, name 'src'):
folder and different folderExpanded {"hides":false,"ownOpen":true}
folder only {"hides":false,"ownOpen":false}
folderExpanded same definition as folder {"hides":false,"ownOpen":false}
folderExpanded only in light, light colour theme {"hides":false,"ownOpen":true}
hidesExplorerArrows true {"hides":true,"ownOpen":false}
hidesExplorerArrows false {"hides":false,"ownOpen":false}
hidesExplorerArrows absent {"hides":false,"ownOpen":false}
hidesExplorerArrows "true" {"hides":false,"ownOpen":false}
moved session (foldClaude /repos/alpha then /repos/beta, finish, group):
{"cwd":"/repos/beta","first":"/repos/alpha"}
["/repos/alpha"]
folderArrows over the shipped config:
{"v":"theme","p":[]}
{"v":"theme","p":["files.folder_arrows: choice"]}
["files.folder_arrows must be one of theme, shown, hidden, not \"sideways\"; the default is used"]
shipped findings 0

$ for s in <the two ruled HELP.md lines>; do grep -nxF -- "$s" docs/HELP.md; done
227:- The sessions are grouped by workspace, in the order of the workspace's folders, other groups after them by name; inside a group pinned first, then by start time, newest first.
206:- `files.folder_arrows` draws the Files view's folder arrows as the icon theme says (theme, the default), always (shown) or never (hidden); with them hidden an open folder draws an open-folder icon.
```

The one red line is a 5000 ms timeout in `tests/checks/source/catalog-file-keys.test.ts` at a load average of 7.6 to 9.5. The step reaches that file, since it adds catalog keys. With a longer timeout the test passes, its tests taking 6.41 s. The builder's report says this file passed in its set 1.

## Verdicts

Items of the brief's "What to build", in its numbering:

- A1: holds. `config/defaults/behavior.yml` has `folder_arrows: theme` and the block comment names the three values. `config/options/behavior.yml` has the `choice` row `[theme, shown, hidden]` with help naming `hidesExplorerArrows`. `folderArrows` is in `files.ts:171-184` and registered in `problems.ts:24,60` beside `fileIconAtArrow`. `desc_behavior` names `files.folder_arrows`. The inline run gives `theme` with no finding for an absent key, and `theme` with the finding "must be one of theme, shown, hidden" for `sideways`.
- A2: holds. `theme.ts` sets `hidesExplorerArrows: raw.hidesExplorerArrows === true`. `hasOpenFolderIcon` reads `folderNamesExpanded`, else `folderExpanded`, from `setsOf` (light first), and needs a face that draws and differs from the closed face. `held.svelte.ts` has `iconThemeHidesArrows` and `ownOpenFolder`, both false with no theme held. The inline run gives the expected answer for all eight theme cases.
- A3: holds. The prop `arrowsHidden` defaults to false in `Tree.svelte` and `RootedTree.svelte`, and only `Files.svelte` and `Notes.svelte` hand it in. `.foldless` sits on `ul.rows`, and the header is drawn in `.head` outside `.rows`. It sets `--tree-twisty: none` and `--tree-leaf-twisty: none`. The value is a `$derived` of `configMap()` and `held.theme`, which is `$state`. The arrows show until `folderArrows` stops answering null. `TreeItem.svelte` changed, against the brief's "it is not changed": see Spec 2.
- A4: violated. The behaviour is built, but not through the mechanism the brief names (Spec 1). The rename row of an open folder does not get the open glyph (Spec 3).
- A5: holds. The help of `files.file_icon_at_arrow` ends "It changes nothing while files.folder_arrows hides the arrows". `Tree.svelte:134-136` reads `fileIconAtArrow` only when `!arrowsHidden`.
- A6: holds. `pressing.ts` and the keymap are unchanged. A press on a `dir` row toggles it whatever part of the row is hit (`pressing.ts:53`).
- A7: holds. `docs/apps.md` has a new bullet under "Themes and file icon themes" that names `hidesExplorerArrows`, `files.folder_arrows: theme` and which open icon counts as the theme's own.
- B1: holds. `orderedGroups` is in `folds.ts:78-87`. `listGroups` and `sessionsByWorkspace` (`selectors.svelte.ts:649`) both order through it, and `group.ts`'s server order is unchanged. The page already received `real` at the base (`fs.ts:440`, `fs-transport.ts:248,260`), so no change to `folders.ts` was needed (Spec 4). The Session view's picker orders its groups only, not the rows inside them (Spec 5).
- B2: holds. Rows are ordered by `rank` (pinned 0, others 1), then `newestStart` (a null start counts as newest), then `byText(id)`. `needsInput` is out of the rank and still drives `rowState` (`folds.ts:133`). G163 rows 4 to 10 test this.
- B3: holds for the group. `workIn` (`record.ts:242-245`) is called from `fold.ts:232` and `codex.ts:224,233`, and `group.ts:108` places a session by `firstCwd`. The change also moves every other reader of `session.workspace` to the first folder, which no item asks for and the report does not state (Behaviour 1).
- B4: holds. The list's filter, folds, words, archive and menus are unchanged in the diff. The comments of `folds.ts` (`:162` and the `listGroups` doc) are rewritten.
- C: holds. `grep -nxF` finds both ruled lines word for word, at `docs/HELP.md:206` (after the Files view's last line) and `:227`.
- D: holds. G163 is `tests/state/sessions/list-order.test.ts`, one table of 10 rows covering every input part D lists. G13 is `settings.test.ts`, describe 'folderArrows', with 3 rows. There is a minor table-shape point in Standards 2.

Cases of the brief's "Cases":

- `files.folder_arrows` absent: met. The inline run gives `{"v":"theme","p":[]}`, and the G13 row 'nothing set' gives the synthetic default `shown`.
- `files.folder_arrows: sideways`: met. The inline run gives `theme` and the finding "files.folder_arrows must be one of theme, shown, hidden, not "sideways"; the default is used".
- `theme`, Seti (look): met by reading. With Seti no theme is held, so `iconThemeHidesArrows()` is false and `hidesFolderArrows(config, false)` is false for `theme`. The drawing is for the look.
- `shown`, Seti (look): met by reading. `arrowsHidden` is false, so `arrowless` follows `file_icon_at_arrow` as at the base.
- `hidden`, Seti (look): met by reading for the arrows and the glyph pair: `.foldless` hides both slot variables, `FileRow` withholds `folder` and hands `folder_open` for an open folder. That the indent of a depth-2 row is two levels with no gap is only seen at the look.
- `hidden`, multi-root (look): met by reading. Root rows are `FileRow` rows inside `ul.rows`.
- `hidden`, a file with nested files (look): met by reading. Its twisty is hidden and its nested rows draw when it is open. The mouse press on such a file is open item 836.
- `hidden`, new-name row (look): met by reading. `NameInput` is inside `ul.rows`, and `arrowless` is false under hidden.
- `hidden`, theme with `folder` and a different `folderExpanded`: met. The inline run gives `ownOpen: true`; `FileRow` then hands `folder`, and `RowIcon` draws `themedFolder(name, expanded)`.
- `hidden`, `folder` only or the same definition: met. The inline run gives `ownOpen: false` for both, so the glyph pair draws.
- `hidden`, `folderExpanded` only in `light`, light colour theme: met. The inline run gives `ownOpen: true`.
- `theme`, `hidesExplorerArrows` true / false / absent / not a boolean: met. The inline run gives hides true, false, false, false, and `hidesFolderArrows` hides only for `theme` with true.
- `theme`, icon theme changed while open (look): met by reading. `arrowsHidden` and `ownOpenFolder` read `held`, which is `$state`, inside `$derived`.
- `hidden`, click and Right/Left (look): met by reading. See `pressing.ts:53`; the glyph is `folder_open` when `row.open`.
- `hidden`, project card tree, Repositories tree mode, Outline (look): met by reading. `ProjectTree` uses `RootedTree` without the prop (default false). `grep -rn tree-twisty src` finds only `TreeItem.svelte:367` and `Tree.svelte:438`.
- `hidden`, workspace header (look): met by reading. The header is in `.head`, outside `ul.rows`.
- `hidden`, Notes section (look): met by reading. `Notes.svelte` hands `arrowsHidden`, and its head is the `header` snippet, outside `.rows`.
- Settings view, Files section (look): met by reading of the options row and the help text.
- `glyphs.yml` and `icons.yml` with `folder_open`: met. The diff adds `folder_open: "[o]"` and `folder_open: folder-open`, the inline run counts 0 shipped findings, and `glyph-config.test.ts` passes.
- Sessions research-hub / oculus / cathedra: met (G163 row 1).
- Sessions `migration-O209`, `zeta`, "(unknown)": met (G163 row 3, the worktree named `migration-step`, which sorts in the same place).
- Sessions, listed folder through a link: met (G163 row 2).
- Sessions, pinned yesterday / hour ago / now, and the hour-ago session writing: met (G163 rows 4 and 5).
- Sessions, needing input an hour ago beside one started now: met for the order (G163 row 7). By reading, the waiting row keeps its mark (`rowState`, `folds.ts:133`, unchanged).
- Sessions, a new session with no stamp: met (G163 rows 8 and 9).
- Sessions, a row unpinned: met (G163 row 6).
- Sessions, a session that changes repository: met. The inline run gives `cwd` `/repos/beta`, `firstCwd` `/repos/alpha` and the group `/repos/alpha`. Resume reads `row.cwd` (`session-list.ts:138`, `DetailsSection.svelte:127`). See Behaviour 1 for what else follows the first folder.
- Sessions, `folders:` reordered (look): met by reading. `listGroups` takes `workspaces().folders`, a reactive query.
- Sessions limited to a folder: met by reading. `sessionsInFolder` limits the tree before `listGroups` orders it.
- Session view's picker (look): met by reading for the group order (`SessionPicker.svelte:43` draws `sessionsByWorkspace(false)`). See Spec 5 for the rows inside a group.

## 1. Spec

- Spec 1. `src/lib/views/shared/explorer/tree/FileRow.svelte:416-420,430-431`: `"const themed = $derived(row.kind === 'dir' && (!arrowsHidden || ownOpenFolder(row.name)));"` and `"glyph={row.kind === 'dir' ? folderGlyph : undefined}"`.
  - What is wrong: the brief names the shape in A4: "`RowIcon.svelte` takes the open glyph as a prop whose default leaves every other tree as it is". `RowIcon.svelte` is unchanged. `FileRow` instead picks the glyph and withholds `folder` itself, so this is a substitute mechanism. The report's first line raises it.
  - Why the named shape was not built, checked by reading: `RowIcon` is drawn only at `TreeItem.svelte:154`, with a fixed prop list. A new prop has to be declared and passed by `TreeItem`, which is at 520 lines, the most the brief allows it. With arrows shown, `FileRow` and `NameInput` draw as at the base: `themed` is true for every `dir` and the glyph is `folder`. So no other tree changes.
  - Failure scenario: by reading, none in what the Files view draws. The step lands with a mechanism the brief did not name, and a later reader of `RowIcon` finds no open-glyph prop where the brief says one is.
  - Verdict: A4 violated (mechanism). The orchestrator accepts the substitute or amends A4.
- Spec 2. `src/lib/ui/tree/TreeItem.svelte:367`: `"display: var(--tree-twisty, inline-flex);"` and its comment at `:379`.
  - What is wrong: the brief says "`TreeItem.svelte` is 520 lines ... so it is not changed: the hiding is a style of the tree that draws through it". The file is changed (2 lines changed, still 520).
  - Why: by reading, the departure is the one the repository's check requires. `tests/checks/tree/boundaries.test.ts` 'lets no view or shell component style a primitive own class' refuses a `:global(.twisty)` rule in `Tree.svelte`, and `tests/checks/tree/allow-styling.ts:4-8` says such a coupling is undone "by giving the primitive the prop or the token it is missing". The default `inline-flex` equals the base value. `grep -rn tree-twisty src` shows `Tree.svelte`'s `.foldless` is the only setter, so no other tree changes.
  - Failure scenario: none at runtime. The brief's premise is wrong, and the landing should record that `TreeItem.svelte` took a token.
  - Verdict: none (A3 holds).
- Spec 3. `src/lib/views/shared/explorer/tree/NameInput.svelte:93` (`glyph={row.kind === 'dir' ? t('files.folder_glyph') : undefined}`) with `:462-464` (`themed`).
  - What is wrong: A4 asks that, while the arrows are hidden, an open folder draws `folder_open`, or the theme's open icon. The rename row of an existing open folder is a `NameInput` (`Tree.svelte:354-361`, `row.editing !== undefined`). It always draws the closed glyph `folder` and passes no `expanded`, so a theme draws its closed icon too.
  - Failure scenario: Files view, `files.folder_arrows: hidden`, an open folder renamed with F2. While the input shows, the folder draws the closed glyph with its children listed under it, and with the arrows hidden nothing else on the row says it is open. Judgment call 8 covers only the new-name row ("the row is never open"). At the base the rename row also draws the closed icon, but it then had no promise to keep.
  - Verdict: A4 (partial reach, in addition to Spec 1).
- Spec 4. Brief, "What is on the tree" ("`rootsOf` (`:220-227`) sends the page `dir` alone"), and B1 ("The page is sent each folder's `real` path beside its `dir`").
  - What is wrong: the folders reach the page through `workspacesAnswer`, not `rootsOf`. At the base `workspacesAnswer` already sends `real: real ?? ''` (`fs.ts:440`, `git show e80a231bd`), and `fs-transport.ts:248,260` already keeps it. So the premise does not reproduce as the brief uses it, and `folders.ts` is correctly left unchanged. The report raises this. A folder that does not exist arrives with `real: ''`, and `folderPlace` never matches the key `''`.
  - Failure scenario: none. The landing books the brief's premise as wrong.
  - Verdict: none (B1 holds).
- Spec 5. `src/lib/views/shared/sessions/SessionPicker.svelte:42-53`: `"items: workspace.areas.flatMap((area) => area.sessions).map(..."`.
  - What is wrong: ruling 835 (3)(a) reads "the picker takes the same order as the Sessions list", and the step line says "the Session view's session picker takes the same order". B1 and the picker's case carry only the group order. Inside a group the picker still lists in the server's order: areas, then sessions, each sorted newest activity first (`group.ts:340-348`, `sortByActivity`). So its rows differ from the Sessions list's (pinned, then start) and move while sessions work.
  - Failure scenario: two sessions in one group, the older one writing a line. In the Sessions list the order stays, but in the Session view's picker menu the writing session jumps to the top of its group.
  - Verdict: none against the brief's text (B1 and the picker case met as written). The orchestrator decides whether ruling 835 (3) covers the rows.
- Spec 6. The builder's report, "Other notes on the spec": "the case-run program in `.agents/scratch/` was edited once with `sed -i ''` (renaming two identifiers in that scratch file)".
  - What is wrong: under the rules file's "What every package obeys" (case-run programs and scripts), a `sed -i` that changes a file is a script that needs the brief's approval. The brief says "No script is written for this step", and no ruling approves one.
  - What it touched: only the removed scratch program, and nothing in the diff. Its only product is the program's after-change output. That output is reproduced independently above (inline runs) and by the G163 and G13 rows.
  - Failure scenario: none in the diff. Under the refute skill's "Finding dispositions" it is raised to Axel rather than closed by naming it.
  - Verdict: none.

## 2. Proof

- Proof 1. The builder's report, "The cases' first run": `"node --import ./.agents/scratch/runes.mjs .agents/scratch/cases.ts"`.
  - What is wrong: the case-run rule asks for the program's source to be quoted so the reviewer can run it again. The shim `runes.mjs` that the command loads is not quoted, and both files were removed. The quoted program also imports `folds.ts`, which the report says needs that shim.
  - What the rerun showed: the icon theme, reader and moved-session lines were reproduced inline (above) and match the report. The `listGroups` lines were not rerun through the program; the G163 rows that pass cover them.
  - Failure scenario: a reviewer or the landing cannot rerun the quoted program as written, so its first-run column rests on the builder's word for the lines no test covers. One such line is the first run of the moved-session case, `{"cwd":"/repos/beta","first":"no field"}`.
  - Verdict: none.
- Proof 2. The builder's report, "Judgment calls" 2: `"Terminal.svelte (terminalChoices, whose choice list now follows the folder order)"`.
  - What is wrong: by reading, `terminalChoices` (`folds.ts:345-380`) maps `terminals` in their own order and uses the sessions only as a lookup (`terminalSession`, `session-link.ts:61-68`, `records.find`). The choice list does not follow the folder order. The claim names no command.
  - Failure scenario: at the look the orchestrator looks for a reordered terminal choice list that is not there, or books a visible change that did not happen.
  - Verdict: none.
- Proof 3. The builder's report, the DONE / NOT DONE row "1 vitest | green | "Test Files  29 passed (29) ..."".
  - What the rerun showed: in this review the same set gave "1 failed | 28 passed (29)". The failure was a 5000 ms timeout in `catalog-file-keys.test.ts` at load average 7.6 to 9.5, and the test passes in 6.41 s with a longer timeout.
  - No decision rests on the difference beyond the landing's own `npm run test:quick`. It is named here because the step reaches that file (catalog keys added).
  - Failure scenario: the landing's gate on a loaded machine shows the same timeout and it is read as a regression of this step.
  - Verdict: none.

## 3. Standards

- Standards 1. The builder's report as a whole.
  - What is wrong: the rules file's "Token discipline" says "The report states how many times you ran the last round of checks and any whole-suite command". The report states neither (`grep -niE "times|once|whole-suite|test:quick"` over the report finds no such sentence).
  - Failure scenario: the orchestrator cannot tell from the report whether the last round ran once or whether a whole-suite command ran, which the rules file makes a finding when it happens.
  - Verdict: none.
- Standards 2. `tests/data/sources/config/settings/settings.test.ts:417`: `"expect(folderArrows({})).toBeNull();"` inside the `it.each` body.
  - What is wrong: the rules file's test rule asks for a table "with one row per input that gives a different outcome". The empty-catalog input, with the outcome null, has no row of its own and is asserted again in each of the three rows.
  - Failure scenario: a reader counts three rows for three outcomes when there are four, and a failure of the null case reports under the title of an unrelated row ('reads nothing set').
  - Verdict: none.
- Standards 3. `src/lib/state/client/selectors.svelte.ts:643-647`: `"Asking for the dismissed ones gives the tree as the payload holds it, so ordered."`
  - What is wrong: the function now returns the payload's tree reordered by `orderedGroups` in both branches. "as the payload holds it" now reads as the server's order, which the sentence then contradicts with "so ordered".
  - Failure scenario: a reader of `sessionsByWorkspace(true)` takes it for the server's newest-first order and orders it again, or relies on server order where there is none.
  - Verdict: none.

## 4. Behaviour

- Behaviour 1. `src/lib/server/sessions/group.ts:108`: `"let workspace = workspaceOf(clean(record.firstCwd), roots, resolved);"`.
  - What is wrong: `workspace` is not only the group key. Every page reader of `session.workspace` now gets the first folder's repository instead of the latest one's:
    - the Files view's follow mode (`followedDirOf`, `src/lib/state/sources/explorer/view/tab-roots.ts:90-101`, "a session's workspace, else its folder");
    - the session's Changes section (`ChangesSection.svelte:64-66` and `ChangesRepository.svelte:57`, which read git for `record.workspace` and root the changed files there);
    - Details' pinnable areas (`DetailsSection.svelte:88`, `pinnableAreas(record.workspace)`);
    - the session's area. `vote` (`group.ts:242-254`) drops any area outside the workspace, so a moved session's latest `cwd` no longer chooses its area, which falls to file votes inside the first repository or to `(general)`.
  - Neither the brief (B3 asks for the group alone; ruling 835 (4)(a) speaks of the group) nor the report's "Visible changes" table states these changes. The table's moved-session row names only the list and Resume/export.
  - Failure scenario: a session started in `~/workspace/oculus` that `cd`s into `.agents/worktrees/migration-O211` (its own git root) and edits there. At the base its Changes section showed the worktree's changes and Files follow mode opened the worktree. After this step the Changes section reads oculus's main checkout, so the worktree's edits are missing or misplaced, and follow mode opens the oculus root.
  - Verdict: none against an item's text (B3 holds for the group). This is a change no item asks for, stated nowhere; whether these readers should follow the first or the latest folder is the orchestrator's or Axel's call.

## Declined to judge

- `npm run diagrams` and `npm run docs:palette`, which write files. The regenerated `docs/diagrams/*.dot` deltas were read and agree with the new imports: views to state +2, views to ui +4, state/client to state/sessions +1. `tests/checks/diagrams` was not run.
- Whether the `catalog-file-keys.test.ts` timeout comes from this step or from the machine's load. Settling it needs the same test run at the base under the same load. The base copy holds no `node_modules`, and a second checkout would mean writing files.
- What the screen draws: the indent of a depth-2 row with no arrow, the place of the indent guides (`--tree-guide-shift` is half the icon box, so a guide now falls under the parent's icon centre), and the Settings view's choice row. These are seen at the look on landing.
- The builder's case-run program as quoted. It needs the unquoted `runes.mjs` shim and a file written to run; its parts were reproduced inline instead (Proof 1).
- Whether the substitute mechanism of A4 (Spec 1), the token added to `TreeItem.svelte` (Spec 2) and the reach of ruling 835 (3) to the picker's rows (Spec 5) are accepted. These are the orchestrator's or Axel's calls.
- Open item 836 (a press on a nesting file under hidden arrows) is not raised again. On A6, the only other point found by reading: with the arrow hidden `hit.twisty` can never be true, and the nesting file at `pressing.ts:53` is the only branch that reads it, so no other press path changes.
- Whether code-point order (`byText`) for groups on no list is what Axel means by "by name". An upper-case name sorts before every lower-case one. The report states this as judgment call 3, and it is his call.

Reviewer usage: abadd08f99185611b, claude-opus-5-5, 285534 tokens, 87 tool uses, 13m 59s.

# Repair round 1, refuted

Two checks are red on the worktree, and both failures first appear in this round. Neither is in the builder's closing set. `tests/checks/source/keys.test.ts` fails on the computed text key the round added to `NameInput.svelte` (item 1). `tests/checks/source/comment-width.test.ts` fails on a 101-column comment the round added to `tests/state/sessions/list-order.test.ts` (item 3, G163). Both are one-line fixes at landing. Every other claim of the round reproduces.

## Verification

All commands were run from `/Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O211`, with vitest at `env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=4`.

The vitest set covering the changed files: list-order, settings, tests/server/sessions/* (6 files), usage refresh, served-roots.client, reading-tab, ending.client, git/folder, limited, owner-rows, discard-untracked, diff-read, routes/sessions terminal, compose and terminal-chat, checks/tree boundaries, size and duplication, checks/source keys, history, comment-width, strip-types and catalog-file-keys, checks/config config, config-folder, glyph-config and setting-findings, layers/catalogs, views/shared/explorer (4 files), website-files and routes/docs/audit.

```
$ uptime
 0:02  up 8 days, 12:41, 1 user, load averages: 3.98 3.77 4.63
$ ... --reporter=dot <the 39 files above>
 Test Files  4 failed | 35 passed (39)
      Tests  4 failed | 546 passed | 2 skipped (552)

$ ... --reporter=dot <the checks/source files, duplication, explorer, audit, website-files>
 FAIL  |unit| tests/checks/source/catalog-file-keys.test.ts > catalog file keys > has a reader for every top-level key of every catalog file
Error: Test timed out in 5000ms.
 FAIL  |unit| tests/checks/source/comment-width.test.ts > a comment line > ends by the hundredth column everywhere under src, tests and utils
AssertionError: expected [ Array(1) ] to deeply equal []
+ Received
+ [
+   "tests/state/sessions/list-order.test.ts:56",
+ ]
 FAIL  |unit| tests/checks/source/history.test.ts > no history in code > names no package id, date or session in any comment
Error: Test timed out in 5000ms.
 FAIL  |unit| tests/checks/source/keys.test.ts > text keys > uses literals except at the documented computed prefixes
AssertionError: expected [ Array(1) ] to deeply equal []
+ Received
+ [
+   "lib/views/shared/explorer/tree/NameInput.svelte: t(openFolder ? 'files.folder_open_glyph' : 'files.folder_glyph')",
+ ]
 Test Files  4 failed | 8 passed (12)
      Tests  4 failed | 170 passed (174)

$ ... --reporter=dot tests/checks/source/history.test.ts            (alone, load 5.71)
 Test Files  1 failed (1)
      Tests  1 failed | 5 passed (6)
$ ... --reporter=dot tests/checks/source/catalog-file-keys.test.ts  (alone)
 Test Files  1 failed (1)
      Tests  1 failed (1)
$ ... --testTimeout=60000 history.test.ts catalog-file-keys.test.ts (diagnostic only; nothing committed changed)
 Test Files  2 passed (2)
      Tests  7 passed (7)
   Duration  8.18s (transform 1.19s, setup 0ms, import 2.32s, tests 13.09s, environment 0ms)

$ awk 'NR==56{print length($0)": "$0}' tests/state/sessions/list-order.test.ts
101: /** A group of the server's tree holding the sessions, each listed under the workspace it sits in. */
$ grep -n "folder_glyph\|folder_open_glyph" <snapshot NameInput> <worktree NameInput>
migration-O211-round-1/src/lib/views/shared/explorer/tree/NameInput.svelte:94:    glyph={row.kind === 'dir' ? t('files.folder_glyph') : undefined}
migration-O211/src/lib/views/shared/explorer/tree/NameInput.svelte:103:        ? t(openFolder ? 'files.folder_open_glyph' : 'files.folder_glyph')

$ ... --reporter=dot <the builder's round set, as quoted, with tests/state/system/machine/usage/refresh.test.ts>
 Test Files  21 passed (21)
      Tests  294 passed (294)
$ ls tests/state/system/machine/usage/
ls: tests/state/system/machine/usage/: No such file or directory
$ ... --reporter=dot tests/server/machine/usage/refresh.test.ts tests/checks/utils/claude-usage.test.ts
 Test Files  2 passed (2)
      Tests  4 passed (4)

$ ... --reporter=verbose list-order.test.ts settings.test.ts -t "order of the Sessions list|folderArrows"
 (11 G163 rows and 4 folderArrows rows, each marked passed)
 Test Files  2 passed (2)
      Tests  15 passed | 76 skipped (91)

$ bash -c '... npx prettier --check <the 36 changed files outside docs/diagrams and .scratch, the two new files included>'
Checking formatting...
All matched files use Prettier code style!
$ npx eslint <the changed .ts and .svelte files>
eslint exit 0

$ LC_ALL=C perl -ne '...ASCII gate...' $(find src tests bin config -type f ! -name local.yml)
bfs: error: bin: No such file or directory.
gate exit 0
$ LC_ALL=C grep -c '[^ -~]' docs/HELP.md docs/apps.md
docs/apps.md:0
docs/HELP.md:0

$ nice -n 10 npm run check
1797203173035 COMPLETED 4758 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
$ sh utils/unused-exports.sh > <my scratch>; diff ../migration-O211-base/unused-exports.txt <my scratch>
270c270
< src/lib/server/root/context.ts: OculusRequest, ContextDependencies
---
> src/lib/server/root/context.ts: ContextDependencies
$ sh utils/tree/folder-check.sh
folder-check exit 0
```

The case-run programs the report quotes in full (`cases.ts`, `rows.ts`, `runes.mjs`, at report lines 489-603, 644-715 and 719-734) were copied into the reviewer's scratch folder and run from there with `TMPDIR` and `GIT_CEILING_DIRECTORIES` set to it, once against the base copy and once against the worktree. The output matches the report's line for line:

```
=== migration-O211-base
folder_arrows absent: {"value":"threw: config/options/behavior.yml holds no entry, or no default that reads, for files.folder_arrows, so files.folder_arrows cannot be read","problems":[]}
...
moved session, its record: {"cwd":"<place>/oculus/.agents/worktrees/step","firstCwd":"no field"}
moved session, as grouped: {"treeWorkspace":"<place>/oculus/.agents/worktrees/step","workspace":"<place>/oculus/.agents/worktrees/step","listedUnder":"no field","area":"<place>/oculus/.agents/worktrees/step"}
=== migration-O211
folder_arrows absent: {"value":"theme","problems":[]}
folder_arrows sideways: {"value":"theme","problems":["files.folder_arrows: choice"]}
folder_arrows sideways, the findings naming the key: ["files.folder_arrows must be one of theme, shown, hidden, not \"sideways\"; the default is used"]
shipped config, icon, behavior and setting findings (count): 0
theme, folder and a different folderExpanded: {"hides":false,"ownOpen":true,"closed":{"kind":"image","src":"a.svg"},"open":{"kind":"image","src":"b.svg"}}
theme, folder only: {"hides":false,"ownOpen":false,...}
theme, folderExpanded the same definition as folder: {"hides":false,"ownOpen":false,...}
theme, folderExpanded only in light, light colour theme: {"hides":false,"ownOpen":true,...}
theme, hidesExplorerArrows true: {"hides":true,"ownOpen":false,"closed":null,"open":null}
theme, hidesExplorerArrows false / absent / "true": {"hides":false,...}
moved session, its record: {"cwd":"<place>/oculus/.agents/worktrees/step","firstCwd":"<place>/oculus"}
moved session, as grouped: {"treeWorkspace":"<place>/oculus/.agents/worktrees/step","workspace":"<place>/oculus/.agents/worktrees/step","listedUnder":"<place>/oculus","area":"<place>/oculus/.agents/worktrees/step"}

=== migration-O211-base (rows.ts with the shim)
G163 a session that moved into its own worktree, answered: ["/u/workspace/oculus/.agents/worktrees/migration-step: moved","/u/workspace/oculus: o"]
G13 a configuration with no catalog yet, answered: {"value":"threw: files.folderArrows is not a function","problems":[]}
=== migration-O211
G163 a session that moved into its own worktree, answered: ["/u/workspace/oculus: moved o"]
G13 a configuration with no catalog yet, answered: {"value":null,"problems":[]}
```

`git status --short` printed the same 44 lines before and after the runs. `find ../migration-O211-base -newer ../migration-O211-round-1/files.txt -type f` printed nothing.

## Verdicts

Items of the brief's "What to build", over the whole diff since the base:

- A1: holds. The reader output is above, and the folderArrows table passes 4 of 4.
- A2: holds. The eight icon theme cases give the expected answers above.
- A3: holds. `arrowsHidden` is handed only by `Files.svelte` and `Notes.svelte`, and `.foldless` sets `--tree-twisty` and `--tree-leaf-twisty`. The `TreeItem.svelte` token was accepted by the orchestrator (Spec 2).
- A4: holds in behaviour. The mechanism was accepted by the orchestrator (Spec 1), and the rename row of an open folder now draws the open icon (round item 1). Its new line fails `keys.test.ts` (Standards 1).
- A5: holds.
- A6: holds. `pressing.ts` and the keys are unchanged. Open item 836 is not raised again.
- A7: holds.
- B1: holds. `orderedGroups` orders the groups in `listedGroups` and in `sessionsByWorkspace`, and `group.ts`'s server order is unchanged.
- B2: holds. G163 rows 5-11 cover it.
- B3: holds. `listedUnder` comes from `firstCwd`; `workspace`, the tree and the area vote read the latest `cwd`; resume and export read `cwd`.
- B4: holds.
- C: holds. HELP.md is unchanged in this round, and the first review found both lines word for word.
- D: holds in content: G163 has 11 rows and G13's `folderArrows` table has 4. The G163 file fails `comment-width.test.ts` (Standards 2).

Cases of the brief's "Cases":

- `folder_arrows` absent: met.
- `sideways`: met.
- `theme`, Seti (look): met by reading.
- `shown`, Seti (look): met by reading.
- `hidden`, Seti (look): met by reading.
- `hidden`, multi-root (look): met by reading.
- `hidden`, a nesting file (look): met by reading.
- `hidden`, new-name row (look): met by reading.
- Theme with a different `folderExpanded`: met.
- `folder` only, or the same definition: met.
- `folderExpanded` in `light` only: met.
- `hidesExplorerArrows` true / false / absent / not a boolean: met.
- Icon theme changed live (look): met by reading.
- `hidden`, click and Right/Left (look): met by reading.
- Other trees keep their arrows (look): met by reading.
- Workspace header (look): met by reading.
- Notes section (look): met by reading.
- Settings view row (look): met by reading.
- `glyphs.yml`/`icons.yml` with `folder_open`: met (glyph-config passes; 0 shipped findings).
- research-hub / cathedra / oculus order: met (G163 row 1).
- Worktree, `zeta`, "(unknown)": met (G163 row 3).
- Listed folder through a link: met (G163 row 2).
- Pinned / now / an hour ago, and the hour-ago session writing: met (G163 rows 5-6).
- A session needing input: met (row 8; `rowState` is unchanged).
- A new session with no stamp: met (rows 9-10).
- A row unpinned: met (row 7).
- A session that changes repository: met. The program output above and G163 row 4 show it listed under the first checkout, with its workspace, tree and area in the latest one and Resume on `cwd`.
- `folders:` reordered (look): met by reading.
- Sessions limited to a folder: met by reading. `sessionsInFolder` filters each session by its area or its `cwd`, and the groups are then formed by `listedUnder`.
- Session view's picker (look): met by reading, for both the groups and the rows inside them, through `listedGroups`.

Items of the round brief:

1. Holds for its text: the open glyph or the theme's open icon under hidden, the closed icon for a closed folder or a new name, unchanged under shown. Its line fails `keys.test.ts` (Standards 1).
2. Holds. `SessionPicker.svelte:49` calls `listedGroups`, the function `listGroups` calls, so no copy. The rows are ordered by pin, then start, then id.
3. Holds. Only `folds.ts:236` reads `listedUnder` (grep over src, tests, utils, config and docs). Every reader item 3 names still reads `workspace` or the tree, as at the base.
4. Holds. All three loaded files are quoted, and the rerun reproduces both runs.
5. Holds. `terminalChoices` (`folds.ts:369-371`) maps `terminals`, and `terminalSession` (`session-link.ts:61-68`) is a `records.find`.
6. Holds. The report's "Check runs" states the counts.
7. Holds. The row 'a configuration with no catalog yet' expects `{ value: null, problems: [] }`, and no other row asserts null.
8. Holds. See `selectors.svelte.ts:643-648`.

## 1. Spec

none

## 2. Proof

- Proof 1. In the report, "Checks of this round": the vitest list names `tests/state/system/machine/usage/refresh.test.ts`.
  - What is wrong: no such path exists (`ls` above). The quoted set gives "21 passed (21)" because the usage refresh test (`tests/server/machine/usage/refresh.test.ts`) never ran. The round moved the usage types into `accounts/model-usage.ts`, and that test file is the one the report meant to run.
  - What the rerun showed: the real file and `claude-usage.test.ts` pass, 4 of 4. `npm run check` also covers the type move.
  - Failure scenario: a reader takes the line as proof that the usage test ran after the split.
  - Verdict: none (item 6 and item 3's split hold by the rerun).
- Proof 2. The report's "Check runs" says the closing round "ran once" and lists the vitest set above.
  - What is wrong: that set contains none of the tree checks under `tests/checks/source`, which read every source file and so exercise every file the round changed. Two of them are red on lines this round added (Standards 1 and 2).
  - Failure scenario: the landing's `npm run test:quick` turns red on `keys.test.ts` and `comment-width.test.ts`, and the step cannot be booked until both lines are fixed.
  - Verdict: items 1 and 3 (their "Verify before you report").

## 3. Standards

- Standards 1. `src/lib/views/shared/explorer/tree/NameInput.svelte:102-104`: `glyph={row.kind === 'dir' ? t(openFolder ? 'files.folder_open_glyph' : 'files.folder_glyph') : undefined}`.
  - What is wrong: the text key passed to `t()` is computed, and `tests/checks/source/keys.test.ts` 'uses literals except at the documented computed prefixes' refuses it. `FileRow.svelte:103` writes the same choice as two literal calls.
  - Failure scenario: the landing's gate is red.
  - Fix at landing: `openFolder ? t('files.folder_open_glyph') : t('files.folder_glyph')`, then rerun keys.test.
  - Verdict: round item 1 (verification), A4.
- Standards 2. `tests/state/sessions/list-order.test.ts:56`: a 101-column doc comment.
  - What is wrong: the rules file asks for comments wrapped at 100 columns, and `comment-width.test.ts` refuses this line.
  - Failure scenario: the landing's gate is red.
  - Fix at landing: wrap the doc comment over two lines.
  - Verdict: round item 3 (its G163 row), D.

## 4. Behaviour

- Behaviour 1. `src/lib/views/shared/explorer/tree/NameInput.svelte:107`: `expanded={openFolder ? true : undefined}`.
  - What is wrong: under `hidden`, the rename row of an open folder now carries `aria-expanded="true"` (`TreeItem.svelte:185`); under `shown` it carries none, as at the base. The report's item 1 text says so, but its "Visible changes of this round" table does not list it. The state it announces is true.
  - Failure scenario: at the look, a screen reader announces "expanded" on the rename field under `hidden` only.
  - Verdict: none.
- Behaviour 2. `src/lib/server/sessions/group.ts:117-121`: `if (moved !== workspace) listedUnder = moved;`.
  - What is wrong: nothing against an item. A session that started in checkout A and moved into B, pinned to an area of B, stays listed under A, while Details offers only B's areas. The report states this as judgment call 3 of the round.
  - Failure scenario: a reader pins such a session to an area of the worktree it is in, and it stays in the first checkout's group.
  - Verdict: none (the orchestrator's call).
- Behaviour 3. `src/lib/views/shared/sessions/SessionPicker.svelte:49`: the picker passes `isTop`, the channel's mark, as its top rule, where the Sessions list passes `topNow[row.id] ?? isTop(row)` (`session-marks.svelte.ts:78`).
  - What is wrong: while a pin to the top is being written, the list draws the new order and the picker the old one. Round judgment call 4 states this.
  - Failure scenario: a reader pins a session and opens the picker within the write's round trip, and the two orders differ for that moment.
  - Verdict: none.

On the delta as a whole: no finding was closed by removing a check; no fix reaches beyond its finding (the `model-sessions.ts` split was needed by the 880-line limit and moved the `Usage*` types word for word, re-exported by `index.ts`); the split's direct importers import none of the moved types; `listedUnder` reaches its only writer `group.ts:129`, the placement in `model-sessions.ts:266` and `:316` (so `changes.ts:158` and `differences.ts:44` carry it), the fixture `sessions-fixture.ts:71` and its one reader `folds.ts:236`; no page-side schema strips it and no synthetic data builds a `GroupedSession`.

## Declined to judge

- `npm run diagrams` and `npm run docs:palette`, which write files. The round's `.dot` deltas agree with the one new import in `SessionPicker.svelte`. `tests/checks/diagrams` was not run.
- Whether the 5000 ms timeouts of `history.test.ts` and `catalog-file-keys.test.ts` come from the step or from the machine's load. Both pass with a longer timeout.
- What the screen draws: the open-folder icon on the rename row, the picker's rows and the indent under hidden arrows; seen at the look.
- Whether the round's `npx prettier --write` on `folds.ts` and `list-order.test.ts` counts as a script under the round's "Edit and Write tools only". The rules file names formatting as `npm run format`, which runs the same tool. The orchestrator's call.
- Every fact that only `git log` or another git command gives. None is needed for a verdict here.

Reviewer usage: addcea4787ae1d179, claude-opus-5-5, 231146 tokens, 65 tool uses, 10m 0s.

## Closed

- Round 1, Standards 1 (computed text key in `NameInput.svelte`): fixed at landing, two literal `t()` calls as `FileRow.svelte` writes them.
- Round 1, Standards 2 (101-column comment in `list-order.test.ts:56`): fixed at landing, the doc comment wrapped.
- Round 1, Proof 2 (the closing round left out the source checks): closed by the two fixes above and the plan's whole verify list run on main at landing.
- Round 1, Proof 1 (a test path that does not exist in the report): no decision rests on it; the reviewer's run of the real usage tests passed 4 of 4. Noted in the booking.
- Round 1, Behaviour 1 (`aria-expanded="true"` on an open folder's rename row under hidden): kept, since the folder is open and the row now draws it open; named in the booking and seen at the look.
- Round 1, Behaviour 2 (an area pin inside the folder a session moved into leaves it listed where it began): kept, as ruling 835 (4) says a session stays in the group of the folder it started in; a pin that moves the workspace moves the listing. Named in the booking.
- Round 1, Behaviour 3 (the picker reads the channel's pin mark while the list draws a pin ahead of its write): kept, the two agree once the write lands, within one round trip. Named in the booking.
- Round 1, declined point on `npx prettier --write`: the project's own formatter, which `npm run format` runs; not a script written for the step.
- Open item 836, ruled (a) 2026-12-14: built at landing in `control/pressing.ts` and `Tree.svelte`, the step's one repair round being spent.
- First run: Spec 1 and Spec 2 accepted (round brief, "Closed by the orchestrator"); Spec 4 booked at landing as a premise correction; Spec 6 (the `sed -i` program) discarded, its evidence redone with quoted programs in round 1 and reproduced by the reviewer; Proof 3 (timeouts under load) judged at landing on main; every other first-run finding sent in round 1 and found holding above.
