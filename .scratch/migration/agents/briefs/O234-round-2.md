# O234, repair round 2

Rules file: `.scratch/migration/agents/spec.md`. The brief `agents/briefs/O234.md` and round 1 (`agents/briefs/O234-round-1.md`) stand, except where this round replaces them. The findings named are those of `agents/reviews/O234-refuter.md`, section "Repair round 1, refuted". This is the plan's one extra round: Axel's rulings 972 to 979 are acceptance items of the step that are not built. A shortcut is a finding: each item below is built as written, or handed back with the run or the reference that proves it cannot be. The size of the work, the time it takes and "it did not fit" are not reasons.

Every visible part is drawn as its neighbours are (spec.md, "Every visible part is designed against the views around it"). The report names, for each drawn part, its neighbours by file and line, what matches, and why what differs differs.

## Live HPC (rulings 972 to 975, Axel's defects)

Axel rejected the look of Live HPC as built in this step as a whole. The Live HPC of main before O233 (`git show cd3df40e0:src/lib/views/system/machine/hpc/<file>`, and the O233 landing's parent for the wide tables) is the quality bar the narrow form is judged against. The Cluster capacity section drawn as labelled blocks was never ruled. It goes, and so does every other change to Live HPC that no ruling or item below names.

1. **A job in a narrow pane is one line, drawn as a session row** (ruling 972). Read the Sessions view's row (`src/lib/views/shared/sessions/` and the TreeItem it draws) and draw a job by the same parts:
   - a dot in main's state colour: pending amber, running and completed green, cancelled grey, every other end state red;
   - the name, cut with "...";
   - the array task muted after the name (`_0`, `[30,36,...]`);
   - on the right, in the cluster's own form: the time and the limit (`3:44:28 / 7:00:00`, `5:23:09 / 6-16:00:00`), or a finished job's run time. A job that did not complete has its end word there, in its colour.

   A click on the line opens the job's details under it as label and value lines, drawn as the Sessions view draws a session's details:
   - pending: Job, Start, Reason, Partition, Asks;
   - running: Job, Started, Partition, Asks;
   - finished: Job, State, Ran, Memory (used of asked, with its percentage) and CPU use, in main's words and colours, and Partition.

   The jobs stay under the Pending, Running and Finished sections with their counts. The labelled blocks of `jobs/Block.svelte` are removed wherever they draw a job.
2. **The GPU line** (ruling 973). A job that held a GPU shows a GPU line in its details.
   - A running job shows its live GPU use and memory. They are read each poll on the job's own node with `srun --jobid=<id> --overlap nvidia-smi --query-gpu=utilization.gpu,memory.used,memory.total --format=csv,noheader`, never on the login node. The command runs through the existing `ssh.ts` `run` with the quoting of G169. The job id is checked as digits, with an optional `_<n>`, before it reaches the command.
   - A finished job shows the count and type of GPUs it held (sacct `AllocTRES`, `gres/gpu:<type>=<n>`). It also shows its use and memory from `gres/gpuutil` and `gres/gpumem` (sacct `TRESUsageInAve` / `TRESUsageInMax`) where the cluster records them, and no use line where it does not.
   - The parsers are tested on real-form text: an nvidia-smi line, an AllocTRES with and without a GPU, and a TRESUsage field with and without gpuutil.
   - A test runs the stand-in run of `ssh.ts` with the srun command and checks the node it reaches and the quoting.
3. **Cluster capacity** (rulings 974, 975), as main draws it, with these changes and no others:
   - The meters stand in columns: name, GPU tag, bar, then "n idle" at the same place on every line.
   - Each part of a bar has its own hover naming its node count and meaning: "9 nodes idle, free", "53 nodes mixed, partly in use", "14 nodes allocated, full".
   - Nodes that are down, drained, reserved or in maintenance are counted apart as a fourth part, grey, with its own hover. They are no longer drawn red.
   - Each partition opens its node groups under it, one line each, with:
     - a dot in the state colour;
     - the count and the state in words, such as "5 nodes idle, off" for `idle~`;
     - the GPU type and count on the right.
   - The sinfo table and its `<details>` go (B6's sinfo part is closed by this).
4. **Disk, Login node and Log stay as main draws them** (ruling 972). This holds in the narrow pane too: no labelled blocks.
   - The Log keeps main's box, and B6's Log part is not changed.
   - B4's Login node failure box is drawn where main drew the poll's reason.
   - The hint's "Log" matches the button's word (B8, second part): use the button's word in the hint.
5. **The sections under a cluster.** Pending, Running, Finished, Cluster capacity, disk, Login node, Log and Files stay explorer headings. Each nested heading takes `noTopLine`, as the Views catalogue's nested heads do (B6, first part).
6. **The wide tables** (a pane of 40em or more), as main before O233 drew them, with State, Start and Reason right after Name.
   - A row's buttons stand at the row's right end, in a last cell that draws them on hover, focus or selection. While hidden they take no width, the way the explorer rows' `TreeActions` take none.
   - They never overlap a column. The name ends in "..." when the pane is short of room (B1).
   - Stop in the Login node table follows the same rule.
7. **The Files section.** The Files section is new in this step: no ruling puts it as main draws it.
   - Its "Go to folder" box and its Refresh, and the Finished heading's "last [n] days" box, stand on the heading at its height (22px) in the interface face, not the monospace face of the count slot. Draw them as the explorer heading's own inline inputs are drawn, the Explorer's new-file box being the neighbour (B2).
   - A tree opened by Go to folder is headed by a root row, drawn as the Files view draws a second workspace folder (`RootedTree.svelte` over TreeItem), its x a row control on hover (B3).
   - A failure under Files is one form: the red line at the rows' indent that the days and Go to folder refusals use (B4).
8. **An upload that replaces a cluster file writes a copy beside it and moves it over the file only once whole**, as a save does. A failed upload leaves the old file as it was, and leaves no partial file (B10). This needs a test in the local `sh` test of `writeCommand`'s kind.

## Usage (rulings 976, 977)

9. **The Usage view** (`src/lib/views/system/machine/usage/`) is drawn as Live HPC.
   - Each account is a section with the explorer heading: its name, a refresher dot, and its plan or how long it has been down.
   - Its windows are one line each, in columns: the label, a bar of one width, the share and the reset.
   - The e-mail, organisation, plan, billing and the refresher message go in one "Account" line, which opens as a job's details do (item 1).
   - Live sessions and Last seven days are sections.
   - The button per account of O231 keeps doing what it does.

## The tree heading for every grouping of rows (rulings 978, 979)

10. **TreeSection** (`src/lib/ui/tree/TreeSection.svelte`) gains six options, each off by default:
    - **Sticky:** staying at the top while its group scrolls, with GroupHead's offset (`--group-above` / `--group-strip`, `GroupHead.svelte` lines 13-31) for a nested heading and for a sticky table header row under it. A sticky heading never covers the row under it: the "Each entry has: 4 fields" row of Settings stays whole under "View catalogue" (Axel's defect).
    - **Glyph:** the group's glyph, passed to TreeItem's `glyph`.
    - **Tone:** the group's hue, GroupHead's `tone`.
    - **Folded body kept in the page:** the folded body stays in the page, hidden until found (`hidden="until-found"` with `onbeforematch` opening it), so find in page reaches it.
    - **A body that is no list:** no `ul role=group` around it.
    - **Letter case per view:** through `--tree-heading-case`.

    With every option off, the Explorer, Changes, Sessions and every other tree draw exactly as today. Every one of those trees is in the look.
11. **Every grouping of rows, text or forms that GroupHead draws** takes TreeSection with the options it needs:
    - Keys (`views/system/help/keys/Keys.svelte`, `shell/keys/rows/ArgumentRows.svelte`), with the key column one width in every group;
    - Settings (`Settings.svelte`, `settings/List.svelte`, the subject groups and their nested section strips);
    - Status (`Status.svelte`, `Gallery.svelte`, `Hooks.svelte`);
    - Processes with its app hosts (`Processes.svelte`, `AppHosts.svelte`);
    - Account setup (`AccountSetup.svelte`, `GitSteps.svelte`);
    - the Record Editor (`views/boards/editor/Editor.svelte`);
    - the update tasks tray (`shell/rail/UpdateTray.svelte`);
    - the Views catalogue.

    Each heading keeps the glyph, hue, count and actions it has today. The card and tile groups keep GroupHead: the boards, lanes, band, feeds, Venues, Pillars, Career, the deck's arrange view, and a collection's status strips. Name in the report each user of GroupHead with the side it falls on.
12. **The Views catalogue's count badge** stands right after the view's name and chord, as on main. It is not pushed to the pane's right edge (Axel's defect).

