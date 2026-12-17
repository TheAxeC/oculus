# O233 refuter report

Review of O233 (Live HPC in a narrow pane), worktree /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O233, base 1e28f0770. Nothing in any file was changed.

## Verification lines (run in the worktree, quoted verbatim)

Prettier, eslint and the ASCII gate over the 12 changed files (plus the four diagram files for the ASCII gate):
```
Checking formatting...
All matched files use Prettier code style!
prettier exit 0
eslint exit 0
ascii exit 0
```
The ASCII gate printed nothing.

`npm run check`:
```
1797540494360 COMPLETED 4812 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
```

`sh utils/unused-exports.sh` (exit 0) prints `Unused exports (222)` and `Unused exported types (105)`, the same counts the builder quotes. No base list exists for this step: there is no `.agents/worktrees/O233-base/` (`ls .agents/worktrees | grep -i 233` prints only `migration-O233`), so I could not diff against the base. No line of the output names a file the step changed or added. `grep "views/system/machine\|FoldControl\|folds"` hits only `src/lib/state/sessions/folds.ts`, which is unrelated. `rowFolds` and `RowFolds` are both imported.

The brief's vitest list, run with `--maxWorkers=4 --reporter=dot` while the load averages were 3.43 3.50 4.09:
```
 Test Files  3 failed | 15 passed (18)
      Tests  4 failed | 223 passed | 9 skipped (236)
```
All four failures are "Error: Test timed out in 5000ms.": in `cycles.test.ts`, `order.test.ts` and `catalog-file-keys.test.ts`. This is the same result the builder reports for its run 3.

I reran those three files, as asked:
- With `--maxWorkers=1`, the load at 8.06: `Test Files  3 failed (3)` and `Tests  5 failed | 16 passed (21)`. Every failure is a timeout: "holds no cycle" 5414ms, "has a reader for every top-level key" 7909ms, "holds the data folders" 5119ms, "holds the ui folders" 6885ms, "holds the shell folders" 5582ms. "holds the views folders" passed (3992ms) and "places every folder of every layer the tree holds..." passed.
- With `--maxWorkers=1 --testTimeout=60000` (a run flag only, no file changed), the load at 9.97: `Test Files  3 passed (3)` and `Tests  21 passed (21)`. "holds no cycle" took 5103ms, "has a reader for every top-level key" 7572ms, "holds the views folders" 3131ms.

The three files fail on load alone. The cycle and folder-order checks hold with the new `hpc/jobs/` folder and its imports.

The builder's evidence commands, rerun in the same form:
- `grep -rn "clientWidth\|contentRect" src/lib/views/system/machine/hpc/` prints `Hpc.svelte:73` and `:74` only, as the report says.
- `ls src/lib/views/system/machine/hpc | wc -l` prints `9`. `sh utils/tree/folder-check.sh` prints nothing and exits 0.
- The grep of the moved names prints `Cluster.svelte:33` and `:37` only.
- `grep -rn "field_line\|time_over_limit"` finds the two keys at `hpc.yml:45` and `:120` and their readers in `jobs/Jobs.svelte` and `jobs/Recent.svelte`.
- The grep for history words in the added comment lines prints the same three hits the builder judged ("before" as a position, "wider still", "0 before it is measured"). I agree none is history.
- `wc -l` gives the same line counts as the report's file table. All files are under the size limits; the largest component is `jobs/Jobs.svelte` at 262 lines.
- The brief's premises reproduce:
  - `git show 1e28f0770:src/lib/views/system/machine/hpc/ | tail -n +3 | wc -l` prints 10.
  - The `@container|clientWidth|ResizeObserver` grep over the base files prints nothing.
  - `Pane.svelte:274` is `padding: var(--pane-pad-top) 12px`.
  - `hpc.percent` is `'{0}%'`, so the wide table's used text is the same as the template literal it replaces. `hpc.none` is `'-'` and `hpc.col_mem` is `Mem`.
- `.agents/scratch/` is gone from the worktree.

## Verdicts per item of "What to build"

