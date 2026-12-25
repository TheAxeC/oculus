# O243, repair round 1

You work in the worktree `.agents/worktrees/migration-O243`, under the rules file and the brief `O243.md`, which stand except where a ruling below changes an item. The review is `.scratch/migration/agents/reviews/O243-refuter.md`. Before any change, run each case C22 to C27 on the tree as it stands and note the result.

## The rulings

1. **Spec 1, which of two reads stands (changes item 4).** `later` compares the last write first, whatever the inodes: the read of the later last write stands; at one last write, of one inode the one that read further, and mine on a tie or for two inodes. A longer read with an older last write is of a file that has shrunk since, and a shorter read of the right state costs one more fold of what was appended, where a longer one of a state that is gone gives a wrong record.
   - Another server's entry that says it read further than its transcript now is (a session entry's `size` or `offset`, a subagent's `usage.offset`, against the size of the file at that moment) is not joined at all, whatever its last write: the file was cut or put back since, a restore that keeps an old last write included. This thread's entry is written over it.
   - `laterAgent` picks its usage by the same `later`, so a usage always carries the last write of the file it was read from: a read that starts at zero on another inode or a shrunk file has it too, where `fresh` gives 0 today.
   - `holdFolded` keeps its rule on `from`.
   - The rows of `entries.test.ts` and `scan-thread.test.ts` that plant another server's longer read plant a later last write with it, and a transcript as long as the entry says, and assert what they assert today. The report quotes each such edit.
2. **Spec 2, a subagent's transcript that cannot be read, and one that ends inside a line.** A scan puts a subagent's entry only when it read something, or when the entry in place is of another file or of a longer one.
   - A transcript that is there and cannot be opened keeps its entry as it is, in memory and on disk. The scan answers what was read of it before: its tokens, cost, model and files from the entry. Its latest record's stamp stays unknown for that scan, as today.
   - A transcript whose last line is still being written, with nothing whole after the offset, is read again at the next scan and its entry is not put. Today such a file is put at every scan: `of` of `createAgentUsages`, called three times on an unchanged file with half a line at its end, puts three times.
   - `AgentEntries.drop` is called only for a transcript that is gone, by the test of ruling 3.
3. **Spec 3, what gone means.** A transcript is gone only when the disk says no such name is there. `exists` in `src/lib/server/core/git/run.ts` is that test (its comment says which codes); `dropGone` and the drops of ruling 2 use it. A transcript in a folder that may not be entered keeps its entry and its file.
4. **Proof 1.** The test of C9 has the thread that scans the session's own store make the save, so the scan drops the subagent's entry from its memory before its file is removed. The entry of another version keeps its row, by a second thread or a second row where one cannot show both.
5. **Standards 1, the reach (changes item 3).** The reach's file is written with the flush, by `writeJsonAtomic`: it is one small file, written only when it changes, and no transcript can give it back. The entries stay unflushed. The comments of `core/json.ts` and of `cache.ts` then say what is true of each.

## Cases

- C22 (test, G173). Two threads over one folder: both hold a transcript, it grows and only the second scans, it is cut back in place and the first scans, then it grows past the old length with other lines and the first scans. The first thread, its file and a new thread answer the lines the transcript holds. The same for a subagent's transcript and its tokens.
- C23. As C22, with the cut file given its old last write (a restore in place): the same answers.
- C24. A cached subagent's transcript grows and may not be read: three scans write no file, the entry's file is as it was, the record still gives the tokens read before. Once it can be read, it is read from its offset.
- C25 (test, G173, in the row of C2). A store with a subagent's transcript that ends inside a line: a scan over nothing that changed writes no file.
- C26. A store's folder may not be entered for one scan: every entry's file is there after it, and the next scan reads no transcript from zero.
- C27. A random interleaving of threads over one folder, two of one version and one of another, with appends, files replaced, files cut in place, removals and restarts, for about a minute: 0 records that differ from a read of the transcript from zero.

## Paths

Those of the brief, with nothing new but the import of `core/git/run.ts`. When a check of the tree refuses that import, move `exists` where both may read it, carry its callers, and name it in the report.

## Verify and report

- Rerun every case of the brief a ruling touches (C2, C3, C6, C9, C16, C20, C21 and C24 to C27), and every check of "Verify before you report" once after the last change. In check 2 the files of `tests/checks/` that only run out of time are run again alone, as the brief says.
- Check 10 again on this tree, beside the numbers of the first report.
- Add a section "Repair round 1" to `.scratch/migration/agents/reviews/O243-report.md`: anything not done first, then one row per ruling and case with its run before and after, the edited assertions with before and after, the lines the checks print, the files changed, and the texts for G173 and the new entry where a name changed. Correct each earlier sentence of the report the round makes false.
