Everything in the brief is done.

## Open items of the state file

Quoted from `.scratch/migration/orchestrator-state.md:186-189`, as `sed -n 186,192p` printed it. The list holds no entry.

```
## Open items (only what Axel must rule on; every report tells him these in plain words, decisions first, until he has ruled)


An entry leaves this list for the closed log the moment Axel rules on it. What a review or a look found and no brief covered is not an open item: it is folded into an existing step in `plan.md` (Z468), never booked as a step of its own.
```

## The cases' first run (the unchanged tree at bdfa17414, by reading the markup)

- Case 1, Career header: did not hold. Career.svelte:133-137 `<ToolButton label={t('project.card.edit_record')} glyph={t('project.card.edit_glyph')} onclick={edit} />` and :139-145 `<ToolButton label={t('career.website')} glyph={t('career.website_glyph')} title={tip} disabled={off !== null || website.busy()} onclick={() => void website.write()} />` carry neither `bare` nor `compact`, so `iconOnly` is false (ToolButton.svelte:56), ToolFace draws the words (`words={!iconOnly}`, :112), `aria-label` is undefined (:58 `named`, :97), and each draws the default `.tool` box (:119-133).
- Case 2, Write the website with no website folder: held. `tip()` gives `off()`'s reason (website.svelte.ts:139-142), `t('career.website_no_folder')` when `website.folder` is empty (:126-127); website-store.test.ts:95 `expect(storeOf('{}\n').tip()).toBe(t('career.website_no_folder'))`; disabled through `off !== null` (Career.svelte:143).
- Case 3, Write the website with settings: held. `tip()` returns `t('career.website_tip', cv, papers, industry)` or, with `website.cv` set, `t('career.website_tip_run', ..., setting.cv)` (website.svelte.ts:143-146), which is the `title` (Career.svelte:142).
- Case 4, Person of the primary hub: did not hold. Self (Person.svelte:228-236) has no `bare`: a labelled, boxed button. Delete (:239-246, `bare`) and SourceButton (:248-250, `bare` at SourceButton.svelte:18-24) are icon actions. No bar: RecordPage took none (RecordPage.svelte:28-43, :67). A bare Self that is pressed fills `--accent-bg`: `.tool.bare[aria-pressed='true'] { background: var(--accent-bg) }` (ToolButton.svelte:226-231) is more specific than `.tool.active { background: var(--accent) }` (:427-431), and Self carries both `pressed` and `active` (Person.svelte:231-232).
- Case 5, Person of another hub: did not hold. `RootChip` sat inside the header Toolbar (Person.svelte:225-227), drawing `<span class="root-chip"><Tooltip text={tip(root)}><Chip label={root} /></Tooltip></span>` (RootChip.svelte:39-45).
- Case 6, a workspace with no primary hub: the chip drew in the header. RootChip.svelte:34-35 `own === (primary() ?? '') ? '' : own`, so with no primary every record with a `root` shows its chip; Person's condition `hub !== primary()` (:225) was true there. A record with an empty `root` drew nothing (`rootOf` is `record.root ?? ''`, hub-names.ts:38-40).
- Case 7, Collection with literature: did not hold. Copy BibTeX (Collection.svelte:353-361) had no `bare`; drawn only `{#if joined.literature.length > 0}`, `disabled={shownPapers.length === 0}`. The "no literature, no button" half held.
- Case 8, Refactor Preview with no preview: did not hold. Apply and Discard (RefactorPreview.svelte:87-100) had no `bare`; both `disabled={preview === null || refactor.applying()}`; the header is drawn with no preview (`toolbar={tools}` unconditional, :178); its Toolbar had no `overflow` (:86).
- Case 9, an app tree with a badge and a title action with no icon: did not hold. The badge `<Chip label={String(tree.badge.value)} title={tree.badge.tooltip} filled />` sat in the header (AppTree.svelte:251-253); ActionStrip (:263-268) drew a bar action with no glyph and no picture `small`, neither `compact` nor `bare` (ActionStrip.svelte:58-60), a labelled bordered button in the header; a press called `onpick(action.id, event)` (:62), which AppTree turned into `appShell.runEntry(title.offers, id, [], event.altKey)` (AppTree.svelte:266-267).
- Case 10, an app frame with a title action with no icon: did not hold, the same ActionStrip path (AppFrame.svelte:396-403), no badge.
- Case 11, an ActionStrip outside a header: held. HunkBar.svelte:186-190 and FileBarActions.svelte:72-77 render ActionStrip, a word action a `small` ToolButton inside `.strip` (ActionStrip.svelte:52-63).
- Case 12, a narrow pane: the brief's rule was wrong here (see the rulings). The popover sets `.clipped { --bare-box: var(--header-action); ...}` (Toolbar.svelte:312-313), so a bare control there is `--header-action`, `calc(20px * var(--text-scale, 1))` (tokens.css:221), not `--tab-action` 22 px (tokens.css:216). The same ToolButton is drawn there, so its tooltip and `aria-label` are kept; no `more` button while every control fits (`{#if overflow && shown !== null}`, Toolbar.svelte:190). RefactorPreview and Apps had no `overflow`; AppTree (:250-269) and AppFrame (:392-404) had no Toolbar at all, so no popover.
- Case 13, a disabled bare header action: held by reading for the bare buttons with a `title`: the tooltip is `title ?? (iconOnly ? label : '')` (ToolButton.svelte:57), the `aria-label` the label (:58, :97). Whether the tooltip opens on hover over a disabled button is only seen at the look.
- Case 14, keyboard focus: held for bare buttons. `.tool:focus-visible { outline: 1px solid var(--accent); outline-offset: -1px; }` (ToolButton.svelte:444-447); the tooltip shows on keyboard focus (Tooltip.svelte:2-3, 29-33).
- Case 15, a terminal palette: held for bare buttons. `.tool.bare, :global(body.rice) .tool.bare { ... border: 0; ... background: none; }` (ToolButton.svelte:208-220) outranks `body.rice:where(:not(.rice-plain)) .tool` (:466-471), and the brackets skip `.bare` (`.tool:not(.rail-control):not(.bare):not(.status):not(.cell):not(.plain)::before`, :483-484). A `compact`-only control, AppFrame.svelte:394 Revoke, drew brackets.

