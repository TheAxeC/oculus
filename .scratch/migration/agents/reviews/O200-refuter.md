# Step O200 refuter report (on /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O200, base 1f5cbaebd)

A page this report cites (the rules file, a standard, a skill's text) is named with its section, never with a line number, since a page's lines move and a section's name does not. A finding in code keeps its `file:line`.

The report is written in the rules file's character set. A character outside it in a quoted line is written by its name in angle brackets, such as `<tab>` or `<em dash>`.

## Verification (rerun by the reviewer)

All commands ran from the worktree root. `git status --short` printed the three changed source and test files and `?? .scratch/migration/agents/reviews/O200-report.md`. `git diff 1f5cbaebd --stat` printed `scm.ts | 3 +-`, `scope.ts | 9 ++--` and `scm.test.ts | 68 +++++++++++++++++++++++++++--`, with the total `3 files changed, 72 insertions(+), 8 deletions(-)`. `ls docs/adr` printed `ls: docs/adr: No such file or directory`, so no ADR applies.

```
== 1 npx prettier --check src/lib/server/machine/apps/tools/scope.ts src/lib/server/machine/apps/tools/scm.ts tests/server/machine/apps/tools/scm.test.ts
Checking formatting...
All matched files use Prettier code style!
exit 0
== 2 npx eslint <the same three files>
exit 0            (printed nothing)
== 3 the ASCII gate of spec.md's last section over the same three files
exit 0            (printed nothing)
== 4 nice -n 10 npm run check
1795986825346 COMPLETED 4691 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
exit 0
== 5 env -u TMPDIR nice -n 10 npx vitest run tests/server/machine/apps/tools --maxWorkers=4 --reporter=dot
 Test Files  16 passed (16)
      Tests  135 passed (135)
exit 0
   (find tests/server/machine/apps/tools -name "*.test.ts" lists 16 files, decorations.test.ts, scm.test.ts and workspace.test.ts among them)
== scm.test.ts verbose: env -u TMPDIR nice -n 10 npx vitest run tests/server/machine/apps/tools/scm.test.ts --maxWorkers=4 --reporter=verbose | grep -E "is placed in|places a resource|Tests "
 <check mark> |unit| ... > the source control an app creates > places a resource of the scope in its root and path, and gives one outside or in a closed folder none 69ms
 <check mark> |unit| ... > the source control an app creates > is placed in the root its folder lies in, a workspace folder in its own root and a nested root first, and in none outside the scope or in a closed folder 142ms
 <check mark> |unit| ... > a source control of a root app in a workspace of two roots > sees the folder of its own root only and places a resource of the other root nowhere 67ms
      Tests  9 passed (9)
== 6 nice -n 10 sh utils/unused-exports.sh > <scratchpad>/O200/unused.txt; exit 0
   wc -l: base list 335, this list 335
   diff .agents/worktrees/migration-O200-base/unused-exports.txt <scratchpad>/O200/unused.txt
   diff exit 0   (no line added, no line removed)
== 7 git diff 1f5cbaebd -U0 -- src tests | grep -E "^\+" | grep -v "^+++" | grep -E "^\+\s*(//|\*|/\*\*)|it\('"
   (the same 11 added lines the report quotes: the scm.ts:158 comment, the four new lines of place's doc comment, the five rewrapped head-comment lines of scm.test.ts, the new it title)
   grep -inE "before|used to|no longer|still|always has been|always had|as before|previously|the step adds|after this package lands|O[0-9]+|20[0-9][0-9]-" over them
   grep exit 1   (no hit)
== 8 grep -rn "\.place(" src tests
src/lib/shell/panes/floats/float-gesture.ts:84:            from = held.place();
src/lib/shell/panes/strip/strip-tab.ts:50:    const shown = shownFileOfTab(instance, facts.place(instance));
src/lib/shell/keys/Palette.svelte:191:                      appShell.commandRows(appShell.place(tab, source?.status ?? null, false))
src/lib/server/machine/apps/tools/scm.ts:159:            const placed = host.scope.place(app, rootUri, true);
src/lib/server/machine/apps/tools/scm.ts:208:                        const placed = host.scope.place(app, one.uri);
src/lib/server/machine/apps/tools/registry.ts:171:                return held === undefined ? null : this.scope.place(held, uri);
src/lib/server/machine/apps/tools/decorations.ts:164:                const placed = this.#sources.place(app, uri);
src/lib/server/machine/apps/tools/decorations.ts:247:                    if (uri !== null && this.#sources.place(app, uri) !== null) {
src/lib/views/shared/explorer/tree/control/dragging.svelte.ts:301:            if (order.takes(dragging, here)) order.place(dragging, here, at.place);
src/lib/views/sources/source/status/editor-actions.ts:26:            appShell.menu('editor/context', appShell.place(tab, { language }, true)),
== open items quote: sed -n '175,182p' .scratch/migration/orchestrator-state.md (worktree)
   the heading line, the sentence "An entry leaves this list for the closed log ...", and blank lines; no entry. Matches the report.
== 10 the reviewer's case-run program, rewritten from the report's source outside the repository at
   /private/tmp/claude-502/-Users-axelfaes-workspace-oculus/eaf75127-f2d6-464b-819a-ddbff0bc93ed/scratchpad/O200/cases.test.ts
   (config vitest.config.mjs beside it; imports by absolute path into the worktree; one added row "5b" and one added place line "newdir/deeper")
   cd <worktree> && env -u TMPDIR nice -n 10 npx vitest run --config <scratchpad>/O200/vitest.config.mjs --silent=false --reporter=verbose
CASES
7 no rootUri => root ''
8 trailing slash => root 'r'
8 through a symlink => root 'r'
9 untitled:/x => root ''
10 subfolder not yet made => root 'r'
10 a file a.txt => root 'r'
11 nested root in a closed folder => root ''
13 resources => ["r:a.txt","r:dir/b.txt",":",":",":"]
place the workspace folder: folder false null | folder true r:
place a trailing slash: folder false null | folder true r:
place through a symlink: folder false null | folder true r:
place the nested root t (in secrets): folder false null | folder true null
place dir: folder false r:dir | folder true r:dir
place a.txt: folder false r:a.txt | folder true r:a.txt
place newdir: folder false r:newdir | folder true r:newdir
place newdir/deeper: folder false null | folder true null
place secrets: folder false null | folder true null
place /elsewhere: folder false null | folder true null
place untitled:/x: folder false null | folder true null
5b root app, own folder => root 'r'
12 root app, the other root s => root ''
 Test Files  1 passed (1)
      Tests  1 passed (1)
```

Every line the report quotes for V10 reproduces. The report's V6 diff (three removed error lines of a failed knip run) does not reproduce, because the base list was regenerated after the build: my diff against the current base list prints nothing. The decision that rests on V6 (no export added) holds either way. I ran V7 as `git diff 1f5cbaebd -U0`, not the report's `git diff -U0`, because of the reviewer's git rule. With nothing staged, both forms compare against the base, and both give the same added lines. The comment lines the step adds are all at or under 100 columns: `awk 'length > 100'` over the three files hits only host strings and test titles.

## Verdicts

Items of the brief's "What to build", in its numbering:

- 1: holds. `scope.ts:146-147` takes `folder = false` and passes it to the first `resolve`. With `folder` false the call is the same as at the base (`git show 1f5cbaebd:...scope.ts`). The place lines of my run show the workspace folder answering `r:` with `folder` true, every other URI answering the same both ways, and an outside URI, a closed URI and another scheme answering null both ways. I checked the config folder and private places by reading `open.ts` `locate`: with `whole` true it still checks `within(real, configReal)`, `isPrivate(real)` and `closedByOuter`. The doc comment says what `folder` asks for. The head comment of `scope.ts` stays true. There is a minor finding on the doc comment's kept first sentence (Standards 2).
- 2: holds. `scm.ts:159` passes `true`. `scm.ts:208` and `registry.ts:171` pass no `folder`, and `decorations.ts:164` and `:247` go through `registry.ts:171` (V8). An absent, outside or closed `rootUri` stores `''` (Cases 3, 4, 7). The report names each caller under "Each caller of `place`".
- 3: holds. There is one new `it` (`scm.test.ts:138-195`) whose expected value is a map from each control's label to the `root` its state holds: six rows, Cases 1 to 6. Each row's `rootUri` is in the host source under the same label, not beside the root in the table. That is still readable, and the report lists it as a judgment call. The head comment (`:1-7`) now names the root a control is placed in. The file keeps `@module-tag slow`. The failing run on the unchanged tree is quoted, and `decorations.test.ts` and `workspace.test.ts` are unchanged (absent from `git diff 1f5cbaebd --stat`).

Cases of the brief's "Cases":

- Case 1: met. The new `it` expects `folder: 'r'` and passed in my verbose run. The report quotes the first run as `"folder": ""`.
- Case 2: met. The test expects `subfolder: 'r'`, which is the same value in the first run.
- Case 3: met. The test expects `elsewhere: ''`.
- Case 4: met. The test expects `closed: ''`. `secrets` exists and the world's default `closed_paths` is `['secrets']`.
- Case 5: met. The test expects `own: 'r'`, and my run's `5b root app, own folder => root 'r'` agrees. The world nests `s` at `r/inner` where the brief's world had a sibling `s`. A root app's scope is root `r` alone (`scope.ts:85-88`), so the check of `open.ts:141` is reached the same way.
- Case 6: met. The test expects `nested: 's'`.
- Case 7: met. My run printed `7 no rootUri => root ''`.
- Case 8: met. My run printed `'r'` for the trailing slash and for the symlink.
- Case 9: met. My run printed `9 untitled:/x => root ''`.
- Case 10: met. My run printed `'r'` for the subfolder not yet made and for `a.txt`.
- Case 11: met. My run printed `11 nested root in a closed folder => root ''`.
- Case 12: met. My run printed `12 root app, the other root s => root ''`.
- Case 13: met. The existing row passed in my verbose run, and my program printed `":"` for the folder as a resource.
- Case 14: met. `decorations.test.ts` is among the 16 passing files of V5.
- Case 15: met. `workspace.test.ts` is among the 16 passing files of V5.

## 1. Spec

none.

## 2. Proof

none.

## 3. Standards

- `docs/apps.md:754`, `### Source control`: "`oculus.scm.createSourceControl(id, label, rootUri?)` adds a row to the Repositories list, with `inputBox`, `count`, `acceptInputCommand`, `statusBarCommands`, `quickDiffProvider` and `createResourceGroup(id, label)`. The `scm/` menus run the app's commands. It is no git repository."
  - What is wrong: the step changes what an app builder meets when passing a workspace folder as `rootUri`. Before the step that control had no Open Changes; after it, the control has Open Changes on every file of that root. The page still says nothing of what `rootUri` decides.
  - The rule: spec.md "What every package obeys" says "A step writes what an app builder meets into the Apps guide `docs/apps.md`", and refute's Standards heading counts a public surface changed without its page.
  - What the code decides, read in `app-actions.ts:29` and `scope.ts` `#placed`:
    - The control is placed in the workspace folder `rootUri` lies in, the deepest root first.
    - With a `quickDiffProvider`, the editor offers Open Changes on every file of that workspace folder, the files outside the folder `rootUri` names included.
    - It offers none when `rootUri` is absent, outside the app's scope or in a closed folder.
  - The brief's premise that "no sentence of it becomes false" is true. The brief left the page out of its write list, and the builder named the gap only as a limitation ("the orchestrator may add one").
  - Failure scenario 1: an app builder copies VS Code's pattern and roots a control at `<hub>/docs`, expecting the quick diff on files under `docs` only. The menu offers 'Open Changes (<label>)' on `<hub>/README.md` too, and the host's `provideOriginalResource` is asked for it.
  - Failure scenario 2: a builder omits the optional `rootUri`. The control gets no Open Changes anywhere, and the page gives no reason.
  - The fix is one sentence in that paragraph at landing, with the path added to the step's paths.
  - Verdict: none. No item's text asks for the page.
- `src/lib/server/machine/apps/tools/scope.ts:140-145`, doc comment of `place`, rewritten by the step: "The root and path of a URI in the app's scope, the file existing or not, or null for a URI outside the scope or in a closed or private place. `folder` asks for the place of a folder, so a workspace folder of the scope answers its own root with the empty path; ..."
  - What is wrong: the kept clause "the file existing or not" is not true for a URI two levels below an existing folder. My run printed `place newdir/deeper: folder false null | folder true null`, because the 'missing' branch accepts only a URI whose folder above exists (`scope.ts:155`).
  - The new clause "a workspace folder of the scope answers its own root" is also unqualified. A workspace folder lying in an outer root's closed folder answers null (`place the nested root t (in secrets): ... folder true null`). The first sentence's "in a closed or private place" covers that case only if the reader carries it over.
  - The first clause is wording from the base, not made false by the diff. The builder marks the comment "rewritten" under V9, the list spec.md asks for, which tells a reader every sentence of it was checked.
  - Failure scenario: a reader of `place` roots a control at a folder two levels deep that does not exist yet and expects its root. The state holds `''`, and the editor offers no Open Changes.
  - Fix: one clause, such as "the file existing or not when the folder above it exists".
  - Verdict: none.

## 4. Behaviour

none. The report states the one visible change with its before and after: the editor's right-click menu of a file of a root whose only quick-diff control is rooted at that root's workspace folder, and the hunk bar of the diff it opens. The other readers of a control's state do not read the control's `root`; I read `change-offers.svelte.ts`, `scm.ts` `execute` and `original`, and the `grep -rn "control\.root\|\.rootUri\|source\.root\b\|state\.root\b" src` hits. Only `app-actions.ts:29` reads it.

## Declined to judge

- Whether the new test fails on the unchanged tree. I read the quoted first run (`folder`, `nested` and `own` as `''`, the other three as expected), which agrees with the cause the brief and the brief check ran. I did not rerun the test on a copy of the base tree with the new test added, because that is a revert of the code under test to watch a test go red, which the no-breakage rule bans.
- The look: whether the editor's menu shows 'Open Changes (<label>)' and the hunk bar draws the `scm/change/title` action. A builder and a reviewer run no page, so this is the orchestrator's look at landing, with an app whose only quick-diff control of that root is rooted at its workspace folder.
- Brief Decision 1, which gives the folder answer to `oculus/scm/create` alone while the plan line and ruling 803 word it as `place` answering folders: the narrowing is recorded in the brief as reversible. Whether it reads the ruling narrowly is the orchestrator's call, or Axel's.
- What git ignores under the worktree and the tree after staging, which only `git check-ignore` or `git add -n` would settle. `git status --short` shows no stray path, and the builder's `.agents/scratch/` is gone: `ls .agents/` prints `plan.yaml`.

Reviewer usage: a24d7adf40c1a57dd, claude-opus-5-5, 164791 tokens, 34 tool uses, 6m 37s.

## Closed

- Standards 1, `docs/apps.md:754`: fixed at landing, one sentence on what `rootUri` decides, the path added to the step.
- Standards 2, the doc comment of `place`: fixed at landing, "the file existing or not when the folder above it exists", and a closed workspace folder named among the nulls.
