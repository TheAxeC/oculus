# Step O204 brief check (on main at 7ef4b617b)

Every command below ran from /Users/axelfaes/workspace/oculus unless it names another path. `git log -1 --format=%h` printed `7ef4b617b`. `git status --short` showed ` M .scratch/migration/plan.md`, ` M .scratch/migration/orchestrator-state.md`, ` M .scratch/migration/choices.md` and `?? .scratch/migration/agents/briefs/O204.md`. Brief: /Users/axelfaes/workspace/oculus/.scratch/migration/agents/briefs/O204.md (217 lines).

## 1. Names

Command: `for n in suggestMessage stagedDiff nothing_staged commit_none row_hidden rowHidden openSourceFile sourceFileState tabForKind typeOfFile readFileKind CommandBar TreeActions; do grep -rn --exclude=local.yml "$n" src tests config docs README.md; done`. I also ran `grep -rn "files.filter\|Filter the folders already read" src tests docs README.md config`, `grep -rln "<Pane$\|<Pane " src/lib --include='*.svelte'` and `grep -rn -i "command bar\|commands bar\|Add Command" docs README.md`. Below are the hits outside "Paths this step writes".

- `row_hidden`: no hit anywhere. It is a new key.
- `rowHidden`:
  - `src/lib/state/workbench/layout/model.ts:53` (the comment ending "(Hide Tab Row of the pane menu)"): not false, but it does not say that an arrangement can now set the key either.
  - `model.ts:375`, `tree.ts:185,390-391`, `saved/saved.ts:20,390-391`: not false.
  - `tests/state/workbench/layout/saved/layout-workspaces.test.ts:358` and `layout-saved.test.ts:66,178-180` (saved `rowHidden: false` and `'yes'`): not false. They test the saved layout, which the step does not change.
- `files.filter`: the only reader is `src/lib/views/sources/files/header/Filters.svelte:27` (`placeholder={t('files.filter')}`). The key is unchanged, so nothing is false. The other `files.filter(` hits are array filters. The next catalog line, `filter_none: No folder read so far holds a name with that text.` (`files.yml:54`), stays in the "read" vocabulary while the placeholder changes to "expanded". The line is not made false, but the two lines now use different words for the same folders.
- `git.commit_none`: hits only in `CommitBox.svelte:92` and `changes.yml:39`, both in paths.
- `server.git.nothing_staged`: hits only in `git-message.ts:99` and `server.yml:471`, both in paths.
- `suggestMessage`: `src/lib/server/git/git-routes.ts:81,361` (the import and the call). Not false unless the signature changes.
  - Related text that the brief does not name: `config/text/views/sessions/changes.yml:66` `message_prompt: "Write the commit message for the staged diff on stdin. ..."`. Part L makes it false when nothing is staged. The file is in the paths, but this line is never mentioned.
  - The `git-diffs.ts` head comment, lines 1-2 ("what is staged, which the suggested commit message is written from"), is also made false. That file is in the paths.
- `stagedDiff`: only `git-message.ts` (in paths).
- `openSourceFile`, 14 callers outside the paths: `views/shared/forms/entry-file.ts:54,63,83,104`, `views/shared/latex/Main.svelte:80`, `views/shared/explorer/control/note-actions.ts:51,56,79`, `views/shared/prose/editor/lsp.ts:252,433`, `views/academic/latex/Latex.svelte:154`, `views/feeds/linkedin/Linkedin.svelte:160`, `views/system/findings/AuditSection.svelte:151`, `views/system/findings/Findings.svelte:138`, `views/sources/file/File.svelte:204`, `views/sources/notes-graph/NotesGraph.svelte:72`, `views/sources/search/Search.svelte:156`, `views/sources/files/sections/notes-section.svelte.ts:156`, `views/sources/files/sections/Backlinks.svelte:81`, `views/sources/doc/MarkdownPreview.svelte:76`.
  - No text in them is made false. If part M changes `openSourceFile` itself (`source-file.ts` is in the paths), every one of them changes behaviour. `File.svelte:204` (`handOn`) is the file view handing a text file to `source`, so the kind check and the handover have to agree with it or the two views bounce the tab back and forth.