### The case the brief's rules got wrong, and the rulings (`.scratch/migration/agents/briefs/O199-cases.md`)

- Case 12. Rule: "drawn there with its icon in a `--tab-action` box". Result: the popover sets `--bare-box: var(--header-action)` (Toolbar.svelte:312-313), 20 px. Ruling 1: Case 12 reads `--header-action` box (20 px at scale 1), as the bare header actions are today; the premise is corrected the same way; Toolbar.svelte stays unchanged.
- Premise gap: AppTree's and AppFrame's headers held no Toolbar. Ruling 2: option A, each header wrapped in a `<Toolbar label=... overflow>`, and ActionStrip draws the icon actions and the More Actions list as direct children of that Toolbar with no wrapper and no `role="toolbar"` inside another; its word actions go to the Pane's bar; every caller outside a header unchanged.
- Ruling 3: AppFrame's Revoke made `compact bare`, listed under item 6.

## DONE / NOT DONE

The last round of checks ran once, after the last source change. No whole-suite command ran (`npm run test:quick`, `npm test`, `npm run test:checks`, `npm run test:landing`, `npx vitest run` with no file): none. `npm run check` also ran once while building. `npx eslint` over the changed components ran twice while building. `npm run diagrams` ran once, after the last round (see Limitations).

| Item | State | Proof (command, output as printed) |
|---|---|---|
| 1 Career: Edit and Write the website `bare`, `title={tip}`, `disabled`, `said` kept | DONE | `sed -n 130,149p Career.svelte`: `bare` at :134 and :141, `title={tip}` :144, `disabled={off !== null \|\| website.busy()}` :145; `said={said?.text ?? ''}` unchanged at :155 (`git diff` shows only the two `+ bare` lines in the file) |
| 2 Person: Self `bare` with pressed/active/disabled/title; RootChip in the bar through RecordPage's `bar`, only when it draws; head comment rewritten | DONE | `grep -n` on Person.svelte: `bare` :230, `pressed={pressedSelf}` :233, `active={pressedSelf}` :234, `disabled={standing?.kind !== 'mark'}` :235, `title={selfTip}` :236, `{#snippet bar()}` :256, `<RootChip record={join.person ?? undefined} />` :257, `bar={chipped ? bar : undefined}` :264, `const chipped = $derived(otherRoot(join.person ?? {}, primary()) !== '');` :115; RecordPage.svelte:77 `<Pane {title} {toolbar} {bar}>` |
| 3 Collection: Copy BibTeX `bare`, title/glyph/disabled/condition kept | DONE | `sed -n 353,362p Collection.svelte`: `{#if joined.literature.length > 0}`, `bare`, `title={t('literature.bibtex_shown_tip')}`, `glyph="copy"`, `disabled={shownPapers.length === 0}` |
| 4 Refactor Preview: Apply and Discard `bare`, titles and disabled kept, Toolbar `overflow` | DONE | `sed -n 85,103p RefactorPreview.svelte`: `<Toolbar label={t('refactor_preview.results')} overflow>`, `bare` on both, titles and `disabled={preview === null \|\| refactor.applying()}` on both |
| 5 App views: badge and word actions in the bar, icons and More Actions in the header, ActionStrip `part`, outside callers unchanged, Apps `overflow`, no empty bar | DONE | `grep -n` on AppTree.svelte: `<Pane title={name} {toolbar} bar={barred ? bar : undefined} tinted>` :217, `<Toolbar label={t('apps.view_actions')} overflow>` :265, `<ActionStrip part="icons" ...>` :275, `<Chip ... filled />` :281 in `{#snippet bar()}` :279, `<ActionStrip part="words" ...>` :285; AppFrame.svelte :351, :407, :412, :417-419; Apps.svelte:94 `<Toolbar label={t('views.apps')} overflow>`; ActionStrip.svelte :76-78 `compact={!worded(action)}` `bare={!worded(action)}` `small={part === undefined && worded(action)}`, :99 `{#if part === 'icons'}`, :106 `{:else if part === 'words'}`, :112 `<div class="strip" role="toolbar" aria-label={label}>` |
| 6 Every other header read and brought to the rule | DONE | All 34 snippets of `grep -rnE "\{#snippet (toolbar\|tools)\b" src/lib` and the components they render read (list below); the one further change is AppFrame.svelte:409 `compact bare` (ruling 3) |
| 7 The rule's text: Pane, RecordPage and ActionStrip head comments | DONE | `git diff` of Pane.svelte:12-16, RecordPage.svelte:17-18 and :35-41, ActionStrip.svelte:8-16 (quoted under Files) |
| 8 Components under 520 lines, counted before and after | DONE | `git show bdfa17414:<f> \| wc -l` and `wc -l <f>`, table under Files; largest 470 |
| Verify 1 prettier | DONE | `npx prettier --check` over the 14 source and doc files: `Checking formatting...` / `All matched files use Prettier code style!` / `exit 0` |
| Verify 2 eslint | DONE | `npx eslint` over the 13 source files: no line printed, `exit 0` |
| Verify 3 ASCII gate | DONE | the gate of spec.md over the 14 files: no line printed, `exit 0` |
| Verify 4 `npm run check` | DONE | `1795979713751 COMPLETED 4691 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| Verify 5 the four test files | DONE | `env -u TMPDIR npx vitest run --maxWorkers=4 --reporter=dot tests/checks/source/keys.test.ts tests/checks/tree/size.test.ts tests/routes/sessions/website.test.ts tests/state/sessions/source/website-store.test.ts`: `Test Files  4 passed (4)` / `Tests  56 passed (56)` |
| Verify 6 `wc -l` of each changed component | DONE | table under Files, each under 520 |
| Verify 7 unused exports against the base list | DONE | `sh utils/unused-exports.sh` printed 335 lines, the base list 335; `diff` of the two printed no `<` or `>` line, so the step added no line and removed none |
| Verify 8 every case checked again | DONE | section below |

The step adds or changes no test.

## The cases after the change

- Case 1: holds by reading. Career.svelte:133-138 and :140-147 carry `bare` with a glyph, so `iconOnly` is true (ToolButton.svelte:56), ToolFace draws no words (`words={!iconOnly}`, :112), the `aria-label` is the label (:58, :97): 'Edit' (`project.card.edit_record`, config/text/views/boards/project.yml:78) and 'Write the website' (`career.website`, config/text/views/academic/career.yml). Size and style: the look.
- Case 2: holds. `title={tip}` (:144) and `disabled={off !== null || website.busy()}` (:145) unchanged; the tooltip is `title` (ToolButton.svelte:57), the `career.website_no_folder` sentence; website-store.test.ts passed in verify 5.
- Case 3: holds; the same `title={tip}`, G140's tests passed in verify 5.
- Case 4: holds by reading. The header holds Self `bare` (:229-238), Delete (:241-248) and SourceButton; `chipped` is `otherRoot(join.person ?? {}, primary()) !== ''`, and `otherRoot` (hubs.ts:85-88) answers '' for a record whose `root` equals the primary, so `bar` is undefined and Pane draws no `.viewbar` (`{#if bar}`, Pane.svelte:89). Pressed fill: as in the first run.
- Case 5: holds by reading. For a root other than the primary `chipped` is true, RecordPage hands `bar` to Pane (:77), and the bar draws `<RootChip record={join.person ?? undefined} />`, the same span, Tooltip and Chip (RootChip.svelte:37-43).
- Case 6: holds by reading. With `primary()` null, `otherRoot` compares the root with '' (hubs.ts:87), so every person with a `root` has `chipped` true and the chip in the bar; RootChip computes the same root (`otherRoot(record ?? {}, primary())`, RootChip.svelte:34).
- Case 7: holds by reading. Copy BibTeX bare (:355), `disabled={shownPapers.length === 0}`; no button while `joined.literature.length` is 0.
- Case 8: holds by reading. Apply and Discard bare (:88, :96), disabled while `preview === null`.
- Case 9: holds by reading. The header Toolbar (`overflow`, AppTree.svelte:265) holds Collapse All and `ActionStrip part="icons"`, which draws only `buttons.filter((one) => !worded(one))` and the More Actions Menu (ActionStrip.svelte:99-105). The bar holds the badge Chip (:281) and, while `wordActions(title.actions).length > 0`, `ActionStrip part="words"` in a Toolbar (:283-286), each a ToolButton of its words whose press calls `onpick(action.id, event)`, which is `runTitle` (`appShell.runEntry(title.offers, id, [], event.altKey)`), the same entry as in the header.
- Case 10: holds by reading. AppFrame.svelte:407-415 and :417-421, the bar only while `target?.kind === 'view' && wordActions(viewTitle.actions).length > 0` (:258, :351).
- Case 11: holds by reading. With no `part` the markup at ActionStrip.svelte:111-119 is today's: the `.strip` row with its name, every bar button in its order, `compact` and `bare` for an icon and `small` for words (`part === undefined && worded(action)`), then the Menu. HunkBar.svelte:186-190 and FileBarActions.svelte:72-77 are unchanged (`git diff` shows neither).
- Case 12 (as ruled): holds by reading. Every header control of the changed views is now a direct child of a header Toolbar with `overflow` (Career, Person, Collection, RefactorPreview, Apps, AppTree, AppFrame), and ActionStrip's `part` draws no wrapper, so Toolbar's `run.children` (Toolbar.svelte:110-112) measures each control. A moved control is drawn by the same ToolButton in the popover's `--bare-box: var(--header-action)` box (:313). Measured at the look.
- Case 13: by reading as in the first run, for each new bare button with a `title` (Write the website, Copy BibTeX, Apply, Discard, Self); the tooltip on hover over a disabled button is seen at the look.
- Case 14: holds by reading, the same `.tool:focus-visible` ring and Tooltip focus for every new bare button.
- Case 15: holds by reading, every new bare button (and Revoke, now `compact bare`) is excluded from the brackets and drawn with no border and no fill (ToolButton.svelte:208-220, :483-493).

## Every view whose header was read, with what it holds after the step

All are icon actions (bare ToolButtons or bare menu openers) in a Toolbar with `overflow`, unless stated.

- Career: Edit (cards only), Write the website.
- Apps: Add app from folder (Toolbar now `overflow`).
- AppFrame: Revoke (approved app page, `compact bare`), or on a webview view its `view/title` icon entries and More Actions; words in the bar.
- AppTree: Collapse All, `view/title` icon entries and More Actions; badge and words in the bar.
- Collection: Add, Cards and List, Columns menu (list mode), Copy BibTeX, the source button.
- Editor: Save, Revert.
- Entry: Open collection, Open workbench, Delete, the source button.
- Focus: Filter (FocusFilter, a bare toggle).
- Person: Self, Delete, the source button; the hub chip in the bar.
- Projects: New idea, Cards and List, Full titles, Columns menu.
- Inbox and Calendar: AccountActions (Add account, the `...` menu).
- Leads: Add lead, the source button (SourceToolbar).
- Linkedin: Add idea.
- Radar: Add (AddButton), the source button.
- Memories: Add memory.
- SessionDetail: View transcript.
- SessionList: New session, the filter menu.
- Terminal: TerminalActions (New terminal, kinds menu, terminals menu, Split, Rerun, Restart) and SessionTools (Lock, Jump to the last turn).
- Data, Venues, Domains, Pillars: RegistryTools (Add, the source button).
- Files: Controls (Follow, Pin), compact bare toggles.
- Diff: DiffBar (Open File, Previous Change, Next Change, Collapse Unchanged, the `...` menu).
- Merge: Complete merge, Delete.
- Repositories: List or Tree, Reopen closed, the repository menu.
- Problems: Collapse All, As table or As tree.
- RefactorPreview: Apply, Discard (now bare, Toolbar now `overflow`).
- References: Refresh, Clear, Clear all history, Collapse All, the direction toggle.
- Search: Run search.
- Map: Link mode, Retune.
- Pages: New page.
- Workbenches: New workbench menu.

## Files

The list comes from `git status --short` and `git diff --numstat`. There is no base copy of the tree (`.agents/worktrees/migration-O199-base/` holds only `unused-exports.txt`), so the line counts before the change come from `git show bdfa17414:<path> | wc -l`.

| Path | Lines before -> after | +/- | On the write list |
|---|---|---|---|
| src/lib/ui/frame/Pane.svelte | 269 -> 272 | 5/2 | yes (head comment only) |
| src/lib/ui/tabs/ActionStrip.svelte | 86 -> 128 | 69/27 | yes |
| src/lib/views/academic/career/Career.svelte | 219 -> 221 | 2/0 | yes |
| src/lib/views/apps/Apps.svelte | 229 -> 229 | 1/1 | yes |
| src/lib/views/apps/frame/AppFrame.svelte | 450 -> 467 | 29/12 | yes |
| src/lib/views/apps/tree/AppTree.svelte | 282 -> 301 | 37/18 | yes |
| src/lib/views/boards/collection/Collection.svelte | 469 -> 470 | 1/0 | yes |
| src/lib/views/boards/person/Person.svelte | 309 -> 316 | 13/6 | yes |
| src/lib/views/shared/card/record/RecordPage.svelte | 105 -> 115 | 11/1 | yes |
| src/lib/views/sources/search/RefactorPreview.svelte | 267 -> 269 | 3/1 | yes |
| src/lib/views/shared/card/RootChip.svelte | 54 -> 52 | 8/10 | under "any other view file", reads the rule Person reads |
| src/lib/ui/frame/toolbar/header-actions.ts | new, 18 | 18/0 | no: the rule of which actions go to the bar, see Judgment calls 1 |
| src/lib/state/shared/page/hubs.ts | 76 -> 88 | 13/1 | no: `otherRoot`, see Judgment calls 2 |
| docs/apps.md | 861 -> 861 | 2/2 | no: spec.md:72 has a step write what an app builder meets into the Apps guide |
| docs/diagrams/layer-ui.dot, layer-ui.svg, layer-views.dot, layer-views.svg, layers.dot, layers.svg | regenerated | 10/10 in all | no: `npm run diagrams` (spec.md:26), import counts only |
| .scratch/migration/agents/reviews/O199-report.md | new | | yes |

The step adds or changes no test file and no allow list, so there is no assertion edit to list.

Reuse grep before writing the two helpers: `grep -rn "otherRoot\|wordActions" src tests` found no definition. The comparison `own === (primary() ?? '') ? '' : own` lived only in RootChip.svelte:34-35 before; it now lives once, in `otherRoot`, which RootChip and Person both call. `rootOf` is reused inside it.

Grep after the change of every changed or new name across `src tests config docs README.md` (`grep -rn "chipRoot\|otherRoot\|wordActions\|worded\|header-actions\|part=\"icons\"\|part=\"words\""`):

- No `chipRoot` remains.
- `otherRoot` is only at hubs.ts:14,85, RootChip.svelte:6,15,34 and Person.svelte:53,75,115.
- `wordActions` and `header-actions` are only at ActionStrip.svelte, AppTree.svelte and AppFrame.svelte.
- `part="icons"` and `part="words"` are only at AppTree.svelte:275,285 and AppFrame.svelte:412,419.
- The other `worded` hits are unrelated local names.
- Every ActionStrip caller outside a header still passes `label=` (`grep -rn "<ActionStrip" -A1 src | grep -c "label="` printed 8).

History-word grep over every added line (`git diff -U0` plus header-actions.ts, `grep -nE "before|used to|no longer|still|always has been|always had|as before|previously|the step adds|after this package lands|O199|O1[0-9][0-9]"`) printed two lines. Both use "before" for order, not for an earlier state of the code:

- hubs.ts: "reads it to know whether the mark draws anything before it gives the mark a place".
- AppTree: "a chip in that bar, before those buttons".

Head comments, doc comments and documents that describe the changed behaviour:

| Comment or document | State |
|---|---|
| Pane.svelte:7-16 | rewritten |
| ActionStrip.svelte:1-16 | rewritten |
| RecordPage.svelte:17-18, and the `toolbar` and `bar` prop docs at :35-41 | rewritten |
| Person.svelte:45-53 | rewritten |
| AppTree.svelte:9-20 | rewritten |
| AppFrame.svelte:46-49 | rewritten |
| RootChip.svelte:2-11 | rewritten |
| hubs.ts:1-14 | rewritten |
| docs/apps.md:250 and :266 | rewritten |
| Career.svelte:24-35 | still true: Edit is in the toolbar; the header holds Write the website |
| Collection.svelte head | still true: the toolbar copies the BibTeX |
| RefactorPreview.svelte:18 | still true: a header with Apply and Discard |
| Apps.svelte head | still true: the title bar holds Add app from folder |
| Toolbar.svelte:1-33 | still true |
| tool-button.ts:74-79 (`bare`) | still true |
| docs/HELP.md:354-356 (Refactor Preview) | still true |
| docs/templates.md:887 ("this is me" button) | still true |

Pane.svelte:29-30, the `bar` prop's doc "The strip under the header for the view's other controls, usually a Toolbar", is left unchanged because the write list names only Pane's head comment. Chips now go there too, which the head comment says; the prop doc is incomplete but not false.

## Judgment calls the brief left open (each reversible)

1. ActionStrip's new shape is the prop `part?: 'icons' | 'words'`. The props are a union: with `part`, the `label` is left out, since the caller's Toolbar carries the name. The rule of which action is drawn as words is the new file `src/lib/ui/frame/toolbar/header-actions.ts` (`worded`, `wordActions`). It is a `.ts` file, not ActionStrip's module script, for two reasons:
   - eslint's typed rules cannot resolve a function imported from a component's `<script module>`. The first lint of that form printed `@typescript-eslint/no-unsafe-call` at AppTree.svelte, AppFrame.svelte and Person.svelte.
   - `src/lib/ui/tabs/` already holds ten items (`ls src/lib/ui/tabs`), so the file went to `ui/frame/toolbar/` (5 items after the step).
2. The rule of which hub a record's chip names moved from RootChip.svelte:34-35 into `otherRoot` of `src/lib/state/shared/page/hubs.ts`, the state module views already read hub names from. Person reads it to pass a bar only when the chip draws a name, and RootChip reads it to draw. This keeps the rule in one place, for the same eslint reason as call 1.
3. The word actions in the bar are drawn as the default text button, VS Code's 26 px button, which the bar's other text buttons use (Calendar paging, Calendar.svelte:206-223; Literature Search, Literature.svelte:198-203). They are not the 22 px `small` button the row form keeps for a 22 px row.
4. The two Toolbars of an app view are both named `apps.view_actions` ('View actions'): the header's and the bar's. They hold the two parts of one set of view actions, and no new catalog key was added, since `config/text/` is not on the write list. AppFrame's header Toolbar carries the same name on an app's own page, where it holds Revoke alone.
5. In AppTree's bar the badge chip comes first, then the buttons of words.
6. docs/apps.md:250 now reads "an app view's title actions (`navigation` as header icons; one with no icon as a button of its words in the bar under the header)". docs/apps.md:266 gained "The tree view's `badge` is a chip in the bar under the view's header."

## Every host- or user-visible change, before and after

The look on landing measures each of these on a scratch server.

- Career, with a career file that has a schema. Before: Edit and Write the website were boxed text buttons, 60 by 26 px and 137 by 26 px, standing 2 px over and under the 22 px header (the orchestrator's measurement, brief:14; not measured by the builder). After: two icons in 20 px boxes, no border and no fill at rest, with tooltips 'Edit' and the `tip()` sentence. Write the website is disabled with the `off()` sentence when settings are missing.
- Person of the primary hub. Before: a labelled, boxed Self button. After: a bare star icon, filled `--accent-bg` on the person marked as self, and no bar.
- Person of another hub, or any person in a workspace with no primary. Before: the hub chip sat in the header, left of Self. After: the hub chip is in the bar under the header, and the header holds icons only.
- A Collection whose file names the `literature` registry. Before: a labelled, boxed Copy BibTeX. After: a bare copy icon, disabled while no paper is shown.
- Refactor Preview, with and without a preview. Before: labelled, boxed Apply and Discard. After: bare check and dismiss icons. In a narrow pane they move into the `more` popover.
- Apps view in a narrow pane. After: Add app from folder moves into the `more` popover once the room runs out.
- An app tree view with a `badge` and a `view/title` `navigation` entry that has no icon. Before: the filled badge chip and a small text button sat in the header. After: the header holds Collapse All, the icon entries and More Actions; the bar holds the badge chip and a text button of the entry's words. Pressing it runs the entry. In a narrow pane each icon moves into the popover on its own.
- A webview app view with a `navigation` entry that has no icon. The same as the app tree view, without the badge.
- An app's own page that is approved, under a terminal palette with brackets on. Before: Revoke drew `[` and `]` marks. After: Revoke draws no brackets.
- The places that render ActionStrip outside a header: a source tab's file bar, a hunk's bar, the Debug toolbar and the source control rows. No change.

## Limitations and sharp edges

- `npm run diagrams` ran after the last round of checks; spec.md:26 places it before. It changed only import counts in six files under `docs/diagrams/`. No check of the round reads those files: the ASCII gate covers `src tests bin config`, and `npx prettier --check` on them prints "No parser could be inferred" for `.dot` and `.svg`, so prettier does not cover them at all.
- AppTree and AppFrame have two toolbars with the same accessible name when both parts exist (Judgment call 4).
- AppFrame of a panel or a custom editor draws an empty header Toolbar. Its header row was drawn before the change too, since the `toolbar` snippet is always passed.
- Case 13 (the tooltip on hover over a disabled bare button) can only be seen at the look.

## Wrong or impossible in the brief

- Case 12 and the premise at brief:13 named a `--tab-action` box for the overflow popover. The popover sets `--header-action` (Toolbar.svelte:312-313). Ruled in O199-cases.md item 1.
- brief:22 named only RefactorPreview and Apps as headers without `overflow`. AppTree's and AppFrame's headers had no Toolbar at all. Ruled in O199-cases.md item 2.
