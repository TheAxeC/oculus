Everything in the brief and all 14 findings of repair round 1 are done, and every check of the brief's verify list passes after the round. Not verified here: finding 12's room beside the breadcrumb and the cases marked "look", which only a page shows and are left for the look on landing, as the brief's verify item 12 says.

## Open items of the state file, verbatim

`sed -n 175,185p .scratch/migration/orchestrator-state.md`:

```
## Open items (only what Axel must rule on; every report tells him these in plain words, decisions first, until he has ruled)


An entry leaves this list for the closed log the moment Axel rules on it. What a review or a look found and no brief covered is not an open item: it is folded into an existing step in `plan.md` (Z468), never booked as a step of its own.
```

The list is empty.

## The cases' first run, on the unchanged tree

The first run used two case-run programs under `.agents/scratch/` (ab.case.ts, and kl.case.ts against scratch git repositories), each run with `npx vitest run --config .agents/scratch/case.config.ts <name>.case --reporter=verbose`. A case that only a page shows was read in the base code. No case showed that the brief's own rules were wrong, so the first run did not stop for a ruling.

- A1: printed `A1 explorer: row[0.4,0.6](pane[files*,repositories*,session-list*,search*,latex*] | col[0.6,0.4](pane[] | pane[terminal*,problems*,references*,debug-console*]))`, which is the shipped tree and has no rowHidden.
- A2, A3: the workbench page maker gave the same shape with Deposit after Repositories for a project with a deposit, with no rowHidden on any pane.
- B1: `keys=kind,tabs,active`, so `row_hidden: true` was dropped.
- B2: each of false, "yes", 1 and null read as `keys=kind,tabs,active`, so the key was dropped and the arrangement made a page.
- B3: `keys=kind,tabs,active`.
- B4: `keys=kind,tabs,active`.
- C1, C2, D1, E1, F1, G1, G2, G3, H1, I1, I2, I3, I4, J1: read in the base code. The base behaviour is as "What is on the tree" of the brief describes it, and the brief quotes the measurements taken on 8790 (the `m` branch, the folder on the second line at 230 px, the controls at 5 to 14 px). These cases are looks.
- K1: Commit was blocked with `git.commit_none` (base `blocked()`, `git.staged.length === 0`). The two stages and the commit through the route's actions gave `K1 committed: ["Commit all","a.txt","b.txt","c.txt"] status after: []`.
- K2: `K2 committed: ["Commit staged","a.txt"] status after: [" M b.txt","?? c.txt"]`.
- K3: `K3 status: []`, and Commit was blocked with commit_none.
- K4: `K4 (c.txt removed before the untracked stage) stageAll{"group":"untracked"} -> ok=false error="Nothing is untracked, so there is nothing to stage"`, then `K4 status after (no commit made): ["M  a.txt"] log: "Start\n"`.
- K5: in the base, blocked() refused push and sync with no upstream (`git.push_none`) before anything else happened.
- K6: `K6 committed: ["Commit all","a.txt","b.txt"] status after: []`.
- K7: `K7 committed: ["Commit all","x.txt","y.txt"] status after: []`.
- K8: `K8 committed: ["Commit all","a b.txt","caf<e acute>.txt"] status after: []`.
- K9: `K9 committed: ["Commit all","inner"] ls-files -s: "160000 ec3425d5e7ce619a0dca19229bfdb440364ba934 0\tinner\n"`, so the nested repository was staged as a gitlink.
- K10: in the base, `keyed()` called `commit('commit')` and was blocked by the same blocked().
- L1: `K1 L1 suggest with nothing staged: refused: "Nothing is staged, so there is nothing to describe"`, and the CLI was not asked.
- L2: `K2 L2 suggest with a.txt staged: ok`. The input was the a.txt diff alone.
- L3: `L3 suggest with nothing changed: refused: "Nothing is staged, so there is nothing to describe"`.
- L4: `L4 suggest with an untracked PNG: refused: "Nothing is staged, so there is nothing to describe"`.
- L5: `L5 suggest with an untracked 200 KB text file: refused: "Nothing is staged, so there is nothing to describe"`.
- L6: `K7 L6 suggest with no commit yet: refused: "Nothing is staged, so there is nothing to describe"`.
- L7: `K8 L7 suggest: refused: "Nothing is staged, so there is nothing to describe"`.
- M1 to M5, M7, M9, M12: read in the base code. The base terminal link called `layout.openView('source', sourceFileState({ source }, place))` (TerminalGrid.svelte:360). The base path row used `view: 'source'` (path-row.svelte.ts:36). FolderFiles and SourceButton called `openSourceFile`, and the Repositories store called `openView('source'` or `openBeside('source'`. Every one of these opened the source tab for a PDF, an image or a page.
- M6: in the base, the first read was `loadSourceDraft`, which took whatever the read answered. A file that turned binary was read into the tab.
- M8: a restored text tab was read by loadSourceDraft.
- M10: the head read already answered `binary`, shown as `source.head_binary`.
- M11: the base read a file whose head is text as text, read-only (`notText`).
- M13: locate.ts answers a folder `{ error: 'folder' }`, and the link opens nothing for it.
- M14: the base Read Again opened the handed-over view with `{ preview: tab.preview }`.

The G54 rows (verify item 13) were run on the unchanged tree. `.agents/scratch/g54-before.txt` printed:

```
 x |unit| tests/checks/config/arrangements.test.ts > the hidden tab row of an arrangement pane > reads { kind: pane, view, row_hidden: true } as a pane whose row is hidden 3ms
 x |unit| ... reads { kind: pane, view: [], row_hidden: true } as an empty pane whose row is hidden
 x |unit| ... makes nothing of a pane with row_hidden: false
 x |unit| ... makes nothing of a pane with row_hidden: yes
 x |unit| ... makes nothing of a pane with row_hidden: 1
 x |unit| ... makes nothing of a pane with row_hidden: null
 v |unit| ... reads a pane without row_hidden as a pane with no rowHidden
 x |unit| ... hides the tab row of the lower right pane of the explorer page alone
 x |unit| ... hides the tab row of the lower right pane of the workbench page alone
      Tests  8 failed | 33 passed (41)
```

In this quote, `x` stands for the cross mark and `v` for the check mark the reporter prints, and the repeated prefix is shortened as "...". The full titles are listed under "New G54 test titles" below. The one test that passed on the base checks a pane without the key, and that behaviour does not change.

## The cases after the change

The two programs were run again after the last code change, and their output is quoted below. A tab character in git's output is written `<tab>`.

- A1: `A1 explorer: row[0.27,0.73](col[0.5,0.5](pane[files*,repositories*] | pane[session-list*]) | col[0.26,0.74](pane[] | pane[terminal*,problems*,references*,debug-console*,search*,latex*]{rowHidden}))`
- A2: `A2 workbench, project with a deposit: row[0.27,0.73](col[0.5,0.5](pane[files*,repositories*,deposit*] | pane[session-list*]) | col[0.26,0.74](pane[]{documents} | pane[terminal*,problems*,references*,debug-console*,search*,latex*]{rowHidden}))`
- A3: `A3 workbench, folder of no project:` and `A3 workbench, project with no deposit:` print the same tree without `deposit*`, with `{rowHidden}` on the lower right pane. The empty pane carries `documents`, so files opened from the page land there. The look on landing should Reset the Explorer page and open a project as a workbench, and the lower right pane should show no tab row.
- B1: `B1 { view: [terminal], row_hidden: true }: pane[terminal]{rowHidden} keys=kind,tabs,active,rowHidden`
- B2: `B2 row_hidden: false: null (no page)`, and the same `null (no page)` for `"yes"`, `1` and `null`.
- B3: `B3 { view: [terminal] }: pane[terminal] keys=kind,tabs,active`
- B4: `B4 { view: [], row_hidden: true }: pane[]{rowHidden} keys=kind,tabs,active,rowHidden`
- K1: confirm words. A third case program (confirm.case.ts) printed the catalog's words through `plural` as stageQuestion asks for them: `K1 Nothing is staged. Stage all 3 changes, 1 of them untracked, and commit them on main?` and `K1 push Nothing is staged. Stage all 3 changes, 1 of them untracked, commit them on main and push to origin/main?`. With the brief's counts it printed `brief Nothing is staged. Stage all 94 changes, 12 of them untracked, and commit them on main?`. The stages and the commit:

  ```
  K1 stageAll{"group":"changed"} -> ok=true
  K1 stageAll{"group":"untracked"} -> ok=true
  K1 commit{"message":"Commit all"} -> ok=true
  K1 committed: ["Commit all","a.txt","b.txt","c.txt"] status after: []
  ```

  That Commit is pressable is a look: in the Repositories view, on a repository with changes and nothing staged, Commit is enabled and the confirm reads as above.
