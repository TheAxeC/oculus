# O243 report: the cache of the sessions scan, one file per transcript

## Not done

Everything in the brief is done. Two checks do not print what the brief names, each for the reason given:

- Check 2, first run: exit 1. Ten tests of `tests/checks/` ran out of the default 5 s while three suites and the type check shared the machine. Nothing else failed in it. Their five files run again alone with `--testTimeout 180000 --hookTimeout 180000`: 5 files and 74 tests passed.
- Check 9 prints one line, `docs/data-map.md:217`. That file is the orchestrator's; its new text is below.

The orchestrator writes at landing: the row of `docs/data-map.md`, the three guarded entries, and two changed paths in `guarded.md` (lines 9 and 379, under "Judgment calls").

## Open items of the state file, verbatim

- 1016 (2026-12-25, step O243, its brief check; two lines Axel's rules leave to him, neither holds the build). Q1: `docs/data-map.md` line 217 gives the default of `sessions_cache` as `~/.oculus/transcript-cache.json`, false once O243 lands. (a) the orchestrator writes at the landing: "`sessions_cache` | the folder of the session layer's byte-offset cache, one file per transcript | `~/.oculus/transcript-cache`"; (b) the line left. Recommended (a), the page then says where the cache is; (b) is the lazy option and leaves a false line. Q2: `sessions_cache` may name a folder that holds other files, and the cache now removes files. (a) a new entry of `agents/guarded.md`, "The transcript cache writes and removes only its own files: whatever else is in its folder stays as it is, and a folder it cannot use leaves the sessions listed", with one test; for: a later change that deletes a reader's file fails a test; against: one more test kept. (b) checked once in the step, by a quoted run; for: nothing to keep; against: a later change can break it unseen. Recommended (a), since the wrong answer deletes a file; (b) is the lazy option.

The coordinator's message during the build says item 1016 Q2 is ruled (a); the state file of this worktree still lists the item.

## The cases, first run on the unchanged tree and run after the last change

One program over scratch stores, `node cases.mts <worktree> [case ...]`, with TMPDIR, HOME and GIT_CEILING_DIRECTORIES in the scratch folder. The first run was made before any change, when the cache was one file; the second is the run after the last change.

| Case | First run | After |
|---|---|---|
| C1, files written when one session grows | `{"files":1,"written":["transcript-cache"],"size":true}` | `{"files":4,"written":["a"],"size":true}` |
| C2, nothing changed | `{"files":1,"written":[]}` | `{"files":4,"written":[]}` |
| C3, a subagent grows | `{"written":["transcript-cache"],"tokens":600}` | `{"written":["own"],"tokens":600}` |
| C4, a pass over four files | between two folds `[]`, at the end `["transcript-cache"]`; ended early between `[]`, all `["transcript-cache"]`, cached a, b | between `[]`, all `["a","b","c","d"]`; ended early between `[]`, all `["a","b"]`, cached a, b |
| C5, planted values | titles planted, planted; prompts `[41,42]` | the same |
| C6, a later read another thread wrote | `{"earlier":159,"later":318,"file":159,"held":159,"other":true,"reach":{"claude":5,"codex":null,"archived":true}}`: the later read was lost | `"file":318,"held":318`, the same reach |
| C7, another version | reach claude 0, both titles folded again | the same |
| C8, half a text | both sessions folded again | a folded again, b "planted", a written again |
| C8, a field of the wrong type | a folded again, b "planted" | the same, a written again |
| C8, a path that does not give its name | a "planted", not read again | a folded again, b "planted", a written again |
| C9, removals | before a, agent-a1, b, k, x; after x is gone a, agent-a1, b, k; after a and the subagent are gone b, k | the same; the case of x, an entry of another version, exists only in the folder |
| C10, the reader's files | unchanged true, 0 entries kept, since the cache could not be written at a folder | unchanged true, 1 entry kept for the session left |
| C11, names | length 342, planted 0, 1, 2 | the same |
| C12, a file at the path | titles answered, the reader's file overwritten by the cache | titles answered, `a text of the reader` as it was |
| C12, a file above the path | titles answered, the file as it was | the same |
| C13, no folder at the start | whole in 2687 ms; 0 scans after the pass, 0 for a write while nothing folds | whole in 816 ms; 0; 0 |
| C13, removed and made again | whole in 1335 ms | whole in 1003 ms; 0; 0 |
| C13, removed before the pass ends | whole in 15196 ms, and 2418 and 3184 ms in two repeats | whole in 1010 ms; 0; 0 |
| C13, no parent folder at the start | not whole within 15 s | whole in 830 ms; 0; 0 |
| C14, closed to the apps | `{"closed":true}` | the same |
| C15, the existing tests (scan-thread, older-batches, transcripts, usage-sessions, sessions-pass, sessions-restart, session-accounts, app-private) | 8 files, 85 tests passed | all pass, see checks |
| C16, two versions | one version for the whole file, "one", over a, b, c | a "one", b "two", c "one", the same after a load by each |
| C17, a folder at one entry's name | while blocked none written; after a, b | while blocked b; after a, b |
| C18, an entry's file with no read permission | there, both sessions folded again | there, that session folded again, the other "planted" |
| C19, leftover temporary files | `transcript-cache.123456` and `notes.json.123` stay | `notes.json.123` stays alone; 1 record |
| C20, the reach's file removed | written again with the same reach; a spoilt one reads as none | the same |
| C21, the pass's shorter fold | `{"shorter":159,"longer":318,"held":159,"file":159,"writes":1}`: the shorter fold won | `{"shorter":159,"longer":318,"held":318,"file":318,"writes":0}` |

A second program, `extra.mts`, for two rules no case shows. A subagent's transcript that is there and cannot be read keeps its entry's file, which goes once the transcript is gone: `cached, unreadable, gone: true true false`. A damaged file replaced since it was read is not removed: `replaced since stays: true | the one read is removed: true`.

## DONE / NOT DONE

| Item | State | Shown by |
|---|---|---|
| 1. A file per entry, named by SHA-256, the reach beside them | DONE | C1, C11; `entryName`, `EntryRead`, `writeEntry` |
| 2. Only what changed is written; the pass writes at its end | DONE | C1 to C4, C21 |
| 3. Atomic, not flushed, this cache alone | DONE | `writeJsonUnflushed` in `core/json.ts`; every other writer goes through `fsync = true` |
| 4. Two servers | DONE | C6, C16, `entries.test.ts` and `versions.test.ts` |
| 5. The load | DONE | C5, C7, C8, C18, `extra.mts` |
| 6. The removals | DONE | C9, C10, C19, `extra.mts` |
| 7. A folder or a file that cannot be written | DONE | C12, C17, C20 |
| 8. The path, and every comment that called the cache one file | DONE | check 9; the grep of "cache file" in `src` hits `machine/pty/start/compose.ts:110` and `data/sources/config/catalog/agents.ts:412`, both on the model list an agent keeps itself |
| 9. The pass's end reaches the page | DONE | C13, four rows |
| 10. Apps kept out | DONE | C14; `reach/private.ts` needed no change |
| 11. No old form | DONE | check 9 |
| 12. The code in `sessions/cache/`, the digest over it | DONE | `READER_FILES` names `cache/cache.ts`, and `folder.ts` is reached by its import; the test 'the sessions cache' of `transcripts.test.ts` |
| Check 1, `npm run diagrams` | DONE | exit 0; no file of `docs/diagrams/` changed |
| Check 2, first run | see "Not done" | `Test Files 5 failed, 134 passed, 49 skipped (188)`, `Tests 10 failed, 1867 passed, 603 skipped (2480)`; the five files alone `5 passed (5)`, `74 passed (74)` |
| Check 2, second run | DONE | `Test Files 6 passed (6)`, `Tests 57 passed (57)`, exit 0 |
| Check 3, prettier | DONE | `All matched files use Prettier code style!` |
| Check 4, eslint | DONE | exit 0, no output |
| Check 5, `npm run check` | DONE | `COMPLETED 5030 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| Check 6, the ASCII gate | DONE | nothing printed |
| Check 7, unused exports | DONE | 322, and the sorted list equals the one of the unchanged tree |
| Check 8, `folder-check.sh` | DONE | exit 0 |
| Check 9, the old name | see "Not done" | `docs/data-map.md:217` alone |
| Check 10, the load | DONE | below |

The five files of check 2 run again: `tests/checks/diagrams/diagrams.test.ts`, `tests/checks/imports/cycles.test.ts`, `tests/checks/imports/order.test.ts`, `tests/checks/source/catalog-file-keys.test.ts` and `tests/checks/source/history.test.ts`.

The last round ran twice: the first found ten comment lines of this step wider than 100 columns, which were rewrapped. A whole-suite command ran 0 times.

### Check 10

300 sessions of 60 prompts of 1 kB, one of 2000 prompts, 5 subagents each; `node load.mts <tree>` on each tree, one after the other, on a loaded machine.

| Measure | Unchanged tree | This tree |
|---|---|---|
| ten scans, one line added before each: files written, bytes | 10 writes of the whole cache, 300.030 MB | 10 files, 27.269 MB |
| time of each of those scans | 99 to 129 ms | 60 to 79 ms |
| scan with nothing changed | 66 ms, 0 files | 61 ms, 0 files |
| first scan over no cache | 160 ms, 1 file, 6.337 MB | 227 ms, 241 files, 6.176 MB |
| the end of a pass over 300 sessions, three runs | 58, 64, 66 ms, 1 file | 176, 183, 180 ms, 300 files, 28.324 MB |
| the first scan after the pass, which reads 1300 subagents | 583 ms, 1 file | 839 ms, 1300 files, 0.738 MB |
| reading the cache at a start | 58 ms | 169 ms |

The first scan, the pass's end and a start are slower here, since many files are made or opened where one was. Each happens once per start or change of the reader, and in the scan thread. Two earlier runs under a heavier load gave the same files and bytes and longer times on both trees: the first scan 813 and 183 ms against 1634 and 683 ms, the pass's end 86 to 133 ms against 358 to 482 ms, a start 492 and 62 ms against 522 and 417 ms.

## Files

From `diff -rq` against the base copy. The coordinator's own files under `.scratch/` (the brief, the brief check, the ledger) are not listed.

| File | Lines | Note |
|---|---|---|
| `src/lib/server/sessions/cache/cache.ts` | 607 | moved from `sessions/cache.ts` (492) |
| `src/lib/server/sessions/cache/folder.ts` | 144 | new |
| `src/lib/server/sessions/stores/transcripts.ts` | 797 | |
| `src/lib/server/sessions/stores/changes.ts` | 256 | |
| `src/lib/server/sessions/stores/stamps.ts` | 113 | |
| `src/lib/server/sessions/stores/agent-usage.ts` | 326 | |
| `src/lib/server/sessions/record.ts` | 545 | comments |
| `src/lib/server/sessions/index.ts` | 98 | import |
| `src/lib/server/machine/threads/scan-worker.ts` | 11 | head |
| `src/lib/server/core/json.ts` | 509 | |
| `src/lib/server/root/watch/sessions.ts` | 505 | |
| `src/lib/data/sources/config/local.ts` | 836 | comment |
| `docs/templates.md` | 2067 | line 968 |
| `tests/fixtures/sessions-fixture.ts` | 245 | the helper |
| `tests/server/sessions/cache/entries.test.ts` | 273 | new |
| `tests/server/sessions/cache/versions.test.ts` | 52 | new |
| `tests/server/sessions/cache/own-files.test.ts` | 88 | new |
| `tests/server/sessions/cache/scan-store.ts` | 172 | new, helpers taken from `scan-thread.test.ts` |
| `tests/server/sessions/stores/hooks.test.ts` | 106 | moved from `tests/server/sessions/`, imports alone changed |
| `tests/server/sessions/stores/background-agents.test.ts` | 173 | moved from `tests/server/sessions/`, imports alone changed |
| `tests/server/sessions/scan-thread.test.ts` | 367 | |
| `tests/server/sessions/older-batches.test.ts` | 357 | |
| `tests/server/sessions/transcripts.test.ts` | 413 | |
| `tests/server/sessions/usage-sessions.test.ts` | 107 | |
| `tests/server/root/watch/sessions-pass.test.ts` | 138 | |
| `tests/server/root/watch/sessions-restart.test.ts` | 93 | head |
| `tests/server/root/watch/session-accounts.test.ts` | 300 | the cache's name |
| `tests/server/root/watch/watch-options.ts` | 27 | |
| `tests/routes/apps/app-private.test.ts` | 261 | |
| `tests/data/real-hub.probe.ts` | 158 | the cache's name |

No path is outside the write list.

## Edits to existing assertions

| File | Before | After |
|---|---|---|
| `scan-thread.test.ts`, 'is written only when an entry or the reach changed' | the one file's stamp unchanged by a scan over nothing; the entry's size after a line | row removed; `entries.test.ts` holds both, over each file of the folder and with a subagent |
| `scan-thread.test.ts`, the pass to its end | `expect(touched.written.slice(from).filter((one) => one === cachePath)).toHaveLength(1)` | `expect([between, writes().sort()]).toEqual([[], ids])` |
| `scan-thread.test.ts`, the pass ended early | `expect([writes(), landed.every((id) => kept.includes(id))]).toEqual([1, true])`, then `expect(writes()).toBe(1)` | `expect(writes()).toEqual([])` ahead of the end; `expect([writes().sort(), landed.every((id) => kept.includes(id))]).toEqual([kept, true])`, then `expect(writes().sort()).toEqual(kept)` |
| `older-batches.test.ts`, the reach kept | `expect(held.reach).toEqual({ claude: NOW - 7 * DAY, codex: null, archived: false })` | the same value of `cachedReach(held.cachePath)` |
| `older-batches.test.ts`, the row 'no reach' | a cache file with no `reach` | a reach's file with no field, `{}`; the expectation unchanged |
| `older-batches.test.ts`, 210 entries | `expect(Object.keys(cache.entries)).toHaveLength(210)` | `expect(paths).toHaveLength(210)`, the paths of the entries' files |
| `transcripts.test.ts`, the version | `expect(held.version).toBe(readerDigest())`; `listed(held.version)` | `expect(written).toBe(readerDigest())`, the version of that entry's file; `listed(readerDigest())` |
| `app-private.test.ts` | five closed paths | the same five and `real('placed/scan')` |

In `scan-thread.test.ts` three titles changed with the wording: 'keeps the entries and the reach another thread wrote since', "writes each entry's file once, at the end of a pass over many files" and "writes each entry's file once when it is ended, for the files it folded"; and 'are read once over one cache, by a new thread as well'. In `older-batches.test.ts` "cache file" became "cache" in three titles. No threshold, allow list or predicate was loosened.

## The new and changed tests on the unchanged tree

Run in a copy of the base in the scratch folder with these tests in it. The copy has `sessions/cache/cache.ts` as one line that exports the old module, so the tests that import that path run.

| Test | On the unchanged tree |
|---|---|
| `entries.test.ts`, the row of the session that grew | `expected [] to have a length of 5 but got +0` |
| `entries.test.ts`, nothing changed | `expected [] to have a length of 4 but got +0` |
| `entries.test.ts`, the subagent that grew | `expected [] to deeply equal [ Array(1) ]` |
| `entries.test.ts`, the new thread (3), the damaged file (3), what another thread wrote | `ENOTDIR: not a directory, open '.../transcript-cache/<64 hex>.json'` |
| `entries.test.ts`, the transcript that is gone | `ENOTDIR`, the same line |
| `own-files.test.ts`, a folder that holds files | `expected [] to deeply equal [ (2) ]`: nothing is kept |
| `own-files.test.ts`, a path where a file stands | `expected [ [ 'mine', 552056147, (2) ] ] to deeply equal [ [ 'mine', 552056138, (2) ] ]`: the reader's file is replaced |
| `own-files.test.ts`, a path below a file | passes; the behaviour is the one of today |
| `versions.test.ts` | `expected {} to deeply equal { (4) }` |
| `scan-thread.test.ts`, read once | `ENOTDIR`, as above |
| `scan-thread.test.ts`, the pass to its end | `expected [ [], [] ] to deeply equal [ [], [ 'a', 'b', 'c', 'd' ] ]` |
| `scan-thread.test.ts`, the pass ended early | `Test timed out in 20000ms`: no entry's file is ever written |
| `scan-thread.test.ts`, the subagents read once | `ENOTDIR`, as above |
| `scan-thread.test.ts`, an entry for every transcript | `expected [] to have a length of 201 but got +0` |
| `older-batches.test.ts`, the reach kept | `ENOTDIR ... oculus-scan-reach.json` |
| `older-batches.test.ts`, 210 entries | `expected [] to have a length of 210 but got +0` |
| `older-batches.test.ts`, the restart with a reach and no entry | `to have a length of 300 but got 12` |
| `transcripts.test.ts`, the version | `expected undefined to be '058e7116b51146f0'` |
| `usage-sessions.test.ts`, the cap | `expected [] to deeply equal [ 'run-a.jsonl', 'run-b.jsonl', (1) ]` |
| `sessions-pass.test.ts`, a row the pass read | `Test timed out in 20000ms`: the planted reach is not found |
| `app-private.test.ts`, the closed paths | passes; `closedToApps` has `sessionsCache` today |
| `scan-thread.test.ts` 'keeps the entries and the reach ...', the two rows 'reads the window alone ...', `sessions-restart.test.ts`, `session-accounts.test.ts`, the moved tests | pass; a name or a comment alone changed |

## Judgment calls

1. An entry's file is `{ version, kind, entry }`, `kind` `session` or `subagent`.
2. A file with no version string counts as another version's, not as damaged: it is not used and not removed, and is written over when its transcript is read.
3. When the other server's file holds the same read as this thread's, nothing is written, so two servers that read the same line write it once.
4. The pass folds from a copy of the held entry. The accumulator shares its lists with the entry it goes on from, so a scan that writes entries between two pieces could otherwise write half a fold under the offset it started at.
5. `holdFolded` takes the entry the pass started from. While that entry is the one held, the fold takes its place whatever its offset. With `later` alone a file that shrank would keep its longer old entry and be folded again at every scan.
6. The folder is tried once per save that has something to write (`takesWrites`), so an unusable folder does not cost a write attempt for each entry.
7. The reach is written ahead of the entries: a reach without an entry costs a fold at a restart, and an entry without its reach would leave a session out of the list.
8. A reach's file that is there and cannot be read is not written over, as an entry's.
9. The watcher makes the cache's folder at its start and watches it by its inode and the time it was made, since a folder made again may be given the same inode; the watch of the folder above says when to follow. A new folder counts as a write in it.
10. `tests/server/sessions/` held ten items, the most a folder may hold. `hooks.test.ts` and `background-agents.test.ts` moved to `tests/server/sessions/stores/`, where their modules stand in `src`, so `guarded.md` lines 9 and 379 need the new paths `tests/server/sessions/stores/hooks.test.ts` and `tests/server/sessions/stores/background-agents.test.ts`.
11. `store`, `records`, `folded`, `prompt`, `answer`, `written` and `withAgent` moved from `scan-thread.test.ts` to `cache/scan-store.ts`, so the new tests share them. The helper that plants and reads the cache is in `sessions-fixture.ts`, and it spells the names out itself instead of importing the module under test.

Helpers looked for: `stampOf` of `group.ts` is a record's last activity and no file's; `file-poll.ts` has a private stamp for its own polling with the size and the change time in it; `core/json.ts` holds inode and time for its lock files. No shared helper answers a file's inode and last write, so `folder.ts` has its own. `createHash('sha256')` is called in place across `src/lib/server`; there is no shared wrapper.

## Text for `guarded.md`

G173, the Code and Test lines:

  Code: `createScanner` in `src/lib/server/sessions/stores/changes.ts`; `readSession` in `src/lib/server/sessions/stores/transcripts.ts`; `holdCache`, `saveCache` and `saveFolded` in `src/lib/server/sessions/cache/cache.ts`; `handleCustomizations` in `src/lib/server/sessions/stores/customizations.ts`; `sessionEdits` in `src/lib/views/shared/sessions/sections/changes/changes-folds.ts`.
  Test: `tests/server/sessions/scan-thread.test.ts`, every case; `tests/server/sessions/cache/entries.test.ts`, every case; `tests/server/sessions/cache/versions.test.ts`, every case; `tests/server/sessions/whole-record.test.ts`, every case; `tests/views/shared/sessions/session-edits.test.ts`, every case.

The describes and titles of the two new files:

- 'the files a scan writes': "are the file of the session that grew alone, no other entry's and not the reach's" (C1), 'are none when nothing changed, with a subagent in the store' (C2), "are the subagent's own when its transcript grew and its session's did not" (C3).
- 'a new thread over the cache': 'answers each session from its entry, and reads one that grew from its offset' (C5), 'answers two transcripts of one name, and one of a long path, each from its own entry' (C11), "reads an entry of another reader's version again, and as far back as the reach" (C7).
- "a damaged entry's file": 'with half a JSON text has its session read again, and no other', and the same for 'a field of the wrong type' and 'a path that does not give its name' (C8).
- 'what another thread wrote since': 'stands where it read further, and its wider reach stays' (C6).
- 'the entry of a transcript that is gone': 'is removed at the next save, held or of another version, and the others stay' (C9).
- `versions.test.ts`, 'two servers of different reader versions over one cache': 'leave the entries of each other, at every save and every load' (C16).

G49: its Code line is unchanged. In its Test line, `tests/routes/apps/app-private.test.ts`, describe 'the folders closed to every app', "are the state folder, the hub secrets, the hub local.yml and each state file local.yml or the hub's config.yml places elsewhere", which now holds a placed `sessionsCache` folder too.

The new entry, "The transcript cache writes and removes only its own files: whatever else is in its folder stays as it is, and a folder it cannot use leaves the sessions listed":

  Code: `entryFiles`, `removeFile`, `removeRead` and `takesWrites` in `src/lib/server/sessions/cache/folder.ts`; `holdCache` and `saveCache` in `src/lib/server/sessions/cache/cache.ts`.
  Test: `tests/server/sessions/cache/own-files.test.ts`, describe 'the transcript cache at a path the reader uses too', '$name: lists the sessions and leaves the rest', its rows 'a folder that holds files and a folder of the reader', 'a path where a file stands' and 'a path below a file'.

## The new row of `docs/data-map.md`, line 217

| `sessions_cache` | the folder of the session layer's byte-offset cache, one file per transcript | `~/.oculus/transcript-cache` |

`docs/HELP.md` and `docs/decks.md`: the grep of "transcript-cache", "sessions_cache" and "cache file" finds nothing in them, so no sentence there changes.

## Sentences re-read

| Where | State |
|---|---|
| `cache/cache.ts`, head | rewritten for the folder, the two servers and the versions; the paragraphs on what an entry holds and on the digest still true |
| `cache/cache.ts`, docs of `readerDigest`, `Found`, `CacheEntry`, `StampRead`, `Edited`, `UsageRead`, `Reach`, `joinReach`, `later`, `usable`, `covers`, `rehydrate` | still true |
| `cache/cache.ts`, docs of `HeldCache`, `agentsHeld`, `holdCache`, `holdFolded`, `saveFolded`, `saveCache`, `laterAgent` | rewritten |
| `core/json.ts`, head | one sentence added on the write with no flush; the rest still true |
| `core/json.ts`, `writeAtomic` and the comment of the `isMap` export | rewritten |
| `core/json.ts`, `writeJsonAtomic`, `writeTextAtomic` | still true |
| `stores/transcripts.ts`, head, `defaultCachePath`, `cachePath`, `cache`, `version`, `reach` of `ScanOptions`, `ScanBatch.reach`, `scanBatches`, `createFolds`, `foldLeft` | rewritten |
| `stores/transcripts.ts`, `stamps`, `usages`, `resumed`, `standIn`, `foldedNow`, `fold`, `fromEntry`, `LeftFile` | still true |
| `stores/changes.ts`, head and `createScanner` | rewritten; the other docs still true |
| `stores/stamps.ts`, head and `createStamps`; `stores/agent-usage.ts`, head and `createAgentUsages` | rewritten; the other docs still true |
| `sessions/record.ts`, head and `accShape` | rewritten; line 163, "as the transcript cache holds it" | still true |
| `machine/threads/scan-worker.ts`, head | rewritten |
| `root/watch/sessions.ts`, head, `cache`, `reach`, `openFiles` and the comment over the opened files | rewritten; `answered`, `watchSessions` and the constants still true |
| `data/sources/config/local.ts`, `sessionsCache` | rewritten |
| `root/hooks.ts:255`, `root/process/context/machine.ts:6`, `machine-defaults.ts:34` | still true |
| `docs/templates.md:968` | rewritten |
| `scan-thread.test.ts`, `older-batches.test.ts`, `sessions-restart.test.ts`, `sessions-fixture.ts`, heads | rewritten |
| heads of `transcripts.test.ts`, `usage-sessions.test.ts`, `sessions-pass.test.ts`, `session-accounts.test.ts`, `watch-options.ts`, `app-private.test.ts`, `real-hub.probe.ts` | still true |

The history words. The grep for "before", "used to", "no longer", "still", "previously", "formerly", "now", "instead" and "earlier" over the changed comments and test titles gives 18 lines, none about an earlier state of the code: "the last one before it", "before it answers", "read before anything else", "before `at`" are an order in time; "as it stands now", "being read now", "asks for now" are the moment of the run; "still matches", "still fits", "still returns", "still being written", "still to fold", "still reading" are a state at that moment; "The earlier of two last writes" is a comparison of two times; "no longer the one held" and "the one it was, no longer" are a held entry against a file and a length. The rest are the words around these on wrapped lines.

The moved module: a grep of `src`, `tests` and `docs` for an import of the old `sessions/cache.ts` finds nothing, and `npm run check` has 0 errors. The field `previous.entries` of the old cache object has no hit left either.

## Anything in the brief that was wrong

- Check 9 cannot print nothing, since `docs/data-map.md` line 217 is not the builder's to write.
- Check 2's first run reaches its default time-out of 5 s in `tests/checks/` when it runs beside the other checks; the brief's own rule for a test that only runs out of time covers it.
- No rule about behaviour was wrong in the runs.

What these checks do not cover: the change was not run on a real cache or in the app, since no run may read `~/.oculus`. The watch of the folder was run on macOS alone.

The builder's process rule on git: one read-only `git log --oneline` was run at the start, ahead of reading `spec.md`, which does not allow it. It changed nothing.
