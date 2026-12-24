# Report: O241, Focus: no empty boxes, hidden tasks as one line, shorter project cards, Quick add in the toolbar, and lanes that say what puts a project on them

## Not done

Everything in the brief is done.

What no run of mine shows: a press, a pick, the focus, a scroll and a key need a page, and a builder runs none. C1 (the ask to scroll), C5 (the ask kept), C6 and C12 (the presses), C19, C19a, C19b and C19c were checked by reading, below, and the look at landing is their proof.

## Open items of the state file, verbatim

> ## Open items (only what Axel must rule on; every report tells him these in plain words, decisions first, until he has ruled)
>
> An entry leaves this list for the closed log the moment Axel rules on it. What a review or a look found and no brief covered is not an open item: it is folded into an existing step in `plan.md` (Z468), never booked as a step of its own.

The section holds no entry.

## The cases: first run on the unchanged tree, and the run on the finished tree

Command of both runs, from the worktree's root: `unset TMPDIR; nice -n 10 npx vitest run --config .agents/scratch/vite.cases.ts --reporter=dot 2>/dev/null | grep -v "strict mode\|^stderr"`. The program's two files are quoted in full at the end of this report. Between braces the program prints a fold control with its state and name, a native title and an image's name; `under:` is a row set in; a tooltip's hidden copy of its words follows the control it belongs to. The first run found no case the brief's rules get wrong.

On the unchanged tree every page of the program that draws the findings section without a finding ends with these lines, and I leave them out below wherever a case is not about them:

```
{fold true: Fold Findings} Fold Findings Findings
No findings: every id resolves, every status is in the vocabulary, and the audit has nothing open.
Quick add: + follow-up + subtask + deadline
```

### C1, no finding, none muted

- First: the three lines above. Hover: `0 findings: the errors in the files and the configuration, and what the audit has open. Open the findings section of Focus.`
- Finished: the page ends with its Tasks box; no Findings line. Hover: `0 findings: the errors in the files and the configuration, and what the audit has open. Open Focus.`
- The press and the later finding, by reading `FocusFindings.svelte`. First: the box is always drawn, so the press scrolls to it. Finished: the effect returns while `found === null`; with the portfolio there and `!drawn` it writes `findingsInView(state)`, which takes the ask out, so a finding that appears afterwards finds no ask.

### C2, only muted findings

First and finished, the same:

```
{fold true: Fold Findings} Fold Findings Findings
Hubs and folders
2 muted {fold false: Unfold 2 muted} Unfold 2 muted
```

### C3, a search that matches none

First and finished, the same (the search box has no words in this print):

```
{fold true: Fold Findings} Fold Findings Findings
No finding matches the search.
```

### C4, both findings of a project Mine only hides

```
First, open:      {fold true: Fold Findings} Fold Findings Findings
                  No findings: every id resolves, every status is in the vocabulary, and the audit has nothing open.
First, folded:    {fold false: Unfold Findings} Unfold Findings Findings
Finished, open:   {fold true: Fold Findings} Fold Findings Findings 2 hidden
Finished, folded: {fold false: Unfold Findings} Unfold Findings Findings 2 hidden
```

### C5, the portfolio not arrived

- First: the box with "No findings: ...". Finished: no box; the page is its header, the filter line and `- none -`.
- The ask, by reading: first `whole === null` and finished `found === null` return before anything is written, so the ask is kept.

### The findings item's other hovers, both runs the same

```
2 open:             2 findings: ... Open the findings section of Focus.
0 open, muted ones: 0 findings: ... Open the findings section of Focus.
section off:        0 findings: ... Focus's findings section is turned off in focus.sections.
```

### C6, three tasks hidden by a Tier pick

```
First, closed and open:
{fold true: Fold Command center} Fold Command center Command center
At a glance
One event today
{fold true: Fold Tasks} Fold Tasks Tasks 3 hidden

Finished, closed:
{fold true: Fold Command center} Fold Command center Command center
At a glance
One event today
All tasks hidden (3) {fold false: Unfold All tasks hidden (3)} Unfold All tasks hidden (3)

Finished, open:
{fold true: Fold Command center} Fold Command center Command center
At a glance
One event today
All tasks hidden (3) {fold true: Fold All tasks hidden (3)} Fold All tasks hidden (3)
under: The project one: send it 2d ago
under: The project one: write the letter in 3d
under: The project one: read it
```

The presses, by reading `CommandCenter.svelte`: `pickAttention` and `foldAttention` both call `onfold(HIDDEN_TASKS)` for the line, which is the board's `fold`; it turns the key over in the tab's state and writes no pick and no window.

### C6a, the same with the command center folded

```
First:    {fold false: Unfold Command center} Unfold Command center Command center
          {fold true: Fold Tasks} Fold Tasks Tasks 3 hidden
Finished: {fold false: Unfold Command center} Unfold Command center Command center
```

### C7, the Tasks ahead window as the only filter

The two results of C6, closed, word for word, in each run.

### C8, one of three hidden

First and finished, the same:

```
{fold true: Fold Tasks} Fold Tasks Tasks 1 hidden
Subtasks
The project soft: b done agent 1w 1mo hide del
The project soft: c done agent 1w 1mo hide del
```

### C9, no task at all

First: no Tasks box. Finished: no Tasks box, no command center and no line; the page is its header and the filter line.

### C10, nothing else in the command center

```
First:    {fold true: Fold Tasks} Fold Tasks Tasks 3 hidden
Finished: {fold true: Fold Command center} Fold Command center Command center
          At a glance
          All tasks hidden (3) {fold false: Unfold All tasks hidden (3)} Unfold All tasks hidden (3)
```

### C11, sections without command_center

First and finished: `{fold true: Fold Tasks} Fold Tasks Tasks 3 hidden`. With `tasks` left out instead: neither a box nor the line, in both runs.

### C12, a task, its subtask and a follow-up, all hidden