- `sourceFileState`: every caller is in the paths.
- `tabForKind`:
  - `state/workbench/palette-source.svelte.ts:122`, `state/workbench/layout/index.ts:142`, `views/shared/explorer/opening.ts:56,78,89,125`, `views/apps/frame/AppFrame.svelte:181`, `tests/views/shared/explorer/opening.client.test.ts:92`, `tests/views/shared/explorer/opening-apps.test.ts:93,100,143`. None of these is in the paths, and all of them break if `tabForKind`'s signature changes, for example to carry the line part M asks for.
  - The doc comment of `instance.ts:256-264` ("the file browser, the palette and the source tab's read-again all choose a view by it") becomes incomplete. It is in the paths.
- `CommandBar`: `src/lib/views/shared/card/project/ProjectCard.svelte:30,57,408`, not in the paths. A card draws `<CommandBar {repo} />` for every project whose folder is a repository.
  - If part F is built inside `CommandBar` ("with none it draws nothing"), the project card loses Add Command... for a repository with no commands. That is a user-visible removal that neither the ruling nor the brief names.
  - `docs/templates.md:1343` ("Add Command... on the repository's command bar adds an entry") becomes false for a repository with no commands. `docs/templates.md` is not in the paths and is not one of the three protected pages.
- `TreeActions`: only `TreeItem.svelte` (in paths). Its comment at `:266` ("the controls a narrow row draws give way") needs a reread under part I.
- `Pane` (part G, through its `toolbar`). `grep ... | wc -l` printed `60`.
  - Head comments that say the icon actions are "in the header" become false while the tab row shows. None of these files is in the paths:
    - `views/sessions/terminal/Terminal.svelte:41` ("The header holds the icon actions")
    - `views/sessions/terminal/bar/TerminalActions.svelte:2` ("The icon actions in the Terminal view's header")
    - `views/shared/forms/registry/RegistryHead.svelte:4` ("is the view's header icon")
    - `views/apps/tree/AppTree.svelte:16` ("`view/title` entries stand in the view's header, whose Toolbar moves the ones without room into its popover")
  - `docs/apps.md:250` (`navigation` as header icons) is made false too. It is in the paths, conditionally.
  - `ui/frame/toolbar/Toolbar.svelte:20-24,79-86` and `ui/frame/toolbar/header-actions.ts:1-5` depend on the `[data-toolbar-room]` span that `Pane.svelte`'s header lays out. Toolbar.svelte says "A toolbar with no such span beside it measures nothing and draws every control, with no `more` button." Neither file is in the paths. Case G2 asks for the overflow menu in the strip, so either the strip lays out such a span or Toolbar.svelte changes.
- `HELP.md:303` ("A file locked, too long, not UTF-8 ... opens read-only") can be made false by part M, depending on which "not text" rule the handover uses (see check 6, item 9). The step may not edit HELP.md, so the report has to name the line.

Findings:
- ProjectCard's command bar and `docs/templates.md:1343` are not in the paths. Part F changes both, and the brief says nothing about them.
- `git.message_prompt` (`changes.yml:66`, "the staged diff") is made false by part L and is not named.
- Four head comments of views not in the paths describe the actions as in the view's header, which part G makes false: Terminal.svelte:41, TerminalActions.svelte:2, RegistryHead.svelte:4, AppTree.svelte:16. The brief says "Every view that renders `Pane` gets this ... with no change of its own".
- Toolbar.svelte's overflow measurement depends on the header's room span. Neither the brief nor the paths say how G2's overflow works in the strip.
- The callers of `tabForKind` and its tests are outside the paths if its signature changes.

## 2. The step line

The line was found with `grep -n "^- O204 " .scratch/migration/plan.md` (line 1822). The ruling is at plan.md:3873.

- (A) layout and its split: covered by What to build A.
- (B) `row_hidden`, how it is read, where it is described, and other values: B.
- (C) branch kept whole while the repository name shortens: C.
- (D) 0.9 size and 14 px icons in 20 px boxes: D.
- (E) separator, heading style, one repository at a time: E.
- (F) bar only with commands, Add Command... in the row's `...` menu: F.
- (G) no title row under a shown tab row, actions in the strip, hidden row keeps the title row, every view: G.
- (H) placeholder: H.
- (I) change-row order, controls whole, Stage kept longest, no control under its box in any tree: I.
- (J) terminal list row: J.
- (K) commit with nothing staged, confirm with counts, no setting: K. Suggest with nothing staged: L.
- (L) every opener through one kind check, and the `source` tab handing over on its first read: M.
- The line's Check: A1, A2, C1-F1, G1, I1/I2, J1, K1, L1, M1-M3.

