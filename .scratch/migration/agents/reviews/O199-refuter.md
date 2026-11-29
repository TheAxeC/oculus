# Step O199 refuter report (on /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O199, base bdfa17414)

A page this report cites (the rules file, a standard, a skill's text) is named with its section, never with a line number, since a page's lines move and a section's name does not. A finding in code keeps its `file:line`.

The report is written in the rules file's character set. A character outside it in a quoted line is written by its name in angle brackets, such as `<tab>` or `<em dash>`.

## Verification (rerun by the reviewer)

```
# Verify 1 (13 source files + docs/apps.md, passed as a zsh array)
$ npx prettier --check <13 src files> docs/apps.md
Checking formatting...
All matched files use Prettier code style!
prettier exit 0

# Verify 2
$ npx eslint <13 src files>
eslint exit 0            (no line printed)

# Verify 3 (the gate of spec.md's last section over the 13 src files, docs/apps.md and the three .dot files)
ascii exit 0             (no line printed)

# Verify 4
$ npm run check
1795980113923 COMPLETED 4691 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS

# Verify 5
$ env -u TMPDIR npx vitest run --maxWorkers=4 --reporter=dot tests/checks/source/keys.test.ts tests/checks/tree/size.test.ts tests/routes/sessions/website.test.ts tests/state/sessions/source/website-store.test.ts
 Test Files  4 passed (4)
      Tests  56 passed (56)

# Verify 6 (git show bdfa17414:<f> | wc -l  ->  wc -l <f>)
Pane.svelte 269 -> 272; ActionStrip.svelte 86 -> 128; Career.svelte 219 -> 221; Apps.svelte 229 -> 229;
AppFrame.svelte 450 -> 467; AppTree.svelte 282 -> 301; Collection.svelte 469 -> 470; Person.svelte 309 -> 316;
RootChip.svelte 54 -> 52; RecordPage.svelte 105 -> 115; RefactorPreview.svelte 267 -> 269; hubs.ts 76 -> 88;
header-actions.ts (new) 18

# Verify 7
$ sh utils/unused-exports.sh > <scratchpad>/ue.txt; wc -l: 335; base list wc -l: 335
$ diff ../migration-O199-base/unused-exports.txt <scratchpad>/ue.txt
diff exit 0              (no line printed)

# Verify 8: every case read again over the diff and the files (verdicts below)

# Commands the builder's report quotes, rerun
$ git diff --numstat bdfa17414    -> matches the report's +/- column row for row (e.g. 69 27 ActionStrip.svelte, 29 12 AppFrame.svelte, 37 18 AppTree.svelte, 8 10 RootChip.svelte, 13 1 hubs.ts)
$ sed -n 186,192p .scratch/migration/orchestrator-state.md   -> the "## Open items" heading, no entry, and the "An entry leaves this list..." paragraph, as the report quotes
$ grep -rn "<ActionStrip" -A1 src | grep -c "label="           -> 8
$ grep -rn "chipRoot\|otherRoot\|wordActions\|worded\|header-actions\|part=\"icons\"\|part=\"words\"" src tests config docs README.md
   -> no chipRoot; otherRoot only hubs.ts:14,85, RootChip.svelte:6,15,34, Person.svelte:53,75,115; wordActions/header-actions only ActionStrip, AppTree, AppFrame; part= only AppTree.svelte:275,285, AppFrame.svelte:412,419; other "worded" hits are unrelated local names
$ ls src/lib/ui/tabs | wc -l      -> 10
$ ls src/lib/ui/frame | wc -l     -> 10;  ls src/lib/ui/frame/toolbar -> fit.ts FoldRun.svelte header-actions.ts Toolbar.svelte watch.ts
$ history-word grep over the added lines plus header-actions.ts -> two hits, hubs.ts "...draws anything before it gives the mark a place" and AppTree "a chip in that bar, before those buttons", both order words
$ grep -n edit_record config/text/views/boards/project.yml -> 78: edit_record: Edit
$ grep -n view_actions config/text -r -> config/text/views/apps/apps.yml:160: view_actions: View actions
$ grep -rnE "\{#snippet (toolbar|tools)\b" src/lib | wc -l -> 34

# Extra check: lines over 100 columns in the changed files (awk length > 100)
ActionStrip.svelte:14 101, :101 131, :104 127, :108 131, :114 135, :117 131 (the last five are eslint-disable directives)
Person.svelte:52 101; RootChip.svelte:9 101; RecordPage.svelte:17 101, :38 101; header-actions.ts:7 103
RefactorPreview.svelte:173 139, :193 155 (the same two lines at the base, :171 and :191)
```

## Verdicts

Items of the brief's "What to build", in its numbering:

- 1: holds. Career.svelte:133-138 and :140-147 carry `bare` with a glyph; Write the website keeps `title={tip}` (:144) and `disabled={off !== null || website.busy()}` (:145); `said` is untouched (the diff adds only the two `bare` lines).
- 2: holds. Self is `bare` with `pressed`, `active`, `disabled`, `title` (Person.svelte:229-238); RecordPage takes `bar?: Snippet` and renders `<Pane {title} {toolbar} {bar}>` (RecordPage.svelte:41, :77); Person passes `bar={chipped ? bar : undefined}` (:264) with `chipped = otherRoot(join.person ?? {}, primary()) !== ''` (:115), the same rule RootChip draws by (RootChip.svelte:34), so no Person draws an empty bar; head comment rewritten (:47-53).
- 3: holds. Collection.svelte:353-361: `bare`, title, `glyph="copy"`, `disabled={shownPapers.length === 0}`, `{#if joined.literature.length > 0}` kept.
- 4: holds. RefactorPreview.svelte:86 `overflow`; :87-102 both `bare`, titles and `disabled` kept.
- 5: holds. AppTree and AppFrame headers are a `<Toolbar ... overflow>` holding the icon part (AppTree.svelte:265-276, AppFrame.svelte:407-414); the badge chip and the word actions are in the Pane's bar (AppTree.svelte:279-288, AppFrame.svelte:417-421), passed only when `barred` (AppTree.svelte:209, :217; AppFrame.svelte:258, :351). ActionStrip's no-`part` branch draws the same markup as the base (same `.strip` wrapper, same `compact`/`bare`/`small` values, same Menu); all 8 outside callers pass `label` and no `part`. Apps.svelte:94 `overflow`. See Behaviour 1 and 2 for unstated side effects.
- 6: holds. I read all 34 snippets of the inventory and every component they render (AccountActions, SourceToolbar, AddButton, ModeButtons, FocusFilter, TerminalActions, SessionTools, RegistryTools, files/header/Controls, DiffBar, SourceButton): every control is `bare`, or `compact bare`, or a `compact bare` Menu, with a glyph; no Chip and no worded button remains in a header. The report's list of 34 views matches what I read. AppFrame Revoke is `compact bare` (ruling 3).
- 7: holds for the three head comments named (Pane.svelte:7-16, RecordPage.svelte:17-18, ActionStrip.svelte:8-16), with the imprecision of Spec 1 and the prop doc of Standards 2.
- 8: holds. Largest component 470 (Collection.svelte); all under 520.

Cases of the brief's "Cases":

- Case 1, Career header: met by reading; `bare` with a glyph sets `iconOnly` (ToolButton.svelte:56), so no words and `aria-label` the label ('Edit', project.yml:78; 'Write the website', career.yml:25). Size and style at the look.
- Case 2, Write the website with no website folder: met; `title={tip}` and `disabled` unchanged, website-store.test.ts passed in verify 5.
- Case 3, Write the website with settings: met; same `title={tip}`, G140's tests passed in verify 5.
- Case 4, Person of the primary hub: met by reading; `otherRoot` answers '' when `root` equals the primary (hubs.ts:85-88), so no `bar`, and Pane draws no `.viewbar` (`{#if bar}`, Pane.svelte:90). The pressed fill is `.tool.bare[aria-pressed='true']` `--accent-bg` (ToolButton.svelte:226-232).
- Case 5, Person of another hub: met by reading; the bar is `<RootChip record={join.person ?? undefined} />` (Person.svelte:256), the whole span, Tooltip and Chip.
- Case 6, a workspace with no primary hub: met by reading; `primary` null compares the root with '' (hubs.ts:87), so every person with a root has the chip in the bar.
- Case 7, Collection: met by reading.
- Case 8, Refactor Preview with no preview: met by reading; both `bare`, `disabled={preview === null || refactor.applying()}`.
- Case 9, app tree with badge and a word action: met by reading; `part="icons"` draws `buttons.filter((one) => !worded(one))` and the More menu (ActionStrip.svelte:99-105); the bar draws the chip and `part="words"` (`wordActions`, :106-110); both call `runTitle`, which is `appShell.runEntry(title.offers, id, [], event.altKey)`, the base's call.
- Case 10, app frame with a word action: met by reading, AppFrame.svelte:406-421.
- Case 11, an ActionStrip outside a header: met by reading; the else branch (ActionStrip.svelte:111-119) is the base's markup with `small={part === undefined && worded(action)}`, and no outside caller changed.
- Case 12, a narrow pane (as ruled: a `--header-action` box): not verifiable by reading; the structure is as needed (every header control a direct child of an `overflow` Toolbar, `part` draws no wrapper, the popover sets `--bare-box: var(--header-action)`, Toolbar.svelte:312-313), and the look at landing settles it.
- Case 13, a disabled bare header action: not verifiable; tooltip and `aria-label` rules hold by reading (ToolButton.svelte:57-58), the hover tooltip on a disabled button is the look's.
- Case 14, keyboard focus: not verifiable; `.tool:focus-visible` and Tooltip's focus rule apply by reading, seen at the look.
- Case 15, terminal palette: not verifiable on screen; by reading every new bare button, and Revoke, is excluded from the brackets (`:not(.bare)`, ToolButton.svelte:483-493) and draws no border or fill.

## 1. Spec

- src/lib/ui/frame/Pane.svelte:12-14: "each is a glyph in a `--header-action` box with no border and no fill until it is pressed, active or under the pointer, its words its tooltip and its accessible name"; what is wrong: the rule's text says a header action is a glyph, but the step puts an app's `view/title` entry whose icon is a `picture` (an image file of the app) in the header as an icon action (header-actions.ts:1-4 says "with an icon, a glyph or a picture"; ActionStrip.svelte:76-77 makes it `compact bare`); failure scenario: a reader of Pane's rule, the one item 7 asks to state what holds, concludes an action drawn with a picture belongs in the bar and moves it there, or reads header-actions.ts as breaking the rule; verdict: no item or case violated; fix at landing by naming "a glyph or an app's picture" in that sentence.

## 2. Proof

- .scratch/migration/agents/reviews/O199-report.md, the Files table row "src/lib/views/shared/card/RootChip.svelte | 54 -> 52 | 8/10 | under "any other view file", reads the rule Person reads"; what is wrong: the brief's clause covers "any other view file under `src/lib/views/` whose header item 6 brings to the rule", and RootChip has no header; the rules file ("Where you work") asks for a path outside the write list to be marked as such with its reason. The reason itself holds: item 2 needs Person to know whether the chip draws, and moving the comparison into `otherRoot` keeps one rule (RootChip.svelte:34, Person.svelte:115). Nothing rests on the label beyond the write-list check at landing; failure scenario: the orchestrator's comparison of the diff with the write list reads RootChip as listed and skips judging it; verdict: none; the change is needed by item 2 and allowed by the rules file, and the row should read "no: needed by item 2, the chip's rule in one place".

## 3. Standards

- src/lib/ui/tabs/ActionStrip.svelte:14, src/lib/views/boards/person/Person.svelte:52, src/lib/views/shared/card/RootChip.svelte:9, src/lib/views/shared/card/record/RecordPage.svelte:17 and :38 (101 columns each), src/lib/ui/frame/toolbar/header-actions.ts:7 (103 columns): e.g. "    // words are drawn in the pane's bar as text buttons. With no `part`, the whole row is drawn in a" and "/** An action of a title menu as the rule reads it: whether it is a button of the bar, and its icon. */"; what is wrong: the rules file ("What every package obeys": a comment edited by the step is rewrapped as a whole paragraph at 100 columns) and CLAUDE.md's Writing section ("wrapped as a whole paragraph at 100 columns, the `printWidth` of `.prettierrc`"); prettier does not wrap comments, so verify 1 passes over them; failure scenario: every comment the step wrote or rewrapped is held to 100 columns, and these six lines are not; verdict: no item violated; fix at landing by rewrapping each paragraph.
- src/lib/ui/frame/Pane.svelte:31: "/** The strip under the header for the view's other controls, usually a Toolbar. */"; what is wrong: the step's rewritten head comment (:14-16) sends chips to the bar, and Person's bar is a lone RootChip with no Toolbar (Person.svelte:255-257); the prop doc that describes the same strip was left as it was because the write list named only the head comment. The rules file ("What every package obeys": after changing what code does, re-read the doc comment that describes it) and the never-lazy rule (a step's path list is widened rather than work left) both cover a one-line change in a file already on the write list. The sentence is incomplete, not false ("usually"); failure scenario: a reader of the `bar` prop alone thinks it is for controls in a Toolbar and puts a chip in the header; verdict: no item violated; fix at landing, e.g. "The strip under the header for what is not an icon action: a chip, a text button, a search box, a select, a segment or a toggle of words, usually in a Toolbar."
- .scratch/migration/agents/reviews/O199-report.md, Limitations: "`npm run diagrams` ran after the last round of checks; spec.md:26 places it before"; what is wrong: the rules file ("Token discipline") runs `npm run diagrams` right before the last round. No source file changed after it, so the diagrams should still match the source, and the counts changed (ui/tabs -> ui/frame 1 -> 2; views/apps -> ui 29 -> 33; views/shared -> state 507 -> 508) fit the new imports; failure scenario: none for this tree; verdict: none. The freshness is under "Declined to judge".

## 4. Behaviour

- src/lib/views/apps/tree/AppTree.svelte:265, src/lib/views/apps/frame/AppFrame.svelte:407, src/lib/views/sources/search/RefactorPreview.svelte:86: "<Toolbar label={t('apps.view_actions')} overflow>" and "<Toolbar label={t('refactor_preview.results')} overflow>"; what is wrong: the space between header controls changes and the report's "before and after" does not say so. Before, AppTree's Collapse All and AppFrame's Revoke sat 0 px from the strip (`.tools` has no gap, Pane.svelte:192-199) and the strip's buttons 2 px apart (`--tab-action-gap`, tokens.css:218, ActionStrip.svelte `.strip`); RefactorPreview's non-overflow Toolbar put 6 px between Apply and Discard (Toolbar.svelte `.toolbar` gap 6px). After, every one of them is 4 px apart (`.overflow .run` gap 4px). This matches every other header and is right; failure scenario: the look at landing reads the before/after list and has no expectation for the spacing it measures; verdict: none; add the spacing row to the look's expectations at landing.
- src/lib/views/apps/tree/AppTree.svelte:264-277: "<Toolbar label={t('apps.view_actions')} overflow> ... <ActionStrip part="icons" .../> </Toolbar>"; what is wrong: an app tree with no Collapse All, no icon entry and no More Actions list now draws an empty element with `role="toolbar"` and the name "View actions" in its header, where the base drew nothing (ActionStrip's `{#if buttons.length > 0 || items.length > 0}`). The report names the same for AppFrame's panel and custom editor pages, not for AppTree or for an unapproved app's page. Nothing changes on screen (the header row was drawn before too); failure scenario: a screen reader user moving by toolbars meets an empty "View actions" toolbar; verdict: none; the same empty toolbar already happens in Person and Entry with no actions, so it is consistent with the tree. The orchestrator decides whether to wrap the header Toolbar in an `{#if}`.

## Declined to judge

- The step line's check (each header control at most 20 px high, no border or fill at rest) and Cases 12 to 15 on screen: they need a page, and I opened none; the orchestrator measures them in Chrome at landing.
- Whether the committed diagrams match the source: the case `tests/checks/diagrams/diagrams.test.ts > the committed diagrams > are what the source gives now, each file byte for byte`, run alone with `-t`, timed out at 5000 ms ("Error: Test timed out in 5000ms."), with no stale file named. The file is not on the brief's list, the rules file says a timeout in another file is not rerun, and landing's `npm run test:quick` runs it.
- Where `header-actions.ts` lives (ui/frame/toolbar, since ui/tabs and ui/frame each hold 10 items by `ls | wc -l`): a placement judgment the report lists as call 1, which the orchestrator may reverse.
- Judgment calls 3 to 5 of the builder's report (26 px default text buttons in the bar, two toolbars named "View actions", badge first in AppTree's bar): user-visible shapes the orchestrator rules on. I found each to be what the code does.

Reviewer usage: a09b4645625dba25e, claude-opus-5-5, 201650 tokens, 54 tool uses, 10m 49s.

## Closed

- Spec 1, Pane's rule naming a glyph only: fixed at landing; the sentence names a glyph or an app's picture.
- Proof 1, RootChip under "any other view file": closed without a change to the code; the change is needed by item 2 (Person knows whether the chip draws by the one rule `otherRoot`), and the landing report lists `RootChip.svelte`, `hubs.ts` and `header-actions.ts` as paths outside the brief's list with that reason.
- Standards 1, six comment lines over 100 columns: fixed at landing by rewrapping each paragraph.
- Standards 2, Pane's `bar` prop doc: fixed at landing with the sentence the review gives.
- Standards 3, `npm run diagrams` order: closed without a change; the landing list runs `npm run diagrams` and the diagrams test on main, which settles their freshness.
- Behaviour 1, the header spacing: closed at landing; the landing report gives the before (0 px and 2 px in the app headers, 6 px in Refactor Preview) and the after (4 px, as every other header), and the look measures it.
- Behaviour 2, an empty "View actions" toolbar in an app tree with no action: closed without a change, since every view's header Toolbar is drawn the same way when it holds nothing (Person and Entry already do), and nothing changes on screen; the landing report names it.
- The builder's judgment calls 3 to 5 (26 px text buttons in the bar, as the bar's other text buttons; both toolbars named "View actions"; the badge first in AppTree's bar): accepted, each matching the bar's existing controls; the landing report lists them.
