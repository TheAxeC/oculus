# Step O243 brief check (on main at 041454e79)

Brief check of O243. Read on main at 041454e79; `git diff --stat 4e019674a HEAD -- src docs tests utils config` printed nothing, so the code is the tree the brief was read on. Nothing was changed; the scratch folder is removed.

The findings that would stop or mislead the builder: 2, 3, 5, 9, 12, 13, 14 and 22. For the user: 2, 3, 4 and 11.

## 1. Names

Command: `grep -rnE "transcript-cache|sessions_cache|sessionsCache|defaultCachePath|cachePath|saveCache|saveFolded|holdCache|HeldCache|loadCache" src docs tests README.md utils bin config package.json --exclude=local.yml`, then a second grep for `cache file|byte-offset|transcript cache`.

Hits outside "Paths this step writes":
- Made false: `sessions/stores/stamps.ts:79` ("reads them from the cache file"); `sessions/stores/agent-usage.ts:11` and `:214` (same words); `sessions/record.ts:174` ("as the cache file holds it"); `machine/threads/scan-worker.ts:2-3` ("parses and writes a cache file of megabytes").
- Value changes, code stays: `root/process/context/machine-defaults.ts:34` (finding 2).
- Stay true: `root/context.ts:347`, `root/watch/local.ts:112,167`, `root/process/context/machine.ts:6,25`, `data/sources/config/local.ts:186,621`, `sessions/record.ts:5,163`, `root/hooks.ts:255`, `tests/data/sources/config/local/local.test.ts:151` (asserts no shipped default).
- Test head comments made false, inside listed folders but not matched by C15's grep: `tests/server/root/watch/sessions-restart.test.ts:3`. C15's grep finds eight files, and this one is not among them.

1. The four source files above are not in the write list. The general clause covers them, but item 8 is easier to finish if it names them. Change: add `stamps.ts`, `agent-usage.ts`, `record.ts` and `scan-worker.ts` (comments), and `sessions-restart.test.ts` (head).
2. A visible change is not listed (for the user). `machine-defaults.ts` head: "the text the Settings view shows beside the key"; its value for `sessions_cache` is `defaultCachePath()`. spec.md requires a before and after line. Change: add "Settings, the machine's values, the default beside `sessions_cache`: before `~/.oculus/transcript-cache.json` (written out in full), after `~/.oculus/transcript-cache`", and the look at landing.
3. Item 8 and the write list order an edit of `docs/data-map.md`. spec.md: no step rewrites that page except the step whose brief is to write it "and a line Axel ruled into a step's brief", and "Nothing in a brief overrides anything here". Ruling 1014 (plan.md:2073) names no such line, and O242's brief excludes the page. Change: take the row out of item 8 and the paths, and have the report give the new row for the user, or get his ruling first (for the user).

## 2. The step line

Mapping of plan.md:2066:
- own file per transcript: item 1
- writes only what changed: item 2
- a restart reads only what was appended: items 5 and "Everything else", C5 (finding 15)
- two servers: item 4
- an entry goes with its transcript: item 6
- a reader change drops entries and keeps the reach: item 5, C7
- a damaged entry is read again alone: item 5, C8
- the old file is read by nobody: item 11
- the old file is removed once: item 11, by the orchestrator

Items 3, 7, 8, 9 and 10 serve "everything the cache does today holds" or follow from the new layout. No part lacks a requirement, and no requirement serves nothing.

4. `sessions_cache` changes from naming a file to naming a folder. The ruling speaks of the layout, not of the key. A machine whose `local.yml` names an existing file gets C12's result silently: no cache at all, and every session folded from zero at each start. Change: put the key's new meaning in the before and after lines (for the user), and give the orchestrator a landing task: if this machine sets the key, the old file at that path is removed too, not only the default one.

## 3. Premises

- `save` at `cache.ts:415`, one file, written whole when one entry changed: holds (read).
- Callers `saveCache` (transcripts.ts:614), `saveFolded` (:741), `holdCache` (changes.ts:91 and transcripts.ts:462): hold.
- `defaultCachePath`, `openFiles`, `private.ts:38`, `writeAtomic` with the library's fsync: hold. `ls docs/adr`: "No such file or directory".
- Rewrites: a stat of the real file every 0.5 s for 45 s printed `rewrites in 45 s: 10`. The brief says 8; same order. Size 24184699 bytes.
- Counts, read-only: `entries 297 max 5165544 median 7175`, `agents 1630 max 359543 median 2201`. Agree (1629 then).
- Libraries: `npm view` gives the versions, licences and dates the brief gives; `cacache` has ten dependencies.
- Unused exports: 322. `folder-check.sh`: exit 0.
- Flush timing on scratch data of 3 KB files: `fsync 100 files 295 ms`, `nofsync 100 files 35 ms`, so about 3 ms and 0.35 ms a file against the brief's 51 and 1.9 ms.