```
First:    {fold true: Fold Tasks} Fold Tasks Tasks 3 hidden        (hidden.tasks: 3)
Finished: {fold true: Fold Command center} Fold Command center Command center
          At a glance
          All tasks hidden (3) {fold true: Fold All tasks hidden (3)} Fold All tasks hidden (3)
          under: The project one - ask the editor
          under: Letter in 5d
          under: Letter: find the address
```

The Tasks box with nothing hidden, both runs, for the order: Follow-ups `The project one - ask the editor`, Tasks `Letter in 5d`, under it `find the address`. `hidden.tasks` of the finished tree is the list of those three lines. The presses, by reading: `pickAttention` finds the row's line in `tasksHidden.index` and calls `openLine(client, task, onproject)`, the call the Tasks box makes.

### C13 to C16, the cards

```
C13 first:    {title: The project one} The project one {fold false: Move to} Move to Move to
              conference paper Form: conference paper
              Write the paper.
C13 finished: The project one The project one
              A bold idea with a_1 * b and a link.
              Form: conference paper {fold false: Move to} Move to Move to
C14 first:    {title: The project one} The project one {fold false: Move to} Move to Move to
C14 finished: The project one The project one {fold false: Move to} Move to Move to
C15, C16 first:    private repository Status: private repository words alone Status: words alone odd words Status: odd words
C15, C16 finished: {image: private repository} Status: private repository words alone Status: words alone odd words Status: odd words
C15 flagged and blocked, first:    stuck here Status: stuck here / Blocked
C15 flagged and blocked, finished: {image: stuck here} Status: stuck here / Blocked
```

- In "C13 finished" the first "The project one" is the name and the rest, up to the fold control, is the tooltip's copy of the hover, three lines.
- The project board card of C15, by reading: `CardFacts.svelte` hands `Chip` the words and no `iconOnly`, and the file is unchanged.
- The function that reads `eli5`, `fieldWords`, run by itself: its texts and their words are under "Repair round 1".

### C17 and C18, the setting

```
C17 beside, blocked: yes please, both runs
  schema: line 2 | chips.x.blocked must be true or false, not a string     merge: chips.x.blocked must be true or false
C17 focus_icon_only: yes please
  first    schema: line 2 | undeclared key chips.x.focus_icon_only         merge: unknown key chips.x.focus_icon_only
  finished schema: line 2 | chips.x.focus_icon_only must be true or false, not a string
           merge: chips.x.focus_icon_only must be true or false
C17 beside, focus_icon_only: true
  first    schema: line 2 | undeclared key chips.x.focus_icon_only         merge: unknown key chips.x.focus_icon_only
  finished schema: []                                                      merge: []
C18 focus_icon_only on a stage, both runs
  schema: line 2 | undeclared key stages.x.focus_icon_only                 merge: unknown key stages.x.focus_icon_only
C18 beside, any unknown key, both runs
  schema: line 2 | undeclared key stages.x.nosuchkey                       merge: unknown key stages.x.nosuchkey
```

### C19 to C19c, Quick add