Every part of the line has a requirement. No part is left without one.

Findings:
- Brief C adds "Sync or Publish ... keep their room as now". That contradicts the brief's own premise (line 14, quoting the RepoList head comment: "The Branch, Sync and Publish controls give way before the repository's name does"). Today Sync and Publish yield, so "as now" is false, and the line does not say whether Sync should stop yielding.
- The line's check says "at full width and at the 0.27 split". The brief's cases name only the 0.27 split (C1). No case names full width.

## 3. Premises

- Shipped `explorer` and `workbench:`. `sed -n '/^  explorer:/,/^  academic:/p' config/defaults/layout.yml` printed `sizes: [0.4, 0.6]`, a pane of files, repositories, session-list, search and latex, then `dir: col` `sizes: [0.6, 0.4]`, `{ kind: pane, view: [] }` and a pane of terminal, problems, references and debug-console, all `pinned: true`. The `workbench:` sed printed the same tree with `deposit` after `repositories`. Holds.
- Axel's saved Explorer page (read only, with `python3 -c` over `json.load(open('/Users/axelfaes/.oculus/layouts.json'))`, the research-hub key's `envelope.pages`, page `label == 'Explorer'`). The output was `[0.259200522609375, 0.740799477390625]`, then `[('repositories', True), ('files', None)]`, then `[0.26083718357049385, 0.7391628164295062]`, and the lower right pane carries `'rowHidden': True` with terminal, problems, references, debug-console, search and latex, all pinned.
  - This does not reproduce the brief in three places:
    - The row split is 0.26 / 0.74, where the brief says 0.27 / 0.73.
    - The pane order is Repositories then Files.
    - The Files tab is not pinned, where the brief says "every tab pinned".
  - The file is live: it was modified at 20:36:22, after the brief at 20:35:30 (`stat` output `Dec  6 20:36:22 2026` against `Dec  6 20:35:30 2026`).
  - The ruling (plan.md:1822 and 3873) fixes 0.27 / 0.73 and a pinned "Files and Repositories", so the build follows the line. The premise sentence should not be read as what the file says now.
- Hub overrides. `grep -n "arrangements" -A3 ~/workspace/research-hub/.oculus/workspaces/research-hub.yml` printed `52:  arrangements:` and `53-    docs:`. A sed over that block listed only `docs:` and `incoming:`. Holds.
- `arrangementPaneShape` is at `arrangement.ts:61` (`z.object({ kind: z.literal('pane'), view: tabsShape })`). `rowHidden?: true` is at `model.ts:69`, described at `:53`. `PaneView.svelte:276` reads it. `tree.ts:390` sets it. `stateTabShape` is at `:40` with `pinned: z.literal(true).optional()`. `config/options/layout.yml:60` has `arrangements:` with `described_by: layout_nodes` at :68 and :78, and `layout_nodes` at :302. `wc -l tests/checks/config/arrangements.test.ts` printed `90`. Holds.
- RepoList and TreeActions. `grep -n "give way" RepoList.svelte` printed `13: ... The Branch, Sync and Publish controls give way before the`. TreeActions.svelte has `.actions.yielding { flex: 1 10000 auto; ...}` at :48-49, `margin-left: 4px` at :58, the line at :59, and 20 px for the `...` at :64. Holds. The `m` for `main` at 0.27 on 8790 is from a screenshot: not verified (no browser, per the instructions).
- Repo.svelte and CommandBar. `grep -n "CommandBar" repo/Repo.svelte` printed `217: <CommandBar repo={root} />`. CommandBar.svelte:15-16 reads "a repository with no commands draws only the control that adds one". `ls .../repositories/menus/` listed `repo-menu.ts`. Holds. The brief does not mention the second user, `ProjectCard.svelte:408` (check 1).
- Pane. `sed -n 75,92p src/lib/ui/frame/Pane.svelte` shows `{#if titled || toolbar} <header>` at :79-90. The Pane count printed `60`. `PaneView.svelte:145` `const tabActions = provideTabActions();`. `topRow` is at :272-278. `ls src/lib/shell/panes/strip/` lists `PaneStrip.svelte` and `strip-shape.ts`. Holds.
- Files placeholder. `sed -n 53p config/text/views/sources/files.yml` printed `filter: Filter the folders already read by name`. Holds. The on-screen cut is not verified.
- ChangeRow `.fit`. From `sed -n 255,335p ChangeRow.svelte`: `.fit` starts at :267 with `flex-wrap: wrap`, the row height and `overflow: hidden`, and `.fit .folder { flex: 0 1 auto; min-width: 0; ... text-overflow: ellipsis }`. Holds. The style block starts at :263. The measurements on 8790 are not verified, but the CSS is consistent with them.
- TreeActions shrinking. `.actions { flex: 0 1 auto; min-width: 0; overflow: hidden }` at :33-38. Holds. Measurements not verified.
- TerminalList. `grep -n` printed `445: .actions {`, `447: flex: 0 10000 auto;`, `449: flex-wrap: wrap;`, `400: .list.narrow .row .actions`. Holds.
  - The rule that "they give up their room before the name" is in the style comment at :436-444. The head comment (:1-30) only describes the narrow list. Part J's "The head comment of `TerminalList.svelte` that describes the controls giving way first" names the wrong comment.