5. "A new file beside it" cannot be made. `git ls-files` counts 10 items each in `src/lib/server/sessions`, `sessions/stores`, `src/lib/server/core`, `tests/server/sessions`, `tests/fixtures` and `tests/fixtures/hubs`; the limit is ten, so an eleventh turns check 8 red. The same holds of C15's helper as a new file in `tests/fixtures/`, and of a new test file in `tests/server/sessions/`. Change: name the places. For instance `sessions/cache/` holding `cache.ts` and the folder's reads and writes; six source files and two tests import `cache.ts`, and `READER_FILES` in `readerDigest` names its path. The helper can go into `tests/fixtures/sessions-fixture.ts`, and a new test file into a subfolder.
6. "A flush for each file would hold the scan thread for over a minute" depends on the disk's load: at my rate 1926 files take about 6 s. The decision stands, since the flush is several times dearer in both measures. Change: item 3 and the comment in `core/json.ts` give the reason without a duration.
7. The brief names no worktree and no base copy, while spec.md needs both (O242's brief has them on line 9) and check 10 and the first run use the unchanged tree. Change: add the line before launch.

## 4. Cases and checks

8. spec.md: a test exists only as the test of an entry of `guarded.md`. The brief names G173 only in decision 5. Change: say per case which entry it is under. C1, C3 to C9, C11 and C13 fit G173; C14 fits G49; the existing rows keep G78 and the entry at guarded.md:266.
9. Item 2 contradicts C4 and decision 3. A pass's entry is an entry "whose read moved since this thread last read or wrote it", so by item 2 a scan between two folds must write it; C4 and decision 3 want it written at the pass's end. Today a scan does not write for the pass's entries alone (`save`, the `pass` argument). Writing them mid-pass would also make each landed fold cause a write, an event and a rescan for as long as the pass runs. Change: "A scan leaves the entries the pass folded to the pass's end. One that a scan itself read further and wrote is not written again at the end."
10. Item 9's "one rescan, through the debounce that is there" is not reachable when the writes last over 1 s (`MAX_WAIT` = 1000 ms). A scratch run with a worker writing files for 3.5 s and lodash's debounce at 500/1000 printed asks at 1011, 2011, 3012 and 4013 ms. By the brief's measure 1926 files take 3.6 s. `HeldWorker` joins them into one running and one waiting. Change: "at most one scan running and one waiting", and the same in decision 3.
11. C2, C10 and C12 guard things G173's text does not say (nothing written, a reader's file kept, no error). spec.md: a step that needs a new entry stops and asks, and writes no test before the ruling. Change: get the ruling before launch on a wider G173 or a new entry, for example "the transcript cache writes and removes only its own files" (for the user).
12. Check 2 does not run C14's test. `closedToApps` is tested in `tests/routes/apps/app-private.test.ts` (`grep -rln closedToApps src tests`), and no folder of check 2 holds it; "Paths" calls it only "the test of `private.ts`". Change: name the file in both.
13. Check 2 gives no `--tagsFilter`. `vite.config.ts` only declares the tag; `npm test` leaves slow tests out by its own flag. As written the command runs every slow test of those folders (files holding one: sessions 3, root 11, core 6, machine/apps 16) at the default time limit, while its text assumes they are left out. Change: `--tagsFilter '!slow'` over the folders, then by name, with `--testTimeout 20000`: `scan-thread`, `older-batches`, `transcripts`, `sessions-pass`, `sessions-restart` and `session-accounts`. Without the second run C1, C4, C5, C6 and C9 are never run, since `scan-thread.test.ts` is tagged slow as a whole. The new fast cases go in a file that is not tagged slow, as spec.md asks.

## 5. The question

Could it pass without the goal?