- First, printed: the row `Quick add: + follow-up + subtask + deadline` in the scrolling page, after the findings. Finished, printed: the filter line ends `... Tasks ahead: any {fold false: Quick add} Quick add Quick add`, and after Clear all while something is set (C9's page: `... Tasks ahead: any Clear all {fold false: Quick add} Quick add Quick add`).
- C19, by reading. First: the form and the outcome line are in the page's scrolling body. Finished: both are in the Pane's `bar` snippet, outside that body. The form's effect calls `scrollIntoView({ block: 'nearest' })` when it opens or changes kind, and the answer's effect does so for each answer.
- C19a, by reading. First: no bar holds the answer. Finished: the bar scrolls by itself past half the pane (`Pane.svelte`, `max-height` and `overflow-y: auto`), and the answer, under the form, is scrolled into view in it.
- C19b, by reading `FilterBar.svelte`. First: `.after` is `flex: none` in a line whose overflow is hidden, so what is past the pane's edge is cut, and Quick add is not in the line. Finished: `.line.cramped .after { flex-wrap: wrap; max-width: 100% }`, so the end's controls wrap inside the pane's width.
- C19c, by reading. First: `QuickAdd`'s window listener closes the form on every Escape. Finished: it returns on `event.defaultPrevented`; bits-ui's Escape layer (the button's list, the filter lists) and `MultiSelect.svelte:154` (the people search) call `preventDefault`. The form's text is held in the form, which stays mounted.

### C20, quick_add still listed

```
First:    findings []    sections command_center, tasks, findings, quick_add, awaiting, band, lanes
Finished: findings "focus.sections: focus.sections: no section quick_add"
          sections command_center, tasks, findings, awaiting, band, lanes
```

### C21 and C22, the sub-lines

```
First                                                   Finished
Run: experiments / getting the numbers                  Run: exploring | experiments / getting the numbers
Push: drafting toward first submission                  Push: in-prep, submit-ready | drafting toward first submission
Revise: back from a venue (R&R or reject)               Revise: revision | back from a venue (R&R or reject)
Review: under peer review, hands off                    Review: submitted | under peer review, hands off
Blocked: waiting on you / coauthor                      Blocked: tag: blocked | waiting on you or a coauthor
Backburner: deprioritized, not being worked             Backburner: tag: parked | deprioritized, not being worked
Scope: shaping + novelty check                          Scope: scoping | shaping + novelty check
De-risk: Tier-0 go / no-go pilot                        De-risk: de-risking | Tier-0 go / no-go pilot
Build: strongest version -> manuscript                  Build: building | strongest version -> manuscript
Umbrella: administrative parents of other projects      Umbrella: umbrella | administrative parents of other projects
Idea: ideas not started yet: drag onto a lane ...       Idea: nascent | ideas not started yet: drag onto a lane ...
Held (chips blocked and on-hold, no sub): empty line    Held: tags: blocked, on-hold
Bare (a sub alone): only words                          Bare: only words
```

(For Held the program printed the next line of the page on the first run, `- none -`, since its sub-line was empty.)

## Done and not done

| Item | State | Shown by |
|---|---|---|
| 1 Findings | done | C1 to C5 and the hovers |
| 2 Hidden tasks | done | C6 to C12 |
| 3 Cards | done | C13 to C16 |
| 4 `focus_icon_only` | done | C15 to C18; `config-folder.test.ts` counts 38 described flags |
| 5 Quick add | done | C19 to C20, the DOM parts by reading |
| 6 Lanes | done | C21, C22 |

The checks, each run after the last change at `nice -n 10`:

| Check | State | Output |
|---|---|---|
| 1 `npm run diagrams` | done | exit 0; six files of `docs/diagrams/` rewritten: `layer-views`, `layers` and `writes`, `.dot` and `.svg` |
| 2 the brief's vitest folders | done | with `--testTimeout 60000 --hookTimeout 60000`, on the tree of repair round 1: exit 0, `Test Files 159 passed (159)`, `Tests 2652 passed / 9 skipped (2661)` |
| 3 prettier | done | `All matched files use Prettier code style!` |
| 4 eslint | done | exit 0, no output |
| 5 `npm run check` | done | `COMPLETED 5016 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| 6 the ASCII gate | done | nothing printed |
| 7 `sh utils/unused-exports.sh`, lines | done | `321`; against the base the type `RowIndex` of `rows.ts` is off the list and nothing is added |
| 8 `quick_add` | done | two hits, both the catalog key of the button's words: `QuickAdd.svelte:70` and `config/text/views/boards/focus.yml:135` |
| 9 `you / coauthor` | done | nothing printed |

With vitest's own limit of 5000 ms and four workers, tests of check 2 that read the whole tree run out of time on this machine; the raised limits change no assertion.

The three changed tests on the unchanged source (`npx vitest run --maxWorkers=3 --reporter=dot` over the three files): `2 failed | 32 passed | 2 skipped`.

- `config-folder.test.ts:630:22`: `AssertionError: expected [ { key: 'stages.idea', ...(1) }, ...(36) ] to have a length of 38 but got 37`
- `focus-sections.test.ts:30:56`: `AssertionError: expected [ 'command_center', 'tasks', ...(5) ] to deeply equal [ 'command_center', 'tasks', ...(4) ]`, with `+   "quick_add",`
- `logged-out.test.ts` passes on both trees: its input gains a field and none of its assertions changes.

All three pass on the finished tree, within check 2.

No history words: a search of every added line for before, used to, no longer, still, previously, now, formerly, anymore, new, old and the step's id prints only the parameter `now` and "new" in its plain sense ("a new value", "a new answer", "a new tab's", `new RegExp`, `new Marked`). `history.test.ts` passes.

## Files, with line counts

```
 369 config/catalogs/vocab.yml                        314 src/lib/views/boards/focus/CommandCenter.svelte
1029 config/defaults/behavior.yml                     211 src/lib/views/boards/focus/CommandCenterView.svelte
2147 config/options/behavior.yml                      519 src/lib/views/boards/focus/Focus.svelte
 522 config/options/catalogs/vocab.yml                 78 src/lib/views/boards/focus/FocusBar.svelte
 294 config/text/statusbar.yml                         86 src/lib/views/boards/focus/QuickAdd.svelte
 174 config/text/views/boards/focus.yml               237 src/lib/views/boards/focus/Tasks.svelte
 677 docs/HELP.md                                     120 src/lib/views/boards/focus/command-lines.ts
2058 docs/templates.md                                360 src/lib/views/boards/focus/findings/FocusFindings.svelte
 665 src/lib/data/shapes/catalog-files/vocab.ts       382 src/lib/views/boards/focus/lanes/LaneCard.svelte
 272 src/lib/shell/status/entries/bar-entries.svelte.ts   399 src/lib/views/boards/focus/lanes/Lanes.svelte
 799 src/lib/state/boards/focus.ts                    287 src/lib/views/shared/forms/bar/FilterBar.svelte
 786 src/lib/state/boards/focus/filter.ts             378 src/routes/+page.svelte
 336 src/lib/state/boards/focus/tab.ts                752 tests/checks/config/config-folder.test.ts
 528 src/lib/state/shared/words/tones.ts               52 tests/data/sources/config/settings/focus-sections.test.ts
 164 src/lib/state/system/findings/groups.ts          267 tests/server/machine/usage/logged-out.test.ts
 849 src/lib/state/workbench/navigation/status.ts     349 src/lib/ui/controls/Chip.svelte
 826 src/lib/ui/html/html.ts                           62 src/lib/ui/html/field-words.ts (new)
 368 config/options/layout.yml                        363 config/defaults/layout.yml
```

And the six files of `docs/diagrams/`.

Outside the brief's list, all for item 3's hover:

- `src/lib/ui/html/field-words.ts`, new: `fieldWords(text)`, a short field of Markdown as the words a reader sees. The project had no such function: `plainText` of `data/prose/literature.ts` reads HTML and no Markdown, and `ui/html/html.ts` gives HTML.
- `src/lib/ui/html/html.ts`: `FIELD_RULE` is exported, and nothing else differs from the base copy (`diff` prints line 549 alone).
- `config/options/layout.yml` and `config/defaults/layout.yml`: the help of `focus_label_mode` and the comment over it, joined to the step's paths by repair round 1.

In the brief's list and unchanged: `rows.ts`; `RecordPick.svelte`, whose head comment ("Quick add on Focus draws it") is still true; `focus-sections.ts`, whose comments name no `quick_add`.

## Edits to existing assertions

- `tests/checks/config/config-folder.test.ts`. Before: comment "2 chip flags (`blocked`, `parked`)", `expect(keys).toHaveLength(37)`. After: "3 chip flags (`blocked`, `parked`, `focus_icon_only`)", `expect(keys).toHaveLength(38)`.
- `tests/data/sources/config/settings/focus-sections.test.ts`. Before: the expected list holds `'quick_add'` between `'findings'` and `'awaiting'`. After: it does not.
- `tests/server/machine/usage/logged-out.test.ts`: the input of `statusWords` gains `anyFinding: false`. No assertion, allow list or predicate changed.

## Judgment calls the brief left open

1. The number at the end of the findings heading leaves muted findings out: a muted finding is drawn in the muted group whatever the filter.
2. `StatusWords` has a field of its own, `anyFinding`, for "no finding at all, muted ones included", beside the count of open ones.
3. The fold key of the hidden tasks is `attention:hidden_tasks`, with one colon where a view's line has two.
4. `Focus.svelte` hands the Tasks section 0 hidden lines while the command center lists them; `tasksListed` is the one place that decides which of the two says it.
5. Each answer of a write is a new value, so an answer with the same words as the one before it is scrolled into view too.
6. The answer line breaks a long word (`overflow-wrap: anywhere`), since the bar would otherwise scroll sideways.
7. The form is scrolled into view on a change of kind as well as on opening.
8. The Quick add button has no glyph, as the window buttons have none.
9. The prop of `Chip.svelte` is `iconOnly`. Such a chip has the focus ring of the other chips, 1 px in the accent.
10. Mathematics in `eli5` is shown as its source without the `$`, as the brief says: `$\alpha_1$` reads `\alpha_1`. HTML in the text, a tag of any name included, stays as written.
11. The words for the chips are one plural key, `focus.lane_tags` (`one: 'tag: {0}'`, `other: 'tags: {0}'`), with the joins `focus.lane_words_join` and `focus.lane_parts_join`.
12. A row that wrongly names both stages and chips, which the config check reports, says both, joined by the bar.
13. A chip of `status.chips` that is spelled as the project's own form is drawn as a chip ("Status: ..."), since the card draws no form; the hub check already reports a form written as a chip.
14. The example in `docs/templates.md` is `private-data: { label: private data, icon: lock, focus_icon_only: true }`.

## Every visible change, with where to see it

All in Focus, except 3.

1. No finding at all. Before: a Findings box with "No findings: every id resolves, ...". After: no box. State: a workspace with no open and no muted finding.
2. Only findings of records the filters hide. Before: the same sentence. After: the heading "Findings" with "2 hidden" at its end, open or folded. State: findings of one project alone, and a pick that hides it.
3. Status bar, findings item, no finding at all. Before: the hover ends "Open the findings section of Focus." After: "Open Focus." State: as 1.
4. All tasks hidden. Before: a Tasks heading with "3 hidden". After: no Tasks box, and At a glance ends "All tasks hidden (3)", which folds open to the tasks, set in, without buttons. State: a Tier pick that no project with a task has.
5. A project card on a lane. Before: name, tags with the form, waiting line, the text of `next`. After: name, tags without the form, waiting line. State: a project with `form` and `next`.
6. The hover of a card's name. Before: the full title, as the browser's own tooltip. After: the title, `eli5` and "Form: ...", each on its line, in the app's tooltip, on keyboard focus too. State: a project with `eli5` and `form`.
7. A tag with `focus_icon_only: true`. Before: icon and words. After: the icon alone in the same capsule, "Status: <words>" on hover and on keyboard focus. State: the flag set on a chip with an icon.
8. Quick add. Before: a row in the page with "Quick add:" and three buttons. After: the button "Quick add", last in the toolbar, listing Follow-up, Subtask and Deadline; the form opens under the toolbar. Before: a second press on the open kind closes the form. After: a pick only opens, and Cancel, a save or Escape closes. State: any; then a narrow pane, and Escape in the people search with text typed.
9. What a write did. Before: under the Quick add row, in the scrolling page. After: under the toolbar. State: any write of the board with the page scrolled to its foot.
10. A lane's sub-line. Before: "drafting toward first submission". After: "in-prep, submit-ready | drafting toward first submission". State: any lane.
11. The Blocked lane. Before: "waiting on you / coauthor". After: "tag: blocked | waiting on you or a coauthor".

In the Settings view:

12. The row `focus.sections` (Focus board). Before: it offers `quick_add` among its sections, and its help says "the line saying what a quick add did is drawn after quick_add, or at the top of the board without it". After: it offers command_center, tasks, findings, awaiting, band and lanes, and its help says nothing of a quick add. State: the row open, its choices and its help in view.
13. The row of the vocabulary's `chips` (Vocabulary). Before: a chip has a key, a label, an icon and the toggles `blocked` and `parked`. After: it has the toggle `focus_icon_only` too, with the help "a chip a Focus lane card draws as its icon alone, with its words on hover; a chip with no icon keeps its words". State: the editor of one chip open.
14. The help of the row `focus_label_mode` (Project labels). Before: it ends "A lane card shows the full title on hover; a ticker line has no hover title." After: it ends "The hover of a lane card's name shows the full title, the project's eli5 and its form; the hover of a ticker line holds the line as it is drawn, and only where it is cut." State: the row's help in view.

## Sentences of documents re-read

- `docs/HELP.md:105`: rewritten, in the ruled words.
- `docs/HELP.md:103`, `:106` to `:111` (lanes, card order, command center, filter line, Mine only, band): still true. `:108` lists what the command center holds and does not name the line of the hidden tasks; it states nothing false.
- `docs/HELP.md:88` to `:98` (the status bar), `:115` to `:117` (the Awaiting board): still true.
- `docs/data-map.md:94`, `:97` to `:102`, `:197`, `:294`, `:388`, `:415`, `:419`, `:433`, `:435`, `:513`, `:520`: still true. No line of `docs/HELP.md` or `docs/data-map.md` is made false.
- `docs/decks.md:161`, `:307`, `:316` (the deck's own `eli5`): still true.
- `docs/templates.md`, the chips example: one line added.
- `README.md:13`, `:38`, `:40`: still true. The picture `docs/images/focus.png` is the orchestrator's at landing.
- `config/catalogs/vocab.yml`, the comments over `forms:` and `chips:`: rewritten. `config/defaults/behavior.yml`, the comment over `focus.sections`, and its help in `config/options/behavior.yml`: rewritten.
- `config/options/layout.yml:308`, the help of `focus_label_mode`: its last sentence rewritten. `config/defaults/layout.yml:356`, the comment over it: "The full title is always on hover." rewritten.
- `src/lib/data/shapes/catalog-files/vocab.ts`, the sentence on `sub`, and `config/options/catalogs/vocab.yml`, the same ("the line drawn under the lane's label"): still true.

## Anything wrong in the brief

Nothing. The base's export list holds 322 lines, as the brief says; the finished tree's 321.

## The case-run program

`.agents/scratch/vite.cases.ts`:

```ts
// The case-run program's vitest config: the repository's own, with the scratch program as its files.
import root from '../../vite.config.ts';

export default async (env: { mode: string; command: 'build' | 'serve' }) => {
    const made = (await (root as unknown as (at: typeof env) => unknown)(env)) as {
        test: Record<string, unknown>;
    };
    const { projects: _projects, ...test } = made.test;
    return {
        ...made,
        test: {
            ...test,
            environment: 'node',
            expect: { requireAssertions: false },
            include: ['.agents/scratch/*.case.ts']
        }
    };
};
```

`.agents/scratch/focus.case.ts`:

```ts
// Prints what the Focus view draws for the input of each case, rendered on the server as the unit
// suite renders a view. It asserts nothing.
import { render } from 'svelte/server';
import { it } from '../../tests/fixtures/scratch.ts';
import { plantScratch } from '../../tests/fixtures/scratch.ts';
import { clientContext, emptyClient } from '../../tests/fixtures/client.ts';
import { hubVocabs, portfolioConfigFrom } from '../../src/lib/data/index.ts';
import { createChecker } from '../../src/lib/data/snapshot/schema/check.ts';
import { folderGlobs } from '../../src/lib/data/sources/documents/folder-globs.ts';
import {
    engineDir,
    glyphCatalog,
    loadConfig,
    textCatalog
} from '../../src/lib/data/sources/config.ts';
import { buildHubs } from '../../src/lib/server/root/watch/build.ts';
import { setCatalog, setGlyphs } from '../../src/lib/state/shared/words/text.ts';
import { setVocab } from '../../src/lib/state/shared/words/tones.ts';
import { focusFindings } from '../../src/lib/data/sources/config/sections/focus.ts';
import { focusPage } from '../../src/lib/state/boards/focus/filter.ts';
import * as status from '../../src/lib/state/workbench/navigation/status.ts';
import * as focus from '../../src/lib/state/boards/focus.ts';
import Focus from '../../src/lib/views/boards/focus/Focus.svelte';
import { checkDocument } from '../../src/lib/data/snapshot/schema/check.ts';
import { schemaFor } from '../../src/lib/data/snapshot/schema/set.ts';
import { buildOneHub, placesOfHub } from '../../tests/fixtures/hubs/hub-build.ts';

type Map1 = Record<string, unknown>;
const { config: SHIPPED } = loadConfig(engineDir());
const CATALOG = textCatalog(SHIPPED);
setCatalog(CATALOG);
setGlyphs(glyphCatalog(SHIPPED));

const day = (days: number): string =>
    new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);

const project = (id: string, tier: string, rest: string): string =>
    `id: ${id}\ntitle: The project ${id}\ntier: ${tier}\nlead: [ann]\nstage: exploring\n${rest}`;

const TASKS = (tasks: string): string => `title: Tasks\nentries:\n${tasks}`;

type World = { files: Record<string, string>; self?: string; config?: Map1 };

function snapshotOf(world: World) {
    const config = { ...SHIPPED, ...world.config };
    const portfolio = portfolioConfigFrom(config);
    const hub = plantScratch('oculus-cases-', {
        '.oculus/data/people/people.yml':
            'entries:\n  - { key: me, name: Me Self }\n  - { key: ann, name: Ann Other }\n',
        ...world.files
    });
    const primary = { key: 'hub', dir: hub, portfolio, workspace: null };
    const read = {
        primary,
        others: [],
        config: portfolio,
        order: ['hub'],
        self: world.self ?? ''
    };
    return buildHubs(read, 0, createChecker(), null, folderGlobs()).snapshot;
}

/** The markup as the words a reader sees, one line per block, with titles and labels in braces. */
function words(html: string): string {
    return html
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(/<svg[\s\S]*?<\/svg>/g, '*')
        .replace(/<(style|script)[\s\S]*?<\/\1>/g, '')
        .replace(/<button[^>]*aria-expanded="(true|false)"[^>]*aria-label="([^"]*)"[^>]*>/g, ' {fold $1: $2} ')
        .replace(/<button[^>]*aria-label="([^"]*)"[^>]*aria-expanded="(true|false)"[^>]*>/g, ' {fold $2: $1} ')
        .replace(/<span class="name[^"]*" title="([^"]*)">/g, ' {title: $1} ')
        .replace(/<span[^>]*role="img"[^>]*aria-label="([^"]*)"[^>]*>/g, ' {image: $1} ')
        .replace(/<\/(li|p|div|section|header|h2)>/g, '\n')
        .replace(/<li[^>]*class="[^"]*under[^"]*"[^>]*>/g, '    under: ')
        .replace(/<[^>]*>/g, ' ')
        .replace(/&amp;/g, '&')
        .split('\n')
        .map((line) => line.replace(/[ \t]+/g, ' ').trim())
        .filter((line) => line !== '')
        .join('\n');
}

