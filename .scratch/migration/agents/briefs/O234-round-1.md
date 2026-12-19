# O234, repair round 1

Rules file: `.scratch/migration/agents/spec.md`. The brief `agents/briefs/O234.md` stands; this round changes what follows and widens the paths. Findings are those of `agents/reviews/O234-refuter.md`, which is in this worktree's ledger beside this file. A shortcut is a finding: each item below is built as written, or handed back with the run or the reference that proves it cannot be.

## Rulings on the review

1. **S1, which files set `command_center`.** Ruled by Axel, open item 970 (a): `command_center` is a key of the workspace file's `settings:`, like `focus.sections`. The workspace file overrides it whole; a hub's `.oculus/config.yml` setting it gets the unknown-key finding (`hub_key_unknown`), as any other workspace key does. Take it out of the hub key list in `src/lib/data/shapes/hub-keys.ts`, so it is read and written as every key of `config/defaults/layout.yml` that is not a hub key; the Settings row of `command_center` writes the workspace file. Change every place that holds it as a hub key: its option entry's help in `config/options/layout.yml`, the head comment of `src/lib/data/sources/config/sections/command-center.ts`, `docs/templates.md`, and the tests that name it (`tests/checks/config/config-folder.test.ts` and any other); and rewrite the report's Doc text for `docs/data-map.md` so it no longer adds `command_center` to the hub file's keys (the count stays 153 and "ninety keys" stays) and says instead where a workspace key is listed, if the page lists them. Cases: a workspace file setting `command_center: {to_fix: [cv_left_out]}` draws only CV entries left out under To fix; a hub's `.oculus/config.yml` setting it gives the unknown-key finding and draws oculus's lists.
2. **S4, a wide table's buttons hold their width.** Ruling 951's defect is a hidden button holding its width, wherever it is. In the tables of `Jobs.svelte`, `Finished.svelte` and `Shown.svelte` (a pane of 40em or more), a row's buttons are drawn only on hover, focus or selection and take no width otherwise, as the blocks and the Debug heads already do, through the row's `TreeActions` with no `shown` or the same mechanism the explorer rows use. No column keeps room for them.
3. **S5, one ssh run per refresh.** Listings of the folders unfolded at once are one run, whatever tree they belong to: a refresh with the home tree and a Go to folder tree open lists every unfolded folder of both in one request and one ssh run (`cluster-files.svelte.ts` `send`, the route's `list` op taking the folders of every root). Rewrite the head comment that says "one ssh run per root".
4. **B1, the saved-file check.** The hash is read from the file's input stream (`sha256sum < <the quoted path>`), so a name holding a backslash or a newline hashes to the bare hash and saves.
5. **B2, a save keeps the file's mode and writes through a symlink.** A save writes the file the name resolves to (`readlink -f`, quoted), and the saved file keeps that file's mode. One way: copy the real file beside itself with `cp -p` (mode kept), write the text into that copy with `tee` (which keeps the mode of an existing file), then `mv -f` it over the real file; the hash check runs before any of it. A new file (upload, make) takes the default mode as now.
6. **B3, a failed save leaves nothing behind.** When the write of `<name>.oculus-save` fails part way (a full quota), the partial file is removed before the command exits, and the route answers the failure with the remote's words on the note line, as every failed run does.
7. **B5, a folder the account may enter but not read.** Its listing says why on the note line (the words `find` prints, as a failed `cd` does today), not an empty list.
8. **B4, the No funding card.** It stays where it was before the step: above the status strips in Cards mode and above the table in List mode. The other changes B4 names stay as built and are stated in the report's before/after lines (item 15 below).
9. **T3, To fix's label for a finding with no project.** A CV finding about the website itself draws a catalog word, not the raw scope key `website`: the word the Career view already uses for the website where one exists, else a new word in `config/text/views/boards/focus.yml`.
10. **T4 and P2, the byte join.** `byteSink` moves into `src/lib/server/machine/hpc/ssh.ts` as a module-private function and `src/lib/data/helpers/run/byte-sink.ts` is deleted, its line taken out of `tests/checks/tree/layer-rows.ts` if it is named there. The G169 test of a character split across two chunks drives `run` in `ssh.ts` itself, with a stand-in child process (the test's spawn stand-in) whose output stream emits one multi-byte character in two chunks, and asserts the text `run` returns is whole.
11. **P3 and B1, the changed-file refusal proven where it is made.** A test of `writeCommand` runs the command text in a local `sh` against a temporary folder, with no ssh: the file unchanged since read saves and keeps its mode (B2) and writes through a symlink to its target (B2); the file changed since read exits 73 and is left as it was; a name holding a backslash and a name holding a newline save (B1); a failed write leaves no `.oculus-save` file (B3, by a write into a folder made read-only after the copy, or another way that fails the write on this machine). Where the local `sha256sum` or `readlink -f` behaves differently from GNU coreutils, the test says which and checks the part this machine can run.
12. **P4, quoting proven for every command.** The G7 test reads back every command the route builds (`listCommand`, `readCommand`, `writeCommand`, `makeCommand`, `placeCommand` for rename and copy, `deleteCommand`, `uploadCommand`, `terminalLine`), each with the names `a b`, `it's`, `-rf`, `$(x)`, `` `x` ``, `*` and a name holding a newline, and asserts each name stands as one quoted word after `--`. The cluster refusal test goes through `connectionFor` (connections.ts) with a `slurm.resource` that does not name the cluster, not through a stand-in connection.
13. **T1, T2, T5.** Rewrap the comments at `tests/checks/tree/layer-rows.ts:53-54` and `src/lib/views/boards/focus/CommandCenterView.svelte:10-12` as paragraphs (spec.md's comment rule). Remove `commandLists` from `src/lib/state/boards/focus/fix.ts`; its callers call `commandCenter(config).groups`.
14. **P1, the first runs.** Run every test the step adds or changes (`tests/routes/machine/hpc-files.test.ts`, `tests/state/sessions/source/source-cluster.test.ts`, the changed `check-runs.test.ts` and `board-rules.test.ts`, and the tests this round adds or changes) against the unchanged tree, the base copy `.agents/worktrees/migration-O234-base/` (link the worktree's `node_modules` into it for the run and remove the link after), and quote the failing line of each, or the line that shows it cannot load there. This is the first run spec.md asks for; nothing in the tree is changed for it.
15. **The report.** Rewrite `agents/reviews/O234-report.md` whole:
    - its first line in one of the two shapes spec.md allows (S7): the parts not done first, or "Everything in the brief is done";
    - the source of every case program, quoted whole, with its output; write the program again for the cases of this round and of the first build, run it, quote both (S6);
    - the time case's input as given (P5);
    - each changed line of `tests/checks/tree/layer-rows.ts` and the other check files with its before and after (P6);
    - the count of related test files with the command that gives it (P7);
    - the before/after lines B4 names: the Views catalogue headings with no glyph, the empty words of Pending, Running and Finished and the Log section's hint, the count on Settings' section strips, the days box writing at Enter where a Settings row waits for Save (the report's words "as Settings does" corrected to what is the same: the option's rules and the file the value in force comes from);
    - the before/after of this round's visible changes (items 2, 3, 5 to 9).

## Paths this round writes

The brief's paths, and:
- `src/lib/server/machine/hpc/files/remote.ts`, `src/lib/server/machine/hpc/files/route.ts`
- `src/lib/server/machine/hpc/ssh.ts`
- `src/lib/data/helpers/run/byte-sink.ts` (deleted)
- `src/lib/state/sources/fs-parts/cluster-files.svelte.ts`
- `src/lib/views/system/machine/hpc/jobs/Jobs.svelte`, `Finished.svelte`, `Shown.svelte`
- `src/lib/views/boards/collection/Collection.svelte`
- `src/lib/views/boards/focus/CommandCenterView.svelte`, `command-lines.ts`, and the callers of `commandLists`
- `src/lib/state/boards/focus/fix.ts`
- `config/text/views/boards/focus.yml`, `config/text/views/system/machine/hpc.yml`
- `tests/routes/machine/hpc-files.test.ts`, and a new test file for `writeCommand` beside it if the builder keeps it apart
- `tests/checks/tree/layer-rows.ts`
- `src/lib/data/shapes/hub-keys.ts`, `config/options/layout.yml`, `src/lib/data/sources/config/sections/command-center.ts`, `docs/templates.md`, `tests/checks/config/config-folder.test.ts` and the other tests that name `command_center` as a hub key
- `.scratch/migration/agents/reviews/O234-report.md`

## Verify before you report

From the worktree, under `nice -n 10`, after the last change: the checks of the brief's "Verify before you report" over every file the step changes, `npm run check`, the unused-exports compare against `../migration-O234-base/unused-exports.txt`, `npx vitest run tests/checks/ --testTimeout 0 --hookTimeout 0 --maxWorkers 2`, and the test files that import a changed module with `--maxWorkers 2`. Never `npm run test:quick`; the plan's whole verify list runs once, at landing on main. No process of this worktree is left running when you report.
