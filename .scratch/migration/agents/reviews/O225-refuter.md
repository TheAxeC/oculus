# O225 review (refute), worktree /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O225, base 1bc07b036

Result: the diff does what the brief asks. It has no defect that needs a repair round. There are two minor findings, both fixable at landing: one comment sentence in Disclosure.svelte reads wrongly, and the report's first line puts an unachievable wording of C7 and C9 under "done". The orchestrator owes the look on landing for everything only a page shows.

## Checks the brief names (run by me, from the worktree root, foreground)

The three changed files were passed as separate words. Under zsh, a single quoted variable gives prettier and eslint nothing to check, so I rejected that first form of my own run.

- `npx prettier --check <3 files>`: `All matched files use Prettier code style!`, exit 0.
- `npx eslint <3 files>`: no output, exit 0.
- ASCII gate from spec.md (the perl line) over the three files: no output, exit 0. The builder's report gives `LC_ALL=C grep -c '[^ -~]'`: `0`.
- `npm run check`: `COMPLETED 4801 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`, exit 0.
- `sh utils/unused-exports.sh` (output kept under my scratchpad), then `diff ../O225-base/unused-exports.txt <output>`: no output, exit 0 (base file is 330 lines).
- `npx vitest run tests/checks/tree/boundaries.test.ts tests/checks/tree/size.test.ts tests/checks/source/comment-width.test.ts`: `Test Files  3 passed (3)`, `Tests  23 passed (23)`.
- `grep -rn "group\.mark\b\|\.group-head \.mark" src`: no output, exit 1.
- An extra related check, not on the brief: `tests/checks/source/history.test.ts`.
  - With `--maxWorkers=4`, run together with duplication.test.ts, it failed with `Error: Test timed out in 5000ms`. That was load.
  - Run alone with `--testTimeout=60000`: `Test Files  1 passed (1)`, `Tests  6 passed (6)`.
- `git status --short` after all my runs lists only the three source files and the report. `.agents/scratch/` is gone.

## Reproduction of the report's evidence

The builder's case-run programs were removed. I wrote my own equivalents under my session scratchpad and have since deleted them:
- a vitest config that extends the worktree's `vite.config.ts`;
- a server render of `CrossLinks.svelte` and `Disclosure.svelte`;
- a client-runtime mount over `tests/ui/tree/list/mini-dom.ts`.

They ran with `npx vitest run --config <scratch>/vitest.config.mts --project r-unit|r-client --silent=false`. Both projects passed. What they printed:

- C1 marks: `marks=["blocked","parked"] lines=["Missal: blocked (external), waiting on Cathedra","Scotoma: parked (not being worked)"]`.
  - The button opens with `<span class="mark head-mark">...warn...</span><span class="mark head-mark muted">...parked...</span><!----><strong class="count">3</strong>`.
  - After `</button>` comes only `<!----> <!--[0--><span id="tip-1" class="words" hidden="">`, the tooltip's hidden copy.