- CommitBox. `grep -n` printed `92: if (git.staged.length === 0) return t('git.commit_none');` and `179: disabled={busy || suggesting || git.staged.length === 0}`. `git-message.ts:81` is `export async function suggestMessage(`. `git-diffs.ts:23-30` returns `diff(at, ['--cached'])`. `server.yml:471` is `nothing_staged: Nothing is staged, so there is nothing to describe`. The store has `ChangeGroup` at :45 and `stageAll` at :499. Holds.
  - New fact: the store's `stageAll` returns `Promise<void>` (`:117`, `:499-500`, `await act(root, 'stageAll', { group })`), so part K's "a stage that fails commits nothing" needs its result exposed.
  - New fact: the server's `stageAll` (`git-index.ts:128-151`) answers `failed(words(text, 'server.git.nothing_untracked'))` for group `untracked` when nothing is untracked.
- Openers.
  - `opening.ts:122` `const kind = typeOfFile(ref.path).kind;`. This is `openBookmark`, a check by name only, whereas the Files view's row opener uses `readFileKind`, a check of the file's bytes, at `:77,:88`.
  - `instance.ts:265` is `tabForKind`. `AppFrame.svelte:181` and `palette-source.svelte.ts:121-122` hold. `TerminalGrid.svelte:360`, `path-row.svelte.ts:36`, `FolderFiles.svelte:51`, `SourceButton.svelte:23` and `lead-apply.ts:72` hold. `read-again.ts:40-42` holds. `source.svelte.ts:364` is `loadSourceDraft`. `server/files/source/source.ts:5-9` holds. Holds.
  - The brief's grep (`grep -rn "openSourceFile\|sourceFileState\|openView('source'\|view: 'source'" src/lib`) does not match `openBeside('source'` at `repositories.svelte.ts:415` (whose sibling at :416 it does match) or at `views/academic/present/acts/run.ts:55`.
- Sizes. The `wc -l` output agrees with the brief for every file it lists: 520, 519, 501, 530, 450, 361, 388, 335, 307, 275, 223. It also printed `518 src/lib/views/sources/source/Source.svelte` and `873 src/lib/state/sessions/source/source.svelte.ts`, two files part M changes that the brief's size list leaves out. They have 2 and 7 lines of room.
- Decision 3 says "since `stageAll` and `commit` already need a confirmed request". `sed -n 150,180p src/lib/server/git/git-routes.ts` shows that `CONFIRMED` holds `'commit'` and not `'stageAll'` ("A stage, an unstage ... ask nothing"). The premise does not reproduce.

Findings:
- Axel's saved split today is 0.259 / 0.741, with Files unpinned and second in its pane. The brief's 0.27 / 0.73 "saved page" premise does not reproduce, although the ruling's 0.27 stands.
- Decision 3's premise is false: `stageAll` needs no confirm.
- Part J points at the head comment, but the rule is in the style comment at TerminalList.svelte:436-444.
- The brief's opener grep misses `openBeside('source'` (repositories.svelte.ts:415, present/acts/run.ts:55).
- The size list omits Source.svelte (518) and source.svelte.ts (873).
- The 8790 measurements and the screenshot are not verified here.

