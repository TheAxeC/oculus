# O221 refutation report

Usage: a5483fec496e07f0a, claude-opus-5-5, 256341 tokens, 70 tool uses, 13m 1s

Nothing in the worktree or the ledger was changed by the reviewer.

## 1. Verification lines

Run from `.agents/worktrees/migration-O221` after the builder's last change, over the 23 files `git diff 5c9383016 --name-only` lists (without `docs/diagrams` and the deleted `files-named.ts`) plus `DepositTools.svelte`.

- Item 1, prettier and eslint: "All matched files use Prettier code style!", prettier exit 0, eslint exit 0.
- Item 2, the ASCII gate: no output, exit 0.
- Item 3, `nice -n 10 npm run check`: `COMPLETED 4801 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`.
- Item 4, the 12 files of the brief and the 3 of the ruling: `Test Files 4 failed | 11 passed (15)`, `Tests 6 failed | 124 passed | 2 skipped (132)`, all 6 "Test timed out in 5000ms." (catalog-file-keys, history, two of deposit-rows, two of checks.test.ts). Rerun of those 4 files with `--testTimeout=60000`: `Test Files 4 passed (4)`, `Tests 24 passed (24)`. `sh utils/tree/folder-check.sh`: no output, exit 0.
- Item 5, the 52 files, `--testTimeout=60000`: `Test Files 52 passed (52)`, `Tests 534 passed (534)`. Nine more files reaching a changed module through a fixture: `Test Files 9 passed (9)`, `Tests 107 passed (107)`.
- Item 6: 330 lines, the same as the base; `diff` exit 0.
- Item 7: `npm run diagrams` not run (it writes); `tests/checks/diagrams/diagrams.test.ts` with `--testTimeout=60000`: `Test Files 1 passed (1)`, `Tests 47 passed (47)`.
- Item 8: every hit of the brief's grep read; `files-named\|answers/files` and `show_title` greps exit 1.
- Others: `"=v"` only at `glyphs.yml:188`; `src/lib/data/helpers/files` holds 10; Deposits.svelte 511, DepositList.svelte 243, DepositTools.svelte 100, checks.ts 599, git.ts 845, checks.test.ts 870, doubles.ts 158; `size-allow.txt` names none of them.

## 2. Verdicts on the items

1 to 15: holds (evidence: checks.ts:552-564, 471-473, 540-545, 591-597; paths.ts:285-362 identical to the base files-named.ts; Deposits.svelte:283-292, 387-409; DepositList.svelte:178-188; DepositTools.svelte:58-100; MenuOpener.svelte:87, 104; glyphs.yml:187-188, icons.yml:186-187; TreeItem.svelte:26-28, TreeSection.svelte:42-44). Item 6 holds with finding St3 on its head comment. The ruling's items: `inObjectStore` in `heard` holds (git.ts:218-226, 521-531); the clock in doubles.ts holds with finding St1.

## 3. Verdicts on the cases

- 1 to 10: met (checks.test.ts:853-869, its failure on the unchanged tree quoted at report lines 25-156; rerun passes).
- 11 to 16: partial (P1; 15 also P2): met by reading, the quoted case-run outputs not reproducible.
- 17: met by reading `foldersNamedUnder`.
- 18 to 27: met by reading; the look must settle each: 18 the overflow at 285 px; 19 full strength open and folded; 20 the menu's items; 21 the sentence inside the tree group with no row look or focus stop; 22 Reopen as a button and in `...`; 23 nothing guarantees the 200 px case by reading; 24 by reading; 25 Fetch All turning after a save; 26 tab order, no stops from a deposit row, a press on a head control does not fold the section; 27 the real save on 8790.

## 4. Findings

### Spec

none

### Proof

- P1. O221-report.md lines 185-192 and 244-249: the case-run programs `.agents/scratch/cases.run.ts` (with `vitest.cases.config.ts`) and `.agents/scratch/case15.ts` are not quoted in source, against spec.md:68. Failure scenario: the evidence for cases 11 to 16 cannot be rerun.
- P2. O221-report.md lines 284-290: the reading of case 15 misses a write. `statusIn` (deposit-git.ts:391) spawns `git -C <mirror> status` without `--no-optional-locks`, which `core/git/run.ts:249-254` adds to every other read so "a status refresh never writes .git/index.lock". A run can rewrite a mirror's `.git/index`, whose event `inObjectStore` does not drop. Failure scenario: a root holding more than 64 made mirrors refreshing their index in one window gives a whole-root message and the checks loop. With 21 mirrors a window holds about 22 folders, so not today. Whether git rewrites the index here is not verified; deposit-git.ts:44-46 makes the same assumption.

### Standards