type Run = {
    world: World;
    state?: Map1;
    sections?: string[];
    findings?: Map1[];
    muted?: string[];
    glance?: boolean;
    noPortfolio?: boolean;
};

function drawn(run: Run): { text: string; client: ReturnType<typeof emptyClient> } {
    const config = {
        ...SHIPPED,
        ...run.world.config,
        focus: {
            ...(SHIPPED.focus as object),
            ...(run.sections === undefined ? {} : { sections: run.sections })
        },
        audit_ignore: run.muted ?? []
    };
    const client = emptyClient();
    const vocabs = hubVocabs({ primary: 'hub', folders: ['hub'], own: config }, null, []);
    setVocab(vocabs);
    const snapshot = run.noPortfolio === true ? null : snapshotOf(run.world);
    if (snapshot !== null) (snapshot as unknown as Map1).findings = run.findings ?? [];
    client.entities.portfolio = () => snapshot;
    client.entities.config = () =>
        ({ config, hubs: vocabs, text: CATALOG, findings: [], from: {} }) as never;
    client.selectors.configMap = () => config;
    client.fs.roots = () => [{ key: 'hub', dir: '/hub', hub: true }];
    client.fs.primary = () => 'hub';
    client.registry.viewFor = ((id: string) =>
        run.glance === true && id === 'calendar'
            ? {
                  id,
                  attention: () => [
                      { key: 'today', glyph: 'info', label: 'One event today', press: null }
                  ]
              }
            : undefined) as never;
    client.ui.setInstanceState('f', run.state ?? {});
    const { body } = render(Focus, {
        props: { instance: { id: 'f', view: 'focus', state: {} } },
        context: clientContext(client)
    });
    return { text: words(body), client };
}

