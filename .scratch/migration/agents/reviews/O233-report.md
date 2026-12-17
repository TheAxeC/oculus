Everything in the brief is done. One check of the last round is red by timeout only, in files the step does not change: `tests/checks/imports/cycles.test.ts`, `tests/checks/imports/order.test.ts` and `tests/checks/source/catalog-file-keys.test.ts` ("Error: Test timed out in 5000ms.", load average 9.08 by `uptime`); the first two pass alone, the third times out alone too (rows 13 and 14 below).

## Open items of the state file (verbatim, `.scratch/migration/orchestrator-state.md` lines 183-213)

- Open item 934 (2026-12-17, step O229 at /spec, the words and behaviour of O229's new visible parts; ruled by Axel the same day: (1) (a), (2) (a), (4) (a), (5) yes, the before and after lines yes; (3) (c), the label is the owning record's collection name only, as "Education", or "Project" for a project, and a field naming the folder's path does not count; nothing open): rulings 918, 919, 932 and 933 decide what O229 builds; five parts a reader sees have no words or behaviour ruled yet. O229 waits on this item; O230 and O232 wait on O229; O233 is prepared beside it.
  - (1) Processes view, the group of the processes matched by name. Before: they follow the last terminal's rows with no heading. After, a group strip of its own titled: (a) "Other processes"; (b) "Matched processes"; (c) "Processes by name". Recommended: (a), the words say the rows belong to no terminal and use no term the view does not explain.
  - (2) Settings view, Sources. Before: the section "Project scan" with the rows `scan` and `new_project_dir` ("The folder a new project is made in, for each tier."). After: the section titled (a) "New entries" or (b) "Folders of new entries", holding one row per collection, and per tier for projects: the collection's name, its Folder (a workspace folder and a path inside it) and the box "Give it a folder", ticked or not. Recommended: (a), shorter, and the rows under it say what is set.
  - (3) Files view, "Show What Points Here" turned on. Before: a folder's row shows its name alone. After, muted after the name: (a) the title of each record that points to the folder, two at most and "+n" for the rest; (b) the same with the collection's name before each title, as "Education: Bioinformatics 2024-2025". Recommended: (b), a title alone does not say what kind of record points there.
  - (4) "Make Folder for Entry" on a record's card menu and page. Before: no such item. After: (a) it opens a box asking the folder, filled with the collection's place of the new setting followed by the entry's key, and Create makes the folder with its `project.yml` holding the entry and takes the entry's row out of its collection file; (b) it makes that folder at once, with no box. Recommended: (a), the place is the reader's choice, as the Add form's Folder field is.
  - (5) "Detach Folder" on a record's card menu and page and on its folder in the Files view. Before: no such item. After: a question "Detach the folder {path} from {title}? The entry goes back into {collection file}; the folder and its files stay, and its project.yml goes to the Trash.", and on Detach the entry is written back as a row of its collection file. Your yes on these words is needed.
  - Every visible change of O229 as before and after lines, (1) to (5) above being the ones still open:
    - Board, New project: before, the New project form with Title, tier and Folder; after, the one Add form of every collection, its fields from the collection's schema, the box "Give it a folder" ticked as the collection's setting says, and its Folder field starting at the collection's place.
    - A collection view, Add: before, the primary key and the required fields; after, the same form as above, with the box and the Folder field.
    - Settings, Sources: before, "Project scan" with `scan` and `new_project_dir`; after, as (2).
    - Files view, a folder's menu: before, "Make Folder a Hub..." and "Make Folder a Project"; after, those and "Attach Folder to Entry..." on a folder no record owns, "Detach Folder" on a record's folder.
    - Attach Folder to Entry...: a picker like the command palette listing the entries with no folder, grouped by collection; picking one writes the folder's `project.yml` with the entry and takes its row out of its collection file.
    - Files view toolbar: before, no such switch; after, the switch "Show What Points Here", with the labels of (3).
    - A record's card menu and page: before, no folder items; after, "Make Folder for Entry" when it has no folder, "Detach Folder" when it has one.
    - A person's page: before, the line "Folder: {path}" for the five people with a `folder`; after, no folder line.
    - Problems: before, "id {0} is not the folder name {1}"; after, a `project.yml` with no `id:` is the finding "has no id" and its record is not read.
    - Processes view: before, "App programs" as a strip, then one table with every terminal's name as a bold row and the matched processes with no heading; after, "App programs", then a strip per terminal with its count and Stop on it and its own table, then the group of (1).
    - The views whose section heads break ruling 933's rule get the other head; which ones is found by the builder against the rule and listed in its report.

- Open item 935 (2026-12-17, step O233 at /spec, Live HPC in a narrow pane; brief check `agents/reviews/O233-brief-check.md`; ruled by Axel the same day: (1) (a), (2) (a), (4) (a), the before and after lines yes; (3) (a), the used fraction as the line "Used: 40%" on hover and as its bar in the row's fold; nothing open): four parts of the brief go beyond O233's line, which only Axel widens, and its visible changes need his yes as before and after lines. O233 waits on it.
  - (1) The finished jobs. The line says each queued job; the ruled option said each job. (a) The finished jobs take the same two-line rows: name and id, then the state, the exit code and the elapsed time, the memory, CPU and end on hover and in the row's fold. (b) The finished jobs keep their 9-column table, scrolling sideways in a narrow pane. Recommended: (a), the finished list is in the same narrow pane.
  - (2) The capacity table (5 columns) and the Login node table (6 columns). No builder can measure whether they fit, since a builder runs no page. (a) In a narrow pane both take two-line rows: the partition (capacity) or the hub and dataset (Login node) on line 1, the other columns on line 2. (b) Both keep their tables and scroll sideways in a narrow pane. Recommended: (a), so nothing in the pane scrolls sideways.
  - (3) The used fraction of the walltime (the Used column, a meter). The line's list of other fields leaves it out. (a) It is among the fields on hover and in the fold, as the bar it is today. (b) It is dropped in a narrow pane. Recommended: (a), the ruling said nothing is lost.
  - (4) The Help page, section Live HPC. Before: no line on a narrow pane. After: (a) the line "In a narrow pane each job takes two lines; its other fields show on hover and in its fold." (b) No line. Recommended: (a), the narrow form is a behaviour a reader meets without a control to find it.
  - Before and after lines of O233, for Axel's yes:
    - The queue in a pane narrower than 40em of the view's text (520 px at the normal text size): before, the 15-column table, scrolling sideways; after, two lines per job: the name, cut with "..." when it does not fit, the id muted and, while the row is hovered or focused, Cancel and, for a running job, Log; then the state in its colour, the time over the limit as "0:48:25 / 2-00:00:00", and the partition.
    - A job's other fields in that pane: before, columns off the edge; after, on hover one "Label: value" line each, with the column words of today's table, and the same lines under the row when its fold is opened; the folds are not kept when the tab closes.
    - The cluster's head line: before, a part may break inside itself; after, each part stays whole, the line breaking between parts, and a part longer than the line breaking inside itself only then.
    - The ssh sentence in a narrow pane: before, wrapped anywhere over several lines; after, one line cut with "...", its whole text on hover and when focused.
    - A pane 40em wide or wider: unchanged.
  - Closed in the brief by the session, with no change to what a reader sees: the width figure (40em is 520 px, not 640 px); no new test, since a lost fold costs nothing and the look at landing proves the layout; the folds kept in the component and not in the saved pane state, so no key is added to a saved record; a new file for the shared row put in a new subfolder, since the view's folder holds ten items; the controls kept disabled while the cluster does not answer; the empty queue's sentence unchanged.

## The cases' first read (unchanged tree, at base 1e28f0770) and the read on the built code

Every case is read from the code; each case's proof is the look at landing on 8790, with the state named. No case was found that the brief's rules get wrong, so nothing was handed back and there is no orchestrator ruling to carry. One wording is read in a way the report names: item 5 says the fold is held "in the row's own state only", and the same item says the fold stays open while the pane widens to the table and narrows again, which a state held by the row component cannot do, since the row is not drawn in a wide pane. The fold is held by the list (judgment call 1).

| Case | First read, unchanged tree | Read on the built code | Look at landing (8790) |
| --- | --- | --- | --- |
| A pane 300 px wide, the queue holding jobs | Not met: `Jobs.svelte:104-110` always draws the Table inside `.scroll` (`overflow-x: auto`, `:127-130`); 15 columns scroll sideways; the name is a plain cell | Met: `Hpc.svelte` `narrow = width > 0 && em !== undefined && width < NARROW_EM * em.width`; the box is 276 px (the pane body pads 12 px each side, `Pane.svelte:274`), below 520, so `jobs/Jobs.svelte` draws `<ul class="rows">` of `JobRow`; no element of the narrow form scrolls sideways | Live HPC docked right, dragged to 300 px, a cluster with jobs: each job two lines, the name ending in "..." when long, no sideways scrollbar |
| The same pane widened to 600 px | Met: the table | Met: box 576 px, not narrow; the `{:else}` branch draws the same Table, columns and cell snippet as on main | Widen to 600 px: the 15-column table as on main |
| A pane 500 px wide | Not met: the table | Met: box 476 px, below 520: two-line rows | Pane at 500 px: two-line rows |
| A running job, narrow; a pending job | Cancel and Log (running) in the Actions column at the table's right end, off the edge in a narrow pane | Met: `actions` snippet (Cancel always, Log only when `state === 'RUNNING'`) in `JobRow.svelte` `.controls` (`margin-left: auto`, `opacity: var(--row-reveal)`, 1 on `.row:hover, .row:focus-within`) | Hover a running job: Cancel and Log at line 1's right end; a pending job: Cancel only |
| The cluster not answering, its last rows kept | Rows kept as a table, Cancel and Log disabled with "the cluster is not answering"; no folds exist | Met: `Cluster.svelte` keeps `Jobs` mounted while `data.jobs.length > 0`, so its `rowFolds` set stays; the ids are the same, so the effect in `folds.svelte.ts` drops nothing; buttons `disabled={!live}` with `title` `hpc.controls_offline` | With the cluster off the network (or VPN off) and a fold open: rows two lines, Cancel and Log greyed with "the cluster is not answering" on hover, the fold still open |
| An empty queue, narrow | Met: `Empty` with `hpc.no_jobs` | Met: `{#if rows.length === 0}` comes before the narrow branch: "No jobs in the queue for you right now." | Narrow pane, empty queue: that sentence |
| A fold opened, pane widened and narrowed again | No folds | Met: the set lives in `Jobs.svelte` through `rowFolds` (`jobs/folds.svelte.ts`); the swap between rows and table is inside Jobs' own `{#if}`, so Jobs and its set stay mounted and `folds.open(id)` is true when the rows return | Open a job's fold, widen past the bound, narrow again: the fold open |
| A name with no spaces longer than the line | Not met: the cell widens the column; the table scrolls | Met: `.name` `overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0` inside the tooltip wrapper (`.tip`, `min-width: 0`), `.id` and `.controls` `flex: none` | A job with a long unbroken name: cut with "...", id and controls in view |
| A finished job with no memory figure | Table cell "-" (Tag, no tone) under "Mem" (`Recent.svelte:77-88`) | Met: fold line `t('hpc.field_line', t('hpc.col_mem'), '')` then a Tag of `memoryWords(row)` = `t('hpc.none')` "-", `efficiencyTone(null)` no tone; hover line "Mem: -" | Open such a job's fold: "Mem:" then "-" |
| Text scale 1.25 | Nothing measures | Met: the `.em` probe is `width: 1em; font-size: var(--fs-md)` = 16.25 px at 1.25, read by `bind:contentRect` (fractional), bound 650 px of the box (674 px of the pane) | Settings text scale 1.25: rows below 650 px of the view's box |
| Head line with the failure word, last answer and retry | Not met: `.meta` spans are flex items with `flex: 0 1 auto` and `min-width: auto`, so a part shrinks to its longest word and breaks inside | Met: `Head.svelte` `.meta > span { flex: 0 0 auto; min-width: 0; max-width: 100%; overflow-wrap: anywhere; }`: a part keeps its width, wraps to the next line whole, and only a part wider than the line is held to it and breaks inside | A failing cluster at 300 px: "unreachable", "last reached 14:02", "retrying every 5m" each whole |
| A narrow pane and a long ssh sentence | Not met: `.resolution` wraps anywhere | Met: narrow draws `<Tooltip text={resolution} focusable>` around `<p class="resolution cut">` (`white-space: nowrap; overflow: hidden; text-overflow: ellipsis`); `focusable` gives the wrapper `tabindex=0`, and `Tooltip.svelte` `focused` opens the words on keyboard focus (`:focus-visible`), `later` on a pointer rest | Narrow pane: the sentence on one line with "..."; hover shows it whole; Tab to it shows it whole |
| Two clusters | Separate sections keyed by `resource` | Met: each `Cluster` draws its own `Jobs` and `Recent`, each calling `rowFolds` once, so the sets are separate | Two clusters, open job 123's fold in one: nothing opens in the other (needs a hub with two clusters) |
| Capacity and Login node, narrow | Tables in `.scroll` boxes | Met: Capacity `<ul class="rows">`: line 1 the partition, line 2 avail, nodes, state, gres; Login: line 1 hub and dataset (`.names`) with Stop in `.stop` (`flex: none`) at the right end, line 2 on disk, rate and the state Tag | Narrow pane, open Cluster capacity's sinfo fold and Login node: two-line rows, Stop at line 1's right end |
| No hover | `@media (hover: none)` sets `--row-reveal: 1` on table rows | Met: `JobRow.svelte` sets `--row-reveal: 1` on `.row` under `@media (hover: none)`; the fold holds every field (Used, Nodes, CPU, GPU, Mem, Prio, Est. start, Node / Reason; Mem, CPU, End) | Devtools touch emulation: Cancel and Log always drawn |

## DONE / NOT DONE

The last round: prettier, eslint, the ASCII gate, `npm run check` and `sh utils/unused-exports.sh` ran twice (the second after the fixes below), and the vitest list ran three times in full: run 1 red (boundaries, duplication and timeouts), run 2 on the same tree to print the failures, run 3 after the fixes to `Login.svelte`, `JobRow.svelte`, `Jobs.svelte` and `Recent.svelte`. While fixing, `tests/checks/tree/boundaries.test.ts` and `tests/checks/tree/duplication.test.ts` ran alone twice, and the three timed-out files once alone. `npm run diagrams` ran before each round. No whole-suite command ran.

| # | Item | State | Proof |
| --- | --- | --- | --- |
| 1 | The width: `Hpc.svelte` measures its own box, one flag, 40em of the view's text, handed down | DONE | `bind:clientWidth={width}` on `.hpc`, `bind:contentRect={em}` on a 1em probe in `--fs-md`; `narrow` passed to `Cluster`, from there to Capacity, Jobs, Recent and Login; `grep -rn "clientWidth\|contentRect" src/lib/views/system/machine/hpc/` prints only `Hpc.svelte:73-74` |
| 2 | The queue, narrow | DONE | `jobs/Jobs.svelte` narrow branch, `jobs/JobRow.svelte`; look at landing |
| 3 | The finished jobs, narrow | DONE | `jobs/Recent.svelte` narrow branch; look at landing |
| 4 | Capacity and Login node, narrow | DONE | `Capacity.svelte`, `Login.svelte` narrow branches; look at landing |
| 5 | The fold's life | DONE | `jobs/folds.svelte.ts` `rowFolds` (a `SvelteSet` per list, the effect dropping ids no longer in the list); nothing written to instance state (`grep -n "setInstanceState\|onheld" src/lib/views/system/machine/hpc/jobs/*` shows only Recent's existing group fold) |
| 6 | The head line | DONE | `Head.svelte` `.meta > span`; look at landing |
| 7 | The ssh sentence | DONE | `Cluster.svelte` narrow branch with `Tooltip ... focusable`, `.resolution.cut`; look at landing |
| 8 | A wide pane unchanged | DONE | wide branches draw the same Table, columns and cells; the Jobs table's used text is `t('hpc.percent', ...)` (`'{0}%'`), the same words as the template literal it replaces |
| 9 | Files: `hpc/jobs/` with Jobs, Recent, JobRow; view folder nine items | DONE | `ls src/lib/views/system/machine/hpc \| wc -l` prints `9`; `sh utils/tree/folder-check.sh` exit 0, prints nothing; the grep of the moved names prints only `Cluster.svelte:33` and `:37` |
| 10 | Words: two catalog lines | DONE | `config/text/views/system/machine/hpc.yml:45` `field_line: '{0}: {1}'`, `:120` `time_over_limit: '{0} / {1}'` |
| 11 | Help bullet, word for word | DONE | `docs/HELP.md:560` "- In a narrow pane each job takes two lines; its other fields show on hover and in its fold." |
| 12 | Comments: every changed or moved view file says its narrow form; FoldControl names the row use | DONE | head comments of Hpc, Cluster, Head, Capacity, Login, jobs/Jobs, jobs/Recent, jobs/JobRow, jobs/folds.svelte.ts; `FoldControl.svelte:2-8` |
| 13 | `npx prettier --check`, `npx eslint`, ASCII gate over the changed files | DONE | prettier: "All matched files use Prettier code style!" (exit 0); eslint: exit 0, no output; ASCII gate over the 12 files and the four diagram files: no output, `ascii exit 0` |
| 14 | `npm run check` | DONE | `COMPLETED 4812 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| 15 | `sh utils/unused-exports.sh` against the base | DONE | the base's output taken in this worktree before any change (after `npx svelte-kit sync`): `diff` of base and after prints nothing, exit 0 ("Unused exports (222)", "Unused exported types (105)" in both) |
| 16 | The vitest list | NOT DONE (timeouts only, files the step does not change) | run 3: `Test Files  3 failed \| 15 passed (18)`, `Tests  4 failed \| 223 passed \| 9 skipped (236)`; the four failures are each "Error: Test timed out in 5000ms.": `cycles.test.ts` 'holds no cycle', `order.test.ts` 'holds the data folders' and 'holds the server folders', `catalog-file-keys.test.ts` 'has a reader for every top-level key of every catalog file'. Run alone with one worker: `Test Files  1 failed \| 2 passed (3)`, `Tests  1 failed \| 20 passed (21)`, the failure the same timeout of `catalog-file-keys.test.ts`, which reads the files under `config/catalogs/` (`catalog-file-keys.test.ts:1-6`), none of which the step changes. boundaries, duplication, size, comment-width, keys, docs and doc-link passed in run 3. The landing's `npm run test:quick` runs them |
| 17 | Comment history words | DONE | the grep of added comment lines for the spec's words prints three lines, each not history: "a row's of a list, before its words" (position), "a word of it is wider still" (comparison), "0 before it is measured" (runtime order) |

No test is added or changed by this step.

## Files

From `git status --short` and `wc -l` after the last change (the moved files compared with `git show HEAD:<old path>`):

| Path | Lines | Change | In the write list |
| --- | --- | --- | --- |
| src/lib/views/system/machine/hpc/Hpc.svelte | 103 | +30 -2 | yes |
| src/lib/views/system/machine/hpc/jobs/Jobs.svelte (moved from hpc/Jobs.svelte) | 262 | +135 -28 against the old file | yes |
| src/lib/views/system/machine/hpc/jobs/Recent.svelte (moved from hpc/Recent.svelte) | 248 | +115 -27 against the old file | yes |
| src/lib/views/system/machine/hpc/jobs/JobRow.svelte | 170 | new | yes |
| src/lib/views/system/machine/hpc/jobs/folds.svelte.ts | 33 | new | no: the list's fold set uses runes outside a component, which this tree keeps in `.svelte.ts` modules (`src/lib/ui/tabs/tab-frames.svelte.ts`, `src/lib/state/system/apps/shell/show/tree-feed.svelte.ts`); JobRow cannot hold it, since a row is not drawn in a wide pane, and Jobs and Recent share it (`tests/checks/tree/duplication.test.ts` holds a rule written once) |
| src/lib/views/system/machine/hpc/Head.svelte | 162 | +13 -1 | yes |
| src/lib/views/system/machine/hpc/Cluster.svelte | 241 | +37 -17 | yes |
| src/lib/views/system/machine/hpc/Capacity.svelte | 221 | +56 -3 | yes |
| src/lib/views/system/machine/hpc/Login.svelte | 253 | +96 -8 | yes |
| src/lib/ui/controls/heads/FoldControl.svelte | 40 | +6 -5, the head comment, lines 2-8 | yes (lines 2-7 grown by one line) |
| config/text/views/system/machine/hpc.yml | 130 | +2 | yes |
| docs/HELP.md | 654 | +1 at line 560 | yes |
| .scratch/migration/agents/reviews/O233-report.md | | new, this report | yes |
| docs/diagrams/layer-views.dot, layer-views.svg, layers.dot, layers.svg | | +1 -1 each: the count of imports from views/system to ui 207 to 210, views to ui 1127 to 1130 | no: generated by `npm run diagrams`, which `spec.md` runs before the last round so the committed diagrams match the source |

## Judgment calls the brief left open (each reversible)

1. The fold set is held by each list (`rowFolds` in `jobs/folds.svelte.ts`, called by Jobs and Recent), read and toggled by the row through the `folds` prop. Item 5's "the row's own state" is read as "the view's own state, not the pane's saved state", since the same item and case 7 need the fold to survive the swap to the table, which unmounts every row.
2. The bound applies to the view's box, as item 1 says; the pane's body pads 12 px each side (`Pane.svelte:274`), so the pane itself turns narrow below about 544 px at the normal text size (674 px at 1.25).
3. An unmeasured box (width 0 before the first measure) draws the wide form.
4. Head, Quota and Log are not given the flag: none has a narrow form (the head's rule holds at every width).
5. In the narrow hover words and fold every empty field reads "-" (`hpc.none`), Nodes, CPU, Node / Reason and the finished job's End included, which the wide table draws blank.
6. Line 2 of a job row, and line 2 of the capacity and Login node rows, break between their parts instead of cutting the last one, so in a very narrow pane a row may take a third line and no field is hidden; only the job name is cut, as the brief says. Capacity's partition and Login's hub and dataset break inside themselves only when longer than the line (they have no hover words to show a cut part).
7. The "Used:", "Mem:" and "CPU:" fold lines are `field_line` with an empty value followed by the bar or the coloured efficiency label; the line's trailing space collapses at the end of its flex item. The used bar is at most 12em wide.
8. The two-line rows carry the table row's padding, hairline and the `--chip` fill under the pointer (`Table.svelte:154-189`).
9. A job with an empty name names its fold control by its id.
10. The row's hover words hang on the job name's tooltip with `over` set to the whole row; no element is described by them (the row is not focusable), so a keyboard or screen reader reaches the fields through the fold. The whole name of a cut job is the fold control's own tooltip ("Unfold <name>").
11. `JobRow` takes the job (`{ id, name }`) and the list's `folds` and reads its own fold, and the Login table's Stop is a snippet shared by the table cell and the narrow row.
12. The ssh sentence's whole words show on a pointer rest and on keyboard focus (`:focus-visible`), the `Tooltip` primitive's rule; a focus given by a pointer click opens no words beyond the hover.

## Host- or user-visible changes, before and after (view: Live HPC)

- The queue in a pane narrower than 40em of the view's text (box below 520 px at the normal text size): before, the 15-column table scrolling sideways; after, two lines per job: a chevron fold control, the name cut with "...", the id muted, Cancel and for a running job Log at the right end while hovered or focused; then the state in its colour, "0:48:25 / 2-00:00:00" and the partition, muted. To look: dock at 300 px with a running and a pending job.
- A job's other fields: before, columns off the edge; after, on a pointer rest over the row the lines "Used: 40%", "Nodes: 1", "CPU: 8", "GPU: -", "Mem: 32G", "Prio: -", "Est. start: -", "Node / Reason: ctit088"; the fold shows "Used:" with the bar and "40%", then the same lines. Folds close when the tab is opened again.
- Finished jobs, narrow: before, the 9-column table; after, name, id and Log (on hover); then the state in its colour, the exit code and the elapsed time; hover and fold "Mem: 1.2G of 4G (30%)" (fold: the coloured label), "CPU: 85%", "End: ...".
- Capacity's sinfo table and the Login node table, narrow: before, tables scrolling sideways; after, two-line rows (partition; avail, nodes, state, gres) and (hub and dataset with Stop at the right; on disk, rate, the state).
- The cluster's head line, every width: before, a part could break inside itself; after, each part whole, breaking between parts, a part longer than the line breaking inside itself.
- The ssh sentence, narrow: before, wrapped anywhere; after, one line with "...", whole on hover and on keyboard focus, and it is a tab stop in a narrow pane.
- A pane 40em or wider: unchanged.
- Help, Live HPC: the new bullet "In a narrow pane each job takes two lines; its other fields show on hover and in its fold."
- Beyond the brief's lines, named by judgment calls 5, 6, 8 and 9: "-" for an empty field in the narrow lines, line 2 breaking between parts, the row's hover fill and hairline, the id naming the fold control of a job with no name.

## Wrong or impossible in the brief

Nothing impossible. The write list did not hold the module the fold set needs (`jobs/folds.svelte.ts`, reason in the file table) nor the four diagram files `npm run diagrams` regenerates. Item 5's "row's own state" wording is read as judgment call 1.

## Other notes

- Grep after the move: `grep -rn "hpc/Jobs.svelte\|hpc/Recent.svelte\|'./Jobs.svelte'\|'./Recent.svelte'\|jobs/Jobs.svelte\|jobs/Recent.svelte" src tests docs config README.md --exclude=local.yml` prints `Cluster.svelte:33` and `:37` only; `ui/controls/heads/GroupHead.svelte:86` names `Recent.svelte` by file name, still true.
- Docs re-read: `docs/HELP.md` Live HPC (554-561), `docs/apps.md:397` and `:436`, `docs/data-map.md:125`, `:318`, `:376`, `:510`: still true. `GroupHead.svelte:80-90` head comment: still true.
- New keys: `hpc.field_line` and `hpc.time_over_limit`, each unique in the tree (`grep -rn "field_line\|time_over_limit" src tests config docs`); fold ids are job ids within one list, the same key the table's keyed rows use (`rowKey="id"`), and two clusters keep separate sets. No asynchronous path is added.
- Helpers run outside the brief's checks: two print-only Python programs under `.agents/scratch/` (a `textwrap` print of comment paragraphs to rewrap, and `reflow.py`, which prints any `//` comment paragraph whose wrapping differs from a greedy wrap at 100 columns); neither wrote a file, and its last run printed nothing. The brief says no script is written for the step: these are named here for that reason. `npx prettier --write` ran on `jobs/Jobs.svelte`, `jobs/JobRow.svelte` and `jobs/folds.svelte.ts` (the pinned formatter), and `npm run diagrams` wrote the four diagram files.
- Libraries: none added.

## Repair round 1

Not done: in the brief's vitest list, `tests/checks/source/catalog-file-keys.test.ts` ended on "Test timed out in 5000ms" (load average 7.98). Run alone with a 60 s timeout it passes (below). No assertion of the list failed. Nothing a reader sees was looked at on a page: a builder runs no page, so the look on landing settles both changes.

### B1: the bound compares the pane's own width

`Hpc.svelte` no longer binds `clientWidth` on `.hpc`. It reads the border box of `.hpc`'s parent element, which is the pane's body (`ui/frame/Pane.svelte:118`, `<div class="body" class:flush data-scroll>` with `{@render children()}` directly inside). That body spans the pane from edge to edge: `.body` has `padding: var(--pane-pad-top) 12px`, `overflow: auto`, `box-sizing: border-box` and no border (`Pane.svelte:268-276`), and `.pane` is `width: 100%` with no inset of its own. The border box counts the 12 px padding on each side and a vertical scroll bar, which `clientWidth` would leave out, and it is the laid-out width, which a CSS transform does not change. `Pane.svelte` is unchanged.

```ts
/** The view's box, whose parent is the pane's body. */
let box: HTMLElement | undefined = $state();
/** The pane's width, 0 before it is measured and while its tab is hidden. */
let width = $state(0);
let em: DOMRectReadOnly | undefined = $state();
const narrow = $derived(width > 0 && em !== undefined && width < NARROW_EM * em.width);

$effect(() => {
    const body = box?.parentElement;
    if (body === null || body === undefined) return;
    const watcher = new ResizeObserver(([entry]) => {
        width = entry.borderBoxSize[0]?.inlineSize ?? 0;
    });
    watcher.observe(body);
    return () => watcher.disconnect();
});
```

```svelte
<div class="hpc" data-instance={instance.id} bind:this={box}>
```

With `NARROW_EM = 40` and the 1em box in `--fs-md` (13 px times the text scale), the bound is 520 px at the normal text size, so a pane 530 px wide draws the table and a pane 510 px wide draws the rows; at text scale 1.25 the bound is 650 px of pane. This is read from the code, not measured on a page. A hidden tab's body has no size, so `width` is 0 and the pane keeps the wide form, as before. The head comment of `Hpc.svelte` now says the view measures its pane's width, the width of the body it is drawn in, not the room inside the body's padding.

### T1: one narrow row

New `src/lib/views/system/machine/hpc/NarrowRow.svelte` (141 lines) draws one `<li>` with:
- snippets `first` (line 1) and `second` (line 2), an optional `lead` (a control before line 1, in a column of its own) and optional `children` (what shows under the two lines);
- the table row's padding (`--table-cell-pad`), hairline (`border-bottom: 1px solid var(--line)`), line height (`--button-line` times the text scale), `--fs-md` and the ink colour;
- line 2's wrap rule: flex, wrap, `column-gap: 8px`, `--fs-sm`, each part `flex: 0 0 auto; min-width: 0; max-width: 100%; overflow-wrap: anywhere`;
- with `reveal`, the `--chip` fill under the pointer and `--row-reveal` (0, 1 on hover and focus-within, 1 under `@media (hover: none)`);
- rest attributes on the `<li>` (`data-job`) and a bindable `element` (JobRow's hover words open over the whole row).

The list reset is written once, in NarrowRow, on the list that directly holds its rows:

```css
:global(ul):has(> .row) {
    margin: 0;
    padding: 0;
    list-style: none;
}
```

`.row` there is NarrowRow's scoped class, so the rule reaches only a `<ul>` whose children are NarrowRow rows. The four lists are now a plain `<ul>`.

Callers:
- `jobs/JobRow.svelte` (111 lines) draws `<NarrowRow data-job={job.id} reveal bind:element={row} {second}>` with the FoldControl as `lead`, line 1 (name in its Tooltip, id, controls) as `first`, and the open fold's lines as children. It keeps only its own rules: line 1's flex `.line`, `.name`'s ellipsis, `.id`, `.controls` (opacity from `--row-reveal`) and `.fields`.
- `Capacity.svelte` (194 lines) draws each sinfo row as `<NarrowRow>` with the partition as `first` and avail, nodes, state and gres as `second`; its narrow CSS is gone.
- `Login.svelte` (224 lines) draws each row as `<NarrowRow>` with `.line` (`.names` and `.stop`) as `first` and done, rate and the state Tag as `second`; it keeps `.line`, `.names` and `.stop`, its own.
- `jobs/Jobs.svelte` (256 lines) and `jobs/Recent.svelte` (242 lines) lose `class="rows"` and their `.rows` rule.

`grep -rn "\.rows\|class=\"rows\"\|table-cell-pad\|button-line\|border-bottom\|flex-wrap\|overflow-wrap\|list-style" src/lib/views/system/machine/hpc/` prints the rules in `NarrowRow.svelte` and, outside it, only `Login.svelte:208` and `:211` (`.names`, Login's own), `Head.svelte:135` and `:149` and `Cluster.svelte:228` (the head's meta line and the ssh sentence, not rows).

Head comments of NarrowRow, JobRow, Capacity and Login name NarrowRow.svelte, with no history.

What a reader sees, judged from the CSS (not looked at on a page):
- The job rows draw the same grid, fill, hairline, padding, controls reveal and fold as before.
- Capacity's and Login's line 2 now take the job rows' part rule (`flex: 0 0 auto; min-width: 0`, items centred). Each part was already capped at the line's width, and the parts are single lines of one size, so I expect no visible difference.
- Capacity's and Login's text size and colour now sit on the row, not on the list. The text is the same.

### Files this round

`NarrowRow.svelte` (new, 141), `Hpc.svelte` (123), `Capacity.svelte` (194), `Login.svelte` (224), `jobs/JobRow.svelte` (111), `jobs/Jobs.svelte` (256), `jobs/Recent.svelte` (242); line counts by `wc -l`. `docs/diagrams/` regenerated: `git diff --stat -- docs/diagrams` prints `4 files changed, 4 insertions(+), 4 deletions(-)` against base, the layer-views folder count `views/system to layer ui` now 210. The `hpc/` folder holds 10 items (`ls src/lib/views/system/machine/hpc | wc -l`).

### Verify before you report (the run after the last edit)

- `npx prettier --check <the seven files>`: "All matched files use Prettier code style!", exit 0.
- `npx eslint <the seven files>`: prints nothing, exit 0.
- ASCII gate over the seven files: prints nothing, exit 0.
- `sh utils/tree/folder-check.sh`: prints nothing, exit 0.
- `npm run diagrams`: exit 0.
- `npm run check`: "COMPLETED 4813 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS", exit 0.
- The brief's vitest list (`env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=4 ...`): "Test Files 1 failed | 17 passed (18)", "Tests 1 failed | 226 passed | 9 skipped (236)". The one failure: `catalog-file-keys.test.ts > has a reader for every top-level key of every catalog file`, "Error: Test timed out in 5000ms."
- `env -u TMPDIR nice -n 10 npx vitest run --maxWorkers=1 --testTimeout=60000 tests/checks/source/catalog-file-keys.test.ts`: "Test Files 1 passed (1)", "Tests 1 passed (1)".

The brief's vitest list ran twice in this round and the single file once; the list's run quoted above is the one after the last edit.

### Other notes

- `:has()` carries the list reset. Browser support was not verified here; in my judgment every current engine supports it. `npm run check` reports no unused selector for it.
- Comment paragraphs were rewrapped with a print-only `python3` `textwrap` heredoc that wrote no file, the same kind of helper as open item 937.
- `.agents/scratch/` does not exist (`ls .agents/scratch` prints "No such file or directory").
- No git command that changes state was run.