1. The width: holds, with behaviour finding B1. `Hpc.svelte:73-74`: `bind:clientWidth` on `.hpc` and `bind:contentRect` on a 1em probe set in `--fs-md`; `narrow = width > 0 && em !== undefined && width < NARROW_EM * em.width`. The flag is measured once and handed through `Cluster` to Capacity, Jobs, Recent and Login.
2. The queue, narrow: holds. `jobs/Jobs.svelte:152-189` and `jobs/JobRow.svelte`:
   - Line 1: the name cut by `.name` with an ellipsis, the id muted, and Cancel always with Log only when the job is running, shown on `:hover`/`:focus-within`, disabled with `hpc.controls_offline`. Confirm is unchanged.
   - Line 2: the state Tag with `stateTone`, `time_over_limit`, and the partition muted.
   - The fold uses `FoldControl` with `chevron`, named by the job name. The fold holds Used as a Meter (or "Used: -" for a job that is not running), then the seven fields in the brief's order.
   - The hover words: "Used: N%" and the same lines, joined with `\n`, which the Tooltip bubble draws with `white-space: pre-line`.
   - With no hover (`@media (hover: none)`), Cancel and Log are always drawn.
3. The finished jobs, narrow: holds. `jobs/Recent.svelte:161-192`: name, id and Log; then the state colour, the exit code and the elapsed time. The fold holds Mem and CPU as coloured Tags and End as text; the hover words hold the same three lines.
4. The capacity and Login node tables, narrow: holds. `Capacity.svelte:104-117` draws the partition, then avail, nodes, state and gres. `Login.svelte:138-159` draws the hub and the dataset with Stop (`flex: none`) at the right end, then done, rate and the state Tag. Neither has a fold.
5. The fold's life: holds in behaviour, with spec finding S1. The fold sets live in `jobs/folds.svelte.ts` (one `SvelteSet` per list), held by `Jobs` and `Recent`.
   - The rows swap with the table inside each list's own `{#if}`, so the set outlives the swap.
   - `Cluster.svelte` keeps `Jobs` mounted while `live || data.jobs.length > 0`, so open folds survive a failed read that keeps the rows.
   - `Hpc.svelte` keys clusters by `one.resource`, so each cluster has its own sets.
   - Nothing is written to the pane's saved instance state.
6. The head line: holds. `Head.svelte:142-150`, `.meta > span { flex: 0 0 auto; min-width: 0; max-width: 100%; overflow-wrap: anywhere; }`, applied at every width. See P1 on the builder's first read of this case.
7. The ssh sentence: holds. `Cluster.svelte:146-152`: in a narrow pane, `<Tooltip text={resolution} focusable>` around `p.resolution.cut` (nowrap, hidden overflow, ellipsis). The `.cluster` flex column stretches the Tooltip wrapper, so the ellipsis can take effect. The error sentence goes through the same `resolution` value. A wide pane keeps the base markup.
8. A wide pane unchanged: holds by reading. The wide branches draw the same Table, columns and cells. The refactors (`filled` in place of `||`, `percent`, `stateColour`, `memoryWords`, `cpuWords`, the `actions`, `log` and `stopOf` snippets) give the same words for string fields; `npm run check` confirms the field types are strings.
9. Files: holds. The `hpc/jobs/` folder holds Jobs, Recent and JobRow, the view folder holds 9 items, and the importers in `Cluster.svelte` are changed. One extra new file, `jobs/folds.svelte.ts`, is outside the write list (S2).
10. Words: holds. `field_line: '{0}: {1}'` and `time_over_limit: '{0} / {1}'`, snake_case like the rest of the group. `keys.test.ts` and `catalog-file-keys.test.ts` pass.
11. Help: holds. The line at `docs/HELP.md:560` is the ruled sentence word for word.
12. Comments: holds. Hpc, Cluster, Head, Capacity, Login, jobs/Jobs, jobs/Recent, JobRow and folds each state their narrow form, with no history. `FoldControl.svelte:2-8` names the use on a row of a list. It also names the Processes view's use, which is true: `ProcessTable.svelte:11` and `:110` use FoldControl. That comment was incomplete before this step.

