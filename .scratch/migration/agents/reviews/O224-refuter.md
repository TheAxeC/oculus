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