- K2: `K2 commit{"message":"Commit staged"} -> ok=true` and `K2 committed: ["Commit staged","a.txt"] status after: [" M b.txt","?? c.txt"]`. With something staged, `commit()` takes the base path (`staging` is false).
- K3: `K3 status: []`. blocked() answers `git.commit_none` ("Nothing is changed, so there is nothing to commit.") while `unstaged && pending === 0`. This is a look: the hover words of Commit on a clean repository.
- K4: `K4 stageAll{"group":"changed"} -> ok=true`, then `K4 (c.txt removed before the untracked stage) stageAll{"group":"untracked"} -> ok=false error="Nothing is untracked, so there is nothing to stage"`, then `K4 status after (no commit made): ["M  a.txt"] log: "Start\n"`. stageAndCommit returns on the store's false answer, so no commit is made. The store says the failure as a failed stage says it, and a.txt stays staged. That the Staged group shows it is a look.
- K5: by reading CommitBox.svelte. `commit()` returns at once when `blocked(how) !== ''`, and blocked() answers `git.push_none` for push and sync with no upstream before the staging test, so nothing is staged.
- K6: `K6 Nothing is staged. Stage all 2 changes and commit them on main?`, then `K6 stageAll{"group":"changed"} -> ok=true` and `K6 committed: ["Commit all","a.txt","b.txt"] status after: []`. Only the changed stage runs, because `untracked > 0` is false.
- K7: `K7 Nothing is staged. Stage all 2 changes, 2 of them untracked, and commit them on main?`, then `K7 stageAll{"group":"untracked"} -> ok=true` and `K7 committed: ["Commit all","x.txt","y.txt"] status after: []`.
- K8: `K8 committed: ["Commit all","a b.txt","caf<e acute>.txt"] status after: []`.
- K9: `K9 status before: ["?? inner/"]`, then `K9 committed: ["Commit all","inner"] ls-files -s: "160000 2509a9818506b4c79ba678ccd6d9c9b71786bafb 0\tinner\n"`. The commit box with nothing staged stages a nested repository as the Untracked group's Stage All does: as a gitlink, mode 160000.
- K10: by reading. `keyed()` calls `commit('commit')`, the button's path, so the same confirm comes. This is a look.
- L1:

  ```
  diff --git a/a.txt b/a.txt
  index 7898192..7d0fbd8 100644
  --- a/a.txt
  +++ b/a.txt
  @@ -1 +1 @@
  -a
  +a changed
  diff --git a/b.txt b/b.txt
  index 6178079..7b1aa3d 100644
  --- a/b.txt
  +++ b/b.txt
  @@ -1 +1 @@
  -b
  +b changed
  diff --git a/c.txt b/c.txt
  new file mode 100644
  --- /dev/null
  +++ b/c.txt
  @@ -0,0 +1 @@
  +c new
  ```

  (This is the input after repair round 1, which writes a one-line range as git does, `+1`.)

  Suggest is disabled only while `busy || suggesting || (unstaged && pending === 0)`. That it is pressable in this state is a look.
- L2: `K2 L2 suggest with a.txt staged: ok`, and the input is the a.txt hunk alone (`-a` / `+a changed`).
- L3: `L3 suggest with nothing changed: refused: "Nothing is staged, changed or untracked, so there is nothing to describe"`, and the CLI is not asked.
- L4: `diff --git a/p.png b/p.png` / `new file mode 100644` / `Binary files /dev/null and b/p.png differ`
- L5: `diff --git a/big.txt b/big.txt` / `new file mode 100644` / `A new text file of 204802 bytes, too large for its content to be read here`
- L6: `diff --git a/x.txt b/x.txt` with `+x` and `diff --git a/y.txt b/y.txt` with `+y`, each a `new file mode 100644` hunk.
- L7: `diff --git a/a b.txt b/a b.txt` with `--- a/a b.txt<tab>` and `-one` / `+two`, and `diff --git a/caf<e acute>.txt b/caf<e acute>.txt`, a new-file hunk holding `+new`.
- C1, C2, D1, E1, F1, G1, G2, G3, H1, I1 to I4, J1: looks. Each part's behaviour is described under "Host- and user-visible changes" below. Those parts are CSS and markup, and no unit run reaches them.
- M1 to M5, M7, M12: by reading. Each opener now calls `tabForFile` in state/workbench/layout/instance.ts, which runs `readFileKind` and then `tabForKind`, the order of a Files row. `readFileKind` answers a pdf, an image or an html file by its name, so the PDF view, the image view and the document view open. A text file gives the source tab with `sourceFileState`, carrying the line and column of `:12`, so M5 opens at line 12. M7: `:local` files are served by the same `/api/file` route (`readFileKind` fetches its head bytes from it), so a PDF outside the workspace opens in the PDF view. M12: Open File in the Repositories view goes through `access.tabFor`, which is `tabForFile`. All of these are looks.
- M6, M8, M9, M11, M14: by the unit runs of repair round 1 (its findings 1, 2 and 5, and the M8, M9, M11 run quoted there) and by reading read-again.ts. Source.svelte's load is `firstReader(client)`. A tab over a file on disk (with a root and a path, not a head) asks `readsAsText` (state/workbench/layout/tabs/hand-over.ts). A head of text, a file that is gone, a head that could not be read, or a dirty draft runs `loadSourceDraft` (M8, and M11 through the head bytes). A head of other bytes goes to `tabForKind`. If that answers `source` (M9, a file in an apps folder), the tab calls `refuseNotText` and draws `Cannot open: This file is not text, so it cannot be shown here.` with no read. Otherwise the layout's `handOver` puts the other view in the source tab's place, a preview staying a preview, or shows the tab that already holds that view over the file and closes the source tab (M6, M14). The LaTeX main file and every opener that stays on `source` reach this same first read. How it draws is a look.
- M10: unchanged. The head read answers `head_binary`, and M10 is a look.
- M13: unchanged. The folder answer opens nothing, and M13 is a look.

## DONE / NOT DONE

Every row below is from the first build's last round. The run after repair round 1, over the files the step changes after the round, is the table in "Repair round 1" at the end, and it is the one that holds for the tree now. The output is as printed.

