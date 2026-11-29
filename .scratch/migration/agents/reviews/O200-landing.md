# O200 landing

Position: the migration plan, step O200, an app's source control rooted at a workspace folder gets its root, landed (502 of the plan's 547 step lines ticked). Next: O201, a file opened in the editor subscribes to its own channel alone (Axel's ruling on open item 804).

## Open items

None.

## Agents stopped

The builder ac5dbbc314cc2b64c, the brief check aed927a8634ebcdb8 and the reviewer a24d7adf40c1a57dd had ended before the landing; the runner's agent listing (ListAgents) showed no subagent of this session.

## NOT DONE

Nothing of O200 is left undone.

## What landed

O200 from base 1f5cbaebd, the whole step (wip commit 952bed950) with two fixes at landing, 4 paths, 74 insertions and 10 deletions:

- `src/lib/server/machine/apps/tools/scope.ts`: `place(app, uri, folder = false)` passes `folder` to its first `resolve`, so with it a workspace folder of the app's scope answers its own root with the empty path; every other URI answers the same either way.
- `src/lib/server/machine/apps/tools/scm.ts`: `oculus/scm/create` passes `folder` true. The resources of a group and the decorations call without it, as before.
- `tests/server/machine/apps/tools/scm.test.ts`: one new `it`, a table of six controls (a workspace folder, a subfolder, elsewhere, a closed folder, a nested root, a root app's own folder), and the head comment names the root a control is placed in.
- `docs/apps.md` (fix at landing): the source control paragraph says that a control belongs to the workspace folder `rootUri` lies in, the deepest one, and that with a `quickDiffProvider` the editor offers Open Changes on every file of it, and on no file for a control with no `rootUri`, outside the scope or in a closed folder.
- The doc comment of `place` (fix at landing): "the file existing or not when the folder above it exists", and "a workspace folder of the scope that is not closed".

Premise correction at /spec: the refusal comes from the segment rule on the empty path (`pathSegmentsOpen('')` is false, so `resolve` answers `closed`), not from the 'missing' branch that open item 803's text named.

## Checks

- Gate: `npm run diagrams && npm run docs:palette && npm run test:quick` in `.agents/worktrees/gate` at 25439f81c with the range and the fixes: prettier, ASCII gate, svelte-kit sync, eslint, vitest, vitest slow, svelte-check (`0 ERRORS 0 WARNINGS`) and vitest checks passed, `test:quick: 100.1 s; every command passed`.
- Main's staged diff equals the gate's: `git diff --cached` on main piped to `diff` against the gate's, which printed nothing.
- `sh utils/unused-exports.sh`: the base list /spec saved came from a failed knip run, since the new worktree had no `.svelte-kit`; it was made again from a checkout equal to the base (335 lines, no error), and the step's list equals it (`diff` printed nothing).

## The look

On a scratch server on 8797 built from the gate, with a scratch HOME, a scratch hub of the research hub's tracked files and a second scratch hub (a git repository with `README.md` changed). The fixture app `looksee` creates one source control with a quick diff, `createSourceControl('looksee.scm', 'Looksee changes', Uri.file(<second hub>))`, the workspace folder itself. The changed host was approved again on the scratch server.

- The right-click menu of the second hub's `README.md` offers 'Open Changes (Looksee changes)'. Before the step, with the same root, it offered none (O199's look).
- The diff tab left from O199's look was closed first, so the page held no 'Change actions' toolbar. The menu entry then opened the diff, whose hunk bar draws the app's 'Say hello' at 61x22 with 11 px words.
- The copied config names the research hub's cluster, so the scratch server polled it over ssh (squeue, read only). The page layout lives in the scratch HOME, so no page of Axel's was touched.

## Found

- The review (`agents/reviews/O200-refuter.md`) found no Spec, Proof or Behaviour point and two Standards points, the apps page and the doc comment of `place`, both fixed at landing.

## Usage

- Builder ac5dbbc314cc2b64c (claude-opus-5-5): 181682 tokens, 58 tool uses, 10m 17s.
- Brief check aed927a8634ebcdb8 (claude-opus-5-5): 151839 tokens, 49 tool uses, 7m 11s.
- Reviewer a24d7adf40c1a57dd (claude-opus-5-5): 164791 tokens, 34 tool uses, 6m 37s.
- The builder's first report passed its bar, with no repair round; two fixes at landing.