## Verdicts per case

None of the layout cases can be checked without a page. Each is settled by the look at landing on 8790 in the state the builder's table names.

- A pane 300 px wide with jobs: not verifiable; the reading supports it. The view box is 276 px, under 520, so the list is drawn and has no sideways scroll box. Settled by the look.
- The same pane widened to 600 px: met by reading. The view box is 576 px, so the `{:else}` table is drawn.
- A pane 500 px wide: met by reading. The view box is 476 px, so the rows are drawn.
- A running job and a pending job, narrow: met by reading (`Jobs.svelte:112-129`, the `actions` snippet). How the reveal looks is settled by the look.
- The cluster not answering, rows kept: met by reading. Jobs stays mounted, the ids are unchanged so the prune drops nothing, and the buttons have `disabled={!live}` with the offline words.
- An empty queue, narrow: met. `{#if rows.length === 0}` comes before the narrow branch.
- A fold opened, then widened and narrowed again: met by reading. The set lives in Jobs and Recent, not in the row.
- A long name with no spaces: not verifiable; the reading supports it. `.tip` (min-width 0) contains `.name` (min-width 0, ellipsis), and `.id` and `.controls` are `flex: none`. Settled by the look.
- A finished job with no memory figure: met by reading. The fold shows "Mem:" then a "-" Tag with no tone; the hover word is "Mem: -".
- Text scale 1.25: partial (B1). The view box turns narrow below 650 px, so the pane turns narrow below 674 px, not the case's "pane ... below 650 px".
- The head line with the failure word, last answer and retry: not verifiable; the reading supports it. Settled by the look at 300 px.
- A narrow pane with a long ssh sentence: not verifiable; the reading supports it (ellipsis, hover words, focusable wrapper opening on `:focus-visible`). Settled by the look, including Tab.
- Two clusters: met by reading. There is one `rowFolds` per Jobs or Recent instance, and the sections are keyed by `resource`.
- The capacity and Login node tables, narrow: not verifiable; the reading supports it. Settled by the look with the sinfo fold and Login node opened.
- No hover: met by reading (`JobRow.svelte:97-101`). The fold carries every field other than those on the two lines. Settled by touch emulation at the look.

## Spec

S1. The brief's stop rule was not followed for item 5. The brief says: "When the first read finds a case the brief's own rules get wrong, the builder stops there, before changing any code, and hands back the read and that case". Item 5 says "A job's fold is open or closed in the row's own state only". Case 7 needs the fold to survive the swap to the table, and in a wide pane no row is drawn. The builder saw the conflict (`O233-report.md:39`: "which a state held by the row component cannot do") but went on, choosing its own reading as judgment call 1 instead of handing back. The result of skipping the stop: the orchestrator never ruled on the reading. The reading chosen ("the view's own state, not the pane's saved state") fits the brief's decision 1, and I find no defect in what was built. The orchestrator needs to rule on that reading now and book it.

S2. A path outside the write list: `src/lib/views/system/machine/hpc/jobs/folds.svelte.ts` (33 lines, new). The brief's item 9 names one new file, `JobRow.svelte`. The report names this path and gives its reason (`O233-report.md:95`), as `spec.md` requires. One alternative stays inside the list: a `<script module>` block in `JobRow.svelte` exporting `rowFolds`, since runes are allowed in a component's module script. The orchestrator decides whether to accept the new file. The four `docs/diagrams` files (+1 -1 each, the import counts 207 to 210 and 1127 to 1130) come from `npm run diagrams`, which `spec.md` requires before the last round. They are legitimate.

S3. Scripts written for the step that the brief does not build. The brief says "No script is written for this step, by the builder ... other than a script the step builds". The report (`O233-report.md:142`) names two print-only Python programs under `.agents/scratch/`, used to find comment paragraphs to rewrap. They are not case-run programs, which are the only scripts `spec.md` allows without approval. They wrote no file, and `.agents/scratch/` is gone. Judgment: this breaks the brief's letter with no effect on the diff. `tests/checks/source/comment-width.test.ts`, which passed, already covers the width, so the helpers were unnecessary. My greedy-wrap check of the new short comment lines (`Capacity.svelte:191`, `Login.svelte:195`, `Hpc.svelte:93`) finds each next word would pass 100 columns, so the wrapping is correct.

