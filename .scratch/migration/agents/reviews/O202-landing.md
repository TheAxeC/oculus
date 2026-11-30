# O202 landing

Position: the migration plan, step O202, the editor stops holding the page's main thread, landed (504 of the plan's 548 step lines ticked). Next: Axel's rulings on open items 806 and 807; the app rebuilt from main and installed on his word.

## Open items

- Open item 806 (2026-11-30, O202's look): the busy-time bound of O202's brief (decision 5), each open below its before figure minus the subtrees of `boardItems`, `presetFor` and `readCatalog`, named the single before run `prof/run1`, in which `CLAUDE.md` took 353 ms. Three before runs alternated with the after runs gave 652, 518 and 534 ms, so the bound of 169 ms fails for `CLAUDE.md` in all six after runs (208 to 244 ms) and for `ROADMAP.md` in two of six (283 and 264 against 190 ms), while it holds against the before means (`CLAUDE.md` 514 to 232 ms, `ROADMAP.md` 447 to 200, `make_figures.py` 497 to 179). The three subtrees are 0 calls in every open. What remains of a first open (about 230 ms) is spread over layout, tabs, tooltips, the palette and the editor, none over 21 ms inclusive.
  - (a) The bound is judged against the alternated before runs, where it holds, and O202 stands as landed. Pro: the bound's single before run was its low end, and the step's three causes are gone by exact count. Con: the remaining 230 ms of a first open is not looked into. This is the cheaper option; it leaves no part of O202's goal undone.
  - (b) A new step profiles what remains of a first open and ends its largest causes, with a bound measured over alternated runs. Pro: the first open gets faster still. Con: no single cause stands out, so the gain per cause is small.
  - Recommendation: (a), since O202's goal, the three causes, is met by exact count, and (b) is a new concern with no single cause to aim at.
- Open item 807 (2026-11-30, O202's landing gate): the rule of 2026-09-29 (Z64) says a file that fails at landing and passes alone is tagged slow (`// @module-tag slow`) at that landing. Ten files the step does not change timed out in the gate's 5 s run under a load average of 11 to 14 and passed alone: `boards.test.ts`, `catalog/options.test.ts`, `layers/hub-vocab.test.ts`, `layers/language.test.ts`, `manifests.test.ts`, `routes/docs/audit.test.ts`, `routes/files/project-files.test.ts`, `routes/hubs/hub-secrets.test.ts`, `machine/hpc/submit.test.ts`, `process/config-cache.test.ts`. Tagging them moves about 240 tests out of `npm test` and raises their limit from 5 to 20 s, which the rule of CLAUDE.md that a threshold is never widened to make a check green forbids; `boards.test.ts` alone has 46 tests with a median of 1 ms. O195's landing named such files and did not tag them.
  - (a) Tag the ten files slow, as Z64 says. Pro: Z64 is followed and the next landings stop timing out on them. Con: their limit is widened and 240 tests leave the default suite.
  - (b) Z64's tagging sentence is retired; a timeout under load is named in the booking with its one-file run. Pro: no limit is widened. Con: each landing under load spends a second run on the same files. This is the lazy option.
  - (c) A step finds why these cases take 250 to 1900 ms each in a run of their own (each reads the whole configuration through the options catalog) and makes them fast, with (b) until it lands. Pro: it ends the cause of the timeouts. Con: a step's work.
  - Recommendation: (c).

## Agents stopped

The builder a646be8dd3928eda6, the brief check a5624b4e992f97efa and the reviewer aeadd78eec526e8a9 had ended before the landing; the runner's agent listing (ListAgents) showed no subagent, only the four idle peer sessions of other projects.

## NOT DONE

- The brief's busy-time bound against its single before run does not hold for `CLAUDE.md` (open item 806).
- The ten files of open item 807 are not tagged slow, pending Axel's ruling.

## What landed

O202 from base b57c7856a, the whole step (wip commit f81ab4af0) with the fix at landing, 20 paths, 3199 insertions and 2999 deletions, the diagrams' .dot and .svg most of them:

- `src/lib/ui/controls/editor/diff/DiffEditor.svelte`: the side-by-side effect reads `const sideBySide = $derived(mode === 'side')`, so a write of the pane's view state that keeps its mode reruns nothing. Before, each write of the pane's state made a new `view`, the effect ran again, said the view state again and armed the next 400 ms write, with no input.
- `src/lib/state/client/selectors.svelte.ts`: a board's preset is kept in the entities store's read memo with the `config` payload, by its view id (or the ids it holds, through the new `idsBoardPreset`) and the hub words' generation; a board's items are kept with the preset, the `portfolio` payload and the `sessions` payload. `boardItemOf` reads the kept presets.
- `src/lib/views/boards/projects/Projects.svelte`: the Awaiting and record boards use `idsBoardPreset`.
- `src/lib/views/boards/collection/Collection.svelte` and `src/lib/views/academic/present/acts/filter.svelte.ts`: the Map preset is held in a `$derived`.
- `src/lib/state/workbench/rail-badges/rail-badges.svelte.ts`, `src/lib/state/boards/board/stats.ts`: the LinkedIn mark and the board stats read the kept catalog.
- `src/lib/state/sessions/source/file-settings.svelte.ts` (new, 125 lines): the options catalog and the paint limit read once per `config` payload, the editor's options and the language map as a `$derived`, the program apps and a repository's settings read per call over the kept catalog; handed on by the selectors under the same names.
- `src/lib/data/sources/config/settings/reader.ts`, `settings/files.ts`, `editor-options.ts`, `sections/focus.ts`: each reader takes the catalog as a last parameter, defaulting to the old read; `BEHAVIOR` is exported.
- `docs/diagrams/channels`, `layers`, `layer-state` and `writes` (.dot and .svg): the new module and its edges.

Fix at landing: the doc comment of `FileSettings` and the selectors head comment say which settings are kept once per message and which are read per call (review Standards 1).

## Checks

- Gate: `npm run diagrams && npm run docs:palette && npm run test:quick` in `.agents/worktrees/gate` at 20f42956c with the range and the fix. No diagram changed. Prettier, ASCII gate, svelte-kit sync, eslint, svelte-check (`0 ERRORS 0 WARNINGS`) and vitest checks passed; the two client tests the builder could not load in its worktree ran. Vitest and vitest slow failed only on timeouts under a load average of 11 to 14: `test:quick: 543.7 s; failed: vitest, vitest slow`, and again on the second run, `369.0 s`. Over the two runs 16 files failed, none changed by the step.
- Each failed file run alone in the tier's form passed: 10 files, 222 tests; 9 of 11 files, 278 tests; `hub-portfolio.test.ts` and `deck-folders.test.ts` 27 of 27 at the slow limit of 20 s. Those two take the same time on the base (63.9 and 68.1 s of test time) as on O202 (66.5 and 65.5 s).
- `sh utils/unused-exports.sh` against the base list: `diff` printed nothing.
- Main's staged diff equals the gate's: `cmp` of `git diff --cached` on main and `git diff HEAD` in the gate printed nothing.

## The look

On a scratch server on 8797 with a scratch HOME over a copy of the research hub, in a headless Chrome. O202's build is the gate's, and the base is built in the step's worktree at b57c7856a. Call counts were taken by conditional breakpoints set over the debugging protocol, with no change to the source, together with a `long-animation-frame` observer and a CPU profile per window.

- **30 s idle, a diff pane shown, after a reload:**
  - Before: 56 calls of `setInstanceState`, 560 of `readCatalog` and 52 long frames.
  - After: none of any, both before and after three Quick Open opens.
- **Each open** (`CLAUDE.md`, `ROADMAP.md`, `make_figures.py`):
  - Before: 23 to 46 calls each of `boardItems` and `presetFor`, and 128 to 166 of `readCatalog`.
  - After: 0 calls of `boardItems`, `presetFor` and `readCatalog`, and 2 or 3 of `setInstanceState`.
- **Busy time per open**, before over four runs (the brief's run and three alternated with the after runs), after over six:

| Open | Before, ms (mean) | After, ms (mean) |
|---|---|---|
| CLAUDE.md | 353-652 (514) | 208-244 (232) |
| ROADMAP.md | 387-507 (447) | 148-283 (200) |
| make_figures.py | 433-613 (497) | 142-243 (179) |

- **A scroll of the diff** (README.md of hub2, 6 wheel steps 300 ms apart): three writes 504 and 633 ms apart, the last 216 ms before the scroll's end, then none for 4 s.
- **Inline View pressed:** the mode written at once, one more write 422 ms later, then none.
- **The diff dragged to the other pane** showed the same last lines (155 and 156).
- **After a reload, O202 against the base:**
  - The rail badges (38, 14, 81), the 31 tab titles and the status bar matched, but for one live HPC word ("refreshing" against "down").
  - The Projects, Present and Pillars panes read the same text on both builds.
- **Views looked at, on O202's build:** the diff pane, the Projects board, the Awaiting board 'Under review: BSPC' (one project, BTTN), Pillars with its strips, the Map ("100 of 236 shown") and Present ("91 projects", 1 of 112). Nothing was wrong in them.

## Found

- The brief check (`agents/reviews/O202-brief-check.md`) found its points before the build, all closed in the brief.
- The review (`agents/reviews/O202-refuter.md`) found:
  - two Spec points, closed with no change (a second round of checks; the two files outside the path list, both needed);
  - one Proof point, closed with no change (an elided grep, which the reviewer's own grep reproduced);
  - one Standards point, fixed at landing.
- The builder found the brief's wrong path for `staleLag`'s reader: `src/lib/data/sources/config/sections/focus.ts`, not `src/lib/state/boards/focus.ts:33`.
- The busy-time bound and the slow tagging are open items 806 and 807.

## Usage

- Builder a646be8dd3928eda6 (claude-opus-5-5): 117590 tokens, 192 tool uses, 33m 0s.
- Brief check a5624b4e992f97efa (claude-opus-5-5): 218583 tokens, 81 tool uses, 11m 16s. The brief check a38e07273cb787964 was stopped on Axel's word before its report.
- Reviewer aeadd78eec526e8a9 (claude-opus-5-5): 258361 tokens, 88 tool uses, 16m 46s.
- The builder's first report passed its bar, with no repair round. The fix at landing is listed above.
