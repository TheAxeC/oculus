# Step O243 refuter report (on /Users/axelfaes/workspace/oculus/.agents/worktrees/migration-O243, base 8c2b2d8c6)

Five findings. Spec 1 is the one that matters: with two servers open, a transcript that shrinks can leave a wrong session record in memory and on disk. The unchanged tree gets that case right. The cause is the brief's own item 4 (`later` "as today"), so the fix also touches the brief.

## Verification (rerun by the reviewer)

```
1. npm run diagrams: exit 0; md5 of docs/diagrams/* equal before and after
2a. vitest, first list (--tagsFilter '!slow'): exit 1
    Test Files  7 failed | 132 passed | 49 skipped (188)
    Tests  12 failed | 1865 passed | 603 skipped (2480)
    every error printed is "Error: Test timed out in 5000ms."; all seven files are in tests/checks/
    (diagrams, augments, cycles, order, catalog-file-keys, history, keys)
    the seven files alone, --testTimeout 180000 --hookTimeout 180000: exit 0
    Test Files  7 passed (7) | Tests  94 passed (94)
2b. vitest, second list: exit 0; Test Files  6 passed (6) | Tests  57 passed (57)
3. prettier over the changed files: All matched files use Prettier code style!
4. eslint over the changed .ts files: exit 0, no output
5. npm run check: COMPLETED 5030 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
6. ASCII scan over the changed files: nothing printed
7. sh utils/unused-exports.sh | wc -l: 322, none in sessions/cache or writeJsonUnflushed
8. sh utils/tree/folder-check.sh: exit 0
9. grep transcript-cache.json: docs/data-map.md:217 alone (the orchestrator's line)
10. my own load program: 300 sessions, 1500 subagents, two runs per tree
    ten scans, one line added before each:
      unchanged tree 10 files, 298.634 MB; this tree 10 files, 28.058 MB
    time of each of those scans: 147 to 214 ms against 101 to 218 ms
    scan with nothing changed: 122 to 185 ms against 118 to 165 ms
    first scan over no cache: 1079 and 1084 ms against 2860 and 2697 ms (1801 files)
    first scan of a new thread over the cache: 203 and 176 ms against 773 and 627 ms
git status --short: the same before and after the review
```

My own programs over scratch stores, all removed:

```
C17 blocked: 2 records, the other file written; after the folder is gone the file is written
C18 an entry's file with mode 000 is there after a load; empty file removed, {} and null left
C19 records 1; left: the entry, the reach, notes.json.123
C20 back, same: true; {"claude":"a week"} reads as none
C21 held scan, file scan, 0 files written
a subagent's transcript removed, same thread, its session kept: its file goes, the session's stays
pass over a 40 MB file that mid-fold grows, is replaced, shrinks, goes away: the right record each time
watcher (liveness 0, rescanEvery 0), whole in 852 to 1450 ms with 2 or 3 scans, for:
  no folder; no parent; folder removed; removed and made again; parent removed;
  a file replaced by a folder; a link to a folder
  in all seven: 0 scans after the row came whole, 0 for a write while nothing folds
20 watchers closed while the folder was removed and made again: 0 watch handles left
random interleaving of three threads (two of one version, one of another) with appends, replaced
  files, removals, half-cut cache files, the folder removed and thread restarts:
  161 rounds, 5160 scans, 0 wrong records, 0 files left over
the same with transcripts that shrink in place: 2 and 6 wrong records in 137 and 136 rounds (Spec 1)
```

## Verdicts

Items:

