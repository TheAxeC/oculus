# Step O200 brief check (on main at 842d5e0fe)

The report of the fresh agent of the `spec` skill's "Steps / The brief check", on `agents/briefs/O200.md` (uncommitted on main; `git status --short` printed ` M .scratch/migration/orchestrator-state.md` and `?? .scratch/migration/agents/briefs/O200.md`). Pages are cited by section, code and grep hits by `file:line`. I changed nothing in the repository. The one program I ran lives outside it, at `/private/tmp/claude-502/-Users-axelfaes-workspace-oculus/eaf75127-f2d6-464b-819a-ddbff0bc93ed/scratchpad/place-run.mjs`. It builds a synthetic root `r` (with `dir`, `secrets` and a nested root `s` at `r/inner`), a symlink to `r`, and `closed_paths: ['secrets']`. It then prints `place` and `resolve` with `folder` false and true for each input. The output is quoted under checks 3 and 6.

Before the checks: `plan.md` has no `## Goal` section. `grep -n "^#" .scratch/migration/plan.md` printed only `# Plan: migration`, `## Steps, in execution order`, `## Could run in parallel`, `## Rulings`, `## Agents` and `## Blocked, and by what`. I took the goal as the caller states it: a source control app rooted at a workspace folder gets its root, so the editor offers its Open Changes and the diff draws its change actions.

## 1. Names

- `ToolsScope.place` and its new `folder` parameter. Command: `grep -rn "scope\.place\|sources\.place\|ToolsScope\.place\|place(app\|place(held" src tests config docs README.md` plus `grep -rn "place:\s*(\|place(app: HeldApp" src/lib/server/machine/apps tests/server/machine/apps`. The hits outside the write list:
  - `src/lib/server/machine/apps/tools/registry.ts:169` `place: (app, uri) => {` and `:171` `return held === undefined ? null : this.scope.place(held, uri);`. These call with two arguments, so they get the default `false`. The change does not make them false.
  - `src/lib/server/machine/apps/tools/decorations.ts:57` `place(app: string, uri: string): { root: string; path: string } | null;` (the `DecorationSources` type). Its doc at `:56`, "The root and path of a file URI in the scope of an app, or null", stays true.
  - `decorations.ts:164` `const placed = this.#sources.place(app, uri);` and `:247` `if (uri !== null && this.#sources.place(app, uri) !== null) {`. Both are unchanged and call through `registry.ts:171`. The change does not make them false.
  - Tests: `grep -rn "\.place(\|place:" tests` gave no hit on `ToolsScope.place`. No test calls `place` directly.
- `folder = false`: `grep -rn "folder = false"` finds the existing parameters at `open.ts:132` and `scope.ts:187`. The new parameter reuses the same name and meaning, so there is no clash.
- The call at `scm.ts:158`. Hits outside the paths:
  - `.scratch/migration/plan.md:1809` and `:3847` cite `scm.ts:158-163`. Adding an argument keeps line 158, so they stay true.
  - `.scratch/migration/agents/reviews/O199-landing.md:7` gives the earlier reading of the cause. It is a log, not a description of the code.
  - `plan.md:1809` says "`ToolsScope.place` ... answers a URI that names a folder of the scope, a workspace folder itself included". Under the brief's Decision 1, `place` gives that answer only when called with `folder` true. The sentence is a step spec, not a document of the code, and the narrowing is recorded as Decision 1 (see check 2).
- What a control's root means, read in other files:
  - `src/lib/data/model/apps/model-apps-tools.ts:263` "/** The root key of the folder it covers; empty when the folder is outside the scope. */" stays true, and becomes true for a workspace folder.
  - `src/lib/views/sources/source/status/app-actions.ts:29` is the only reader of `control.root` (`grep -rn "control\.root" src`). Unchanged.
  - `docs/apps.md:754` says nothing of where the root lands, so it stays true.
  - `grep -n -i "quick diff\|app's source control" docs/HELP.md docs/apps.md` printed nothing.
- The new test in `scm.test.ts` has no dictated title, so there is nothing to grep. Inside the write list: the head comment of `scm.test.ts` (`:1-6`) lists what the file covers ("a control id starts with the app's name, a second control of one id is refused, a resource is placed in a root of the app's scope or carries none, ..."). The new test adds the control's root to that coverage, and the brief does not ask for this comment to be read and updated. Item 1 asks only for the head comment of `scope.ts`.