Items:
- 1: no, with C1 and C11.
- 2: yes as worded (9).
- 3: yes; no case, judged by reading the diff. Enough.
- 4: yes (16).
- 5 and 6: yes (14, 15, 17 to 19).
- 7: yes; its second sentence has no case (15).
- 8: only by reading. Enough.
- 9: yes (14).
- 10: yes (14).
- 11: check 9 sees only the literal name; the reviewer reads for the rest. Enough.

Cases:
- C1, C3, C5, C8, C11, C12, C15: no, if C1 compares the inode and last write of every file, the reach's included, and C11 proves the answer by a value planted in the entry.
- C2: yes over a store with no subagent. It needs one, since the subagents' reads are kept by a separate flag today (`agentsRead`).
- C4: see 9.
- C6, C7, C9, C10: yes, by the missing inputs of section 6.
- C13, C14: yes (14).

Checks 1 and 3 to 9 are gates of form and prove nothing of the goal; that is their use. Check 2: see 12 and 13. Check 10 proves the goal.

14. C13 and C14 can pass with their item unbuilt.
   - C13: the named test turns file events off (`watch-options.ts`: `debounce: 600000`) and says so in its head, and it plants the cache, so the folder is there. The liveness re-check also publishes the pass's rows within 15 s, so a lost watch would not show. Change: require the run, with `liveness: 0`, `rescanEvery: 0`, the real debounce, no folder at the start, and a transcript in the window longer than 8 MiB.
   - C14: the row that covers a folder today is `history`, and `sessionsCache` appears in no row of that test. Change: ask for a `sessionsCache` folder in the `closedToApps` row and drop "or the row that covers a folder there today".
15. Parts with no case. Change, one row each:
   - item 5: a field of the wrong type; an entry whose path does not give its file's name;
   - item 7: one entry that cannot be written (a folder at its name) while the others are written, then written at the next save once it can be;
   - step line: a transcript that grew while no thread ran is read from its offset by a new thread (C5 covers only unchanged ones).

## 6. Implied inputs

16. Two servers of different reader versions over one folder: the development server beside the installed app, an ordinary state. Item 4 says "the later of the two reads is kept" without naming the version, so a later read by the other reader could be kept or taken into memory. Expected: a file under another version is never joined; the entry this thread changed is written over it; entries this thread did not change stay as the other server left them; the reach is joined whatever the version. Add to item 4 and C6.
17. The same two servers at a load: an entry of another version may also have another shape. If the shape is checked first it is "damaged" and removed at the load, so each start deletes the other server's entries. Expected: the version is read first, and an entry of another version is never damaged.
18. "Damaged" against "cannot be read". `readJson` answers null for both, so a load that runs out of file handles or is refused a read would delete good entries. Expected: only a file that was read and does not parse, or fails the shape under this version, is removed. A file another server replaced between the read and the removal is kept (its inode and last write compared again). Item 5 should also say whether a file whose entry's path does not match its name is removed.
19. A subagent's transcript goes while its session stays. `stamps.of` and `usages.of` call `kept.drop(path)` during the scan, so at the save the thread no longer holds the path, and a removal that walks the held entries misses its file. Expected: its file goes at that save. When the transcript is there but could not be read, its file stays. Add to C9, with an entry of another version whose transcript is gone (item 6 states it, no case does).
20. The reach's file.
   - Damaged, or a field of the wrong type: that field reads as none, as today, and the file is written again at the next save.
   - `sessions_cache` naming a folder that holds a reader's own file of that name (`reach.json`, say): it would be overwritten, which C10 does not catch. Expected: a name no reader would use, given in the brief, and a row in C10.