/** The lines from the first that holds `from` up to one that holds one of `to`. */
function part(text: string, from: string, ...to: string[]): string {
    const lines = text.split('\n');
    const at = lines.findIndex((line) => line.includes(from));
    if (at < 0) return `(no "${from}")`;
    const rest = lines.slice(at + 1).findIndex((line) => to.some((one) => line.includes(one)));
    return lines.slice(at, rest < 0 ? undefined : at + 1 + rest).join('\n');
}

const say = (name: string, text: unknown): void => {
    process.stdout.write(
        `\n--- ${name}\n${typeof text === 'string' ? text : JSON.stringify(text, null, 1)}\n`
    );
};

const noMine = (over: Map1 = {}): Map1 => ({
    picks: { mine: false, filters: {}, excluded: {}, ...over }
});
const TIER = noMine({ filters: { tier: ['software'] } });

const finding = (id: string, message: string): Map1 => ({
    file: `/hub/projects/${id}/project.yml`,
    key: 'title',
    message,
    record: { hub: 'hub', collection: 'projects', id }
});

const sub = (what: string, when?: number): string =>
    `  - { do: ${what}${when === undefined ? '' : `, deadline: "${day(when)}"`} }\n`;

const THREE: World = {
    files: {
        'projects/ideas/one/project.yml': project(
            'one',
            'research',
            `subtasks:\n${sub('write the letter', 3)}${sub('read it')}${sub('send it', -2)}`
        ),
        'projects/ideas/soft/project.yml': project('soft', 'software', '')
    }
};

