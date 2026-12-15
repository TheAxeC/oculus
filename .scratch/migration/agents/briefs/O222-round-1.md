# O222, repair round 1

The findings of the review `.scratch/migration/agents/reviews/O222-refuter.md`, each with its ruling. The two sent here are inside the step's part. The brief and the rules file still hold. Fix each one, run the checks named below, and rewrite the report `.scratch/migration/agents/reviews/O222-report.md` in place so it describes the step as it now stands, with a section "Repair round 1" that lists each finding and what closed it.

1. **St 3.1.** Two comments still say every record that owns a change draws a row, which is false for a record marked `own`.
   - `src/lib/state/sources/repositories/changes/owner-rows.ts`, head comment lines 4-8: reword "under it a row per record that owns a change, and under each record its files" so it names the records that draw a row (a project or an entry) and leaves the loose files to the clause after it. Rewrap the paragraph at 100 columns, with no short line inside it.
   - `src/lib/views/shared/changes/groups/GroupList.svelte` lines 61-65: reword "draw their rows under a row per kind of record and a row per record (state/sources/repositories/changes/owner-rows.ts), each drawn by FolderRow.svelte with its count and its controls over its paths" so it says the rows are drawn under a row per kind and a row per project or entry, the kind's loose files (the paths no record holds, a collection's data file, a feed's file) directly under the kind, and that the kind and record rows are drawn by FolderRow.svelte. Rewrap the paragraph at 100 columns.
   - Grep each changed sentence's words across `src/lib/views/shared/changes` and `src/lib/state/sources/repositories` for another comment that says "a row per record" or the same, and list each hit in the report as still true or rewritten.
   - Paths widened: `src/lib/views/shared/changes/groups/GroupList.svelte` lines 56-66.

2. **B 4.1.** The report's "Before and after, for the look" leaves out that the data file's controls change. Add to that section, for states 1 and 3 in List mode, the controls before and after, read from the code (`src/lib/views/shared/changes/groups/FolderRow.svelte`, the file row's component and `change-menu.ts`), each with its file and line:
   - before: the record row `education.yml` with its count, its hover Stage, Unstage and Discard over its paths, its menu, and the Discard question naming the record and its count;
   - after: only the file row's hover controls and menu act on the data file, with every item that menu holds (Add to .gitignore among them), and the Discard question naming the file;
   - and what the kind row's controls act on, before and after (its paths, which include the loose file).

Not sent, with the ruling:

- **Spec 1.1** (the brief's command `ls -d ~/workspace/*/.oculus/data` prints the hub's own folder, where the brief said it prints nothing): the orchestrator's error in the brief, corrected there at landing; the one-hub conclusion stands, as the review found.
- **Spec 1.2** (`sed -i ''` on the case-run program): the edit touched only the deleted case-run program, whose final source the report quotes and whose output the reviewer reproduced from that source; nothing in the diff comes from it. No action. In this round, edit no file with `sed -i` or any other script: use the editor's edit tool.

## Checks, from the worktree root

1. `nice -n 10 npx vitest run --maxWorkers 4 tests/state/sources/repositories/changes/owner-rows.test.ts tests/views/sources/repositories/owner-records.test.ts`: every test passes.
2. `npx prettier --check src/lib/state/sources/repositories/changes/owners.ts src/lib/state/sources/repositories/changes/owner-rows.ts src/lib/views/shared/changes/groups/GroupList.svelte`: "All matched files use Prettier code style!".
3. `npx eslint src/lib/state/sources/repositories/changes/owners.ts src/lib/state/sources/repositories/changes/owner-rows.ts src/lib/views/shared/changes/groups/GroupList.svelte`: no output, exit 0.
4. `LC_ALL=C perl -ne 'print "$ARGV:$.:$_" if /[^\x20-\x7E\n]/; close ARGV if eof' src/lib/state/sources/repositories/changes/owners.ts src/lib/state/sources/repositories/changes/owner-rows.ts src/lib/views/shared/changes/groups/GroupList.svelte .scratch/migration/agents/reviews/O222-report.md`: prints nothing.
5. `nice -n 10 npx vitest run tests/checks/source/comment-width.test.ts tests/checks/tree/size.test.ts`: passes.
6. `npm run check`: `0 ERRORS 0 WARNINGS`.
7. The history-word grep of `agents/spec.md` over the comment lines this round changed.

Name each file path as its own argument; a shell variable holding two paths is not split by zsh.