S4. The last round was run more than once outside the rule (`O233-report.md:61`). Run 2 of the vitest list ran "on the same tree to print the failures", a rerun with no fix in between. The three files that timed out were also rerun alone, while `spec.md` says a timeout in another file is rerun by nobody. Low severity, a token-discipline finding; it changed nothing in the diff.

No dependency was added. No decision reserved for the user was taken beyond the judgment calls the report lists. No test was added or changed: `git status --short` shows no path under `tests/`.

## Proof

P1. The builder's first read of the head-line case on the unchanged tree is wrong in part. `O233-report.md:53` says: "`.meta` spans are flex items with `flex: 0 1 auto` and `min-width: auto`, so a part shrinks to its longest word and breaks inside". Reading the base code (`git show 1e28f0770:.../Head.svelte`, `.meta` is `display: flex; flex-wrap: wrap`): flex line breaking places items by their max-content base size, so at the base a part already moved to the next line whole. It shrank, breaking at its spaces, only when it was alone and longer than the line. The real difference the step makes is for a part holding a word longer than the line: at the base `min-width: auto` (its min-content) let that word run past the pane, and now it breaks anywhere. The visible change may therefore be smaller than the before and after line suggests. No decision rests on this beyond the look, which should test a part holding one unbroken word longer than 300 px.

Every other claim I reran matches; the commands are listed above.

## Standards

T1. Repeated styling (DRY), low severity, code larger than its job. The two-line row's list and row styles are written several times:
- `.rows { margin: 0; padding: 0; list-style: none; }` appears four times (`jobs/Jobs.svelte:240-244`, `jobs/Recent.svelte:235-239`, `Capacity.svelte:194-200`, `Login.svelte:199-205`).
- The `.row` block (flex column, `--table-cell-pad`, hairline, `--button-line` height) appears in both `Capacity.svelte:201-207` and `Login.svelte:207-213`, and its padding, line and hairline again in `JobRow.svelte:75-85`.
- The `.second` wrap rule (flex-wrap, column-gap 8px, `--fs-sm`, `max-width: 100%; overflow-wrap: anywhere` on each child) appears in `JobRow.svelte`, `Capacity.svelte` and `Login.svelte`.

`duplication.test.ts` passes, so no check catches it. The failure scenario: a later change to the narrow row's padding or hairline has to be made in up to four files, and one that is missed makes the capacity or Login rows read differently from the job rows. The fix is one shared two-line row primitive or partial that the Capacity and Login rows use, in the form JobRow already has for the jobs.

No comment carries history. No non-ASCII anywhere. No file is over the size limit. The head comments I re-read (Hpc, Cluster, Head, Capacity, Login, jobs/Jobs, jobs/Recent, JobRow, folds, FoldControl) are true of the code. The bare filename `Recent.svelte` in `GroupHead.svelte:86` and `StaleMark.svelte:3` is still true. The markup is one element per line, every visible string comes from the catalog, every colour from a token, and every control is a `ui/` primitive.

## Behaviour

B1. The bound is measured on the view's box, not on the pane. `Hpc.svelte:73` binds `clientWidth` on `.hpc`, which sits inside the pane body's 12 px padding on each side (`Pane.svelte:274`). The ruled before and after line says "The queue in a pane narrower than 40em of the view's text (520 px at the normal text size)", and the ruling says "chosen by the pane's own width". The failure scenario: a pane 530 px wide at the normal text size gets two-line rows where the ruled line says the 15-column table. At text scale 1.25, a pane between 650 and 674 px wide is narrow, where the case says the bound is 650. The builder disclosed this as judgment call 2, and item 1's "Hpc.svelte measures its own box" supports its reading. The orchestrator either accepts the content-box reading, which judges the room the rows actually have, or has the bound measured on the pane.