Findings:
- No hit outside the paths is made false.
- Inside the paths, "What to build" item 3 does not ask for the head comment of `tests/server/machine/apps/tools/scm.test.ts` (`:1-6`) to say that the file now covers the control's root. spec.md "What every package obeys" (re-read the head comment of every file touched) requires it anyway. The brief names this for `scope.ts` only.

## 2. The step line

- "(1) `ToolsScope.place` ... answers a URI that names a folder of the scope, a workspace folder itself included, with that folder's root and its path (empty for the workspace folder)": served by item 1, under `folder` true only. Decision 1 records this narrowing as reversible, so it is not silent.
- "so `oculus/scm/create` ... stores the root": item 2.
- "and the editor offers Open Changes against the control's original (`app-actions.ts:29`) for every file under it": the goal sentence of "What to build". No code item is needed, since `app-actions.ts:29` already compares `control.root === file.root`. The payload carries the control states whole: `registry.ts:526` `sources: attached.scm.states(),`. The look covers this part.
- "every other caller of `place` (the resources of a group, file decorations in `decorations.ts`) is read for what the change does to it": item 2's last sentence and the report part "Each caller of `place` with what the change does to it".
- "a URI outside every root or in a closed place still answers null": item 1 ("still answers null"), with Cases 3 and 4.
- "(2) a test row each for a control rooted at a workspace folder and at a subfolder, and a URI outside every root": item 3, with Cases 1, 2 and 3.
- "check: ... the right-click menu ... offers 'Open Changes (<label>)', and the diff it opens draws the app's `scm/change/title` actions, looked at on a scratch server": the report part "Every host- or user-visible change ... the editor's right-click menu ... and the hunk bar of the diff it opens". The builder runs no page (spec.md "What every package obeys"), so the look happens at landing.

Findings: none.

## 3. Premises

- The defect seen at O199's look. Source: `sed -n 7p .scratch/migration/agents/reviews/O199-landing.md`. It prints the same observation (no entry with `Uri.file(<second hub>)`, the entry and the hunk-bar action with `<second hub>/docs`). Matches.
- `scm.ts:151-180` and `:158`. Command: `sed -n 140,230p src/lib/server/machine/apps/tools/scm.ts`. It prints `158 const placed = host.scope.place(app, rootUri);` and `163 root: placed?.root ?? '',`. Line 158 matches. The create handler is `:151-175`; lines `:176-181` are `oculus/scm/dispose`. The range is slightly wide.
- `app-actions.ts:29`. Command: `cat -n src/lib/views/sources/source/status/app-actions.ts`. It prints `29 .filter((control) => control.quickDiff && control.root === file.root)`. Matches.
- `place` at `scope.ts:143-153`, null at `:146`. Command: `cat -n src/lib/server/machine/apps/tools/scope.ts`. It prints `143 place(app: HeldApp, uri: unknown) ...`, `144 const found = this.resolve(app, uri);`, `146 if (found.word !== 'missing') return null;`, and the closing brace at `154`. Matches, except that the method ends at 154; the plan says 143-154.
- `resolve` at `:187-201`: matches (`187 resolve(app: HeldApp, uri: unknown, folder = false): Resolved {` through `201 }`).
- `locate` at `open.ts:129-172` and `:138`. Command: `sed -n 95,175p src/lib/server/machine/apps/reach/open.ts`. It prints `129 export function locate(`, `137 const whole = folder && path === '';`, `138 if (!whole && (!pathSegmentsOpen(path) || inClosedPaths(path, closedPaths))) {` and `172 }`. Matches.
- `pathSegmentsOpen` at `apps.ts:221-224`. `sed -n 210,230p src/lib/data/helpers/files/apps/apps.ts` prints it at 221-224. The brief's command `node -e "import('./src/lib/data/helpers/files/apps/apps.ts').then(m=>console.log(m.pathSegmentsOpen(''), m.pathSegmentsOpen('docs')))"` printed `false true`. Matches.
- The cause, run end to end with my scratch program. The lines that bear on it:
  - `workspace folder  place: null | resolve false: closed | resolve true: ok r:`
  - `subfolder dir  place: {"root":"r","path":"dir"} | resolve false: ok | resolve true: ok r:dir`
  - `elsewhere  place: null | resolve false: outside | resolve true: outside`
  - `secrets  place: null | resolve false: closed | resolve true: closed`

  This matches: the refusal is `closed` from the segment rule, not the 'missing' branch.