## 4. Cases and checks

Read against /Users/axelfaes/workspace/oculus/.scratch/migration/agents/spec.md and the G33 and G54 entries of /Users/axelfaes/workspace/oculus/.scratch/migration/agents/guarded.md.

- Inconsistent with the rules:
  - Conventions and "What is on the tree" allow `TerminalGrid.svelte` at 530 lines to stay unless the step makes it longer ("to be split if the step makes it longer"). spec.md "What every package obeys" says "a Svelte component at or under 520 ... A file the step changes that would pass 880 or 520 is split by concern in the step". The step changes this file, and it is already over 520.
  - Folder limit (spec.md: "At most ten tracked items in a folder"). `git ls-tree --name-only HEAD <dir>/ | wc -l` printed 10 for `src/lib/ui/tabs`, `src/lib/ui/frame`, `src/lib/ui`, `src/lib/shell/panes/strip`, `src/lib/shell/panes`, `src/lib/views/shared/links`, `src/lib/state/sessions/source` and `src/lib/server/git`.
    - Part G's "new context module under `src/lib/ui/` ... beside `src/lib/ui/tabs/tab-actions.svelte.ts`" cannot be added there without splitting a folder.
    - Any new file for part M's shared function in `views/shared/links` or `state/sessions/source` has the same problem.
    - The paths line allows only a file "split off a file above to keep it under its size limit", not a folder split.
  - Case K1's expected "2 changes (1 untracked)" for two changed files plus one untracked file counts the untracked file apart from the changes. The dictated example "Stage all 94 changes (12 untracked)" reads as the 12 being part of the 94. The brief gives both, so the count rule is left open, and "or the counts as the catalog words them" lets any wording pass.
  - Part M lists "applying a lead (`lead-apply.ts:72`)" among the openers that must use the kind check, and then exempts "a caller that opens a file it knows is text (a YAML record ...)". lead-apply opens the collection's YAML record (`viewSourceFile('collection', ...)`) so that `placeInFile` can write an entry into its text. Routing it through `tabForKind` would send it to an app's `default` custom editor when one matches the file (`instance.ts:274-275`), where nothing can be written into the text. The step line names lead-apply too, so this goes to the orchestrator.
- Cases that ask the builder to check or explain a place the step does not change:
  - B4 (`parseFloats`, unchanged; `z.object` strips the key, so the float reads and the key is ignored, as `sed -n 95,160p arrangement.ts` shows).
  - B5 (Show Tab Row and save/reload: `tree.ts:390`, `saved.ts:390-391`, unchanged).
  - G2's overflow menu (`Toolbar.svelte`, unchanged and not in the paths).
  - K5's upstream refusal (`push_none`, unchanged; only its order against the stage is new).
  - L2 and M5 are regressions of unchanged paths. That is acceptable.
- G54's test rows for B (B1-B3) follow open item 815 (plan.md:3874) and the G54 Test line. That holds with the test rule. B2's rows (`false`, `"yes"`, `1`) leave out the `null` row that the pinned rows carry (`it.each([false, 'yes', 1, null])` at `arrangements.test.ts:80`).
- Decision 5 ("`suggest` being no unit of G33") matches G33's Code line ("each action but `suggest` is a unit"). That holds.

Findings:
- The TerminalGrid size allowance clashes with spec.md.
- Part G and part M need new files in folders already at ten items, and the paths do not allow a folder split.
- The K1 and example counts are ambiguous, and K1's fallback wording lets any sentence pass.
- lead-apply is both named for the kind check and exempted by the brief's own rule, and the kind check could send it to a custom editor.
- B4, B5 and G2 check unchanged places.
- B2 has no `null` row.

## 5. The question

Goal of this step: the Explorer and workbench take Axel's layout with a hidden lower tab row; the Repositories and Files views and the narrow rows behave as ruled; a commit and Suggest work with nothing staged; and no file opens as its bytes. For each case, item and check: could it pass without that goal being reached?

