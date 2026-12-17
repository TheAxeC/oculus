# Brief check of O233 (oculus main at 9f75ff174)

Commands ran from /Users/axelfaes/workspace/oculus. Nothing was changed.

## Names

Command: `grep -rn "parseHpcState\|toggledHpcState\|HpcViewState" src tests config docs README.md`. Every hit is in `hpc.ts`, `Hpc.svelte`, `Cluster.svelte`, `Recent.svelte` or `Capacity.svelte`, and all five are on the write list.

Further commands:
- `grep -rnE "\b(Hpc|Jobs|Recent|Cluster|Capacity|Login)\.svelte" src tests config docs README.md utils | grep -v "^src/lib/views/system/machine/hpc/"`
- `grep -rn "machine/hpc" tests docs config`
- `grep -rn "Live HPC" docs README.md config`
- `grep -rn JobRow ...` printed nothing.

Hits outside the write list:
- `src/lib/ui/controls/heads/GroupHead.svelte:85-86` ("the HPC view's capacity, disk quota, finished jobs and Login node (Capacity.svelte, Quota.svelte, Recent.svelte, Login.svelte)"). This stays true as long as those groups stay GroupHeads, which the brief keeps.
- `src/lib/ui/controls/heads/FoldControl.svelte:2-7`, a head comment that lists the control's two uses: "a heading's, before its words (GroupHead.svelte and FoldHead.svelte), and a ticker row's, after its words". Item 2 puts the fold control at the start of a job row. That is a third use, so the head comment becomes false. The file is not on the write list (spec.md:74).
- `tests/checks/tree/allow-duplication.txt:15`: "...parse.ts src/lib/state/system/machine/hpc/hpc.ts 8ead1c0cdafe the same 7 lines at 40 and 21". This stays true unless the builder adds lines above `hpc.ts:21`, for example a new import or type. Then the "21" becomes false.
- `tests/checks/config/config-folder.test.ts:322` ('views/system/machine/hpc.yml'): not made false.
- `docs/HELP.md:45` and `docs/HELP.md:592` (the view list and the chord row): not made false.
- `docs/data-map.md:125,318,376,510`, `docs/templates.md:197`, `docs/palette.md:71`, `config/options/behavior.yml:641,805,813,2171`, `config/text/statusbar.yml:75-76`, `config/text/views/system/workbench.yml:15`, `config/text/views/sources/source.yml:212`, `config/text/views/personal/account-setup.yml:32`: not made false.
- `docs/diagrams/channels.dot:137,280` and `channels.svg:1229-1237` (the node `state/system/machine/hpc/hpc`): not made false, since the channel is unchanged.
- `src/lib/views/shared/card/pane-fold.ts` is the existing pane-fold mechanism Quota uses under the key `quota` (`Quota.svelte:2-5`). It is a reuse candidate the brief does not name. It is not made false.

Folder limit (spec.md:49, `utils/tree/folder-check.sh` refuses a folder with more than ten items):
- `git ls-tree --name-only HEAD src/lib/views/system/machine/hpc/ | wc -l` prints 10, so the new `JobRow.svelte` makes 11.
- `git ls-tree --name-only HEAD tests/state/system/ | wc -l` prints 10, so the new `tests/state/system/machine/` makes 11.
- Both breaks fail `tests/checks/tree/size.test.ts`, which is in the brief's verify list.
- The split that spec.md:49 requires needs paths the write list does not hold.

## The step line

`plan.md:1973`, each part mapped to the brief's "What to build":
- "below a width the pane itself measures": item 1.
- "each queued job is two lines": item 2.
- "(its whole name, shortened with "..." when it does not fit, and its id": item 2, line 1.
- "then its state in its colour, its time over its limit and its partition)": item 2, line 2.
- "the other fields (nodes, CPUs, GPUs, memory, priority, start, reason) on hover and in the row's fold": item 2, third bullet, with the held-fold sub-bullet. The brief adds "used", which the line leaves out. "Used" is the 7th of today's 15 columns (`Jobs.svelte:43`), so without it a field is lost. The plan line and the brief disagree on this.
- "the cluster's head line and the ssh sentence the same": items 5 and 6. Item 5 is not limited to a narrow pane, so it changes the head line in a wide pane too.
- "a wide pane keeps today's table": item 7.
- "Runs beside the other steps when the briefs share no file": scheduling, no requirement needed. `grep -ln "docs/HELP.md\|machine/hpc\|FoldControl"` over the O226 to O231 briefs found shared names, but `git worktree list` shows only `gate` and main in flight.