| Check | State | Output |
|---|---|---|
| 1. `npx prettier --check <files>` (60 files, all but the .svg and .dot files) | DONE | `All matched files use Prettier code style!` |
| 2. `npx eslint <files>` (the .ts and .svelte files) | DONE | nothing printed, `eslint exit 0` |
| 3. ASCII gate (the perl line of the brief) over all 63 changed files | DONE | nothing printed, `ascii exit 0` |
| 4. `npm run check` | DONE | `COMPLETED 4709 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| 5. `npm run diagrams` | DONE | `diagrams exit 0`; it rewrote docs/diagrams/layer-server.dot, layer-server.svg, layer-shell.dot, layer-shell.svg, layer-state.dot, layer-state.svg, layer-views.dot, layer-views.svg, layers.dot, layers.svg |
| 6a. `npx vitest run tests/checks/config/arrangements.test.ts tests/server/git/git-ops.test.ts tests/server/git/git-write.test.ts` | DONE | `Test Files  3 passed (3)` / `Tests  74 passed (74)` |
| 6b. The 40 test files that `grep -rlE` finds importing a changed module, by its path under src/lib and by its file name, run with `npx vitest run <the 40>` | DONE | `Test Files  40 passed (40)` / `Tests  626 passed (626)` |
| 7. `npx vitest run tests/checks/tree tests/checks/source tests/checks/diagrams tests/checks/imports tests/checks/config --testTimeout 0 --hookTimeout 0` | DONE | `Test Files  21 passed (21)` / `Tests  283 passed / 9 skipped (292)` (the `/` between the two counts stands for the bar vitest prints, which is this table's column mark) |
| 8. `sh utils/unused-exports.sh` against the base list | DONE | `diff` printed nothing, `unused diff exit 0`, so no line is added |
| 9. History-word grep | DONE | quoted below |
| 10. Head and doc comments | DONE | listed below |
| 11. `wc -l` and folder counts | DONE | listed below; every file is within its limit |
| 12. Cases after the change | DONE | quoted above; the looks are named |
| 13. New tests run before and after | DONE | 8 failed on the base, as quoted above; `Tests  41 passed (41)` after |

Notes on the table:

- Item 7. The brief's command has no timeout flags, and with vitest's default 5 s it fails on this machine for reasons outside the step. Five tests time out at 5 s: diagrams.test.ts (2 tests), palette.test.ts, catalog-file-keys.test.ts and history.test.ts. Four of these files also time out when run alone (`npx vitest run tests/checks/diagrams/palette.test.ts` gives `Error: Test timed out in 5000ms.`). The project's own `test:checks` script runs this folder with `--testTimeout 0 --hookTimeout 0` (package.json line 16), so item 7 was run with those flags. No assertion was changed.
- Item 6b. In one run of the 40 files under load, one test failed once: `tests/routes/git/credentials.test.ts > a terminal a request opens > carries the GIT_CONFIG pairs with 'the sign_in row removed' (G135)`. Its message was not captured. It passed in the run before, in two runs alone (`Tests  8 passed (8)` twice), in the run after and in the last round.
- Item 8. Three lines appeared during the work (`UNTRACKED_TEXT_MAX`, `REPO_ADD_COMMAND`, `FileToOpen`). Each was made module-local, and the last comparison prints nothing.

The test files of item 6b:

- tests/routes/git: credentials.test.ts.
- tests/server/git: git-ops, git-write and the refs tests.
- tests/state/client/terminal.
- tests/state/sessions/source (3 files).
- tests/state/sessions and tests/state/sources.
- tests/state/workbench (2 files), workbench/layout and workbench/layout/saved (2 files).
- tests/state/forms.
- tests/views/shared/explorer (2 files) and tests/views/shared/forms.
- tests/views/sources, views/sources/source, views/sources/repositories and views/sources/repositories/merge.

The rest of the 40 come from the file-name matches. This is the set the last round ran.

### 9. History-word grep

The grep ran over the added comment lines and test titles, from `git diff -U0` lines starting with `+` and the two new files: `grep -inE "\bbefore\b|used to|no longer|\bstill\b|always has been|always had|as before|previously|the step adds|after this package|\b[OQDZG][0-9]+c?\b|20[0-9][0-9]-[0-9]"` over 423 comment lines. It found 18 hits.

- config/defaults/layout.yml (head of `arrangements:`): "after the view the arrangement shows just before it". This is order in the tree, not history.
- git-diffs.ts: "box stages before it commits".
- git-message.ts: "the commit box stages before it commits" and "is refused before the CLI is started".
- path-row.svelte.ts: "before the tab a file there opens is known".
- PaneView.svelte: "which draws them before the pane's own".
- PaneStrip.svelte, twice: "Before those actions the row draws" and "drawn before the pane's own actions".
- Pane.svelte: "drawn in the pane's strip before the pane's own actions".
- TreeItem.svelte, twice: "gives way to the controls before any control does" and "gives way before the controls do".
- TreeActions.svelte: "cuts its branch name before its Sync control drops".
- SourceButton.svelte: "the file the view draws before pressing it".
- repo-menu.ts: "but it can still be closed". This is the base sentence, kept with Add Command... added, and "still" means "even so" there.
- Repo.svelte: "null before the first answer".
- read-again.ts: "the file is before it reads".
- pane-head.svelte.ts, twice: "draws them before its own actions" and "hand up its actions before the view it replaces is torn down".
- pane-head.svelte.ts: "as it was before the flush it runs in".

Each hit names an order in space or in time within the behaviour described, and none compares with an earlier state of the code. No package id and no date appears. The grep was also run for `as ever`, `as now`, `as today`, `any more`, `is now` and `are now`, and it found no comment that compares with the code before the step.

### 10. Head and doc comments of the changed files

- config/defaults/layout.yml: rewritten. That covers the head of `arrangements:` (row_hidden) and the shape comments of `explorer:` and `workbench:`.
- config/options/layout.yml: rewritten. This is the `layout_nodes` description, now with row_hidden.
- Catalog files: server.yml, changes.yml, folder-files.yml, files.yml and source.yml. The changed keys are rewritten and the heads are still true.
- docs/apps.md:250 and docs/templates.md:1343: rewritten.
- git-diffs.ts: head rewritten, and the doc of `commitDiff` and `untrackedDiff` is new.
- git-message.ts: head rewritten, and the `suggestMessage` doc rewritten.
- git-write.ts: head still true. The doc of `diff` was rewritten.
- Palette.svelte: head still true.
- path-row.svelte.ts: head rewritten, and the docs of `FileTab`, `Located`, `PathRowDeps.tabFor` and `located` are rewritten or new.
- PaneView.svelte: head rewritten (the pane heads).
- TabView.svelte: head rewritten (the head tab id).
- PaneStrip.svelte: head rewritten, and the doc of `viewActions` is new.
- strip-tab.ts: head still true. The doc of `stripTabFacts` is new.
- context.ts: head still true. The comments over `opens` and the repositories store are rewritten.
- draft.ts: head still true. The docs of `taken`, `keptEdits` and `unread` are moved or new.
- source.svelte.ts: head rewritten (the first read by kind), and the doc of `refuseNotText` is new.
- repositories.svelte.ts: head still true. The docs of `stageAll`, `OpenAccess`, `FileToOpen`, `openFile`, `suggest` and `RUNNING_WORDS` are rewritten or new.
- layout/index.ts: no head comment changed. The added exports carry no comment.
- instance.ts: head still true. The doc of `tabForKind` is rewritten, and the docs of `FileTabReader` and `tabForFile` are new.
- arrangement.ts: the head is still true. The docs of `arrangementPaneShape` and `parseArrangement` are rewritten.
- palette-source.svelte.ts: head rewritten, and the doc of `fileTab` is new.
- ToolButton.svelte: head still true. The CSS comment of `.tool.small` is still true.
- tool-button.ts: head still true. The doc of `small` is rewritten.
- Pane.svelte: head rewritten (part G).
- Toolbar.svelte: head rewritten, and the doc of `roomBox` is rewritten.
- fit.ts: head rewritten.
- pane-head.svelte.ts: new, head and docs new.
- TreeItem.svelte: head rewritten (the controls and `yielding`, and the heading pointing to item-props.ts), and the `.main` CSS comment is rewritten.
- item-props.ts: head still true. The docs of `heading` and `yielding` are rewritten.
- TreeActions.svelte: head rewritten.
- The four head-comment files (AppTree.svelte, Terminal.svelte, TerminalActions.svelte, RegistryHead.svelte): heads rewritten.
- TerminalGrid.svelte: head rewritten.
- link-deps.ts: new, head new.
- TerminalList.svelte: head still true, and the style comment of `.actions` is rewritten.
- CommitBox.svelte: head rewritten, and the docs of `commit`, `stageQuestion` and `stageAndCommit` are rewritten or new.
- ChangeRow.svelte: head still true, and the `.fit` style comment is rewritten.
- FolderFiles.svelte, SourceButton.svelte and source-file.ts: heads rewritten. The doc of `openFileByKind` is new, and the docs of `openSourceFile` and the local `fileTabReader` are new.
- RepoList.svelte: head rewritten (the branch cut, Add Command...), and the style comments are rewritten.
- repo-menu.ts: head rewritten (Add Command...).
- Repo.svelte: head rewritten, and the `.head` style comment is new.
- Source.svelte: head paragraph on the first read rewritten.
- read-again.ts: head rewritten, and the docs of `readAgain`, `firstReader` and `readByKind` are new or rewritten.
- arrangements.test.ts: head rewritten (the row_hidden rows).

## Files with line counts

`wc -l` after the first build, limits 880 for a source file and 520 for a component (the counts of the files repair round 1 changed or added are in its section):

```
347 config/defaults/layout.yml
350 config/options/layout.yml
649 config/text/server.yml
139 config/text/views/sessions/changes.yml
 12 config/text/views/shared/folder-files.yml
