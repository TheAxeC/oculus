# O199 landing

Position: the migration plan, step O199, a view's header holds icon actions only, landed (501 of the plan's 545 step lines ticked). Next: no step is queued; the editor's own load and highlighting time is measured next, then the app is rebuilt from main.

## Open items

- Open item 803 (2026-11-29, O199's look, no unticked step to fold it into): an app's source control whose `rootUri` is a workspace folder itself gets no root, so the editor's right-click menu offers no Open Changes against its original and its diff never draws the `scm/change/title` actions. Seen on the scratch server on 8797 with the fixture app `looksee`: `createSourceControl(id, label, Uri.file(<second hub>))` gave no 'Open Changes (Looksee changes)' entry on the hub's README.md; `Uri.file(<second hub>/docs)` gave it, and the diff it opened drew the app's hunk-bar action. The cause, read and not yet run: `ToolsScope.place` (`src/lib/server/machine/apps/tools/scope.ts:143-154`) resolves the URI as a file, and on 'missing' asks whether the folder above it is in scope, which for a workspace folder is outside every root, so `oculus/scm/create` stores `root: ''` (`src/lib/server/machine/apps/tools/scm.ts:158-163`) and `app-actions.ts:29` matches no file. VS Code's git extension and most source control apps name the repository folder as `rootUri`. (a) A new step: `place` answers a URI that names a folder of the scope (a workspace folder included) with that folder's root and path, with a test row for a control rooted at a workspace folder and at a subfolder, and the look on a scratch server. Pro: a source control app rooted at its repository works, as VS Code apps expect. (b) No step; the lazy option, since a common use stays broken. Recommendation (a).

## Agents stopped

The builder ad60ae84189122004 and the reviewer a09b4645625dba25e had ended before the landing; the runner's agent listing (ListAgents) showed no subagent of this session.

## NOT DONE

Nothing of O199 is left undone. Open item 803 is a defect outside the step, found by its look.

## What landed

O199 from base bdfa17414, the whole step (wip commit 12f5ba77f, replayed onto main's head as 47f03a047) with the fixes at landing, 20 paths, 229 insertions and 92 deletions:

- Career's Edit and Write the website, Collection's Copy BibTeX, Person's Self and Refactor Preview's Apply and Discard are bare header actions, their words in the tooltip and the accessible name; Refactor Preview and Apps ask for `overflow`.
- RecordPage takes a `bar`; a person whose hub chip draws gets it in the bar under the header, by `otherRoot` (`src/lib/state/shared/page/hubs.ts`), which `RootChip.svelte` now also uses.
- `src/lib/ui/frame/toolbar/header-actions.ts` (`worded`, `wordActions`) says which title-menu actions are words; `ActionStrip` takes `part` ('icons' or 'words').
- AppTree's and AppFrame's headers are a Toolbar with `overflow` holding the icon actions; their badge and word actions go to the bar; AppFrame's Revoke is `compact bare`.
- `Pane.svelte`'s head comment states the rule; `docs/apps.md` lines 250 and 266 and six diagrams follow.
- Paths outside the brief's list, kept with the review's reason (item 2 needs one rule for whether the chip draws): `RootChip.svelte`, `hubs.ts`, `header-actions.ts`.
- Builder calls accepted: text buttons in the bar at 26 px as the bar's other text buttons; both new toolbars named "View actions"; the badge first in AppTree's bar. An app tree with no title action draws an empty "View actions" toolbar in its header, as Person and Entry already do; nothing shows.

Fixes at landing: Pane's head comment names a glyph or an app's picture; Pane's `bar` prop doc reads "The strip under the header for what is not an icon action: a chip, a text button, a search box, a select, a segment or a toggle of words, usually in a Toolbar."; the comment paragraphs of `ActionStrip.svelte`, `Person.svelte`, `RootChip.svelte`, `RecordPage.svelte` (two) and `header-actions.ts` rewrapped within 100 columns. The gate's first run failed `tests/checks/source/comment-width.test.ts` on `Pane.svelte:33`, the new prop doc, which was rewrapped and the gate rerun.

## Checks

- Gate: `npm run diagrams && npm run docs:palette && npm run test:quick` in `.agents/worktrees/gate` at 5bd488146 with the range and the fixes: prettier, ASCII gate, svelte-kit sync, eslint, svelte-check (`0 ERRORS 0 WARNINGS`), vitest and vitest checks passed, `test:quick: 51.6 s; every command passed`.
- Main's staged diff equals the gate's: `git diff --cached` on main piped to `diff` against the gate's, which printed nothing.

## The look

On a scratch server on 8797 built from the gate, with a scratch HOME and a scratch hub of the research hub's tracked files (`git archive HEAD`), Oculus Light. A fixture app `looksee` in the scratch hub gave a tree with a badge, a webview view, a title action with an icon and one without, the same word action in `editor/title` and `scm/change/title`, and a source control. For cases 5 and 11 a second scratch hub (a git repository with one change) sat beside the first, the first primary. The copied config names the research hub's cluster, so the scratch server polled it over ssh (squeue, read only). The page layout lives in the scratch HOME, so no page of Axel's was touched; the page menu offers no New page, so no TEST page was made.

Before the step, the header spacing was 0 and 2 px in the app headers and 6 px in Refactor Preview. After it, every header measured below has 4 px between its buttons and 8 px from the last one to its right edge.

- Career: Edit and Write the website 20x20, border 0, transparent, in a 22 px header. Write the website is disabled with "The user is not known: no entry of people.yml is marked self, so the website is not written." as its tooltip on hover (cases 1, 2, 13). After a self was set, its tooltip is the website sentence (case 3). Edit's focus ring is `solid 1px`, with its tooltip on focus (case 14).
- Person of the primary hub: this is me, Delete and Open file at 20x20 with no bar. After "this is me", Self is pressed with the accent fill (case 4).
- Person of the second hub: the chip 'second-hub' is whole in a 32 px bar (case 5).
- Workspace with no primary hub: the primary hub's person has the chip 'research-hub' whole in the bar (case 6).
- Literature collection with no entries: Copy BibTeX is 20x20 and disabled, with its tooltip on hover (cases 7, 13).
- Refactor Preview with no preview: Apply and Discard 20x20, disabled (case 8).
- App tree: the header holds "Add a thing" (20x20). The bar holds the badge '3' and 'Say hello' (26 px); pressing it ran the command ("Said hello") (case 9).
- App frame view: the header holds "Add a thing"; the bar holds 'Say hello' (case 10). The app's own tab draws Revoke at 20x20, bare.
- ActionStrip outside a header: in the editor's file bar ('Editor actions'), the fixture's word action is a 61x22 button with 11 px words. In the hunk bar of the diff against the fixture source control's original ('Change actions'), it is the same 61x22 (case 11).
- Header 30 px wide: the icon action moved into the overflow popover at 20x20 with its aria-label, and a More actions button was drawn. At full width no More actions button is drawn (case 12).
- `body.rice`: the changed buttons draw no brackets and no border, the same box as the header buttons the step did not change, Follow the session and new terminal (case 15).

## Usage

- Builder ad60ae84189122004 (claude-opus-5-5): first run 194145 tokens, 35 tool uses, 4m 33s; after the round-0 ruling 332686 tokens, 151 tool uses, 20m 59s.
- Brief check a51ce33c01ac4f598 (claude-opus-5-5): 208659 tokens, 54 tool uses, 7m 31s.
- Reviewer a09b4645625dba25e (claude-opus-5-5): 201650 tokens, 54 tool uses, 10m 49s.
- The builder's first run stopped on case 12 and the app headers, which hold no Toolbar; these were ruled at round 0 (`agents/briefs/O199-cases.md`). Its report passed its bar, with no repair round; the fixes at landing are listed above.
