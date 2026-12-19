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
