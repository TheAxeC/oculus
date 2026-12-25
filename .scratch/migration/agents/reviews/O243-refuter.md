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
