# O234 refuter report

Usage: a4c2907b91238ef0c, claude-opus-5-5, 372848 tokens, 87 tool uses, 1043 s (the completion notice).

The repository has no docs/adr folder (`ls /Users/axelfaes/workspace/oculus/docs/adr`: "No such file or directory"), so no ADR applies. There is no O234-cases.md.

## Verification lines (run in /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O234, under nice -n 10)

The changed files are the 110 paths from `git diff cd3df40e0 --name-only` plus the untracked files, with .scratch left out.

- `npx prettier --check` over the changed files, with the .dot, .svg and .txt files left out: "All matched files use Prettier code style!"
- `npx eslint` over the changed .ts and .svelte files: no output, exit 0.
- The ASCII gate of spec.md over `src tests config`: it printed nothing. `ls bin`: "ls: bin: No such file or directory".
- `npm run check`: "1797690356988 COMPLETED 4844 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS"
- `sh utils/unused-exports.sh` compared by `diff` with `../migration-O234-base/unused-exports.txt`. No new name. The only changes are the moved paths (`poll/parse.ts: memoryBytes, humanMemory, gpuCount` and `poll/prewarm.ts: ...`, with `durationSeconds` gone), and `Clipboard` and `Listing` gone from the list.
- `npx vitest run tests/checks/ --maxWorkers 4` at the default timeout, with the machine at load average 19 (the O230 and O232 worktrees were running vitest): "Test Files  8 failed | 15 passed (23)" and "Tests  15 failed | 330 passed | 9 skipped (354)". All 15 failures are "Error: Test timed out in 5000ms." (diagrams, palette, augments, cycles, order, catalog-file-keys, comment-width, history, boundaries).
- The same command with `--testTimeout 0 --hookTimeout 0`, the form the builder's report quotes: "Test Files  23 passed (23)" and "Tests  345 passed | 9 skipped (354)".
- The test files that import a changed module. I found them with `grep -rlE "/<module>(\.svelte)?(\.ts)?['\"]" tests --include='*.ts'` per changed src file, added the changed test files, and left out tests/checks/. That gives 163 files; 25 of them carry `@module-tag slow` and were not run, leaving 138. Run with `--testTimeout 0 --hookTimeout 0 --maxWorkers 4`: "Test Files  138 passed (138)" and "Tests  2099 passed (2099)".
- `npx vitest run tests/routes/machine/hpc-files.test.ts tests/state/sessions/source/source-cluster.test.ts --reporter verbose`: 17 rows, each marked <check mark>, ending "Test Files  2 passed (2)" and "Tests  17 passed (17)".
- I did not run `npm run diagrams`, since it writes files. The passing tests/checks/diagrams/diagrams.test.ts ("are what the source gives now, each file byte for byte") covers it.
- My own case program: a scratch .ts file loaded through the worktree's vite.config.ts with Vite's `ssrLoadModule`. Its folder was removed before this report. Output:
  - parse 57: 57, newest first: true. parse 0: 0. sacct `CANCELLED by 123` state: "CANCELLED".
  - The outcome words and tones: `COMPLETED 0:0` "Completed" green; `CANCELLED 0:0` "Cancelled" slate; `CANCELLED 0:15` "Cancelled, signal 15" slate; `FAILED 1:0` "Failed, exit code 1" red; `FAILED 1:9` "Failed, exit code 1, signal 9" red; `OUT_OF_MEMORY 0:9` "Out of memory, signal 9" red; `TIMEOUT` "Timeout" red; `NODE_FAIL` "Node failure", `PREEMPTED` "Preempted", `BOOT_FAIL` "Boot failure", `DEADLINE` "Deadline", `REVOKED` "Revoked" and `SPECIAL_EXIT` "Special exit", all red; `WEIRD` "WEIRD" red.
  - Time: 1:28 of 10:00 gives 0.14666666666666667. 1:28 of 2-00:00:00 gives 0.0005092592592592592. UNLIMITED gives null, NOT_SET gives null. 11:00 of 10:00 gives 1.1.
  - A held state of the old shape reads as {"sinfo":true,"folds":{},"places":{}}. The defaults: cluster, pending, running, finished and capacity true; disk, login, log and files false.
  - needsInput: `idle_prompt` live false; `permission_prompt` live true; `permission_prompt` ended false.
  - clusterRoot('utwente','/scratch/a b') is ":hpc:utwente:%2Fscratch%2Fa%20b" and reads back as {"cluster":"utwente","folder":"/scratch/a b"}. A root with a bad escape reads as null.
  - commandCenter: the shipped lists as ruled. `at_a_glance: [nope, calendar]` gives unknown nope and draws calendar. `needs_attention: [inbox, inbox]` gives twice inbox and draws inbox once. `{to_fix: [cv_left_out]}` draws only cv_left_out, the other groups empty, no finding. `to_fix: 'x'` gives notList and draws oculus's list. A value of 3 gives notMap.
  - statusStrips, with the options open, submitted and funded: open, then funded, then paused (2 entries), then zzz, then "" last. A collection with no status field gives null.

## Item verdicts

1. The narrow jobs as labelled blocks: holds by reading. Jobs.svelte:167-186 and Finished.svelte:125-143 draw the lines over Block.svelte and Shown.svelte. Capacity, Quota, Login and Log are blocks. NarrowRow.svelte and JobRow.svelte are deleted (`git status --short`: D). The block's actions go through TreeItem with no `shown` (Block.svelte:35). The wide tables still reveal their buttons by opacity, which keeps their width: finding S4.
2. Every finished job, and the days box: holds. The cut to 40 is gone (poll/parse.ts:147), and my run gives 57 of 57. The box checks the typed value with `numberValue`, the same function the Settings row calls (fields.ts:750-757, one-option.ts:32-41), and writes with `writeConfigKey`. The hub case is impossible (S2).
3. The sections with the explorer heading: holds. Cluster.svelte:358-397 draws them in the brief's order. The folds are kept per cluster (hpc.ts `sectionOpen`, `toggledSection`), and the defaults are as my run prints.
4. Settings strips that fold: holds by reading. List.svelte draws `GroupHead` for each titled section, `unfold` opens the group and the strip, and the `$effect` opens `matchedFolds` once per query.
5. One box per file: holds by reading. See FileBox.svelte, `lineAnswers` in search.ts:38-42, and the fold part `about` in fold.ts.
6. Collection views draw no title line: holds. Collection.svelte has `titled={false}`.
7. The Views catalogue as the Pages view: holds by reading, through TreeView, TreeSection and TreeItem rows. The group glyph is gone (B4). The look is owed at landing.
8. The Apps state under the title: not applicable, because the premise is wrong. RowButton.svelte:41-43 is `display: flex; flex-direction: column`, so `.state` already stands under `.top`. Nothing was built (S3).
9. Debug's section buttons on hover: holds. `showActions` is removed from the Watch head (Watch.svelte:59-66) and the Breakpoints head (Breakpoints.svelte:235). It remains only on rows.
10. Recover's Log under SubHead: holds (RecoverLog.svelte:15).
11. Collection views grouped by status: holds, by my run and by reading StatusStrips.svelte.
12. The Files section: violated in part. The route, the quoting, the token, the cluster refusal and the menus hold. Findings B1, B2, B3, B5, S5, P2, P3 and P4.
13. A session waits on its reader only on a permission prompt: holds, by my run (folds.ts:134-136).
14. Focus's command center: violated in part. The groups, the order, the reader, the config findings and To fix hold. A workspace file cannot set `command_center` (S1).
15. The defects fixed with 958: holds. `week.behind` and `week.unplaced` are gone (ticker.ts). The audit raises `msg_no_lane` (projects.ts:440-450), and the rule is in one place (lanes.ts `onNoLane`). `ahead` is computed in checks.ts:233-240, and `depositLines` reads the mark (rail-badges.svelte.ts:563-569).
16. Words and docs: violated in part. Two comments are not rewrapped (T1, T2), and To fix shows a raw scope word (T3). The "Doc text" section is complete for docs/HELP.md:104, :562 and :566 and docs/data-map.md:64 and :203. `grep -n` found no other line of either page that the change makes false.

## Case verdicts

