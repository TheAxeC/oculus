Refutation of O224 (worktree /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O224, base 78ea07c90). Nothing in the worktree was changed by me; `git status --short` shows the same 24 modified paths plus the builder's report, and nothing else.

Summary: one Spec finding goes against the approved screen list. Each project's mark is drawn beside its button, outside the button's border, not on it (S1). The model is correct for every case. The two timed-out tests stay unjudged, as they were for the builder.

VERIFICATION LINES (verbatim, from the worktree root)

1. `nice -n 10 npx prettier --check $(16 changed non-diagram files)`:
```
Checking formatting...
All matched files use Prettier code style!
prettier exit 0
```
2. `nice -n 10 npx eslint <the 11 changed .ts/.svelte files>`: no output, `eslint exit 0`.
3. ASCII gate of spec.md over `src tests config` (the worktree has no `bin/`, `ls bin` prints `ls: bin: No such file or directory`): perl printed nothing, `ascii exit 0`.
4. `nice -n 10 npm run check`:
```
1797415267339 COMPLETED 4801 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
```
5. Test list. It is the test files of G12, G13 and G126 as guarded.md:201-203 and 270-276 name them, plus `glyph-config.test.ts`, `boundaries.test.ts` and `grep -rln "cross-links\|CrossLinks\|glyphs.yml\|icons.yml\|vocab" tests --include='*.test.ts'`. That is 83 files, the same count as the builder's. Run with `env -u TMPDIR nice -n 10 npx vitest run <83 files> --maxWorkers=4 --reporter=dot`.
   - First run (load average about 12):
```
 Test Files  4 failed | 79 passed (83)
      Tests  4 failed | 1598 passed | 9 skipped (1611)
```
     All four failures were `Error: Test timed out in 5000ms.`. They include `tests/checks/source/catalog-file-keys.test.ts`, `tests/checks/source/history.test.ts` and `tests/data/snapshot/rename.test.ts` 'leaves the primary's local.yml as it is when the primary holds amir too (case 24)'. The name of the fourth was cut from my output.
   - Second run, same command:
```
 FAIL  |unit| tests/checks/source/catalog-file-keys.test.ts > catalog file keys > has a reader for every top-level key of every catalog file
Error: Test timed out in 5000ms.
 FAIL  |unit| tests/checks/source/history.test.ts > no history in code > names no package id, date or session in any comment
Error: Test timed out in 5000ms.
 Test Files  2 failed | 81 passed (83)
      Tests  2 failed | 1600 passed | 9 skipped (1611)
```
   - The two timed-out files rerun alone once, `env -u TMPDIR nice -n 10 npx vitest run tests/checks/source/catalog-file-keys.test.ts tests/checks/source/history.test.ts --maxWorkers=4 --reporter=verbose`:
```
 <multiplication sign> |unit| tests/checks/source/catalog-file-keys.test.ts > catalog file keys > has a reader for every top-level key of every catalog file 7084ms
   <rightwards arrow> Test timed out in 5000ms.
 <multiplication sign> |unit| tests/checks/source/history.test.ts > no history in code > names no package id, date or session in any comment 8162ms
   <rightwards arrow> Test timed out in 5000ms.
 Test Files  2 failed (2)
      Tests  2 failed | 5 passed (7)
```
     These are reported under "Declined to judge".
