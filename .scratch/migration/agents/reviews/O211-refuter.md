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