- A1: yes, by its unit run alone. `parseArrangement` can read `rowHidden` while Reset or the page maker drops it. The look closes this.
- A2: yes for a workbench page, because `folder-opener.ts` `arranged` runs `closeInstance` and `restate` and then `markDocuments`, which could rebuild the pane without `rowHidden`. A unit run of `createFolderPages(...).make` is not asked for. Only the look covers it.
- B1-B3: no for the reader. They cannot show that the page is built with the row hidden (same gap as A1 and A2).
- B4, B5: they check old behaviour and cannot fail for the goal.
- C1: yes, if the hub's branch names are all short enough at 0.27. There is no case with a long branch name (check 6).
- D1: no, because it is measured.
- E1: no, because it is a look.
- F1: yes. It passes on the Repositories view while the project card loses Add Command... (check 1).
- G1: yes for "every view". It names four views out of 60. A view whose title says more than its tab, or whose head comment says "header", is not checked.
- G2: yes. The overflow can be lost (Toolbar draws every control with no room span) while the look sees few actions at normal width.
- H1: no.
- I1, I2: no, because they are measured from 400 to 150 px.
- I3: no.
- I4: yes for other trees. It names two.
- J1: no.
- K1: yes for its run "through the store or the route". The route run passes while `CommitBox.blocked()` still refuses, and "or the counts as the catalog words them" passes any sentence. The look on pressability closes the first gap.
- K2, K3: no.
- K4: partly. "no commit is made" passes while half the paths are left staged after `stageAll('changed')` succeeded and `stageAll('untracked')` failed.
- K5: no.
- L1: yes. A run of `suggestMessage` with `options.ask` injected passes while Suggest is still disabled in `CommitBox.svelte:179` (`git.staged.length === 0`). L1 names no look of the button.
- L2-L4: no.
- M1-M5: no for the three openers they press.
- M6: yes, and the main gap here. After the change a terminal link goes through the kind check, so an extensionless binary opens the file view by name (`typeOfFile` gives `other`, then `tabForKind` gives `file`) or by its bytes. No `source` tab is opened, so the first-read handover that M builds is never exercised. M6 passes with the handover unbuilt. A case has to reach a `source` tab that an exempt opener opened over a non-text file (a source tab restored with the page whose file is now binary, a HEAD version from `repositories.svelte.ts:597`, or the LaTeX main pointing at a binary).
- M7: no.
- M8: no.
- What to build A-M: same answers as the cases mapped above. M's "every other caller" can pass with callers left on `source` whose bytes the handover would catch only if the handover were built, and no case reaches the handover (M6).
- Step line check: "a commit and a suggestion with nothing staged in a scratch repository" can pass by L1's run alone without Suggest pressable, as above.

Findings:
- M6 cannot reach part M's first-read handover.
- L1 can pass with Suggest still disabled.
- K1's route run and its wording fallback both let the case pass without the goal.
- K4 says nothing about the index left after a half-failed stage.
- G1 and I4 sample a few views or trees where the goal is all of them.
- A1 and A2 rest on the look alone for the page actually built.

## 6. Implied inputs

Each is missing from Cases. Expected results follow.

