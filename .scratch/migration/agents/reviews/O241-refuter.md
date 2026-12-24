# Step O241 refuter report (on migration-O241, base 844a29029)

## Verification (rerun by the reviewer)

All commands ran in the worktree at `nice -n 10`. No process of mine is running: `ps -axo pid,command | grep -E "[v]itest|[k]nip|[s]velte-check"` prints nothing.

| Check of the brief | Result of my rerun |
|---|---|
| 1 `npm run diagrams` | Not run, see "Declined to judge". `diagrams.test.ts`, which holds "are what the source gives now, each file byte for byte", passes when run alone. |
| 2 the brief's vitest folders, 4 workers | exit 1: `Test Files  11 failed \| 148 passed (159)`, `Tests  22 failed \| 2630 passed \| 9 skipped (2661)`. All 22 are `Error: Test timed out in 5000ms.` |
| 2, the 11 files alone with `--testTimeout 180000 --hookTimeout 180000` | exit 0: `Test Files  11 passed (11)`, `Tests  138 passed (138)` |
| 3 prettier over the 41 files | `All matched files use Prettier code style!` |
| 4 eslint over the 26 source and test files | exit 0, no output |
| 5 `npm run check` | `COMPLETED 5016 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| 6 ASCII gate (diagrams left out, the report included) | nothing printed |
| 7 `sh utils/unused-exports.sh`, lines | `321`. Against the base list, `rows.ts: RowIndex` is gone and nothing is added. |
| 8 `quick_add` | two hits, `QuickAdd.svelte:70` and `config/text/views/boards/focus.yml:135`, both the button's catalog key |
| 9 `you / coauthor` | nothing printed |

- **Check 2 against the report.** The report has 10 files and 16 timeouts, I have 11 and 22. My extra files are `glyph-config.test.ts`, `augments.test.ts` and `language.test.ts`. The report's `keys.test.ts` and `boundaries.test.ts` did not time out for me. Every failure in both runs is a time limit.
- **The case program.** I took `focus.case.ts` from the report, changed only its import paths, and ran it from my scratch folder. Its output agrees with the report's "Finished" output for C1 to C18, C20, C21 and C22, and for the printed part of C19. Its last block (C17 and C18) passed the 5 s limit after printing all its lines.
- **`fieldWords`.** I retyped the ten texts from the report. The results are those the report prints.
- **Not in the brief's list, run by me.** `tests/ui/html.dom.test.ts` and `tests/checks/source/html-sites.test.ts`: `Test Files  2 passed (2)`, `Tests  34 passed (34)`.

## Verdicts

Items of "What to build":

| Item | Verdict | Evidence |
|---|---|---|
| 1 Findings | holds | `FocusFindings.svelte`: `drawn = groups.length > 0 \|\| hidden > 0`; `found === null` until the portfolio is there. `hiddenFindings` sits beside `findingGroups` in `groups.ts`. `focus.findings.none` is gone; `none_match` keeps the `.none` style. The effect clears the ask when `!drawn`. `findingsTip` reads `anyFinding`, which is `rows().length > 0`, muted rows included. |
| 2 Hidden tasks | holds | `missing` returns the lines and `hidden.tasks` is that list, so the count is its length. `hiddenTasksRun` orders by `taskGroups`, takes `actions` off each row and keeps label, detail, tail, tone and mark. `CommandCenterView` now hands `marked` to the listed groups. `AttentionLine` has no mark, so the other lines there draw as before. |
| 3 Cards | holds | `next` and the form are gone from the card. The hover is the button's `title`. `iconOnly` is `drawnAsIcon(word, held) && hasGlyph(icon)`, on the word's own icon. A flagged blocked chip keeps tone `red` and the waiting line. See Standards 1 on `field-words.ts`. |
| 4 `focus_icon_only` | holds | It is in `chipWord`, the options catalog, the comment over `chips:` ("three flags") and the example in `docs/templates.md`. No shipped chip carries it. |
| 5 Quick add | holds | `Menu small placement="down"`, last in `end`. The form and the answer are in the Pane's `bar`, each `flex: 1 0 100%`. `quick_add` is out of the shipped list, options, help and comments. |
| 6 Lanes | holds | `laneSub` in `Lanes.svelte` reads the row's `stages`, `chips` and `sub`, and leaves out an empty part with its bar. The words and joins are catalog keys. |

Cases:

| Case | Verdict | Evidence |
|---|---|---|
| C1 | met | Run: no box, and the hover ends "Open Focus." By reading: with no box the effect writes `findingsInView(state)`, so a later finding meets no ask. |
| C2, C3 | met | Run. |
| C4 | met | Run: "Findings 2 hidden", open and folded. |
| C5 | met | Run: no box. By reading: the effect returns at `found === null` before any write. |
| C6, C6a, C7 | met | Run. By reading: `pickAttention` and `foldAttention` both call `onfold(HIDDEN_TASKS)`, which writes a fold and no pick. |
| C8 to C11 | met | Run. |
| C12 | met | Run: follow-up, task, then `Letter: find the address`. By reading: a press takes the line from `tasksHidden.index` and calls `openLine`, as the Tasks box does. |
| C13, C14 | met | Run. `Tooltip` keeps the line breaks. |
| C15 | met | Run on the lane card. By reading: `CardFacts.svelte:146` draws `Chip` without `iconOnly`. |
| C16, C17, C18 | met | Run. |
| C19 | met by reading | A pick is answered after the list has closed and the focus is back. The effect then calls `form?.scrollIntoView({ block: 'nearest' })` in the bar, which does not scroll with the page. |
| C19a | met by reading | `say` makes a new object per answer, so the effect at `Focus.svelte:300` runs even for repeated words. The answer stands under the form, in the bar's own scroll. |
| C19b | met by reading | Under `.cramped`, `.after` wraps with `max-width: 100%`. Wider than the line, it measures as the line's full width, so `room` still finds the fixed controls too wide and `cramped` stays set: no flicker between the states. Once the line is wide enough, it measures at its natural width and the state clears. |
| C19c | met by reading | bits-ui's escape layer calls `preventDefault` on `document`, before `QuickAdd`'s `window` listener. `MultiSelect.svelte:154` does so on its input and empties only its own search. `Tooltip` closes itself on Escape without preventing the key, so an open tooltip does not hold the form open. |
| C20 | met | Run: `no section quick_add`, the other six drawn. |
| C21, C22 | met | Run, all shipped lanes and the two made ones. |

## 1. Spec

none

## 2. Proof

1. **The sanitiser's module was changed, and its guard test is neither run nor named in the report.** `src/lib/ui/html/html.ts:526-552`:
   ```
   -            return text.replace(HTML_PIECE, (piece: string, name: string | undefined) => {
   ...
   +            return judgedTags(text, (piece) => piece, escapeAttribute);
   ```
   - What is wrong: `guarded.md` entry G5 ("Hub or feed text reaches HTML only through the sanitiser") names `html.ts` as its code and `tests/ui/html.dom.test.ts` as its test. `spec.md` says "A step whose change touches an entry's code runs that entry's test." The brief's list does not reach `tests/ui`, because the brief did not foresee this file. `grep -n "tests/ui\|html.dom"` over the report prints nothing. The report still says "What `html.ts` draws is unchanged" and names no run for it.
   - Failure scenario: an error in the lifted rule would let a tag through unescaped, or escape a kept one, on every card. The step would have been handed back without the one test that covers it.
   - Bears on: item 3's evidence, not its behaviour. My run of the test passes (34 passed), so no code change follows from this.

## 3. Standards

1. **`src/lib/ui/html/field-words.ts` (120 lines) is larger than its job.** Lines 19-55, 60-66, 86-96 and 107-108, for example:
   ```
   const INSIDE_A_LINE = ['a', 'b', 'code', 'del', 'em', 'i', 'small', 'span', 'strong', 'sub', 'sup'];
   ...
           case 'html':
               return decodeHTML(judgedTags(token.text, tagWords, (piece) => piece));
   ```
   - The job: one tooltip line for `eli5`, which `projects.yml:55` describes as "The project in two plain sentences". Item 3 asks that the marks of emphasis, code and links and the `$` be left out.
   - What is justified: a small walk over marked's tokens. marked's own `TextRenderer` is not enough. On 15 texts I ran it gave the same words as `fieldWords` for 4, and it leaves the marks of nested emphasis and the `$`.
   - What goes beyond the job: tables, checkboxes, link definitions, formulas alone on their lines, and the tag-by-tag judgement of raw HTML. That last part is the only reason `judgedTags` was lifted out of the sanitiser's module (Proof 1). It also adds a second hand-kept list of elements beside `ALLOWED_TAGS`. `spec.md`: "nothing is built for a need the plan does not name."
   - Failure scenario: `IN_LINE` and `ALONE` are copies of `inlineRule` and `blockRule` of `marked-katex-extension` 5.1.13. When that package changes its rule, the project card draws a formula while the lane card's hover shows its `$`, and nothing reports the difference. An element added to `ALLOWED_TAGS` and not to `INSIDE_A_LINE` splits a word in the hover.
   - Smaller form: keep the walk for text, emphasis, code, links and `$...$`, and let raw HTML stay as written. The change to `html.ts` then falls away, apart from the export of `FIELD_RULE`.
   - Bears on: item 3, which holds in behaviour.

2. **Two sentences on the lane card's hover were neither updated nor listed as re-read.** `config/options/layout.yml:308`: "A lane card shows the full title on hover; a ticker line has no hover title." `config/defaults/layout.yml:356`: "The full title is always on hover."
   - What is wrong: the hover now holds the title, `eli5` and the form. `spec.md` asks that every catalog paragraph describing a changed behaviour be listed as "still true" or "rewritten". `grep -n "layout.yml"` over the report prints nothing. Both sentences are still true of the title, so they are incomplete rather than false.
   - Failure scenario: a reader of the Settings row for `focus_label_mode` is told the hover is the title alone.
   - Bears on: item 3 and the report's list of sentences.

## 4. Behaviour

1. **The Settings row of `focus.sections` changes, and the report does not state it.** `config/options/behavior.yml:567-569`:
   ```
   -        options: [command_center, tasks, findings, quick_add, awaiting, band, lanes]
   +        options: [command_center, tasks, findings, awaiting, band, lanes]
   ```
   - What is wrong: before, the row offers `quick_add` and its help explains where the outcome line goes. After, neither is there. Report line 354 names only the new `focus_icon_only` toggle for the Settings view, and gives that no before and after either. The change itself is what item 5 orders.
   - Failure scenario: the look at landing is read against the report's list, so nobody opens this row.
   - Bears on: item 5's report, not its code.

## Declined to judge

- **`npm run diagrams`**: it writes files. The byte-for-byte test of the committed diagrams passes.
- **The cases' first run, and the three changed tests' failing lines on the unchanged tree**: the base copy is read-only and I did not run there. By reading the diff, 37 described flags and seven sections are what the base holds.
- **How the page looks**: the icon-only chip's capsule and hue beside its neighbours, the wrapped toolbar, the form at the bar's full width over a wallpaper, and the "2 hidden" heading beside the Tasks heading. Reading settles which rules apply, not how they look. The look at landing settles it.
- **Escape while a card holds the keyboard cursor and the Quick add form is open**: `resolve.ts:335` answers Escape by clearing the cursor, and `workbench-keys` then calls `preventDefault` on a `window` listener. Whether that listener runs before `QuickAdd`'s decides if the first Escape also closes the form or only the second does. Pressing Escape in that state on the page settles it.
- **The report's claim that no other line of `docs/HELP.md`, `docs/data-map.md` or `docs/decks.md` is made false**: I searched the Focus and lane lines of the first two and found none. I did not read the three pages whole.

Reviewer usage: a709d67f312afe4c6, claude-opus-5-6, 356608 tokens, 53 tool uses, 729 s.

## Repair round 1, refuted

Reviewer's own runs, in the worktree at `nice -n 10`. No vitest, knip or svelte-check process is left running.

| Check | Result of my run |
|---|---|
| 1 `npm run diagrams` | not run (writes files), see "Declined to judge" |
| 2 the brief's folders, limits 60000, with `tests/ui/html.dom.test.ts` in the same run | exit 1: `Test Files  1 failed \| 159 passed (160)`, `Tests  1 failed \| 2666 passed \| 9 skipped (2676)`. The one failure is `tests/checks/diagrams/palette.test.ts`, `Error: Test timed out in 60000ms.`, while my other checks ran beside it |
| 2, that file alone, limits 180000 | `Test Files  1 passed (1)`, `Tests  1 passed (1)`, tests 27.71s |
| `tests/ui/html.dom.test.ts` | `Test Files  1 passed (1)`, `Tests  15 passed (15)` |
| `tests/checks/source/html-sites.test.ts` | `Test Files  1 passed (1)`, `Tests  19 passed (19)` |
| 3 prettier, the 42 changed files and the report | `All matched files use Prettier code style!` |
| 4 eslint, the 26 source and test files | exit 0, no output |
| 5 `npm run check` | `COMPLETED 5016 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| 6 ASCII gate (diagrams left out, the report included) | nothing printed |
| 7 `sh utils/unused-exports.sh`, lines | `321`; against the base list only `rows.ts: RowIndex` is gone (and the count in its heading line) |
| 8 `quick_add` | `QuickAdd.svelte:70` and `config/text/views/boards/focus.yml:135`, both the button's catalog key |
| 9 `you / coauthor` | nothing printed |

- **`fieldWords`.** I reran the 14 texts of the report's "After the change" block. My output is identical to it (`diff` prints nothing). I then ran about 90 texts of my own. What went wrong is under "Findings".
- **The case program.** I took `focus.case.ts` from the report, changed only its import paths, and ran it from my scratch folder: `Tests  6 passed (6)`. Its output agrees with the report for C1 to C18, C20 to C22 and the printed part of C19.
- **Texts before the round.** I ran the snapshot's `field-words.ts` and `html.ts` from my scratch folder on nine texts. Where a finding says "before the round", this is the run.

### Verdicts

The four findings of the first review:

| Finding | Closed? | Evidence |
|---|---|---|
| Standards 1, `field-words.ts` larger than its job | closed as to size; three small regressions came with it (Spec 1, Behaviour 1, Standards 1) | 120 lines before, 62 after. `judgedTags`, `INSIDE_A_LINE` and the block rule for mathematics are gone. `diff` of `html.ts` against the base copy prints line 549 alone, the export of `FIELD_RULE`. |
| Proof 1, the guard of `html.ts` not run or named | closed | The report names both files and their lines, and my runs give the same. The cause is gone too, since the sanitiser's code is the base's again. |
| Standards 2, two sentences on the lane card's hover | closed | `config/options/layout.yml:308` and `config/defaults/layout.yml:356` are rewritten, and both are true of the code. `LaneCard.svelte` `hover` is title, `eli5`, form. `Ticker.svelte:106` draws `shown.cutText(row)`, which `reveal.svelte.ts` `measureCut` sets to `rowWords(row)` only when the name is wider than its box. `Nodes.svelte` draws `<title>{node.label}</title>`, and `graph.ts` works that label out from `labelMode`. So "always" was false, and rewriting the ticker half was needed. |
| Behaviour 1, the Settings row of `focus.sections` not stated | closed | Lines 12 and 13 of the report's "Every visible change" give before, after and where. Line 14 adds the help of `focus_label_mode`. |

No test, limit or check was removed or loosened to close any of them. The round changed four source and config files and the report, all of them named by the round's brief.

Items of "What to build", for the whole diff:

| Item | Verdict | Evidence |
|---|---|---|
| 1 Findings | holds | `drawn = groups.length > 0 \|\| hidden > 0`. `found` is null until the portfolio is there. `hiddenFindings` stands beside `findingGroups`. The effect clears the ask when `!drawn`. `anyFinding` is `rows().length > 0`. |
| 2 Hidden tasks | holds | `missing` returns the lines, and the count is their number. `hiddenTasksRun` orders them by `taskGroups` and takes the buttons off. `tasksListed` alone decides whether the box or the line says it. |
| 3 Cards | holds for every case of the brief | See Spec 1, Spec 2, Behaviour 1 and Behaviour 2 for `eli5` texts outside the cases. |
| 4 `focus_icon_only` | holds | Shape, options, catalog comment and `docs/templates.md` example are there; no shipped chip carries it. |
| 5 Quick add | holds | `Menu small placement="down"`, last in `end`. The form and the answer are in the Pane's bar. `quick_add` is out of the list, options, help and comments. |
| 6 Lanes | holds | `laneSub` reads the row's `stages`, `chips` and `sub`; the words and joins are catalog keys. |

Cases:

| Case | Verdict | Evidence |
|---|---|---|
| C1 | met | Run: no box, hover ends "Open Focus." Reading: the effect writes `findingsInView(state)` with no box, so a later finding meets no ask. |
| C2, C3 | met | Run. |
| C4 | met | Run: "Findings 2 hidden", open and folded. |
| C5 | met | Run: no box. Reading: the effect returns at `found === null` before any write. |
| C6, C6a, C7 | met | Run. Reading: both presses call `onfold(HIDDEN_TASKS)`, which touches no pick. |
| C8, C9, C10, C11 | met | Run. |
| C12 | met | Run: follow-up, `Letter in 5d`, `Letter: find the address`. Reading: a press calls `openLine` with the row's line. |
| C13, C14 | met | Run. C13 gives title, "A bold idea with a_1 * b and a link.", "Form: conference paper". |
| C15 | met | Run on the lane card. Reading: `CardFacts.svelte:146` hands `Chip` no `iconOnly`. |
| C16, C17, C18 | met | Run. |
| C19, C19a | met by reading | The form and the answer are in `.viewbar`, outside `.body`. Each has an effect that calls `scrollIntoView({ block: 'nearest' })`, and `say` makes a new object per answer. |
| C19b | met by reading | `.line.cramped .after` wraps with `max-width: 100%`. `room` still measures it as the line's full width, so `cramped` stays set. |
| C19c | met by reading | `keyed` returns on `event.defaultPrevented`. `MultiSelect.svelte:154` answers Escape itself. For the open lists I rely on the first review's reading of bits-ui. |
| C20 | met | Run: `no section quick_add`, the other six sections drawn. |
| C21, C22 | met | Run, all shipped lanes and the two made ones. |

### Findings

None is large. All are in `src/lib/ui/html/field-words.ts` and bear on item 3 and on item 1 of the round. None changes the verdict of a case.

**Spec**

1. **A line break written with a backslash leaves the backslash in the hover.** `field-words.ts:54-56`:
   ```
   const text = token.text ?? token.raw;
   const words = token.type === 'text' ? decodeHTML(text) : text;
   return token.raw.endsWith('\n') ? `${words} ` : words;
   ```
   - What is wrong: the round's item 1 says "Two blocks, a line break and any run of spaces give one space." marked's `br` token has no `text`, so its `raw` is used, and for this form of break `raw` is a backslash and a newline.
   - Run: `"one\\\ntwo" => "one\\ two"`. Before the round it gave `"one two"`. The form with two trailing spaces is right.
   - Failure scenario: an `eli5` whose first line ends in a Markdown hard break shows a stray `\` in the middle of the hover. The report's list of texts holds no such break, so it does not say so.

2. **Marks inside mathematics are read as Markdown when emphasis stands around the mathematics.** `field-words.ts:24`:
   ```
   /** The reader of a field; mathematics is a token of its own, so no mark inside it is Markdown. */
   ```
   - What is wrong: the round's item 1 says "The text inside mathematics is never read as Markdown." marked finds the end of an emphasis before the extension is asked, so a `*` in the formula closes it.
   - Run: `"*We use $a*b$ here*" => "We use $ab$ here*"`. The snapshot gives the same, so the round kept this rather than made it. The plain and the `**` forms are right.
   - Failure scenario: an emphasised sentence that holds a product written with `*` loses the `*` and keeps both `$` and a stray `*`. The comment is false for that text.

**Proof**

none

**Standards**

1. **The comment over `MARKS` is false, and the rule that rests on it puts a space inside a sentence.** `field-words.ts:41-42`:
   ```
   /** The marks that hold words inside a line; any other token that holds tokens is a block. */
   const MARKS = ['strong', 'em', 'del', 'link'];
   ```
   - What is wrong: marked 18.0.12 gives an image inside a line `tokens` of its own (its lexer output for `see ![pic](a.png).` shows it), so an image counts as a block and gets a space after it.
   - Run: `"see ![pic](a.png)." => "see pic ."`. Before the round it gave `"see pic."`. The report states the result as judgment call 2, but the comment in the code still says the opposite.
   - Failure scenario: a reader who trusts the comment adds an inline token that holds tokens and gets the same stray space. An image in `eli5` is unlikely, so the visible effect is small. Naming `image` in the list makes both the comment and the words right.

**Behaviour**

1. **A price before a bracket that opens on mathematics loses its `$`, and the mathematics keeps one.** `field-words.ts:17`:
   ```
   const MATHS = /(\${1,2})(?![\s$])((?:\\.|[^\\$\n])+)(?<!\s)\1(?![\d$])/;
   ```
   - What is wrong: the opening sign of the bracketed mathematics is taken as the closing sign of the price. The report's judgment call 1 states only the form `$5 (US$)`, where both signs go. It does not state this one, where one wrong sign is left behind.
   - Runs:
     - `"cost ($5) and gain ($x$)" => "cost (5) and gain (x$)"`. Before the round it was left as written.
     - `"costs $5 ($k$ folds)" => "costs 5 (k$ folds)"`. Before the round it was wrong in another way, `"costs 5 ($k folds)"`.
     - `"costs $5 (US$) each" => "costs 5 (US) each"`. Before the round it was right.
   - Failure scenario: "The kit costs $5 per scan ($n$ scans a year)" reads "costs 5 per scan (n$ scans a year)" in the hover, so the price has lost its currency.
   - Smallest cure by reading, not run: do not let a closing sign follow an opening bracket, `(?<![\s([])` in place of `(?<!\s)`. The first two texts then come right. The `(US$)` form stays as the report states it.

2. **Text that only resembles an entity is decoded.** `field-words.ts:55`:
   ```
   const words = token.type === 'text' ? decodeHTML(text) : text;
   ```
   - What is wrong: `decodeHTML` accepts the old entity names without their semicolon. marked treats an entity as one only with its semicolon, so the project card shows such text as written.
   - Runs: `"see https://x.org/?a=1&copy=2 now" => "see https://x.org/?a=1<copyright sign>=2 now"`, and `"if a&not b"` gives `a<not sign> b`. The snapshot gives the same for the address.
   - Failure scenario: a web address with a parameter named `copy`, `reg`, `not` or `lt` is shown altered in the hover and correctly on the project card. `decodeHTMLStrict` of the same package leaves both texts as written and still turns `&amp;` into `&` (run).

### Declined to judge

- **`npm run diagrams`**: it writes files. The tests of `tests/checks/diagrams` pass, the palette one when run alone.
- **The report's own round-1 run of check 2 (`Test Files 159 passed (159)`)**: in my run one of the 159 files ran out of time at 60 s and passed alone. The difference is a time limit under load. I did not repeat the whole list to get a clean line.
- **The report's "Before the change" outputs and the first run of the cases on the unchanged tree**: I reran only nine texts of my own on the snapshot, and nothing on the base copy, which is read-only.
- **How the page looks**: the icon-only chip beside its neighbours, the wrapped toolbar, the form at the bar's width over a wallpaper, the "2 hidden" heading beside the Tasks heading, the length of the three-line hover, and the Settings rows. The look at landing settles these.
- **Every press, focus, scroll and key (C1's press, C5's ask, C6 and C12's presses, C19 to C19c)**: read, not run, since I start no server.
- **Escape with the Quick add form open while a card holds the keyboard cursor**: which of the two window listeners runs first was not settled by the first review, and I did not settle it. Pressing Escape in that state on the page does.

Reviewer usage: accf9738cbb7a0638, claude-opus-5-6, 234623 tokens, 24 tool uses, 556 s.

## Closed

- First run, all four findings: closed in repair round 1 (`agents/briefs/O241-round1.md`).
- Round 1, Spec 1 (the backslash of a hard line break stays in the words): fixed at landing, `src/lib/ui/html/field-words.ts`, a line break gives one space.
- Round 1, Spec 2 (a star inside mathematics inside an emphasis is read as Markdown): fixed at landing, `field-words.ts`, the reader's emphasis search passes over mathematics.
- Round 1, Standards 1 (the comment of `MARKS` is false and an image gets a stray space): fixed at landing, `field-words.ts`, the list holds the image.
- Round 1, Behaviour 1 (a price before bracketed mathematics loses its dollar sign): fixed at landing, `field-words.ts`, the mathematics pattern.
- Round 1, Behaviour 2 (`&copy` without its semicolon is decoded): fixed at landing, `field-words.ts`, the strict decoder.
- Declined points on the page's look, the presses and Escape with a selected card: settled by the look at landing (`agents/reviews/O241-landing.md`).