- 1: holds, `entryName`, `reachFile`, `writeEntry`; C1 and C11.
- 2: partial, Spec 2 (a scan that changed nothing writes a file when a subagent's transcript cannot be read). Otherwise C1 to C4 and C21.
- 3: holds, `writeJsonUnflushed`; the reason beside it is false for the reach file, Standards 1.
- 4: violated in effect, Spec 1. Its letter is built: `later` and `laterAgent` are unchanged, and the join drops a newer read of a shrunk file.
- 5: holds, `readEntry`, `holdCache`, my runs of C18, C19 and C20.
- 6: partial, Spec 2 and Spec 3.
- 7: holds, C12, C17, C20.
- 8: holds, by grep over src, docs and tests. The one false comment is Standards 1, on another subject.
- 9: holds, my watcher runs.
- 10: holds, `placed` in `private.ts` and the C14 row.
- 11: holds, by grep and reading.
- 12: holds. `READER_FILES` names `cache/cache.ts`, whose import of `./folder.ts` is matched by `IMPORTED` and lies in a reader folder.

Cases:

- C1 to C8: met, the tests read and passing.
- C9: partial, Proof 1.
- C10, C11, C12: met, the tests.
- C13: met, my watcher runs above.
- C14: met, the `closedToApps` row.
- C15: met, each edited assertion read against the base; each asserts what it asserted.
- C16: met, the test and the interleaving run.
- C17 to C21: met, my runs above.

## 1. Spec

**Spec 1**
- Place: `src/lib/server/sessions/cache/cache.ts:534`, with `later` at 373-377 and `joinTheirs` at 562-567.
- Hunk: "if (theirs.state === 'entry' && joinTheirs(held, theirs.says)) {" and "return mine.offset >= theirs.offset ? mine : theirs;".
- What is wrong:
  - A scan that has just read a transcript to its present end loses to the other server's entry when that one has a larger offset under the same inode. That is what a file cut short in place gives.
  - The stale entry replaces the fresh one in memory, stays on disk, and the path leaves `unsaved`.
  - In the unchanged tree `save` laid the scan's `fresh` entries over the join, so the scan's own read always stood.
- Failure scenario (run on both trees):
  - App and dev server hold session `a` ("one"). "two" is appended and only the dev server scans.
  - The file is cut back in place to "one" and the app scans. Then "TWO" and "three" are appended, and the app scans.

```
unchanged tree: app, next scan and a new thread after a restart all answer ["one","TWO","three"]
this tree:      app, next scan and a new thread after a restart all answer ["one","two","three"]
the transcript: "one","TWO","three"
```

- The wrong record stays until the transcript shrinks, is replaced, or the reader's version changes. If the file has not grown past the old size by the app's next scan, it corrects itself with one more fold.
- `holdFolded` already guards the pass against a longer stale entry (report, judgment call 5); the join has no such guard.
- For one inode, a longer read with an older last write than a shorter one says the file shrank, so the shorter read should stand. The entries already hold what that comparison needs (`inode`, `mtime`, `offset`).
- Verdict: item 4 violated in effect. The brief's words "by the rules `later` and `laterAgent` have today" need the same correction.

**Spec 2**
- Place: `src/lib/server/sessions/cache/cache.ts:293-300`.
- Hunk: "put: (entry) => { held.agents.set(entry.path, entry); held.unsaved.add(entry.path); }, drop: (path) => { held.agents.delete(path); held.unsaved.delete(path); }".
- What is wrong:
  - For a background subagent's transcript that is there and cannot be opened, `stamps.of` drops the entry. `usages.of` then puts an empty read back in the same scan, since `foldFrom` answers 0 for a file it cannot open.
  - So each scan writes that file though nothing changed, and the good entry is overwritten.
  - Item 6 says such a transcript "keeps its file", and item 2 says a scan that changed nothing writes nothing.
- Failure scenario (run): a cached subagent entry with 300 tokens at offset 191. The transcript grows and gets mode 000. Three scans with nothing changed write 1, 1 and 1 file, and the entry becomes `"offset":0,"model":null,"tokens":0`.
- The unchanged tree rewrote its whole cache at each such scan too, so this is a case the step was to end and did not. It causes no loop of scans: 5 scans during a long pass against 6 on the unchanged tree.
- The report's line `cached, unreadable, gone: true true false` shows only that the file exists.
- Verdict: items 2 and 6 partial.

**Spec 3** (small)
- Place: `src/lib/server/sessions/cache/cache.ts:486`.
- Hunk: "if (existsSync(path)) continue;".
- What is wrong: `existsSync` answers false for every error, a folder that may not be entered included. A transcript that is there but cannot be looked at counts as gone, and its entry's file is removed. Item 6 removes only what "is gone from the disk".
- Failure scenario (run): the store's project folder gets mode 000 for one scan, and the entry's file is removed. Once the folder is readable again the transcript is folded from zero and written again. No session is lost; the cost is the second read.
- By reading, the unchanged tree used the same test for its entries.
- Verdict: item 6 partial.

## 2. Proof

**Proof 1**
- Place: `tests/server/sessions/cache/entries.test.ts:264-271`.
- Hunk: "const elsewhere = thread({ ...ask, stores: store().ask.stores });" and "for (const one of [gone, other, own]) rmSync(one); elsewhere.scan();".
- What is wrong:
  - The thread that saves scans an empty store, so it never asks for the subagent's transcript and `AgentEntries.drop` never runs. The subagent's entry is still in `held.agents` at the save.
  - Item 6 names the other state: "one of a subagent's transcript that a scan dropped from its memory (`AgentEntries.drop`) because it was gone".
- Failure scenario: a later change makes the removal walk only the held entries. In the app the scan drops the subagent first, so its file stays for good, and this test still passes.
- The code is right today: my run with one thread over the session's own store removed the file.
- Verdict: C9 partial.

## 3. Standards

**Standards 1**
- Place: `src/lib/server/core/json.ts:14-16`, and the doc of `writeJsonUnflushed` at 93-98.
- Hunk: "The transcript cache alone is written with no flush (`writeJsonUnflushed`), since a power cut costs it nothing but a second read of a transcript."
- What is wrong:
  - The sentence is false for `oculus-scan-reach.json`, which `writeReach` writes the same way. No transcript holds the reach, so a damaged reach file cannot be read back from one.
  - Rule: spec.md, "The working rules", a sentence in a head comment that the change makes false is a defect of the change.
- Failure scenario:
  - A power cut leaves the reach file empty. My load over an empty reach file gave `{"claude":null,"codex":null,"archived":false}`, and the next scan wrote the window's own reach over it.
  - Every older session a page had loaded, and the archived ones, leave the list after the restart until the reader asks for them again.
  - The unchanged tree flushed the file that held the reach. The report does not name this loss.
- The reach is one small file, written only when it changes, so the reason item 3 gives (a flush for each of some two thousand files) does not apply to it. Either it keeps the flush, which changes item 3 of the brief, or both comments say what a power cut costs.

The builder also ran one `git log --oneline`, which spec.md's "Where you work" forbids. The report says so itself; it changed nothing.

## 4. Behaviour

- none beyond the loss of the reach under Standards 1.

## Declined to judge

- The look at the Settings view (the default beside `sessions_cache`): it needs the app, at landing.
- The builder's runs on the unchanged tree before the change: `cases.mts` and the copy of the base are gone. I repeated only the runs quoted above.
- The watcher on Linux and Windows: only macOS is here.
- A full disk during a pass: not run. By reading, each failed write makes and removes a temporary file in the watched folder, which asks for a rescan while the pass folds and stops when it ends.
- Two servers as separate processes: my interleaving ran three threads' caches inside one process, so a write landing between another's read and its rename was not exercised. The brief check accepts that race as today's.
- The real cache under ~/.oculus: no run may read it.
- The three guarded entries and the new row of docs/data-map.md: the orchestrator writes them.

Reviewer usage: ae746bbdefb4f6664, claude-opus-5-6, 282270 tokens, 43 tool uses, 806 s.

## Repair round 1, refuted

Four findings. Spec 1 is the one that matters. A thread that sees a transcript cut back to exactly what it already holds writes nothing, so the other server's longer entry stays on disk. The next thread to start answers lines that are gone. This is not the part of C27 the builder hands back, because a scan did see the file short. For a session the unchanged tree gets it right. An ordinary append does not reach it, nor the handed-back part of C27.

```
1. npm run diagrams: not run, as told. diagrams.test.ts, "are what the source gives now, each file
   byte for byte", passes when run alone (below)
2a. vitest, first list (--tagsFilter '!slow'): exit 1
    Test Files  4 failed | 135 passed | 49 skipped (188)
    Tests  6 failed | 1872 passed | 603 skipped (2481)
    all six errors are "Error: Test timed out in 5000ms."; the files are in tests/checks/:
    diagrams/diagrams, imports/order, source/catalog-file-keys, source/history
    those four alone, --testTimeout 180000 --hookTimeout 180000:
    Test Files  4 passed (4) | Tests  67 passed (67)
2b. vitest, second list: exit 0; Tests  57 passed (57)
3. prettier over the changed files: All matched files use Prettier code style!
4. eslint over the changed .ts files: exit 0, no output
5. npm run check: COMPLETED 5030 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS
6. ASCII scan over the changed .ts files and docs/templates.md: nothing printed
7. sh utils/unused-exports.sh | wc -l: 322
8. sh utils/tree/folder-check.sh: exit 0
9. grep transcript-cache.json: docs/data-map.md:217 alone (the orchestrator's line)
10. my own smaller store, 300 sessions and 300 subagents, ten scans with one line added before each:
      unchanged tree 10 writes, 175.870 MB, 42 to 51 ms; this tree 10 files, 0.585 MB, 17 to 22 ms
git status --short: the same before and after the review
```

My own programs over scratch stores, all removed:

```
C24, background and foreground: 0, 0, 0 files written; 300 tokens each; 600 once it may be read
C25: 0, 0, 0 written; the half-written transcript is opened at each scan, as ruling 2 says
C26: 0 files changed while the folder is closed, 0 written after
C17 the other file written while blocked, the blocked one after; C18 there; C19 notes.json.123 alone left
C20 back, same: true; {"claude":"a week"} reads as none
flushes: 1 in a first scan (the reach), 0 in a scan that writes one entry
subagent's transcript, background and foreground:
  replaced and unreadable, emptied and unreadable, cut and unreadable: 0 written, 600 tokens kept;
    once readable 1000, none and 300, as the transcript, by a new thread too
  emptied and readable: 1, 0, 0 written, no tokens
three threads (two of one version, one of another), four appends to a session and its subagent:
  files written per scan 2, 0, 2, 0, 0, 0 each time
a last write in the future, then put back: 1 write in the next eight scans, then the right tokens
a 22 MB file changed while two passes fold it (nothing, grows, cut, cut with the old last write,
  replaced, gone): the right record in both threads and a new one, 0 writes afterwards
random interleaving, three threads of two versions, background and foreground subagents, closed
  files, restarts, each running thread scanning a cut before the file grows, 65 s a run:
  seed 11: 1779 scans, 10090 records, 0 wrong, 0 left over, 0 writes when idle
  seed 11, restarts at any time: 1781 scans, 10065 records, 0 wrong, 0, 0
  seed 77: 1794 scans, 10152 records, 0 wrong, 0, 0
the same with servers that quit and start again later:
  seed 11: 1639 scans, 9270 records, 11 wrong; seed 2026: 1664 scans, 9315 records, 0 wrong
  the wrong ones I read are of a thread that never saw the cut itself, so I do not count them as
  evidence for Spec 1; the runs under Spec 1 are deterministic
```

### Verdicts

Items:

- 1: holds, `entryName`, `reachFile`, `writeEntry`; C1 and C11.
- 2: holds, C24, C25 and the idle scans above.
- 3: holds as ruling 5 changes it; the flush counts above.
- 4: violated in part, Spec 1 and Spec 2.
- 5: holds, C18, C19 and C20 above.
- 6: holds, `exists` in `dropGone` and `dropWhenGone`; C26 above and the C9 test.
- 7: holds, C17 and C20 above, and the C12 test.
- 8: holds, by grep. Line 217 of `docs/data-map.md` is the orchestrator's.
- 9: holds. The round did not change `root/watch/sessions.ts`, `folder.ts` or `changes.ts` (`cmp` with the snapshot). The watcher tests pass, and the first review's watcher runs stand.
- 10: holds, the C14 row.
- 11: holds, by grep and reading.
- 12: holds. The new import of `core/git/run.ts` lies outside the reader folders, so it is not hashed. It decides only what is removed, not what an entry holds.

Rulings of the round:

- 1: partial, Spec 1 and Spec 2. `later`, `readPastEnd` and `fresh` are built as written.
- 2: partial, Spec 3. The rest holds: C24, C25 and the replaced, emptied and cut runs.
- 3: holds.
- 4: holds. The thread over the session's own store drops the subagent before the save, and a second thread covers the entry of another version.
- 5: holds. The comments of `core/json.ts` and `cache.ts` are true.

The first review's findings:

- Spec 1: closed where a thread's own read moved, open in the orders of Spec 1 and Spec 2 below.
- Spec 2, Spec 3, Proof 1 and Standards 1: closed by their causes.

The builder's five judgment calls:

- 1 (the last write moved in memory alone): right for the thread's memory. It is also why the stale file stays on disk (Spec 1), and it leaves out the early return (Spec 2).
- 2 and 3: hold.
- 4 (the order in `settleAgents`): holds for an agent the record names. An agent known only by its meta file is still lost (Spec 3). I found no case the new order makes worse.
- 5: holds.

Cases:

- C1 to C8: met, the tests read and passing.
- C9: met, the edited test.
- C10, C11, C12: met, the tests.
- C13: met by the first review's runs over unchanged files and by `sessions-pass.test.ts`; not run again by me.
- C14, C15, C16: met, the tests.
- C17 to C20: met, my runs.
- C21: met, my pass runs and the report's.
- C22: met in the order it names, for a background and a foreground subagent. The test covers the background one alone (Proof 1).
- C23: met in the order it names, by the report's run and my interleaving, which keeps the old last write in three cuts of ten. Another order fails, Spec 1.
- C24, C25, C26: met, my runs.
- C27: partial, Spec 1, besides the part handed back.

### Findings

**Spec 1** (spec)
- Place: `src/lib/server/sessions/stores/agent-usage.ts:278` and 292, and `src/lib/server/sessions/cache/cache.ts:488`.
- Hunks: "if (goesOn && size === held.offset) return answered(held);", "if (goesOn) held.mtime = mtime;" and "if (sameRead(held.entries.get(entry.path), entry)) continue;".
- What is wrong:
  - A thread corrects the other server's entry on disk only when its own entry changed, since `readPastEnd` runs only in `writeEntry`, for a path in `unsaved`.
  - When the cut leaves the file at what the thread already holds, nothing enters `unsaved`. The entry that reads past the end then stays on disk, though this scan saw the file short.
  - A background subagent escapes this only because its new stamp is put. A foreground one has no stamp.
  - Ruling 1 says such an entry is written over. Ruling 2's wording for when an entry is put does not cover this case, so the fix also touches that ruling.
- Failure scenario (run):
  - Threads A and B hold a transcript. It grows, B alone scans and writes the longer entry, and B's server quits.
  - The file is cut back to what A holds, and A scans. The file grows past the old length with other lines, and a server starts.

```
foreground subagent, cut in place:   disk offset 383 of a 191 byte file after A's scan
  new thread: 2000 tokens, the transcript holds 2100 (the unchanged tree: 2000 too)
the same, then half a line after the cut: new thread 1400 tokens, the transcript holds 1500 (1400 too)
a session put back with its old last write: A's scan writes 0 files, disk offset 318 of 159 bytes
  this tree, new thread: ["one","two","three"]; the transcript: "one","TWO","three"
  unchanged tree, new thread: ["one","TWO","three"]; A's scan wrote the cache there
```

- The wrong entry stays until the transcript shrinks, is replaced, or the reader's version changes.
- Verdict: item 4 violated in part, ruling 1 partial, C27 partial.

**Spec 2** (spec, small)
- Place: `src/lib/server/sessions/stores/agent-usage.ts:278`.
- Hunk: "if (goesOn && size === held.offset) return answered(held);".
- What is wrong:
  - This return comes before line 292, so a usage whose file was cut back to exactly its offset keeps the old last write, while its stamp takes the new one.
  - Judgment call 1 gives the reason the last write must move ("an earlier read another server wrote is not taken for a later one"). That reason holds here too.
- Failure scenario (run, with one scan split into its reads and its save):
  - A holds 191 bytes of a background subagent's transcript, and B wrote a read of 383. The file is cut to 191 bytes and A reads it.
  - Before A's save, the file grows past 383 with other lines. `readPastEnd` then answers false and `later` picks B's usage.

```
held after the save 383, on disk 383, of 191 read
A next scan 2000, new thread 2000, right 2100
```

- The window is one scan's length. Giving the usage the new last write ahead of this return closes it.
- Verdict: item 4 violated in part, ruling 1 partial.

**Spec 3** (spec, small)
- Place: `src/lib/server/sessions/stores/agent-usage.ts:247-250`.
- Hunk: "} catch { metas.delete(folder); return new Map(); }".
- What is wrong:
  - Ruling 2 says the scan answers what was read before of a transcript that is there and cannot be opened.
  - A foreground agent still working is known only by its meta file. When its `subagents` folder may not be entered, `links` forgets every link, so `of` is never asked and the tokens are lost for that scan.
  - The report's row "C26, the `subagents` folder alone closed" shows 300 tokens, for an agent whose id the record names.
- Failure scenario (run): a running foreground agent with 300 tokens read, its folder given mode 000. The record has no tokens for that scan, and 600 once the folder is open. The unchanged tree does the same.
- Verdict: ruling 2 partial.

**Proof 1** (proof)
- Place: `.scratch/migration/agents/reviews/O243-report.md`, "Repair round 1", "Not done", and `tests/server/sessions/cache/entries.test.ts:262-295`.
- Hunk: "C27 in every other order holds: below."
- What is wrong:
  - The runs under Spec 1 are another order, and there a scan did see the file short. In the `seen` mode the report describes, a thread that still holds the old read is restarted. It does not describe a server that stays closed while the file is short.
  - The C22 test uses `withAgent`, whose agent is a background one. Its stamp puts the entry in `unsaved` at the cut. A foreground agent, or a session put back with its old last write, is in no test, so this test passes with Spec 1 in the code.
- Failure scenario: the orchestrator accepts the handed-back part as the only wrong order left and lands the step. A session the unchanged tree answers right is then wrong after a restart.
- Verdict: C27 partial.

Standards: none. Behaviour: none beyond Spec 1.

### Declined to judge

- `npm run diagrams`: not run, since it writes in the worktree.
- Check 10 at the brief's size (1500 subagents), and the times of the first scan and of the pass's end: I ran a smaller store. The report's own table shows the first scan, the pass's end and a start slower than on the unchanged tree.
- C13 again, as my own watcher run: its files are unchanged by the round.
- The builder's `cases.mts`, `random.mts` and `load.mts`: they are gone, so I wrote my own.
- The part of C27 handed back: ruled outside the step.
- A transcript that is a symbolic link to a file that is gone: `exists` reads the link, so its entry is never removed. Ruling 3 names that function as the test.
- Two servers as separate processes: my threads ran in one process, so a write landing between another's read and its rename was not exercised.
- The look at the Settings view, Linux and Windows, a full disk, and the real cache under ~/.oculus.
- The guarded entries and the row of `docs/data-map.md`: the orchestrator writes them.

Reviewer usage: a44b871c7b2a1f841, claude-opus-5-6, 270256 tokens, 35 tool uses, 700 s.

## Closed

- First run, every finding: closed in repair round 1 (`agents/briefs/O243-round-1.md`).
- Round 1, Spec 1 (another server's longer entry stays on disk when the transcript is cut back to what this thread holds): fixed at landing, `takeWritten` in `src/lib/server/sessions/cache/cache.ts`. Each save looks at the stamp of every entry's file, and an entry another server wrote since is compared as one this thread read further is.
- Round 1, Spec 2 (a subagent's usage keeps its old last write when the file ends at its offset): fixed at landing, `of` in `src/lib/server/sessions/stores/agent-usage.ts`.
- Round 1, Spec 3 (a closed `subagents` folder forgets the links of its meta files): fixed at landing, `links` in the same file.
- Round 1, Proof 1 (no test of that order): a test added at landing, `tests/server/sessions/cache/entries.test.ts`, 'does not stand where the transcript is cut back to what this thread holds of it'. The part of C27 that is left is open item 1018, closed.
- The times of the first scan and of a start: measured at landing, in the landing report.