- St1. tests/fixtures/doubles.ts:71-116 adds a second `steppedClock`; `tests/server/machine/runs/lint/lint-fixture.ts:64` already exports one (used by eslint-life.test.ts:27, 46), with different timer order. spec.md:91 asks for the reuse grep, reuse, and the grep in the report. Failure scenario: the same import name gives two clocks of different timing.
- St2. src/lib/server/root/watch/git.ts:65-67: a 24-column line "// read ran out of time." inside an edited paragraph, against spec.md:45.
- St3. src/lib/data/helpers/files/paths.ts:6-11: "The server reads paths by three of these too" is false; the server also imports `hubFolderIn` (server/content/images.ts:56), `hasHiddenSegment` (server/content/docs.ts:67), `diskPath` (server/machine/lsp/adapters/yaml/hub-keys.ts:35) and `changeUnder` (server/git/git-diffs.ts:30).
- St4. The report lacks: the history-word grep of added comments and test titles (spec.md:44; the reviewer's grep found 7 hits, all time order, no history); the reuse grep (spec.md:91); how many times the last round and any whole-suite command ran (spec.md:26); that the new test sits in a `@module-tag slow` file that `npm test` leaves out (spec.md:59).
- St5. O221-report.md line 320: the builder ran `git grep`, outside spec.md:33; the brief's item 9 asked for it and the clash was not reported.

### Behaviour

- B1. checks.ts:552-564 with git.ts:829-833 and `src/routes/api/(git)/git/+server.ts:43-44`: every git-route action on a watched root (Stage, Commit, Pull, Discard in the hub's Repositories view) and each automatic fetch of it sends a whole-root message, which now runs the checks of every made deposit under the root about 3 s later, Fetch All turning meanwhile; a Take into Code Folder or a Discard in a deposit's Changes gives a second check of the project. The report's before and after does not state these.

## 5. Declined to judge

- `npm run diagrams` not rerun (it writes); its test passes.
- The case-run programs not rerun (P1).
- The builder's first run on the unchanged tree not rerun; its quoted failure agrees with the base checks.ts, which reads only `portfolio`.
- `git grep -n show_title` not run; plain grep instead.
- Cases 18 to 27 are for the look.

## Repair round 1, refuted

Usage: a4cac787279f3e4a2, claude-opus-5-5, 219888 tokens, 49 tool uses, 9m 57s

Nothing in the worktree, the snapshot or the ledger was changed by the reviewer; the case-run programs `locks.ts`, `cases.run.ts` (with `vitest.cases.config.ts`) and `case15.ts` were recreated from the report's quoted source under the worktree's `.agents/scratch/`, run and deleted with their scratch folders.

### Verification lines

- Item 1, over the 26 changed files and `DepositTools.svelte`: "All matched files use Prettier code style!", `prettier exit=0`, `eslint exit=0`.
- Item 2: no output, `ascii exit=0`.
- Item 3: `COMPLETED 4801 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`, `check exit=0`.
- Item 4, 18 files: `Test Files 4 failed | 14 passed (18)`, `Tests 6 failed | 155 passed | 2 skipped (163)`, every failure "Test timed out in 5000ms."; those 4 files with `--testTimeout=60000`: `Test Files 4 passed (4)`, `Tests 24 passed (24)`. `folder-check.sh`: no output, exit 0.
- Item 5, 57 files, `--testTimeout=60000`: `Test Files 57 passed (57)`, `Tests 583 passed (583)`.
- Item 6: 330 lines against the base's 330, `diff exit=0`.
- Item 7: `npm run diagrams` not run (it writes); `diagrams.test.ts`: `Test Files 1 passed (1)`, `Tests 47 passed (47)`.
- Item 8: 173 hits, as the report; `files-named\|show_title` grep exit 1.
- `locks.ts`: without the flag "index rewritten: true", with `--no-optional-locks` "index rewritten: false".
- `cases.run.ts`: every line matches the report (runs at 3000, 3500 and 6000, 9000, 12000; case 17 no run; case 16 run at 27000 with `hub:two: mark undefined verdict none`; `timers left: 0`; `Tests 1 passed (1)`).
- `case15.ts`: 0 messages in start, A, B and C.

### Verdicts

- Items 1 to 15: holds. The cases ruling's items 1 and 3: hold. Round 1: P1, P2, St1, St2 (lines ending at 81 to 85 columns because the next token does not fit), St3, St4, St5 and B1 closed.
- Cases 1 to 17: met (1 to 10 by the test, 11 to 17 by the reproduced runs). Cases 18 to 27: met by reading; the look must settle each as the first run's section says, 23 not guaranteed by reading, 26 also that a press on a head control does not fold the section.

### Findings

- Spec: none.
- Proof: Pr1. O221-report.md lines 5-10 say "Three points" and list four; the `wrap.txt` bullet has no section of its own. Fix at landing.
- Standards: St-a, `tests/fixtures/doubles.ts` edited by an inline `python3` program against spec.md and the brief; disclosed; the diff against the snapshot shows only the intended `armed` hunks, equal to the removed lint copy's; for the record, no repair. St-b, `wrap.txt` written in the session scratchpad against spec.md "Where you work"; disclosed, its deletion not verified; no effect on the diff; for the record. St-c, `eslint-life.test.ts` not run before its import changed; the change is the import only, the test passes on the shared clock and, by reading, depends on no timer order; no repair.
- Behaviour: none.

### Declined to judge

- `npm run diagrams` not rerun; the first run of cases 1 to 10 on the unchanged tree not rerun; the deletion of `wrap.txt`; cases 18 to 27 for the look.

## Closed

- P1, P2, St1, St2, St3, St4, St5, B1: closed in repair round 1 (verified above).
- Pr1: fixed at landing in O221-report.md ("Three points" to "Four points").
- St-a, St-b, St-c: rule breaks for the record, no change to the code; named in the booking.
