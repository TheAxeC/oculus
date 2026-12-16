# O225 builder report

Everything in the brief is done. What only a page shows (colours, one pill, height at text scales 1 and 1.25, the head inside a narrow card, the theme's bare button, the other callers on screen, C10 on screen, a press keeping the focus) is owed to the look on landing, listed under "Before and after".

## Open items of the state file

The state file's "Open items" section holds no entry: `sed -n 193,207p .scratch/migration/orchestrator-state.md` prints the heading, twelve blank lines and the closing paragraph ("An entry leaves this list for the closed log the moment Axel rules on it. ...", quoted in full in the file).

## Premise check

- `src/lib/views/shared/card/ArchivalCard.svelte` (brief, "What is on the tree" and "Read" item 6) is at `src/lib/views/shared/card/record/sets/ArchivalCard.svelte` (`find src -name ArchivalCard.svelte`); its stage groups and `oneOpen` are there (`stageGroup` at lines 45-60, `oneOpen` at line 82). Nothing in the step depends on the path.
- Every other premise reproduced: `grep -rn "group\.mark" src` printed `CrossLinks.svelte:107` and `:139`; `grep -rln 'cross-links\|CrossLinks\|Disclosure' tests --include='*.test.ts'` printed nothing (exit 1); `grep -n "Disclosure\|cross-links\|CrossLinks" .scratch/migration/agents/guarded.md` printed nothing (exit 1); the four other `<Disclosure` calls are at `RecordCounts.svelte:55, 64, 72` and `History.svelte:305`, none with children.

## The cases' first run (unchanged tree)

The cases were run by two case-run programs under `.agents/scratch/` (source below), through a scratch vitest config that reuses `vite.config.ts` and narrows its projects to the two files: `RUN=first npx vitest run --config .agents/scratch/vitest.config.ts --project case-unit` (server render, C1 to C5, C7 to C10, C12) and `--project case-client` (Svelte's client runtime over `tests/ui/tree/list/mini-dom.ts`, C6 and C11, glyphs as ASCII stand-ins since the small document parses no icon drawing). C6 is run in the client runtime because opening a group needs its head's press handler, which a server render cannot call. No case of the brief was found wrong by its own rules.

Printed markup: hydration comments removed, each `<svg>...</svg>` written `<svg/>`, Svelte's scoping classes removed (`readable()` in the source). Tooltip text is the hidden copy `Tooltip.svelte` keeps under the control (`Tooltip.svelte:295-297`).

- C1, first run: the warning mark follows the button; one mark, the parked kind not shown.
  ```
  C1 | button: <button type="button" class="disclosure" aria-expanded="false" style="--disclosure-tone: var(--c-grey-txt)"><strong class="count">3</strong><span class="label">in flight</span><span class="marker"><span class="glyph" data-glyph="disclosure" aria-hidden="true"><svg/></span></span></button>
  C1 | glyphs in button, in order: disclosure
  C1 | before button: <span class="group-head"><span class="tip">
  C1 | after button: " <span class=\"mark\"><span class=\"glyph\" data-glyph=\"warn\" aria-hidden=\"true\"><svg/></span></span><span id=\"tip-1\" class=\"words\" hidden=\"\">Missal: blocked (external), waiting on Cathedra Scotoma: parked (not being worked)</span></span></span>"
  C1 | tooltip: "Missal: blocked (external), waiting on Cathedra\nScotoma: parked (not being worked)"
  ```
- C2, first run: the warning glyph after the button, not the clock.
  ```
  C2 | glyphs in button, in order: disclosure
  C2 | after button: " <span class=\"mark\"><span class=\"glyph\" data-glyph=\"warn\" aria-hidden=\"true\"><svg/></span></span><span id=\"tip-1\" class=\"words\" hidden=\"\">Waiter: waiting on Ann</span></span></span>"
  C2 | tooltip: "Waiter: waiting on Ann"
  ```
- C3, first run, both orders: one warning glyph after the button.
  ```
  C3 blocked first | glyphs in button, in order: disclosure
  C3 blocked first | after button: " <span class=\"mark\"><span class=\"glyph\" data-glyph=\"warn\" aria-hidden=\"true\"><svg/></span></span><span id=\"tip-1\" class=\"words\" hidden=\"\">Ablk: blocked (external) Bwait: waiting on Ann Cpark: parked (not being worked)</span></span></span>"
  C3 parked first | glyphs in button, in order: disclosure
  C3 parked first | after button: " <span class=\"mark\"><span class=\"glyph\" data-glyph=\"warn\" aria-hidden=\"true\"><svg/></span></span><span id=\"tip-1\" class=\"words\" hidden=\"\">Apark: parked (not being worked) Bwait: waiting on Ann Cblk: blocked (external)</span></span></span>"
  ```
- C4, first run: one muted pause after the button.
  ```
  C4 | glyphs in button, in order: disclosure
  C4 | after button: " <span class=\"mark muted\"><span class=\"glyph\" data-glyph=\"parked\" aria-hidden=\"true\"><svg/></span></span><span id=\"tip-1\" class=\"words\" hidden=\"\">Park1: parked (not being worked) Park2: parked (not being worked)</span></span></span>"
  ```
- C5, first run: one warning glyph after the button.
  ```
  C5 | glyphs in button, in order: disclosure
  C5 | after button: " <span class=\"mark\"><span class=\"glyph\" data-glyph=\"warn\" aria-hidden=\"true\"><svg/></span></span><span id=\"tip-1\" class=\"words\" hidden=\"\">Blk1: blocked (external) Blk2: blocked (external)</span></span></span>"
  ```
- C6, first run (client runtime, the head pressed once): the open head's button holds no mark and the head has no tooltip; each member's button opens with its own mark.
  ```
  C6 C1 | open head button: <button type="button" class="disclosure open" aria-expanded="true"><strong class="count">3</strong> <span class="label">in flight</span> <span class="marker"><span aria-hidden="true" class="glyph" data-glyph="disclosure">v</span></span></button>
  C6 C1 | head tooltip: (no tooltip)
  C6 C1 | member buttons' words: ["Cathedra","/!\\ Missal","|| Scotoma"]
  C6 C2 | head tooltip: (no tooltip)
  C6 C2 | member buttons' words: ["Plain","(w) Waiter"]
  C6 C3 blocked first | head tooltip: (no tooltip)
  C6 C3 blocked first | member buttons' words: ["/!\\ Ablk","(w) Bwait","|| Cpark"]
  C6 C4 | head tooltip: (no tooltip)
  C6 C4 | member buttons' words: ["|| Park1","|| Park2"]
  C6 C5 | head tooltip: (no tooltip)
  C6 C5 | member buttons' words: ["/!\\ Blk1","/!\\ Blk2"]
  C6 C7 | head tooltip: (no tooltip)
  C6 C7 | member buttons' words: ["Plain1","Plain2"]
  ```
  The open head button line is the same markup for every group but its count. The line naming the same button element across folded, opened and folded again is printed by the built run only.
- C7, first run: nothing after the button, no tooltip; the raw button markup is written to `c7-first.txt` for the comparison.
  ```
  C7 | button: <button type="button" class="disclosure" aria-expanded="false" style="--disclosure-tone: var(--c-grey-txt)"><strong class="count">2</strong><span class="label">in flight</span><span class="marker"><span class="glyph" data-glyph="disclosure" aria-hidden="true"><svg/></span></span></button>
  C7 | after button: " </span></span>"
  C7 | tooltip: (no tooltip)
  ```
- C8, first run (`setGlyphMode('ascii')`, the C3 group): only `/!\` after the button.
  ```
  C8 | button: <button type="button" class="disclosure" aria-expanded="false" style="--disclosure-tone: var(--c-grey-txt)"><strong class="count">3</strong><span class="label">in flight</span><span class="marker"><span class="glyph" data-glyph="disclosure" aria-hidden="true">v</span></span></button>
  C8 | after button: " <span class=\"mark\"><span class=\"glyph\" data-glyph=\"warn\" aria-hidden=\"true\">/!\\</span></span><span id=\"tip-1\" class=\"words\" hidden=\"\">Ablk: blocked (external) Bwait: waiting on Ann Cpark: parked (not being worked)</span></span></span>"
  C8 | glyph texts in button: disclosure="v"
  ```
- C9, first run: `Disclosure.svelte` rendered with the prop shapes of its four other callers (count, label, title and tone as `RecordCounts.svelte:55`; count, label, title as `:64` and `:72`; count, label, expanded false and true as `History.svelte:305`); raw markup written to `c9-first.txt`.
  ```
  C9 | <button type="button" class="disclosure" title="tip" style="--disclosure-tone: var(--c-green-txt)"><strong class="count">3</strong><span class="label">in flight</span></button><button type="button" class="disclosure" title="tip"><strong class="count">7</strong><span class="label">projects</span></button><button type="button" class="disclosure" title="tip"><strong class="count">2</strong><span class="label">waiting on Ann</span></button><button type="button" class="disclosure" aria-expanded="false"><strong class="count">4</strong><span class="label">items</span><span class="marker"><span class="glyph" data-glyph="disclosure" aria-hidden="true"><svg/></span></span></button><button type="button" class="disclosure open" aria-expanded="true"><strong class="count">4</strong><span class="label">items</span><span class="marker"><span class="glyph" data-glyph="disclosure" aria-hidden="true"><svg/></span></span></button>
  ```
- C10, first run (a stage group, `oneOpen`): stage glyph before the button, one warning mark after it.
  ```
  C10 | button: <button type="button" class="disclosure" aria-expanded="false"><strong class="count">2</strong><span class="label">abandoned</span><span class="marker"><span class="glyph" data-glyph="disclosure" aria-hidden="true"><svg/></span></span></button>
  C10 | before button: <span class="group-head"><span class="glyph" data-glyph="archived" aria-hidden="true"><svg/></span><span class="tip">
  C10 | after button: " <span class=\"mark\"><span class=\"glyph\" data-glyph=\"warn\" aria-hidden=\"true\"><svg/></span></span><span id=\"tip-1\" class=\"words\" hidden=\"\">Old1: parked (not being worked) Old2: blocked (external)</span></span></span>"
  ```
- C11, first run (client runtime, a new snapshot marked, unmarked, marked): the same button element throughout; the mark sits after the button.
  ```
  C11 marked | head: <span class="group-head"> <span class="tip"><button type="button" class="disclosure" aria-expanded="false" aria-describedby="tip-1"><strong class="count">3</strong> <span class="label">in flight</span> <span class="marker"><span aria-hidden="true" class="glyph" data-glyph="disclosure">v</span></span></button> <span class="mark"><span aria-hidden="true" class="glyph" data-glyph="warn">/!\</span></span> <span class="words" hidden="" id="tip-1">Missal: blocked (external), waiting on Cathedra\nScotoma: parked (not being worked)</span></span></span>
  C11 unmarked | head: <span class="group-head"> <span class="tip"><button type="button" class="disclosure" aria-expanded="false"><strong class="count">3</strong> <span class="label">in flight</span> <span class="marker"><span aria-hidden="true" class="glyph" data-glyph="disclosure">v</span></span></button>  </span></span> | same button element: true
  C11 marked again | head: <span class="group-head"> <span class="tip"><button type="button" class="disclosure" aria-expanded="false" aria-describedby="tip-1"><strong class="count">3</strong> <span class="label">in flight</span> <span class="marker"><span aria-hidden="true" class="glyph" data-glyph="disclosure">v</span></span></button> <span class="mark"><span aria-hidden="true" class="glyph" data-glyph="warn">/!\</span></span> <span class="words" hidden="" id="tip-1">Missal: blocked (external), waiting on Cathedra\nScotoma: parked (not being worked)</span></span></span> | same button element: true
  ```
- C12, first run: the C1 button's words with every `aria-hidden` element taken out.
  ```
  C12 | accessible name of C1's button: "3 in flight"
  ```

## The cases on the built tree

Same commands with `RUN=built`.

- C1 (met): the warning then the muted pause inside the button before the count; after the button only the tooltip's hidden description copy, which is not drawn (`Tooltip.svelte:295-297`); the tooltip lines as in the first run.
  ```
  C1 | button: <button type="button" class="disclosure" aria-expanded="false" style="--disclosure-tone: var(--c-grey-txt)"><span class="mark head-mark"><span class="glyph" data-glyph="warn" aria-hidden="true"><svg/></span></span><span class="mark head-mark muted"><span class="glyph" data-glyph="parked" aria-hidden="true"><svg/></span></span><strong class="count">3</strong><span class="label">in flight</span><span class="marker"><span class="glyph" data-glyph="disclosure" aria-hidden="true"><svg/></span></span></button>
  C1 | glyphs in button, in order: warn,parked,disclosure
  C1 | before button: <span class="group-head"><span class="tip">
  C1 | after button: " <span id=\"tip-1\" class=\"words\" hidden=\"\">Missal: blocked (external), waiting on Cathedra Scotoma: parked (not being worked)</span></span></span>"
  C1 | tooltip: "Missal: blocked (external), waiting on Cathedra\nScotoma: parked (not being worked)"
  ```
  The red warning, the muted pause and one pill on Axel's "21 in flight" group: the look.
- C2 (met):
  ```
  C2 | glyphs in button, in order: waiting,disclosure
  C2 | after button: " <span id=\"tip-1\" class=\"words\" hidden=\"\">Waiter: waiting on Ann</span></span></span>"
  ```
- C3 (met, both orders):
  ```
  C3 blocked first | glyphs in button, in order: warn,waiting,parked,disclosure
  C3 parked first | glyphs in button, in order: warn,waiting,parked,disclosure
  C3 parked first | after button: " <span id=\"tip-1\" class=\"words\" hidden=\"\">Apark: parked (not being worked) Bwait: waiting on Ann Cblk: blocked (external)</span></span></span>"
  ```
- C4 (met): `C4 | glyphs in button, in order: parked,disclosure`, the mark span `<span class="mark head-mark muted">`.
- C5 (met): `C5 | glyphs in button, in order: warn,disclosure`.
- C6 (met): every open head prints the same line as the first run, with no mark and `head tooltip: (no tooltip)`; the member lines are unchanged. The press handler was called folded, open, folded:
  ```
  C6 C1 | same button element folded, opened, folded again: true | folded again: <button type="button" class="disclosure" aria-expanded="false" aria-describedby="tip-1"><span class="mark head-mark"><span aria-hidden="true" class="glyph" data-glyph="warn">/!\</span></span><span class="mark head-mark muted"><span aria-hidden="true" class="glyph" data-glyph="parked">||</span></span><strong class="count">3</strong> <span class="label">in flight</span> <span class="marker"><span aria-hidden="true" class="glyph" data-glyph="disclosure">v</span></span></button>
  C6 C7 | same button element folded, opened, folded again: true | folded again: <button type="button" class="disclosure" aria-expanded="false"><strong class="count">2</strong> <span class="label">in flight</span> <span class="marker"><span aria-hidden="true" class="glyph" data-glyph="disclosure">v</span></span></button>
  C6 C1 | open head button: <button type="button" class="disclosure open" aria-expanded="true"><strong class="count">3</strong> <span class="label">in flight</span> <span class="marker"><span aria-hidden="true" class="glyph" data-glyph="disclosure">v</span></span></button>
  C6 C1 | head tooltip: (no tooltip)
  C6 C1 | member buttons' words: ["Cathedra","/!\\ Missal","|| Scotoma"]
  ```
  (C2 to C5 print `true` likewise.) The focus staying on the head through a press: the look.
- C7 (met, with one difference in the server string): the printed button line is the first run's. `cmp c7-first.txt c7-built.txt` prints `differ: char 124, line 1` (exit 1); with HTML comments removed, `diff <(sed 's/<!--[^>]*-->//g' c7-first.txt) <(sed 's/<!--[^>]*-->//g' c7-built.txt)` prints nothing (exit 0). The one difference is a `<!---->` written right after `<button ...>`:
  ```
  < ...style="--disclosure-tone: var(--c-grey-txt)"><strong class="count">2</strong>...
  > ...style="--disclosure-tone: var(--c-grey-txt)"><!----><strong class="count">2</strong>...
  ```
  That comment is the anchor Svelte writes for the render tag `{@render lead?.()}`; it is no element and draws nothing (see "Wrong or impossible").
- C8 (met):
  ```
  C8 | glyphs in button, in order: warn,waiting,parked,disclosure
  C8 | glyph texts in button: warn="/!\\" waiting="(w)" parked="||" disclosure="v"
  ```
  The theme's bare button on screen: the look.
- C9 (met, same difference as C7): the printed C9 line is the first run's, character for character; `cmp c9-first.txt c9-built.txt` prints `differ: char 123, line 1` (exit 1); with comments removed the diff prints nothing (exit 0); `diff c9-first.txt c9-built.txt | grep -c '<!---->'` prints `5`, one anchor per button. `RecordCounts.svelte` and `History.svelte` are not edited (`diff -rq` below). Their drawing on screen: the look.
- C10 (met):
  ```
  C10 | button: <button type="button" class="disclosure" aria-expanded="false"><span class="mark head-mark"><span class="glyph" data-glyph="warn" aria-hidden="true"><svg/></span></span><span class="mark head-mark muted"><span class="glyph" data-glyph="parked" aria-hidden="true"><svg/></span></span><strong class="count">2</strong><span class="label">abandoned</span><span class="marker"><span class="glyph" data-glyph="disclosure" aria-hidden="true"><svg/></span></span></button>
  C10 | before button: <span class="group-head"><span class="glyph" data-glyph="archived" aria-hidden="true"><svg/></span><span class="tip">
  ```
- C11 (met):
  ```
  C11 marked | head: <span class="group-head"> <span class="tip"><button type="button" class="disclosure" aria-expanded="false" aria-describedby="tip-1"><span class="mark head-mark"><span aria-hidden="true" class="glyph" data-glyph="warn">/!\</span></span><span class="mark head-mark muted"><span aria-hidden="true" class="glyph" data-glyph="parked">||</span></span><strong class="count">3</strong> <span class="label">in flight</span> <span class="marker"><span aria-hidden="true" class="glyph" data-glyph="disclosure">v</span></span></button> <span class="words" hidden="" id="tip-1">Missal: blocked (external), waiting on Cathedra\nScotoma: parked (not being worked)</span></span></span>
  C11 unmarked | head: <span class="group-head"> <span class="tip"><button type="button" class="disclosure" aria-expanded="false"><strong class="count">3</strong> <span class="label">in flight</span> <span class="marker"><span aria-hidden="true" class="glyph" data-glyph="disclosure">v</span></span></button> </span></span> | same button element: true
  C11 marked again | head: <span class="group-head"> <span class="tip"><button type="button" class="disclosure" aria-expanded="false" aria-describedby="tip-1"><span class="mark head-mark"><span aria-hidden="true" class="glyph" data-glyph="warn">/!\</span></span><span class="mark head-mark muted"><span aria-hidden="true" class="glyph" data-glyph="parked">||</span></span><strong class="count">3</strong> <span class="label">in flight</span> <span class="marker"><span aria-hidden="true" class="glyph" data-glyph="disclosure">v</span></span></button> <span class="words" hidden="" id="tip-1">Missal: blocked (external), waiting on Cathedra\nScotoma: parked (not being worked)</span></span></span> | same button element: true
  ```
- C12 (met): `C12 | accessible name of C1's button: "3 in flight"`, as in the first run.

Last lines of the runs: `Tests  1 passed (1)` (case-unit, first and built), `Tests  2 passed (2)` (case-client, first and built).

## DONE / NOT DONE

| Item | State | Proof |
| --- | --- | --- |
| 1. `cross-links.ts`: `CrossGroup.marks` in the order blocked, waiting, parked, each once, empty when unmarked; `mark` gone; `headOf` builds it; comments at the head, the type, `headOf` and `groupProjects` rewritten | DONE | C1 to C5, C7 built runs above; `grep -rn "group\.mark\b\|\.group-head \.mark" src` prints nothing, exit 1; `wc -l`: 519 lines |
| 2. `Disclosure.svelte`: optional snippet `lead` drawn inside the button before the count; absent, no element added; same button across given and absent; head comment | DONE | C7, C9 (no element added, one render-tag anchor), C11 and C6 `same button element ... true`; `wc -l`: 107 lines |
| 3. `CrossLinks.svelte`: marks through `lead` while folded, none while open; render after the button and `.group-head .mark` gone; `headTip` reads `group.marks`; own class `head-mark`; `margin-block: calc(-3px * var(--text-scale, 1))`; colour per mark; comments | DONE | C1 to C12 built runs; grep above; `wc -l`: 293 lines. Height, colours, narrow card: the look |
| prettier | DONE | `npx prettier --check <3 files>`: `All matched files use Prettier code style!` exit 0 |
| eslint | DONE | `npx eslint <3 files>`: no output, exit 0 |
| ASCII gate over the three files | DONE | the `perl` line of `spec.md` over the three files: no output, exit 0 |
| `npm run check` | DONE | `COMPLETED 4801 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`, exit 0 |
| unused exports | DONE | `sh utils/unused-exports.sh` exit 0; `diff ../O225-base/unused-exports.txt <output>` prints nothing, exit 0 (330 lines each) |
| boundaries, size, comment width | DONE | `npx vitest run tests/checks/tree/boundaries.test.ts tests/checks/tree/size.test.ts tests/checks/source/comment-width.test.ts`: `Test Files  3 passed (3)`, `Tests  23 passed (23)` |
| grep of `group.mark` and `.group-head .mark` | DONE | prints nothing, exit 1 |
| Cases first run and built run | DONE | above |
| Comments read against `spec.md` | DONE | below |
| `npm run diagrams` before the last round | DONE | ran; `git status --short` after it lists only the three source files |

The last round of checks ran once over the three files. One invocation before it passed the three paths as a single word under zsh and checked no file (prettier and eslint printed "No files matching the pattern", perl "Can't open"). No whole-suite command was run (`npm run test:quick`, `npm test`, `npm run test:checks`, `npx vitest run` with no file: none).

## Files

`for d in src tests utils config; do diff -rq O225-base/$d migration-O225/$d; done`:

| File | Lines now | `git diff --numstat` |
| --- | --- | --- |
| `src/lib/state/boards/structure/cross-links.ts` | 519 | +18 -16 |
| `src/lib/ui/tree/Disclosure.svelte` | 107 | +12 -2 |
| `src/lib/views/shared/links/CrossLinks.svelte` | 293 | +40 -23 |
| `.scratch/migration/agents/reviews/O225-report.md` | this file | new |

All four are on the write list. No test added or changed, so no failing line on the unchanged tree to quote; no edit to an assertion, allow list or predicate.

## Judgment calls the brief left open (each reversible)

1. The snippet prop is named `lead`, the name `FieldSelect.svelte:37` gives the same role ("What is drawn before the chosen word"), found by `grep -rn "@render [a-z]*?\.()" src/lib/ui`.
2. It is written `{@render lead?.()}<strong class="count">{count}</strong>` on one line, so no whitespace text node is added before the count; prettier accepts the line (`prettier --check` above). The tree has the same form at the base's `CrossLinks.svelte:163` (`{@render markOf(member.mark)}{member.label}`).
3. `CrossLinks.svelte` passes `lead` only while the group is folded and holds a marked project (`showsMarks`, which `headTip` also reads), so an unmarked folded head hands nothing and draws its button exactly as an unmarked head always does (C7).
4. The head's marks reuse the one snippet `markOf`, which gained a parameter `onHead = false` setting the class `head-mark`; members call it as before with one argument. The head's snippet `headMarks` is declared inside the `{#each}` so it reads its own group.
5. The order lives in `const HEAD_MARKS = ['blocked', 'waiting', 'parked']` in `cross-links.ts`, not exported; `grep -rn "'blocked', 'waiting', 'parked'" src` before writing found no existing list.
6. Keys: the `{#each group.marks as mark (mark)}` key is the kind, which `HEAD_MARKS.filter` yields at most once each, so no duplicate key; an empty list hands no snippet. No asynchronous path is added.
7. C9 is run by rendering `Disclosure.svelte` with the prop shapes of its four callers rather than rendering `RecordCounts.svelte` and `History.svelte`, which are not edited.

## Comments read against `spec.md`

Rewrapped as whole paragraphs at 100 columns: the head comment of `cross-links.ts`, the doc comments of `CrossGroup.marks`, `HEAD_MARKS`, `headOf`, `groupProjects`; the head comment of `Disclosure.svelte` and the doc of `lead`; the head comment of `CrossLinks.svelte`, the docs of `showsMarks` and `headTip`, the template comment before `headMarks`, the style comments over `.mark` and `.head-mark`. The history-word grep over the added comment lines (`git diff -U0 | grep '^+' | grep -E '//|/\*|^\+\s+\*|<!--' | grep -i -E "before|used to|no longer|still|always has been|always had|as before|previously|the step adds|after this package lands|O2[0-9]{2}|20[0-9]{2}-"`) hits eight lines, each the word "before" in its place sense ("before its name", "before its count", "before the count", "before its groups"), none in the sense of time. One added line is over 100 columns: the `eslint-disable-next-line` comment inside `headMarks`, the same text as the tree's two existing ones in the file (lines 64 and 172 now), which `comment-width.test.ts` accepts (passed above).

Still true after the change, read: `memberOf`, `stageGroup`, `markGlyph`, `memberTip`, the first paragraph of `Disclosure.svelte`'s head comment, `Tooltip.svelte`'s comment that a disclosure's head is drawn once whatever its words (lines 277-282). No README or `docs/` page names these files (`grep -rn -i "disclosure" docs README.md` outside `docs/diagrams` prints nothing; `grep -n -i "strip" docs/HELP.md docs/data-map.md docs/apps.md` with mark words prints nothing). `config/catalogs/vocab.yml:92-93` describe a project's own mark in a strip, still true.

## Host- or user-visible changes, before and after (for the look on landing)

- View: a person card (Axel's, holding "21 in flight" with Missal and Scotoma), a Pillars card and an Archive card, each with a folded project group. Before: the folded head's pill read `21 in flight v` with one red warning drawn loose after the pill, 6 px off, reading as part of the next group. After: one pill reading `[red warning][muted pause] 21 in flight v`, nothing after it. A group holding only a waiting project shows the red clock; one holding all three kinds shows warning, clock, pause in that order; one holding only parked projects shows one muted pause.
- Hover or keyboard focus on a marked folded head: the tooltip as before, one line per marked project.
- Open the group (press): the head shows no mark and no tooltip; each project's button keeps its own mark before its name. Press again: the marks come back inside the same button, the focus kept on it.
- Height: a marked head as high as an unmarked one, in the dark theme and in Light Modern, at text scale 1 and 1.25.
- A narrow card: the marked head wraps to its own row of the strip and stays inside the card.
- A terminal theme with `rice.icons: false`: `/!\`, `(w)`, `||` inside the bare button before the count.
- The record page's row of count buttons and the History view's disclosures: drawn as before.
- Archive card stage group: the stage glyph before the pill, the marks inside it.

## Wrong or impossible in the brief

- C7 and C9 say "byte for byte" and item 2 says "the button's markup is unchanged". In the server-rendered string, any render tag inside the button writes one hydration anchor `<!---->`; it is no element, draws nothing, and is what keeps one button element when the lead comes and goes. Evidence: compiling `<button>{@render marks?.()}<strong>{count}</strong></button>` with `svelte/compiler` (`generate: 'server'`) emits `$$renderer.push(`<!----><strong>...`)`, and `{#if marks}{@render marks()}{/if}` emits `<!--[0-->`, `<!---->`, `<!--[-1-->` and `<!--]-->`. With comments removed, the C7 and C9 markup is identical to the base (diffs above, exit 0); the parenthesis of C7, "no empty element added before the count", holds.
- The ArchivalCard path (premise check above).
- `tests/checks/tree/allow-styling.ts:25, 29, 33` cite `CrossLinks.svelte:169` and `:163`; the rules they name (`.member :global(.label)`, `.member :global(.tip), .member :global(.tool)`) were at lines 242 and 236 on the base and are at 255 and 249 now (`grep -n "member :global"` on both trees). The references were already off before the step; the file is outside the write list and the check reads only `line` and whether `why` gives a reason.

## Limitations

- The colours, the single pill, the height at both text scales, the narrow card, the terminal theme on screen, the other callers on screen and focus through a press are seen only at the look.
- C6 and C11 ran on the small document of `tests/ui/tree/list/mini-dom.ts` with ASCII glyphs; the press was made by calling the button's delegated click handler, since that document dispatches no event.
- The head's hidden tooltip copy (`span.words`, `hidden`) follows the button inside the tooltip wrapper, as on the base; it is not drawn.

## Case-run source (removed from `.agents/scratch/` before this report)

`.agents/scratch/vitest.config.ts`:

```ts
import { defineConfig } from 'vitest/config';
import base from '../../vite.config.ts';

export default defineConfig(async (env) => {
    const resolved = await (typeof base === 'function' ? base(env) : base);
    resolved.test = {
        ...resolved.test,
        expect: { requireAssertions: false },
        projects: [
            { extends: true, test: { name: 'case-unit', environment: 'node', include: ['.agents/scratch/o225.case.test.ts'] } },
            {
                extends: true,
                resolve: { conditions: ['browser'] },
                test: {
                    name: 'case-client',
                    environment: './tests/ui/frame/client-runtime.ts',
                    include: ['.agents/scratch/o225.client.test.ts'],
                    server: { deps: { inline: [/svelte/] } }
                }
            }
        ]
    };
    return resolved;
});
```

`.agents/scratch/o225-fixture.ts`:

```ts
import { engineDir, glyphCatalog, iconSet, loadConfig, textCatalog } from '../../src/lib/data/sources/config.ts';
import { setCatalog, setGlyphs, setIcons } from '../../src/lib/state/shared/words/text.ts';
import { groupProjects, stageGroup, type CrossGroup, type StripNames } from '../../src/lib/state/boards/structure/cross-links.ts';
import { fixtureProject } from '../../tests/fixtures/entities-fixture.ts';
import type { Project } from '../../src/lib/data/model/index.ts';

export const { config } = loadConfig(engineDir());
setCatalog(textCatalog(config));
setGlyphs(glyphCatalog(config));
setIcons(iconSet(config));

const live = (id: string, title: string, over: Partial<Project> = {}): Project =>
    fixtureProject({ id, title, stage: 'building', ...over });
const CATHEDRA = live('cathedra', 'Cathedra');

function names(projects: Project[]): StripNames {
    return {
        people: { 'p-ann': 'Ann' },
        projects: Object.fromEntries([...projects, CATHEDRA].map((one) => [one.id, one]))
    };
}

export function flightGroup(projects: Project[]): CrossGroup {
    const groups = groupProjects(projects, config, names(projects));
    if (groups.length !== 1) throw new Error(`expected one group, got ${String(groups.length)}`);
    return groups[0];
}

export const CASES: Record<string, Project[]> = {
    C1: [live('missal', 'Missal', { chips: ['blocked'], waitingOn: ['cathedra'] }), live('scotoma', 'Scotoma', { chips: ['parked'] }), CATHEDRA],
    C2: [live('waiter', 'Waiter', { waitingOn: ['p-ann'] }), live('plain', 'Plain')],
    'C3 blocked first': [live('a-blk', 'Ablk', { chips: ['blocked'] }), live('b-wait', 'Bwait', { waitingOn: ['p-ann'] }), live('c-park', 'Cpark', { chips: ['parked'] })],
    'C3 parked first': [live('a-park', 'Apark', { chips: ['parked'] }), live('b-wait', 'Bwait', { waitingOn: ['p-ann'] }), live('c-blk', 'Cblk', { chips: ['blocked'] })],
    C4: [live('park1', 'Park1', { chips: ['parked'] }), live('park2', 'Park2', { chips: ['parked'] })],
    C5: [live('blk1', 'Blk1', { chips: ['blocked'] }), live('blk2', 'Blk2', { chips: ['blocked'] })],
    C7: [live('plain1', 'Plain1'), live('plain2', 'Plain2')]
};

export function stageCase(): CrossGroup {
    const projects = [
        fixtureProject({ id: 'old1', title: 'Old1', stage: 'abandoned', chips: ['parked'] }),
        fixtureProject({ id: 'old2', title: 'Old2', stage: 'abandoned', chips: ['blocked'] })
    ];
    return stageGroup({ word: 'abandoned', label: 'abandoned', glyph: 'archived' }, projects, config, names(projects));
}
```

`.agents/scratch/o225.case.test.ts`:

```ts
import { writeFileSync } from 'node:fs';
import { render } from 'svelte/server';
import { it } from 'vitest';
import CrossLinks from '../../src/lib/views/shared/links/CrossLinks.svelte';
import Disclosure from '../../src/lib/ui/tree/Disclosure.svelte';
import { setGlyphMode } from '../../src/lib/state/shared/words/text.ts';
import { clientContext, emptyClient } from '../../tests/fixtures/client.ts';
import { CASES, flightGroup, stageCase } from './o225-fixture.ts';
import type { CrossGroup } from '../../src/lib/state/boards/structure/cross-links.ts';

const RUN = process.env.RUN ?? 'run';
const OUT = new URL('.', import.meta.url).pathname;

function body(groups: CrossGroup[], oneOpen = false): string {
    return render(CrossLinks, { props: { groups, oneOpen }, context: clientContext(emptyClient()) }).body;
}
function element(markup: string, start: number, tag: string): string {
    const re = new RegExp(`<${tag}[\\s>]|</${tag}>`, 'g');
    re.lastIndex = start;
    let depth = 0;
    for (let m = re.exec(markup); m !== null; m = re.exec(markup)) {
        depth += m[0].startsWith('</') ? -1 : 1;
        if (depth === 0) return markup.slice(start, m.index + m[0].length);
    }
    throw new Error('unclosed');
}
function head(markup: string): string {
    const at = markup.lastIndexOf('<span', markup.indexOf('class="group-head'));
    return element(markup, at, 'span');
}
function readable(markup: string): string {
    return markup.replace(/<!--[\s\S]*?-->/g, '').replace(/<svg[\s\S]*?<\/svg>/g, '<svg/>')
        .replace(/ ?svelte-[a-z0-9]+/g, '').replace(/\s+/g, ' ').replace(/> </g, '><');
}
function button(markup: string): string { return element(markup, markup.indexOf('<button'), 'button'); }
function afterButton(h: string): string { const b = button(h); return readable(h.slice(h.indexOf(b) + b.length)); }
function beforeButton(h: string): string { return readable(h.slice(0, h.indexOf('<button'))); }
function tip(markup: string): string {
    const m = /<span[^>]*class="words[^"]*"[^>]*hidden[^>]*>([\s\S]*?)<\/span>/.exec(markup);
    return m === null ? '(no tooltip)' : JSON.stringify(m[1]);
}
function accessibleName(buttonMarkup: string): string {
    let held = readable(buttonMarkup);
    for (;;) {
        const at = held.indexOf('aria-hidden="true"');
        if (at < 0) break;
        const start = held.lastIndexOf('<span', at);
        held = held.slice(0, start) + held.slice(start + element(held, start, 'span').length);
    }
    return JSON.stringify(held.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
}
function glyphsIn(markup: string): string {
    return [...markup.matchAll(/data-glyph="([^"]+)"/g)].map((m) => m[1]).join(',') || '(none)';
}
function report(name: string, markup: string): void {
    const h = head(markup);
    const b = button(h);
    console.info([
        `${name} | button: ${readable(b)}`,
        `${name} | glyphs in button, in order: ${glyphsIn(b)}`,
        `${name} | before button: ${beforeButton(h)}`,
        `${name} | after button: ${JSON.stringify(afterButton(h))}`,
        `${name} | tooltip: ${tip(markup)}`
    ].join('\n'));
}

it('O225 cases, server render', () => {
    setGlyphMode('icon');
    for (const [name, projects] of Object.entries(CASES)) {
        const markup = body([flightGroup(projects)]);
        report(name, markup);
        if (name === 'C7') writeFileSync(`${OUT}c7-${RUN}.txt`, button(head(markup)));
        if (name === 'C1') console.info(`C12 | accessible name of C1's button: ${accessibleName(button(head(markup)))}`);
    }
    report('C10', body([stageCase()], true));
    setGlyphMode('ascii');
    const ascii = body([flightGroup(CASES['C3 blocked first'])]);
    report('C8', ascii);
    const b = button(head(ascii));
    const words = [...b.matchAll(/data-glyph="([^"]+)"[^>]*>([^<]*)</g)].map((m) => `${m[1]}=${JSON.stringify(m[2])}`);
    console.info(`C8 | glyph texts in button: ${words.join(' ')}`);
    setGlyphMode('icon');
    const onclick = (): void => undefined;
    const calls = [
        { count: 3, label: 'in flight', title: 'tip', tone: 'green', onclick },
        { count: 7, label: 'projects', title: 'tip', onclick },
        { count: 2, label: 'waiting on Ann', title: 'tip', onclick },
        { count: 4, label: 'items', expanded: false, onclick },
        { count: 4, label: 'items', expanded: true, onclick }
    ];
    const c9 = calls.map((props) => render(Disclosure, { props }).body).join('\n');
    writeFileSync(`${OUT}c9-${RUN}.txt`, c9);
    console.info(`C9 | ${readable(c9)}`);
});
```

`.agents/scratch/o225.client.test.ts`:

```ts
import { flushSync, mount, unmount } from 'svelte';
import { it, onTestFinished, vi } from 'vitest';
import CrossLinks from '../../src/lib/views/shared/links/CrossLinks.svelte';
import { setGlyphMode } from '../../src/lib/state/shared/words/text.ts';
import { createClientState } from '../../src/lib/state/client/context.ts';
import { STATE_KEY } from '../../src/lib/state/client/use.ts';
import { TIP_KEY, createTipIds } from '../../src/lib/ui/menu/tip-ids.ts';
import { cell } from '../../tests/ui/frame/rooted.svelte.ts';
import { documentGlobals } from '../../tests/ui/tree/list/mini-dom.ts';
import { CASES, flightGroup } from './o225-fixture.ts';
import type { CrossGroup } from '../../src/lib/state/boards/structure/cross-links.ts';
import type { Project } from '../../src/lib/data/model/index.ts';

type Node = { nodeType: number; localName?: string; attributes?: Map<string, string>; childNodes: Node[]; data?: string };

function markup(node: Node): string {
    if (node.nodeType === 3) return (node.data ?? '').replaceAll('\n', '\\n');
    if (node.nodeType !== 1) return node.childNodes.map(markup).join('');
    const attrs = [...(node.attributes ?? new Map())].map(([k, v]) => ` ${k}="${v.replace(/ ?svelte-[a-z0-9]+/g, '')}"`).join('');
    return `<${node.localName}${attrs}>${node.childNodes.map(markup).join('')}</${node.localName}>`;
}
function all(node: Node, keep: (one: Node) => boolean, found: Node[] = []): Node[] {
    if (node.nodeType === 1 && keep(node)) found.push(node);
    for (const child of node.childNodes) all(child, keep, found);
    return found;
}
const hasClass = (name: string) => (one: Node) => (one.attributes?.get('class') ?? '').split(/\s+/).includes(name);
function headButton(body: Node): Node {
    const head = all(body, hasClass('group-head'))[0];
    return all(head, (one) => one.localName === 'button')[0];
}
function press(button: Node): void {
    for (const symbol of Object.getOwnPropertySymbols(button) as symbol[]) {
        const held = (button as unknown as Record<symbol, Record<string, unknown>>)[symbol];
        const click = held?.click;
        if (typeof click === 'function') {
            click.call(button, { type: 'click', target: button, currentTarget: button });
            return;
        }
    }
    throw new Error('no click handler on the button');
}
function headMarkup(body: Node): string { return markup(all(body, hasClass('group-head'))[0]); }
function words(body: Node): string {
    const tip = all(all(body, hasClass('group-head'))[0], hasClass('words'))[0];
    return tip === undefined ? '(no tooltip)' : JSON.stringify(markup(tip).replace(/<[^>]+>/g, ''));
}
function mounted(groups: () => CrossGroup[]) {
    const context = new Map<unknown, unknown>([[STATE_KEY, createClientState()], [TIP_KEY, createTipIds()]]);
    const { globals, body } = documentGlobals();
    for (const [name, value] of Object.entries(globals)) vi.stubGlobal(name, value);
    const strip = mount(CrossLinks, { target: body as unknown as Element, props: { get groups() { return groups(); } }, context });
    flushSync();
    return { body: body as unknown as Node, strip };
}

it('O225 C6, a group opened', async () => {
    setGlyphMode('ascii');
    onTestFinished(() => vi.unstubAllGlobals());
    for (const name of ['C1', 'C2', 'C3 blocked first', 'C4', 'C5', 'C7']) {
        const group = flightGroup(CASES[name]);
        const { body, strip } = mounted(() => [group]);
        const folded = headButton(body);
        press(folded);
        flushSync();
        const opened = headButton(body);
        press(opened);
        flushSync();
        const closedAgain = headButton(body);
        console.info(`C6 ${name} | same button element folded, opened, folded again: ${String(opened === folded && closedAgain === folded)} | folded again: ${markup(closedAgain)}`);
        press(closedAgain);
        flushSync();
        const members = all(body, hasClass('member')).map((one) =>
            markup(all(one, (n) => n.localName === 'button')[0]).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
        console.info([
            `C6 ${name} | open head button: ${markup(headButton(body))}`,
            `C6 ${name} | head tooltip: ${words(body)}`,
            `C6 ${name} | member buttons' words: ${JSON.stringify(members)}`
        ].join('\n'));
        await unmount(strip);
        vi.unstubAllGlobals();
    }
    setGlyphMode('icon');
});

it('O225 C11, marks follow a new snapshot in the same button', async () => {
    setGlyphMode('ascii');
    onTestFinished(() => vi.unstubAllGlobals());
    const marked = CASES.C1;
    const unmarked: Project[] = marked.map((one) => ({ ...one, chips: [], waitingOn: [] }));
    const snapshot = cell(flightGroup(marked));
    const { body, strip } = mounted(() => [snapshot.get()]);
    const first = headButton(body);
    console.info(`C11 marked | head: ${headMarkup(body)}`);
    snapshot.set(flightGroup(unmarked));
    flushSync();
    const second = headButton(body);
    console.info(`C11 unmarked | head: ${headMarkup(body)} | same button element: ${String(second === first)}`);
    snapshot.set(flightGroup(marked));
    flushSync();
    const third = headButton(body);
    console.info(`C11 marked again | head: ${headMarkup(body)} | same button element: ${String(third === first)}`);
    await unmount(strip);
    setGlyphMode('icon');
});
```

The source above is the programs' code with each file's opening comment left out and some lines joined; the statements are the ones run. The first run of the client program printed the C6 lines without the `same button element folded, opened, folded again` line, which the built run adds.