21. Temporary files of a killed process. The library names them `<name>.<number>` (seen: `x.json.3937496426`). Expected: never read as an entry; an entry's leftover is removed at a load, else a killed write leaves up to 5 MB for good. If another server's write is in flight, its rename fails with ENOENT (reproduced: `tmp removed: ENOENT`) and item 7 has it tried again. Item 6's "only a file with the name shape of an entry's file" must then include this shape.
22. The watch and a loop. A watch on the folder fires for the scan's own writes, temporary files and removals. Expected: while nothing folds, none brings a rescan (the `folding` guard stays, whatever is watched). While the pass folds, a scan's write brings one more scan, which writes nothing when nothing changed, so it ends. That holds only with finding 9's change. State it in item 9.
23. The folder is not there when the watcher starts: `fs.watch` throws ENOENT (reproduced) and today's `openFiles` only logs it. Item 9 states the result. Add the folder removed and made again while the server runs: today the parent is watched, so that is followed. Expected: the same, or the re-check's 15 s accepted in words.
24. The folder, or files in it, removed while a server runs. Today a missing file differs from the held stamp, so the next save that changes something writes everything again. With a memory per entry, unchanged entries and the reach would never return, and after a restart older sessions leave the list. Expected at least for the reach: a missing file is written again at the next save. For entries, say that they are folded again after a restart.
25. The pass ended by a closing watcher, then the process ends. The writes are one unbroken run of up to thousands of files, so the process may end in the middle. Expected: files written are whole, the others are folded again at the next start, at most one temporary file is left (21), nothing is thrown.
26. What a thread takes from the other server between its own changes. Today any save that finds the file written joins all of the other's entries and its reach into memory. Item 4 reads only the files about to be written, so that stops. It loses no data. Change: say it is intended, or say that the reach's file is compared at each save.
27. A pass's older fold over a scan's newer one: a file waiting for the pass is folded whole by a scan meanwhile, and `holdFolded` then puts the shorter read in its place. Expected: the later of the two is held and written, by `later`.
28. The time of many writes. After a change of the reader, the scan that first reads all the subagents writes about 1600 files before its answer, about 3 s by the brief's measure, and the pass's end is as long. Check 10 counts files and bytes only. Change: have check 10 also quote the time of the first scan over an empty folder and of a pass's end, with subagents in the store, against the unchanged tree.

A race that stays as today and needs no case: two servers writing one file between one's read and its rename lose the earlier read, which costs a read after a restart; for the reach it can lose one widening.

A note for landing: an installed app of the old build writes `transcript-cache.json` again after it is removed by hand, so the removal is final only once that app is replaced.

## 7. ADRs

None. `ls docs/adr`: "No such file or directory"; `ls docs` shows no such folder.

## 8. Dictated text

None. The brief gives no sentence word for word for a file: items 3 and 8 say what a comment or a line must state, and leave the words to the builder. The two paths it gives (`~/.oculus/transcript-cache`, `defaultCachePath`) break no rule. The lines that findings 2 and 3 ask for would be the first.

## Declined to judge

- Whether this machine's `local.yml` sets `sessions_cache`: the file was not opened.
- The brief's timings on the real cache (10214, 3579, 398 and 109 ms) and "largest of a working session 0.9 MB": not repeated.
- Whether the change ends the lock-up of item 1014; the item says its cause is not known.

Agent usage: a096f8d090b884e23, claude-opus-5-6, 233438 tokens, 36 tool uses, 365 s.

## Closed (the session's change to the brief for every finding above, made before the preparation commit)

- 1: "Paths" and item 8 name the four source files, C15 the head of `sessions-restart.test.ts`.
- 2: "The visible change" holds the before and after line; looked at at landing.
- 3: the row is out of item 8 and the paths, the report gives its text, and open item 1016 asks Axel for it.
- 4: decision 2 says what a key naming a file gives; Axel was told in the session's report of 2026-12-25; the hand removal of the old file at landing covers a path the key sets, which Axel names, since `local.yml` is never opened.
- 5: item 12 and "Paths": `src/lib/server/sessions/cache/`, `tests/server/sessions/cache/`, `tests/fixtures/sessions-fixture.ts`.
- 6: item 3 gives the reason without a duration; the second measure is under "What is on the tree".
- 7: the worktree and the base copy are named above "The goal".
- 8: each case names its entry, or is a quoted run.
- 9: item 2, its first sub-bullet; C4.
- 10: item 9; decision 3.
- 11: C10 and C12 are quoted runs, C2 is the row there today; open item 1016 asks for the entry.
- 12: C14, "Paths" and check 2 name `tests/routes/apps/app-private.test.ts`.
- 13: check 2 is two runs, one without the slow tests and one of the named files.
- 14: C13 and C14 rewritten.
- 15: C8, C17 and C5.
- 16: item 4; C16.
- 17: item 5, its first sub-bullet; C16.
- 18: item 5; C18.
- 19: item 6; C9.
- 20: items 1 and 5; C10 and C20.
- 21: item 6; C19.
- 22: item 9; C13.
- 23: item 9; C13.
- 24: item 7; C20.
- 25: the last paragraph of "What to build".
- 26: item 4, its last two sub-bullets.
- 27: item 2, its second sub-bullet; C21.
- 28: check 10.
- No line is dictated word for word after the check but the file name `oculus-scan-reach.json`, which breaks no rule.
