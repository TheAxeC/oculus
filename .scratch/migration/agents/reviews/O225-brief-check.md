# Brief check: O225 (a folded group head's marks inside the head's own button)

Read: `.scratch/migration/agents/briefs/O225.md` (whole), `plan.md` lines 1-10, 1923-1924 (O225 line and Step 0), 4087-4089 (Rulings "O224 screen list", "O224 head mark placement", "Open item 905"), 3298 ("Brief check scope"), `agents/spec.md` (whole, 109 lines), `.agents/plan.yaml`, `orchestrator-state.md` lines 1-60 and 209, and the tree on main at `c74660d0d` (`git log --oneline -3` prints `c74660d0d Stop O225 at /spec ...` as head). Nothing was edited.

## Names

Commands: `grep -rn "group\.mark" src`; `grep -rn --exclude=local.yml "group\.mark\b\|\.group-head \.mark\|group-head" src tests config docs README.md utils .scratch/migration/agents/guarded.md`; the same for `headOf`, `markOf\|markGlyph\|headTip`, `CrossGroup`, `<Disclosure`, and `cross-links\|CrossLinks\|Disclosure` over tests, utils, docs, README.md and guarded.md.

- `group.mark`: `grep -rn "group\.mark" src` prints two hits, both in a write path: `CrossLinks.svelte:107` (`return group.mark === null || isOpen(groupKey(group)) ? '' : group.lines.join('\n');`, inside `headTip`) and `CrossLinks.svelte:139`. The brief names only :139, and its decision 2 says `group.mark` "has one reader". Both are wrong; see Premises. The change has to rewrite `headTip` as well (for example to test `group.marks.length === 0`). The brief does not say so, although the tooltip is required to stay as O224 landed it.
- `.group-head` and `.group-head .mark`: hits only in `CrossLinks.svelte` (125, 180, 204, 273), which is a write path. Outside it: none.
- `headOf`: one hit in a write path that the brief does not list: the comment at `cross-links.ts:423-424` ("a group carries the mark of its head and its tooltip's lines (`headOf`)"). The change makes it false. The brief's "any other `grep -n "mark"` hit" covers it, but it is not listed by line. Every other `headOf` hit names a different function and none is made false: `server/content/latex/root.ts:73`, `server/git/git-diffs.ts:151`, `state/sessions/source/draft.ts:318` (and its importers `pages.ts:52`, `tab-state.ts:13`), `views/shared/changes/groups/GroupList.svelte:227`, `tests/server/git/deposit/reproduced.test.ts:57`, `tests/views/sources/repositories/open-version.test.ts:13`, `utils/migrations/convert-vscode-themes.ts:275`, `utils/diagrams/writes.mjs:543`, and `guarded.md:381`, which names draft.ts's `headOf`.
- `markOf`, `markGlyph`, `headTip`: the hits in CrossLinks are all in a write path. Every hit elsewhere is an unrelated function and none is made false: `terminal-marks.ts:35,58` (and `AgentPickers.svelte`, `TerminalTitle.svelte`, `RowFace.svelte`), `decorations.ts:60`, `present.svelte.ts:504`, `characters.ts:171`, `deposit/compare/checks.ts:434` (named at `guarded.md:497`), `OpenEditors.svelte:90`, `tests/checks/tree/duplication.test.ts:89`.
- `CrossGroup`: the only file outside the write paths is `src/lib/views/shared/card/record/RecordCard.svelte`, which imports the type (line 76) and passes `groups` (line 143). It never reads `.mark`, so the change does not make it false.
- `Disclosure` (an optional prop added): `grep -rn "<Disclosure" src` gives `RecordCounts.svelte:55, 64, 72`, `CrossLinks.svelte:130` and `History.svelte:305`. The four outside CrossLinks are self-closing and pass no children (read at `RecordCounts.svelte:55-77` and `History.svelte:305-310`), so they stay true. `Tooltip.svelte:277-282` ("a disclosure's head among them") stays true.
- Comments outside the write paths that describe the strip's marks: `ArchivalCard.svelte:7-9` ("each project and each folded group marked as every strip marks them") stays true.
- `tests/checks/tree/allow-styling.ts:24-33`: three HELD entries cite `CrossLinks.svelte:169` and `:163` in their `why` text. Those numbers are already stale: the `:global` rules sit at lines 236-248 today. The check reads only `.line` and `isReason(why, line)` (`boundaries.test.ts:476, 516-525`; `tests/fixtures/reason.ts:48-54`), so a line shift fails nothing. This is outside the write list and already stale at the base, so the step does not make it false.
- `guarded.md`, `docs/`, `README.md`: `grep -n "Disclosure\|cross-links\|CrossLinks" .scratch/migration/agents/guarded.md` returns exit 1. `grep -n "Disclosure\|cross-links\|CrossLinks\|CrossGroup" docs/HELP.md README.md` returns exit 1. `grep -rn "cross-links\|CrossLinks\|ui/tree/Disclosure\|cross-link" docs README.md config` prints nothing. The one hit under tests for "Disclosure" (`tests/server/machine/runs/recover/answers/geo/listing.body:12`, "HHS Vulnerability Disclosure") is unrelated.