Every part of the line is present in "What to build". Requirements that serve no part of the line:
- Item 3, the finished jobs. The line says "queued". Decision 2 justifies it with "the ruling says each job", but `plan.md:4158` says "two-line rows chosen by the pane's own width".
- Item 4, the capacity and Login node tables.
- Item 9, the Help bullet.

Under the standing demand at `orchestrator-state.md:39` ("A brief check never widens a step", ruling Brief check scope, `plan.md:3347`), each of these, and "used", goes to Axel as an open item. None can be closed in the brief.

## Premises

- Hpc.svelte:2, the float: holds. `sed -n 1,20p Hpc.svelte` shows the comment. `grep -n -A12 "^floats:" config/defaults/layout.yml` prints `226: - { view: [hpc, usage, workbenches], dock: right, size: 0.2 }`.
- The queue has 15 columns: holds (`cat -n Jobs.svelte`, columns at 36-51). The cell snippet is at 67-102; the brief says 66-100. Cancel shows for every job, Log only for `RUNNING` (89-97), and `.scroll` has `overflow-x: auto` (127-130). The brief leaves out that the controls are disabled, with the title `hpc.controls_offline`, while `!live` (85-86, 93-94).
- Finished jobs, 9 columns in a GroupHead: holds (`cat -n Recent.svelte`, columns at 45-55, snippet at 67-107, GroupHead at 109).
- Capacity has 5 columns: holds (`Capacity.svelte:43-47`). Login has 6: holds (`Login.svelte:61-66`).
- Head `.meta`: holds (`Head.svelte:117-124`, style `display: flex; flex-wrap: wrap`). The parts have no `nowrap`. `sessions.meta_sep` is `'|'` (`config/text/views/sessions/session-list.yml:43`).
- The ssh sentence: holds (`Cluster.svelte:139`, `.resolution` at 210-215 with `overflow-wrap: anywhere`). The same element also carries `hpc.resolution_error` (`Cluster.svelte:97`).
- `grep -rnE "@container|clientWidth|ResizeObserver" src/lib/views/system/machine/hpc/` prints nothing (exit 1): holds.
- `HpcViewState` at `hpc.ts:193-225`: holds. The defaults are `{ capacity: true, sinfo: false, recent: false, login: false }` (`hpc.ts:199`).
- Words in `hpc.yml`, Help at `docs/HELP.md` 554-560: holds. `grep -n "^### Live HPC" docs/HELP.md` prints 554, and the section's last bullet is line 560.
- `grep -rln "views/system/machine/hpc" tests` prints only `tests/checks/config/config-folder.test.ts`: holds.
- No glossary: holds. `orchestrator-state.md:11` reads `standards: [.scratch/migration/agents/spec.md]`.
- Premises that are wrong:
  - Decision 1, "about 640 px at text scale 1.0". The view's font size is `--fs-md`: `Pane.svelte:127-128`, and `tokens.css:191` sets `--fs-md: calc(13px * var(--text-scale, 1))`. So 40em is 520 px at 1.0, not 640 px.
  - Case 1's "the fixture the view's state tests use". No such fixture or test exists. `grep -rln "stateTone\|walltimeFraction\|efficiencyTone\|failureWords\|partitionMeters\|startLabel" tests` prints nothing, and `grep -rln 899731 tests src` prints nothing.
  - "the existing state tests of `hpc.ts` if any": there are none.

## Cases and checks

Inconsistent with spec.md:
- spec.md:67 and :69 say a builder runs no page, and a case that only a page shows is proven by the look at landing. Brief line 65 says "The layout cases are runs in a browser at the stated widths, quoted with screenshots' descriptions". Line 56 says the builder runs every case first. Item 4 has the builder measure at 300 px. Cases 1, 2, 3, 7, 8, 9 and 10 need a page.
- spec.md:60 says a test exists only as the test of an entry of `agents/guarded.md`. A step that needs a new entry stops and asks Axel. `grep -n -i "hpc\|parse[A-Za-z]*State\|keptShells" .scratch/migration/agents/guarded.md` finds no entry for `parseHpcState` or the pane folds. G34 covers the cancel and log actions only. The brief's test file (lines 65 and 81) therefore needs Axel's ruling first.
- spec.md:74 says no step adds to `docs/HELP.md` except a line Axel ruled into a step's brief. Ruling `plan.md:4158` has no Help line, so item 9 breaks this rule.
- spec.md:62 says the brief carries the before-and-after lines of every visible change word for word. The brief has none.
- spec.md:18 says a key in a saved record under `~/.oculus` is a user-visible shape. Instance state is saved with the layout (spec.md:107). The new key for the job folds in `HpcViewState` is not named. spec.md:75 also asks for the empty, duplicated and colliding checks, for example against Quota's `quota` key.
- spec.md:61 says a visible part is never named by a component name. Items 2 and 3 say "today's Tag", "today's Meter" and "their efficiency Tags".
- Item 4 leaves a visible change, whether each of two tables changes, to the builder's measurement. That is a visible choice not decided in the brief (spec.md:62).

