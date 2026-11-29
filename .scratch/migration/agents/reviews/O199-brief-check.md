# Step O199 brief check (on main at d53d49057)

## 1. Names

- `git rev-parse --short HEAD` printed `d53d49057`. Commands below ran on main's checkout. The only state-changing thing run was `sh utils/unused-exports.sh` (read-only listing), and `git status --short` afterwards showed the same four orchestrator paths as before.
- RecordPage: `grep -rn "RecordPage" src tests config docs README.md` finds the frame used by Career, Person, Entry (`src/lib/views/boards/entry/Entry.svelte:304`), Listing (`Listing.svelte:91`), Project (`src/lib/views/boards/project/Project.svelte:146`) and Post (`src/lib/views/feeds/post/Post.svelte:76`), plus the comment at `RecordCounts.svelte:3`. An optional `bar` makes none of these false. No test imports RecordPage: `grep -rln "...RecordPage..." tests` lists only `tests/checks/tree/duplication.test.ts`, `allow-styling.ts` and `boundaries.test.ts`, and they name Pane and ToolButton, not RecordPage.
- RootChip: `grep -rn "RootChip" src tests config docs README.md` finds RecordCard, AccountList, AuditSection, Findings, Usage, CommandCenterView, Tasks, Band, LaneCard and `src/lib/state/boards/board/ticker-lines.ts:98`. RootChip itself does not change, so none of these goes false. No test names RootChip.
- Write the website, outside the write list. Each still holds after the change, because each names the action and none describes its label or box:
  - `docs/HELP.md:396` "Write the website writes one History record per file..."
  - `docs/HELP.md:533`
  - `docs/templates.md:424,439,461,484`
  - `docs/data-map.md:145`
  - `tests/checks/source/keys.test.ts:395` (comment)
  - `tests/state/sessions/source/website-store.test.ts:1,7,77`
  - `tests/routes/sessions/website.test.ts:1,257,440`
  - `tests/data/hubs/website-files.test.ts:244`
  - `tests/routes/docs/audit.test.ts:503`
- Edit (`project.card.edit_record`): `docs/HELP.md:395` "Edit opens the editor on the career file beside the page." holds. `src/lib/views/shared/card/record/record-menu.ts:177` uses the same key and is not touched.
- Self ("this is me"): `src/lib/state/boards/person.ts:4,120,134` and `docs/templates.md:887` ("the Person page's "this is me" button writes") hold. The hit `tests/data/snapshot/rename.test.ts:287` is the brief's regex `person.self` matching "person self"; it is unrelated.
- Copy BibTeX: these name card-level and server-level Copy BibTeX, not the Collection header, and hold:
  - `src/lib/state/boards/collection/joined.ts:17`
  - `src/lib/views/shared/card/feed/literature-card.ts:1,36`
  - `src/lib/views/feeds/literature/*.svelte`
  - `src/lib/server/content/literature/bibtex.ts:1`
  - `tests/server/core/reader/reader.test.ts:733`
- Apply and Discard: `docs/HELP.md:356` "Apply writes the checked edits." holds.
- No test finds a header button by its visible text: `grep -rn "Write the website\|this is me\|Copy BibTeX\|'Apply'\|'Discard'\|edit_record" tests` hits only comments and describe titles. No test renders Career, Person, Collection or RefactorPreview.
- Inside the write list, sentences the change makes false:
  - `src/lib/views/boards/person/Person.svelte:45-51`: "A person of any hub has a "this is me" button in the toolbar ... A person of another hub has the chip of their hub beside it." Once the chip is in the bar, the second sentence is false. Item 6 names only Pane's and RecordPage's head comments. The general rule in spec.md (re-read every head comment) covers this, but the brief does not name the line.
  - `Pane.svelte:12-13`, "a search box, a select, a segment, a toggle, a chip and a text button go in the bar". This is already contradicted on main by bare toggles and segments in headers, which Decision 1 keeps:
    - `ModeButtons.svelte:20-33`
    - `Projects.svelte:338` (full titles, `pressed`)
    - `Map.svelte:199` (link mode)
    - `SessionTools.svelte:26` (Lock)
    - `files/header/Controls.svelte:35` (Follow)
    - `Problems.svelte:237`
    - `FocusFilter.svelte:230`
  - The step does not "make" that sentence false, so item 6's test ("a sentence the step makes false") lets it stand even though Decision 1 reads it differently.