## The step line

Each part of the plan's O225 line (`plan.md:1923`), with the part of "What to build" that serves it:

- "drawn inside the head's disclosure button before its count": paragraph 1, item 2 (the snippet drawn inside the button before the count) and item 3 (marks passed while folded).
- "which O224 draws loose after the disclosure's arrow": item 3 (the render after the button and the `.group-head .mark` rule go) and "Nothing is drawn after the button any more".
- "one mark per kind its folded projects carry, in the order blocked, waiting, parked": paragraph 1 and item 1 (`CrossGroup.marks`, each kind once).
- "each in its own colour (red warning, red clock, muted pause)": paragraph 1, paragraph 2 ("The mark colours stay") and item 3 ("keeps its own colour whatever `tone`"). Checked: `icons.yml:80` `waiting: clock`, `project.yml:161` `waiting_glyph: waiting`.
- "in the button's own glyph slot": item 2, the snippet prop being that slot.
- "with the room a project button gives its mark": item 2 (the button's 4 px gap, equal to `.member .mark { margin-inline-end: 4px }` at `CrossLinks.svelte:268`) and item 3 (the height taken back, the counterpart of the member's `margin-block: -1px`). The brief never says these are the project button's room. The mapping is implied.
- "so a folded head reads as one control ("[!] 21 in flight v")": paragraph 1's example, `[warning][pause] 21 in flight [arrow]`. The two differ. The line's own example shows one glyph for a group the brief says holds a blocked and a parked project, which the line's rule ("one mark per kind") and ruling 905 (a) both give as two glyphs. The brief follows the rule, not the example. No change is needed; the reviewer should not read the line's example as the expected output.
- "the head's tooltip, the mark's colours stay as O224 landed them": paragraph 2.
- "(ruling O224 head mark placement) (ruling 905)": both are reflected.

Parts of "What to build" with no part of the line: "An open group's head carries no mark", "A group with no marked project draws its button exactly as today" and "A member's mark ... stays". These keep O224's behaviour and add no requirement. None widens the line.

## Premises

Commands: `wc -l` on the three files; `cat -n CrossLinks.svelte`; `cat -n Disclosure.svelte`; `awk` line dumps of `cross-links.ts` 1-200 and 415-470; `cat -n Glyph.svelte`; the greps quoted under Names; `ls docs/adr`; `cat .agents/plan.yaml`.