const TASKED: World = {
    files: {
        'projects/ideas/one/project.yml': project(
            'one',
            'research',
            'followup:\n  - { do: ask the editor }\n'
        ),
        '.oculus/data/academic/tasks.yml': TASKS(
            `  - key: letter\n    title: Letter\n    status: todo\n    lead: [ann]\n    deadline: "${day(5)}"\n    subtasks:\n      - { do: find the address }\n`
        )
    }
};

function show(name: string, run: Run): void {
    const { text } = drawn(run);
    const all = text.split('\n');
    const from = all.findIndex((line) => /old (Command center|Tasks|Findings)/.test(line));
    const to = all.findIndex((line) => /Funding$|Now: do these|\* Funding/.test(line));
    say(name, all.slice(from < 0 ? 0 : from, to < 0 ? 40 : to).join('\n'));
}

it('prints the findings cases', () => {
    const P: World = { files: { ...THREE.files } };
    show('C1 no finding, none muted', { world: P, state: noMine() });
    say('C1 hover', (status.findingsTip as (...a: unknown[]) => string)(0, true, false));
    const world: World = { files: { 'projects/ideas/one/project.yml': project('one', 'research', '') }, self: 'me' };
    const two = [finding('one', 'first wrong'), finding('one', 'second wrong')];
    const probe = drawn({ world, state: noMine(), findings: two });
    const signs = probe.client.findings.rows().map((row) => row.signature);
    show('C2 only muted findings', { world, state: noMine(), findings: two, muted: signs });
    show('C3 a search that matches none', {
        world,
        state: { ...noMine(), findingsSearch: 'zzz' },
        findings: two
    });
    show('C4 both of a project Mine only hides', { world, findings: two, state: {} });
    show('C4 the same folded', { world, findings: two, state: { closed: ['findings'] } });
    show('C5 no portfolio', { world, noPortfolio: true, findings: two, state: {} });
    say('findings item, 2 open', (status.findingsTip as (...a: unknown[]) => string)(2, true, true));
    say('findings item, 0 open, muted ones', (status.findingsTip as (...a: unknown[]) => string)(0, true, true));
    say('findings item, section off', (status.findingsTip as (...a: unknown[]) => string)(0, false, false));
});

it('prints the hidden-task cases', () => {
    show('C6 three hidden by a Tier pick, closed', { world: THREE, state: TIER, glance: true });
    show('C6 the same, open', {
        world: THREE,
        state: { ...TIER, opened: ['attention:hidden_tasks'] },
        glance: true
    });
    show('C6a the command center folded', {
        world: THREE,
        state: { ...TIER, closed: ['command'], opened: ['attention:hidden_tasks'] },
        glance: true
    });
    const AHEAD: World = {
        files: {
            'projects/ideas/one/project.yml': project(
                'one',
                'research',
                `subtasks:\n${sub('write the letter', 40)}${sub('read it', 50)}${sub('send it', 60)}`
            )
        }
    };
    show('C7 a window as the only filter', {
        world: AHEAD,
        state: { ...noMine(), windows: { ahead: 7 } },
        glance: true
    });
    const ONE: World = {
        files: {
            'projects/ideas/one/project.yml': project('one', 'research', `subtasks:\n${sub('a')}`),
            'projects/ideas/soft/project.yml': project(
                'soft',
                'software',
                `subtasks:\n${sub('b')}${sub('c')}`
            )
        }
    };
    show('C8 one of three hidden', { world: ONE, state: TIER });
    const NONE: World = {
        files: { 'projects/ideas/one/project.yml': project('one', 'research', '') }
    };
    show('C9 no task at all', { world: NONE, state: TIER });
    show('C10 nothing else in the command center', { world: THREE, state: TIER });
    show('C11 command_center left out', {
        world: THREE,
        state: TIER,
        sections: ['tasks', 'findings']
    });
    show('C11b tasks left out', {
        world: THREE,
        state: TIER,
        sections: ['command_center', 'findings']
    });
    const MINE: World = { ...TASKED, self: 'me' };
    show('C12 a task, its subtask and a follow-up, hidden, open', {
        world: MINE,
        state: { opened: ['attention:hidden_tasks'] }
    });
    show('C12 the same, nothing hidden (the Tasks box order)', {
        world: MINE,
        state: noMine()
    });
    const page = focusPage(
        snapshotOf(MINE),
        SHIPPED,
        Date.now(),
        { mine: true, filters: {}, excluded: {} },
        { self: new Set(['hub:me']), hubs: [], wordsOf: () => SHIPPED, lists: null } as never
    );
    say('C12 hidden.tasks', page.hidden.tasks);
});