1. A repository with no commit yet. Decision 4 states the Suggest behaviour, but no case runs it, and `git add -u` and the confirm's branch on an unborn HEAD are untested. Expected: Commit is pressable, the confirm names the untracked count and the branch, a yes makes the root commit, and Suggest's input holds every path as a new file.
2. Changed tracked files and no untracked file, with nothing staged. The server's `stageAll('untracked')` answers `nothing_untracked` as a failure (`git-index.ts:144-146`). Expected: the commit stages the tracked changes alone and commits. It must not fail with "nothing untracked".
3. Paths with spaces or non-ASCII names in K and L. Expected: each path is staged and named, and its content appears in Suggest's input exactly, with no `core.quotePath` quoting in the path read.
4. An untracked nested repository (`?? sub/`) with nothing staged. Expected: decided and named. A yes would `git add sub/` and commit an embedded gitlink. The confirm should name it or the stage should leave it out.
5. A large untracked text file (a data file of tens of MB) for L. Expected: a bound on the input handed to the CLI, or the file named by its name only.
6. A stage that half succeeds (`changed` staged, `untracked` refused). Expected: no commit, the failure shown, and the report saying what is left staged.
7. A non-text file inside an apps folder, or matched by an app's `default` custom editor. `tabForKind` answers `source` for any kind in an apps folder (`instance.ts:273`). Part M's handover would hand the tab to itself or loop, against "no `source` tab ever draws a file's bytes". Expected: a decision for the orchestrator, since the two rules clash.
8. A HEAD or index version of a binary (`repositories.svelte.ts:597,601` `headTabState`). Expected: never drawn as bytes, and a stated outcome, since the PDF view cannot show a version at HEAD.
9. A file whose first 8 KB are UTF-8 and whose later bytes are not. `notText` comes from the whole-file rule while `readFileKind` uses the head rule (`text-kind.ts`). Expected: the handover uses the same rule as read-again, so there is no loop, and such a file opens read-only as `HELP.md:303` says.
10. A terminal link to a folder. Expected: as today, or revealed in Files. It must not open the file view.
11. A preview `source` tab handed over (M says "a preview staying a preview"). Expected: the new tab is a preview.
12. A view whose Pane title carries more than its tab label: `Editor.svelte:261` (`target?.title`), `Merge.svelte:171` (`merge_editor_title` with the path), `Recover.svelte:206`, `Output.svelte:73`. Expected: the information stays visible, either on the tab or in a title row kept for such views.
13. The project card's command bar with no commands. Expected: stated. Today it draws Add Command....
14. A branch name longer than a 0.27 row (a worktree branch such as `migration-O204`). Expected: the repository name shortens to its minimum first, then the branch is cut with an ellipsis.
15. A workbench page for a folder that is not a project, or a project with no deposit (Deposit dropped by `closeInstance` in `folder-opener.ts:134`). Expected: the same tree without Deposit, with the lower right row still hidden.
16. `row_hidden: true` on an empty pane (`{ kind: pane, view: [], row_hidden: true }`). `arrangementPaneShape` returns `emptyPane()` for an empty list. Expected: the empty pane carries `rowHidden` as well.
17. Ctrl or Cmd with Enter with nothing staged. Expected: the same confirm as the button.
18. Already covered: a float pane's strip (G1, Live HPC) and `:local` (M7). A view header with no toolbar is covered by Live HPC in G1.

Findings: items 1-9, 12 and 13 are missing, have happened or are likely, and a wrong answer costs a wrong commit, a loop, lost information or a removed control. Items 10, 11 and 14-17 are missing and cost less.

## 7. ADRs

`ls docs/adr` printed `ls: docs/adr: No such file or directory`. No record.

Findings: none.

## 8. Dictated text

The brief's character check: `LC_ALL=C grep -c '[^ -~]' .scratch/migration/agents/briefs/O204.md` printed `0` (grep exit 1). `grep -n -i "not [a-z ]* but \| -- \| - "` over the brief printed only `212:  - A line shortened with "..." is not verbatim.`, which is a Markdown sub-bullet and not a dash in prose.

- `grep -n "Filter expanded folders by name"` printed lines 43 and 72. The placeholder `Filter expanded folders by name` holds: it is plain and ASCII, with no em dash and no 'not X but Y'. The companion catalog line keeps "read so far" (check 1).
- `grep -n "Nothing is staged. Stage all"` printed line 49. "Nothing is staged. Stage all 94 changes (12 untracked) and commit them on main?" holds, and it is given as an example ("such as").
- `grep -n '"2 changes (1 untracked)"'` printed line 78. It holds; its count rule clashes with the example's (check 4).
- `grep -n "Everything in the brief is done"` printed line 208. It holds.
- `grep -n "'still true' or 'rewritten'"` printed line 197. It holds.
- Line 206, `<tab>` and `<em dash>`: ASCII placeholders. Holds.

Findings: none.

## Declined to judge

- Whether "expanded folders" is true of the filter's behaviour. The filter reads folders already read, which may now be collapsed (`state/sources/explorer/rows/filter.ts`). The wording is Axel's ruling.
- Whether "a heading style of its own" (E) is met. That is for the look.
- Any measurement or screenshot on 8790. I opened no browser or server, as the instructions say.
- The count of nine repositories in the research hub's list (C). Not verified.

Agent usage: a58a1a061e74a36ce, claude-opus-5-5, 233671 tokens, 78 tool uses, 9m 7s.

## Closed (the session's change to the brief for every finding above, and each dictated line added after the check, made before the preparation commit)

