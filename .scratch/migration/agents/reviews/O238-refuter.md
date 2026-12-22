# Step O238, refuted

Reviewer: a734aeecd290054bd, claude-opus-5-6, 296226 tokens, 40 tool uses, 9.5 minutes.

Three small findings to fix or rule on: one stale comment (item 8), and two visible changes the report omits. Two more are for the orchestrator: a visible change outside the brief's list, and where the builder kept its case files. Every case came out as the brief asks, by run or by reading. What only a drawn page shows is left to the look at landing.

## Verification

Run from the worktree root at `nice -n 10`, on a loaded machine (load averages 12.90 15.22 15.01).

1. `npm run diagrams`: not run, since it writes into the worktree. `diagrams.test.ts`, "the committed diagrams > are what the source gives now, each file byte for byte", passes in the rerun below.
2. The vitest list of the brief, `--maxWorkers=4 --reporter=dot`:
   - ` Test Files  5 failed | 37 passed (42)`
   - ` Tests  8 failed | 569 passed | 9 skipped (586)`
   - Each of the 8 is `Error: Test timed out in 5000ms.`: four in `diagrams.test.ts`, one each in `palette.test.ts`, `catalog-file-keys.test.ts`, `history.test.ts` and `boundaries.test.ts`.
   - Those five files alone with `--testTimeout 180000 --hookTimeout 180000`: ` Test Files  5 passed (5)`, ` Tests  66 passed (66)`.
   - `status-groups.test.ts` with `--tagsFilter slow` and the same limits: ` Test Files  1 passed (1)`, ` Tests  2 passed | 12 skipped (14)`.
3. prettier: `All matched files use Prettier code style!`, exit 0.
4. eslint: no output, exit 0.
5. `npm run check`: `COMPLETED 4977 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`.
6. ASCII gate over the changed files and the report: 0 lines.
7. `sh utils/unused-exports.sh | wc -l`: `322`. Against the builder's saved base list, no export line is added. `socketWords`, `usageWords`, `hpcWords` and the type `HpcWords` leave it. I did not recount the base.
8. The grep of the brief: 28 lines, each read. None names the Connections group, the Machine item, the Focus buttons or the findings' columns. Its pattern does not reach Standards 1.

The builder's case program, copied to my scratch folder and pointed at the worktree with HOME and TMPDIR in fixture folders:
- On the built tree, its output is identical to the builder's `new2.txt`.
- On the base copy, it is identical to `base2.txt`. It equals `base.txt` plus the last section, added later.

I ran further inputs on both trees. Results on the built tree:
- **Cluster starting plus an idle one:** glyph alone, "HPC: no jobs".
- **Cluster starting plus one with 4 running:** "HPC 4 running".
- **Cluster starting plus a failed one:** "HPC unreachable", warning.
- **Slurm partly failing, queue current:** "HPC Slurm down, 4 running, 1 pending", warning.
- **Two clusters, 2/1 and 3/4:** "HPC 5 running, 5 pending".
- **Six accounts at once** (one down, one logged out, one unopened alone, one with no window, two Codex of one label): "usage down, 5h / week, g1 12 / 33%, g2 - / 0%, cx 13% month, cx 5 / 6%". The hover also lists the unopened account.
- **Refresher down, no figure:** "usage down" alone, warning.
- **Claude account with a week only:** "g1 33% week", no "5h / week".

The line counts I took of the changed source, config and test files match the report's table.

## Verdicts, items

1. Holds.
2. Holds.
3. Holds by run and by reading the CSS. Its hover rule also reaches Publish (Spec 1).
4. Holds.
5. Holds. Readers of `MenuWords`: `MenuOpener.svelte`, `EntryItem.svelte`, `spoken` in `entry.ts`, `groups.ts`.
6. Holds.
7. Holds by run for structure, keys and order. The column flow is by reading.
8. Violated: Standards 1.

## Verdicts, cases

1. Met.
2. Met.
3. Met.
4. Met, all eight.
5. Met.
6. Met.
7. Met.
8. Met.
9. Met.
10. Met: "75" with tone green, as `windowTone` gives 74.6.
11. Met.
12. Met.
13. Met by reading. The box carries `--status-item-max: none`, the item and its button read that property, and `.bar` has `overflow-x: auto`.
14. Met by reading. `.bar.debugging` sets `--status-ink`, which `.toned` and `.muted` take first.
15. Met by run for structure. Uneven columns and the narrow pane are by reading.
16. Met by reading. The diff touches neither `openFocusFindings` nor the reveal effect.

## Spec

1. **A visible change outside the brief's list.** `src/lib/ui/controls/tool-button/ToolButton.svelte:164`:
   `.tool.compact:not(.active, .status):hover:not(:disabled) {`
   - Item 3 gives the bar's hover fill to "server, HPC, usage". This rule changes every compact status item, so Publish changes too (`repo-entries.svelte.ts:256`, `compact: true`).
   - State: a branch with no upstream, pointer on Publish while a debug session runs. Before: the chip fill and ink colour. After: the orange bar's own hover fill.
   - The report states it with before and after (judgment call 11 and its table). It is not among the brief's seven visible changes, and `spec.md` makes such a change a finding. It matches the neighbouring items, so the orchestrator needs to accept it and add it to the open items' before and after lines.