- C2: `marks=["waiting"]`, the `waiting` glyph inside the button.
- C3, both orders: `marks=["blocked","waiting","parked"]`, glyphs warn, waiting, parked inside the button.
- C4: `marks=["parked"]`, one `mark head-mark muted`.
- C5: `marks=["blocked"]`, one warn.
- An extra case of mine: a project both waiting and parked, beside a blocked one. Result `marks=["blocked","waiting"]`, which matches brief decision 3: a project adds only its own mark's kind.
- C7: `marks=[] lines=[]`. Button: `<button ... style="--disclosure-tone: var(--c-grey-txt)"><!----><strong class="count">2</strong>`.
- C8 (ascii): `/!\`, `(w)`, `||` inside the button before `<!----><strong class="count">3</strong>`.
- C9: each of the three Disclosure prop shapes I rendered gives `<button ...><!----><strong class="count">`.
- C10: the stage glyph (`archived`) before `<span class="tip"><button`, then warn and parked marks inside the button, then the count.
- C6 (client), C1 group:
  - `open | same=true | <button ... class="disclosure open" aria-expanded="true"><!--c--><strong class="count">3</strong>...`
  - `head tip spans=0`
  - `members=["Cathedra ...","/!\\ Missal ...","|| Scotoma ..."]`
  - `folded again | same=true`, with both marks back inside the button.
  - The C7 group gives `same=true` throughout, with no mark.
- C11 (client): `unmarked | same=true`, then the button with no mark; `marked again | same=true`, then both marks back.
- The builder's compiler claim. I compiled `<button>{@render marks?.()}<strong>{count}</strong></button>` with `generate: 'server'`, which gives `` $$renderer.push(`<!----><strong>${$.escape(count)}</strong></button>`) ``. The `{#if marks}{@render marks()}{/if}` form gives `<!--[0-->`, `<!---->`, `<!--[-1-->` and `<!--]-->`. Reproduced.
- The report's numstat (+18 -16, +12 -2, +40 -23), its line counts (519, 107, 293) and its `diff -rq` list (three files) all match `git diff 1bc07b036 --numstat`, `wc -l` and `diff -rq` against O225-base.
- The report's history-word grep: re-run, it gives eight hits. Each is "before" in its place sense.
- The report says the state file's open items are empty. The worktree's copy (`sed -n 193,208p`) and main's (awk over the "## Open items" section) both hold no entry.

I did not rerun the cases' first runs on the unchanged tree, because the base copy has no node_modules. I checked them by reading: `git show 1bc07b036:` of `CrossLinks.svelte` lines 104-145 and `cross-links.ts` lines 168-184. The base draws `{@render markOf(group.mark)}` after the `Disclosure`, and `headOf` gives `red ? 'blocked' : ... 'parked'`. That matches the report's first-run lines for C1 to C5, C7, C8 and C10.

## Verdicts, "What to build"

- Item 1, `cross-links.ts`: holds.
  - `marks: NonNullable<StripMark>[]` at line 94; `mark` is gone.
  - `headOf` (176-185) builds it as `HEAD_MARKS.filter(kind => marked.some(member => member.mark === kind))`, so each kind appears at most once, in order, and the list is empty when no member is marked.
  - Both builders of a group (`stageGroup` at 203, `groupProjects` at 467) spread `headOf`.
  - The comments at 13-19, 91-92, 172-174 and 426 describe the new code. The file is 519 lines.
- Item 2, `Disclosure.svelte`: holds.
  - The optional `lead?: Snippet` is rendered by `{@render lead?.()}` inside the button before the count (line 51).
  - With `lead` absent, no element is added. One hydration anchor (`<!---->`, a comment node in the DOM) is added, which draws nothing; see C7.
  - The button is the same element when the lead goes and comes back (C6, C11).
  - The head comment states what the prop is for. The file imports the `Snippet` type and `Glyph` only. `RecordCounts.svelte` and `History.svelte` are not edited.
- Item 3, `CrossLinks.svelte`: holds.
  - `lead={showsMarks(group) ? headMarks : undefined}` (line 152), and `showsMarks` (107-109) means marks are passed only while the group is folded and marked.
  - The render after the button and the `.group-head .mark` rule are gone. `headTip` reads `group.marks` through `showsMarks`.
  - The head marks have their own class, `.head-mark`, with `margin-block: calc(-3px * var(--text-scale, 1))` (290-292).
  - Colour stays on `.mark` and `.mark.muted` whatever the button's tone, since the colour is set on the span itself. The file is 293 lines.
- Nothing drawn after the button: holds. Only the tooltip's hidden `span.words` follows, as on the base.
- An open head carries no mark and its tooltip is empty: holds (C6 `head tip spans=0`).
- A group with no marked project draws as today: holds apart from the one anchor (C7).
- The tooltip stays as O224 landed it: holds; the `lines` code is unchanged.
- Each member's mark inside its own button: holds (C6 member words).
- The stage glyph stays before the button: holds (C10).
- The head stays inside a narrow card: not verifiable by me; it goes to the look.

## Verdicts, "Cases"

- C1: met for markup and tooltip lines. Colours, the one pill and Axel's "21 in flight" card are for the look.
- C2: met.
- C3: met, both orders.
- C4: met.
- C5: met.
- C6: met for markup and for the same button element. Focus kept through a real press is for the look.
- C7: partial on the brief's literal "byte for byte", met on its stated meaning ("no empty element added before the count").
  - One `<!---->` anchor now sits right after `<button ...>` in the server string, and one comment node in the DOM.
  - No form keeps the same button element without such an anchor; my compile of the `{#if}` form above shows it too.
  - The builder reported this under "Wrong or impossible", with evidence.
- C8: met for markup. The bare button of the terminal theme on screen is for the look.
- C9: partial on the literal, met on meaning, the same anchor as C7. Their drawing on screen is for the look.
- C10: met.
- C11: met.
- C12: met by reading. Every glyph span carries `aria-hidden="true"` in icon and ascii modes (both renders above), and `span.mark` holds no text, so the name stays "3 in flight".

## Findings

### Spec
1. Report first line (`O225-report.md:3`): "Everything in the brief is done."
   - Item 2's "markup is unchanged" and C7/C9's "byte for byte" are met only up to one added anchor. That is disclosed only in "Wrong or impossible" (report lines 226) and as "met, with one difference" (136, 148).
   - Failure scenario: a reader who takes the first line alone believes the absent-prop markup is identical, while `render(Disclosure, ...)` now gives `<button ...><!----><strong`.
   - The impossibility is real and evidenced, so no code change is called for. The orchestrator rules that brief wording closed, and the landing report states it.
2. A brief premise does not reproduce: `src/lib/views/shared/card/ArchivalCard.svelte` is at `src/lib/views/shared/card/record/sets/ArchivalCard.svelte` (`find src -name ArchivalCard.svelte`). The builder reported it, and nothing depends on it.

No change outside the three files, no substitute mechanism, no dependency added and no user-reserved decision taken. The prop name `lead` is internal and reuses `FieldSelect.svelte:37`'s name for the same role.

### Proof
No findings.
- No test was added or changed, and the report says so.
- No threshold, predicate or allow list was touched.
- `HEAD_MARKS` (cross-links.ts:169) is a module constant typed `readonly`, not exported. It follows the tree's pattern: `grep -rnE "^const [A-Z_]+: readonly [^=]+\[\] = \[" src | wc -l` gives 66.
- Every count and path the report's decisions rest on was reproduced (above).

### Standards
1. `src/lib/ui/tree/Disclosure.svelte:18-20`:
   ```
   // colour and height are the caller's to set. The lead is drawn inside the one button whether it
   // is given or not, so a lead that comes and goes leaves the button, and the focus on it, in
   // place; a caller that hands none gets nothing drawn before the count.
   ```
   - "The lead is drawn ... whether it is given or not" says a lead that was not given is drawn, which the same sentence's last clause contradicts.
   - What it means is that the place the lead is rendered sits inside the one button in both cases.
   - Failure scenario: someone maintaining the primitive reads that an absent lead still draws something.
   - Small wording fix at landing, for example: "The lead's place is inside the one button whether a lead is given or not, so ...".
2. Not this step's defect, for the landing's attention: `tests/checks/tree/allow-styling.ts:25, 29, 33` cite `CrossLinks.svelte:169` and `:163`.
   - The base already had those rules at 242 and 236; they are now at 255 and 249 (`grep -n "member :global"` on both trees). The check reads only `line` and whether `why` is non-empty (boundaries.test.ts passes).
   - The step makes no sentence false that was true before. The brief kept the file out of the write list.
3. A note, not a finding:
   - The order blocked, waiting, parked is written twice, in `memberOf`'s ternary (cross-links.ts:150-157) and in `HEAD_MARKS` (169), tied together by the comment at 168.
   - If one were reordered without the other, the head's order would differ from the members' precedence. No wrong mark would show, since the filter reads `member.mark`.
   - The brief fixes this order, so I make no request.

Comments: wrapped at 100 columns (comment-width passes). The one over-long added line is the `eslint-disable-next-line` inside `headMarks`, the same text as the file's two existing ones. No history words: grep above, eight "before" hits, all in the place sense. Non-ASCII: none. Sizes: 519, 293 and 107 lines, within 880 and 520.

Grep of the changed names across src, tests, config, docs and README.md (`grep -rn "CrossGroup\|headOf\|\.marks\b"`, `lead`, `Disclosure`, `CrossLinks`, `cross-links`):
- `CrossGroup`'s other reader is `RecordCard.svelte:76, 143`, which only passes it through.
- Every other `headOf` and `.marks` hit is an unrelated name in another module.
- No test, doc or catalog line names these files. `config/catalogs/vocab.yml:92-93` (a project's own mark in a strip) and `Tooltip.svelte:277-282` stay true.
- `record-board.ts:219` reads `groupProjects` but not `mark`.

### Behaviour
1. The report's before and after (lines 215-222) covers the visible changes. Two consequences of "one pill" are not spelled out, both judged low:
   - The marks are now inside the pressed and hovered control. A press on a head's glyph opens the group; on the base the loose glyph was outside the button and opened nothing.
   - A project that waits and is parked adds only the red clock to the head, not the pause (brief decision 3). My extra case shows `marks=["blocked","waiting"]`.
2. A folded head grows by up to three 16 px glyph boxes plus 4 px gaps inside a `white-space: nowrap` pill (Disclosure.svelte:78; Glyph.svelte's `.glyph` width). Whether the widest head fits the narrowest card is for the look. The brief requires that it never runs past the card's edge.

## Declined to judge
- All items only a page shows, for the orchestrator's look on 8790 at landing:
  - colours and the one pill (C1 to C4, on Axel's "21 in flight" person card);
  - a marked head as high as an unmarked one in the dark theme and Light Modern, at text scale 1 and 1.25;
  - the head inside a narrow card;
  - the terminal theme's bare button (C8);
  - the record page's count buttons and History's disclosures (C9);
  - C10 on the Archive card;
  - focus kept on the head's button through a real press, and a second press closing it.
- Axel's hub data: I opened no hub file, so the real "21 in flight" group is unchecked.
- The cases' first runs on the unchanged tree: not rerun, because the base copy has no node_modules. They were checked by reading the base source (above).

Usage: a0d43000d8554d361, claude-opus-5-5, 197793 tokens, 59 tool uses, 8m 31s

## Closed

- Spec 1 (the report's first line over C7 and C9's "byte for byte"): closed by the orchestrator. The one hydration anchor `<!---->` that Svelte writes for a render tag is no element and draws nothing; no form of the prop keeps the same button element without it (the reviewer's compile of the `{#if}` form shows more anchors). The brief's wording "byte for byte" is read as its stated meaning, no element added before the count, which holds; the landing report states this.
- Spec 2 (the brief's ArchivalCard path): closed. The file is at `src/lib/views/shared/card/record/sets/ArchivalCard.svelte`; nothing the step built depends on the path, and the booking records the correction.
- Standards 1 (`Disclosure.svelte:18-20`, the sentence that says an absent lead is drawn): fixed at landing, the sentence reworded to say the lead's place is inside the one button whether a lead is given or not.
- Standards 2 (`tests/checks/tree/allow-styling.ts:25, 29, 33` citing CrossLinks lines 169 and 163 where the rules stand at 255 and 249): fixed at landing, the three line numbers brought to where the rules stand on the landed tree.
- Behaviour 1 (a press on a head's glyph now opens the group; a project both waiting and parked adds only the waiting mark): no change. Both follow from the brief, which puts the marks inside the head's button and gives a project's one mark by precedence (decision 3); the booking names both.
- Behaviour 2 (a folded head with three marks is wider): taken at the landing's look on a narrow card.
