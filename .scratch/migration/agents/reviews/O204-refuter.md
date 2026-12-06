# Step O204 refuter report (on .agents/worktrees/migration-O204, base 38f8fe8bb)

A page this report cites (the rules file, a standard, a skill's text) is named with its section, never with a line number, since a page's lines move and a section's name does not. A finding in code keeps its `file:line`.

The report is written in the rules file's character set. A character outside it in a quoted line is written by its name in angle brackets, such as `<tab>` or `<em dash>`.

**Summary:** the checks are green and parts A to L hold by reading and by rerun. Part M has two behaviour defects (Behaviour 1 and 2), and part L has two (Behaviour 3 and 4). The report's first line, "Everything in the brief is done", does not hold for part M.

## Verification (rerun by the reviewer)

```
1. npx prettier --check <53 changed files: the 63 changed paths minus the 10 docs/diagrams .dot/.svg>
   All matched files use Prettier code style!
2. npx eslint <the 44 changed .ts/.svelte files> (run through xargs)
   (nothing printed) eslint exit 0
3. ASCII gate (the perl line of the rules file) over all 63 changed files
   (nothing printed) ascii exit 0
4. npm run check
   COMPLETED 4709 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
5. npm run diagrams: not run. It writes docs/diagrams, and this review changes nothing (see Declined to judge). The staleness check of item 7 (tests/checks/diagrams/diagrams.test.ts "are what the source gives now, each file byte for byte") passed.
6a. npx vitest run tests/checks/config/arrangements.test.ts tests/server/git/git-ops.test.ts tests/server/git/git-write.test.ts --reporter=dot --maxWorkers=4
   Test Files  3 passed (3) / Tests  74 passed (74)
6b. The 23 test files outside tests/checks that import a changed src/lib module by path (grep -rlE "lib/<path>(\.svelte)?(\.ts)?['\"]" tests), git-ops/git-write excluded
   Test Files  23 passed (23) / Tests  253 passed (253)
7. npx vitest run tests/checks/tree tests/checks/source tests/checks/diagrams tests/checks/imports tests/checks/config (as written, default 5 s timeout)
   FAIL diagrams.test.ts > the committed diagrams > are what the source gives now, each file byte for byte: Error: Test timed out in 5000ms.
   FAIL diagrams.test.ts > ... are named stale, every one at once, when an import and a publish are added: Error: Test timed out in 5000ms.
   FAIL palette.test.ts > the palette page > is what the palette gives now: Error: Test timed out in 5000ms.
   FAIL catalog-file-keys.test.ts > ... has a reader for every top-level key of every catalog file: Error: Test timed out in 5000ms.
   FAIL history.test.ts > no history in code > names no package id, date or session in any comment: Error: Test timed out in 5000ms.
   Test Files  4 failed | 17 passed (21) / Tests  5 failed | 278 passed | 9 skipped (292)
   Rerun as package.json's test:checks runs it (--testTimeout 0 --hookTimeout 0):
   Test Files  21 passed (21) / Tests  283 passed | 9 skipped (292)
8. sh utils/unused-exports.sh > out; diff migration-O204-base/unused-exports.txt out
   exit 0, diff exit 0 (no line added)
9. History-word grep over the added comment lines and test titles of the diff (before|used to|no longer|still|always has been|always had|as before|previously|the step adds|after this package|now|any more|package ids|dates)
   21 hits. Each names an order in space or time, or "a commit made now". "but it can still be closed" in repo-menu.ts is the base sentence kept. No package id, no date.
11. wc -l of the changed source files (largest): git-write.ts 879, context.ts 877 (base 873), source.svelte.ts 852, TreeItem.svelte 520, Source.svelte 519, TerminalGrid.svelte 519 (base 530), PaneView.svelte 515, Palette.svelte 514. Folder counts: ui/frame/toolbar 6, terminal/grid/links 3, ui/tabs 10 (unchanged).

Cases rerun by a program of my own in /private/tmp (the server functions imported directly, GIT_CONFIG_GLOBAL/SYSTEM=/dev/null, removed after):
L1 input: diff --git a/a.txt ... -a / +a changed; diff --git a/b.txt ... -b / +b changed; diff --git a/c.txt b/c.txt / new file mode 100644 / --- /dev/null / +++ b/c.txt / @@ -0,0 +1,1 @@ / +c new
K1 stageAll changed true; stageAll untracked true; commit true "Commit all\n\na.txt\nb.txt\nc.txt\n" status: ""
L2 input: the a.txt hunk alone
L3 {"ok":false,"error":"Nothing is staged, changed or untracked, so there is nothing to describe"}
L4/L5 input: diff --git a/big.txt ... A new text file of 204801 bytes, too large for its content to be read here / diff --git a/p.png ... Binary files /dev/null and b/p.png differ
L6 input: x.txt and y.txt as new-file hunks; K7 stage true, commit true "First\n\nx.txt\ny.txt\n"
L7 input: diff --git a/a b.txt b/a b.txt with --- a/a b.txt<tab> / -one / +two, and diff --git a/caf<e acute>.txt b/caf<e acute>.txt new-file hunk +new
EXTRA (nested repository, a link to /etc/hosts, a file in a new folder, an empty file, a name with a newline): inner/ and link each "new file mode 100755" plus the untracked_not_file line; dir/f.txt with "\ No newline at end of file"; empty.txt as header only; the newline name splits the header over two lines
K4 changed true; untracked false "Nothing is untracked, so there is nothing to stage" "M  a.txt\n"
Large set: 3000 untracked 60 KB csv files and a 100 KB PNG -> ok true, output bytes 210332801, ms 2695; first lines: diff --git a/photo.png b/photo.png / new file mode 100644 / A new text file of 102400 bytes, too large for its content to be read here
```

The report quotes these commands as evidence, and I reran or rechecked each:
- Its prettier, eslint, ASCII, check, 6a, item 7 with flags and item 8 rows match the reruns above. Its "(60 files ...)" for prettier is 53 files. No decision rests on that count.
- Its file sizes match `wc -l`.
- TerminalGrid.svelte at 530 lines on the base: confirmed (`wc -l` on the base copy).
- Its K1, K2, K4, K7 and L1 to L7 outputs match my reruns, apart from the size of the test file in L5.
- K6, K8 and K9 were not rerun as commits. Reading gives the same answer: `stageAndCommit` runs the untracked stage only when `untracked > 0`, and `pathAdder` writes paths NUL-separated.
- Its A1 to A3 outputs were not rerun as a program. The shipped trees are checked by the G54 rows that passed. `repane` (`model.ts:375`) carries `rowHidden` through the page maker's `restate` and `closeInstance`.

## Verdicts

Items of the brief's "What to build", in its numbering:

- A: holds. `config/defaults/layout.yml` `explorer` and `workbench:` have the tree, sizes and order of part A. Every tab is pinned, and the lower right pane carries `row_hidden: true`. The tests 'hides the tab row of the lower right pane of the explorer page alone' and '... workbench page alone' pass.
- B: holds. `arrangement.ts:69-76` reads `row_hidden: z.literal(true).optional()` into `rowHidden`. Every other value fails, and the arrangement is null. Both description places are written (the `config/options/layout.yml` layout_nodes and the `arrangements:` head comment). The G54 rows pass.
- C: holds by reading. In `TreeItem.svelte`, `.main` is `flex: 1 1 0` with `min-width: var(--row-least)`, so the name gives way first. In `RepoList.svelte`, `.branch` is `flex: 1 1 calc(4px + var(--header-action) + 3ch); max-width: max-content` and `.sync` is `flex: none` in a wrapping row. So the branch is cut to its basis before Sync wraps away. The measurements are for the look.
- D: holds by reading. `--glyph-size` is 0.875 of `--icon-box`, which is 14 px. `--tool-small-font` is 0.9 of `--tree-font`. A compact tool keeps `min-width` and `height: var(--header-action)`, which is 20 px. The measurements are for the look.
- E: holds. `Repo.svelte` `.head` has `border-top: 1px solid var(--line)` and its own heading size, weight and case, set through the custom properties that `TreeItem` reads.
- F: holds. The bar is drawn only when there is a command or a finding, and Add Command... is in the row's menu, calling `commands.openForm(root, null)`. That is the call `CommandBar.svelte:151` makes, and the form is drawn by the shell. The bar also shows for a commands file with findings. That departs from "only when at least one command"; the report names it as a judgment call for the orchestrator.
- G: holds by reading, with the points under Declined to judge.
  - `Pane.svelte` hides its header while the row shows and the title is the tab's label, or the box has no title. It then hands up its `toolbar`.
  - The strip draws that toolbar before its own actions, with a room span.
  - The row-hidden, no-context and nested cases keep the title row: `useHead` clears HEAD_TAB for what the box holds.
  - The module sits in `ui/frame/toolbar`, not beside `ui/tabs/tab-actions.svelte.ts`, because `ui/tabs` holds 10 items. The report names this.
- H: holds. `files.yml:53-54` reads as the brief asks.
- I: holds by reading.
  - `TreeActions` non-yielding: `row-reverse` with wrap, the `::before` that starts the line, `order` by `nth-last-child`, and `flex: none` children. So controls drop whole from the left.
  - `ChangeRow` `.folder` is `flex: 1 1 0; max-width: max-content`, so it never wraps.
  - The measurements are for the look.
- J: holds. `.actions { flex: none }` and `.pick { min-width: 0 }`, and RowFace's ellipsis cuts the name.
- K: holds. See the K cases.
- L: holds as built, with Behaviour 3 and 4.
- M: violated, Behaviour 1 and 2.

Cases of the brief's "Cases":

- A1: met. The G54 row parses the shipped `explorer`, and the lower right pane alone carries `rowHidden`.
- A2: met by reading. The page maker reads `parseArrangement(workbench)`, and `repane` keeps `rowHidden` (`model.ts:375`). The builder's run is quoted and was not rerun.
- A3: met by the same reading.
- B1, B2, B3, B4: met. The G54 rows pass (arrangements.test.ts in the 74 passed).
- C1, C2: not verifiable. The look settles them: the Repositories list at the 0.27 split and at full width, on the hub's repositories and on a branch `migration-O204`.
- D1: not verifiable. The look settles it, with the branch font, the 14 px icons and the 20 px boxes measured.
- E1: not verifiable. The look settles it in the dark, light and nord themes.
- F1: not verifiable. The look settles it: a repository with no commands, one with commands, and a project card.
- G1, G2, G3: not verifiable. The look settles them: the listed views in a shown-row pane, the Explorer's lower right pane, the editor, merge, Recover and Output, and a narrowed pane for the `more` menu.
- H1: met by reading the catalog. The look shows it on screen.
- I1 to I4: not verifiable. The look settles them, measured as on the tree.
- J1: not verifiable. The look settles it.
- K1: met. The run commits all three paths and the status is empty. The confirm words come from the catalog through `stageQuestion`. Whether the button can be pressed is for the look.
- K2: met, from the builder's run and reading: `staging` is false when something is staged.
- K3: met by reading. `blocked` answers `git.commit_none` while `unstaged && pending === 0`. The look shows the hover words.
- K4: met. The run shows the untracked stage refused with `M  a.txt` staged, and `stageAndCommit` returns on false.
- K5: met by reading. `blocked` answers `git.push_none` before any stage.
- K6: met by reading. `untracked === 0` runs only the changed stage, with the `commit_stage_confirm` words.
- K7: met by the run.
- K8: met by the builder's run. The stage is the NUL-separated `pathAdder`, and L7 shows both names intact.
- K9: met by the builder's run (a gitlink, mode 160000), the same path the Untracked group's Stage All takes.
- K10: met by reading. `keyed()` calls `commit('commit')`.
- L1, L2, L3: met by the runs.
- L4: partial, Behaviour 4.
- L5, L6, L7: met by the runs.
- M1, M2, M3, M4, M12: not verifiable. The look settles them. By reading, each opener goes through `tabForFile` or `fileTab`.
- M5: met by reading. `tabForFile` returns `sourceFileState(reader, file)` with the line.
- M6: partial, Behaviour 1.
- M7: not verifiable. The look settles it. `/api/file` serves `:local` through `withLocalRoot`.
- M8: met by reading. Text reaches `loadSourceDraft`.
- M9: not verifiable. The look settles it. By reading, `refuseNotText` handles it.
- M10, M11, M13: met by reading (the head read is unchanged, the head bytes say text, and the folder answer is unchanged).
- M14: partial, Behaviour 1.

## 1. Spec

None. The departures from the brief's paths and wording are reported in the builder's report and judged in the verdicts above: `pane-head.svelte.ts` in `ui/frame/toolbar`, the commands bar shown for findings, and `config/text/views/sources/source.yml` and `folder-files.yml` outside the write list.

## 2. Proof

- `.scratch/migration/agents/reviews/O204-report.md:1`: "Everything in the brief is done."
  - **What is wrong:** part M's hand-over does not take the source tab's place in a pane other than the focused one (Behaviour 1). The report presents this as "It lands where `openView` lands (the pane of the last-activated instance), as Read Again does" (report:379), a judgment call, not a departure from "that view taking the tab's place".
  - The report also names a risk it did not fix, the fetch-failure hand-over (report:382, Behaviour 2). The rules file says: "A risk you name is a task you own: fix it, or say plainly and prominently that it is unfixed." It sits in a sub-bullet of the judgment calls.
  - **Failure scenario:** the orchestrator reads the first line and lands M as complete.
  - **Verdict:** M violated.

## 3. Standards

- `src/lib/state/sources/repositories/repositories.svelte.ts:220`: "Open a file in the view its kind needs (state/sessions/source/place.ts `tabForFile`)"
  - **What is wrong:** `tabForFile` is in `state/workbench/layout/instance.ts:305`. `place.ts` has no `tabForFile` (`grep -rn tabForFile src` finds it only in instance.ts, index.ts, context.ts and source-file.ts). The rules file, "What every package obeys", says that a sentence the change makes false is a defect. The same file's `OpenAccess` doc (line 260) names the right path.
  - **Failure scenario:** a reader follows the comment to `place.ts` and finds no such function.
  - **Verdict:** none.
- `src/lib/ui/frame/toolbar/pane-head.svelte.ts:33` "export class PaneHeads" and `:91` "export type Head = { heads: PaneHeads; id: () => string };"
  - **What is wrong:** neither has an importer outside its own file (`grep -rn "PaneHeads\b\|type Head\b" src tests` finds only PaneView's import of `providePaneHeads`). The rules file, "The principles every package is judged on", says such an export is removed or made local. knip does not list them. The sibling `TabActions` is exported the same way.
  - **Failure scenario:** a later step treats the class as public API.
  - **Verdict:** none.
- `src/lib/views/sessions/terminal/list/TerminalList.svelte:439-441`: "the name gives way to them, cut with an ellipsis, in the narrowest list that is not narrow down to nothing; the narrow list draws neither control."
  - **What is wrong:** "that is not narrow down to nothing" does not say what happens to the name. The rules file's prose rule asks for plain sentences naming the actual behaviour: the name is cut down to nothing before the list switches to its narrow mode.
  - **Failure scenario:** a reader cannot tell whether the name can be cut away entirely.
  - **Verdict:** none.

## 4. Behaviour

- **Behaviour 1.** `src/lib/views/sources/source/actions/read-again.ts:82`: "const opened = openView(next.view, next.state, undefined, { preview: tab.preview });"
  - **What is wrong:** `openView` lands in the focused pane, or in the pane of the instance activated last. A preview open retargets that pane's preview tab (`layout/open/opening.ts:294-322`: `focusedPane(...)`, `activePath(tree, attention.active(host))`, `previewIn(paneAt(tree, path))`). On Read Again the tab's own pane is active, which matches the old behaviour. On the new first read it is often another pane: after a reload every pane's active source tab runs its first read at once.
  - The brief's part M asks for "that view taking the tab's place, a preview staying a preview". A tab of a known pane can be opened at a path (opening.ts, "A new tab in the pane at `path` of a page"). The report should have named this as a departure.
  - **Failure scenario:** two panes, focus in pane Y, which holds the preview tab `notes.md`. Pane X's active tab is a preview source tab over `a.txt`, now overwritten with PNG bytes. On reload, X's first read retargets Y's preview tab to the image view, so `notes.md` leaves Y, and closes X's tab. The image ends up in the wrong pane and the reader loses Y's preview.
  - **Verdict:** M violated; M6 and M14 partial.
- **Behaviour 2.** `src/lib/views/sources/source/actions/read-again.ts:66` (first read), with `src/lib/state/sources/fs.svelte.ts:675-701`.
  - **What is wrong:** every clean source tab over a file on disk now asks `readFileKind` before its first read. `readKind` answers what the name says, `other` for a `.ts` or a `.yml`, when the fetch rejects, when the status is not ok and not 404, or when reading the body throws (`catch { return named; }`). Only `missing` is forgotten (`fs.svelte.ts:681`), so `other` stays held.
  - `tabForKind('other', ...)` gives the `file` view. So the source tab is closed and replaced by the file view's download line, and later opens of the same file go to the file view until the kind key is marked.
  - Before the step the source tab showed its read error with Read Again. The builder named this risk (report:382) and left it unfixed.
  - **Failure scenario:** the oculus server restarts while the page reloads, or a text file is unreadable (EACCES fails the stream after the 200). A restored `src/app.ts` tab becomes a file-view tab with a download link, and stays so for that file.
  - **Verdict:** M violated.
- **Behaviour 3.** `src/lib/server/git/git-diffs.ts:58`: "const added = paths.map((path) => untrackedDiff(at.root, path, text)).join('');"
  - **What is wrong:** with nothing staged, every untracked file of up to 64 KB is read with `readFileSync` on the server's thread and joined with no bound. The staged and tracked diffs are bounded by `MAX_OUTPUT`, 8 MB (`git-write.ts:115`, "A staged diff is the big one").
  - Measured (the large-set run above): 3000 untracked 60 KB files gave 210,332,801 bytes in 2695 ms. `suggestMessage` hands that string to the CLI on stdin.
  - The fix that ends the cause: stop at the cap and name the paths past it, as a large file is named.
  - **Failure scenario:** a repository with an un-ignored data folder. Suggest stalls every other request of the server for seconds and sends hundreds of MB to `claude -p`, which fails or costs a large prompt.
  - **Verdict:** L partial for the large-repository read the reviewer was asked to check. No case of the brief names it.
- **Behaviour 4.** `src/lib/server/git/git-diffs.ts:74`: "if (held?.isFile() === true && held.size > UNTRACKED_TEXT_MAX) {" checks the size before the bytes are tested for text.
  - **What is wrong:** an untracked binary file over 64 KB is described as "A new text file of N bytes". Measured: a 100 KB PNG gives "A new text file of 102400 bytes, too large for its content to be read here". Most real PNGs are over 64 KB.
  - Two smaller points in the same function:
    - `:72` writes "new file mode 100755" for a folder, a nested repository and a link, where git writes 040000, 160000 and 120000.
    - A path holding a newline splits the `diff --git` header over two lines, where git quotes it.
  - **Failure scenario:** a commit adding a large photo gets a suggested message about adding a text file.
  - **Verdict:** L4 partial.
- **Behaviour 5.** `src/lib/state/sessions/source/source.svelte.ts:484-509` `reloadSource`, called at `:294` and from `state/sources/explorer/ops.svelte.ts:356`.
  - **What is wrong:** a loaded, clean source tab whose file is overwritten on disk with binary bytes is read again through `loadSource` with no kind check. Only the first read and Read Again ask `readFileKind`. Part M's "so no source tab ever draws a file's bytes, whatever opened it" is met for opening, not for a file that changes under an open tab. Not verified by a run.
  - **Failure scenario:** a script writes PNG bytes over an open `out.txt`, and the tab rereads and draws the bytes.
  - **Verdict:** none. It falls outside the letter of M's cases.

## Declined to judge

- `npm run diagrams` (verify item 5) was not run, because it rewrites `docs/diagrams` and this review changes nothing. The diagrams test of item 7 checks byte-for-byte staleness and passed.
- Verify item 13 (the new G54 rows failing on the unchanged tree) was not rerun, since running tests against the base copy needs a setup there. Reading settles it: on the base, `arrangementPaneShape` drops `row_hidden` and the shipped `explorer` has no hidden pane, so 8 of the 9 rows fail as the report quotes.
- **Context of a view's toolbar rendered in the strip** (Svelte 5.57.1). `node_modules/svelte/src/internal/client/dom/blocks/snippet.js` runs a snippet in the rendering component's context. So components inside a toolbar snippet drawn in the strip read the root client state, not the tab's `tabScope` copy, and get no `useInstance` or `useShown` context. The toolbars I read do not read those two (TerminalActions and Files' Controls call `useState` only). Not every one of the 34 toolbar snippets was checked. The look on landing, pressing each moved action, settles it.
- **Sibling outermost Panes in one tab.** No component renders two `<Pane` (a count per file over the 60 files). A view that renders two sub-components, each with its own outermost Pane side by side, would have both hand actions under one tab id, and one set would be lost. Those were not enumerated.
- The room arithmetic of `.room` (`PaneStrip.svelte:483-490`) leaves out the breadcrumb that `show_tabs: single` draws beside the tab. Whether a named view ever has one is for the look.
- `handToolbar`'s first hand at init (`pane-head.svelte.ts:111-114`) has no cleanup if the box is destroyed before its effect runs. I found no path that does that. Not verified.
- Every CSS ordering of C, D, I and J is judged by reading. The widths need the look's measurements.

Reviewer usage: a24fe77373f5fb99a, claude-opus-5-5, 348622 tokens, 144 tool uses, 18m 39s.

## Repair round 1, refuted

```
1. npx prettier --check <the 63 changed files outside .scratch/ and docs/diagrams>
   Checking formatting...
   All matched files use Prettier code style!
2. npx eslint <the 54 changed .ts, .svelte and .js files>
   (nothing printed) eslint exit 0
3. ASCII gate (the perl line of spec.md) over the 73 changed files
   (nothing printed) ascii exit 0
4. npm run check
   COMPLETED 4712 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
5. npm run diagrams: not run (it writes docs/diagrams; this review changes nothing). The staleness test of item 7 (tests/checks/diagrams) passed.
6. npx vitest run <arrangements.test.ts, git-ops.test.ts, git-write.test.ts and the 32 other test files that import a changed src module> --reporter=dot --maxWorkers=4
   Test Files  35 passed (35) / Tests  413 passed (413)
   npx vitest run <the 74 further test files that import a changed fixture: source-server.ts, layout-fixture.ts, client.ts, doubles.ts, state-server.ts, refs/repo.ts and the others>
   Test Files  74 passed (74) / Tests  833 passed | 2 skipped (835)
   (109 test files in all; the builder's row says 105)
7. npx vitest run tests/checks/tree tests/checks/source tests/checks/diagrams tests/checks/imports tests/checks/config --testTimeout 0 --hookTimeout 0
   Test Files  21 passed (21) / Tests  283 passed | 9 skipped (292)
8. sh utils/unused-exports.sh > out; diff migration-O204-base/unused-exports.txt out
   < Unused exports (225)  > Unused exports (224)
   < src/lib/ui/menu/menu-watch.ts: MENU_WATCH
   (one line fewer, no line added)
9. History-word grep over the added comment lines (git diff 38f8fe8bb -U0, plus the three new files whole)
   every hit is "before" as an order in space or time (e.g. "drawn before the pane's own actions", "asked of the file's head read again before a"); no package id, no date, no "as now", no "any more".
11. wc -l: context.ts 879, git-write.ts 879, layout.svelte.ts 874, source.svelte.ts 865, fs.svelte.ts 804, tree.ts 600, TreeItem.svelte 520, Source.svelte 519, TerminalGrid.svelte 519, PaneView.svelte 515, PaneStrip.svelte 514, Breadcrumb.svelte 149, kinds.ts 109, hand-over.ts 75, HandedActions.svelte 30. Folders: layout/tabs 7, fs-parts 3, ui/frame/toolbar 7, terminal/grid/links 3, ui/tabs 10 (no file added there).
    ls -a .agents: . .. plan.yaml (the builder's scratch folder is gone)

Reruns of the round's quoted runs, by programs of my own in /private/tmp/o204r (a vitest config over the worktree's vite.config.ts; git with GIT_CONFIG_GLOBAL/SYSTEM=/dev/null), removed after:

Finding 1 (firstReader(client) over a real client page, two panes, focus {"path":[1]}):
--- preview source tab, focus on the other pane holding preview prev2
before: pane active=src1 [keep1:projects null, src1:source {"root":"fixture","path":"pic.bin"}(preview)]
        pane active=prev2 [keep2:projects null, prev2:projects null(preview)]
after:  pane active=src1 [keep1:projects null, src1:file {"root":"fixture","path":"pic.bin","label":"pic.bin"}(preview)]
        pane active=prev2 [keep2:projects null, prev2:projects null(preview)]
--- pinned source tab
after:  pane active=src1 [src1:file {...}(pinned), keep1:projects null]
        pane active=prev2 [keep2:projects null, prev2:projects null(preview)]
--- already open in file view in other pane
after:  pane active=keep1 [keep1:projects null]
        pane active=file2 [keep2:projects null, file2:file {"root":"fixture","path":"pic.bin","label":"pic.bin"}]

Finding 2 (fetch stubbed):
--- head fetch rejects
after: pane active=src1 [keep1:projects null, src1:source {"root":"fixture","path":"notes.bin"}]
draft: {"text":"","error":"Cannot open: offline","loaded":false}
readFileKind: {"kind":"other","unread":true} again: {"kind":"other","unread":true} requests: 2
--- head 500
draft: {"text":"","error":"Cannot open: The server refused the request (HTTP 500).","loaded":false}

Finding 3 (3000 untracked 60 KB files, nothing staged):
LARGE ok=true bytes=8386332 MAX=8388608 within=true heads=3000 past=2869 ms=133
diff --git a/f0131.txt b/f0131.txt / new file mode 100644 / A new path whose content is not read, since the diff holds as much as it may
Extra: 30000 untracked 2-byte files under node_modules/@scope/some-package-with-a-long-name/dist/esm/internal/helpers/:
NAMES ok=true bytes=9630000 MAX=8388608 within=false past=30000 ms=1055

Finding 4 (100 KB PNG, nested repository, links, odd names; then git's own diff after git add -N):
diff --git a/abs b/abs / new file mode 120000 / +/etc/hosts / \ No newline at end of file
diff --git "a/back\\slash.txt" "b/back\\slash.txt" ... +b
diff --git a/big.txt b/big.txt / new file mode 100644 / A new text file of 70000 bytes, too large for its content to be read here
diff --git a/caf<e acute>.txt b/caf<e acute>.txt ... +c
diff --git a/link b/link / new file mode 120000 / +pic.png / \ No newline at end of file
diff --git a/nested b/nested / new file mode 160000 / A new path that is not a file (a folder or a repository of its own), so its content is not read
diff --git "a/new\nline.txt" "b/new\nline.txt" / +++ "b/new\nline.txt" / @@ -0,0 +1,2 @@
diff --git a/pic.png b/pic.png / new file mode 100644 / Binary files /dev/null and b/pic.png differ
diff --git "a/tab\there \"q\".txt" "b/tab\there \"q\".txt" / +++ "b/tab\there \"q\".txt"<tab>
git's own: identical heads apart from its index line, except diff --git "a/caf\303\251.txt" "b/caf\303\251.txt" and nested's "+Subproject commit <id>" hunk.

Finding 5 (client project, real client page):
loaded text: {"text":"hello\n","loaded":true} held kind: {"kind":"text"}
after reread: pane active=one [one:file {"root":"fixture","path":"pic.dat","label":"pic.dat"}]
draft after: {"text":"","error":"","loaded":false} requests: ["/api/file/fixture/pic.dat"]
ui state of one: undefined
dirty: {"text":"typed\n","disk":"same"} requests: []
text reread 0 requests: ["/api/file/fixture/pic.dat","/api/file/fixture/pic.dat"]   (same for rereads 1 and 2)

Other report claims rechecked: 34 toolbar snippets (grep "{#snippet toolbar" 3 files + 31 "toolbar={"); no component holds two <Pane tags (a count per file); the line counts and folder counts of the round's section match wc -l and ls.
```

### Verdicts

Items of the brief's "What to build":

- A: holds. Unchanged in the round; the G54 rows for the shipped explorer and workbench pass (arrangements.test.ts in the 35-file run).
- B: holds. Unchanged; G54 rows pass.
- C: holds by reading (RepoList/TreeItem unchanged since the first review); widths for the look.
- D: holds by reading; measurements for the look.
- E: holds (Repo.svelte unchanged).
- F: holds; the bar for a commands file with findings is kept as ruled (finding 13).
- G: holds by reading. The box hands up `{ toolbar, contexts }` with `getAllContexts()` taken after `useHead` cleared HEAD_TAB (`pane-head.svelte.ts:129`), and `HandedActions.svelte:24-27` sets every key again but MENU_WATCH. The contexts that differ in the strip are the tab's state copy, shown flag and instance, and they are right there. PANE_HEADS and TAB_ACTIONS are the same pane's. HEAD_TAB is re-provided as undefined. MENU_WATCH stays the strip's. The `{#key viewActions}` remounts only when the Handed object changes, and `handedOf` keeps one object per snippet. The `--path-need` room is for the look.
- H: holds.
- I: holds by reading; measurements for the look.
- J: holds; the comment at `TerminalList.svelte:439-441` now says what happens (finding 9 closed).
- K: holds (CommitBox.svelte, git-write.ts, git-message.ts are byte-identical to the round snapshot; the first review's runs stand).
- L: violated, Findings 2. Ruling 3's bound is passed when the untracked names alone exceed it. Ruling 4 is closed by my run.
- M: violated, Findings 1. In a page, the head read can answer from the browser's cache, so a file changed within a minute of its last read is read into the tab as bytes. Rulings 1, 2 and 5 hold in the unit runs.

Cases:

- A1, A2, A3: met (G54 rows; page maker unchanged in the round).
- B1, B2, B3, B4: met (G54 rows pass).
- C1, C2, D1, E1, F1: not verifiable; the look settles them as the first review says.
- G1, G2, G3: not verifiable; the look settles them, including a narrowed pane under `show_tabs: single` with a long breadcrumb for the `more` menu (finding 12, which the report itself marks not verified).
- H1: met by the catalog; the look shows it.
- I1, I2, I3, I4, J1: not verifiable; the look measures them.
- K1 to K10: as the first review: K1, K4, K7 met by its runs, K2, K3, K5, K6, K8, K9, K10 met by reading and the builder's runs, over code the round did not change.
- L1, L2, L3, L6: met by the builder's round rerun and by reading (`git-diffs.ts:58-59` staged path and the empty refusal unchanged; the new-file hunk form seen in my run).
- L4: met (my run: a 100 KB PNG gives `Binary files /dev/null and b/pic.png differ`).
- L5: met (my run: 70000-byte text file gives the large line).
- L7: met for the case as written (`caf<e acute>.txt` untracked keeps its letter); see Findings 4 for a tracked non-ASCII name.
- M1, M2, M3, M4, M7, M9, M10, M12, M13: not verifiable; the look settles them; by reading each opener goes through `tabForFile` or `fileTab`.
- M5: met by reading.
- M6: partial, Findings 1 (the unit run hands over; in a page the head read can come from the browser's cache within 60 s).
- M8, M11: met by reading (head bytes text, read in).
- M14: met (my run: the preview source tab becomes a preview file tab in its own pane, the other pane's preview untouched).

### Findings

- **Findings 1 (Behaviour).** `src/lib/state/sources/fs-parts/kinds.ts:98`: "const response = await fetch(fileBytesUrl(root, path));"
  - **What is wrong:** finding 5's closure, and M6, rest on this head read seeing the file's bytes as they are now. The route serves every file with `'cache-control': CACHE`, where `CACHE = 'private, max-age=60'` (`src/lib/server/files/files.ts:73`, `:220`). This fetch uses the default cache mode, so a browser answers it from its HTTP cache while the cached copy is under a minute old. `fresh` (`kinds.ts:81`) drops only the query client's answer, not the browser's copy.
  - The tab's own text read avoids this: `loadSource` fetches with `{ cache: 'no-cache' }` (`draft.ts:401`), and its doc says why ("The route lets a browser keep an answer for a minute, so the read asks the server each time"). A `no-cache` fetch also stores its answer, so the tab's last read leaves a fresh cached copy of the text bytes.
  - The unit runs stub `fetch`, so no run reaches the cache. My finding-5 run and the builder's do not exercise this hazard. Not verified on a page.
  - **Failure scenario:** a clean source tab over `out.dat` reads its text. Within 60 s a script writes PNG bytes over the file. `reloadSource` calls `readsAsText(..., true)`. The head fetch returns the cached text bytes, so `readHeadKind` answers `text` and `readsAsText` answers true. `loadSource` (`no-cache`) then reads the PNG bytes, and the tab draws them read-only (`notText`). The same happens for M6 when the page is reloaded within a minute of the tab's last read.
  - **Verdict:** M violated, M6 partial; the round's claim that finding 5 is closed holds only in the unit run.
- **Findings 2 (Behaviour, against ruling 3).** `src/lib/server/git/git-diffs.ts:68-70`: "const kept = paths.reduce((sum, path) => sum + named(path), 0); let room = MAX_OUTPUT - Buffer.byteLength(tracked.output) - kept;", with the head comment `:19-20`: "so the whole diff stays within the bound while the names alone fit in it".
  - **What is wrong:** ruling 3 asks that the diff with nothing staged be bounded as the staged diff is, by `MAX_OUTPUT`, and "never more than the bound in total". When the tracked diff plus the named-only form of every untracked path pass `MAX_OUTPUT`, `room` starts negative. Every path is then named and none is read, and the output is `tracked + kept`, which has no bound.
  - My run: 30000 untracked files under a long `node_modules/...` folder gave `bytes=9630000 MAX=8388608 within=false past=30000 ms=1055`. Not one file's content was read, the first included, and the 1055 ms is synchronous `lstat` work on the server's thread (each path is `lstat`ed three to four times: `named` twice, `untracked` once, `pastLimit` once).
  - The head comment states the limit instead of ending it, and the report's section 3 quotes only the 3000-file set, which fits.
  - A staged diff over the bound is refused by `maxBuffer` (`git-write.ts:180`). The unstaged form here is neither cut nor refused.
  - **Failure scenario:** a repository with an un-ignored `node_modules` or data folder, nothing staged. Suggest sends a 10 to 20 MB list of names to `claude -p`, which fails or costs a large prompt. This is the failure the first review's Behaviour 3 named, at a smaller size.
  - **Verdict:** L violated (ruling 3).
- **Findings 3 (Behaviour).** `src/lib/state/sessions/source/source.svelte.ts:507`: "if (!(await deps.readsAsText(id, place.root, place.path))) return;", wired at `context.ts:394` with `fresh` true.
  - **What is wrong:** every reread of a clean source tab now makes two sequential requests to `/api/file`: the head read, then the text read. My run printed `text reread 0 requests: ["/api/file/fixture/pic.dat","/api/file/fixture/pic.dat"]` for each of three rereads; on the base `reloadSource` made one. `fresh` also drops the held kind of that file for every reader, so a file view over the same file reads as unknown (`heldFileKind` null) until the new answer lands.
  - The report's "Host- and user-visible changes" and its round section do not state this added request and its latency.
  - **Failure scenario:** a log or build output open in a clean source tab and rewritten many times a second doubles its requests and adds one round trip before each redraw. A reader of the report does not know to look for it at landing.
  - **Verdict:** none.
- **Findings 4 (Behaviour).** `src/lib/server/git/git-diffs.ts:13-14`: "A name holding a quote, a backslash or a control character is written C-quoted, as git writes it." With `quotedPath`'s "A letter outside ASCII is kept as it is" (`:192`) and `commitDiff`'s tracked part `diff(at, ['HEAD'])` (`:61`, no `-c core.quotePath=false`).
  - **What is wrong:** under git's default configuration the tracked part names a non-ASCII path octal-quoted, while the untracked part names it raw. My run: `git diff HEAD` over a changed tracked `caf<e acute>.txt` printed `diff --git "a/caf\303\251.txt" "b/caf\303\251.txt"`, and the untracked one in the shapes run printed `diff --git a/caf<e acute>.txt b/caf<e acute>.txt`.
  - Part L says "a letter outside ASCII reaches the input as it is". That holds for untracked paths only.
  - **Failure scenario:** one Suggest input names a changed tracked file and a new untracked file with accented names in two different forms. The CLI writes a message naming one of them as `caf\303\251.txt`.
  - **Verdict:** none (L7's case, whose non-ASCII path is untracked, is met).

### Declined to judge

- `npm run diagrams` (verify item 5) was not run, because it rewrites `docs/diagrams`. The staleness test in item 7 passed.
- The `--path-need` arithmetic (`PaneStrip.svelte:210-215`, `:501`) and Breadcrumb's `onneed` (`Breadcrumb.svelte:32-37`) were checked by reading only. The list is `width: max-content`, so `clientWidth` is the uncut path, and `marginLeft` resolves to px, so no feedback loop or NaN was found. Reserving the whole uncut path means a long path under `show_tabs: single` sends every view action to `more`. That follows the ruling's words; whether it reads well is for the look.
- Finding 11's claim was checked only partly: no component holds two `<Pane` tags. Sibling partial components each drawing a Pane were not enumerated beyond that count.
- Finding 10's per-snippet reading of the 34 toolbars (`toolbars.mjs`) was not repeated. I read the context mechanism and the providers (`grep setContext` over `src/lib`). The only strip-own key is MENU_WATCH (`PaneStrip.svelte:172`), which `own` keeps.
- `revise` replaces the whole state, so a pinned source tab carrying a `label` in its state would lose it on hand-over. Not checked whether a source tab ever carries one.
- A `modeOf` folder that holds `.git` but is no repository git accepts: git then lists its files singly (my `wt` case), so the folder branch is not reached. A valid linked worktree or submodule nested as untracked was not run.

Reviewer usage: ad31aacb68792676a, claude-opus-5-5, 264190 tokens, 76 tool uses, 16m 17s.

## Closed

The dispositions of every finding, the run over repair round 1 included, after the last round.

- First run, findings 1 to 14: sent to the builder as repair round 1 (`agents/briefs/O204-round-1.md`), each ruled there; the run over the round gives each item and case its verdict again over the whole diff.
- Round 1, finding 1 (the head read answered from the browser's cache): fixed at landing. `src/lib/state/sources/fs-parts/kinds.ts` reads the head with `fetch(fileBytesUrl(root, path), { cache: 'no-cache' })`, so a read again after the file changed on disk revalidates with the server.
- Round 1, finding 2 (the bound passed when the untracked names alone exceed it): fixed at landing. `src/lib/server/git/git-diffs.ts` keeps `LEFT_OUT_ROOM` (256 bytes) aside and, when the next path's part would pass the room left, writes one catalog line `server.git.untracked_left_out` (`config/text/server.yml`) counting the paths left out, and stops; the loop yields to the event loop every `YIELD_EVERY` (256) paths. Run of 30000 untracked files: 8388328 bytes, `MAX_OUTPUT` 8388608, last line "4604 more new paths are left out, since the diff holds as much as it may", longest event-loop stall 121 ms, 8571 ms in all.
- Round 1, finding 3 (a reread of a clean source tab makes two requests, the head and the text): kept, the cost of the ruled kind read; round 1's ruling 5 sends that reread through the read by kind, which reads the head before the text. Stated in the booking.
- Round 1, finding 4 (tracked accented paths octal-quoted, untracked ones not): fixed at landing. The staged and tracked diffs are read with `-c core.quotePath=false` (`unquoted` in `git-diffs.ts`); the run's tracked header reads `diff --git a/caf<e acute>.txt b/caf<e acute>.txt`, as the untracked part writes its names.
- Round 1, declined point on `revise` and a source tab's `label`: checked at landing. The one opener that gives a source tab a label passes `nameOf(path)` (`src/lib/state/sources/repositories/repositories.svelte.ts:422`), and `tabForKind` gives the handed-over view the same `label: nameOf(path)` (`src/lib/state/workbench/layout/instance.ts:274`), so nothing is lost.
- Found at the look, fixed at landing: the Sync control drawn as its icon alone had a 16 px box; `ToolButton.svelte` takes `--tool-small-box` as the small button's minimum height and `RepoList.svelte`'s `.sync` sets it to the 20 px box (22 x 20 on the page). The pane strip with the view's actions wrapped at widths it fit before; `PaneStrip.svelte` leaves the scroll arrows' room out only where they are drawn (`--scrolls`), and the strip stays on one line at 274 and 314 px. The file view said "1 KB on disk" for a file opened by an opener that passes no size; the file route sends the size in `x-file-size` (`FILE_SIZE_HEADER`, `src/lib/data/helpers/files/address.ts`), the head read keeps it, and `File.svelte` shows it (382 KB for a 391838-byte file).