- Line counts hold: `276 CrossLinks.svelte`, `517 cross-links.ts`, `97 Disclosure.svelte`.
- CrossLinks line references hold: group head 125-142, `headTip` 107, `markOf` 111-117, `markGlyph` 91-95, Disclosure call 130, render 139, member render 163, `.mark` and `.mark.muted` 254-262, `.member .mark` 267-270, `.group-head .mark` 272-275 (the comment is at 272, the rule at 273-275).
- cross-links.ts references: `headOf` 173-183 holds. The `CrossGroup` type runs 86-103 (`mark` at 90-94, `lines` at 95-98); the brief's "86-99" is approximate. The comments run 13-16, 90-93 and 169-172, against the brief's 13-15, 89-93 and 168-172. Close enough to find. The unlisted comment at 423-424 also describes the single mark.
- WRONG: "`grep -rn "group\.mark" src` finds only `CrossLinks.svelte:139`". The command prints `CrossLinks.svelte:107` and `CrossLinks.svelte:139`, so decision 2 ("`group.mark` has one reader") is wrong too. A builder would meet this at `npm run check`, but the brief's account of the tooltip's code is incomplete.
- Disclosure premises hold: the props (line 17-27), `inline-flex` with `gap: 4px` (52-54), the 11 px line (66) and the marker's `margin: calc(-3px * var(--text-scale, 1)) 0` (84).
- SLIGHTLY WRONG: "under `body.rice` it has no padding, border or background". `Disclosure.svelte:92-96` sets `padding: 1px 0; border: 0; background: none;`, so there is 1 px of vertical padding. C9 repeats the claim ("no padding, border or background").
- Callers hold: `RecordCounts.svelte:55,64,72`, `History.svelte:305`, `CrossLinks.svelte:130`.
- Glyph premise holds: `aria-hidden="true"` at `Glyph.svelte:50` and `:52`.
- The "no test, no guarded entry, no docs" premises hold: `grep -rln "cross-links\|CrossLinks\|Disclosure" tests --include='*.test.ts'` returns exit 1 with no output; the guarded.md and docs greps are quoted under Names.
- The glossary premise holds: `.agents/plan.yaml` has `standards: [../.scratch/migration/agents/spec.md]`.
- Not in the brief, though spec requires it: spec.md "Where you work" says the brief names the worktree and a base copy, and the unused-exports rule compares against "the base's, which the brief names". O224's brief had these (`O224.md:14`, the base copy `.agents/worktrees/O224-base/` with `unused-exports.txt`). O225's brief names no worktree, no base copy and no unused-exports baseline (`grep -n -i "worktree\|base copy\|unused-exports" O225.md` prints only "Run from the root of the worktree" and the report path).
- Not in the rules file: "each output piped through the filter the rules file names" (Verify, brief line 93). `grep -n -i "filter\|pipe" .scratch/migration/agents/spec.md` prints nothing, so the rules file names no filter.
- Not in the rules file: Verify item 4 asks for "the standards pages' rules on sentence length". The only standards page is spec.md, and `grep -n -i "sentence\|length" spec.md` gives no sentence-length rule (lines 13, 45 and 74 only).
- Not in the rules file: "These cases are a drawing whose failure loses no work ... so under `spec.md`'s test rule no test is kept". spec.md's test rule (line 60) is "A test exists only as the test of one entry of `agents/guarded.md`". The conclusion (no test) holds, since no guarded entry names these files, but the reason given is not spec.md's rule.
- ASCII gate: spec's gate command runs `find src tests bin config`, and `ls -d bin` prints "No such file or directory". Run literally, the gate prints a `find` error on stderr. The brief's "as that page gives it printing nothing" over "the three files" does not say whether it runs over the whole tree or the three files.

## Cases and checks

- No screen list. spec.md line 70 says: "A step that changes a view is prepared only after Axel's yes on its screen list ... The brief carries the list word for word, the builder builds exactly that list". O225 changes the project strip's folded head. `grep -n -i "screen list" agents/briefs/O225.md` returns exit 1, and the Rulings hold "O224 screen list" (`plan.md:4087`) but no O225 screen list. Rulings "O224 head mark placement" and 905 settle what is drawn, but neither is a screen list Axel said yes to. This is a stop before dispatch, not a brief edit.
- A builder may not run a page, so the cases section clashes with the rules file. Brief line 55 allows "a measurement on a scratch server the builder starts from its worktree on a free port". spec.md line 72 says: "A builder runs no page: it starts no scratch oculus for a browser and drives no headless browser, whatever a brief says. A case that only a page shows is checked by reading and by the unit-level runs that reach it, and its row in the report names the look on landing as its proof". Line 75 says a behaviour that needs a DOM (a press, a focus, an effect) "is seen at the look on landing". The cases affected:
  - C8: `getBoundingClientRect` heights in two themes.
  - C11: a press, and `document.activeElement`.
  - The colour and "one pill" parts of C1, C2, C4 and C9.
  - The "draw as today" part of C10.

  Brief line 55 ("each is checked by a run the report quotes") and the "first run on the unchanged tree" for these cases contradict spec lines 72 and 75. The case text should send these rows to the look on landing. That corrects the brief inside the step and does not widen it.
