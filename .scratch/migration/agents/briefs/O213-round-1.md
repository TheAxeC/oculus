# O213, repair round 1

The review is `.scratch/migration/agents/reviews/O213-refuter.md` (copied into your worktree at the same path). The brief `agents/briefs/O213.md` and `agents/spec.md` govern this round unchanged. Each item below is a ruling: build it, then report it. The path list of the brief is widened to the files each item names.

Every edit is made with the Edit and Write tools. No program changes a file: no inline `python3`, `perl`, `sed -i`, `awk`, heredoc redirect or script file. A case-run program you need to check a case is written in the session's scratch folder, its source and its output quoted in the report, and it writes no file of the worktree.

1. **The commit in quotes when the same hash is held unquoted** (Spec 1). `setFields` (`src/lib/server/core/files/yaml/yaml-edit.ts:549-550`) skips a field whose value reads the same as the held one, so a `project.yml` holding `commit: <the full hash>` unquoted keeps it unquoted after Set, against screen list item 7. A field `quoted` names is written also when its held node is not a double-quoted scalar, whatever its value. Add the G164 row "a manifest holding the same full hash unquoted: written double quoted" to `tests/server/git/deposit/reproduced.test.ts`, its first run on the code before this item quoted as a failure (run it in your worktree before the change to `yaml-edit.ts`).

2. **The first line of the message** (Behaviour 1). The dialog's detail is built from git's subject (`%s`), which joins the lines of a first paragraph with spaces, so a three-line message with no blank line shows all three. Screen list item 6 asks for the first line of the message. Build the detail from the commit's full message, cut at its first line break, on both paths: the graph's commit (which carries `message`) and Set HEAD on a row (read the HEAD commit's message from what the page already holds for the mirror; if it holds only the subject there, read the message the way the graph reads it, never a new route). Quote a case run of a three-line message with no blank line, both paths.

3. **A help sentence the change makes false** (Standards 1). `config/options/behavior.yml`, the `deposit.shown_statuses` help ("A project shows when its status is ticked, ..."): Show now also narrows by Needs attention, the slices and the facets of the project boards. Carry that into the sentence; no other line of the file changes beyond the brief's line 95.

4. **Exports with no importer** (Standards 2). Make local, or remove the `export` of: `ReproducedFields` (`deposit-reproduced.ts`), `DepositShow` (`deposit-show.svelte.ts`), `HeldCommit` (`compare/reproduction.ts`), each where nothing outside its file imports it (`grep -rn` quoted).

5. **The list's head comment** (Standards 3). `DepositList.svelte`'s head comment says Set HEAD as Reproduced Commit is disabled while the mirror is on no commit; it is also disabled while a deposit-route write is in flight. Say both.

6. **The programs of the first build** (Spec 3, the standing ruling "Unapproved builder scripts"). List in the report every command of your first build that wrote or changed a file of the worktree other than through the Edit and Write tools (the `owners.ts` replace script, and any other), each with the files it changed. The orchestrator reads those hunks.

7. **The case-run program of the commit menu** (Spec 4). Quote its source and its output, run again in this round from the scratch folder, with facts in which HEAD does not contain the commit so Cherry Pick shows.

8. **The report's missing statements** (Spec 5, Proof 1). State in the report: what Set does when its dialog is answered while a deposit-route write of the tab is in flight (the asynchronous path, read from the code, with `file:line`), and that `tests/server/git/deposit/compare/checks.test.ts` changed only its import of `writeCommit`, its cases unchanged, with why it was not run on the unchanged tree.

Verify as the brief's "Verify before you report" says, over the files this round changes: the tests of the entries whose code changed (G164's test with every row, G156's `checks.test.ts`, the writer's tests `tests/server/edit/writes.test.ts` and `tests/server/edit/lines.test.ts`), each with `npx vitest run <file>` (`--testTimeout 20000` for a slow file), then `npm run check`, prettier, eslint and the ASCII check over the changed files, `npm run diagrams`. Never `npm run test:quick`.

Report: append a section "Repair round 1" to `.scratch/migration/agents/reviews/O213-report.md` in your worktree: the first line anything NOT done or "Everything in the round is done"; per item what changed with `file:line`, its run quoted; the DONE / NOT DONE table of the checks with their output; every visible change with its before and after. Your final message is that section.