347 config/text/views/sources/files.yml
244 config/text/views/sources/source.yml
861 docs/apps.md
2251 docs/templates.md
174 src/lib/server/git/git-diffs.ts
161 src/lib/server/git/git-message.ts
879 src/lib/server/git/git-write.ts
102 src/lib/shell/keys/lists/files/path-row.svelte.ts
514 src/lib/shell/keys/Palette.svelte
515 src/lib/shell/panes/PaneView.svelte
499 src/lib/shell/panes/strip/PaneStrip.svelte
101 src/lib/shell/panes/strip/strip-tab.ts
 79 src/lib/shell/panes/TabView.svelte
877 src/lib/state/client/context.ts
483 src/lib/state/sessions/source/draft.ts
852 src/lib/state/sessions/source/source.svelte.ts
654 src/lib/state/sources/repositories/repositories.svelte.ts
149 src/lib/state/workbench/layout/index.ts
414 src/lib/state/workbench/layout/instance.ts
231 src/lib/state/workbench/navigation/arrangement.ts
174 src/lib/state/workbench/palette-source.svelte.ts
160 src/lib/ui/controls/tool-button/tool-button.ts
511 src/lib/ui/controls/tool-button/ToolButton.svelte
296 src/lib/ui/frame/Pane.svelte
 59 src/lib/ui/frame/toolbar/fit.ts
129 src/lib/ui/frame/toolbar/pane-head.svelte.ts
338 src/lib/ui/frame/toolbar/Toolbar.svelte
117 src/lib/ui/tree/item-props.ts
162 src/lib/ui/tree/row/TreeActions.svelte
520 src/lib/ui/tree/TreeItem.svelte
302 src/lib/views/apps/tree/AppTree.svelte
149 src/lib/views/sessions/terminal/bar/TerminalActions.svelte
 30 src/lib/views/sessions/terminal/grid/links/link-deps.ts
519 src/lib/views/sessions/terminal/grid/TerminalGrid.svelte
479 src/lib/views/sessions/terminal/list/TerminalList.svelte
490 src/lib/views/sessions/terminal/Terminal.svelte
361 src/lib/views/shared/changes/CommitBox.svelte
339 src/lib/views/shared/changes/groups/ChangeRow.svelte
 38 src/lib/views/shared/forms/registry/RegistryHead.svelte
142 src/lib/views/shared/links/FolderFiles.svelte
 89 src/lib/views/shared/links/source-file.ts
 27 src/lib/views/shared/links/SourceButton.svelte
112 src/lib/views/sources/repositories/menus/repo-menu.ts
407 src/lib/views/sources/repositories/repo/Repo.svelte
397 src/lib/views/sources/repositories/RepoList.svelte
 84 src/lib/views/sources/source/actions/read-again.ts