B2. Visible parts beyond the ruled lines. The builder names each in its report (judgment calls 5, 6, 8, 9 and 12):
- "-" for every empty field in the narrow lines, including Nodes, CPU, Node / Reason and End, which the wide table leaves blank.
- Line 2 of each row breaking between its parts, so a row can take a third line.
- The Login row's hub and dataset wrapping onto two lines.
- The narrow row's `--chip` fill under the pointer, and its hairline.
- The job id naming the fold control of a job with no name.
- The ssh sentence's wrapper being a tab stop in a narrow pane. Brief decision 3 asks for this.
- The bubble opening only on keyboard focus (`:focus-visible`), not on a click.

None contradicts a ruled line. Each needs a tick at the look.

B3. The first frame draws the wide form (judgment call 3, `narrow` is false while `width` is 0). Scenario: opening Live HPC in the narrow docked float can flash the wide table for one frame before the rows appear. Small; settled by the look.

## Declined to judge

- Anything that needs a page: the real layout of the ellipsis, the stretched wrappers, the wrapping in the head line, the hover bubbles, and whether the row's hover words and a button's own tooltip (Cancel while offline, the fold control's name) open together or replace each other through the page's one TooltipGroup. These are settled by the look on 8790.
- The unused-exports comparison against this step's base, since no base list exists for O233. I checked only that the counts match the builder's and that no line names a file the step touched.
- The brief-check report `O233-brief-check.md`, which my brief did not ask me to read.
- `docs/data-map.md`, `docs/apps.md` and `docs/decks.md`, beyond the grep for the moved file names.

Usage: af323e690925c7ad1, claude-opus-5-5, 190069 tokens, 32 tool uses, 8 min 42 s.

## Repair round 1, refuted

## Verification lines

All commands were run in /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O233 after the builder's last change. They cover the 12 code, catalog and doc files the whole step changes, plus the four diagram files for the ASCII gate.

- `npx prettier --check <12 files> docs/HELP.md`: "All matched files use Prettier code style!", exit 0.
- `npx eslint <11 code files>`: printed nothing, exit 0.
- ASCII gate of `spec.md`, run over the 12 files and `docs/diagrams/{layers,layer-views}.{dot,svg}`: printed nothing, exit 0.
- `sh utils/tree/folder-check.sh`: printed nothing, exit 0. `ls src/lib/views/system/machine/hpc | wc -l` prints `10`, which is the limit.
- `npm run check`: "COMPLETED 4813 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS".
- `npm run diagrams`: not run, because it rewrites `docs/diagrams/` and this review changes no file. I checked the committed diagrams another way:
  - `diff -u` of the snapshot against the worktree: the four diagram files are identical to the snapshot.
  - `git diff 1e28f0770 -- docs/diagrams/*.dot` shows 207 to 210 and 1127 to 1130.
  - A grep of `from '$lib/ui/...'` imports under `hpc/` counts 35 now against 32 at the base, which matches the +3.
- The brief's vitest list (`env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=4 --reporter=dot ...`), load average 7.75:
  - Result: "Test Files 5 failed | 13 passed (18)", "Tests 10 failed | 217 passed | 9 skipped (236)".
  - Every failure is "Error: Test timed out in 5000ms.", in `glyph-config`, `cycles`, `order` (6), `catalog-file-keys` and `boundaries`.
  - Those five files rerun with `--maxWorkers=1 --testTimeout=60000` (a run flag only), load 13.34: "Test Files 5 passed (5)", "Tests 41 passed (41)". The failures come from machine load alone.
- `sh utils/unused-exports.sh`: exit 0, "Unused exports (222)" and "Unused exported types (105)", the same counts as round 0. No line names a file the step changed (the `server/machine/hpc` lines are not in the diff). The round adds no export.
- `ls .agents/scratch`: "No such file or directory".
- Svelte compile of NarrowRow (`compile(..., {css:'external'})`, printed to stdout only): the reset compiles to `ul:has(> .row.svelte-1f3zzfb) { margin: 0; padding: 0; list-style: none; }`, with no warnings.

The round's delta was taken per `files.txt`. Nine snapshot paths are unchanged since the snapshot: HELP.md, the four diagrams, hpc.yml, FoldControl, Cluster, Head and folds.svelte.ts. The paths that changed are Hpc, Capacity, Login, jobs/JobRow, jobs/Jobs and jobs/Recent, plus the new NarrowRow.svelte. Every path is in the round's write list. The untracked `.scratch/.../O233-round-1.md` in the worktree is identical to the main checkout's copy, with timestamp 21:55, the same as the snapshot, so it is the orchestrator's copy.

## Judgments asked for

**B1: closed by reading.** `Hpc.svelte:72-80` takes `box?.parentElement` and observes it with a ResizeObserver, setting `width = entry.borderBoxSize[0]?.inlineSize ?? 0`. The markup binds `bind:this={box}` on `.hpc` (`:93`).
- `Pane.svelte:118-121` renders `children()` directly inside `.body`. `.pane` is `width: 100%` with no border or padding (`:127-137`). `.body` is a column flex child with `padding: var(--pane-pad-top) 12px; box-sizing: border-box` and no margin (`:268-276`). So the body's border box is the pane's width, padding and scroll bar included.
- The bound is `NARROW_EM * em.width`, with `.em` at `width: 1em; font-size: var(--fs-md)` and `--fs-md` equal to `calc(13px * var(--text-scale, 1))` (`tokens.css:191`). That gives 520 at scale 1: a 530 px pane draws the table and a 510 px pane draws the rows. At scale 1.25 the bound is 16.25 x 40 = 650.
- The border box does not move with the content or a scroll bar, so the narrow and wide forms cannot alternate.
- A hidden tab measures 0, so the wide form is drawn and the folds are kept in the lists.
- `Pane.svelte` is unchanged.

**T1: closed by reading.**
- NarrowRow holds the list reset, the row's padding, hairline, line height, font size and colour, line 2's wrap rule, and the reveal and fill.
- `grep -n "\.rows\|table-cell-pad\|button-line\|border-bottom\|flex-wrap\|overflow-wrap\|list-style\|\.second\|\.row\b"` over `hpc/` and `hpc/jobs/` finds these outside NarrowRow:
  - `Login.svelte:208,211`: `.names`, Login's own.
  - `Head.svelte:135,149` and `Cluster.svelte:228`: the head line and the ssh sentence, not rows.
  - The `--row-reveal` rules in Jobs and Recent: the wide table's `tr` reveal, unchanged from the base (`git show 1e28f0770:.../Jobs.svelte`).
- What a reader sees, compared rule by rule with the snapshot:
  - JobRow: the grid, the column gap, the fold cell, line 1's flex, line 2 and the fold lines are the same. `.under` is always present but empty while the fold is closed, and with no row gap it takes no height.
  - Capacity: the reset now sits on the `li` instead of the `ul`, which has no other children. Line 2 gains `align-items: center` and `flex: 0 0 auto; min-width: 0`. A part longer than the line is capped at 100% and stands alone on its flex line, so neither changes a drawn line.
  - Login: `.first`'s new `overflow-wrap: anywhere` reaches `.stop`, which is `flex: none` and sized to its max-content, so it does not break.
- No visible change by reading. The look at landing confirms it.

**The global `:has()` reset: confined, no finding.**
- The compiled selector is `ul:has(> .row.svelte-1f3zzfb)`, so it reaches only a `ul` whose direct child is a NarrowRow row: the four narrow lists.
- Its specificity (0,2,1) is above the class reset it replaces.
- `:has(` is already used in the tree (`Tabs.svelte:468`, `TreeItem.svelte:356`, `Card.svelte:298` and others).
- `package.json` pins electron 44.5.1, which supports `:has()`. That answers the builder's "browser support was not verified".
- The only cost is that a child component styles a list its caller owns. No caller draws another kind of list, so nothing goes wrong today.

## Verdicts per item of "What to build" (whole diff since 1e28f0770)

1. The width: holds. The pane body's border box is measured once in `Hpc.svelte` and the flag is handed through `Cluster` (`:169,175,182,192`). The bound moves with the text scale.
2. The queue, narrow: holds, at `jobs/Jobs.svelte:152-190` and `JobRow.svelte`:
   - Line 1: the name with an ellipsis, the id muted, Cancel and, for a running job, Log, revealed on hover or focus, `disabled={!live}` with `hpc.controls_offline`.
   - Line 2: the state Tag via `stateTone`, `time_over_limit`, and the partition muted.
   - The fold: a chevron FoldControl named by the job (its id when the name is empty), holding Used as a Meter, then the seven fields as `field_line`.
   - The hover words: the same lines, Used as a percentage.
   - With no hover, NarrowRow sets `--row-reveal: 1`.
3. The finished jobs, narrow: holds (`jobs/Recent.svelte:161-190`). Line 1 is the name, the id and Log. Line 2 is the state colour, the exit code and the elapsed time. The fold holds Mem and CPU as coloured Tags and End.
4. The capacity and Login node tables, narrow: holds. They are drawn through NarrowRow: Capacity line 1 is the partition, line 2 avail, nodes, state and gres. Login line 1 is the hub and the dataset with Stop at the right end, line 2 done, rate and the state Tag. Neither has a fold.
5. The fold's life: holds. One `SvelteSet` per list (`jobs/folds.svelte.ts`) outlives the switch between rows and table. Jobs stays mounted while a failed read keeps the rows. Clusters are keyed by `resource`. Nothing is written to the saved state. This is accepted by round ruling 3.
6. The head line: holds (`Head.svelte:142-150`, unchanged this round).
7. The ssh sentence: holds (`Cluster.svelte:146-152`, unchanged this round). The error sentence takes the same path through `resolution`.
8. A wide pane unchanged: holds by reading. The wide branches and their CSS are untouched this round, and the global reset matches no wide table.
9. Files: holds. `hpc/jobs/` holds Jobs, Recent, JobRow and folds.svelte.ts (folds was added to the write list by round ruling 4). `hpc/` holds 10 items with NarrowRow, which the round brief names; folder-check passes.
10. Words: holds. `field_line: '{0}: {1}'` is at `hpc.yml:45` and `time_over_limit: '{0} / {1}'` at `:120`; both have readers.
11. Help: holds. `docs/HELP.md:560` is the ruled sentence word for word.
12. Comments: holds, with the comment findings T2 and T3 below.
    - The head comments of Hpc, Capacity, Login, JobRow, Jobs, Recent, folds and NarrowRow state each file's narrow form with no history. The history-word grep of the round's added comment lines hits only "before" as a position or as "before it is measured".
    - `FoldControl.svelte:2-8` names the use on a row of a list.

## Verdicts per case

- A pane 300 px wide with jobs: not verifiable without a page; the reading supports it (300 < 520 gives the list, with no scroll box). Settled by the look.
- The same pane widened to 600 px at the normal text size: met by reading. The pane measures 600 >= 520, so the table is drawn.
- A pane 500 px wide: met by reading (500 < 520 gives the rows).
- A running job and a pending job, narrow: met by reading (the `actions` snippet in `Jobs.svelte`). The reveal itself is settled by the look.
- The cluster not answering, rows kept: met by reading (`disabled={!live}` with the offline words; the folds are kept in the list).
- An empty queue, narrow: met (`{#if rows.length === 0}` comes before the narrow branch).
- A fold opened, then the pane widened and narrowed again: met by reading (the set lives in Jobs and Recent).
- A long name with no spaces: not verifiable without a page; the reading supports it (`.name` has min-width 0 with an ellipsis; `.id` and `.controls` are `flex: none`). Settled by the look.
- A finished job with no memory figure: met by reading ("Mem:" and the "-" Tag, under the `hpc.col_mem` label).
- Text scale 1.25: met by reading. The bound is now the pane at 650 px, closed by B1.
- The head line with the failure word, the last answer and the retry: not verifiable without a page; the reading supports it. Settled by the look at 300 px.
- A narrow pane with a long ssh sentence: not verifiable without a page; the reading supports it. Settled by the look, with Tab.
- Two clusters: met by reading (one `rowFolds` per list instance; sections keyed by `resource`).
- The capacity and Login node tables, narrow: not verifiable without a page; the reading supports it (NarrowRow with first and second). Settled by the look.
- No hover: met by reading (`NarrowRow.svelte:136-140`). Settled by touch emulation at the look.

## Spec

S5 (low, token discipline). In the round's report: "The brief's vitest list ran twice in this round and the single file once."
- What is wrong: `spec.md` allows the last round to run a second time only after a red line in a changed file, fixed first. The report names no fix between the two runs. A timeout is also not rerun alone.
- Failure scenario: none in the diff, only cost. This is the same kind of finding as S4 of round 0.

## Proof

None. The builder's claims reproduce:
- line counts: 141, 123, 194, 224, 111, 256 and 242 (`wc -l`);
- 10 items in `hpc/`;
- `npm run check`: 0 errors and 0 warnings;
- prettier, eslint and the ASCII gate: clean;
- the grep of row rules;
- the diagram counts.

## Standards

T2 (low, YAGNI). `NarrowRow.svelte:21` and `:47`:
```
type Props = Omit<HTMLAttributes<HTMLLIElement>, 'class' | 'style' | 'children'> & {
...
<li {...rest} class="row" class:lead={lead !== undefined} class:reveal bind:this={element}>
```
and `JobRow.svelte:44`, `<NarrowRow data-job={job.id} reveal bind:element={row} {second}>`.
- What is wrong: the row takes every `<li>` attribute in order to carry one attribute, `data-job`. `grep -rn "data-job" src tests` finds that attribute only at `JobRow.svelte:44`, so nothing reads it.
- Failure scenario: the public shape of the shared row is wider than any caller needs. A later caller can pass `role`, handlers or `aria-*` past the row's own rules without anything noticing.
- Fix: drop `data-job` and the rest spread.

T3 (low, a comment states a reason for a case the tree lacks). `Hpc.svelte`, the effect's doc comment: "The border box counts the body's padding and its scroll bar, and is the laid-out width, which a scaled float does not change."
- What is wrong: `grep -rln "scale(" src/lib/shell src/lib/ui` prints nothing, so no float in oculus is scaled.
- Failure scenario: a reader looks for a float-scaling feature that does not exist, or keeps the code shaped for it.
- Fix: keep only the true reason (padding and scroll bar included).

T4 (low, prose rule). The head comment of `Hpc.svelte`: "so the bound is the pane's own and not the room inside the body's padding".
- What is wrong: this is a negation contrast added this round, against `spec.md`'s "state the thing directly".
- Failure scenario: none at run time; a breach of the prose standard.
- Fix: state that the bound is the width of the pane's body, padding included.

## Behaviour

None. B1 and T1 are closed by reading. Every layout case is settled by the look at landing on 8790: pane widths 510, 530 and 650 at scale 1.25, and the four narrow lists unchanged from round 0.

## Declined to judge

- Everything that needs a page: the real ellipsis, the reveal, the hover bubbles, the head line's wrapping, whether a TooltipGroup lets the row's hover words and a button's tooltip open together, and the absence of a visible difference in the Capacity and Login rows. These are settled by the look.
- `npm run diagrams` itself, which writes files. I checked the committed diagrams by grep instead, as stated above.
- The unused-exports comparison against a base list, since none exists for O233. I compared the counts and the file names only.

Usage: a852dedede902b46e, claude-opus-5-5, 164576 tokens, 36 tool uses, 7 min 39 s.

## Closed

- Round 0, S1 and S2: accepted by the round's rulings 3 and 4. S3: closed by ruling 937. S4: no change. P1, B2, B3: the look at landing.
- Round 0, B1 and T1: closed in repair round 1, as the run over the round finds.
- Round 1, S5: no change; a cost, not a defect in the diff.
- Round 1, T2, T3, T4: fixed at landing, small and inside the brief.