Cases wrong against the tree:
- Case 5, "opens with every fold closed". A saved state from main holds its capacity, sinfo, recent and login values, and the default capacity is open (`hpc.ts:199`). The expected result is the saved folds as saved, every job fold closed, and no finding. The case's mechanism holds with spec.md:43, since `hpcStateShape` already reads each missing key as its default (`hpc.ts:202-207`), so no special branch for the old form is needed.
- Case 6, "Memory: -". Today's label is `col_mem: Mem` (`hpc.yml:26`). Item 2 dictates "the column labels of today's table", so the line is "Mem: -".

Cases that check a place the step does not change: none.

Verify list: `tests/checks/tree/duplication.test.ts` is not in it, although the step adds row markup to both Jobs and Recent.

## The question

Could each pass without the goal (Live HPC readable in a narrow pane with nothing lost) being reached?

The step line names no check of its own. The look on 8790 is its gate, and that gate holds only if the before-and-after lines exist, which they do not. So yes.

Cases:
- Case 1: yes. It checks one line per name and no sideways scroll, never that every field is in the hover words and the fold. A row that drops "used" or "reason" passes.
- Case 2: yes. Together with case 1 it bounds the threshold only between 300 px and 40em. A bound at 301 px passes, and a 400 px pane would then show the 15-column table.
- Case 3: yes. A row that keeps Cancel enabled while the cluster is not answering passes.
- Case 4: yes. It checks the drop after a good read, never that a failed read drops nothing.
- Case 5: as written, it asks for a wrong result.
- Case 6: label mismatch, see above.
- Case 7: yes. It is only relative ("wider than at 1.0").
- Case 8: yes. No width is stated, so a wide pane passes. A part longer than the line is not covered: under item 5 it overflows the pane.
- Case 9: no, for what it covers.
- Case 10: yes. "As item 4 decides" passes whatever is built.

Items of "What to build":
- Item 1: yes, with a wrong pixel figure. Nothing pins 40em.
- Item 2: yes. The disabled-while-not-live controls, the cancel confirm and the empty-queue sentence are not required.
- Item 3: same as item 2.
- Item 4: yes, as for case 10.
- Item 5: yes. A part with `nowrap` wider than the line is clipped or scrolls, so text is lost.
- Item 6: partly. The whole sentence is reachable only by pointer hover, not by keyboard or touch. That is a judgment.
- Item 7: no.
- Item 8: yes. It omits the template the `Label: value` lines need, and that template has to be a catalog key under spec.md:51.
- Items 9 and 10: do not bear on the goal.

## Implied inputs

Each is missing from the brief. The expected result follows each one.
- **Empty queue, narrow:** "No jobs in the queue for you right now." (`hpc.no_jobs`), unchanged.
- **Failed poll with stale rows** (Cluster.svelte:11-14 keeps the rows): rows drawn as two lines, Cancel and Log disabled with "the cluster is not answering", and no fold id dropped.
- **Two clusters:** the folds key on the cluster and the job id, since job ids are unique only within one cluster. A fold on job 123 of cluster A does not open job 123 of cluster B. A good read of B drops none of A's folds, and a failed A keeps its folds. Item 2 says "by job id", which is wrong for two clusters.
- **A name with no spaces longer than the line:** the name is cut with "...", and the id and the controls stay visible at the right.
- **Pane resized with a fold open:** the held fold survives a widen to the table and back, and the width causes no drop.
- **Finished-jobs group folded:** a job fold inside it is kept, because the drop reads the poll's lists, not what is drawn. The Processes rule the brief cites drops "a group a good read does not draw" (Processes.svelte:22-24).
- **A job moving from the queue to the finished list:** its fold stays open under the same key.
- **Text scale 1.25 in a 300 px pane, head line part wider than the line:** each part wraps inside itself or is cut with its whole text on hover, never sideways overflow.
- **A held job-fold value that is malformed, empty or duplicated:** read as no folds open, and no finding.
- **No hover (touch, `@media (hover: none)`):** the fold carries every field.

## ADRs

`ls docs/adr` prints "No such file or directory". No ADR touches the step.

## Dictated text

The brief's characters: `LC_ALL=C grep -n '[^ -~]' .scratch/migration/agents/briefs/O233.md` prints nothing (exit 1).