6. Brief check 2, `grep -rn "\.warn\b\|warn:" src/lib/state/boards/structure src/lib/views/shared/links`: no output, `exit 1`.
7. `nice -n 10 sh utils/unused-exports.sh` then `diff ../O224-base/unused-exports.txt <output>`: `exit 0`, `diff exit 0` (330 lines, no line added).
8. History-word grep over the added lines (`git diff 78ea07c90 -U0 -- src tests config | grep '^+' | grep -i -E "\bbefore\b|used to|no longer|\bstill\b|..."`) gives the builder's 4 hits, each positional ("drawn before its name", "none before the first snapshot", "glyph before its name", "before its groups"). The package-id and date grep prints nothing, `exit 1`.
9. Builder's case-run program, rerun. The builder's program was removed. I rewrote it from the source quoted in the report, at /private/tmp/claude-502/s/422489677454/scratchpad/refute-O224/run/o224.case.ts, with its own vitest config (vite-plugin-svelte only, root in the scratchpad). I added a reversed input order for C4, a hub chip carrying both flags, and `stripNames(null)`. Its output:
```
C1: [{"mark":"blocked","lines":["HCCNet FL Sweden: blocked (external), waiting on Mattias Ekstedt"],"members":[["HCCNet FL Sweden","blocked",["blocked (external)","waiting on Mattias Ekstedt"]]]}]
C2: [{"mark":"blocked","lines":["waits: waiting on Amir"],"members":[["waits","waiting",["waiting on Amir"]]]}]
C3: [{"mark":"parked","lines":["rests: parked (not being worked)"],"members":[["rests","parked",["parked (not being worked)"]]]}]
C4: [{"mark":"blocked","lines":["a: blocked (external)","b: parked (not being worked)"],...}]
C4-rev-order-input: [{"mark":"blocked","lines":["a: blocked (external)","b: parked (not being worked)"],...}]
C5: [{"mark":null,"lines":[],"members":[["p1",null,[]],["p2",null,[]]]}]
C6: [{"mark":"blocked","lines":["n: waiting on a reviewer, Mattias Ekstedt"],"members":[["n","waiting",["waiting on a reviewer, Mattias Ekstedt"]]]}]
C7: [{"mark":null,"lines":[],"members":[["rests",null,[]]]}]
C8: [{"mark":"blocked","lines":["s1: blocked (external)","s2: parked (not being worked)"],...}]
C9: {"warn":"/!\\","waiting":"(w)","parked":"||",...}
C10 person: [[{"mark":"blocked","lines":["led: waiting on Mattias Ekstedt"],"members":[["led","waiting",["waiting on Mattias Ekstedt"]]]}]]
C10 funding: [{"mark":"blocked","lines":["funded: waiting on Mattias Ekstedt"],"members":[["funded","waiting",["waiting on Mattias Ekstedt"]]]}]
C11: [{"mark":"blocked","lines":["all: blocked (external), waiting on Mattias Ekstedt, parked (not being worked)"],...}]
C12: [{"mark":null,"lines":[],"members":[["blank",null,[]]]}]
C13: [{"mark":"blocked","lines":["Self: waiting on Self"],"members":[["Self","waiting",["waiting on Self"]]]}]
C14: [{"mark":"blocked","lines":["x: blocked (external)","x: held up (lab)"],...}]
C15: [{"mark":"parked","lines":["holds: on hold"],"members":[["holds","parked",["on hold"]]]}]
C15b both flags: [{"mark":"blocked","lines":["both: both words"],"members":[["both","blocked",["both words"]]]}]
C16: [{"mark":"blocked","lines":["lone: blocked (external)"],...}]
C17 row: {"label":"parked (not being worked)","icon":"black","parked":true}
C17 shape: "read"
C17 findings: []
C18: ["key","label","icon","blocked","parked"]
names-none: {"people":{},"projects":{}}
 Test Files  1 passed (1)
```
   This reproduces every line the builder reports for the step's tree. The lines shortened with "..." here repeat the member arrays already shown in the `lines` values.
10. Diagrams. I read the `docs/diagrams/layers.dot` diff: "state to data" 606 to 608 (cross-links.ts adds the imports of guards.ts and project-facts.ts) and "views to state" 1693 to 1694 (ArchivalCard.svelte adds `useState`). I also checked one `writes.dot` hunk: the `vocab.ts` lines shift by 3, and `vocab.ts:214` and `:394` are `colour.optional(` as the diagram says. Both agree with the source.
11. `ls docs/adr`: "No such file or directory". No ADR governs a changed file.

ITEM VERDICTS (What to build)

- Vocabulary (`parked: true`, comment at 91-93): holds.
- Shape (`chipWord.parked`, sentences at 195, 201, 447): holds.
- Settings field row (`parked` toggle, "its flags"): holds.
- Glyph `parked` "||" / icon `pause`, after `waiting` in both catalogs: holds.
- Model of the strip (`memberOf`, `headOf`, precedence, states order, `stageGroup` marks, comments at 245/296): holds.
- Names of `waiting-on:` as a required argument through every caller: holds. `recordRow` keeps its signature and builds the names from the snapshot it already takes; the brief's wording is conditional, so this is acceptable.
- The drawing (`CrossLinks.svelte`): violated, finding S1. The head part follows the brief; see B1.
- Catalog words ("waiting on {0}", "<name>: <states>"): holds. The extra key `waiting_join` and the key names are minor, see St3.

Screen list (special weight):
1. Head mark only while folded, red or muted, tooltip one line per marked project: holds as built to the brief's letter (Disclosure `title`). B1 covers the tooltip being a native title and the mark itself carrying no tooltip.
2. Each project's button with one mark before its name: partial, S1.
3. The button's tooltip, every state one per line: holds (`memberTip` joins the name and the states with "\n"; the Tooltip primitive draws it pre-line).
4. Nothing else changes: holds. The head mark's change from amber to red is the change item 1 asks for.

CASE VERDICTS

- C1: partial (S1). The model and both tooltips are met; the project's mark is beside its button, not on it.
- C2: partial (S1). Same reason ("the red waiting icon on its button").
- C3: partial (S1). Same reason ("the muted pause icon on its button").
- C4: met.
- C5: met.
- C6: met.
- C7: met.
- C8: met by the model. `oneOpen` is met by reading `{#if !isOpen(groupKey(group))}` per group (CrossLinks.svelte:131). The drawing is left to the look.
- C9: met (catalog read). The drawing is left to the look.
- C10: met by the model, through `roleLinks` and `crossLinks`. The drawn strip is left to the look.
- C11: met.
- C12: met.
- C13: met.
- C14: met.
- C15: met.
- C16: met.
- C17: met.
- C18: met for the options file. The drawn toggle is not verifiable without the look.

SPEC

