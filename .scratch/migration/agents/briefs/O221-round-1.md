# O221, repair round 1

The findings of the review `.scratch/migration/agents/reviews/O221-refuter.md`, each with its ruling. All of them are inside the step's part. The brief, its cases ruling `O221-cases.md` and the rules file still hold. Fix each one, run the checks named below, and rewrite the report `.scratch/migration/agents/reviews/O221-report.md` in place so it describes the step as it now stands, with a section "Repair round 1" that lists each finding and what closed it.

1. **P1.** Rerun both case-run programs after this round's changes, in the form the report gives:
   - the program for cases 11 to 16, with its vitest config;
   - the program for case 15.

   Quote the source of each program in full in the report, with the command and its output, as `agents/spec.md` asks for a case-run program. Delete the programs and their scratch folders afterwards.

2. **P2.** `statusIn` (`src/lib/server/git/deposit/deposit-git.ts`, the `git status` it runs on both paths: through `at.git` and through `spawn`) adds `--no-optional-locks` after `-C <dir>`, as `src/lib/server/core/git/run.ts` does for every other read. Then a run of the checks writes no lock and no index in a mirror.
   - Before writing the sentence below, check by a case-run program that `git status` without the flag can rewrite a repository's `.git/index`, and that with the flag it does not. Quote the run. A run that shows it false is handed back with the run, and the sentence is not written.
   - Write the reason in one clause beside the argument.
   - Keep `deposit-git.ts`'s head comment true: it says the checks never write the mirror's own index.
   - The deposit tests that run `statusIn` must pass: `tests/server/git/deposit/deposit-rows.test.ts`, `tests/server/git/deposit/deposit-compare.test.ts`, `tests/server/git/deposit/compare/checks.test.ts`, and any other file `grep -rln statusIn tests` names.

3. **St1.** One stepped clock, not two. The clock lives in `tests/fixtures/doubles.ts` as `steppedClock`, and `tests/server/machine/runs/lint/lint-fixture.ts` no longer defines one: its users (`tests/server/machine/runs/lint/eslint-life.test.ts` and any other file `grep -rn steppedClock tests` names) import it from the doubles.
   - The one clock runs the timers a move reaches in the order they fall due, each seeing the time at its own due time.
   - It offers what both users need, under one name each: `advance`, the count of timers still set (one name for both, chosen by you and used by both), and `armed(ms)` from the lint copy.
   - Run `eslint-life.test.ts` and `checks.test.ts` after the change. They must pass.
   - Should `eslint-life.test.ts` depend on the lint copy's other order (insertion order, the time at the end of the move), hand that back with the run, rather than changing what that test asserts.
   - Quote in the report the grep for the name, run before the merge, as `agents/spec.md` asks before a helper is written.
   - Paths widened: `tests/server/machine/runs/lint/lint-fixture.ts` and `tests/server/machine/runs/lint/eslint-life.test.ts`.

4. **St2.** In `src/lib/server/root/watch/git.ts`, rewrap the head comment's paragraph on the `files` window (lines 56 to 75) as one whole paragraph at 100 columns, with no short line inside it.

5. **St3.** Rewrite the head comment of `src/lib/data/helpers/files/paths.ts` so it names every function of the file that the server reads, and where: run `grep -rn "helpers/files/paths" src/lib/server` and read each import. Quote that grep in the report.

6. **St4.** Add to the report:
   - the history-word grep of the added comment lines and test titles (`agents/spec.md`);
   - the reuse grep (item 3);
   - how many times the last round of checks and any whole-suite command ran;
   - that `tests/server/git/deposit/compare/checks.test.ts` is a `@module-tag slow` file, which `npm test` leaves out, if it is one: quote the line that says so.

7. **St5.** The report names the clash: the brief's item 9 asked for `git grep`, and `agents/spec.md` limits a builder to `git status`, `git diff` and `git show`. Run no `git grep` again; use `grep -rn` instead.

8. **B1.** The report's before-and-after states, with the view, the state and what is seen:
   - Every git-route action on a watched root (a Stage, Commit, Pull or Discard in the hub's Repositories view) and each automatic fetch of that root sends a whole-root message. About 3 s later it runs the checks of every made deposit under that root, and Fetch All on the DEPOSITS header turns during that run.
   - A Take into Code Folder, or a Discard in a deposit's Changes, gives a second check of the project, about 3 s after the one the deposit route runs.

   This is the behaviour the brief's decision 3 chose; it is stated, not changed.

Checks after the last change, quoted in the report:
- the brief's verify items 1 to 6 and 8 over every file the step now changes;
- verify item 4 widened by the cases ruling, plus `tests/server/machine/runs/lint/eslint-life.test.ts`;
- item 7 again if a module of the diagrams changed.

Paths this round writes, besides the brief's and the cases ruling's: `tests/server/machine/runs/lint/lint-fixture.ts`, `tests/server/machine/runs/lint/eslint-life.test.ts` and the report.