## The other findings

13. **A collection's status strips** take their status's hue (`statusTone`), as the bar's slices and the cards' chips do (B7).
    - The No funding card is drawn as a last strip of its own, headed "No funding" in the bar's slice word and hue, with its count. It is not a card above the strips under no heading.
    - In List mode it is the same strip's rows.
    - The report gives the before and after against main, in Cards and List mode (B7, B9).
14. **Settings' file boxes:** a file with no description starts its title where a file with one does. The fold control's place is kept empty when there is nothing to fold. Make the head comment true (B5, T7).
15. **Recover's Log heading** stands flush with its log lines (B8, first part).
16. **The fixed sleep** at `tests/routes/machine/hpc-files.test.ts:305` waits on the signal the store gives when its send is answered, not on a timer (T8).
17. **The G7 quoting test** also asserts that no name appears in a command outside its quoted word: count each name's occurrences in the command text, and check that every one is inside a quoted word (P8).
18. **You write nothing outside your worktree** (T9). The checks of the last round run once, after the last change, and again only after a red line (T10).

## First runs

Every test this round adds or changes is run first on the unchanged tree, before the code it checks is changed. Its failing line is quoted. Run it in the base copy `.agents/worktrees/migration-O234-base/`, with the worktree's `node_modules` linked in for the run and removed after. Nothing in either tree is changed for the run beyond that link, and nothing is removed from the code under test.