it('prints the card cases', () => {
    const quiet = {
        chips: {
            ...(SHIPPED.chips as object),
            'private-repo': { label: 'private repository', icon: 'lock', focus_icon_only: true },
            'no-icon': { label: 'words alone', focus_icon_only: true },
            'odd-icon': { label: 'odd words', icon: 'nosuchglyph', focus_icon_only: true },
            stuck: { label: 'stuck here', icon: 'purple', blocked: true, focus_icon_only: true }
        }
    };
    const world = (rest: string): World => ({
        config: quiet,
        files: { 'projects/ideas/one/project.yml': project('one', 'research', rest) }
    });
    const cards = (name: string, rest: string): void => {
        const { text } = drawn({ world: world(rest), state: noMine(), sections: ['lanes'] });
        say(name, part(text, 'The project one', '- none -'));
    };
    cards(
        'C13 a form, eli5 of two lines, next',
        'form: conference\neli5: |\n  A **bold** idea with $a_1 * b$\n  and [a link](https://x.org).\nnext: Write the paper.\n'
    );
    cards('C14 neither', '');
    cards('C15 and C16 flagged words', 'status:\n  chips: [private-repo, no-icon, odd-icon]\n');
    cards('C15 flagged and blocked', 'status:\n  chips: [stuck]\n');
});

it('prints the lane sub-lines', () => {
    const lanes = [
        ...(SHIPPED.focus_lanes as Map1[]),
        { key: 'held', label: 'Held', cluster: 'now', color: '#16a34a', chips: ['blocked', 'on-hold'] },
        { key: 'bare', label: 'Bare', cluster: 'now', color: '#16a34a', sub: 'only words' }
    ];
    const { text } = drawn({
        world: { ...THREE, config: { focus_lanes: lanes } },
        state: noMine(),
        sections: ['lanes']
    });
    const lines = text.split('\n');
    const heads = focus.lanes({ focus_lanes: lanes }).map((one) => one.label);
    say(
        'C21 C22 every lane heading and the line under it',
        heads
            .map((head) => {
                const at = lines.findIndex((line) => new RegExp(`${head} \\d+$`).test(line));
                return `${head}: ${lines[at + 1]}`;
            })
            .join('\n')
    );
});