- C1 runs on Axel's own data (his person card, his "21 in flight" group, Missal, Scotoma). Brief line 55 says "never Axel's server on 8790, never his data". The builder cannot run C1 as written. At the builder's level it can only be a synthetic copy (the case-run program with a snapshot of a blocked-and-waiting member and a parked member). As written, C1 itself is a look-on-landing case.
- C9's "theme's bare button (no padding, border or background)" mis-states the rice rule (`padding: 1px 0`, `Disclosure.svelte:93`).
- No case asks the builder to check, quote or explain a place the step does not change. C10 checks `RecordCounts.svelte` and `History.svelte`, which are not edited, but it checks them because the edited primitive draws them, which is legitimate.
- A trap in Verify item 2: `grep -rn "group\.mark\b\|\.group-head \.mark" src` must print nothing. Item 3, though, needs a rule giving the head's marks `margin-block: calc(-3px * ...)`, and the natural selector for that is `.group-head .mark`, which the grep forbids. The builder needs another selector (a class of its own on the head's marks). The brief does not say so, and a correct build written the obvious way fails the grep.

## The question

Each check asked: could it pass without the goal being reached?

- C1: yes at the builder's level. A string render shows the two glyph spans inside `<button>` in order, but colour and "reads as one control" show only on a page. Only the look settles it.
- C2, C3, C4, C5: no. A string render of the snapshot shows the glyph names inside the button, in order and once each. C3's "any member order" needs at least two orders to be run, and the case says so ("in any member order") without naming the orders.
- C6: no for the mark. It does not say that the open head's tooltip stays empty (O224's behaviour kept). A build that drops the marks but keeps a tooltip on an open head would pass C6.
- C7: no, if the run compares the head's markup with the base's byte for byte. If it only checks "no mark", an empty wrapper span would pass. The case's own words ("no empty element added before the count") close this.
- C8: no, but it is DOM-only and goes to the look (above). It is measured at text scale 1 only. A margin written in fixed px rather than scaled would pass C8 and fail at another text scale.
- C9: yes in part. A string render under `glyphMode` ascii can show `/!\` and `||` inside the button, but the bare look is page-only.
- C10: no, if it compares the markup of the four other `<Disclosure` calls with the base.
- C11: no, but it is DOM-only and goes to the look.
- C12: yes. Glyph is `aria-hidden` whatever the step does, so C12 passes even if the marks were drawn outside the button. It guards the accessible name and says nothing about placement.
- The step line: it names no check of its own. The gate for "reads as one control" is the look.
- What to build, item 1 (`marks`): yes. See Implied inputs, first entry. "Builds that list from its members' marks" and "the muted parked glyph when any project is parked" give different answers for a project that carries two kinds, and item 1 passes under either reading.
- Item 2 (snippet prop): no, given "each element the snippet draws is a child of the button's flex row" and C7.
- Item 3: yes for Verify item 2's grep. Removing the old selector proves nothing about placing the marks inside the button, but C1-C5 cover placement.

## Implied inputs

1. A project that carries two kinds, for example a `blocked` chip and a `parked` chip, or `waiting-on:` and a `parked` chip, alone in a folded group. The brief gives two answers:
   - Item 1 builds the list "from its members' marks". `memberOf` (`cross-links.ts:150-157`) gives each project one mark, the first of blocked, waiting, parked, so the head shows only the warning (or only the clock).
   - Paragraph 1 says "the muted parked glyph when any project is parked", which gives the warning and the pause.

   Ruling 905's reason ("the head uses the same three marks as the buttons") supports reading by members' marks. Expected result under that reading: one glyph, the member's own mark, with the tooltip line naming both states. No hub project carries two of these kinds today (`grep chips:` over the hub manifests: Cirrhosis iDT, Faithful-Interp, HCCNet FL Sweden and Missal carry `blocked`, Scotoma carries `parked`). Missal, though, is blocked and waiting (`game-engine/.oculus/project.yml:9 waiting-on: [cathedra]`), and C1 gives it the warning only, which matches the members'-marks reading. A wrong answer would show different glyphs on a head than on its members' buttons. The fix is one sentence correcting paragraph 1 to "when any project's own mark is parked", inside the step.
2. A stage group of the Archival card (`ArchivalCard.svelte:45-58`, `oneOpen`) whose members are marked. Its head draws the stage glyph outside and before the button (`CrossLinks.svelte:126-128`), then the button with the marks. Expected: stage glyph, then the pill `[marks] count label arrow`. Under `oneOpen`, opening one group closes the other, which shows its marks again while the focus stays on the pressed head. No archival project on the hub carries a mark today (the loop over `stage: stopped|failed` manifests printed nothing). No case covers it. The cost: the head is drawn in a shape no case checked, with two glyphs side by side across the pill's edge (the `failed` stage glyph is `cross_box`, `vocab.yml:77`).
3. A long label, or a narrow card. The Disclosure is `white-space: nowrap` with no cut (`Disclosure.svelte:68`). Today the mark is its own flex item, which can wrap. Inside the button, up to three 16 px glyphs plus 4 px gaps (about 60 px times the text scale) join the one unbreakable item, so a marked head in a narrow card can run past the card's edge where the loose mark would have wrapped. Expected: the head stays inside the card. No case covers it. The cost: a visible overflow on the Pillars or person cards in a narrow pane.
4. The text scale above 1. The height is taken back with `calc(-3px * var(--text-scale, 1))`, but C8 is measured at scale 1 only. Expected: at a text scale such as 1.25, a marked head is as high as an unmarked one.
5. A group that changes from marked to unmarked (or back) while folded and focused, through a snapshot push. The snippet prop goes from given to none inside the same button. Expected: the same button element, focus kept, the height unchanged, the tooltip emptied (`Tooltip.svelte:277-282` keeps the wrapper). No case covers it. The cost: the focus loss O224 fixed at landing (B-r1) could return through a conditional placed on the element rather than on the prop.
6. A member whose chips are read under another hub's words (`recordWords`, `cross-links.ts:440`). The head is built from the members' marks, so it inherits `memberOf`'s reading, which the step leaves unchanged. No new risk. A case is optional.
7. A toned head (a category colour) with a red and a muted mark. Item 3 covers it ("keeps its own colour whatever `tone`"), and C1's "21 in flight" is a toned row. Covered.

Items 2-5 are cases beyond the brief's list. Under the ruling "Brief check scope" (`plan.md:3298`), adding a case beyond the step's line is Axel's call, as an open item. Item 1 corrects the brief inside the line.

## ADRs

`ls docs/adr` prints "No such file or directory". `grep -n "adr" .agents/plan.yaml` returns exit 1. No ADR touches the step, which matches the brief's "No ADR touches this step".

## Dictated text

The brief dictates no comment, catalog line or other text for the builder to write word for word. It quotes three expected outputs:

- `grep -n '\[warning\]' O225.md` gives line 21: `[warning][pause] 21 in flight [arrow]`. Holds: it is ASCII, and the bracketed names stand for glyphs. It differs from the step line's `"[!] 21 in flight v"`, as covered under "The step line".
- `grep -n '"Missal' O225.md` gives line 33: "Missal: blocked (external), waiting on Cathedra". Holds: it comes from `strip_head_line: '{0}: {1}'` and `strip_join: ', '` (`config/text/views/boards/project.yml:154-155`), `waiting_names: waiting on {0}` (:162), and the chip label "blocked (external)" (`vocab.yml:95`). The name "Cathedra" was not re-resolved here; it is the name the O224 landing recorded (`plan.md:1922`).
- `grep -n '"Scotoma' O225.md` gives line 33: "Scotoma: parked (not being worked)". Holds: the label is at `vocab.yml:96`.

`LC_ALL=C grep -n '[^ -~]' O225.md` returns exit 1, so the brief is ASCII.

## Declined to judge

- Whether two or three 16 px glyphs at the start of an 11 px pill read well beside the count. That is a look judgement for Axel at landing.
- Whether `-3px` times the scale is the exact take-back for a glyph inside the Disclosure's line under every theme. It needs a page, which a brief check does not run.
- Whether the "21 in flight" count is still 21 on the hub today. It was not run; it is the figure the O224 landing recorded.
- Whether the owed looks in `agents/reviews/owed-looks.md` "To take" are all taken. Each entry reads "Taken on ...", but they were not checked one by one, since this is outside the brief.

Usage: ad713506bc377ac9f, claude-opus-5-5, 168810 tokens, 44 tool uses, 5 min 0 s

## Closed

- Names, `group.mark` at `CrossLinks.svelte:107`: the premise now names both readers (`headTip` at 107 and the render at 139), item 3 says `headTip` reads `group.marks`, and decision 2 names both readers.
- Names, the comment at `cross-links.ts:423-424`: item 1 lists it with 13-16, 90-93 and 169-172.
- Premises, `CrossGroup` at 86-103 and the comment ranges: corrected in "What is on the tree".
- Premises, the rice rule: now quoted as `padding: 1px 0; border: 0; background: none` (lines 92-96); the case on the bare button moved to the look.
- Premises, no worktree, base copy or unused-exports baseline: a section "Where you work" names `.agents/worktrees/migration-O225`, the base copy `.agents/worktrees/O225-base/` and its `unused-exports.txt`, and Verify item 1 compares `sh utils/unused-exports.sh` with it.
- Premises, a filter the rules file does not name: the words dropped from "Verify before you report".
- Premises, a sentence-length rule the standards do not hold: Verify item 4 now reads each new comment against `spec.md`'s rules on comments.
- Premises, the test rule's reason: the cases paragraph now gives `spec.md`'s rule (a test only for an entry of `agents/guarded.md`, and none names these files).
- Premises, the ASCII gate's scope: Verify item 1 runs it over the three files in place of its `find`.
- Cases, no screen list: the brief now carries "The screen, as Axel ruled it", the folded head part by part in the words of Axel's two rulings on it ("O224 head mark placement", and open item 905 ruled (a), which described each part of the head and was chosen by him). No other visible part changes.
- Cases, a builder runs no page: the scratch-server allowance is removed; the cases a page alone shows (colours, one pill, heights in two themes and two text scales, the head in a narrow card, the bare terminal-theme button, the other callers' drawing, the press and the focus) are named as the look on landing; the builder checks the markup by a string render and C11 by a client-runtime run.
- Cases, C1 on Axel's data: C1 is now a synthetic strip of the same shape; the "21 in flight" group is seen at the look.
- Cases, the Verify item 2 grep trap: item 3 now says the head's marks carry a class of their own, not `.group-head .mark`.
- The question, C3's member orders: C3 names two orders. C6: now also asks for the empty tooltip on an open head. C7: now byte for byte against the base. The text scale: the look measures at 1 and 1.25, and item 3 says every text scale.
- Implied inputs 1, a project with two kinds: paragraph 1, item 1 and decision 3 read the head from each project's own mark, as its own button shows it.
- Implied inputs 2, a stage group of the Archive card: C10, and a paragraph of "What to build" keeps the stage glyph before the button. Implied inputs 3, a narrow card: "What to build" requires the head to stay inside its card, seen at the look. Implied inputs 4, the text scale: as above. Implied inputs 5, marks changing while folded: item 2 requires the same button element, and C11 runs it. These four check the step's own change of the head under inputs its code meets (a regression the move into a no-wrap button could cause, and O224's focus fix kept), so they correct the brief inside the step's line rather than widen it.