## Proof

1. **The case evidence lives outside the worktree, and the quoted source cannot be run.**
   - The report says the program ran in `/private/tmp/claude-502/s/403018600655/scratchpad/O238-build/`. `spec.md`, "Where you work", says a builder writes nothing to "the session scratchpad" and keeps case-run programs in `.agents/scratch/`. The state file records the same departure for O168 (open item 719).
   - The appendix gives its helpers "in short" as comments (`made`, `entriesOf`, `bar`, `item`, `menu`, the Findings cases). `spec.md` asks for the source quoted "so the reviewer can run it again".
   - Failure: once that temporary folder is cleared, the case table cannot be reproduced from the report. It reproduces today only because the folder still exists.

No threshold or predicate is loosened. The rows of `status-groups.test.ts` that used Connections each still test their own rule. The expected values of `logged-out.test.ts` are unchanged.

## Standards

1. **A comment the change makes false was left.** `src/lib/shell/Workbench.svelte:134-136`:
   `* The words of the status bar's items whose stores the shell may not read: the machine,`
   `* the repository, the findings, the problems, the HPC poll, the usage, the server and the`
   `* live sessions. The page makes them and hands them on.`
   - It lists the machine and the server as two items. `StatusWords` has no `host` any more, and the bar has no Machine item.
   - Item 8 asks that every comment naming the Machine item be made true. The same sentence was corrected in `StatusBar.svelte` and `status.ts`.
   - The file is outside the write list, and the report names it neither as rewritten nor as still true.
   - Failure: a reader of the `status` prop looks for a machine item that does not exist.

## Behaviour

1. **A hidden Connections group comes back as three items, and the report does not say so.**
   - State: a workspace file with `status_bar.hidden: ['group:Connections']`. I ran that list (with `host` in it too) on both trees with an account and one running job.
   - Base: the bar draws `problems, findings`, and the menu shows "- Connections (...)", unchecked.
   - Built: it draws `problems, findings, server, hpc, usage`, each checked.
   - The old key now does nothing. By reading, it has no row in the right-click menu to remove it and raises no finding, unlike `host` in `status_groups`.
   - No migration code is the rule, so the code is right. The gap is that neither the report's visible changes nor its "Ids and keys" section names this. The orchestrator then does not know to check Axel's workspace file for the key.

2. **The HPC row in a workspace's own group changes, and the report does not list it.** `bar-entries.svelte.ts`, `row: hpc.short`.
   - No job. Before: "HPC: 0 running, 0 pending". After: "HPC: no jobs".
   - 4 running, none pending. Before: "HPC: 4 running, 0 pending". After: "HPC: 4 running".
   - An idle cluster beside a failed one. Before: "HPC: 0 running, 0 pending". After: "HPC: error".
   - The report's row "A group a workspace sets" names only the server and usage rows. The new words follow from item 3; only the before and after lines are missing.

## Declined to judge

- What only a page shows: the distances, centring, hover fills and tones in light, dark and terminal themes, the debug bar, how the browser evens the columns, and where the focus goes when a fold opens.
- The report's `Tests 3 failed / 20 passed (23)` for the changed tests on the unchanged source. Reproducing it needs a run that writes in the read-only base copy.
- The report's count of how often the round of checks was run, which I cannot see from the tree.
- `guarded.md` G170, "reads 'logged out' when every account is". The report raises it with a proposed wording. `StatusWords.usage` still gives that word and the test passes, while the bar draws the figures as case 8 asks. The ledger text is the orchestrator's.
- The Usage view keys its accounts by tool and label (`Usage.svelte`, `{#each data.accounts as account (`${account.tool}:${account.label}`)}`), so two Codex accounts of one label repeat a key there. This step does not change that file.
- Whether Axel's own workspace file holds `group:Connections` or `host`. I did not open it.

## Closed

No finding needs a repair round: each is small and inside the brief, so it is closed at landing.

- Spec 1 (Publish takes the bar's hover fill): accepted. Every icon-only item of the bar then answers a hover the same way as its neighbours; it joins the before and after lines at landing.
- Proof 1 (the case program outside the worktree, its helpers quoted in short): recorded as a departure from `spec.md` "Where you work". The reviewer ran the program again on both trees with the same output, so its results stand.
- Standards 1 (`src/lib/shell/Workbench.svelte:134-136` lists the machine beside the server): the comment is made true at landing.
- Behaviour 1 (a workspace file that hides `group:Connections`): stated in the before and after lines; Axel's workspace file is read for the key at landing.
- Behaviour 2 (the HPC row in a workspace's own group): stated in the before and after lines at landing.