S1. The project's mark is drawn outside its button, not on it. Place: src/lib/views/shared/links/CrossLinks.svelte:143-155.
```
<span class="member">
    {@render markOf(member.mark)}
    <ToolButton
        small
        label={member.label}
        title={memberTip(member)}
```
- What is wrong: ruling 904 (b) reads "the mark on the project's own button", the step line reads "marks on the project's own button", and screen list item 2 reads "Each project's button: its name as now, with one mark before it". The mark is a sibling span 6 px to the left of the small button's bordered box (`.tool` has `border: 1px solid var(--line)`, ToolButton.svelte).
- Failure scenario: a reader hovers the red icon and sees no tooltip, and pressing the icon opens nothing. Only the box to its right responds.
- An in-scope fix exists. ToolButton draws `children` inside its label span (ToolFace.svelte, `<span class="label">{@render children()}</span>`). Passing `{@render markOf(member.mark)}{member.label}` as the button's children puts the mark inside the button. The strip's own scoped `.mark` rule colours it, with no `:global` rule, and `label` stays the accessible name.
- The sentence at src/lib/state/boards/structure/cross-links.ts:14-15 ("which the strip draws on the project's button") is false while the mark sits outside the button.

S2. An unapproved script wrote a file. The builder's report says "The config file was first written by a shell heredoc and then overwritten with the Write tool." A shell redirect that writes a file is a script (spec.md:68), and the brief says "No script is written for this step". It is disclosed, the file was in `.agents/scratch/` and is gone, and it is not in the diff. Low severity.

No other Spec finding. Every premise of "What is on the tree" that I checked reproduces at the base:
- CrossLinks.svelte has 207 lines, cross-links.ts 395 and ProjectCard.svelte 510.
- `type CrossMember = { id: string; label: string; stage: string };` is at line 25.
- `group.warn ||= anyWord(...)` is at line 326.
- vocab.yml lines 91-99 are as the brief quotes them.
- The project card folder holds 8 items.

There is no new dependency, and every case has a first run in the report.

PROOF

P1. A changed test has no failing line quoted on the unchanged tree. Place: tests/checks/config/config-folder.test.ts:616-619.
```
-        expect(keys).toHaveLength(36);
+        expect(keys).toHaveLength(37);
```
- spec.md:71 requires the failing line on the unchanged tree. The report says "This is not verified by a run."
- By reading, the base `chipWord` has one non-drawn key (`blocked`), so the base gives 36 and the new assertion fails there. The test is sound; only the required quote is missing.
- The change records an exact count for a new key. It is not a loosening.

No other Proof finding:
- No test asserts a defect, and no threshold or predicate was widened.
- `tests/checks/tree/allow-styling.ts` is unchanged.
- The new style rules `.mark`, `.mark.muted` and `.member { flex-wrap: nowrap }` reach no primitive through `:global`, so the allow list does not cover them and needs no entry. The HELD `why` lines at allow-styling.ts:24-33 cite CrossLinks.svelte:169 and :163, which were already stale at the base (190/196); only `.line` is compared (boundaries.test.ts:476, 523-525).
- Every count and path the report gives is reproduced: the case lines, 83 test files, unused exports with no line added, and 4 history hits.

STANDARDS

St1. Comments the step edited are not rewrapped as whole paragraphs at 100 columns (spec.md:45). Places, all in src/lib/state/boards/structure/cross-links.ts:
- Lines 10 and 16 in the head paragraph. Line 16 ends at 82 columns with "required argument", and the next word "(`StripNames`)," fits; line 10 ends at 87 and "(`wordsOf`)." fits.
- Lines 306-307 in the `roleLinks` doc. They end at "none" and "and a role", and the next words "of" and "with" fit at 100.
- Line 427 in the `groupProjects` doc. It ends at "and a", and "group" fits at 100.

The tree's comments run to exactly 100 columns often: 3645 such lines, counted by `grep -rhE "^\s*(//|\*)" src --include='*.ts' | awk 'length($0)==100' | wc -l`.

St2. A rule is written twice (spec.md:91, DRY). Place: cross-links.ts:126-130.
```
function chipWords(words: Record<string, unknown>, chip: string): string {
    const rows = byKey(words, 'chips');
    return vocabWords(isMap(rows) ? byKey(rows, chip) : undefined, chip);
}
```
- This repeats `listedWords(words, list, word)` at src/lib/data/shapes/project-facts.ts:108-111, which is private there.
- Failure scenario: a change to how a vocabulary word's label is read is made in one copy and not the other.
- The report quotes no reuse grep for the helpers it adds (`stripNames`, `StripNames`, `StripMark`, `flaggedChips`, `chipWords`, `memberOf`, `headOf`), as spec.md:91 asks. It also quotes no grep of the changed signatures (`groupProjects`, `stageGroup`, `crossLinks`, `roleLinks`, `stripProjects`, `drawnProjects`) across src, tests, config, docs and README (spec.md:74). My grep of those names finds every caller updated and no test calling them.

St3. Two catalog key names say "waiting" for text that is not about waiting. Place: config/text/views/boards/project.yml:160-161.
```
+            waiting_head_line: '{0}: {1}'
+            waiting_join: ', '
```
- `waiting_head_line` builds every marked member's head line, including a blocked-only or parked-only one ("rests: parked (not being worked)").
- `waiting_join` joins the chip states as well as the names.
- Failure scenario: a reader of the catalog takes the keys to apply only to the waiting state. Low severity, a naming defect.

Searches that found nothing:
- No non-ASCII.
- No history in the added comments.
- Size limits are held: cross-links.ts 521 lines (cap 880), ProjectCard.svelte 511 (cap 520), CrossLinks.svelte 254.
- Colours come from tokens (`--c-red-txt`, the tone a red Tag uses at Tag.svelte:69; `--muted-txt`).
- Grepping `warn`, `parked`, "flags the group", "one flag" and "project strip" across docs/, README.md, src and config found no other sentence made false, apart from cross-links.ts:14-15 under S1. `docs/HELP.md:102`, `docs/data-map.md:423` and `docs/templates.md:651` are still true.