- `{0} / {1}` and `{time} / {limit}`: `grep -n "{0} / {1}\|{time} / {limit}"` finds lines 31, 39 and 94. Holds: ASCII, a new key in the `hpc` group's one file. The same value exists under other groups (`present.yml:25`, `history.yml:13`, `session-detail.yml:12`).
- The Help bullet: `grep -n "gains one bullet"` finds line 40. It breaks spec.md:74, since no ruling puts a Help line into this brief. It is not word for word.
- "Memory: -": `grep -n "Memory: -"` finds line 50. It contradicts the brief's own item 2: the label is `Mem`.
- `Label: value`: `grep -n "Label: value"` finds line 32. It needs a catalog template (spec.md:51), and item 8 does not list one.
- The accessible name: `grep -n "accessible name"` finds line 39. FoldControl already names itself "Fold <name>" or "Unfold <name>" through `focus.fold` and `focus.unfold` (`FoldControl.svelte:33-34`), so no new `hpc` key serves it, and item 8's list item for it is wrong.
- "...": `grep -n '"\.\.\."'` finds lines 30, 37, 45, 53 and 130. It is drawn by the stylesheet, not written as text in a file. Holds.
- "about 640 px": `grep -n 640` finds line 91. Wrong; the figure is 520 px (see Premises).

## Declined to judge

- The screenshot premise (brief line 18: the 8790 app on 2026-12-17 at about 300 px, the columns in view, `bttd-paper-sim-sphere` broken over four lines). It cannot be rerun from here, and a brief check runs no page.
- Whether the capacity and Login node tables fit at 300 px. That needs a page.
- Whether CSS `@container` with em, or `bind:clientWidth` with a computed font size, better meets item 1. That is an implementation choice.

Usage: a07d0526190fec80f, claude-opus-5-5, 175337 tokens, 52 tool uses, 5 min 3 s.

## Closed

Each finding is closed in the brief `agents/briefs/O233.md` as written after ruling 935, or by that ruling.

- Names, FoldControl.svelte head comment: the path `src/lib/ui/controls/heads/FoldControl.svelte` lines 2-7 is on the write list and item 12 asks for the row use to be named.
- Names, allow-duplication.txt line 21: `hpc.ts` is no longer written (the folds are row state, item 5), so the line stays true.
- Names, pane-fold.ts: not used, since the folds are not saved (item 5); no change.
- Folder limit: the new row and the two job lists go into `hpc/jobs/` (item 9), the view's folder then nine items; no test folder is added (no test, Cases).
- The step line, finished jobs, capacity and Login node tables, used, Help line: ruled by Axel in open item 935 (1) (a), (2) (a), (3) (a), (4) (a); the step line in `plan.md` rewritten to them, tagged `(ruling 935)`.
- Item 5 in a wide pane: the head line rule holds at every width (item 6), as ruled in O233's before and after lines.
- Premise, 640 px: corrected to 520 px (`tokens.css:191`) in "What is on the tree" and the before and after lines.
- Premise, the fixture and the state tests: removed; the brief writes no test.
- Premise, disabled controls: stated in "What is on the tree" and required in items 2 and 3.
- Cases, a builder runs no page: Cases opens with spec.md's rule, each case read on the code with the look at landing as its proof; item 4 no longer asks for a measurement.
- Cases, test without a guarded entry: no test is written (Cases, decision 4).
- Help line without a ruling: ruled into the brief by 935 (4), dictated word for word in item 11.
- Before and after lines missing: carried word for word under "What to build".
- Saved-record key: none added, the folds are row state (item 5, decision 1).
- Component names for visible parts: items 2 and 3 name the coloured label, the bar and the buttons in plain words.
- Item 4 visible choice left to a measurement: ruled by 935 (2) (a) and written in item 4.
- Case 5 wrong result: removed, since no saved state changes.
- Case 6 label: the case now says "Mem".
- duplication.test.ts missing from the verify list: added.
- The question, case 2: a 500 px case added and the 600 px case pins the bound from above; case 7 now states 650 px.
- The question, case 3: the cluster-not-answering case added with disabled controls.
- The question, case 4: replaced by the fold surviving a widen and a failed read (item 5).
- The question, case 8 and item 5: a part longer than the line breaks inside itself (item 6, case on a 300 px line).
- The question, item 8 template: `{0}: {1}` is a new catalog line (item 10).
- Implied inputs: empty queue, failed poll with stale rows, two clusters, a name with no spaces, a pane resized with a fold open, no hover each added as a case; the finished-jobs group folded and a job moving lists need no rule, the folds living in the row; a malformed saved value cannot arise, nothing being saved.
- Dictated text, accessible name: item 2 uses the fold control's own words; no new key.
- Dictated text, "Memory: -": replaced by "Mem".
- Dictated text, the Help bullet: dictated word for word in item 11, ruled by 935 (4).