- Premise correction about open item 803. The brief says the item's reading of the cause is at "`.scratch/migration/orchestrator-state.md` line 181, and its text in the O199 landing report". `git show HEAD:.scratch/migration/orchestrator-state.md | grep -n "803"` prints `181:- Open item 803 ... ruled by Axel the same day, (a), written as step O200 ...`. That line holds no cause. The cause text ("on 'missing' asks whether the folder above it is in scope") is only in `O199-landing.md:7`. Also, in the working tree the line is `184` (`grep -n "803" .scratch/migration/orchestrator-state.md` printed `184:`), because the uncommitted dispatch block added three lines. The plan line is at 1809 (`grep -n "^- O200"` printed `1809:`). Matches.
- "`resolve(app, uri, true)` is the call oculus already makes for a folder: `resolveForWrite` (`scope.ts:204-218`) and the 'missing' branch of `place` (`:152`)". `grep -rn "resolve(.*true)" src/lib/server/machine/apps` printed:
  - `scope.ts:152`, `scope.ts:209`, `scope.ts:229` (`resolveForCreate`)
  - `run/tasks.ts:543`, `run/tasks.ts:596`
  - `run/terminals.ts:113` (a terminal's `cwd`, the same whole-root input)

  The statement is true but incomplete. `resolveForWrite` is `:203-216` (doc at 203, method 204-216), not `:204-218`.
- "`locate` with `folder` true and path '' skips only the segment and `closed_paths` checks of the empty path itself ... (`open.ts:141-171`)". Read of `open.ts:137-171`: `whole` also skips `:150-156` (the checks on the guessed path) and `:169`. Those checks are repeated on the real path at `:166-168`, and `:170` `closedByOuter` still runs. `folder` is used only through `whole` (`grep -n "folder\b\|whole"` over `:129-172` printed only `:132`, `:137`, `:138`, `:148`, `:150`, `:169`). Matches in substance.
- Callers of `place`. `grep -rn "\.place(" src/lib/server/machine/apps` printed `scm.ts:158`, `scm.ts:207`, `decorations.ts:164`, `decorations.ts:247` and `registry.ts:171`. Matches.
  - `AppSourceRow.svelte:70` is `const outside = $derived(resource.root === '');` and `:106` is `if (opens && !outside) repositories.openFile(resource.root, resource.path);`. Both match.
  - `:73` (Decision 1) is the title line using `resource.path`. Matches.
- Guarded entries.
  - G2's Code line names `src/lib/server/machine/apps/tools/scope.ts` and `decorations.ts`. Its Test line names `workspace.test.ts` (several titles plus describe 'a root inside the folder of another root') and `decorations.test.ts` 'asks for no file outside the folders of the scope' (title at `decorations.test.ts:174`).
  - G77's Code line names `tools/` (`scm.ts`, `decorations.ts`, `scope.ts`, `registry.ts`, ...). Its Test line names `tests/server/machine/apps/tools/scm.test.ts`, every row, and also `decorations.test.ts` and `workspace.test.ts`, every row.

  Matches.
- The fixture. `cat -n tests/server/machine/apps/tools/scm.test.ts`:
  - `HOST` is `:26-59`, with `root = oculus.workspace.workspaceFolders[0].uri` at `:28`. Matches.
  - `grep -n "\.root\b"` printed only `128:` and `308:` (resources). Matches.
  - The world's `closedPaths: over.closedPaths ?? ['secrets'],` is at `hosts-world.ts:365`. Matches.
  - The root-app case is the describe at `:272` and the `it` at `:273-316`. Its world is built at `:290-298`. The brief's `:288-316` starts inside the host string.
- `docs/apps.md:754` matches (quoted in check 1).
- `ls docs/adr` printed `ls: docs/adr: No such file or directory`. `grep -n "adr\|glossary" .agents/plan.yaml` printed nothing, and `standards: [../.scratch/migration/agents/spec.md]`. Matches.
- The verify list. `.agents/plan.yaml` gives `verification: ../.scratch/migration/orchestrator-state.md`, and the state file's `verify:` is `- npm run test:quick`. Matches.

Findings:
- Open item 803's reading of the cause is in `.scratch/migration/agents/reviews/O199-landing.md:7`, not at state file line 181. Line 181 at HEAD (184 in the working tree) holds only the closing line. The brief cites both as holding it.
- `resolveForWrite` is `scope.ts:203-216`, not `:204-218`. The create handler is `scm.ts:151-175`, not `:151-180`. The root-app case is `scm.test.ts:272-316` (world at `:290-298`), not `:288-316`.
- The list of folder `resolve` calls leaves out `scope.ts:229`, `run/tasks.ts:543`, `run/tasks.ts:596` and `run/terminals.ts:113`. This does not change the design. `terminals.ts:113` is the closest precedent: a workspace folder as a terminal's `cwd`.

## 4. Cases and checks

- Case 1 (workspace folder gives `'r'`): consistent with spec.md "What every package obeys" (test rule): a row of G77's `scm.test.ts`, run on the unchanged tree first.
- Case 2 (subfolder gives `'r'`): consistent. The fixture holds `dir/b.txt` (`scm.test.ts:87`).
- Case 3 (`/elsewhere` gives `''`): consistent; the plan line asks for it.
- Case 4 (`secrets` gives `''`): consistent as a guard of item 1's "closed ... still answers null". The fixture holds `secrets/key.txt` (`:88`).
- Case 5 (no `rootUri` gives `''`): the runner sends `rootUri: rootUri?.toString() ?? ''` (`runner/tools/scm.mjs:215`). `pathOf('')` is null, so `resolve` answers `outside` at `scope.ts:189`. That is the same stored outcome (`''`) and the same refusal word as Case 3. The test rule (spec.md "What every package obeys": "a table where a unit has several outcomes, with one row per input that gives a different outcome") does not make it a row of its own.
- Cases 3, 4 and 5 all store `''`. Cases 3 and 4 are kept by the plan line and by item 1, and they differ in the refusal (`outside`, `closed`). The brief does not say why each is a row, given the rule.
- Case 6 (resources): consistent. `scm.ts:207` calls the changed `place`, so it is a caller of changed code, not an unchanged place. The first half is the existing row run unchanged. The second half is a run from `.agents/scratch/`, as spec.md "What every package obeys" (case-run program) allows.
- Case 7 (a root app, other root `s`): consistent as a quoted run. Its fixture citation is off (check 3). The root app's host sees only its own folder (`folders.length` is `1`, `scm.test.ts:312-315`), so the run's host must be handed `s`'s path through a declared command, as `mine.add` does at `:282-285`. The brief does not say so.
- Case 8 and Case 9: consistent. They are the G2 and G77 tests run unchanged, and spec.md "What every package obeys" asks for a step that touches an entry's code to run that entry's test.
- The checks:
  - "Verify before you report" items 1-6 are consistent with spec.md "Token discipline". `npx vitest run tests/server/machine/apps/tools` has no `--tagsFilter`, so the slow-tagged `scm.test.ts` runs (`package.json:15` puts the filter only on `npm test`).
  - The brief's verify list and report shape leave out checks that spec.md requires:
    - the `sh utils/unused-exports.sh` comparison against the base, which spec.md "The principles every package is judged on" says "the brief names". The brief names no base output.
    - the history-word grep over added comment lines and test titles (spec.md "What every package obeys").
    - the grep of the changed name, quoted (same section).
    - the head and doc comment list marked 'still true' or 'rewritten' (same section).

    spec.md governs unchanged, so the builder owes them anyway. The brief's "each must hold" list and its "these parts in this order" report shape read as complete without them.

Findings:
- Case 5 has the same outcome and the same refusal word (`outside`) as Case 3. Under the test rule it should be a quoted run, not a table row, unless the brief names the different outcome.
- Cases 3 and 4 store the same `''`. The brief should say they stay as rows because the plan line names Case 3 and Case 4 guards the `closed` answer of item 1.
- Case 7 does not say how the host learns the path of root `s`, and it cites `scm.test.ts:288-316` for a case at `:272-316`.
- The verify list and report shape leave out the unused-exports comparison (with no base output named), the history-word grep, the quoted name grep and the comment list that spec.md asks for.
- No case asks the builder to check, quote or explain a place the step does not change.

## 5. The question

- Case 1: yes on its own. It shows only the stored `root`. The editor half needs `quickDiff` and the page's `file.root`, which the look covers. Together with the look: no.
- Case 2: yes. It passes on the unchanged tree; it is a guard.
- Case 3: yes. It passes unchanged; it is a guard.
- Case 4: yes. It passes unchanged; it is a guard.
- Case 5: yes. It passes unchanged; it is a guard.
- Case 6: yes. It guards an unchanged caller.
- Case 7: yes. It is a guard.
- Case 8: yes. It is a guard.
- Case 9: yes. It is a guard.

  None of Cases 2 to 9 is offered as proof of the goal.
- The check on the step's line (the look): yes. `app-actions.ts:29` filters only by `control.quickDiff && control.root === file.root`, so a control rooted at a subfolder offers its Open Changes on every file of that root (in the run, `subfolder dir` places at root `r`). If the look's app also holds a subfolder-rooted control with quick diff (O199's fixture used both forms), 'Open Changes (<label>)' shows on `README.md` and the diff draws the hunk-bar actions even with the fix absent. The report part names "a file of a root whose app control is rooted at that root's workspace folder". It does not require that the app hold no other quick-diff control of that root, or that labels differ.
- Item 1's check (Cases 1-5 through `oculus/scm/create`): no. Case 1 needs `place(..., true)` to answer `{ root: 'r', path: '' }`, and the unchanged tree gives `null`.
- Item 2's check (Case 1 on the real runner): no for the stored root, since it runs through the create handler. The editor half rests on the look, as above.
- Item 3's check (the new `it`, run red on the unchanged tree): no. Case 1 fails with `''` there.

Findings:
- The step's look could pass without the goal if the look's app also holds a quick-diff control rooted at a subfolder of the same root. The report's look section should name an app whose only quick-diff control of that root is the one rooted at the workspace folder, or one whose labels differ, so the entry seen comes from the workspace-folder control.

## 6. Implied inputs

This is a code step. Inputs, with the expected result after the change. My scratch run shows `place` today and `resolve` with `folder` true.

- A workspace folder URI with a trailing slash (`file:///.../r/`), for example built by a host that joins an empty segment: missing from "Cases". Expected `'r'`. Run: `workspace folder, trailing slash  place: null | resolve false: closed | resolve true: ok r:`.
- A workspace folder reached through a symlink, or a macOS `/var` path for `/private/var`. A host gets real-path URIs from `workspaceFolders` (`scope.ts:97`), but a URI it builds from a configured path may not be one. Missing. Expected `'r'`. Run: `through a symlink  place: null | resolve false: closed | resolve true: ok r:`.
- A root nested inside another root's folder, with the control rooted at the inner root's workspace folder: missing. Expected `'s'` (`#placed` takes the deepest root, `scope.ts:121-137`). Run: `nested root inner  place: null | resolve false: closed | resolve true: ok s:`.
- The same nested root lying in a `closed_paths` folder of the outer root: missing. Expected `''` (`closedByOuter`, `open.ts:170`). Not run.
- A root app's control rooted at its own root's workspace folder: missing. Expected `'r'`. This input already happens: the root-app case's host creates `createSourceControl('mine.sc', 'Mine', folders[0].uri)` at `scm.test.ts:279`, and that control stores `''` today. It goes through the root-app check at `open.ts:141`, which Case 1 (a machine app) does not reach.
- A `rootUri` of another scheme (`untitled:/x`, a `vscode-vfs:` URI): missing from "Cases" (item 1 names it in prose). Expected `''`. Run: `other scheme  place: null | resolve false: outside | resolve true: outside`. It is the same outcome as Case 3, so a run, not a row.
- A `rootUri` naming a subfolder that does not exist yet: missing. Expected `'r'`, as today. Run: `missing subfolder  place: {"root":"r","path":"newdir"} | resolve false: missing | resolve true: missing`.
- A `rootUri` naming a file of the root (`a.txt`): missing. Expected `'r'`, as today. `folder` changes nothing for a non-empty path (`open.ts:137`). Not run.

Findings:
- Missing from "Cases":
  - the root app's control rooted at its own workspace folder, expected `'r'`. This one already happens in `scm.test.ts:279`.
  - the nested root's workspace folder, expected `'s'`.
  - the nested root inside an outer closed folder, expected `''`.
  - the trailing slash, expected `'r'`.
  - the symlinked folder, expected `'r'`.
  - another scheme, expected `''`.
  - a not-yet-existing subfolder, expected `'r'`.
  - a file as `rootUri`, expected `'r'`.
- The first two give an outcome or a code path that no listed case covers. The others share an outcome with a listed row and belong in quoted runs.

## 7. ADRs

- `ls docs/adr` printed `ls: docs/adr: No such file or directory`, and `.agents/plan.yaml` has no `adr` key (`grep -n "adr" .agents/plan.yaml` printed nothing). There is no record.

Findings: none.

## 8. Dictated text

- The brief dictates no text. `grep -n "'" .scratch/migration/agents/briefs/O200.md` finds only quoted observations, the existing test title at line 39 and the case values. Item 1 asks that "The doc comment of `place` says what `folder` asks for" without giving words. `LC_ALL=C grep -n '[^ -~]' .scratch/migration/agents/briefs/O200.md` printed nothing.

Findings: none.

## Declined to judge

- Decision 1, which passes `folder` from `oculus/scm/create` only instead of having `place` answer folders for every caller as the plan line and ruling 803 word it: whether this reads the ruling narrowly is the orchestrator's call, or Axel's. The brief records it as a reversible decision with its reason (`AppSourceRow.svelte:73`, `:106`). I did not check whether a decoration of a workspace folder's own row (path `''` through `decorations.ts:246-247`) is ever asked for, which would bear on whether decorations should also get the folder answer.
- Whether a separate new `it` or rows added to the existing 'places a resource ...' test better fits "one test per unit": the entry names `scm.test.ts` "every row", and the control's create handler is a different input from a resource. I judged the new `it` consistent and leave the choice to the orchestrator.

Agent usage: aed927a8634ebcdb8, claude-opus-5-5, 151839 tokens, 49 tool uses, 7m 11s.
## Closed

- 1, the head comment of `scm.test.ts`: item 3 now asks that it say the file covers the root a control is placed in; verify 9 lists every head and doc comment.
- 3, the premises: the cause of open item 803 is cited at `O199-landing.md:7`; `resolveForWrite` at `scope.ts:203-216`, the create handler at `scm.ts:151-175` and the root-app case at `scm.test.ts:272-316` (world `:290-298`); the folder `resolve` calls now include `:229`, `run/terminals.ts:113` and `run/tasks.ts:543`, `:596`; the skipped checks of `locate` with `folder` true now name `:150-156` and `:169`; the agent's run of `place` and `resolve` is a premise of its own.
- 4, the cases: Case 5 of the first brief (no `rootUri`) is now the quoted run Case 7; the rows say why each is a row (a different outcome or a different check); Case 12 (the root app with root `s`) says the host gets the path through a declared command as `mine.add` does, and cites `:272-316`; verify 6 to 9 add the unused-exports comparison against `.agents/worktrees/migration-O200-base/unused-exports.txt`, the history-word grep, the quoted `grep -rn "\.place("` and the comment list.
- 5, the look: the report's look part now names a file of a root whose app's only quick-diff control of that root is rooted at its workspace folder, and the orchestrator's look at landing uses such an app.
- 6, the implied inputs: the root app rooted at its own workspace folder (Case 5) and the nested root (Case 6) are rows; the trailing slash and the symlink (Case 8), another scheme (Case 9), a subfolder not yet made and a file (Case 10) and a nested root in an outer closed folder (Case 11) are quoted runs.
- Declined to judge, Decision 1: kept; a resource row or a decoration names a file, and the control's root is the one caller that names a folder. Whether a decoration of a workspace folder's own row is ever asked for does not change it, since decorations keep today's answers.