BEHAVIOUR

B1. The head's tooltip is a native `title`, and the head mark carries none. Place: CrossLinks.svelte:128 (`title={headTip(group)}`) with Disclosure.svelte:36 (`{title}` on the button).
- What the brief asked: the brief prescribes "carried on the `Disclosure`'s `title` so a keyboard reaches it".
- The brief's reason does not hold: a native title is not shown on keyboard focus. The member buttons' tooltips are the Tooltip primitive's bubble, which shows on keyboard focus (Tooltip.svelte:29-33).
- Failure scenario 1: a keyboard user tabs to a folded marked group and sees nothing.
- Failure scenario 2: a mouse user hovers the red icon after the count and sees nothing, because the icon is a sibling span outside the Disclosure. Only the pill shows the browser's plain tooltip, which looks unlike every other tooltip of the strip.
- The builder names this as a sharp edge and followed the brief's letter, so this is the orchestrator's call, not a builder defect.
- Option within the step's paths: wrap the head's Disclosure and its mark in `$lib/ui/menu/Tooltip.svelte` with `text={headTip(group) ?? ''}`. Views already import it, for example views/shared/card/RootChip.svelte. This gives the styled bubble, shown on focus and over the mark, and departs from the brief's literal "on the Disclosure's title".

The report's before and after section is otherwise complete. It covers the head's change from amber to red, the head unmarked while open, the newly red head for a waiting-only group, the Archival card's marks, the Settings toggle, the hub `parked: true` now read, and the new glyph name. On the builder's open point: the member's states do reach a screen reader. Tooltip.svelte:35-37 and 262-269 set `aria-describedby` to a hidden copy of the text.

DECLINED TO JUDGE

- `tests/checks/source/catalog-file-keys.test.ts` 'has a reader for every top-level key of every catalog file' and `tests/checks/source/history.test.ts` 'names no package id, date or session in any comment'. Both timed out in the 83-file run and again run alone (7084 ms and 8162 ms against the 5000 ms limit, load average 9.97 to 12.03). By reading, the step adds no top-level catalog key; it adds `chips.parked.parked`, `glyphs.parked`, `icons.parked` and three `project.card.*` keys. My grep of the added lines finds no package id or date. Their verdict waits for `npm run test:quick` at landing.
- `tests/data/snapshot/rename.test.ts` (case 24) timed out in my first run and passed in the second. The step does not touch it.
- The drawn parts (C9's glyphs on screen, C10's drawn strip, C18's toggle, colours, focus) need the look on landing.

Agent usage: af7e51f1bebc9c83d, claude-opus-5-5, 224873 tokens, 72 tool uses, 13 min.

Repair round 1, refuted

Reviewer of O224, repair round 1. Worktree /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O224, base 78ea07c90. I edited nothing in the worktree. `git status --short` lists 27 lines: the 25 modified paths (the 24 of `files.txt` plus `src/lib/data/shapes/project-facts.ts`) and the two untracked ledger files. My case programs are under /private/tmp/claude-502/s/422489677454/scratchpad/refute-O224-r1/.

Summary: S1, St1, St2, St3 and P1 are closed, and so is S2's original file. The B1 fix built what the round brief asked for, but it adds a new defect (B-r1, shown by a run). Every press on the head of a marked group destroys the group's disclosure button and puts a new one in its place, so keyboard focus drops to the page body. Before the round, and for an unmarked group now, the focus stays on the button. Two lesser findings: a marked project's button is probably 2 px or more taller than an unmarked one (B-r2, by reading, the builder's claim about it does not hold), and the builder ran `sed -i` on a source file again (S-r1).

VERIFICATION LINES (verbatim, from the worktree root)

1. `nice -n 10 npx prettier --check <the 17 changed files under src, tests and config>`:
```
Checking formatting...
All matched files use Prettier code style!
prettier exit 0
```
2. `nice -n 10 npx eslint <the 12 changed .ts and .svelte files>`: no output, `eslint exit 0`.
3. The ASCII gate of spec.md over `src tests config`: perl printed nothing, `ascii exit 0`. The worktree has no `bin/`: `ls bin` printed `ls: bin: No such file or directory`.
4. `nice -n 10 npm run check`:
```
1797417257335 COMPLETED 4801 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
```
5. The brief's test list: 83 files. They are the test files of guarded.md lines 201-203 and 270-276, `glyph-config.test.ts`, `boundaries.test.ts`, and `grep -rln "cross-links\|CrossLinks\|glyphs.yml\|icons.yml\|vocab" tests --include='*.test.ts'`. The run was `env -u TMPDIR nice -n 10 npx vitest run <83 files> --maxWorkers=4 --reporter=dot`, at load averages 16.19 to 20.19:
```
 Test Files  14 failed | 69 passed (83)
      Tests  34 failed | 1568 passed | 9 skipped (1611)
   Duration  460.97s (transform 175.68s, setup 0ms, import 702.01s, tests 1096.82s, environment 31ms)
```
   Every failure was `Error: Test timed out in 5000ms.` (31 error blocks covering the 34 tests; there was no other error kind).
   I then reran the 14 timed-out files alone, once, with `env -u TMPDIR nice -n 10 npx vitest run <14 files> --maxWorkers=4 --testTimeout=120000 --reporter=dot`:
```
 Test Files  14 passed (14)
      Tests  336 passed (336)
   Duration  74.61s (transform 33.91s, setup 0ms, import 81.61s, tests 203.46s, environment 3ms)
```
6. Brief check 2, `grep -rn "\.warn\b\|warn:" src/lib/state/boards/structure src/lib/views/shared/links`: no output, `exit 1`.
7. `nice -n 10 sh utils/unused-exports.sh` (330 lines) compared with `diff ../O224-base/unused-exports.txt <output>`: `diff exit 0`. No line added; exporting `listedWords` adds no unused export.
8. History words of spec.md, full list, over the added lines (`git diff 78ea07c90 -U0 -- src tests config | grep '^+' | grep -i -E "\bbefore\b|used to|no longer|\bstill\b|always has been|always had|as before|previously|the step adds|after this package|\bO[0-9]{2,4}\b|20[0-9]{2}-[0-9]{2}"`): 6 hits, all about position. They are "button, before its name", "drawn before its name", "none before the first snapshot", "inside its button, before its name", "draws it before its groups" and "before the name". None is history.
9. The case program from the first review, rerun on this round's tree: /private/tmp/claude-502/s/422489677454/scratchpad/refute-O224-r1/run/o224.case.ts with its own vitest config. Every line is identical to the first review's and the builder's lines:
```
C1: [{"mark":"blocked","lines":["HCCNet FL Sweden: blocked (external), waiting on Mattias Ekstedt"],"members":[["HCCNet FL Sweden","blocked",["blocked (external)","waiting on Mattias Ekstedt"]]]}]
C2: [{"mark":"blocked","lines":["waits: waiting on Amir"],"members":[["waits","waiting",["waiting on Amir"]]]}]
C3: [{"mark":"parked","lines":["rests: parked (not being worked)"],"members":[["rests","parked",["parked (not being worked)"]]]}]
C4: [{"mark":"blocked","lines":["a: blocked (external)","b: parked (not being worked)"],"members":[["a","blocked",["blocked (external)"]],["b","parked",["parked (not being worked)"]]]}]
C5: [{"mark":null,"lines":[],"members":[["p1",null,[]],["p2",null,[]]]}]
C6: [{"mark":"blocked","lines":["n: waiting on a reviewer, Mattias Ekstedt"],"members":[["n","waiting",["waiting on a reviewer, Mattias Ekstedt"]]]}]
C7: [{"mark":null,"lines":[],"members":[["rests",null,[]]]}]
C8: [{"mark":"blocked","lines":["s1: blocked (external)","s2: parked (not being worked)"],"members":[["s1","blocked",["blocked (external)"]],["s2","parked",["parked (not being worked)"]]]}]
C9: {"warn":"/!\\","waiting":"(w)","parked":"||",...}
C10 person: [[{"mark":"blocked","lines":["led: waiting on Mattias Ekstedt"],"members":[["led","waiting",["waiting on Mattias Ekstedt"]]]}]]
C10 funding: [{"mark":"blocked","lines":["funded: waiting on Mattias Ekstedt"],"members":[["funded","waiting",["waiting on Mattias Ekstedt"]]]}]
C11: [{"mark":"blocked","lines":["all: blocked (external), waiting on Mattias Ekstedt, parked (not being worked)"],"members":[["all","blocked",["blocked (external)","waiting on Mattias Ekstedt","parked (not being worked)"]]]}]
C12: [{"mark":null,"lines":[],"members":[["blank",null,[]]]}]
C13: [{"mark":"blocked","lines":["Self: waiting on Self"],"members":[["Self","waiting",["waiting on Self"]]]}]
C14: [{"mark":"blocked","lines":["x: blocked (external)","x: held up (lab)"],...}]
C15: [{"mark":"parked","lines":["holds: on hold"],"members":[["holds","parked",["on hold"]]]}]
C15b both flags: [{"mark":"blocked","lines":["both: both words"],"members":[["both","blocked",["both words"]]]}]
C16: [{"mark":"blocked","lines":["lone: blocked (external)"],...}]
C17 row: {"label":"parked (not being worked)","icon":"black","parked":true}
C17 shape: "read"
C17 findings: []
C18: ["key","label","icon","blocked","parked"]
names-none: {"people":{},"projects":{}}
 Test Files  1 passed (1)
```
   The "..." in C9 cuts the key list of icons.yml, which `parked` is in. The "..." in C14 and C16 cuts member arrays that repeat the `lines`. The renamed keys and `listedWords` give the same words.
10. The commands the builder's round section quotes, rerun:
   - `grep -rn "waiting_head_line\|waiting_join" src tests config docs README.md`: nothing.
   - `grep -rn chipWords`: nothing.
   - `awk 'length($0)>100'` over cross-links.ts, CrossLinks.svelte and project-facts.ts gives exactly `CrossLinks.svelte:63`, `:138` and `:162`, the three eslint directives.
   - `wc -l`: CrossLinks.svelte 273, cross-links.ts 517, project-facts.ts 218, project.yml 215, ProjectCard.svelte 511. All match the report.
   - `ls .agents` prints `plan.yaml`.
   - The `docs/diagrams` deltas match the source:
     - `layers.dot` "state to data" is 607 (606 at the base, plus the `project-facts.ts` import, with the `guards.ts` import gone) and "views to ui" is 1130 (plus the `Tooltip` import).
     - `writes.dot` gives `project-facts.ts:206`, and `sed -n 206p` prints `return FACT_FIELDS.flatMap((field) => {`.
