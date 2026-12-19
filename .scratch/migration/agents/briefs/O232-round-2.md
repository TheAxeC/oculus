# O232, repair round 2

Read `agents/spec.md` first, then this round, then `agents/briefs/O232.md`, `agents/briefs/O232-round-1.md` and `agents/reviews/O232-refuter.md`. Everything in those files still binds you, apart from the visible design of the three parts below, which this round replaces.

## Why this round exists

The look at landing on 8790 refused three parts of O232. Each was drawn as a copy of the old Findings view's rows instead of being designed like the views around it:
- Focus's findings section;
- the findings mark on a record's card, and its hover;
- the findings section on a record's page.

This is a defect. `agents/spec.md` now states the rule this round follows: every visible part is designed against the views around it, in its look, weight, colours and density.

## Your worktree already holds the landing fixes

The landing fixes are in your worktree, applied from `agents/reviews/O232-landing-fixes.patch`:
- `hubOfFinding` is back as a private function in `owner.ts`.
- The finding shape is split into `src/lib/data/model/entities/model-findings.ts`, beside `entities/model-entities.ts`.
- The missing-collection match is by file (`places.ts`).
- A refused app folder's row draws its root.
- A Present tile's "too tall" line shows the slide on a press.
- `logged-out.test.ts` waits on a promise. It is guarded entry G170 in `agents/guarded.md`.
- The four placement test files are deleted.
- The page heading is drawn like the page's field labels.
- The Focus row's message uses `flex: 1 1 16em`.

Keep every one of them. Item 1 replaces the Focus row markup the last fix touched.

The mockup Axel was shown is at https://claude.ai/artifact/Fkx44YMp2zw6ni8dPkege4. Its three panels are what the parts must look like. Its words are samples.

## What to build

1. **Focus's findings section is a Focus window, built like the command center.**
   - Build it on the primitive the command center uses for its lines: `Ticker` (`src/lib/ui/display/ticker/Ticker.svelte`), with `TickerRow` from `ticker-rows.ts`. It folds groups the way `CommandCenterView.svelte`'s `folder` snippet and `FoldControl` fold "3 repositories with work not pushed". Remove the hand-made list of `FindingsGroup.svelte` and its CSS. Delete the file if nothing else uses it.
   - **The heading** is drawn the way the command center draws its heading: the section's fold control, a glyph, then the word "Findings". The search box sits at the right end of the heading row, where the command center puts its chips, with the height and border of those chips. Use the glyph name the status bar's findings item uses, and add no new glyph.
   - **The body** is two columns, the way the command center lays out its two columns.
     - Left column: the record groups, under one caption in the command center's caption style (small accent capitals with a glyph, as "Needs attention" is drawn).
     - Right column: the hub, Workspace, Oculus and folder groups under a second caption, then the muted group last.
     - The groups and their order are the ones the step already computes (rulings 964, 968). Use catalog words for both captions, in plain words.
   - **Each group is one ticker line**, closed until the reader opens it, its fold kept in the Focus tab's state as the command center keeps its folds.
     - A record group reads `<n> finding(s) on <record>`. The count is in the error colour, as the command center colours "since your last LinkedIn post". The record's name is the link that opens its page.
     - A hub or folder group reads `<n> finding(s) in <name>`.
     - The muted group reads `<n> muted` in the muted colour, or a muted "no muted findings" line when there are none.
   - **An opened group's findings** are the ticker rows under it (`under`):
     - one line each, the message in the ink colour, never red, cut at the row's end, with the whole message on hover through the ticker's cut-name hover;
     - the file or place as a link in the accent colour, opening the file at the finding's line;
     - the mute control as the row's button, shown only while the row is hovered or focused, the way the ticker reveals row buttons.
   - **None of these remain:** a dark band behind a group, a line under a row, a monospace place, a hub chip in a row, a red message, an X drawn on every row at rest.
   - The status bar press still opens Focus at this section and unfolds it. When it opens the section, it also opens the group of the first finding.
2. **The card's findings mark is a chip like the hub chip beside it.**
   - In the card head's meta row (`RecordCard.svelte`), the mark is drawn with the shape, size and border of `RootChip`: the warning glyph of item 1 and the count, in the error colour, with no "findings" word. The chip's tint comes from the error colour's tokens. No colour literal.
   - Its hover is the card's ordinary `Tooltip`. The first line is "`<n>` finding(s)", then one line per finding with its message cut to the tooltip's width. Long messages do not wrap into paragraphs.
3. **The record page's findings section is drawn like the page's own fields.**
   - The heading is the field-label style that `RecordField.svelte` uses ("Venue", "Lead"), with item 1's glyph in front. That style is already applied, so keep it.
   - The lines are plain text in the ink colour, one per finding, cut at the end with the whole message on hover. The file is a link in the accent colour. The mute control shows only while the line is hovered or focused.
   - The section keeps its 3px red left edge (ruling 971 Q2). It draws no other border and no box background, so it reads as part of the page above the card.
4. **Every other place a finding line is drawn is judged against its own view.**
   - The places: Apps (under an app's row and a refused folder's row), Settings (under a setting's row and under the scope bar), Career (website lines under its toolbar), a collection's view (the missing-file line), and a Present tile (the too-tall line).
   - For each, read the view's own rows and draw the finding line with the same text size, weight and row height as those rows: the message in the ink colour after a small warning glyph in the error colour, and the place as a link in the accent colour. A muted message colour is used only where that view's secondary lines use it.
   - The mute control shows only on hover or focus wherever the view reveals its other row buttons that way. Where the view keeps its buttons visible, it stays visible.
   - For each place, the report gives one before and one after line saying how it now matches its neighbours.
5. **Words.** Every new word goes in the text catalog in plain words. Head comments say what each file draws and which view it is modelled on (for example, "drawn with the command center's ticker lines"). No history.
6. **The report.** Rewrite `agents/reviews/O232-report.md` whole:
   - the before and after line for every visible part these items change, each naming the neighbour it is modelled on;
   - the checks below, with their output.

## Paths

The paths of `agents/briefs/O232.md` and round 1, plus:
- `src/lib/ui/display/ticker/**`, only if the ticker lacks a behaviour item 1 needs, added as a general behaviour of the primitive;
- `src/lib/views/boards/focus/**`;
- `src/lib/views/shared/card/record/**`;
- `src/lib/views/apps/**`;
- `src/lib/views/system/workbench/**`;
- `src/lib/views/boards/collection/**`;
- `src/lib/views/academic/**`;
- `config/text/**`.

## Verify before you report

Run each of these from the worktree, under `nice -n 10`, with vitest at `--maxWorkers 2`:
- `npx prettier --check` over the changed files;
- `npx eslint` over the changed `.ts` and `.svelte` files;
- the ASCII gate of `agents/spec.md`;
- `npm run check`;
- `sh utils/tree/folder-check.sh`;
- `sh utils/unused-exports.sh` against the base list;
- `npx vitest run tests/checks/ --testTimeout 0 --hookTimeout 0`;
- the tests that import any file you change.

The plan's whole verify list runs once, at landing on main. Run no git command that changes state. Write only in your worktree. Leave no process running.