## Paths this round writes

The paths of the brief and of round 1, and:
- `src/lib/views/system/machine/hpc/**`
- `src/lib/views/system/machine/usage/**`
- `src/lib/views/system/machine/processes/**`
- `src/lib/server/machine/hpc/**`
- `src/lib/state/system/machine/**`, for the Live HPC and Usage state
- `src/lib/ui/tree/**`
- `src/lib/ui/controls/heads/**`
- `src/lib/views/system/help/keys/**`
- `src/lib/shell/keys/rows/**`
- `src/lib/shell/rail/UpdateTray.svelte`
- `src/lib/views/system/status/**`
- `src/lib/views/system/workbench/**`
- `src/lib/views/personal/account-setup/**`
- `src/lib/views/boards/editor/**`
- (the Views catalogue is `src/lib/views/system/workbench/Catalogue.svelte`, under the line above)
- `src/lib/views/sources/data/recover/**`
- `src/lib/views/boards/collection/**`
- `config/text/**`
- `config/catalogs/glyphs.yml`, only to add a glyph a part needs
- `docs/diagrams/**`
- `tests/**`
- `.scratch/migration/agents/reviews/O234-report.md`

## Verify before you report

Run from the worktree under `nice -n 10`, after the last change:
- the checks of the brief's "Verify before you report", over every file the step changes;
- `npm run check`;
- the unused-exports compare against `../migration-O234-base/unused-exports.txt`;
- `npx vitest run tests/checks/ --testTimeout 0 --hookTimeout 0 --maxWorkers 2`;
- the test files that import a changed module, with `--maxWorkers 2`.

Never run `npm run test:quick`; the plan's whole verify list runs once, at landing on main. No process of this worktree is left running when you report.

## The report

Rewrite `agents/reviews/O234-report.md` whole, in the shape round 1 set. Add a section for this round that names each item with its ruling or finding and what was done. Quote the first runs and the checks after the last change. Give the visible changes as before and after lines: for each, where it is, what it looked like on main and what it looks like now. That covers every view of item 11, Usage, Live HPC narrow and wide, Cluster capacity, the strips and the Views catalogue.