11. The CSS of CrossLinks.svelte, compiled with `svelte/compiler` (/private/tmp/claude-502/s/422489677454/scratchpad/refute-O224-r1/css.mjs): `warnings: []`. The new rules compile to `.member.svelte-p2a3l5 .mark:where(.svelte-p2a3l5)` and `.group-head.svelte-p2a3l5 .mark:where(.svelte-p2a3l5)`. Both are scoped and kept, with no `:global`.
12. Focus case. /private/tmp/claude-502/s/422489677454/scratchpad/refute-O224-r1/focus/focus.case.ts runs in jsdom with Svelte's client runtime. It mounts the real `ui/menu/Tooltip.svelte` inside `TooltipGroup`, wrapping the real `ui/tree/Disclosure.svelte`. The tooltip text is the lines while folded and '' while open, exactly as `headTip` gives it. The case focuses the button and clicks it. The control case is the same with '' in both states (an unmarked group). Output:
```
before: aria-expanded false focused true describedby tip-1
after open: same element false old connected false aria-expanded true active is BODY focused new false
after close: same element false active is BODY aria-expanded false
plain after open: same element true aria-expanded true focused true
 Test Files  1 passed (1)
```

CLOSURE VERDICTS (first refuter's findings)

- S1, the mark on the project's own button: closed. Two caveats remain, B-r2 and P-r1.
  - `CrossLinks.svelte:152-164` passes `{@render markOf(member.mark)}{member.label}` as the ToolButton's children. ToolFace.svelte:64-65 draws children inside `<span class="label">`, so the mark sits inside the button's border, before the name.
  - `label` stays the accessible name. ToolButton.svelte:64 sets `named` true when `children` is given, and :88 sets `aria-label={named ? spoken : undefined}`, with `spoken` = `label` when `mark` is '' (:65); the strip passes no `mark` prop. The Glyph is hidden from a screen reader (Glyph.svelte:4-5).
  - The colour stays on the scoped `.mark` and `.mark.muted` rules, with no `:global` (item 11 above).
  - The ellipsis rule `.member :global(.label)` (CrossLinks.svelte:242-248) is unchanged and existed at the base (allow-styling.ts:24). The mark is the first inline box of that label, so the cut falls at the end of the name.
  - The sentence at cross-links.ts:12-16 now says "the strip draws a project's mark inside the project's button, before its name", which is true.
  - Against the approved screen list item 2 ("Each project's button: its name as now, with one mark before it"), the placement holds.
- B1, the head's tooltip: closed as the round brief ruled, with a new defect. The new defect is B-r1.
  - `<Tooltip text={headTip(group)}>` wraps the Disclosure and the mark (CrossLinks.svelte:129-141). `headTip` gives '' when open or unmarked (:106-108). The Disclosure gets no `title`.
  - My run (item 12) shows `describedby tip-1` on the disclosure button, so a screen reader gets the lines.
  - Tooltip.svelte:29-33 and 186-194 show the bubble on keyboard focus, and the wrapper's pointer handlers (:143-153) cover the mark.
  - The fix breaks the disclosure's own keyboard behaviour on every press of a marked group (B-r1). The brief asked me to check exactly this, and it does not hold.
- St1, comment wrapping: closed. I ran an awk check over the 11 changed source files: a comment line whose next comment line's first word would fit within 100 columns. Each hit lies outside every hunk of `git diff 78ea07c90 -U0` for its file. They are cross-links.ts 379, 380 and 472, project-facts.ts 6 and 144, record-board.ts 15, 113 and 138, RecordCard.svelte 27, 29, 30 and 145, EntryCard.svelte 20, and ProjectCard.svelte 5 and 41. The other hits are blank comment lines between paragraphs.
- St2, a rule written twice: closed.
  - `chipWords` is gone (grep empty).
  - `listedWords` is exported unchanged in body (project-facts.ts:109) and called at cross-links.ts:146 and :148.
  - The unused-exports diff is empty.
  - The report quotes the reuse grep for each helper and the grep of each changed signature. Spot checks of `stripNames`, `flaggedChips`, `groupProjects` and `stageGroup` agree.
  - The fix does not reach beyond the finding. The one added doc sentence at project-facts.ts:106-107 names the new reader.
- St3, catalog key names: closed. `strip_head_line` and `strip_join` are at project.yml:154-155 in alphabetical place, and their only readers are cross-links.ts:144, :175 and :180. The old names give no hit in src, tests, config, docs or README.md.
- P1: closed by the round's ruling 6. No run was asked. By reading, `toHaveLength(37)` is the exact new count.
- S2: closed for the file it named, and it recurs in another form (S-r1).

ITEM VERDICTS (What to build, whole diff since the base)

- Vocabulary (`parked: true`, the comment at vocab.yml:91-93): holds.
- Shape (`chipWord.parked`, the sentences at vocab.ts:195, 201 and 447): holds.
- Settings field row (`parked` toggle, "its flags"): holds.
- Glyph `parked` "||" and icon `pause`, after `waiting` in both catalogs: holds.
- Model of the strip (`memberOf`, `headOf`, precedence, the order of the states, `stageGroup` marks, the comments): holds.
- Names of `waiting-on:` as a required argument through every caller: holds.
- The drawing (`CrossLinks.svelte`): violated, finding B-r1. B-r2 is to be confirmed at the look.
- Catalog words ("waiting on {0}", "<name>: <states>", the join): holds.

Screen list (special weight):
1. Head mark only while folded, red or muted, with a tooltip of one line per marked project through `Tooltip.svelte` on hover and keyboard focus: holds as drawn. Pressing the head of a marked group loses keyboard focus (B-r1).
2. Each project's button, with its mark before its name inside the button: holds. B-r2 concerns its height.
3. The button's tooltip, every state on its own line: holds.
4. Nothing else changes: violated, B-r1. At the base, focus stayed on the disclosure across a press, and it still does for an unmarked group (item 12). B-r2 adds a possible height change, by reading.

CASE VERDICTS

- C1: met by the model and by reading. The project's mark is now inside its button. The drawn result is left to the look.
- C2: met (same).
- C3: met (same).
- C4: met.
- C5: met. An unmarked group's head keeps its button across a press (item 12, control case).
- C6: met.
- C7: met.
- C8: met by the model. `oneOpen` is met by reading `{#if !isOpen(groupKey(group))}` (CrossLinks.svelte:137) together with the empty `headTip` of an open group.
- C9: met by catalog read. The drawing is left to the look.
- C10: met by the model through `roleLinks` and `crossLinks`. The drawn strip is left to the look.
- C11 to C17: met.
- C18: met for the options file. The drawn toggle is not verifiable without the look.

SPEC

S-r1. A file in the diff was changed by an unapproved script. Place: the builder's report, "Rulings 6 and 7":
```
One command, `sed -i ''`, changed two `{@render markOf(...)}` lines of `CrossLinks.svelte` while building (spec.md:68 counts it as a script); both lines were then rewritten with the Edit tool
```
- What is wrong: spec.md:68 makes `sed -i` a script that needs the brief's approval, and the brief says "No script is written for this step". The round brief's ruling 7 had just closed S2 on this ground.
- It is disclosed, and the final content of both lines comes from the Edit tool. CrossLinks.svelte:139 and :163 read as the report says.
- Failure scenario: none in the landed content. The rule exists so that every change is one the Edit tool recorded. Low severity, a process finding.

No other Spec finding. The round wrote only the paths of `files.txt` plus `src/lib/data/shapes/project-facts.ts`, which the round brief names.

PROOF

P-r1. A layout claim of the report does not hold. Place: the report, Ruling 1:
```
`.mark` lost `flex: none` and gained `vertical-align: top`, so the 16 px glyph box sits on the button's 16 px line without a baseline gap.
```
- What is wrong: the strip's buttons are `small`, and a small button's line is 14 px, not 16 px. ToolButton.svelte:142 sets `line-height: calc(14px * var(--text-scale, 1));`, and its comment at :135-137 says "Its 16 px glyph stands 2 px taller than the 14 px line". The glyph is `--icon-box: 16px` (src/lib/themes/tokens.css:287, Glyph.svelte:67-76).
- What follows is B-r2. Nothing in the report measures the button's height; the report itself leaves the drawn result to the look.

No other Proof finding. The round adds or changes no test. Every count and path of the round section that I reran reproduces (items 7, 9 and 10). The builder's history grep is narrower than spec.md's word list; my full-list grep (item 8) finds no history.

STANDARDS

None.
- The new style rules `.member .mark` and `.group-head .mark` are scoped (item 11). They reach no primitive through `:global`, so `tests/checks/tree/allow-styling.ts` needs no entry. `boundaries.test.ts` 'lets no view or shell component style a primitive own class' passed under the 120000 ms run.
- Colours come from tokens.
- Size: CrossLinks.svelte 273 lines (cap 520), cross-links.ts 517 (cap 880).
- No non-ASCII.
- Every edited comment paragraph is wrapped at 100 columns (St1 check).
- The rewritten head comment of CrossLinks.svelte (lines 2-23) and the `.mark` comment are true of the code, apart from the button height B-r2 would change.
- I grepped each name the round changed across src, tests, config, docs and README.md (`listedWords`, `strip_head_line`, `strip_join`, `waiting_head_line`, `waiting_join`, `chipWords`, `headTip`). No sentence is made false. Disclosure.svelte:8-13 stays true. Its `title` prop keeps the readers at RecordCounts.svelte:58, :67 and :75.

BEHAVIOUR

B-r1. Every press on the head of a marked group replaces its disclosure button, and keyboard focus drops to the page body. Place: CrossLinks.svelte:106-108 and 129-141:
```
function headTip(group: CrossGroup): string {
    return group.mark === null || isOpen(groupKey(group)) ? '' : group.lines.join('\n');
}
...
<Tooltip text={headTip(group)}>
    <Disclosure
        ...
        onclick={() => toggle(groupKey(group))}
    />
```
together with Tooltip.svelte:277-304:
```
{#if text === ''}
    <span class="tip" ... bind:this={box}>
        {@render children()}
    </span>
{:else}
    <span {...wrapper} class="tip" ... >
        {@render children()}
```
- What is wrong: `headTip` changes between the lines and '' on every press of a marked group, because opening the group empties it and closing fills it again. Tooltip.svelte renders its children in two different `{#if}` branches, so each crossing of the empty string destroys the Disclosure and mounts a new one.
- Run evidence (item 12): after a click the button is a different element, the old one is no longer in the document, and `document.activeElement` is BODY, both on opening and on closing. With '' in both states (an unmarked group), the element and the focus stay.
- At the base the head carried no Tooltip and the Disclosure was never remounted.
- Failure scenario 1: a keyboard user tabs to the folded "1 idea" group that holds HCCNet FL Sweden and presses Enter. The group opens, the focus ring vanishes, and Enter or Space does nothing more until the user tabs back. Closing the group again loses focus the same way.
- Failure scenario 2: a screen reader hears no change of `aria-expanded`, since the control it was on is gone. This reaches the brief's "so a keyboard reaches it" and screen list item 4.
- Option (a), recommended: change Tooltip.svelte so the wrapper and `{@render children()}` are drawn once, and only the hidden words span and the bits-ui part depend on `text !== ''`. This ends the cause for every caller whose tooltip empties on its own press. It is a `ui/` file outside the brief's paths, so the path list would need widening.
- Option (b): give the open head a non-empty tooltip. This departs from round ruling 2 ("the empty string otherwise") and adds words the screen list does not name.
- Option (a) is my judgment as the better one. Option (b) is the lazy one.

B-r2, by reading, to be confirmed at the look. A marked project's button is likely 2 px or more taller than an unmarked one in the same group. Place: CrossLinks.svelte:254-258 and 265-267:
```
.mark {
    display: inline-flex;
    vertical-align: top;
    color: var(--c-red-txt);
}
```
- What is wrong: the mark is now an inline box of 16 px (the Glyph's `--icon-box`) inside the small button's label, whose line is 14 px (ToolButton.svelte:142). That makes the line box at least 16 px, so the button is 24 px or more against 22 px. The primitive avoids this for its own glyph with `.tool.small > :global(.glyph) { margin-block: -1px; }` (ToolButton.svelte:146-148). The strip's mark, drawn through `children`, does not get that rule.
- Failure scenario: in an open group, a blocked project's button stands taller than its unmarked neighbours, and its name sits lower in the box. This departs from "its name as now" and "Nothing else changes" (screen list items 2 and 4).
- A possible fix: `margin-block: -1px` on `.member .mark`, as the primitive's own rule. The label's `overflow: hidden` would then clip 1 px at the glyph box's top and bottom, which is the icon's empty margin. The look should judge it.
- jsdom does no layout, so I could not measure this. The look on landing is its check: open a group holding a marked and an unmarked project and compare the two buttons' heights.

DECLINED TO JUDGE

- The timeouts of the 83-file run. 34 tests in 14 files timed out at the 5000 ms limit at load averages 18.87 to 20.19 (whole run 460.97 s). The files are glyph-config, catalog-file-keys, history, keys, boundaries, references, rename, boards, hub-vocab, manifests, hub-settings, config-value, git-write and apps/manifest. Rerun alone once with `--testTimeout=120000` (74.61 s), all 336 tests of those files passed their assertions. Their verdict under the 5000 ms limit waits for `npm run test:quick` at landing.
- The drawn parts need the look on landing: the glyph inside a small button and B-r2, the head bubble's placement, C9's glyphs on screen, C10's drawn strip, C18's toggle, and the colours.
- Whether a real browser moves the next Tab press from where the removed button was (B-r1) needs a browser. The lost focus ring and the lost control are shown by the run either way.

Agent usage: aeeb3099d054e0c3c, claude-opus-5-5, 232391 tokens, 65 tool uses, 19 min.

## Closed

First review (before round 1): S1, B1, St1, St2 and St3 were sent in round 1 and are closed, as the run over round 1 confirms; P1 was closed by reading (round 1 ruling 6); S2 needs no change, the scratch file being gone and nothing it held in the diff.

Run over round 1, every finding closed at landing, in the gate worktree:

- B-r1, the head of a marked group remounted on every press: fixed at landing in `src/lib/ui/menu/Tooltip.svelte`, which now draws its wrapper and the control it holds once whatever its words, with only bits-ui's handlers, the hidden words and the bubble depending on the words being non-empty. The reviewer's focus case, run on the step's tree, printed "after open: same element false ... active is BODY"; run against the gate with the fix it prints "after open: same element true old connected true aria-expanded true active is BUTTON focused new true" and "after close: same element true active is BUTTON aria-expanded false". The fix is in a `ui/` primitive outside the brief's paths, made to carry out round ruling 2 without the defect, so every caller whose tooltip empties on its own press keeps its focus too.
- B-r2 and P-r1, a marked project's button taller than an unmarked one: `.member .mark` gains `margin-block: -1px`, the overhang the small button gives its own glyph (ToolButton.svelte `.tool.small > :global(.glyph)`); the height is checked at the look.
- S-r1, a `sed -i` call while building: no change to the landed content, whose two lines came from the Edit tool; booked in the landing.