- 1, ProjectCard's command bar and `docs/templates.md:1343`: part F now applies to `repo/Repo.svelte` alone, keeps the card's bar and its Add Command..., and makes the templates.md sentence true; the premise names the card; the path `docs/templates.md` line 1343 is added; case F1 checks the card.
- 1, `git.message_prompt`: named on the tree; part L rewrites it ("Write the commit message for the diff on stdin", the rest kept), with the `git-diffs.ts` head comment.
- 1, four head comments of views and `docs/apps.md:250`: named on the tree; part G makes them true, and the four files are added to the paths for their head comments only.
- 1, Toolbar's overflow measurement: part G now says the strip gives the `Toolbar` a room to measure so controls with no room go into its `more` menu; `Toolbar.svelte` and `header-actions.ts` are added to the paths; case G2 checks it by narrowing the pane.
- 1, `tabForKind`'s callers and tests: part M keeps `tabForKind`'s signature and answers, the line carried by the `source` opener alone; the callers and tests are named on the tree.
- 2, Sync or Publish "keep their room as now": part C rewritten: the name shortens to its least first, then the branch is cut and Sync and Publish drop whole; RepoList's comment is rewritten; case C2 added.
- 2, full width: case C1 checks full width and the 0.27 split.
- 3, Axel's saved split now 0.26 / 0.74 with Files unpinned: the premise says the ruling's split and order stand and records what the file read at the check.
- 3, Decision 3's confirm premise: rewritten, `stageAll` needing no confirm and `commit` taking the confirmed request it takes now; the premise names `CONFIRMED` at `git-routes.ts:156`.
- 3, Part J's comment: part J now names the style comment at `:436-444`.
- 3, the opener grep: it now includes `openBeside('source'`; the Repositories view's opener is routed and the slide's source stays on `source`, both named on the tree; `plan.md`'s step line corrected for lead-apply.
- 3, sizes: `Source.svelte` 518 and `source.svelte.ts` 873 are named.
- 3, 8790 measurements not verified: they stand as measured for the step before the check; the look re-measures them.
- 4, TerminalGrid at 530: the brief now says the step splits it by concern to 520 or under, and the paths take the files of that split.
- 4, folders at ten: the eight folders are named, and a new file in one comes with that folder split by concern; the paths take that split.
- 4, K1 and the example's counts: the count rule is fixed (the count is every path to be staged, the untracked included) and the words are dictated; K1 quotes them; the "or as the catalog words them" fallback is removed.
- 4, lead-apply: stays on `source` as a text opener; premise corrected in `plan.md`'s step line.
- 4, B4, B5 and G2's unchanged places: B4 and B5 removed (B4 now the empty pane row); G2 now checks the strip's room the step builds.
- 4, B2's `null` row: added.
- 5, M6 never reaching the hand-over: M6 rewritten to a restored `source` tab over a file turned binary and an opener that stays on `source`; M9 to M14 added.
- 5, L1 with Suggest disabled: part L now says the button is pressable; L1 adds the look of it.
- 5, K1's route run and wording: K1 now runs the two stages and the commit and adds the look of the button and the confirm.
- 5, K4's half-failed stage: part K and K4 now say the changed paths stay staged and show in the Staged group.
- 5, G1 and I4 sampling: G1 names eight views; I4 rests on `TreeActions` giving every tree the rule, read in its CSS, with three trees measured.
- 5, A1 and A2 on the look alone: A2 adds a unit run of the workbench page maker; A3 added; the page maker is added to the paths where it needs a change.
- 6, implied inputs 1 to 9, 12, 13: K7 and L6 (no commit yet), K6 (no untracked), K8 and L7 (spaces and letters outside ASCII), K9 (a nested repository), L5 (a large text file, with the 64 KB rule in part L), K4 (half a stage), M9 (an apps folder, open item 817), M10 (a binary at HEAD, open item 817), M11 (head text, later bytes not), G3 (titles that say more, open item 816), F1 (the card).
- 6, implied inputs 10, 11, 14 to 17: M13, M14, C2, A3, B4, K10.
- Dictated lines added after the check: `No expanded folder holds a name with that text.` (`grep -n "No expanded folder" .scratch/migration/agents/briefs/O204.md`), `Nothing is staged. Stage all 94 changes, 12 of them untracked, and commit them on main?`, `Nothing is staged. Stage all 3 changes and commit them on main?`, `Nothing is staged. Stage all 3 changes, 1 of them untracked, and commit them on main?`, `Nothing is staged. Stage all 2 changes and commit them on main?`, "Write the commit message for the diff on stdin": each plain, ASCII, no dash in prose and no 'not X but Y'; holds.