519 src/lib/views/sources/source/Source.svelte
140 tests/checks/config/arrangements.test.ts
```

The 10 diagram files rewritten by `npm run diagrams` are not counted. Folders the step adds a file to, counted with `ls | wc -l`:

- src/lib/ui/frame/toolbar: 6.
- src/lib/views/sessions/terminal/grid/links: 3.

src/lib/ui/tabs holds 10, unchanged. TerminalGrid.svelte, which was 530 lines at the base, is now 519.

## Files outside the path list, with why

- src/lib/ui/frame/toolbar/pane-head.svelte.ts: the part G context module. The brief placed it "beside ui/tabs/tab-actions.svelte.ts", but ui/tabs holds 10 items, the limit. It sits in ui/frame/toolbar beside the Toolbar whose room it serves, and no folder had to be split.
- src/lib/ui/frame/toolbar/fit.ts: its head comment names the room span, which the pane strip now lays out too.
- src/lib/shell/panes/TabView.svelte: the wrapper of one tab's view says its tab id (`provideHeadTab`).
- src/lib/shell/panes/strip/strip-tab.ts: `stripTabFacts` was split out of PaneView.svelte by concern. This keeps PaneView at 515 after it gained the pane heads.
- src/lib/ui/tree/item-props.ts: the docs of `yielding` and `heading`. TreeItem.svelte is at 520, so the heading's custom properties are documented on its prop.
- src/lib/ui/controls/tool-button/ToolButton.svelte and tool-button.ts: `.tool.small` reads `font-size: var(--tool-small-font, var(--fs-xs))`. This lets RepoList set its small buttons' words to 0.9 of the row's size without styling the primitive's class through `:global`, which the boundaries check refuses.
- src/lib/server/git/git-write.ts: the doc of the `diff` call site, made true of the diff against HEAD.
- src/lib/shell/keys/Palette.svelte: hands the path row `tabFor: (file) => fileTab(file.root, file.path)`.
- src/lib/state/workbench/palette-source.svelte.ts: new `fileTab(root, path)`, which `openFile` uses too. A shell file may not import state/workbench/layout/instance or the source store, so the path row's chooser of a view comes through the palette source.
- src/lib/state/client/context.ts: one `opens` object shared by the palette source and the repositories store, and the store's `tabFor`.
- src/lib/state/workbench/layout/index.ts: re-exports `tabForFile` and `FileTabReader`.
- src/lib/state/sessions/source/draft.ts: `taken` and `keptEdits` moved here from source.svelte.ts, and `unread` is new. This keeps source.svelte.ts at 852 with `refuseNotText` added.
- config/text/views/shared/folder-files.yml: `open_file: 'Open {0}'`. The button no longer opens every file in a source tab.
- config/text/views/sources/source.yml: `file_not_text`, the catalog's words for the cannot-open line of part M.
- docs/diagrams/layer-server, layer-shell, layer-state and layer-views (.dot and .svg), and layers (.dot and .svg): rewritten by `npm run diagrams`.

These named paths were not changed:

- CommandBar.svelte: Repo.svelte draws it only when the repository has a command or a commands file that could not be read.
- folder-opener.ts: the page maker carries `rowHidden` from parseArrangement, as A2 and A3 show.
- lead-apply.ts: stays on `source`.
- header-actions.ts: the strip's room is a span, as in a header.

## Judgment calls the brief left open

- A and B: an empty pane with `row_hidden: true` carries `rowHidden` too. Floats are read by their own shapes, which have no `row_hidden`.
- C, the branch cut. The repository name's `.main` takes the row's free width from a basis of 0 down to `--row-least`. The Branch control is laid out at `calc(4px + var(--header-action) + 3ch)` and grows to `max-content`, cut with an ellipsis (the 4px is TreeActions' own gap). Sync is `flex: none` and wraps away whole when no room is left. The badge and the `...` sit in a `kept` TreeActions (`flex: none`).
- D: the icon size is `--glyph-size: calc(var(--icon-box) * var(--text-scale, 1) * 0.875)` (14 px of 16). The words size is `--tool-small-font: calc(var(--tree-font) * var(--text-scale, 1) * 0.9)`. Each control keeps the 20 px box.
- E: `.head` has `padding-top: 6px` and `border-top: 1px solid var(--line)`. It sets `--tree-heading-size: var(--fs-lg)`, `--tree-heading-weight: 600` and `--tree-heading-case: none`, which TreeItem's `.heading` rules read with the old values as fallbacks.
- F: the bar shows when the repository has a command, or when its commands file could not be read (its findings), so a broken file stays visible; the round's ruling 13 keeps it so, since the bar is where a commands file that cannot be read says so. Add Command... is in the row's `...` and right-click menu only for a repository whose folder is there, and it calls `commands.openForm(root, null)`, the form the bar opens.
- G, the context and where the strip draws the actions:
  - The context is a `PaneHeads` store provided by PaneView (`providePaneHeads`), with the tab id said by TabView (`provideHeadTab`).
  - Pane.svelte reads it with `useHead()`, which hides the tab from what the box holds, so only a tab's outermost Pane takes part.
  - `named` is true while the pane's tab row is the tab strip and is not hidden, and the box's title is its tab's label or the box has no title. A named box draws no header and hands its `toolbar` snippet up (`handToolbar`).
  - The strip draws the active tab's snippet in `.view-actions`, before the lock, the split and the `...` menu, at `--bare-box: var(--tab-action)`, through HandedActions.svelte, which provides again every context the box was drawn in except the strip's menu watch (finding 10 of the round).
  - The room span is `100cqw - var(--tabs-least) - var(--path-need) - owned * (tab-action + gap) - 2 * gap`, where `--path-need` is the width of the breadcrumb and its bar actions when they share the row (finding 12 of the round). PaneView's pane is the size container (`container-type: inline-size`).
  - The editor, the merge editor, Recover and Output keep their rows because their titles differ from their tab labels.
  - A float with a strip takes part like a pane, since it renders PaneView's strip.
- I, the order in CSS: TreeActions lays the controls out `row-reverse` with wrap, in a one-line box. A zero-width `::before` starts the line, and `order` puts the last child first (`:nth-last-child(1)` to `(8)`, the rest at order 8). So controls drop whole from the left and the last is kept longest. Past nine controls in one row, the order of the extra controls on screen would no longer follow the order written. No tree has more than four today; this is a judgment from reading the callers. ChangeRow's `.fit` gives the folder `flex: 1 1 0; max-width: max-content`, so it stays on the line and is cut letter by letter, while the counts wrap away whole onto the clipped second line.
- J: the terminal list's `.actions` is `flex: none`, so Split and Kill keep their boxes, and the name is cut with an ellipsis until the list switches to narrow mode.
- K, the catalog words. There are six plural keys: `commit_stage_confirm`, `commit_stage_push_confirm`, `commit_stage_sync_confirm`, and their `_untracked_` forms. The `one` form of an untracked key reads "Stage the 1 change, an untracked file, and commit it on main?". `commit_none` became "Nothing is changed, so there is nothing to commit.", and `commit_title` and `message_prompt` were rewritten. The counts are taken when the confirm opens: if a file appears or goes between the question and the yes, the stage of a group that has become empty fails and nothing is committed, as K4 shows.
- L, the catalog words: `server.git.nothing_staged` is renamed `nothing_changed` ("Nothing is staged, changed or untracked, so there is nothing to describe"). There are two new keys: `untracked_large` ("A new text file of {0} bytes, too large for its content to be read here") and `untracked_not_file`, for a path that is a folder, a nested repository or a link, read by `lstat` with no link followed.
- L, the deposit: the deposit's Suggest (`git-write.ts:243`, "the mirror's staged diff", and `deposit.yml` `suggest_title`) is left as it is. Its sync stages the mirror with `add -A` before it asks, so its input is the staged diff and both sentences stay true.
- M, the openers that were changed:
  - the terminal link (link-deps.ts `open`);
  - the palette's typed path (path-row through `fileTab`);
  - FolderFiles and SourceButton (`openFileByKind`);
  - the Repositories store's `openFile`, which reaches ChangeRow's Open File, change-menu, debug, commands, untracked and .gitignore through `openFile`.
- M, the openers kept on `source`, each opening a file it knows is text:
  - SymbolRows, lsp.ts and openReference: a language server's targets.
  - latex/actions, the LaTeX Main and Latex.svelte errors: the LaTeX sources.
  - entry-file and lead-apply: YAML records.
  - post-card and Linkedin: post texts.
  - note-actions, NotesGraph, Backlinks and notes-section: notes.
  - run.ts: the deck's text.
  - settings/List and Customizations: config files.
  - Search hits: text matches.
  - MarkdownPreview's Open Source.
  - File.svelte's hand-on of a text file.
  - context's `openPlace` for Problems, AuditSection and Findings: hub YAML, config and linted text files.
  - openHead and openIndex: a version at HEAD or in the index, where the head read answers `head_binary` (M10).

  `palette.ts:276` lists editor items and opens no file. Every opener that stays on `source` still reaches the first read by kind, so a binary file it is pointed at is handed over (M6).
- M, the hand-over:
  - The view a non-text file needs takes the source tab's own place (the layout's `handOver`), on the first read, on Read Again and on the read again of a clean tab whose file changed on disk; when the page already shows that view over the file, that tab is shown and the source tab closes.
  - It is decided by the file's head bytes (`readHeadKind`), never by the name alone, so an HTML file or an SVG opened in a source tab stays there, and a head that could not be read leaves the tab reading the file as text with its read error.
  - A dirty draft is never handed over.
  - A text file matched by a `default` custom editor opens in that editor from the changed openers, as from Files.

## Host- and user-visible changes, for the look

- Explorer page (Reset Explorer): before, a 0.4 / 0.6 row with one left pane of five tabs. After, a 0.27 / 0.73 row: Files and Repositories over the session list on the left, the empty pane over Terminal, Problems, References, Debug Console, Search and LaTeX on the right, and the lower right pane with no tab row. A project opened as a workbench has the same tree with Deposit.
- Repositories list at 0.27 and at full width: before, the research hub row drew `m`. After, every row draws its whole branch name, and the repository name is cut first. A long branch is cut after the name is at its least, then Sync drops. The branch words and the counts are smaller (0.9), and the icons are 14 px in 20 px boxes.
- Repositories view, the chosen repository: before, the header read `RESEARCH-HUB main` with no line. After, a 1 px `--line` rule sits above the header, and the name is in its own case at the large text size, weight 600. Check this in dark, light and nord.
- Repositories view, the commands: before, Add Command... showed above the commit box for every repository. After, a repository with no command draws no bar there, and the row's `...` and right-click menu holds Add Command..., which opens the form. A project card is unchanged.
- Any view in a pane whose tab row shows (Files, Repositories, the session list, Search, Problems, the Projects board, Settings, Live HPC in its float): before, a title row with icon actions under the tabs. After, there is no title row and the icon actions are in the strip before the lock, split and `...`, with the same tooltips, names and pressed states, and a `more` menu when narrowed. In the lower right pane of the Explorer (row hidden), and for the editor, the merge editor, Recover and Output, the title row stays.
- Files filter: the placeholder reads "Filter expanded folders by name", and the empty answer reads "No expanded folder holds a name with that text.".
- Change row narrowed from 400 to 150 px: before, the folder moved to a hidden second line at 230 px and the controls shrank to 5 px with overlapping icons. After, the folder stays and is cut letter by letter, then the counts drop, then the name is cut. With the controls shown they keep 20 px boxes and drop whole from the left, with Stage, Unstage or Mark Resolved last. Files' bookmark star, a session row's controls and a repository row's `...` are never narrower than their box.
- Terminal list narrowed: before, Split and then Kill wrapped away first. After, the name is cut and Split and Kill stay whole until narrow mode.
- Commit box with changes and nothing staged: before, Commit, Commit and Push, Commit and Sync and Suggest were disabled ("Nothing is staged..."). After, they are enabled. The confirm reads "Nothing is staged. Stage all N changes, M of them untracked, and commit them on <branch>?", and a yes stages and commits. Ctrl or Cmd with Enter gives the same confirm. On a clean repository the hover words read "Nothing is changed, so there is nothing to commit.".
- Suggest with nothing staged: it writes a message from the tracked changes and the untracked files.
- Opening a PDF, image or HTML path from a terminal link, Open File..., a card's folder files, a view's Source button or the Repositories view's Open File: before, the source tab drew the bytes. After, the PDF view, the image view or the document view opens. A `.ts:12` link still opens the source tab at line 12.
- A source tab whose file turned binary, on reload: before, the bytes were drawn. After, the tab gives its place to the image or PDF view (a preview stays a preview). A binary file in an apps folder shows "Cannot open: This file is not text, so it cannot be shown here.".
- A source tab opened on a binary file, from any opener that stays on `source`: the image, PDF or file view opens in the source tab's own place, in the same pane and at the same place in the strip, whichever pane had focus.
- Under `show_tabs: single` with the breadcrumb beside the tab: the view's actions take only the room the tab and the breadcrumb leave, and the rest go to the `more` menu.
- Folder-files button tooltip: before, "Open <name> in a source tab". After, "Open <name>".

## New G54 test titles

In `tests/checks/config/arrangements.test.ts`, under `the hidden tab row of an arrangement pane`:

- reads { kind: pane, view, row_hidden: true } as a pane whose row is hidden
- reads { kind: pane, view: [], row_hidden: true } as an empty pane whose row is hidden
- makes nothing of a pane with row_hidden: false
- makes nothing of a pane with row_hidden: yes
- makes nothing of a pane with row_hidden: 1
- makes nothing of a pane with row_hidden: null
- reads a pane without row_hidden as a pane with no rowHidden
- hides the tab row of the lower right pane of the explorer page alone
- hides the tab row of the lower right pane of the workbench page alone

## What in the brief was wrong or impossible

- Part G's module "beside src/lib/ui/tabs/tab-actions.svelte.ts": `ls src/lib/ui/tabs | wc -l` gives 10, the limit, so the module is in src/lib/ui/frame/toolbar, which the round's ruling 14 keeps (7 items with HandedActions.svelte).
- Verify item 7 as written (no timeout flags) fails for reasons outside the step. Four check files time out at vitest's default 5 s even when run alone (`Error: Test timed out in 5000ms.`). The project's `test:checks` script uses `--testTimeout 0 --hookTimeout 0`, and item 7 was run that way.
- The path list does not name `config/text/views/sources/source.yml`, which part M needs for the catalog's words of the cannot-open line. It is named above.
- The step changes no sentence of docs/HELP.md, docs/data-map.md or docs/decks.md. `grep -niE "add command|nothing (is )?staged|staged diff|title row|filter the folders|give way|Branch control|Suggest|row_hidden|tab row"` over the three files found only data-map.md:228 (`commit_message_account`), which stays true.

## Repair round 1

Each finding of `.scratch/migration/agents/reviews/O204-refuter.md`, fixed as the round's brief rules it. The unit runs below used case-run programs under `.agents/scratch/` (a vitest config that merges vite.config.ts, run as `npx vitest run --config .agents/scratch/case.config.ts --project unit <name>.case --reporter=verbose`, and a client config for the `client` project). They were run once more after the round's last code change, and the folder is removed (`ls -a .agents` lists `.`, `..` and `plan.yaml`).

### 1. The hand-over takes the source tab's own place

- `src/lib/state/workbench/layout/tree.ts:304`, new `revise(layout, id, view, state)`: changes one instance's view and state in place, keeping its pane, its place in the strip, its preview and its pin.
- `src/lib/state/workbench/layout/tabs/instances.ts:183`, new `handOver(id, view, state)`: when the page already holds that view over the file (`findView` by the state's identity), that tab is activated and its id answered; otherwise the instance's per-view state is cleared and `revise` runs. `layout.svelte.ts:787` exposes it.
- `src/lib/state/workbench/layout/tabs/hand-over.ts:48`, new `readsAsText`, the one read by kind for the first read, Read Again and the reread of finding 5. It calls `deps.layout.handOver` at `:72` and closes the source tab only when another tab answered (`:73`). `src/lib/views/sources/source/actions/read-again.ts:53-68` hands it the page's stores. The `preview` flag the old code passed on is gone from `ReadAgain`, from `Source.svelte`'s `firstReader(client)` and from its `ReadAgainButton`.

Run (`handover.case.ts`: two panes, focus in pane 1 on its preview tab prev2, the first read of source tab src1 over a binary file):

```
--- a preview source tab, focus on the other pane's preview tab prev2
before:
pane 0 active=src1 [src1:source pic.bin(preview)]
pane 1 active=prev2 [keep2:projects, prev2:projects(preview)]
active instance before: prev2
readsAsText answered false
after:
pane 0 active=src1 [src1:file pic.bin(preview)]
pane 1 active=prev2 [keep2:projects, prev2:projects(preview)]
--- a pinned source tab, focus on the other pane's preview tab prev2
after:
pane 0 active=src1 [src1:file pic.bin(pinned)]
pane 1 active=prev2 [keep2:projects, prev2:projects(preview)]
--- the file already open in the file view in the other pane
before:
pane 0 active=src1 [src1:source pic.bin(preview)]
pane 1 active=keep2 [keep2:projects, file2:file pic.bin]
after:
pane 0 active= []
pane 1 active=file2 [keep2:projects, file2:file pic.bin]
active instance after: file2
```

The other pane's preview tab is unchanged, and the handed-over tab is the same instance src1 in its own place.

### 2. A failed head read never hands a tab over, and its answer is not kept

- `src/lib/state/sources/fs-parts/kinds.ts:95-106`, `readKind`: a fetch that rejects, a status other than ok and 404, or a body read that throws answers the name's kind marked `unread: true`. `readFileKind` (`:67`) and `readHeadKind` (`:85`) forget an `unread` or `missing` answer, so the next ask reads the bytes again. A Files row keeps drawing the download link for a file whose bytes cannot be read, and a good read answers what it did.
- `hand-over.ts:65`: an `unread` head reads the tab as text, so `loadSourceDraft` runs and shows its read error with Read Again.
- The kind reads are in the new `src/lib/state/sources/fs-parts/kinds.ts`, so fs.svelte.ts stays under 880 lines; `fs.svelte.ts:763` returns them.

Run (`handover.case.ts`, fetch stubbed):

```
--- the fetch rejects
readHeadKind: {"kind":"other","unread":true}
readFileKind (the Files view's ask): {"kind":"other","unread":true}
readFileKind again: {"kind":"other","unread":true}
head requests so far: 3
after the first read:
pane 0 active=src1 [src1:source notes.bin]
pane 1 active=keep2 [keep2:projects]
draft error: "Cannot open: offline" loaded=false
--- the route answers 500
readHeadKind: {"kind":"other","unread":true}
head requests so far: 3
after the first read:
pane 0 active=src1 [src1:source notes.bin]
draft error: "Cannot open: The server refused the request (HTTP 500)." loaded=false
```

Three asks made three requests, so no unread answer was held. This closes the risk the first report named: a clean text tab handed to the file view during a network failure.

The same change decides by the head bytes for every name (`kinds.ts:80` `readHeadKind`, which reads a name the browser draws under a key of its own). A source tab opened on an HTML page or an SVG stays a source tab, where a decision by the name would hand Open Source of a page to the document view. Run:

```
--- page.html: readHeadKind {"kind":"text"}, readFileKind {"kind":"html"}
readsAsText answered true; after:
pane 0 active=src1 [src1:source page.html]
--- logo.svg: readHeadKind {"kind":"text"}, readFileKind {"kind":"image"}
readsAsText answered true; after:
pane 0 active=src1 [src1:source logo.svg]
--- pic.png: readHeadKind {"kind":"other"}, readFileKind {"kind":"image"}
readsAsText answered false; after:
pane 0 active=src1 [src1:file pic.png]
```

M8, M9 and M11 through the same first read:

```
--- M8 a text file: readHeadKind {"kind":"text"}; readsAsText true; tab error ""
pane 0 active=src1 [src1:source notes.md]
--- M11 a file whose first 8 KB are text and later bytes are not: readHeadKind {"kind":"text"}; readsAsText true; tab error ""
pane 0 active=src1 [src1:source late.dat]
--- M9 a binary file in an apps folder: readHeadKind {"kind":"other"}; readsAsText false; tab error "Cannot open: This file is not text, so it cannot be shown here."
pane 0 active=src1 [src1:source app.bin]
```

### 3. The untracked diff is bounded by MAX_OUTPUT

`src/lib/server/git/git-diffs.ts:68-81` (`commitDiff`) keeps room for every untracked path's named-only form, takes the paths in order and reads them one at a time. `untrackedDiff` (`:133`) answers null when a file's content would pass the room left, and from that path on every path is named alone with the new catalog line `server.git.untracked_past_limit` (`config/text/server.yml:505`, written by `pastLimit`, `git-diffs.ts:120`). Run (`diffs.case.ts`, the reviewer's set of 3000 untracked 60 KB files):

```
ok=true bytes=8333801 MAX_OUTPUT=8388608 within=true
file heads=3000 named past the bound=2869 with content=131
one file's own size=60000 took=136 ms
the first named-only path:
diff --git a/f0131.txt b/f0131.txt
new file mode 100644
A new path whose content is not read, since the diff holds as much as it may
```

`took=` is the whole `commitDiff` call over the 3000 files.

### 4. The untracked file's text, modes and names

In `git-diffs.ts`:

- `untrackedDiff` (`:133-158`) tests a file's head bytes (`isBinaryFile`, `:149`) before its size, so a binary file of any size is git's binary line; a text file over 64 KB keeps the large line.
- `modeOf` (`:104-111`) writes `120000` for a link, `160000` for a folder holding `.git`, no mode line for another folder or a path gone, and `100755` or `100644` only for a file. A link's content is its target (`linkOf`, `:215`).
- `quotedPath` (`:194`) C-quotes a name holding a newline, a tab, a quote, a backslash or a control character, as git does. `addedLines` writes a one-line range as `+1`, and a tab after a `+++` name holding a space.
- `config/text/server.yml:504`, `untracked_not_file`: "A new path that is not a file (a folder or a repository of its own), so its content is not read".

Run (`diffs.case.ts`; pic.png is a 100 KB PNG; `<tab>` stands for the tab character git and the code write):

```
diff --git a/big.txt b/big.txt
new file mode 100644
A new text file of 70000 bytes, too large for its content to be read here
diff --git a/link b/link
new file mode 120000
--- /dev/null
+++ b/link
@@ -0,0 +1 @@
+pic.png
\ No newline at end of file
diff --git a/nested b/nested
new file mode 160000
A new path that is not a file (a folder or a repository of its own), so its content is not read
diff --git "a/new\nline.txt" "b/new\nline.txt"
new file mode 100644
--- /dev/null
+++ "b/new\nline.txt"
@@ -0,0 +1,2 @@
+two
+lines
diff --git a/pic.png b/pic.png
new file mode 100644
Binary files /dev/null and b/pic.png differ
diff --git "a/tab\there \"q\".txt" "b/tab\there \"q\".txt"
new file mode 100644
--- /dev/null
+++ "b/tab\there \"q\".txt"<tab>
@@ -0,0 +1 @@
+quoted
```

The same run prints git's own diff of the same paths after `git add -N`: for link, `new\nline.txt`, pic.png and the quoted name it is the same apart from git's `index 0000000..<id>` line. The L cases rerun after the round (`kl.case.ts`) print what "The cases after the change" quotes, L1 with the range `+1`: L4 `Binary files /dev/null and b/p.png differ`, L5 `A new text file of 204802 bytes, too large for its content to be read here`. `src/lib/server/files/source/source.ts:119`, the doc of `isBinaryFile`, names the untracked files of a suggested commit message among its callers.

### 5. A clean tab whose file turned binary goes through the same read by kind

- `src/lib/state/sessions/source/source.svelte.ts:507` (`reloadSource`): `if (!(await deps.readsAsText(id, place.root, place.path))) return;` before the text is read again. A dirty tab does not ask and keeps its text. `SourceDeps.readsAsText` is documented at `:69-73`.
- `src/lib/state/client/context.ts:394` wires it as `readsAsText(byKind, id, root, path, true)`. The `true` reads the head again whatever is held (`kinds.ts:81`), since the tab's own `source:` channel message can come before the `files` message that marks the held kind.
- `tests/state/sessions/source/source-server.ts:56` and `:195`: the test double of the source store takes `readsAsText`, answering true by default.

Run (`reread.client.case.ts`, client project: a clean tab over `fixture/pic.dat` whose head is first held as text, the file overwritten with PNG bytes, the reread):

```
first head ask (held): {"kind":"text"}
reads after the change: ["fixture/pic.dat"]
handOver calls: ["one -> file {\"root\":\"fixture\",\"path\":\"pic.dat\",\"label\":\"pic.dat\"}"] closed: []
draft text: "hello\n" error: "" loaded=true
--- an apps folder holds the file
reads after the change: ["fixture/pic.dat"]
handOver calls: [] closed: []
draft text: "" error: "Cannot open: This file is not text, so it cannot be shown here." loaded=false
--- a dirty tab
readsAsText asked for: []; draft text "typed\n" disk=changed
```

The one read after the change is the head read, so the held `text` answer was not used, and no byte of the PNG reached the draft (its text is the one read before the change).

### 6. The report's first line

Rewritten to what is true after the round. The fetch-failure risk is closed by finding 2, and the sub-bullet that named it under "M, the hand-over" is replaced by the end state.

### 7. The comment naming `place.ts`

`src/lib/state/sources/repositories/repositories.svelte.ts:220` names `state/workbench/layout/instance.ts` `tabForFile`.

### 8. `PaneHeads` and `Head` exported with no importer

`src/lib/ui/frame/toolbar/pane-head.svelte.ts:42` (`class PaneHeads`) and `:100` (`type Head`) are module-local. The new export `type Handed` (`:39`) is imported by HandedActions.svelte and PaneStrip.svelte. The unused-exports comparison is row 8 of the table below.

### 9. The style comment of TerminalList.svelte

`src/lib/views/sessions/terminal/list/TerminalList.svelte:439-441`: the controls keep their whole boxes, and the name is cut with an ellipsis, down to nothing, until the list is narrow enough to switch to its narrow mode, which draws the rows as their marks and no controls.

### 10. The context of every toolbar snippet drawn in the strip

`grep -rn "{#snippet toolbar"` and every `toolbar={...}` handed to Pane give 34 snippets. Each was read with every component it renders and, through the import graph, every context read below them (`toolbars.mjs`): Career, Apps, AppFrame, AppTree, Collection, Editor, Entry, Focus, Person, Projects, Inbox, Leads, Linkedin, Radar, Calendar, Memories, SessionDetail, SessionList, Terminal, Data, Files, Repositories, Diff, Merge, Problems, RefactorPreview, References, Search, Venues, Domains, Map, Pillars, Pages, Workbenches.

The context reads they reach:

- `useState`, with `useShown` below it (the tab's gated copy of the client's stores and whether the tab is shown): SourceButton in Collection, Entry and Person, through SourceToolbar in Leads and Radar, and through RegistryTools in Data, Venues, Domains and Pillars; AccountActions in Inbox and Calendar; TerminalActions in Terminal; files/header/Controls in Files.
- `useMenuWatch` (Menu): Collection, Projects, SessionList, Repositories, Workbenches, the ActionStrip of AppFrame and AppTree, Inbox, Calendar, Terminal, and Diff's DiffBar.
- `useTipIds` and `useHtmlMemo`: every snippet. Both are provided at the root, so they read the same in the header and in the strip.
- The other snippets render only Toolbar, ToolButton and the like, which read `useTipIds` and `useHtmlMemo` alone.

The contexts that differ between the strip's place and the header are the tab's gated state copy (`STATE_KEY`, from provideTabState), `SHOWN_KEY`, `INSTANCE_KEY` and `MENU_WATCH`. The strip now draws each snippet in the box's whole context:

- `pane-head.svelte.ts:123-145`, `handToolbar`, captures `new Map(getAllContexts())` where the box is drawn and hands `{ toolbar, contexts }` (`Handed`), one object per snippet.
- The new `src/lib/ui/frame/toolbar/HandedActions.svelte` sets each captured context again before it renders the snippet, except the keys in `own`.
- `src/lib/shell/panes/strip/PaneStrip.svelte:317-318` draws `{#key viewActions}<HandedActions handed={viewActions} own={[MENU_WATCH]} />{/key}`. `MENU_WATCH` stays the strip's, so a menu opened from a moved action keeps the hidden tab row shown while it is open, as a menu of the strip's own does.

Run (`context.client.case.ts`, client project: a host providing its own scope, instance and watch; a tab component providing its own state scope, instance tab-1 and shown flag, whose box hands up a snippet whose reader prints what it reads; a strip drawing the snippet through HandedActions):

```
document text: "instance=tab-1 shown=true scope=tab watch=strip   body"
```

The snippet in the strip reads the tab's instance, its shown flag and its state scope, and the strip's menu watch; no header was drawn.

### 11. Sibling outermost Panes in one tab

A read of every Svelte component under src/lib that follows each component tag outside any `<Pane` element down to the Pane boxes it can draw (`outer-panes.mjs`): 66 components can draw one outermost Pane, and the run with a threshold of two printed none. TabView is the only component that draws a registration's view. No view draws two, so no hand-up loses a box's actions.

### 12. The room of the view's actions beside the breadcrumb

Found: under `show_tabs: single` the breadcrumb and its bar actions share the strip's row with the tab, and the room span did not leave their width out, so the view's actions could take the breadcrumb's room. Fixed:

- `src/lib/ui/tabs/Breadcrumb.svelte:25`, new `onneed` prop; `:32-37` measures the uncut path (the list's `clientWidth` plus the nav's left margin) and tells the caller each time it changes.
- `src/lib/shell/panes/strip/PaneStrip.svelte:210-215`: `crumbNeed`, `barWidth` and `pathNeed`, the path's need plus the bar actions' width while they are beside the tab. `:303` passes `onneed`, `:307` binds the bar actions' width, `:315` sets `--path-need`, and `:501` subtracts it in the `.room` span, so the `more` menu takes the actions that do not fit.

Not verified: no run reaches a layout without a page, so the width arithmetic is a look on landing (the strip under `show_tabs: single` with a long breadcrumb, narrowed).

### 13. The commands bar for a commands file with findings

Kept, as ruled; the judgment-call line on F says so.

### 14. The context module in ui/frame/toolbar

Kept there, as ruled; src/lib/ui/frame/toolbar holds 7 items.

### Files the round changed

src/lib/state/workbench/layout/tree.ts, src/lib/state/workbench/layout/tabs/instances.ts, src/lib/state/workbench/layout.svelte.ts, src/lib/state/workbench/layout/index.ts, src/lib/state/workbench/layout/tabs/hand-over.ts (new), src/lib/state/sources/fs.svelte.ts, src/lib/state/sources/fs-parts/kinds.ts (new), src/lib/state/client/context.ts, src/lib/state/sessions/source/source.svelte.ts, src/lib/views/sources/source/actions/read-again.ts, src/lib/views/sources/source/Source.svelte, tests/state/sessions/source/source-server.ts, src/lib/server/git/git-diffs.ts, src/lib/server/files/source/source.ts, config/text/server.yml, src/lib/state/sources/repositories/repositories.svelte.ts, src/lib/ui/frame/toolbar/pane-head.svelte.ts, src/lib/ui/frame/toolbar/HandedActions.svelte (new), src/lib/shell/panes/strip/PaneStrip.svelte, src/lib/ui/tabs/Breadcrumb.svelte, src/lib/views/sessions/terminal/list/TerminalList.svelte, and the diagram files `npm run diagrams` rewrites.

Outside the path list, with why:

- tree.ts, instances.ts, layout.svelte.ts: the layout call `handOver` that finding 1 asks for, beside `retarget`.
- layout/index.ts: re-exports `readsAsText` and `HandOverDeps`.
- hand-over.ts: the one read by kind, asked by the source view and by the source store (finding 5); it reads the file store, the apps and the layout, which the source store does not import.
- fs.svelte.ts and fs-parts/kinds.ts: `readHeadKind` and the unread answers of finding 2; the kind reads moved to kinds.ts so fs.svelte.ts stays under 880.
- context.ts: wires `readsAsText` into the source store.
- source.svelte.ts: `reloadSource` asks `readsAsText` (finding 5).
- source-server.ts: the test double of the source store takes the new `readsAsText` dependency.
- source.ts: the doc of `isBinaryFile` names its new caller.
- server.yml: `untracked_past_limit` and the `untracked_not_file` words (findings 3 and 4).
- Breadcrumb.svelte and HandedActions.svelte: findings 12 and 10.

### Line counts and folders

`wc -l` of the round's files (limits 880 for a source file, 520 for a component): tree.ts 600, instances.ts 459, layout.svelte.ts 874, hand-over.ts 75, layout/index.ts 151, fs.svelte.ts 804, kinds.ts 109, context.ts 879, source.svelte.ts 865, read-again.ts 68, Source.svelte 519, source-server.ts 241, git-diffs.ts 299, source.ts 372, server.yml 650, repositories.svelte.ts 654, pane-head.svelte.ts 145, HandedActions.svelte 30, PaneStrip.svelte 514, TerminalList.svelte 479, Breadcrumb.svelte 149. `ls | wc -l`: src/lib/state/workbench/layout/tabs 7, src/lib/state/sources/fs-parts 3, src/lib/ui/frame/toolbar 7.

### Verify before you report, after the round

Run once after the round's last code change, over the 73 files that `git diff --name-only HEAD` and `git ls-files --others --exclude-standard` list outside `.scratch/` (63 without the diagram files).

| Check | State | Output |
|---|---|---|
| 1. `npx prettier --check <the 63 files>` | DONE | `All matched files use Prettier code style!` |
| 2. `npx eslint <the 54 .ts, .svelte and .js files>` | DONE | nothing printed, `eslint exit 0` |
| 3. ASCII gate over the 73 files | DONE | nothing printed, `ascii exit 0` |
| 4. `npm run check` | DONE | `COMPLETED 4712 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| 5. `npm run diagrams` | DONE | `diagrams exit 0`; `git status --short docs/diagrams` lists the same 10 files as after the first build, and its first run in the round rewrote layer-server, layer-shell and layers (.dot and .svg) |
| 6. `npx vitest run` over 105 test files: the three named ones and every test file that imports a changed module or a changed test fixture (`grep -rlE` on each module's path, then on each fixture's name) | DONE | `Test Files  105 passed (105)` / `Tests  1161 passed (1161)` |
| 7. `npx vitest run tests/checks/tree tests/checks/source tests/checks/diagrams tests/checks/imports tests/checks/config --testTimeout 0 --hookTimeout 0` | DONE | `Test Files  21 passed (21)` / `Tests  283 passed / 9 skipped (292)` |
| 8. `sh utils/unused-exports.sh` against the base list | DONE | the one difference is a line fewer, `< src/lib/ui/menu/menu-watch.ts: MENU_WATCH`, since PaneStrip.svelte imports it; no line is added |
| 9. History-word grep | DONE | below |
| 10. Head and doc comments | DONE | below |
| 11. `wc -l` and folder counts | DONE | above |
| 12. Cases after the round | DONE | the runs above; A, B, K and L rerun with `ab.case.ts`, `confirm.case.ts` and `kl.case.ts` print what "The cases after the change" quotes, apart from K9's gitlink commit id and L1's range `+1`; finding 12 and the cases marked "look" are looks |
| 13. New tests | not applicable | the round adds no test; its checks are the runs above |

Item 7's first run in the round found four comment lines past the hundredth column (git-diffs.ts:119, context.ts:402, kinds.ts:93, HandedActions.svelte:2). They were rewrapped, and the row above is the run after.

History-word grep over the 583 added comment lines and test titles of the 63 files (`git diff -U0 HEAD` lines starting with `+`, and the new files whole), `grep -iE "\bbefore\b|used to|no longer|\bstill\b|always has been|always had|as before|previously|the step adds|after this package|\b[OQDZG][0-9]+c?\b|20[0-9]{2}-[0-9]"`: 27 hits. 18 are in comments of the first build and are judged under "9. History-word grep" above. The round's 9:

- source.svelte.ts: "asked of the file's head read again before a" read. The order of the reread.
- kinds.ts: "a source tab asks it before it reads its file" and "can come before the `files` message". The order of reads and messages.
- fs.svelte.ts: "the text of a file kept before its saves" (the file's earlier versions on disk) and "the caller awaits an answer before it opens a tab". The order in the behaviour.
- hand-over.ts: "read by its kind before its text is read". The order of the reads.
- Breadcrumb.svelte: "the glyph of its kind before its name", "its gap before it included" and "with its gap before it". Order in space.

None compares with an earlier state of the code, and no package id or date appears. The grep for `is now`, `are now`, `as now`, `as ever`, `as today`, `any more` and `became` finds "a file that became" (source.svelte.ts) and "whatever the file became while the tab was open" (hand-over.ts), both of the file on disk.

Head and doc comments of the round's files:

- hand-over.ts, kinds.ts, HandedActions.svelte: new, head and docs new.
- tree.ts: the doc of `revise` is new. instances.ts: the doc of `handOver` is new. layout.svelte.ts and layout/index.ts: heads still true.
- fs.svelte.ts: head rewritten (it names fs-parts/kinds.ts), and the doc of `readHeadKind` on `FsStore` is new.
- context.ts: the comments over the kind reads are rewritten.
- source.svelte.ts: head rewritten (the reread asks the file's head), and the docs of `readsAsText` and `reloadSource` are rewritten.
- read-again.ts: head rewritten (the head bytes and the tab's own place).
- Source.svelte: the head paragraph on the first read rewritten.
- git-diffs.ts: head rewritten (C-quoting and the bound), and the docs of `commitDiff`, `modeOf`, `pastLimit`, `untrackedDiff`, `addedLines`, `quotedPath` and `linkOf` are rewritten or new.
- source.ts: the doc of `isBinaryFile` rewritten.
- pane-head.svelte.ts: the head has a paragraph on the context; the docs of `Handed`, `hand` and `handToolbar` are rewritten or new.
- PaneStrip.svelte: head rewritten (HandedActions and the breadcrumb's room), and the `.room` CSS comment rewritten.
- Breadcrumb.svelte: head rewritten (`onneed`), and the doc of `onneed` is new.
- TerminalList.svelte: the `.actions` style comment rewritten (finding 9).
- repositories.svelte.ts: the comment at `:220` (finding 7).