- `Career.svelte:24-25,30`, `Collection.svelte:35` and `RefactorPreview.svelte:19` ("a header with Apply and Discard") hold.
- The guarded entries name a touched file. `grep -n -i "header\|career\|bibtex\|RootChip" .scratch/migration/agents/guarded.md` (the brief's own grep) hits line 229, the G140 Code line: "Code: `src/lib/server/machine/runs/website.ts`, ..., `src/lib/state/sessions/source/website.svelte.ts`, `src/lib/views/academic/career/Career.svelte`." G140's text also binds the tip: "the three paths and the command named in the button's tip".

Findings:
- (a) `Person.svelte:50-51` becomes false and the brief does not name it.
- (b) The bare-toggle reading of `Pane.svelte:12-13` (Decision 1) is not tied to a rewrite of that sentence.
- (c) G140's Code line names `Career.svelte`, so the step touches a guarded entry's code (see section 4).

## 2. The step line

- Part (1), Career's Edit and Write the website made `bare` with their words in the tooltip, Write the website's tooltip still naming what `website.tip()` says: served by "What to build" item 1 and Cases 1 to 3.
- Part (2), Person's Self made the same: served by item 2 (Self `bare`) and Case 4.
- Part (3), every other header holding a labelled boxed ToolButton, a text button or a chip, listed and brought to the rule (an icon action made bare, anything else moved to the bar): served by item 2 (RootChip to the bar via RecordPage `bar`), item 3 (Collection), item 4 (RefactorPreview) and item 5 (every other header, listed in the report).
  - Item 5's inventory misses two controls of exactly the kinds part (3) names (section 3).
  - The write list allows only "any other view file under `src/lib/views/`". `src/lib/ui/tabs/ActionStrip.svelte` is outside it.
- The check (each control at most 20 px inside the 22 px header, no border or fill at rest, measured in Chrome by getBoundingClientRect and computed styles, ruling 802) is served by "Verify before you report": "The look at landing opens each changed view on a scratch server and measures each header control's height, border and fill." No builder item serves it, and per spec.md it cannot.
- Items 6 and 7 carry no part of the step line; they come from spec.md. Every part of the step line has a requirement.

Findings: part (3) is mapped, but its requirement (item 5 plus the write list) cannot reach the app headers' text button and chip (section 3).

## 3. Premises

- Pane comment: `cat -n src/lib/ui/frame/Pane.svelte` shows the quoted sentence at lines 7-13, not 7-12; it ends at :13 "which wraps, does not scroll with the body and scrolls on its own past half the box." The `toolbar` prop is at :27-28 and `bar` at :29-30, as stated. `header { --bare-box: var(--header-action); ... height: calc(22px * var(--text-scale, 1)); }` is at :151-165.
- ToolButton: `.tool` at :119-133 and `.tool.compact` at :151-160 are as stated. The other lines are one lower than the brief says: `iconOnly` is :56, the tip `title ?? (iconOnly ? label : '')` is :57, `named` is :58.
  - The brief omits `.tool.bare` (:208-221), which is the rule `bare` actually draws: `min-width`/`height: var(--bare-box, var(--tab-action))`, `border: 0`, `background: none`, `font-size: var(--fs-lg)`. In the header that is 20 px through `--bare-box`; outside the header (the overflow popover) it is `--tab-action`, 22 px.
  - The brief also omits two fills:
    - `.tool.bare[aria-pressed='true']` (:226-232), "background: var(--accent-bg)".
    - `.tool.active` (:427-431), "background: var(--accent)".
- Token: `grep -n "header-action" src/lib/themes/tokens.css` gives `221: --header-action: calc(20px * var(--text-scale, 1));`. Holds.
- The four views' `tools` snippets, extracted into a scratch file by an awk over every `{#snippet tools()}` / `{#snippet toolbar()}` in `src/lib` and read whole:
  - Career :130-147, Person :222-252, Collection :327-366 (Copy BibTeX :354-360) and RefactorPreview :85-102 match the brief.
  - RefactorPreview's Toolbar (:86) has no `overflow`.
- Tooltip strings: `career.yml` :27-28; `search.yml` `apply_title` :40 and `discard_title` :46; `literature.yml:105` 'Copy the entries shown as BibTeX, in the order shown'. All hold.
- `website.tip()` (`website.svelte.ts:139-147`): the premise "answers `''` when the website has no settings and no reason is off" is literally true but cannot happen.
  - `off()` (:124-137) returns `career.website_no_folder` whenever settings are null and the user is known (`(setting?.folder ?? '') === ''`), and `career.website_no_person` when the user is unknown. So "no reason" implies non-null settings, and `tip()` never returns `''`.
  - `tests/state/sessions/source/website-store.test.ts:95` asserts `expect(storeOf('{}\n').tip()).toBe(t('career.website_no_folder'))`.
  - Case 2 and Decision 3 rest on this premise (section 4).
- RecordPage: `toolbar` at :32 and handed at `:67 <Pane {title} {toolbar}>`; there is no `bar`. Holds.
- Tests grep: the brief's `grep -rln "career.website\|refactor_preview.apply\|refactor_preview.discard\|bibtex_shown\|person.self\|RootChip" tests` prints `tests/state/sessions/source/website-store.test.ts` and `tests/data/snapshot/rename.test.ts`. It does not print `tests/checks/source/keys.test.ts` or any route test, as the brief says it does.
- Guarded grep: it prints hits, among them line 229, G140's Code line naming `Career.svelte`. So "No entry ... covers a view's header" is a judgment, and the brief leaves out G140's test obligation (section 4).
- `ls docs/adr` prints "ls: docs/adr: No such file or directory". Holds.
- Inventory method: the brief's `grep -rlE "toolbar=\{" src/lib/views` misses a toolbar passed as a child snippet. `grep -rnE "\{#snippet (toolbar|tools)\b" src/lib` finds 34 snippets, including `src/lib/views/boards/focus/Focus.svelte:289` (inside `<Pane>` at :288), which is not in the brief's list. Pane is imported only under `src/lib/views` (`grep -rln "/Pane.svelte'" src/lib | grep -v "^src/lib/views"` prints nothing).
- My inventory of every header snippet and every component it renders (AddButton, SourceButton, SourceToolbar, RegistryTools, ModeButtons, AccountActions, SessionTools, TerminalActions, DiffBar, `files/header/Controls.svelte`, Menu/MenuOpener, FocusFilter, ActionStrip, Toolbar's own `more` button). Controls that draw a label or a box at rest:
  - Career `:133` Edit and `:139` Write the website (labelled, boxed). In the brief.
  - Person `:226` RootChip (chip) and `:228` Self (labelled, boxed). In the brief.
  - Collection `:354` Copy BibTeX (labelled, boxed). In the brief.
  - RefactorPreview `:87` Apply and `:94` Discard (labelled, boxed). In the brief.
  - MISSED: `src/lib/views/apps/tree/AppTree.svelte:252` `<Chip label={String(tree.badge.value)} title={tree.badge.tooltip} filled />`, a filled chip in an app tree view's header.
  - MISSED: `src/lib/ui/tabs/ActionStrip.svelte:54-63`, used in the headers of `AppTree.svelte:263` and `AppFrame.svelte:397`. An app action with no glyph and no picture is drawn `small={action.glyph === undefined && action.picture === undefined}` with `compact` and `bare` false: a labelled, bordered, filled 22 px text button (`.tool` plus `.tool.small`). The file is under `src/lib/ui/`, outside the write list.
  - Every other header control is `bare`, or `compact` with a glyph:
    - Memories :190, Pages :208, Leads :153, Linkedin :170
    - Workbenches Menu :192, SessionList :359 and :368, SessionDetail :53
    - Entry :271/:280/:289, Person Delete :239, Editor :234/:243, Projects :327/:338/:346
    - Merge :140/:148, Repositories :359-:386, References :246-:275, Search :225, Problems :230/:237, Map :199/:208
    - Apps :95, AppFrame :394 (`compact` with a glyph, so `.tool.compact`), AppTree :255
    - The wrappers' buttons: AddButton :18, SourceButton :18, ModeButtons :20/:27, AccountActions :21/:29, SessionTools :26/:37, TerminalActions :88/:95/:106/:123/:132/:141, DiffBar :62-:96, Controls :35/:46, FocusFilter :230
    - Toolbar's `more` (`Toolbar.svelte:194`, a header-action box)
  - Bare controls that draw a fill at rest while pressed or active:
    - Person Self (once it is made bare)
    - Projects New idea :332-333, full titles :342
    - ModeButtons (one of the two always pressed)
    - AccountActions add :25-26
    - Map link :204-205
    - SessionTools Lock :31-32
    - Files Follow and Pin :41-42, :52-53
    - Problems :241, DiffBar :93, FocusFilter :235
    - Editor Save :238 (`active` while dirty)
- Toolbar without `overflow` in a header: `RefactorPreview.svelte:86` and `Apps.svelte:94`. AppFrame's and AppTree's header snippets hold no Toolbar at all. Pane's rule says the header's actions sit "in a Toolbar that asks for `overflow`".

Findings:
- (a) The inventory misses AppTree's header Chip (`AppTree.svelte:252`) and ActionStrip's text button for an app action with no icon (`ActionStrip.svelte:54-63`, in the AppTree and AppFrame headers). The second is outside the write list, and moving it is a user-visible shape for app authors that the brief does not decide.
- (b) The premise on `website.tip()` returning `''` does not reproduce.
- (c) The tests-grep output differs from what the brief states.
- (d) The ToolButton line numbers are off by one, and the brief leaves out the pressed and active fill rules.
- (e) Focus is missed by the brief's grep, though its control already conforms.

## 4. Cases and checks

- Case 1 asks for "a server render of the component where the unit suite can render it". The suite can render a view to a string (`tests/views/sources/bar-actions.test.ts` imports `render` from `svelte/server`). But spec.md allows a builder only a case-run program in `.agents/scratch/` and no new test (no guarded entry covers it). The brief does not say which, or how Career's client context (the website store) is provided. It is vague, not forbidden.
- Case 2 does not hold on the tree: with no website settings the tooltip is the `career.website_no_folder` (or `_no_person`) sentence, not 'Write the website' (`website-store.test.ts:95`). Under the brief's own clause, the builder's first run will stop on it.
- Case 9 and the first-run instruction: "The builder's first task ... is the first run of every case above on the unchanged tree" makes the builder run `tests/checks/source/keys.test.ts` on the unchanged tree. spec.md "Token discipline" says "a test runs on the unchanged tree only when it is new or changed, once", and keys.test.ts is neither. That part of Case 9's first run clashes with the rules file.
- Verify item 5 runs only `keys.test.ts` and `size.test.ts`. spec.md says "A step whose change touches an entry's code runs that entry's test", and G140's Code line names `Career.svelte`. So the step must also run G140's tests, `tests/routes/sessions/website.test.ts` and `tests/state/sessions/source/website-store.test.ts` (the rows G140 names). The brief does not list them.
- Verify does not list `sh utils/unused-exports.sh` against a base, which spec.md "The principles" requires, "compare its lines with the base's, which the brief names". The brief names no base; on main the script prints 335 lines (`sh utils/unused-exports.sh | wc -l`). O198's brief names its 335 and O197's names a base file.
- The brief names no worktree path, port or base copy. spec.md says the brief names a base copy. This may be added at dispatch; I did not verify that.
- Cases that ask the builder to check a place the step does not change:
  - Case 8 (Projects with `ModeButtons`, Files with `header/Controls.svelte`, "unchanged").
  - Case 9 (keys.test.ts).
  - Case 3 reads `website.tip()` in `website.svelte.ts`, which the step does not change.
- Verify items 1 to 4, 6 and 7 are consistent with spec.md.

Findings:
- (a) Case 2 is wrong on the tree.
- (b) Case 9's first run on the unchanged tree conflicts with Token discipline.
- (c) G140's tests are missing from Verify.
- (d) The unused-exports base is not named.
- (e) Case 1's render method is vague.
- (f) Cases 3, 8 and 9 check places the step does not change.

## 5. The question

Each answer says whether the item could pass with the goal not reached.

- Case 1: no. `button.tool.compact`, no label text and the aria-label together require the icon-only variant; in the header `bare` gives 20 px with no border.
- Case 2: yes. Its input cannot occur, so it passes or fails on a stub. It checks no goal property the tree can produce.
- Case 3: no, for its part (the tooltip carries the tip sentence).
- Case 4: yes. "Self (bare, pressed when the person is self)" holds while the pressed Self draws `--accent-bg` at rest (`ToolButton.svelte:226-232`), against "no border or fill at rest". Whether a pressed toggle's fill counts as "at rest" is not decided.
- Case 5: no, for its part.
- Case 6: no.
- Case 7: no.
- Case 8: yes. It names two already-bare headers. All cases hold while AppTree's chip and an app action's text button stay in the header.
- Case 9: yes. It guards key readers, not the look.
- The step line's check, "in every view changed": yes, for three reasons.
  - A view the step does not change (AppTree, AppFrame) is never measured.
  - "at most 20 px high" fails under `--text-scale` above 1 for a correct header (`--header-action` is `calc(20px * scale)`).
  - Pressed toggles draw a fill at rest in Map, Projects, Files, Focus and others.
- Items 1, 3 and 4: no.
- Item 2: yes, through the pressed or active fill of Self (above).
- Item 5: yes. It is bounded by the builder's grep and the write list (`src/lib/views/` only). It can be done with ActionStrip's text button (`src/lib/ui/tabs/`) and AppTree's chip still in the header.
- Item 6: yes. "a sentence the step makes false" does not catch the already-false Pane sentence that Decision 1 reinterprets, nor require the Person comment line by name.
- Item 7: yes. It is a size rule that says nothing about the goal.

Findings: Cases 2, 4, 8 and 9, the step line's check, and items 2, 5, 6 and 7 can pass without the goal.

## 6. Implied inputs

Each line gives the input, whether "Cases" holds it, and the result it should have.

- A header control clipped into the Toolbar's overflow popover (a narrow Career, Collection or Person pane). `Toolbar.svelte:224-226` redraws the same children in the popover, outside the header, so `--bare-box` is unset and a bare button is `--tab-action` (22 px) with no words. Not in Cases. Expected: icon, tooltip and aria-label in the popover, 22 px, and the words reachable by hover and focus.
- A disabled bare button whose words now live only in the tooltip: Write the website while `off()` holds, Copy BibTeX with none shown, Apply and Discard with no preview. A disabled button takes no focus, and whether the Tooltip wrapper opens over a disabled button in Chrome is not verified. Not in Cases. Expected: the tooltip opens on hover over a disabled bare button, and the aria-label stays.
- A tooltip whose title is the empty string. `Tooltip.svelte:277` (`{#if text === ''}`) draws a plain wrapper. Self's `selfTip` is `''` only when `join.person` is null, where Self is not drawn. Write the website's `tip()` is never `''` (section 3). Not in Cases beyond Case 2, which is wrong. Expected: no header control has an empty tooltip.
- Keyboard focus and the accessible name of the new bare buttons. `aria-label` is the label when `iconOnly` (`ToolButton.svelte:58,97`), and the focus ring is `.tool:focus-visible` (:444). Case 1 holds the aria-label for Career only. Expected: Self, Copy BibTeX, Apply and Discard each carry their label as aria-label and show the tooltip on keyboard focus.
- A pressed or active bare toggle at rest (Self on the user's own person; ModeButtons always). Not in Cases as a look. Expected: the brief must say whether the `--accent-bg` fill of a pressed toggle is allowed at rest. The look's measurement of "no fill" fails on it otherwise.
- The Toolbar's `overflow` measuring narrower controls: more controls fit, and `shown` can become null where it was a number. Not in Cases. Expected: no `more` button when all fit, and the room still measured from `[data-toolbar-room]`.
- `--text-scale` above 1: the header is `calc(22px*scale)`, a bare action `calc(20px*scale)`. Not in Cases. Expected: the controls fit inside the header at every scale. The step line's "at most 20 px" holds only at scale 1.
- A terminal palette (`body.rice`): `.tool.bare` keeps its box under rice (:208-209, :483-493 exclude `.bare` from brackets), and `.tool.active` under rice draws no background (:473-476). Not in Cases. Expected: no brackets and no box on the new bare buttons under rice.
- A Person of another hub in a narrow pane: the chip goes into `.viewbar` (wraps, `max-height: var(--viewbar-max, 50%)`), and RootChip's `max-width: 50%` then reads against the bar. Not in Cases. Expected: the chip shows whole in the bar; the header holds only icon actions.
- A workspace with no primary hub: `hub !== primary()` holds for every person, and RootChip shows `own` when `primary()` is null (`RootChip.svelte:35`). Not in Cases. Expected: every Person shows a bar with its hub's chip.
- A Person whose RootChip renders nothing while the condition holds (`root === ''`). `.viewbar:empty` (`Pane.svelte:229`) hides an empty bar only if no whitespace node is rendered; this is not verified. Case 4 covers only the primary hub. Expected: no empty 12 px strip.
- An app tree view with a badge, and an app view or tree with a `view/title` action that has no icon. Not in Cases. Expected: under ruling 802 the chip and the text action leave the header, or the orchestrator rules that an app's badge or text action is exempt. Either way this is a user-visible decision the brief has not raised.
- RefactorPreview's Toolbar without `overflow` (`RefactorPreview.svelte:86`) and `Apps.svelte:94`. Not in Cases. Expected: the brief states whether a header Toolbar without `overflow` is brought to Pane's rule in this step.
- Under G140, the tip still names "the three paths and the command". Case 3 holds this. Expected: unchanged, and G140's tests run.

Findings: the overflow popover, disabled-button tooltips, pressed-toggle fills, text-scale, an empty viewbar, a workspace with no primary hub, and app badges and text actions are implied inputs that Cases do not hold.

## 7. ADRs

- `ls docs/adr` prints "ls: docs/adr: No such file or directory". `find . -path ./node_modules -prune -o -type d -iname adr -print` prints nothing. There is no ADR record. `.agents/plan.yaml:6` lists `standards: [.scratch/migration/agents/spec.md]`, and no glossary file is found.

Findings: none.

## 8. Dictated text

- The brief dictates no code, comment or catalog text for any file of the step.
- The one dictated line is the report's first line, `grep -n "Everything in the brief is done" .scratch/migration/agents/briefs/O199.md` -> `123:- The first line: anything NOT done, or "Everything in the brief is done".`. It holds: ASCII, and the same words spec.md "Report" prescribes.
- An ASCII check over the brief (`LC_ALL=C perl -ne 'print "$.:$_" if /[^\x20-\x7E\n]/' .../O199.md`) printed nothing. `grep -n -i "used to\|no longer\|previously\|as before\|still\b"` finds only `48: ... every catalog key still has a reader ...` in Case 9, which is brief text and not dictated file text.

Findings: none.

## Declined to judge

- The orchestrator's Chrome measurement on 8790 (Edit 60 by 26 px, Write the website 137 by 26 px at y = 38, background `rgb(31, 31, 31)`, border `1px solid rgb(43, 43, 43)`) cannot be rerun here: no request to 8790 and no browser were allowed. It is not verified by me.
- Whether a disabled button inside the Tooltip wrapper opens its tooltip in Chrome needs a page, and was not run.
- Whether `.viewbar:empty` matches a bar whose snippet renders RootChip with an empty root depends on Svelte's server and client output nodes, and was not run.
- Whether a pressed toggle's fill counts as "at rest" under ruling 802, and whether app badges and app text actions in a header are within ruling 802, are the orchestrator's or Axel's to rule.

Agent usage: a51ce33c01ac4f598, claude-opus-5-5, 208659 tokens, 54 tool uses, 7m 31s.

## Closed (the session's change to the brief for every finding above, made before the preparation commit)

- 1 (a) `Person.svelte:45-51`: named under "What is on the tree", and item 2 requires the comment rewritten to say where the chip is.
- 1 (b) the Pane sentence: item 7 now requires `Pane.svelte`'s head comment rewritten to say the header holds icon actions, icon toggles and icon segments among them, and that a chip, a text button, a search box, a select, and a segment or toggle of words go in the bar.
- 1 (c) and 4 (c) G140: named under "What is on the tree"; its two tests are added to verify 5.
- 2 and 3 (a) the app headers: the step line's part (3) names a chip and a text button among the controls moved to the bar, and ruling 802 names every view's header, so the brief takes them in: new item 5 moves the app tree's badge chip and an app's icon-less bar actions to the Pane's bar, keeps the icon actions and the More Actions list in the header, gives `ActionStrip` what a caller needs to draw one part, keeps every caller outside a header unchanged, and adds `ActionStrip.svelte`, `AppTree.svelte`, `AppFrame.svelte` and `Apps.svelte` to the paths; Cases 9, 10 and 11 hold it. Decision 3 records it.
- 3 (b) and 4 (a) `tip()`: the premise now says `tip()` never answers `''`, with `website-store.test.ts:95`; Case 2 now expects the `career.website_no_folder` sentence and a disabled button; the old Decision 3 (a fallback to the label) is dropped, and item 1 keeps `title={tip}`.
- 3 (c) the tests grep: replaced by the grep for visible text, with what it hits.
- 3 (d) ToolButton: the line numbers are corrected, and `.tool.bare`, the pressed fill and the active fill are named.
- 3 (e) the inventory: the command is now `grep -rnE "\{#snippet (toolbar|tools)\b" src/lib`, with Focus named.
- 4 (b) and 4 (f) Case 9 and Case 8: removed as cases; the key readers stay in verify 5, and the unchanged headers stay in item 6's report list. Case 3 now checks Career's `title` passing, which the step changes.
- 4 (d) the base: the base list `.agents/worktrees/migration-O199-base/unused-exports.txt` is named under "What is on the tree" and compared in new verify 7.
- 4 (e) Case 1: checked by reading the markup, the size and style at the look; no render.
- 5 and 6 the pressed fill: new Decision 2 reads "no fill at rest" as no fill while not pressed, active or hovered, since the fill shows the state; the look measures in that state; Case 4 states the pressed fill.
- 5 and 6 text scale: "Cases" now opens with the scale rule (22 s px header, 20 s px action).
- 6 the overflow popover: new Case 12. Disabled tooltips: new Case 13, checked at the look. Keyboard focus and aria-label: new Case 14. The terminal palette: new Case 15. A narrow Person of another hub: Case 5 now expects the chip drawn whole in the bar. No primary hub: new Case 6. An empty bar: item 2 passes the bar only when the chip draws something, and item 5 says a Pane with nothing for its bar passes no bar. Toolbar without `overflow`: items 4 and 5 make RefactorPreview's and Apps' header Toolbars ask for it.
