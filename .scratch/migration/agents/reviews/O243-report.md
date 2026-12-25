# O243 report: the cache of the sessions scan, one file per transcript

## Not done

Everything in the brief is done, with the changes of repair round 1, whose section is at the end. One thing of the round is handed back: C27 gives 0 wrong records only where some read sees each cut of a file; the run and the reason are in that section. Two checks do not print what the brief names, each for the reason given (the numbers are of the first build; the round's own are in its section):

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
| 2. Only what changed is written; the pass writes at its end | DONE | C1 to C4, C21, C24, C25 |
| 3. Atomic, the entries not flushed, the reach flushed | DONE | `writeJsonUnflushed` in `core/json.ts`, called for the entries alone; the reach goes through `writeJsonAtomic`, and every other writer through `fsync = true` |
| 4. Two servers, the read of the later last write standing | DONE | C6, C16, C22, C23, C27, `entries.test.ts` and `versions.test.ts` |
| 5. The load | DONE | C5, C7, C8, C18, `extra.mts` |
| 6. The removals | DONE | C9, C10, C19, C24, C26, `extra.mts` |
| 7. A folder or a file that cannot be written | DONE | C12, C17, C20 |
| 8. The path, and every comment that called the cache one file | DONE | check 9; the grep of "cache file" in `src` hits `machine/pty/start/compose.ts:110` and `data/sources/config/catalog/agents.ts:412`, both on the model list an agent keeps itself |
| 9. The pass's end reaches the page | DONE | C13, four rows |
| 10. Apps kept out | DONE | C14; `reach/private.ts` needed no change |
| 11. No old form | DONE | check 9 |
| 12. The code in `sessions/cache/`, the digest over it | DONE | `READER_FILES` names `cache/cache.ts`, and `folder.ts` is reached by its import; the test 'the sessions cache' of `transcripts.test.ts` |
| Check 1, `npm run diagrams` | DONE | exit 0; no file of `docs/diagrams/` changed in the first build, four in the round |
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
| `src/lib/server/sessions/cache/cache.ts` | 642 | moved from `sessions/cache.ts` (492) |
| `src/lib/server/sessions/cache/folder.ts` | 144 | new |
| `src/lib/server/sessions/stores/transcripts.ts` | 799 | |
| `src/lib/server/sessions/stores/changes.ts` | 256 | |
| `src/lib/server/sessions/stores/stamps.ts` | 114 | |
| `src/lib/server/sessions/stores/agent-usage.ts` | 352 | |
| `src/lib/server/sessions/record.ts` | 545 | comments |
| `src/lib/server/sessions/index.ts` | 98 | import |
| `src/lib/server/machine/threads/scan-worker.ts` | 11 | head |
| `src/lib/server/core/json.ts` | 510 | |
| `src/lib/server/root/watch/sessions.ts` | 505 | |
| `src/lib/data/sources/config/local.ts` | 836 | comment |
| `docs/templates.md` | 2067 | line 968 |
| `docs/diagrams/layer-server.dot`, `.svg`, `writes.dot`, `.svg` | drawn | written by `npm run diagrams` |
| `tests/fixtures/sessions-fixture.ts` | 245 | the helper |
| `tests/server/sessions/cache/entries.test.ts` | 327 | new |
| `tests/server/sessions/cache/versions.test.ts` | 52 | new |
| `tests/server/sessions/cache/own-files.test.ts` | 88 | new |
| `tests/server/sessions/cache/scan-store.ts` | 175 | new, helpers taken from `scan-thread.test.ts` |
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

- 'the files a scan writes': "are the file of the session that grew alone, no other entry's and not the reach's" (C1), 'are none when nothing changed, with a subagent whose last line is half written' (C2, C25), "are the subagent's own when its transcript grew and its session's did not" (C3).
- 'a new thread over the cache': 'answers each session from its entry, and reads one that grew from its offset' (C5), 'answers two transcripts of one name, and one of a long path, each from its own entry' (C11), "reads an entry of another reader's version again, and as far back as the reach" (C7).
- "a damaged entry's file": 'with half a JSON text has its session read again, and no other', and the same for 'a field of the wrong type' and 'a path that does not give its name' (C8).
- 'what another thread wrote since': 'stands where it read further, and its wider reach stays' (C6), 'does not stand where the transcript was cut since, a session or a subagent' (C22).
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
| `cache/cache.ts`, docs of `readerDigest`, `Found`, `CacheEntry`, `StampRead`, `Edited`, `UsageRead`, `Reach`, `joinReach`, `usable`, `covers`, `rehydrate` | still true |
| `cache/cache.ts`, docs of `HeldCache`, `agentsHeld`, `holdCache`, `holdFolded`, `saveFolded`, `saveCache`, `laterAgent`, `later` | rewritten |
| `core/json.ts`, head | one sentence added on the write with no flush, of the entries alone; the rest still true |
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
- Item 4's "by the rules `later` and `laterAgent` have today" gave a wrong record for a transcript cut in place (C22), and item 3's write with no flush held the reach too; rulings 1 and 5 of the round change both.

What these checks do not cover: the change was not run on a real cache or in the app, since no run may read `~/.oculus`. The watch of the folder was run on macOS alone.

The builder's process rule on git: one read-only `git log --oneline` was run at the start, ahead of reading `spec.md`, which does not allow it. It changed nothing.

## Repair round 1

### Not done

Every ruling is built, and every case holds but one half of C27, which is handed back with its run:

- C27, a file cut in place and grown past its old length again before any read has seen it short. The entry then has the file's inode and a size no larger than the file's, so `usable` says it holds, and the lines read before the cut stay in the record. The smallest run has one thread and no other server: it reads "one", "two"; the file is cut to "one" and "TWO", "three" are added between two of its scans; the record says `["one","two","three"]` on this tree and on the unchanged tree. No ruling of the round decides it: both sides compare inode, last write and length, and here all three are those of a file that was only appended to. It ends only when an entry also keeps a digest of the last line it read, checked before a read goes on from there, which adds a field to the entry and a rule to `usable`. A transcript Claude Code writes is appended to, so it takes a restore or an edit by hand.
- C27 in every other order holds: below.

The two checks named at the top print the same as before: check 2's first run has time-outs in `tests/checks/` alone, and check 9 prints the line of `docs/data-map.md`.

### The rulings

| Ruling | State | Before | After |
|---|---|---|---|
| 1. Which of two reads stands | DONE: `later`, `readPastEnd` and `writeEntry` in `cache/cache.ts`, `fresh` in `agent-usage.ts` | C22, C23: the lines of the cut state | C22, C23: the lines the transcript holds |
| 2. A subagent's transcript that cannot be read, or that ends inside a line | DONE: `of` of `createAgentUsages` and of `createStamps`, `dropWhenGone`, `settleAgents` | C24: 1, 1 and 1 file written, no tokens; C25: 1, 1 and 1 file, 3 puts | C24: 0, 0 and 0, 300 tokens; C25: 0, 0 and 0, no put |
| 3. What gone means | DONE: `exists` in `dropGone` and `dropWhenGone` | C26: 3 of 4 files removed | C26: none removed |
| 4. The test of C9 | DONE: the thread over the session's own store saves; a second thread holds the entry of another version | - | passes on both trees, the code was right |
| 5. The reach flushed | DONE: `writeJsonAtomic` in `writeReach` | flushes counted in a scan that writes two entries and the reach: 0 | 1; 0 in a scan that writes one entry |

### The cases

`node cases.mts <tree>` over scratch stores, first on the tree as the round found it, then after the last change.

| Case | Before | After |
|---|---|---|
| C2 | `{"files":4,"written":[]}` | the same |
| C3 | the subagent's file alone, 600 tokens | the same |
| C6 | `{"early":318,"later":479,"file":479,"held":479,"reach":{"claude":5,"codex":null,"archived":true}}` | the same |
| C9, by the thread over the session's own store | before a, agent-a1, k, lead, x; the subagent gone a, k, lead, x; a gone k, lead, x; x, of another version, gone k, lead | the same |
| C16 | a and c "one", b "two", the same after a load by each | the same |
| C20 | the same reach before and after, a spoilt one all none | the same |
| C21 | `{"shorter":157,"longer":314,"held":314,"file":314,"written":0}` | the same |
| C22, cut back to what the first thread had read | first thread and a new one `["one","one b","two","three"]`, 2300 tokens | `["one","one b","TWO","three"]`, 2500 tokens, as the transcript |
| C22, cut to less than it had read | `["one","one b","two","three"]`, 2300 | `["one","TWO","three"]`, 2100, as the transcript |
| C23, cut back to what it had read, the old last write | `["one","one b","TWO","three"]`, 2500, right already | the same |
| C23, cut to less, the old last write | `["one","one b","two","three"]`, 2300 | `["one","TWO","three"]`, 2100, as the transcript |
| C24 | written 1, 1, 1; the entry changed; no tokens in the record | written 0, 0, 0; the entry as it was; 300 tokens in each; 600 once it may be read, from the offset (a new thread over a planted 10300 answers 10600) |
| C25 | written 1, 1, 1; `of` puts 3 times over half a line alone, 3 after a whole line | written 0, 0, 0; 0 puts, and 1 for the read of the whole line; 600 tokens once the line is whole |
| C26 | 1 of 4 files left, 3 written at the next scan, the title from the transcript | 4 of 4 left, 0 written, the planted title, so nothing is read from zero |
| C26, the `subagents` folder alone closed | the entry's file removed and written again, no tokens | nothing removed or written, 300 tokens |

`tokens` are the subagent's. Three runs beside the cases, before and after: a subagent's transcript cut and then grown past the other thread's read by half a line, the line then made whole, answers 800 tokens before and 1000 after, as the transcript; one replaced by a file that may not be read answers none before and 300 after, and 900 once it may be read on both; the flushes are in the table of the rulings.

C27, `node random.mts <tree> <seed> <seconds> <seen or free>`: rounds of 60 steps over six transcripts, two of them subagents' and two outside the window, with whole and half lines appended, files replaced, cut at a line or inside one with the old last write kept in three of ten, removed and made again, threads restarted, and scans of three threads, two of one version and one of another. After each scan every whole record is compared with one read from zero with no cache. With `seen`, before a file grows past what an entry or a thread read ahead of a cut, a thread of that version scans it short, and a thread that still holds the old read is restarted; `free` leaves that out.

| Tree | Mode, seed | Scans | Records compared | Differ | Files left over |
|---|---|---|---|---|---|
| as the round found it | seen, 1 | 4503 | 12769 | 3 | 0 |
| as the round found it | seen, 777 | 4506 | 12662 | 1 | 0 |
| this tree | seen, 1 | 2079 | 5981 | 0 | 0 |
| this tree | seen, 2026 | 2070 | 6003 | 0 | 0 |
| this tree | seen, 777 | 3002 | 8381 | 0 | 0 |
| this tree | free, 1 | 3128 | 8710 | 40 | 0 |
| the unchanged tree | seen, 1 | 2160 | 6184 | 0 | 0 |
| the unchanged tree | free, 1 | 2182 | 6077 | 34 | 0 |

Each run took 60 s; the number of scans follows the machine's load.

### Tests

| Test | On the tree as the round found it | Now |
|---|---|---|
| `entries.test.ts`, 'are none when nothing changed, with a subagent whose last line is half written' (C2, C25) | `expected { (4) } to deeply equal { (4) }` | passes |
| `entries.test.ts`, 'does not stand where the transcript was cut since, a session or a subagent' (C22) | `expected [ 'one', 'two', 'three', 'four' ] to deeply equal [ 'one', 'TWO', 'three', 'four' ]` | passes |
| `entries.test.ts`, the row of C9 and the row of C6 | pass | pass |

The edited rows of `entries.test.ts`, before and after:

- C6, 'stands where it read further, and its wider reach stays'. Before: `entry.size += 1e6; entry.offset += 1e6` for the session, `entry.stamp.mtime = Date.now() + HOUR; entry.usage.offset += 1e6` for the subagent, the transcripts shorter than the entries said. After: each transcript gets a whole line and one with no line feed; the entries say `size` and `offset` of `readFileSync(...).length`, the subagent's `usage.offset` the same, and `mtime`, `stamp.mtime` and `usage.mtime` an hour ahead. The assertion is as it was: `toEqual(['planted', 4242, { claude: 5, codex: 7, archived: true }])`.
- C2. Before: the subagent's transcript whole. After: half a line at its end. The assertion is as it was: `expect(cacheStamps(cache)).toEqual(first)`.
- C9. Before: one save by a thread over an empty store, then `toEqual([cachedName(kept), cachedName(lead), REACH_FILE].sort())`. After: the thread over the session's own store saves with the session and the subagent gone, and the names are kept, other, lead and the reach; then the thread over the empty store saves with the other version's transcript gone, and the names are those of before.

`scan-thread.test.ts` has no row that plants another server's longer read: its row 'keeps the entries and the reach another thread wrote since' has a second thread read the store. It is not edited.

### Check 10 again

`node load.mts <tree>`, written again by the first report's description, run on each tree after the last change, one after the other, at a load of 11 to 15. The first report's numbers were taken at another load.

| Measure | Unchanged tree | This tree | This tree, first report |
|---|---|---|---|
| ten scans, one line each: files, bytes | 10, 299.602 MB | 10, 27.269 MB | 10, 27.269 MB |
| time of each of those scans | 152 to 219 ms | 78 to 114 ms | 60 to 79 ms |
| scan with nothing changed | 98 ms, 0 files | 86 ms, 0 files | 61 ms, 0 files |
| first scan over no cache | 265 ms, 1 file, 6.332 MB | 472 ms, 241 files, 6.173 MB | 227 ms, 241 files, 6.176 MB |
| the end of a pass over 300 sessions | 93, 92, 83 ms, 1 file | 543, 509, 515 ms, 300 files, 28.310 MB | 176, 183, 180 ms, 300 files, 28.324 MB |
| the first scan after the pass | 1184 ms, 1 file | 2122 ms, 1300 files, 0.725 MB | 839 ms, 1300 files, 0.738 MB |
| reading the cache at a start | 54 ms | 487 ms | 169 ms |

Three runs of the tree as the round found it, in turn with three of this tree, gave the same files and bytes and times that overlap: the first scan 463 to 2224 ms against 626 to 2610 ms, the pass's end 453 to 1749 ms against 266 to 843 ms, a start 393 to 1685 ms against 343 to 2042 ms. The round adds no cost that shows above the load.

### The checks

Run whole twice: a reading of C26 after the first round showed a subagent in a closed folder without its tokens, which the order in `settleAgents` now gives, and every check ran again after that edit. The lines are of the last round. A whole-suite command ran 0 times.

| Check | Printed |
|---|---|
| 1. `npm run diagrams` | exit 0; `layer-server` and `writes` drawn again, for the import of `core/git/run.ts` and a line number |
| 2. first run | exit 1; `Test Files 7 failed, 132 passed, 49 skipped (188)`, `Tests 12 failed, 1866 passed, 603 skipped (2481)`; each failure is `Test timed out in 5000ms` |
| 2. those seven files alone, `--testTimeout 180000 --hookTimeout 180000` | `Test Files 7 passed (7)`, `Tests 96 passed (96)` |
| 2. second run | exit 0; `Test Files 6 passed (6)`, `Tests 57 passed (57)` |
| 3. prettier | `All matched files use Prettier code style!` |
| 4. eslint | exit 0, no output |
| 5. `npm run check` | `COMPLETED 5030 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS` |
| 6. the ASCII gate | nothing |
| 7. unused exports | 322 |
| 8. `folder-check.sh` | exit 0 |
| 9. the old name | `docs/data-map.md:217` alone |

The seven files are `diagrams.test.ts`, `boundaries.test.ts`, `cycles.test.ts`, `order.test.ts`, `catalog-file-keys.test.ts`, `history.test.ts` and `keys.test.ts`. No check of the tree refuses the import of `core/git/run.ts`, so `exists` stays where it is.

### Files the round changed

`src/lib/server/sessions/cache/cache.ts` (642 lines), `src/lib/server/sessions/stores/agent-usage.ts` (352), `stamps.ts` (114) and `transcripts.ts` (799), `src/lib/server/core/json.ts` (510), `tests/server/sessions/cache/entries.test.ts` (327) and `scan-store.ts` (175), and the four files of `docs/diagrams/` that `npm run diagrams` wrote.

### Judgment calls of the round

1. A subagent's transcript whose last write moved with nothing whole after the offset gives the entry in memory the new last write, and no file is written for it. Without it, another server's read of a state that was cut since has the later last write of the two, and stands once the file has grown past it.
2. A transcript that cannot be looked at says nothing of an entry past its end, so `readPastEnd` answers false and `later` decides.
3. A replaced transcript that may not be read keeps the entry of the one before, as ruling 2 says of any transcript that cannot be opened, and the record keeps its tokens until the new one can be read.
4. `settleAgents` reads what each agent spent ahead of emptying the ids of the transcripts that are not to be read, since the usage was looked up by an id already emptied for a closed folder. The id is still emptied for that scan, as today, so the page offers no press on it.
5. An empty or half-written transcript never read before gets no usage in its entry until a line is whole; its stamp is kept as before.

### Texts for `guarded.md`

G173: the Code and Test lines above stand, since every case of `entries.test.ts` is named by its file. The title of C2 changed and the title of C22 is new; both are in the list above. The new entry on the cache's own files: no name changed.

### Sentences

Rewritten: in `cache/cache.ts`, the paragraphs of the head on two servers, on what is removed and on the reach, and the docs of `later`, `agentsHeld`, `dropGone`, `writeReach` and `writeEntry`; in `core/json.ts`, the sentence of the head on the write with no flush and the doc of `writeJsonUnflushed`; in `agent-usage.ts`, the head's paragraph on what a scan reads and the docs of `of` and `fresh`; in `stamps.ts`, the doc of `createStamps`; in `transcripts.ts`, the doc of `settleAgents`; the head of `entries.test.ts`. Still true: every other doc of these files, and `settleAgentFiles` in `background.ts`. The grep for the history words over the round's lines gives "no longer there", "no longer the ones it read", "than the transcript now is", "read of it before", "still holds" and "an earlier read", each a state of a file or an order in time.