it('prints the section cases', () => {
    const sections = ['command_center', 'tasks', 'findings', 'quick_add', 'awaiting', 'band', 'lanes'];
    const over = { ...SHIPPED, focus: { ...(SHIPPED.focus as object), sections } };
    say(
        'C20 quick_add still listed: findings',
        focusFindings(over, () => 'behavior.yml', CATALOG).map((one) => `${one.key}: ${one.message}`)
    );
    say('C20 drawn sections', focus.drawnSections(over));
    const { text } = drawn({ world: THREE, state: noMine(), sections });
    say('C19 the head of the page', text.split('\n').slice(0, 14).join('\n'));
    say('C19 every line naming quick add', text.split('\n').filter((l) => /quick|deadline$|follow-up|subtask/i.test(l)).join('\n'));
});
it('prints the findings of a hub file', () => {
    const rows: [string, string][] = [
        ['C17 beside: blocked: yes please', 'chips:\n  x: { label: X, blocked: yes please }\n'],
        ['C17 focus_icon_only: yes please', 'chips:\n  x: { label: X, focus_icon_only: yes please }\n'],
        ['C17 beside: focus_icon_only: true', 'chips:\n  x: { label: X, focus_icon_only: true }\n'],
        ['C18 focus_icon_only on a stage', 'stages:\n  x: { label: X, focus_icon_only: true }\n'],
        ['C18 beside: any unknown key', 'stages:\n  x: { label: X, nosuchkey: true }\n']
    ];
    for (const [name, text] of rows) {
        const hub = plantScratch('oculus-cases-', { '.oculus/config.yml': text });
        const { config } = loadConfig(engineDir(), { hub });
        const portfolio = portfolioConfigFrom(config, undefined, placesOfHub(hub));
        const checker = createChecker();
        const schemas = buildOneHub(hub, portfolio, 1, [], checker, null, 'hub').schemas;
        const schema = schemaFor(schemas, 'hub', '.oculus/config.yml') ?? '';
        const found = checkDocument(
            { name: schema, file: '.oculus/config.yml', text },
            schemas.texts,
            checker,
            portfolio.text
        );
        const merged = loadConfig(engineDir(), { hub }).findings;
        say(name, {
            schema: found.map((one) => `line ${one.line ?? 0} | ${one.key} | ${one.message}`),
            merge: merged.map((one) => `${one.key} | ${one.message}`)
        });
    }
});
```

The program that prints `fieldWords` is under "Repair round 1".

## Repair round 1

Not done: nothing. No page was run, so how the hover and the Settings rows look on screen is for the look at landing.

1. `src/lib/ui/html/field-words.ts:1-62`: 120 lines (4853 bytes) before, 62 lines after. One general rule, `wordsOf`, gives the words of the tokens a token holds, else its text. The one rule of its own for a kind of token is mathematics inside a line (`MATHS`, line 17). `judgedTags`, `INSIDE_A_LINE` and the block rule for mathematics are gone. `src/lib/ui/html/html.ts` differs from the base copy in one line, 549: `export const FIELD_RULE`.
2. The guard of `html.ts`: `tests/ui/html.dom.test.ts`, exit 0, `Test Files 1 passed (1)`, `Tests 15 passed (15)`; `tests/checks/source/html-sites.test.ts`, exit 0, `Test Files 1 passed (1)`, `Tests 19 passed (19)`.
3. The two sentences on a lane card's hover:
   - `config/options/layout.yml:308`. Before: "A lane card shows the full title on hover; a ticker line has no hover title." After: "The hover of a lane card's name shows the full title, the project's eli5 and its form; the hover of a ticker line holds the line as it is drawn, and only where it is cut."
   - `config/defaults/layout.yml:356`. Before: "The full title is always on hover." After: "The hover of a Focus lane card's name holds the full title, the project's `eli5` and its form; the hover of a ticker line, which it has only where it is cut, and of a Map node names the project as the mode draws it."
   - "Always" was false. A ticker line has hover words only where its name is cut, and they are the line as drawn (`ui/display/ticker/Ticker.svelte:106`, `reveal.svelte.ts:247` and `:254-262`); the comment also covers `map_label_mode`, and a Map node's hover is its label (`views/shared/graph/Nodes.svelte:83`). For the same reason "a ticker line has no hover title" was false of a cut line, so that half is rewritten too.
4. The Settings rows: lines 12 and 13 of "Every visible change". Line 14 there is the help of item 3, which a reader sees in the same view.

The case of item 1, `.agents/scratch/round1.mjs`, which prints `JSON.stringify(text), '=>', JSON.stringify(fieldWords(text))` for each text, run with `TMPDIR` and `GIT_CEILING_DIRECTORIES` set to `.agents/scratch/`. The first two texts are the round's.

Before the change:

```
"**Bold** and _it_ with `code`, [a link](https://a.b) and $x_1$; costs $5 and $10; R&amp;D; ~/data/<data>" => "Bold and it with code, a link and $x_1$; costs $5 and $10; R&D; ~/data/<data>"
"First *paragraph*.\n\n- one **thing**\n- two\n\nLast paragraph." => "First paragraph. one thing two Last paragraph."
```

After the change:

```
"**Bold** and _it_ with `code`, [a link](https://a.b) and $x_1$; costs $5 and $10; R&amp;D; ~/data/<data>" => "Bold and it with code, a link and x_1; costs $5 and $10; R&D; ~/data/<data>"
"First *paragraph*.\n\n- one **thing**\n- two\n\nLast paragraph." => "First paragraph. one thing two Last paragraph."
"Text\n- one\n  - inner\n- two\n# Head\nafter\n```\ncode\n```\nend" => "Text one inner two Head after code end"
"> quoted\n\n1. one\n\n2. two\n***\nlast  \nline" => "quoted one two *** last line"
"With $a_1 * b$, $$x^2$$ and ($y$), $5-$10, \\$5 and 6$, US$5 to CA$6." => "With a_1 * b, x^2 and (y), $5-10, \\$5 and 6, US$5 to CA$6."
"**a $x_1$ b** ~~gone~~ `$k$ &amp;` &lt;tag&gt; <b>bold</b> _nested **marks**_" => "a x_1 b gone $k$ &amp; <tag> <b>bold</b> nested marks"
"| a | b |\n|---|---|\n| c | d |\n\n- [ ] do" => "| a | b | |---|---| | c | d | [ ] do"
"![pic](a.png) and <div>x</div>\n\n<p>R&amp;D</p>\nmore" => "pic and <div>x</div> <p>R&amp;D</p> more"
"A **bold** idea with $a_1 * b$\nand [a link](https://x.org).\n" => "A bold idea with a_1 * b and a link."
"see ![pic](a.png)." => "see pic ."
"costs $5 (US$) each" => "costs 5 (US) each"
"$$\nx^2\n$$\nafter" => "$$ x^2 $$ after"
"$k$-means and 3$x$" => "k-means and 3$x$"
"if a<b then c" => "if a<b then c"
```

The checks, each after the last change:

| Check | Output |
|---|---|
| 1 `npm run diagrams` | exit 0; the files of `docs/diagrams/` are the same before and after the run |
| 2 the brief's vitest folders, limits 60000 | exit 0, `Test Files 159 passed (159)`, `Tests 2652 passed / 9 skipped (2661)` |
| 3 prettier | `All matched files use Prettier code style!` |
| 4 eslint | exit 0, no output |
| 5 `npm run check` | `COMPLETED 5016 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| 6 the ASCII gate | nothing printed |
| 7 `sh utils/unused-exports.sh` | `321`; against the base only `rows.ts: RowIndex` is off the list |
| 8 `quick_add` | `QuickAdd.svelte:70` and `config/text/views/boards/focus.yml:135` |
| 9 `you / coauthor` | nothing printed |

Files changed in the round: `src/lib/ui/html/field-words.ts`, `src/lib/ui/html/html.ts`, `config/options/layout.yml`, `config/defaults/layout.yml` and this report.

Lines of the report above corrected: the `fieldWords` output under C13 to C16, checks 2 and its note, the line counts, the files outside the brief's list, judgment call 10, the visible changes 12 to 14, the sentences re-read, the closing line on the program. The count of unused exports stays 321.

Judgment calls:

1. What counts as mathematics. The rule by which the card draws formulas takes a closing `$` only before a space, one of `?!.,:` or the end, so it leaves `$x_1$;` as written, which the round asks to read `x_1`. The hover has its own rule: the two signs touch the text between them, the first does not follow a letter or a digit, and no digit follows the last. So `($y$)` and `$k$-means` lose their signs in the hover. A price followed by a bare sign, `$5 (US$)`, is taken for mathematics and loses both.
2. What the one general rule gives for forms two plain sentences do not hold: a table, a rule across the page and the box of a task item read as written, mathematics alone between two lines of `$` keeps its signs, and an image followed by a full stop has a space before the stop.
3. An entity is its character in the text of a line. Inside code and inside HTML it stays as written, since code shows it so and HTML stays as written.