- `parse.ts` with 57 and with 0 finished jobs: met (my run).
- The outcome words: met (my run).
- Time: met (my run). The report's line "time 1:28/2-00:00:00: 0.0305..." does not reproduce for the input "1:28" (P5).
- A pending job with no start estimate: met by reading (Jobs.svelte `startWords` gives the table's word for none).
- A pane of 39em and of 41em: not verifiable without the look. By reading, Shown.svelte branches on `narrow`, and Jobs.svelte:52-58 puts State, Start and Reason after Name.
- The days box: 14, -3, x, 7.5, empty and 4000 are met by reading `numberValue`, which says the reason for empty and refuses the rest. The hub case is unmet because it is impossible (S2). Two clusters: met by reading (one setting).
- The section order, the folds, and a held state of the old shape: met (my run, and Cluster.svelte:358-397). Staying folded after a tab switch is not verifiable without the look.
- A row's buttons absent and taking no width: partial. Met for the blocks and the Debug heads. Unmet for the wide tables (S4).
- Settings, a strip opened by search and by the table of contents: not verifiable without the look. Met by reading.
- Settings, the file box and its description: not verifiable without the look. Met by reading.
- A collection view: met (my run of `statusStrips`, and `titled={false}`). The drawing is for the look.
- The Views catalogue: not verifiable here (look).
- Apps: not applicable (S3).
- Recover's Log uses SubHead: met by reading.
- The cluster route, token, cluster and names: met, with tests that pass. The quoting test covers only the read and delete commands (P4).
- The Files section against a stand-in run: partial. The split character and the `changed` refusal are not proven at the place the brief names (P2, P3). Listing the folder again after an operation, the note line, and Go to folder are by reading only. A failing first run is not quoted (P1).
- The Files view's own tree is unchanged: met. Its tests are in the 138 passed.
- Sessions idle or permission prompt: met (my run).
- The command center: partial. The lists, the findings, and the override with one group are met (my run). The drawing is for the look. The workspace override is unmet (S1).
- A manifest behind its documents: met by reading (the row is gone; `audit.msg_docs_ahead` is unchanged).
- A project no lane takes: met (my run, `onNoLane` true with no lanes; projects.ts:440-450; filter.ts drops the rows).
- Deposits `changes` and `ahead`: met by reading (rail-badges.svelte.ts:563-569, checks.ts:467-474).

## Spec

S1. `src/lib/data/shapes/hub-keys.ts:77`, `+    { key: 'command_center', file: 'layout.yml' },` (not in `OWN_HUB_KEYS`). Item 14 and ruling 967 say a hub's `.oculus/config.yml` *or the workspace file* overrides the key whole. The builder found this cannot hold together, since a hub key in a workspace file is refused (workspace-layer.ts:298-304). It picked the hub side and reported it, where spec.md:7 asks it to stop and report the disagreement. Failure: Axel writes `settings: command_center: {...}` in a workspace file. It is not applied, and he gets "command_center is a key of the hub's settings file ... it is not applied". This is his call: the key is a hub key, a workspace key, or both.

S2. The days-box case "a hub's `config.yml` setting `slurm.days: 30`" rests on a premise that is wrong. `grep -n "slurm\." src/lib/data/shapes/hub-keys.ts` lists `slurm.resource`, `cluster_folder`, `unsent`, `log_dirs` and `scratch_roots` only. Writing the workspace file is the only reading the tree allows. It goes to Axel as a premise found wrong, not as work.

S3. Item 8's premise "laid out in one flex row" is wrong. RowButton.svelte:41-43 is `display: flex; flex-direction: column;`. Nothing was changed. If the look shows the state beside the name, the cause is elsewhere and item 8 is unbuilt.

S4. The wide tables, in `Jobs.svelte:213-221`, `Finished.svelte:157-164` and `Shown.svelte:65-80`, reveal a row's buttons by `opacity: var(--row-reveal)` (see `.reveal`). The buttons hold their width while hidden. The case "A row's buttons in Live HPC ... absent and taking no width with no pointer over the row" is unmet in a pane of 40em or more. Ruling 951's defect is "hidden buttons holding their width". Item 1's sentence stands in the narrow paragraph, so whether the case covers the wide table is Axel's reading.

S5. `cluster-files.svelte.ts:151-157` (`send`) makes one request, so one ssh run, per root. Refresh with the home tree and one Go to folder tree open is two logins. Item 12 says "listings of the folders unfolded at once are one run". This is minor, and the head comment states it ("one ssh run per root").

S6. The case-run program's source is not quoted in the report (report:13, "a scratch loader, removed before this report"), against spec.md:68. The `sed -i` edit of Catalogue.svelte (report:304) is an unapproved script under spec.md:68. Under the standing ruling it is closed in automode and the breach recorded.

S7. The report's first line, "Everything in the brief is built, with three parts ...", is neither shape spec.md:86 allows ("anything NOT done" or "Everything in the brief is done").

The files outside the write list are `data/model/index.ts`, `data/helpers/run/byte-sink.ts`, `slurm-time.ts`, `views/shared/writes/said.ts`, `editors/Editor.svelte`, `FieldControl.svelte` and `docs/templates.md`. Each is named in the report with its reason, and no further finding comes from them.

## Proof

P1. The report quotes no failing line on the unchanged tree for any test the step adds or changes: `tests/routes/machine/hpc-files.test.ts` (15 tests), `tests/state/sessions/source/source-cluster.test.ts` (2), and the changed `check-runs.test.ts` and `board-rules.test.ts`. It writes "absent" (report:29). spec.md:71 requires them.

P2. `hpc-files.test.ts:120-137` ("reads a file in one run as its bytes, a character split across two chunks whole") builds a `byteSink` in the test and hands its bytes to the stand-in. `run` in ssh.ts, where the split occurs, is never called. The test would still pass with `run` decoding each chunk by `String(part)` as on the base.

P3. `hpc-files.test.ts:139-152` ("... refuses a changed file") makes the stand-in exit with `CHANGED_CODE`. It proves only the route's mapping of 73 to 409. The hash comparison in `writeCommand` (remote.ts:111-112) is never run, so the test would pass with the check removed. B1 is a defect in exactly that line.

P4. The G7 quoting test (`hpc-files.test.ts:95-103`) reads back only the `read` and `delete` commands. Quoting in `listCommand`, `writeCommand`, `makeCommand`, `placeCommand`, `uploadCommand` and `terminalLine` is proven by reading alone. The cluster-refusal test uses a stand-in `connection`, not `connectionFor` (connections.ts:239-244); that wiring is also by reading.

P5. The report's case line "time 1:28/2-00:00:00: 0.030555555555555555" does not reproduce. With the input "1:28" my run prints 0.0005092592592592592, which is correct for Slurm's min:sec. The builder's input must have been 1:28:00. The code is right; the quoted line misstates its input.

P6. `tests/checks/tree/layer-rows.ts:349,373` widens the state row's allow list with `data/helpers/run/slurm-time` and `data/sources/config/sections/command-center`, and adds the reasons above the table. That is the table's own convention, and both modules are pure. The report says "None loosens a check" and gives no before/after row per changed line (spec.md:64).

P7. I could not reproduce the builder's count of 213 related files: my grep gives 163. No decision rests on the count.

The base copy's `allow-duplication.txt` line removed is a tightening, since both readers are one function now. The other test edits (check-runs `ahead: 0`, the import paths, `onNoLane(one, CONFIG)).toBe(false)`) follow the behaviour and loosen nothing.

## Standards

T1. `tests/checks/tree/layer-rows.ts:53-54`, `+// job's used fraction of its limit by, so the two read a time one way; `data/helpers/editor`, the` / `+// order that`. The edited comment is not rewrapped as a paragraph (spec.md:45). A short line ends inside a sentence.

T2. `src/lib/views/boards/focus/CommandCenterView.svelte:10-12`, `// the fold control of the lines ... the chevron after its words` / `// its words` / `// (ui/controls/heads/FoldControl.svelte).`. The same rewrap defect.

T3. `src/lib/views/boards/focus/command-lines.ts` `fixRun`: `label: item.project === null ? item.finding.scope : named(item.project)`. A CV finding about the website itself (scope `website`) draws the raw scope key "website" as its project name on To fix. That is a reader-visible word not from a catalog (spec.md:51).

T4. `src/lib/data/helpers/run/byte-sink.ts` is a Layer 1 shared module that only the server's ssh.ts uses. The report (line 238) gives its reason as "so it is a used export rather than a test-only one (the unused-exports compare)", which is code shaped by a check (spec.md:64). Its one test does not reach `run` either (P2).

T5. `src/lib/state/boards/focus/fix.ts:22-24`, `commandLists` returns `commandCenter(config).groups` and nothing else: a wrapper larger than its job. Minor.

The route POST /api/hpc/files:
- Token: `gatedBody` runs first (route.ts:73-74).
- Cluster: refused before any ssh (route.ts:79-86; connections.ts:239-244 finds only `slurm.resource` clusters).
- Quoting: every path goes through `quoted` after `--` (remote.ts:14-16 and each command); `base` is held to 64 hex characters (route.ts:126).
- `terminal` quotes the ssh vector once more for the local shell (remote.ts:153-156).
- The changed-file refusal is defective for some names (B1).
- No secret appears in any line quoted here.

## Behaviour

B1. `src/lib/server/machine/hpc/files/remote.ts:111-112`, `now=$(sha256sum -- ${there} 2>/dev/null); if [ "\${now%% *}" != '${base}' ]; then exit 73`. GNU coreutils' sha256sum starts its line with a backslash, and escapes the name, when the file name holds a backslash or a newline. `${now%% *}` is then `\<hash>`, which never equals the base. Failure: a file on the cluster named `a\b.txt`, or one whose name holds a newline (item 12 says such names "list and act as themselves"), is refused "changed" on every save, and the text cannot be saved. Not run here: this Mac's `sha256sum` is "sha256sum (Darwin) 1.0", which does not escape. Hashing from the input stream (`sha256sum < 'path'`) avoids it.

B2. `remote.ts:103-114`, `tee -- ${beside} >/dev/null && mv -f -- ${beside} ${there}`.
- The saved file takes the remote umask's mode. Failure: `~/run.sh` (mode 755) is edited and saved from Live HPC, comes back 644, and `./run.sh` gives "Permission denied".
- A symlink the tree lists (`link: true`) is replaced by a regular file, and its target is left unchanged.
- The local save keeps the mode and writes the real path (core/json.ts writeBytesAtomic doc, "An existing file keeps its mode"; source.ts:367 `writeBytesAtomic(real, ...)`).
- The report does not state this.

B3. The same line on a failed write. With the quota full, `tee` fails part way, the `&&` skips `mv`, and a partial `<name>.oculus-save` stays on the cluster. The next listing shows it. The report says only that the text stays unsaved.

B4. Visible changes the report's before/after lines do not state:
- The Views catalogue's group headings lose their glyph (the `groupGlyph` import is removed from Catalogue.svelte).
- The No funding card moves after the status strips, in its own grid; in List mode it was above the table (Collection.svelte, the `{#if filtered.card}` after `StatusStrips`).
- Pending, Running and Finished say "No job of yours waits in the queue.", "No job of yours runs." and "No job of yours finished in the window.", where the base said "No jobs in the queue for you right now." The Log section is now always drawn, with "Press Log on a running or finished job to read its log here." (hpc.yml `no_pending`, `no_running`, `no_finished`, `log_none`).
- Settings' section strips carry a count of rows.
- The days box writes the file at Enter. A Settings row holds its change until Save (write.ts head comment), yet the report says "as Settings does".

B5. `remote.ts:30-31`, `if said=$(cd -- ${there} 2>&1); then (cd -- ${there} && find ...)`. A folder the account may enter but not read (mode x without r) lists as empty with no words. `find` fails inside the success branch, and `parseList` gives it `entries: []`, so the note line stays empty.

The new route itself is stated in the report (line 297). Every Live HPC ssh command now has its input stream closed at start (ssh.ts `child.stdin.end(input ?? '')`). No command of the poll reads it, so that change has no visible effect.

## Declined to judge

- Every case only a page shows, which needs the look at landing: blocks against tables at 39 and 41 em, hover, focus and selection, the Catalogue rows, the Apps line, the Settings scroll and strips, the collection strips and the No funding card, the Go to folder tree after a tab switch, and Open in Terminal typing the ssh line into a shell of the first workspace folder.
- Whether a cluster file reaches a language server or the Problems view (the report's item 5). No run here exercised it.
- The 25 related test files tagged slow were not run.
- Running GNU sha256sum (B1): not possible on this machine.
- Whether `page.snapshot` handed to CommandCenter is the portfolio the Focus filter keeps, which To fix's narrowing rests on. Not read to its source.
- Whether the audit's `msg_no_lane` should skip the tier `personal`, as the hub's audit research rules do. `placement` was read only at the hunk.
- These are Axel's calls: S1 (which files may set `command_center`), S2 and S3 (premises found wrong), and S4 (whether the wide tables fall under the no-width rule).
- `npm run diagrams` was not run, because it writes files. The diagrams check test passing stands for it.

## Repair round 1, refuted

Usage: a7c2a946b7e571216, claude-opus-5-5, 365873 tokens (context at the end, from its transcript), 102 tool uses, 612 s

The repository has no `docs/adr` folder, so no ADR applies, and there is no `O234-cases.md`. Reviewed on `/Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O234`, base cd3df40e0, with the round snapshot `migration-O234-round-1` and its `files.txt` (117 paths). The round's delta is the `diff -u` of each listed path against the worktree, plus `tests/routes/machine/hpc-files-shell.test.ts`, the one changed path the list does not hold (untracked, read whole). `src/lib/data/helpers/run/byte-sink.ts` is gone from the worktree. `src/lib/data/shapes/hub-keys.ts` and `docs/templates.md` are back to the base: neither is in `git diff cd3df40e0 --stat`.

```
Run from the worktree under nice -n 10, after the round. The changed files are 108 paths: git diff cd3df40e0 --name-only --diff-filter=d plus the untracked files, .scratch left out.
npx prettier --check <the changed files less .dot/.svg/.txt>   -> "All matched files use Prettier code style!" exit 0
npx eslint <the changed .ts/.svelte, 88 files>                 -> no output, exit 0
ASCII gate of spec.md over src tests bin config (no bin folder)  -> printed nothing
npm run check   -> "COMPLETED 4844 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS"
sh utils/unused-exports.sh, diffed against ../migration-O234-base/unused-exports.txt -> no new name. The only changes: hpc/parse.ts and hpc/prewarm.ts listed at poll/ (durationSeconds gone), and Clipboard and Listing gone.
npx vitest run tests/checks/ --maxWorkers 2 --testTimeout 0 --hookTimeout 0 -> "Test Files  23 passed (23)", "Tests  345 passed | 9 skipped (354)"
Related test files: grep -rlE "/<module>(\.svelte)?(\.ts)?['\"]" tests over each changed src file, plus the changed and new test files, tests/checks/ left out -> 193 files. 25 are tagged slow and were not run, leaving 168 on the command line.
npx vitest run <those 168> --maxWorkers 2 --testTimeout 0 --hookTimeout 0 -> "Test Files  139 passed (139)", "Tests  2110 passed (2110)"
npx vitest run tests/routes/machine/hpc-files.test.ts tests/routes/machine/hpc-files-shell.test.ts tests/state/sessions/source/source-cluster.test.ts --reporter verbose -> 28 rows, each with a check mark, ending "Test Files  3 passed (3)", "Tests  28 passed (28)". Among them: 'saves the file named "a\\b.txt"' and '"a\nb.txt"', 'leaves no .oculus-save file when the write fails part way', 'says the words of find for a folder that can be entered and not read', 'refuses a cluster slurm.resource does not name and runs no ssh', 'passes the name ... to every command as one quoted word after --' for all 7 names, 'decodes a character its child splits across two chunks whole'.
My case program (a scratch .ts loaded through the worktree's vite.config.ts by Vite's ssrLoadModule; folder removed) printed:
  hub key: false
  workspace groups: {"needs_attention":[],"to_fix":["cv_left_out"],"at_a_glance":[]}
  workspace findings: []
  hub findings: ["key command_center is not one the hub's settings file takes; it is not applied"]
  hub groups: {"needs_attention":["inbox","linkedin","session-list"],"to_fix":["deposit_behind","reproduction_behind","cv_left_out"],"at_a_glance":["calendar","repositories","deposits","venues"]}
  website label: ["Website"]
The builder's quoted evidence, compared:
  prettier, eslint, ASCII, check, unused-exports, tests/checks/: each reproduced, the same line.
  Related run "163 files ... 9 timed out": not reproduced in count. My list is 168 files with no slow file in it, and 139 of them loaded and passed with no timeout. No decision rests on the count.
  "npm run diagrams" was not run, since it writes files. tests/checks/diagrams passed in the checks run.
```

### Design against the views around it

Each entry gives the part, its neighbours by file and line, what matches and what does not, and a verdict.

1. **Live HPC, the cluster heading.** `Cluster.svelte:326-331`: TreeSection, level 1, `noTopLine`. Neighbours: the section heads of Files, Debug and Pages (`Pages.svelte:369-381`) and TreeSection itself (`ui/tree/TreeSection.svelte:99-147`). It has the same row, the same uppercase 700-weight heading words and the same fold. Holds.

2. **Live HPC, the section headings Pending to Files.** `Cluster.svelte:239-252`: TreeSection, level 2, depth 1, with the top line. Neighbours: the cluster heading above them, and the Views catalogue's nested headings, the only other view that nests TreeSection (`Catalogue.svelte:367-375`). The row, words and fold match. What does not match: each nested head draws the full-width line of `.section { border-top }` (`TreeSection.svelte:130-134`), the same rule a top-level head draws. The catalogue gives its nested heads `noTopLine`. So the eight sections under a cluster read as eight top-level sections, and the nesting shows only in the indent. Violated (B6).

3. **Live HPC, the narrow blocks** (jobs, partitions, disk, Login node sessions, the narrow Log). `jobs/Block.svelte:34-70`. The head is a TreeItem at depth 2 with its muted detail; the lines are 12px ink text under the name's indent. Neighbours: the explorer rows of the Files view (`ui/tree/TreeItem.svelte:299-312`) and the section heads above. The row height, the hover-only controls (TreeActions with no `shown`, `--actions-display` on `.block:hover`) and the indent match. Holds.

4. **Live HPC, the wide tables and their buttons.** This covers Cancel Job and log in Pending and Running, log in Finished, and Stop moved into the dataset cell of Login node: `jobs/Shown.svelte:66-103`, `jobs/Jobs.svelte:151-158`, `jobs/Finished.svelte:109-116`, `Login.svelte:128-135`. Neighbours: the explorer rows' controls (`ui/tree/row/TreeActions.svelte:1-31, 49-61`), which stand at the row's right end while the row's name gives way and is cut with an ellipsis; and the Table primitive's hover fill (`ui/display/table/Table.svelte:181-189`: td padding 3px 8px 2px, `tbody tr:hover td { background: var(--chip) }`, no overflow clip on td). What matches: no column keeps room, and the hover fill is the same `--chip`. What does not match:
   - The buttons are absolutely placed over the right end of the name column, in the middle of the table, with State, Start and the other columns after them. Every other row control in the view and in the explorer stands at the row's right end.
   - They cover the last letters of the name with a chip-coloured box, and the name gets no ellipsis.
   - When the buttons are wider than the name column, they reach left past the cell into the Job id column. `.row-tools` is `position: absolute; right: 0`, sized by its content, inside a `display: block` name span with no clip. "Cancel Job" plus "log" as small text buttons is far wider than a short job name.
   - On keyboard focus with no pointer, the chip box is painted on an unhovered panel row.

   Violated (B1).

5. **Live HPC, the "last [n] days" box on the Finished heading.** `jobs/Days.svelte:56-85`, drawn in the heading's end slot. Neighbours: the heading it stands on (`TreeItem.svelte:299-312`, a fixed row of `--tree-row` 22px; `.end` at `TreeItem.svelte:421-443`, which sets `font-family: var(--font-num)`, the monospace face, with `overflow: hidden`), and the count and the stale mark beside it. What does not match:
   - The box is the shared field (`ui/theme/field.css:12-33`): `height: calc(var(--button-line) + 10px)`, 26px, with 13px words. It stands 4px taller than the 22px heading it sits in, so it crosses the heading's top line.
   - `.days` resets the uppercase and the weight but not the font, so "last" and "days" are drawn in the monospace face of the count slot, as is the number typed in the box. No other explorer heading in oculus draws a field or words in that slot.

   Violated (B2).

6. **Live HPC, "Go to folder" and its Refresh on the Files heading.** `files/GoTo.svelte:54-81`. Same neighbours and the same mismatch as part 5: a 26px field, 22ch wide, with its placeholder and typed path in the monospace face of the `.end` slot, on a 22px uppercase heading. Violated (B2).

7. **Live HPC, the head line of a tree opened by Go to folder.** `files/Files.svelte:80-91, 97-113`: a muted 12px line with the path and an x drawn always. Neighbours:
   - the section headings of the same view (part 2);
   - the explorer's root rows, where the Files view draws a second workspace folder as a row with its controls on hover (`views/shared/explorer/RootedTree.svelte` over `TreeItem`);
   - the narrow Log block's head row (`jobs/Block.svelte:35`).

   It is neither a heading nor a row: a third kind of line, with its control always drawn. Every other control in Live HPC is drawn on hover. Violated (B3).

8. **Live HPC, the failure boxes.** `files/Files.svelte:74-78` (the cluster did not answer), `files/ClusterTree.svelte:50-52` (a refused pick) and `Login.svelte:154-157` (the poll's reason). Neighbours: the cluster's own error box, indented under its heading by `.top`'s `padding-left: var(--hpc-top)` (`Cluster.svelte:344-355, 416-422`); the days and Go to folder refusals, a red 12px line at the rows' indent (`Cluster.svelte:269-271, 314-316, 438-443`); and the rows of the section at `--hpc-rows`. These three boxes sit in a bare `li` of TreeSection's `.list`, which has `padding: 0` (`TreeSection.svelte:140-147`). So the red box spans from the pane's left edge, outside the indent every row of its section keeps. Under the Files heading the two failures take two different forms, a red box and a red line. Violated (B4).

9. **Live HPC, the sinfo table's fold in Cluster capacity.** `Capacity.svelte:112-117`: a native `<details>/<summary>` with the browser's disclosure triangle. Neighbours: every other fold of the view is an explorer heading with the fold glyph (`Cluster.svelte:239-252, 326-331`). It is the one fold of Live HPC drawn as a browser disclosure. It is unchanged from the base in its markup, but now stands inside an explorer section. Violated (B6).

10. **Live HPC, the Log section in a wide pane.** `Log.svelte:65-76, 78-92`: a bordered box with its own bold title line "Job <id> log" and its two buttons always drawn at full size, under the explorer heading "Log". Neighbours:
    - the same log in a narrow pane, a block whose head is an explorer row with hover controls (`Log.svelte:57-64`);
    - the other wide sections, which have no border box or title line (`jobs/Shown.svelte:54-56`, `Capacity.svelte:95-118`).

    The box repeats a heading under a heading and draws its controls always, where the view draws them on hover. Violated (B6).

11. **Live HPC, disk (meters wide, blocks narrow), the empty words, the footer.** `Quota.svelte:16-45`, `jobs/Shown.svelte:39-42`, `Cluster.svelte:397, 444-448`. The empty words are the Empty primitive, centred as a VS Code welcome view is (`ui/frame/Empty.svelte:1-16`), as the Files view's empty sections are. Holds.

12. **Settings, the section strips.** `List.svelte:181-195`: GroupHead nested in GroupHead. Neighbours: the subject groups above them, which use the same GroupHead. Its nesting rule draws the label small and one level in (`ui/controls/heads/GroupHead.svelte:43-53`). Holds.

13. **Settings, one box per file.** `other-rows/FileBox.svelte:55-105`. Neighbours: the setting items (`Item.svelte` style: padding 12px 14px 18px, no border, chip on hover) and the group's own about line (`List.svelte` `.about`, padding 0 14px). The box (ruled) and the 14px inner padding match. What does not match: a file with a description draws the fold chevron before its title (`FileBox.svelte:57-60`), so its title starts a chevron and an 8px gap to the right of the items' titles. A file with no description draws no chevron. In the Catalogs, Schemas and Texts groups, boxes with and without a description therefore start their titles at two different places. The head comment says "its words aligned with the items' titles" (T7). Violated (B5).

14. **A collection view, the status strips.** `StatusStrips.svelte:50-60`: GroupHead with no `tone`. Neighbours:
    - the bar's status slices of the same view, each in its status's hue (`state/boards/collection/bar.ts:539-541`, `tone: statusTone(value)`);
    - the entry cards' status chip (`views/shared/forms/entry/card/EntryCard.svelte:315`, `statusTone`);
    - the project boards' strips (`views/boards/projects/Projects.svelte:411-421`, `tone={... toneOf(section.color)}`).

    The strip has the same fold, strip and count. Its heading word is muted grey where the slice and the chip say the same word in its colour. Violated (B7).

15. **A collection view, the No funding card above the strips.** `Collection.svelte:497-501`. Neighbours: the strips under it, inside which every other card of the view stands; and the bar's "No funding" slice (`bar.ts:556-559`). It is one card in a grid of its own above the first strip, under no heading. On main it was the last card of the one grid in Cards mode (`git show cd3df40e0:.../Collection.svelte` lines 476-478). The round brief placed it here, and the rule judges it against its neighbours whatever the brief says. Violated (B7).

16. **A collection view with no title line.** `Collection.svelte:483`, `titled={false}`. Holds (ruled; the tab label names the view).

17. **The Views catalogue.** `Catalogue.svelte:304-347, 353-452`. Neighbour: Pages (`Pages.svelte:308-381`). It uses the same TreeView, TreeSection and TreeItem rows: glyph, name, muted key detail and badge at the end, and the same `.view` padding 8px 12px 16px. Holds.

18. **Debug, the section heads.** `debug/sections/Watch.svelte:59-66`, `Breakpoints.svelte:235`. Neighbours: the Files and Source Control heads. They now draw their buttons on hover. Holds.

19. **Recover, the Log heading.** `recover/RecoverLog.svelte:15`, SubHead. Neighbours: the log lines under it in the same box (`.log { padding: 6px 8px }`, `pre` with no inset, `RecoverLog.svelte:23-38`). SubHead adds `padding: 0 8px` (`ui/controls/heads/SubHead.svelte` style), so the heading starts 8px to the right of the lines it heads. On the base the plain heading stood flush with them. Violated (B8).

20. **Focus, the command center's To fix and At a glance.** `CommandCenterView.svelte:143-185`: each a TickerGroup with its glyph, as Needs attention and Overdue are. To fix's line for the website reads "Website" (`config/text/views/boards/focus.yml:29`). Holds.

21. **Words and hovers.** The days box's and Go to folder's hover words are native `title`s on a span, as many views use (`views/shared/card/project/ProjectCard.svelte:412`, `views/shared/sessions/sections/changes/SharedMark.svelte:14`). The Log section's hint says "Press Log on a running or finished job" (`hpc.yml:118`), while the button it names reads "log" (`hpc.yml:116`, `log: log`). Violated, minor (B8).

### Verdicts

The items of the brief's "What to build":

- 1: holds. The blocks hold (part 3). The wide tables' buttons are round item 2.
- 2: holds by reading `typedNumber` and `writeConfigKey` in `Days.svelte:37-48`; the box's look is violated (B2).
- 3: holds (`Cluster.svelte:358-398`); the nested line and the sinfo fold are violated (B6).
- 4: holds by reading `List.svelte:83-115`.
- 5: holds by reading; the alignment is violated (B5, T7).
- 6: holds.
- 7: holds by reading, against Pages.
- 8: not applicable. The premise "laid out in one flex row" is wrong (first review S3) and `Apps.svelte` is unchanged.
- 9: holds.
- 10: holds; the 8px offset is violated (B8).
- 11: holds in function (case run in the report and `status-strips.ts`); violated in look (B7).
- 12: holds in function (28 tests green); violated in look (B1, B2, B3, B4).
- 13: holds (`folds.ts:134-136`).
- 14: holds (my case run).
- 15: holds.
- 16: violated in part, a head comment made false (T7).

The cases of the brief's "Cases":

- parse 57 and 0: met. The report's case output prints "parse 57 count: 57", "newest first: true" and "parse 0 count: 0"; `poll/parse.ts` holds no `.slice(0, 40)`.
- Outcome words: met (report case output; first review's run).
- Time, and a start with no estimate: met (report output: 0.14666666666666667, 0.0005092592592592592 for "1:28" of two days, null for UNLIMITED and NOT_SET, 1.1).
- 39em against 41em: not verifiable here; the look at landing settles it.
- The days box: met by reading, apart from the hub case, which rests on a wrong premise (first review S2, unchanged).
- Section order, folds, a held state of the old shape: met (report output `[{"sinfo":true,"folds":{},"places":{}},true,false]`). A fold surviving a tab switch is for the look.
- A row's buttons with no width: met for the blocks and the Debug heads. For the wide tables, met for the width and unmet in look (B1).
- Settings strip opened by search and by the table of contents: met by reading; for the look.
- Settings file box: met by reading; for the look.
- A collection view: met by reading and the report's `statusStrips` line; violated in look (B7).
- Views catalogue: holds by reading; for the look.
- Apps: not applicable (item 8).
- Recover Log uses SubHead: met by reading.
- The cluster route (G169, G1, G7): met. The quoting test passes for all 7 names over 13 commands.
- The Files section against a stand-in run: met (28 tests). Go to folder after a tab switch is for the look.
- The Files view's own tree: met (its tests are among the 139 passing files).
- Sessions: met (report output).
- The command center: met for the lists and the workspace and hub overrides (my case run); the drawing is for the look.
- A manifest behind its docs: met by reading.
- A project no lane takes: met by reading.
- Deposits: met by reading `rail-badges.svelte.ts:112-130`.

The items of the round brief:

- 1 (S1): holds. My run prints "hub key: false"; the workspace sets to_fix alone; the hub file gets "key command_center is not one the hub's settings file takes; it is not applied" and oculus's lists.
- 2 (S4): holds for the width (no Actions column; `col_actions` gone). Violated in look (B1).
- 3 (S5): holds. The test 'lists every folder of both roots again in one request and one run on Refresh' passes, and `send` groups by cluster (`cluster-files.svelte.ts:178-190`). Its fixed sleep is T8.
- 4 (B1): holds (`remote.ts:589` `sha256sum < "$real"`, and the shell tests for `a\b.txt` and `a\nb.txt`).
- 5 (B2): holds (shell tests: mode 755 kept, symlink target written).
- 6 (B3): holds (shell test under `ulimit -f 1`; route test answers `{ ok: false, error: quota }`).
- 7 (B5): holds (shell test with a stand-in find prints "Permission denied").
- 8 (B4): holds to the round brief's words. Against main, the Cards-mode before/after is not stated (B9), and the look is violated (B7).
- 9 (T3): holds ("Website").
- 10 (T4, P2): holds. `byteSink` is module-private in `ssh.ts`, the helper file is deleted, and the runner test drives `run` with a split chunk.
- 11 (P3): holds.
- 12 (P4): holds.
- 13 (T1, T2, T5): holds.
- 14 (P1): holds in its quoted lines, but it ran outside the worktree (T9).
- 15 (the report): holds, apart from B9.

### Findings

**Spec.** None new. The premises found wrong (S2, the hub's `slurm.days`; S3, the Apps row) are unchanged and remain the user's.

**Proof.**
- P8. `tests/routes/machine/hpc-files.test.ts` G7 rows: the test collects only the single-quoted words after each `-- ` (`namesAfterDashes`). An unquoted interpolation of a name elsewhere in a command would pass it. Judged by reading `remote.ts`: every path reaches a command through `quoted` or `"$1"` / `"$real"`, so nothing is wrong today. The test proves less than its title says. Failure scenario: a later edit that writes a path raw outside `--` keeps the test green. Verdict: none.

**Standards.**
- T7. `src/lib/views/system/workbench/settings/other-rows/FileBox.svelte:4-5`, "The box stands at the list's left edge, its words aligned with the items' titles." The comment is false for a file with a description: the chevron (`:57-59`) stands before the title. Failure scenario: a reader trusts the comment and does not see the misalignment of B5. Item 16 is violated.
- T8. `tests/routes/machine/hpc-files.test.ts:305`, `const settled = () => new Promise((done) => setTimeout(done, 10));`, used at :309, :314, :317 and :320. This is a fixed sleep against spec.md ("What every package obeys": "A test waits on a signal ... never on a fixed sleep or a wall-clock margin"). Failure scenario: under load the store's microtask send and the route's answer take longer than 10 ms, and the test reads `lists` too early and fails. The store test also covers the client store (`cluster-files.svelte.ts`), which G169's Code line (the server module and its route) does not name, and the round brief asked for no test there (spec.md's test rule).
- T9. Report, first paragraph: "The first runs of item 14 ran in a copy of the base copy under the session's scratch folder". spec.md, "Where you work", says: "You write nothing outside your worktree: not the main checkout, not the user's data, not the session scratchpad." The refusal by the permission system is a stop to report, not a reason to write elsewhere. Failure scenario: a builder's copy of a tree is left in a shared scratch folder that another session reads.
- T10. Report, "Runs of the last round: 6 ... The fourth and fifth were green but followed by changes that build items 1 and 2". spec.md, "Token discipline", says the last round runs once after the last change, and again only after a red line. Runs four and five were runs before the last change. Failure scenario: the machine carries extra whole-list runs while three worktrees share it.

**Behaviour.** Each of these is a visible part drawn unlike its neighbours (spec.md, "Every visible part is designed against the views around it").
- B1. `src/lib/views/system/machine/hpc/jobs/Shown.svelte:76-88`: `.scroll :global(.row-tools) { position: absolute; top: 0; right: 0; bottom: 0; ... background: var(--chip); opacity: var(--row-reveal); }`, with `jobs/Jobs.svelte:152-158`: `<span class="row-name">{cellText(row.name)}<span class="row-tools">{@render controls(...)}</span></span>`. How it looks: in a pane of 40em or more, hovering a running job named "run1" draws "Cancel Job" and "log" in a chip box over the right end of the Name column. They cover the whole name, reach left over the Job id cell, and stand between the Name and State columns. In the explorer rows of the same view, the controls stand at the row's right end and the name ends in an ellipsis. Login node does the same with Stop over the dataset's name. Round item 2 is violated in look.
- B2. `src/lib/views/system/machine/hpc/jobs/Days.svelte:56-85` and `files/GoTo.svelte:54-81`, set in `TreeItem`'s `.end` (`ui/tree/TreeItem.svelte:421-443`, `font-family: var(--font-num)`). How it looks: on the 22px uppercase Finished heading, a 26px bordered field stands 2px above and below the heading's band and crosses its top line. "last" and "days", and the typed path of Go to folder with its placeholder, are in the monospace face used for counts. Items 2 and 12 are violated in look.
- B3. `src/lib/views/system/machine/hpc/files/Files.svelte:80-91`, `<div class="head"><span class="path">{root.dir}</span><ToolButton small ... glyph="dismiss" .../></div>`. How it looks: a second tree under Files opens under a grey 12px line with an x that is always drawn. It is neither a heading nor a row, unlike the section headings above it and the root rows the Files view draws for a second folder. Item 12 is violated in look.
- B4. `src/lib/views/system/machine/hpc/files/Files.svelte:74-78`, `files/ClusterTree.svelte:50-52` and `Login.svelte:154-157`: each `<li role="none"><Empty error .../></li>` in a TreeSection list with `padding: 0`. How it looks: when the cluster does not answer, a red box runs from the pane's left edge under the Files and Login node headings, while the cluster's own error box sits indented under its name. A Go to folder refusal under the same Files heading is a plain red line at the rows' indent. Item 12 is violated in look.
- B5. `src/lib/views/system/workbench/settings/other-rows/FileBox.svelte:56-60`, `{#if description !== ''}<FoldControl .../>{/if}<span class={path ? 'path' : 'title'}>{title}</span>`. How it looks: in Catalogs, a file with help shows its path one chevron and 8px to the right of a file with none, and to the right of every setting's title. Item 5 is violated in look.
- B6. `src/lib/views/system/machine/hpc/Cluster.svelte:239-252`, the nested TreeSection without `noTopLine`; `Capacity.svelte:112-117`, `<details class="sinfo" ...><summary>`; `Log.svelte:65-76`, the bordered box with `<header><b>{t('hpc.log_job', id)}</b>` and always-drawn buttons. How it looks: every section under a cluster carries the full-width rule of a top-level section, unlike the catalogue's nested heads. The sinfo table folds with the browser's triangle among chevron headings. The wide log is a framed card with its own title line under the Log heading, where the narrow log is an explorer row with hover controls. Item 3 is violated in look.
- B7. `src/lib/views/boards/collection/StatusStrips.svelte:51-57`, `<GroupHead ... label={strip.label ?? t('collection.no_status')} count={strip.items.length} ...>`, with no `tone`; and `Collection.svelte:497-501`, `{#if filtered.card}<CardGrid role="list"><NoFundingCard {...noFunding} /></CardGrid>{/if}` before `<StatusStrips>`. How it looks: in Funding, the bar's "submitted" slice and the cards' status chips carry the status colour, but the strip "submitted" is grey. On the project boards the strips carry their stage colour. The No funding card stands alone above the first strip, under no heading. Item 11 and round item 8 are violated in look.
- B8. `src/lib/views/sources/data/recover/RecoverLog.svelte:15`, `<SubHead label={t('recover.log')} />`, inside `.log { padding: 6px 8px }`: the heading starts 8px right of its log lines. `config/text/views/system/machine/hpc.yml:118`, "Press Log on a running or finished job ...", names a button whose words are "log" (`:116`). Failure scenario: the reader looks for a button labelled "Log" and finds "log"; the Recover heading reads as unaligned with its own box. Item 10 is violated in look.
- B9. Report, "Visible changes, before and after", round section: "A collection with a status field and the No funding card: before, the card after the last strip in its own grid; after, above the first strip". Here "before" is the first build, never on main. Against main (`git show cd3df40e0:src/lib/views/boards/collection/Collection.svelte:476-478`), Cards mode had the card as the last card of the one grid. The look reads against main, so the line it needs is missing. Failure scenario: the look ticks the List-mode line and never checks the Cards-mode move.
- B10. `src/lib/server/machine/hpc/files/remote.ts` `uploadCommand`, `${replace ? '' : absent(path)}base64 -d | tee -- ${quoted(path)} >/dev/null`. A drop that replaces an existing cluster file truncates it first. A write that fails part way (a full quota) leaves the file cut short. A save no longer does this after B3. Failure scenario: dropping `data.csv` over the cluster's copy with the quota nearly full leaves a partial `data.csv`, and the note line reports the failure. Outside the round's findings; raised here as new.

### Declined to judge

- Every part above can only be confirmed on a page, at the look on 8790. The verdicts rest on the markup and CSS read, and the B1 overlap width rests on reading the two buttons' text against a short name.
- Running the new and changed tests on the unchanged tree. Spec asks for no further run on the unchanged tree; the report quotes their failing lines.
- `npm run diagrams`, which writes files. tests/checks/diagrams passing stands for it.
- The builder's count of 167/163 related files. Its list uses `git ls-files`, which I may not run. Settle it with `git ls-files --others --exclude-standard` in the worktree.
- GNU coreutils behaviour (`readlink -f` on a dangling link, GNU `find`'s words). It cannot be run on this machine.
- The 25 related files tagged slow, which were not run.
- Whether the No funding card should be a strip of its own "No funding" in the bar's order, or stay above the strips as the round brief ordered. This is a choice of placement for the orchestrator, given B7.

## Repair round 2, refuted

Summary: every verification command reproduces, but six round items are partial and one (16) is violated. The biggest issues: the step rewrites the Findings view, which main no longer has, so the cherry-pick will conflict (S1). GPU use is shown only in a narrow pane (S2). The No funding strip in List mode holds the card, not rows, and the report's first line leaves this out (S3). Eleven head comments are now false (T1). Three test files that start real `sh` processes are not tagged slow (T2). The GoTo Refresh is drawn as a text button (B2). Hovering a wide-table row reflows every row's name (B1).

No ADR applies: `ls docs/adr` in the worktree and in /Users/axelfaes/workspace/oculus printed "No such file or directory". The round's delta was read as follows: `diff -u` of each path in `.agents/worktrees/migration-O234-round-2/files.txt` against the worktree, plus every path changed now that files.txt does not list (the comm of `git status --short` against files.txt: 38 paths, among them usage/, processes/, status/, keys/, account-setup/, boards/editor/, findings/, shell/rail/, ui/tree/row/RowField.svelte, RootedTree.svelte, poll/gpu.ts, state/.../hpc/capacity.ts and job-words.ts, gpu.test.ts and watch-options.ts). `jobs/Block.svelte` is gone from the worktree.

### Verification lines

These ran in /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O234 under nice -n 10. The changed files are `git diff cd3df40e0 --name-only --diff-filter=d` plus the untracked files, `.scratch/` left out: 142 paths, 129 of them not .dot/.svg/.txt, 119 of them .ts/.svelte. These are the builder's counts.

- `npx prettier --check <129 files>`: "All matched files use Prettier code style!" (exit 0)
- `npx eslint <119 .ts/.svelte files>`: "eslint exit 0", output 0 bytes
- ASCII gate of spec.md over `src tests config` with `! -name local.yml` (`ls bin`: "ls: bin: No such file or directory"): printed nothing. The same perl check over the changed .dot/.svg/.txt files and O234-report.md also printed nothing.
- `npm run check`: "1797759139982 COMPLETED 4852 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS"
- `sh utils/unused-exports.sh`, diffed with `../migration-O234-base/unused-exports.txt`: "Unused exports (222)". The diff holds only these changes: `hpc/parse.ts` listed again as `poll/parse.ts: memoryBytes, humanMemory, gpuCount` (`durationSeconds` gone); `hpc/prewarm.ts` listed again as `poll/prewarm.ts` with the same names; `Clipboard` and `Listing` gone. No new name.
- `npx vitest run tests/checks/ --testTimeout 0 --hookTimeout 0 --maxWorkers 2 --reporter dot`: "Test Files  23 passed (23)", "Tests  345 passed | 9 skipped (354)"
- Related files, built by the builder's grep form over each changed or deleted src/lib module, plus the changed and new test files and the importers of watch-options.ts, with tests/checks/ left out: 165 files, 25 of them tagged slow. `npx vitest run <165 files> --maxWorkers 2 --reporter dot` at load average 12.98: "Test Files  7 failed | 158 passed (165)", "Tests  16 failed | 2542 passed (2558)". 15 failures are "Error: Test timed out in 5000ms." (hub-portfolio 8; self, zenodo, website 1 each; config-value 2; deposit-rows 2). The 16th is `settings-watch.test.ts:149` "AssertionError: expected +0 to be 1". The same 7 files again, alone, at default timeout and load 18.70: hub-portfolio timed out again. The same 7 files with `--testTimeout 0 --hookTimeout 0`: "Test Files  7 passed (7)", "Tests  143 passed (143)".
- `npx vitest run tests/routes/machine/hpc-files.test.ts tests/routes/machine/hpc-files-shell.test.ts tests/server/machine/hpc/gpu.test.ts tests/state/sessions/source/source-cluster.test.ts tests/server/machine/runs/recover/runs.test.ts --maxWorkers 2 --reporter verbose`: "Test Files  5 passed (5)", "Tests  52 passed (52)". Every round-2 title of the report is among the passing rows: the three upload rows; the five gpu.test.ts rows; the seven "passes the name ... and nowhere outside a quoted word (G7, G169)" rows; "lists every folder of both roots again in one request and one run on Refresh, and lists a deleted folder no more (G169)".
- `grep -n 'setTimeout\|sleep\|settled' tests/routes/machine/hpc-files.test.ts`: no output.
- `ls -a .agents` (worktree): ". .. plan.yaml".
- `pgrep -fl migration-O234`: no process.
- `LC_ALL=C grep -c '[^ -~]'` over the report: 0.
- `grep -rn "jobs/Block" src tests`: no output.
- The builder's GroupHead counts: `grep -rl "import GroupHead"` over the base copy's src: 33 files; the same grep over the worktree's src: 14 files. Both reproduce.
- Builder's quoted lines compared: prettier, eslint, ASCII, check, unused-exports and tests/checks each reproduced with the same line. Related run: the count of 165 files and 2558 tests reproduces. The failures here were more (7 files, against the report's 1), all timeouts under load, plus the settings-watch assertion (a watcher test the step does not change). All pass with the timeout lifted.

### Item verdicts over the whole diff

1. Live HPC below 40em: holds as ruling 972 amends it. The blocks are gone, and each job is one line (JobLine.svelte, job-words.ts). The wide table puts State, Start and Reason after Name (Jobs.svelte:60-75). The wide Used text is changed outside any item: S6.
2. Every finished job, and the days box: holds. Neither file sorts and slices to 40 (`grep -n "slice(0, 40)"` finds it in neither poll/parse.ts nor parse.ts); the box is Days.svelte:37-49. The hub case rests on a wrong premise (first review S2, unchanged).
3. Sections with the explorer heading: holds. The order is at Cluster.svelte:359-399, nested heads carry `noTopLine` (:250), and the folds are in hpc.ts `sectionOpen`.
4. Settings strips that fold: holds by reading (List.svelte:147-213). The sticky part is for the look.
5. One box per file: holds by reading (FileBox.svelte).
6. Collection views with no title line: holds.
7. Views catalogue as Pages: holds by reading. The badge is right after the name and chord (Catalogue.svelte:381-421).
8. Apps state line: not applicable, because the premise is wrong (first review S3, unchanged).
9. Debug buttons on hover: holds.
10. Recover's Log under SubHead: holds (RecoverLog.svelte:16).
11. Collection views grouped by status: holds in function. The List-mode No funding part is partial: S3.
12. The Files section: holds in function (52 tests green). Violated in look: B2.
13. Waiting only on a permission prompt: holds (unchanged since round 1).
14. Focus's command center: holds (unchanged since round 1).
15. Defects fixed with 958: holds.
16. Words and docs: violated. Head comments are made false: T1.

### Case verdicts

- parse with 57 and with 0 finished jobs: met (no cut in poll/parse.ts; earlier runs).
- Outcome words: met. `outcomeWords` and `outcomeTone` are unchanged since the run of round 1.
- Time, and a start with no estimate: met by reading `walltimeFraction` and `startWords` (job-words.ts:50-53). The over-100% display now reaches the wide table: S6.
- 39em against 41em: not verifiable without the look. By reading, Shown.svelte:63-75 branches on `narrow`.
- The days box: met by reading, apart from the hub case (wrong premise).
- Section order, folds and a held state of the old shape: met by reading (`hpcStateShape` with `.catch({})`).
- A row's buttons absent and taking no width: partial. Met for the job lines and the Debug heads. The wide tables take no width at rest, but hovering one row reflows every row: B1.
- Settings strip opened by search and by the table of contents: met by reading; for the look.
- Settings file box: met by reading; for the look.
- A collection view: met for the strips and their hue (StatusStrips.svelte:60-71). Partial for List mode: S3.
- Views catalogue: met by reading; for the look.
- Apps: not applicable.
- Recover Log uses SubHead: met.
- The cluster route (G169, G1, G7): met (route rows pass).
- The Files section against a stand-in run: met (rows pass). Go to folder after a tab switch is for the look.
- The Files view's own tree: met (its tests are among the related run). The new RootedTree props `rowActions` and `failed` are optional and off for that view.
- Sessions: met.
- The command center: met.
- A manifest behind its documents: met.
- A project no lane takes: met.
- Deposits: met.

### Round 2 item verdicts

1. Job as one session row with details: holds by reading (JobLine.svelte, job-words.ts `queueDetails` and `finishedDetails`; `dotTone`: pending amber, running green, completed green, cancelled slate, other ends red).
2. GPU line: holds in the narrow pane. The command is in poll/gpu.ts, read in poll.ts `readGpus`; the id check is `/^\d+(_\d+)?$/`, and the id goes through `quoted`; AllocTRES, TRESUsage and nvidia-smi parsers are tested. Axel's defect is not met in a wide pane: S2. The test entry is unsettled: S4.
3. Cluster capacity: holds (Capacity.svelte, capacity.ts: columns, four parts with hovers, node groups, no sinfo table). The handling of marks is against the ruling: B3.
4. Disk, Login node and Log as main draws them: holds. Quota.svelte has main's meters; Log keeps main's box; the Login node failure box is at the rows' indent; the hint says "Press log" (`hpc.log_none`).
5. noTopLine on nested headings: holds (Cluster.svelte:250).
6. Wide tables: holds in markup (Shown.svelte, last unheaded cell, name cut with an ellipsis). Hovering reflows every row: B1.
7. Files heading boxes, root row and one failure form: RowField holds; root row with x on hover holds (ClusterTree.svelte `rowActions`); one red-line failure form holds; the Refresh beside the box is a text button: B2.
8. Upload through a neighbour file: holds (remote.ts `uploadCommand` over `throughNeighbour`; three shell rows pass).
9. Usage drawn as Live HPC: holds by reading (Account.svelte, Usage.svelte). An unstated visible change: B4.
10. TreeSection's six options: holds by reading. With every option off, it adds only a `div.head` with `display: contents` and `hidden={false}`. That trees draw as before is for the look.
11. GroupHead groupings to TreeSection: holds for the eight ruled views. The ArgumentRows hand-back holds: `git show cd3df40e0:src/lib/shell/keys/rows/ArgumentRows.svelte` uses `Command.GroupHeading` (lines 110-121) and never GroupHead. The Findings view is moved too, though the ruling leaves it out: S1.
12. Catalogue badge after name and chord: holds by reading.
13. Status strips in their status's hue and a No funding strip: holds in Cards mode. Partial in List mode: S3.
14. FileBox fold place kept and head comment: holds.
15. Recover Log flush: holds by reading (`.log` padding 6px 0; `pre` padding 0 8px; SubHead inset 8px).
16. No fixed sleep: holds (grep empty; the test awaits the store's promises).
17. G7 test checks text outside quoted words: holds (hpc-files.test.ts:229-259 compares `outside` and `inside` with the plain name's). Its cache is a file-scope mutable: P1.
18. Nothing written outside the worktree, and checks only after the last change: holds on the record. `ls -a .agents` shows only plan.yaml. The count of five runs is the report's word only.

### Spec

S1. `src/lib/views/system/findings/Findings.svelte` and `AuditSection.svelte` are moved from GroupHead to TreeSection (`git diff cd3df40e0 --stat` lists both; the report's table rows "Findings and Audit: before, GroupHead strips with counts; after, explorer headings with counts"). Ruling 978 leaves the Findings view out: the state file's closed item 978 says "Findings is left out: O232 removes the Findings view". O232 has landed, and on main `ls /Users/axelfaes/workspace/oculus/src/lib/views/system/findings/` prints "No such file or directory". What is wrong: this is a change no ruling covers, to files main has deleted. Failure: the cherry-pick of O234 conflicts on two deleted files. The before/after line describes a view the landing will not have.

S2. Axel's defect in `defects_from_axel` ("GPU use: a job that held a GPU shows its GPU use in Live HPC") is fixed only in a pane under 40em. In a wide pane the Pending and Running table has a GPU count column only (Jobs.svelte:72, `gpus`); the Finished table has no GPU column (Finished.svelte:50-59). `gpuRead`, `gpuHeld` and `gpuUse` are drawn only in the JobLine details. Failure: in Live HPC at 40em or more, a running GPU job's live use and a finished job's held GPUs show nowhere.

S3. Round 2 item 13 says "In List mode it is the same strip's rows". The strip holds the No funding card in both modes (StatusStrips.svelte:72-84, `<CardGrid role="list"><NoFundingCard .../></CardGrid>`). The report files this as judgment call 1, while its first line says every item is built except ArgumentRows. The reason given ("EntryList takes entries with their schema") is a design reason; it is not proof that rows cannot be drawn. Failure: in List mode the last strip is a card among table rows, which is the shape the item was written to remove.

S4. The GPU tests are titled (G169) and (G7, G169) (`tests/server/machine/hpc/gpu.test.ts`). The report's "Doc text" puts them under G169 and G7. G169's text and Code line cover "the Live HPC Files section" and "the server module of the Live HPC Files section ... and its route" (guarded.md:73-74); poll/gpu.ts is not that module. G7 says a value is "never put into a shell string, except the Live HPC Files section"; the srun command puts a job id into a shell string. spec.md's test rule: "A step that needs a new entry stops and asks Axel for it." Failure: guarded.md would grow G169 beyond its ruled text without Axel's yes. This is a decision of Axel's, booked nowhere.

S5. Script and git rule breaks. An inline `python3` script wrote three lines of Shown.svelte (admitted). This breaks spec.md's script rule ("an inline python3 ... is a script, needs that approval") and the brief ("No script is written for this step other than the code the step builds"). Shown.svelte was read whole; its text has no defect apart from B1. `git ls-tree` was run (admitted). The report also names other banned git commands as the sources of its figures, and its opening admits neither: `git ls-files --others --exclude-standard`, in "Related test files"; `git grep -l "import GroupHead" cd3df40e0 -- src`, in "GroupHead users and their side". spec.md "Where you work" bans `ls-files` and every git command but status, diff and show. The figures reproduce (165 files; 33 files by grep of the base copy), so no decision rests on a wrong count.

S6. `src/lib/state/system/machine/hpc/hpc.ts` `walltimeFraction` no longer caps at 1. Jobs.svelte:131-135, `<Meter value={Math.min(1, row.used)} ... text={percent(row.used)} />`. The wide Used column now reads "110%" where main read "100%". The uncapped fraction came from the first brief's narrow-block clause ("a fraction over 100% is drawn as it is"); ruling 972 replaced those blocks. Round 2: "every other change to Live HPC that no ruling or item below names" goes. The report's before/after does not state it. Minor.

### Proof

P1. `tests/routes/machine/hpc-files.test.ts:157`, `let plainSplit: Promise<{ outside: string[]; inside: number[] }> | null = null;`, a file-scope mutable cache shared by every `it.each` row. `tests/server/machine/hpc/watch-options.ts` exports `CLUSTER_OPTIONS`, a shared object holding arrays (`failures: []`, `logDirs: ['.']`) that is neither frozen nor built per call. spec.md, "No globals": "This holds in test fixtures and helpers too, and a shared fallback object handed to callers is frozen or built per call." Failure: a row that pushes into `CLUSTER_OPTIONS.logDirs`, or reorders the cached split, changes what another test file or row reads.

P2. The first runs quoted for round 2 are load failures on cd3df40e0, such as "Cannot find module '../../../src/lib/server/machine/hpc/files/remote.ts'". They meet the round brief as worded, but they show nothing of round 2's behaviour (B10 upload, P8, T8). By reading, the upload rows would fail against round 1's `uploadCommand`, which wrote with `tee` into the file itself. No finding against the builder; the evidence is weaker than its title.

### Standards

T1. Eleven head comments call GroupHead "the group every grouping of a view is drawn as". After the change, GroupHead's own head comment reads "the one heading every group of cards or tiles is drawn with", and the rows, text and forms groupings now use TreeSection. The comments: Career.svelte:20, Inbox.svelte:30, Leads.svelte:21, Radar.svelte:17, Bucket.svelte:3, Linkedin.svelte:21, StatusStrips.svelte:4 (changed in this round), Band.svelte:18, Lanes.svelte:8, Venues.svelte:20, Pillars.svelte:17. These sentences are made false by the change (spec.md:127). Failure: a reader of any of them takes GroupHead for the heading of every grouping and draws a new row grouping with it, against ruling 978.

T2. Three test files start real processes and are not tagged slow: `tests/routes/machine/hpc-files.test.ts` (`execFileSync('sh', ...)` in every G7 row); `tests/routes/machine/hpc-files-shell.test.ts` (`spawnSync` of `sh`); `tests/server/machine/hpc/gpu.test.ts` (`spawnSync('sh', ...)`). The verbose run, with one worker at load 8, timed the G7 rows at 183 to 311 ms each and the GPU poll row at 306 ms. The rules: vite.config.ts:485-487: "A test tagged slow starts a process, waits on a real timer, opens a socket or takes 100 ms or more in a run of its own."; spec.md: "one that cannot (a real process, a timer, a network wait) is tagged slow". Failure: the builder's own report records the "a b" row timing out at 5000 ms under load, so `npm test` turns red on a loaded machine.

No history words: the grep of the added comment lines and of the new files under src, tests and config for "no longer|used to|as before|previously|O2nn|round [12]" printed nothing. No non-ASCII. No secret quoted.

### Behaviour

B1. `src/lib/views/system/machine/hpc/jobs/Shown.svelte:91-94, 111-124`:

```css
.scroll :global(td:has(> .row-name)) { width: 100%; max-width: 0; }
.scroll :global(.row-tools) { ... max-width: 0; overflow: hidden; }
.scroll :global(tr:hover .row-tools), .scroll :global(tr:focus-within .row-tools) { max-width: none; padding: 0 8px; }
```

A table's columns are one width for every row. When one row's controls open, the last column widens in every row, and the Name column (width 100%) shrinks in every row. Moving the pointer down Pending, Running, Finished or Login node in a wide pane re-cuts every row's name on each hover. The neighbour, `ui/tree/row/TreeActions.svelte`, widens only its own row. Judged by reading; the look settles it.

B2. `src/lib/views/system/machine/hpc/files/GoTo.svelte:69`, `<ToolButton small label={t('hpc.files_refresh')} glyph="refresh" onclick={onrefresh} />`. `small` is not icon-only: ToolButton.svelte:62 sets `iconOnly` only for `compact` or `bare`. It draws the bordered words "List the folders again" beside the glyph, inside the 22ch `.go` box, which also holds the Go to folder field (`flex: 1 1 auto; min-width: 0`). The neighbours draw heading refresh controls icon-only and `compact`: Pages.svelte:331-337, and Usage's Account.svelte:209-215. Failure: on the Files heading a text button takes most of the 22ch and squeezes the Go to folder box to a few characters. Round 2 item 7.

B3. `src/lib/state/system/machine/hpc/capacity.ts:72-78`, `nodePart` reads only the base state. `idle$` (a maintenance reservation) counts as idle green while its words say "idle, maintenance" (MARKS `$`). `idle*` (not responding) also counts green. `drng` (draining, still running jobs) counts in the grey "not usable" part. Ruling 974: nodes "down, drained, reserved or in maintenance counted apart as a fourth grey part". Failure: a node in maintenance draws green on the bar and is counted in "n idle".

B4. Visible changes without before/after lines: Usage: the per-account Refresh is now drawn only under the pointer or focus (Account.svelte:86-87; `showActions` only while it turns); main drew it at the card's corner at all times. The wide Used column over 100% (S6).

### Declined to judge

- Every part that only a page shows; the look on 8790 settles each: B1's reflow, and B2's widths; whether every tree with no option given draws as on main; the sticky Settings heads over "Each entry has: 4 fields"; find in page opening a kept body; the Capacity columns; JobLine against the session row; Usage against Live HPC; the strips' hues.
- "Main before O233" for the wide tables. Compared against cd3df40e0 only. Finding O233's landing parent needs `git log`, which the reviewer may not run.
- Whether the builder actually ran `git ls-files` and `git grep`. Rests on the report's own text.
- GNU `readlink -f`, GNU `find`, `srun --overlap` and `nvidia-smi` on a cluster: they cannot be run here.
- `npm run diagrams`, which writes files. tests/checks/diagrams passing stands for it.
- The builder's count of five runs of the last round. Only its report records it.

Usage: ad45c0aadaede5972, claude-opus-5-5, 369369 tokens, 112 tool uses, 1120 s.

## Closed

First review:
- S1 (which settings files set `command_center`): ruled by Axel, open item 970 (a).
- S2 (the days box case of a hub `config.yml` setting `slurm.days`): a premise found wrong that the step absorbs. `slurm.days` is no hub key (`src/lib/data/shapes/hub-keys.ts`), so the days box writes the key where its Settings row writes it (`src/lib/views/system/machine/hpc/jobs/Days.svelte`, `KEY = 'slurm.days'`); no change.
- S3 (item 8, the Apps state line): met. On 8790 the Apps view draws each app's state on its own line under its title ("waiting for approval", "approved").
- S4 (row buttons holding their width in the wide tables): fixed in round 2 and at landing; the controls lie over the row's right end and take no width (`Shown.svelte` `.row-tools`, `position: absolute`).

Review over round 2:
- S1 (the Findings view's files): not on main; the landing carries no file under `src/lib/views/system/findings/` (`ls` prints "No such file or directory").
- S2 (GPU use only in the narrow pane): fixed at landing under ruling 990 (b) and G171; the wide Pending and Running table and the Finished table each carry a GPU column (`Jobs.svelte`, `Finished.svelte`).
- S3 (the No funding card in List mode): fixed at landing; List mode draws the card's projects as rows (`src/lib/views/boards/collection/NoFundingRows.svelte`).
- S4 (the GPU read under G169 and G7): ruled by Axel, open item 990 (b); booked as G171 in `agents/guarded.md`, named in G7.
- S5 (the builder's inline script and banned git commands): ruled by Axel, open item 991 (b).
- S6 (`walltimeFraction` uncapped): fixed at landing; it caps at 1 (`src/lib/state/system/machine/hpc/hpc.ts`).
- P1 (file-scope mutable in tests): fixed at landing; `plainSplit` is gone and `clusterOptions()` builds the options on each call (`tests/server/machine/hpc/watch-options.ts`).
- P2: no finding.
- T1 (eleven head comments naming GroupHead the heading of every grouping): fixed at landing; the grep for "the group every grouping" under `src` prints nothing.
- T2 (three test files that start processes): fixed at landing; each is tagged slow.
- B1 (row controls reflowing the table): fixed at landing; the controls lie over the row and take no width.
- B2 (the Refresh text button beside Go to folder): fixed at landing; Refresh is one of the Files heading's controls, with New File, New Folder and Collapse.
- B3 (node marks counted as idle): fixed at landing; a node marked `$`, `*`, `^` or `%` counts as not usable (`capacity.ts` `OUT_MARKS`).
- B4 (visible changes without before and after lines): the lines were given to Axel at the landing's looks on 8790.
